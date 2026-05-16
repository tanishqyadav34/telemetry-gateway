# 🚀 IoT Telemetry Gateway

A high-performance, low-latency Express.js API gateway engineered for massive concurrent telemetry ingestion from 5G IoT devices. Designed for **extreme throughput** with minimal resource overhead.

## 📋 Features

✅ **High-Throughput Design**: Handles thousands of concurrent requests without blocking  
✅ **In-Memory Batching**: Accumulates telemetry payloads efficiently  
✅ **Dual Flush Triggers**: Processes data at 1,000 items OR every 2 seconds  
✅ **Asynchronous Processing**: Returns `202 Accepted` immediately to clients  
✅ **Event Loop Optimized**: Minimal synchronous code, non-blocking operations  
✅ **Production-Ready**: Includes graceful shutdown, error handling, metrics  
✅ **Extensively Commented**: Clear explanations of architectural decisions  

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│           IoT Devices (5G Network)                      │
│                   ↓↓↓ (Thousands/sec)                   │
├─────────────────────────────────────────────────────────┤
│           POST /api/v1/telemetry                        │
│         (Returns 202 Accepted immediately)              │
├─────────────────────────────────────────────────────────┤
│        In-Memory Telemetry Batch Buffer                 │
│         (Grows up to 1,000 records)                     │
├─────────────────────────────────────────────────────────┤
│    Dual Flush Trigger (Size OR Interval-based)          │
│  Processes 1,000 records OR flushes every 2,000ms       │
├─────────────────────────────────────────────────────────┤
│         Batch Processing Pipeline                       │
│    (Database, Message Queue, Aggregation, etc.)         │
└─────────────────────────────────────────────────────────┘
```

### Why This Design?

1. **Deferred I/O**: Instead of executing expensive operations (DB writes, network calls) on every request, batch them.
2. **Connection Reuse**: Return `202 Accepted` immediately, freeing client connections for other work.
3. **Event Loop Efficiency**: Minimal blocking operations keep the Node.js event loop highly responsive.
4. **Backpressure Handling**: Flushing at 1,000 items prevents unbounded memory growth.

## 🔧 Installation & Setup

### Prerequisites

- **Node.js** 18.0.0 or higher
- **npm** (comes with Node.js)

### Quick Start

```bash
# Install dependencies
npm install

# Start the server
npm start

# Or with auto-reload during development
npm run dev
```

The server will start on `http://localhost:3000` with this output:

```
╔════════════════════════════════════════════════════════════════╗
║          🚀 IoT Telemetry Gateway Started                      ║
╠════════════════════════════════════════════════════════════════╣
║  Server:            http://localhost:3000
║  Endpoint:          POST /api/v1/telemetry
║  Batch Limit:       1000 records
║  Flush Interval:    2000ms
║  Node Version:      v18.x.x
╚════════════════════════════════════════════════════════════════╝
```

## 📡 API Endpoints

### POST /api/v1/telemetry

Ingest telemetry from a single 5G IoT device.

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "deviceId": "device-12345",
  "timestamp": "2026-05-15T14:30:00Z",
  "metric": 42.5
}
```

**Response (Immediate - 202 Accepted):**
```json
{
  "status": "accepted",
  "message": "Telemetry record queued for processing",
  "batchSize": 450
}
```

**Status Codes:**
- `202 Accepted` - Record successfully queued
- `400 Bad Request` - Invalid payload (missing or wrong type fields)
- `500 Internal Server Error` - Unexpected server error

### GET /health

Health check for load balancers and monitoring systems.

**Response:**
```json
{
  "status": "healthy",
  "uptime": 123.456,
  "memoryUsage": {
    "rss": 67108864,
    "heapTotal": 33554432,
    "heapUsed": 16777216,
    "external": 1048576
  }
}
```

### GET /metrics

Observability endpoint showing server metrics.

**Response:**
```json
{
  "metrics": {
    "totalReceived": 5234,
    "totalProcessed": 5000,
    "batchCount": 5,
    "largestBatchSize": 1000,
    "currentBatchSize": 234,
    "isFlushInProgress": false
  }
}
```

## 📊 Performance Characteristics

| Metric | Target |
|--------|--------|
| Response Time (P50) | < 5ms |
| Response Time (P99) | < 50ms |
| Throughput (single instance) | 10,000+ req/sec |
| Memory per 1,000 records | ~150 KB |
| Batch Flush Latency | ~2-5ms |

## 🧪 Testing

### Using cURL

```bash
# Single request
curl -X POST http://localhost:3000/api/v1/telemetry \
  -H "Content-Type: application/json" \
  -d '{
    "deviceId": "sensor-001",
    "timestamp": "2026-05-15T14:30:00Z",
    "metric": 42.5
  }'

