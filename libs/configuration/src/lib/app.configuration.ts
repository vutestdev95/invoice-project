import { IsNumber } from 'class-validator';

export class AppConfiguration {
  @IsNumber()
  PORT: number;
  constructor() {
    this.PORT = process.env['PORT'] ? Number.parseInt(process.env['PORT']) : 4000;
  }
}
