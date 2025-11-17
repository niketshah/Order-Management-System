import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { IResponsePayload } from '../../shared/models/common.model';
import { EModuleType, IBulkFiles, IBulkUploadColumns } from '../../shared/models/bulkUpload.model';
import { firstValueFrom } from 'rxjs';
import { IBulkUploadInvoiceColumns } from '../../shared/models/bulkUploadInvoice.model';

@Injectable({
  providedIn: 'root'
})
export class BulkUploadService {
  apiUrl = environment.APIUrl;

  http = inject(HttpClient);
  localStorageService = inject(LocalStorageService);

  reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  uploadBulkInvoices(data: FormData) {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.post<IResponsePayload<unknown>>(this.apiUrl + `/bulk-upload?companyId=${companyId}`, data, {
      headers: {}
    });
  }

  getMappedHeader<T extends IBulkUploadColumns | IBulkUploadInvoiceColumns>(headers: string[], module: EModuleType) {
    const companyId = this.localStorageService.getCompanyId();
    return this.http.post<IResponsePayload<Partial<Record<keyof T, string>>>>(`${this.apiUrl}/bulk-upload/mappedHeader?companyId=${companyId}&moduleType=${module}`, headers, {
      headers: this.reqHeader
    });
  }

  async getMappedHeaderPromise<T extends IBulkUploadColumns | IBulkUploadInvoiceColumns>(
    headers: string[],
    module: EModuleType
  ): Promise<IResponsePayload<Partial<Record<keyof T, string>>>> {
    return await firstValueFrom(this.getMappedHeader<T>(headers, module));
  }

  getExpenseUploads(userParam: string) {
    const companyId = this.localStorageService.getCompanyId();
    if (companyId && userParam) {
      userParam += `&companyId=${companyId}`;
    }

    return this.http.get<IResponsePayload<IBulkFiles[]>>(this.apiUrl + `/bulk-upload${userParam}`, {
      headers: this.reqHeader
    });
  }

  getUploadList(module: EModuleType) {
    let userParam = `?moduleType=${module}`;
    const companyId = this.localStorageService.getCompanyId();
    if (companyId && userParam) {
      userParam += `&companyId=${companyId}`;
    }
    return this.http.get<IResponsePayload<IBulkFiles[]>>(this.apiUrl + `/bulk-upload/fileList${userParam}`, {
      headers: this.reqHeader
    });
  }
}
