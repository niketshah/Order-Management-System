import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsNotEmpty, IsEnum } from 'class-validator';
import { ECommentType } from 'src/common/utilities/db.utils';

export class ListCommentsDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  page: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  limit: string;

  @ApiProperty({
    type: String,
    enum: ECommentType,
  })
  @IsEnum(ECommentType)
  @IsNotEmpty()
  type: ECommentType;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  id: string;
}
