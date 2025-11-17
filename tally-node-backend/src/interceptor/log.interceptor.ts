import { Injectable, NestInterceptor, ExecutionContext, CallHandler, HttpStatus, Logger } from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { IResponse } from 'src/interface/response.interface';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { v4 as uuid } from 'uuid';

@Injectable()
export class LogInterceptor<T> implements NestInterceptor<T, IResponse<T>> {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<IResponse<T>> {
    const req = context.switchToHttp().getRequest<ExtendedRequest>();
    const { method, url } = req;
    const now = Date.now();
    const requestId = uuid();
    this.logger.log(`[${requestId}] --> [REQUEST] ${method} ${url}`);
    return next.handle().pipe(
      tap(data => {
        const res = context.switchToHttp().getResponse();
        const statusCode = res.statusCode;
        const duration = Date.now() - now;
        this.logger.log(`[${requestId}] <-- [RESPONSE] ${method} ${url} - ${statusCode} - ${duration}ms`);
      }),
      catchError(err => {
        const statusCode = err.status || 500;
        const duration = Date.now() - now;
        this.logger.error(`[${requestId}] <-- [ERROR] ${method} ${url} - ${statusCode} - ${duration}ms - userId-[${req.userDetails?.userId}] ${err.message}`);
        return throwError(() => err);
      }),
    );
  }
}
