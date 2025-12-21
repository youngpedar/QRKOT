import './style.css'
import { initAnalytics, track, getDeviceId } from './analytics.js'
import QRCode from 'qrcode'
import lottie from 'lottie-web'
import catQRKOT from './assets/catqrkot.json'

const i18n = {
  fa: {
    title: 'کیوآرکتـ',
    subtitle: 'لینکتو بزن ، کد QR بساز و دانلود کن.',
    inputPlaceholder: 'example.com',
    sizePrefix: 'اندازه: ',
    sizeSuffix: ' پیکسل',
    build: 'بساز',
    downloadPng: 'دانلود PNG',
    downloadSvg: 'دانلود SVG',
    toggleLang: 'English',
    info: 'اطلاعات',
    about: 'درباره',
    notePrefix: 'کد QR مثه بیمه مون میاد تو مرورگرت.',
    alertEmpty: 'هیچی نزدی! اول لینک یا متنو بزن.',
    errorGen: 'یه داستانی شده تو ساخت QR. دوباره بزن.',
    // Tabs & Contact
    tabUrl: 'لینک / متن',
    tabContact: 'مخاطب',
    contactFn: 'نام',
    contactLn: 'نام خانوادگی',
    contactOrg: 'سازمان / شرکت',
    contactTitle: 'عنوان شغلی',
    contactTel: 'شماره تماس',
    contactEmail: 'ایمیل',
    contactUrl: 'وب‌سایت'
  },
  en: {
    title: 'QRKOT',
    subtitle: 'Paste your link, build a QR, and download.',
    inputPlaceholder: 'example.com',
    sizePrefix: 'Size: ',
    sizeSuffix: ' px',
    build: 'Generate',
    downloadPng: 'Download PNG',
    downloadSvg: 'Download SVG',
    toggleLang: 'فارسی',
    info: 'Info',
    about: 'About',
    notePrefix: 'QR renders locally right in your browser.',
    noteAction: '',
    alertEmpty: 'Nothing entered! Please add a link or text first.',
    errorGen: 'We hit an issue generating the QR. Please try again.',
    // Tabs & Contact
    tabUrl: 'Link / Text',
    tabContact: 'Contact',
    contactFn: 'First Name',
    contactLn: 'Last Name',
    contactOrg: 'Organization',
    contactTitle: 'Job Title',
    contactTel: 'Phone Number',
    contactEmail: 'Email',
    contactUrl: 'Website'
  }
}

const els = {
  app: document.getElementById('app'),
  subtitle: document.getElementById('subtitle'),
  urlInput: document.getElementById('urlInput'),
  // Tabs
  tabUrl: document.getElementById('tabUrl'),
  tabContact: document.getElementById('tabContact'),
  typeUrl: document.getElementById('typeUrl'),
  typeContact: document.getElementById('typeContact'),
  // Contact Inputs
  contactFn: document.getElementById('contactFn'),
  contactLn: document.getElementById('contactLn'),
  contactOrg: document.getElementById('contactOrg'),
  contactTitle: document.getElementById('contactTitle'),
  contactTel: document.getElementById('contactTel'),
  contactEmail: document.getElementById('contactEmail'),
  contactUrl: document.getElementById('contactUrl'),
  
  sizeInput: document.getElementById('sizeInput'),
  sizeLabelWrap: document.getElementById('sizeLabelWrap'),
  sizeLabel: document.getElementById('sizeLabel'),
  sizePrefix: document.getElementById('sizePrefix'),
  sizeSuffix: document.getElementById('sizeSuffix'),
  generateBtn: document.getElementById('generateBtn'),
  downloadPng: document.getElementById('downloadPng'),
  downloadSvg: document.getElementById('downloadSvg'),
  qrContainer: document.getElementById('qrContainer'),
  note: document.getElementById('note'),
  noteLinkWrap: document.getElementById('noteLinkWrap'),
  toggleLang: document.getElementById('toggleLang'),
  openInfoBottom: document.getElementById('openInfoBottom'),
  infoModal: document.getElementById('infoModal'),
  closeInfo: document.getElementById('closeInfo'),
  appVersion: document.getElementById('appVersion'),
  lottieTitle: document.getElementById('lottieTitle'),
  lottieCat: document.getElementById('lottieCat'),
  brandName: document.getElementById('brandName'),
  likeBtn: document.getElementById('likeBtn'),
  likeCount: document.getElementById('likeCount'),
};
let lang = (localStorage.getItem('lang') || 'fa')
let currentType = 'typeUrl' // 'typeUrl' or 'typeContact'
let titleAnim = null;
let catAnim = null;
let liked = (localStorage.getItem('qrkot_like_v1') === '1')
let deviceId = getDeviceId()
let likeCountVal = null
// Use a local cache as a graceful fallback when network is blocked
const LIKE_CACHE_KEY = 'qrkot_like_count_cache_v1'
const cachedCountRaw = localStorage.getItem(LIKE_CACHE_KEY)
if (cachedCountRaw != null && !Number.isNaN(Number(cachedCountRaw))) {
  likeCountVal = Number(cachedCountRaw)
}
const LIKE_NS = (typeof window !== 'undefined' && window.__LIKE_NAMESPACE) ? window.__LIKE_NAMESPACE : (typeof location !== 'undefined' ? (location.host || 'qrkot') : 'qrkot')
const LIKE_KEY = (typeof window !== 'undefined' && window.__LIKE_KEY) ? window.__LIKE_KEY : 'likes'
const COUNTAPI_BASE = 'https://api.countapi.xyz'

