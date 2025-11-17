import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateLeadDetailsDto {
  @ApiProperty()
  @IsString()
  designation: string;

  @ApiProperty()
  @IsString()
  noOfAcc: string;

  @ApiProperty()
  @IsString()
  volOfAcc: string;

  @ApiProperty()
  @IsString()
  currAccSoftware: string;

  @ApiProperty()
  @IsNotEmpty()
  industryId: number;

  @ApiProperty()
  @IsNotEmpty()
  leadId: number;

  constructor(designation: string, noOfAcc: string, volOfAcc: string, currAccSoftware: string, industryId: number, leadId: number) {
    this.designation = designation;
    this.noOfAcc = noOfAcc;
    this.volOfAcc = volOfAcc;
    this.currAccSoftware = currAccSoftware;
    this.industryId = industryId;
    this.leadId = leadId;
  }
}
