import { BaseConfiguration } from '@common/configuration/base.configuration';
import { AppConfiguration } from '@common/configuration/app.configuration';

class Configuration extends BaseConfiguration implements AppConfiguration {
  PORT: number;
  constructor() {
    super();
    this.validate();
  }
}

export const configuration = new Configuration();
export type TConfiguration = typeof configuration;