// Initialize analytics and track page view
initAnalytics()
track('page_view', { lang, ua: navigator.userAgent })

async function loadTitleAnimation() {
  if (!els.lottieTitle) return
  // Prefer modern text for English; disable animated title
  if (lang === 'en') {
    if (titleAnim) { try { titleAnim.destroy() } catch {} titleAnim = null }
    els.lottieTitle.innerHTML = ''
    els.lottieTitle.style.display = 'none'
    if (els.brandName) els.brandName.style.opacity = '1'
    return
  }
  // Persian: load animated title, hide text when ready
  if (titleAnim) {
    try { titleAnim.destroy() } catch {}
    titleAnim = null
  }
  if (els.brandName) els.brandName.style.opacity = '1'
  try {
    const rect = els.lottieTitle.getBoundingClientRect()
    console.info('[title] container', { w: rect.width, h: rect.height, lang })
  } catch {}
  els.lottieTitle.style.display = 'inline-block'
  const path = '/title-fa.json'
  try {
    const res = await fetch(path, { cache: 'no-store' })
    if (!res.ok) throw new Error(`fetch failed ${res.status}`)
    const data = await res.json()
    titleAnim = lottie.loadAnimation({
      container: els.lottieTitle,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      animationData: data
    })
    // Debug: lifecycle events
    try {
      titleAnim.addEventListener('DOMLoaded', () => console.log('[title] DOMLoaded', { lang }))
      titleAnim.addEventListener('data_ready', () => {
        console.log('[title] data_ready', { lang })
        if (els.brandName) els.brandName.style.opacity = '0'
      })
      titleAnim.addEventListener('data_failed', () => {
        console.error('[title] data_failed', { lang })
        if (els.brandName) els.brandName.style.opacity = '1'
      })
      titleAnim.addEventListener('loaded_images', () => console.log('[title] loaded_images'))
      titleAnim.addEventListener('loopComplete', () => console.log('[title] loopComplete'))
      titleAnim.addEventListener('complete', () => console.log('[title] complete'))
    } catch {}
  } catch (err) {
    console.error('[title] fetch failed', err)
    if (els.brandName) els.brandName.style.opacity = '1'
    els.lottieTitle.style.display = 'none'
  }
}

async function loadCatAnimation() {
  if (!els.lottieCat) return
  try {
    if (catAnim) {
      try { catAnim.destroy() } catch (_) {}
      catAnim = null
    }
    catAnim = lottie.loadAnimation({
      container: els.lottieCat,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      animationData: catQRKOT,
    })
    catAnim.addEventListener('data_ready', () => {
      console.log('cat ready (import)')
      els.lottieCat.style.display = 'inline-block'
    })
    catAnim.addEventListener('data_failed', async () => {
      console.warn('cat failed (import), trying /cat.json fallback')
      try {
        const resp = await fetch('/cat.json', { cache: 'no-store' })
        if (!resp.ok) throw new Error('fallback fetch failed')
        const data2 = await resp.json()
        try { catAnim.destroy() } catch (_) {}
        catAnim = lottie.loadAnimation({
          container: els.lottieCat,
          renderer: 'svg',
          loop: true,
          autoplay: true,
          animationData: data2,
        })
        catAnim.addEventListener('data_ready', () => {
          console.log('cat fallback ready')
          els.lottieCat.style.display = 'inline-block'
        })
        catAnim.addEventListener('data_failed', () => {
          console.error('cat fallback failed')
          els.lottieCat.style.display = 'none'
        })
      } catch (e2) {
        console.error('cat fallback load error', e2)
        els.lottieCat.style.display = 'none'
      }
    })
  } catch (err) {
    console.error('cat load error', err)
    if (els.lottieCat) els.lottieCat.style.display = 'none'
  }
}

