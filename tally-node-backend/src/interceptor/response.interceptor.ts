import { Injectable, NestInterceptor, ExecutionContext, CallHandler, HttpStatus } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { IResponse, IResponseObj } from 'src/interface/response.interface';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, IResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<IResponse<T>> {
    return next.handle().pipe(
      map(data => {
        const returnObject: IResponseObj<T> = {
          statusCode: HttpStatus.OK,
          data: data?.data,
          message: data?.message,
          totalCount: data?.totalCount,
          moduleNames: data?.moduleNames,
          lastSyncTime: data?.lastSyncTime,
          pagination: data?.pagination,
          step: data?.step,
        };
        return returnObject;
      }),
    );
  }
}
