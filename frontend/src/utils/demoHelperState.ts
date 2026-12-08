export const DEMO_PIN_STORAGE_KEY = 'zm_demo_route_pin';
export const DEMO_FAST_DELIVERY_STORAGE_KEY = 'zm_demo_fast_delivery';
const DEMO_EVENT_NAME = 'zm:demo-mode-changed';
const DEMO_ORDER_UPDATED_EVENT = 'zm:demo-order-updated';

function getSharedCookieDomainAttr(): string {
  if (typeof window === 'undefined') return '';
  const host = window.location.hostname.toLowerCase();
  if (host === 'zeromall.id.vn' || host.endsWith('.zeromall.id.vn')) {
    return '; Domain=.zeromall.id.vn';
  }
  if (host === 'zeromall.local' || host.endsWith('.zeromall.local')) {
    return '; Domain=.zeromall.local';
  }
  return '';
}

function readCookieKey(key: string): string {
  if (typeof document === 'undefined') return '';
  const prefix = `${key}=`;
  const parts = document.cookie ? document.cookie.split(';') : [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      try {
        return decodeURIComponent(trimmed.slice(prefix.length)).trim();
      } catch {
        return trimmed.slice(prefix.length).trim();
      }
    }
  }
  return '';
}

export function getDemoHelperPin(): string {
  try {
    return (
      localStorage.getItem(DEMO_PIN_STORAGE_KEY) ||
      sessionStorage.getItem(DEMO_PIN_STORAGE_KEY) ||
      readCookieKey(DEMO_PIN_STORAGE_KEY) ||
      ''
    );
  } catch {
    return readCookieKey(DEMO_PIN_STORAGE_KEY);
  }
}

export function setDemoHelperPin(pin: string): void {
  const clean = pin.trim();
  try {
    localStorage.setItem(DEMO_PIN_STORAGE_KEY, clean);
    sessionStorage.setItem(DEMO_PIN_STORAGE_KEY, clean);
  } catch {}
  if (typeof document !== 'undefined') {
    const domainAttr = getSharedCookieDomainAttr();
    document.cookie = `${DEMO_PIN_STORAGE_KEY}=${encodeURIComponent(clean)}; path=/; SameSite=Lax${domainAttr}; max-age=43200`;
  }
  window.dispatchEvent(new CustomEvent(DEMO_EVENT_NAME));
}

export function clearDemoHelperPin(): void {
  try {
    localStorage.removeItem(DEMO_PIN_STORAGE_KEY);
    sessionStorage.removeItem(DEMO_PIN_STORAGE_KEY);
    localStorage.removeItem(DEMO_FAST_DELIVERY_STORAGE_KEY);
    sessionStorage.removeItem(DEMO_FAST_DELIVERY_STORAGE_KEY);
  } catch {}
  if (typeof document !== 'undefined') {
    const domainAttr = getSharedCookieDomainAttr();
    document.cookie = `${DEMO_PIN_STORAGE_KEY}=; path=/; SameSite=Lax${domainAttr}; max-age=0`;
    document.cookie = `${DEMO_PIN_STORAGE_KEY}=; path=/; SameSite=Lax; max-age=0`;
    document.cookie = `${DEMO_FAST_DELIVERY_STORAGE_KEY}=; path=/; SameSite=Lax${domainAttr}; max-age=0`;
    document.cookie = `${DEMO_FAST_DELIVERY_STORAGE_KEY}=; path=/; SameSite=Lax; max-age=0`;
  }
  window.dispatchEvent(new CustomEvent(DEMO_EVENT_NAME));
}

export function isDemoHelperEnabled(): boolean {
  return Boolean(getDemoHelperPin());
}

export function isDemoFastDeliveryEnabled(): boolean {
  if (!isDemoHelperEnabled()) return false;
  try {
    const val =
      localStorage.getItem(DEMO_FAST_DELIVERY_STORAGE_KEY) ||
      sessionStorage.getItem(DEMO_FAST_DELIVERY_STORAGE_KEY) ||
      readCookieKey(DEMO_FAST_DELIVERY_STORAGE_KEY) ||
      '1';
    return val !== '0';
  } catch {
    return readCookieKey(DEMO_FAST_DELIVERY_STORAGE_KEY) !== '0';
  }
}

export function setDemoFastDeliveryEnabled(enabled: boolean): void {
  const val = enabled ? '1' : '0';
  try {
    localStorage.setItem(DEMO_FAST_DELIVERY_STORAGE_KEY, val);
    sessionStorage.setItem(DEMO_FAST_DELIVERY_STORAGE_KEY, val);
  } catch {}
  if (typeof document !== 'undefined') {
    const domainAttr = getSharedCookieDomainAttr();
    document.cookie = `${DEMO_FAST_DELIVERY_STORAGE_KEY}=${val}; path=/; SameSite=Lax${domainAttr}; max-age=43200`;
  }
  window.dispatchEvent(new CustomEvent(DEMO_EVENT_NAME));
}

export function notifyDemoOrderUpdated(orderId?: string): void {
  window.dispatchEvent(new CustomEvent(DEMO_ORDER_UPDATED_EVENT, { detail: { orderId } }));
}

export function subscribeDemoOrderUpdated(callback: (orderId?: string) => void): () => void {
  const handler = (ev: Event) => {
    const detail = (ev as CustomEvent<{ orderId?: string }>).detail;
    callback(detail?.orderId);
  };
  window.addEventListener(DEMO_ORDER_UPDATED_EVENT, handler);
  return () => {
    window.removeEventListener(DEMO_ORDER_UPDATED_EVENT, handler);
  };
}

export function subscribeDemoHelper(callback: () => void): () => void {
  const handler = () => callback();
  window.addEventListener(DEMO_EVENT_NAME, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(DEMO_EVENT_NAME, handler);
    window.removeEventListener('storage', handler);
  };
}

let secretTapTimes: number[] = [];

export function handleSecretDemoTap(e?: { stopPropagation?: () => void }): void {
  e?.stopPropagation?.();
  const now = Date.now();
  secretTapTimes = [...secretTapTimes, now].filter((ts) => now - ts < 2500);
  if (secretTapTimes.length >= 5) {
    secretTapTimes = [];
    window.dispatchEvent(new CustomEvent('zm:open-route-inspector'));
  }
}
