import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsArray, IsString, IsOptional, ArrayNotEmpty, ArrayMinSize, IsInt, IsNumber } from 'class-validator';
import { EUserTypes } from 'src/common/utilities/db.utils';

class CreateRolePermissionDto {
  @ApiProperty({
    type: [Number],
    minItems: 1,
  })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMinSize(1)
  @IsInt({ each: true })
  operation: number[];

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  moduleId: number;
}

export class CreateRoleDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    type: [CreateRolePermissionDto],
    minItems: 1,
  })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMinSize(1)
  rolePermission: CreateRolePermissionDto[];

  @ApiPropertyOptional({
    type: String,
    enum: EUserTypes,
  })
  @IsString()
  @IsOptional()
  userType: EUserTypes;
}
