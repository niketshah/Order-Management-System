import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateOperationDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  operationName: string;
}

export class UpdateOperationDto extends CreateOperationDto {}
