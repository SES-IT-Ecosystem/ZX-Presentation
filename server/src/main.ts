// src/main.ts

// 1. ADD THIS PATCH AT THE VERY TOP ------------------------
(BigInt.prototype as any).toJSON = function () {
  return this.toString();
};
// ----------------------------------------------------------

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: 'http://localhost:8080',
    credentials: true,
    allowedHeaders: ['Authorization', 'Content-Type'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  });

  await app.listen(4000);
}
bootstrap();