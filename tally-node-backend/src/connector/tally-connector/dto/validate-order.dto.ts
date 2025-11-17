import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';

class ValidateOrderItemsDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty({ message: responseMessage.invalidFieldConnectorMsg('itemSKU') })
  itemSKU: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty({ message: responseMessage.invalidFieldConnectorMsg('variation') })
  variation: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty({ message: responseMessage.invalidFieldConnectorMsg('quantity') })
  quantity: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty({ message: responseMessage.invalidFieldConnectorMsg('price') })
  price: number;
}

export class ValidateOrderDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty({ message: responseMessage.invalidFieldConnectorMsg('retailerId') })
  retailerId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty({ message: responseMessage.invalidFieldConnectorMsg('orderPlacementId') })
  orderPlacementId: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty({ message: responseMessage.invalidFieldConnectorMsg('“quantityTotal”') })
  quantityTotal: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty({ message: responseMessage.invalidFieldConnectorMsg('priceTotal') })
  priceTotal: number;

  @ApiProperty({
    type: [ValidateOrderItemsDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMinSize(1)
  @Type(() => ValidateOrderItemsDto)
  items: ValidateOrderItemsDto[];
}
