export const wallets = {
  UPI: {
    methodName: 'UPI (Google Pay / PhonePe)',
    address: 'your-upi@bank', // replace with actual UPI ID
    network: 'UPI',
    qrUrl: '/qr/upi.png',
  },
  USDT_TRC20: {
    methodName: 'USDT (TRC20)',
    address: 'TXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX', // replace with actual address
    network: 'TRC20',
    qrUrl: '/qr/usdt.png',
  },
  BTC: {
    methodName: 'Bitcoin (BTC)',
    address: '1XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX', // replace
    network: 'Bitcoin',
    qrUrl: '/qr/btc.png',
  },
  EPAY: {
    methodName: 'Epay / Credit Card',
    address: 'epay@merchant', // replace
    network: 'Epay',
    qrUrl: '/qr/epay.png',
  },
};

export const validMethods = Object.keys(wallets);
