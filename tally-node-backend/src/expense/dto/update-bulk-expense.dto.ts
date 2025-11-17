import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsArray, IsNumber, ValidateNested, IsEnum, IsOptional, IsBoolean } from 'class-validator';
import { Exclude, Transform, Type } from 'class-transformer';
import { EExpenseProcessStatus, EExpenseType, EInvoiceSource } from 'src/common/utilities/db.utils';
import { CreateExpenseAddItemDetailDto, CreateExpenseGstDetailsDto } from './create-expense.dto';

export class UpdateExpenseDetailsDto {
  @ApiProperty()
  @IsNumber()
  @IsOptional()
  id: number;

  @ApiProperty()
  @IsString()
  @IsOptional()
  purchaseExpenseName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  purchaseExpenseLedger: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  purchaseExpenseLedgerGUID: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  stockItemLedger: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  stockItemLedgerGUID: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  stockItemUnit: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  description: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  hsnSacCode: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  quantity: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  rate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  discount: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  amount: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  GSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  CGSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  CGSTAmount: number;

  @ApiProperty({ type: String, nullable: true })
  @IsString()
  @IsOptional()
  CGSTLedger: string;

  @ApiProperty({ type: String, nullable: true })
  @IsString()
  @IsOptional()
  CGSTLedgerGUID: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  SGSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  SGSTAmount: number;

