import { HttpStatus } from '@nestjs/common';
import { HTTP_MESSAGE } from '@common/constants/enum/http-message.enum';
export class ResponseDto<T> {
  message: HTTP_MESSAGE = HTTP_MESSAGE.OK;
  data?: T;
  processId?: string;
  statusCode: HttpStatus = HttpStatus.OK;
  duration?: number;

  constructor(data: Partial<ResponseDto<T>>) {
    Object.assign(this, data);
  }
}
