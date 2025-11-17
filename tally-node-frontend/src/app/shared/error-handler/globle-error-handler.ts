// src/app/core/handlers/global-error.handler.ts
import { ErrorHandler, Injectable } from '@angular/core';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  handleError(error: any): void {
    const chunkFailedMessage = /Loading chunk [\d]+ failed/;
    const lazyLoadImportFailedMessage = /Failed to fetch dynamically imported module/;

    if (chunkFailedMessage.test(error?.message) || lazyLoadImportFailedMessage.test(error?.message)) {
      console.warn('Chunk load error detected. Reloading...');
      window.location.reload();
    } else {
      console.error('Global Error:', error);
      // Optional: Log error to a server
    }
  }
}
