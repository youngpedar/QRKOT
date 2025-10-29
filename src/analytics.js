let ANALYTICS_ENDPOINT = null

export function initAnalytics(endpoint) {
  // Allow endpoint from argument or global injection
  ANALYTICS_ENDPOINT = endpoint || (typeof window !== 'undefined' ? window.__ANALYTICS_ENDPOINT : null) || null
}

export function getDeviceId() {
  try {
    let id = localStorage.getItem('qrkot_device_id')
    if (!id) {
      id = (crypto && crypto.randomUUID) ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`
      localStorage.setItem('qrkot_device_id', id)
    }
    return id
  } catch {
    return 'anon'
  }
}

export function track(eventName, data = {}) {
  const payload = {
    t: Date.now(),
    event: eventName,
    url: (typeof location !== 'undefined') ? location.href : '',
    ref: (typeof document !== 'undefined') ? document.referrer : '',
    ...data,
  }
  // If an endpoint exists, send via beacon
  try {
    if (ANALYTICS_ENDPOINT) {
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' })
      if (navigator && navigator.sendBeacon) {
        navigator.sendBeacon(ANALYTICS_ENDPOINT, blob)
      } else {
        fetch(ANALYTICS_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), keepalive: true })
      }
    } else {
      // Fallback: log locally
      console.debug('[analytics]', payload)
    }
  } catch (e) {
    console.warn('analytics send failed', e)
  }
}