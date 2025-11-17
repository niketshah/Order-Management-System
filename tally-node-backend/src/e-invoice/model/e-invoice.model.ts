export interface IGenerateEInvoiceModel {
  Version: string; //1.1
  TranDtls: {
    TaxSch: string; // GST
    SupTyp: string; // B2B
    RegRev: string; // N
  };
  DocDtls: {
    Typ: string;
    No: string;
    Dt: string; // DD/MM/YYYY
  };
  SellerDtls: {
    Gstin: string;
    LglNm: string;
    TrdNm: string;
    Addr1: string;
    Addr2: string;
    Loc: string;
    Pin: number;
    Stcd: string;
  };
  BuyerDtls: {
    Gstin: string;
    LglNm: string;
    TrdNm: string;
    Pos: string;
    Addr1: string;
    Addr2: string;
    Loc: string;
    Pin: number;
    Stcd: string; // first two digit of buyer gst
  };
  DispDtls?: {
    Nm: string;
    Addr1: string;
    Addr2: string;
    Loc: string;
    Pin: number;
    Stcd: string;
  };
  ShipDtls?: {
    Gstin: string;
    LglNm: string;
    TrdNm: string;
    Addr1: string;
    Addr2: string;
    Loc: string;
    Pin: number;
    Stcd: string;
  };
  ItemList: IGenerateEInvoiceItemListModel[];
  EwbDtls?: IGenerateEWayByIRN;
  ValDtls: {
    AssVal: number;
    CgstVal: number;
    SgstVal: number;
    IgstVal: number;
    CesVal: number;
    StCesVal: number;
    OthChrg: number;
    RndOffAmt: number;
    TotInvVal: number;
  };
  AckNo?: number; // it will come in response
}
export interface IGenerateEInvoiceItemListModel {
  SlNo: string; // index
  PrdDesc: string;
  IsServc: string; // 'Y'/ 'N'
  HsnCd: string;
  Qty: number;
  Unit: string;
  UnitPrice: number;
  TotAmt: number;
  Discount: number;
  AssAmt: number;
  GstRt: number;
  IgstAmt: number;
  CgstAmt: number;
  SgstAmt: number;
  CesRt: number;
  CesAmt: number;
  CesNonAdvlAmt: number;
  TotItemVal: number;
}

export interface IGenerateEWayByIRN {
  Irn?: string;
  TransId?: string;
  TransName?: string;
  Distance: number;
  TransDocNo?: string;
  TransDocDt: string; // DD/MM/YYYY
  VehNo?: string;
  VehType?: string;
  TransMode?: string;
}
