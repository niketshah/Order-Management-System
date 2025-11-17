export interface ICreditStore {
  data: number;
  loading: boolean;
  error: string;
}

export interface ICommonState {
  credit: ICreditStore;
}
