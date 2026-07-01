import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const logDir = path.join(__dirname, '../logs');

// Ensure log directory exists
await fs.mkdir(logDir, { recursive: true });

function getLogFilePath(level) {
  const date = new Date().toISOString().slice(0, 10);
  return path.join(logDir, `${level}-${date}.log`);
}

async function writeLog(level, message, meta = {}) {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    level,
    message,
    ...meta,
  };
  const logLine = JSON.stringify(logEntry) + '\n';
  const filePath = getLogFilePath(level);
  await fs.appendFile(filePath, logLine, 'utf-8');
}

export default {
  info: (message, meta) => writeLog('info', message, meta),
  warn: (message, meta) => writeLog('warn', message, meta),
  error: (message, meta) => writeLog('error', message, meta),
};
