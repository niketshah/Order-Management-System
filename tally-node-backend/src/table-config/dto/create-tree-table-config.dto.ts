import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';

export type ICheckboxState = {
  checked: boolean;
  partialChecked: boolean;
};

export type IFlatPayload = Record<string, ICheckboxState>;

export class CreateTreeTableConfigDto {
  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  companyId: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  tableName: string;

  @ApiPropertyOptional({
    type: Object,
  })
  @IsOptional()
  @ValidateNested()
  configuration: IFlatPayload;
}
