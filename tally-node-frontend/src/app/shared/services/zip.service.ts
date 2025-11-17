import { inject, Injectable } from '@angular/core';
import saveAs from 'file-saver';
import JSZip from 'jszip';
import { lastValueFrom } from 'rxjs';
import { SharedService } from './shared.service';

@Injectable({
  providedIn: 'root'
})
export class ZipService {
  sharedService = inject(SharedService);

  async downloadZipFromUrls(files: { url: string; name: string; id: number; invoiceNumber: string }[], zipFileName: string) {
    const zip = new JSZip();

    const filePromises = files.map(async (file) => {
      const blob = await lastValueFrom(this.sharedService.getFileBySignedUrl(file.url));
      zip.file(`${file.invoiceNumber?.replaceAll('/', '_')}_${file.id}_${file.name?.replaceAll('/', '_')}`, blob);
    });

    await Promise.all(filePromises);

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    saveAs(zipBlob, zipFileName);
  }

  async downloadZipFromBlobs(files: { blob: Blob; name: string; id: number; invoiceNumber: string }[], zipFileName: string) {
    const zip = new JSZip();

    const filePromises = files.map(async (file) => {
      zip.file(`${file.invoiceNumber?.replaceAll('/', '_')}_${file.id}_${file.name?.replaceAll('/', '_')}`, file.blob);
    });

    await Promise.all(filePromises);

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    saveAs(zipBlob, zipFileName);
  }
}
