import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString } from 'class-validator';
import { SocketConstants } from 'src/common/constants/socket.constant';

export class CreateTallyXmlDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
  })
  file: any;

  @ApiProperty({
    type: String,
  })
  @IsString()
  @IsIn(Object.values(SocketConstants.XML_FILE_TYPE))
  xmlType: string;
}
