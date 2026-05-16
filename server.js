/**
 * ============================================================================
 * IOT TELEMETRY GATEWAY - High-Performance API Server
 * ============================================================================
 * 
 * Purpose:
 * This Express API gateway is engineered to handle massive concurrent telemetry
 * ingestion from 5G IoT devices with minimal latency and optimal resource usage.
 * 
 * Architecture Highlights:
 * 1. In-Memory Batching: Incoming telemetry payloads are collected in memory
 *    instead of being processed individually, reducing I/O overhead.
 * 2. Deferred Response: Clients receive immediate 202 Accepted responses,
 *    freeing their connections while the server processes data asynchronously.
 * 3. Dual Flush Trigger: Batches are flushed either when reaching 1,000 items
 *    or on a 2-second interval, whichever comes first. This ensures data is
 *    never held indefinitely while preventing unnecessary flushes.
 * 4. Event Loop Optimization: Uses non-blocking operations and minimal
 *    synchronous code to maximize Node.js event loop throughput.
 * ============================================================================
 */

import express from 'express';

// ============================================================================
// CONFIGURATION & CONSTANTS
// ============================================================================

const PORT = 3000;
const BATCH_SIZE_LIMIT = 1000;      // Flush when batch reaches this size
const BATCH_FLUSH_INTERVAL = 2000;  // Flush every 2 seconds (milliseconds)
const API_VERSION = 'v1';

// ============================================================================
// APPLICATION STATE
// ============================================================================

// In-memory telemetry batch buffer
// This array holds incoming telemetry payloads pending processing.
// Using a simple array provides O(1) push operations, which is critical
// for high-throughput scenarios.
let telemetryBatch = [];

// Track active flush operations to prevent concurrent flushes
let isFlushInProgress = false;

// Metrics for observability
const metrics = {
  totalReceived: 0,
  totalProcessed: 0,
  batchCount: 0,
  largestBatchSize: 0,
};

// ============================================================================
// INITIALIZATION
// ============================================================================

const app = express();

// Middleware: Parse incoming JSON payloads
// Using built-in Express JSON parser with size limit for security
app.use(express.json({ limit: '10mb' }));

// ============================================================================
// CORE BUSINESS LOGIC: BATCHING & FLUSHING
// ============================================================================

/**
 * Flushes the telemetry batch for processing.
 * 
 * Why This Approach?
 * - Defers I/O-heavy operations to a controlled moment rather than on every request
 * - Reduces function call overhead and context switching
 * - Allows the batch to grow to optimal sizes before processing
 * - Uses synchronous array operations (fast) followed by async processing
 * 
 * Performance Considerations:
 * - Uses destructuring to clear the array atomically: prevents race conditions
 * - Marks flush state to prevent concurrent flush attempts
 * - Processes metrics updates in-memory (negligible cost)
 */
async function flushTelemetryBatch() {
  // Guard against concurrent flush operations
  if (isFlushInProgress || telemetryBatch.length === 0) {
    return;
  }

  isFlushInProgress = true;

  try {
    // Atomically swap the batch with a new empty array
    // This ensures incoming requests during flush don't block on the old batch
    const batchToProcess = telemetryBatch;
    telemetryBatch = [];

    // Record metrics
    const batchSize = batchToProcess.length;
    metrics.totalProcessed += batchSize;
    metrics.batchCount += 1;
    metrics.largestBatchSize = Math.max(metrics.largestBatchSize, batchSize);

    // Log the flush event with a clean, terminal-friendly message
    const timestamp = new Date().toISOString();
    console.log(`⚡ [${timestamp}] Batch processed: ${batchSize} records.`);

    // ========================================================================
    // PROCESSING LOGIC (Placeholder)
    // ========================================================================
    // In a production system, this is where you would:
    // - Write to a database (bulk insert)
    // - Forward to a message queue (Kafka, RabbitMQ)
    // - Aggregate metrics
    // - Update caches
    //
    // For now, we simulate asynchronous processing with a setImmediate
    // to avoid blocking the event loop. In real scenarios, this would be
    // replaced with actual I/O operations (which are naturally async).
    // ========================================================================

    await new Promise((resolve) => {
      setImmediate(() => {
        // Simulating batch processing work
        // In production: Database write, message queue publish, etc.
        resolve();
      });
    });

    // Optional: Log sample data (disabled for high-throughput scenarios)
    // console.debug(`Sample record: ${JSON.stringify(batchToProcess[0])}`);
  } catch (error) {
    console.error(`❌ Error during batch flush: ${error.message}`);
  } finally {
    isFlushInProgress = false;
  }
}

/**
 * Initializes the automatic flush interval.
 * 
 * Why setInterval?
 * - Ensures data is processed even if incoming request rate is below batch limits
 * - Prevents stale telemetry data from sitting indefinitely in memory
 * - Uses weak timing guarantee (2000ms target, subject to event loop saturation),
 *   but in practice provides consistent flush behavior
 * 
 * Performance Note:
 * - The interval runs regardless of batch size, so low-traffic scenarios
 *   incur minimal overhead (just the flush function being called)
 */
function startBatchFlushInterval() {
  setInterval(async () => {
    await flushTelemetryBatch();
  }, BATCH_FLUSH_INTERVAL);

  console.log(
    `✓ Batch flush interval started: every ${BATCH_FLUSH_INTERVAL}ms or at ${BATCH_SIZE_LIMIT} records`
  );
}

// ============================================================================
// ENDPOINT: POST /api/v1/telemetry
// ============================================================================

