import { Catch, ExceptionFilter, ArgumentsHost, Logger, HttpCode } from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import { CommonUtils } from '../utilities/common.utils';
import { Request } from 'express';
import { HttpStatusCode } from 'axios';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';

@Catch(ThrottlerException)
export class ThrottlerExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ThrottlerExceptionFilter.name);

  catch(exception: ThrottlerException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest<ExtendedRequest>();

    const method = request.method;
    const url = request.url;
    const userId = request.userDetails?.userId;
    const statusCode = HttpStatusCode.TooManyRequests;

    this.logger.error(`[ERROR] ${method} ${url} - ${statusCode} - userId-[${userId}] - IP-[${CommonUtils.getIpFromReq(request)}] ${exception.message}`);

    response.status(statusCode).json({
      statusCode,
      message: 'Too many attempts. Please try again after some time.',
    });
  }
}
