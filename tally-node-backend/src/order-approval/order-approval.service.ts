import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { DataSource, In, Repository } from 'typeorm';
import { OrderApprovalHelperService } from './helper/order-approval.helper.service';
import { InjectRepository } from '@nestjs/typeorm';
import { OrderApproval } from 'src/entities/orderApproval.entity';
import { Company } from 'src/entities/company.entity';
import { CreateOrderApprovalDto, CreateOrderApprovalItemDto } from './dto/create-order-approval.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { OrderApprovalItemDetail } from 'src/entities/orderApprovalItemDetail.entity';
import { AuditLog } from 'src/entities/auditLog.entity';
import { EAuditType, EOrderApprovalProcessStatus } from 'src/common/utilities/db.utils';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { GetAllOrderApprovalDto } from './dto/get-all-order-approval.dto';
import { UpdateOrderApprovalDto } from './dto/update-order-approval.dto';
import { DeleteOrderApprovalDto } from './dto/delete-order-approval..dto';
import { CommonConstants } from 'src/common/constants/common.constant';
import { UpdateOrderApprovalStatusDto } from './dto/update-order-approval-status.dto';
import { CreateOrderFromStockDto } from './dto/create-order-from-stock.dto';
import { OrderStockMaster } from 'src/entities/orderStockMaster.entity';
import { LedgerMasterAccess } from 'src/entities/ledger-master-access.entity';

@Injectable()
export class OrderApprovalService {
  constructor(
    private dataSource: DataSource,
    private readonly auditLogService: AuditLogService,
    private readonly orderApprovalHelperService: OrderApprovalHelperService,

    @InjectRepository(OrderApproval)
    private readonly orderApprovalRepository: Repository<OrderApproval>,

    @InjectRepository(OrderStockMaster)
    private readonly orderStockMasterRepository: Repository<OrderStockMaster>,

    @InjectRepository(LedgerMasterAccess)
    private readonly ledgerMasterAccessRepository: Repository<LedgerMasterAccess>,
  ) {}

  async create(companyId: number, createOrderApprovalDto: CreateOrderApprovalDto, req: ExtendedRequest) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

    const { orderApprovalItemDetails, ...orderApprovalData } = createOrderApprovalDto;
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      await queryRunner.startTransaction();

      // Save OrderApproval
      const newOrderApproval = new OrderApproval();
      Object.assign(newOrderApproval, orderApprovalData);
      /** Mark duplicate orderApproval if it is duplicate */
      newOrderApproval.companyId = companyId;
      if (req.userDetails) {
        newOrderApproval.createdBy = req.userDetails.userId;
      }
      newOrderApproval.createdByIp = CommonUtils.getIpFromReq(req);

      const savedExpense = await queryRunner.manager.save(OrderApproval, newOrderApproval);

      // Batch Insert OrderApprovalItemDetail
      if (orderApprovalItemDetails?.length > 0) {
        const orderApprovalItemDetailToInsert = orderApprovalItemDetails.map(item => {
          const newExpenseDetail = new OrderApprovalItemDetail();
          Object.assign(newExpenseDetail, item);
          newExpenseDetail.orderApprovalId = savedExpense.id;
          return newExpenseDetail;
        });
        await queryRunner.manager.save(OrderApprovalItemDetail, orderApprovalItemDetailToInsert);
      }

      await queryRunner.commitTransaction();

      // Create Audit Log
      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.CREATE;
      newAuditLog.entityName = this.orderApprovalRepository.metadata.tableName;
      newAuditLog.p_key = savedExpense.id;
      newAuditLog.newData = JSON.stringify({ ...savedExpense });
      this.auditLogService.createAuditLog(newAuditLog);

      return { ...savedExpense };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async createOrderFromStock(companyId: number, createOrderFromStockDto: CreateOrderFromStockDto, req: ExtendedRequest) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

    if (!req.ledgerMasterAccess?.ledgerMasterAccessId) throw new BadRequestException(responseMessage.requiredField('ledgerMasterAccessId'));

