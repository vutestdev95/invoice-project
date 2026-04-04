class Configuration {
  NODE_ENV: string;
  IS_DEV: boolean;
  PORT: number;
  GLOBAL_PREFIX: string;

  constructor() {
    this.NODE_ENV = process.env.NODE_ENV || 'development';
    this.IS_DEV = this.NODE_ENV === 'development';
    this.GLOBAL_PREFIX = process.env.GLOBAL_PREFIX || 'api/v1';
    this.PORT = process.env.PORT ? Number.parseInt(process.env.PORT) : 3300;
  }
}

export const configuration = new Configuration();
export type TConfiguration = typeof configuration;
