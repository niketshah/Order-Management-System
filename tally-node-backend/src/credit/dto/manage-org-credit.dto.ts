import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsNumber, IsBoolean, Min } from 'class-validator';

export class ManageOrgCreditDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  orgId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  isAssign: boolean;

  @ApiPropertyOptional({
    type: Number,
    minimum: 0,
  })
  @IsOptional()
  @Min(0)
  creditBalance: number;
}
