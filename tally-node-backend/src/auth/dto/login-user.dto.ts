import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsEmail, IsOptional, IsEnum } from 'class-validator';
import { ELoginFrom } from 'src/common/models/common.model';

export class LoginUserDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsNotEmpty()
  password: string;

  @ApiPropertyOptional({
    type: String,
    enum: ELoginFrom,
    default: ELoginFrom.WEB, // Set default value in ApiProperty
  })
  @IsEnum(ELoginFrom)
  @IsOptional()
  loginFrom: ELoginFrom = ELoginFrom.WEB;
}
