import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsString } from "class-validator";


export class ExtendPlanDateDto {

    @ApiProperty()
    @IsNotEmpty()
    @IsNumber()
    id: number

    @ApiProperty()
    @IsNotEmpty()
    @IsNumber()
    planId: number

    @ApiProperty()
    @IsNotEmpty()
    @IsString()
    oldDate: string

    @ApiProperty()
    @IsNotEmpty()
    @IsString()
    newDate: string
}