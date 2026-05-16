# Quick Start Reference

## Setup (First Time Only)

```bash
cd "d:\research project"
npm install
```

## Running the System

**Terminal 1: Start the Gateway**
```bash
npm start
```

**Terminal 2: Run Stress Test**
```bash
# Standard 5G mMTC test (10,000 concurrent, 45 seconds)
node load-test.js

# Or custom parameters
node load-test.js [concurrency] [duration-seconds]
```

## Test Output Includes

✓ **Executive Summary** - Total requests, success rate, throughput  
✓ **Latency Analysis** - P50, P90, P99, P99.99 percentiles  
✓ **Reliability Metrics** - Packet integrity, zero-loss verification  
✓ **Throughput Distribution** - Requests/sec analysis  

All formatted as professional ASCII tables ready for academic papers.

## Files Structure

```
d:\research project/
├── package.json              # Node.js dependencies (Express + autocannon)
├── server.js                 # Main gateway server (400+ lines, fully commented)
├── load-test.js              # 5G mMTC stress test with autocannon
├── README.md                 # Complete documentation
├── PERFORMANCE_GUIDE.md      # Deep-dive architecture & optimization
├── STRESS_TEST_GUIDE.md      # Comprehensive stress testing guide
├── .env.example              # Environment configuration template
└── .gitignore                # Git ignore rules
```

## Key Endpoints

```bash
# Send telemetry
POST http://localhost:3000/api/v1/telemetry
Body: {"deviceId": "string", "timestamp": "ISO8601", "metric": number}
Response: 202 Accepted

# Check health
GET http://localhost:3000/health

# View metrics
GET http://localhost:3000/metrics
```

## What Was Updated

### load-test.js
- **Migrated** from manual HTTP testing to **autocannon** library
- **Implemented** professional ASCII table formatting engine
- **Added** 4 comprehensive result tables (Executive, Latency, Reliability, Throughput)
- **Configured** for 5G mMTC with 10,000 concurrent connections by default
- **Added** publication-quality output formatting with percentile calculations

### package.json
- **Added** autocannon as a dependency for professional stress testing

### README.md
- **Updated** testing section with autocannon instructions
- **Added** example output showing all four ASCII tables
- **Included** custom concurrency/duration examples

### STRESS_TEST_GUIDE.md (NEW)
- Complete guide for running 5G mMTC tests
- Real-world scenario examples
- Academic writeup examples
- Troubleshooting section
- Performance benchmarking tips

## ASCII Table Features

- ✓ Professional academic formatting
- ✓ Thousands separators for readability
- ✓ Decimal precision (2 places for most metrics)
- ✓ Unicode box-drawing characters
- ✓ Clear section separators
- ✓ Screenshot-ready for papers

## Example Output Metrics

```
✓ Test completed successfully
✓ Sustained 10,000 concurrent connections for 45s
✓ Processed 450,000 telemetry records
✓ Average throughput: 10,000 req/sec
✓ P50 Latency: 2.35ms
✓ P99 Latency: 45.20ms
✓ P99.99 Latency: 125.50ms
✓ Success Rate: 100.0000%
✓ ZERO DROPPED PACKETS CONFIRMED
```

## Performance Targets

| Metric | Target |
|--------|--------|
| P50 Latency | < 5ms |
| P99 Latency | < 100ms |
| Success Rate | > 99.9% |
| Throughput (10k concurrent) | > 10,000 req/sec |
| Packet Loss | 0% |

## Next Steps

1. ✅ Install dependencies: `npm install`
2. ✅ Start server: `npm start`
3. ✅ Run stress test: `node load-test.js`
4. ✅ Screenshot results for your paper
5. ✅ Customize parameters as needed

---

**Created**: May 15, 2026  
**Gateway Version**: 1.0.0  
**Node.js**: ≥18.0.0  
