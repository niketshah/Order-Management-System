import { PartialType } from '@nestjs/swagger';
import { CreateOrderStockMasterDTO } from './create-order-stock-master.dto';

export class UpdateOrderStockMasterDTO extends PartialType(CreateOrderStockMasterDTO) {}
