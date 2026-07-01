export const portalConfig = {
  starshare: {
    name: 'StarShare Portal',
    plans: [
      { duration: '1 Month', price: 149 },
      { duration: '3 Months', price: 399 },
      { duration: '6 Months', price: 719 },
      { duration: '12 Months', price: 1199 },
    ],
  },
  zee5: {
    name: 'ZEE5 Portal',
    plans: [
      { duration: '1 Month', price: 145 },
      { duration: '3 Months', price: 389 },
      { duration: '6 Months', price: 699 },
      { duration: '12 Months', price: 1179 },
    ],
  },
  tatatv: {
    name: 'TATATV Portal',
    plans: [
      { duration: '1 Month', price: 139 },
      { duration: '3 Months', price: 375 },
      { duration: '6 Months', price: 669 },
      { duration: '12 Months', price: 1149 },
    ],
  },
  newjiotv: {
    name: 'New JioTV Portal',
    plans: [
      { duration: '1 Month', price: 135 },
      { duration: '3 Months', price: 365 },
      { duration: '6 Months', price: 649 },
      { duration: '12 Months', price: 1129 },
    ],
  },
  true8k: {
    name: 'TRUE8K Portal',
    plans: [
      { duration: '1 Month', price: 129 },
      { duration: '3 Months', price: 349 },
      { duration: '6 Months', price: 619 },
      { duration: '12 Months', price: 1099 },
    ],
  },
  '4kspicetv': {
    name: '4K SpiceTV Portal',
    plans: [
      { duration: '1 Month', price: 125 },
      { duration: '3 Months', price: 339 },
      { duration: '6 Months', price: 599 },
      { duration: '12 Months', price: 1069 },
    ],
  },
  plat4k: {
    name: 'PLAT4K Portal',
    plans: [
      { duration: '1 Month', price: 119 },
      { duration: '3 Months', price: 319 },
      { duration: '6 Months', price: 569 },
      { duration: '12 Months', price: 1029 },
    ],
  },
  tvfusion4k: {
    name: 'TVFusion4K Portal',
    plans: [
      { duration: '1 Month', price: 115 },
      { duration: '3 Months', price: 309 },
      { duration: '6 Months', price: 549 },
      { duration: '12 Months', price: 999 },
    ],
  },
  b1g: {
    name: 'B1G Portal',
    plans: [
      { duration: '1 Month', price: 109 },
      { duration: '3 Months', price: 295 },
      { duration: '6 Months', price: 519 },
      { duration: '12 Months', price: 959 },
    ],
  },
  cineplus: {
    name: 'CINEPLUS Portal',
    plans: [
      { duration: '1 Month', price: 105 },
      { duration: '3 Months', price: 285 },
      { duration: '6 Months', price: 499 },
      { duration: '12 Months', price: 929 },
    ],
  },
  iristv: {
    name: 'IRISTV Portal',
    plans: [
      { duration: '1 Month', price: 99 },
      { duration: '3 Months', price: 269 },
      { duration: '6 Months', price: 479 },
      { duration: '12 Months', price: 899 },
    ],
  },
  trexlive: {
    name: 'TREXLIVE Portal',
    plans: [
      { duration: '1 Month', price: 95 },
      { duration: '3 Months', price: 259 },
      { duration: '6 Months', price: 459 },
      { duration: '12 Months', price: 869 },
    ],
  },
  newmaxtv: {
    name: 'NEWMAXTV Portal',
    plans: [
      { duration: '1 Month', price: 89 },
      { duration: '3 Months', price: 239 },
      { duration: '6 Months', price: 429 },
      { duration: '12 Months', price: 829 },
    ],
  },
  dittotv: {
    name: 'DITTOTV Portal',
    plans: [
      { duration: '1 Month', price: 85 },
      { duration: '3 Months', price: 229 },
      { duration: '6 Months', price: 409 },
      { duration: '12 Months', price: 799 },
    ],
  },
  alphaott: {
    name: 'ALPHAOTT Portal',
    plans: [
      { duration: '1 Month', price: 79 },
      { duration: '3 Months', price: 215 },
      { duration: '6 Months', price: 389 },
      { duration: '12 Months', price: 769 },
    ],
  },
  mainlightott: {
    name: 'MAIN LIGHT OTT Portal',
    plans: [
      { duration: '1 Month', price: 75 },
      { duration: '3 Months', price: 205 },
      { duration: '6 Months', price: 369 },
      { duration: '12 Months', price: 739 },
    ],
  },
  doordarshan: {
    name: 'DOORDARSHAN Portal',
    plans: [
      { duration: '1 Month', price: 69 },
      { duration: '3 Months', price: 189 },
      { duration: '6 Months', price: 339 },
      { duration: '12 Months', price: 599 },
    ],
  },
};

export function findPortal(identifier) {
  const lower = identifier.toLowerCase().trim();
  if (portalConfig[lower]) return { slug: lower, ...portalConfig[lower] };
  for (const [slug, data] of Object.entries(portalConfig)) {
    if (data.name.toLowerCase() === lower) {
      return { slug, ...data };
    }
  }
  return null;
}

export const validPortalSlugs = Object.keys(portalConfig);