    const orderStockItemIds = createOrderFromStockDto.items.map(e => e.orderStockMasterId);

    const [orderStockMasters, ledgerDetails] = await Promise.all([
      this.orderStockMasterRepository.find({ where: { id: In(orderStockItemIds), companyId } }),
      this.ledgerMasterAccessRepository.findOne({ where: { id: req.ledgerMasterAccess.ledgerMasterAccessId } }),
    ]);

    if (orderStockMasters.length !== createOrderFromStockDto.items.length) {
      throw new NotFoundException(responseMessage.notFoundForGiven('Stock Masters', 'IDs'));
    }

    const itemWithoutQty = createOrderFromStockDto.items.find(e => !e.quantity);
    if (itemWithoutQty) {
      throw new BadRequestException('Minimum 1 Qty should be required in every item for creating order!');
    }

    const value: CreateOrderApprovalDto = {
      baseTotal: 0,
      grandTotal: 0,
      isRoundOfCleared: false,
      itemBaseTotal: 0,
      partyLedger: '',
      partyLedgerGUID: ledgerDetails?.guid,
      roundOfAmount: 0,
      orderApprovalItemDetails: [],
    };
    createOrderFromStockDto.items.forEach(item => {
      const orderStockMaster = orderStockMasters.find(e => e.id === item.orderStockMasterId);
      let amount = orderStockMaster.rate ?? 0;
      if (item.quantity && orderStockMaster.rate) {
        amount = CommonUtils.toFixedNumber(item.quantity * orderStockMaster.rate);
      }
      const obj: CreateOrderApprovalItemDto = {
        amount,
        description: '',
        discount: 0,
        itemName: orderStockMaster.name,
        quantity: item.quantity,
        rate: orderStockMaster.rate,
        orderStockMasterId: item.orderStockMasterId,
        stockItemUnit: orderStockMaster.unit,
      };

      value.itemBaseTotal += CommonUtils.toFixedNumber(amount);
      value.baseTotal += CommonUtils.toFixedNumber(amount);
      value.orderApprovalItemDetails.push(obj);
    });

    value.grandTotal = CommonUtils.toFixedNumber(Math.round(value.itemBaseTotal));
    value.roundOfAmount = CommonUtils.toFixedNumber(value.grandTotal - value.itemBaseTotal);

