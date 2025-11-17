import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsNumber, IsBoolean, Min } from 'class-validator';

export class ManageCreditDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  assignUnlimited: boolean;

  @ApiPropertyOptional({
    type: Number,
    minimum: 0,
  })
  @IsOptional()
  @Min(0)
  creditAssign: number;

  @ApiPropertyOptional({
    type: Number,
    minimum: 0,
  })
  @IsOptional()
  @Min(0)
  creditReturned: number;
}
