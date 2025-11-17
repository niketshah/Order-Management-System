import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { UpdateOrderApprovalDto } from '../dto/update-order-approval.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { OrderApproval } from 'src/entities/orderApproval.entity';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { OrderApprovalItemDetail } from 'src/entities/orderApprovalItemDetail.entity';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { AuditLog } from 'src/entities/auditLog.entity';
import { EAuditType } from 'src/common/utilities/db.utils';

@Injectable()
export class OrderApprovalHelperService {
  constructor(
    private dataSource: DataSource,
    private readonly auditLogService: AuditLogService,

    @InjectRepository(OrderApproval)
    private readonly orderApprovalRepository: Repository<OrderApproval>,
  ) {}

  /**
   * this method is a common function which will update existing orderApproval
   * it will call from orderApproval update api and accomation job hook when user upload file
   * @param companyId
   * @param id
   * @param updateExpenseDto
   * @param req
   * @returns
   */
  async updateOrderApproval(companyId: number, id: number, updateOrderApprovalDto: UpdateOrderApprovalDto, req: any) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const { orderApprovalItemDetails, ...updateData } = updateOrderApprovalDto;

      // Fetch the existing orderApproval and related entities
      const orderApproval = await this.orderApprovalRepository.findOne({
        where: { id, companyId },
        relations: { orderApprovalItemDetails: true },
      });

      if (!orderApproval) {
        throw new NotFoundException(`Order Approval Invoice with ID ${id} not found.`);
      }

      // Store old data for audit logging
      const oldOrderApproval = Object.assign({}, orderApproval);

      // Update main orderApproval data
      Object.assign(orderApproval, updateData);
      orderApproval.updatedByIp = CommonUtils.getIpFromReq(req);
      if (req.userDetails?.userId) {
        orderApproval.updatedBy = req.userDetails.userId;
      }

      /** Start Transaction */
      await queryRunner.startTransaction();

      const updatedOrderApproval = await queryRunner.manager.save(OrderApproval, orderApproval);

      // Update related entities
      if (orderApprovalItemDetails) {
        updatedOrderApproval.orderApprovalItemDetails = await this.processExpenseEntity(
          orderApproval.orderApprovalItemDetails,
          orderApprovalItemDetails,
          OrderApprovalItemDetail,
          updatedOrderApproval.id,
          queryRunner,
          req,
        );
      }

      await queryRunner.commitTransaction();

      // Create Audit Log
      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.UPDATE;
      newAuditLog.entityName = this.orderApprovalRepository.metadata.tableName;
      newAuditLog.p_key = id;
      newAuditLog.newData = JSON.stringify(updatedOrderApproval);
      newAuditLog.oldData = JSON.stringify(oldOrderApproval);
      this.auditLogService.createAuditLog(newAuditLog);

      return updatedOrderApproval;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('Error updating orderApproval:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * this method is a common helper function which will help to add/update/delete expenseItems, additional items, tdsItems, tcsItems and gstItems
   * @param existingEntities
   * @param newEntities
   * @param entityClass
   * @param orderApprovalId
   * @param queryRunner
   * @returns
   */
  async processExpenseEntity(existingEntities: any[] = [], newEntities: any[] = [], entityClass: any, orderApprovalId: number, queryRunner: QueryRunner, req: any) {
    const userIpAddress = CommonUtils.getIpFromReq(req);
    const toUpdate = newEntities.filter(ne => existingEntities.some(ee => ee.id === ne.id));
    const toAdd = newEntities.filter(ne => !existingEntities.some(ee => ee.id === ne.id));
    const toDelete = existingEntities.filter(ee => !newEntities.some(ne => ne.id === ee.id));

    let latestEntities = [];

    // Delete removed entities
    if (toDelete.length > 0) {
      await queryRunner.manager.delete(
        entityClass,
        toDelete.map(ee => ee.id),
      );
    }

    // Update existing entities
    for (const entity of toUpdate) {
      const existingEntity = existingEntities.find(ee => ee.id === entity.id);
      Object.assign(existingEntity, entity);
      existingEntity.updatedByIp = userIpAddress;
      latestEntities.push(existingEntity);
    }

    // Add new entities
    if (toAdd.length > 0) {
      const entitiesToInsert = toAdd.map(item => ({ ...item, orderApprovalId: orderApprovalId, createdByIp: userIpAddress }));
      latestEntities.push(...entitiesToInsert);
    }

    if (latestEntities.length) {
      latestEntities = await queryRunner.manager.save(entityClass, latestEntities);
    }

    return latestEntities;
  }
}