    await this.create(companyId, value, req);
  }

  async findAllOrderApproval(getAllOrderApprovalDto: GetAllOrderApprovalDto) {
    try {
      const { companyId, page, limit, searchPartyName, searchFromBaseTotal, searchToBaseTotal, sortBy, sortOrder, partyLedgerGUID, processStatus } = getAllOrderApprovalDto;

      const queryBuilder = this.orderApprovalRepository
        .createQueryBuilder('orderApproval')
        .where('orderApproval.companyId = :companyId', { companyId: companyId })
        .leftJoinAndSelect('orderApproval.createdByUser', 'createdByUser') // Keep the left join with user
        .select([
          'orderApproval.id',
          'orderApproval.partyLedger',
          'orderApproval.baseTotal',
          'orderApproval.grandTotal',
          'orderApproval.processStatus',
          'createdByUser.displayName',
          'orderApproval.createdAt',
          'orderApproval.updatedAt',
        ]);

      if (partyLedgerGUID) {
        queryBuilder.andWhere('orderApproval.partyLedgerGUID = :partyLedgerGUID', { partyLedgerGUID });
      }

      if (searchPartyName) {
        queryBuilder.andWhere('orderApproval.partyLedger LIKE :partyLedger', { partyLedger: `%${searchPartyName}%` });
      }

      if (searchFromBaseTotal && searchToBaseTotal) {
        queryBuilder.andWhere('orderApproval.baseTotal BETWEEN :fromBaseTotal AND :toBaseTotal', { fromBaseTotal: +searchFromBaseTotal, toBaseTotal: +searchToBaseTotal });
      }

      if (processStatus) {
        queryBuilder.andWhere('orderApproval.processStatus = :processStatus', { processStatus });
      }

      const sortableColumns = ['partyName', 'baseTotal', 'grandTotal', 'createdAt'];
      if (sortableColumns.includes(sortBy)) {
        queryBuilder.orderBy(`orderApproval.${sortBy}`, sortOrder);
      } else {
        // Default sorting if column is not recognized
        queryBuilder.orderBy('orderApproval.id', 'DESC');
      }

      // Pagination
      if (page && limit) {
        queryBuilder.skip((+page - 1) * +limit).take(+limit);
      }

      const [data, totalCount] = await queryBuilder.getManyAndCount();

      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  async findById(companyId: number, id: number, req: any): Promise<OrderApproval> {
    try {
      if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
      const data = await this.orderApprovalRepository.findOne({
        where: { id, companyId },
        relations: { orderApprovalItemDetails: true },
      });
      if (!data) {
        throw new ConflictException(responseMessage.notFoundMessage('OrderApproval'));
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  async update(companyId: number, id: number, updateOrderApprovalDto: UpdateOrderApprovalDto, req: ExtendedRequest): Promise<OrderApproval> {
    /** Update orderApproval info */
    const updatedOrderApprovalInfo = await this.orderApprovalHelperService.updateOrderApproval(companyId, id, updateOrderApprovalDto, req);
    return updatedOrderApprovalInfo;
  }

  async delete(deleteOrderApprovalDto: DeleteOrderApprovalDto, req: ExtendedRequest): Promise<void> {
    try {
      const { id, companyId } = deleteOrderApprovalDto;

      const expense = await this.orderApprovalRepository.find({ cache: false, where: { id: In(id), company: { id: companyId } }, select: { id: true } });

      if (expense.length === 0) throw new NotFoundException(responseMessage.notFoundForGiven('Purchase/Expense', 'IDs'));

      const expenseId = [];

      await this.orderApprovalRepository.softDelete({ id: In(expenseId) });

      return;
    } catch (error) {
      throw error;
    }
  }

  async updateStatus(updateOrderApprovalStatusDto: UpdateOrderApprovalStatusDto, req: any) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const { id, status, companyId } = updateOrderApprovalStatusDto;

      const userId = req.userDetails.userId;
      const ipAddress = CommonUtils.getIpFromReq(req);

      if (id.length > CommonConstants.MAX_ALLOWED_ENTRIES) throw new BadRequestException(responseMessage.maxEntries(CommonConstants.MAX_ALLOWED_ENTRIES));

      const orderApprovalList = await this.orderApprovalRepository.find({
        cache: false,
        where: { id: In(id), company: { id: companyId } },
        relations: { orderApprovalItemDetails: true },
      });
      if (orderApprovalList.length === 0) throw new BadRequestException(responseMessage.notFoundForGiven('Purchase/Expense', 'IDs'));

      const updatedOrderApproval: OrderApproval[] = [];
      for (const item of orderApprovalList) {
        if (status == EOrderApprovalProcessStatus.APPROVED && item.processStatus == EOrderApprovalProcessStatus.APPROVED) {
          throw new BadRequestException('Approved entries can not be revert!');
        }

        item.processStatus = status;
        item.updatedBy = userId;
        item.updatedByIp = ipAddress;

        updatedOrderApproval.push(item);
      }

      try {
        await queryRunner.startTransaction();
        if (updatedOrderApproval.length > 0) {
          await queryRunner.manager
            .createQueryBuilder()
            .update(OrderApproval)
            .set({ processStatus: status, updatedBy: userId, updatedByIp: ipAddress })
            .where('id IN (:...ids)', { ids: updatedOrderApproval.map(item => item.id) })
            .andWhere('companyId = :companyId', { companyId: +companyId }) // Ensure company ID matches
            .execute();
        }

        await queryRunner.commitTransaction();
      } catch (e) {
        await queryRunner.rollbackTransaction();
        throw e;
      }

      return;
    } catch (error) {
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
