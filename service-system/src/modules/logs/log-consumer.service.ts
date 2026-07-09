import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as amqp from 'amqplib';
import { LogsService } from './logs.service';
import { CreateLogDto } from './dto/create-log.dto';

/**
 * Consumes log events from RabbitMQ exchange "system.logs" (topic)
 * and persists them to MongoDB via LogsService.
 *
 * Exchange:   system.logs  (type: topic, durable: true)
 * Queue:      system.logs.persist
 * Routing key: log.#  (matches all log events)
 */
@Injectable()
export class LogConsumerService implements OnModuleInit {
  private readonly logger = new Logger(LogConsumerService.name);
  private readonly EXCHANGE = 'system.logs';
  private readonly QUEUE = 'system.logs.persist';
  private readonly ROUTING_KEY = 'log.#';

  constructor(private readonly logsService: LogsService) {}

  async onModuleInit() {
    const rabbitmqUrl =
      process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmq:5672';

    try {
      const connection = await amqp.connect(rabbitmqUrl);
      const channel = await connection.createChannel();

      await channel.assertExchange(this.EXCHANGE, 'topic', { durable: true });
      const q = await channel.assertQueue(this.QUEUE, { durable: true });
      await channel.bindQueue(q.queue, this.EXCHANGE, this.ROUTING_KEY);

      channel.prefetch(10);
      this.logger.log(
        `Listening for log events on exchange "${this.EXCHANGE}" → queue "${this.QUEUE}"`,
      );

      channel.consume(
        q.queue,
        async (msg) => {
          if (!msg) return;
          try {
            const payload: CreateLogDto = JSON.parse(msg.content.toString());
            await this.logsService.persistFromQueue(payload);
            channel.ack(msg);
          } catch (err) {
            this.logger.error('Failed to process log message', err);
            channel.nack(msg, false, false); // dead-letter on failure
          }
        },
        { noAck: false },
      );

      connection.on('error', (err) => {
        this.logger.error('RabbitMQ connection error', err);
      });
    } catch (err) {
      this.logger.warn(
        `RabbitMQ not available, log consumer disabled: ${err.message}`,
      );
    }
  }
}
