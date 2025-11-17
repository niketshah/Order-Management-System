import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ExpenseApproval } from 'src/entities/expenseApproval.entity';
import { Repository } from 'typeorm';
import { GetCategoryWiseDataDto } from './dto/get-category-wise-data.dto';
import { EExpenseApprovalProcessStatus } from 'src/common/utilities/db.utils';

@Injectable()
export class ExpenseApprovalDashboardService {
  constructor(
    @InjectRepository(ExpenseApproval)
    private readonly expenseApprovalRepository: Repository<ExpenseApproval>,
  ) {}

  async getCategoryWiseData(dto: GetCategoryWiseDataDto) {
    const { companyId, fromDate, toDate } = dto;

    const query = this.expenseApprovalRepository
      .createQueryBuilder('ea')
      .leftJoin('ea.category', 'category')
      .select('category.name', 'category')
      .addSelect('DATE_FORMAT(ea.invoiceDate, "%b %Y")', 'monthYear')
      .addSelect('SUM(ea.invoiceAmount)', 'invoiceAmount')
      .where('ea.companyId = :companyId', { companyId })
      .andWhere('ea.processStatus = :processStatus', { processStatus: EExpenseApprovalProcessStatus.APPROVED });

    if (fromDate && toDate) {
      query.andWhere('ea.invoiceDate BETWEEN :fromDate AND :toDate', { fromDate, toDate });
    } else if (fromDate) {
      query.andWhere('ea.invoiceDate >= :fromDate', { fromDate });
    } else if (toDate) {
      query.andWhere('ea.invoiceDate <= :toDate', { toDate });
    }

    query.groupBy('category.name').addGroupBy('MONTH(ea.invoiceDate)').orderBy('MONTH(ea.invoiceDate)', 'ASC');

    const result = await query.getRawMany();
    return result;
  }
}
