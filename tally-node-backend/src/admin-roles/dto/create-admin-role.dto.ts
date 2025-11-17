import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize, ArrayNotEmpty, IsArray, IsNotEmpty, IsString } from 'class-validator';
import { EAdminModules, EAdminOperations } from 'src/common/utilities/db.utils';

class CreateAdminModulePermission {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMinSize(1)
  @IsString({ each: true })
  operations: EAdminOperations[];

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  module: EAdminModules;
}

export class CreateAdminRoleDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  roleName: string;

  @ApiProperty({
    type: [CreateAdminModulePermission],
    minItems: 1,
  })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMinSize(1)
  permissions: CreateAdminModulePermission[];
}
