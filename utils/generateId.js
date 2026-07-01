import { randomUUID } from 'crypto';

// Generate a unique order ID: RK-<random>
export function generateOrderId() {
  const rand = randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();
  return `RK-${rand}`;
}

// Generate a track ID: TRK-<YYMMDD>-<portalAbbr>-<4chars>
export function generateTrackId(portalSlug) {
  const date = new Date();
  const yy = date.getFullYear().toString().slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const datePart = yy + mm + dd;
  let abbr = portalSlug.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 5);
  if (abbr.length < 2) abbr = 'IPTV';
  const checksum = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `TRK-${datePart}-${abbr}-${checksum}`;
}

// Generate a secure session token (UUID)
export function generateSessionToken() {
  return randomUUID();
}