# Check metrics
curl http://localhost:3000/metrics

# Health check
curl http://localhost:3000/health
```

### 🚀 5G mMTC Stress Testing with Autocannon

The `load-test.js` script uses **autocannon** for professional-grade stress testing with publication-quality results.

**Installation (one-time):**
```bash
npm install
```

**Run Stress Test:**
```bash
# Default: 10,000 concurrent connections for 45 seconds
node load-test.js

# Custom concurrency and duration
node load-test.js 5000 30          # 5,000 connections for 30 seconds
node load-test.js 15000 60         # 15,000 connections for 60 seconds
```

**Output:**
The script generates professional ASCII tables showing:
- **Executive Summary**: Total requests, success rate, error rate (packet loss)
- **Latency Analysis**: P50, P90, P99, P99.99 percentiles
- **Reliability Metrics**: Packet integrity, zero-loss verification
- **Throughput Distribution**: Requests/sec analysis

Example output is publication-ready for academic papers and technical reports.

**Stress Test Example:**
```
╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║      5G mMTC STRESS TEST - IoT Telemetry Gateway              ║
║      Massive Machine Type Communication Simulation            ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝

📊 Test Configuration:
   Target URL:    http://localhost:3000/api/v1/telemetry
   Concurrency:   10,000 connections
   Duration:      45 seconds
   Timestamp:     2026-05-15T14:30:00Z

⏱️  Starting test...

╔════════════════════════════════════════════════════════════════╗
║          EXECUTIVE SUMMARY - 5G mMTC Stress Test Results      ║
╠════════════════════════════════════════════════════════════════╣
║ Metric                             │ Value         │ Unit      ║
╠════════════════════════════════════════════════════════════════╣
║ Total Requests Processed           │ 450,000       │ requests  ║
║ Successful Requests                │ 450,000       │ requests  ║
║ Failed Requests                    │ 0             │ requests  ║
║ Success Rate                       │ 100.0000%     │ percentage║
║ Error Rate (Packet Loss)           │ 0.0000%       │ percentage║
╠════════════════════════════════════════════════════════════════╣
║ Average Throughput                 │ 10,000.00     │ req/sec   ║
║ Peak Throughput                    │ 12,500.00     │ req/sec   ║
║ Minimum Throughput                 │ 8,000.00      │ req/sec   ║
╚════════════════════════════════════════════════════════════════╝

╔════════════════════════════════════════════════════════════════╗
║     LATENCY ANALYSIS - Response Time Percentiles (ms)         ║
╠════════════════════════════════════════════════════════════════╣
║ Percentile          │ Response Time    │ Unit                  ║
╠════════════════════════════════════════════════════════════════╣
║ Minimum             │ 0.50             │ ms                    ║
║ P50 (Median)        │ 2.35             │ ms                    ║
║ P90                 │ 5.10             │ ms                    ║
║ P99                 │ 45.20            │ ms                    ║
║ P99.99              │ 125.50           │ ms                    ║
║ Maximum             │ 245.75           │ ms                    ║
║ Mean                │ 3.25             │ ms                    ║
╚════════════════════════════════════════════════════════════════╝

