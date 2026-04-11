/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */

import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app/app.module';
import { ConfigService } from '@nestjs/config';
import { TConfiguration } from './configuration';

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule);
    const configService: ConfigService<TConfiguration, true> = app.get(ConfigService);
    const globalPrefix = configService.get<string>('GLOBAL_PREFIX');
    const port = configService.get<number>('PORT');
    app.setGlobalPrefix(globalPrefix);
    app.useGlobalPipes(new ValidationPipe({}));
    app.enableCors({
      origin: '*',
    });

    // Swagger configuration
    const swaggerConfig = new DocumentBuilder()
      .setTitle('BFF API')
      .setDescription('Backend For Frontend API documentation')
      .setVersion('1.0')
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup(`${globalPrefix}/docs`, app, document);

    await app.listen(port);
    Logger.log(`🚀 Application is running on: http://localhost:${port}/${globalPrefix}`);
    Logger.log(`📄 Swagger is running on: http://localhost:${port}/${globalPrefix}/docs`);
  } catch (error) {
    Logger.error(`❌ Error starting server: ${error}`);
    process.exit(1);
  }
}

bootstrap();
