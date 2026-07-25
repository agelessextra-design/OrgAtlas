import { monitorEventLoopDelay } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import { buildApp } from './app.js';

const rawPort = process.env.PORT ?? '3000';
if (!/^\d+$/.test(rawPort)) throw new Error('PORT must be a positive integer.');
const port = Number(rawPort);
if (!Number.isSafeInteger(port) || port < 1 || port > 65_535) {
  throw new Error('PORT must be between 1 and 65535.');
}

const host = process.env.HOST ?? '127.0.0.1';
const webRoot = fileURLToPath(new URL('../../web/dist/', import.meta.url));
const eventLoopMonitor = process.env.BENCHMARK_METRICS_ENABLED === 'true'
  ? monitorEventLoopDelay({ resolution: 10 })
  : undefined;
eventLoopMonitor?.enable();
const app = buildApp({
  webRoot,
  ...(eventLoopMonitor === undefined
    ? {}
    : { benchmarkMetrics: { eventLoopDelayP95Ms: () => eventLoopMonitor.percentile(95) / 1_000_000 } })
});
let closing = false;

const shutdown = async (signal: NodeJS.Signals): Promise<void> => {
  if (closing) return;
  closing = true;
  process.stdout.write(`Civic Canopy received ${signal}; closing.\n`);
  eventLoopMonitor?.disable();
  await app.close();
};

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    void shutdown(signal);
  });
}

try {
  await app.listen({ host, port });
  process.stdout.write(`Civic Canopy listening at http://${host}:${String(port)}\n`);
} catch (error) {
  eventLoopMonitor?.disable();
  const message = error instanceof Error ? error.message : 'Unknown startup error';
  process.stderr.write(`Civic Canopy failed to start: ${message}\n`);
  process.exitCode = 1;
}