function applyLang() {
  const text = i18n[lang]
  document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr'
  document.documentElement.lang = lang === 'fa' ? 'fa' : 'en'
  document.title = text.title
  // SEO: update meta tags per language
  const md = document.querySelector('meta[name="description"]')
  if (md) md.setAttribute('content', text.subtitle)
  const ogt = document.querySelector('meta[property="og:title"]')
  if (ogt) ogt.setAttribute('content', text.title)
  const ogd = document.querySelector('meta[property="og:description"]')
  if (ogd) ogd.setAttribute('content', text.subtitle)
  const twt = document.querySelector('meta[name="twitter:title"]')
  if (twt) twt.setAttribute('content', text.title)
  const twd = document.querySelector('meta[name="twitter:description"]')
  if (twd) twd.setAttribute('content', text.subtitle)
  // UI text
  els.subtitle.textContent = text.subtitle
  els.urlInput.placeholder = text.inputPlaceholder
  els.sizePrefix.textContent = text.sizePrefix
  els.sizeSuffix.textContent = text.sizeSuffix
  els.generateBtn.textContent = text.build
  els.downloadPng.textContent = text.downloadPng
  els.downloadSvg.textContent = text.downloadSvg
  els.toggleLang.textContent = text.toggleLang
  els.openInfoBottom.textContent = text.about
  if (els.brandName) els.brandName.textContent = text.title
  // Tabs & Contact
  if (els.tabUrl) els.tabUrl.textContent = text.tabUrl
  if (els.tabContact) els.tabContact.textContent = text.tabContact
  if (els.contactFn) els.contactFn.placeholder = text.contactFn
  if (els.contactLn) els.contactLn.placeholder = text.contactLn
  if (els.contactOrg) els.contactOrg.placeholder = text.contactOrg
  if (els.contactTitle) els.contactTitle.placeholder = text.contactTitle
  if (els.contactTel) els.contactTel.placeholder = text.contactTel
  if (els.contactEmail) els.contactEmail.placeholder = text.contactEmail
  if (els.contactUrl) els.contactUrl.placeholder = text.contactUrl

  // Do not change custom note text
  loadTitleAnimation()
  loadCatAnimation()
}

