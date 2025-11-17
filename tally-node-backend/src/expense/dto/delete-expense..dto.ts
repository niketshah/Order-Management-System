import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsNotEmpty, IsNumber } from 'class-validator';

export class DeleteExpenseDto {
  @ApiProperty({
    type: [Number],
  })
  @ArrayNotEmpty()
  @IsArray()
  @IsNumber({}, { each: true })
  id: number[];

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;
}
