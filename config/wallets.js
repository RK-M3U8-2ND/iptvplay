export const wallets = {
  UPI: {
    methodName: 'UPI (Google Pay / PhonePe)',
    address: 'your-upi@bank', // replace with actual UPI ID
    network: 'UPI',
    qrUrl: '/qr/upi.png',
  },
  USDT_TRC20: {
    methodName: 'USDT (TRC20)',
    address: '0x7ea494d26Abcc1E9680c7431A28e05CC7Ea691E7', // replace with actual address
    network: 'TRC20',
    qrUrl: 'bc1qctfmprqyy8us5aft7ncveuqeg59m9pzlzzr0ww',
  },
  BTC: {
    methodName: 'Bitcoin (BTC)',
    address: 'bc1qctfmprqyy8us5aft7ncveuqeg59m9pzlzzr0ww', // replace
    network: 'Bitcoin',
    qrUrl: 'https://i.ibb.co/60VLFs6t/Screenshot-20260614-024843-Trust-Wallet.jpg',
  },
  EPAY: {
    methodName: 'Epay',
    address: 'ben', // replace
    network: 'Epay',
    qrUrl: 'https://i.ibb.co/Qj1GmCnd/images.jpg',
  },
};

export const validMethods = Object.keys(wallets);
