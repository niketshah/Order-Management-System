import { Bank } from 'src/entities/bank.entity';
import { Expense } from 'src/entities/expense.entity';
import { Sale } from 'src/entities/sale.entity';
import { S3Service } from '../service/s3.service';

export function groupBy<T>(items: T[], keyFn: (item: T) => string): Record<string, T[]> {
  return items.reduce(
    (acc, item) => {
      const key = keyFn(item);
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    },
    {} as Record<string, T[]>,
  );
}

export function mapGroupedResult<T>(grouped: Record<string, T[]>, labelKey: string): Array<{ [key: string]: string | number }> {
  return Object.entries(grouped).map(([label, items]) => ({
    [labelKey]: label,
    totalCount: items.length,
  }));
}
export async function getOriginalFileName(item: Expense | Sale | Bank): Promise<string | null> {
  if ((item as Sale).saleFileUpload) {
    const saleFilePath = (item as Sale).saleFileUpload.fileName;
    if (saleFilePath) {
      return saleFilePath.split('/').pop()?.split('?')[0] ?? null;
    }
  }
  if ((item as Expense).expenseFileUpload) {
    const expenseFilePath = (item as Expense).expenseFileUpload.fileName;
    if (expenseFilePath) {
      return expenseFilePath.split('/').pop()?.split('?')[0] ?? null;
    }
  }
  if ((item as Bank).statement?.length > 0) {
    const bankFilePath = (item as Bank).statement[0]?.fileName;
    if (bankFilePath) {
      return bankFilePath.split('/').pop()?.split('?')[0] ?? null;
    }
  }
  return null;
}

export async function getSignedUrl(item: Expense | Sale | Bank, s3Service: S3Service): Promise<string | null> {
  let filePath: string | null = null;

  if ((item as Sale).saleFileUpload) {
    filePath = (item as Sale).saleFileUpload.fileName;
  } else if ((item as Expense).expenseFileUpload) {
    filePath = (item as Expense).expenseFileUpload.fileName;
  } else if ((item as Bank).statement?.length > 0) {
    filePath = (item as Bank).statement[0]?.fileName || null;
  }

  if (filePath) {
    try {
      return await s3Service.getFilePathFromUrl(filePath, process.env.AWS_S3_BUCKET_NAME, 3600);
    } catch (error) {
      console.error('Error generating signed URL for file', filePath, error);
      return null;
    }
  }

  return null;
}
