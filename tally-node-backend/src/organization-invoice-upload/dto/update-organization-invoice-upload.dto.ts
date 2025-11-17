import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateOrganizationInvoiceUploadDto } from './create-organization-invoice-upload.dto';
import { IsEnum, IsNotEmpty, IsNumber } from 'class-validator';
import { EInvoiceUploadModule } from 'src/common/utilities/db.utils';

export class UpdateOrganizationInvoiceUploadDto extends PartialType(CreateOrganizationInvoiceUploadDto) {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;

  @ApiProperty({
    enum: EInvoiceUploadModule,
  })
  @IsEnum(EInvoiceUploadModule)
  @IsNotEmpty()
  module: EInvoiceUploadModule;
}
