import { NodeSDK } from '@opentelemetry/sdk-node';
import { Resource } from '@opentelemetry/resources';
import {
  SEMRESATTRS_SERVICE_NAME,
  SEMRESATTRS_SERVICE_VERSION,
  SEMRESATTRS_DEPLOYMENT_ENVIRONMENT,
  SEMRESATTRS_SERVICE_NAMESPACE,
} from '@opentelemetry/semantic-conventions';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';

export const otelSdk = new NodeSDK({
  resource: new Resource({
    [SEMRESATTRS_SERVICE_NAME]:
      process.env.OTEL_SERVICE_NAME || 'service-system',
    [SEMRESATTRS_SERVICE_VERSION]:
      process.env.SERVICE_VERSION || '1.0.0',
    [SEMRESATTRS_DEPLOYMENT_ENVIRONMENT]:
      process.env.NODE_ENV || 'development',
    [SEMRESATTRS_SERVICE_NAMESPACE]: 'tegasus-microservices',
  }),
  traceExporter: new OTLPTraceExporter({
    url:
      process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT ||
      process.env.OTEL_EXPORTER_OTLP_ENDPOINT ||
      'http://otel-collector:4318/v1/traces',
  }),
  instrumentations: [
    getNodeAutoInstrumentations({
      '@opentelemetry/instrumentation-fs': { enabled: false },
      '@opentelemetry/instrumentation-http': { enabled: true },
      '@opentelemetry/instrumentation-express': { enabled: true },
      '@opentelemetry/instrumentation-mongoose': { enabled: true },
    }),
  ],
});

export async function startTracing() {
  if (process.env.OTEL_ENABLED === 'false') return;

  try {
    await otelSdk.start();
    // eslint-disable-next-line no-console
    console.log('OpenTelemetry tracing initialized');
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error initializing OpenTelemetry tracing:', error);
  }

  process.on('SIGTERM', () => {
    otelSdk
      .shutdown()
      .catch((error) => {
        // eslint-disable-next-line no-console
        console.error('Error terminating OpenTelemetry tracing:', error);
      })
      .finally(() => process.exit(0));
  });
}