function normalizeInput(value) {
  const v = value.trim()
  if (!v) return ''
  const hasScheme = /^(https?:|ftp:|file:|mailto:|tel:)/i.test(v)
  const startsWithWww = /^www\./i.test(v)
  const looksLikeDomain = /^(?:[\w-]+\.)+[\w-]{2,}(?:[/:?#].*)?$/i.test(v)
  if (!hasScheme && (startsWithWww || looksLikeDomain)) {
    return `https://${v}`
  }
  return v
}

function clearQR() {
  els.qrContainer.innerHTML = ''
  els.downloadPng.disabled = true
  els.downloadSvg.disabled = true
}

async function generateQR(text, size) {
  clearQR()
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  try {
    await QRCode.toCanvas(canvas, text, { width: size, margin: 2 })
    els.qrContainer.appendChild(canvas)
    els.downloadPng.disabled = false
  els.downloadSvg.disabled = false
  } catch (e) {
    const t = i18n[lang]
    alert(t.errorGen)
    console.error(e)
  }
}

function downloadCanvasAsPng(filename = 'qr.png') {
  const canvas = els.qrContainer.querySelector('canvas')
  if (!canvas) return
  const link = document.createElement('a')
  link.download = filename
  link.href = canvas.toDataURL('image/png')
  link.click()
}

async function downloadAsSvg(filename = 'qr.svg', text, size) {
  try {
    const svgString = await QRCode.toString(text, { type: 'svg', width: size, margin: 2 })
    const blob = new Blob([svgString], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 500)
  } catch (e) {
    const t = i18n[lang]
    alert(t.errorGen)
    console.error(e)
  }
}

// Tabs logic
function switchTab(type) {
  currentType = type
  // Update buttons
  if (els.tabUrl) els.tabUrl.classList.toggle('active', type === 'typeUrl')
  if (els.tabContact) els.tabContact.classList.toggle('active', type === 'typeContact')
  // Update content
  if (els.typeUrl) els.typeUrl.classList.toggle('hidden', type !== 'typeUrl')
  if (els.typeContact) els.typeContact.classList.toggle('hidden', type !== 'typeContact')
  // Require URL input only if visible
  if (els.urlInput) els.urlInput.required = (type === 'typeUrl')
}

if (els.tabUrl) els.tabUrl.addEventListener('click', () => switchTab('typeUrl'))
if (els.tabContact) els.tabContact.addEventListener('click', () => switchTab('typeContact'))

function getQRData() {
  if (currentType === 'typeUrl') {
    return normalizeInput(els.urlInput.value)
  } else if (currentType === 'typeContact') {
    const fn = (els.contactFn.value || '').trim()
    const ln = (els.contactLn.value || '').trim()
    const org = (els.contactOrg.value || '').trim()
    const title = (els.contactTitle.value || '').trim()
    const tel = (els.contactTel.value || '').trim()
    const email = (els.contactEmail.value || '').trim()
    const urlRaw = (els.contactUrl.value || '').trim()
    const url = urlRaw ? normalizeInput(urlRaw) : ''

    if (!fn && !ln && !org && !tel && !email && !url) {
      return ''
    }

    const parts = [
      'BEGIN:VCARD',
      'VERSION:3.0'
    ]
    if (fn || ln) {
      parts.push(`N:${ln};${fn};;;`)
      parts.push(`FN:${fn} ${ln}`.trim())
    }
    if (org) parts.push(`ORG:${org}`)
    if (title) parts.push(`TITLE:${title}`)
    if (tel) parts.push(`TEL;TYPE=CELL:${tel}`)
    if (email) parts.push(`EMAIL:${email}`)
    if (url) parts.push(`URL:${url}`)
    
    parts.push('END:VCARD')
    return parts.join('\n')
  }
  return ''
}

// Form submit
const form = document.getElementById('qrForm')
form.addEventListener('submit', async (e) => {
  e.preventDefault()
  const size = parseInt(els.sizeInput.value, 10) || 256
  const t = i18n[lang]
  
  const finalData = getQRData()

  if (!finalData) {
    alert(t.alertEmpty)
    return
  }
  
  await generateQR(finalData, size)
  
  // Show link/text note only for URL type
  if (els.noteLinkWrap) {
    els.noteLinkWrap.innerHTML = ''
    if (currentType === 'typeUrl') {
      const noteLink = document.createElement('a')
      noteLink.href = finalData
      noteLink.textContent = finalData
      noteLink.target = '_blank'
      noteLink.rel = 'noopener noreferrer'
      els.noteLinkWrap.appendChild(noteLink)
    }
  }
})

// Size slider
els.sizeInput.addEventListener('input', (e) => {
  els.sizeLabel.textContent = e.target.value
})

// Allow manual pixel entry by tapping the size label area
if (els.sizeLabelWrap) {
  els.sizeLabelWrap.addEventListener('click', () => {
    const current = parseInt(els.sizeInput.value, 10) || 256
    const min = parseInt(els.sizeInput.min || '128', 10)
    const max = parseInt(els.sizeInput.max || '1024', 10)
    const step = parseInt(els.sizeInput.step || '1', 10)
    const promptMsg = `${i18n[lang].sizePrefix}${current}${i18n[lang].sizeSuffix}`
    const raw = window.prompt(promptMsg, String(current))
    if (raw == null) return
    const num = parseInt(String(raw).replace(/[^0-9]/g, ''), 10)
    if (!Number.isFinite(num)) return
    let clamped = Math.max(min, Math.min(max, num))
    if (step > 1) {
      clamped = Math.round(clamped / step) * step
      clamped = Math.max(min, Math.min(max, clamped))
    }
    els.sizeInput.value = String(clamped)
    els.sizeLabel.textContent = String(clamped)
    // Notify any listeners relying on change
    els.sizeInput.dispatchEvent(new Event('change', { bubbles: true }))
  })
}
// Downloads
els.downloadPng.addEventListener('click', () => downloadCanvasAsPng('qr.png'))
els.downloadSvg.addEventListener('click', () => {
  const text = getQRData()
  const size = parseInt(els.sizeInput.value, 10) || 256
  if (!text) return
  downloadAsSvg('qr.svg', text, size)
})

// Language toggle
els.toggleLang.addEventListener('click', () => {
  lang = lang === 'fa' ? 'en' : 'fa'
  localStorage.setItem('lang', lang)
  applyLang()
})

// Info modal (only footer trigger)
function openModal() { els.infoModal.classList.remove('hidden') }
function closeModal() { els.infoModal.classList.add('hidden') }
els.openInfoBottom.addEventListener('click', openModal)
els.closeInfo.addEventListener('click', closeModal)

// Like button logic (one like per device)
if (els.likeBtn) {
  const updateLikeUI = () => {
    els.likeBtn.classList.toggle('is-liked', liked)
    els.likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false')
    els.likeBtn.title = liked ? (lang === 'fa' ? 'پسندیدی' : 'Liked') : (lang === 'fa' ? 'پسند' : 'Like')
    if (liked) {
      els.likeBtn.disabled = true
    }
  }
  updateLikeUI()
  els.likeBtn.addEventListener('click', () => {
    if (liked) return
    liked = true
    localStorage.setItem('qrkot_like_v1', '1')
    updateLikeUI()
    try { track('like', { lang, deviceId }) } catch {}
    incrementLikeCount().then(renderLikeCount)
  })
}

// Version from package.json if available
fetch('/package.json')
  .then(r => r.ok ? r.json() : { version: '1.0.0' })
  .then(pkg => { if (els.appVersion) els.appVersion.textContent = pkg.version || '1.0.0' })
  .catch(() => {})

applyLang()

window.addEventListener('DOMContentLoaded', () => {
  // Initial cat load
  loadCatAnimation();
  // Register service worker for PWA
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.warn('SW registration failed', err)
    })
  }
});

