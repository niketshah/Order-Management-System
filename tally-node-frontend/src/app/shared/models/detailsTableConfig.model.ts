export class DetailsTableConfig {
  display: boolean;
  apiUrl: string;
  detailsTableHeader: string;
  columns: any[];
  audit: boolean;
  entityName: string;
  param: string;

  constructor(
    display: boolean = false,
    apiUrl: string = '',
    detailsTableHeader: string = '',
    columns: any[] = [],
    audit: boolean = false,
    entityName: string = '',
    param: string = ''
  ) {
    this.display = display;
    this.apiUrl = apiUrl;
    this.detailsTableHeader = detailsTableHeader;
    this.columns = columns;
    this.audit = audit;
    this.entityName = entityName;
    this.param = param;
  }
}
