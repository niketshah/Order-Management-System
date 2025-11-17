import { CreateQuotationAddItemDetailDto, CreateQuotationDto, CreateQuotationItemDetailsDto } from './create-quotations.dto';

export class DownloadQuotationDto extends CreateQuotationDto {
  grandTotalInWord: string;
  quotationAddItemDetails: DownloadQuotationAddItemDetailDto[];
  quotationItemDetails: DownloadQuotationItemDetailsDto[];
  companyGSTIN: string;
  companyAdd: string;
  companyPhone: string;
  companyEmail: string;
  companyTermsAndCondition: string;
  acHolderName: string;
  bankName: string;
  accountNo: string;
  branchName: string;
  branchIfsc: string;
  totalQty: number;
  totalTaxableAmt: number;
  totalCGstAmount: number;
  totalSGstAmount: number;
  totalIGstAmount: number;
  totalAmounts: number;
  gstRateSummaries: object;
  companyLogo: string;
}

export class DownloadQuotationAddItemDetailDto extends CreateQuotationAddItemDetailDto {
  index: number;
}

export class DownloadQuotationItemDetailsDto extends CreateQuotationItemDetailsDto {
  index: number;
  itemName: string;
  description: string;
  hsnSacCode: string;
  stockItemUnit: string;
  quantity: number;
  rate: number;
  discount: number;
  amount: number;
  CGSTAmount: number;
  SGSTAmount: number;
  IGSTAmount: number;
  CGSTRate: number;
  SGSTRate: number;
  IGSTRate: number;
  subTotal: number;
  GSTRate: number;
  GSTAmount: number;
}