// Initialize and show like count
(async () => {
  await ensureLikeCounter()
  await fetchLikeCount()
  renderLikeCount()
})();
async function ensureLikeCounter() {
  try {
    const url = `${COUNTAPI_BASE}/create?namespace=${encodeURIComponent(LIKE_NS)}&key=${encodeURIComponent(LIKE_KEY)}&value=0`
    await timedFetch(url, { method: 'GET', cache: 'no-store' }, 4000)
  } catch {}
}

async function fetchLikeCount() {
  try {
    const url = `${COUNTAPI_BASE}/get/${encodeURIComponent(LIKE_NS)}/${encodeURIComponent(LIKE_KEY)}`
    const res = await timedFetch(url, { cache: 'no-store' }, 4000)
    if (res.ok) {
      const data = await res.json()
      if (typeof data.value === 'number') {
        likeCountVal = data.value
        try { localStorage.setItem(LIKE_CACHE_KEY, String(likeCountVal)) } catch {}
      }
    }
  } catch (e) {
    console.warn('like count fetch failed', e)
    // Keep whatever cached value we have; if none, show 0 to avoid a blank UI
    if (likeCountVal == null) likeCountVal = 0
  }
}

async function incrementLikeCount() {
  try {
    const url = `${COUNTAPI_BASE}/hit/${encodeURIComponent(LIKE_NS)}/${encodeURIComponent(LIKE_KEY)}`
    const res = await timedFetch(url, { cache: 'no-store' }, 4000)
    if (res.ok) {
      const data = await res.json()
      likeCountVal = (typeof data.value === 'number') ? data.value : (likeCountVal != null ? likeCountVal + 1 : 1)
    } else {
      likeCountVal = (likeCountVal != null ? likeCountVal + 1 : 1)
    }
  } catch (e) {
    console.warn('like count increment failed', e)
    likeCountVal = (likeCountVal != null ? likeCountVal + 1 : 1)
  } finally {
    try { localStorage.setItem(LIKE_CACHE_KEY, String(likeCountVal ?? 0)) } catch {}
  }
}

function renderLikeCount() {
  if (els.likeCount) {
    const v = (likeCountVal == null) ? '0' : String(likeCountVal)
    els.likeCount.textContent = v
  }
}

// Small helper to add timeouts to fetch calls so UI stays responsive
function timedFetch(resource, options = {}, timeoutMs = 5000) {
  const controller = new AbortController()
  const id = setTimeout(() => controller.abort(), timeoutMs)
  return fetch(resource, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(id))
}