/**
 * Telemetry Ingestion Endpoint
 * 
 * HTTP Method: POST
 * Path: /api/v1/telemetry
 * Expected Payload: { "deviceId": "string", "timestamp": "ISO8601-string", "metric": "number" }
 * Response: 202 Accepted (deferred processing)
 * 
 * Design Rationale:
 * 1. IMMEDIATE RESPONSE (202 Accepted):
 *    - Returns to client within microseconds
 *    - Frees up the client connection immediately
 *    - Client doesn't wait for actual processing
 * 
 * 2. ASYNCHRONOUS BATCHING:
 *    - Incoming payload is pushed to in-memory array (O(1) operation)
 *    - Minimal synchronous work keeps event loop responsive
 *    - No blocking I/O on this request path
 * 
 * 3. ADAPTIVE FLUSH TRIGGER:
 *    - If batch reaches size limit, flush immediately (backpressure)
 *    - Otherwise, rely on interval timer (prevents memory bloat)
 * 
 * Concurrency Handling:
 * - All operations are non-blocking
 * - Array push is atomic at the JavaScript level (single-threaded)
 * - No locks needed; event loop ordering ensures consistency
 */
app.post(`/api/${API_VERSION}/telemetry`, (req, res) => {
  const { deviceId, timestamp, metric } = req.body;

  // ========================================================================
  // INPUT VALIDATION
  // ========================================================================
  // Synchronous validation here is acceptable because:
  // 1. It's fast (string/number type checks)
  // 2. Early rejection prevents invalid data from entering the batch
  // 3. Errors are common and should fail fast

  if (!deviceId || typeof deviceId !== 'string') {
    return res.status(400).json({ error: 'Invalid or missing deviceId' });
  }

  if (!timestamp || typeof timestamp !== 'string') {
    return res.status(400).json({ error: 'Invalid or missing timestamp' });
  }

  if (metric === undefined || typeof metric !== 'number') {
    return res.status(400).json({ error: 'Invalid or missing metric' });
  }

  // ========================================================================
  // BATCH ACCUMULATION
  // ========================================================================

  // Push the validated payload to the in-memory batch
  telemetryBatch.push({
    deviceId,
    timestamp,
    metric,
    receivedAt: Date.now(), // Server-side timestamp for latency analysis
  });

  metrics.totalReceived += 1;

  // ========================================================================
  // ADAPTIVE FLUSHING LOGIC
  // ========================================================================
  // Check if batch has reached the size limit
  // If so, trigger flush to prevent unbounded memory growth
  // This acts as backpressure: we process data proactively when batch grows

  if (telemetryBatch.length >= BATCH_SIZE_LIMIT) {
    // Fire-and-forget async flush
    // Using setImmediate ensures this doesn't block the current request response
    setImmediate(async () => {
      await flushTelemetryBatch();
    });
  }

  // ========================================================================
  // IMMEDIATE RESPONSE TO CLIENT
  // ========================================================================
  // Return 202 Accepted: indicates the request has been received and queued
  // for processing, but processing is not yet complete.
  // This is the correct HTTP semantics for asynchronous operations.

  res.status(202).json({
    status: 'accepted',
    message: 'Telemetry record queued for processing',
    batchSize: telemetryBatch.length,
  });
});

// ============================================================================
// MONITORING & HEALTH CHECK ENDPOINTS
// ============================================================================

/**
 * Health check endpoint for load balancers and monitoring systems
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
  });
});

/**
 * Metrics endpoint for observability
 */
app.get('/metrics', (req, res) => {
  res.status(200).json({
    metrics: {
      ...metrics,
      currentBatchSize: telemetryBatch.length,
      isFlushInProgress,
    },
  });
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

/**
 * Global error handler for unexpected errors
 */
app.use((err, req, res, next) => {
  console.error(`❌ Unexpected error: ${err.message}`);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

/**
 * 404 handler for undefined routes
 */
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    path: req.path,
  });
});

// ============================================================================
// SERVER STARTUP
// ============================================================================

/**
 * Graceful shutdown handler
 * Ensures pending batch is flushed before process exit
 */
process.on('SIGTERM', async () => {
  console.log('\n🛑 SIGTERM received, shutting down gracefully...');
  
  // Flush any remaining data
  if (telemetryBatch.length > 0) {
    console.log(`⏳ Flushing ${telemetryBatch.length} remaining records...`);
    await flushTelemetryBatch();
  }
  
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('\n🛑 SIGINT received, shutting down gracefully...');
  
  // Flush any remaining data
  if (telemetryBatch.length > 0) {
    console.log(`⏳ Flushing ${telemetryBatch.length} remaining records...`);
    await flushTelemetryBatch();
  }
  
  process.exit(0);
});

/**
 * Start the Express server
 */
const server = app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║          🚀 IoT Telemetry Gateway Started                      ║
╠════════════════════════════════════════════════════════════════╣
║  Server:            http://localhost:${PORT}
║  Endpoint:          POST /api/${API_VERSION}/telemetry
║  Batch Limit:       ${BATCH_SIZE_LIMIT} records
║  Flush Interval:    ${BATCH_FLUSH_INTERVAL}ms
║  Node Version:      ${process.version}
╚════════════════════════════════════════════════════════════════╝
  `);

  // Initialize the batch flush interval
  startBatchFlushInterval();
});

// ============================================================================
// UNHANDLED ERROR HANDLERS
// ============================================================================

/**
 * Catch unhandled promise rejections
 */
process.on('unhandledRejection', (reason, promise) => {
  console.error(`❌ Unhandled Rejection at:`, promise, `Reason:`, reason);
});

/**
 * Catch uncaught exceptions
 */
process.on('uncaughtException', (error) => {
  console.error(`❌ Uncaught Exception:`, error);
  // In production, consider restart after logging
  process.exit(1);
});

export default app;
