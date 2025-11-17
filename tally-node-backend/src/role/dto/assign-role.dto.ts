import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsArray } from 'class-validator';

export class AssignRoleDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  userId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;

  @ApiProperty({
    type: [Number],
  })
  @IsArray()
  addRole: number[];

  @ApiProperty({
    type: [Number],
  })
  @IsArray()
  removeRole: number[];
}
