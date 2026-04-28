const { createLogger, format, transports } = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');

const logger = createLogger({
  level: 'info',
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.json()
  ),
  defaultMeta: { service: 'health-check-service' },
  transports: [
    // ✅ console (ยังคงมีไว้)
    new transports.Console(),

    // ✅ log ทุก level + rotate รายวัน
    new DailyRotateFile({
      filename: 'logs/application-%DATE%.log', // ไฟล์จะเป็น application-2026-04-28.log
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,   // บีบอัด log เก่าเป็น .gz
      maxSize: '20m',        // เกิน 20MB จะตัดไฟล์ใหม่
      maxFiles: '14d'        // เก็บย้อนหลัง 14 วัน
    }),

    // ✅ แยก error log + rotate
    new DailyRotateFile({
      filename: 'logs/error-%DATE%.log',
      level: 'error',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '30d'        // error เก็บนานหน่อย
    }),
  ],
});

module.exports = logger;