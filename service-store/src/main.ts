import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import mongoose from 'mongoose';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  mongoose.set('debug', true); // print logs on container
  const app = await NestFactory.create(AppModule);
  const port = process.env.STORE_SERVICE_PORT || 3021;

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [process.env.RABBITMQ_URL || 'amqp://rabbitmq:5672'],
      queue: 'store_events',
      queueOptions: {
        durable: true,
      },
    },
  });

  app.useGlobalPipes(new ValidationPipe());
  await app.startAllMicroservices();
  await app.listen(port);
  console.log(`Store Service is running on port ${port}`);
}

// function safeStringify(obj: any): string {
//   try {
//     const s = JSON.stringify(obj);
//     // Truncate extremely large bodies to 10KB
//     return s.length > 10_000 ? s.slice(0, 10_000) + '...<truncated>' : s;
//   } catch {
//     return '[unserializable]';
//   }
// }

bootstrap();