✅ Test completed. ZERO DROPPED PACKETS CONFIRMED.
```

## 🔍 Understanding the Batching Mechanism

### How Batching Works

1. **Ingestion**: Telemetry arrives as individual POST requests
2. **Accumulation**: Each payload is immediately pushed to `telemetryBatch` array (O(1) operation)
3. **Return to Client**: `202 Accepted` response sent within microseconds
4. **Flush Trigger**: When batch reaches 1,000 items, flush is triggered
5. **Processing**: Batch is processed asynchronously (database write, message queue, etc.)
6. **Interval Flush**: If batch hasn't reached 1,000 items, a timer flushes every 2 seconds

### Example Timeline

```
T=0ms:    Request 1 arrives   → Added to batch [1 item]    → 202 Accepted
T=1ms:    Request 2 arrives   → Added to batch [2 items]   → 202 Accepted
T=2ms:    Request 3 arrives   → Added to batch [3 items]   → 202 Accepted
...
T=50ms:   Request 1000 arrives → Added to batch [1000 items] → 202 Accepted
          ⚡ FLUSH TRIGGERED (size limit reached)
          ⚡ Processing begins (async, non-blocking)
          New batch starts: [1 item, 1 item, ...]

T=60ms:   Flush completes      → Logged: "⚡ [timestamp] Batch processed: 1000 records"

T=2000ms: (no flush yet)       → Interval timer fires
          ⚡ FLUSH TRIGGERED (2-second interval)
          Existing batch flushed
```

## 🎯 Configuration

Edit `server.js` to adjust these constants:

```javascript
const PORT = 3000;                  // Server port
const BATCH_SIZE_LIMIT = 1000;      // Records before flush
const BATCH_FLUSH_INTERVAL = 2000;  // Milliseconds between interval flushes
```

## 📈 Scaling Considerations

### Vertical Scaling (Single Machine)

- **CPU Cores**: Uses all available cores with cluster module (optional addon)
- **Memory**: Monitor with `/metrics` endpoint
- **Typical Limits**: 10,000-50,000 req/sec per instance (workload-dependent)

### Horizontal Scaling (Multiple Instances)

```
Load Balancer
    ├── Instance 1 (:3001)
    ├── Instance 2 (:3002)
    ├── Instance 3 (:3003)
    └── Instance 4 (:3004)
```

Each instance operates independently; batches are flushed locally then aggregated downstream.

## 🛡️ Production Deployment

### Environment Variables (Optional)

```bash
NODE_ENV=production npm start
```

### Monitoring

1. **Health Checks**: Regularly call `/health` from load balancer
2. **Metrics**: Poll `/metrics` to track throughput and batch sizes
3. **Logging**: Monitor console output for flush events and errors

### Graceful Shutdown

The server listens for `SIGTERM` and `SIGINT` signals to ensure any pending batch data is flushed before exit:

```bash
kill -TERM <pid>  # Graceful shutdown
```

## 🐛 Troubleshooting

### High Memory Usage

Check current batch size:
```bash
curl http://localhost:3000/metrics | grep currentBatchSize
```

Solutions:
- Increase `BATCH_SIZE_LIMIT` to allow larger batches (if server has memory)
- Decrease `BATCH_FLUSH_INTERVAL` for more frequent flushes

### Requests Timing Out

If clients receive timeouts (>60s), they likely aren't waiting for 202 responses. Ensure clients:
- Expect and handle `202 Accepted` status
- Don't wait for actual processing completion

### Errors in Batch Processing

Check the console logs for "❌ Error during batch flush" messages and adjust downstream processing logic.

## 📚 Code Structure

```
server.js
├── Imports & Initialization
├── Configuration Constants
├── Application State (telemetryBatch, metrics)
├── Express Setup
├── Core Logic
│   ├── flushTelemetryBatch()      - Main flush logic
│   ├── startBatchFlushInterval()  - Interval setup
│   └── POST /api/v1/telemetry     - Main endpoint
├── Monitoring Endpoints
│   ├── GET /health
│   └── GET /metrics
├── Error Handlers
├── Server Startup
└── Signal Handlers (graceful shutdown)
```

## 📝 License

MIT

---

**Built for high-performance, mission-critical IoT telemetry ingestion.** 🚀
#   t e l e m e t r y - g a t e w a y  
 