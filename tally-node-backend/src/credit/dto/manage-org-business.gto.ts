import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class ManageOrgBusinessDto {
    @ApiProperty()
    @IsNotEmpty()
    @IsNumber()
    orgId: number;

    @ApiProperty()
    @IsNotEmpty()
    @IsNumber()
    noOfUser: number;

    @ApiProperty()
    @IsNotEmpty()
    @IsNumber()
    noOfBusiness: number;
}
