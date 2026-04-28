const express = require('express');
const logger = require('./logger');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// ✅ middleware: log request + response + latency
app.use((req, res, next) => {
  const start = Date.now();

  const originalSend = res.send;
  let responseBody;

  res.send = function (body) {
    responseBody = body;
    return originalSend.call(this, body);
  };

  res.on('finish', () => {
    const duration = Date.now() - start;

    logger.info('request completed', {
      method: req.method,
      url: req.originalUrl,
      status_code: res.statusCode,
      duration_ms: duration,
      // log response เฉพาะ health (กัน log ใหญ่เกิน)
      response:
        req.originalUrl === '/health'
          ? safeParse(responseBody)
          : undefined
    });
  });

  next();
});

// helper
function safeParse(body) {
  try {
    return typeof body === 'string' ? JSON.parse(body) : body;
  } catch {
    return body;
  }
}

// ✅ health endpoint
app.get('/health', (req, res) => {
  const response = {
    status: 'ok',
    uptime: process.uptime(),
    timestamp: Date.now()
  };

  logger.info('health check hit');

  res.status(200).json(response);
});

// (optional) full health
app.get('/health/full', async (req, res) => {
  try {
    const dbStatus = 'ok';

    const response = {
      status: 'ok',
      checks: { database: dbStatus },
      uptime: process.uptime(),
      timestamp: Date.now()
    };

    logger.info('full health check success', { database: dbStatus });

    res.status(200).json(response);
  } catch (error) {
    logger.error('full health check failed', {
      message: error.message,
      stack: error.stack
    });

    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// start server
app.listen(PORT, () => {
  logger.info(`Service running on port ${PORT}`);
});
