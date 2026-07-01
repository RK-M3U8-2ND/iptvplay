import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const sessionsPath = path.join(__dirname, '../storage/sessions.json');

// Ensure storage file exists
async function ensureSessionsFile() {
  try {
    await fs.access(sessionsPath);
  } catch {
    await fs.writeFile(sessionsPath, JSON.stringify([], null, 2));
  }
}

// Read all sessions
async function readSessions() {
  await ensureSessionsFile();
  const data = await fs.readFile(sessionsPath, 'utf-8');
  return JSON.parse(data);
}

// Write sessions
async function writeSessions(sessions) {
  await fs.writeFile(sessionsPath, JSON.stringify(sessions, null, 2));
}

// Create a session
export async function createSession(sessionData) {
  const sessions = await readSessions();
  sessions.push(sessionData);
  await writeSessions(sessions);
  return sessionData;
}

// Get session by token
export async function getSession(token) {
  const sessions = await readSessions();
  return sessions.find(s => s.sessionToken === token) || null;
}

// Update a session (by token)
export async function updateSession(token, updates) {
  const sessions = await readSessions();
  const index = sessions.findIndex(s => s.sessionToken === token);
  if (index === -1) return null;
  sessions[index] = { ...sessions[index], ...updates };
  await writeSessions(sessions);
  return sessions[index];
}

// Delete expired sessions
export async function deleteExpiredSessions() {
  const sessions = await readSessions();
  const now = new Date();
  const active = sessions.filter(s => new Date(s.expiry) > now);
  if (active.length !== sessions.length) {
    await writeSessions(active);
    logger.info('Cleaned expired sessions', { removed: sessions.length - active.length });
  }
                                             }
