import pkgNodeSdk from '@opentelemetry/sdk-node';
const { NodeSDK } = pkgNodeSdk;

import pkgResources from '@opentelemetry/resources';
const { resourceFromAttributes } = pkgResources;

import pkgSemantic from '@opentelemetry/semantic-conventions';
const { SemanticResourceAttributes } = pkgSemantic;

import pkgAuto from '@opentelemetry/auto-instrumentations-node';
const { getNodeAutoInstrumentations } = pkgAuto;

import pkgTraceExporter from '@opentelemetry/exporter-trace-otlp-http';
const { OTLPTraceExporter } = pkgTraceExporter;

import pkgMetricExporter from '@opentelemetry/exporter-metrics-otlp-http';
const { OTLPMetricExporter } = pkgMetricExporter;

import pkgSdkMetrics from '@opentelemetry/sdk-metrics';
const { PeriodicExportingMetricReader } = pkgSdkMetrics;

const sdk = new NodeSDK({
  resource: resourceFromAttributes({
    [SemanticResourceAttributes.SERVICE_NAME]:
      process.env.OTEL_SERVICE_NAME || 'service-auth',
    [SemanticResourceAttributes.SERVICE_VERSION]:
      process.env.SERVICE_VERSION || '1.0.0',
    [SemanticResourceAttributes.DEPLOYMENT_ENVIRONMENT]:
      process.env.NODE_ENV || 'development',
    [SemanticResourceAttributes.SERVICE_NAMESPACE]: 'tegasus-microservices',
  }),
  traceExporter: new OTLPTraceExporter({
    url:
      process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT ||
      process.env.OTEL_EXPORTER_OTLP_ENDPOINT ||
      'http://otel-collector:4318/v1/traces',
  }),
  metricReader: new PeriodicExportingMetricReader({
    exporter: new OTLPMetricExporter({
      url:
        process.env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT ||
        process.env.OTEL_EXPORTER_OTLP_ENDPOINT ||
        'http://otel-collector:4318/v1/metrics',
    }),
    exportIntervalMillis: 10000,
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
  if (process.env.OTEL_ENABLED === 'false') {
    console.log('OpenTelemetry tracing disabled (OTEL_ENABLED=false)');
    return;
  }

  try {
    await sdk.start();
    console.log('OpenTelemetry tracing initialized');
  } catch (error) {
    console.error('Error initializing OpenTelemetry tracing:', error);
  }

  process.on('SIGTERM', () => {
    sdk
      .shutdown()
      .catch((error) =>
        console.error('Error terminating OpenTelemetry tracing:', error),
      )
      .finally(() => process.exit(0));
  });
}

export default sdk;
