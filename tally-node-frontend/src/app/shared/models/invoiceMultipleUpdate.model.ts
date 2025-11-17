import { Nullable } from "primeng/ts-helpers";
import { FormControlType } from "./common.model";

export interface IMultipleInvoiceUpdate {
    id: number;
    voucherType: string;
    voucherTypeGUID: string;
    voucherNumberSerial: string;
    GSTRate: number;
    TCSRate: number;
    companyName: string;
    companyGSTIN: string;
    companyGstRegistration: string;
    companyGstRegistrationGUID: string;
    companyContactNo: string;
    companyEmail: string;
    companyPAN: string;
    companyAdd1: string;
    companyAdd2: string;
    companyCity: string;
    companyStateId: number;
    companyPin: string;


    partyName: string;
    partyGSTIN: string;
    partyContactNo: string;
    partyEmail: string;
    partyPAN: string;
    partyStateId: number;
    partyAdd1: string;
    partyAdd2: string;
    partyCity: string;
    partyPin: string;

    isShipToEnabled: boolean;
    isShipToSameAsBillTo: boolean;
    shipToName: string;
    shipToGSTIN: string;
    shipToContactNo: string;
    shipToEmail: string;
    shipToPAN: string;
    shipToStateId: number;
    shipToAdd1: string;
    shipToAdd2: string;
    shipToCity: string;
    shipToPin: string;
    companyGstRegistrationType: String,
    gstRegistrationState: String,
    gstRegistrationNumber: String,
    remarks: string
}

export interface IInvoiceMultipleUpdateForm extends FormControlType<IMultipleInvoiceUpdate> { }

export interface IInvoiceMultipleUpdatePayload {
    id: number[];
    valueToUpdate: Partial<Nullable<IMultipleInvoiceUpdate>>;
    companyId: number;
}