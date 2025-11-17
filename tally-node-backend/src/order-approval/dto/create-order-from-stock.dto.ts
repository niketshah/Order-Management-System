import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';

export class CreateOrderFromStockItemDto {
  @ApiProperty()
  @IsNumber()
  @IsNumber()
  orderStockMasterId: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  quantity: number;
}

export class CreateOrderFromStockDto {
  @ApiProperty({ type: [CreateOrderFromStockItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderFromStockItemDto)
  items: CreateOrderFromStockItemDto[];
}
