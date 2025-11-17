import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';

export class FetchOutstandingDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty({ message: responseMessage.invalidFieldConnectorMsg('retailer') })
  retailer: string;
}
