const express = require('express');
const logger = require('./logger');

const app = express();
const PORT = process.env.PORT || 3000;

// health check function
const runHealthCheck = async () => {
  try {
    // 👉 ใส่ logic จริง เช่น DB / API
    const dbStatus = "ok";

    logger.info('scheduled health check success', {
      database: dbStatus,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('scheduled health check failed', {
      message: error.message,
      stack: error.stack
    });
  }
};

// ⏱️ run ทุก 5 นาที
setInterval(runHealthCheck, 5 * 60 * 1000);

// (optional) run ทันทีตอน start
runHealthCheck();

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.listen(PORT, () => {
  logger.info(`Service running on port ${PORT}`);
});