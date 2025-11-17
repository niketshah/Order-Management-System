import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsEnum } from 'class-validator';
import { EFileUploadModule } from 'src/common/utilities/db.utils';

export class FileUploadDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
  })
  file: any;

  @ApiProperty({
    type: String,
    enum: EFileUploadModule,
  })
  @IsEnum(EFileUploadModule)
  @IsNotEmpty()
  moduleName: EFileUploadModule;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  refId: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  fieldName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  companyId: number;
}

export class GetFileBySignedUrlDto {
  signedUrl: string;
}