  @ApiProperty({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  SGSTLedger: string | null;

  @ApiProperty({ type: String, nullable: true })
  @IsString()
  @IsOptional()
  SGSTLedgerGUID: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  IGSTRate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  IGSTAmount: number;

  @ApiProperty({ type: String, nullable: true })
  @IsString()
  @IsOptional()
  IGSTLedger: string;

  @ApiProperty({ type: String, nullable: true })
  @IsString()
  @IsOptional()
  IGSTLedgerGUID: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  subTotal: number;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isItcInEligible: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isRcmApplicable: boolean;

  @ApiProperty()
  @IsString()
  @IsOptional()
  taxabilityType: string;
}

export class UpdateExpenseTdsDetailsDto {
  @ApiProperty()
  @IsNumber()
  @IsOptional()
  id: number;

  @ApiProperty()
  @IsString()
  @IsOptional()
  ledger: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  ledgerGUID: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  assessableValue: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  rate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  amount: number;
}

export class UpdateExpenseTcsDetailsDto {
  @ApiProperty()
  @IsNumber()
  @IsOptional()
  id: number;

  @ApiProperty()
  @IsString()
  @IsOptional()
  ledger: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  ledgerGUID: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  assessableValue: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  rate: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  amount: number;
}

export class UpdateBulkExpenseDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  voucherType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  voucherTypeGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  voucherDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  voucherNumber: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  invoiceDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  invoiceNo: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  purchaseExpenseLedger: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  purchaseExpenseLedgerGUID: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  gstRegistration: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  gstRegistrationNumber: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  gstRegistrationPOS: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  gstRegistrationState: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  gstRegistrationGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  voucherNumberSerial: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyMailingAddress: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyAddressLine1: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyAddressLine2: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyAddressLine3: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyAddressLine4: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyAddressLine5: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  state: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyPinCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyCountry: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyGstRegistrationType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  companyGstRegistrationType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyGSTIN: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyGSTINFromOCR: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyLedgerGUID: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  costCenter: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  costCenterGUID: string;

  @ApiProperty({
    enum: EExpenseType,
  })
  @IsNotEmpty()
  @IsEnum(EExpenseType)
  expenseType: EExpenseType;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isDuplicate: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  narration: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  baseTotal: number;

  @ApiProperty({
    description: 'Total of itemSubTotal and addItemSubTotal',
  })
  @IsNumber()
  @IsOptional()
  subTotal: number;

  @ApiProperty({
    description: 'Total of expenseGstDetails.amount if expenseGstDetails.type === CGST',
  })
  @IsNumber()
  @IsOptional()
  CGST: number;

  @ApiProperty({
    description: 'Total of expenseGstDetails.amount if expenseGstDetails.type === SGST',
  })
  @IsNumber()
  @IsOptional()
  SGST: number;

  @ApiProperty({
    description: 'Total of expenseGstDetails.amount if expenseGstDetails.type === IGST',
  })
  @IsNumber()
  @IsOptional()
  IGST: number;

  @ApiProperty({
    description: 'Total of expenseDetails.amount',
  })
  @IsNumber()
  @IsOptional()
  itemBaseTotal: number;

  @ApiProperty({
    description: 'Total of expenseDetails.amount + expenseDetails.CGST + expenseDetails.SGST + expenseDetails.IGST',
  })
  @IsNumber()
  @IsOptional()
  itemSubTotal: number;

  @ApiProperty({
    description: 'Total of expenseDetails.CGSTAmount',
  })
  @IsNumber()
  @IsOptional()
  itemCGST: number;

  @ApiProperty({
    description: 'Total of expenseDetails.SGSTAmount',
  })
  @IsNumber()
  @IsOptional()
  itemSGST: number;

  @ApiProperty({
    description: 'Total of expenseDetails.IGSTAmount',
  })
  @IsNumber()
  @IsOptional()
  itemIGST: number;

  @ApiProperty({
    description: 'Total of expenseAddItemDetails.amount',
  })
  @IsNumber()
  @IsOptional()
  addItemBaseTotal: number;

  @ApiProperty({
    description: 'Total of expenseAddItemDetails.amount + expenseAddItemDetails.CGST + expenseAddItemDetails.SGST + expenseAddItemDetails.IGST',
  })
  @IsNumber()
  @IsOptional()
  addItemSubTotal: number;

  @ApiProperty({
    description: 'Total of expenseAddItemDetails.CGSTAmount',
  })
  @IsNumber()
  @IsOptional()
  addItemCGST: number;

  @ApiProperty({
    description: 'Total of expenseAddItemDetails.SGSTAmount',
  })
  @IsNumber()
  @IsOptional()
  addItemSGST: number;

  @ApiProperty({
    description: 'Total of expenseAddItemDetails.IGSTAmount',
  })
  @IsNumber()
  @IsOptional()
  addItemIGST: number;

  @ApiProperty({
    description: 'Total of expenseGstDetails.amount',
  })
  @IsNumber()
  @IsOptional()
  gstSubTotal: number;

  @ApiProperty({
    description: 'Total of expenseTcsDetails.amount',
  })
  @IsNumber()
  @IsOptional()
  TCS: number;

  @ApiProperty({
    description: 'Total of expenseTdsDetails.amount',
  })
  @IsNumber()
  @IsOptional()
  TDS: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  roundOfLedger: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  roundOfLedgerGUID: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  roundOfAmount: number;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isRoundOfCleared: boolean;

  @ApiProperty({
    description: 'Total of subTotal + CGST + SGST + IGST',
  })
  @IsNumber()
  @IsOptional()
  grandTotal: number;

  @ApiPropertyOptional()
  @IsEnum(EExpenseProcessStatus)
  @IsOptional()
  processStatus: EExpenseProcessStatus;

  @IsOptional()
  @IsString()
  source: EInvoiceSource;

  @ApiProperty({ type: [UpdateExpenseDetailsDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateExpenseDetailsDto)
  expenseDetails: UpdateExpenseDetailsDto[];

  @ApiProperty({ type: UpdateExpenseTdsDetailsDto })
  @ValidateNested({ each: true })
  @Type(() => UpdateExpenseTdsDetailsDto)
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]), { toClassOnly: true })
  expenseTdsDetails: UpdateExpenseTdsDetailsDto[];

  @ApiProperty({ type: UpdateExpenseTcsDetailsDto })
  @ValidateNested({ each: true })
  @Type(() => UpdateExpenseTcsDetailsDto)
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]), { toClassOnly: true })
  expenseTcsDetails: UpdateExpenseTcsDetailsDto[];

  @Exclude()
  expenseAddItemDetails: CreateExpenseAddItemDetailDto[] = [];

  @Exclude()
  expenseGstDetails: CreateExpenseGstDetailsDto[] = [];
}
