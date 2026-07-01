import express from 'express';
import { findPortal, validPortalSlugs } from '../config/plans.js';
import { wallets, validMethods } from '../config/wallets.js';
import { createOrder } from '../services/orders.js';
import { createSession, getSession, updateSession, deleteExpiredSessions } from '../services/sessions.js';
import { generateOrderId, generateTrackId, generateSessionToken } from '../utils/generateId.js';
import logger from '../utils/logger.js';
import { rateLimit } from 'express-rate-limit';

const router = express.Router();

// Clean expired sessions every hour (or on startup)
setInterval(deleteExpiredSessions, 3600000);
deleteExpiredSessions(); // initial cleanup

// Specific rate limiters for sensitive endpoints
const createSessionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 30, // 30 sessions per hour per IP
  standardHeaders: true,
  legacyHeaders: false,
});

const submitPaymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

// GET /api/portal-plans?portal=<name>
router.get('/portal-plans', (req, res) => {
  const portalIdentifier = req.query.portal;
  if (!portalIdentifier) {
    return res.status(400).json({ error: 'Missing portal parameter' });
  }

  const portal = findPortal(portalIdentifier);
  if (!portal) {
    logger.warn('Invalid portal requested', { portal: portalIdentifier });
    return res.status(404).json({ error: 'Portal not found' });
  }

  // Return plans with prices
  res.json({
    portal: portal.name,
    plans: portal.plans,
  });
});

// POST /api/create-session
router.post('/create-session', createSessionLimiter, (req, res) => {
  const { portal: portalIdentifier, plan: planDuration, method } = req.body;
  if (!portalIdentifier || !planDuration || !method) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Validate portal
  const portal = findPortal(portalIdentifier);
  if (!portal) {
    logger.warn('Invalid portal in session creation', { portal: portalIdentifier });
    return res.status(404).json({ error: 'Portal not found' });
  }

  // Validate plan
  const plan = portal.plans.find(p => p.duration === planDuration);
  if (!plan) {
    logger.warn('Invalid plan requested', { portal: portalIdentifier, plan: planDuration });
    return res.status(400).json({ error: 'Plan not found for this portal' });
  }

  // Validate payment method
  if (!validMethods.includes(method)) {
    logger.warn('Invalid payment method', { method });
    return res.status(400).json({ error: 'Unsupported payment method' });
  }

  const wallet = wallets[method];
  if (!wallet) {
    logger.error('Wallet configuration missing for method', { method });
    return res.status(500).json({ error: 'Payment method temporarily unavailable' });
  }

  // Generate IDs
  const orderId = generateOrderId();
  const trackId = generateTrackId(portal.slug);
  const sessionToken = generateSessionToken();

  // Calculate expiry (10 minutes from now)
  const expiryMinutes = parseInt(process.env.SESSION_EXPIRY_MINUTES) || 10;
  const expiry = new Date(Date.now() + expiryMinutes * 60 * 1000);

  // Create session data
  const sessionData = {
    sessionToken,
    portal: portal.slug,
    portalName: portal.name,
    plan: plan.duration,
    price: plan.price,
    method,
    orderId,
    trackId,
    walletAddress: wallet.address,
    walletNetwork: wallet.network,
    qrUrl: wallet.qrUrl,
    expiry: expiry.toISOString(),
    status: 'pending',
    createdAt: new Date().toISOString(),
    ip: req.ip,
    userAgent: req.get('User-Agent'),
  };

  // Store session
  try {
    createSession(sessionData);
  } catch (err) {
    logger.error('Failed to create session', { error: err.message });
    return res.status(500).json({ error: 'Could not create payment session' });
  }

  // Log
  logger.info('Payment session created', { orderId, portal: portal.slug, method });

  // Return session details to client (excluding internal fields)
  res.json({
    sessionToken,
    orderId,
    trackId,
    amount: plan.price,
    currency: 'INR',
    address: wallet.address,
    network: wallet.network,
    qrUrl: wallet.qrUrl,
    expiry: expiry.toISOString(),
    methodName: wallet.methodName,
  });
});

// POST /api/submit-payment
router.post('/submit-payment', submitPaymentLimiter, (req, res) => {
  const { sessionToken, transactionId } = req.body;
  if (!sessionToken || !transactionId) {
    return res.status(400).json({ error: 'Missing session token or transaction ID' });
  }

  // Retrieve session
  const session = getSession(sessionToken);
  if (!session) {
    logger.warn('Invalid session token', { sessionToken });
    return res.status(404).json({ error: 'Session not found or expired' });
  }

  // Check expiry
  if (new Date(session.expiry) < new Date()) {
    logger.warn('Expired session submission', { sessionToken, orderId: session.orderId });
    return res.status(410).json({ error: 'Session expired. Please create a new session.' });
  }

  // Validate transaction ID format based on method
  const method = session.method;
  let isValid = false;
  const tx = transactionId.trim();
  if (method === 'UPI') {
    isValid = /^\d{12}$/.test(tx);
  } else if (method === 'USDT_TRC20' || method === 'BTC') {
    isValid = /^[A-Fa-f0-9]{60,128}$/.test(tx);
  } else if (method === 'EPAY') {
    isValid = /^[A-Za-z0-9\-]{5,30}$/.test(tx);
  }
  if (!isValid) {
    logger.warn('Invalid transaction ID format', { method, transactionId: tx });
    return res.status(400).json({ error: 'Invalid transaction ID format for this method' });
  }

  // Create order
  const orderData = {
    orderId: session.orderId,
    portal: session.portal,
    portalName: session.portalName,
    plan: session.plan,
    price: session.price,
    method: session.method,
    transactionId: tx,
    status: 'pending',
    createdAt: new Date().toISOString(),
    ip: session.ip || req.ip,
    userAgent: session.userAgent || req.get('User-Agent'),
  };

  try {
    createOrder(orderData);
  } catch (err) {
    logger.error('Failed to create order', { error: err.message });
    return res.status(500).json({ error: 'Could not place order' });
  }

  // Mark session as completed
  updateSession(sessionToken, { status: 'completed' });

  logger.info('Order created', { orderId: session.orderId, method, status: 'pending' });

  // Return order details to frontend (for redirect to Telegram)
  res.json({
    success: true,
    orderId: session.orderId,
    trackId: session.trackId,
    portal: session.portalName,
    plan: session.plan,
    price: session.price,
    method: session.method,
    transactionId: tx,
  });
});

// Clean up expired sessions periodically (also called at startup)
router.delete('/cleanup-sessions', (req, res) => {
  deleteExpiredSessions();
  res.json({ message: 'Expired sessions cleaned' });
});

export default router;
