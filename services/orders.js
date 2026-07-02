import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ordersPath = path.join(__dirname, '../storage/orders.json');

// Ensure storage file exists
async function ensureOrdersFile() {
  try {
    await fs.access(ordersPath);
  } catch {
    await fs.writeFile(ordersPath, JSON.stringify([], null, 2));
  }
}

// Read all orders
async function readOrders() {
  await ensureOrdersFile();
  const data = await fs.readFile(ordersPath, 'utf-8');
  return JSON.parse(data);
}

// Write orders
async function writeOrders(orders) {
  await fs.writeFile(ordersPath, JSON.stringify(orders, null, 2));
}

// Create a new order
export async function createOrder(orderData) {
  const orders = await readOrders();
  orders.push(orderData);
  await writeOrders(orders);
  logger.info('Order saved', { orderId: orderData.orderId });
  return orderData;
}

// Optional: get order by ID
export async function getOrder(orderId) {
  const orders = await readOrders();
  return orders.find(o => o.orderId === orderId) || null;
}
