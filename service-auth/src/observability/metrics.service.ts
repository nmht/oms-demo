import { Injectable } from '@nestjs/common';
import { metrics } from '@opentelemetry/api';
import * as promClient from 'prom-client';

@Injectable()
export class MetricsService {
  private readonly meter = metrics.getMeter('service-user', '1.0.0');
  private readonly registry = new promClient.Registry();

  // OpenTelemetry metrics
  private readonly httpRequestsTotal = this.meter.createCounter('http_requests_total', {
    description: 'Total number of HTTP requests',
  });

  private readonly httpRequestDuration = this.meter.createHistogram('http_request_duration_seconds', {
    description: 'Duration of HTTP requests in seconds',
    boundaries: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1, 2, 5, 10],
  });

  private readonly activeConnections = this.meter.createUpDownCounter('active_connections', {
    description: 'Number of active connections',
  });

  // Prometheus metrics
  private readonly promHttpRequestsTotal = new promClient.Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status_code'],
    registers: [this.registry],
  });

  private readonly promHttpRequestDuration = new promClient.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1, 2, 5, 10],
    registers: [this.registry],
  });

  private readonly promActiveUsers = new promClient.Gauge({
    name: 'active_users_total',
    help: 'Total number of active users',
    registers: [this.registry],
  });

  private readonly promDatabaseConnections = new promClient.Gauge({
    name: 'database_connections_active',
    help: 'Number of active database connections',
    registers: [this.registry],
  });

  private readonly promAuthAttempts = new promClient.Counter({
    name: 'auth_attempts_total',
    help: 'Total number of authentication attempts',
    labelNames: ['result'],
    registers: [this.registry],
  });

  constructor() {
    // Register default metrics
    promClient.collectDefaultMetrics({ register: this.registry });
  }

  // Record HTTP request metrics
  recordHttpRequest(method: string, route: string, statusCode: number, duration: number) {
    const labels = { method, route, status_code: statusCode.toString() };
    
    // OpenTelemetry
    this.httpRequestsTotal.add(1, labels);
    this.httpRequestDuration.record(duration, labels);
    
    // Prometheus
    this.promHttpRequestsTotal.inc(labels);
    this.promHttpRequestDuration.observe(labels, duration);
  }

  // Record authentication attempts
  recordAuthAttempt(result: 'success' | 'failure') {
    this.promAuthAttempts.inc({ result });
  }

  // Update active users count
  updateActiveUsers(count: number) {
    this.promActiveUsers.set(count);
  }

  // Update database connections
  updateDatabaseConnections(count: number) {
    this.promDatabaseConnections.set(count);
  }

  // Increment active connections
  incrementActiveConnections() {
    this.activeConnections.add(1);
  }

  // Decrement active connections
  decrementActiveConnections() {
    this.activeConnections.add(-1);
  }

  // Get Prometheus metrics
  async getMetrics(): Promise<string> {
    return this.registry.metrics();
  }

  // Get registry for external use
  getRegistry(): promClient.Registry {
    return this.registry;
  }
}
