import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Observable, catchError, tap } from 'rxjs';
import { getProcessId } from '@common/utils/string.util';
import { RequestEnum } from '@common/constants/enum/request.enum';

@Injectable()
export class LoggerInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, originalUrl, body } = request;
    const processId = getProcessId();
    const startTime = Date.now();

    request[RequestEnum.PROCESS_ID] = processId;
    request[RequestEnum.START_TIME] = startTime;

    Logger.log(
      `HTTP >> Start process ${processId} - [${method}] ${originalUrl} at ${startTime} - Input: ${JSON.stringify(body)}`,
    );

    return next.handle().pipe(
      tap((data) => {
        const duration = Date.now() - startTime;
        Logger.log(
          `HTTP << End process ${processId} - [${method}] ${originalUrl} at ${Date.now()} - Duration: ${duration}ms - Output: ${JSON.stringify(data)}`,
        );
      }),
      catchError((err) => {
        const duration = Date.now() - startTime;
        Logger.log(
          `HTTP << End process ${processId} - [${method}] ${originalUrl} at ${Date.now()} - Duration: ${duration}ms - Error: ${err.message}`,
        );
        throw err;
      }),
    );
  }
}
