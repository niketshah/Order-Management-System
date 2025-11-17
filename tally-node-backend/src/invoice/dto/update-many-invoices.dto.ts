import { ApiPropertyOptional } from "@nestjs/swagger";
import { ArrayNotEmpty, IsArray, IsNumber, IsOptional, IsString, IsBoolean } from "class-validator";

export class UpdateManyInvoicesDto {
    @ApiPropertyOptional({
        type: [Number],
    })
    @ArrayNotEmpty()
    @IsArray()
    @IsNumber({}, { each: true })
    id: number[];

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    companyId: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    voucherType: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    voucherNumberSerial: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    voucherTypeGUID: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    companyName: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    companyGstRegistration: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    companyGstRegistrationGUID: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    companyGSTIN: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    companyContactNo: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    companyEmail: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    companyPAN: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    companyStateId: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    companyAdd1: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    companyAdd2: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    companyCity: string;

    @ApiPropertyOptional()
    @IsOptional()
    companyPin: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    partyName: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    partyGSTIN: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    partyContactNo: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    partyEmail: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    partyPAN: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    partyStateId: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    partyAdd1: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    partyAdd2: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    partyCity: string;

    @ApiPropertyOptional()
    @IsOptional()
    partyPin: string;

    @ApiPropertyOptional()
    @IsBoolean()
    @IsOptional()
    isShipToEnabled: boolean;

    @ApiPropertyOptional()
    @IsBoolean()
    @IsOptional()
    isShipToSameAsBillTo: boolean;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    shipToName: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    shipToGSTIN: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    shipToContactNo: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    shipToEmail: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    shipToPAN: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    shipToStateId: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    shipToAdd1: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    shipToAdd2: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    shipToCity: string;

    @ApiPropertyOptional()
    @IsOptional()
    shipToPin: string;


    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    GSTRate: number;


    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    TCSRate: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    remarks: string;

}