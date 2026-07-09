import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
// import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { AppModule } from './app.module';
// import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { startTracing } from './observability/tracing';

async function bootstrap() {
  await startTracing();
  mongoose.set('debug', true); // print logs on container
  const app = await NestFactory.create(AppModule);

  const { SYSTEM_SERVICE_PORT } = process.env;

  // Connect to RabbitMQ as a microservice client
  // app.connectMicroservice<MicroserviceOptions>({
  //   transport: Transport.RMQ,
  //   options: {
  //     urls: [process.env.RABBITMQ_URL || 'amqp://rabbitmq:5672'],
  //     queue: 'system_queue',
  //     queueOptions: {
  //       durable: false,
  //     },
  //   },
  // });

  // Enable validation pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const port = SYSTEM_SERVICE_PORT || 3030;

  // Start all microservices and the main application
  await app.startAllMicroservices();
  await app.listen(port);
  console.log(`System Service is running on port ${port}`);
}

// function safeStringify(obj: any): string {
//   try {
//     const s = JSON.stringify(obj);
//     return s.length > 10_000 ? s.slice(0, 10_000) + '...<truncated>' : s;
//   } catch {
//     return '[unserializable]';
//   }
// }

void bootstrap();
