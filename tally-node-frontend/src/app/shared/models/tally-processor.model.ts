export interface ITalleProcessorDataModel {
  requestId: string;
  status: 'in-progress' | 'success' | 'error';
  errorMsg: string | null;
}
