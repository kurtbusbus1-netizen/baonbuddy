export const round2 = (n: number) => Math.round(n * 100) / 100;

export const peso = (n: number) => '₱' + round2(n).toLocaleString('en-PH', { maximumFractionDigits: 2 });

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/** YYYY-MM-DD in local time */
export const dayKey = (d: Date | string = new Date()) => {
  const x = typeof d === 'string' ? new Date(d) : d;
  const m = `${x.getMonth() + 1}`.padStart(2, '0');
  const day = `${x.getDate()}`.padStart(2, '0');
  return `${x.getFullYear()}-${m}-${day}`;
};

export const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

export const timeLabel = (iso: string) => new Date(iso).toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' });

export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const prettyDate = (d: Date = new Date()) => d.toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' });

export const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Magandang umaga';
  if (h < 18) return 'Magandang hapon';
  return 'Magandang gabi';
};

export const MAX_AMOUNT = 1_000_000;

/** Keeps only digits and one decimal point with up to 2 decimals, as the user types. */
export const cleanAmount = (text: string) => {
  let s = text.replace(',', '.').replace(/[^0-9.]/g, '');
  const dot = s.indexOf('.');
  if (dot !== -1) s = s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, '').slice(0, 2);
  s = s.replace(/^0+(?=\d)/, '');
  return s.slice(0, 10);
};

export const parseAmount = (s: string) => {
  const n = parseFloat(s.replace(/[^0-9.]/g, ''));
  return isFinite(n) ? round2(n) : 0;
};

/** Returns an error message for an amount, or null when it is fine. */
export const amountError = (n: number): string | null => {
  if (!(n > 0)) return 'Enter an amount greater than ₱0';
  if (n > MAX_AMOUNT) return `Amount must be ₱${MAX_AMOUNT.toLocaleString('en-PH')} or less`;
  return null;
};
