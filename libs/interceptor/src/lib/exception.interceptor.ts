import { CallHandler, ExecutionContext, HttpException, HttpStatus, Logger, NestInterceptor } from '@nestjs/common';
import { catchError, EMPTY, map, Observable } from 'rxjs';
import { RequestEnum } from '@common/constants/enum/request.enum';
import { ResponseDto } from '@common/interfaces/gateway/response.interface';
import { HTTP_MESSAGE } from '@common/constants/enum/http-message.enum';

export class ExceptionInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ExceptionInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const cxt = context.switchToHttp();
    const request: Request & {
      [RequestEnum.PROCESS_ID]: string;
      [RequestEnum.START_TIME]: number;
    } = cxt.getRequest();

    const processId = request[RequestEnum.PROCESS_ID];
    const startTime = request[RequestEnum.START_TIME];
    const response = cxt.getResponse();

    return next.handle().pipe(
      map((data: ResponseDto<unknown>) => {
        data.duration = Date.now() - startTime;
        data.processId = processId;
        return data;
      }),
      catchError((err) => {
        this.logger.error(err);
        const duration = Date.now() - startTime;
        const code = this.extractStatusCode(err);
        const message = this.mapStatusToMessage(code);

        response.status(code).json(
          new ResponseDto({
            data: null,
            message,
            statusCode: code,
            duration,
            processId,
          }),
        );
        return EMPTY;
      }),
    );
  }

  private extractStatusCode(err: any): number {
    if (err instanceof HttpException) {
      return err.getStatus();
    }
    if (typeof err?.statusCode === 'number' && err.statusCode >= 400) {
      return err.statusCode;
    }
    if (typeof err?.response?.statusCode === 'number' && err.response.statusCode >= 400) {
      return err.response.statusCode;
    }
    return HttpStatus.INTERNAL_SERVER_ERROR;
  }

  private mapStatusToMessage(statusCode: number): HTTP_MESSAGE {
    const statusMessageMap: Partial<Record<number, HTTP_MESSAGE>> = {
      [HttpStatus.BAD_REQUEST]: HTTP_MESSAGE.BAD_REQUEST,
      [HttpStatus.UNAUTHORIZED]: HTTP_MESSAGE.UNAUTHORIZED,
      [HttpStatus.FORBIDDEN]: HTTP_MESSAGE.FORBIDDEN,
      [HttpStatus.NOT_FOUND]: HTTP_MESSAGE.NOT_FOUND,
      [HttpStatus.INTERNAL_SERVER_ERROR]: HTTP_MESSAGE.INTERNAL_SERVER_ERROR,
    };
    return statusMessageMap[statusCode] || HTTP_MESSAGE.INTERNAL_SERVER_ERROR;
  }
}
