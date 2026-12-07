export const STORAGE_KEY = 'osaka-trip-mate-v1';

const VALID_TABS = new Set(['schedule', 'budget', 'flight', 'checklist']);
export const DEFAULT_COURSE_PRESET = 'sightseeing-food';
export const VALID_PRESETS = new Set(['sightseeing-food']);

const CATEGORY_META = [
  { key: 'flight', label: '항공권' },
  { key: 'food', label: '식비 · 먹방' },
  { key: 'lodging', label: '숙소 (2박)' },
  { key: 'clinic', label: '병원 · 약국' },
  { key: 'transit', label: '교통 · 공항' },
  { key: 'activity', label: '관광 · 액티비티' },
  { key: 'other', label: '쇼핑 · 기타' },
];

export function mapExpenseCategoryToKey(category) {
  const value = typeof category === 'string' ? category.trim() : '';
  if (value === 'flight' || value.includes('항공') || value.includes('비행')) return 'flight';
  if (value === 'food' || value.includes('식비') || value.includes('편의점') || value.includes('먹방')) return 'food';
  if (value === 'lodging' || value.includes('숙소')) return 'lodging';
  if (value === 'clinic' || value.includes('병원') || value.includes('마운자로') || value.includes('약국')) return 'clinic';
  if (value === 'transit' || value.includes('교통') || value.includes('공항')) return 'transit';
  if (value === 'activity' || value.includes('관광')) return 'activity';
  return 'other';
}

function sanitizeFlightCostKrw(val, fallback = 0) {
  if (typeof val === 'string') {
    const stripped = val.replace(/,/g, '').trim();
    if (!stripped) return 0;
    const parsed = Number(stripped);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : fallback;
  }
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.round(num);
}

function sanitizeExchangeRate(raw, fallback = 9.2) {
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return fallback;
  const clamped = Math.max(0.1, Math.min(1000, num));
  return Math.round(clamped * 100) / 100;
}

function sanitizeAccommodationCurrency(val, fallback = 'KRW') {
  const clean = typeof val === 'string' ? val.trim().toUpperCase() : '';
  if (clean === 'JPY' || clean === 'KRW') return clean;
  return fallback === 'JPY' ? 'JPY' : 'KRW';
}

function clampTravelerCount(val, fallback = 3) {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 1) return fallback;
  return Math.min(12, Math.round(num));
}

function sanitizeCompanionNames(raw) {
  const list = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? raw.split(',')
      : [];
  const cleaned = [];
  const seen = new Set();
  for (const item of list) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim().slice(0, 20);
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    cleaned.push(trimmed);
    if (cleaned.length >= 12) break;
  }
  return cleaned;
}

const ATTACHMENT_SLOTS = ['flight', 'accommodation', 'clinic'];

function cloneEmptyAccommodation() {
  return {
    name: '',
    area: '',
    address: '',
    checkIn: '',
    checkOut: '',
    memo: '',
    nightlyCost: 0,
    nightlyCostCurrency: 'KRW',
  };
}

function cloneEmptyClinicBooking() {
  return {
    name: '',
    area: '',
    visitTime: '',
    address: '',
    estimatedJpy: 0,
    memo: '',
  };
}

function cloneEmptyTripPeriod() {
  return {
    startDate: '',
    endDate: '',
  };
}

const KO_WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

function isIsoDateString(val) {
  if (typeof val !== 'string') return false;
  const m = val.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return false;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

function addDaysToIsoDate(isoDate, deltaDays) {
  if (!isIsoDateString(isoDate) || !Number.isFinite(Number(deltaDays))) return '';
  const [year, month, day] = isoDate.trim().split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1, day + Math.round(Number(deltaDays))));
  const yy = String(d.getUTCFullYear()).padStart(4, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function sanitizeTripPeriod(rawPeriod) {
  const startRaw = typeof rawPeriod?.startDate === 'string' ? rawPeriod.startDate.trim() : '';
  const endRaw = typeof rawPeriod?.endDate === 'string' ? rawPeriod.endDate.trim() : '';
  const startDate = isIsoDateString(startRaw) ? startRaw : '';
  let endDate = startDate && isIsoDateString(endRaw) ? endRaw : '';
  if (startDate && (!endDate || endDate < startDate)) {
    endDate = addDaysToIsoDate(startDate, 2);
  }
  return { startDate, endDate };
}

function extractIsoDateFromText(val) {
  if (typeof val !== 'string') return '';
  const m = val.match(/(\d{4}-\d{2}-\d{2})/);
  return m && isIsoDateString(m[1]) ? m[1] : '';
}

function diffIsoDays(startIso, endIso) {
  if (!isIsoDateString(startIso) || !isIsoDateString(endIso)) return 0;
  const [sy, sm, sd] = startIso.split('-').map(Number);
  const [ey, em, ed] = endIso.split('-').map(Number);
  const startMs = Date.UTC(sy, sm - 1, sd);
  const endMs = Date.UTC(ey, em - 1, ed);
  return Math.round((endMs - startMs) / 86400000);
}

export function computeAccommodationNights(state, tripData) {
  const checkInIso = extractIsoDateFromText(state?.accommodation?.checkIn || '');
  const checkOutIso = extractIsoDateFromText(state?.accommodation?.checkOut || '');
  const accDiff = diffIsoDays(checkInIso, checkOutIso);
  if (accDiff > 0) {
    return Math.max(1, Math.min(30, accDiff));
  }
  const period = sanitizeTripPeriod(state?.tripPeriod);
  const periodDiff = diffIsoDays(period.startDate, period.endDate);
  if (periodDiff > 0) {
    return Math.max(1, Math.min(30, periodDiff));
  }
  return Math.max(1, (tripData?.days?.length || 3) - 1);
}

export function formatKoreanDateLabel(isoDate) {
  if (!isIsoDateString(isoDate)) return '';
  const [year, month, day] = isoDate.trim().split('-').map(Number);
  const weekday = KO_WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${month}/${day} (${weekday})`;
}

export function formatHeaderPeriodLabel(tripPeriod, dayCount = 3) {
  const clean = sanitizeTripPeriod(tripPeriod);
  if (!clean.startDate) return '기간 미설정';
  const [sy, sm, sd] = clean.startDate.split('-').map(Number);
  const sw = KO_WEEKDAYS[new Date(Date.UTC(sy, sm - 1, sd)).getUTCDay()];
  const endIso = clean.endDate || addDaysToIsoDate(clean.startDate, Math.max(0, dayCount - 1));
  const [ey, em, ed] = endIso.split('-').map(Number);
  const ew = KO_WEEKDAYS[new Date(Date.UTC(ey, em - 1, ed)).getUTCDay()];
  return `${sm}.${sd}(${sw}) ~ ${em}.${ed}(${ew})`;
}

export function hasConfiguredTripPeriod(state) {
  return isIsoDateString(state?.tripPeriod?.startDate);
}

export function hasConfiguredAccommodation(state) {
  const acc = state?.accommodation;
  if (!acc || typeof acc !== 'object') return false;
  return Boolean(
    (typeof acc.name === 'string' && acc.name.trim()) ||
      (typeof acc.address === 'string' && acc.address.trim()) ||
      (typeof acc.area === 'string' && acc.area.trim()) ||
      Number(acc.nightlyCost || 0) > 0,
  );
}

export function hasConfiguredClinic(state) {
  const clinic = state?.clinicBooking;
  if (!clinic || typeof clinic !== 'object') return false;
  return Boolean(
    (typeof clinic.name === 'string' && clinic.name.trim()) ||
      (typeof clinic.address === 'string' && clinic.address.trim()) ||
      (typeof clinic.visitTime === 'string' && clinic.visitTime.trim()),
  );
}

export const MAX_FLIGHT_ATTACHMENTS = 8;

export const AIRPORT_CITY_MAP = {
  ICN: { code: 'ICN', name: '인천국제공항', cityLabel: '인천', country: 'KR', destinationKey: 'kr' },
  GMP: { code: 'GMP', name: '김포국제공항', cityLabel: '서울(김포)', country: 'KR', destinationKey: 'kr' },
  PUS: { code: 'PUS', name: '김해국제공항', cityLabel: '부산', country: 'KR', destinationKey: 'kr' },
  CJU: { code: 'CJU', name: '제주국제공항', cityLabel: '제주', country: 'KR', destinationKey: 'kr' },
  TAE: { code: 'TAE', name: '대구국제공항', cityLabel: '대구', country: 'KR', destinationKey: 'kr' },
  CJJ: { code: 'CJJ', name: '청주국제공항', cityLabel: '청주', country: 'KR', destinationKey: 'kr' },
  KIX: {
    code: 'KIX',
    name: '간사이 국제공항',
    cityLabel: '오사카',
    country: 'JP',
    destinationKey: 'osaka',
    hubName: '난카이 난바역',
    airportTransitHint: '라피트 38분 / 공항급행 45분',
  },
  ITM: {
    code: 'ITM',
    name: '이타미(오사카) 공항',
    cityLabel: '오사카',
    country: 'JP',
    destinationKey: 'osaka',
    hubName: '우메다·난바 리무진',
    airportTransitHint: '공항 리무진버스 25~30분',
  },
  NRT: {
    code: 'NRT',
    name: '나리타 국제공항',
    cityLabel: '도쿄',
    country: 'JP',
    destinationKey: 'tokyo',
    hubName: '우에노·도쿄역·신주쿠',
    airportTransitHint: '스카이라이너 41분 / 나리타 익스프레스 55분',
  },
  HND: {
    code: 'HND',
    name: '하네다 국제공항',
    cityLabel: '도쿄',
    country: 'JP',
    destinationKey: 'tokyo',
    hubName: '시나가와·하마마쓰초·신주쿠',
    airportTransitHint: '모노레일·게이큐선 15~25분',
  },
  FUK: {
    code: 'FUK',
    name: '후쿠오카 공항',
    cityLabel: '후쿠오카',
    country: 'JP',
    destinationKey: 'fukuoka',
    hubName: '하카타역·텐진',
    airportTransitHint: '지하철 공항선 하카타 5분 / 텐진 11분',
  },
  CTS: {
    code: 'CTS',
    name: '신치토세 공항',
    cityLabel: '삿포로',
    country: 'JP',
    destinationKey: 'sapporo',
    hubName: 'JR 삿포로역·오도리',
    airportTransitHint: 'JR 쾌속 에어포트 37분',
  },
  OKA: {
    code: 'OKA',
    name: '나하 공항',
    cityLabel: '오키나와',
    country: 'JP',
    destinationKey: 'okinawa',
    hubName: '국제거리(겐초마에·아사히바시)',
    airportTransitHint: '유이레일 모노레일 12~15분',
  },
  NGO: {
    code: 'NGO',
    name: '주부 센트레아 공항',
    cityLabel: '나고야',
    country: 'JP',
    destinationKey: 'nagoya',
    hubName: '메이테쓰 나고야역·사카에',
    airportTransitHint: '뮤스카이 28분 / 특급 35분',
  },
};

export function createEmptyFlightBooking() {
  return {
    airline: '',
    outboundFlightNo: '',
    inboundFlightNo: '',
    depAirport: '',
    arrAirport: '',
    depCity: '',
    arrCity: '',
    outboundDate: '',
    outboundDepTime: '',
    outboundArrTime: '',
    inboundDate: '',
    inboundDepTime: '',
    inboundArrTime: '',
    destinationKey: '',
  };
}

function sanitizeAirportCode(raw) {
  if (typeof raw !== 'string') return '';
  const clean = raw.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
  return clean.length === 3 ? clean : '';
}

function sanitizeTimeHhMm(raw) {
  if (typeof raw !== 'string') return '';
  const m = raw.trim().match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
  if (!m) return '';
  return `${String(Number(m[1])).padStart(2, '0')}:${m[2]}`;
}

export function sanitizeFlightBooking(raw) {
  const base = createEmptyFlightBooking();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const depAirport = sanitizeAirportCode(raw.depAirport);
  const arrAirport = sanitizeAirportCode(raw.arrAirport);
  const depInfo = AIRPORT_CITY_MAP[depAirport];
  const arrInfo = AIRPORT_CITY_MAP[arrAirport];
  const rawDestKey = typeof raw.destinationKey === 'string' ? raw.destinationKey.trim().toLowerCase().slice(0, 24) : '';
  const destinationKey =
    (arrInfo && arrInfo.country === 'JP' ? arrInfo.destinationKey : '') ||
    (['osaka', 'tokyo', 'fukuoka', 'sapporo', 'okinawa', 'nagoya'].includes(rawDestKey) ? rawDestKey : '');
  const cleanText = (v, maxLen = 40) => (typeof v === 'string' ? v.trim().slice(0, maxLen) : '');
  const cleanOutboundDate = isIsoDateString(raw.outboundDate) ? raw.outboundDate.trim() : '';
  const rawInboundDate = isIsoDateString(raw.inboundDate) ? raw.inboundDate.trim() : '';
  const cleanInboundDate =
    rawInboundDate && (!cleanOutboundDate || rawInboundDate >= cleanOutboundDate) ? rawInboundDate : '';
  return {
    airline: cleanText(raw.airline, 40),
    outboundFlightNo: cleanText(raw.outboundFlightNo, 20).toUpperCase().replace(/\s+/g, ' '),
    inboundFlightNo: cleanText(raw.inboundFlightNo, 20).toUpperCase().replace(/\s+/g, ' '),
    depAirport,
    arrAirport,
    depCity: cleanText(raw.depCity, 24) || depInfo?.cityLabel || '',
    arrCity: cleanText(raw.arrCity, 24) || arrInfo?.cityLabel || '',
    outboundDate: cleanOutboundDate,
    outboundDepTime: sanitizeTimeHhMm(raw.outboundDepTime),
    outboundArrTime: sanitizeTimeHhMm(raw.outboundArrTime),
    inboundDate: cleanInboundDate,
    inboundDepTime: sanitizeTimeHhMm(raw.inboundDepTime),
    inboundArrTime: sanitizeTimeHhMm(raw.inboundArrTime),
    destinationKey,
  };
}

export function hasConfiguredFlightBooking(state) {
  const fb = state?.flightBooking;
  if (fb && typeof fb === 'object') {
    if (
      (typeof fb.arrAirport === 'string' && fb.arrAirport.trim()) ||
      (typeof fb.outboundFlightNo === 'string' && fb.outboundFlightNo.trim()) ||
      (typeof fb.inboundFlightNo === 'string' && fb.inboundFlightNo.trim()) ||
      (typeof fb.airline === 'string' && fb.airline.trim()) ||
      (typeof fb.outboundDepTime === 'string' && fb.outboundDepTime.trim()) ||
      (typeof fb.outboundArrTime === 'string' && fb.outboundArrTime.trim()) ||
      (typeof fb.inboundDepTime === 'string' && fb.inboundDepTime.trim()) ||
      (typeof fb.inboundArrTime === 'string' && fb.inboundArrTime.trim()) ||
      (typeof fb.destinationKey === 'string' && fb.destinationKey.trim())
    ) {
      return true;
    }
  }
  const tickets = Array.isArray(state?.flightTickets) ? state.flightTickets : [];
  if (tickets.some((t) => t && (t.passengerName || t.ticketNo || t.agencyRef || t.airlineRef))) {
    return true;
  }
  const sec = state?.bookingSecrets;
  return Boolean(sec && (sec.passengerName || sec.agencyRef || sec.ticketNo || sec.airlineRef));
}

function sanitizeFlightTicketItem(raw, fallbackId = 'ticket-1') {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const clean = (v, max = 60) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const id = clean(raw.id, 48).replace(/[^A-Za-z0-9_-]/g, '') || fallbackId;
  const passengerName = clean(raw.passengerName, 60);
  const agencyRef = clean(raw.agencyRef, 40);
  const ticketNo = clean(raw.ticketNo, 30);
  const airlineRef = clean(raw.airlineRef, 20);
  const seatNo = clean(raw.seatNo, 20);
  const memo = clean(raw.memo, 100);
  if (!passengerName && !agencyRef && !ticketNo && !airlineRef && !seatNo && !memo) return null;
  return { id, passengerName, agencyRef, ticketNo, airlineRef, seatNo, memo };
}

function sanitizeFlightTickets(raw, fallbackSecrets = null) {
  const out = [];
  const seenIds = new Set();
  if (Array.isArray(raw)) {
    for (let i = 0; i < raw.length && out.length < 12; i += 1) {
      const item = sanitizeFlightTicketItem(raw[i], `ticket-${i + 1}`);
      if (!item || seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      out.push(item);
    }
  }
  if (out.length === 0 && fallbackSecrets && typeof fallbackSecrets === 'object') {
    const promoted = sanitizeFlightTicketItem(fallbackSecrets, 'ticket-1');
    if (promoted) out.push(promoted);
  }
  return out;
}

export function createEmptyBookingAttachments() {
  return {
    flight: [],
    accommodation: null,
    clinic: null,
  };
}

function sanitizeBookingAttachmentMeta(
  raw,
  { allowDataUrl = true, maxDataUrlLen = 450000, defaultId = '' } = {},
) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const fileName = typeof raw.fileName === 'string' ? raw.fileName.trim().slice(0, 120) : '';
  const rawMime = typeof raw.mimeType === 'string' ? raw.mimeType.trim().toLowerCase() : '';
  const mimeType = ['image/jpeg', 'image/png', 'image/webp'].includes(rawMime) ? rawMime : 'image/jpeg';
  const sizeBytes = Number.isFinite(Number(raw.sizeBytes)) && Number(raw.sizeBytes) >= 0 ? Math.round(Number(raw.sizeBytes)) : 0;
  const width = Number.isFinite(Number(raw.width)) && Number(raw.width) >= 0 ? Math.round(Number(raw.width)) : 0;
  const height = Number.isFinite(Number(raw.height)) && Number(raw.height) >= 0 ? Math.round(Number(raw.height)) : 0;
  const updatedAt = Number.isFinite(Number(raw.updatedAt)) && Number(raw.updatedAt) > 0 ? Math.round(Number(raw.updatedAt)) : 0;
  const rawDataUrl = allowDataUrl && typeof raw.dataUrl === 'string' ? raw.dataUrl.trim() : '';
  const dataUrl =
    rawDataUrl &&
    rawDataUrl.length <= maxDataUrlLen &&
    /^data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(rawDataUrl)
      ? rawDataUrl
      : '';
  if (!fileName && !sizeBytes && !updatedAt && !dataUrl) return null;
  const rawId = typeof raw.id === 'string' ? raw.id.trim().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 48) : '';
  const id = rawId || defaultId || '';
  return {
    ...(id ? { id } : {}),
    fileName: fileName || '예약 확인서.jpg',
    mimeType,
    sizeBytes,
    width,
    height,
    updatedAt,
    ...(dataUrl ? { dataUrl } : {}),
  };
}

function sanitizeFlightAttachments(raw) {
  if (Array.isArray(raw)) {
    const out = [];
    const seenIds = new Set();
    for (let i = 0; i < raw.length && out.length < MAX_FLIGHT_ATTACHMENTS; i += 1) {
      let idCandidate = `flt-${i + 1}`;
      const rawId = typeof raw[i]?.id === 'string' ? raw[i].id.trim().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 48) : '';
      if (rawId) idCandidate = rawId;
      while (seenIds.has(idCandidate)) {
        idCandidate = `${idCandidate}-${out.length + 1}`.slice(0, 48);
      }
      const clean = sanitizeBookingAttachmentMeta(raw[i], {
        maxDataUrlLen: 160000,
        defaultId: idCandidate,
      });
      if (!clean) continue;
      seenIds.add(clean.id);
      out.push(clean);
    }
    return out;
  }
  if (raw && typeof raw === 'object') {
    const legacySingle = sanitizeBookingAttachmentMeta(raw, {
      maxDataUrlLen: 450000,
      defaultId: 'flight-legacy-1',
    });
    return legacySingle ? [legacySingle] : [];
  }
  return [];
}

export function getFlightAttachments(state) {
  return sanitizeFlightAttachments(state?.bookingAttachments?.flight);
}

export const YEN_DENOMINATIONS = [10000, 5000, 1000, 500, 100, 50, 10, 5, 1];
export const YEN_COIN_DENOMINATIONS = [500, 100, 50, 10, 5, 1];
const YEN_BILL_DENOMINATIONS = [10000, 5000, 1000];

export function createEmptyYenWallet() {
  return {
    10000: 0,
    5000: 0,
    1000: 0,
    500: 0,
    100: 0,
    50: 0,
    10: 0,
    5: 0,
    1: 0,
  };
}

export function createEmptyVjwQrMeta() {
  return {
    immigration: null,
    customs: null,
  };
}

function sanitizeYenWallet(raw) {
  const wallet = createEmptyYenWallet();
  if (!raw || typeof raw !== 'object') return wallet;
  for (const denom of YEN_DENOMINATIONS) {
    const val = Number(raw[denom] ?? raw[String(denom)]);
    wallet[denom] = Number.isFinite(val) && val > 0 ? Math.min(999, Math.round(val)) : 0;
  }
  return wallet;
}

function sanitizeVjwQrMetaSlot(raw) {
  return sanitizeBookingAttachmentMeta(raw, { allowDataUrl: true, maxDataUrlLen: 260000 });
}

function sanitizeVjwQrMeta(raw) {
  return {
    immigration: sanitizeVjwQrMetaSlot(raw?.immigration),
    customs: sanitizeVjwQrMetaSlot(raw?.customs),
  };
}

function sanitizeLockerMemos(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  const seen = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const location = typeof item.location === 'string' ? item.location.trim().slice(0, 80) : '';
    const number = typeof item.number === 'string' ? item.number.trim().slice(0, 40) : '';
    if (!location && !number) continue;
    const id =
      typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `lk-${i}-${location || number}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const feeRaw = Number(item.feeJpy);
    out.push({
      id,
      location,
      number,
      pin: typeof item.pin === 'string' ? item.pin.trim().slice(0, 30) : '',
      sizeLabel: typeof item.sizeLabel === 'string' ? item.sizeLabel.trim().slice(0, 30) : '',
      feeJpy: Number.isFinite(feeRaw) && feeRaw >= 0 ? Math.round(feeRaw) : 0,
      memo: typeof item.memo === 'string' ? item.memo.trim().slice(0, 200) : '',
      createdAt: Number.isFinite(Number(item.createdAt)) && Number(item.createdAt) > 0 ? Math.round(Number(item.createdAt)) : 0,
    });
  }
  return out;
}

function sanitizeShoppingItems(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  const seen = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const name = typeof item.name === 'string' ? item.name.trim().slice(0, 80) : '';
    if (!name) continue;
    const id = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `sh-${i}-${name}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const unitRaw = Number(item.unitJpy);
    const qtyRaw = Number(item.qty);
    const cleanEntry = {
      id,
      store: typeof item.store === 'string' && item.store.trim() ? item.store.trim().slice(0, 40) : '돈키호테',
      name,
      unitJpy: Number.isFinite(unitRaw) && unitRaw >= 0 ? Math.round(unitRaw) : 0,
      qty: Number.isFinite(qtyRaw) && qtyRaw >= 1 ? Math.min(99, Math.round(qtyRaw)) : 1,
      taxRate: Number(item.taxRate) === 8 ? 8 : 10,
      owner: typeof item.owner === 'string' ? item.owner.trim().slice(0, 30) : '',
      memo: typeof item.memo === 'string' ? item.memo.trim().slice(0, 120) : '',
      purchased: Boolean(item.purchased),
    };
    if (typeof item.linkedExpenseId === 'string' && item.linkedExpenseId.trim()) {
      cleanEntry.linkedExpenseId = item.linkedExpenseId.trim().slice(0, 80);
    }
    out.push(cleanEntry);
  }
  return out;
}

function sanitizeOptionalBudgetKrw(raw, fallback = null) {
  if (raw === undefined) return fallback;
  if (raw === null) return null;
  if (typeof raw === 'string') {
    const cleaned = raw.replace(/[,\s원]/g, '').trim();
    if (!cleaned) return null;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : fallback;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : fallback;
}

export const DEFAULT_NEARBY_CRITERIA = Object.freeze({
  defaultAnchor: 'destination',
  defaultSort: 'distance',
  maxDistanceMeters: 0,
  openOnly: false,
  maxPerPersonJpy: 0,
  alertRadiusMeters: 550,
});

export function sanitizeNearbyCriteria(raw, fallback = DEFAULT_NEARBY_CRITERIA) {
  const base = fallback && typeof fallback === 'object' ? fallback : DEFAULT_NEARBY_CRITERIA;
  const src = raw && typeof raw === 'object' ? raw : {};

  const validAnchors = new Set(['destination', 'accommodation', 'gps']);
  const baseAnchor = validAnchors.has(base.defaultAnchor) ? base.defaultAnchor : DEFAULT_NEARBY_CRITERIA.defaultAnchor;
  const defaultAnchor = validAnchors.has(src.defaultAnchor) ? src.defaultAnchor : baseAnchor;

  const baseSort = base.defaultSort === 'default' ? 'default' : 'distance';
  const defaultSort =
    src.defaultSort === 'default' || src.defaultSort === 'distance' ? src.defaultSort : baseSort;

  const parseBounded = (value, min, max, zeroAllowed, fb) => {
    if (value === undefined || value === null || value === '') return fb;
    const num = Number(value);
    if (!Number.isFinite(num)) return fb;
    const rounded = Math.round(num);
    if (zeroAllowed && rounded <= 0) return 0;
    return Math.min(max, Math.max(min, rounded));
  };

  const baseMaxDist = Number(base.maxDistanceMeters) > 0 ? Math.min(5000, Math.max(100, Math.round(Number(base.maxDistanceMeters)))) : 0;
  const maxDistanceMeters = parseBounded(src.maxDistanceMeters, 100, 5000, true, baseMaxDist);

  const openOnly = src.openOnly !== undefined ? Boolean(src.openOnly) : Boolean(base.openOnly);

  const baseMaxPerPerson = Number(base.maxPerPersonJpy) > 0 ? Math.min(50000, Math.max(300, Math.round(Number(base.maxPerPersonJpy)))) : 0;
  const maxPerPersonJpy = parseBounded(src.maxPerPersonJpy, 300, 50000, true, baseMaxPerPerson);

  const baseAlertRadius =
    Number(base.alertRadiusMeters) > 0
      ? Math.min(3000, Math.max(150, Math.round(Number(base.alertRadiusMeters))))
      : DEFAULT_NEARBY_CRITERIA.alertRadiusMeters;
  const rawAlert = Number(src.alertRadiusMeters);
  const alertRadiusMeters =
    src.alertRadiusMeters !== undefined && src.alertRadiusMeters !== null && src.alertRadiusMeters !== '' && Number.isFinite(rawAlert) && rawAlert > 0
      ? Math.min(3000, Math.max(150, Math.round(rawAlert)))
      : baseAlertRadius;

  return {
    defaultAnchor,
    defaultSort,
    maxDistanceMeters,
    openOnly,
    maxPerPersonJpy,
    alertRadiusMeters,
  };
}

export const FONT_SCALE_OPTIONS = Object.freeze([
  { id: 'small', label: '작게', percentLabel: '88%', rootFontSize: '87.5%' },
  { id: 'normal', label: '보통', percentLabel: '100%', rootFontSize: '100%' },
  { id: 'large', label: '크게', percentLabel: '113%', rootFontSize: '112.5%' },
  { id: 'xlarge', label: '아주 크게', percentLabel: '125%', rootFontSize: '125%' },
]);

export function sanitizeFontScale(raw, fallback = 'normal') {
  const valid = new Set(FONT_SCALE_OPTIONS.map((opt) => opt.id));
  if (typeof raw === 'string' && valid.has(raw.trim())) {
    return raw.trim();
  }
  return typeof fallback === 'string' && valid.has(fallback) ? fallback : 'normal';
}

export const UI_MODE_OPTIONS = Object.freeze([
  { id: 'simple', label: '간편모드', hint: '꼭 필요한 정보만 보기' },
  { id: 'advanced', label: '고급모드', hint: '모든 기능 보기' },
]);

export function sanitizeUiMode(raw) {
  return raw === 'advanced' ? 'advanced' : 'simple';
}

export const SPEECH_VOICE_GENDER_OPTIONS = Object.freeze([
  { id: 'female', label: '여자 목소리', shortLabel: '👩 여자' },
  { id: 'male', label: '남자 목소리', shortLabel: '👨 남자' },
]);

export function sanitizeSpeechVoiceGender(raw, fallback = 'female') {
  const valid = new Set(SPEECH_VOICE_GENDER_OPTIONS.map((opt) => opt.id));
  if (typeof raw === 'string' && valid.has(raw.trim().toLowerCase())) {
    return raw.trim().toLowerCase();
  }
  return typeof fallback === 'string' && valid.has(fallback) ? fallback : 'female';
}

export function buildPhraseAudioAssetUrl(
  phraseId,
  { voiceGender = 'female', travelerCount = 3, isPartyCount = false } = {},
) {
  const cleanId = typeof phraseId === 'string' ? phraseId.trim() : '';
  if (!cleanId || !/^[a-z0-9-]+$/i.test(cleanId)) return '';
  const safeGender = sanitizeSpeechVoiceGender(voiceGender, 'female');
  if (isPartyCount || cleanId === 'phrase-party') {
    const count = clampTravelerCount(travelerCount, 3);
    return `./audio/phrases/${safeGender}/phrase-party-${count}.mp3`;
  }
  return `./audio/phrases/${safeGender}/${cleanId}.mp3`;
}

function sanitizeFoodStamps(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  for (const [key, val] of Object.entries(raw)) {
    const cleanKey = typeof key === 'string' ? key.trim() : '';
    if (!cleanKey || typeof val !== 'boolean') continue;
    out[cleanKey] = val;
  }
  return out;
}

function sanitizeFoodStampPhotos(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  for (const [key, val] of Object.entries(raw)) {
    const cleanKey = typeof key === 'string' ? key.trim() : '';
    if (!cleanKey || !val || typeof val !== 'object' || Array.isArray(val)) continue;
    const fileName = typeof val.fileName === 'string' && val.fileName.trim() ? val.fileName.trim().slice(0, 120) : 'food-stamp.jpg';
    const updatedAt = Number.isFinite(Number(val.updatedAt)) ? Math.round(Number(val.updatedAt)) : 0;
    const width = Number.isFinite(Number(val.width)) && Number(val.width) > 0 ? Math.round(Number(val.width)) : 0;
    const height = Number.isFinite(Number(val.height)) && Number(val.height) > 0 ? Math.round(Number(val.height)) : 0;
    const sizeBytes = Number.isFinite(Number(val.sizeBytes)) && Number(val.sizeBytes) >= 0 ? Math.round(Number(val.sizeBytes)) : 0;
    out[cleanKey] = { fileName, updatedAt, width, height, sizeBytes };
  }
  return out;
}

const VALID_SPOT_VOTE_CHOICES = new Set(['go', 'hold', 'none']);

export function sanitizeSpotVotes(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  let targetCount = 0;
  for (const [targetKey, votersRaw] of Object.entries(raw)) {
    if (targetCount >= 200) break;
    const cleanTarget = typeof targetKey === 'string' ? targetKey.trim().slice(0, 120) : '';
    if (!cleanTarget || !votersRaw || typeof votersRaw !== 'object' || Array.isArray(votersRaw)) continue;
    const cleanVoters = {};
    let voterCount = 0;
    for (const [voterKey, voteRaw] of Object.entries(votersRaw)) {
      if (voterCount >= 24) break;
      const cleanVoter = typeof voterKey === 'string' ? voterKey.trim().slice(0, 64) : '';
      if (!cleanVoter) continue;
      let choice = '';
      let voterName = '';
      let updatedAt = 0;
      if (typeof voteRaw === 'string') {
        const trimmed = voteRaw.trim();
        if (VALID_SPOT_VOTE_CHOICES.has(trimmed)) {
          choice = trimmed;
        }
      } else if (voteRaw && typeof voteRaw === 'object' && !Array.isArray(voteRaw)) {
        const rawChoice = typeof voteRaw.choice === 'string' ? voteRaw.choice.trim() : '';
        if (VALID_SPOT_VOTE_CHOICES.has(rawChoice)) {
          choice = rawChoice;
          voterName = typeof voteRaw.voterName === 'string' ? voteRaw.voterName.trim().slice(0, 24) : '';
          const parsedAt = Number(voteRaw.updatedAt);
          updatedAt = Number.isFinite(parsedAt) && parsedAt >= 0 ? Math.round(parsedAt) : 0;
        }
      }
      if (!choice) continue;
      cleanVoters[cleanVoter] = { choice, voterName, updatedAt };
      voterCount += 1;
    }
    if (voterCount > 0) {
      out[cleanTarget] = cleanVoters;
      targetCount += 1;
    }
  }
  return out;
}

export function mergeSpotVotes(localVotes, remoteVotes) {
  const cleanLocal = sanitizeSpotVotes(localVotes);
  const cleanRemote = sanitizeSpotVotes(remoteVotes);
  const merged = {};
  const allTargets = new Set([...Object.keys(cleanLocal), ...Object.keys(cleanRemote)]);
  for (const targetKey of allTargets) {
    const localVoters = cleanLocal[targetKey] || {};
    const remoteVoters = cleanRemote[targetKey] || {};
    const allVoters = new Set([...Object.keys(localVoters), ...Object.keys(remoteVoters)]);
    const nextVoters = {};
    for (const voterKey of allVoters) {
      const l = localVoters[voterKey];
      const r = remoteVoters[voterKey];
      if (l && r) {
        nextVoters[voterKey] = l.updatedAt > r.updatedAt ? { ...l } : { ...r };
      } else if (r) {
        nextVoters[voterKey] = { ...r };
      } else if (l) {
        nextVoters[voterKey] = { ...l };
      }
    }
    if (Object.keys(nextVoters).length > 0) {
      merged[targetKey] = nextVoters;
    }
  }
  return sanitizeSpotVotes(merged);
}

function sanitizeSpotReviewEntry(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const parsedRating = Number(raw.rating);
  const rating =
    Number.isFinite(parsedRating) && parsedRating >= 1 && parsedRating <= 5
      ? Math.round(parsedRating)
      : 0;
  const comment = typeof raw.comment === 'string' ? raw.comment.trim().slice(0, 160) : '';
  if (rating === 0 && !comment) return null;
  return { rating, comment };
}

function sanitizeSpotReviews(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  for (const [key, val] of Object.entries(raw)) {
    const cleanKey = typeof key === 'string' ? key.trim() : '';
    if (!cleanKey) continue;
    const entry = sanitizeSpotReviewEntry(val);
    if (entry) {
      out[cleanKey] = entry;
    }
  }
  return out;
}

export function createInitialState(tripData) {
  const firstDayId = tripData?.days?.[0]?.id || 'day1';
  const defaultRate = Number(tripData?.meta?.defaultExchangeRate) > 0 ? Number(tripData.meta.defaultExchangeRate) : 9.2;
  const defaultBudget = Number(tripData?.meta?.defaultBudgetJpy) >= 0 ? Number(tripData.meta.defaultBudgetJpy) : 225000;
  const defaultTravelers = clampTravelerCount(tripData?.meta?.travelerCount, 3);
  const customAddedSpots = { day1: [], day2: [], day3: [] };
  for (const day of tripData?.days || []) {
    if (day?.id) customAddedSpots[day.id] = [];
  }

  return {
    version: 1,
    coursePreset: DEFAULT_COURSE_PRESET,
    onboardingDone: true,
    quickGuideDismissed: false,
    dismissedReminderKeys: [],
    activeDayId: firstDayId,
    activeTab: 'schedule',
    manualNowSpotId: null,
    daySpotOrders: {},
    dayTimeOffsets: { day1: 0, day2: 0, day3: 0 },
    spotTimeOffsets: {},
    spotDurations: {},
    spotVisitTimes: {},
    customAddedSpots,
    completedSpotIds: [],
    spotCompletedAt: {},
    foodStamps: {},
    foodStampPhotos: {},
    skippedSpotIds: [],
    planBSelections: {},
    customSpotOverrides: {},
    transitSelections: {},
    spotExpenses: {},
    extraExpenses: [],
    spotNotes: {},
    spotReviews: {},
    spotVotes: {},
    companionStatusPings: {},
    companionMeetup: createEmptyCompanionMeetup(),
    settledTransferKeys: [],
    checkedItems: [],
    skippedChecklistItems: [],
    tripPeriod: cloneEmptyTripPeriod(),
    settings: {
      exchangeRate: defaultRate,
      totalBudgetJpy: defaultBudget,
      totalBudgetKrw: null,
      travelerCount: defaultTravelers,
      companionNames: [],
      flightCostKrw: 0,
      nearbyCriteria: sanitizeNearbyCriteria(null),
    },
    accommodation: cloneEmptyAccommodation(),
    clinicBooking: cloneEmptyClinicBooking(),
    flightBooking: createEmptyFlightBooking(),
    flightTickets: [],
    bookingSecrets: {
      passengerName: '',
      agencyRef: '',
      ticketNo: '',
      airlineRef: '',
    },
    bookingAttachments: createEmptyBookingAttachments(),
    lockerMemos: [],
    shoppingItems: [],
    yenWallet: createEmptyYenWallet(),
    vjwQrMeta: createEmptyVjwQrMeta(),
    showSensitive: false,
  };
}

export function parseTimeToMinutes(timeStr) {
  if (typeof timeStr !== 'string') return null;
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const mins = Number(match[2]);
  if (!Number.isInteger(hours) || !Number.isInteger(mins) || hours < 0 || mins < 0 || mins > 59) {
    return null;
  }
  return hours * 60 + mins;
}

export function sanitizeCompletedAtMinutes(val) {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return null;
    const parsedTime = parseTimeToMinutes(trimmed);
    if (parsedTime !== null && parsedTime >= 0 && parsedTime <= 1800) {
      return parsedTime;
    }
    const num = Number(trimmed);
    if (Number.isFinite(num) && num >= 0 && num <= 1800) {
      return Math.round(num);
    }
    return null;
  }
  if (typeof val !== 'number' || !Number.isFinite(val)) return null;
  const rounded = Math.round(val);
  if (rounded < 0 || rounded > 1800) return null;
  return rounded;
}

export function formatMinutesToTime(totalMinutes) {
  if (!Number.isFinite(totalMinutes)) return '';
  const rounded = Math.round(totalMinutes);
  if (rounded < 0) return '00:00';
  if (rounded >= 1440) {
    const nextMin = rounded % 1440;
    const hh = String(Math.floor(nextMin / 60)).padStart(2, '0');
    const mm = String(nextMin % 60).padStart(2, '0');
    return `익일 ${hh}:${mm}`;
  }
  const hh = String(Math.floor(rounded / 60)).padStart(2, '0');
  const mm = String(rounded % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatOffsetLabel(offsetMin) {
  const num = Number(offsetMin || 0);
  if (!Number.isFinite(num) || num === 0) return '정시';
  const rounded = Math.round(num);
  return rounded > 0 ? `+${rounded}분` : `${rounded}분`;
}

function clampOffsetMinutes(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 0;
  return Math.max(-180, Math.min(240, Math.round(num)));
}

const DEFAULT_ZONE_COORDS = {
  airport: { lat: 34.4320, lng: 135.2304 },
  'shinsaibashi-horie': { lat: 34.6716, lng: 135.4986 },
  'dotonbori-namba': { lat: 34.6687, lng: 135.5013 },
  'kuromon-namba': { lat: 34.6655, lng: 135.5065 },
  castle: { lat: 34.6873, lng: 135.5262 },
  umeda: { lat: 34.7053, lng: 135.4897 },
  shinsekai: { lat: 34.6525, lng: 135.5063 },
};

function parseStrictCoordNumber(raw) {
  if (raw === null || raw === undefined || typeof raw === 'boolean' || typeof raw === 'object') {
    return null;
  }
  if (typeof raw === 'string' && raw.trim() === '') return null;
  const num = Number(raw);
  return Number.isFinite(num) ? num : null;
}

function isValidCoord(coord) {
  if (!coord || typeof coord !== 'object' || Array.isArray(coord)) return false;
  const lat = parseStrictCoordNumber(coord.lat);
  const lng = parseStrictCoordNumber(coord.lng);
  return (
    lat !== null &&
    lng !== null &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180
  );
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
    .replaceAll('`', '&#96;');
}

export function buildGoogleMapsUrl(query, originCoords = null) {
  const trimmed = isValidCoord(query)
    ? `${Number(query.lat).toFixed(6)},${Number(query.lng).toFixed(6)}`
    : typeof query === 'string'
      ? query.trim()
      : '';
  if (!trimmed) {
    return 'https://www.google.com/maps';
  }
  if (/^https?:\/\/[^\s<>"'`]+$/i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return trimmed;
      }
    } catch {
      // 잘못된 URL 형식이면 아래 Google Maps 검색 경로로 폴백한다.
    }
  }
  const normalizedQuery = trimmed.replace(/\s+/g, ' ');
  let url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(normalizedQuery)}`;
  if (isValidCoord(originCoords)) {
    url += `&origin=${Number(originCoords.lat).toFixed(6)},${Number(originCoords.lng).toFixed(6)}`;
  }
  return url;
}

// 경로(dir)가 아닌 해당 장소 정보(리뷰·사진·영업시간) 화면으로 여는 구글맵 링크
export function buildGoogleMapsPlaceUrl(query) {
  const trimmed = isValidCoord(query)
    ? `${Number(query.lat).toFixed(6)},${Number(query.lng).toFixed(6)}`
    : typeof query === 'string'
      ? query.trim()
      : '';
  if (!trimmed) {
    return 'https://www.google.com/maps';
  }
  if (/^https?:\/\/[^\s<>"'`]+$/i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return trimmed;
      }
    } catch {
      // 잘못된 URL 형식이면 아래 Google Maps 장소 검색 경로로 폴백한다.
    }
  }
  const normalizedQuery = trimmed.replace(/\s+/g, ' ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(normalizedQuery)}`;
}

// 구글 지도 자체 검색 화면. 좌표가 있으면 그 주변을 먼저 보여 준다
export function buildGoogleMapsSearchUrl(query, coords = null) {
  const text = (typeof query === 'string' && query.trim()) || '맛집';
  if (!isValidCoord(coords)) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(text + ' 오사카')}`;
  return `https://www.google.com/maps/search/${encodeURIComponent(text)}/@${Number(coords.lat).toFixed(5)},${Number(coords.lng).toFixed(5)},15z?hl=ko`;
}

const GMAPS_SHORT_HOSTS = new Set(['maps.app.goo.gl', 'goo.gl']);
const GMAPS_HOSTS = new Set(['www.google.com', 'google.com', 'maps.google.com', 'www.google.co.jp', 'google.co.jp', 'www.google.co.kr', 'google.co.kr']);

// 붙여넣은 글에서 구글 지도 가게 링크를 찾아 이름을 읽는다. 짧은 링크(maps.app.goo.gl)는 needsResolve로 알린다
export function parseGoogleMapsPlaceInput(raw) {
  const text = typeof raw === 'string' ? raw.trim() : '';
  const found = text.match(/https:\/\/[^\s<>"']+/i);
  if (!found) return null;
  let url;
  try {
    url = new URL(found[0]);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  const lead = text.slice(0, found.index).split(/\r?\n/).map((line) => line.trim()).find(Boolean) || '';
  const fallbackName = lead.slice(0, 80);
  if (GMAPS_SHORT_HOSTS.has(host) && (host !== 'goo.gl' || url.pathname.startsWith('/maps'))) {
    return { url: url.href, name: fallbackName, needsResolve: true };
  }
  if (!GMAPS_HOSTS.has(host) || !url.pathname.startsWith('/maps')) return null;
  let name = '';
  const placeMatch = url.pathname.match(/\/maps\/place\/([^/]+)/);
  if (placeMatch) {
    try {
      name = decodeURIComponent(placeMatch[1].replace(/\+/g, ' ')).trim();
    } catch {
      name = '';
    }
  }
  if (!name) name = (url.searchParams.get('q') || url.searchParams.get('query') || '').trim();
  if (/^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$/.test(name)) name = '';
  return { url: url.href, name: (name || fallbackName).slice(0, 80), needsResolve: false };
}

function resolveSpotRouteToken(spot) {
  if (!spot || typeof spot !== 'object') return '';
  const rawQuery = typeof spot.mapQuery === 'string' ? spot.mapQuery.trim() : '';
  if (rawQuery && !/^https?:\/\//i.test(rawQuery)) {
    return rawQuery;
  }
  if (rawQuery) {
    const parsedPlace = parseGoogleMapsPlaceInput(rawQuery);
    if (parsedPlace?.name) {
      return parsedPlace.name;
    }
  }
  const cleanName = typeof spot.name === 'string' ? spot.name.trim() : '';
  if ((spot.isCustomEdited || (spot.isPlanBApplied && !isValidCoord(spot.activePlanB?.coords))) && cleanName) {
    return cleanName;
  }
  if (isValidCoord(spot.coords)) {
    return `${Number(spot.coords.lat).toFixed(6)},${Number(spot.coords.lng).toFixed(6)}`;
  }
  const addr = typeof spot.details?.address === 'string' ? spot.details.address.trim() : '';
  if (addr) return addr;
  return cleanName;
}

const VALID_ROUTE_TRAVEL_MODES = new Set(['walking', 'transit', 'driving', 'bicycling']);
const ROUTE_ORIGIN_MAX_METERS = 50000;

export function buildDayRouteUrl(
  spots = [],
  {
    travelMode = 'walking',
    originCoords: rawOriginCoords = null,
    includeSkipped = false,
    includeCompleted = true,
    maxWaypoints = 9,
  } = {},
) {
  if (!Array.isArray(spots) || spots.length === 0) return '';

  // 공항 이동 구간(도착 카드, 출국 이동과 그 뒤)은 도보 경로가 없어 지도가 깨지므로 동선에서 뺀다.
  // 빼고 나면 비는 경우에만 원래 목록을 쓴다.
  const departureIdx = spots.findIndex((s) => s?.travelLeg === 'departure');
  const inCitySpots = (departureIdx >= 0 ? spots.slice(0, departureIdx) : spots).filter(
    (s) => s?.travelLeg !== 'arrival',
  );
  const routeSpots = inCitySpots.length > 0 ? inCitySpots : spots;

  const stops = [];
  let prevKey = '';
  let firstStopCoords = null;
  for (const spot of routeSpots) {
    if (!spot || typeof spot !== 'object') continue;
    if (!includeSkipped && spot.skipped) continue;
    if (!includeCompleted && spot.completed) continue;
    const token = resolveSpotRouteToken(spot);
    if (!token) continue;
    if (!firstStopCoords && isValidCoord(spot.coords)) firstStopCoords = spot.coords;
    const dedupeKey = token.toLowerCase().replace(/\s+/g, ' ').trim();
    if (dedupeKey === prevKey) continue;
    prevKey = dedupeKey;
    stops.push(token);
  }

  if (stops.length === 0) return '';
  // 폰이 한국 등 먼 곳에 있으면 현재 위치를 출발점으로 쓰지 않는다(도보 경로가 없어 지도가 깨진다).
  // shortcut: 첫 스팟 좌표를 알 때만 판단한다. 좌표가 없으면 예전처럼 출발점을 쓴다.
  const farFromRoute =
    isValidCoord(rawOriginCoords) &&
    firstStopCoords &&
    calculateDistanceMeters(rawOriginCoords, firstStopCoords) > ROUTE_ORIGIN_MAX_METERS;
  const originCoords = farFromRoute ? null : rawOriginCoords;
  if (stops.length === 1) {
    return buildGoogleMapsUrl(stops[0], originCoords);
  }

  const safeMode = VALID_ROUTE_TRAVEL_MODES.has(travelMode) ? travelMode : 'walking';
  const waypointCap = Math.max(1, Math.min(9, Math.round(Number(maxWaypoints) || 9)));
  const hasOriginCoords = isValidCoord(originCoords);
  const origin = hasOriginCoords
    ? `${Number(originCoords.lat).toFixed(6)},${Number(originCoords.lng).toFixed(6)}`
    : stops[0];
  const destination = stops[stops.length - 1];
  const middle = hasOriginCoords ? stops.slice(0, -1) : stops.slice(1, -1);
  const waypoints = middle.slice(0, waypointCap);

  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}${
    waypoints.length > 0 ? `&waypoints=${encodeURIComponent(waypoints.join('|'))}` : ''
  }&travelmode=${encodeURIComponent(safeMode)}`;
}

export function calculateDistanceMeters(coordA, coordB) {
  if (!isValidCoord(coordA) || !isValidCoord(coordB)) return null;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const lat1 = Number(coordA.lat);
  const lng1 = Number(coordA.lng);
  const lat2 = Number(coordB.lat);
  const lng2 = Number(coordB.lng);

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const rawA =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const clampedA = Math.min(1, Math.max(0, rawA));
  const c = 2 * Math.atan2(Math.sqrt(clampedA), Math.sqrt(Math.max(0, 1 - clampedA)));
  const meters = Math.round(6371000 * c);
  return Number.isFinite(meters) && meters >= 0 ? meters : null;
}

export const LOCAL_DISTANCE_MAX_METERS = 50000;
export const PRE_TRIP_DISTANCE_NOTICE = '현지에 도착하면 거리가 나와요';

export function formatDistanceLabel(meters) {
  if (meters === null || meters === undefined || typeof meters === 'boolean' || typeof meters === 'object') {
    return '';
  }
  if (typeof meters === 'string' && meters.trim() === '') return '';
  const num = Number(meters);
  if (!Number.isFinite(num) || num < 0) return '';
  const rounded = Math.round(num);
  if (rounded > LOCAL_DISTANCE_MAX_METERS) {
    return PRE_TRIP_DISTANCE_NOTICE;
  }
  const walkMin = Math.max(1, Math.round(rounded / 80));
  if (rounded < 1000) {
    return `${rounded}m · 도보 약 ${walkMin}분`;
  }
  const km = (rounded / 1000).toFixed(1);
  if (walkMin <= 30) {
    return `${km}km · 도보 약 ${walkMin}분`;
  }
  const transitMin = Math.max(5, Math.round(rounded / 450));
  return `${km}km · 이동 약 ${transitMin}분`;
}

export function getJstTimeParts(now = Date.now()) {
  const rawMs = now instanceof Date ? now.getTime() : Number(now);
  const safeMs = Number.isFinite(rawMs) ? rawMs : Date.now();
  const jst = new Date(safeMs + 9 * 60 * 60 * 1000);
  const year = jst.getUTCFullYear();
  const month = jst.getUTCMonth() + 1;
  const day = jst.getUTCDate();
  const hours = jst.getUTCHours();
  const minutes = jst.getUTCMinutes();
  return {
    year,
    month,
    day,
    isoDate: `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    hours,
    minutes,
    totalMinutes: hours * 60 + minutes,
    dayOfWeek: jst.getUTCDay(),
    hhmm: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
  };
}

const KO_WEEKDAY_TO_INDEX = {
  일: 0,
  월: 1,
  화: 2,
  수: 3,
  목: 4,
  금: 5,
  토: 6,
};

function sanitizeClosedDays(rawDays) {
  if (!Array.isArray(rawDays)) return [];
  const days = new Set();
  for (const item of rawDays) {
    const num = Number(item);
    if (Number.isInteger(num) && num >= 0 && num <= 6) {
      days.add(num);
    }
  }
  return [...days].sort((a, b) => a - b);
}

function parseClosedDaysFromText(text = '') {
  const raw = typeof text === 'string' ? text.trim() : '';
  if (!raw) return [];
  const days = new Set();
  const regex = /([일월화수목금토](?:요일)?(?:\s*[·,/]\s*[일월화수목금토](?:요일)?)*)\s*(?:정기\s*)?(?:휴무|휴관|휴장)(?!\s*없음)/g;
  let m;
  while ((m = regex.exec(raw)) !== null) {
    const tokens = m[1].replace(/요일/g, '').match(/[일월화수목금토]/g) || [];
    for (const ch of tokens) {
      if (Object.prototype.hasOwnProperty.call(KO_WEEKDAY_TO_INDEX, ch)) {
        days.add(KO_WEEKDAY_TO_INDEX[ch]);
      }
    }
  }
  return [...days].sort((a, b) => a - b);
}

function isBusinessHours24h(bh) {
  return Boolean(bh && (bh.is24Hours || (bh.open === '00:00' && bh.close === '24:00')));
}

function normalizeCloseMinutes(openMin, closeMin) {
  if (closeMin === null) return null;
  if (openMin !== null && closeMin <= openMin) return closeMin + 1440;
  return closeMin;
}

export function sanitizeBusinessHours(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const closedDays = sanitizeClosedDays(raw.closedDays);
  if (raw.is24Hours) {
    return {
      is24Hours: true,
      isAlwaysOpen: Boolean(raw.isAlwaysOpen),
      open: null,
      close: null,
      breaks: [],
      closedDays,
    };
  }
  const open = typeof raw.open === 'string' && parseTimeToMinutes(raw.open) !== null ? raw.open.trim().padStart(5, '0') : '';
  const close = typeof raw.close === 'string' && parseTimeToMinutes(raw.close) !== null ? raw.close.trim().padStart(5, '0') : '';
  if (!open || !close) return null;
  const breaks = Array.isArray(raw.breaks)
    ? raw.breaks
        .filter((b) => b && parseTimeToMinutes(b.start) !== null && parseTimeToMinutes(b.end) !== null)
        .map((b) => ({ start: String(b.start).trim().padStart(5, '0'), end: String(b.end).trim().padStart(5, '0') }))
    : [];
  return {
    is24Hours: false,
    isAlwaysOpen: false,
    open,
    close,
    breaks,
    closedDays,
  };
}

function resolveFallbackBusinessHours(target) {
  if (!target || typeof target !== 'object') return null;
  const openHours = typeof target.openHours === 'string' ? target.openHours.trim() : '';
  const closedDays = parseClosedDaysFromText(
    [target.holidayNote, target.openHours, target.details?.hours].filter(Boolean).join(' '),
  );
  if (openHours) {
    if (/(진에어|체크인|예약\s*확정|출발\s*목표|진료\s*완료)/.test(openHours)) {
      return null;
    }
    const rangeMatch = openHours.match(/(\d{1,2}:\d{2})\s*[~-]\s*(?:익일\s*)?(\d{1,2}:\d{2})/);
    if (rangeMatch) {
      return sanitizeBusinessHours({ open: rangeMatch[1], close: rangeMatch[2], breaks: [], closedDays });
    }
    if (openHours.includes('24시간') || openHours.includes('상시')) {
      return sanitizeBusinessHours({ is24Hours: true, isAlwaysOpen: !openHours.includes('24시간'), closedDays });
    }
  }
  const openTime = typeof target.openTime === 'string' ? target.openTime.trim() : '';
  const closeTime = typeof target.closeTime === 'string' ? target.closeTime.trim() : '';
  if (openTime && closeTime) {
    return sanitizeBusinessHours({ open: openTime, close: closeTime, breaks: [], closedDays });
  }
  return null;
}


export function getBusinessHoursStatus(target, now = Date.now(), { closingSoonMin = 60 } = {}) {
  const bh = sanitizeBusinessHours(target?.businessHours) || resolveFallbackBusinessHours(target);
  if (!bh) return null;

  const jst = getJstTimeParts(now);
  const nowMin = jst.totalMinutes;
  const is24h = isBusinessHours24h(bh);
  const openMin = !is24h ? parseTimeToMinutes(bh.open) : null;
  const rawCloseMin = !is24h ? parseTimeToMinutes(bh.close) : null;
  const closeMin = normalizeCloseMinutes(openMin, rawCloseMin);
  const isPastMidnightSpillover = !is24h && closeMin !== null && closeMin > 1440 && nowMin < closeMin - 1440;
  const prevDow = (jst.dayOfWeek + 6) % 7;

  if (isPastMidnightSpillover && Array.isArray(bh.closedDays) && !bh.closedDays.includes(prevDow)) {
    // 전날 정상 영업의 새벽 연장 영업 중이면 오늘이 휴무여도 영업 중/마감 임박으로 판정
  } else if (Array.isArray(bh.closedDays) && bh.closedDays.includes(jst.dayOfWeek)) {
    const weekday = KO_WEEKDAYS[jst.dayOfWeek] || '';
    return {
      status: 'closed-day',
      label: `🚫 정기휴무 (${weekday})`,
      tone: 'closed',
      detail: `${weekday}요일 정기휴무`,
      jstTime: jst.hhmm,
      dayOfWeek: jst.dayOfWeek,
    };
  }

  if (is24h) {
    const label = bh.isAlwaysOpen ? '🟢 상시 개방' : '🟢 24시간 영업';
    const detail = bh.isAlwaysOpen ? '상시 개방' : '24시간 영업';
    return {
      status: 'open-24h',
      label,
      tone: 'open',
      detail,
      jstTime: jst.hhmm,
    };
  }

  if (openMin === null || closeMin === null) return null;

  let activeNowMin = null;
  if (nowMin >= openMin && nowMin < closeMin) {
    activeNowMin = nowMin;
  } else if (isPastMidnightSpillover && !bh.closedDays.includes(prevDow)) {
    activeNowMin = nowMin + 1440;
  }

  if (activeNowMin !== null) {
    for (const brk of bh.breaks) {
      const bStart = parseTimeToMinutes(brk.start);
      const bEnd = parseTimeToMinutes(brk.end);
      if (bStart !== null && bEnd !== null && activeNowMin >= bStart && activeNowMin < bEnd) {
        return {
          status: 'break',
          label: `☕ 브레이크타임 (~${brk.end})`,
          tone: 'break',
          detail: `브레이크타임 ${brk.start}~${brk.end} · ${brk.end} 재오픈`,
          jstTime: jst.hhmm,
          reopenTime: brk.end,
        };
      }
    }
    const remainMin = closeMin - activeNowMin;
    if (remainMin <= closingSoonMin) {
      return {
        status: 'closing-soon',
        label: `⏳ 마감 임박 (~${bh.close})`,
        tone: 'closing',
        detail: `마감까지 약 ${remainMin}분 (~${bh.close})`,
        jstTime: jst.hhmm,
        minutesUntilClose: remainMin,
      };
    }
    return {
      status: 'open',
      label: '🟢 영업 중',
      tone: 'open',
      detail: `영업 중 (~${bh.close})`,
      jstTime: jst.hhmm,
      minutesUntilClose: remainMin,
    };
  }

  const isBeforeOpen = nowMin < openMin;
  return {
    status: 'closed',
    label: isBeforeOpen ? `🕒 영업 전 (${bh.open}~)` : '🔴 영업 종료',
    tone: 'closed',
    detail: `영업시간 ${bh.open}~${bh.close}`,
    jstTime: jst.hhmm,
  };
}

function getDayOfWeekFromIsoDate(isoDate = '') {
  if (!isIsoDateString(isoDate)) return null;
  const [year, month, day] = isoDate.trim().split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

function resolveDayIsoDate(dayOrId, state = null, tripData = null) {
  const dayId = typeof dayOrId === 'string' ? dayOrId : dayOrId?.id || '';
  const days = Array.isArray(tripData?.days) ? tripData.days : [];
  const startDate = state?.tripPeriod?.startDate;
  if (isIsoDateString(startDate)) {
    let dayIndex = dayId ? days.findIndex((d) => d?.id === dayId) : -1;
    if (dayIndex < 0 && dayId) {
      const m = dayId.match(/(\d+)$/);
      if (m) dayIndex = Math.max(0, Number(m[1]) - 1);
    }
    if (dayIndex < 0) dayIndex = 0;
    return addDaysToIsoDate(startDate, dayIndex);
  }
  if (typeof dayOrId === 'object' && isIsoDateString(dayOrId?.isoDate)) {
    return dayOrId.isoDate.trim();
  }
  const matchedDay = dayId ? days.find((d) => d?.id === dayId) : null;
  if (isIsoDateString(matchedDay?.isoDate)) {
    return matchedDay.isoDate.trim();
  }
  return '';
}

export function evaluateSpotBusinessSchedule(
  target,
  {
    isoDate = '',
    dayOfWeek = null,
    scheduledTime = '',
    scheduledMin = null,
    closeTime = '',
    skipCloseCheck = false,
  } = {},
) {
  const dow =
    Number.isInteger(dayOfWeek) && dayOfWeek >= 0 && dayOfWeek <= 6
      ? dayOfWeek
      : getDayOfWeekFromIsoDate(isoDate);
  const weekdayLabel = dow !== null ? KO_WEEKDAYS[dow] || '' : '';
  const bh = sanitizeBusinessHours(target?.businessHours) || resolveFallbackBusinessHours(target);
  const textClosedDays = parseClosedDaysFromText(
    [target?.holidayNote, target?.openHours, target?.details?.hours].filter(Boolean).join(' '),
  );
  const closedDays = sanitizeClosedDays([...(bh?.closedDays || []), ...textClosedDays]);

  const parsedMin = Number.isFinite(scheduledMin) ? scheduledMin : parseTimeToMinutes(scheduledTime);
  const effectiveMin = Number.isFinite(parsedMin) ? parsedMin : null;
  const scheduledHhmm = effectiveMin !== null ? formatMinutesToTime(effectiveMin) : scheduledTime || '';

  const warnings = [];
  const spotId = target?.id || '';
  const spotName = target?.name || '';

  let isClosedDay = false;
  let isBeforeOpen = false;
  let isBreakTime = false;
  let isAfterClose = false;
  let isCloseSoon = false;

  if (dow !== null && closedDays.includes(dow)) {
    isClosedDay = true;
    warnings.push({
      spotId,
      spotName,
      type: 'closed-day',
      severity: 'danger',
      label: `🚫 정기휴무 (${weekdayLabel})`,
      detail: `${weekdayLabel}요일 정기휴무 · 방문 요일 변경 또는 Plan B 전환 권장`,
    });
  } else if (effectiveMin !== null) {
    const is24h = isBusinessHours24h(bh);
    const openMin = bh && !is24h ? parseTimeToMinutes(bh.open) : null;
    const rawCloseStr = closeTime || (bh && !is24h ? bh.close : '');
    const rawCloseMin = rawCloseStr ? parseTimeToMinutes(rawCloseStr) : null;
    const closeMin = normalizeCloseMinutes(openMin, rawCloseMin);

    let activeMin = effectiveMin;
    if (openMin !== null && closeMin !== null && closeMin > 1440 && activeMin < openMin && activeMin < closeMin - 1440) {
      activeMin += 1440;
    }

    if (bh && !is24h && openMin !== null && activeMin < openMin) {
      isBeforeOpen = true;
      warnings.push({
        spotId,
        spotName,
        type: 'before-open',
        severity: 'warn',
        label: `🕒 영업 전 (${bh.open}~)`,
        detail: `${scheduledHhmm} 도착 예상 (오픈 ${bh.open})`,
      });
    } else if (bh && !is24h && Array.isArray(bh.breaks) && bh.breaks.length > 0) {
      for (const brk of bh.breaks) {
        const bStart = parseTimeToMinutes(brk.start);
        const bEnd = parseTimeToMinutes(brk.end);
        if (bStart !== null && bEnd !== null && activeMin >= bStart && activeMin < bEnd) {
          isBreakTime = true;
          warnings.push({
            spotId,
            spotName,
            type: 'break-time',
            severity: 'warn',
            label: `☕ 브레이크타임 (${brk.start}~${brk.end})`,
            detail: `${scheduledHhmm} 도착 예상 · ${brk.end} 재오픈`,
          });
          break;
        }
      }
    }

    if (!skipCloseCheck && closeMin !== null && !is24h) {
      if (activeMin >= closeMin) {
        isAfterClose = true;
        warnings.push({
          spotId,
          spotName,
          type: 'close-exceeded',
          severity: 'danger',
          label: '영업 마감 초과',
          detail: `${scheduledHhmm} 도착 예상 (마감 ${rawCloseStr})`,
        });
      } else if (closeMin - activeMin <= 30) {
        isCloseSoon = true;
        warnings.push({
          spotId,
          spotName,
          type: 'close-soon',
          severity: 'warn',
          label: '마감 임박 (30분 이내)',
          detail: `${scheduledHhmm} 도착 예상 (마감 ${rawCloseStr})`,
        });
      }
    }
  }

  const severity = warnings.some((w) => w.severity === 'danger')
    ? 'danger'
    : warnings.length > 0
      ? 'warn'
      : 'none';

  return {
    hasWarning: warnings.length > 0,
    severity,
    warnings,
    isClosedDay,
    isBreakTime,
    isBeforeOpen,
    isAfterClose,
    isCloseSoon,
    dayOfWeek: dow,
    weekdayLabel,
    scheduledTime: scheduledHhmm,
    businessHours: bh,
  };
}

export function getSpotCoords(spot, tripData = null) {
  if (isValidCoord(spot?.coords)) {
    return { lat: Number(spot.coords.lat), lng: Number(spot.coords.lng) };
  }
  const zone = typeof spot?.zone === 'string' ? spot.zone.trim() : '';
  if (zone && isValidCoord(tripData?.zoneCoords?.[zone])) {
    return { lat: Number(tripData.zoneCoords[zone].lat), lng: Number(tripData.zoneCoords[zone].lng) };
  }
  if (zone && isValidCoord(DEFAULT_ZONE_COORDS[zone])) {
    return { lat: DEFAULT_ZONE_COORDS[zone].lat, lng: DEFAULT_ZONE_COORDS[zone].lng };
  }
  return null;
}


export function maskSensitiveValue(rawValue, fallbackHint = '') {
  const value = typeof rawValue === 'string' ? rawValue.trim() : '';
  if (!value) {
    return fallbackHint;
  }
  if (value.length <= 2) {
    return '*'.repeat(value.length);
  }
  if (value.length <= 5) {
    return `${value.slice(0, 1)}${'*'.repeat(value.length - 2)}${value.slice(-1)}`;
  }
  return `${value.slice(0, 2)}${'*'.repeat(value.length - 4)}${value.slice(-2)}`;
}

const DEFAULT_FOOD_CATEGORIES = [
  { id: 'all', label: '전체', icon: '🍽️' },
  { id: 'okonomi', label: '오코노미·철판', icon: '🥞' },
  { id: 'ramen', label: '라멘·우동', icon: '🍜' },
  { id: 'meat', label: '야키니쿠·규카츠', icon: '🥩' },
  { id: 'sushi', label: '스시·해산물', icon: '🍣' },
  { id: 'izakaya', label: '이자카야·꼬치', icon: '🍢' },
  { id: 'curry', label: '카레·양식·식당', icon: '🍛' },
  { id: 'asian', label: '중식·아시안', icon: '🥟' },
  { id: 'cafe', label: '카페·간식', icon: '☕' },
];

function normalizePlaceName(name) {
  if (typeof name !== 'string') return '';
  return name
    .replace(/\([^)]*\)/g, '')
    .replace(/[\s·\-_/]+/g, '')
    .trim()
    .toLowerCase();
}

const ZONE_TRANSIT_DEFAULT = { minutes: 15, text: '대중교통 약 15분' };

function estimateZoneTransit(fromZone, toZone) {
  if (!fromZone || !toZone) return ZONE_TRANSIT_DEFAULT;
  if (fromZone === toZone) {
    return { minutes: 5, text: '같은 권역 도보 약 5분' };
  }
  const pair = [fromZone, toZone].sort().join('::');
  if (pair === 'dotonbori-namba::shinsaibashi-horie') {
    return { minutes: 10, text: '도보 약 6~8분' };
  }
  if (pair === 'kuromon-namba::shinsaibashi-horie') {
    return { minutes: 10, text: '택시 약 5분 또는 도보 12분' };
  }
  if (pair === 'dotonbori-namba::kuromon-namba') {
    return { minutes: 10, text: '도보 약 7분' };
  }
  if (
    pair === 'castle::dotonbori-namba' ||
    pair === 'castle::kuromon-namba' ||
    pair === 'castle::shinsaibashi-horie'
  ) {
    return { minutes: 20, text: '지하철 약 18~20분' };
  }
  if (
    pair === 'dotonbori-namba::umeda' ||
    pair === 'kuromon-namba::umeda' ||
    pair === 'shinsaibashi-horie::umeda'
  ) {
    return { minutes: 15, text: '미도스지선 약 12~15분' };
  }
  if (
    pair === 'castle::shinsekai' ||
    pair === 'dotonbori-namba::shinsekai' ||
    pair === 'kuromon-namba::shinsekai' ||
    pair === 'shinsaibashi-horie::shinsekai'
  ) {
    return { minutes: 15, text: '지하철 약 12~15분' };
  }
  if (pair === 'castle::umeda' || pair === 'shinsekai::umeda') {
    return { minutes: 20, text: '지하철 약 18분' };
  }
  if (fromZone === 'airport' || toZone === 'airport') {
    return { minutes: 15, text: '공항철도 이동 후 연결' };
  }
  return ZONE_TRANSIT_DEFAULT;
}

function roundMinutesTo5(mins) {
  return Math.round(mins / 5) * 5;
}

function scaleTransitOption(opt, travelerCount = 3) {
  const count = clampTravelerCount(travelerCount, 3);
  const costType = opt.costType || (Number(opt.costJpy || 0) === 0 ? 'free' : 'flat');
  let totalCost = 0;
  if (costType === 'per-person') {
    const unit = Number(opt.perPersonJpy) > 0 ? Number(opt.perPersonJpy) : Math.round(Number(opt.costJpy || 0) / 3);
    totalCost = unit * count;
  } else if (costType === 'free') {
    totalCost = 0;
  } else {
    totalCost = Math.round(Number(opt.costJpy || 0));
  }
  const perPerson = count > 0 ? Math.round(totalCost / count) : totalCost;
  return {
    ...opt,
    durationMin: Math.max(1, Number(opt.durationMin) || 5),
    costType,
    costJpy: totalCost,
    perPersonJpy: perPerson,
  };
}

function buildZoneFallbackTransitOptions(spotId, prevZone, activeZone, travelerCount = 3) {
  const transit = estimateZoneTransit(prevZone, activeZone);
  const sameZone = Boolean(prevZone && activeZone && prevZone === activeZone);
  const safeId = typeof spotId === 'string' && spotId ? spotId : 'spot';
  if (sameZone) {
    return [
      scaleTransitOption(
        {
          id: `tr-${safeId}-zone-walk`,
          mode: 'walk',
          icon: '🚶',
          label: '도보 이동',
          durationMin: transit.minutes,
          costJpy: 0,
          perPersonJpy: 0,
          costType: 'free',
          detail: transit.text,
          timetableNote: `변경된 일정 동선 기준 도보 약 ${transit.minutes}분`,
        },
        travelerCount,
      ),
      scaleTransitOption(
        {
          id: `tr-${safeId}-zone-taxi`,
          mode: 'taxi',
          icon: '🚕',
          label: '택시 1대',
          durationMin: Math.max(3, Math.round(transit.minutes / 2)),
          costJpy: 700,
          perPersonJpy: 233,
          costType: 'flat',
          detail: '택시 기본요금 거리',
          timetableNote: '상시 승차 가능',
        },
        travelerCount,
      ),
    ];
  }
  const subDur = Math.max(10, transit.minutes);
  const taxiDur = Math.max(6, Math.round(subDur * 0.7));
  const walkOptions = transit.text.includes('도보')
    ? [
        scaleTransitOption(
          {
            id: `tr-${safeId}-zone-walk`,
            mode: 'walk',
            icon: '🚶',
            label: '도보 이동',
            durationMin: transit.minutes,
            costJpy: 0,
            perPersonJpy: 0,
            costType: 'free',
            detail: transit.text,
            timetableNote: `도보 약 ${transit.minutes}분`,
          },
          travelerCount,
        ),
      ]
    : [];
  return [
    ...walkOptions,
    scaleTransitOption(
      {
        id: `tr-${safeId}-zone-subway`,
        mode: 'subway',
        icon: '🚇',
        label: '지하철 이동',
        durationMin: subDur,
        costJpy: 720,
        perPersonJpy: 240,
        costType: 'per-person',
        detail: transit.text,
        timetableNote: `변경 권역 기준 배차 4~7분 간격 (약 ${subDur}분)`,
      },
      travelerCount,
    ),
    scaleTransitOption(
      {
        id: `tr-${safeId}-zone-taxi`,
        mode: 'taxi',
        icon: '🚕',
        label: '택시 1대',
        durationMin: taxiDur,
        costJpy: subDur >= 20 ? 2200 : 1800,
        perPersonJpy: subDur >= 20 ? 733 : 600,
        costType: 'flat',
        detail: '환승 없이 바로 이동',
        timetableNote: '상시 승차 가능',
      },
      travelerCount,
    ),
  ];
}

export function getSpotTransitOptions(spot, prevZone = null, activeZone = null, travelerCount = 3) {
  if (!spot || typeof spot !== 'object') return [];
  const count = clampTravelerCount(travelerCount, 3);
  const effectiveZone = activeZone || spot.zone || '';
  const zoneChanged = Boolean(activeZone && spot.zone && activeZone !== spot.zone);
  if (!zoneChanged && Array.isArray(spot.transitOptions) && spot.transitOptions.length > 0) {
    return spot.transitOptions.map((opt) => scaleTransitOption(opt, count));
  }
  return buildZoneFallbackTransitOptions(spot.id, prevZone, effectiveZone, count);
}

// 이동·공항 절차의 예상/여유 시간(분). 실측값이 아니라 넉넉하게 잡은 값이다.
export const TRAVEL_BUFFERS = {
  immigration: 60, // 입국심사·수하물·세관
  toPlatform: 15, // 도착장 → 승강장·승차권
  roadWait: 20, // 버스·택시 승차 대기(시간표 없음)
  luggage: 20, // 귀국일 짐 회수 → 승강장
  airportRide: 15, // 공항 구간 여유
  airportCheckin: 150, // 출국 2시간 30분 전 공항 도착
  leg: 10, // 시내 이동 여유
  stationExit: 7, // 난카이 난바역 하차 → 북출구
  busExit: 4, // OCAT 하차 → 건물 밖
  clinic: 20, // 병원 접수 여유
};

const AIRPORT_TRANSIT_TIMETABLES = {
  'tr-d1-airport-rapit': 'nankai-rapit-to-namba',
  'tr-d1-airport-express': 'nankai-express-to-namba',
  'tr-d1-airport-bus': 'kate-bus-to-ocat',
  'tr-d3-airport-rapit': 'nankai-rapit-to-kix',
  'tr-d3-airport-express': 'nankai-express-to-kix',
  'tr-d3-airport-bus': 'kate-bus-to-kix',
};

// 토·일·일본 공휴일·연말연시(12/30~1/3)는 휴일 시간표를 쓴다. 날짜가 없으면 평일로 본다.
// shortcut: 공휴일 목록은 2027년까지, 2028년 이후 여행이면 추가한다.
const JP_HOLIDAYS = new Set(
  (
    '2027-01-11 2027-02-11 2027-02-23 2027-03-21 2027-03-22 2027-04-29 2027-05-03 2027-05-04 2027-05-05 ' +
    '2027-07-19 2027-08-11 2027-09-20 2027-09-23 2027-10-11 2027-11-03 2027-11-23'
  ).split(' '),
);

export function isJapanHolidayTimetable(isoDate) {
  if (!isIsoDateString(isoDate)) return false;
  const dow = new Date(`${isoDate}T00:00:00Z`).getUTCDay();
  const md = isoDate.slice(5);
  return dow === 0 || dow === 6 || md >= '12-30' || md <= '01-03' || JP_HOLIDAYS.has(isoDate);
}

function pickTimetableForDate(table, isoDate) {
  if (!table?.holiday || !isJapanHolidayTimetable(isoDate)) return table;
  const { departures } = table.holiday;
  return { ...table, ...table.holiday, firstTrain: departures[0], lastTrain: departures[departures.length - 1] };
}

function getAirportTimetable(opt, tripData, isoDate) {
  const id = AIRPORT_TRANSIT_TIMETABLES[opt?.id];
  return pickTimetableForDate((id && (tripData?.trainTimetables || []).find((t) => t.id === id)) || null, isoDate);
}

export function buildArrivalPlan(opt, landMin, tripData = null, isoDate = '', immigrationMin = null) {
  const b = { ...TRAVEL_BUFFERS, immigration: immigrationMin ?? TRAVEL_BUFFERS.immigration };
  const isTaxi = opt?.mode === 'taxi';
  const exitMin = landMin + b.immigration;
  const readyMin = exitMin + (isTaxi ? 0 : b.toPlatform);
  const table = getAirportTimetable(opt, tripData, isoDate);
  const next = table ? getNextTrainDepartures(table, readyMin, 1).nextDepartures[0] : null;
  const missedLast = Boolean(table) && (readyMin >= 1440 || !next);
  const rideStart = next && !missedLast ? next.minutes : readyMin + b.roadWait;
  const rideMin = (!missedLast && next?.rideMin) || Number(opt?.durationMin) || 40;
  const arriveMin = rideStart + rideMin;
  const stationExit = isTaxi ? 0 : opt?.mode === 'bus' ? b.busExit : b.stationExit;
  const endMin = arriveMin + stationExit;
  const label = opt?.label || '공항 이동';
  const place = isTaxi ? '숙소 앞' : !table ? '시내' : opt.mode === 'bus' ? '난바 OCAT' : '난카이 난바역';
  const sourceText = table && opt.mode !== 'bus' ? ` · ${isJapanHolidayTimetable(isoDate) ? '토·일·휴일' : '평일'} 시간표` : '';
  return {
    totalMin: endMin - landMin,
    missedLast,
    steps: [
      { time: formatMinutesToTime(landMin), label: '공항 착륙' },
      { time: formatMinutesToTime(exitMin), label: `입국심사·수하물 완료 (예상 ${b.immigration}분)` },
      ...(isTaxi ? [] : [{ time: formatMinutesToTime(readyMin), label: `승강장 도착 (예상 ${b.toPlatform}분)` }]),
      {
        time: formatMinutesToTime(rideStart),
        label: `${label} 출발 (대기 ${rideStart - readyMin}분${sourceText}${missedLast ? ' · 막차 이후라 다른 수단 필요' : ''})`,
      },
      { time: formatMinutesToTime(arriveMin), label: `${place} 도착 (승차 ${rideMin}분)` },
      ...(stationExit ? [{ time: formatMinutesToTime(endMin), label: `하차 후 출구 (예상 ${stationExit}분)` }] : []),
    ],
  };
}

export function buildDeparturePlan(opt, flightDepMin, tripData = null, isoDate = '', luggageMin = null, overrideStartMin = null) {
  const b = { ...TRAVEL_BUFFERS, luggage: luggageMin ?? TRAVEL_BUFFERS.luggage };
  const targetMin = flightDepMin - b.airportCheckin;
  const latestArrive = targetMin - b.airportRide;
  const defaultRide = Number(opt?.durationMin) || 40;
  const table = getAirportTimetable(opt, tripData, isoDate);
  // 버스는 시간표가 있어도 짐을 찾은 곳에서 OCAT까지 가는 시간이 필요하다.
  const needsRoadWait = !table || opt?.mode === 'bus';
  const label = opt?.label || '공항 이동';

  if (overrideStartMin !== null && Number.isFinite(overrideStartMin)) {
    const startMin = overrideStartMin;
    const readyMin = startMin + b.luggage + (needsRoadWait ? b.roadWait : 0);
    const departures = table?.departures || [];
    const matchedIdx = departures.findIndex((t) => {
      const m = parseTimeToMinutes(t);
      return m !== null && m >= readyMin;
    });
    const missedLast = Boolean(table) && matchedIdx === -1;
    const ride =
      matchedIdx >= 0
        ? { start: parseTimeToMinutes(departures[matchedIdx]), min: table.rideMins?.[matchedIdx] || defaultRide }
        : { start: readyMin, min: defaultRide };
    const rideStart = ride.start;
    const rideMin = ride.min;
    const arriveMin = rideStart + rideMin;
    const lateForCheckin = Number.isFinite(targetMin) && arriveMin > targetMin;
    const spareMin = Number.isFinite(targetMin) ? targetMin - arriveMin : 0;
    return {
      startMin,
      rideStart,
      arriveMin,
      targetMin,
      totalMin: Math.max(15, arriveMin - startMin),
      lateForCheckin,
      missedLast,
      steps: [
        { time: formatMinutesToTime(startMin), label: `짐 회수 시작 (직접 지정 · 예상 ${b.luggage}분)` },
        {
          time: formatMinutesToTime(rideStart),
          label: `${label} 출발${needsRoadWait ? ` (승차장 이동·대기 ${b.roadWait}분 포함)` : ''}${missedLast ? ' · 막차 이후라 다른 수단 필요' : ''}`,
        },
        { time: formatMinutesToTime(arriveMin), label: `공항 도착 예상 (${rideMin}분)` },
        {
          time: formatMinutesToTime(targetMin),
          label:
            spareMin >= 0
              ? `공항 도착 마감 (여유 ${spareMin}분 · 출국 2시간 30분 전)`
              : `공항 도착 마감 (권장 마감보다 ${Math.abs(spareMin)}분 늦음)`,
        },
        { time: formatMinutesToTime(flightDepMin), label: '귀국편 출발' },
      ],
    };
  }

  const rides = (table?.departures || [])
    .map((t, i) => ({ start: parseTimeToMinutes(t), min: table.rideMins?.[i] || defaultRide }))
    .filter((r) => r.start !== null && r.start + r.min <= latestArrive);
  const beforeFirst = Boolean(table) && rides.length === 0;
  const ride = rides.length > 0 ? rides[rides.length - 1] : { start: latestArrive - defaultRide, min: defaultRide };
  const rideStart = ride.start;
  const rideMin = ride.min;
  const startMin = rideStart - b.luggage - (needsRoadWait ? b.roadWait : 0);
  const arriveMin = rideStart + rideMin;
  return {
    startMin,
    rideStart,
    arriveMin,
    targetMin,
    totalMin: targetMin - startMin,
    lateForCheckin: false,
    missedLast: false,
    steps: [
      { time: formatMinutesToTime(startMin), label: `짐 회수 시작 (예상 ${b.luggage}분)` },
      {
        time: formatMinutesToTime(rideStart),
        label: `${label} 출발${needsRoadWait ? ` (승차장 이동·대기 ${b.roadWait}분 포함)` : ''}${beforeFirst ? ' · 첫차 이전이라 다른 수단 필요' : ''}`,
      },
      { time: formatMinutesToTime(arriveMin), label: `공항 도착 예상 (${rideMin}분)` },
      { time: formatMinutesToTime(targetMin), label: `공항 도착 마감 (여유 ${targetMin - arriveMin}분 · 출국 2시간 30분 전)` },
      { time: formatMinutesToTime(flightDepMin), label: '귀국편 출발' },
    ],
  };
}

// 리무진 버스는 난카이 난바역이 아닌 OCAT에서 내린다. 도보 거리를 바꾸고 지하철 안은 뺀다.
function adaptCheckinOptionsForBus(options) {
  return options
    .filter((opt) => opt.mode !== 'subway')
    .map((opt) =>
      opt.mode === 'walk'
        ? {
            ...opt,
            durationMin: 17,
            detail: '난바 OCAT → 니시신사이바시 1,087m',
            timetableNote: '캐리어 기준 시속 4km · 지도 보행 경로 1,087m',
          }
        : opt,
    );
}

// 앞 일정에서 이 일정까지의 이동(분)과 여유를 정한다. 이동 계산을 쓰지 않는 날이면 null이다.
function resolvePlannedLeg(day, spot, prev, activeTransit) {
  const rawBaseBuffer = Number(day?.legBufferMin);
  const baseBuffer = Number.isFinite(rawBaseBuffer) && rawBaseBuffer > 0 ? rawBaseBuffer : 0;
  if (!baseBuffer || !prev || prev.id === 'd3-departure') return null;
  const bufferMin = Math.max(
    0,
    (spot.id === 'd2-clinic' ? TRAVEL_BUFFERS.clinic : baseBuffer) +
      (prev.travelLeg === 'arrival' ? TRAVEL_BUFFERS.airportRide : 0),
  );
  if (spot.travelLeg === 'arrival') return null;
  if (prev.travelLeg === 'departure') return { min: 0, rideMin: 0, bufferMin: 0, label: '공항 도착 후 수속' };
  if (prev.travelLeg === 'arrival' && prev.transitMode === 'taxi' && spot.id === 'd1-checkin') {
    const spare = Math.max(0, Number(TRAVEL_BUFFERS.airportRide) || 0);
    return { min: spare, rideMin: 0, bufferMin: spare, label: '택시로 숙소 앞 도착' };
  }
  if (spot.travelLeg === 'departure') {
    if (activeTransit?.mode === 'taxi') return { min: 0, rideMin: 0, bufferMin: 0, label: '짐을 찾은 곳에서 택시 승차' };
    const t = prev.id === 'd3-checkout' && !prev.hadPrevActive && !prev.bookingZoneChanged ? prev.transit : null;
    const est = estimateZoneTransit(prev.zone, spot.zone);
    const rawRide = t ? Number(t.durationMin) : Number(est.minutes);
    const rideMin = Number.isFinite(rawRide) && rawRide > 0 ? rawRide : 0;
    return { min: Math.max(0, rideMin + bufferMin), rideMin, bufferMin, label: t ? t.label : '출발역까지 이동' };
  }
  const rawRide = Number(activeTransit?.durationMin);
  const rideMin = Number.isFinite(rawRide) && rawRide > 0 ? rawRide : 5;
  return { min: Math.max(0, rideMin + bufferMin), rideMin, bufferMin, label: activeTransit?.label || '이동' };
}

function formatLegText(leg) {
  const rideText = leg.rideMin > 0 ? ` ${leg.rideMin}분` : '';
  return leg.min > 0 ? `${leg.label}${rideText} + 여유 ${leg.bufferMin}분` : leg.label;
}

function formatTransitSummary(opt) {
  if (!opt) return '';
  const fareText = opt.costJpy > 0 ? `¥${opt.costJpy.toLocaleString('ko-KR')}` : '무료';
  return `${opt.icon || '🚶'} ${opt.label} 약 ${opt.durationMin}분 · ${fareText} (${opt.detail})`;
}

function buildSpotDetails(spot, content, travelerCount = 3) {
  if (!content.isPlanBApplied && !content.isCustomEdited && spot?.details) {
    const d = spot.details;
    return {
      address: d.address || spot.area || '',
      hours: d.hours || (spot.closeTime ? `마감 ${spot.closeTime}` : '일정 참고'),
      priceBreakdown: d.priceBreakdown || `${travelerCount}인 예상 ¥${Number(spot.estimatedJpy || 0).toLocaleString('ko-KR')}`,
      highlights: Array.isArray(d.highlights) ? d.highlights : [],
      notice: d.notice || spot.tip || '',
    };
  }
  const activePrice = Number(content.activeEstimatedJpy || 0);
  const perPerson = Math.round(activePrice / clampTravelerCount(travelerCount, 3));
  const highlights = [];
  if (content.activeSignature) highlights.push(content.activeSignature);
  if (content.activePlanB?.walkHint) highlights.push(content.activePlanB.walkHint);
  if (content.peakNote) highlights.push(`피크 주의: ${content.peakNote}`);
  if (content.holidayNote) highlights.push(`휴무/유의: ${content.holidayNote}`);
  return {
    address: content.activeArea || spot?.area || '',
    hours: content.activeCloseTime
      ? `마감 ${content.activeCloseTime} (소요 약 ${content.activeDurationMin}분)`
      : `소요 약 ${content.activeDurationMin}분`,
    priceBreakdown: `${travelerCount}인 예상 ¥${activePrice.toLocaleString('ko-KR')} (1인 약 ¥${perPerson.toLocaleString('ko-KR')})`,
    highlights,
    notice: content.activeTip || spot?.tip || '',
  };
}

// 글자를 칠 때마다 수천 곳의 검색 글을 다시 만들지 않도록 항목별로 한 번만 만든다
const placeSearchTextCache = new WeakMap();

function getPlaceSearchText(item) {
  let cached = placeSearchTextCache.get(item);
  if (!cached) {
    const text = [item.name, item.signature, item.highlight, item.area, item.mapQuery, item.searchText, item.tip]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    cached = { text, compact: text.replace(/\s+/g, '') };
    placeSearchTextCache.set(item, cached);
  }
  return cached;
}

function matchesPlaceSearchQuery(item, rawQuery = '') {
  const cleanQuery = typeof rawQuery === 'string' ? rawQuery.trim().toLowerCase() : '';
  if (!cleanQuery) return true;
  if (!item || typeof item !== 'object') return false;
  const { text: haystack, compact: haystackCompact } = getPlaceSearchText(item);
  if (!haystack) return false;
  const tokens = cleanQuery.split(/\s+/).filter(Boolean);
  return tokens.every((tok) => {
    const compactTok = tok.replace(/\s+/g, '');
    return haystack.includes(tok) || (compactTok && haystackCompact.includes(compactTok));
  });
}

export function getNearbyFoodOptions(spot, tripData = null, categoryId = 'all', query = '') {
  if (!spot || typeof spot !== 'object') return [];
  const cleanQuery = typeof query === 'string' ? query.trim() : '';
  const planBs = Array.isArray(spot.planBs) ? spot.planBs : [];
  const zonePool =
    spot.zone && tripData?.nearbyFoodPool && Array.isArray(tripData.nearbyFoodPool[spot.zone])
      ? tripData.nearbyFoodPool[spot.zone]
      : [];
  const spotNearby = Array.isArray(spot.nearbyOptions) ? spot.nearbyOptions : [];
  const otherZoneFoods = cleanQuery
    ? Object.entries(tripData?.nearbyFoodPool || {})
        .filter(([z]) => z !== spot.zone)
        .flatMap(([, items]) => (Array.isArray(items) ? items : []))
        .concat(Object.values(tripData?.nearbyExtraFoodPool || {}).flat())
    : [];

  const merged = [];
  const seenIds = new Set();
  const seenNames = new Set();
  const baseKey = normalizePlaceName(spot.name);
  if (baseKey) seenNames.add(baseKey);

  for (const item of [...planBs, ...zonePool, ...spotNearby, ...otherZoneFoods]) {
    if (!item || typeof item !== 'object' || !item.id) continue;
    const itemName = typeof item.name === 'string' ? item.name.trim() : '';
    const nameKey = normalizePlaceName(itemName);
    if (seenIds.has(item.id)) continue;
    if (nameKey && seenNames.has(nameKey)) continue;
    seenIds.add(item.id);
    if (nameKey) seenNames.add(nameKey);
    merged.push({
      ...item,
      zone: item.zone || spot.zone || '',
      durationMin: Number(item.durationMin) > 0 ? Number(item.durationMin) : Number(spot.durationMin) || 45,
      foodCategory: item.foodCategory || spot.foodCategory || 'other',
    });
  }

  let filtered = !categoryId || categoryId === 'all'
    ? merged
    : merged.filter((opt) => opt.foodCategory === categoryId);
  if (cleanQuery) {
    filtered = filtered.filter((opt) => matchesPlaceSearchQuery(opt, cleanQuery));
  }
  return filtered;
}

export function getNearbyFoodCategories(spot, tripData = null) {
  const categories =
    Array.isArray(tripData?.foodCategories) && tripData.foodCategories.length > 0
      ? tripData.foodCategories
      : DEFAULT_FOOD_CATEGORIES;
  const allOptions = getNearbyFoodOptions(spot, tripData, 'all');

  return categories.map((cat) => ({
    id: cat.id,
    label: cat.label,
    icon: cat.icon || '🍽️',
    count: cat.id === 'all' ? allOptions.length : allOptions.filter((opt) => opt.foodCategory === cat.id).length,
  }));
}

function sanitizeSpotDuration(value) {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? Math.max(5, Math.min(720, Math.round(num))) : null;
}

// 사용자가 직접 정한 소요 시간(분). 정하지 않았으면 null이다.
export function getSpotDuration(state, spotId) {
  return sanitizeSpotDuration(state?.spotDurations?.[spotId]);
}

export function setSpotDuration(state, spotId, minutes) {
  if (!spotId) return state;
  const next = { ...(state.spotDurations || {}) };
  const clean = sanitizeSpotDuration(minutes);
  if (clean === null) {
    delete next[spotId];
  } else {
    next[spotId] = clean;
  }
  return { ...state, spotDurations: next };
}

// 사용자가 직접 정한 방문 시각(HH:MM). 직접 추가한 일정은 자기 time을, 기본 일정은 spotVisitTimes를 쓴다.
export function setSpotVisitTime(state, dayId, spotId, time) {
  if (!dayId || !spotId) return state;
  const clean = normalizeOptionalSpotTime(time);
  const list = Array.isArray(state?.customAddedSpots?.[dayId]) ? state.customAddedSpots[dayId] : [];
  const next = { ...state };
  if (list.some((s) => s?.id === spotId)) {
    next.customAddedSpots = {
      ...state.customAddedSpots,
      [dayId]: list.map((s) => (s?.id === spotId ? { ...s, time: clean } : s)),
    };
  } else {
    next.spotVisitTimes = { ...(state.spotVisitTimes || {}) };
    if (clean) next.spotVisitTimes[spotId] = clean;
    else delete next.spotVisitTimes[spotId];
  }
  // 예전에 밀어 둔 분이 남으면 적은 시각과 달라진다.
  next.spotTimeOffsets = { ...(state.spotTimeOffsets || {}) };
  delete next.spotTimeOffsets[spotId];
  // 끌어서 정한 순서에서 빼야 시각 순서 자리로 간다.
  const order = state?.daySpotOrders?.[dayId];
  if (clean && Array.isArray(order) && order.includes(spotId)) {
    next.daySpotOrders = { ...state.daySpotOrders, [dayId]: order.filter((id) => id !== spotId) };
  }
  return next;
}

// 직접 정한 시각을 일정에 얹는다. 04:00 전은 그날 밤(익일)으로 본다(단, 공항/출국 수속은 제외).
function applyUserVisitTime(spot, state) {
  if (!spot) return spot;
  const clean = normalizeOptionalSpotTime(spot.isCustomAdded ? spot.time : state?.spotVisitTimes?.[spot.id]);
  if (!clean) return spot;
  const min = parseTimeToMinutes(clean);
  const keepClock = Boolean(spot.travelLeg || spot.id === 'd3-departure');
  return { ...spot, time: !keepClock && min < 240 ? `${24 + Math.floor(min / 60)}:${clean.slice(3)}` : clean, _userTime: true };
}

// 체크아웃을 시작해야 하는 가장 늦은 시각. 숙소 마감과 공항 이동 중 빠른 쪽이다.
function getCheckoutLimitMin(list, checkout) {
  const leaving = list.find((s) => s.travelLeg === 'departure');
  const leavingMin = leaving ? parseTimeToMinutes(leaving.time) : null;
  if (leavingMin === null) return checkout.latestMin;
  const rideMin = Number(checkout.transitOptions?.[0]?.durationMin) || 15;
  return Math.min(checkout.latestMin, leavingMin - rideMin - TRAVEL_BUFFERS.leg - (Number(checkout.durationMin) || 20));
}

// 시각을 정한 일정은 더 늦은 일정 앞에, 안 정한 일정은 맨 뒤에 둔다. 공항 도착 앞과 공항 이동 뒤에는 넣지 않는다.
function placeSpotByTime(list, spot, state = null) {
  const min = parseTimeToMinutes(spot.time);
  const durationMin = getSpotDuration(state, spot.id) ?? (Number(spot.durationMin) || 60);
  const isArrival = (s) => s.travelLeg === 'arrival' || s.id === 'd1-airport';
  const isLeaving = (s) => s.travelLeg === 'departure' || s.deadlineType === 'airport' || s.id === 'd3-departure';
  const arrivalSpot = list.find((s) => isArrival(s));
  const arrivalMin = arrivalSpot ? parseTimeToMinutes(arrivalSpot.time) : null;
  const arrivalEndMin =
    arrivalMin !== null ? arrivalMin + (getSpotDuration(state, arrivalSpot.id) ?? (Number(arrivalSpot.durationMin) || 75)) : null;
  const idx = list.findIndex((s) => {
    if (isArrival(s)) return false;
    if (isLeaving(s) && spot.zone !== 'airport') return true;
    if (s.flexTime === 'checkout' && !s._userTime) {
      const backMin = min === null ? null : min + durationMin + estimateZoneTransit(spot.zone, s.zone).minutes + TRAVEL_BUFFERS.leg;
      return backMin !== null && backMin <= getCheckoutLimitMin(list, s);
    }
    let other = parseTimeToMinutes(s.time);
    if (s.flexTime === 'checkin' && !s._userTime && arrivalEndMin !== null && other !== null) {
      other = Math.max(other, arrivalEndMin + TRAVEL_BUFFERS.leg);
    }
    return min !== null && other !== null && other > min;
  });
  list.splice(idx === -1 ? list.length : idx, 0, spot);
}

function extractSpotContent(spot, state, tripData = null) {
  const customOverride = state?.customSpotOverrides?.[spot.id] || null;
  const selectedPlanBId = state?.planBSelections?.[spot.id] || null;
  const planBs = Array.isArray(spot.planBs) ? spot.planBs : [];
  const nearbyOptions = getNearbyFoodOptions(spot, tripData, 'all');
  const activePlanB =
    !customOverride && selectedPlanBId
      ? planBs.find((item) => item.id === selectedPlanBId) ||
        nearbyOptions.find((item) => item.id === selectedPlanBId) ||
        Object.values(tripData?.nearbyFoodPool || {})
          .flat()
          .find((item) => item && item.id === selectedPlanBId) ||
        Object.values(tripData?.nearbyExtraFoodPool || {})
          .flat()
          .find((item) => item && item.id === selectedPlanBId) ||
        null
      : null;

  const baseDuration = Number(spot.durationMin) > 0 ? Number(spot.durationMin) : 45;
  const baseZone = spot.zone || '';

  const activeName = customOverride ? customOverride.name : activePlanB ? activePlanB.name : spot.name;
  const activeArea = customOverride
    ? customOverride.area || spot.area
    : activePlanB
      ? activePlanB.area
      : spot.area;
  const activeSignature = customOverride
    ? customOverride.signature || `직접 변경 일정 (${getSpotDuration(state, spot.id) || customOverride.durationMin || baseDuration}분)`
    : activePlanB
      ? activePlanB.signature
      : spot.signature;
  const activeEstimatedJpy = customOverride
    ? Number(customOverride.estimatedJpy ?? spot.estimatedJpy ?? 0)
    : activePlanB
      ? Number((activePlanB.priceUnknown ? spot.estimatedJpy : activePlanB.estimatedJpy) || 0)
      : Number(spot.estimatedJpy || 0);
  const activeTip = customOverride
    ? customOverride.tip || '사용자 직접 수정 일정입니다.'
    : activePlanB
      ? activePlanB.tip
      : spot.tip;
  const cleanMapText = (val) => (typeof val === 'string' ? val.trim() : '');
  const baseMapFallback =
    cleanMapText(spot.mapQuery) || cleanMapText(spot.details?.address) || cleanMapText(spot.name);
  const activeMapQuery = customOverride
    ? cleanMapText(customOverride.mapQuery) ||
      (customOverride.name === spot.name ? baseMapFallback : cleanMapText(customOverride.name))
    : activePlanB
      ? cleanMapText(activePlanB.mapQuery) || cleanMapText(activePlanB.name) || baseMapFallback
      : baseMapFallback;
  const activeCloseTime = customOverride ? null : (activePlanB && activePlanB.closeTime) || spot.closeTime || null;
  // 공항 이동 일정의 직접 정한 시간은 입국·짐 회수에만 쓴다.
  const durationOverride = spot.travelLeg ? null : getSpotDuration(state, spot.id);
  const defaultDurationMin = customOverride
    ? Number(customOverride.durationMin) > 0
      ? Number(customOverride.durationMin)
      : baseDuration
    : activePlanB && Number(activePlanB.durationMin) > 0
      ? Number(activePlanB.durationMin)
      : baseDuration;
  const activeDurationMin = durationOverride ?? defaultDurationMin;
  const inferredCustomZone = customOverride
    ? inferOptionalOsakaZone(`${customOverride.name || ''} ${customOverride.area || ''} ${customOverride.mapQuery || ''}`)
    : '';
  const activeZone = customOverride
    ? customOverride.zone || inferredCustomZone || baseZone
    : activePlanB
      ? activePlanB.zone || baseZone
      : baseZone;
  const peakNote = customOverride ? '' : activePlanB ? activePlanB.peakNote || '' : spot.peakNote || '';
  const holidayNote = customOverride ? '' : activePlanB ? activePlanB.holidayNote || '' : spot.holidayNote || '';

  return {
    customOverride,
    planBs,
    nearbyOptions,
    activePlanB,
    activeName,
    activeArea,
    activeSignature,
    activeEstimatedJpy,
    activeTip,
    activeMapQuery,
    activeCloseTime,
    activeDurationMin,
    defaultDurationMin,
    durationOverride,
    activeZone,
    peakNote,
    holidayNote,
    isCustomEdited: Boolean(customOverride),
    isPlanBApplied: Boolean(activePlanB),
    changedSchedule:
      Boolean(customOverride) ||
      Boolean(activePlanB && (defaultDurationMin !== baseDuration || activeZone !== baseZone)),
  };
}

const HOTEL_RETURN_BY_ZONE = {
  'shinsaibashi-horie': {
    walkMin: 4,
    baseTaxiJpy: 700,
    areaLabel: '신사이바시·아메리카무라',
    lastTrainNote: '도보 4분 거리(막차 무관 · 헨나 호텔 바로 인접)',
  },
  'dotonbori-namba': {
    walkMin: 6,
    baseTaxiJpy: 800,
    areaLabel: '도톤보리·난바',
    lastTrainNote: '미도스지선 난바→신사이바시 막차 약 23:55 (도보 6분 귀가 가능)',
  },
  'kuromon-namba': {
    walkMin: 12,
    baseTaxiJpy: 1000,
    areaLabel: '구로몬·난바',
    lastTrainNote: '미도스지선 난바→신사이바시 막차 약 23:55 (도보 약 12분)',
  },
  shinsekai: {
    walkMin: 28,
    baseTaxiJpy: 1500,
    areaLabel: '신세카이',
    lastTrainNote: '미도스지선 도부쓰엔마에/에비스초 막차 23:45 전후 주의',
  },
  umeda: {
    walkMin: 42,
    baseTaxiJpy: 2200,
    areaLabel: '우메다',
    lastTrainNote: '미도스지선 우메다→신사이바시 막차 23:50 전후 주의',
  },
  castle: {
    walkMin: 36,
    baseTaxiJpy: 2000,
    areaLabel: '오사카성',
    lastTrainNote: '지하철 모리노미야/다니마치 막차 23:45 전후 주의',
  },
};

export function getLateNightReturnGuide({
  zone = '',
  effectiveMin = null,
  durationMin = 60,
  travelerCount = 3,
  isFoodSpot = false,
  spotId = '',
  hotelName = '',
} = {}) {
  const EVENING_SPOT_IDS = new Set(['d1-dinner', 'd1-snack', 'd2-dinner']);
  const isEveningId = EVENING_SPOT_IDS.has(spotId);
  const isEveningFood = Boolean(isFoodSpot) && Number.isFinite(effectiveMin) && effectiveMin >= 18 * 60;
  if (!isEveningId && !isEveningFood) {
    return null;
  }

  const count = clampTravelerCount(travelerCount, 3);
  const info = HOTEL_RETURN_BY_ZONE[zone] || {
    walkMin: 15,
    baseTaxiJpy: 1200,
    areaLabel: '시내 이동',
    lastTrainNote: '지하철 막차(23:45~24:00 전후) 시간 유의',
  };
  const dur = Number.isFinite(Number(durationMin)) && Number(durationMin) > 0 ? Number(durationMin) : 60;
  const endMin = Number.isFinite(effectiveMin) ? effectiveMin + dur : null;
  const isLateNight = endMin !== null && endMin >= 23 * 60;
  const taxiBaseJpy = info.baseTaxiJpy;
  const taxiLateNightJpy = Math.round((taxiBaseJpy * 1.2) / 100) * 100;
  const displayTaxiJpy = isLateNight ? taxiLateNightJpy : taxiBaseJpy;
  const resolvedHotelName = typeof hotelName === 'string' && hotelName.trim() ? hotelName.trim() : '숙소';

  return {
    hotelName: resolvedHotelName,
    areaLabel: info.areaLabel,
    walkMinutes: info.walkMin,
    taxiBaseJpy,
    taxiLateNightJpy,
    displayTaxiJpy,
    perPersonTaxiJpy: Math.round(displayTaxiJpy / count),
    perPersonTaxiLateNightJpy: Math.round(taxiLateNightJpy / count),
    isLateNight,
    endTime: endMin !== null ? formatMinutesToTime(endMin) : '',
    lastTrainNote: info.lastTrainNote,
    summaryText: `${resolvedHotelName} 도보 약 ${info.walkMin}분 · 23시 이후 심야할증(+20%) 택시 1대 약 ¥${taxiLateNightJpy.toLocaleString('ko-KR')} (1인 약 ¥${Math.round(taxiLateNightJpy / count).toLocaleString('ko-KR')})`,
  };
}

export const LATE_NIGHT_RETURN_START_HOUR = 21;

const LATE_NIGHT_ZONE_META = {
  'shinsaibashi-horie': {
    lastTrainMin: 1435,
    lastTrainClock: '23:55',
    lineLabel: '도보 귀가 가능 · 신사이바시',
    lat: 34.6723,
    lng: 135.4986,
  },
  'dotonbori-namba': {
    lastTrainMin: 1435,
    lastTrainClock: '23:55',
    lineLabel: '미도스지선 난바→신사이바시',
    lat: 34.6687,
    lng: 135.5013,
  },
  'kuromon-namba': {
    lastTrainMin: 1435,
    lastTrainClock: '23:55',
    lineLabel: '미도스지선 난바→신사이바시',
    lat: 34.6655,
    lng: 135.5065,
  },
  shinsekai: {
    lastTrainMin: 1425,
    lastTrainClock: '23:45',
    lineLabel: '미도스지선 도부쓰엔마에→신사이바시',
    lat: 34.6525,
    lng: 135.5063,
  },
  umeda: {
    lastTrainMin: 1430,
    lastTrainClock: '23:50',
    lineLabel: '미도스지선 우메다→신사이바시',
    lat: 34.7024,
    lng: 135.4959,
  },
  castle: {
    lastTrainMin: 1425,
    lastTrainClock: '23:45',
    lineLabel: '나가호리선 모리노미야→신사이바시',
    lat: 34.6873,
    lng: 135.5262,
  },
};

function resolveLateNightHotelCoords(state) {
  const haystack = `${state?.accommodation?.name || ''} ${state?.accommodation?.area || ''} ${state?.accommodation?.address || ''}`.toLowerCase();
  if (/우메다|umeda|오사카역|그랑프론트/.test(haystack)) {
    return { lat: 34.7024, lng: 135.4959 };
  }
  if (/난바|namba|도톤보리|니혼바시/.test(haystack)) {
    return { lat: 34.6672, lng: 135.5014 };
  }
  if (/텐노지|덴노지|tennoji|아베노/.test(haystack)) {
    return { lat: 34.6463, lng: 135.5133 };
  }
  return { lat: 34.6716, lng: 135.4998 };
}

function resolveZoneIdFromSpot(resolvedSpot) {
  if (resolvedSpot?.zone && LATE_NIGHT_ZONE_META[resolvedSpot.zone]) {
    return resolvedSpot.zone;
  }
  const haystack = `${resolvedSpot?.name || ''} ${resolvedSpot?.area || ''} ${resolvedSpot?.mapQuery || ''}`.toLowerCase();
  if (/우메다|umeda|스카이빌딩|헵파이브/.test(haystack)) return 'umeda';
  if (/오사카성|모리노미야|다니마치|역사박물관/.test(haystack)) return 'castle';
  if (/신세카이|쓰텐카쿠|도부쓰엔마에|에비스초|텐노지|덴노지/.test(haystack)) return 'shinsekai';
  if (/구로몬|닛폰바시|니혼바시/.test(haystack)) return 'kuromon-namba';
  if (/신사이바시|헨나|아메리카무라|아메무라/.test(haystack)) return 'shinsaibashi-horie';
  return 'dotonbori-namba';
}

/** 밤 9시(21:00 JST) 이후 Now 카드에 표시할 심야 숙소 복귀 모드 데이터(막차 남은 시간, 택시 예상 요금, 기사 제시 카드)를 계산한다. */
export function buildLateNightNowReturnCard({
  state,
  tripData,
  resolvedSpot = null,
  gpsCoords = null,
  nowMs = Date.now(),
  forcePreview = false,
} = {}) {
  const jst = getJstTimeParts(nowMs);
  const hour = Number(jst.hours);
  const minute = Number(jst.minutes);
  const isLateWindow = hour >= LATE_NIGHT_RETURN_START_HOUR || hour < 2;
  if (!isLateWindow && !forcePreview) {
    return null;
  }

  const exchangeRate = sanitizeExchangeRate(state?.settings?.exchangeRate, 9.2);
  const travelerCount = clampTravelerCount(state?.settings?.travelerCount, 3);
  const hotelCoords = resolveLateNightHotelCoords(state);
  const hasValidGps =
    gpsCoords && Number.isFinite(Number(gpsCoords.lat)) && Number.isFinite(Number(gpsCoords.lng));
  const distToHotelMeters = hasValidGps
    ? calculateDistanceMeters({ lat: Number(gpsCoords.lat), lng: Number(gpsCoords.lng) }, hotelCoords)
    : null;
  const isLocalOsakaGps = Number.isFinite(distToHotelMeters) && distToHotelMeters <= 30000;
  const isFarOutsideOsaka = Number.isFinite(distToHotelMeters) && distToHotelMeters > 30000;

  let zoneId = resolveZoneIdFromSpot(resolvedSpot);
  if (isLocalOsakaGps) {
    let bestZone = zoneId;
    let bestDist = Infinity;
    for (const [candidateZone, meta] of Object.entries(LATE_NIGHT_ZONE_META)) {
      const d = calculateDistanceMeters({ lat: Number(gpsCoords.lat), lng: Number(gpsCoords.lng) }, meta);
      if (Number.isFinite(d) && d < bestDist) {
        bestDist = d;
        bestZone = candidateZone;
      }
    }
    zoneId = bestZone;
  }

  const zoneMeta = LATE_NIGHT_ZONE_META[zoneId] || LATE_NIGHT_ZONE_META['dotonbori-namba'];
  const zoneReturnInfo = HOTEL_RETURN_BY_ZONE[zoneId] || HOTEL_RETURN_BY_ZONE['dotonbori-namba'];
  const isLateNightSurcharge = hour >= 22 || hour < 5;

  let walkMinutes = zoneReturnInfo.walkMin;
  let taxiFareJpy = isLateNightSurcharge
    ? Math.round((zoneReturnInfo.baseTaxiJpy * 1.2) / 100) * 100
    : zoneReturnInfo.baseTaxiJpy;
  let distanceLabel = '';
  let locationSourceLabel = '📍 현재 일정 위치 기준';

  if (isLocalOsakaGps) {
    const roadMeters = Math.round(distToHotelMeters * 1.25);
    walkMinutes = Math.max(2, Math.round(roadMeters / 75));
    const dayFare = 600 + Math.max(0, Math.ceil((roadMeters - 1200) / 260)) * 100;
    const rawTaxiFare = isLateNightSurcharge ? dayFare * 1.2 : dayFare;
    taxiFareJpy = Math.max(600, Math.round(rawTaxiFare / 100) * 100);
    distanceLabel =
      distToHotelMeters < 1000
        ? `약 ${Math.round(distToHotelMeters / 10) * 10}m`
        : `약 ${(distToHotelMeters / 1000).toFixed(1)}km`;
    locationSourceLabel = '📍 현재 GPS 위치 기준';
  } else if (isFarOutsideOsaka) {
    locationSourceLabel = '🗺️ 일정 위치 기준 (오사카 도착 전)';
  }

  const effectiveMinOfDay = hour < 2 ? (24 + hour) * 60 + minute : hour * 60 + minute;
  const lastTrainRemainingMin = zoneMeta.lastTrainMin - effectiveMinOfDay;

  let lastTrainStatus = 'ok';
  let lastTrainRemainingLabel = '';
  if (walkMinutes <= 6) {
    lastTrainStatus = 'walkable';
    lastTrainRemainingLabel = '도보 바로 귀가 (막차 무관)';
  } else if (lastTrainRemainingMin <= 0) {
    lastTrainStatus = 'ended';
    lastTrainRemainingLabel = '막차 종료 · 택시 권장';
  } else if (lastTrainRemainingMin <= 30) {
    lastTrainStatus = 'urgent';
    lastTrainRemainingLabel = `막차까지 ${lastTrainRemainingMin}분 (${zoneMeta.lastTrainClock})`;
  } else {
    lastTrainStatus = 'ok';
    const remHours = Math.floor(lastTrainRemainingMin / 60);
    const remMins = lastTrainRemainingMin % 60;
    const spanText = remHours > 0 ? (remMins > 0 ? `${remHours}시간 ${remMins}분` : `${remHours}시간`) : `${remMins}분`;
    lastTrainRemainingLabel = `막차까지 ${spanText} (${zoneMeta.lastTrainClock})`;
  }

  const taxiFareKrw = Math.round(taxiFareJpy * exchangeRate);
  const perPersonTaxiJpy = Math.round(taxiFareJpy / travelerCount);
  const taxiCard = buildTaxiHotelCardData(tripData, state);

  return {
    isActive: true,
    jstClock: jst.hhmm,
    zoneId,
    areaLabel: zoneReturnInfo.areaLabel,
    locationSourceLabel,
    distanceLabel,
    isLocalOsakaGps,
    walkMinutes,
    lastTrainClock: zoneMeta.lastTrainClock,
    lastTrainLineLabel: zoneMeta.lineLabel,
    lastTrainRemainingMin,
    lastTrainStatus,
    lastTrainRemainingLabel,
    isLateNightSurcharge,
    taxiFareJpy,
    taxiFareKrw,
    perPersonTaxiJpy,
    travelerCount,
    taxiCard,
  };
}

export function resolveSpotView(spot, state, dayId = null, tripData = null, scheduleOverride = null) {
  const c = extractSpotContent(spot, state, tripData);
  const travelerCount = clampTravelerCount(state?.settings?.travelerCount, 3);
  const prevZone = scheduleOverride?.prevZone ?? null;
  const transitOptions =
    scheduleOverride?.transitOptions || getSpotTransitOptions(spot, prevZone, c.activeZone, travelerCount);
  const selectedTransitId = state?.transitSelections?.[spot.id] || null;
  const defaultTransit = transitOptions[0] || null;
  const activeTransit =
    (selectedTransitId && transitOptions.find((opt) => opt.id === selectedTransitId)) || defaultTransit;
  const isCustomTransit = Boolean(activeTransit && defaultTransit && activeTransit.id !== defaultTransit.id);
  const transitDurationDelta = isCustomTransit ? activeTransit.durationMin - defaultTransit.durationMin : 0;
  const transitCostIncludedInSpot = Boolean(spot.transitCostIncludedInSpot);
  const resolvedEstimatedJpy =
    transitCostIncludedInSpot && isCustomTransit && !c.isCustomEdited ? activeTransit.costJpy : c.activeEstimatedJpy;
  const extraTransitCostJpy = transitCostIncludedInSpot ? 0 : activeTransit ? activeTransit.costJpy : 0;
  let effectiveDurationMin =
    transitCostIncludedInSpot && isCustomTransit && !c.isCustomEdited && c.durationOverride === null
      ? Math.max(15, c.activeDurationMin + transitDurationDelta)
      : c.activeDurationMin;
  const resolvedSignature =
    transitCostIncludedInSpot && isCustomTransit && !c.isCustomEdited && activeTransit
      ? `${activeTransit.label} ${travelerCount}인 (${
          activeTransit.costType === 'flat'
            ? `1대 ¥${activeTransit.costJpy.toLocaleString('ko-KR')}`
            : `1인 ¥${activeTransit.perPersonJpy.toLocaleString('ko-KR')}`
        } · 약 ${activeTransit.durationMin}분)`
      : c.activeSignature;
  const details = buildSpotDetails(spot, c, travelerCount);

  const activeDeadlineTime = spot.deadlineTime || null;
  const activeDeadlineType = spot.deadlineType || null;
  const cautionBadges = [];
  if (c.peakNote) cautionBadges.push({ type: 'peak', icon: '⏳', label: c.peakNote });
  if (c.holidayNote) cautionBadges.push({ type: 'holiday', icon: '🗓️', label: c.holidayNote });

  const completed = Boolean(state?.completedSpotIds?.includes(spot.id));
  const skipped = Boolean(state?.skippedSpotIds?.includes(spot.id));
  const completedAtMin =
    completed && scheduleOverride && scheduleOverride.completedAtMin !== undefined
      ? sanitizeCompletedAtMinutes(scheduleOverride.completedAtMin)
      : completed
        ? sanitizeCompletedAtMinutes(state?.spotCompletedAt?.[spot.id])
        : null;
  const rawExpense = state?.spotExpenses?.[spot.id];
  const actualJpy = Number.isFinite(rawExpense) && rawExpense > 0 ? Math.round(rawExpense) : null;
  const note = typeof state?.spotNotes?.[spot.id] === 'string' ? state.spotNotes[spot.id] : '';
  const review = sanitizeSpotReviewEntry(state?.spotReviews?.[spot.id]);

  const rawOffset = dayId ? clampOffsetMinutes(state?.dayTimeOffsets?.[dayId] || 0) : 0;
  const spotOffsetMin = clampOffsetMinutes(state?.spotTimeOffsets?.[spot.id] || 0);
  const baseMin = parseTimeToMinutes(spot.time);
  const autoMin =
    scheduleOverride && Number.isFinite(scheduleOverride.autoMin) ? scheduleOverride.autoMin : baseMin;
  const autoTime = autoMin !== null ? formatMinutesToTime(autoMin) : spot.time || '';
  const isFlexAuto = Boolean(spot.flexTime) && !spot._userTime;
  const isAutoAdjusted = !completed && !skipped && !isFlexAuto && autoMin !== null && baseMin !== null && autoMin !== baseMin;

  const effectiveOffset = !completed && !skipped ? clampOffsetMinutes(rawOffset + spotOffsetMin) : 0;
  const effectiveMin = autoMin !== null ? autoMin + effectiveOffset : null;
  const effectiveTime = effectiveMin !== null ? formatMinutesToTime(effectiveMin) : spot.time || '';
  const isShifted = !completed && !skipped && effectiveOffset !== 0 && effectiveTime !== autoTime;

  const resolvedDayIsoDate = scheduleOverride?.dayIsoDate || resolveDayIsoDate(dayId, state, tripData);
  let travelSteps = [];
  let missedLastTrain = false;
  let departurePlanLate = null;
  if (spot.travelLeg && !c.isPlanBApplied && !c.isCustomEdited && effectiveMin !== null) {
    const plan =
      spot.travelLeg === 'arrival'
        ? buildArrivalPlan(activeTransit, completed && baseMin !== null ? baseMin : effectiveMin, tripData, resolvedDayIsoDate, getSpotDuration(state, spot.id))
        : buildDeparturePlan(
            activeTransit,
            spot.flightDepMin,
            tripData,
            resolvedDayIsoDate,
            getSpotDuration(state, spot.id),
            spot._userTime ? effectiveMin : null,
          );
    effectiveDurationMin = plan.totalMin;
    travelSteps = plan.steps;
    missedLastTrain = Boolean(plan.missedLast);
    if (spot.travelLeg === 'departure' && plan.lateForCheckin) {
      departurePlanLate = plan;
    }
  }
  const leg = scheduleOverride?.leg || null;
  const legSummary =
    leg && effectiveMin !== null && !completed && !skipped
      ? `${leg.min > 0 ? `${scheduleOverride.fromHotel ? '숙소에서 ' : ''}${formatMinutesToTime(effectiveMin - leg.min)} 출발 · ` : ''}${formatLegText(leg)}`
      : '';

  const resolvedBusinessHours = sanitizeBusinessHours(c.activePlanB?.businessHours || spot.businessHours);
  let businessCheck = null;

  const warnings = [];
  if (!completed && !skipped && missedLastTrain) {
    warnings.push({
      spotId: spot.id,
      spotName: c.activeName,
      type: 'last-train-missed',
      severity: 'danger',
      label: '막차 이후 도착',
      detail:
        spot.travelLeg === 'departure'
          ? '직접 정한 출발 시각 기준 열차 막차 이후입니다. 더 이른 시각이나 다른 이동수단을 고르세요.'
          : '입국 절차를 마치면 고른 열차가 끊깁니다. 다른 이동수단을 고르세요.',
    });
  }
  if (!completed && !skipped && departurePlanLate) {
    warnings.push({
      spotId: spot.id,
      spotName: c.activeName,
      type: 'airport-exceeded',
      severity: 'danger',
      label: '공항 도착 마감 초과',
      detail: `${formatMinutesToTime(departurePlanLate.arriveMin)} 공항 도착 예상 (권장 마감 ${formatMinutesToTime(departurePlanLate.targetMin)})`,
    });
  }
  if (!completed && !skipped && effectiveMin !== null) {
    if (activeDeadlineType === 'airport' && activeDeadlineTime) {
      const deadlineMin = parseTimeToMinutes(activeDeadlineTime);
      if (deadlineMin !== null && effectiveMin > deadlineMin) {
        warnings.push({
          spotId: spot.id,
          spotName: c.activeName,
          type: 'airport-exceeded',
          severity: 'danger',
          label: '공항 출발 데드라인 초과',
          detail: `${effectiveTime} 예상 (데드라인 ${activeDeadlineTime})`,
        });
      }
    }
    if (spot.flexTime === 'checkin' && spot._userTime && Number.isFinite(spot.notBeforeMin) && effectiveMin < spot.notBeforeMin) {
      warnings.push({
        spotId: spot.id,
        spotName: c.activeName,
        type: 'early-checkin',
        severity: 'warn',
        label: '체크인 시작 전 방문',
        detail: `${effectiveTime} 방문 예정 (체크인 ${formatMinutesToTime(spot.notBeforeMin)}부터 · 짐 보관·얼리 체크인 확인)`,
      });
    }
    if (spot.flexTime === 'checkout' && effectiveMin > spot.latestMin) {
      warnings.push({
        spotId: spot.id,
        spotName: c.activeName,
        type: 'checkout-exceeded',
        severity: 'danger',
        label: '체크아웃 마감 초과',
        detail: `${effectiveTime} 체크아웃 예상 (마감 ${formatMinutesToTime(spot.latestMin)})`,
      });
    }
    const is24hBiz = isBusinessHours24h(resolvedBusinessHours);
    if (c.activeCloseTime && !is24hBiz) {
      const rawCloseMin = parseTimeToMinutes(c.activeCloseTime);
      const openMin = resolvedBusinessHours && !is24hBiz ? parseTimeToMinutes(resolvedBusinessHours.open) : null;
      const closeMin = normalizeCloseMinutes(openMin, rawCloseMin);
      if (closeMin !== null) {
        let cmpMin = effectiveMin;
        if (openMin !== null && closeMin > 1440 && cmpMin < openMin && cmpMin < closeMin - 1440) {
          cmpMin += 1440;
        }
        if (cmpMin >= closeMin) {
          warnings.push({
            spotId: spot.id,
            spotName: c.activeName,
            type: 'close-exceeded',
            severity: 'danger',
            label: '영업 마감 초과',
            detail: `${effectiveTime} 도착 예상 (마감 ${c.activeCloseTime})`,
          });
        } else if (closeMin - cmpMin <= 30) {
          warnings.push({
            spotId: spot.id,
            spotName: c.activeName,
            type: 'close-soon',
            severity: 'warn',
            label: '마감 임박 (30분 이내)',
            detail: `${effectiveTime} 도착 예상 (마감 ${c.activeCloseTime})`,
          });
        }
      }
    }
    businessCheck = evaluateSpotBusinessSchedule(
      {
        id: spot.id,
        name: c.activeName,
        businessHours: resolvedBusinessHours,
        holidayNote: c.holidayNote,
        openHours: spot.openHours,
        details,
      },
      {
        isoDate: resolvedDayIsoDate,
        scheduledMin: effectiveMin,
        scheduledTime: effectiveTime,
        skipCloseCheck: Boolean(c.activeCloseTime),
      },
    );
    if (businessCheck.isClosedDay) {
      for (let i = warnings.length - 1; i >= 0; i -= 1) {
        if (warnings[i].type === 'close-exceeded' || warnings[i].type === 'close-soon') {
          warnings.splice(i, 1);
        }
      }
    }
    for (const bw of businessCheck.warnings) {
      if (!warnings.some((w) => w.type === bw.type)) {
        warnings.push(bw);
      }
    }
  }

  if (scheduleOverride && Array.isArray(scheduleOverride.extraWarnings)) {
    for (const ew of scheduleOverride.extraWarnings) {
      warnings.push(ew);
    }
  }

  const conflictLevel = warnings.some((w) => w.severity === 'danger')
    ? 'danger'
    : warnings.length > 0
      ? 'warn'
      : 'none';

  const returnGuide = getLateNightReturnGuide({
    zone: c.activeZone,
    effectiveMin,
    durationMin: effectiveDurationMin,
    travelerCount,
    isFoodSpot: Boolean(spot.isFoodSpot),
    spotId: spot.id,
    hotelName: hasConfiguredAccommodation(state) ? state.accommodation.name : '',
  });

  const resolvedCoords =
    !c.isCustomEdited && isValidCoord(c.activePlanB?.coords)
      ? c.activePlanB.coords
      : c.isPlanBApplied || (c.isCustomEdited && c.activeName !== spot.name)
        ? getSpotCoords({ zone: c.activeZone }, tripData)
        : getSpotCoords({ ...spot, zone: c.activeZone }, tripData);
  const resolvedMapTarget =
    (typeof c.activeMapQuery === 'string' && c.activeMapQuery.trim()) ||
    (typeof details?.address === 'string' && details.address.trim()) ||
    (typeof c.activeName === 'string' && c.activeName.trim()) ||
    (isValidCoord(resolvedCoords)
      ? `${Number(resolvedCoords.lat).toFixed(6)},${Number(resolvedCoords.lng).toFixed(6)}`
      : '');

  return {
    id: spot.id,
    time: spot.time || autoTime || '',
    originalTime: spot.time || '',
    flexTime: spot.flexTime || '',
    flexLimit: spot.flexTime ? formatMinutesToTime(spot.flexTime === 'checkin' ? spot.notBeforeMin : spot.latestMin) : '',
    autoMin,
    autoTime,
    isAutoAdjusted,
    effectiveMin,
    effectiveTime,
    isShifted,
    spotOffsetMin: !completed && !skipped ? spotOffsetMin : 0,
    timeOffsetMin: isShifted ? effectiveOffset : 0,
    durationMin: effectiveDurationMin,
    defaultDurationMin: c.defaultDurationMin,
    zone: c.activeZone,
    coords: resolvedCoords,
    isFixedTime: Boolean(spot.isFixedTime),
    closeTime: c.activeCloseTime,
    businessHours: resolvedBusinessHours,
    businessCheck,
    sourceRecoId: typeof spot.sourceRecoId === 'string' ? spot.sourceRecoId : '',
    media: c.activePlanB?.media || spot.media || null,
    deadlineTime: activeDeadlineTime,
    deadlineType: activeDeadlineType,
    peakNote: c.peakNote,
    holidayNote: c.holidayNote,
    cautionBadges,
    warnings,
    conflictLevel,
    category: spot.category,
    costCategory: spot.costCategory || 'other',
    transitFromPrev:
      scheduleOverride && typeof scheduleOverride.transitFromPrev === 'string'
        ? scheduleOverride.transitFromPrev
        : spot.transitFromPrev,
    details,
    travelLeg: spot.travelLeg || null,
    travelSteps,
    legMin: leg ? leg.min : null,
    legSummary,
    hotelLegMin: scheduleOverride?.fromHotel && leg ? leg.min : null,
    isHotelDeparture: Boolean(scheduleOverride?.isHotelDeparture),
    isFinalDayHotelDeparture: Boolean(scheduleOverride?.isFinalDayHotelDeparture),
    isUserTime: Boolean(spot._userTime),
    transitOptions,
    activeTransit,
    activeTransitId: activeTransit ? activeTransit.id : null,
    isCustomTransit,
    transitCostJpy: extraTransitCostJpy,
    perPersonTransitCostJpy: Math.round(extraTransitCostJpy / travelerCount),
    transitCostIncludedInSpot,
    name: c.activeName,
    area: c.activeArea,
    signature: resolvedSignature,
    returnGuide,
    estimatedJpy: resolvedEstimatedJpy,
    perPersonEstimatedJpy: Math.round(resolvedEstimatedJpy / travelerCount),
    tip: c.activeTip,
    mapQuery: resolvedMapTarget,
    mapUrl: buildGoogleMapsUrl(resolvedMapTarget),
    isFoodSpot: Boolean(spot.isFoodSpot),
    isCustomAdded: Boolean(spot.isCustomAdded),
    sourceRecoId: typeof spot.sourceRecoId === 'string' ? spot.sourceRecoId : '',
    routeGapKey: typeof spot.routeGapKey === 'string' ? spot.routeGapKey : '',
    routeGapMood: typeof spot.routeGapMood === 'string' ? spot.routeGapMood : '',
    spotType: spot.spotType || '',
    foodCategory: (c.activePlanB && c.activePlanB.foodCategory) || spot.foodCategory || '',
    nearbyCount: c.nearbyOptions.length,
    isPlanBApplied: c.isPlanBApplied,
    isCustomEdited: c.isCustomEdited,
    activePlanBId: c.activePlanB ? c.activePlanB.id : null,
    activePlanB: c.activePlanB,
    walkHint: c.activePlanB ? c.activePlanB.walkHint || '' : '',
    originalName: spot.name,
    originalEstimatedJpy: Number(spot.estimatedJpy || 0),
    planBs: c.planBs,
    completed,
    completedAtMin,
    completedAtTime: completedAtMin !== null ? formatMinutesToTime(completedAtMin) : '',
    hasActualCompletedAt: completedAtMin !== null,
    skipped,
    actualJpy,
    perPersonActualJpy: actualJpy !== null ? Math.round(actualJpy / travelerCount) : null,
    note,
    review,
    reviewRating: review?.rating || 0,
    reviewComment: review?.comment || '',
  };
}

/** 숙소에서 외출하거나 체크아웃으로 숙소를 나서는 일정인지 판정한다. */
export function isHotelDepartureSpot({ dayId = '', spot = null, prevActive = null, fromHotel = false } = {}) {
  if (!spot) return false;
  if (spot.id === 'd1-airport' || spot.travelLeg === 'arrival') return false;
  if (spot.id === 'd1-checkin' || spot.flexTime === 'checkin') return false;
  if (spot.id === 'd2-fridge-drop') return false;
  if (spot.id === 'd3-checkout' || spot.flexTime === 'checkout') return true;
  if (fromHotel) return true;
  if (
    prevActive &&
    (prevActive.id === 'd1-checkin' ||
      prevActive.id === 'd2-fridge-drop' ||
      prevActive.flexTime === 'checkin')
  ) {
    return true;
  }
  if (!prevActive && dayId && dayId !== 'day1') return true;
  return false;
}

/** 알림 배너 개별 닫기 키(`<spotId>:<kind>`)를 생성한다. */
export function getSpotReminderDismissKey(resolvedSpot, reminder = null) {
  if (!resolvedSpot || !resolvedSpot.id) return '';
  const targetReminder = reminder || getSpotContextualReminder(resolvedSpot);
  if (!targetReminder || !targetReminder.kind) return '';
  return `${resolvedSpot.id}:${targetReminder.kind}`;
}

/** 해당 스팟 알림 배너가 로컬에서 닫힘 상태인지 확인한다. */
export function isSpotReminderDismissed(state, resolvedSpot, reminder = null) {
  if (!state || !Array.isArray(state.dismissedReminderKeys) || state.dismissedReminderKeys.length === 0) {
    return false;
  }
  const key = getSpotReminderDismissKey(resolvedSpot, reminder);
  if (!key) return false;
  return state.dismissedReminderKeys.includes(key);
}

/** 숙소 출발 시점에 표시할 실물 여권·마지막 날 체크아웃 챙기기 안내 문구를 반환한다. */
export function getHotelDeparturePassportReminder(resolvedSpot, state = null) {
  if (!resolvedSpot || !resolvedSpot.isHotelDeparture || resolvedSpot.completed || resolvedSpot.skipped) {
    return null;
  }
  const isCheckout = resolvedSpot.id === 'd3-checkout' || resolvedSpot.flexTime === 'checkout';
  const isFinal = Boolean(isCheckout || resolvedSpot.isFinalDayHotelDeparture);
  if (state && isSpotReminderDismissed(state, resolvedSpot, { kind: isFinal ? 'final-day-checkout' : 'hotel-departure' })) {
    return null;
  }
  const clinicActive = state ? hasConfiguredClinic(state) : true;
  if (isFinal) {
    if (clinicActive) {
      return {
        icon: '🛂❄️',
        isFinalDay: true,
        badge: isCheckout ? '체크아웃 전 여권 · 마운자로 챙기기' : '마지막 날 출발 전 여권 · 마운자로 챙기기',
        text: '객실 냉장고에 둔 마운자로(보냉백·아이스팩, 기내 가방 분리)·처방전과 실물 여권을 꼭 챙겨 나오세요.',
      };
    }
    return {
      icon: '🛂🧳',
      isFinalDay: true,
      badge: isCheckout ? '체크아웃 전 여권 · 수하물 챙기기' : '마지막 날 출발 전 여권 · 수하물 챙기기',
      text: '객실 금고·충전기·실물 여권과 면세 쇼핑품을 빠짐없이 챙겨 체크아웃하세요.',
    };
  }
  return {
    icon: '🛂',
    isFinalDay: false,
    badge: '숙소 출발 전 여권 챙기기',
    text: '외출 전 실물 여권을 챙기세요. 일본 외출 시 상시 휴대·면세 쇼핑에 필요합니다.',
  };
}

/** 여행 구간별(공항 도착·체크인·병원·냉장 보관·숙소 출발·출국) 핵심 현장 알림을 반환한다. */
export function getSpotContextualReminder(resolvedSpot, state = null) {
  if (!resolvedSpot || resolvedSpot.completed || resolvedSpot.skipped) {
    return null;
  }
  const isCheckout = resolvedSpot.id === 'd3-checkout' || resolvedSpot.flexTime === 'checkout';
  const clinicActive = state ? hasConfiguredClinic(state) : true;
  let reminder = null;
  if (isCheckout || resolvedSpot.isFinalDayHotelDeparture) {
    const base = getHotelDeparturePassportReminder(resolvedSpot, state);
    if (base) {
      reminder = {
        ...base,
        kind: 'final-day-checkout',
        tone: 'final-day',
      };
    }
  } else if (resolvedSpot.id === 'd2-clinic') {
    reminder = {
      kind: 'clinic-visit',
      icon: '🏥',
      tone: 'clinic',
      isFinalDay: false,
      badge: resolvedSpot.isHotelDeparture ? '병원 출발 · 여권·보냉백·처방전 챙기기' : '병원 방문 · 여권·보냉백·처방전 확인',
      text: '접수용 실물 여권 원본·보냉백을 지참하고, 귀국 세관용 영문/일문 처방전·진료영수증 발급을 확인하세요.',
    };
  } else if (resolvedSpot.isHotelDeparture) {
    const base = getHotelDeparturePassportReminder(resolvedSpot, state);
    if (base) {
      reminder = {
        ...base,
        kind: 'hotel-departure',
        tone: 'passport',
      };
    }
  } else if (resolvedSpot.id === 'd1-airport' || resolvedSpot.travelLeg === 'arrival') {
    reminder = {
      kind: 'airport-arrival',
      icon: '🛬',
      tone: 'transit',
      isFinalDay: false,
      badge: '공항 도착 · VJW QR·통신 확인',
      text: '입국 심사 전 VJW QR을 미리 열고, 착륙 직후 eSIM·로밍 데이터 연결을 확인하세요.',
    };
  } else if (resolvedSpot.id === 'd1-checkin' || resolvedSpot.flexTime === 'checkin') {
    reminder = clinicActive
      ? {
          kind: 'checkin-fridge',
          icon: '❄️',
          tone: 'fridge',
          isFinalDay: false,
          badge: '체크인 직후 · 냉장고 전원 확인',
          text: '일본 호텔 객실 냉장고는 꺼져 있는 경우가 많으니, 입실 직후 전원 스위치(2~8°C)를 미리 켜두세요.',
        }
      : {
          kind: 'checkin-fridge',
          icon: '🏨',
          tone: 'fridge',
          isFinalDay: false,
          badge: '체크인 직후 · 객실·짐 확인',
          text: '입실 후 객실 상태·와이파이와 여권 보관 위치를 확인하고, 짐을 정리한 뒤 가볍게 외출하세요.',
        };
  } else if (resolvedSpot.id === 'd2-fridge-drop') {
    reminder = {
      kind: 'fridge-storage',
      icon: '🧊',
      tone: 'fridge',
      isFinalDay: false,
      badge: '냉장실(약) · 냉동실(아이스팩) 구분',
      text: '마운자로 본체는 냉장실(2~8°C, 동결 금지)에 넣고, 아이스팩만 냉동실에 얼려 마지막 날 출국을 준비하세요.',
    };
  } else if (
    resolvedSpot.id === 'd3-airport-move' ||
    resolvedSpot.id === 'd3-departure' ||
    resolvedSpot.travelLeg === 'departure'
  ) {
    reminder = clinicActive
      ? {
          kind: 'airport-departure',
          icon: '✈️',
          tone: 'final-day',
          isFinalDay: true,
          badge: '출국 전 · 마운자로 기내 분리·라커 확인',
          text: '마운자로는 위탁 금지(기내 가방 분리)·처방전 지참, 코인라커 짐 회수와 면세 봉인품 미개봉을 확인하세요.',
        }
      : {
          kind: 'airport-departure',
          icon: '✈️',
          tone: 'final-day',
          isFinalDay: true,
          badge: '출국 전 · 여권·면세품·라커 확인',
          text: '실물 여권·탑승권·코인라커 짐 회수와 면세 봉인품(기내/위탁 규정)을 확인하고 공항으로 이동하세요.',
        };
  }
  if (!reminder) return null;
  if (state && isSpotReminderDismissed(state, resolvedSpot, reminder)) {
    return null;
  }
  return reminder;
}

const ZONE_INFERENCE_RULES = [
  { zone: 'umeda', re: /우메다|히가시우메다|오사카역|梅田|曾根崎|sonezaki|umeda|kita-ku/i },
  { zone: 'shinsaibashi-horie', re: /신사이바시|니시신사이바시|미나미센바|아메리카무라|아메무라|호리에|헨나|心斎橋|西心斎橋|南船場|堀江|shinsaibashi|minamisenba|nishishinsaibashi|henn/i },
  { zone: 'kuromon-namba', re: /구로몬|니폰바시|닛폰바시|흑문|黒門|日本橋|nipponbashi|kuromon/i },
  { zone: 'dotonbori-namba', re: /난바|난카이|도톤보리|센니치마에|難波|道頓堀|千日前|namba|dotonbori|nanba/i },
  { zone: 'shinsekai', re: /신세카이|텐노지|츠텐카쿠|도부쓰엔|에비스초|新世界|天王寺|通天閣|shinsekai|tennoji/i },
  { zone: 'castle', re: /오사카성|모리노미야|다니마치|大阪城|森ノ宮|osaka\s*castle/i },
  { zone: 'airport', re: /간사이|공항|린쿠|関西|kansai\s*airport|kix/i },
];

export function inferOptionalOsakaZone(rawText) {
  const text = typeof rawText === 'string' ? rawText : '';
  for (const rule of ZONE_INFERENCE_RULES) {
    if (rule.re.test(text)) {
      return rule.zone;
    }
  }
  return '';
}

export function inferOsakaZoneFromText(rawText, fallback = 'shinsaibashi-horie') {
  const text = typeof rawText === 'string' ? rawText : '';
  for (const rule of ZONE_INFERENCE_RULES) {
    if (rule.re.test(text)) {
      return {
        zone: rule.zone,
        coords: DEFAULT_ZONE_COORDS[rule.zone] ? { ...DEFAULT_ZONE_COORDS[rule.zone] } : null,
      };
    }
  }
  const safeZone = DEFAULT_ZONE_COORDS[fallback] ? fallback : 'shinsaibashi-horie';
  return {
    zone: safeZone,
    coords: { ...DEFAULT_ZONE_COORDS[safeZone] },
  };
}

function formatClockTo24h(rawHour, rawMin = 0, meridiem = '') {
  let hh = Number(rawHour);
  const mm = Number(rawMin);
  if (!Number.isInteger(hh) || !Number.isInteger(mm) || mm < 0 || mm > 59) return '';
  const mer = String(meridiem || '').toUpperCase();
  if (mer === '오전' || mer === 'AM' || mer === '午前') {
    if (hh < 1 || hh > 12) return '';
    if (hh === 12) hh = 0;
  } else if (mer === '오후' || mer === 'PM' || mer === '午後') {
    if (hh < 1 || hh > 12) return '';
    if (hh < 12) hh += 12;
  } else if (hh < 0 || hh > 23) {
    return '';
  }
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function extractClockTimesFromText(rawStr, { allowHourOnly = false } = {}) {
  const str = String(rawStr || '');
  if (!str.trim()) return [];
  const found = [];
  const occupied = [];
  const overlaps = (start, end) => occupied.some(([s, e]) => start < e && end > s);
  const addMatch = (start, end, hhmm) => {
    if (!hhmm || overlaps(start, end)) return;
    occupied.push([start, end]);
    found.push({ index: start, time: hhmm });
  };
  const DURATION_GUARD_RE = /(?:소요|비행\s*시간|경과|duration|flight\s*time)\s*[:：-]?\s*$/i;

  // 1) 오전/오후/午前/午後 H:MM
  for (const m of str.matchAll(/(오전|오후|午前|午後)\s*(1[0-2]|0?[1-9])\s*[:：;]\s*([0-5]\d)(?!\d)/g)) {
    addMatch(m.index, m.index + m[0].length, formatClockTo24h(m[2], m[3], m[1]));
  }
  // 2) 오전/오후/午前/午後 H시 M분 / H時 M分
  for (const m of str.matchAll(/(오전|오후|午前|午後)\s*(1[0-2]|0?[1-9])\s*(?:시(?!간)|時)\s*([0-5]?\d)\s*(?:분|分)/g)) {
    addMatch(m.index, m.index + m[0].length, formatClockTo24h(m[2], m[3], m[1]));
  }
  // 3) 오전/오후/午前/午後 H시 (분 생략, '오후 3시' 등)
  for (const m of str.matchAll(/(오전|오후|午前|午後)\s*(1[0-2]|0?[1-9])\s*(?:시(?!간)|時)(?!\s*\d+\s*(?:분|分))/g)) {
    addMatch(m.index, m.index + m[0].length, formatClockTo24h(m[2], 0, m[1]));
  }
  // 4) 영문 H:MM AM/PM 및 AM/PM H:MM
  for (const m of str.matchAll(/\b(1[0-2]|0?[1-9])\s*[:：;]\s*([0-5]\d)\s*(AM|PM)\b/gi)) {
    addMatch(m.index, m.index + m[0].length, formatClockTo24h(m[1], m[2], m[3]));
  }
  for (const m of str.matchAll(/\b(AM|PM)\s*(1[0-2]|0?[1-9])\s*[:：;]\s*([0-5]\d)(?!\d)/gi)) {
    addMatch(m.index, m.index + m[0].length, formatClockTo24h(m[2], m[3], m[1]));
  }
  // 5) (allowHourOnly) 영문 H AM/PM 및 AM/PM H
  if (allowHourOnly) {
    for (const m of str.matchAll(/\b(1[0-2]|0?[1-9])\s*(AM|PM)\b/gi)) {
      addMatch(m.index, m.index + m[0].length, formatClockTo24h(m[1], 0, m[2]));
    }
    for (const m of str.matchAll(/\b(AM|PM)\s*(1[0-2]|0?[1-9])\b/gi)) {
      addMatch(m.index, m.index + m[0].length, formatClockTo24h(m[2], 0, m[1]));
    }
  }
  // 6) 24시간 HH:MM / HH : MM / HH;MM (소요시간 직후 제외)
  for (const m of str.matchAll(/(?<!\d)([01]?\d|2[0-3])\s*[:：;]\s*([0-5]\d)(?!\d)/g)) {
    const start = m.index;
    const before = str.slice(Math.max(0, start - 16), start);
    if (DURATION_GUARD_RE.test(before)) continue;
    addMatch(start, start + m[0].length, formatClockTo24h(m[1], m[2]));
  }
  // 7) 한국어·일본어 HH시 MM분 ('시간' 제외)
  for (const m of str.matchAll(/(?<!\d)([01]?\d|2[0-3])\s*(?:시(?!간)|時)\s*([0-5]?\d)\s*(?:분|分)/g)) {
    const start = m.index;
    const before = str.slice(Math.max(0, start - 16), start);
    if (DURATION_GUARD_RE.test(before)) continue;
    addMatch(start, start + m[0].length, formatClockTo24h(m[1], m[2]));
  }
  // 8) (allowHourOnly) 24시간 단독 HH시 (행정구역·일반어 오탐 방지)
  if (allowHourOnly) {
    for (const m of str.matchAll(/(?<!\d)([01]?\d|2[0-3])\s*(?:시(?!간|내|청|장|외|작|설|각|기)|時(?!間))/g)) {
      const start = m.index;
      const before = str.slice(Math.max(0, start - 16), start);
      if (DURATION_GUARD_RE.test(before)) continue;
      addMatch(start, start + m[0].length, formatClockTo24h(m[1], 0));
    }
  }

  found.sort((a, b) => a.index - b.index);
  return found.map((x) => x.time);
}

function isLikelyPhoneStatusBarLine(lineStr, lineIdx, lineTimes, totalLines = 2) {
  if (totalLines <= 1 || lineIdx > 1 || !Array.isArray(lineTimes) || lineTimes.length !== 1) {
    return false;
  }
  if (
    /(?:ICN|GMP|PUS|KIX|ITM|NRT|HND|FUK|CTS|OKA|NGO|출국|귀국|가는\s*편|오는\s*편|출발|도착|항공|편명|인천|김포|오사카|도쿄|후쿠오카|체크인|체크아웃|입실|퇴실|예약|진료|방문|check[-\s]?in|check[-\s]?out|appointment|20\d{2}|월|일|\/)/i.test(
      lineStr,
    )
  ) {
    return false;
  }
  if (/(?:LTE|5G|4G|Wi-?Fi|VoLTE|\d{1,3}%|SKT|KT|LG\s*U)/i.test(lineStr)) {
    return true;
  }
  return lineIdx === 0 && lineStr.trim().length <= 12;
}

function extractTimeFromBookingText(rawText, fallback = null) {
  if (typeof rawText !== 'string' || !rawText.trim()) return fallback;
  const times = extractClockTimesFromText(rawText.trim(), { allowHourOnly: true });
  return times[0] || fallback;
}

function extractIsoDateFromBookingText(rawText, fallbackYear = 2026) {
  if (typeof rawText !== 'string' || !rawText.trim()) return '';
  const text = rawText.trim();
  const ymdMatch = text.match(/(\d{4})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})\s*일?/);
  if (ymdMatch) {
    const cand = `${ymdMatch[1]}-${String(Number(ymdMatch[2])).padStart(2, '0')}-${String(Number(ymdMatch[3])).padStart(2, '0')}`;
    if (isIsoDateString(cand)) return cand;
  }
  const mdMatch = text.match(/(?:^|\D)(\d{1,2})\s*(?:\/|\.|월|月)\s*(\d{1,2})\s*(?:일|日)?(?:\s*\(|$|\D)/);
  if (mdMatch) {
    const cand = `${fallbackYear}-${String(Number(mdMatch[1])).padStart(2, '0')}-${String(Number(mdMatch[2])).padStart(2, '0')}`;
    if (isIsoDateString(cand)) return cand;
  }
  return '';
}

function extractAllIsoDatesFromBookingText(rawText, fallbackYear = 2026) {
  if (typeof rawText !== 'string' || !rawText.trim()) return [];
  const text = rawText.trim();
  const results = [];
  const seen = new Set();
  const ymdGlobal = /(\d{4})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})\s*일?/g;
  for (const m of text.matchAll(ymdGlobal)) {
    const cand = `${m[1]}-${String(Number(m[2])).padStart(2, '0')}-${String(Number(m[3])).padStart(2, '0')}`;
    if (isIsoDateString(cand) && !seen.has(cand)) {
      seen.add(cand);
      results.push(cand);
    }
  }
  if (results.length === 0) {
    const mdGlobal = /(?<![\d.])(\d{1,2})\s*(?:\/|\.|월|月)\s*(\d{1,2})\s*(?:일|日)?(?![\d:])/g;
    for (const m of text.matchAll(mdGlobal)) {
      const month = Number(m[1]);
      const day = Number(m[2]);
      if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
        const cand = `${fallbackYear}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        if (isIsoDateString(cand) && !seen.has(cand)) {
          seen.add(cand);
          results.push(cand);
        }
      }
    }
  }
  return results;
}

export function resolveDayDatesForState(tripData, state) {
  const days = Array.isArray(tripData?.days) ? tripData.days : [];
  const cleanPeriod = sanitizeTripPeriod(state?.tripPeriod);
  const configured = isIsoDateString(cleanPeriod.startDate);
  return days.map((day, idx) => {
    const isoDate = configured ? addDaysToIsoDate(cleanPeriod.startDate, idx) : '';
    const dateLabel = configured ? formatKoreanDateLabel(isoDate) : '날짜 미설정';
    return {
      id: day?.id || `day${idx + 1}`,
      shortLabel: day?.shortLabel || `Day ${idx + 1}`,
      isoDate,
      dateLabel,
      isPeriodConfigured: configured,
    };
  });
}

function getSpotBookingRequirement(spot) {
  if (!spot || typeof spot !== 'object') return '';
  if (typeof spot.requiresBooking === 'string' && spot.requiresBooking.trim()) {
    return spot.requiresBooking.trim();
  }
  if (spot.id === 'd1-checkin' || spot.id === 'd3-checkout') return 'accommodation';
  if (spot.id === 'd2-clinic') return 'clinic';
  if (spot.id === 'd2-fridge-drop') return 'clinic-accommodation';
  return '';
}

function isBookingSpotEnabled(spot, state) {
  const req = getSpotBookingRequirement(spot);
  if (!req) return true;
  if (state?.customSpotOverrides?.[spot.id]) return true;
  if (req === 'accommodation') return hasConfiguredAccommodation(state);
  if (req === 'clinic') return hasConfiguredClinic(state);
  if (req === 'clinic-accommodation') {
    return hasConfiguredClinic(state) && hasConfiguredAccommodation(state);
  }
  return true;
}

// 숙소 지도 검색어. 주소칸에 "난바"처럼 지역만 적는 경우가 많아 숙소 이름을 먼저 쓴다.
const GENERIC_ZONE_ACCOMMODATION_NAMES = new Set([
  '난바·도톤보리 숙소',
  '우메다 숙소',
  '신사이바시 숙소',
  '텐노지 숙소',
]);

export function getAccommodationMapQuery(acc) {
  const name = typeof acc?.name === 'string' ? acc.name.trim() : '';
  const address = typeof acc?.address === 'string' ? acc.address.trim() : '';
  if (name && GENERIC_ZONE_ACCOMMODATION_NAMES.has(name) && address) {
    return address;
  }
  return name || address;
}

export function getClinicMapQuery(clinic) {
  const name = typeof clinic?.name === 'string' ? clinic.name.trim() : '';
  const address = typeof clinic?.address === 'string' ? clinic.address.trim() : '';
  if (address && /\d/.test(address)) return address;
  if (name && address) return name.includes(address) ? name : `${name} ${address}`;
  return name || address;
}

// 숙소 예약에 시각을 적지 않았을 때 쓰는 일반적인 기준
const HOTEL_CHECKIN_FROM = '15:00';
const HOTEL_CHECKOUT_UNTIL = '11:00';

// flex: 이동 시간을 계산하는 날이면 체크인·체크아웃을 고정하지 않고 앞뒤 일정에서 계산한다.
function hydrateDynamicBookingSpot(spot, state, flex = false) {
  if (!spot || typeof spot !== 'object') return spot;
  const req = getSpotBookingRequirement(spot);
  if (!req) return spot;

  const isNonOsakaTemplate = Boolean(spot._cityKey && spot._cityKey !== 'osaka');
  const acc = state?.accommodation || {};
  const clinic = state?.clinicBooking || {};
  const accName = (typeof acc.name === 'string' && acc.name.trim()) || '입력한 숙소';
  const accArea = (typeof acc.area === 'string' && acc.area.trim()) || accName;
  const accAddress = (typeof acc.address === 'string' && acc.address.trim()) || accName;
  const accZoneInfo = isNonOsakaTemplate
    ? { zone: spot.zone || 'city-center', coords: spot.coords || null }
    : inferOsakaZoneFromText(`${accName} ${accArea} ${accAddress}`, spot.zone || 'shinsaibashi-horie');

  const clinicName = (typeof clinic.name === 'string' && clinic.name.trim()) || '예약 병원';
  const clinicArea = (typeof clinic.area === 'string' && clinic.area.trim()) || clinicName;
  const clinicAddress = (typeof clinic.address === 'string' && clinic.address.trim()) || clinicName;
  const clinicZoneInfo = isNonOsakaTemplate
    ? { zone: spot.zone || 'city-center', coords: spot.coords || null }
    : inferOsakaZoneFromText(`${clinicName} ${clinicArea} ${clinicAddress}`, spot.zone || 'shinsaibashi-horie');

  if (spot.id === 'd1-checkin') {
    const checkInTime = extractTimeFromBookingText(acc.checkIn, flex ? HOTEL_CHECKIN_FROM : spot.time || '18:00');
    const zoneChanged = !isNonOsakaTemplate && accZoneInfo.zone !== (spot.zone || '');
    const zoneTransit = estimateZoneTransit('dotonbori-namba', accZoneInfo.zone);
    return {
      ...spot,
      time: checkInTime,
      zone: accZoneInfo.zone,
      coords: accZoneInfo.coords || spot.coords,
      name: `${accName} 체크인 & 짐 정리`,
      area: accArea,
      transitFromPrev: zoneChanged
        ? `도착 허브 → ${accArea} (${zoneTransit.text} · 약 ${zoneTransit.minutes}분)`
        : spot.transitFromPrev,
      signature: acc.checkIn
        ? `체크인 ${acc.checkIn} · 객실 상태 및 냉장고 확인`
        : `${accName} 체크인 · 객실 정리`,
      tip: acc.memo ? `숙소 메모: ${acc.memo}` : '입실 직후 객실 컨디션과 냉장고 작동 상태를 확인하고 가볍게 이동하세요.',
      mapQuery: getAccommodationMapQuery(acc) || accAddress,
      details: {
        ...(spot.details || {}),
        address: accAddress,
        hours: acc.checkIn ? `체크인 ${acc.checkIn}` : spot.details?.hours || '',
      },
      transitOptions: zoneChanged ? [] : spot.transitOptions,
      ...(flex || acc.checkIn ? { notBeforeMin: parseTimeToMinutes(checkInTime) ?? undefined } : {}),
      ...(flex ? { flexTime: 'checkin' } : {}),
      _bookingZoneChanged: zoneChanged,
      _bookingTimeChanged: checkInTime !== spot.time,
    };
  }

  if (spot.id === 'd3-checkout') {
    const checkOutTime = extractTimeFromBookingText(acc.checkOut, flex ? HOTEL_CHECKOUT_UNTIL : spot.time || '09:00');
    const zoneChanged = !isNonOsakaTemplate && accZoneInfo.zone !== (spot.zone || '');
    const toNambaTransit = estimateZoneTransit(accZoneInfo.zone, 'dotonbori-namba');
    return {
      ...spot,
      time: checkOutTime,
      zone: accZoneInfo.zone,
      coords: accZoneInfo.coords || spot.coords,
      name: `${accName} 체크아웃 · 짐 보관/공항 이동 준비`,
      area: accArea,
      transitFromPrev: zoneChanged
        ? `${accName} → 공항 출발역 (${toNambaTransit.text} · 약 ${toNambaTransit.minutes}분)`
        : spot.transitFromPrev,
      mapQuery: getAccommodationMapQuery(acc) || accAddress,
      details: {
        ...(spot.details || {}),
        address: accAddress,
        hours: acc.checkOut ? `체크아웃 ${acc.checkOut}` : spot.details?.hours || '',
      },
      transitOptions: zoneChanged ? [] : spot.transitOptions,
      ...(flex ? { flexTime: 'checkout', latestMin: parseTimeToMinutes(checkOutTime) } : {}),
      _bookingZoneChanged: zoneChanged,
      _bookingTimeChanged: checkOutTime !== spot.time,
    };
  }

  if (spot.id === 'd2-clinic') {
    const visitTime = extractTimeFromBookingText(clinic.visitTime, spot.time || '13:00');
    const zoneChanged = clinicZoneInfo.zone !== (spot.zone || '');
    const estimatedJpy =
      Number.isFinite(Number(clinic.estimatedJpy)) && Number(clinic.estimatedJpy) >= 0
        ? Math.round(Number(clinic.estimatedJpy))
        : Number(spot.estimatedJpy || 0);
    return {
      ...spot,
      time: visitTime,
      isFixedTime: true,
      zone: clinicZoneInfo.zone,
      coords: clinicZoneInfo.coords || spot.coords,
      name: `${clinicName}${visitTime ? ` [${visitTime} 예약]` : ''}`,
      area: clinicArea,
      estimatedJpy,
      signature: clinic.visitTime ? `예약 일시 ${clinic.visitTime}` : `${visitTime} 병원 방문 예약`,
      tip: clinic.memo ? `병원 메모: ${clinic.memo}` : '여권 원본과 예약 확인서를 지참해 10분 전까지 도착하세요.',
      mapQuery: getClinicMapQuery(clinic) || clinicAddress,
      details: {
        ...(spot.details || {}),
        address: clinicAddress,
        hours: clinic.visitTime ? `예약 ${clinic.visitTime}` : `${visitTime} 예약`,
        priceBreakdown: `예상 진료·처방 ¥${estimatedJpy.toLocaleString('ko-KR')}`,
      },
      transitOptions: zoneChanged ? [] : spot.transitOptions,
      _bookingZoneChanged: zoneChanged,
      _bookingTimeChanged: visitTime !== spot.time,
    };
  }

  if (spot.id === 'd2-fridge-drop') {
    const returnTransit = estimateZoneTransit(clinicZoneInfo.zone, accZoneInfo.zone);
    const zoneChanged = accZoneInfo.zone !== (spot.zone || '') || clinicZoneInfo.zone !== 'shinsaibashi-horie';
    return {
      ...spot,
      zone: accZoneInfo.zone,
      coords: accZoneInfo.coords || spot.coords,
      name: `${accName} 복귀 · 냉장 보관 및 휴식`,
      area: accArea,
      transitFromPrev: `${clinicName} → ${accName} (${returnTransit.text} · 약 ${returnTransit.minutes}분)`,
      mapQuery: getAccommodationMapQuery(acc) || accAddress,
      details: {
        ...(spot.details || {}),
        address: accAddress,
      },
      transitOptions: zoneChanged ? [] : spot.transitOptions,
      _bookingZoneChanged: zoneChanged,
    };
  }

  return spot;
}

const OSAKA_ZONE_LABELS = {
  umeda: '우메다 · 오사카역',
  'shinsaibashi-horie': '신사이바시 · 난바',
  'kuromon-namba': '난바 · 구로몬',
  'dotonbori-namba': '도톤보리 · 난바',
  shinsekai: '덴노지 · 신세카이',
  castle: '오사카성 · 모리노미야',
  airport: '간사이공항 · 린쿠',
};

const DESTINATION_INFER_RULES = [
  { key: 'tokyo', cityLabel: '도쿄', airportCode: 'NRT', airportName: '나리타/하네다 공항', re: /\b(?:NRT|HND)\b|도쿄|나리타|하네다|신주쿠|시부야|긴자|아사쿠사|우에노|이케부쿠로|tokyo|narita|haneda|shinjuku|shibuya|ginza/i },
  { key: 'fukuoka', cityLabel: '후쿠오카', airportCode: 'FUK', airportName: '후쿠오카 공항', re: /\bFUK\b|후쿠오카|하카타|텐진|나카스|모모치|fukuoka|hakata|tenjin/i },
  { key: 'sapporo', cityLabel: '삿포로', airportCode: 'CTS', airportName: '신치토세 공항', re: /\bCTS\b|삿포로|신치토세|스스키노|오도리|오타루|sapporo|chitose|susukino|otaru/i },
  { key: 'okinawa', cityLabel: '오키나와', airportCode: 'OKA', airportName: '나하 공항', re: /\bOKA\b|오키나와|나하|국제거리|아메리칸빌리지|okinawa|naha/i },
  { key: 'nagoya', cityLabel: '나고야', airportCode: 'NGO', airportName: '주부 센트레아 공항', re: /\bNGO\b|나고야|사카에|센트레아|nagoya|sakae|centrair/i },
  { key: 'osaka', cityLabel: '오사카', airportCode: 'KIX', airportName: '간사이 국제공항', re: /\b(?:KIX|ITM)\b|오사카|간사이|난바|도톤보리|신사이바시|우메다|구로몬|텐노지|osaka|kansai|namba|umeda|shinsaibashi/i },
];

const CITY_TEMPLATE_PLANS = {
  tokyo: {
    cityLabel: '도쿄',
    defaultAirport: 'NRT',
    defaultHub: '신주쿠 · 시부야',
    transitLabel: '스카이라이너 / 나리타 익스프레스',
    transitMin: 55,
    airportFarePerPerson: 3000,
    hubCoords: { lat: 35.6896, lng: 139.7006 },
    spots: {
      day1: [
        { id: 'd1-cruise', time: '19:15', durationMin: 75, area: '신주쿠', name: '신주쿠 가부키초 · 오모이데요코초 야경 산책', signature: '야키토리·하이볼 골목 투어', estimatedJpy: 6000, mapQuery: 'Omoide Yokocho Shinjuku Tokyo', coords: { lat: 35.693, lng: 139.6995 }, category: '관광', costCategory: 'activity', isFoodSpot: false },
        { id: 'd1-dinner', time: '20:40', durationMin: 75, area: '신주쿠', name: '신주쿠 대표 이자카야·라멘 저녁', signature: '야키토리 · 츠케멘', estimatedJpy: 7500, mapQuery: 'Shinjuku Izakaya Ramen Tokyo', coords: { lat: 35.6921, lng: 139.7025 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
      ],
      day2: [
        { id: 'd2-spot1', time: '09:30', durationMin: 90, area: '아사쿠사', name: '센소지 · 나카미세 도리 오전 산책', signature: '가미나리몬·아사쿠사 전통거리', estimatedJpy: 2400, mapQuery: 'Sensoji Temple Asakusa Tokyo', coords: { lat: 35.7148, lng: 139.7967 }, category: '관광', costCategory: 'activity', isFoodSpot: false },
        { id: 'd2-lunch', time: '11:30', durationMin: 70, area: '긴자 · 쓰키지', name: '쓰키지 장외시장 해산물·규동 점심', signature: '카이센동 · 타마고야키', estimatedJpy: 7200, mapQuery: 'Tsukiji Outer Market Tokyo', coords: { lat: 35.6655, lng: 139.7707 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
        { id: 'd2-spot2', time: '16:30', durationMin: 90, area: '시부야', name: '시부야 스크램블 · 시부야 스카이 야경', signature: '도쿄 파노라마 야경 명소', estimatedJpy: 7500, mapQuery: 'Shibuya Sky Tokyo', coords: { lat: 35.6585, lng: 139.7022 }, category: '관광', costCategory: 'activity', isFoodSpot: false },
        { id: 'd2-dinner', time: '19:30', durationMin: 80, area: '시부야 · 하라주쿠', name: '시부야 야키니쿠·이자카야 저녁', signature: '와규 야키니쿠 · 생맥주', estimatedJpy: 12000, mapQuery: 'Shibuya Yakiniku Tokyo', coords: { lat: 35.66, lng: 139.699 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
      ],
      day3: [
        { id: 'd3-market', time: '09:40', durationMin: 60, area: '도쿄역 · 긴자', name: '도쿄역 라멘 스트리트 · 캐릭터 스트리트', signature: '브런치·기념품 마지막 쇼핑', estimatedJpy: 4800, mapQuery: 'Tokyo Station Ramen Street', coords: { lat: 35.6812, lng: 139.7671 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
        { id: 'd3-shopping', time: '10:45', durationMin: 40, area: '도쿄역 · 돈키호테', name: '기념품·면세 빠른 쇼핑 마무리', signature: '과자·드럭스토어 면세 정리', estimatedJpy: 6000, mapQuery: 'Tokyo Station Gift Shop', coords: { lat: 35.6814, lng: 139.768 }, category: '쇼핑', costCategory: 'activity', isFoodSpot: false },
      ],
    },
  },
  fukuoka: {
    cityLabel: '후쿠오카',
    defaultAirport: 'FUK',
    defaultHub: '하카타 · 텐진',
    transitLabel: '후쿠오카 지하철 공항선',
    transitMin: 15,
    airportFarePerPerson: 260,
    hubCoords: { lat: 33.5897, lng: 130.4207 },
    spots: {
      day1: [
        { id: 'd1-cruise', time: '18:50', durationMin: 70, area: '캐널시티 · 나카스', name: '나카스 야타이(포장마차) 거리 야경 산책', signature: '강변 포장마차 감성', estimatedJpy: 3000, mapQuery: 'Nakasu Yatai Fukuoka', coords: { lat: 33.591, lng: 130.408 }, category: '관광', costCategory: 'activity', isFoodSpot: false },
        { id: 'd1-dinner', time: '20:10', durationMin: 75, area: '하카타 · 나카스', name: '하카타 돈코츠 라멘 · 야키토리 저녁', signature: '모츠나베 · 돈코츠 라멘', estimatedJpy: 7800, mapQuery: 'Hakata Ramen Motsunabe Fukuoka', coords: { lat: 33.5902, lng: 130.415 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
      ],
      day2: [
        { id: 'd2-spot1', time: '09:30', durationMin: 95, area: '오호리 · 텐진', name: '오호리 공원 & 후쿠오카 성터 산책', signature: '호수 공원 모닝 산책', estimatedJpy: 1200, mapQuery: 'Ohori Park Fukuoka', coords: { lat: 33.5861, lng: 130.3764 }, category: '관광', costCategory: 'activity', isFoodSpot: false },
        { id: 'd2-lunch', time: '11:40', durationMin: 65, area: '텐진', name: '텐진 함바그·규카츠 점심', signature: '철판 함바그 정식', estimatedJpy: 6300, mapQuery: 'Tenjin Kiwamiya Hamburg Fukuoka', coords: { lat: 33.5905, lng: 130.3988 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
        { id: 'd2-spot2', time: '16:30', durationMin: 80, area: '모모치 해변', name: '후쿠오카 타워 · 모모치 해변 노을', signature: '해변 전망대 선셋', estimatedJpy: 2400, mapQuery: 'Fukuoka Tower Momochi Beach', coords: { lat: 33.5932, lng: 130.3515 }, category: '관광', costCategory: 'activity', isFoodSpot: false },
        { id: 'd2-dinner', time: '19:15', durationMin: 80, area: '하카타', name: '하카타 모츠나베 · 교자 저녁', signature: '곱창전골·명란 계란말이', estimatedJpy: 9600, mapQuery: 'Hakata Motsunabe Fukuoka', coords: { lat: 33.5885, lng: 130.418 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
      ],
      day3: [
        { id: 'd3-market', time: '09:40', durationMin: 55, area: '하카타역', name: '하카타역 지하 멘타이쥬 · 아점', signature: '명란 덮밥·우동 브런치', estimatedJpy: 5400, mapQuery: 'Hakata Station Breakfast Fukuoka', coords: { lat: 33.5897, lng: 130.4207 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
        { id: 'd3-shopping', time: '10:40', durationMin: 40, area: '하카타 한큐 · 아뮤플라자', name: '명란·과자 기념품 면세 쇼핑', signature: '하카타 토리몬·면세 포장', estimatedJpy: 6000, mapQuery: 'AMU PLAZA Hakata Fukuoka', coords: { lat: 33.5899, lng: 130.421 }, category: '쇼핑', costCategory: 'activity', isFoodSpot: false },
      ],
    },
  },
  sapporo: {
    cityLabel: '삿포로',
    defaultAirport: 'CTS',
    defaultHub: '삿포로역 · 스스키노',
    transitLabel: 'JR 쾌속 에어포트',
    transitMin: 40,
    airportFarePerPerson: 1150,
    hubCoords: { lat: 43.0554, lng: 141.3534 },
    spots: {
      day1: [
        { id: 'd1-cruise', time: '18:50', durationMin: 60, area: '오도리 · 스스키노', name: '오도리 공원 TV타워 · 스스키노 야경', signature: '니카상 네온사인 야경', estimatedJpy: 3000, mapQuery: 'Susukino Crossing Sapporo', coords: { lat: 43.0555, lng: 141.3533 }, category: '관광', costCategory: 'activity', isFoodSpot: false },
        { id: 'd1-dinner', time: '20:00', durationMin: 80, area: '스스키노', name: '삿포로 징기스칸 양고기·스프카레 저녁', signature: '양고기 구이 · 삿포로 생맥주', estimatedJpy: 10500, mapQuery: 'Susukino Jingisukan Sapporo', coords: { lat: 43.054, lng: 141.352 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
      ],
      day2: [
        { id: 'd2-spot1', time: '09:30', durationMin: 120, area: '오타루 / 시내', name: '삿포로 맥주 박물관 & 붉은벽돌 구청사', signature: '삿포로 대표 명소 투어', estimatedJpy: 3000, mapQuery: 'Sapporo Beer Museum Hokkaido', coords: { lat: 43.0715, lng: 141.3688 }, category: '관광', costCategory: 'activity', isFoodSpot: false },
        { id: 'd2-lunch', time: '12:00', durationMin: 70, area: '니조시장', name: '니조시장 카이센동 · 게 요리 점심', signature: '성게·연어알 해산물 덮밥', estimatedJpy: 9000, mapQuery: 'Nijo Market Sapporo', coords: { lat: 43.0586, lng: 141.3586 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
        { id: 'd2-spot2', time: '16:30', durationMin: 80, area: '모이와산 / JR타워', name: '삿포로 JR타워 T38 전망대 야경', signature: '삿포로 설경/시내 야경', estimatedJpy: 2220, mapQuery: 'JR Tower Observatory T38 Sapporo', coords: { lat: 43.0686, lng: 141.3508 }, category: '관광', costCategory: 'activity', isFoodSpot: false },
        { id: 'd2-dinner', time: '19:15', durationMin: 80, area: '스스키노 라멘골목', name: '삿포로 미소 라멘 · 이자카야 저녁', signature: '버터콘 미소라멘 · 가리비 구이', estimatedJpy: 7500, mapQuery: 'Sapporo Ramen Alley Susukino', coords: { lat: 43.0547, lng: 141.354 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
      ],
      day3: [
        { id: 'd3-market', time: '09:30', durationMin: 55, area: '다누키코지', name: '다누키코지 아케이드 아점 · 카페', signature: '스프카레·베이커리 브런치', estimatedJpy: 4800, mapQuery: 'Tanukikoji Shopping Street Sapporo', coords: { lat: 43.057, lng: 141.3525 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
        { id: 'd3-shopping', time: '10:35', durationMin: 45, area: '삿포로역', name: '시로이코이비토 · 르타오 기념품 쇼핑', signature: '면세 간식·유제품 선물', estimatedJpy: 6000, mapQuery: 'Sapporo Station Daimaru', coords: { lat: 43.0684, lng: 141.3505 }, category: '쇼핑', costCategory: 'activity', isFoodSpot: false },
      ],
    },
  },
  okinawa: {
    cityLabel: '오키나와',
    defaultAirport: 'OKA',
    defaultHub: '나하 국제거리',
    transitLabel: '유이레일 모노레일',
    transitMin: 18,
    airportFarePerPerson: 300,
    hubCoords: { lat: 26.2145, lng: 127.6845 },
    spots: {
      day1: [
        { id: 'd1-cruise', time: '18:45', durationMin: 70, area: '나하 국제거리', name: '국제거리 돈키호테 · 포장마차촌 산책', signature: '나하 메인 스트리트 야간 산책', estimatedJpy: 3000, mapQuery: 'Kokusai Dori Naha Okinawa', coords: { lat: 26.2155, lng: 127.685 }, category: '관광', costCategory: 'activity', isFoodSpot: false },
        { id: 'd1-dinner', time: '20:00', durationMin: 75, area: '국제거리', name: '아구 돼지 샤브샤브 · 오리온 맥주 저녁', signature: '흑돼지 샤브샤브 · 바다포도', estimatedJpy: 10500, mapQuery: 'Kokusai Dori Agu Shabu Okinawa', coords: { lat: 26.216, lng: 127.687 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
      ],
      day2: [
        { id: 'd2-spot1', time: '09:30', durationMin: 110, area: '슈리 · 세나가섬', name: '우미카지 테라스 · 슈리성 주변 산책', signature: '오키나와 오션뷰 카페', estimatedJpy: 4500, mapQuery: 'Senagajima Umikaji Terrace Okinawa', coords: { lat: 26.1755, lng: 127.6416 }, category: '관광', costCategory: 'activity', isFoodSpot: false },
        { id: 'd2-lunch', time: '12:00', durationMin: 65, area: '나하', name: '오키나와 소바 · 타코라이스 점심', signature: '삼겹살 오키나와 소바', estimatedJpy: 4800, mapQuery: 'Okinawa Soba Naha', coords: { lat: 26.214, lng: 127.68 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
        { id: 'd2-spot2', time: '16:30', durationMin: 90, area: '아메리칸빌리지 / 해변', name: '아메리칸 빌리지 · 선셋 비치', signature: '서해안 일몰 산책', estimatedJpy: 3000, mapQuery: 'Mihama American Village Okinawa', coords: { lat: 26.3164, lng: 127.7576 }, category: '관광', costCategory: 'activity', isFoodSpot: false },
        { id: 'd2-dinner', time: '19:15', durationMin: 75, area: '나하', name: '이시가키 소고기 스테이크 · 이자카야', signature: '오키나와 스타일 스테이크', estimatedJpy: 11000, mapQuery: 'Sam Steak Kokusai Dori Okinawa', coords: { lat: 26.215, lng: 127.683 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
      ],
      day3: [
        { id: 'd3-market', time: '09:30', durationMin: 60, area: '마키시 시장', name: '제1마키시 공설시장 아점 · 포크타마고', signature: '스팸계란 주먹밥·해산물', estimatedJpy: 4200, mapQuery: 'Makishi Public Market Naha', coords: { lat: 26.2138, lng: 127.6887 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
        { id: 'd3-shopping', time: '10:35', durationMin: 45, area: '국제거리', name: '자색고구마 타르트 · 흑당 면세 쇼핑', signature: '오카시고텐 기념품 마무리', estimatedJpy: 6000, mapQuery: 'Okashigoten Kokusai Dori', coords: { lat: 26.2152, lng: 127.686 }, category: '쇼핑', costCategory: 'activity', isFoodSpot: false },
      ],
    },
  },
  nagoya: {
    cityLabel: '나고야',
    defaultAirport: 'NGO',
    defaultHub: '사카에 · 나고야역',
    transitLabel: '메이테쓰 뮤스카이',
    transitMin: 30,
    airportFarePerPerson: 1250,
    hubCoords: { lat: 35.1709, lng: 136.8815 },
    spots: {
      day1: [
        { id: 'd1-cruise', time: '18:50', durationMin: 65, area: '사카에', name: '오아시스 21 · 미라이 타워 야경 산책', signature: '물빛 유리 지붕 야경', estimatedJpy: 2400, mapQuery: 'Oasis 21 Sakae Nagoya', coords: { lat: 35.1708, lng: 136.9094 }, category: '관광', costCategory: 'activity', isFoodSpot: false },
        { id: 'd1-dinner', time: '20:05', durationMin: 75, area: '사카에', name: '테바사키 닭날개 · 미소카츠 저녁', signature: '세카이노야마짱 · 야바톤', estimatedJpy: 7500, mapQuery: 'Sakae Yabaton Yamachan Nagoya', coords: { lat: 35.167, lng: 136.907 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
      ],
      day2: [
        { id: 'd2-spot1', time: '09:30', durationMin: 95, area: '나고야성', name: '나고야성 · 혼마루 어전 관람', signature: '나고야 대표 역사 명소', estimatedJpy: 1500, mapQuery: 'Nagoya Castle Nagoya', coords: { lat: 35.1856, lng: 136.8997 }, category: '관광', costCategory: 'activity', isFoodSpot: false },
        { id: 'd2-lunch', time: '11:45', durationMin: 70, area: '사카에 · 아쓰타', name: '히츠마부시 장어덮밥 점심', signature: '나고야 명물 장어덮밥', estimatedJpy: 13500, mapQuery: 'Atsuta Horaiken Nagoya', coords: { lat: 35.125, lng: 136.909 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
        { id: 'd2-spot2', time: '16:30', durationMin: 75, area: '오스', name: '오스 상점가 · 오스 관음 산책', signature: '빈티지·길거리 간식 거리', estimatedJpy: 3000, mapQuery: 'Osu Shopping Street Nagoya', coords: { lat: 35.1592, lng: 136.9022 }, category: '관광', costCategory: 'activity', isFoodSpot: false },
        { id: 'd2-dinner', time: '19:15', durationMin: 75, area: '나고야역', name: '미소니코미 우동 · 이자카야 저녁', signature: '진한 적미소 우동·꼬치', estimatedJpy: 7200, mapQuery: 'Nagoya Station Dinner', coords: { lat: 35.1705, lng: 136.8825 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
      ],
      day3: [
        { id: 'd3-market', time: '09:30', durationMin: 55, area: '나고야역', name: '나고야 모닝 오구라 토스트 · 키시멘 아점', signature: '팥버터 토스트 + 커피 모닝', estimatedJpy: 3600, mapQuery: 'Nagoya Station Morning Cafe', coords: { lat: 35.171, lng: 136.882 }, category: '먹방', costCategory: 'food', isFoodSpot: true },
        { id: 'd3-shopping', time: '10:35', durationMin: 45, area: '나고야역', name: '다카시마야 · 에스카 기념품 쇼핑', signature: '새우센베이·과자 면세 정리', estimatedJpy: 6000, mapQuery: 'JR Nagoya Takashimaya', coords: { lat: 35.1712, lng: 136.883 }, category: '쇼핑', costCategory: 'activity', isFoodSpot: false },
      ],
    },
  },
};

export function resolveTripDestination(state) {
  const fb = sanitizeFlightBooking(state?.flightBooking);
  const acc = state?.accommodation || {};
  const accText = [acc.name, acc.area, acc.address].filter((v) => typeof v === 'string' && v.trim()).join(' ');
  const arrCode = fb.arrAirport;
  const arrInfo = arrCode && AIRPORT_CITY_MAP[arrCode]?.country === 'JP' ? AIRPORT_CITY_MAP[arrCode] : null;

  let key = '';
  let source = 'default';
  if (arrInfo && arrInfo.destinationKey) {
    key = arrInfo.destinationKey;
    source = 'flight';
  } else if (fb.destinationKey && ['osaka', 'tokyo', 'fukuoka', 'sapporo', 'okinawa', 'nagoya'].includes(fb.destinationKey)) {
    key = fb.destinationKey;
    source = 'flight';
  } else if (fb.arrCity) {
    const matched = DESTINATION_INFER_RULES.find((r) => r.re.test(fb.arrCity));
    if (matched) {
      key = matched.key;
      source = 'flight';
    }
  }
  if (!key && accText) {
    const matched = DESTINATION_INFER_RULES.find((r) => r.re.test(accText));
    if (matched) {
      key = matched.key;
      source = 'accommodation';
    }
  }
  if (!key) {
    key = 'osaka';
    source = 'default';
  }

  const rule = DESTINATION_INFER_RULES.find((r) => r.key === key) || DESTINATION_INFER_RULES[DESTINATION_INFER_RULES.length - 1];
  const airportCode = arrInfo?.code || rule.airportCode;
  const airportName = arrInfo?.name || rule.airportName;
  const isOsaka = key === 'osaka';
  let zoneKey = 'city-center';
  let zoneLabel = acc.area?.trim() || CITY_TEMPLATE_PLANS[key]?.defaultHub || '시내 중심';
  if (isOsaka) {
    const inferred = inferOsakaZoneFromText(accText, 'dotonbori-namba');
    zoneKey = accText ? inferred.zone : 'dotonbori-namba';
    zoneLabel = OSAKA_ZONE_LABELS[zoneKey] || '난바 · 도톤보리';
  }

  return {
    key,
    cityLabel: rule.cityLabel,
    airportCode,
    airportName,
    zoneKey,
    zoneLabel,
    isOsaka,
    source,
  };
}

function shiftClockMinutes(hhmm, deltaMin, fallback = '11:30') {
  const baseMin = parseTimeToMinutes(hhmm);
  if (baseMin === null) return fallback;
  const total = Math.max(5 * 60, Math.min(23 * 60 + 30, baseMin + deltaMin));
  return formatMinutesToTime(total);
}

function resolveOsakaAirportToZoneTransit(arrCode, zoneKey, arrAirportInfo) {
  if (arrCode === 'ITM') {
    return {
      label: '이타미 공항 리무진버스',
      hint: arrAirportInfo?.airportTransitHint || '공항 리무진버스 25~30분',
      min: 30,
      hub: zoneKey === 'umeda' ? '오사카·우메다역' : '우메다·난바',
      isNambaRail: false,
    };
  }
  if (zoneKey === 'umeda') {
    return {
      label: 'JR 하루카 / 공항 리무진',
      hint: 'JR 하루카 47분 / 공항 리무진 50분 (오사카·우메다역 직통)',
      min: 50,
      hub: '오사카·우메다역',
      isNambaRail: false,
    };
  }
  if (zoneKey === 'shinsekai') {
    return {
      label: 'JR 하루카 / 간쿠쾌속',
      hint: 'JR 하루카 35분 / 간쿠쾌속 50분 (JR 텐노지역 직통)',
      min: 38,
      hub: 'JR 텐노지역',
      isNambaRail: false,
    };
  }
  if (zoneKey === 'castle') {
    return {
      label: 'JR 간쿠쾌속 + 순환선',
      hint: 'JR 간쿠쾌속 → 텐노지 환승 약 60분 (모리노미야·오사카성)',
      min: 60,
      hub: '모리노미야·오사카성',
      isNambaRail: false,
    };
  }
  return {
    label: '난카이 라피트 / 공항급행',
    hint: arrAirportInfo?.airportTransitHint || '라피트 38분 / 공항급행 45분',
    min: 40,
    hub: '난카이 난바역',
    isNambaRail: true,
  };
}

function buildNonOsakaDays(dest, state, resolvedDates, effectiveFlights) {
  const tpl = CITY_TEMPLATE_PLANS[dest.key] || CITY_TEMPLATE_PLANS.tokyo;
  const acc = state?.accommodation || {};
  const hasAcc = hasConfiguredAccommodation(state);
  const hasFlightInput = hasConfiguredFlightBooking(state);
  const accName = hasAcc ? acc.name.trim() || '입력한 숙소' : `${tpl.cityLabel} 숙소`;
  const accArea = hasAcc ? acc.area.trim() || accName : tpl.defaultHub;
  const startDestLabel = hasAcc ? `${accName} (${accArea})` : accArea;
  const count = clampTravelerCount(state?.settings?.travelerCount, 3);
  const out = effectiveFlights.outbound;
  const inb = effectiveFlights.inbound;
  const arrInfo = AIRPORT_CITY_MAP[out.arrCode];
  const effectiveTransitHint = arrInfo?.airportTransitHint || `${tpl.transitLabel} 약 ${tpl.transitMin}분`;
  const airportMoveDeadline = shiftClockMinutes(inb.depTime, -200, '11:30');
  const arrivalTime = out.arrTime || '16:35';
  const checkInDefaultTime = shiftClockMinutes(arrivalTime, 85, '18:00');
  const airportFareTotal = (tpl.airportFarePerPerson || 1500) * count;

  const makeSpot = (raw, cityKey) => ({
    durationMin: 60,
    zone: cityKey,
    coords: tpl.hubCoords,
    isFixedTime: false,
    tip: '',
    details: { address: raw.area || tpl.defaultHub, hours: raw.time || '' },
    transitOptions: [],
    planBs: [],
    ...raw,
    _cityKey: cityKey,
  });

  const d1Spots = [
    makeSpot(
      {
        id: 'd1-airport',
        time: arrivalTime,
        durationMin: 70,
        zone: 'airport',
        isFixedTime: true,
        transitCostIncludedInSpot: true,
        category: '이동',
        costCategory: 'transit',
        isFoodSpot: false,
        name: `${out.arrAirport} (${out.arrCode}) 도착`,
        area: `${out.arrCode} → ${accArea}`,
        transitFromPrev: hasFlightInput
          ? `${out.airline}${out.flightNo ? ` ${out.flightNo}` : ''} 도착 (${arrivalTime}) · ${effectiveTransitHint}`
          : `${effectiveTransitHint} · 항공편 입력 시 도착 시각 자동 반영`,
        signature: `${arrInfo?.airportTransitHint || tpl.transitLabel} ${count}인 편도`,
        estimatedJpy: airportFareTotal,
        tip: `입국 수속 및 수하물 수령 후 ${effectiveTransitHint} 경로로 ${startDestLabel} 방면 이동.`,
        mapQuery: `${out.arrAirport}`,
        details: {
          address: `${out.arrAirport} → ${startDestLabel}`,
          hours: hasFlightInput
            ? `${out.airline}${out.flightNo ? ` ${out.flightNo}` : ''} ${out.depTime ? `${out.depTime} 출발 → ` : ''}${arrivalTime} 도착 예정`
            : `${out.arrAirport} 도착 기준`,
          priceBreakdown: `1인 약 ¥${Number(tpl.airportFarePerPerson || 1500).toLocaleString('ko-KR')} (${count}인 ¥${airportFareTotal.toLocaleString('ko-KR')})`,
        },
      },
      dest.key,
    ),
    makeSpot(
      {
        id: 'd1-checkin',
        requiresBooking: 'accommodation',
        time: checkInDefaultTime,
        durationMin: 40,
        category: '숙소',
        costCategory: 'lodging',
        isFoodSpot: false,
        name: `${accName} 체크인 & 짐 정리`,
        area: accArea,
        transitFromPrev: `${out.arrCode}에서 이동 후 숙소 입실`,
        signature: `${accName} 체크인`,
        estimatedJpy: 0,
        mapQuery: getAccommodationMapQuery(acc) || accName,
      },
      dest.key,
    ),
    ...tpl.spots.day1.map((s) => makeSpot(s, dest.key)),
  ];

  const d2Spots = [
    makeSpot(
      hasAcc
        ? {
            ...tpl.spots.day2[0],
            transitFromPrev: `${accName} (${accArea}) 출발`,
          }
        : tpl.spots.day2[0],
      dest.key,
    ),
    makeSpot(tpl.spots.day2[1], dest.key),
    makeSpot(
      {
        id: 'd2-clinic',
        requiresBooking: 'clinic',
        time: '13:00',
        durationMin: 60,
        isFixedTime: true,
        category: '병원',
        costCategory: 'clinic',
        isFoodSpot: false,
        name: '예약 병원 방문',
        area: accArea,
        signature: '예약 방문',
        estimatedJpy: 0,
        mapQuery: accArea,
      },
      dest.key,
    ),
    makeSpot(
      {
        id: 'd2-fridge-drop',
        requiresBooking: 'clinic-accommodation',
        time: '14:25',
        durationMin: 35,
        category: '숙소',
        costCategory: 'lodging',
        isFoodSpot: false,
        name: `${accName} 복귀 · 냉장 보관`,
        area: accArea,
        signature: '숙소 복귀 휴식',
        estimatedJpy: 0,
        mapQuery: getAccommodationMapQuery(acc) || accName,
      },
      dest.key,
    ),
    makeSpot(tpl.spots.day2[2], dest.key),
    makeSpot(tpl.spots.day2[3], dest.key),
  ];

  const d3Spots = [
    makeSpot(
      {
        id: 'd3-checkout',
        requiresBooking: 'accommodation',
        time: '09:00',
        durationMin: 20,
        category: '준비',
        costCategory: 'transit',
        isFoodSpot: false,
        name: `${accName} 체크아웃 · 짐 보관/공항 이동 준비`,
        area: accArea,
        transitFromPrev: `${accName} 출발`,
        signature: '체크아웃 및 수하물 정리',
        estimatedJpy: 0,
        mapQuery: getAccommodationMapQuery(acc) || accName,
      },
      dest.key,
    ),
    ...tpl.spots.day3.map((s) => makeSpot(s, dest.key)),
    makeSpot(
      {
        id: 'd3-airport-move',
        time: airportMoveDeadline,
        durationMin: tpl.transitMin || 50,
        deadlineTime: airportMoveDeadline,
        deadlineType: 'airport',
        zone: 'airport',
        isFixedTime: true,
        transitCostIncludedInSpot: true,
        category: '이동',
        costCategory: 'transit',
        isFoodSpot: false,
        name: `${startDestLabel} → ${inb.depAirport} (${inb.depCode}) 이동 [출국 데드라인]`,
        area: `${accArea} → ${inb.depCode}`,
        transitFromPrev: effectiveTransitHint,
        signature: `${inb.airline} ${inb.flightNo} (${inb.depTime} 출발) 수속 이동`,
        estimatedJpy: airportFareTotal,
        tip: `${inb.airline} ${inb.flightNo}(${inb.depTime} 출발) 탑승 수속을 위해 ${airportMoveDeadline}에는 공항행 교통편을 이용하세요.`,
        mapQuery: `${inb.depAirport}`,
        details: {
          address: `${startDestLabel} → ${inb.depAirport}`,
          hours: `${airportMoveDeadline} 출발 권장 (${inb.depTime} 출발${inb.arrTime ? ` → ${inb.arrTime} 도착` : ' 항공편'})`,
          priceBreakdown: `1인 약 ¥${Number(tpl.airportFarePerPerson || 1500).toLocaleString('ko-KR')}`,
        },
      },
      dest.key,
    ),
  ];

  const dayMeta = [
    {
      id: 'day1',
      shortLabel: 'Day 1',
      title: `${dest.cityLabel} 도착 & ${hasAcc ? `${accName} 체크인 · ` : ''}${tpl.defaultHub} 야경`,
      areaSummary: `${out.arrAirport} (${out.arrCode}) → ${startDestLabel}`,
      theme: `${out.airline} ${out.flightNo} 도착 후 ${accArea} 숙소 중심 첫날 야경·먹방 동선`,
      spots: d1Spots,
    },
    {
      id: 'day2',
      shortLabel: 'Day 2',
      title: `${dest.cityLabel} 핵심 명소 · 대표 먹방 투어`,
      areaSummary: `${dest.cityLabel} 주요 명소 · ${accArea} · 야경 코스`,
      theme: `${accArea} 숙소 동선에 맞춰 ${dest.cityLabel} 핵심 스팟과 대표 먹방을 효율적으로 연결`,
      spots: d2Spots,
    },
    {
      id: 'day3',
      shortLabel: 'Day 3',
      title: `${hasAcc ? `${accName} 체크아웃 · ` : ''}${dest.cityLabel} 마무리 → ${inb.depCode} 출국`,
      areaSummary: `${accArea} → ${inb.depAirport} (${inb.depCode})`,
      theme: `아침 쇼핑·브런치 후 ${airportMoveDeadline} 공항 출발 데드라인 준수`,
      spots: d3Spots,
    },
  ];

  return dayMeta.map((d, idx) => {
    const info = resolvedDates[idx];
    return {
      ...d,
      isoDate: info ? info.isoDate : '',
      dateLabel: info ? info.dateLabel : '날짜 미설정',
    };
  });
}

export function resolveEffectiveTripData(tripData, state) {
  if (!tripData || typeof tripData !== 'object') return tripData;
  const resolvedDates = resolveDayDatesForState(tripData, state);
  const dateByDayId = new Map(resolvedDates.map((d) => [d.id, d]));
  const hasAcc = hasConfiguredAccommodation(state);
  const hasClinic = hasConfiguredClinic(state);
  const accName = hasAcc ? state.accommodation.name.trim() || '숙소' : '숙소';
  const clinicName = hasClinic ? state.clinicBooking.name.trim() || '예약 병원' : '';

  const dest = resolveTripDestination(state);
  const fb = sanitizeFlightBooking(state?.flightBooking);
  const hasFlightInput = hasConfiguredFlightBooking(state);
  const hasFlightRoutePatch = Boolean(
    fb.arrAirport ||
      fb.depAirport ||
      fb.airline ||
      fb.outboundFlightNo ||
      fb.inboundFlightNo ||
      fb.outboundDepTime ||
      fb.outboundArrTime ||
      fb.inboundDepTime ||
      fb.inboundArrTime ||
      fb.destinationKey,
  );
  const hasAnyDestInput = hasFlightRoutePatch || hasFlightInput || hasAcc;

  const origFlights = tripData.flights || {};
  const origOut = origFlights.outbound || {};
  const origIn = origFlights.inbound || {};

  const effDepCode = fb.depAirport || origOut.depCode || 'ICN';
  const effArrCode = fb.arrAirport || (dest.isOsaka ? origOut.arrCode || 'KIX' : dest.airportCode);
  const depAirportInfo = AIRPORT_CITY_MAP[effDepCode];
  const arrAirportInfo = AIRPORT_CITY_MAP[effArrCode];
  const effAirline = fb.airline || origOut.airline || '진에어';
  const effOutFlightNo = fb.outboundFlightNo || origOut.flightNo || '';
  const effInFlightNo = fb.inboundFlightNo || origIn.flightNo || '';
  const effOutDepTime = fb.outboundDepTime || origOut.depTime || '14:50';
  const effOutArrTime = fb.outboundArrTime || origOut.arrTime || '16:35';
  const effInDepTime = fb.inboundDepTime || origIn.depTime || '14:50';
  const effInArrTime = fb.inboundArrTime || origIn.arrTime || '16:50';
  const d1DateInfo = dateByDayId.get('day1');
  const d3DateInfo = dateByDayId.get('day3');
  const effOutDate = fb.outboundDate
    ? formatKoreanDateLabel(fb.outboundDate)
    : d1DateInfo?.isPeriodConfigured
      ? d1DateInfo.dateLabel
      : origOut.date || '';
  const effInDate = fb.inboundDate
    ? formatKoreanDateLabel(fb.inboundDate)
    : d3DateInfo?.isPeriodConfigured
      ? d3DateInfo.dateLabel
      : origIn.date || '';
  const inDepMin = parseTimeToMinutes(effInDepTime) ?? 14 * 60 + 50;
  const osakaLeg = dest.isOsaka ? resolveOsakaAirportToZoneTransit(effArrCode, dest.zoneKey, arrAirportInfo) : null;
  const osakaOptions = (spotId) => {
    const raw = (tripData.days || []).flatMap((d) => d.spots || []).find((sp) => sp.id === spotId);
    if (!osakaLeg || osakaLeg.isNambaRail) return raw?.transitOptions || [];
    const cost = Number(raw?.estimatedJpy || 0);
    return [
      {
        id: `tr-${spotId}-rail`,
        mode: 'train',
        icon: '🚆',
        label: osakaLeg.label,
        durationMin: osakaLeg.min,
        costJpy: cost,
        costType: 'flat',
        detail: osakaLeg.hint,
        timetableNote: '시간표가 없어 승차 대기 예상 시간을 넣어 계산',
      },
    ];
  };
  const departOptions = dest.isOsaka ? osakaOptions('d3-airport-move') : [];
  const departOption =
    departOptions.find((opt) => opt.id === state?.transitSelections?.['d3-airport-move']) || departOptions[0] || null;
  const departPlan = dest.isOsaka ? buildDeparturePlan(departOption, inDepMin, tripData, d3DateInfo?.isoDate, getSpotDuration(state, 'd3-airport-move')) : null;
  const effDeadlineTime = departPlan
    ? formatMinutesToTime(departPlan.startMin)
    : shiftClockMinutes(effInDepTime, -200, '11:30');
  const effArrHub = dest.isOsaka
    ? hasAcc
      ? dest.zoneLabel
      : osakaLeg.hub
    : arrAirportInfo?.hubName || dest.zoneLabel;

  const effectiveFlights = {
    ...origFlights,
    outbound: {
      ...origOut,
      date: effOutDate,
      depCode: effDepCode,
      depAirport: depAirportInfo ? depAirportInfo.name : origOut.depAirport,
      depTime: effOutDepTime,
      arrCode: effArrCode,
      arrAirport: arrAirportInfo ? arrAirportInfo.name : origOut.arrAirport,
      arrTime: effOutArrTime,
      airline: effAirline,
      flightNo: effOutFlightNo,
    },
    inbound: {
      ...origIn,
      date: effInDate,
      depCode: effArrCode,
      depAirport: arrAirportInfo ? arrAirportInfo.name : origIn.depAirport,
      depTime: effInDepTime,
      arrCode: effDepCode,
      arrAirport: depAirportInfo ? depAirportInfo.name : origIn.arrAirport,
      arrTime: effInArrTime,
      airline: effAirline,
      flightNo: effInFlightNo,
      airportDeadline: departPlan
        ? `${effDeadlineTime} 짐 회수 → ${formatMinutesToTime(departPlan.rideStart)} 승차 (출국 ${effInDepTime} 기준)`
        : `${effDeadlineTime} ${effArrHub} 출발 권장 (출국 ${effInDepTime} 기준)`,
    },
  };

  let days;
  if (!dest.isOsaka) {
    days = buildNonOsakaDays(dest, state, resolvedDates, effectiveFlights);
  } else {
    days = (Array.isArray(tripData.days) ? tripData.days : []).map((day) => {
      const info = dateByDayId.get(day.id);
      let title = day.title || '';
      let areaSummary = day.areaSummary || '';
      let theme = day.theme || '';
      let spots = Array.isArray(day.spots) ? day.spots : [];

      if (hasFlightRoutePatch || hasFlightInput || hasAcc) {
        const startDestLabel = hasAcc ? `${accName} (${dest.zoneLabel})` : osakaLeg.hub;
        const flightIntroPrefix = hasFlightInput
          ? `${effAirline}${effOutFlightNo ? ` ${effOutFlightNo}` : ''} 도착 (${effOutArrTime}) · `
          : '';
        spots = spots.map((spot) => {
          if (spot.id === 'd1-airport') {
            return {
              ...spot,
              time: hasFlightInput ? effOutArrTime : spot.time,
              name: `${effectiveFlights.outbound.arrAirport} (${effArrCode}) 도착`,
              area: `${effArrCode} → ${hasAcc ? dest.zoneLabel : osakaLeg.hub}`,
              transitFromPrev: `${flightIntroPrefix}${osakaLeg.hint}`,
              tip: `입국 수속 후 ${osakaLeg.label}로 ${startDestLabel} 방면 이동.`,
              _bookingTimeChanged: hasFlightInput && effOutArrTime !== spot.time,
              details: {
                ...(spot.details || {}),
                address: `${effectiveFlights.outbound.arrAirport} → ${startDestLabel}`,
                hours: hasFlightInput
                  ? `${effAirline}${effOutFlightNo ? ` ${effOutFlightNo}` : ''} ${fb.outboundDepTime ? `${effOutDepTime} 출발 → ` : ''}${effOutArrTime} 도착 예정`
                  : `${effectiveFlights.outbound.arrAirport} 도착 기준 · 항공편 입력 시 시각 자동 반영`,
              },
            };
          }
          if (spot.id === 'd3-airport-move') {
            return {
              ...spot,
              time: hasFlightInput ? effDeadlineTime : spot.time,
              deadlineTime: hasFlightInput ? effDeadlineTime : spot.deadlineTime,
              name: `${startDestLabel} → ${effectiveFlights.inbound.depAirport} (${effArrCode}) 이동 [출국 데드라인]`,
              area: `${hasAcc ? dest.zoneLabel : osakaLeg.hub} → ${effArrCode}`,
              transitFromPrev: osakaLeg.hint,
              tip: hasFlightInput
                ? `${effAirline}${effInFlightNo ? ` ${effInFlightNo}` : ''}(${effInDepTime} 출발) 수속 여유를 위해 ${effDeadlineTime} 출발 권장.`
                : `${osakaLeg.label}로 ${effectiveFlights.inbound.depAirport} 이동 (항공편 입력 시 데드라인 자동 계산).`,
              details: {
                ...(spot.details || {}),
                address: `${startDestLabel} → ${effectiveFlights.inbound.depAirport}`,
                hours: hasFlightInput
                  ? `${effDeadlineTime} 출발 목표 (${effInDepTime}${fb.inboundArrTime ? ` 출발 → ${effInArrTime} 도착` : ' 항공편'})`
                  : `${effectiveFlights.inbound.depAirport} 이동 (출국 시각 입력 시 데드라인 연동)`,
              },
            };
          }
          return spot;
        });
      }

      spots = spots.map((spot) => {
        if (spot.id === 'd3-market' && (hasFlightInput || departPlan.startMin !== 11 * 60 + 30)) {
          return {
            ...spot,
            closeTime: spot.businessHours?.close || '17:00',
          };
        }
        if (spot.id === 'd3-shopping' && (hasFlightInput || departPlan.startMin !== 11 * 60 + 30)) {
          return {
            ...spot,
            deadlineTime: formatMinutesToTime(Math.max(0, departPlan.startMin - 15)),
            closeTime: spot.businessHours?.close || '20:00',
          };
        }
        if (spot.id === 'd1-airport') {
          return {
            ...spot,
            travelLeg: 'arrival',
            ...(hasAcc ? { mapQuery: getAccommodationMapQuery(state.accommodation) || spot.mapQuery } : {}),
            travelEndZone: osakaLeg.isNambaRail ? 'dotonbori-namba' : dest.zoneKey,
            transitOptions: osakaOptions('d1-airport'),
            durationMin: buildArrivalPlan(
              osakaOptions('d1-airport')[0],
              parseTimeToMinutes(spot.time) ?? 16 * 60 + 35,
              tripData,
              d1DateInfo?.isoDate,
            ).totalMin,
          };
        }
        if (spot.id === 'd3-airport-move') {
          return {
            ...spot,
            travelLeg: 'departure',
            ...(osakaLeg.isNambaRail ? {} : { zone: dest.zoneKey, coords: null }),
            travelEndZone: 'airport',
            flightDepMin: inDepMin,
            time: effDeadlineTime,
            deadlineTime: effDeadlineTime,
            durationMin: departPlan.totalMin,
            transitOptions: departOptions,
            details: {
              ...(spot.details || {}),
              hours: `${effDeadlineTime} 짐 회수 → ${formatMinutesToTime(departPlan.rideStart)} 승차 (${effInDepTime} 출발${effInArrTime ? ` → ${effInArrTime} 도착` : ' 항공편'})`,
              highlights: [],
              notice: '승차가 늦어지면 국제선 수속·보안검색이 빠듯해질 수 있습니다.',
            },
          };
        }
        if (spot.id === 'd3-departure') {
          return {
            ...spot,
            time: formatMinutesToTime(departPlan.targetMin),
            deadlineTime: formatMinutesToTime(inDepMin - 120),
            durationMin: TRAVEL_BUFFERS.airportCheckin,
            name: `${effectiveFlights.inbound.depAirport} ${[effAirline, effInFlightNo].filter(Boolean).join(' ')} 수속·면세·식사`,
            signature: `${effInDepTime} ${effArrCode} 출발 → ${effInArrTime} 도착`,
            details: {
              ...(spot.details || {}),
              hours: `수속 ${formatMinutesToTime(departPlan.targetMin)}~${formatMinutesToTime(inDepMin - 60)} / ${effInDepTime} 출발`,
            },
          };
        }
        return spot;
      });

      if (day.id === 'day1') {
        title = hasAcc ? `도착 & ${accName} 체크인` : '오사카 도착';
        areaSummary = `${effectiveFlights.outbound.arrAirport} → ${hasAcc ? `${accName} (${dest.zoneLabel})` : osakaLeg.hub}`;
        theme = '공항·숙소 외 일정은 직접 추가';
      } else if (day.id === 'day2') {
        title = hasClinic ? clinicName : '자유 일정';
        areaSummary = [hasClinic ? clinicName : '', hasAcc ? accName : ''].filter(Boolean).join(' → ') || '오사카';
        theme = hasClinic ? '병원 외 일정은 직접 추가' : '일정을 직접 추가';
      } else if (day.id === 'day3') {
        const d3OriginLabel = hasAcc ? `${accName} (${dest.zoneLabel})` : osakaLeg.hub;
        title = hasAcc
          ? `${accName} 체크아웃 · ${effectiveFlights.inbound.depAirport} 출국`
          : `${effectiveFlights.inbound.depAirport} 출국`;
        areaSummary = `${d3OriginLabel} → ${effectiveFlights.inbound.depAirport}`;
        theme = `${effDeadlineTime} 공항 이동 외 일정은 직접 추가`;
      }

      return {
        ...day,
        legBufferMin: TRAVEL_BUFFERS.leg,
        originZone: hasAcc && day.id !== 'day1' ? dest.zoneKey : '',
        isoDate: info ? info.isoDate : '',
        dateLabel: info ? info.dateLabel : '날짜 미설정',
        title,
        areaSummary,
        theme,
        spots,
      };
    });
  }

  const periodLabel = formatHeaderPeriodLabel(state?.tripPeriod, days.length || 3);
  return {
    ...tripData,
    meta: {
      ...(tripData.meta || {}),
      dateRange: periodLabel,
      title: hasAnyDestInput ? `일본 여행 가이드 · ${dest.cityLabel}` : '일본 여행 가이드',
    },
    destination: dest,
    flights: effectiveFlights,
    days,
  };
}

export function getDayAllSpots(day, state) {
  const baseSpots = (Array.isArray(day?.spots) ? day.spots : [])
    .filter((spot) => isBookingSpotEnabled(spot, state))
    .map((spot) => applyUserVisitTime(hydrateDynamicBookingSpot(spot, state, Number(day?.legBufferMin) > 0), state));
  const dayId = day?.id;
  const addedSpots = dayId && Array.isArray(state?.customAddedSpots?.[dayId]) ? state.customAddedSpots[dayId] : [];
  if (addedSpots.length === 0) {
    return baseSpots;
  }
  const placed = [...baseSpots];
  for (const spot of addedSpots) placeSpotByTime(placed, applyUserVisitTime(spot, state), state);
  return placed;
}

export function getOrderedDaySpots(day, state) {
  const rawSpots = getDayAllSpots(day, state);
  const dayId = day?.id;
  const customOrder = dayId && Array.isArray(state?.daySpotOrders?.[dayId]) ? state.daySpotOrders[dayId] : null;
  if (!customOrder || customOrder.length === 0) {
    return rawSpots;
  }

  const byId = new Map();
  for (const spot of rawSpots) {
    if (spot && spot.id) {
      byId.set(spot.id, spot);
    }
  }

  const ordered = [];
  const seen = new Set();
  for (const spotId of customOrder) {
    if (typeof spotId !== 'string' || !byId.has(spotId) || seen.has(spotId)) continue;
    seen.add(spotId);
    ordered.push(byId.get(spotId));
  }
  for (const spot of rawSpots) {
    if (spot && spot.id && !seen.has(spot.id)) {
      seen.add(spot.id);
      if (spot._userTime || spot.isCustomAdded) placeSpotByTime(ordered, spot, state);
      else ordered.push(spot);
    }
  }
  return ordered;
}

export function evaluateDaySchedule(day, state, tripData = null, checkoutTry = null) {
  const dayId = day?.id || 'day1';
  const tripDays = Array.isArray(tripData?.days) ? tripData.days : [];
  const lastDayId = tripDays.length > 0 ? tripDays[tripDays.length - 1]?.id || 'day3' : 'day3';
  const isLastDay = dayId === lastDayId;
  const dayIsoDate = resolveDayIsoDate(day, state, tripData);
  const offsetMin = clampOffsetMinutes(state?.dayTimeOffsets?.[dayId] || 0);
  const defaultAllSpots = getDayAllSpots(day, state);
  const orderedSpots = getOrderedDaySpots(day, state);
  const hasActiveCheckoutSpot = orderedSpots.some(
    (s) => s && (s.id === 'd3-checkout' || s.flexTime === 'checkout') && !state?.skippedSpotIds?.includes(s.id),
  );
  const firstBaseSpotMin = Number.isFinite(checkoutTry?.startMin)
    ? checkoutTry.startMin
    : defaultAllSpots.length > 0
      ? parseTimeToMinutes(defaultAllSpots[0].time)
      : null;
  // 체크아웃 날 아침: 체크아웃 마감과 시각이 정해진 다음 일정에 늦는 만큼 시작을 앞당겨 다시 계산한다.
  let flexStartMin = null;
  let lateMin = 0;
  let maxEffectivePullMin = Infinity;
  let anchorSeen = !orderedSpots.some((s) => s.flexTime === 'checkout');
  const isCustomOrder = Boolean(Array.isArray(state?.daySpotOrders?.[dayId]) && state.daySpotOrders[dayId].length > 0);
  const travelerCount = clampTravelerCount(state?.settings?.travelerCount, 3);
  const rawSpotIndexById = new Map(
    (Array.isArray(day?.spots) ? day.spots : []).map((rawSpot, rawIdx) => [rawSpot.id, rawIdx]),
  );

  const resolvedSpots = [];
  let prevActive = null;
  let segmentDirty = false;
  // 소요 시간만 바뀐 구간. 직접 시각을 정한 일정은 당기지 않고 겹칠 때만 민다.
  let durationDirty = false;

  for (let idx = 0; idx < orderedSpots.length; idx += 1) {
    const spot = orderedSpots[idx];
    const isOrderChangedHere = !defaultAllSpots[idx] || defaultAllSpots[idx].id !== spot.id;
    const rawIdx = rawSpotIndexById.get(spot.id);
    const prevRawIdx = prevActive ? rawSpotIndexById.get(prevActive.id) : undefined;
    const omittedBetweenInRaw =
      prevActive &&
      rawIdx !== undefined &&
      prevRawIdx !== undefined &&
      rawIdx - prevRawIdx > 1;
    const droppedLeadingRawSpot = !prevActive && rawIdx !== undefined && rawIdx > 0;
    if (isOrderChangedHere || omittedBetweenInRaw || droppedLeadingRawSpot || spot._bookingZoneChanged) {
      segmentDirty = true;
    }

    const c = extractSpotContent(spot, state, tripData);
    const completed = Boolean(state?.completedSpotIds?.includes(spot.id));
    const skipped = Boolean(state?.skippedSpotIds?.includes(spot.id));
    const isFixedTime = Boolean(spot.isFixedTime);
    const baseMin = parseTimeToMinutes(spot.time);

    if (skipped) {
      segmentDirty = true;
      resolvedSpots.push(
        resolveSpotView(spot, state, dayId, tripData, {
          autoMin: baseMin,
          prevZone: prevActive?.zone || null,
          dayIsoDate,
        }),
      );
      continue;
    }

    const origin =
      !prevActive && day?.originZone && spot.requiresBooking !== 'accommodation' && !spot.travelLeg
        ? { id: 'origin', zone: day.originZone }
        : null;
    const prevZone = prevActive?.zone || origin?.zone || null;
    const isDoorToDoor =
      prevActive?.travelLeg === 'arrival' && prevActive.transitMode === 'taxi' && spot.id === 'd1-checkin';
    const prevRawSpot = prevRawIdx !== undefined ? day?.spots?.[prevRawIdx] : null;
    const currRawSpot = rawIdx !== undefined ? day?.spots?.[rawIdx] : null;
    const prevZoneMatchesPreset =
      !prevActive ||
      (!prevActive.bookingZoneChanged &&
        !prevActive.customOrPlanBZoneChanged &&
        (!prevRawSpot?.zone || prevActive.zone === (prevRawSpot.travelEndZone || prevRawSpot.zone)));
    const currZoneMatchesPreset =
      !spot._bookingZoneChanged && (!currRawSpot?.zone || c.activeZone === currRawSpot.zone);
    // 미리 적어 둔 이동수단은 원래 앞 일정에서 올 때(권역 변경 없을 때)만 맞다. 다른 일정·숙소가 바뀌면 권역 기준으로 다시 만든다.
    const isPresetLeg =
      Boolean(spot.travelLeg) ||
      (!prevActive && !origin) ||
      (rawIdx !== undefined && prevRawIdx !== undefined && rawIdx - prevRawIdx === 1 && prevZoneMatchesPreset && currZoneMatchesPreset);
    const isBusArrival =
      prevActive?.travelLeg === 'arrival' && prevActive.transitMode === 'bus' && spot.id === 'd1-checkin' && isPresetLeg;
    const rawTransitOptions = isDoorToDoor ? [] : getSpotTransitOptions(
      Number(day?.legBufferMin) > 0 && !isPresetLeg ? { ...spot, transitOptions: [] } : spot,
      prevZone,
      c.activeZone,
      travelerCount,
    );
    const transitOptions = isBusArrival ? adaptCheckinOptionsForBus(rawTransitOptions) : rawTransitOptions;
    const selectedTransitId = state?.transitSelections?.[spot.id] || null;
    const defaultTransit = transitOptions[0] || null;
    const activeTransit =
      (selectedTransitId && transitOptions.find((opt) => opt.id === selectedTransitId)) || defaultTransit;
    const isCustomTransit = Boolean(activeTransit && defaultTransit && activeTransit.id !== defaultTransit.id);
    const transitDeltaMin = isCustomTransit ? activeTransit.durationMin - defaultTransit.durationMin : 0;
    const leg = resolvePlannedLeg(day, spot, prevActive, activeTransit);
    const viewLeg = leg || resolvePlannedLeg(day, spot, origin, activeTransit);
    const travelMark = {
      travelLeg: spot.travelLeg || null,
      transitMode: activeTransit?.mode || null,
      transit: activeTransit,
      endZone: spot.travelEndZone || null,
    };

    if (completed) {
      const actualCompletedAt = sanitizeCompletedAtMinutes(state?.spotCompletedAt?.[spot.id]);
      const completedAutoMin =
        actualCompletedAt !== null
          ? actualCompletedAt
          : baseMin !== null
            ? baseMin
            : prevActive && prevActive.autoMin !== null
              ? roundMinutesTo5(prevActive.autoMin + prevActive.durationMin + 15)
              : 12 * 60;
      const view = resolveSpotView(spot, state, dayId, tripData, {
        autoMin: completedAutoMin,
        prevZone,
        completedAtMin: actualCompletedAt,
        dayIsoDate,
        transitOptions,
      });
      resolvedSpots.push(view);
      prevActive = {
        id: spot.id,
        name: c.activeName,
        autoMin: completedAutoMin,
        durationMin: actualCompletedAt !== null ? 0 : view.durationMin,
        ...travelMark,
        zone: travelMark.endZone || c.activeZone,
        isFixedTime,
        flexTime: spot.flexTime || '',
        bookingZoneChanged: Boolean(spot._bookingZoneChanged),
        hadPrevActive: Boolean(prevActive),
        customOrPlanBZoneChanged: Boolean((c.isPlanBApplied || c.isCustomEdited) && c.activeZone !== (spot.zone || '')),
        resolvedIndex: resolvedSpots.length - 1,
      };
      segmentDirty = actualCompletedAt !== null;
      durationDirty = false;
      continue;
    }

    if (!anchorSeen && prevActive && prevActive.autoMin !== null && baseMin !== null) {
      const arriveMin =
        prevActive.autoMin + prevActive.durationMin + (leg ? leg.min : estimateZoneTransit(prevActive.zone, c.activeZone).minutes);
      if (spot.flexTime === 'checkout' && !spot._userTime) lateMin = Math.max(lateMin, arriveMin - spot.latestMin);
      else if (isFixedTime || spot._userTime) lateMin = Math.max(lateMin, arriveMin - baseMin);
    }
    if (isFixedTime || spot._userTime) anchorSeen = true;

    if (isFixedTime) {
      let nextTransit = spot.transitFromPrev;
      const zoneChanged = c.activeZone !== (spot.zone || '');
      if (
        (leg || segmentDirty || durationDirty || zoneChanged || (isCustomTransit && !spot.transitCostIncludedInSpot)) &&
        prevActive &&
        prevActive.autoMin !== null &&
        baseMin !== null
      ) {
        const useSelectedIncoming = isCustomTransit && !spot.transitCostIncludedInSpot && activeTransit;
        const transit = estimateZoneTransit(prevActive.zone, c.activeZone);
        const legMinutes = leg ? leg.min : useSelectedIncoming ? activeTransit.durationMin : transit.minutes;
        const prevResolved = resolvedSpots[prevActive.resolvedIndex];
        const prevStartMin =
          prevResolved && Number(prevResolved.spotOffsetMin || 0) > 0 && Number.isFinite(prevResolved.effectiveMin)
            ? prevResolved.effectiveMin
            : prevActive.autoMin;
        const projectedArrival = prevStartMin + prevActive.durationMin + legMinutes;
        if (projectedArrival > baseMin) {
          if (prevResolved) {
            prevResolved.warnings.push({
              spotId: prevActive.id,
              spotName: prevActive.name,
              type: 'fixed-anchor-conflict',
              severity: 'danger',
              label: '고정 일정 시간 충돌',
              detail: `${c.activeName} (${spot.time}) 전 도착 예상 ${formatMinutesToTime(projectedArrival)}`,
            });
            prevResolved.conflictLevel = 'danger';
          }
        }
        if (leg) {
          nextTransit = `${prevActive.name} → ${formatLegText(leg)}`;
        } else {
          nextTransit = useSelectedIncoming
            ? formatTransitSummary(activeTransit)
            : `${prevActive.name} → ${transit.text} (자동 재연결)`;
        }
      }
      if (spot.transitCostIncludedInSpot && isCustomTransit && activeTransit) {
        nextTransit = formatTransitSummary(activeTransit);
      }

      const fromHotel = Boolean(viewLeg && !leg);
      const isHotelDeparture = isHotelDepartureSpot({ dayId, spot, prevActive, fromHotel });
      const isCheckoutSpot = spot.id === 'd3-checkout' || spot.flexTime === 'checkout';
      const isFinalDayHotelDeparture = Boolean(
        isHotelDeparture && (isCheckoutSpot || (isLastDay && !hasActiveCheckoutSpot)),
      );
      const view = resolveSpotView(spot, state, dayId, tripData, {
        autoMin: baseMin,
        transitFromPrev: nextTransit,
        prevZone,
        dayIsoDate,
        transitOptions,
        leg: viewLeg,
        fromHotel,
        isHotelDeparture,
        isFinalDayHotelDeparture,
      });
      resolvedSpots.push(view);
      prevActive = {
        id: spot.id,
        name: c.activeName,
        autoMin: baseMin,
        durationMin: view.durationMin,
        ...travelMark,
        zone: travelMark.endZone || c.activeZone,
        isFixedTime: true,
        flexTime: spot.flexTime || '',
        bookingZoneChanged: Boolean(spot._bookingZoneChanged),
        hadPrevActive: Boolean(prevActive),
        customOrPlanBZoneChanged: Boolean((c.isPlanBApplied || c.isCustomEdited) && c.activeZone !== (spot.zone || '')),
        resolvedIndex: resolvedSpots.length - 1,
      };
      segmentDirty =
        c.changedSchedule ||
        Boolean(spot._bookingZoneChanged) ||
        Boolean(spot._bookingTimeChanged) ||
        Boolean(spot._userTime) ||
        (Boolean(spot.transitCostIncludedInSpot) && transitDeltaMin !== 0) ||
        isOrderChangedHere;
      durationDirty = getSpotDuration(state, spot.id) !== null;
      continue;
    }

    let autoMin = baseMin;
    let nextTransit = spot.transitFromPrev || (spot.isCustomAdded ? '직접 추가한 일정' : '');

    const isFlex = Boolean(spot.flexTime) && !spot._userTime;
    if (isFlex && prevActive && prevActive.autoMin !== null) {
      // 앞 일정을 마치고 닿는 대로 한다. 체크인은 가능 시각 전이면 기다린다.
      const transit = estimateZoneTransit(prevActive.zone, c.activeZone);
      const legMinutes = leg ? leg.min : isCustomTransit && activeTransit ? activeTransit.durationMin : transit.minutes;
      const arriveMin = prevActive.autoMin + prevActive.durationMin + legMinutes;
      const projected = Math.ceil(arriveMin / 5) * 5;
      autoMin = spot.flexTime === 'checkin' ? Math.max(spot.notBeforeMin, projected) : projected;
      nextTransit =
        isCustomTransit && activeTransit ? formatTransitSummary(activeTransit) : segmentDirty ? `${prevActive.name} → ${transit.text} (자동 재연결)` : nextTransit;
    } else if (isFlex) {
      autoMin = spot.flexTime === 'checkout' && Number.isFinite(checkoutTry?.startMin) ? checkoutTry.startMin : baseMin;
    } else if (baseMin === null) {
      if (prevActive && prevActive.autoMin !== null) {
        const transit = estimateZoneTransit(prevActive.zone, c.activeZone);
        const legMinutes = leg
          ? leg.min
          : isCustomTransit && activeTransit
            ? activeTransit.durationMin
            : transit.minutes;
        const projected = prevActive.autoMin + prevActive.durationMin + legMinutes;
        autoMin = leg ? Math.ceil(projected / 5) * 5 : roundMinutesTo5(projected);
        if (leg && spot.notBeforeMin !== undefined && !spot._userTime) autoMin = Math.max(autoMin, spot.notBeforeMin);
        nextTransit =
          isCustomTransit && activeTransit
            ? formatTransitSummary(activeTransit)
            : `${prevActive.name} → ${transit.text} (자동 배치)`;
      } else {
        const fallbackMin = firstBaseSpotMin !== null ? firstBaseSpotMin : 12 * 60;
        autoMin =
          isCustomTransit && activeTransit ? roundMinutesTo5(fallbackMin + transitDeltaMin) : fallbackMin;
        nextTransit =
          isCustomTransit && activeTransit
            ? formatTransitSummary(activeTransit)
            : '직접 추가한 일정';
      }
    } else if (segmentDirty || (durationDirty && !spot.isCustomAdded && !spot._userTime)) {
      if (prevActive && prevActive.autoMin !== null) {
        const transit = estimateZoneTransit(prevActive.zone, c.activeZone);
        const legMinutes = leg
          ? leg.min
          : isCustomTransit && activeTransit
            ? activeTransit.durationMin
            : transit.minutes;
        const projected = prevActive.autoMin + prevActive.durationMin + legMinutes;
        autoMin = leg ? Math.ceil(projected / 5) * 5 : roundMinutesTo5(projected);
        if (leg && spot.notBeforeMin !== undefined && !spot._userTime) autoMin = Math.max(autoMin, spot.notBeforeMin);
        const spotBh = sanitizeBusinessHours(c.activePlanB?.businessHours || spot.businessHours);
        const openMin = spotBh && !spotBh.is24Hours ? parseTimeToMinutes(spotBh.open) : null;
        if (openMin !== null && baseMin !== null && baseMin >= openMin) {
          if (!anchorSeen && flexStartMin !== null && !spot._userTime) {
            maxEffectivePullMin = Math.min(maxEffectivePullMin, Math.max(0, autoMin - openMin));
          }
          if (autoMin < openMin) {
            autoMin = openMin;
          }
        }
        nextTransit =
          isCustomTransit && activeTransit
            ? formatTransitSummary(activeTransit)
            : `${prevActive.name} → ${transit.text} (자동 재연결)`;
      } else {
        const anchorStartMin = firstBaseSpotMin !== null ? firstBaseSpotMin : baseMin;
        if (isCustomTransit && activeTransit) {
          autoMin = roundMinutesTo5(anchorStartMin + transitDeltaMin);
          nextTransit = formatTransitSummary(activeTransit);
        } else {
          autoMin = anchorStartMin;
          nextTransit = isOrderChangedHere ? '오늘 첫 일정 · 순서 변경됨' : '오늘 첫 일정 · 숙소에서 출발';
        }
      }
    } else if ((leg || durationDirty) && prevActive && prevActive.autoMin !== null) {
      // 앞 일정 소요/이동에 맞춰 밀되, 사용자가 직접 정한 시각(_userTime)은 아래에서 그대로 유지하고 충돌 경고를 띄운다.
      const projected = Math.ceil((prevActive.autoMin + prevActive.durationMin + (leg ? leg.min : estimateZoneTransit(prevActive.zone, c.activeZone).minutes)) / 5) * 5;
      const spotBh = sanitizeBusinessHours(c.activePlanB?.businessHours || spot.businessHours);
      const openMin = spotBh && !spotBh.is24Hours ? parseTimeToMinutes(spotBh.open) : null;
      if (openMin !== null && baseMin !== null && baseMin >= openMin && !anchorSeen && flexStartMin !== null && !spot._userTime) {
        maxEffectivePullMin = Math.min(maxEffectivePullMin, Math.max(0, projected - openMin));
      }
      autoMin = Math.max(baseMin, projected);
      if (autoMin !== baseMin && !spot._userTime) durationDirty = true;
    } else if (isCustomTransit && activeTransit) {
      autoMin = roundMinutesTo5(baseMin + transitDeltaMin);
      nextTransit = formatTransitSummary(activeTransit);
    }

    if (!prevActive && viewLeg && !leg) {
      const accNameText = String(state?.accommodation?.name || '');
      const hasStaleHotelName =
        typeof nextTransit === 'string' && nextTransit.includes('헨나 호텔') && !accNameText.includes('헨나');
      if (origin && (origin.zone !== 'shinsaibashi-horie' || hasStaleHotelName)) {
        nextTransit = `숙소 → ${formatLegText(viewLeg)}`;
      }
    }

    // 사용자가 직접 정한 시각(_userTime)은 그대로 유지하고, 앞 일정에서 올 수 없을 때는 앞 일정에 충돌 경고를 표시한다.
    if (spot._userTime && baseMin !== null) {
      if (prevActive && prevActive.autoMin !== null) {
        const transit = estimateZoneTransit(prevActive.zone, c.activeZone);
        const legMinutes = leg ? leg.min : isCustomTransit && activeTransit ? activeTransit.durationMin : transit.minutes;
        const prevResolved = resolvedSpots[prevActive.resolvedIndex];
        const prevStartMin =
          prevResolved && Number(prevResolved.spotOffsetMin || 0) > 0 && Number.isFinite(prevResolved.effectiveMin)
            ? prevResolved.effectiveMin
            : prevActive.autoMin;
        const projectedArrival = prevStartMin + prevActive.durationMin + legMinutes;
        if (projectedArrival > baseMin && prevResolved) {
          prevResolved.warnings.push({
            spotId: prevActive.id,
            spotName: prevActive.name,
            type: 'user-time-conflict',
            severity: 'danger',
            label: '다음 일정 시각 충돌',
            detail: `${c.activeName} (${formatMinutesToTime(baseMin)}) 전 도착 예상 ${formatMinutesToTime(projectedArrival)}`,
          });
          prevResolved.conflictLevel = 'danger';
        }
      }
      autoMin = baseMin;
    }
    if (spot.flexTime === 'checkin' && !spot._userTime && Number.isFinite(spot.notBeforeMin)) {
      autoMin = Math.max(autoMin, spot.notBeforeMin);
    }
    if (!anchorSeen && !prevActive) flexStartMin = autoMin;
    if (leg) nextTransit = `${prevActive.name} → ${formatLegText(leg)}`;

    const fromHotel = Boolean(viewLeg && !leg);
    const isHotelDeparture = isHotelDepartureSpot({ dayId, spot, prevActive, fromHotel });
    const isCheckoutSpot = spot.id === 'd3-checkout' || spot.flexTime === 'checkout';
    const isFinalDayHotelDeparture = Boolean(
      isHotelDeparture && (isCheckoutSpot || (isLastDay && !hasActiveCheckoutSpot)),
    );
    const view = resolveSpotView(spot, state, dayId, tripData, {
      autoMin,
      transitFromPrev: nextTransit,
      prevZone,
      dayIsoDate,
      transitOptions,
      leg: viewLeg,
      fromHotel,
      isHotelDeparture,
      isFinalDayHotelDeparture,
    });
    // 공항에서 바로 숙소로 가면 여유를 뺀 숙소 도착 시각을 공항·숙소 카드에 함께 보여 준다.
    const airportView = leg && prevActive.travelLeg === 'arrival' && spot.id === 'd1-checkin' ? resolvedSpots[prevActive.resolvedIndex] : null;
    if (airportView?.travelSteps.length > 0 && !airportView.completed && Number.isFinite(airportView.effectiveMin)) {
      const hotelMin = airportView.effectiveMin + prevActive.durationMin + leg.rideMin;
      if (leg.rideMin > 0) {
        airportView.travelSteps = [
          ...airportView.travelSteps,
          {
            time: formatMinutesToTime(hotelMin),
            label: `숙소 도착 예상 (${leg.label} ${leg.rideMin}분 · ${activeTransit?.detail || ''})`,
          },
        ];
        view.legSummary = `${formatMinutesToTime(hotelMin - leg.rideMin)} 출발 · ${formatLegText(leg)}`;
      }
      const spareMin = view.effectiveMin - hotelMin;
      view.travelSteps = [
        ...airportView.travelSteps.slice(leg.rideMin > 0 ? -3 : -1),
        ...(spareMin > 0 ? [{ time: view.effectiveTime, label: `체크인 시작 (여유 ${spareMin}분)` }] : []),
      ];
    }
    resolvedSpots.push(view);

    if (
      c.changedSchedule ||
      spot._bookingZoneChanged ||
      spot._bookingTimeChanged ||
      transitDeltaMin !== 0 ||
      spot._userTime ||
      (spot.flexTime === 'checkout' && !spot._userTime && Number.isFinite(checkoutTry?.startMin) && baseMin !== null && autoMin < baseMin)
    ) {
      segmentDirty = true;
    }
    if (getSpotDuration(state, spot.id) !== null) durationDirty = true;
    prevActive = {
      id: spot.id,
      name: c.activeName,
      autoMin,
      durationMin: view.durationMin,
      ...travelMark,
      zone: travelMark.endZone || c.activeZone,
      isFixedTime: false,
      flexTime: spot.flexTime || '',
      bookingZoneChanged: Boolean(spot._bookingZoneChanged),
      hadPrevActive: Boolean(prevActive),
      customOrPlanBZoneChanged: Boolean((c.isPlanBApplied || c.isCustomEdited) && c.activeZone !== (spot.zone || '')),
      resolvedIndex: resolvedSpots.length - 1,
    };
  }

  const effectivePull = Math.min(lateMin, maxEffectivePullMin);
  if (effectivePull > 0 && flexStartMin !== null && (checkoutTry?.tries || 0) < 3) {
    const startMin = Math.max(0, Math.floor((flexStartMin - effectivePull) / 5) * 5);
    if (startMin < flexStartMin && (checkoutTry?.prevLateMin === undefined || lateMin < checkoutTry.prevLateMin)) {
      return evaluateDaySchedule(day, state, tripData, {
        startMin,
        tries: (checkoutTry?.tries || 0) + 1,
        prevLateMin: lateMin,
      });
    }
  }

  const warnings = [];
  let shiftedCount = 0;
  for (const r of resolvedSpots) {
    if (!r.completed && !r.skipped) {
      shiftedCount += 1;
    }
    for (const w of r.warnings) {
      warnings.push(w);
    }
  }

  return {
    dayId,
    dayIsoDate,
    offsetMin,
    offsetLabel: formatOffsetLabel(offsetMin),
    hasSpotTimeShifts: resolvedSpots.some((r) => !r.completed && !r.skipped && Number(r.spotOffsetMin || 0) !== 0),
    shiftedCount,
    isCustomOrder,
    spots: resolvedSpots,
    warnings,
    hasAirportConflict: warnings.some((w) => w.type === 'airport-exceeded'),
    hasCloseConflict: warnings.some((w) => w.type === 'close-exceeded' || w.type === 'close-soon'),
    hasAnchorConflict: warnings.some((w) => w.type === 'fixed-anchor-conflict'),
    hasHolidayConflict: warnings.some((w) => w.type === 'closed-day'),
    hasBreakConflict: warnings.some((w) => w.type === 'break-time'),
    hasBeforeOpenConflict: warnings.some((w) => w.type === 'before-open'),
    dangerCount: warnings.filter((w) => w.severity === 'danger').length,
    warnCount: warnings.filter((w) => w.severity === 'warn').length,
  };
}

export function formatTimeDeltaBadge(deltaMin) {
  if (!Number.isFinite(deltaMin)) return '';
  const rounded = Math.round(deltaMin);
  if (rounded === 0) return '';
  if (rounded < 0) {
    return `-${Math.abs(rounded)}분 당겨짐`;
  }
  return `+${rounded}분 밀림`;
}

export function computeScheduleTimeDiffs(prevEval, nextEval) {
  const prevSpots = Array.isArray(prevEval?.spots) ? prevEval.spots : [];
  const nextSpots = Array.isArray(nextEval?.spots) ? nextEval.spots : [];
  if (!prevSpots.length || !nextSpots.length) return {};

  const prevById = new Map();
  for (const spot of prevSpots) {
    if (spot && spot.id) {
      prevById.set(spot.id, spot);
    }
  }

  const getEffectiveMin = (spot) => {
    if (Number.isFinite(spot?.effectiveMin)) return spot.effectiveMin;
    return parseTimeToMinutes(spot?.effectiveTime ?? spot?.time);
  };

  const diffs = {};
  for (const nextSpot of nextSpots) {
    if (!nextSpot || !nextSpot.id) continue;
    if (nextSpot.completed || nextSpot.skipped) continue;
    const prevSpot = prevById.get(nextSpot.id);
    if (!prevSpot || prevSpot.completed || prevSpot.skipped) continue;

    const prevMin = getEffectiveMin(prevSpot);
    const nextMin = getEffectiveMin(nextSpot);
    if (!Number.isFinite(prevMin) || !Number.isFinite(nextMin)) continue;

    const deltaMin = Math.round(nextMin - prevMin);
    if (deltaMin === 0) continue;

    diffs[nextSpot.id] = {
      deltaMin,
      direction: deltaMin < 0 ? 'pulled' : 'pushed',
      label: formatTimeDeltaBadge(deltaMin),
    };
  }

  return diffs;
}

export function resolveAutoActiveDayId(tripData, state = null, nowMs = Date.now()) {
  const effectiveTrip = state ? resolveEffectiveTripData(tripData, state) : tripData;
  const days = Array.isArray(effectiveTrip?.days) ? effectiveTrip.days : [];
  if (days.length === 0) return state?.activeDayId || 'day1';

  const rawMs = nowMs instanceof Date ? nowMs.getTime() : Number(nowMs);
  const safeNowMs = Number.isFinite(rawMs) ? rawMs : Date.now();
  const jst = getJstTimeParts(safeNowMs);

  const datedDays = days
    .map((day, idx) => {
      if (!day) return null;
      const rawDays = Array.isArray(tripData?.days) ? tripData.days : [];
      const rawDay = rawDays.find((d) => d && d.id === day.id) || rawDays[idx];
      const isoDate = isIsoDateString(day.isoDate)
        ? day.isoDate.trim()
        : resolveDayIsoDate(day, state, effectiveTrip) ||
          (isIsoDateString(rawDay?.isoDate) ? rawDay.isoDate.trim() : '');
      return isIsoDateString(isoDate) ? { day: { ...day, isoDate }, isoDate } : null;
    })
    .filter(Boolean);

  if (datedDays.length === 0) {
    return state?.activeDayId || days[0]?.id || 'day1';
  }

  const matchedIdx = datedDays.findIndex((entry) => entry.isoDate === jst.isoDate);
  if (matchedIdx >= 0) {
    if (matchedIdx > 0 && jst.totalMinutes < 300) {
      const prevEntry = datedDays[matchedIdx - 1];
      const prevEvaluated = evaluateDaySchedule(prevEntry.day, state, effectiveTrip);
      const hasActiveOvernightSpot = (prevEvaluated?.spots || []).some((sp) => {
        if (!sp || sp.completed || sp.skipped) return false;
        const effMin = Number.isFinite(sp.effectiveMin) ? sp.effectiveMin : resolveSpotEffectiveMinutes(sp);
        if (!Number.isFinite(effMin) || effMin < 1440) return false;
        const targetMs = getSpotTargetTimestampMs(prevEntry.day, effMin);
        const durMs = Math.max(30, Number(sp.durationMin) || 60) * 60000;
        return targetMs !== null && safeNowMs < targetMs + durMs;
      });
      if (hasActiveOvernightSpot) {
        return prevEntry.day.id;
      }
    }
    return datedDays[matchedIdx].day.id;
  }

  if (jst.isoDate < datedDays[0].isoDate) {
    return datedDays[0].day.id;
  }
  if (jst.isoDate > datedDays[datedDays.length - 1].isoDate) {
    return datedDays[datedDays.length - 1].day.id;
  }

  let fallback = datedDays[0];
  for (const entry of datedDays) {
    if (entry.isoDate <= jst.isoDate) {
      fallback = entry;
    }
  }
  return fallback.day.id;
}

export function getNowSpot(tripData, state, options = null) {
  const days = Array.isArray(tripData?.days) ? tripData.days : [];
  const manualSpotId = typeof state?.manualNowSpotId === 'string' && state.manualNowSpotId.trim() ? state.manualNowSpotId.trim() : null;

  if (manualSpotId) {
    for (const day of days) {
      const ordered = getOrderedDaySpots(day, state);
      const idx = ordered.findIndex((s) => s && s.id === manualSpotId);
      if (idx === -1) continue;
      const evaluated = evaluateDaySchedule(day, state, tripData);
      const spot = ordered[idx];
      const resolved = evaluated.spots[idx];
      if (resolved && !resolved.completed && !resolved.skipped) {
        return {
          dayId: day.id,
          dayShortLabel: day.shortLabel,
          dayDateLabel: day.dateLabel,
          dayTitle: day.title,
          spot,
          resolved,
          isManualNow: true,
        };
      }
      break;
    }
  }

  if (options && options.nowMs !== undefined && options.nowMs !== null) {
    const rawNow = options.nowMs instanceof Date ? options.nowMs.getTime() : Number(options.nowMs);
    if (Number.isFinite(rawNow) && days.length > 0) {
      const jst = getJstTimeParts(rawNow);
      const effectiveTrip = resolveEffectiveTripData(tripData, state);
      const effectiveDays = Array.isArray(effectiveTrip?.days) ? effectiveTrip.days : days;
      const autoDayId = resolveAutoActiveDayId(tripData, state, rawNow);
      const autoIdx = effectiveDays.findIndex((d) => d && d.id === autoDayId);

      if (autoIdx >= 0) {
        const autoDay = effectiveDays[autoIdx];
        const rawAutoDay = days.find((d) => d && d.id === autoDay.id) || days[autoIdx];
        const autoIso = isIsoDateString(autoDay?.isoDate)
          ? autoDay.isoDate.trim()
          : resolveDayIsoDate(autoDay, state, effectiveTrip) ||
            (isIsoDateString(rawAutoDay?.isoDate) ? rawAutoDay.isoDate.trim() : '');
        const datedAutoDay = isIsoDateString(autoIso) ? { ...autoDay, isoDate: autoIso } : autoDay;

        if (isIsoDateString(autoIso) && autoIso < jst.isoDate) {
          const orderedAuto = getOrderedDaySpots(autoDay, state);
          const evaluatedAuto = evaluateDaySchedule(datedAutoDay, state, effectiveTrip);
          for (let idx = 0; idx < orderedAuto.length; idx += 1) {
            const spot = orderedAuto[idx];
            const resolved = evaluatedAuto.spots[idx];
            if (!resolved || resolved.completed || resolved.skipped) continue;
            const effMin = Number.isFinite(resolved.effectiveMin)
              ? resolved.effectiveMin
              : resolveSpotEffectiveMinutes(resolved);
            if (!Number.isFinite(effMin) || effMin < 1440) continue;
            const targetMs = getSpotTargetTimestampMs(datedAutoDay, effMin);
            const durMs = Math.max(30, Number(resolved.durationMin) || 60) * 60000;
            if (targetMs !== null && rawNow < targetMs + durMs) {
              return {
                dayId: autoDay.id,
                dayShortLabel: autoDay.shortLabel,
                dayDateLabel: autoDay.dateLabel,
                dayTitle: autoDay.title,
                spot,
                resolved,
                isManualNow: false,
              };
            }
          }
        }

        const searchOrder = [
          ...effectiveDays.slice(autoIdx),
          ...effectiveDays.slice(0, autoIdx),
        ];
        for (const day of searchOrder) {
          if (!day) continue;
          const ordered = getOrderedDaySpots(day, state);
          const evaluated = evaluateDaySchedule(day, state, effectiveTrip);
          for (let idx = 0; idx < ordered.length; idx += 1) {
            const spot = ordered[idx];
            const resolved = evaluated.spots[idx];
            if (resolved && !resolved.completed && !resolved.skipped) {
              return {
                dayId: day.id,
                dayShortLabel: day.shortLabel,
                dayDateLabel: day.dateLabel,
                dayTitle: day.title,
                spot,
                resolved,
                isManualNow: false,
              };
            }
          }
        }
        return null;
      }
    }
  }

  for (const day of days) {
    const ordered = getOrderedDaySpots(day, state);
    const evaluated = evaluateDaySchedule(day, state, tripData);
    for (let idx = 0; idx < ordered.length; idx += 1) {
      const spot = ordered[idx];
      const resolved = evaluated.spots[idx];
      if (resolved && !resolved.completed && !resolved.skipped) {
        return {
          dayId: day.id,
          dayShortLabel: day.shortLabel,
          dayDateLabel: day.dateLabel,
          dayTitle: day.title,
          spot,
          resolved,
          isManualNow: false,
        };
      }
    }
  }
  return null;
}


/** 현재 NOW 스팟 바로 다음에 예정된 미완료·미건너뜀 스팟 정보를 반환한다. */
export function getNextSpotAfterNow(tripData, state, nowInfo) {
  if (!nowInfo || !nowInfo.resolved) return null;
  const days = Array.isArray(tripData?.days) ? tripData.days : [];
  const startDayIdx = days.findIndex((d) => d && d.id === nowInfo.dayId);
  if (startDayIdx === -1) return null;

  for (let dIdx = startDayIdx; dIdx < days.length; dIdx += 1) {
    const day = days[dIdx];
    if (!day) continue;
    const evaluated = evaluateDaySchedule(day, state, tripData);
    const spots = Array.isArray(evaluated?.spots) ? evaluated.spots : [];
    const currentIdx = dIdx === startDayIdx ? spots.findIndex((s) => s && s.id === nowInfo.resolved.id) : -1;
    const fromIdx = dIdx === startDayIdx ? (currentIdx >= 0 ? currentIdx + 1 : 0) : 0;

    for (let sIdx = fromIdx; sIdx < spots.length; sIdx += 1) {
      const sp = spots[sIdx];
      if (!sp || sp.completed || sp.skipped) continue;
      return {
        dayId: day.id,
        dayShortLabel: day.shortLabel || '',
        dayDateLabel: day.dateLabel || '',
        isSameDay: dIdx === startDayIdx,
        spotId: sp.id,
        name: sp.name || '',
        effectiveTime: sp.effectiveTime || sp.time || '',
        area: sp.area || '',
        transitFromPrev: sp.transitFromPrev || '',
        resolved: sp,
      };
    }
  }
  return null;
}


export function getDayExecutionSummary(day, state, tripData = null) {
  if (!day || typeof day !== 'object') {
    return {
      dayId: '',
      totalSpots: 0,
      activeTotal: 0,
      completedCount: 0,
      skippedCount: 0,
      remainingCount: 0,
      progressPercent: 0,
      isDayComplete: false,
      currentSpotOrder: null,
      currentSpotId: null,
      currentSpotName: '',
    };
  }
  const evaluated = evaluateDaySchedule(day, state, tripData);
  const spots = Array.isArray(evaluated?.spots) ? evaluated.spots : [];
  const totalSpots = spots.length;
  const skippedCount = spots.filter((s) => s.skipped).length;
  const activeSpots = spots.filter((s) => !s.skipped);
  const activeTotal = activeSpots.length;
  const completedCount = activeSpots.filter((s) => s.completed).length;
  const remainingCount = Math.max(0, activeTotal - completedCount);
  const progressPercent =
    activeTotal > 0 ? Math.round((completedCount / activeTotal) * 100) : totalSpots > 0 ? 100 : 0;
  const isDayComplete = totalSpots > 0 && remainingCount === 0;

  const manualSpotId =
    typeof state?.manualNowSpotId === 'string' && state.manualNowSpotId.trim()
      ? state.manualNowSpotId.trim()
      : null;
  const manualIdx = manualSpotId ? activeSpots.findIndex((s) => s.id === manualSpotId && !s.completed) : -1;
  const nextIdx = manualIdx >= 0 ? manualIdx : activeSpots.findIndex((s) => !s.completed);
  const currentSpot = nextIdx >= 0 ? activeSpots[nextIdx] : null;

  return {
    dayId: day.id || '',
    totalSpots,
    activeTotal,
    completedCount,
    skippedCount,
    remainingCount,
    progressPercent,
    isDayComplete,
    currentSpotOrder: nextIdx >= 0 ? nextIdx + 1 : null,
    currentSpotId: currentSpot ? currentSpot.id : null,
    currentSpotName: currentSpot ? currentSpot.name : '',
  };
}

export function partitionDaySpotsByStatus(evaluatedSpots) {
  const list = Array.isArray(evaluatedSpots) ? evaluatedSpots : [];
  const pastSpots = [];
  const activeSpots = [];
  let completedCount = 0;
  let skippedCount = 0;

  for (const s of list) {
    if (s && (s.completed || s.skipped)) {
      pastSpots.push(s);
      if (s.completed) completedCount += 1;
      else if (s.skipped) skippedCount += 1;
    } else if (s) {
      activeSpots.push(s);
    }
  }

  return {
    pastSpots,
    activeSpots,
    pastCount: pastSpots.length,
    completedCount,
    skippedCount,
    activeCount: activeSpots.length,
  };
}

export function filterDaySpotsForRemainingView(evaluatedSpots, { hideCompleted = false } = {}) {
  const partition = partitionDaySpotsByStatus(evaluatedSpots);
  const hide = Boolean(hideCompleted);
  return {
    hideCompleted: hide,
    visibleSpots: partition.activeSpots,
    activeSpots: partition.activeSpots,
    pastSpots: partition.pastSpots,
    activeCount: partition.activeCount,
    completedCount: partition.completedCount,
    skippedCount: partition.skippedCount,
    pastCount: partition.pastCount,
    hiddenCount: hide ? partition.pastCount : 0,
    showPastSection: !hide && partition.pastCount > 0,
  };
}

export function filterAllDaysRemainingSpots(tripData, state, { hideCompleted = false } = {}) {
  const safeData = tripData || {};
  const days = Array.isArray(safeData.days) ? safeData.days : [];
  const hide = Boolean(hideCompleted);
  let totalSpots = 0;
  let totalCompleted = 0;
  let totalSkipped = 0;
  let totalRemaining = 0;

  const dayViews = days.map((day) => {
    const dayEval = evaluateDaySchedule(day, state, safeData);
    const view = filterDaySpotsForRemainingView(dayEval.spots, { hideCompleted: hide });
    totalSpots += Array.isArray(dayEval.spots) ? dayEval.spots.length : 0;
    totalCompleted += view.completedCount;
    totalSkipped += view.skippedCount;
    totalRemaining += view.activeCount;
    return {
      dayId: day.id,
      shortLabel: day.shortLabel || day.id,
      dateLabel: day.dateLabel || '',
      ...view,
    };
  });

  return {
    hideCompleted: hide,
    totalSpots,
    totalCompleted,
    totalSkipped,
    totalRemaining,
    days: dayViews,
  };
}

export function partitionChecklistItemsByStatus(items, checkedItems = [], skippedItems = []) {
  const list = Array.isArray(items) ? items : [];
  const checkedSet =
    checkedItems instanceof Set
      ? checkedItems
      : new Set(Array.isArray(checkedItems) ? checkedItems : []);
  const skippedSet =
    skippedItems instanceof Set
      ? skippedItems
      : new Set(Array.isArray(skippedItems) ? skippedItems : []);
  const activeItems = [];
  const completedItems = [];
  const skippedList = [];

  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    if (skippedSet.has(item.id)) {
      skippedList.push(item);
    } else if (checkedSet.has(item.id)) {
      completedItems.push(item);
    } else {
      activeItems.push(item);
    }
  }

  const totalCount = activeItems.length + completedItems.length;
  const completedCount = completedItems.length;
  const activeCount = activeItems.length;
  const skippedCount = skippedList.length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : skippedCount > 0 ? 100 : 0;

  return {
    activeItems,
    completedItems,
    skippedItems: skippedList,
    totalCount,
    activeCount,
    completedCount,
    skippedCount,
    percent,
  };
}

export function computePreservedScrollY({
  prevScrollY = 0,
  prevAnchorTop = null,
  nextAnchorTop = null,
  maxScrollY = Number.POSITIVE_INFINITY,
  maxDelta = 600,
} = {}) {
  const baseY = Number.isFinite(Number(prevScrollY)) ? Math.max(0, Number(prevScrollY)) : 0;
  let targetY = baseY;
  if (
    prevAnchorTop !== null &&
    nextAnchorTop !== null &&
    Number.isFinite(Number(prevAnchorTop)) &&
    Number.isFinite(Number(nextAnchorTop))
  ) {
    const delta = Number(nextAnchorTop) - Number(prevAnchorTop);
    if (Math.abs(delta) > 1 && Math.abs(delta) <= maxDelta) {
      targetY = Math.max(0, baseY + delta);
    }
  }
  const upper = Number.isFinite(Number(maxScrollY)) ? Math.max(0, Number(maxScrollY)) : targetY;
  return Math.min(targetY, upper);
}

export function findNearestSpots(
  tripData,
  state,
  userCoords,
  { dayId = null, includeCompleted = false, limit = 3 } = {},
) {
  if (!isValidCoord(userCoords)) return [];
  const days = Array.isArray(tripData?.days) ? tripData.days : [];
  const targetDays = dayId ? days.filter((d) => d && d.id === dayId) : days;
  const maxItems = Math.max(1, Number(limit) || 3);
  const candidates = [];

  for (const day of targetDays) {
    const evaluated = evaluateDaySchedule(day, state, tripData);
    for (const resolved of evaluated.spots || []) {
      if (!resolved || resolved.skipped) continue;
      if (!includeCompleted && resolved.completed) continue;
      const coords = resolved.coords || getSpotCoords(resolved, tripData);
      const distanceMeters = calculateDistanceMeters(userCoords, coords);
      if (distanceMeters === null || !Number.isFinite(distanceMeters) || distanceMeters < 0) continue;
      const isFarFromLocalArea = distanceMeters > LOCAL_DISTANCE_MAX_METERS;
      candidates.push({
        dayId: day.id,
        dayShortLabel: day.shortLabel || day.id,
        spotId: resolved.id,
        name: resolved.name,
        effectiveTime: resolved.effectiveTime || '',
        distanceMeters,
        isFarFromLocalArea,
        walkMinutes: isFarFromLocalArea ? null : Math.max(1, Math.round(distanceMeters / 80)),
        distanceLabel: formatDistanceLabel(distanceMeters),
        mapQuery: resolved.mapQuery,
        mapUrl: buildGoogleMapsUrl(resolved.mapQuery, isFarFromLocalArea ? null : userCoords),
      });
    }
  }

  candidates.sort((a, b) => a.distanceMeters - b.distanceMeters);
  return candidates.slice(0, maxItems);
}

export function detectArrivedSpot(
  tripData,
  state,
  userCoords,
  { radiusMeters = 120, maxAccuracyMeters = 250, accuracyMeters = null, dayId = null, excludedSpotIds = [] } = {},
) {
  if (!isValidCoord(userCoords)) return null;
  if (accuracyMeters !== null && accuracyMeters !== undefined) {
    const acc = Number(accuracyMeters);
    if (!Number.isFinite(acc) || acc < 0 || acc > maxAccuracyMeters) return null;
  }
  const maxRadius = Number(radiusMeters) > 0 ? Number(radiusMeters) : 120;
  const excludedSet = new Set(Array.isArray(excludedSpotIds) ? excludedSpotIds : Array.from(excludedSpotIds || []));
  const days = Array.isArray(tripData?.days) ? tripData.days : [];
  const targetDays = dayId ? days.filter((d) => d && d.id === dayId) : days;

  let best = null;
  for (const day of targetDays) {
    const evaluated = evaluateDaySchedule(day, state, tripData);
    for (const resolved of evaluated.spots || []) {
      if (!resolved || resolved.skipped || resolved.completed) continue;
      if (excludedSet.has(resolved.id)) continue;
      const coords = resolved.coords || getSpotCoords(resolved, tripData);
      const distanceMeters = calculateDistanceMeters(userCoords, coords);
      if (distanceMeters === null || !Number.isFinite(distanceMeters) || distanceMeters < 0 || distanceMeters > maxRadius) continue;
      if (!best || distanceMeters < best.distanceMeters) {
        best = {
          dayId: day.id,
          dayShortLabel: day.shortLabel || day.id,
          spotId: resolved.id,
          name: resolved.name,
          effectiveTime: resolved.effectiveTime || '',
          distanceMeters,
          distanceLabel: formatDistanceLabel(distanceMeters),
          coords,
        };
      }
    }
  }
  return best;
}

export function getSpotTargetTimestampMs(day, effectiveMin, defaultYear = 2026) {
  if (!Number.isFinite(effectiveMin)) return null;
  let isoDate = typeof day?.isoDate === 'string' ? day.isoDate.trim() : '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    const label = typeof day?.dateLabel === 'string' ? day.dateLabel : '';
    const match = label.match(/(\d{1,2})\s*\/\s*(\d{1,2})/);
    if (!match) return null;
    const mm = String(Number(match[1])).padStart(2, '0');
    const dd = String(Number(match[2])).padStart(2, '0');
    isoDate = `${defaultYear}-${mm}-${dd}`;
  }
  const midnightMs = Date.parse(`${isoDate}T00:00:00+09:00`);
  if (!Number.isFinite(midnightMs)) return null;
  return midnightMs + Math.round(effectiveMin) * 60000;
}

export function formatCountdownLabel(diffMs) {
  if (!Number.isFinite(diffMs)) return '';
  if (diffMs === 0) return '지금 시작 시각';

  if (diffMs > 0) {
    if (diffMs <= 60000) return '곧 시작 (1분 이내)';
    const mins = Math.ceil(diffMs / 60000);
    const days = Math.floor(mins / 1440);
    const hours = Math.floor((mins % 1440) / 60);
    const remMin = mins % 60;
    if (days > 0) {
      return hours > 0 ? `${days}일 ${hours}시간 남음` : `${days}일 남음`;
    }
    if (hours > 0) {
      return remMin > 0 ? `${hours}시간 ${remMin}분 남음` : `${hours}시간 남음`;
    }
    return `${remMin}분 남음`;
  }

  const overdueMin = Math.max(1, Math.floor(Math.abs(diffMs) / 60000));
  const days = Math.floor(overdueMin / 1440);
  const hours = Math.floor((overdueMin % 1440) / 60);
  const remMin = overdueMin % 60;
  if (days > 0) {
    return hours > 0 ? `${days}일 ${hours}시간 지연 중` : `${days}일 지연 중`;
  }
  if (hours > 0) {
    return remMin > 0 ? `${hours}시간 ${remMin}분 지연 중` : `${hours}시간 지연 중`;
  }
  return `${overdueMin}분 지연 중`;
}

function resolveSpotEffectiveMinutes(resolvedSpot) {
  if (Number.isFinite(resolvedSpot?.effectiveMin)) {
    return resolvedSpot.effectiveMin;
  }
  const raw = String(resolvedSpot?.effectiveTime ?? resolvedSpot?.time ?? '').trim();
  const overnightMatch = raw.match(/^익일\s*(\d{1,2}):(\d{2})$/);
  if (overnightMatch) {
    const hours = Number(overnightMatch[1]);
    const mins = Number(overnightMatch[2]);
    if (Number.isInteger(hours) && Number.isInteger(mins) && hours >= 0 && hours < 24 && mins >= 0 && mins <= 59) {
      return (hours + 24) * 60 + mins;
    }
  }
  return parseTimeToMinutes(raw);
}

export function getSpotTimingStatus(day, resolvedSpot, nowMs = Date.now()) {
  const inactive = {
    status: 'inactive',
    isOverdue: false,
    isUrgent: false,
    diffMs: null,
    diffMinutes: null,
    targetMs: null,
    badgeLabel: '',
    countdownText: '',
  };
  if (!resolvedSpot || resolvedSpot.completed || resolvedSpot.skipped) {
    return inactive;
  }

  const effMin = resolveSpotEffectiveMinutes(resolvedSpot);
  const targetMs = getSpotTargetTimestampMs(day, effMin);
  if (targetMs === null || !Number.isFinite(nowMs)) {
    return inactive;
  }

  const diffMs = targetMs - nowMs;
  if (diffMs < 0) {
    const overdueMin = Math.max(1, Math.floor(Math.abs(diffMs) / 60000));
    return {
      status: 'overdue',
      isOverdue: true,
      isUrgent: false,
      diffMs,
      diffMinutes: -overdueMin,
      targetMs,
      badgeLabel: '지연 중',
      countdownText: formatCountdownLabel(diffMs),
    };
  }

  const remainMin = Math.ceil(diffMs / 60000);
  const isUrgent = diffMs <= 30 * 60 * 1000;
  return {
    status: isUrgent ? 'soon' : 'upcoming',
    isOverdue: false,
    isUrgent,
    diffMs,
    diffMinutes: remainMin,
    targetMs,
    badgeLabel: '',
    countdownText: formatCountdownLabel(diffMs),
  };
}

export function getNextSpotDepartureCountdown(day, resolvedSpot, nowMs = Date.now()) {
  const inactive = {
    status: 'inactive',
    mode: 'none',
    isOverdue: false,
    isUrgent: false,
    diffMs: null,
    diffMinutes: null,
    overdueMinutes: 0,
    targetMs: null,
    targetTime: '',
    suggestedDepartTime: '',
    delayBadgeLabel: '',
    countdownLabel: '',
    departureText: '',
  };
  if (!resolvedSpot || resolvedSpot.completed || resolvedSpot.skipped || !Number.isFinite(nowMs)) {
    return inactive;
  }

  const effMin = resolveSpotEffectiveMinutes(resolvedSpot);
  if (!Number.isFinite(effMin)) {
    return inactive;
  }

  const targetTime = resolvedSpot.effectiveTime || resolvedSpot.time || formatMinutesToTime(effMin);
  const transitMin = Number(resolvedSpot?.legMin ?? (resolvedSpot?.activeTransit?.durationMin || 0));
  const suggestedDepartTime =
    !resolvedSpot.travelLeg && transitMin > 0 && effMin - transitMin >= 0 ? formatMinutesToTime(effMin - transitMin) : '';

  const exactTargetMs = getSpotTargetTimestampMs(day, effMin);
  let mode = 'exact-date';
  let diffMs = null;
  if (exactTargetMs !== null) {
    diffMs = exactTargetMs - nowMs;
  } else {
    const jst = getJstTimeParts(nowMs);
    const jstNowMin = Number.isFinite(jst.totalMinutes) ? jst.totalMinutes : jst.hours * 60 + jst.minutes;
    const adjustedJstNowMin = effMin >= 1440 && jstNowMin < effMin - 1440 + 180 ? jstNowMin + 1440 : jstNowMin;
    mode = 'clock-only';
    diffMs = (effMin - adjustedJstNowMin) * 60000;
  }

  if (diffMs < 0) {
    const overdueMinutes = Math.max(1, Math.floor(Math.abs(diffMs) / 60000));
    let delayBadgeLabel = `⏰ ${overdueMinutes}분 지연`;
    if (overdueMinutes >= 1440) {
      delayBadgeLabel = `⏰ ${Math.floor(overdueMinutes / 1440)}일 지연`;
    } else if (overdueMinutes >= 60) {
      const h = Math.floor(overdueMinutes / 60);
      const m = overdueMinutes % 60;
      delayBadgeLabel = m > 0 ? `⏰ ${h}시간 ${m}분 지연` : `⏰ ${h}시간 지연`;
    }
    const countdownLabel = formatCountdownLabel(diffMs);
    return {
      status: 'overdue',
      mode,
      isOverdue: true,
      isUrgent: false,
      diffMs,
      diffMinutes: -overdueMinutes,
      overdueMinutes,
      targetMs: exactTargetMs,
      targetTime,
      suggestedDepartTime,
      delayBadgeLabel,
      countdownLabel,
      departureText: `예정 시각(${targetTime})보다 ${countdownLabel}`,
    };
  }

  if (diffMs <= 60000) {
    return {
      status: 'depart-now',
      mode,
      isOverdue: false,
      isUrgent: true,
      diffMs,
      diffMinutes: diffMs === 0 ? 0 : 1,
      overdueMinutes: 0,
      targetMs: exactTargetMs,
      targetTime,
      suggestedDepartTime,
      delayBadgeLabel: '',
      countdownLabel: '지금 출발 (1분 이내)',
      departureText: `지금 출발하세요 (목표 ${targetTime})`,
    };
  }

  const remainMin = Math.ceil(diffMs / 60000);
  const isUrgent = diffMs <= 30 * 60 * 1000;
  const countdownLabel = `출발까지 ${formatCountdownLabel(diffMs)}`;
  return {
    status: isUrgent ? 'soon' : 'upcoming',
    mode,
    isOverdue: false,
    isUrgent,
    diffMs,
    diffMinutes: remainMin,
    overdueMinutes: 0,
    targetMs: exactTargetMs,
    targetTime,
    suggestedDepartTime,
    delayBadgeLabel: '',
    countdownLabel,
    departureText: `${countdownLabel} (목표 ${targetTime})`,
  };
}

export function getUpcomingKeyDeadlines(tripData, state, nowMs = Date.now(), excludeSpotId = null) {
  const effectiveTrip = resolveEffectiveTripData(tripData, state);
  const clinicLabel = hasConfiguredClinic(state)
    ? `🏥 ${state.clinicBooking.name.trim() || '예약 병원'}`
    : '🏥 예약 병원';
  const milestones = [
    { spotId: 'd2-clinic', label: clinicLabel },
    { spotId: 'd3-airport-move', label: '✈️ 공항 출발' },
  ];
  const days = Array.isArray(effectiveTrip?.days) ? effectiveTrip.days : [];
  const evalByDay = new Map();
  const result = [];

  for (const milestone of milestones) {
    if (milestone.spotId === excludeSpotId) continue;
    for (const day of days) {
      const daySpots = getDayAllSpots(day, state);
      if (!daySpots.some((s) => s.id === milestone.spotId)) continue;
      let evaluated = evalByDay.get(day.id);
      if (!evaluated) {
        evaluated = evaluateDaySchedule(day, state, effectiveTrip);
        evalByDay.set(day.id, evaluated);
      }
      const resolved = evaluated.spots.find((s) => s.id === milestone.spotId);
      if (!resolved || resolved.completed || resolved.skipped) break;
      result.push({
        spotId: milestone.spotId,
        dayId: day.id,
        dayShortLabel: day.shortLabel,
        dayDateLabel: day.dateLabel,
        label: milestone.label,
        timeLabel: resolved.effectiveTime,
        timing: getSpotTimingStatus(day, resolved, nowMs),
      });
      break;
    }
  }

  return result;
}

export function parseDayQueryParam(search, days = null) {
  if (typeof search !== 'string' || !search.trim()) return null;
  const cleanSearch = search.trim().startsWith('?') ? search.trim().slice(1) : search.trim();
  if (!cleanSearch) return null;

  let rawDay = '';
  try {
    const params = new URLSearchParams(cleanSearch);
    rawDay = (params.get('day') || '').trim();
  } catch {
    return null;
  }
  if (!rawDay) return null;

  const dayList =
    Array.isArray(days) && days.length > 0 ? days : [{ id: 'day1' }, { id: 'day2' }, { id: 'day3' }];

  if (/^\d+$/.test(rawDay)) {
    const idx = Number(rawDay);
    if (Number.isInteger(idx) && idx >= 1 && idx <= dayList.length) {
      return dayList[idx - 1].id || null;
    }
    return null;
  }

  const lower = rawDay.toLowerCase();
  const matched = dayList.find((d) => typeof d?.id === 'string' && d.id.toLowerCase() === lower);
  return matched ? matched.id : null;
}

export function calculateTaxFreeShopping({ amountJpy = 0, taxRate = 10, exchangeRate = 9.2 } = {}) {
  const rate = Number(taxRate) === 8 ? 8 : 10;
  const fx = sanitizeExchangeRate(exchangeRate, 9.2);
  const parsedAmount = Number(amountJpy);
  const taxIncludedJpy = Number.isFinite(parsedAmount) && parsedAmount > 0 ? Math.round(parsedAmount) : 0;

  const taxExcludedJpy = taxIncludedJpy > 0 ? Math.round((taxIncludedJpy * 100) / (100 + rate)) : 0;
  const taxAmountJpy = Math.max(0, taxIncludedJpy - taxExcludedJpy);
  const thresholdExcludedJpy = 5000;
  const thresholdIncludedJpy = Math.round((thresholdExcludedJpy * (100 + rate)) / 100);
  const isEligible = taxIncludedJpy >= thresholdIncludedJpy;
  const shortfallJpy = isEligible ? 0 : Math.max(0, thresholdIncludedJpy - taxIncludedJpy);
  const savedTaxJpy = isEligible ? taxAmountJpy : 0;
  const payableJpy = isEligible ? taxExcludedJpy : taxIncludedJpy;

  return {
    taxRate: rate,
    exchangeRate: fx,
    taxIncludedJpy,
    taxIncludedKrw: Math.round(taxIncludedJpy * fx),
    taxExcludedJpy,
    taxExcludedKrw: Math.round(taxExcludedJpy * fx),
    taxAmountJpy,
    taxAmountKrw: Math.round(taxAmountJpy * fx),
    thresholdExcludedJpy,
    thresholdIncludedJpy,
    isEligible,
    shortfallJpy,
    shortfallKrw: Math.round(shortfallJpy * fx),
    savedTaxJpy,
    savedTaxKrw: Math.round(savedTaxJpy * fx),
    payableJpy,
    payableKrw: Math.round(payableJpy * fx),
  };
}

export const TAX_FREE_THRESHOLD_EXCLUDED_JPY = 5000;
export const TAX_FREE_DEFAULT_RATE_PERCENT = 10;
export const TAX_FREE_QUICK_PRESETS = Object.freeze([
  Object.freeze({ id: 'coin-pas', name: '동전파스', amountJpy: 798, isConsumable: true }),
  Object.freeze({ id: 'senka-whip', name: '센카 퍼펙트휩', amountJpy: 498, isConsumable: true }),
  Object.freeze({ id: 'cabagin', name: '카베진 알파', amountJpy: 1980, isConsumable: true }),
  Object.freeze({ id: 'kyusoku', name: '휴족시간', amountJpy: 698, isConsumable: true }),
  Object.freeze({ id: 'ichiran-kit', name: '이치란 밀키트', amountJpy: 2160, isConsumable: true }),
  Object.freeze({ id: 'donki-goods', name: '잡화·의류', amountJpy: 2500, isConsumable: false }),
]);

export function normalizeTaxFreeBasketItem(raw, index = 0) {
  const safeIndex = Math.max(0, Math.round(Number(index || 0)));
  const rawId = typeof raw?.id === 'string' ? raw.id.trim() : '';
  const id = rawId || `tf-item-${safeIndex + 1}`;
  const rawName = typeof raw?.name === 'string' ? raw.name.replace(/\s+/g, ' ').trim() : '';
  const name = rawName ? rawName.slice(0, 48) : '쇼핑 품목';
  const parsedAmount = Number(raw?.amountJpy);
  const amountJpy =
    Number.isFinite(parsedAmount) && parsedAmount > 0
      ? Math.min(5000000, Math.max(1, Math.round(parsedAmount)))
      : 0;
  const parsedQty = Number(raw?.qty);
  const qty = Number.isFinite(parsedQty) && parsedQty >= 1 ? Math.min(99, Math.round(parsedQty)) : 1;
  const isConsumable = raw?.isConsumable !== false;
  return {
    id,
    name,
    amountJpy,
    qty,
    lineTotalJpy: amountJpy * qty,
    isConsumable,
  };
}

export function computeTaxFreeBasketSummary(
  items = [],
  { exchangeRate = 9.2, taxRate = TAX_FREE_DEFAULT_RATE_PERCENT, priceMode = 'tax-included' } = {},
) {
  const safeRate = sanitizeExchangeRate(exchangeRate, 9.2);
  const safeTaxRate = Number(taxRate) === 8 ? 8 : TAX_FREE_DEFAULT_RATE_PERCENT;
  const safePriceMode = priceMode === 'tax-excluded' ? 'tax-excluded' : 'tax-included';
  const normalizedItems = (Array.isArray(items) ? items : [])
    .map((item, idx) => normalizeTaxFreeBasketItem(item, idx))
    .filter((item) => item.amountJpy > 0);

  let rawTotalJpy = 0;
  let totalQty = 0;
  let consumableQty = 0;
  let generalQty = 0;
  let consumableTotalJpy = 0;
  let generalTotalJpy = 0;

  for (const item of normalizedItems) {
    rawTotalJpy += item.lineTotalJpy;
    totalQty += item.qty;
    if (item.isConsumable) {
      consumableQty += item.qty;
      consumableTotalJpy += item.lineTotalJpy;
    } else {
      generalQty += item.qty;
      generalTotalJpy += item.lineTotalJpy;
    }
  }

  const thresholdExcludedJpy = TAX_FREE_THRESHOLD_EXCLUDED_JPY;
  const thresholdIncludedJpy = Math.round((thresholdExcludedJpy * (100 + safeTaxRate)) / 100);

  let totalExcludedJpy = 0;
  let totalIncludedJpy = 0;
  if (rawTotalJpy > 0) {
    if (safePriceMode === 'tax-excluded') {
      totalExcludedJpy = rawTotalJpy;
      totalIncludedJpy = Math.round((totalExcludedJpy * (100 + safeTaxRate)) / 100);
    } else {
      totalIncludedJpy = rawTotalJpy;
      totalExcludedJpy = Math.floor((totalIncludedJpy * 100) / (100 + safeTaxRate));
    }
  }

  const gaugePercent =
    totalExcludedJpy > 0
      ? Math.max(0, Math.min(100, Math.round((totalExcludedJpy / thresholdExcludedJpy) * 100)))
      : 0;
  const isEligible = totalExcludedJpy >= thresholdExcludedJpy;
  const shortfallExcludedJpy = Math.max(0, thresholdExcludedJpy - totalExcludedJpy);
  const shortfallIncludedJpy = isEligible ? 0 : Math.max(0, thresholdIncludedJpy - totalIncludedJpy);
  const potentialRefundJpy = Math.max(0, totalIncludedJpy - totalExcludedJpy);
  const potentialRefundKrw = Math.round(potentialRefundJpy * safeRate);
  const estimatedRefundJpy = isEligible ? potentialRefundJpy : 0;
  const estimatedRefundKrw = Math.round(estimatedRefundJpy * safeRate);
  const netPayableJpy = isEligible ? totalExcludedJpy : totalIncludedJpy;
  const netPayableKrw = Math.round(netPayableJpy * safeRate);

  const hasConsumables = consumableQty > 0;
  const hasGeneral = generalQty > 0;
  const hasMixedTypes = hasConsumables && hasGeneral;
  const sealWarningLevel = hasMixedTypes ? 'mixed' : hasConsumables ? 'consumable' : 'general';

  let sealWarningTitle = '🛂 면세 수령·출국 체크리스트';
  if (hasMixedTypes) {
    sealWarningTitle = '⚠️ 일반품 + 소모품 합산 밀봉 주의';
  } else if (hasConsumables) {
    sealWarningTitle = '🔒 소모품(화장품·간식·의약품) 밀봉 필수 안내';
  } else if (hasGeneral) {
    sealWarningTitle = '🧳 일반 물품(의류·잡화·가전) 면세 안내';
  }

  const sealWarningLines = [];
  if (hasMixedTypes) {
    sealWarningLines.push(
      '일반품과 소모품을 한 번에 합산 면세하면 일반품까지 함께 밀봉되어 출국 전 사용할 수 없습니다(필요 시 별도 계산 권장).',
    );
  }
  if (hasConsumables || !hasGeneral) {
    sealWarningLines.push(
      '소모품(과자·화장품·의약품) 전용 면세 밀봉 봉투는 일본 체류 중 절대 개봉 금지입니다(개봉 시 출국장 소비세 추징 대상).',
    );
    sealWarningLines.push(
      '100ml 초과 액체·젤·크림류(스킨·헤어오일 등)를 면세로 산 경우 밀봉된 채 반드시 위탁 수하물로 부쳐야 합니다.',
    );
  } else {
    sealWarningLines.push(
      '일반 물품만 단독 면세 결제한 경우 일본 내에서 바로 착용·사용 가능하며, 출국 시 여권과 함께 반출해야 합니다.',
    );
    sealWarningLines.push(
      '단, 소모품(간식·화장품·의약품)을 1개라도 함께 면세 계산하면 전체가 밀봉되니 결제 전 분리 여부를 확인하세요.',
    );
  }
  sealWarningLines.push('면세 카운터 결제 시 실물 여권 원본 제시가 필수입니다(사본·사진 불가).');

  return {
    items: normalizedItems,
    itemCount: normalizedItems.length,
    totalQty,
    taxRate: safeTaxRate,
    priceMode: safePriceMode,
    exchangeRate: safeRate,
    thresholdExcludedJpy,
    thresholdIncludedJpy,
    totalIncludedJpy,
    totalIncludedKrw: Math.round(totalIncludedJpy * safeRate),
    totalExcludedJpy,
    totalExcludedKrw: Math.round(totalExcludedJpy * safeRate),
    gaugePercent,
    isEligible,
    shortfallExcludedJpy,
    shortfallIncludedJpy,
    potentialRefundJpy,
    potentialRefundKrw,
    estimatedRefundJpy,
    estimatedRefundKrw,
    netPayableJpy,
    netPayableKrw,
    consumableQty,
    generalQty,
    consumableTotalJpy,
    generalTotalJpy,
    hasConsumables,
    hasGeneral,
    hasMixedTypes,
    sealWarningLevel,
    sealWarningTitle,
    sealWarningLines,
  };
}

export function isShoppingExpenseCategory(category) {
  return /(쇼핑|기념품|면세|shopping|donki|드럭)/i.test(String(category || '').trim());
}

export function evaluateShoppingTaxFreeExpense({ category = '', amountJpy = 0, taxRate = 10, exchangeRate = 9.2 } = {}) {
  const isShopping = isShoppingExpenseCategory(category);
  const parsed = Number(amountJpy);
  const cleanAmount = Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 0;
  const fx = sanitizeExchangeRate(exchangeRate, 9.2);
  const rate = Number(taxRate) === 8 ? 8 : 10;
  const isEligible = isShopping && cleanAmount >= 5000;
  const estimatedRefundJpy = isEligible ? Math.max(0, Math.round(cleanAmount - cleanAmount / (1 + rate / 100))) : 0;
  const estimatedRefundKrw = Math.round(estimatedRefundJpy * fx);
  const remainingToThresholdJpy = isShopping && cleanAmount > 0 && cleanAmount < 5000 ? 5000 - cleanAmount : 0;
  return {
    isShopping,
    amountJpy: cleanAmount,
    isEligible,
    badgeLabel: isEligible ? '🛂 면세(Tax-Free) 대상 · 여권 제시' : '',
    estimatedRefundJpy,
    estimatedRefundKrw,
    remainingToThresholdJpy,
  };
}

export function computeBudgetTaxFreeSummary(state, tripData = null) {
  const rate = sanitizeExchangeRate(state?.settings?.exchangeRate, 9.2);
  let eligibleCount = 0;
  let eligibleTotalJpy = 0;
  let shoppingTotalJpy = 0;

  for (const item of state?.extraExpenses || []) {
    if (!item || !isShoppingExpenseCategory(item.category)) continue;
    const rawAmt = Number(item.amountJpy || 0);
    const amt = Number.isFinite(rawAmt) ? Math.max(0, Math.round(rawAmt)) : 0;
    if (amt <= 0) continue;
    shoppingTotalJpy += amt;
    if (amt >= 5000) {
      eligibleCount += 1;
      eligibleTotalJpy += amt;
    }
  }

  const spotExpenses = state?.spotExpenses && typeof state.spotExpenses === 'object' ? state.spotExpenses : {};
  const checkedSpotIds = new Set();
  for (const day of tripData?.days || []) {
    const spots = getOrderedDaySpots(day, state);
    for (const spot of spots) {
      if (!spot || !spot.id || checkedSpotIds.has(spot.id)) continue;
      checkedSpotIds.add(spot.id);
      const isShopSpot = spot.category === '쇼핑' || spot.spotType === 'shopping' || isShoppingExpenseCategory(spot.category);
      if (!isShopSpot) continue;
      const rawAmt = Number(spotExpenses[spot.id] || 0);
      const amt = Number.isFinite(rawAmt) ? Math.max(0, Math.round(rawAmt)) : 0;
      if (amt <= 0) continue;
      shoppingTotalJpy += amt;
      if (amt >= 5000) {
        eligibleCount += 1;
        eligibleTotalJpy += amt;
      }
    }
  }

  const shoppingList = Array.isArray(state?.shoppingItems) ? state.shoppingItems : [];
  const purchasedItems = shoppingList.filter((it) => it && it.purchased);
  const purchasedSummary = computeShoppingTaxFreeSummary(purchasedItems, rate);
  const shoppingListEligibleJpy = purchasedSummary.taxFree?.isEligible ? purchasedSummary.totalJpy : 0;

  const estimatedRefundJpy = Math.max(0, Math.round(eligibleTotalJpy - eligibleTotalJpy / 1.1));
  return {
    eligibleCount,
    eligibleTotalJpy,
    eligibleTotalKrw: Math.round(eligibleTotalJpy * rate),
    estimatedRefundJpy,
    estimatedRefundKrw: Math.round(estimatedRefundJpy * rate),
    shoppingTotalJpy,
    shoppingListEligibleJpy,
    thresholdJpy: 5000,
  };
}

export function setActiveDay(state, dayId) {
  if (!dayId || state.activeDayId === dayId) return state;
  return { ...state, activeDayId: dayId };
}

export function getAdjacentDayId(days, currentDayId, dir = 'next') {
  const list = Array.isArray(days) ? days : [];
  if (list.length === 0) return null;
  const idx = list.findIndex((d) => d && d.id === currentDayId);
  if (idx === -1) return null;
  const step = dir === 'prev' || dir === -1 ? -1 : 1;
  const nextIdx = idx + step;
  if (nextIdx < 0 || nextIdx >= list.length) return null;
  return list[nextIdx]?.id || null;
}

export function shiftDayTimeOffset(state, dayId, deltaMin) {
  if (!dayId || !Number.isFinite(Number(deltaMin))) return state;
  const currentOffsets = state?.dayTimeOffsets || {};
  const prev = Number(currentOffsets[dayId] || 0);
  const next = clampOffsetMinutes(prev + Number(deltaMin));
  return {
    ...state,
    dayTimeOffsets: {
      day1: 0,
      day2: 0,
      day3: 0,
      ...currentOffsets,
      [dayId]: next,
    },
  };
}

export function resetDayTimeOffset(state, dayId, day = null) {
  if (!dayId) return state;
  const currentOffsets = state?.dayTimeOffsets || {};
  let nextSpotTimeOffsets = state?.spotTimeOffsets;
  if (day && state?.spotTimeOffsets && typeof state.spotTimeOffsets === 'object') {
    const cloned = { ...state.spotTimeOffsets };
    let removed = false;
    for (const spot of getDayAllSpots(day, state)) {
      if (spot?.id && spot.id in cloned) {
        delete cloned[spot.id];
        removed = true;
      }
    }
    if (removed) {
      nextSpotTimeOffsets = cloned;
    }
  }
  return {
    ...state,
    dayTimeOffsets: {
      day1: 0,
      day2: 0,
      day3: 0,
      ...currentOffsets,
      [dayId]: 0,
    },
    ...(nextSpotTimeOffsets !== undefined ? { spotTimeOffsets: nextSpotTimeOffsets } : {}),
  };
}

export function getAfterSpotShiftSummary(day, state, anchorSpotId) {
  const orderedSpots = day ? getOrderedDaySpots(day, state) : [];
  const cleanAnchor = typeof anchorSpotId === 'string' ? anchorSpotId.trim() : '';
  const anchorIdx = cleanAnchor ? orderedSpots.findIndex((s) => s && s.id === cleanAnchor) : -1;
  const completedSet = new Set(Array.isArray(state?.completedSpotIds) ? state.completedSpotIds : []);
  const skippedSet = new Set(Array.isArray(state?.skippedSpotIds) ? state.skippedSpotIds : []);

  const targetSpots =
    anchorIdx >= 0
      ? orderedSpots
          .slice(anchorIdx + 1)
          .filter((s) => s && s.id && !completedSet.has(s.id) && !skippedSet.has(s.id) && !s.isFixedTime)
      : [];

  const offsets = targetSpots.map((s) => clampOffsetMinutes(state?.spotTimeOffsets?.[s.id] || 0));
  const currentOffsetMin = offsets.length > 0 ? offsets[0] : 0;
  const hasShift = offsets.some((v) => v !== 0);

  return {
    anchorSpotId: cleanAnchor,
    targetSpotIds: targetSpots.map((s) => s.id),
    affectedCount: targetSpots.length,
    currentOffsetMin,
    offsetLabel: formatOffsetLabel(currentOffsetMin),
    hasShift,
  };
}

export function shiftScheduleAfterSpot(state, day, anchorSpotId, deltaMin = 30) {
  const delta = Number(deltaMin);
  if (!day || !anchorSpotId || !Number.isFinite(delta) || delta === 0) return state;
  const summary = getAfterSpotShiftSummary(day, state, anchorSpotId);
  if (summary.targetSpotIds.length === 0) return state;

  const nextSpotTimeOffsets = {
    ...(state?.spotTimeOffsets && typeof state.spotTimeOffsets === 'object' ? state.spotTimeOffsets : {}),
  };
  for (const id of summary.targetSpotIds) {
    const prevVal = Number(nextSpotTimeOffsets[id] || 0);
    const nextVal = clampOffsetMinutes(prevVal + delta);
    if (nextVal === 0) {
      delete nextSpotTimeOffsets[id];
    } else {
      nextSpotTimeOffsets[id] = nextVal;
    }
  }

  return {
    ...state,
    spotTimeOffsets: nextSpotTimeOffsets,
  };
}

export function resetScheduleAfterSpot(state, day, anchorSpotId) {
  if (!day || !anchorSpotId || !state?.spotTimeOffsets || typeof state.spotTimeOffsets !== 'object') {
    return state;
  }
  const orderedSpots = getOrderedDaySpots(day, state);
  const cleanAnchor = typeof anchorSpotId === 'string' ? anchorSpotId.trim() : '';
  const anchorIdx = cleanAnchor ? orderedSpots.findIndex((s) => s && s.id === cleanAnchor) : -1;
  if (anchorIdx < 0) return state;

  const nextSpotTimeOffsets = { ...state.spotTimeOffsets };
  let removed = false;
  for (const s of orderedSpots.slice(anchorIdx + 1)) {
    if (s?.id && s.id in nextSpotTimeOffsets) {
      delete nextSpotTimeOffsets[s.id];
      removed = true;
    }
  }
  if (!removed) return state;

  return {
    ...state,
    spotTimeOffsets: nextSpotTimeOffsets,
  };
}

export function setActiveTab(state, tabId) {
  if (!VALID_TABS.has(tabId) || state.activeTab === tabId) return state;
  return { ...state, activeTab: tabId };
}

export function setCoursePreset(state) {
  return {
    ...state,
    coursePreset: DEFAULT_COURSE_PRESET,
    onboardingDone: true,
    activeDayId: 'day1',
  };
}

export function completeOnboarding(state) {
  return {
    ...state,
    coursePreset: DEFAULT_COURSE_PRESET,
    onboardingDone: true,
  };
}

export function setManualNowSpot(state, spotId) {
  const cleanId = typeof spotId === 'string' ? spotId.trim() : '';
  if (!cleanId) return state;
  return {
    ...state,
    manualNowSpotId: cleanId,
    completedSpotIds: (state.completedSpotIds || []).filter((id) => id !== cleanId),
    skippedSpotIds: (state.skippedSpotIds || []).filter((id) => id !== cleanId),
  };
}

export function clearManualNowSpot(state) {
  if (!state?.manualNowSpotId) return state;
  return {
    ...state,
    manualNowSpotId: null,
  };
}

function detectMovedSpotIds(prevOrder, normalized) {
  const moved = new Set();
  if (!Array.isArray(prevOrder) || !Array.isArray(normalized) || prevOrder.length !== normalized.length) {
    return moved;
  }
  const n = prevOrder.length;
  let firstDiff = -1;
  for (let i = 0; i < n; i += 1) {
    if (prevOrder[i] !== normalized[i]) {
      firstDiff = i;
      break;
    }
  }
  if (firstDiff === -1) return moved;

  // 단일 아이템 드래그(위/아래 이동)인지 먼저 판별
  const candidateUp = normalized[firstDiff];
  const upFromIdx = prevOrder.indexOf(candidateUp);
  if (upFromIdx !== -1) {
    const simUp = [...prevOrder];
    simUp.splice(upFromIdx, 1);
    simUp.splice(firstDiff, 0, candidateUp);
    if (simUp.every((id, idx) => id === normalized[idx])) {
      moved.add(candidateUp);
      return moved;
    }
  }

  const candidateDown = prevOrder[firstDiff];
  const downToIdx = normalized.indexOf(candidateDown);
  if (downToIdx !== -1) {
    const simDown = [...prevOrder];
    simDown.splice(firstDiff, 1);
    simDown.splice(downToIdx, 0, candidateDown);
    if (simDown.every((id, idx) => id === normalized[idx])) {
      moved.add(candidateDown);
      return moved;
    }
  }

  // 복합 재배치인 경우 LCS에 포함되지 않은 ID를 이동 대상으로 간주
  const dp = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      dp[i][j] =
        prevOrder[i] === normalized[j]
          ? 1 + dp[i + 1][j + 1]
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const common = new Set();
  let i = 0;
  let j = 0;
  while (i < n && j < n) {
    if (prevOrder[i] === normalized[j]) {
      common.add(prevOrder[i]);
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i += 1;
    } else {
      j += 1;
    }
  }
  for (const id of normalized) {
    if (!common.has(id)) moved.add(id);
  }
  return moved;
}

export function reorderDaySpots(state, dayId, orderedSpotIds, daySpots = null, options = {}) {
  if (!dayId || !Array.isArray(orderedSpotIds)) return state;
  const validIds = Array.isArray(daySpots) ? new Set(daySpots.map((s) => s?.id).filter(Boolean)) : null;

  const normalized = [];
  const seen = new Set();
  for (const id of orderedSpotIds) {
    if (typeof id !== 'string') continue;
    const clean = id.trim();
    if (!clean || seen.has(clean)) continue;
    if (validIds && !validIds.has(clean)) continue;
    seen.add(clean);
    normalized.push(clean);
  }

  if (Array.isArray(daySpots)) {
    for (const s of daySpots) {
      if (s && s.id && !seen.has(s.id)) {
        seen.add(s.id);
        normalized.push(s.id);
      }
    }
  }

  const spotById = new Map();
  if (Array.isArray(daySpots)) {
    for (const s of daySpots) {
      if (s && s.id) spotById.set(s.id, s);
    }
  }

  const existingDayOrder = Array.isArray(state.daySpotOrders?.[dayId]) ? state.daySpotOrders[dayId] : null;
  let prevOrder = [];
  if (existingDayOrder && existingDayOrder.length > 0) {
    const prevSeen = new Set();
    for (const id of existingDayOrder) {
      if (typeof id !== 'string' || prevSeen.has(id)) continue;
      if (validIds && !validIds.has(id)) continue;
      prevSeen.add(id);
      prevOrder.push(id);
    }
    if (Array.isArray(daySpots)) {
      for (const s of daySpots) {
        if (s && s.id && !prevSeen.has(s.id)) {
          prevSeen.add(s.id);
          prevOrder.push(s.id);
        }
      }
    }
  } else if (Array.isArray(daySpots)) {
    prevOrder = daySpots.map((s) => s?.id).filter(Boolean);
  }

  const explicitMovedId =
    typeof options?.movedSpotId === 'string' && options.movedSpotId.trim() ? options.movedSpotId.trim() : '';
  const movedIds = explicitMovedId ? new Set([explicitMovedId]) : detectMovedSpotIds(prevOrder, normalized);

  let visitTimesChanged = false;
  let timeOffsetsChanged = false;
  let customListChanged = false;
  const nextVisitTimes = { ...(state.spotVisitTimes || {}) };
  const nextTimeOffsets = { ...(state.spotTimeOffsets || {}) };
  const nextCustomDayList = Array.isArray(state.customAddedSpots?.[dayId])
    ? state.customAddedSpots[dayId].map((item) => (item ? { ...item } : item))
    : null;

  const getCustomIdx = (spotId) =>
    nextCustomDayList ? nextCustomDayList.findIndex((item) => item && item.id === spotId) : -1;

  const getManualTime = (spotId) => {
    const visit = normalizeOptionalSpotTime(nextVisitTimes[spotId]);
    if (visit) return visit;
    const cIdx = getCustomIdx(spotId);
    if (cIdx !== -1) {
      const customTime = normalizeOptionalSpotTime(nextCustomDayList[cIdx].time);
      if (customTime) return customTime;
    }
    return '';
  };

  const clearManualTime = (spotId) => {
    const spot = spotById.get(spotId);
    if (spot?.isFixedTime) return false;
    let changed = false;
    if (Object.prototype.hasOwnProperty.call(nextVisitTimes, spotId)) {
      delete nextVisitTimes[spotId];
      visitTimesChanged = true;
      changed = true;
    }
    if (Object.prototype.hasOwnProperty.call(nextTimeOffsets, spotId)) {
      delete nextTimeOffsets[spotId];
      timeOffsetsChanged = true;
      changed = true;
    }
    const cIdx = getCustomIdx(spotId);
    if (cIdx !== -1 && normalizeOptionalSpotTime(nextCustomDayList[cIdx].time)) {
      nextCustomDayList[cIdx] = { ...nextCustomDayList[cIdx], time: '' };
      customListChanged = true;
      changed = true;
    }
    return changed;
  };

  const assignStartTime = (spotId, timeStr) => {
    const spot = spotById.get(spotId);
    if (!timeStr || spot?.isFixedTime) return;
    if (Object.prototype.hasOwnProperty.call(nextVisitTimes, spotId)) {
      delete nextVisitTimes[spotId];
      visitTimesChanged = true;
    }
    if (Object.prototype.hasOwnProperty.call(nextTimeOffsets, spotId)) {
      delete nextTimeOffsets[spotId];
      timeOffsetsChanged = true;
    }
    const cIdx = getCustomIdx(spotId);
    if (cIdx !== -1) {
      if (nextCustomDayList[cIdx].time !== timeStr) {
        nextCustomDayList[cIdx] = { ...nextCustomDayList[cIdx], time: timeStr };
        customListChanged = true;
      }
    } else if (nextVisitTimes[spotId] !== timeStr) {
      nextVisitTimes[spotId] = timeStr;
      visitTimesChanged = true;
    }
  };

  // 커스텀 일정만 있는 날에서 맨 앞 일정이 바뀌면 기존 첫 일정의 시작 시각을 승계
  const hasNonCustomTimedSpot =
    Array.isArray(daySpots) &&
    daySpots.some((s) => s && !s.isCustomAdded && (s.isFixedTime || Boolean(normalizeOptionalSpotTime(s.time))));
  const prevFirstId = prevOrder[0] || '';
  const newFirstId = normalized[0] || '';
  const prevFirstSpot = spotById.get(prevFirstId);
  const newFirstSpot = spotById.get(newFirstId);
  let inheritedFirstTime = '';
  if (
    !hasNonCustomTimedSpot &&
    prevFirstId &&
    newFirstId &&
    prevFirstId !== newFirstId &&
    movedIds.has(newFirstId) &&
    prevFirstSpot?.isCustomAdded &&
    !prevFirstSpot?.isFixedTime &&
    newFirstSpot?.isCustomAdded &&
    !newFirstSpot?.isFixedTime
  ) {
    inheritedFirstTime = getManualTime(prevFirstId);
  }

  for (const movedId of movedIds) {
    clearManualTime(movedId);
  }

  if (inheritedFirstTime) {
    clearManualTime(prevFirstId);
    assignStartTime(newFirstId, inheritedFirstTime);
  }

  const buildCandidateState = () => {
    const nextOrders = { ...(state.daySpotOrders || {}) };
    if (normalized.length === 0) {
      delete nextOrders[dayId];
    } else {
      nextOrders[dayId] = normalized;
    }
    const candidate = {
      ...state,
      daySpotOrders: nextOrders,
    };
    if (visitTimesChanged) candidate.spotVisitTimes = nextVisitTimes;
    if (timeOffsetsChanged) candidate.spotTimeOffsets = nextTimeOffsets;
    if (customListChanged && nextCustomDayList) {
      candidate.customAddedSpots = {
        ...(state.customAddedSpots || {}),
        [dayId]: nextCustomDayList,
      };
    }
    return candidate;
  };

  let candidateState = buildCandidateState();

  // 순서 변경으로 뒤따르는 고정 아님(_userTime) 스팟이 앞 일정과 충돌하면 연쇄 해제해 자동 재계산
  if (options?.day && normalized.length > 0) {
    for (let pass = 0; pass < normalized.length; pass += 1) {
      const evaluated = evaluateDaySchedule(options.day, candidateState, options.tripData || null);
      const spots = Array.isArray(evaluated?.spots) ? evaluated.spots : [];
      let clearedAny = false;
      for (let i = 0; i < spots.length; i += 1) {
        const hasUserConflict =
          Array.isArray(spots[i]?.warnings) && spots[i].warnings.some((w) => w?.type === 'user-time-conflict');
        if (!hasUserConflict) continue;
        for (let j = i + 1; j < spots.length; j += 1) {
          if (spots[j]?.skipped) continue;
          if (!spots[j]?.isFixedTime && clearManualTime(spots[j].id)) {
            clearedAny = true;
          }
          break;
        }
        if (clearedAny) break;
      }
      if (!clearedAny) break;
      candidateState = buildCandidateState();
    }
  } else if (Array.isArray(daySpots) && normalized.length > 0) {
    let runningEndMin = null;
    let prevZone = null;
    let fallbackCleared = false;
    for (const id of normalized) {
      const spot = spotById.get(id);
      if (!spot || spot.skipped) continue;
      const transitMin = prevZone ? estimateZoneTransit(prevZone, spot.zone).minutes : 0;
      const durMin = Math.max(0, Number(getSpotDuration(candidateState, id) || spot.durationMin || 0));
      const manualStr = getManualTime(id);
      const manualMin = manualStr ? parseTimeToMinutes(manualStr) : null;
      let startMin = null;
      if (runningEndMin !== null && manualMin !== null && !spot.isFixedTime && runningEndMin + transitMin > manualMin) {
        if (clearManualTime(id)) fallbackCleared = true;
        startMin = runningEndMin + transitMin;
      } else if (manualMin !== null) {
        startMin = manualMin;
      } else if (runningEndMin !== null) {
        startMin = runningEndMin + transitMin;
      } else {
        const baseStr = normalizeOptionalSpotTime(spot.time);
        startMin = baseStr ? parseTimeToMinutes(baseStr) : null;
      }
      if (startMin !== null) {
        runningEndMin = startMin + durMin;
        prevZone = spot.zone;
      }
    }
    if (fallbackCleared) {
      candidateState = buildCandidateState();
    }
  }

  const finalOrders = { ...(candidateState.daySpotOrders || {}) };
  const compareSpots = options?.day ? getDayAllSpots(options.day, candidateState) : daySpots;
  const matchesBase =
    Array.isArray(compareSpots) &&
    compareSpots.length === normalized.length &&
    compareSpots.every((s, idx) => s && s.id === normalized[idx]);

  if (matchesBase || normalized.length === 0) {
    delete finalOrders[dayId];
  } else {
    finalOrders[dayId] = normalized;
  }

  return {
    ...candidateState,
    daySpotOrders: finalOrders,
  };
}

export function resetDaySpotOrder(state, dayId) {
  if (!dayId || !state?.daySpotOrders?.[dayId]) return state;
  const nextOrders = { ...state.daySpotOrders };
  delete nextOrders[dayId];
  return {
    ...state,
    daySpotOrders: nextOrders,
  };
}

function buildCustomSpotTypeMeta(rawType) {
  const value = typeof rawType === 'string' ? rawType.trim().toLowerCase() : '';
  if (value === 'cafe' || value === '카페') {
    return {
      spotType: 'cafe',
      category: '카페',
      costCategory: 'food',
      isFoodSpot: true,
      foodCategory: 'cafe',
      defaultSignature: '직접 추가한 카페 스팟',
    };
  }
  if (value === 'shopping' || value === '쇼핑') {
    return {
      spotType: 'shopping',
      category: '쇼핑',
      costCategory: 'other',
      isFoodSpot: false,
      foodCategory: '',
      defaultSignature: '직접 추가한 쇼핑 스팟',
    };
  }
  if (value === 'sightseeing' || value === '구경' || value === '명소' || value === '관광') {
    return {
      spotType: 'sightseeing',
      category: '구경',
      costCategory: 'other',
      isFoodSpot: false,
      foodCategory: '',
      defaultSignature: '직접 추가한 구경·명소 스팟',
    };
  }
  return {
    spotType: 'restaurant',
    category: '먹방',
    costCategory: 'food',
    isFoodSpot: true,
    foodCategory: 'other',
    defaultSignature: '직접 추가한 식당 스팟',
  };
}

function normalizeOptionalSpotTime(rawTime) {
  const trimmed = typeof rawTime === 'string' ? rawTime.trim() : '';
  if (!trimmed) return '';
  const mins = parseTimeToMinutes(trimmed);
  if (mins === null || mins < 0 || mins >= 1440) return '';
  return formatMinutesToTime(mins);
}

function normalizeCustomSpot(rawSpot, dayId, fallbackIdx = 0) {
  if (!rawSpot || typeof rawSpot !== 'object') return null;
  const name = typeof rawSpot.name === 'string' ? rawSpot.name.trim() : '';
  if (!name) return null;

  const meta = buildCustomSpotTypeMeta(rawSpot.spotType || rawSpot.category);
  const parsedDuration = Number(rawSpot.durationMin);
  const durationMin =
    Number.isFinite(parsedDuration) && parsedDuration > 0
      ? Math.max(15, Math.min(360, Math.round(parsedDuration)))
      : 45;
  const parsedEstimated = Number(rawSpot.estimatedJpy);
  const estimatedJpy =
    Number.isFinite(parsedEstimated) && parsedEstimated >= 0 ? Math.round(parsedEstimated) : 0;
  const time = normalizeOptionalSpotTime(rawSpot.time);
  const mapQuery =
    typeof rawSpot.mapQuery === 'string' && rawSpot.mapQuery.trim() ? rawSpot.mapQuery.trim() : name;
  const id =
    typeof rawSpot.id === 'string' && rawSpot.id.trim()
      ? rawSpot.id.trim()
      : `custom-${dayId || 'day1'}-restored-${fallbackIdx}`;

  const areaText = typeof rawSpot.area === 'string' && rawSpot.area.trim() ? rawSpot.area.trim() : '직접 추가';
  const rawZone = typeof rawSpot.zone === 'string' ? rawSpot.zone.trim() : '';
  const inferredZone =
    !rawZone || rawZone === 'custom'
      ? inferOptionalOsakaZone(`${name} ${areaText} ${mapQuery}`) || 'custom'
      : rawZone;

  return {
    id,
    name,
    spotType: meta.spotType,
    category: meta.category,
    costCategory: meta.costCategory,
    isFoodSpot: meta.isFoodSpot,
    foodCategory: meta.foodCategory,
    time,
    durationMin,
    estimatedJpy,
    mapQuery,
    area: areaText,
    zone: inferredZone,
    signature:
      typeof rawSpot.signature === 'string' && rawSpot.signature.trim()
        ? rawSpot.signature.trim()
        : meta.defaultSignature,
    tip:
      typeof rawSpot.tip === 'string' && rawSpot.tip.trim()
        ? rawSpot.tip.trim()
        : '일차 하단에서 직접 추가한 스팟입니다.',
    transitFromPrev: '',
    planBs: [],
    isCustomAdded: true,
    sourceRecoId: typeof rawSpot.sourceRecoId === 'string' ? rawSpot.sourceRecoId.trim() : '',
    routeGapKey: typeof rawSpot.routeGapKey === 'string' ? rawSpot.routeGapKey.trim() : '',
    routeGapMood: typeof rawSpot.routeGapMood === 'string' ? rawSpot.routeGapMood.trim() : '',
    businessHours: sanitizeBusinessHours(rawSpot.businessHours),
    media: rawSpot.media && typeof rawSpot.media === 'object' ? { ...rawSpot.media } : null,
  };
}

export function addCustomAddedSpot(
  state,
  dayId,
  {
    name,
    spotType = 'restaurant',
    time = '',
    durationMin = 45,
    estimatedJpy = 0,
    mapQuery = '',
    area = '',
    zone = '',
    signature = '',
    tip = '',
    sourceRecoId = '',
    businessHours = null,
    media = null,
  } = {},
) {
  const targetDayId = typeof dayId === 'string' ? dayId.trim() : '';
  if (!targetDayId) return state;

  const id = `custom-${targetDayId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const spot = normalizeCustomSpot(
    {
      id,
      name,
      spotType,
      time,
      durationMin,
      estimatedJpy,
      mapQuery,
      area,
      zone,
      signature,
      tip,
      sourceRecoId,
      businessHours,
      media,
    },
    targetDayId,
    0,
  );
  if (!spot) return state;

  const prevCustom =
    state?.customAddedSpots && typeof state.customAddedSpots === 'object' ? state.customAddedSpots : {};
  const prevList = Array.isArray(prevCustom[targetDayId]) ? prevCustom[targetDayId] : [];
  const nextCustom = {
    day1: [],
    day2: [],
    day3: [],
    ...prevCustom,
    [targetDayId]: [...prevList, spot],
  };

  const nextOrders = { ...(state?.daySpotOrders || {}) };
  if (Array.isArray(nextOrders[targetDayId]) && nextOrders[targetDayId].length > 0 && !spot.time) {
    nextOrders[targetDayId] = [...nextOrders[targetDayId], spot.id];
  }

  return {
    ...state,
    customAddedSpots: nextCustom,
    daySpotOrders: nextOrders,
  };
}

export function removeCustomAddedSpot(state, dayId, spotId, baseDaySpots = null) {
  const targetDayId = typeof dayId === 'string' ? dayId.trim() : '';
  const cleanId = typeof spotId === 'string' ? spotId.trim() : '';
  if (!targetDayId || !cleanId) return state;

  const prevCustom =
    state?.customAddedSpots && typeof state.customAddedSpots === 'object' ? state.customAddedSpots : {};
  const prevList = Array.isArray(prevCustom[targetDayId]) ? prevCustom[targetDayId] : [];
  const nextList = prevList.filter((item) => item && item.id !== cleanId);

  const nextOrders = { ...(state?.daySpotOrders || {}) };
  if (Array.isArray(nextOrders[targetDayId])) {
    const filteredOrder = nextOrders[targetDayId].filter((id) => id !== cleanId);
    const matchesDefaultOrder =
      Array.isArray(baseDaySpots) &&
      (() => {
        const defaultIds = [...baseDaySpots, ...nextList].map((s) => s?.id).filter(Boolean);
        return (
          defaultIds.length === filteredOrder.length &&
          defaultIds.every((id, idx) => id === filteredOrder[idx])
        );
      })();
    if (filteredOrder.length === 0 || matchesDefaultOrder) {
      delete nextOrders[targetDayId];
    } else {
      nextOrders[targetDayId] = filteredOrder;
    }
  }

  const nextSpotExpenses = { ...(state?.spotExpenses || {}) };
  delete nextSpotExpenses[cleanId];
  const nextSpotNotes = { ...(state?.spotNotes || {}) };
  delete nextSpotNotes[cleanId];
  const nextSpotReviews = { ...(state?.spotReviews || {}) };
  delete nextSpotReviews[cleanId];
  const nextPlanB = { ...(state?.planBSelections || {}) };
  delete nextPlanB[cleanId];
  const nextCustomOverrides = { ...(state?.customSpotOverrides || {}) };
  delete nextCustomOverrides[cleanId];
  const nextTransitSelections = { ...(state?.transitSelections || {}) };
  delete nextTransitSelections[cleanId];
  const nextSpotCompletedAt = { ...(state?.spotCompletedAt || {}) };
  delete nextSpotCompletedAt[cleanId];
  const nextSpotTimeOffsets = { ...(state?.spotTimeOffsets || {}) };
  delete nextSpotTimeOffsets[cleanId];
  const nextSpotDurations = { ...(state?.spotDurations || {}) };
  delete nextSpotDurations[cleanId];
  const nextFoodStamps = { ...(state?.foodStamps || {}) };
  delete nextFoodStamps[cleanId];

  return {
    ...state,
    customAddedSpots: {
      day1: [],
      day2: [],
      day3: [],
      ...prevCustom,
      [targetDayId]: nextList,
    },
    daySpotOrders: nextOrders,
    completedSpotIds: (state?.completedSpotIds || []).filter((id) => id !== cleanId),
    spotCompletedAt: nextSpotCompletedAt,
    foodStamps: nextFoodStamps,
    spotTimeOffsets: nextSpotTimeOffsets,
    spotDurations: nextSpotDurations,
    skippedSpotIds: (state?.skippedSpotIds || []).filter((id) => id !== cleanId),
    spotExpenses: nextSpotExpenses,
    spotNotes: nextSpotNotes,
    spotReviews: nextSpotReviews,
    planBSelections: nextPlanB,
    customSpotOverrides: nextCustomOverrides,
    transitSelections: nextTransitSelections,
    manualNowSpotId: state?.manualNowSpotId === cleanId ? null : state?.manualNowSpotId ?? null,
  };
}

export function formatKakaoScheduleNotice(tripData, state) {
  const days = Array.isArray(tripData?.days) ? tripData.days : [];
  const summary = computeSummary(tripData, state);
  const lines = [`[오사카 2박 3일 일정 공지] (${summary.travelerCount}인 기준)`];

  for (const day of days) {
    const dayEval = evaluateDaySchedule(day, state, tripData);
    const dayHeading = `📅 ${day.shortLabel || day.id}${day.dateLabel ? ` (${day.dateLabel})` : ''}${
      dayEval.offsetMin !== 0 ? ` · ${dayEval.offsetLabel} 조정` : ''
    }`;
    lines.push('', dayHeading);

    for (const spot of dayEval.spots) {
      const timeLabel = spot.effectiveTime || '시간 미정';
      if (spot.skipped) {
        lines.push(`- [제외] ${timeLabel} ${spot.name}`);
        continue;
      }
      const estJpy = Math.round(Number(spot.estimatedJpy || 0));
      const costText = estJpy > 0 ? ` (예상 ¥${estJpy.toLocaleString('ko-KR')})` : '';
      lines.push(`- ${timeLabel} ${spot.name}${costText}`);
    }
  }

  lines.push(
    '',
    `💰 예상 합계: ¥${summary.estimatedTotalJpy.toLocaleString('ko-KR')} (${summary.travelerCount}인 · 1인 약 ¥${summary.perPerson.estimatedJpy.toLocaleString('ko-KR')})`,
  );
  return lines.join('\n');
}

export function buildKakaoFullScheduleText(tripData, state) {
  const safeData = tripData || {};
  const days = Array.isArray(safeData.days) ? safeData.days : [];
  const summary = computeSummary(safeData, state);
  const dest = resolveTripDestination(state);
  const periodText = hasConfiguredTripPeriod(state)
    ? formatHeaderPeriodLabel(state.tripPeriod)
    : '여행 기간 미설정';

  const lines = [`✈️ ${dest.cityLabel} 2박 3일 전체 일정 (${periodText} · ${summary.travelerCount}명)`];

  for (const day of days) {
    const dayEval = evaluateDaySchedule(day, state, safeData);
    const dayTitle = day.title ? ` · ${day.title}` : '';
    const offsetText = dayEval.offsetMin !== 0 ? ` [${dayEval.offsetLabel} 조정]` : '';
    const dayHeading = `📅 ${day.shortLabel || day.id}${day.dateLabel ? ` (${day.dateLabel})` : ''}${dayTitle}${offsetText}`;
    lines.push('', dayHeading);

    for (const r of dayEval.spots || []) {
      const timeLabel = r.effectiveTime || r.time || '시간 미정';
      if (r.skipped) {
        lines.push(`- [제외] ${timeLabel} ${r.name}`);
        continue;
      }
      const donePrefix = r.completed ? '[완료] ' : '';
      const areaText = r.area ? ` · ${r.area}` : '';
      const actualTag =
        r.completed && r.hasActualCompletedAt && Number.isFinite(r.completedAtMin)
          ? ` (${formatMinutesToTime(r.completedAtMin)} 방문)`
          : '';
      lines.push(`- ${donePrefix}${timeLabel} ${r.name}${areaText}${actualTag}`);

      let transitText = '';
      if (r.activeTransit) {
        const icon = r.activeTransit.icon || '🚆';
        const dur = Number(r.activeTransit.durationMin) > 0 ? ` (${r.activeTransit.durationMin}분)` : '';
        const fare =
          Number(r.activeTransit.costJpy) > 0 ? ` · ¥${Number(r.activeTransit.costJpy).toLocaleString('ko-KR')}` : '';
        transitText = `${icon} ${r.activeTransit.label}${dur}${fare}`;
      } else if (typeof r.transitFromPrev === 'string' && r.transitFromPrev.trim()) {
        transitText = r.transitFromPrev.trim();
      }
      if (transitText) {
        lines.push(`   └ 이동: ${transitText}`);
      }
    }
  }

  lines.push(
    '',
    `✅ 진행: ${summary.completedCount}/${summary.totalSpots} 완료 (${summary.progressPercent}%)`,
    `💰 예상 합계: ¥${summary.estimatedTotalJpy.toLocaleString('ko-KR')} (${summary.travelerCount}인 · 1인 약 ¥${summary.perPerson.estimatedJpy.toLocaleString('ko-KR')})`,
  );
  return lines.join('\n');
}

export function toggleSpotComplete(state, spotId, options = null) {
  if (!spotId) return state;
  const already = state.completedSpotIds.includes(spotId);
  const completedSpotIds = already
    ? state.completedSpotIds.filter((id) => id !== spotId)
    : [...state.completedSpotIds, spotId];
  const skippedSpotIds = already
    ? state.skippedSpotIds
    : state.skippedSpotIds.filter((id) => id !== spotId);
  const manualNowSpotId = !already && state.manualNowSpotId === spotId ? null : state.manualNowSpotId ?? null;
  const nextSpotCompletedAt = { ...(state?.spotCompletedAt || {}) };
  if (already) {
    delete nextSpotCompletedAt[spotId];
  } else if (options && options.completedAtMin !== undefined) {
    const cleanMin = sanitizeCompletedAtMinutes(options.completedAtMin);
    if (cleanMin !== null) {
      nextSpotCompletedAt[spotId] = cleanMin;
    } else {
      delete nextSpotCompletedAt[spotId];
    }
  } else if (options && options.autoRecordTime) {
    const dt = options.now !== undefined ? new Date(options.now) : new Date();
    const autoMin = Number.isNaN(dt.getTime())
      ? null
      : sanitizeCompletedAtMinutes(getJstTimeParts(dt.getTime()).totalMinutes);
    if (autoMin !== null) {
      nextSpotCompletedAt[spotId] = autoMin;
    }
  }

  const prevFoodStamps =
    state?.foodStamps && typeof state.foodStamps === 'object' && !Array.isArray(state.foodStamps)
      ? state.foodStamps
      : {};
  let nextFoodStamps = prevFoodStamps;
  if (prevFoodStamps[spotId] === false) {
    nextFoodStamps = { ...prevFoodStamps };
    delete nextFoodStamps[spotId];
  }

  return {
    ...state,
    completedSpotIds,
    spotCompletedAt: nextSpotCompletedAt,
    foodStamps: nextFoodStamps,
    skippedSpotIds,
    manualNowSpotId,
  };
}

export function completeSpotAtTime(state, spotId, completedAtMin = null) {
  if (!spotId) return state;
  const cleanId = String(spotId);
  const completedSpotIds = state.completedSpotIds.includes(cleanId)
    ? state.completedSpotIds
    : [...state.completedSpotIds, cleanId];
  const skippedSpotIds = (state.skippedSpotIds || []).filter((id) => id !== cleanId);
  const manualNowSpotId = state.manualNowSpotId === cleanId ? null : state.manualNowSpotId ?? null;
  const nextSpotCompletedAt = { ...(state?.spotCompletedAt || {}) };
  const cleanMin = sanitizeCompletedAtMinutes(completedAtMin);
  if (cleanMin !== null) {
    nextSpotCompletedAt[cleanId] = cleanMin;
  } else {
    delete nextSpotCompletedAt[cleanId];
  }

  const prevFoodStamps =
    state?.foodStamps && typeof state.foodStamps === 'object' && !Array.isArray(state.foodStamps)
      ? state.foodStamps
      : {};
  let nextFoodStamps = prevFoodStamps;
  if (prevFoodStamps[cleanId] === false) {
    nextFoodStamps = { ...prevFoodStamps };
    delete nextFoodStamps[cleanId];
  }

  return {
    ...state,
    completedSpotIds,
    spotCompletedAt: nextSpotCompletedAt,
    foodStamps: nextFoodStamps,
    skippedSpotIds,
    manualNowSpotId,
  };
}

export function clearSpotCompletedAt(state, spotId) {
  if (!spotId || !state?.spotCompletedAt || !(spotId in state.spotCompletedAt)) return state;
  const nextSpotCompletedAt = { ...state.spotCompletedAt };
  delete nextSpotCompletedAt[spotId];
  return {
    ...state,
    spotCompletedAt: nextSpotCompletedAt,
  };
}

export function toggleSpotSkip(state, spotId) {
  if (!spotId) return state;
  const already = state.skippedSpotIds.includes(spotId);
  const skippedSpotIds = already
    ? state.skippedSpotIds.filter((id) => id !== spotId)
    : [...state.skippedSpotIds, spotId];
  const completedSpotIds = already
    ? state.completedSpotIds
    : state.completedSpotIds.filter((id) => id !== spotId);
  const manualNowSpotId = !already && state.manualNowSpotId === spotId ? null : state.manualNowSpotId ?? null;
  const nextSpotCompletedAt = { ...(state?.spotCompletedAt || {}) };
  if (!already) {
    delete nextSpotCompletedAt[spotId];
  }

  return {
    ...state,
    completedSpotIds,
    spotCompletedAt: nextSpotCompletedAt,
    skippedSpotIds,
    manualNowSpotId,
  };
}

export function selectPlanB(state, spotId, planBId) {
  if (!spotId) return state;
  const next = { ...state.planBSelections };
  if (!planBId) {
    delete next[spotId];
  } else {
    next[spotId] = String(planBId);
  }
  const nextCustom = { ...(state.customSpotOverrides || {}) };
  delete nextCustom[spotId];
  const nextTransit = { ...(state.transitSelections || {}) };
  delete nextTransit[spotId];
  return {
    ...state,
    planBSelections: next,
    customSpotOverrides: nextCustom,
    transitSelections: nextTransit,
  };
}

export function selectSpotTransit(state, spotId, transitId) {
  if (!spotId) return state;
  const next = { ...(state.transitSelections || {}) };
  if (!transitId) {
    delete next[spotId];
  } else {
    next[spotId] = String(transitId);
  }
  return {
    ...state,
    transitSelections: next,
  };
}

export function resolveCustomSpotMapQuery({ prevName = '', prevMapQuery = '', nextName = '', rawMapQuery = '' } = {}) {
  const cleanPrevName = typeof prevName === 'string' ? prevName.trim() : '';
  const cleanPrevQuery = typeof prevMapQuery === 'string' ? prevMapQuery.trim() : '';
  const cleanNextName = typeof nextName === 'string' ? nextName.trim() : '';
  const cleanRawQuery = typeof rawMapQuery === 'string' ? rawMapQuery.trim() : '';
  if (!cleanRawQuery) return '';
  if (cleanNextName && cleanNextName !== cleanPrevName && cleanRawQuery === cleanPrevQuery) {
    return '';
  }
  return cleanRawQuery;
}

export function setCustomSpot(
  state,
  spotId,
  { name, durationMin, estimatedJpy, area, mapQuery, tip, isRainySwap = false, rainyAltId = '' } = {},
) {
  if (!spotId) return state;
  const cleanName = typeof name === 'string' ? name.trim() : '';
  if (!cleanName) return state;

  const parsedDuration = Number(durationMin);
  const clampedDuration =
    Number.isFinite(parsedDuration) && parsedDuration > 0
      ? Math.max(15, Math.min(360, Math.round(parsedDuration)))
      : null;

  const parsedEstimated = Number(estimatedJpy);
  const cleanEstimated =
    estimatedJpy !== undefined && estimatedJpy !== '' && Number.isFinite(parsedEstimated) && parsedEstimated >= 0
      ? Math.round(parsedEstimated)
      : null;

  const override = {
    name: cleanName,
    ...(clampedDuration !== null ? { durationMin: clampedDuration } : {}),
    ...(cleanEstimated !== null ? { estimatedJpy: cleanEstimated } : {}),
    ...(typeof area === 'string' && area.trim() ? { area: area.trim() } : {}),
    ...(typeof mapQuery === 'string' && mapQuery.trim() ? { mapQuery: mapQuery.trim() } : {}),
    ...(typeof tip === 'string' && tip.trim() ? { tip: tip.trim() } : {}),
    ...(isRainySwap ? { isRainySwap: true } : {}),
    ...(typeof rainyAltId === 'string' && rainyAltId.trim() ? { rainyAltId: rainyAltId.trim() } : {}),
  };

  const nextPlanB = { ...(state.planBSelections || {}) };
  delete nextPlanB[spotId];

  return {
    ...state,
    planBSelections: nextPlanB,
    customSpotOverrides: {
      ...(state.customSpotOverrides || {}),
      [spotId]: override,
    },
  };
}

export function clearCustomSpot(state, spotId) {
  if (!spotId || !state?.customSpotOverrides?.[spotId]) return state;
  const nextCustom = { ...state.customSpotOverrides };
  delete nextCustom[spotId];
  return {
    ...state,
    customSpotOverrides: nextCustom,
  };
}

export function validateSpotExpenseInput(raw, { maxJpy = 1000000 } = {}) {
  if (raw === null || raw === undefined) {
    return { ok: true, isEmpty: true, valueJpy: null, error: '' };
  }
  const trimmed = String(raw).trim();
  if (!trimmed) {
    return { ok: true, isEmpty: true, valueJpy: null, error: '' };
  }
  const cleaned = trimmed.replaceAll(',', '');
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) {
    return { ok: false, isEmpty: false, valueJpy: null, error: '숫자(엔화 금액)만 입력해 주세요.' };
  }
  const num = Number(cleaned);
  if (!Number.isFinite(num)) {
    return { ok: false, isEmpty: false, valueJpy: null, error: '올바른 금액을 입력해 주세요.' };
  }
  if (num < 0) {
    return { ok: false, isEmpty: false, valueJpy: null, error: '금액은 0엔 이상으로 입력해 주세요.' };
  }
  if (num > maxJpy) {
    return {
      ok: false,
      isEmpty: false,
      valueJpy: null,
      error: `1회 스팟 지출은 ¥${Number(maxJpy).toLocaleString('ko-KR')} 이하로 입력해 주세요.`,
    };
  }
  const rounded = Math.round(num);
  if (rounded === 0) {
    return { ok: true, isEmpty: true, valueJpy: 0, error: '' };
  }
  return { ok: true, isEmpty: false, valueJpy: rounded, error: '' };
}

export function setSpotExpense(state, spotId, amountJpy) {
  if (!spotId) return state;
  const parsed = Number(amountJpy);
  const rounded = Number.isFinite(parsed) ? Math.round(parsed) : 0;
  const next = { ...state.spotExpenses };
  if (rounded <= 0) {
    delete next[spotId];
  } else {
    next[spotId] = rounded;
  }
  return {
    ...state,
    spotExpenses: next,
  };
}

export function addExtraExpense(
  state,
  { dayId = 'day1', label, amountJpy, category = '기타', payer = '', isPersonal = false },
) {
  const parsed = Number(amountJpy);
  const rounded = Number.isFinite(parsed) ? Math.round(parsed) : 0;
  if (rounded <= 0) return state;
  const cleanPayer = typeof payer === 'string' ? payer.trim() : '';
  const cleanLabel =
    typeof label === 'string' && label.trim()
      ? label.trim()
      : cleanPayer
        ? `${cleanPayer} 지출`
        : '추가 지출';
  const cleanCategory = typeof category === 'string' && category.trim() ? category.trim() : '기타';
  const id = `extra-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  return {
    ...state,
    extraExpenses: [
      ...state.extraExpenses,
      {
        id,
        dayId: dayId || 'day1',
        label: cleanLabel,
        category: cleanCategory,
        payer: cleanPayer,
        amountJpy: rounded,
        isPersonal: Boolean(isPersonal),
      },
    ],
  };
}

export function updateExtraExpense(state, expenseId, patch = {}) {
  if (!expenseId || !patch || typeof patch !== 'object') return state;
  const list = Array.isArray(state?.extraExpenses) ? state.extraExpenses : [];
  const idx = list.findIndex((item) => item && item.id === expenseId);
  if (idx === -1) return state;

  const current = list[idx];
  let nextAmount = current.amountJpy;
  if (patch.amountJpy !== undefined) {
    const parsed = Number(patch.amountJpy);
    if (!Number.isFinite(parsed) || parsed <= 0) return state;
    nextAmount = Math.round(parsed);
  }

  const nextDayId =
    typeof patch.dayId === 'string' && patch.dayId.trim() ? patch.dayId.trim() : current.dayId || 'day1';
  const nextCategory =
    typeof patch.category === 'string' && patch.category.trim() ? patch.category.trim() : current.category || '기타';
  const nextPayer = patch.payer !== undefined ? (typeof patch.payer === 'string' ? patch.payer.trim() : '') : current.payer || '';
  const nextLabel =
    patch.label !== undefined
      ? typeof patch.label === 'string' && patch.label.trim()
        ? patch.label.trim()
        : nextPayer
          ? `${nextPayer} 지출`
          : '추가 지출'
      : current.label;
  const nextIsPersonal = patch.isPersonal !== undefined ? Boolean(patch.isPersonal) : Boolean(current.isPersonal);

  const nextExpenses = list.slice();
  nextExpenses[idx] = {
    ...current,
    dayId: nextDayId,
    category: nextCategory,
    payer: nextPayer,
    label: nextLabel,
    amountJpy: nextAmount,
    isPersonal: nextIsPersonal,
  };

  return {
    ...state,
    extraExpenses: nextExpenses,
  };
}

export function toggleExtraExpensePersonal(state, expenseId) {
  if (!expenseId) return state;
  const list = Array.isArray(state?.extraExpenses) ? state.extraExpenses : [];
  const idx = list.findIndex((item) => item && item.id === expenseId);
  if (idx === -1) return state;

  const current = list[idx];
  const nextExpenses = list.slice();
  nextExpenses[idx] = {
    ...current,
    isPersonal: !Boolean(current.isPersonal),
  };

  return {
    ...state,
    extraExpenses: nextExpenses,
  };
}

export function removeExtraExpense(state, expenseId) {
  if (!expenseId) return state;
  return {
    ...state,
    extraExpenses: state.extraExpenses.filter((item) => item.id !== expenseId),
  };
}

export function setSpotNote(state, spotId, note) {
  if (!spotId) return state;
  const text = typeof note === 'string' ? note.trim() : '';
  const next = { ...state.spotNotes };
  if (!text) {
    delete next[spotId];
  } else {
    next[spotId] = text;
  }
  return {
    ...state,
    spotNotes: next,
  };
}

export function setSpotReview(state, spotId, { rating, comment } = {}) {
  const cleanId = typeof spotId === 'string' ? spotId.trim() : '';
  if (!cleanId) return state;
  const prevMap = sanitizeSpotReviews(state?.spotReviews);
  const prev = prevMap[cleanId] || { rating: 0, comment: '' };

  let nextRating = prev.rating;
  if (rating !== undefined) {
    const num = Number(rating);
    nextRating = Number.isFinite(num) && num >= 1 && num <= 5 ? Math.round(num) : 0;
  }

  let nextComment = prev.comment;
  if (comment !== undefined) {
    nextComment = typeof comment === 'string' ? comment.trim().slice(0, 160) : '';
  }

  const nextMap = { ...prevMap };
  if (nextRating === 0 && !nextComment) {
    delete nextMap[cleanId];
  } else {
    nextMap[cleanId] = { rating: nextRating, comment: nextComment };
  }

  return {
    ...state,
    spotReviews: nextMap,
  };
}

export function updateSettings(
  state,
  { exchangeRate, totalBudgetJpy, totalBudgetKrw, travelerCount, companionNames, flightCostKrw, nearbyCriteria } = {},
) {
  const nextRate = Number(exchangeRate);
  const parsedBudgetRaw =
    typeof totalBudgetJpy === 'string'
      ? totalBudgetJpy.replace(/[,\s]/g, '').trim()
      : totalBudgetJpy;
  const nextBudget = parsedBudgetRaw === '' ? NaN : Number(parsedBudgetRaw);
  const prevBudgetKrw = sanitizeOptionalBudgetKrw(state?.settings?.totalBudgetKrw, null);
  const nextBudgetKrw =
    totalBudgetKrw !== undefined ? sanitizeOptionalBudgetKrw(totalBudgetKrw, prevBudgetKrw) : prevBudgetKrw;
  const nextCount = travelerCount !== undefined ? clampTravelerCount(travelerCount, state.settings.travelerCount || 3) : (state.settings.travelerCount || 3);
  const nextCompanions =
    companionNames !== undefined
      ? sanitizeCompanionNames(companionNames)
      : sanitizeCompanionNames(state?.settings?.companionNames);
  const prevFlight = sanitizeFlightCostKrw(state?.settings?.flightCostKrw, 0);
  const nextFlightCostKrw =
    flightCostKrw !== undefined ? sanitizeFlightCostKrw(flightCostKrw, prevFlight) : prevFlight;
  const prevNearby = sanitizeNearbyCriteria(state?.settings?.nearbyCriteria);
  const nextNearbyCriteria =
    nearbyCriteria !== undefined
      ? sanitizeNearbyCriteria({ ...prevNearby, ...nearbyCriteria }, prevNearby)
      : prevNearby;

  return {
    ...state,
    settings: {
      exchangeRate:
        Number.isFinite(nextRate) && nextRate > 0
          ? sanitizeExchangeRate(nextRate, state.settings.exchangeRate)
          : state.settings.exchangeRate,
      totalBudgetJpy: Number.isFinite(nextBudget) && nextBudget >= 0 ? Math.round(nextBudget) : state.settings.totalBudgetJpy,
      totalBudgetKrw: nextBudgetKrw,
      travelerCount: nextCount,
      companionNames: nextCompanions,
      flightCostKrw: nextFlightCostKrw,
      nearbyCriteria: nextNearbyCriteria,
    },
  };
}

export function dismissQuickGuide(state, dismissed = true) {
  return {
    ...state,
    quickGuideDismissed: Boolean(dismissed),
  };
}

function sanitizeDismissedReminderKeys(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const clean = item.trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
  }
  return out;
}

/** 스팟별 현장 알림 배너의 로컬 닫기 상태를 저장·해제한다. */
export function dismissSpotReminder(state, reminderKey, dismissed = true) {
  const cleanKey = typeof reminderKey === 'string' ? reminderKey.trim() : '';
  if (!cleanKey) return state;
  const current = Array.isArray(state?.dismissedReminderKeys) ? state.dismissedReminderKeys : [];
  if (dismissed) {
    if (current.includes(cleanKey)) return state;
    return {
      ...state,
      dismissedReminderKeys: [...current, cleanKey],
    };
  }
  if (!current.includes(cleanKey)) return state;
  return {
    ...state,
    dismissedReminderKeys: current.filter((key) => key !== cleanKey),
  };
}

export function updateTripPeriod(state, patch = {}) {
  const prev = sanitizeTripPeriod(state?.tripPeriod);
  const startCandidate =
    typeof patch?.startDate === 'string'
      ? patch.startDate.trim()
      : prev.startDate;
  const endCandidate =
    typeof patch?.endDate === 'string'
      ? patch.endDate.trim()
      : prev.endDate;

  if (!startCandidate && !endCandidate) {
    return {
      ...state,
      tripPeriod: cloneEmptyTripPeriod(),
    };
  }
  const cleanStart = isIsoDateString(startCandidate) ? startCandidate : '';
  let cleanEnd = isIsoDateString(endCandidate) ? endCandidate : '';
  if (cleanStart && (!cleanEnd || cleanEnd < cleanStart)) {
    cleanEnd = addDaysToIsoDate(cleanStart, 2);
  }
  return {
    ...state,
    tripPeriod: {
      startDate: cleanStart,
      endDate: cleanEnd,
    },
  };
}

export function updateAccommodation(state, patch = {}) {
  const current = state.accommodation || cloneEmptyAccommodation();
  const sanitize = (key) => (typeof patch[key] === 'string' ? patch[key].trim() : current[key] || '');
  const prevCost = sanitizeFlightCostKrw(current.nightlyCost, 0);
  const nextNightlyCost =
    patch.nightlyCost !== undefined ? sanitizeFlightCostKrw(patch.nightlyCost, prevCost) : prevCost;
  const prevCurrency = sanitizeAccommodationCurrency(current.nightlyCostCurrency, 'KRW');
  const nextNightlyCurrency =
    patch.nightlyCostCurrency !== undefined
      ? sanitizeAccommodationCurrency(patch.nightlyCostCurrency, prevCurrency)
      : prevCurrency;
  return {
    ...state,
    accommodation: {
      name: sanitize('name'),
      area: sanitize('area'),
      address: sanitize('address'),
      checkIn: sanitize('checkIn'),
      checkOut: sanitize('checkOut'),
      memo: sanitize('memo'),
      nightlyCost: nextNightlyCost,
      nightlyCostCurrency: nextNightlyCurrency,
    },
  };
}

export function applyRecommendedAccommodation(state, rec) {
  if (!rec || typeof rec !== 'object') return state;
  const memoParts = [rec.bedConfig, rec.fridgeSpec, rec.estimated2NightsJpy ? `2박 참고 ¥${Number(rec.estimated2NightsJpy).toLocaleString('ko-KR')}` : '']
    .filter(Boolean);
  return updateAccommodation(state, {
    name: rec.name || '',
    area: rec.area || '',
    address: rec.mapQuery || rec.address || '',
    memo: memoParts.join(' · '),
  });
}

export function updateClinicBooking(state, patch = {}) {
  const current = state.clinicBooking || cloneEmptyClinicBooking();
  const sanitize = (key) => (typeof patch[key] === 'string' ? patch[key].trim() : current[key] || '');
  const rawEstimated = patch.estimatedJpy !== undefined ? Number(patch.estimatedJpy) : current.estimatedJpy;
  const estimatedJpy = Number.isFinite(rawEstimated) && rawEstimated >= 0 ? Math.round(rawEstimated) : Number(current.estimatedJpy || 0);

  return {
    ...state,
    clinicBooking: {
      name: sanitize('name'),
      area: sanitize('area'),
      visitTime: sanitize('visitTime'),
      address: sanitize('address'),
      estimatedJpy,
      memo: sanitize('memo'),
    },
  };
}

export function applyRecommendedClinic(state, rec) {
  if (!rec || typeof rec !== 'object') return state;
  const memoParts = [rec.priceHint, rec.tip].filter(Boolean);
  return updateClinicBooking(state, {
    name: rec.name || '',
    area: rec.area || '',
    visitTime: rec.recommendedTime || state.clinicBooking?.visitTime || '',
    address: rec.mapQuery || rec.address || '',
    estimatedJpy: Number(rec.estimated3PersonJpy || rec.estimatedJpy || 0),
    memo: memoParts.join(' · '),
  });
}

function mirrorTicket0ToSecrets(tickets, prevSecrets) {
  const first = Array.isArray(tickets) && tickets.length > 0 ? tickets[0] : null;
  if (!first) {
    return {
      passengerName: '',
      agencyRef: '',
      ticketNo: '',
      airlineRef: '',
    };
  }
  return {
    passengerName: first.passengerName || prevSecrets?.passengerName || '',
    agencyRef: first.agencyRef || prevSecrets?.agencyRef || '',
    ticketNo: first.ticketNo || prevSecrets?.ticketNo || '',
    airlineRef: first.airlineRef || prevSecrets?.airlineRef || '',
  };
}

export function updateBookingSecrets(state, patch = {}) {
  const sanitize = (key) => (typeof patch[key] === 'string' ? patch[key].trim() : state?.bookingSecrets?.[key] || '');
  const nextSecrets = {
    passengerName: sanitize('passengerName'),
    agencyRef: sanitize('agencyRef'),
    ticketNo: sanitize('ticketNo'),
    airlineRef: sanitize('airlineRef'),
  };
  const prevTickets = Array.isArray(state?.flightTickets) ? [...state.flightTickets] : [];
  let nextTickets;
  if (prevTickets.length === 0) {
    const promoted = sanitizeFlightTicketItem(nextSecrets, 'ticket-1');
    nextTickets = promoted ? [promoted] : [];
  } else {
    const updatedFirst = sanitizeFlightTicketItem({ ...prevTickets[0], ...nextSecrets }, prevTickets[0].id || 'ticket-1');
    nextTickets = updatedFirst ? [updatedFirst, ...prevTickets.slice(1)] : prevTickets.slice(1);
  }
  return {
    ...state,
    bookingSecrets: nextSecrets,
    flightTickets: nextTickets,
  };
}

export function updateFlightBooking(state, patch = {}) {
  const prev = sanitizeFlightBooking(state?.flightBooking);
  const next = sanitizeFlightBooking({
    ...prev,
    ...(patch && typeof patch === 'object' ? patch : {}),
  });
  let nextState = {
    ...state,
    flightBooking: next,
  };
  if (isIsoDateString(next.outboundDate)) {
    nextState = updateTripPeriod(nextState, {
      startDate: next.outboundDate,
      endDate: isIsoDateString(next.inboundDate) ? next.inboundDate : state?.tripPeriod?.endDate || '',
    });
  }
  return nextState;
}

export function upsertFlightTicket(state, ticketInput = {}) {
  if (!ticketInput || typeof ticketInput !== 'object') return state;
  const prevTickets = sanitizeFlightTickets(state?.flightTickets, state?.bookingSecrets);
  const rawId = typeof ticketInput.id === 'string' ? ticketInput.id.trim().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 48) : '';
  const cleanCandidate = sanitizeFlightTicketItem(ticketInput, rawId || `ticket-${Date.now().toString(36)}`);
  if (!cleanCandidate) return state;

  let matchIdx = rawId ? prevTickets.findIndex((t) => t.id === rawId) : -1;
  if (matchIdx < 0 && cleanCandidate.ticketNo) {
    matchIdx = prevTickets.findIndex((t) => t.ticketNo && t.ticketNo === cleanCandidate.ticketNo);
  }
  if (matchIdx < 0 && cleanCandidate.passengerName) {
    matchIdx = prevTickets.findIndex(
      (t) => t.passengerName && t.passengerName.toUpperCase() === cleanCandidate.passengerName.toUpperCase(),
    );
  }

  let nextTickets;
  if (matchIdx >= 0) {
    const existing = prevTickets[matchIdx];
    const merged = sanitizeFlightTicketItem(
      {
        ...existing,
        passengerName: cleanCandidate.passengerName || existing.passengerName,
        agencyRef: cleanCandidate.agencyRef || existing.agencyRef,
        ticketNo: cleanCandidate.ticketNo || existing.ticketNo,
        airlineRef: cleanCandidate.airlineRef || existing.airlineRef,
        seatNo: cleanCandidate.seatNo || existing.seatNo,
        memo: cleanCandidate.memo || existing.memo,
      },
      existing.id,
    );
    nextTickets = prevTickets.map((t, i) => (i === matchIdx && merged ? merged : t));
  } else {
    if (prevTickets.length >= 12) return state;
    let newId = rawId || `ticket-${prevTickets.length + 1}`;
    const usedIds = new Set(prevTickets.map((t) => t.id));
    let seq = prevTickets.length + 1;
    while (usedIds.has(newId)) {
      seq += 1;
      newId = `ticket-${seq}`;
    }
    nextTickets = [...prevTickets, { ...cleanCandidate, id: newId }];
  }

  return {
    ...state,
    flightTickets: nextTickets,
    bookingSecrets: mirrorTicket0ToSecrets(nextTickets, state?.bookingSecrets),
  };
}

export function removeFlightTicket(state, ticketId) {
  const prevTickets = sanitizeFlightTickets(state?.flightTickets, state?.bookingSecrets);
  const nextTickets = prevTickets.filter((t) => t.id !== ticketId);
  return {
    ...state,
    flightTickets: nextTickets,
    bookingSecrets: mirrorTicket0ToSecrets(nextTickets, {}),
  };
}

function createNextFlightAttachmentId(list) {
  const used = new Set((Array.isArray(list) ? list : []).map((x) => x?.id).filter(Boolean));
  let idx = (Array.isArray(list) ? list.length : 0) + 1;
  let cand = `flt-${Date.now().toString(36)}-${idx}`;
  while (used.has(cand)) {
    idx += 1;
    cand = `flt-${Date.now().toString(36)}-${idx}`;
  }
  return cand;
}

export function addFlightAttachmentMeta(state, meta) {
  const prev = getFlightAttachments(state);
  if (prev.length >= MAX_FLIGHT_ATTACHMENTS) return state;
  const id = (typeof meta?.id === 'string' && meta.id.trim()) || createNextFlightAttachmentId(prev);
  const cleanMeta = sanitizeBookingAttachmentMeta(
    { ...(meta && typeof meta === 'object' ? meta : {}), id },
    { maxDataUrlLen: 160000, defaultId: id },
  );
  if (!cleanMeta) return state;
  const prevAtt = state?.bookingAttachments && typeof state.bookingAttachments === 'object' ? state.bookingAttachments : {};
  return {
    ...state,
    bookingAttachments: {
      flight: sanitizeFlightAttachments([...prev, cleanMeta]),
      accommodation: sanitizeBookingAttachmentMeta(prevAtt.accommodation),
      clinic: sanitizeBookingAttachmentMeta(prevAtt.clinic),
    },
  };
}

export function replaceFlightAttachmentMeta(state, attachmentId, meta) {
  const prev = getFlightAttachments(state);
  const idx = prev.findIndex((item) => item.id === attachmentId);
  if (idx < 0) return addFlightAttachmentMeta(state, meta);
  const cleanMeta = sanitizeBookingAttachmentMeta(
    { ...(meta && typeof meta === 'object' ? meta : {}), id: attachmentId },
    { maxDataUrlLen: 160000, defaultId: attachmentId },
  );
  if (!cleanMeta) return state;
  const nextList = prev.map((item, i) => (i === idx ? cleanMeta : item));
  const prevAtt = state?.bookingAttachments && typeof state.bookingAttachments === 'object' ? state.bookingAttachments : {};
  return {
    ...state,
    bookingAttachments: {
      flight: sanitizeFlightAttachments(nextList),
      accommodation: sanitizeBookingAttachmentMeta(prevAtt.accommodation),
      clinic: sanitizeBookingAttachmentMeta(prevAtt.clinic),
    },
  };
}

export function removeFlightAttachmentMeta(state, attachmentId) {
  const prev = getFlightAttachments(state);
  const nextList = prev.filter((item) => item.id !== attachmentId);
  const prevAtt = state?.bookingAttachments && typeof state.bookingAttachments === 'object' ? state.bookingAttachments : {};
  return {
    ...state,
    bookingAttachments: {
      flight: sanitizeFlightAttachments(nextList),
      accommodation: sanitizeBookingAttachmentMeta(prevAtt.accommodation),
      clinic: sanitizeBookingAttachmentMeta(prevAtt.clinic),
    },
  };
}

export function setBookingAttachmentMeta(state, slot, meta) {
  if (!ATTACHMENT_SLOTS.includes(slot)) return state;
  const prev = state?.bookingAttachments && typeof state.bookingAttachments === 'object' ? state.bookingAttachments : {};
  if (slot === 'flight') {
    const nextFlight = Array.isArray(meta)
      ? sanitizeFlightAttachments(meta)
      : meta
        ? sanitizeFlightAttachments([meta])
        : [];
    return {
      ...state,
      bookingAttachments: {
        flight: nextFlight,
        accommodation: sanitizeBookingAttachmentMeta(prev.accommodation),
        clinic: sanitizeBookingAttachmentMeta(prev.clinic),
      },
    };
  }
  const cleanMeta = sanitizeBookingAttachmentMeta(meta);
  return {
    ...state,
    bookingAttachments: {
      flight: sanitizeFlightAttachments(prev.flight),
      accommodation: slot === 'accommodation' ? cleanMeta : sanitizeBookingAttachmentMeta(prev.accommodation),
      clinic: slot === 'clinic' ? cleanMeta : sanitizeBookingAttachmentMeta(prev.clinic),
    },
  };
}

export function clearBookingAttachmentMeta(state, slot) {
  if (!ATTACHMENT_SLOTS.includes(slot)) return state;
  const prev = state?.bookingAttachments && typeof state.bookingAttachments === 'object' ? state.bookingAttachments : {};
  return {
    ...state,
    bookingAttachments: {
      flight: slot === 'flight' ? [] : sanitizeFlightAttachments(prev.flight),
      accommodation: slot === 'accommodation' ? null : sanitizeBookingAttachmentMeta(prev.accommodation),
      clinic: slot === 'clinic' ? null : sanitizeBookingAttachmentMeta(prev.clinic),
    },
  };
}

function normalizeParsedPassengerName(raw) {
  if (typeof raw !== 'string') return '';
  let cleaned = raw
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b(?:MR|MS|MRS|MISS|MSTR)\b\.?/gi, ' ')
    .replace(/[^A-Za-z/\s-]/g, ' ')
    .replace(/(?:^|\s)-+(?=\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  if (cleaned.includes('/')) {
    cleaned = cleaned.replace(/\s*\/\s*/, '/').trim();
    const parts = cleaned.split('/').map((p) => p.replace(/^-+|-+$/g, '').replace(/\s+/g, ' ').trim());
    if (parts.length >= 2 && parts[0].length >= 2 && parts[1].length >= 2) {
      return `${parts[0].toUpperCase()}/${parts[1].toUpperCase()}`.slice(0, 50);
    }
  }
  const words = cleaned
    .split(/\s+/)
    .map((w) => w.replace(/^-+|-+$/g, ''))
    .filter((w) => w.length >= 2);
  if (words.length >= 2 && words.length <= 4) {
    return words.join(' ').toUpperCase().slice(0, 50);
  }
  return '';
}

const AIRLINE_NAME_RULES = [
  { name: '진에어', codes: ['LJ'], re: /진에어|jin\s*air|\bLJ\s*-?\s*\d{2,4}\b/i },
  { name: '대한항공', codes: ['KE'], re: /대한항공|korean\s*air|\bKE\s*-?\s*\d{2,4}\b/i },
  { name: '아시아나항공', codes: ['OZ'], re: /아시아나|asiana|\bOZ\s*-?\s*\d{2,4}\b/i },
  { name: '제주항공', codes: ['7C'], re: /제주항공|jeju\s*air|\b7C\s*-?\s*\d{2,4}\b/i },
  { name: '티웨이항공', codes: ['TW'], re: /티웨이|t'?way|\bTW\s*-?\s*\d{2,4}\b/i },
  { name: '에어부산', codes: ['BX'], re: /에어부산|air\s*busan|\bBX\s*-?\s*\d{2,4}\b/i },
  { name: '에어서울', codes: ['RS'], re: /에어서울|air\s*seoul|\bRS\s*-?\s*\d{2,4}\b/i },
  { name: '이스타항공', codes: ['ZE'], re: /이스타|eastar|\bZE\s*-?\s*\d{2,4}\b/i },
  { name: '에어프레미아', codes: ['YP'], re: /에어프레미아|air\s*premia|\bYP\s*-?\s*\d{2,4}\b/i },
  { name: '피치항공', codes: ['MM'], re: /피치|peach|\bMM\s*-?\s*\d{2,4}\b/i },
  { name: 'ANA', codes: ['NH'], re: /\bANA\b|전일본공수|\bNH\s*-?\s*\d{2,4}\b/i },
  { name: 'JAL', codes: ['JL'], re: /\bJAL\b|일본항공|\bJL\s*-?\s*\d{2,4}\b/i },
];

const KR_AIRPORT_KEYWORDS = [
  { code: 'ICN', re: /\bICN\b|인천(?:\s*국제)?\s*공항|incheon/i },
  { code: 'GMP', re: /\bGMP\b|김포(?:\s*국제)?\s*공항|gimpo/i },
  { code: 'PUS', re: /\bPUS\b|김해(?:\s*국제)?\s*공항|부산|gimhae/i },
  { code: 'CJU', re: /\bCJU\b|제주(?:\s*국제)?\s*공항|jeju/i },
  { code: 'TAE', re: /\bTAE\b|대구(?:\s*국제)?\s*공항|daegu/i },
  { code: 'CJJ', re: /\bCJJ\b|청주(?:\s*국제)?\s*공항|cheongju/i },
];

const JP_AIRPORT_KEYWORDS = [
  { code: 'KIX', re: /\bKIX\b|간사이(?:\s*국제)?\s*공항|kansai|오사카/i },
  { code: 'ITM', re: /\bITM\b|이타미(?:\s*국제)?\s*공항|itami/i },
  { code: 'NRT', re: /\bNRT\b|나리타(?:\s*국제)?\s*공항|narita/i },
  { code: 'HND', re: /\bHND\b|하네다(?:\s*국제)?\s*공항|haneda/i },
  { code: 'FUK', re: /\bFUK\b|후쿠오카(?:\s*국제)?\s*공항|fukuoka/i },
  { code: 'CTS', re: /\bCTS\b|신치토세(?:\s*국제)?\s*공항|치토세|삿포로|chitose|sapporo/i },
  { code: 'OKA', re: /\bOKA\b|나하(?:\s*국제)?\s*공항|오키나와|naha|okinawa/i },
  { code: 'NGO', re: /\bNGO\b|주부(?:\s*센트레아)?\s*공항|센트레아|나고야|nagoya|centrair/i },
];

const PAX_STOP_SLASH_RE = /^(?:STATUS|FLIGHT|CHECK|PLEASE|TICKET|BOOKING|AIRLINE|OUTBOUND|INBOUND|AM|PM)$/i;

export function parseFlightBookingText(rawText) {
  const text = typeof rawText === 'string' ? rawText.replace(/\r\n/g, '\n') : '';
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);

  // 모든 13자리 티켓번호 수집
  const ticketNos = [];
  const seenTickets = new Set();
  const pushTicket = (digits) => {
    if (digits && digits.length === 13 && !seenTickets.has(digits)) {
      seenTickets.add(digits);
      ticketNos.push(digits);
    }
  };
  for (const m of text.matchAll(
    /(?:티켓\s*번호|항공권\s*번호|e[-\s]?ticket(?:\s*no\.?)?|ticket\s*no\.?|etkt)\s*[:：#-]?\s*([0-9][0-9\-\s]{11,16}[0-9])/gi,
  )) {
    pushTicket(m[1].replace(/\D/g, ''));
  }
  for (const m of text.matchAll(/(?<!\d)(\d{3}[-\s]?\d{10})(?!\d)/g)) {
    pushTicket(m[1].replace(/\D/g, ''));
  }
  let ticketNo = ticketNos[0] || '';

  let airlineRef = '';
  const labeledAirlineMatch = text.match(
    /(?:항공사\s*예약\s*(?:번호|코드)|진에어\s*예약\s*(?:번호|코드)|대한항공\s*예약\s*(?:번호|코드)|제주항공\s*예약\s*(?:번호|코드)|티웨이\s*예약\s*(?:번호|코드)|pnr|record\s*locator|booking\s*ref(?:erence)?|confirmation(?:\s*code)?|예약\s*코드)\s*[:：#-]?\s*([A-Z0-9]{6})\b/i,
  );
  if (labeledAirlineMatch) {
    airlineRef = labeledAirlineMatch[1].toUpperCase();
  }
  if (!airlineRef) {
    const mixedTokens = text.match(/(?<![A-Z0-9])(?=[A-Z0-9]{6}(?![A-Z0-9]))(?=[A-Z0-9]*[A-Z])(?=[A-Z0-9]*\d)[A-Z0-9]{6}/g) || [];
    for (const token of mixedTokens) {
      if (!ticketNo || !ticketNo.includes(token)) {
        airlineRef = token;
        break;
      }
    }
  }

  const normalizeAgencyCandidate = (rawToken) => {
    if (typeof rawToken !== 'string') return '';
    const cleaned = rawToken
      .replace(/^(?:no\.?|[:：#\-|/])+/i, '')
      .replace(/[\s]+/g, '')
      .trim()
      .toUpperCase();
    const trimmed = cleaned.replace(/^[^A-Z0-9]+|[^A-Z0-9]+$/g, '');
    if (!/^[A-Z0-9][A-Z0-9\-]{4,22}[A-Z0-9]$/.test(trimmed)) return '';
    // 날짜·전화번호 패턴이 예약번호로 오탐되지 않도록 배제한다.
    if (
      /^(?:19|20)\d{2}[-./]\d{1,2}[-./]\d{1,2}$/.test(trimmed) ||
      /^\d{2}[-./]\d{1,2}[-./]\d{1,2}$/.test(trimmed) ||
      /^(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])$/.test(trimmed) ||
      /^(?:19|20)\d{2}[-./](?:0?[1-9]|1[0-2])$/.test(trimmed) ||
      /^0(?:1[016789]|2|[3-6][1-5]|70|80)-?\d{3,4}-?\d{4}$/.test(trimmed) ||
      /^1[568]\d{2}-?\d{4}$/.test(trimmed) ||
      /^(?:82|81)-?\d{1,2}-?\d{3,4}-?\d{4}$/.test(trimmed)
    ) {
      return '';
    }
    const digitsOnly = trimmed.replace(/\D/g, '');
    if (!digitsOnly) return '';
    if (trimmed === airlineRef || (ticketNo && digitsOnly === ticketNo)) return '';
    return trimmed;
  };

  let agencyRef = '';
  const agencyExplicitLabelRe =
    /(?:(?:마이리얼트립|대행사)\s*(?:예약|주문)\s*(?:번호|코드|id)|(?:마이리얼트립|대행사)\s*(?:no\.?|id)|주문\s*번호|booking\s*id|order\s*(?:no\.?|id)|agency\s*ref(?:erence)?)/i;
  const agencyExplicitInlineRe =
    /(?:(?:마이리얼트립|대행사)\s*(?:예약|주문)\s*(?:번호|코드|id)|(?:마이리얼트립|대행사)\s*(?:no\.?|id)|주문\s*번호|booking\s*id|order\s*(?:no\.?|id)|agency\s*ref(?:erence)?)\s*(?:no\.?)?\s*[:：#\-|]?\s*([A-Za-z0-9][A-Za-z0-9\-]*(?:\s+[A-Za-z0-9\-]+)?)/i;
  const agencyGenericLabelRe = /(?:예약\s*번호|reservation\s*(?:no\.?|number|id))/i;
  const agencyGenericInlineRe =
    /(?:예약\s*번호|reservation\s*(?:no\.?|number|id))\s*(?:no\.?)?\s*[:：#\-|]?\s*([A-Za-z0-9][A-Za-z0-9\-]*(?:\s+[A-Za-z0-9\-]+)?)/i;

  const extractAgencyFromLines = (labelRe, inlineRe, skipAirlineSegment) => {
    for (let i = 0; i < lines.length; i += 1) {
      const segments = skipAirlineSegment ? lines[i].split(/[/|,]/) : [lines[i]];
      for (const seg of segments) {
        const line = seg.trim();
        if (!line || !labelRe.test(line)) continue;
        if (skipAirlineSegment && /(?:항공사|진에어|대한항공|제주항공|티웨이|에어서울|티켓|항공권|pnr)/i.test(line)) {
          continue;
        }
        const m = line.match(inlineRe);
        if (m) {
          const cand = normalizeAgencyCandidate(m[1]);
          if (cand) return cand;
        }
        for (let offset = 1; offset <= 2 && i + offset < lines.length; offset += 1) {
          const nextLine = lines[i + offset];
          if (!nextLine) continue;
          const lineMatch = nextLine.match(/^(?:no\.?\s*[:：#-]?\s*)?([A-Za-z0-9][A-Za-z0-9\-\s]{4,24}[A-Za-z0-9])$/i);
          if (!lineMatch) continue;
          const cand = normalizeAgencyCandidate(lineMatch[1]);
          if (cand) return cand;
        }
      }
    }
    return '';
  };

  agencyRef = extractAgencyFromLines(agencyExplicitLabelRe, agencyExplicitInlineRe, false);
  if (!agencyRef) {
    agencyRef = extractAgencyFromLines(agencyGenericLabelRe, agencyGenericInlineRe, true);
  }

  if (!agencyRef) {
    const prefixMatch = text.match(/(?<![A-Z0-9])((?:AIR|MRT|FL)[-\s]?[A-Z0-9][A-Z0-9\-\s]{2,18}[A-Z0-9])(?![A-Z0-9])/i);
    if (prefixMatch) {
      const cand = normalizeAgencyCandidate(prefixMatch[1]);
      if (cand) {
        agencyRef = cand;
      }
    }
  }

  // 복수 탑승객 추출
  const passengerNames = [];
  const seenNames = new Set();
  const pushPaxName = (cand) => {
    if (!cand || seenNames.has(cand)) return;
    seenNames.add(cand);
    passengerNames.push(cand);
  };
  for (const line of lines) {
    const m = line.match(
      /(?:대표\s*)?(?:탑승객(?:\s*명|\s*영문명)?|승객명?|성명|passenger(?:\s*name)?|pax|name)\s*[:：-]?\s*([^\n]+)/i,
    );
    if (m) {
      const normalized = normalizeParsedPassengerName(m[1]);
      if (normalized) pushPaxName(normalized);
    }
  }
  for (const m of text.matchAll(/\b([A-Z]{2,20}\/[A-Z]{2,20})(?:\s+(?:MR|MS|MRS|MISS|MSTR))?\b/g)) {
    const [a, b] = m[1].split('/');
    if (PAX_STOP_SLASH_RE.test(a) || PAX_STOP_SLASH_RE.test(b)) continue;
    const normalized = normalizeParsedPassengerName(m[1]);
    if (normalized) pushPaxName(normalized);
  }
  const passengerName = passengerNames[0] || '';

  const paxCount = Math.max(passengerNames.length, ticketNos.length);
  const passengers = [];
  for (let i = 0; i < paxCount; i += 1) {
    const pName = passengerNames[i] || '';
    const pTicket = ticketNos[i] || '';
    if (!pName && !pTicket) continue;
    passengers.push({
      passengerName: pName,
      ticketNo: pTicket,
      agencyRef,
      airlineRef,
    });
  }

  let flightCostKrw = 0;
  const labeledCostMatch = text.match(
    /(?:총\s*결제\s*금액|결제\s*금액|총\s*항공권\s*금액|항공권\s*금액|합계\s*금액|총액|합계|total(?:\s*amount)?|amount|krw)\s*[:：-]?\s*(?:KRW|₩)?\s*([\d,]{5,10})\s*(?:원|KRW)?/i,
  );
  const rawCostMatch = labeledCostMatch || text.match(/(?:KRW|₩)\s*([\d,]{5,10})\b|([\d,]{5,10})\s*원/);
  if (rawCostMatch) {
    const num = Number((rawCostMatch[1] || rawCostMatch[2] || '').replace(/,/g, ''));
    if (Number.isFinite(num) && num >= 10000 && num <= 50000000) {
      flightCostKrw = Math.round(num);
    }
  }

  const dates = extractAllIsoDatesFromBookingText(text);
  let startDate = '';
  let endDate = '';
  const depDateMatch = text.match(/(?:출국|가는\s*편|출발일?|departure|outbound)[^\n\d]*([^\n]+)/i);
  const retDateMatch = text.match(/(?:귀국|오는\s*편|도착일?|return|inbound)[^\n\d]*([^\n]+)/i);
  if (depDateMatch) {
    startDate = extractIsoDateFromBookingText(depDateMatch[1]);
  }
  if (retDateMatch) {
    endDate = extractIsoDateFromBookingText(retDateMatch[1]);
  }
  const sortedDates = [...dates].sort();
  if (!startDate && sortedDates.length >= 1) {
    startDate = sortedDates[0];
  }
  if (!endDate && sortedDates.length >= 2) {
    const later = sortedDates.find((d) => !startDate || d > startDate);
    if (later) endDate = later;
  }
  if (startDate && (!endDate || endDate < startDate)) {
    endDate = addDaysToIsoDate(startDate, 2);
  }

  // 공항코드·도시·편명·항공사·출도착 시각 추출
  let depAirport = '';
  let arrAirport = '';
  const routeArrowMatch = text.match(
    /\b(ICN|GMP|PUS|CJU|TAE|CJJ|KIX|ITM|NRT|HND|FUK|CTS|OKA|NGO)\b\s*(?:->|→|↔|-|~|to)\s*\b(KIX|ITM|NRT|HND|FUK|CTS|OKA|NGO|ICN|GMP|PUS|CJU|TAE|CJJ)\b/i,
  );
  if (routeArrowMatch) {
    const c1 = routeArrowMatch[1].toUpperCase();
    const c2 = routeArrowMatch[2].toUpperCase();
    if (AIRPORT_CITY_MAP[c1]?.country === 'KR' && AIRPORT_CITY_MAP[c2]?.country === 'JP') {
      depAirport = c1;
      arrAirport = c2;
    } else if (AIRPORT_CITY_MAP[c1]?.country === 'JP' && AIRPORT_CITY_MAP[c2]?.country === 'KR') {
      arrAirport = c1;
      depAirport = c2;
    }
  }
  if (!depAirport) {
    const krHit = KR_AIRPORT_KEYWORDS.find((k) => k.re.test(text));
    if (krHit) depAirport = krHit.code;
  }
  if (!arrAirport) {
    const jpHit = JP_AIRPORT_KEYWORDS.find((k) => k.re.test(text));
    if (jpHit) arrAirport = jpHit.code;
  }
  if (!arrAirport) {
    const jpCityHit = DESTINATION_INFER_RULES.find((r) => r.re.test(text));
    if (jpCityHit) arrAirport = jpCityHit.airportCode;
  }

  const flightNos = [];
  const seenFnos = new Set();
  for (const m of text.matchAll(/\b(LJ|KE|OZ|7C|TW|BX|RS|ZE|MM|NH|JL|YP)\s*-?\s*(\d{2,4})\b/gi)) {
    const formatted = `${m[1].toUpperCase()} ${m[2]}`;
    if (!seenFnos.has(formatted)) {
      seenFnos.add(formatted);
      flightNos.push(formatted);
    }
  }

  const KR_POINT_RE = '(?:ICN|GMP|PUS|CJU|TAE|CJJ|인천|김포|김해|부산|제주|청주|대구|서울)';
  const JP_POINT_RE = '(?:KIX|ITM|NRT|HND|FUK|CTS|OKA|NGO|오사카|간사이|이타미|도쿄|나리타|하네다|후쿠오카|삿포로|치토세|오키나와|나하|나고야)';
  const KR_TO_JP_LINE_RE = new RegExp(`${KR_POINT_RE}[^\\n]{0,20}(?:->|→|-|~|to)[^\\n]{0,20}${JP_POINT_RE}`, 'i');
  const JP_TO_KR_LINE_RE = new RegExp(`${JP_POINT_RE}[^\\n]{0,20}(?:->|→|-|~|to)[^\\n]{0,20}${KR_POINT_RE}`, 'i');

  const hasKrToJpRoute = KR_TO_JP_LINE_RE.test(text);
  const hasJpToKrRoute = JP_TO_KR_LINE_RE.test(text);
  const hasOutKeyword = /(?:출국|가는\s*편|출발\s*편|여정\s*1|구간\s*1|outbound|departing)/i.test(text);
  const hasInKeyword = /(?:귀국|오는\s*편|돌아오는\s*편|복편|여정\s*2|구간\s*2|inbound|return)/i.test(text);
  const isInboundOnlyDoc =
    (hasJpToKrRoute && !hasKrToJpRoute) || (hasInKeyword && !hasOutKeyword && !hasKrToJpRoute);

  let outboundFlightNo = flightNos[0] || '';
  let inboundFlightNo = flightNos[1] || '';
  if (flightNos.length === 1 && isInboundOnlyDoc) {
    inboundFlightNo = flightNos[0];
    outboundFlightNo = '';
  }

  let airline = '';
  const airlineHit = AIRLINE_NAME_RULES.find((r) => r.re.test(text));
  if (airlineHit) airline = airlineHit.name;

  const extractTimesFromLine = (lineStr) => extractClockTimesFromText(lineStr, { allowHourOnly: false });
  const isLikelyStatusBarLine = (lineStr, lineIdx, lineTimes) =>
    isLikelyPhoneStatusBarLine(lineStr, lineIdx, lineTimes, lines.length);

  let outboundDepTime = '';
  let outboundArrTime = '';
  let inboundDepTime = '';
  let inboundArrTime = '';
  const allFlightTimes = [];
  let currentLeg = isInboundOnlyDoc ? 'inbound' : '';
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const outFnoRe = outboundFlightNo ? new RegExp(`\\b${escapeRe(outboundFlightNo).replace(/\\ /g, '\\s*-?\\s*')}\\b`, 'i') : null;
  const inFnoRe = inboundFlightNo ? new RegExp(`\\b${escapeRe(inboundFlightNo).replace(/\\ /g, '\\s*-?\\s*')}\\b`, 'i') : null;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const ts = extractTimesFromLine(line);
    if (isLikelyStatusBarLine(line, i, ts)) continue;

    if (/(?:출국|가는\s*편|출발\s*편|여정\s*1|구간\s*1|outbound|departing)/i.test(line) || KR_TO_JP_LINE_RE.test(line)) {
      currentLeg = 'outbound';
    } else if (/(?:귀국|오는\s*편|돌아오는\s*편|복편|여정\s*2|구간\s*2|inbound|return)/i.test(line) || JP_TO_KR_LINE_RE.test(line)) {
      currentLeg = 'inbound';
    } else if (inFnoRe && inFnoRe.test(line) && !(outFnoRe && outFnoRe.test(line))) {
      currentLeg = 'inbound';
    } else if (outFnoRe && outFnoRe.test(line) && currentLeg !== 'inbound') {
      currentLeg = 'outbound';
    }

    if (ts.length === 0) continue;
    for (const t of ts) allFlightTimes.push(t);

    if (currentLeg === 'outbound') {
      if (ts.length >= 2) {
        if (!outboundDepTime) outboundDepTime = ts[0];
        if (!outboundArrTime) outboundArrTime = ts[1];
      } else {
        const prevLineNoTimes = i > 0 && extractTimesFromLine(lines[i - 1]).length === 0 ? lines[i - 1] : '';
        const ctx = `${prevLineNoTimes} ${line}`;
        const hasArrHint = /(?:도착|arr(?:iv(?:al|e)?)?)/i.test(ctx) && !/(?:출발|dep(?:art(?:ure)?)?)/i.test(ctx);
        const hasDepHint = /(?:출발|dep(?:art(?:ure)?)?)/i.test(ctx) && !/(?:도착|arr(?:iv(?:al|e)?)?)/i.test(ctx);
        if (hasArrHint) {
          if (!outboundArrTime) outboundArrTime = ts[0];
        } else if (hasDepHint) {
          if (!outboundDepTime) outboundDepTime = ts[0];
        } else if (!outboundDepTime) {
          outboundDepTime = ts[0];
        } else if (!outboundArrTime) {
          outboundArrTime = ts[0];
        }
      }
    } else if (currentLeg === 'inbound') {
      if (ts.length >= 2) {
        if (!inboundDepTime) inboundDepTime = ts[0];
        if (!inboundArrTime) inboundArrTime = ts[1];
      } else {
        const prevLineNoTimes = i > 0 && extractTimesFromLine(lines[i - 1]).length === 0 ? lines[i - 1] : '';
        const ctx = `${prevLineNoTimes} ${line}`;
        const hasArrHint = /(?:도착|arr(?:iv(?:al|e)?)?)/i.test(ctx) && !/(?:출발|dep(?:art(?:ure)?)?)/i.test(ctx);
        const hasDepHint = /(?:출발|dep(?:art(?:ure)?)?)/i.test(ctx) && !/(?:도착|arr(?:iv(?:al|e)?)?)/i.test(ctx);
        if (hasArrHint) {
          if (!inboundArrTime) inboundArrTime = ts[0];
        } else if (hasDepHint) {
          if (!inboundDepTime) inboundDepTime = ts[0];
        } else if (!inboundDepTime) {
          inboundDepTime = ts[0];
        } else if (!inboundArrTime) {
          inboundArrTime = ts[0];
        }
      }
    }
  }

  if (isInboundOnlyDoc) {
    if (!inboundDepTime && allFlightTimes.length >= 1) inboundDepTime = allFlightTimes[0];
    if (!inboundArrTime && allFlightTimes.length >= 2) inboundArrTime = allFlightTimes[1];
  } else if (!outboundDepTime && !outboundArrTime && !inboundDepTime && !inboundArrTime) {
    if (allFlightTimes.length >= 4) {
      [outboundDepTime, outboundArrTime, inboundDepTime, inboundArrTime] = allFlightTimes;
    } else if (allFlightTimes.length === 3) {
      [outboundDepTime, outboundArrTime, inboundDepTime] = allFlightTimes;
    } else if (allFlightTimes.length === 2) {
      [outboundDepTime, outboundArrTime] = allFlightTimes;
    } else if (allFlightTimes.length === 1) {
      [outboundDepTime] = allFlightTimes;
    }
  } else {
    if (outboundDepTime && !outboundArrTime && allFlightTimes.length >= 2) {
      const depPos = allFlightTimes.indexOf(outboundDepTime);
      if (depPos >= 0 && depPos + 1 < allFlightTimes.length) {
        const cand = allFlightTimes[depPos + 1];
        if (!inboundDepTime || cand !== inboundDepTime || allFlightTimes.filter((x) => x === cand).length > 1) {
          outboundArrTime = cand;
        }
      }
    }
    if (inboundDepTime && !inboundArrTime && allFlightTimes.length >= 2) {
      const inPos = allFlightTimes.lastIndexOf(inboundDepTime);
      if (inPos >= 0 && inPos + 1 < allFlightTimes.length) {
        inboundArrTime = allFlightTimes[inPos + 1];
      }
    }
  }

  const arrInfo = arrAirport ? AIRPORT_CITY_MAP[arrAirport] : null;
  const depInfo = depAirport ? AIRPORT_CITY_MAP[depAirport] : null;
  const destinationKey = arrInfo?.destinationKey || '';

  const matchedFields = [];
  if (passengerName) matchedFields.push('passengerName');
  if (agencyRef) matchedFields.push('agencyRef');
  if (ticketNo) matchedFields.push('ticketNo');
  if (airlineRef) matchedFields.push('airlineRef');
  if (flightCostKrw > 0) matchedFields.push('flightCostKrw');
  if (startDate) matchedFields.push('startDate');
  if (endDate) matchedFields.push('endDate');
  if (depAirport) matchedFields.push('depAirport');
  if (arrAirport) matchedFields.push('arrAirport');
  if (airline) matchedFields.push('airline');
  if (outboundFlightNo) matchedFields.push('outboundFlightNo');
  if (inboundFlightNo) matchedFields.push('inboundFlightNo');
  if (outboundDepTime) matchedFields.push('outboundDepTime');
  if (outboundArrTime) matchedFields.push('outboundArrTime');
  if (inboundDepTime) matchedFields.push('inboundDepTime');
  if (inboundArrTime) matchedFields.push('inboundArrTime');

  return {
    passengerName,
    agencyRef,
    ticketNo,
    airlineRef,
    flightCostKrw,
    startDate,
    endDate,
    depAirport,
    arrAirport,
    depCity: depInfo?.cityLabel || '',
    arrCity: arrInfo?.cityLabel || '',
    destinationKey,
    airline,
    outboundFlightNo,
    inboundFlightNo,
    outboundDepTime,
    outboundArrTime,
    inboundDepTime,
    inboundArrTime,
    passengers,
    matchedFields,
  };
}

export function mergeParsedFlightBookings(parsedList = []) {
  const valid = (Array.isArray(parsedList) ? parsedList : []).filter((p) => p && typeof p === 'object');
  const merged = {
    passengerName: '',
    agencyRef: '',
    ticketNo: '',
    airlineRef: '',
    flightCostKrw: 0,
    startDate: '',
    endDate: '',
    depAirport: '',
    arrAirport: '',
    depCity: '',
    arrCity: '',
    destinationKey: '',
    airline: '',
    outboundFlightNo: '',
    inboundFlightNo: '',
    outboundDepTime: '',
    outboundArrTime: '',
    inboundDepTime: '',
    inboundArrTime: '',
    passengers: [],
    matchedFields: [],
  };

  const strKeys = [
    'passengerName',
    'agencyRef',
    'ticketNo',
    'airlineRef',
    'startDate',
    'endDate',
    'depAirport',
    'arrAirport',
    'depCity',
    'arrCity',
    'destinationKey',
    'airline',
    'outboundFlightNo',
    'inboundFlightNo',
    'outboundDepTime',
    'outboundArrTime',
    'inboundDepTime',
    'inboundArrTime',
  ];

  const paxMap = new Map();
  const collectedDates = [];
  for (const item of valid) {
    if (typeof item.startDate === 'string' && isIsoDateString(item.startDate)) {
      collectedDates.push(item.startDate.trim());
    }
    if (typeof item.endDate === 'string' && isIsoDateString(item.endDate)) {
      collectedDates.push(item.endDate.trim());
    }

    const itemOutFno = typeof item.outboundFlightNo === 'string' ? item.outboundFlightNo.trim() : '';
    const itemInFno = typeof item.inboundFlightNo === 'string' ? item.inboundFlightNo.trim() : '';
    const itemOutDep = typeof item.outboundDepTime === 'string' ? item.outboundDepTime.trim() : '';
    const itemOutArr = typeof item.outboundArrTime === 'string' ? item.outboundArrTime.trim() : '';
    const itemInDep = typeof item.inboundDepTime === 'string' ? item.inboundDepTime.trim() : '';
    const itemInArr = typeof item.inboundArrTime === 'string' ? item.inboundArrTime.trim() : '';

    // 두 장 이상의 별도 항공권 이미지(가는편/오는편 분할)일 때 두 번째 이미지의 편명·시각을 오는편으로 승격
    if (merged.outboundFlightNo && itemOutFno && itemOutFno !== merged.outboundFlightNo && !merged.inboundFlightNo) {
      merged.inboundFlightNo = itemOutFno;
    }
    const itemStart = typeof item.startDate === 'string' && isIsoDateString(item.startDate) ? item.startDate.trim() : '';
    const shouldPromoteToInboundTimes =
      Boolean(merged.outboundDepTime || merged.outboundArrTime) &&
      Boolean(itemOutDep || itemOutArr) &&
      !itemInDep &&
      !merged.inboundDepTime &&
      ((itemOutFno && merged.outboundFlightNo && itemOutFno !== merged.outboundFlightNo) ||
        (itemStart && merged.startDate && itemStart > merged.startDate) ||
        itemOutDep !== merged.outboundDepTime ||
        itemOutArr !== merged.outboundArrTime);

    if (shouldPromoteToInboundTimes) {
      if (itemOutDep) merged.inboundDepTime = itemOutDep;
      if (itemOutArr) merged.inboundArrTime = itemOutArr;
    }

    for (const k of strKeys) {
      if (k === 'startDate' || k === 'endDate') continue;
      if (!merged[k] && typeof item[k] === 'string' && item[k].trim()) {
        merged[k] = item[k].trim();
      }
    }
    if (!merged.flightCostKrw && Number(item.flightCostKrw) > 0) {
      merged.flightCostKrw = Math.round(Number(item.flightCostKrw));
    }
    const itemPax = Array.isArray(item.passengers) && item.passengers.length > 0
      ? item.passengers
      : item.passengerName || item.ticketNo
        ? [{ passengerName: item.passengerName || '', ticketNo: item.ticketNo || '', agencyRef: item.agencyRef || '', airlineRef: item.airlineRef || '' }]
        : [];
    for (const p of itemPax) {
      const nameKey = (p.passengerName || '').toUpperCase();
      const tktKey = p.ticketNo || '';
      const key = tktKey || nameKey;
      if (!key) continue;
      if (paxMap.has(key)) {
        const prev = paxMap.get(key);
        paxMap.set(key, {
          passengerName: prev.passengerName || p.passengerName || '',
          ticketNo: prev.ticketNo || p.ticketNo || '',
          agencyRef: prev.agencyRef || p.agencyRef || item.agencyRef || '',
          airlineRef: prev.airlineRef || p.airlineRef || item.airlineRef || '',
        });
      } else {
        paxMap.set(key, {
          passengerName: p.passengerName || '',
          ticketNo: p.ticketNo || '',
          agencyRef: p.agencyRef || item.agencyRef || '',
          airlineRef: p.airlineRef || item.airlineRef || '',
        });
      }
    }
  }
  const uniqueDates = [...new Set(collectedDates)].sort();
  if (uniqueDates.length >= 1) {
    merged.startDate = uniqueDates[0];
  }
  if (uniqueDates.length >= 2) {
    const later = uniqueDates.find((d) => d > merged.startDate);
    if (later) merged.endDate = later;
  }
  if (merged.startDate && (!merged.endDate || merged.endDate < merged.startDate)) {
    merged.endDate = addDaysToIsoDate(merged.startDate, 2);
  }
  merged.passengers = [...paxMap.values()];
  for (const k of strKeys) {
    if (merged[k]) merged.matchedFields.push(k);
  }
  if (merged.flightCostKrw > 0) merged.matchedFields.push('flightCostKrw');
  return merged;
}

export function parseAccommodationBookingText(rawText) {
  const text = typeof rawText === 'string' ? rawText.replace(/\r\n/g, '\n') : '';
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);

  let name = '';
  for (const line of lines) {
    const m = line.match(
      /(?:숙소명|호텔명|숙소|호텔|예약\s*숙소|hotel(?:\s*name)?|property|accommodation|ホテル名?|宿泊先)\s*[:：-]\s*(.+)/i,
    );
    if (m && m[1].trim()) {
      name = m[1].trim().slice(0, 80);
      break;
    }
  }
  if (!name) {
    for (const line of lines) {
      if (/(?:호텔|리조트|레지던스|미마루|헨나|소테츠|그랜드|hotel|inn|resort|mimaru|henn|sotetsu|ホテル)/i.test(line) && !/(?:주소|address|住所|체크인|체크아웃)/i.test(line)) {
        name = line.slice(0, 80);
        break;
      }
    }
  }

  let address = '';
  for (const line of lines) {
    const m = line.match(/(?:숙소\s*주소|호텔\s*주소|주소|위치|address|住所|所在地)\s*[:：-]\s*(.+)/i);
    if (m && m[1].trim()) {
      address = m[1].trim().slice(0, 140);
      break;
    }
  }
  if (!address) {
    for (const line of lines) {
      if (/(?:大阪府|大阪市|〒\s?\d{3}-?\d{4}|Osaka.*(?:Chuo|Kita|Naniwa|Nishi)|Chome)/i.test(line)) {
        address = line.slice(0, 140);
        break;
      }
    }
  }

  let area = '';
  for (const line of lines) {
    const m = line.match(/(?:권역|역|지역|area|station|エリア|最寄駅)\s*[:：-]\s*(.+)/i);
    if (m && m[1].trim()) {
      area = m[1].trim().slice(0, 60);
      break;
    }
  }
  if (!area) {
    const areaKeywords = [
      { re: /우메다|梅田|umeda/i, label: '우메다' },
      { re: /신사이바시|心斎橋|shinsaibashi|아메무라/i, label: '신사이바시' },
      { re: /구로몬|닛폰바시|니폰바시|日本橋|kuromon/i, label: '난바 · 닛폰바시' },
      { re: /도톤보리|난바|道頓堀|難波|dotonbori|namba/i, label: '난바 · 도톤보리' },
      { re: /신세카이|텐노지|新世界|天王寺|shinsekai/i, label: '신세카이 · 텐노지' },
    ];
    for (const kw of areaKeywords) {
      if (kw.re.test(`${name} ${address} ${text}`)) {
        area = kw.label;
        break;
      }
    }
  }

  const CHECK_IN_RE = /(?:체크인|입실|check[-\s]?in|チェックイン)/i;
  const CHECK_OUT_RE = /(?:체크아웃|퇴실|check[-\s]?out|チェックアウト)/i;
  const STOP_SECTION_RE =
    /^(?:숙소명|호텔명|숙소\s*주소|호텔\s*주소|주소|위치|권역|메모|예약\s*번호|참고|객실|투숙객|총액|결제|요금|address|hotel|room|guest|note|memo|total|price|住所|備考)/i;

  const contentLines = lines.filter((line, idx) => {
    const lineTimes = extractClockTimesFromText(line, { allowHourOnly: true });
    return !isLikelyPhoneStatusBarLine(line, idx, lineTimes, lines.length);
  });

  // 한 줄에 체크인·체크아웃이 함께 표기된 경우 두 번째 라벨 직전에서 분리
  const segments = [];
  for (const line of contentLines) {
    const mIn = line.match(CHECK_IN_RE);
    const mOut = line.match(CHECK_OUT_RE);
    if (mIn && mOut) {
      const splitIdx = Math.max(mIn.index, mOut.index);
      const firstPart = line.slice(0, splitIdx).trim();
      const secondPart = line.slice(splitIdx).trim();
      if (firstPart) segments.push(firstPart);
      if (secondPart) segments.push(secondPart);
    } else {
      segments.push(line);
    }
  }

  let inDate = '';
  let inTime = '';
  let inRawRest = '';
  let outDate = '';
  let outTime = '';
  let outRawRest = '';

  const parseSegmentBlock = (startIdx, labelMatch, oppositeRe) => {
    const line = segments[startIdx];
    const rest = line.slice(labelMatch.index + labelMatch[0].length).replace(/^\s*[:：-]\s*/, '').trim();
    let date = extractIsoDateFromBookingText(rest);
    let time = extractClockTimesFromText(rest, { allowHourOnly: true })[0] || '';
    const rawParts = rest ? [rest] : [];

    for (let j = startIdx + 1; j <= Math.min(segments.length - 1, startIdx + 2); j += 1) {
      if (date && time) break;
      const nextLine = segments[j];
      if (oppositeRe.test(nextLine) || STOP_SECTION_RE.test(nextLine)) break;
      if (!date) date = extractIsoDateFromBookingText(nextLine);
      if (!time) time = extractClockTimesFromText(nextLine, { allowHourOnly: true })[0] || '';
      if (nextLine) rawParts.push(nextLine);
    }

    return { date, time, rawRest: rawParts.join(' ').trim() };
  };

  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    if (!inTime && !inDate && !inRawRest) {
      const mIn = seg.match(CHECK_IN_RE);
      if (mIn) {
        const res = parseSegmentBlock(i, mIn, CHECK_OUT_RE);
        inDate = res.date;
        inTime = res.time;
        inRawRest = res.rawRest;
        continue;
      }
    }
    if (!outTime && !outDate && !outRawRest) {
      const mOut = seg.match(CHECK_OUT_RE);
      if (mOut) {
        const res = parseSegmentBlock(i, mOut, CHECK_IN_RE);
        outDate = res.date;
        outTime = res.time;
        outRawRest = res.rawRest;
      }
    }
  }

  const allDates = extractAllIsoDatesFromBookingText(contentLines.join('\n'));
  const startDate = inDate || allDates[0] || '';
  let endDate = outDate || (allDates.length >= 2 ? allDates[1] : '');
  if (startDate && (!endDate || endDate < startDate)) {
    endDate = addDaysToIsoDate(startDate, 2);
  }

  let checkIn = '';
  if (inDate && inTime) checkIn = `${inDate} ${inTime}`;
  else if (inTime) checkIn = startDate ? `${startDate} ${inTime}` : inTime;
  else if (inDate) checkIn = inDate;
  else if (inRawRest) checkIn = inRawRest.slice(0, 50);

  let checkOut = '';
  if (outDate && outTime) checkOut = `${outDate} ${outTime}`;
  else if (outTime) checkOut = endDate ? `${endDate} ${outTime}` : outTime;
  else if (outDate) checkOut = outDate;
  else if (outRawRest) checkOut = outRawRest.slice(0, 50);

  const memoParts = [];
  for (const line of lines) {
    const m = line.match(/(?:메모|냉장고|객실|예약\s*번호|참고|note|memo|confirmation|備考)\s*[:：-]\s*(.+)/i);
    if (m && m[1].trim()) {
      memoParts.push(m[1].trim());
      if (memoParts.length >= 2) break;
    }
  }
  const memo = memoParts.join(' · ').slice(0, 160);

  // 박수 추출 (체크인~체크아웃 날짜 차이 우선, 없으면 텍스트 'N박/N nights/N泊')
  let parsedNights = 0;
  if (startDate && endDate && endDate > startDate) {
    const d = diffIsoDays(startDate, endDate);
    if (d > 0) parsedNights = Math.max(1, Math.min(30, d));
  }
  if (!parsedNights) {
    const nightsMatch = text.match(/(\d{1,2})\s*(?:박|nights?|泊)/i);
    if (nightsMatch) {
      const n = Number(nightsMatch[1]);
      if (Number.isFinite(n) && n >= 1) {
        parsedNights = Math.max(1, Math.min(30, Math.round(n)));
      }
    }
  }

  const extractCostFromText = (rawStr) => {
    const s = String(rawStr || '');
    if (!s) return null;
    const krwMan = s.match(/(\d+(?:\.\d+)?)\s*만\s*원/);
    if (krwMan) {
      const val = Math.round(Number(krwMan[1]) * 10000);
      if (val >= 1000 && val <= 50000000) return { amount: val, currency: 'KRW' };
    }
    const jpyMatch =
      s.match(/(?:¥|￥|JPY\s*)([\d,]{3,})/i) || s.match(/([\d,]{3,})\s*(?:엔|円|JPY\b)/i);
    if (jpyMatch) {
      const val = Math.round(Number(jpyMatch[1].replace(/,/g, '')));
      if (Number.isFinite(val) && val >= 1000 && val <= 50000000) {
        return { amount: val, currency: 'JPY' };
      }
    }
    const krwMatch =
      s.match(/(?:₩|KRW\s*)([\d,]{4,})/i) || s.match(/([\d,]{4,})\s*(?:원|KRW\b)/i);
    if (krwMatch) {
      const val = Math.round(Number(krwMatch[1].replace(/,/g, '')));
      if (Number.isFinite(val) && val >= 1000 && val <= 50000000) {
        return { amount: val, currency: 'KRW' };
      }
    }
    return null;
  };

  const NIGHTLY_LABEL_RE =
    /(?:1박|박당|박\s*당|객실\s*1박|per\s*night|\/\s*(?:night|박|泊)|nightly|1泊|泊あたり)/i;
  const TOTAL_LABEL_RE =
    /(?:총\s*(?:숙박비|결제|요금|금액|합계)|결제\s*(?:금액|예정|총액)|숙박\s*총액|total\s*(?:price|amount|cost|charge)?|grand\s*total|合計|総額|お支払い)/i;
  const GENERIC_COST_LABEL_RE = /(?:숙박\s*요금|객실\s*요금|요금|금액|가격|price|rate|charge|fee|料金)/i;

  let nightlyCost = 0;
  let nightlyCostCurrency = '';
  let totalCost = 0;
  let totalCostCurrency = '';
  let genericCost = null;

  for (let i = 0; i < contentLines.length; i += 1) {
    const line = contentLines[i];
    const nextLine = contentLines[i + 1] || '';
    const isNightly = NIGHTLY_LABEL_RE.test(line);
    const isTotal = TOTAL_LABEL_RE.test(line);
    if (isNightly && !nightlyCost) {
      const found = extractCostFromText(line) || extractCostFromText(nextLine);
      if (found) {
        nightlyCost = found.amount;
        nightlyCostCurrency = found.currency;
      }
    }
    if (isTotal && !totalCost) {
      const found = extractCostFromText(line) || extractCostFromText(nextLine);
      if (found) {
        totalCost = found.amount;
        totalCostCurrency = found.currency;
      }
    }
    if (!isNightly && !isTotal && !genericCost && GENERIC_COST_LABEL_RE.test(line)) {
      const found = extractCostFromText(line) || extractCostFromText(nextLine);
      if (found) genericCost = found;
    }
  }

  if (!nightlyCost && !totalCost && genericCost) {
    totalCost = genericCost.amount;
    totalCostCurrency = genericCost.currency;
  }

  const effectiveNights = parsedNights > 0 ? parsedNights : 2;
  if (!nightlyCost && totalCost > 0) {
    nightlyCost = Math.round(totalCost / effectiveNights);
    nightlyCostCurrency = totalCostCurrency;
  } else if (!totalCost && nightlyCost > 0) {
    totalCost = nightlyCost * effectiveNights;
    totalCostCurrency = nightlyCostCurrency;
  }

  const finalCurrency = sanitizeAccommodationCurrency(
    nightlyCostCurrency || totalCostCurrency || 'KRW',
    'KRW',
  );
  const nights = parsedNights || (nightlyCost > 0 || totalCost > 0 ? effectiveNights : 0);

  const matchedFields = [];
  if (name) matchedFields.push('name');
  if (area) matchedFields.push('area');
  if (address) matchedFields.push('address');
  if (checkIn) matchedFields.push('checkIn');
  if (checkOut) matchedFields.push('checkOut');
  if (startDate) matchedFields.push('startDate');
  if (endDate) matchedFields.push('endDate');
  if (memo) matchedFields.push('memo');
  if (nightlyCost > 0) {
    matchedFields.push('nightlyCost', 'nightlyCostCurrency');
  }
  if (totalCost > 0) {
    matchedFields.push('totalCost');
  }

  return {
    name,
    area,
    address,
    checkIn,
    checkOut,
    startDate,
    endDate,
    memo,
    nightlyCost,
    nightlyCostCurrency: nightlyCost > 0 || totalCost > 0 ? finalCurrency : '',
    totalCost,
    totalCostCurrency: totalCost > 0 || nightlyCost > 0 ? finalCurrency : '',
    nights,
    matchedFields,
  };
}

export function parseClinicBookingText(rawText) {
  const text = typeof rawText === 'string' ? rawText.replace(/\r\n/g, '\n') : '';
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);

  let name = '';
  for (const line of lines) {
    const m = line.match(
      /(?:병원명|클리닉명|병원|클리닉|지점|clinic(?:\s*name)?|hospital|クリニック名?|医院名?|病院名?)\s*[:：-]\s*(.+)/i,
    );
    if (m && m[1].trim()) {
      name = m[1].trim().slice(0, 80);
      break;
    }
  }
  if (!name) {
    for (const line of lines) {
      if (/(?:클리닉|의원|병원|피부과|clinic|hospital|クリニック|医院|病院)/i.test(line) && !/(?:주소|address|住所)/i.test(line)) {
        name = line.slice(0, 80);
        break;
      }
    }
  }

  const CLINIC_DATETIME_LABEL_RE =
    /(?:예약\s*일시|진료\s*일시|방문\s*일시|예약\s*날짜|예약\s*시간|진료\s*시간|방문\s*시간|예약일|방문일|일시|appointment|date\s*&?\s*time|reservation\s*(?:date|time)|予約日時|診療日時|来院日時)/i;
  const CLINIC_OTHER_LABEL_RE =
    /^(?:병원명|클리닉명|병원\s*주소|주소|오시는\s*길|권역|예상\s*비용|진료비|금액|준비물|메모|안내사항|주의사항|예약\s*번호|clinic|address|fee|price|note|memo|住所|料金|備考)/i;
  const BUSINESS_HOURS_RE = /(?:영업\s*시간|운영\s*시간|휴무|휴진|business\s*hours|opening\s*hours)/i;

  const clinicContentLines = lines.filter((line, idx) => {
    const lineTimes = extractClockTimesFromText(line, { allowHourOnly: true });
    return !isLikelyPhoneStatusBarLine(line, idx, lineTimes, lines.length);
  });

  let labeledDate = '';
  let labeledTime = '';
  for (let i = 0; i < clinicContentLines.length; i += 1) {
    const line = clinicContentLines[i];
    if (BUSINESS_HOURS_RE.test(line)) continue;
    const m = line.match(CLINIC_DATETIME_LABEL_RE);
    if (!m) continue;
    const rest = line.slice(m.index + m[0].length).replace(/^\s*[:：-]\s*/, '').trim();
    if (!labeledDate) labeledDate = extractIsoDateFromBookingText(rest);
    if (!labeledTime) labeledTime = extractClockTimesFromText(rest, { allowHourOnly: true })[0] || '';
    for (let j = i + 1; j <= Math.min(clinicContentLines.length - 1, i + 2); j += 1) {
      if (labeledDate && labeledTime) break;
      const nextLine = clinicContentLines[j];
      if (
        CLINIC_DATETIME_LABEL_RE.test(nextLine) ||
        CLINIC_OTHER_LABEL_RE.test(nextLine) ||
        BUSINESS_HOURS_RE.test(nextLine)
      ) {
        break;
      }
      if (!labeledDate) labeledDate = extractIsoDateFromBookingText(nextLine);
      if (!labeledTime) labeledTime = extractClockTimesFromText(nextLine, { allowHourOnly: true })[0] || '';
    }
  }

  let fallbackDate = '';
  let fallbackTime = '';
  for (const line of clinicContentLines) {
    if (BUSINESS_HOURS_RE.test(line) || CLINIC_OTHER_LABEL_RE.test(line)) continue;
    if (!fallbackDate) fallbackDate = extractIsoDateFromBookingText(line);
    if (!fallbackTime) fallbackTime = extractClockTimesFromText(line, { allowHourOnly: true })[0] || '';
  }
  if (!fallbackDate) {
    for (const line of clinicContentLines) {
      if (BUSINESS_HOURS_RE.test(line)) continue;
      fallbackDate = extractIsoDateFromBookingText(line);
      if (fallbackDate) break;
    }
  }

  const parsedClinicDate = labeledDate || fallbackDate || '';
  const parsedClinicClock = labeledTime || fallbackTime || '';
  const visitTime = (
    parsedClinicDate && parsedClinicClock
      ? `${parsedClinicDate} ${parsedClinicClock}`
      : parsedClinicClock || parsedClinicDate
  ).slice(0, 50);

  let area = '';
  for (const line of lines) {
    const m = line.match(/(?:권역|출구|지역|위치|역|area|station|最寄駅|エリア)\s*[:：-]\s*(.+)/i);
    if (m && m[1].trim()) {
      area = m[1].trim().slice(0, 60);
      break;
    }
  }
  if (!area) {
    const areaKeywords = [
      { re: /신사이바시|心斎橋|shinsaibashi/i, label: '신사이바시' },
      { re: /우메다|梅田|umeda/i, label: '우메다' },
      { re: /난바|難波|namba/i, label: '난바' },
      { re: /도톤보리|道頓堀|dotonbori/i, label: '도톤보리' },
      { re: /텐노지|天王寺|tennoji/i, label: '텐노지' },
    ];
    for (const kw of areaKeywords) {
      if (kw.re.test(text)) {
        area = kw.label;
        break;
      }
    }
  }

  let address = '';
  for (const line of lines) {
    const m = line.match(/(?:병원\s*주소|주소|오시는\s*길|address|住所|所在地)\s*[:：-]\s*(.+)/i);
    if (m && m[1].trim()) {
      address = m[1].trim().slice(0, 140);
      break;
    }
  }
  if (!address) {
    for (const line of lines) {
      if (/(?:大阪府|大阪市|〒\s?\d{3}-?\d{4}|Osaka.*(?:Chuo|Kita|Naniwa|Nishi))/i.test(line)) {
        address = line.slice(0, 140);
        break;
      }
    }
  }

  let estimatedJpy = 0;
  const labeledJpyMatch = text.match(
    /(?:예상\s*(?:비용|금액|진료)|진료비|처방|총액|금액|fee|price|total|料金|費用|合計)\s*[:：-]?\s*(?:¥|￥|JPY)?\s*([\d,]{3,8})\s*(?:엔|円|JPY)?/i,
  );
  const rawJpyMatch = labeledJpyMatch || text.match(/(?:¥|￥|JPY)\s*([\d,]{3,8})\b|([\d,]{3,8})\s*(?:엔|円)/i);
  if (rawJpyMatch) {
    const num = Number((rawJpyMatch[1] || rawJpyMatch[2] || '').replace(/,/g, ''));
    if (Number.isFinite(num) && num >= 100 && num <= 5000000) {
      estimatedJpy = Math.round(num);
    }
  }

  const memoParts = [];
  for (const line of lines) {
    const m = line.match(/(?:메모|준비물|안내사항|주의사항|예약\s*번호|참고|note|memo|備考|持ち物)\s*[:：-]\s*(.+)/i);
    if (m && m[1].trim()) {
      memoParts.push(m[1].trim());
      if (memoParts.length >= 2) break;
    }
  }
  if (memoParts.length === 0) {
    for (const line of lines) {
      if (/(?:여권|보냉백|처방전|접수)/.test(line) && line !== name && line !== address) {
        memoParts.push(line);
        break;
      }
    }
  }
  const memo = memoParts.join(' · ').slice(0, 160);

  const visitDate = parsedClinicDate || extractIsoDateFromBookingText(visitTime || clinicContentLines.join('\n'));
  const matchedFields = [];
  if (name) matchedFields.push('name');
  if (area) matchedFields.push('area');
  if (visitTime) matchedFields.push('visitTime');
  if (visitDate) matchedFields.push('visitDate');
  if (address) matchedFields.push('address');
  if (estimatedJpy > 0) matchedFields.push('estimatedJpy');
  if (memo) matchedFields.push('memo');

  return {
    name,
    area,
    visitTime,
    visitDate,
    address,
    estimatedJpy,
    memo,
    matchedFields,
  };
}

export function applyParsedFlightBooking(state, parsed = {}) {
  if (!parsed || typeof parsed !== 'object') return state;
  const secretsPatch = {};
  for (const key of ['passengerName', 'agencyRef', 'ticketNo', 'airlineRef']) {
    if (typeof parsed[key] === 'string' && parsed[key].trim()) {
      secretsPatch[key] = parsed[key].trim();
    }
  }
  let nextState = Object.keys(secretsPatch).length > 0 ? updateBookingSecrets(state, secretsPatch) : state;

  const flightPatch = {};
  for (const key of [
    'airline',
    'outboundFlightNo',
    'inboundFlightNo',
    'depAirport',
    'arrAirport',
    'depCity',
    'arrCity',
    'destinationKey',
    'outboundDepTime',
    'outboundArrTime',
    'inboundDepTime',
    'inboundArrTime',
  ]) {
    if (typeof parsed[key] === 'string' && parsed[key].trim()) {
      flightPatch[key] = parsed[key].trim();
    }
  }
  if (typeof parsed.startDate === 'string' && isIsoDateString(parsed.startDate)) {
    flightPatch.outboundDate = parsed.startDate;
  }
  if (typeof parsed.endDate === 'string' && isIsoDateString(parsed.endDate)) {
    flightPatch.inboundDate = parsed.endDate;
  }
  if (Object.keys(flightPatch).length > 0) {
    nextState = updateFlightBooking(nextState, flightPatch);
  }

  if (Array.isArray(parsed.passengers) && parsed.passengers.length > 0) {
    for (const pax of parsed.passengers) {
      if (!pax || typeof pax !== 'object') continue;
      nextState = upsertFlightTicket(nextState, {
        passengerName: pax.passengerName || '',
        ticketNo: pax.ticketNo || '',
        agencyRef: pax.agencyRef || parsed.agencyRef || '',
        airlineRef: pax.airlineRef || parsed.airlineRef || '',
      });
    }
  }

  const cost = Number(parsed.flightCostKrw);
  if (Number.isFinite(cost) && cost > 0) {
    nextState = updateSettings(nextState, { flightCostKrw: Math.round(cost) });
  }
  if (typeof parsed.startDate === 'string' && isIsoDateString(parsed.startDate)) {
    nextState = updateTripPeriod(nextState, {
      startDate: parsed.startDate,
      endDate: typeof parsed.endDate === 'string' && isIsoDateString(parsed.endDate) ? parsed.endDate : '',
    });
  }
  return nextState;
}

export function applyParsedAccommodationBooking(state, parsed = {}) {
  if (!parsed || typeof parsed !== 'object') return state;
  const patch = {};
  for (const key of ['name', 'area', 'address', 'checkIn', 'checkOut', 'memo']) {
    if (typeof parsed[key] === 'string' && parsed[key].trim()) {
      patch[key] = parsed[key].trim();
    }
  }
  const startDate =
    (typeof parsed.startDate === 'string' && isIsoDateString(parsed.startDate) ? parsed.startDate : '') ||
    extractIsoDateFromBookingText(parsed.checkIn || '');
  const endDate =
    (typeof parsed.endDate === 'string' && isIsoDateString(parsed.endDate) ? parsed.endDate : '') ||
    extractIsoDateFromBookingText(parsed.checkOut || '');

  const parsedNightly = Number(parsed.nightlyCost);
  const parsedTotal = Number(parsed.totalCost);
  if (Number.isFinite(parsedNightly) && parsedNightly > 0) {
    patch.nightlyCost = Math.round(parsedNightly);
    patch.nightlyCostCurrency = sanitizeAccommodationCurrency(
      parsed.nightlyCostCurrency || parsed.totalCostCurrency,
      'KRW',
    );
  } else if (Number.isFinite(parsedTotal) && parsedTotal > 0) {
    const derivedNights =
      (Number(parsed.nights) > 0 ? Math.round(Number(parsed.nights)) : 0) ||
      diffIsoDays(startDate, endDate) ||
      computeAccommodationNights(state);
    patch.nightlyCost = Math.round(parsedTotal / Math.max(1, derivedNights));
    patch.nightlyCostCurrency = sanitizeAccommodationCurrency(
      parsed.totalCostCurrency || parsed.nightlyCostCurrency,
      'KRW',
    );
  }

  let nextState = Object.keys(patch).length > 0 ? updateAccommodation(state, patch) : state;
  if (startDate) {
    nextState = updateTripPeriod(nextState, { startDate, endDate });
  }
  return nextState;
}

export function computeDay3DepartureCountdown(state, tripData, options = null) {
  const inbDefault = tripData?.flights?.inbound || {};
  const overrideRaw = typeof options?.inboundDepTime === 'string' ? options.inboundDepTime.trim() : '';
  const overrideMin = /^\d{1,2}:\d{2}$/.test(overrideRaw) ? parseTimeToMinutes(overrideRaw) : null;
  const userInboundRaw = typeof state?.flightBooking?.inboundDepTime === 'string' ? state.flightBooking.inboundDepTime.trim() : '';
  const userInboundMin = /^\d{1,2}:\d{2}$/.test(userInboundRaw) ? parseTimeToMinutes(userInboundRaw) : null;
  const defaultInboundMin = parseTimeToMinutes(inbDefault.depTime || '14:50') ?? 14 * 60 + 50;
  const isUserFlightConfigured = Number.isFinite(overrideMin) || Number.isFinite(userInboundMin);
  const flightDepMin = Number.isFinite(overrideMin)
    ? overrideMin
    : Number.isFinite(userInboundMin)
      ? userInboundMin
      : defaultInboundMin;
  const flightDepTime = formatMinutesToTime(flightDepMin);

  const dest = resolveTripDestination(state);
  const airportBufferMin = 150; // 2시간 30분 전 도착 권장
  const checkinBufferMin = 60; // 출발 1시간 전 수속 마감 참고

  let transitMin = dest.isOsaka ? 45 : 50; // 기본 난카이 라피트/공항급행 + 승차 여유
  let transitLabel = dest.isOsaka ? '난카이 라피트/공항급행 + 승차 여유' : '공항철도·이동 여유';
  const day3 = (tripData?.days || []).find((d) => d.id === 'day3');
  const airportSpot =
    (day3?.spots || []).find((s) => s.id === 'd3-airport-move') ||
    (day3?.spots || []).find((s) => s.deadlineType === 'airport');
  const selectedId = airportSpot ? state?.transitSelections?.[airportSpot.id] : null;
  let selectedOpt = null;
  if (airportSpot && Array.isArray(airportSpot.transitOptions)) {
    selectedOpt = selectedId
      ? airportSpot.transitOptions.find((o) => o.id === selectedId) || null
      : null;
    if (selectedOpt && Number(selectedOpt.durationMin) > 0) {
      transitMin = Math.max(30, Math.min(90, Number(selectedOpt.durationMin) + 10));
      if (selectedOpt.label) transitLabel = String(selectedOpt.label).trim();
    }
  }
  const planFor = (opt) => (dest.isOsaka ? buildDeparturePlan(opt, flightDepMin, tripData, day3?.isoDate, getSpotDuration(state, 'd3-airport-move')) : null);
  const plan = planFor(selectedOpt || airportSpot?.transitOptions?.[0] || null);
  if (plan) transitMin = plan.targetMin - plan.rideStart;

  const wrapMin = (m) => ((m % 1440) + 1440) % 1440;
  const airportArriveTime = formatMinutesToTime(wrapMin(flightDepMin - airportBufferMin));
  const cityDepartDeadline = formatMinutesToTime(wrapMin(flightDepMin - airportBufferMin - transitMin));
  const baggagePrepTime = formatMinutesToTime(
    wrapMin(plan ? plan.startMin : flightDepMin - airportBufferMin - transitMin - 15),
  );
  const checkinCloseTime = formatMinutesToTime(wrapMin(flightDepMin - checkinBufferMin));
  const hubLabel = dest.isOsaka ? '난카이 난바역' : dest.zoneLabel || '도심 출발역';
  const airportLabel = dest.isOsaka
    ? '간사이공항 (KIX)'
    : dest.airportName
      ? dest.airportCode && !dest.airportName.includes(dest.airportCode)
        ? `${dest.airportName} (${dest.airportCode})`
        : dest.airportName
      : state?.flightBooking?.arrAirport || '출발 공항';

  const transitOptionsSummary =
    airportSpot && Array.isArray(airportSpot.transitOptions)
      ? airportSpot.transitOptions.map((opt) => {
          const optPlan = planFor(opt);
          const optTransitMin = optPlan
            ? optPlan.targetMin - optPlan.rideStart
            : Math.max(30, Math.min(90, Number(opt.durationMin || 35) + 10));
          return {
            id: opt.id,
            icon: opt.icon || '🚄',
            label: opt.label,
            durationMin: Number(opt.durationMin || 0),
            totalTransitMin: optTransitMin,
            departDeadline: formatMinutesToTime(wrapMin(flightDepMin - airportBufferMin - optTransitMin)),
            selected: Boolean(selectedOpt && selectedOpt.id === opt.id),
          };
        })
      : [];

  const stationDeadlineLabel = dest.isOsaka ? '난바역 출발 마감' : '시내 출발 마감';
  const steps = [
    { id: 'baggage', label: '수하물·코인라커 정리', time: baggagePrepTime, detail: plan ? '이 시각에 시작' : '출발 15분 전 마감' },
    { id: 'station', label: stationDeadlineLabel, time: cityDepartDeadline, detail: `${hubLabel} (${transitMin}분)` },
    { id: 'airport', label: '공항 도착 권장', time: airportArriveTime, detail: '출발 2시간 30분 전' },
    { id: 'checkin', label: '수속 마감 참고', time: checkinCloseTime, detail: '출발 60분 전' },
    { id: 'flight', label: '귀국편 출발', time: flightDepTime, detail: airportLabel },
  ];

  return {
    flightDepTime,
    flightNo: String(state?.flightBooking?.inboundFlightNo || inbDefault.flightNo || '').trim(),
    airline: String(state?.flightBooking?.airline || inbDefault.airline || '').trim(),
    airportLabel,
    hubLabel,
    isUserFlightConfigured,
    airportBufferMin,
    transitMin,
    transitLabel,
    airportArriveTime,
    cityDepartDeadline,
    nambaDepartDeadline: cityDepartDeadline,
    stationDeadlineLabel,
    baggagePrepTime,
    checkinCloseTime,
    transitOptionsSummary,
    steps,
  };
}

export function applyParsedClinicBooking(state, parsed = {}) {
  if (!parsed || typeof parsed !== 'object') return state;
  const patch = {};
  for (const key of ['name', 'area', 'visitTime', 'address', 'memo']) {
    if (typeof parsed[key] === 'string' && parsed[key].trim()) {
      patch[key] = parsed[key].trim();
    }
  }
  const est = Number(parsed.estimatedJpy);
  if (Number.isFinite(est) && est > 0) {
    patch.estimatedJpy = Math.round(est);
  }
  let nextState = Object.keys(patch).length > 0 ? updateClinicBooking(state, patch) : state;
  const visitDate =
    (typeof parsed.visitDate === 'string' && isIsoDateString(parsed.visitDate) ? parsed.visitDate : '') ||
    extractIsoDateFromBookingText(parsed.visitTime || '');
  if (visitDate && !hasConfiguredTripPeriod(nextState)) {
    const startDate = addDaysToIsoDate(visitDate, -1);
    const endDate = addDaysToIsoDate(visitDate, 1);
    if (startDate) {
      nextState = updateTripPeriod(nextState, { startDate, endDate });
    }
  }
  return nextState;
}

export function toggleShowSensitive(state) {
  return {
    ...state,
    showSensitive: !state.showSensitive,
  };
}

export function toggleChecklistItem(state, itemId) {
  if (!itemId) return state;
  const prevChecked = Array.isArray(state?.checkedItems) ? state.checkedItems : [];
  const prevSkipped = Array.isArray(state?.skippedChecklistItems) ? state.skippedChecklistItems : [];
  const exists = prevChecked.includes(itemId);
  return {
    ...state,
    checkedItems: exists
      ? prevChecked.filter((id) => id !== itemId)
      : [...prevChecked, itemId],
    skippedChecklistItems: exists
      ? prevSkipped
      : prevSkipped.filter((id) => id !== itemId),
  };
}

export function toggleChecklistSkip(state, itemId) {
  if (!itemId) return state;
  const prevSkipped = Array.isArray(state?.skippedChecklistItems) ? state.skippedChecklistItems : [];
  const prevChecked = Array.isArray(state?.checkedItems) ? state.checkedItems : [];
  const exists = prevSkipped.includes(itemId);
  return {
    ...state,
    skippedChecklistItems: exists
      ? prevSkipped.filter((id) => id !== itemId)
      : [...prevSkipped, itemId],
    checkedItems: exists
      ? prevChecked
      : prevChecked.filter((id) => id !== itemId),
  };
}

export function computeChecklistProgress(tripData, state) {
  const checkedSet = new Set(Array.isArray(state?.checkedItems) ? state.checkedItems : []);
  const skippedSet = new Set(Array.isArray(state?.skippedChecklistItems) ? state.skippedChecklistItems : []);
  const personalItems = Array.isArray(tripData?.checklist?.personal) ? tripData.checklist.personal : [];
  const preItems = Array.isArray(tripData?.checklist?.preTrip) ? tripData.checklist.preTrip : [];
  const inItems = Array.isArray(tripData?.checklist?.inTrip) ? tripData.checklist.inTrip : [];

  const summarizeGroup = (items) => {
    const validIds = items.map((item) => item?.id).filter((id) => typeof id === 'string' && id);
    const activeValidIds = validIds.filter((id) => !skippedSet.has(id));
    const skipped = validIds.length - activeValidIds.length;
    const total = activeValidIds.length;
    const completed = activeValidIds.filter((id) => checkedSet.has(id)).length;
    const remaining = Math.max(0, total - completed);
    const percent = total > 0 ? Math.round((completed / total) * 100) : skipped > 0 ? 100 : 0;
    return { total, completed, remaining, skipped, percent };
  };

  const personal = summarizeGroup(personalItems);
  const preTrip = summarizeGroup(preItems);
  const inTrip = summarizeGroup(inItems);
  const total = personal.total + preTrip.total + inTrip.total;
  const completed = personal.completed + preTrip.completed + inTrip.completed;
  const skipped = personal.skipped + preTrip.skipped + inTrip.skipped;
  const remaining = Math.max(0, total - completed);
  const percent = total > 0 ? Math.round((completed / total) * 100) : skipped > 0 ? 100 : 0;

  return {
    total,
    completed,
    remaining,
    skipped,
    percent,
    groups: {
      personal,
      preTrip,
      inTrip,
    },
  };
}

function stripParentheticalText(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/\([^)]*\)|（[^）]*）/g, '')
    .split('\n')
    .map((line) => line.replace(/[ \t]{2,}/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

export function formatDiningPhrase(phrase, travelerCount = 3) {
  if (!phrase || typeof phrase !== 'object') return null;
  const count = clampTravelerCount(travelerCount, 3);
  if (!phrase.isPartyCount) {
    return {
      ...phrase,
      ko: stripParentheticalText(phrase.ko || ''),
      jp: stripParentheticalText(phrase.jp || ''),
      pron: stripParentheticalText(phrase.pron || ''),
    };
  }
  const pronMap = {
    1: '히토리데스',
    2: '후타리데스',
    3: '산닌데스',
    4: '요닌데스',
    5: '고닌데스',
    6: '로쿠닌데스',
  };
  return {
    ...phrase,
    ko: `${count}명입니다`,
    jp: `${count}名です`,
    pron: pronMap[count] || `${count}메이데스`,
  };
}

export const ORDER_BUILDER_PARTY_SIZES = Object.freeze([1, 2, 3, 4]);
export const ORDER_BUILDER_OPTIONS = Object.freeze([
  {
    id: 'no-ice',
    icon: '🧊',
    label: '얼음 빼고',
    jp: '氷抜きでお願いします。',
    pron: '코오리 누키데 오네가이시마스.',
    koShort: '얼음 빼고',
  },
  {
    id: 'less-salty',
    icon: '🧂',
    label: '덜 짜게',
    jp: '薄味でお願いします。',
    pron: '우스아지데 오네가이시마스.',
    koShort: '덜 짜게',
  },
  {
    id: 'takeout',
    icon: '🛍️',
    label: '테이크아웃',
    jp: 'テイクアウトでお願いします。',
    pron: '테이쿠아우토데 오네가이시마스.',
    koShort: '테이크아웃',
  },
  {
    id: 'card-pay',
    icon: '💳',
    label: '카드 결제',
    jp: 'クレジットカードで払えますか？',
    pron: '쿠레짓토카-도데 하라에마스카?',
    koShort: '카드 결제',
  },
]);

export function toggleOrderBuilderOption(optionIds = [], optionId = '') {
  const validOrder = ORDER_BUILDER_OPTIONS.map((o) => o.id);
  const cleanId = typeof optionId === 'string' ? optionId.trim() : '';
  const nextSet = new Set(
    (Array.isArray(optionIds) ? optionIds : []).filter((id) => validOrder.includes(id)),
  );
  if (validOrder.includes(cleanId)) {
    if (nextSet.has(cleanId)) {
      nextSet.delete(cleanId);
    } else {
      nextSet.add(cleanId);
    }
  }
  return validOrder.filter((id) => nextSet.has(id));
}

export function buildJapaneseOrderPhrase({ partySize = 3, optionIds = [] } = {}) {
  const parsedSize = Number(partySize);
  const count = Number.isFinite(parsedSize) ? Math.max(1, Math.min(4, Math.round(parsedSize))) : 3;
  const partyMap = {
    1: { jp: '1名です。', pron: '히토리데스.' },
    2: { jp: '2名です。', pron: '후타리데스.' },
    3: { jp: '3名です。', pron: '산닌데스.' },
    4: { jp: '4名です。', pron: '요닌데스.' },
  };
  const party = partyMap[count] || partyMap[3];

  const cleanIds = toggleOrderBuilderOption(optionIds, '');
  const selectedOptions = cleanIds
    .map((id) => ORDER_BUILDER_OPTIONS.find((opt) => opt.id === id))
    .filter(Boolean);
  const hasTakeout = cleanIds.includes('takeout');
  const otherOptions = selectedOptions.filter((opt) => opt.id !== 'takeout');

  const jpLines = [];
  const pronLines = [];

  if (hasTakeout) {
    jpLines.push(`すみません、${count}人分、テイクアウトでお願いします。`);
    pronLines.push(`스미마센, ${count}닌분, 테이쿠아우토데 오네가이시마스.`);
    for (const opt of otherOptions) {
      jpLines.push(opt.jp);
      pronLines.push(opt.pron);
    }
  } else if (otherOptions.length === 0) {
    jpLines.push(`すみません、${party.jp} 注文お願いします。`);
    pronLines.push(`스미마센, ${party.pron} 츄-몬 오네가이시마스.`);
  } else {
    jpLines.push(`すみません、${party.jp}`);
    pronLines.push(`스미마센, ${party.pron}`);
    for (const opt of otherOptions) {
      jpLines.push(opt.jp);
      pronLines.push(opt.pron);
    }
  }

  const koParts = [`${count}인`, ...selectedOptions.map((o) => o.koShort)];
  const ko =
    selectedOptions.length > 0
      ? `${koParts.join(' · ')} 주문`
      : `${count}명입니다 · 주문 부탁합니다`;

  return {
    partySize: count,
    optionIds: cleanIds,
    selectedOptions,
    ko,
    jp: jpLines.join('\n'),
    speakText: jpLines.join(' '),
    pron: pronLines.join(' '),
    note: '직원을 부르거나 메뉴판을 가리키며 화면을 그대로 보여주세요.',
  };
}

export function computeClinicChecklistProgress(tripData, state) {
  const items = Array.isArray(tripData?.clinicChecklist) ? tripData.clinicChecklist : [];
  const checkedSet = new Set(Array.isArray(state?.checkedItems) ? state.checkedItems : []);

  const stageOrder = [];
  const stageMap = new Map();
  let total = 0;
  let completed = 0;

  for (const item of items) {
    if (!item || typeof item.id !== 'string' || !item.id) continue;
    const stageName = typeof item.stage === 'string' && item.stage.trim() ? item.stage.trim() : '클리닉 준비';
    if (!stageMap.has(stageName)) {
      const entry = { stage: stageName, items: [], total: 0, completed: 0, remaining: 0, percent: 0 };
      stageMap.set(stageName, entry);
      stageOrder.push(entry);
    }
    const stageEntry = stageMap.get(stageName);
    stageEntry.items.push(item);
    stageEntry.total += 1;
    total += 1;
    if (checkedSet.has(item.id)) {
      stageEntry.completed += 1;
      completed += 1;
    }
  }

  const stages = stageOrder.map((entry) => ({
    ...entry,
    remaining: Math.max(0, entry.total - entry.completed),
    percent: entry.total > 0 ? Math.round((entry.completed / entry.total) * 100) : 0,
  }));

  const remaining = Math.max(0, total - completed);
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    total,
    completed,
    remaining,
    percent,
    stages,
  };
}

export function computeSummary(tripData, state) {
  const rate = sanitizeExchangeRate(state?.settings?.exchangeRate, 9.2);
  const rawBudgetJpy = Number(state?.settings?.totalBudgetJpy);
  const totalBudgetJpy = Number.isFinite(rawBudgetJpy) && rawBudgetJpy >= 0 ? Math.round(rawBudgetJpy) : 0;
  const explicitTotalBudgetKrw = sanitizeOptionalBudgetKrw(state?.settings?.totalBudgetKrw, null);
  const hasExplicitBudgetKrw = explicitTotalBudgetKrw !== null;
  const travelerCount = clampTravelerCount(state?.settings?.travelerCount, clampTravelerCount(tripData?.meta?.travelerCount, 3));
  const flightCostKrw = sanitizeFlightCostKrw(state?.settings?.flightCostKrw, 0);
  const flightCostJpy = flightCostKrw > 0 ? Math.round(flightCostKrw / rate) : 0;
  const accommodationNights = computeAccommodationNights(state, tripData);
  const accommodationNightlyCost = sanitizeFlightCostKrw(state?.accommodation?.nightlyCost, 0);
  const accommodationNightlyCurrency = sanitizeAccommodationCurrency(
    state?.accommodation?.nightlyCostCurrency,
    'KRW',
  );
  const accommodationCostKrw =
    accommodationNightlyCost > 0
      ? accommodationNightlyCurrency === 'KRW'
        ? accommodationNightlyCost * accommodationNights
        : Math.round(accommodationNightlyCost * accommodationNights * rate)
      : 0;
  const accommodationCostJpy =
    accommodationNightlyCost > 0
      ? accommodationNightlyCurrency === 'JPY'
        ? accommodationNightlyCost * accommodationNights
        : Math.round(accommodationCostKrw / rate)
      : 0;

  let totalSpots = 0;
  let completedCount = 0;
  let skippedCount = 0;
  let estimatedTotalJpy = 0;
  let remainingEstimatedJpy = 0;
  let spotSpentJpy = 0;
  let extraSpentJpy = 0;
  let personalSpentJpy = 0;
  let personalExpenseCount = 0;

  const categoryTotals = Object.fromEntries(
    CATEGORY_META.map((meta) => [
      meta.key,
      {
        key: meta.key,
        label: meta.label,
        estimatedJpy: 0,
        actualJpy: 0,
      },
    ]),
  );
  if (flightCostJpy > 0) {
    categoryTotals.flight.actualJpy += flightCostJpy;
  }
  if (accommodationCostJpy > 0) {
    categoryTotals.lodging.actualJpy += accommodationCostJpy;
  }

  const extraByDay = {};
  const payerMap = new Map();
  let namedTotalJpy = 0;

  for (const item of state?.extraExpenses || []) {
    const rawAmt = Number(item?.amountJpy || 0);
    const amt = Number.isFinite(rawAmt) && rawAmt > 0 ? Math.round(rawAmt) : 0;
    if (amt > 0) {
      extraSpentJpy += amt;
      extraByDay[item.dayId] = (extraByDay[item.dayId] || 0) + amt;
      const catKey = mapExpenseCategoryToKey(item.category);
      categoryTotals[catKey].actualJpy += amt;
      if (Boolean(item?.isPersonal)) {
        personalSpentJpy += amt;
        personalExpenseCount += 1;
        continue;
      }
      const payerName = typeof item.payer === 'string' ? item.payer.trim() : '';
      if (payerName) {
        namedTotalJpy += amt;
        const prev = payerMap.get(payerName) || { payer: payerName, totalJpy: 0, count: 0 };
        prev.totalJpy += amt;
        prev.count += 1;
        payerMap.set(payerName, prev);
      }
    }
  }

  const rawDays = (tripData?.days || []).map((day) => {
    const spots = getOrderedDaySpots(day, state);
    const plannedViews = day.legBufferMin
      ? new Map(evaluateDaySchedule(day, state, tripData).spots.map((v) => [v.id, v]))
      : null;
    let dayCompleted = 0;
    let daySkipped = 0;
    let dayRemainingSpotsCount = 0;
    let dayEstimatedJpy = 0;
    let dayRemainingEstimatedJpy = 0;
    let daySpotActualJpy = 0;
    let prevZone = null;

    for (const spot of spots) {
      const resolved = plannedViews?.get(spot.id) || resolveSpotView(spot, state, day.id, tripData, { prevZone });
      const catKey = mapExpenseCategoryToKey(resolved.costCategory);
      totalSpots += 1;
      if (resolved.completed) {
        completedCount += 1;
        dayCompleted += 1;
      } else if (resolved.skipped) {
        skippedCount += 1;
        daySkipped += 1;
      }
      if (!resolved.skipped) {
        const spotAndTransitEst = resolved.estimatedJpy + resolved.transitCostJpy;
        estimatedTotalJpy += spotAndTransitEst;
        dayEstimatedJpy += spotAndTransitEst;
        categoryTotals[catKey].estimatedJpy += resolved.estimatedJpy;
        if (resolved.transitCostJpy > 0) {
          categoryTotals.transit.estimatedJpy += resolved.transitCostJpy;
        }
        if (!resolved.completed) {
          dayRemainingSpotsCount += 1;
          if (resolved.actualJpy === null) {
            remainingEstimatedJpy += spotAndTransitEst;
            dayRemainingEstimatedJpy += spotAndTransitEst;
          }
        }
        prevZone = resolved.zone || prevZone;
      }
      if (resolved.actualJpy !== null) {
        spotSpentJpy += resolved.actualJpy;
        daySpotActualJpy += resolved.actualJpy;
        categoryTotals[catKey].actualJpy += resolved.actualJpy;
      }
    }

    const dayExtraJpy = extraByDay[day.id] || 0;
    const dayActualJpy = daySpotActualJpy + dayExtraJpy;

    return {
      dayId: day.id,
      shortLabel: day.shortLabel,
      dateLabel: day.dateLabel,
      totalSpots: spots.length,
      completedCount: dayCompleted,
      skippedCount: daySkipped,
      remainingSpotsCount: dayRemainingSpotsCount,
      isDayRemaining: dayRemainingSpotsCount > 0,
      estimatedJpy: dayEstimatedJpy,
      perPersonEstimatedJpy: Math.round(dayEstimatedJpy / travelerCount),
      remainingEstimatedJpy: dayRemainingEstimatedJpy,
      perPersonRemainingEstimatedJpy: Math.round(dayRemainingEstimatedJpy / travelerCount),
      actualJpy: dayActualJpy,
      perPersonActualJpy: Math.round(dayActualJpy / travelerCount),
      actualKrw: Math.round(dayActualJpy * rate),
    };
  });

  const localSpentJpy = spotSpentJpy + extraSpentJpy;
  const fixedKrwCosts =
    flightCostKrw + (accommodationNightlyCurrency === 'KRW' ? accommodationCostKrw : 0);
  const jpyNativeSpentJpy =
    localSpentJpy + (accommodationNightlyCurrency === 'JPY' ? accommodationCostJpy : 0);
  const totalSpentJpy = localSpentJpy + flightCostJpy + accommodationCostJpy;
  const totalSpentKrw =
    fixedKrwCosts > 0 ? Math.round(jpyNativeSpentJpy * rate) + fixedKrwCosts : Math.round(totalSpentJpy * rate);
  const totalBudgetKrw = hasExplicitBudgetKrw ? explicitTotalBudgetKrw : Math.round(totalBudgetJpy * rate);
  const remainingBudgetJpy = totalBudgetJpy - totalSpentJpy;
  const remainingBudgetKrw = hasExplicitBudgetKrw
    ? totalBudgetKrw - totalSpentKrw
    : fixedKrwCosts > 0
      ? Math.round((totalBudgetJpy - jpyNativeSpentJpy) * rate) - fixedKrwCosts
      : Math.round(remainingBudgetJpy * rate);
  const remainingEstimatedKrw = Math.round(remainingEstimatedJpy * rate);
  const projectedBalanceJpy = remainingBudgetJpy - remainingEstimatedJpy;
  const projectedBalanceKrw =
    hasExplicitBudgetKrw || fixedKrwCosts > 0
      ? remainingBudgetKrw - remainingEstimatedKrw
      : Math.round(projectedBalanceJpy * rate);
  const isProjectedShortfall = hasExplicitBudgetKrw ? projectedBalanceKrw < 0 : projectedBalanceJpy < 0;
  const remainingDaysCount = rawDays.filter((d) => d.remainingSpotsCount > 0).length;
  let dailyRecommendedJpy = 0;
  let dailyRecommendedKrw = 0;
  let perPersonDailyRecommendedJpy = 0;
  let perPersonDailyRecommendedKrw = 0;
  if (remainingDaysCount > 0) {
    if (hasExplicitBudgetKrw) {
      const spendableRemainingKrw = Math.max(0, remainingBudgetKrw);
      dailyRecommendedKrw = Math.round(spendableRemainingKrw / remainingDaysCount);
      dailyRecommendedJpy = Math.round(dailyRecommendedKrw / rate);
      perPersonDailyRecommendedKrw = Math.round(dailyRecommendedKrw / travelerCount);
      perPersonDailyRecommendedJpy = Math.round(perPersonDailyRecommendedKrw / rate);
    } else {
      const spendableRemainingJpy = Math.max(0, remainingBudgetJpy);
      dailyRecommendedJpy = Math.round(spendableRemainingJpy / remainingDaysCount);
      dailyRecommendedKrw = Math.round(dailyRecommendedJpy * rate);
      perPersonDailyRecommendedJpy = Math.round(dailyRecommendedJpy / travelerCount);
      perPersonDailyRecommendedKrw = Math.round(perPersonDailyRecommendedJpy * rate);
    }
  }

  const days = rawDays.map((d) => ({
    ...d,
    recommendedDailyJpy: d.isDayRemaining ? dailyRecommendedJpy : 0,
    recommendedDailyKrw: d.isDayRemaining ? dailyRecommendedKrw : 0,
    perPersonRecommendedDailyJpy: d.isDayRemaining ? perPersonDailyRecommendedJpy : 0,
    perPersonRecommendedDailyKrw: d.isDayRemaining ? perPersonDailyRecommendedKrw : 0,
  }));
  const progressPercent = totalSpots > 0 ? Math.round((completedCount / totalSpots) * 100) : 0;
  const budgetUsagePercent = hasExplicitBudgetKrw
    ? totalBudgetKrw > 0
      ? Math.min(999, Math.round((totalSpentKrw / totalBudgetKrw) * 100))
      : 0
    : totalBudgetJpy > 0
      ? Math.min(999, Math.round((totalSpentJpy / totalBudgetJpy) * 100))
      : 0;

  const byCategory = CATEGORY_META.map((meta) => {
    const row = categoryTotals[meta.key];
    let actualKrw = Math.round(row.actualJpy * rate);
    if (row.key === 'flight' && flightCostKrw > 0) {
      actualKrw = Math.round(Math.max(0, row.actualJpy - flightCostJpy) * rate) + flightCostKrw;
    } else if (
      row.key === 'lodging' &&
      accommodationCostKrw > 0 &&
      accommodationNightlyCurrency === 'KRW'
    ) {
      actualKrw =
        Math.round(Math.max(0, row.actualJpy - accommodationCostJpy) * rate) + accommodationCostKrw;
    }
    return {
      key: row.key,
      label: row.label,
      estimatedJpy: row.estimatedJpy,
      actualJpy: row.actualJpy,
      actualKrw,
      perPersonActualJpy: Math.round(row.actualJpy / travelerCount),
      perPersonActualKrw: Math.round(actualKrw / travelerCount),
    };
  });

  const sharedSpentJpy = Math.max(0, totalSpentJpy - personalSpentJpy);
  const sharedJpyNative = Math.max(0, jpyNativeSpentJpy - personalSpentJpy);
  const sharedSpentKrw =
    fixedKrwCosts > 0 ? Math.round(sharedJpyNative * rate) + fixedKrwCosts : Math.round(sharedSpentJpy * rate);
  const personalSpentKrw = Math.round(personalSpentJpy * rate);
  const perPersonSpentJpy = Math.round(sharedSpentJpy / travelerCount);
  const perPersonSpentKrw =
    fixedKrwCosts > 0 ? Math.round(sharedSpentKrw / travelerCount) : Math.round(perPersonSpentJpy * rate);
  const perPersonFlightKrw = Math.round(flightCostKrw / travelerCount);
  const perPersonFlightJpy = Math.round(flightCostJpy / travelerCount);
  const perPersonAccommodationKrw = Math.round(accommodationCostKrw / travelerCount);
  const perPersonAccommodationJpy = Math.round(accommodationCostJpy / travelerCount);
  const perPersonBudgetJpy = Math.round(totalBudgetJpy / travelerCount);
  const perPersonBudgetKrw = hasExplicitBudgetKrw
    ? Math.round(totalBudgetKrw / travelerCount)
    : Math.round(perPersonBudgetJpy * rate);
  const perPersonEstimatedJpy = Math.round(estimatedTotalJpy / travelerCount);
  const perPersonRemainingJpy = Math.round(remainingBudgetJpy / travelerCount);
  const perPersonRemainingKrw =
    hasExplicitBudgetKrw || fixedKrwCosts > 0
      ? Math.round(remainingBudgetKrw / travelerCount)
      : Math.round(perPersonRemainingJpy * rate);

  const companionNames = sanitizeCompanionNames(state?.settings?.companionNames);
  if (namedTotalJpy > 0 && companionNames.length > 0) {
    for (const name of companionNames) {
      if (!payerMap.has(name)) {
        payerMap.set(name, { payer: name, totalJpy: 0, count: 0 });
      }
    }
  }

  const avgShareJpy = Math.round(namedTotalJpy / travelerCount);
  const byPayer = Array.from(payerMap.values())
    .sort((a, b) => (b.totalJpy !== a.totalJpy ? b.totalJpy - a.totalJpy : a.payer.localeCompare(b.payer, 'ko-KR')))
    .map((entry) => {
      const diffJpy = entry.totalJpy - avgShareJpy;
      return {
        payer: entry.payer,
        totalJpy: entry.totalJpy,
        totalKrw: Math.round(entry.totalJpy * rate),
        count: entry.count,
        avgShareJpy,
        diffJpy,
        diffKrw: Math.round(diffJpy * rate),
      };
    });

  const payerSummary = {
    totalNamedJpy: namedTotalJpy,
    totalNamedKrw: Math.round(namedTotalJpy * rate),
    avgShareJpy,
    avgShareKrw: Math.round(avgShareJpy * rate),
    personalSpentJpy,
    personalSpentKrw,
    personalExpenseCount,
    companionNames,
    payerNames: byPayer.map((p) => p.payer),
  };

  return {
    travelerCount,
    totalSpots,
    completedCount,
    skippedCount,
    remainingCount: Math.max(0, totalSpots - completedCount - skippedCount),
    progressPercent,
    estimatedTotalJpy,
    estimatedTotalKrw: Math.round(estimatedTotalJpy * rate),
    remainingEstimatedJpy,
    remainingEstimatedKrw,
    spotSpentJpy,
    extraSpentJpy,
    flightCostKrw,
    flightCostJpy,
    accommodationNights,
    accommodationNightlyCost,
    accommodationNightlyCurrency,
    accommodationCostKrw,
    accommodationCostJpy,
    sharedSpentJpy,
    sharedSpentKrw,
    personalSpentJpy,
    personalSpentKrw,
    personalExpenseCount,
    totalSpentJpy,
    totalSpentKrw,
    totalBudgetJpy,
    totalBudgetKrw,
    hasExplicitBudgetKrw,
    remainingBudgetJpy,
    remainingBudgetKrw,
    projectedBalanceJpy,
    projectedBalanceKrw,
    isProjectedShortfall,
    remainingDaysCount,
    dailyRecommendedJpy,
    dailyRecommendedKrw,
    perPersonDailyRecommendedJpy,
    perPersonDailyRecommendedKrw,
    isOverBudget: hasExplicitBudgetKrw ? totalSpentKrw > totalBudgetKrw : totalSpentJpy > totalBudgetJpy,
    budgetUsagePercent,
    taxFreeSummary: computeBudgetTaxFreeSummary(state, tripData),
    perPerson: {
      budgetJpy: perPersonBudgetJpy,
      budgetKrw: perPersonBudgetKrw,
      estimatedJpy: perPersonEstimatedJpy,
      estimatedKrw: Math.round(perPersonEstimatedJpy * rate),
      remainingEstimatedJpy: Math.round(remainingEstimatedJpy / travelerCount),
      remainingEstimatedKrw: Math.round(remainingEstimatedKrw / travelerCount),
      projectedBalanceJpy: Math.round(projectedBalanceJpy / travelerCount),
      projectedBalanceKrw: Math.round(projectedBalanceKrw / travelerCount),
      dailyRecommendedJpy: perPersonDailyRecommendedJpy,
      dailyRecommendedKrw: perPersonDailyRecommendedKrw,
      flightKrw: perPersonFlightKrw,
      flightJpy: perPersonFlightJpy,
      accommodationKrw: perPersonAccommodationKrw,
      accommodationJpy: perPersonAccommodationJpy,
      spentJpy: perPersonSpentJpy,
      spentKrw: perPersonSpentKrw,
      remainingJpy: perPersonRemainingJpy,
      remainingKrw: perPersonRemainingKrw,
    },
    byPayer,
    payerSummary,
    byCategory,
    days,
  };
}

export function computeSettlementTransfers(byPayer, exchangeRate = 9.2) {
  const list = Array.isArray(byPayer) ? byPayer : [];
  const fx = sanitizeExchangeRate(exchangeRate, 9.2);

  const creditors = [];
  const debtors = [];
  for (const row of list) {
    if (!row || typeof row.payer !== 'string' || !row.payer.trim()) continue;
    const rawDiff = Number(row.diffJpy);
    const diff = Number.isFinite(rawDiff) ? Math.round(rawDiff) : 0;
    if (diff > 0) {
      creditors.push({ payer: row.payer.trim(), amount: diff });
    } else if (diff < 0) {
      debtors.push({ payer: row.payer.trim(), amount: Math.abs(diff) });
    }
  }

  creditors.sort((a, b) => (b.amount !== a.amount ? b.amount - a.amount : a.payer.localeCompare(b.payer, 'ko-KR')));
  debtors.sort((a, b) => (b.amount !== a.amount ? b.amount - a.amount : a.payer.localeCompare(b.payer, 'ko-KR')));

  const transfers = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const d = debtors[i];
    const c = creditors[j];
    const send = Math.min(d.amount, c.amount);
    if (send > 0) {
      transfers.push({
        from: d.payer,
        to: c.payer,
        amountJpy: send,
        amountKrw: Math.round(send * fx),
      });
      d.amount -= send;
      c.amount -= send;
    }
    if (d.amount <= 0) i += 1;
    if (c.amount <= 0) j += 1;
  }
  return transfers;
}

export function getSettlementTransferKey(transfer) {
  const from = typeof transfer?.from === 'string' ? transfer.from.trim().slice(0, 40) : '';
  const to = typeof transfer?.to === 'string' ? transfer.to.trim().slice(0, 40) : '';
  if (!from || !to) return '';
  return `${from}->${to}`;
}

export function sanitizeSettledTransferKeys(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  const seen = new Set();
  for (const entry of raw) {
    if (out.length >= 48) break;
    const key = typeof entry === 'string' ? entry.trim().slice(0, 84) : '';
    if (!key || !key.includes('->') || seen.has(key)) continue;
    seen.add(key);
    out.push(key);
  }
  return out;
}

export function toggleSettlementTransferDone(state, transferKey) {
  const cleanKey = typeof transferKey === 'string' ? transferKey.trim().slice(0, 84) : '';
  if (!cleanKey || !cleanKey.includes('->')) return state;
  const current = sanitizeSettledTransferKeys(state?.settledTransferKeys);
  const nextSet = new Set(current);
  if (nextSet.has(cleanKey)) {
    nextSet.delete(cleanKey);
  } else {
    nextSet.add(cleanKey);
  }
  return {
    ...state,
    settledTransferKeys: Array.from(nextSet).slice(0, 48),
  };
}

export function clearSettledTransferKeys(state) {
  const current = sanitizeSettledTransferKeys(state?.settledTransferKeys);
  if (current.length === 0) return state;
  return {
    ...state,
    settledTransferKeys: [],
  };
}

export function buildSettlementTransferChecklist(byPayer, exchangeRate = 9.2, settledKeys = []) {
  const rawTransfers = computeSettlementTransfers(byPayer, exchangeRate);
  const settledSet = new Set(sanitizeSettledTransferKeys(settledKeys));
  let settledCount = 0;
  let remainingJpy = 0;
  let remainingKrw = 0;
  const transfers = rawTransfers.map((t) => {
    const key = getSettlementTransferKey(t);
    const isSettled = Boolean(key && settledSet.has(key));
    if (isSettled) {
      settledCount += 1;
    } else {
      remainingJpy += Number(t.amountJpy || 0);
      remainingKrw += Number(t.amountKrw || 0);
    }
    return {
      ...t,
      key,
      isSettled,
    };
  });
  const totalCount = transfers.length;
  const pendingCount = Math.max(0, totalCount - settledCount);
  return {
    transfers,
    totalCount,
    settledCount,
    pendingCount,
    isAllSettled: totalCount > 0 && pendingCount === 0,
    remainingJpy,
    remainingKrw,
  };
}

export function formatKakaoSettlementNotice(tripData, state) {
  const summary = computeSummary(tripData, state);
  const rate = Number(state?.settings?.exchangeRate) > 0 ? Number(state.settings.exchangeRate) : 9.2;
  const ratePer100 = Math.round(rate * 100);
  const checklist = buildSettlementTransferChecklist(summary.byPayer, rate, state?.settledTransferKeys);
  const transfers = checklist.transfers;

  const lines = [
    `[오사카 2박 3일 더치페이 정산] (${summary.travelerCount}인 기준 · 100엔 ≈ ${ratePer100}원)`,
    `💰 총 실제 지출: ¥${summary.totalSpentJpy.toLocaleString('ko-KR')} (${summary.totalSpentKrw.toLocaleString('ko-KR')}원)`,
  ];

  if (summary.flightCostKrw > 0) {
    lines.push(
      `✈️ 항공권 포함: ${summary.flightCostKrw.toLocaleString('ko-KR')}원 (약 ¥${summary.flightCostJpy.toLocaleString('ko-KR')} · 1인 ${summary.perPerson.flightKrw.toLocaleString('ko-KR')}원)`,
    );
  }
  if (summary.accommodationCostKrw > 0) {
    lines.push(
      `🏨 숙소 포함 (${summary.accommodationNights}박): ${summary.accommodationCostKrw.toLocaleString('ko-KR')}원 (약 ¥${summary.accommodationCostJpy.toLocaleString('ko-KR')} · 1인 ${summary.perPerson.accommodationKrw.toLocaleString('ko-KR')}원)`,
    );
  }

  lines.push(
    `🤝 공용 N빵 합계: ¥${summary.sharedSpentJpy.toLocaleString('ko-KR')} · 1인당 ¥${summary.perPerson.spentJpy.toLocaleString('ko-KR')} (${summary.perPerson.spentKrw.toLocaleString('ko-KR')}원)`,
  );

  if (summary.personalExpenseCount > 0) {
    lines.push(
      `📌 1인 개인 지출(정산 제외): ${summary.personalExpenseCount}건 ¥${summary.personalSpentJpy.toLocaleString('ko-KR')} (${summary.personalSpentKrw.toLocaleString('ko-KR')}원)`,
    );
  }

  if (summary.byPayer.length > 0) {
    lines.push('', `👤 결제자별 공용 지출 (1인 평균 ¥${summary.payerSummary.avgShareJpy.toLocaleString('ko-KR')})`);
    for (const p of summary.byPayer) {
      const diffText =
        p.diffJpy > 0
          ? `+¥${p.diffJpy.toLocaleString('ko-KR')} 받기`
          : p.diffJpy < 0
            ? `-¥${Math.abs(p.diffJpy).toLocaleString('ko-KR')} 보내기`
            : '정산 일치';
      lines.push(`- ${p.payer}: ¥${p.totalJpy.toLocaleString('ko-KR')} (${diffText})`);
    }
  }

  lines.push('', '💸 최소 송금 안내');
  if (transfers.length > 0) {
    if (checklist.settledCount > 0) {
      lines.push(
        checklist.isAllSettled
          ? `✅ 전원 송금 완료 (${checklist.settledCount}/${checklist.totalCount}건)`
          : `✅ 송금 진행: ${checklist.settledCount}/${checklist.totalCount}건 완료 (남은 금액 ¥${checklist.remainingJpy.toLocaleString('ko-KR')})`,
      );
    }
    for (const t of transfers) {
      const statusSuffix =
        checklist.settledCount > 0 ? (t.isSettled ? ' [송금완료]' : ' [대기]') : '';
      lines.push(
        `- ${t.from} → ${t.to}: ¥${t.amountJpy.toLocaleString('ko-KR')} (약 ${t.amountKrw.toLocaleString('ko-KR')}원)${statusSuffix}`,
      );
    }
  } else {
    lines.push('- 추가 송금 없음 (결제자 내역 입력 시 자동 계산됩니다)');
  }

  return lines.join('\n');
}

export function computeTripBalanceReport(tripData, state) {
  const daysList = Array.isArray(tripData?.days) ? tripData.days : [];
  let totalConflicts = 0;
  let totalEstimatedJpy = 0;

  const rawDays = daysList.map((day) => {
    const dayEval = evaluateDaySchedule(day, state, tripData);
    const activeSpots = (dayEval.spots || []).filter((s) => !s.skipped);
    const warningsCount = Array.isArray(dayEval.warnings) ? dayEval.warnings.length : 0;
    totalConflicts += warningsCount;

    let totalDurationMin = 0;
    let totalTransitMin = 0;
    let estimatedJpy = 0;
    const fixedBuffers = [];
    let prevActive = null;

    for (const s of activeSpots) {
      const dur = Number(s.durationMin || 0);
      const transitMin = Number.isFinite(s.legMin)
        ? s.legMin
        : s.transitCostIncludedInSpot
        ? prevActive
          ? estimateZoneTransit(prevActive.zone, s.zone).minutes
          : 0
        : Number(s.activeTransit?.durationMin || 0);
      totalDurationMin += dur;
      totalTransitMin += transitMin;
      estimatedJpy += Number(s.estimatedJpy || 0) + Number(s.transitCostJpy || 0);

      if ((s.isFixedTime || s.deadlineTime) && Number.isFinite(s.effectiveMin)) {
        let bufferMin = null;
        if (prevActive && Number.isFinite(prevActive.effectiveMin)) {
          const projectedArrival = prevActive.effectiveMin + prevActive.durationMin + transitMin;
          const targetMin = s.deadlineTime
            ? (parseTimeToMinutes(s.deadlineTime) ?? s.effectiveMin)
            : s.effectiveMin;
          bufferMin = Math.round(Math.max(s.effectiveMin, targetMin) - projectedArrival);
        } else if (s.deadlineTime) {
          const dlMin = parseTimeToMinutes(s.deadlineTime);
          if (dlMin !== null) {
            bufferMin = Math.round(dlMin - s.effectiveMin);
          }
        }
        if (bufferMin !== null) {
          fixedBuffers.push({
            spotId: s.id,
            name: s.name,
            targetTime: s.effectiveTime,
            bufferMin,
          });
        }
      }

      if (Number.isFinite(s.effectiveMin)) {
        prevActive = { effectiveMin: s.effectiveMin, durationMin: dur, zone: s.zone || '' };
      }
    }

    totalEstimatedJpy += estimatedJpy;
    const totalActiveMin = totalDurationMin + totalTransitMin;
    const minBufferMin = fixedBuffers.length > 0 ? Math.min(...fixedBuffers.map((b) => b.bufferMin)) : null;
    const paceLabel = totalActiveMin <= 240 ? '여유' : totalActiveMin <= 420 ? '균형' : '빡빡';

    return {
      dayId: day.id,
      shortLabel: day.shortLabel || day.id,
      dateLabel: day.dateLabel || '',
      spotCount: activeSpots.length,
      totalDurationMin,
      totalTransitMin,
      totalActiveMin,
      paceLabel,
      warningsCount,
      fixedBuffers,
      minBufferMin,
      estimatedJpy,
    };
  });

  const days = rawDays.map((d) => ({
    ...d,
    sharePercent: totalEstimatedJpy > 0 ? Math.round((d.estimatedJpy / totalEstimatedJpy) * 100) : 0,
  }));

  return {
    totalConflicts,
    isConflictFree: totalConflicts === 0,
    totalEstimatedJpy,
    avgDailyEstimatedJpy: days.length > 0 ? Math.round(totalEstimatedJpy / days.length) : 0,
    days,
  };
}

function normalizeState(raw, tripData) {
  const base = createInitialState(tripData);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('유효한 여행 백업 JSON 객체가 아닙니다.');
  }

  const validDayIds = new Set((tripData?.days || []).map((d) => d.id));
  const toStringArray = (val) => (Array.isArray(val) ? val.filter((item) => typeof item === 'string' && item.trim()) : []);

  const planBSelections = {};
  if (raw.planBSelections && typeof raw.planBSelections === 'object' && !Array.isArray(raw.planBSelections)) {
    for (const [k, v] of Object.entries(raw.planBSelections)) {
      if (typeof k === 'string' && typeof v === 'string' && v.trim()) {
        planBSelections[k] = v.trim();
      }
    }
  }

  const spotExpenses = {};
  if (raw.spotExpenses && typeof raw.spotExpenses === 'object' && !Array.isArray(raw.spotExpenses)) {
    for (const [k, v] of Object.entries(raw.spotExpenses)) {
      const num = Number(v);
      if (typeof k === 'string' && Number.isFinite(num) && num > 0) {
        spotExpenses[k] = Math.round(num);
      }
    }
  }

  const spotNotes = {};
  if (raw.spotNotes && typeof raw.spotNotes === 'object' && !Array.isArray(raw.spotNotes)) {
    for (const [k, v] of Object.entries(raw.spotNotes)) {
      if (typeof k === 'string' && typeof v === 'string' && v.trim()) {
        spotNotes[k] = v.trim();
      }
    }
  }

  const extraExpenses = Array.isArray(raw.extraExpenses)
    ? raw.extraExpenses
        .filter((item) => item && typeof item === 'object' && Number.isFinite(Number(item.amountJpy)) && Number(item.amountJpy) > 0)
        .map((item, idx) => ({
          id: typeof item.id === 'string' && item.id ? item.id : `extra-restored-${idx}`,
          dayId: typeof item.dayId === 'string' && validDayIds.has(item.dayId) ? item.dayId : base.activeDayId,
          label: typeof item.label === 'string' && item.label.trim() ? item.label.trim() : '추가 지출',
          category: typeof item.category === 'string' && item.category.trim() ? item.category.trim() : '기타',
          payer: typeof item.payer === 'string' ? item.payer.trim() : '',
          amountJpy: Math.round(Number(item.amountJpy)),
          isPersonal: Boolean(item.isPersonal),
        }))
    : [];

  const settingsRate = Number(raw.settings?.exchangeRate);
  const settingsBudget = Number(raw.settings?.totalBudgetJpy);
  const settingsBudgetKrw = sanitizeOptionalBudgetKrw(raw.settings?.totalBudgetKrw, base.settings.totalBudgetKrw);
  const settingsTravelers = clampTravelerCount(raw.settings?.travelerCount, base.settings.travelerCount);
  const settingsFlightCostKrw =
    raw.settings?.flightCostKrw !== undefined
      ? sanitizeFlightCostKrw(raw.settings.flightCostKrw, base.settings.flightCostKrw)
      : base.settings.flightCostKrw;
  const settingsNearbyCriteria = sanitizeNearbyCriteria(
    raw.settings?.nearbyCriteria,
    base.settings.nearbyCriteria,
  );
  const clinicEstimated = Number(raw.clinicBooking?.estimatedJpy);
  const coursePreset = DEFAULT_COURSE_PRESET;
  const onboardingDone = true;

  const customSpotOverrides = {};
  if (raw.customSpotOverrides && typeof raw.customSpotOverrides === 'object' && !Array.isArray(raw.customSpotOverrides)) {
    for (const [k, v] of Object.entries(raw.customSpotOverrides)) {
      if (typeof k === 'string' && v && typeof v === 'object' && typeof v.name === 'string' && v.name.trim()) {
        const dur = Number(v.durationMin);
        const est = Number(v.estimatedJpy);
        customSpotOverrides[k] = {
          name: v.name.trim(),
          ...(Number.isFinite(dur) && dur > 0 ? { durationMin: Math.max(15, Math.min(360, Math.round(dur))) } : {}),
          ...(Number.isFinite(est) && est >= 0 ? { estimatedJpy: Math.round(est) } : {}),
          ...(typeof v.area === 'string' && v.area.trim() ? { area: v.area.trim() } : {}),
          ...(typeof v.mapQuery === 'string' && v.mapQuery.trim() ? { mapQuery: v.mapQuery.trim() } : {}),
          ...(typeof v.tip === 'string' && v.tip.trim() ? { tip: v.tip.trim() } : {}),
          ...(v.isRainySwap === true ? { isRainySwap: true } : {}),
          ...(typeof v.rainyAltId === 'string' && v.rainyAltId.trim() ? { rainyAltId: v.rainyAltId.trim() } : {}),
        };
      }
    }
  }

  const transitSelections = {};
  if (raw.transitSelections && typeof raw.transitSelections === 'object' && !Array.isArray(raw.transitSelections)) {
    for (const [k, v] of Object.entries(raw.transitSelections)) {
      if (typeof k === 'string' && typeof v === 'string' && v.trim()) {
        transitSelections[k] = v.trim();
      }
    }
  }

  const dayTimeOffsets = { day1: 0, day2: 0, day3: 0 };
  for (const day of tripData?.days || []) {
    if (day?.id) dayTimeOffsets[day.id] = 0;
  }
  if (raw.dayTimeOffsets && typeof raw.dayTimeOffsets === 'object' && !Array.isArray(raw.dayTimeOffsets)) {
    for (const [k, v] of Object.entries(raw.dayTimeOffsets)) {
      if (typeof k === 'string' && validDayIds.has(k)) {
        dayTimeOffsets[k] = clampOffsetMinutes(v);
      }
    }
  }

  const rawAccName = typeof raw.accommodation?.name === 'string' ? raw.accommodation.name.trim() : '';
  const rawAccArea = typeof raw.accommodation?.area === 'string' ? raw.accommodation.area.trim() : '';
  const rawAccAddress = typeof raw.accommodation?.address === 'string' ? raw.accommodation.address.trim() : '';
  const rawAccCheckIn = typeof raw.accommodation?.checkIn === 'string' ? raw.accommodation.checkIn.trim() : '';
  const rawAccCheckOut = typeof raw.accommodation?.checkOut === 'string' ? raw.accommodation.checkOut.trim() : '';
  const rawAccMemo = typeof raw.accommodation?.memo === 'string' ? raw.accommodation.memo.trim() : '';
  const rawAccNightlyCost = sanitizeFlightCostKrw(raw.accommodation?.nightlyCost, 0);
  const rawAccNightlyCurrency = sanitizeAccommodationCurrency(raw.accommodation?.nightlyCostCurrency, 'KRW');

  const rawClinicName = typeof raw.clinicBooking?.name === 'string' ? raw.clinicBooking.name.trim() : '';
  const rawClinicArea = typeof raw.clinicBooking?.area === 'string' ? raw.clinicBooking.area.trim() : '';
  const rawClinicVisitTime = typeof raw.clinicBooking?.visitTime === 'string' ? raw.clinicBooking.visitTime.trim() : '';
  const rawClinicAddress = typeof raw.clinicBooking?.address === 'string' ? raw.clinicBooking.address.trim() : '';
  const rawClinicMemo = typeof raw.clinicBooking?.memo === 'string' ? raw.clinicBooking.memo.trim() : '';
  const tripPeriod = sanitizeTripPeriod(raw.tripPeriod);

  const daySpotOrders = {};
  if (raw.daySpotOrders && typeof raw.daySpotOrders === 'object' && !Array.isArray(raw.daySpotOrders)) {
    for (const [k, v] of Object.entries(raw.daySpotOrders)) {
      if (!validDayIds.has(k) || !Array.isArray(v)) continue;
      const cleanIds = [];
      const seen = new Set();
      for (const item of v) {
        if (typeof item !== 'string') continue;
        const clean = item.trim();
        if (!clean || seen.has(clean)) continue;
        seen.add(clean);
        cleanIds.push(clean);
      }
      if (cleanIds.length > 0) {
        daySpotOrders[k] = cleanIds;
      }
    }
  }

  const customAddedSpots = { day1: [], day2: [], day3: [] };
  for (const day of tripData?.days || []) {
    if (day?.id) customAddedSpots[day.id] = [];
  }
  if (raw.customAddedSpots && typeof raw.customAddedSpots === 'object' && !Array.isArray(raw.customAddedSpots)) {
    for (const [k, v] of Object.entries(raw.customAddedSpots)) {
      if (typeof k !== 'string' || !validDayIds.has(k) || !Array.isArray(v)) continue;
      const seenIds = new Set();
      const cleaned = [];
      for (let i = 0; i < v.length; i += 1) {
        const normalizedSpot = normalizeCustomSpot(v[i], k, i);
        if (!normalizedSpot || seenIds.has(normalizedSpot.id)) continue;
        seenIds.add(normalizedSpot.id);
        cleaned.push(normalizedSpot);
      }
      customAddedSpots[k] = cleaned;
    }
  }

  const spotCompletedAt = {};
  if (raw.spotCompletedAt && typeof raw.spotCompletedAt === 'object' && !Array.isArray(raw.spotCompletedAt)) {
    for (const [k, v] of Object.entries(raw.spotCompletedAt)) {
      const cleanMin = sanitizeCompletedAtMinutes(v);
      if (typeof k === 'string' && k.trim() && cleanMin !== null) {
        spotCompletedAt[k.trim()] = cleanMin;
      }
    }
  }

  const spotTimeOffsets = {};
  if (raw.spotTimeOffsets && typeof raw.spotTimeOffsets === 'object' && !Array.isArray(raw.spotTimeOffsets)) {
    for (const [k, v] of Object.entries(raw.spotTimeOffsets)) {
      if (typeof k === 'string' && k.trim()) {
        const clamped = clampOffsetMinutes(v);
        if (clamped !== 0) {
          spotTimeOffsets[k.trim()] = clamped;
        }
      }
    }
  }

  const spotDurations = {};
  if (raw.spotDurations && typeof raw.spotDurations === 'object' && !Array.isArray(raw.spotDurations)) {
    for (const [k, v] of Object.entries(raw.spotDurations)) {
      const clean = sanitizeSpotDuration(v);
      if (k.trim() && clean !== null) spotDurations[k.trim()] = clean;
    }
  }

  const spotVisitTimes = {};
  if (raw.spotVisitTimes && typeof raw.spotVisitTimes === 'object' && !Array.isArray(raw.spotVisitTimes)) {
    for (const [k, v] of Object.entries(raw.spotVisitTimes)) {
      const clean = normalizeOptionalSpotTime(v);
      if (k.trim() && clean) spotVisitTimes[k.trim()] = clean;
    }
  }

  const manualNowSpotId =
    typeof raw.manualNowSpotId === 'string' && raw.manualNowSpotId.trim() ? raw.manualNowSpotId.trim() : null;
  const normalizedSkippedChecklist = toStringArray(raw.skippedChecklistItems);
  const normalizedCheckedChecklist = toStringArray(raw.checkedItems).filter(
    (id) => !normalizedSkippedChecklist.includes(id),
  );

  return {
    version: 1,
    coursePreset,
    onboardingDone,
    quickGuideDismissed: Boolean(raw.quickGuideDismissed),
    dismissedReminderKeys: sanitizeDismissedReminderKeys(raw.dismissedReminderKeys),
    activeDayId: typeof raw.activeDayId === 'string' && validDayIds.has(raw.activeDayId) ? raw.activeDayId : base.activeDayId,
    activeTab: typeof raw.activeTab === 'string' && VALID_TABS.has(raw.activeTab) ? raw.activeTab : base.activeTab,
    manualNowSpotId,
    daySpotOrders,
    dayTimeOffsets,
    spotTimeOffsets,
    spotDurations,
    spotVisitTimes,
    customAddedSpots,
    completedSpotIds: toStringArray(raw.completedSpotIds),
    spotCompletedAt,
    foodStamps: sanitizeFoodStamps(raw.foodStamps),
    foodStampPhotos: sanitizeFoodStampPhotos(raw.foodStampPhotos),
    skippedSpotIds: toStringArray(raw.skippedSpotIds),
    planBSelections,
    customSpotOverrides,
    transitSelections,
    spotExpenses,
    extraExpenses,
    spotNotes,
    spotReviews: sanitizeSpotReviews(raw.spotReviews),
    spotVotes: sanitizeSpotVotes(raw.spotVotes),
    companionStatusPings: sanitizeCompanionStatusPings(raw.companionStatusPings),
    companionMeetup: sanitizeCompanionMeetup(raw.companionMeetup),
    settledTransferKeys: sanitizeSettledTransferKeys(raw.settledTransferKeys),
    checkedItems: normalizedCheckedChecklist,
    skippedChecklistItems: normalizedSkippedChecklist,
    tripPeriod,
    settings: {
      exchangeRate:
        Number.isFinite(settingsRate) && settingsRate > 0
          ? sanitizeExchangeRate(settingsRate, base.settings.exchangeRate)
          : base.settings.exchangeRate,
      totalBudgetJpy: Number.isFinite(settingsBudget) && settingsBudget >= 0 ? Math.round(settingsBudget) : base.settings.totalBudgetJpy,
      totalBudgetKrw: settingsBudgetKrw,
      travelerCount: settingsTravelers,
      companionNames: sanitizeCompanionNames(raw.settings?.companionNames),
      flightCostKrw: settingsFlightCostKrw,
      nearbyCriteria: settingsNearbyCriteria,
    },
    accommodation: {
      name: rawAccName,
      area: rawAccArea,
      address: rawAccAddress,
      checkIn: rawAccCheckIn,
      checkOut: rawAccCheckOut,
      memo: rawAccMemo,
      nightlyCost: rawAccNightlyCost,
      nightlyCostCurrency: rawAccNightlyCurrency,
    },
    clinicBooking: {
      name: rawClinicName,
      area: rawClinicArea,
      visitTime: rawClinicVisitTime,
      address: rawClinicAddress,
      estimatedJpy:
        Number.isFinite(clinicEstimated) && clinicEstimated >= 0 ? Math.round(clinicEstimated) : 0,
      memo: rawClinicMemo,
    },
    flightBooking: sanitizeFlightBooking(raw.flightBooking),
    flightTickets: sanitizeFlightTickets(raw.flightTickets, raw.bookingSecrets),
    bookingSecrets: {
      passengerName: typeof raw.bookingSecrets?.passengerName === 'string' ? raw.bookingSecrets.passengerName.trim() : '',
      agencyRef: typeof raw.bookingSecrets?.agencyRef === 'string' ? raw.bookingSecrets.agencyRef.trim() : '',
      ticketNo: typeof raw.bookingSecrets?.ticketNo === 'string' ? raw.bookingSecrets.ticketNo.trim() : '',
      airlineRef: typeof raw.bookingSecrets?.airlineRef === 'string' ? raw.bookingSecrets.airlineRef.trim() : '',
    },
    bookingAttachments: {
      flight: sanitizeFlightAttachments(raw.bookingAttachments?.flight),
      accommodation: sanitizeBookingAttachmentMeta(raw.bookingAttachments?.accommodation),
      clinic: sanitizeBookingAttachmentMeta(raw.bookingAttachments?.clinic),
    },
    lockerMemos: sanitizeLockerMemos(raw.lockerMemos),
    shoppingItems: sanitizeShoppingItems(raw.shoppingItems),
    yenWallet: sanitizeYenWallet(raw.yenWallet),
    vjwQrMeta: sanitizeVjwQrMeta(raw.vjwQrMeta),
    showSensitive: false,
  };
}

export function exportStateJson(state) {
  return JSON.stringify(
    {
      ...state,
      showSensitive: false,
    },
    null,
    2,
  );
}

export function importStateJson(jsonString, tripData) {
  if (typeof jsonString !== 'string' || !jsonString.trim()) {
    throw new Error('복원할 JSON 내용이 비어 있습니다.');
  }
  let parsed;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    throw new Error('JSON 형식이 올바르지 않습니다.');
  }
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    Array.isArray(parsed) ||
    (!('completedSpotIds' in parsed) && !('settings' in parsed) && !('version' in parsed))
  ) {
    throw new Error('오사카 여행 동행 백업 형식과 맞지 않습니다.');
  }
  return normalizeState(parsed, tripData);
}

export function previewTripJsonImport(jsonString, tripData, currentState = null) {
  let restored;
  try {
    restored = importStateJson(jsonString, tripData);
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error && err.message ? err.message : 'JSON 백업 파일 형식이 올바르지 않습니다.',
      state: currentState,
      preview: null,
      protectedExisting: true,
    };
  }

  const effectiveTrip = resolveEffectiveTripData(tripData, restored);
  const summary = computeSummary(effectiveTrip, restored);
  const totalScheduleSpots = Math.max(0, Number(summary.totalSpots || 0) - Number(summary.skippedCount || 0));
  const completedSpotCount = Array.isArray(restored.completedSpotIds) ? restored.completedSpotIds.length : 0;
  const customAddedSpotCount = Object.values(restored.customAddedSpots || {}).reduce(
    (acc, list) => acc + (Array.isArray(list) ? list.length : 0),
    0,
  );
  const spotExpenseCount = Object.values(restored.spotExpenses || {}).filter(
    (v) => Number.isFinite(Number(v)) && Number(v) > 0,
  ).length;
  const extraExpenseCount = (restored.extraExpenses || []).filter(
    (it) => Number.isFinite(Number(it?.amountJpy)) && Number(it.amountJpy) > 0,
  ).length;
  const totalExpenseCount = spotExpenseCount + extraExpenseCount;
  const checkedItemCount = Array.isArray(restored.checkedItems) ? restored.checkedItems.length : 0;
  const hasFlightBooking = hasConfiguredFlightBooking(restored);
  const hasAccommodation = hasConfiguredAccommodation(restored);
  const hasClinic = hasConfiguredClinic(restored);
  const tripPeriodLabel = hasConfiguredTripPeriod(restored) ? formatHeaderPeriodLabel(restored.tripPeriod) : '미설정';

  const preview = {
    totalScheduleSpots,
    completedSpotCount,
    customAddedSpotCount,
    spotExpenseCount,
    extraExpenseCount,
    totalExpenseCount,
    totalSpentJpy: summary.totalSpentJpy,
    totalSpentKrw: summary.totalSpentKrw,
    checkedItemCount,
    hasFlightBooking,
    hasAccommodation,
    hasClinic,
    tripPeriodLabel,
    summaryText: `일정 ${totalScheduleSpots}곳 (완료 ${completedSpotCount}곳${
      customAddedSpotCount > 0 ? ` · 추가 ${customAddedSpotCount}곳` : ''
    }) · 지출 ${totalExpenseCount}건`,
  };

  return {
    ok: true,
    error: '',
    state: restored,
    preview,
    protectedExisting: false,
  };
}

export function importTripJson(jsonString, tripData, { currentState = null, confirmed = true } = {}) {
  const res = previewTripJsonImport(jsonString, tripData, currentState);
  if (!res.ok) {
    return {
      ok: false,
      applied: false,
      needsConfirmation: false,
      error: res.error,
      state: currentState,
      candidateState: null,
      preview: null,
      protectedExisting: true,
    };
  }
  if (!confirmed) {
    return {
      ok: true,
      applied: false,
      needsConfirmation: true,
      error: '',
      state: currentState,
      candidateState: res.state,
      preview: res.preview,
      protectedExisting: true,
    };
  }
  return {
    ok: true,
    applied: true,
    needsConfirmation: false,
    error: '',
    state: res.state,
    candidateState: res.state,
    preview: res.preview,
    protectedExisting: false,
  };
}

export function resetTripState(tripData) {
  return createInitialState(tripData);
}

export function resetVisitsOnly(state) {
  return {
    ...state,
    completedSpotIds: [],
    spotCompletedAt: {},
    foodStamps: {},
    foodStampPhotos: {},
    spotTimeOffsets: {},
    skippedSpotIds: [],
    manualNowSpotId: null,
  };
}

export function resetExpensesOnly(state) {
  return {
    ...state,
    spotExpenses: {},
    extraExpenses: [],
  };
}

export function clearFlightBookingInfo(state) {
  const prevSettings = state?.settings && typeof state.settings === 'object' ? state.settings : {};
  const prevAtt = state?.bookingAttachments && typeof state.bookingAttachments === 'object' ? state.bookingAttachments : {};
  const prevFb = sanitizeFlightBooking(state?.flightBooking);
  const prevPeriod = sanitizeTripPeriod(state?.tripPeriod);
  const periodCameFromFlight =
    Boolean(prevFb.outboundDate) &&
    prevPeriod.startDate === prevFb.outboundDate &&
    (!prevFb.inboundDate || prevPeriod.endDate === prevFb.inboundDate);
  return {
    ...state,
    ...(periodCameFromFlight ? { tripPeriod: cloneEmptyTripPeriod() } : {}),
    flightBooking: sanitizeFlightBooking({}),
    flightTickets: [],
    bookingSecrets: {
      passengerName: '',
      agencyRef: '',
      ticketNo: '',
      airlineRef: '',
    },
    bookingAttachments: {
      ...prevAtt,
      flight: [],
    },
    settings: {
      ...prevSettings,
      flightCostKrw: 0,
    },
  };
}

export function clearAccommodationInfo(state) {
  const prevAtt = state?.bookingAttachments && typeof state.bookingAttachments === 'object' ? state.bookingAttachments : {};
  return {
    ...state,
    accommodation: cloneEmptyAccommodation(),
    bookingAttachments: {
      ...prevAtt,
      accommodation: null,
    },
  };
}

export function clearClinicBookingInfo(state) {
  const prevAtt = state?.bookingAttachments && typeof state.bookingAttachments === 'object' ? state.bookingAttachments : {};
  return {
    ...state,
    clinicBooking: cloneEmptyClinicBooking(),
    bookingAttachments: {
      ...prevAtt,
      clinic: null,
    },
  };
}

export function clearTripBasicInfo(state) {
  const prevSettings = state?.settings && typeof state.settings === 'object' ? state.settings : {};
  return {
    ...state,
    tripPeriod: cloneEmptyTripPeriod(),
    settings: {
      ...prevSettings,
      totalBudgetJpy: 0,
      totalBudgetKrw: null,
      flightCostKrw: 0,
      companionNames: [],
    },
  };
}

export function resetBookingsOnly(state) {
  let next = clearFlightBookingInfo(state);
  next = clearAccommodationInfo(next);
  next = clearClinicBookingInfo(next);
  return {
    ...next,
    tripPeriod: cloneEmptyTripPeriod(),
  };
}

export function getResetImpactSummary(state, scope = 'all') {
  const completedCount = Array.isArray(state?.completedSpotIds) ? state.completedSpotIds.length : 0;
  const skippedCount = Array.isArray(state?.skippedSpotIds) ? state.skippedSpotIds.length : 0;
  const hasManualNow = Boolean(state?.manualNowSpotId);
  const spotExpenseEntries = Object.values(state?.spotExpenses || {}).filter((v) => Number(v) > 0);
  const extraExpenses = Array.isArray(state?.extraExpenses) ? state.extraExpenses : [];
  const spotExpenseCount = spotExpenseEntries.length;
  const extraExpenseCount = extraExpenses.length;
  const totalExpenseCount = spotExpenseCount + extraExpenseCount;
  const spotSpentJpy = spotExpenseEntries.reduce((sum, v) => sum + Math.round(Number(v || 0)), 0);
  const extraSpentJpy = extraExpenses.reduce((sum, item) => sum + Math.round(Number(item?.amountJpy || 0)), 0);
  const totalSpentJpy = spotSpentJpy + extraSpentJpy;

  const planBCount = Object.keys(state?.planBSelections || {}).length;
  const customSpotCount = Object.keys(state?.customSpotOverrides || {}).length;
  const customAddedCount = Object.values(state?.customAddedSpots || {}).reduce(
    (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
    0,
  );
  const transitCount = Object.keys(state?.transitSelections || {}).length;
  const orderCount = Object.keys(state?.daySpotOrders || {}).length;
  const noteCount = Object.keys(state?.spotNotes || {}).length;
  const checkedCount = Array.isArray(state?.checkedItems) ? state.checkedItems.length : 0;

  const fb = sanitizeFlightBooking(state?.flightBooking);
  const tickets = sanitizeFlightTickets(state?.flightTickets, state?.bookingSecrets);
  const flightAtts = getFlightAttachments(state);
  const flightCostKrw = Math.max(0, Math.round(Number(state?.settings?.flightCostKrw || 0)));
  const acc = state?.accommodation || {};
  const clinic = state?.clinicBooking || {};

  const allowedScopes = new Set([
    'visits',
    'expenses',
    'flight',
    'accommodation',
    'clinic',
    'basic-info',
    'bookings',
    'all',
  ]);
  const normalizedScope = allowedScopes.has(scope) ? scope : 'all';

  let title = '전체 기록 초기화 확인';
  const deleteItems = [];
  const preserveItems = [];
  let totalDeleteCount = 0;
  const deleteCountBadges = [];

  if (normalizedScope === 'visits') {
    title = '방문 기록만 초기화할까요?';
    totalDeleteCount = completedCount + skippedCount + (hasManualNow ? 1 : 0);
    deleteCountBadges.push(`완료 ${completedCount}건`, `건너뜀 ${skippedCount}건`);
    if (hasManualNow) deleteCountBadges.push('수동 지정 1건');
    deleteItems.push(`완료 체크 ${completedCount}건 · 건너뜀 ${skippedCount}건${hasManualNow ? ' · 수동 Now 지정' : ''}`);
    preserveItems.push(`실제 지출 기록 ${totalExpenseCount}건 (¥${totalSpentJpy.toLocaleString('ko-KR')}) 보존`);
    preserveItems.push('일정 교체·직접 수정·직접 추가 스팟·순서·메모·숙소·병원·체크리스트 보존');
  } else if (normalizedScope === 'expenses') {
    title = '지출 내역만 초기화할까요?';
    totalDeleteCount = totalExpenseCount;
    deleteCountBadges.push(
      `스팟 지출 ${spotExpenseCount}건`,
      `추가 지출 ${extraExpenseCount}건`,
      `합계 ¥${totalSpentJpy.toLocaleString('ko-KR')}`,
    );
    deleteItems.push(`스팟 지출 ${spotExpenseCount}건 + 추가 지출 ${extraExpenseCount}건 (합계 ¥${totalSpentJpy.toLocaleString('ko-KR')})`);
    preserveItems.push(`방문 완료(${completedCount}건)·건너뜀(${skippedCount}건)·일정 구성${customAddedCount > 0 ? `(직접 추가 ${customAddedCount}건)` : ''} 보존`);
    preserveItems.push('일정 메모·숙소·병원·예약정보·체크리스트 보존');
  } else if (normalizedScope === 'flight') {
    title = '✈️ 항공권 정보를 모두 지울까요?';
    const hasFlight = hasConfiguredFlightBooking(state) ? 1 : 0;
    totalDeleteCount = hasFlight + tickets.length + flightAtts.length;
    deleteCountBadges.push(`동행인 ${tickets.length}명`, `첨부 ${flightAtts.length}장`);
    const routeLabel = [fb.depAirport, fb.arrAirport].filter(Boolean).join('→') || '출도착 공항';
    const flightNos = [fb.outboundFlightNo, fb.inboundFlightNo].filter(Boolean).join(' / ') || '편명';
    deleteItems.push(`항공편(${routeLabel} · ${flightNos}) 및 출도착 날짜·시각`);
    deleteItems.push(
      `동행인 항공권 ${tickets.length}명 · 예약번호 · 첨부 이미지 ${flightAtts.length}장 · 항공권 금액(₩${flightCostKrw.toLocaleString('ko-KR')})`,
    );
    preserveItems.push('숙소·병원·방문 기록·지출·체크리스트는 그대로 보존됩니다.');
  } else if (normalizedScope === 'accommodation') {
    title = '🏨 숙소 예약 정보를 지울까요?';
    const accCfg = hasConfiguredAccommodation(state) ? 1 : 0;
    const accAtt = state?.bookingAttachments?.accommodation ? 1 : 0;
    totalDeleteCount = accCfg + accAtt;
    deleteCountBadges.push(`숙소 ${accCfg}건`, `첨부 ${accAtt}장`);
    deleteItems.push(
      `숙소명(${acc.name || '미입력'})·주소·체크인/체크아웃·메모 및 숙소 예약 이미지${accAtt ? ' 1장' : ''}`,
    );
    preserveItems.push('항공권·병원·방문 기록·지출·체크리스트는 그대로 보존됩니다.');
  } else if (normalizedScope === 'clinic') {
    title = '🏥 병원 예약 정보를 지울까요?';
    const clinicCfg = hasConfiguredClinic(state) ? 1 : 0;
    const clinicAtt = state?.bookingAttachments?.clinic ? 1 : 0;
    totalDeleteCount = clinicCfg + clinicAtt;
    deleteCountBadges.push(`병원 ${clinicCfg}건`, `첨부 ${clinicAtt}장`);
    deleteItems.push(
      `병원명(${clinic.name || '미입력'})·예약 시각·예상 진료비·메모 및 병원 예약 이미지${clinicAtt ? ' 1장' : ''}`,
    );
    preserveItems.push('항공권·숙소·방문 기록·지출·체크리스트는 그대로 보존됩니다.');
  } else if (normalizedScope === 'basic-info') {
    title = '⚙️ 여행 기본정보를 비울까요?';
    totalDeleteCount = (hasConfiguredTripPeriod(state) ? 1 : 0) + (flightCostKrw > 0 ? 1 : 0);
    deleteCountBadges.push('기본정보 초기화');
    deleteItems.push('여행 기간(출발일·귀국일), 설정 예산, 항공권 결제 금액, 동행자 이름');
    preserveItems.push('항공편·숙소·병원·방문 기록·지출·체크리스트는 그대로 보존됩니다.');
  } else if (normalizedScope === 'bookings') {
    title = '🗂️ 입력한 항공·숙소·병원·기간 정보를 모두 지울까요?';
    const hasFlight = hasConfiguredFlightBooking(state) ? 1 : 0;
    const accCfg = hasConfiguredAccommodation(state) ? 1 : 0;
    const clinicCfg = hasConfiguredClinic(state) ? 1 : 0;
    const periodCfg = hasConfiguredTripPeriod(state) ? 1 : 0;
    totalDeleteCount = hasFlight + tickets.length + flightAtts.length + accCfg + clinicCfg + periodCfg;
    deleteCountBadges.push(`항공 ${tickets.length}명`, `첨부 ${flightAtts.length}장`, '숙소·병원·기간');
    deleteItems.push(
      `항공권(동행인 ${tickets.length}명 · 이미지 ${flightAtts.length}장 · 금액), 숙소·병원 예약 및 이미지, 여행 기간`,
    );
    preserveItems.push('방문 완료·지출 내역·메모·체크리스트·VJW QR·엔화 지갑은 보존됩니다.');
  } else {
    totalDeleteCount =
      completedCount +
      skippedCount +
      totalExpenseCount +
      noteCount +
      checkedCount +
      planBCount +
      customSpotCount +
      customAddedCount +
      transitCount +
      orderCount;
    deleteCountBadges.push(
      `완료·건너뜀 ${completedCount + skippedCount}건`,
      `지출 ${totalExpenseCount}건`,
      `메모 ${noteCount}건`,
      `체크 ${checkedCount}건`,
    );
    deleteItems.push(`방문 기록(완료 ${completedCount} · 건너뜀 ${skippedCount}) 및 수동 일정 변경`);
    deleteItems.push(`지출 내역 ${totalExpenseCount}건 (¥${totalSpentJpy.toLocaleString('ko-KR')}) · 메모 ${noteCount}건 · 체크리스트 ${checkedCount}건`);
    deleteItems.push(`일정 교체 ${planBCount}건 · 직접 수정 ${customSpotCount}건 · 직접 추가 ${customAddedCount}건 · 교통 ${transitCount}건 · 순서 ${orderCount}건`);
    preserveItems.push('여행 기간·숙소·병원 예약과 모든 기록이 빈 초기 상태로 초기화됩니다.');
  }

  return {
    scope: normalizedScope,
    title,
    totalDeleteCount,
    deleteCountBadges,
    deleteItems,
    preserveItems,
    counts: {
      completedCount,
      skippedCount,
      hasManualNow,
      spotExpenseCount,
      extraExpenseCount,
      totalExpenseCount,
      totalSpentJpy,
      planBCount,
      customSpotCount,
      customAddedCount,
      transitCount,
      orderCount,
      noteCount,
      checkedCount,
      flightTicketCount: tickets.length,
      flightAttachmentCount: flightAtts.length,
    },
  };
}

/** 전화번호를 모바일 `tel:` 링크에 안전한 형식으로 정규화하고 검증한다. */
export function buildSafeTelHref(rawPhone) {
  let cleaned = String(rawPhone ?? '').trim();
  if (!cleaned) return '';
  cleaned = cleaned.replace(/^tel:/i, '').trim();
  if (!cleaned || !/^[+\d\s().-]+$/.test(cleaned)) return '';

  const hasLeadingPlus = cleaned.startsWith('+');
  const normalized = cleaned
    .slice(hasLeadingPlus ? 1 : 0)
    .replace(/\+/g, '')
    .replace(/[\s().]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!normalized) return '';

  const digitCount = normalized.replace(/\D/g, '').length;
  if (digitCount < 3 || digitCount > 16) return '';

  const dialTarget = `${hasLeadingPlus ? '+' : ''}${normalized}`;
  return /^\+?[0-9][0-9-]*$/.test(dialTarget) ? `tel:${dialTarget}` : '';
}

export function getEmergencySosContacts(tripData, state) {
  const baseContacts = Array.isArray(tripData?.emergencySosContacts) ? tripData.emergencySosContacts : [];
  const acc = state?.accommodation || {};
  const clinic = state?.clinicBooking || {};
  const hasAcc = hasConfiguredAccommodation(state);
  const hasClinic = hasConfiguredClinic(state);

  return baseContacts.map((entry) => {
    let name = String(entry.name || '').trim();
    let phone = String(entry.phone || '').trim();
    let phoneNote = String(entry.phoneNote || '').trim();
    let jpAddress = String(entry.jpAddress || '').trim();
    let koAddress = String(entry.koAddress || '').trim();
    const note = String(entry.note || '').trim();

    if (entry.id === 'sos-hotel') {
      if (!hasAcc) {
        name = '숙소 미입력 (항공·숙소 탭에서 입력)';
        phone = '';
        phoneNote = '숙소 정보를 입력하면 연락처·주소가 연동됩니다.';
        jpAddress = '';
        koAddress = '';
      } else {
        name = (typeof acc.name === 'string' && acc.name.trim()) || '입력한 숙소';
        koAddress = (typeof acc.address === 'string' && acc.address.trim()) || '';
        const isHennNa = /헨나|henn\s*na|2-10-16|西心斎橋2-10-16/i.test(`${name} ${koAddress}`);
        if (isHennNa) {
          phone = String(entry.phone || '+81-50-5576-8350').trim();
          jpAddress = String(entry.jpAddress || '').trim();
        } else {
          phone = '';
          phoneNote = '입력한 숙소의 예약 확인서에서 전화번호를 확인하세요';
          jpAddress = (typeof acc.address === 'string' && acc.address.trim()) || '';
        }
      }
    } else if (entry.id === 'sos-clinic') {
      if (!hasClinic) {
        name = '병원 예약 미입력 (항공·숙소 탭에서 입력)';
        phone = '';
        phoneNote = '병원 예약을 입력하면 주소가 자동 연동됩니다.';
        jpAddress = '';
        koAddress = '';
      } else {
        name = (typeof clinic.name === 'string' && clinic.name.trim()) || '예약 병원';
        koAddress = (typeof clinic.address === 'string' && clinic.address.trim()) || '';
        phone = '';
        const combinedClinicText = `${name} ${koAddress} ${clinic.area || ''}`;
        const isUmeda = /우메다|umeda|梅田|sonezaki|曾根崎/i.test(combinedClinicText);
        const isShinsaibashi = /신사이바시|shinsaibashi|心斎橋|minamisenba|南船場|케이즈/i.test(combinedClinicText);
        if (isUmeda) {
          jpAddress = String(
            entry.umedaJpAddress ||
              '〒530-0057 大阪府大阪市北区曾根崎2-12-4 コフレ梅田B2F (AND美容外科 梅田院)',
          ).trim();
        } else if (isShinsaibashi) {
          jpAddress = String(entry.jpAddress || '').trim();
        } else {
          jpAddress = (typeof clinic.address === 'string' && clinic.address.trim()) || '';
        }
      }
    }

    const telHref = buildSafeTelHref(phone);
    const copyText = [name, jpAddress || koAddress, phone ? `TEL: ${phone}` : ''].filter(Boolean).join('\n');

    return {
      id: entry.id,
      category: String(entry.category || '').trim(),
      icon: entry.icon || '📌',
      name,
      phone,
      telHref,
      phoneNote,
      jpAddress,
      koAddress,
      copyText,
      note,
    };
  });
}

/** 택시 기사님 제시용 숙소 카드(일본어 주소·음성·복사·지도 링크)를 생성한다. */
const QUICK_TAXI_ZONE_DESTINATIONS = Object.freeze({
  '난바·도톤보리 숙소': {
    jpDisplay: '難波・道頓堀周辺\n(Namba / Dotonbori, Osaka)',
    speakSuffix: '難波・道頓堀周辺',
    copy: '難波・道頓堀周辺 (Namba / Dotonbori, Osaka)',
  },
  '우메다 숙소': {
    jpDisplay: '大阪梅田駅周辺\n(Osaka Umeda)',
    speakSuffix: '大阪梅田駅周辺',
    copy: '大阪梅田駅周辺 (Osaka Umeda)',
  },
  '신사이바시 숙소': {
    jpDisplay: '心斎橋駅周辺\n(Shinsaibashi, Osaka)',
    speakSuffix: '心斎橋駅周辺',
    copy: '心斎橋駅周辺 (Shinsaibashi, Osaka)',
  },
  '텐노지 숙소': {
    jpDisplay: '天王寺駅周辺\n(Tennoji, Osaka)',
    speakSuffix: '天王寺駅周辺',
    copy: '天王寺駅周辺 (Tennoji, Osaka)',
  },
});

export function buildTaxiHotelCardData(tripData, state) {
  const hasAcc = hasConfiguredAccommodation(state);
  const acc = state?.accommodation || {};
  const hotelContact = getEmergencySosContacts(tripData, state).find((c) => c && c.id === 'sos-hotel') || null;

  if (!hasAcc) {
    return {
      hasAccommodation: false,
      hotelName: '오사카 난바역 (숙소 미입력)',
      jpDisplayText: '難波駅までお願いします。\n(Namba Station, Osaka)',
      speakText: '難波駅までお願いします。',
      copyText: '難波駅 (Namba Station, Osaka)',
      mapUrl: buildGoogleMapsUrl('Namba Station Osaka'),
      subtitle: '숙소를 등록하면 내 호텔 일본어 주소가 큰 글씨로 바로 표시됩니다.',
    };
  }

  const hotelName = String(acc.name || hotelContact?.name || '숙소').trim();
  const jpAddress = String(hotelContact?.jpAddress || acc.address || acc.area || '').trim();
  const koAddress = String(acc.address || acc.area || '').trim();
  const mapQuery = getAccommodationMapQuery(acc) || jpAddress || hotelName;
  const mapUrl = mapQuery ? buildGoogleMapsUrl(mapQuery) : '';
  const quickPresetMatch = Object.values(QUICK_OSAKA_ZONE_PRESETS).find(
    (preset) => preset.name === hotelName && (!koAddress || koAddress === preset.address),
  );
  const quickTaxiDest = quickPresetMatch ? QUICK_TAXI_ZONE_DESTINATIONS[hotelName] : null;
  const jpDisplayText = quickTaxiDest
    ? `こちらのホテルまでお願いします。\n${quickTaxiDest.jpDisplay}`
    : ['こちらのホテルまでお願いします。', hotelName, jpAddress && jpAddress !== hotelName ? jpAddress : '']
        .filter(Boolean)
        .join('\n');
  const speakText = quickTaxiDest
    ? `こちらのホテルまでお願いします。${quickTaxiDest.speakSuffix}`
    : `こちらのホテルまでお願いします。${hotelName}`;
  const copyText = quickTaxiDest
    ? quickTaxiDest.copy
    : [hotelName, jpAddress || koAddress, hotelContact?.phone ? `TEL: ${hotelContact.phone}` : '']
        .filter(Boolean)
        .join('\n');
  const subtitle = quickTaxiDest
    ? '정식 호텔명을 등록하면 정확한 호텔 주소로 자동 바뀝니다.'
    : koAddress && koAddress !== jpAddress
      ? koAddress
      : '택시 기사님께 이 화면을 그대로 보여주세요';

  return {
    hasAccommodation: true,
    hotelName,
    jpDisplayText,
    speakText,
    copyText,
    mapUrl,
    subtitle,
  };
}

export function computeTransitPassComparison(tripData, state) {
  const travelerCount = clampTravelerCount(
    state?.settings?.travelerCount,
    Number(tripData?.meta?.travelerCount || 3),
  );
  const rawRate = Number(state?.settings?.exchangeRate);
  const defaultRate = Number(tripData?.meta?.defaultExchangeRate || 9.2);
  const exchangeRate = Number.isFinite(rawRate) && rawRate > 0 ? rawRate : defaultRate;
  const toKrwAmount = (jpy) => Math.round(Number(jpy || 0) * exchangeRate);

  const cfg = tripData?.transitPassConfig || {};
  const rapitOneWayJpy = Number(cfg.rapitOneWayJpy || 1490);
  const expressOneWayJpy = Number(cfg.expressOneWayJpy || 970);
  const metroWeekdayPassJpy = Number(cfg.metroWeekdayPassJpy || 820);
  const metroWeekendPassJpy = Number(cfg.metroWeekendPassJpy || 620);
  const airportSpotSet = new Set(
    Array.isArray(cfg.airportSpotIds) ? cfg.airportSpotIds : ['d1-airport', 'd3-airport-move'],
  );

  let airportLegCount = 0;
  let currentAirportTotalJpy = 0;
  const airportLegs = [];
  const cityDays = [];

  for (const day of Array.isArray(tripData?.days) ? tripData.days : []) {
    const dayEval = evaluateDaySchedule(day, state, tripData);
    let isWeekend = false;
    if (typeof day.isoDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day.isoDate)) {
      const dow = new Date(`${day.isoDate}T12:00:00Z`).getUTCDay();
      isWeekend = dow === 0 || dow === 6;
    } else {
      isWeekend = /(토|일)/.test(day.dateLabel || '');
    }
    const passPricePerPersonJpy = isWeekend ? metroWeekendPassJpy : metroWeekdayPassJpy;

    let daySubwayPerPersonJpy = 0;
    let daySubwayTotalJpy = 0;
    let daySubwayRides = 0;
    let dayOtherTransitTotalJpy = 0;

    for (const spot of Array.isArray(dayEval?.spots) ? dayEval.spots : []) {
      if (spot.skipped) continue;
      if (airportSpotSet.has(spot.id)) {
        airportLegCount += 1;
        const costJpy = spot.activeTransit ? Number(spot.activeTransit.costJpy || 0) : Number(spot.estimatedJpy || 0);
        const perPersonJpy = spot.activeTransit?.perPersonJpy
          ? Number(spot.activeTransit.perPersonJpy)
          : Math.round(costJpy / travelerCount);
        currentAirportTotalJpy += costJpy;
        airportLegs.push({
          spotId: spot.id,
          dayId: day.id,
          label: spot.activeTransit?.label || spot.name,
          mode: spot.activeTransit?.mode || 'train',
          costJpy,
          perPersonJpy,
        });
        continue;
      }

      if (spot.activeTransit?.mode === 'subway') {
        const perPerson =
          Number(spot.activeTransit.perPersonJpy || 0) ||
          Math.round(Number(spot.activeTransit.costJpy || 0) / travelerCount);
        const total = Number(spot.activeTransit.costJpy || perPerson * travelerCount);
        daySubwayPerPersonJpy += perPerson;
        daySubwayTotalJpy += total;
        daySubwayRides += 1;
      } else if (spot.activeTransit && Number(spot.activeTransit.costJpy || 0) > 0) {
        dayOtherTransitTotalJpy += Number(spot.activeTransit.costJpy || 0);
      }
    }

    const passTotalJpy = passPricePerPersonJpy * travelerCount;
    const recommendPass = daySubwayPerPersonJpy > passPricePerPersonJpy;
    const optimalPerPersonJpy = recommendPass ? passPricePerPersonJpy : daySubwayPerPersonJpy;
    const optimalTotalJpy = optimalPerPersonJpy * travelerCount;
    const savingsPerPersonJpy = Math.max(0, daySubwayPerPersonJpy - passPricePerPersonJpy);
    const savingsTotalJpy = savingsPerPersonJpy * travelerCount;

    cityDays.push({
      dayId: day.id,
      shortLabel: day.shortLabel || day.id,
      dateLabel: day.dateLabel || '',
      isWeekend,
      subwayRideCount: daySubwayRides,
      icocaPerPersonJpy: daySubwayPerPersonJpy,
      icocaTotalJpy: daySubwayTotalJpy,
      passPricePerPersonJpy,
      passTotalJpy,
      recommendPass,
      optimalPerPersonJpy,
      optimalTotalJpy,
      savingsPerPersonJpy,
      savingsTotalJpy,
      otherTransitTotalJpy: dayOtherTransitTotalJpy,
    });
  }

  const rapitPerPersonJpy = airportLegCount * rapitOneWayJpy;
  const rapitTotalJpy = rapitPerPersonJpy * travelerCount;
  const rapitTotalKrw = toKrwAmount(rapitTotalJpy);
  const expressPerPersonJpy = airportLegCount * expressOneWayJpy;
  const expressTotalJpy = expressPerPersonJpy * travelerCount;
  const expressTotalKrw = toKrwAmount(expressTotalJpy);
  const currentSelectedTotalJpy = currentAirportTotalJpy;
  const currentSelectedPerPersonJpy = Math.round(currentAirportTotalJpy / travelerCount);
  const currentSelectedTotalKrw = toKrwAmount(currentAirportTotalJpy);
  const expressSavingsPerPersonJpy = Math.max(0, rapitPerPersonJpy - expressPerPersonJpy);
  const expressSavingsTotalJpy = Math.max(0, rapitTotalJpy - expressTotalJpy);
  const expressSavingsTotalKrw = toKrwAmount(expressSavingsTotalJpy);

  const icocaPerPersonJpy = cityDays.reduce((sum, d) => sum + d.icocaPerPersonJpy, 0);
  const icocaTotalJpy = cityDays.reduce((sum, d) => sum + d.icocaTotalJpy, 0);
  const icocaTotalKrw = toKrwAmount(icocaTotalJpy);
  const optimalPerPersonJpy = cityDays.reduce((sum, d) => sum + d.optimalPerPersonJpy, 0);
  const optimalTotalJpy = cityDays.reduce((sum, d) => sum + d.optimalTotalJpy, 0);
  const optimalTotalKrw = toKrwAmount(optimalTotalJpy);
  const allDaysPassPerPersonJpy = cityDays.reduce((sum, d) => sum + d.passPricePerPersonJpy, 0);
  const allDaysPassTotalJpy = allDaysPassPerPersonJpy * travelerCount;
  const allDaysPassTotalKrw = toKrwAmount(allDaysPassTotalJpy);
  const passRecommendedDays = cityDays.filter((d) => d.recommendPass);
  const citySavingsPerPersonJpy = Math.max(0, icocaPerPersonJpy - optimalPerPersonJpy);
  const citySavingsTotalJpy = Math.max(0, icocaTotalJpy - optimalTotalJpy);
  const citySavingsTotalKrw = toKrwAmount(citySavingsTotalJpy);
  const recommendationType = passRecommendedDays.length > 0 ? 'hybrid-pass' : 'icoca';
  const recommendationLabel =
    passRecommendedDays.length > 0
      ? `${passRecommendedDays.map((d) => d.shortLabel).join('·')}만 메트로 1일권 + 나머지 ICOCA 추천`
      : '전 일차 ICOCA 개별 결제 추천';

  const rapitPlusIcocaPerPersonJpy = rapitPerPersonJpy + icocaPerPersonJpy;
  const rapitPlusIcocaTotalJpy = rapitTotalJpy + icocaTotalJpy;
  const rapitPlusIcocaTotalKrw = toKrwAmount(rapitPlusIcocaTotalJpy);
  const bestValuePerPersonJpy = expressPerPersonJpy + optimalPerPersonJpy;
  const bestValueTotalJpy = expressTotalJpy + optimalTotalJpy;
  const bestValueTotalKrw = toKrwAmount(bestValueTotalJpy);
  const currentPlusOptimalTotalJpy = currentSelectedTotalJpy + optimalTotalJpy;
  const currentPlusOptimalTotalKrw = toKrwAmount(currentPlusOptimalTotalJpy);
  const maxSavingsPerPersonJpy = Math.max(0, rapitPlusIcocaPerPersonJpy - bestValuePerPersonJpy);
  const maxSavingsTotalJpy = Math.max(0, rapitPlusIcocaTotalJpy - bestValueTotalJpy);
  const maxSavingsTotalKrw = toKrwAmount(maxSavingsTotalJpy);

  return {
    travelerCount,
    exchangeRate,
    airport: {
      legCount: airportLegCount,
      legs: airportLegs,
      rapitPerPersonJpy,
      rapitTotalJpy,
      rapitTotalKrw,
      expressPerPersonJpy,
      expressTotalJpy,
      expressTotalKrw,
      currentSelectedPerPersonJpy,
      currentSelectedTotalJpy,
      currentSelectedTotalKrw,
      expressSavingsPerPersonJpy,
      expressSavingsTotalJpy,
      expressSavingsTotalKrw,
    },
    city: {
      days: cityDays,
      icocaPerPersonJpy,
      icocaTotalJpy,
      icocaTotalKrw,
      optimalPerPersonJpy,
      optimalTotalJpy,
      optimalTotalKrw,
      allDaysPassPerPersonJpy,
      allDaysPassTotalJpy,
      allDaysPassTotalKrw,
      passRecommendedDays,
      savingsPerPersonJpy: citySavingsPerPersonJpy,
      savingsTotalJpy: citySavingsTotalJpy,
      savingsTotalKrw: citySavingsTotalKrw,
      recommendationType,
      recommendationLabel,
    },
    combined: {
      rapitPlusIcocaPerPersonJpy,
      rapitPlusIcocaTotalJpy,
      rapitPlusIcocaTotalKrw,
      bestValuePerPersonJpy,
      bestValueTotalJpy,
      bestValueTotalKrw,
      currentPlusOptimalTotalJpy,
      currentPlusOptimalTotalKrw,
      maxSavingsPerPersonJpy,
      maxSavingsTotalJpy,
      maxSavingsTotalKrw,
    },
  };
}

export function getSafeBrowserStorage(winLike = typeof window !== 'undefined' ? window : null) {
  if (!winLike) return null;
  try {
    const s = winLike.localStorage;
    return s && typeof s.getItem === 'function' && typeof s.setItem === 'function' ? s : null;
  } catch {
    return null;
  }
}

export function createStorageAdapter(
  storageLike,
  storageKey = STORAGE_KEY,
  { fallbackMap = null, memoryOnlyKeys = null } = {},
) {
  const memoryStore = fallbackMap instanceof Map ? fallbackMap : new Map();
  const memKeys = memoryOnlyKeys instanceof Set ? memoryOnlyKeys : new Set();

  function loadWithStatus(tripData) {
    const cachedRaw = memoryStore.get(storageKey);
    if (!storageLike || typeof storageLike.getItem !== 'function') {
      if (cachedRaw) {
        try {
          return {
            state: importStateJson(cachedRaw, tripData),
            status: 'unavailable',
            memoryFallback: true,
            error: null,
            message: '브라우저 저장소에 접근할 수 없어 임시 메모리 모드로 실행 중입니다. JSON 백업을 복사해 보관해 주세요.',
          };
        } catch {
          // ignore malformed fallback and fall through to initial state
        }
      }
      return {
        state: createInitialState(tripData),
        status: 'unavailable',
        memoryFallback: true,
        error: null,
        message: '브라우저 저장소에 접근할 수 없어 임시 메모리 모드로 실행합니다. JSON 백업을 복사해 보관해 주세요.',
      };
    }

    if (memKeys.has(storageKey) && cachedRaw) {
      try {
        return {
          state: importStateJson(cachedRaw, tripData),
          status: 'ok',
          memoryFallback: true,
          error: null,
          message: '',
        };
      } catch {
        // fall through to storageLike
      }
    }

    let raw = null;
    try {
      raw = storageLike.getItem(storageKey);
    } catch (error) {
      if (cachedRaw) {
        try {
          return {
            state: importStateJson(cachedRaw, tripData),
            status: 'unavailable',
            memoryFallback: true,
            error,
            message: '브라우저 저장소 접근이 차단되어 임시 메모리 모드로 실행 중입니다. JSON 백업을 복사해 보관해 주세요.',
          };
        } catch {
          // fall through
        }
      }
      return {
        state: createInitialState(tripData),
        status: 'unavailable',
        memoryFallback: true,
        error,
        message: '브라우저 저장소 접근이 차단되어 임시 메모리 모드로 실행합니다. JSON 백업을 복사해 보관해 주세요.',
      };
    }
    if (!raw && cachedRaw && memKeys.has(storageKey)) {
      raw = cachedRaw;
    }
    if (!raw) {
      return {
        state: createInitialState(tripData),
        status: 'empty',
        memoryFallback: false,
        error: null,
        message: '',
      };
    }
    try {
      return {
        state: importStateJson(raw, tripData),
        status: 'ok',
        memoryFallback: memKeys.has(storageKey),
        error: null,
        message: '',
      };
    } catch (error) {
      return {
        state: createInitialState(tripData),
        status: 'corrupted',
        memoryFallback: false,
        error,
        message: '저장된 여행 데이터가 손상되어 기본 일정으로 안전 복구했습니다.',
      };
    }
  }

  function saveWithStatus(state) {
    const serialized = exportStateJson(state);
    memoryStore.set(storageKey, serialized);

    if (!storageLike || typeof storageLike.setItem !== 'function') {
      memKeys.add(storageKey);
      return {
        ok: false,
        reason: 'unavailable',
        usedMemoryFallback: true,
        error: null,
        message: '브라우저 저장소를 사용할 수 없어 임시 메모리 모드로 동작 중입니다. JSON 백업을 복사해 보관해 주세요.',
      };
    }
    try {
      storageLike.setItem(storageKey, serialized);
      memKeys.delete(storageKey);
      return {
        ok: true,
        reason: 'ok',
        usedMemoryFallback: false,
        error: null,
        message: '',
      };
    } catch (error) {
      memKeys.add(storageKey);
      const msg = String(error?.message || '');
      const isQuota =
        error?.name === 'QuotaExceededError' ||
        error?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        error?.code === 22 ||
        error?.code === 1014 ||
        /quota/i.test(msg);
      return {
        ok: false,
        reason: isQuota ? 'quota' : 'blocked',
        usedMemoryFallback: true,
        error,
        message: isQuota
          ? '기기 저장 공간이 부족해 임시 메모리 모드로 동작 중입니다. JSON 백업을 복사해 보관해 주세요.'
          : '시크릿 모드 또는 저장소 차단으로 임시 메모리 모드로 동작 중입니다. JSON 백업을 복사해 보관해 주세요.',
      };
    }
  }

  return {
    loadWithStatus,
    saveWithStatus,
    load(tripData) {
      return loadWithStatus(tripData).state;
    },
    save(state) {
      return saveWithStatus(state).ok;
    },
    clear() {
      memoryStore.delete(storageKey);
      memKeys.delete(storageKey);
      if (!storageLike || typeof storageLike.removeItem !== 'function') {
        return false;
      }
      try {
        storageLike.removeItem(storageKey);
        return true;
      } catch {
        return false;
      }
    },
  };
}

export const PROFILE_META_KEY = 'osaka-trip-mate-profiles-v1';
export const DEFAULT_PROFILE_ID = 'default';
export const DEFAULT_PROFILE_NAME = '내 기록';

export function getProfileStorageKey(profileId = DEFAULT_PROFILE_ID, baseStorageKey = STORAGE_KEY) {
  const cleanId = typeof profileId === 'string' ? profileId.trim() : '';
  if (!cleanId || cleanId === DEFAULT_PROFILE_ID) {
    return baseStorageKey;
  }
  return `${baseStorageKey}::profile::${cleanId}`;
}

export function createProfileStorageManager(
  storageLike,
  { baseStorageKey = STORAGE_KEY, metaKey = PROFILE_META_KEY } = {},
) {
  const memoryFallback = new Map();
  const memoryOnlyKeys = new Set();

  function sanitizeProfileName(raw) {
    return typeof raw === 'string' ? raw.trim().slice(0, 20) : '';
  }

  function sanitizeProfileId(raw) {
    return typeof raw === 'string' ? raw.trim().slice(0, 48) : '';
  }

  function defaultMeta(now = null) {
    return {
      version: 1,
      activeProfileId: DEFAULT_PROFILE_ID,
      profiles: [
        {
          id: DEFAULT_PROFILE_ID,
          name: DEFAULT_PROFILE_NAME,
          updatedAt: typeof now === 'number' && Number.isFinite(now) ? now : null,
        },
      ],
    };
  }

  function readRaw(key) {
    if (memoryOnlyKeys.has(key) && memoryFallback.has(key)) {
      return memoryFallback.get(key);
    }
    if (!storageLike || typeof storageLike.getItem !== 'function') {
      return memoryFallback.has(key) ? memoryFallback.get(key) : null;
    }
    try {
      const val = storageLike.getItem(key);
      if ((val === null || val === undefined) && memoryOnlyKeys.has(key) && memoryFallback.has(key)) {
        return memoryFallback.get(key);
      }
      return val;
    } catch {
      return memoryFallback.has(key) ? memoryFallback.get(key) : null;
    }
  }

  function writeRaw(key, value) {
    memoryFallback.set(key, value);
    if (!storageLike || typeof storageLike.setItem !== 'function') {
      memoryOnlyKeys.add(key);
      return { ok: false, usedMemoryFallback: true, error: null };
    }
    try {
      storageLike.setItem(key, value);
      memoryOnlyKeys.delete(key);
      return { ok: true, usedMemoryFallback: false, error: null };
    } catch (error) {
      memoryOnlyKeys.add(key);
      return { ok: false, usedMemoryFallback: true, error };
    }
  }

  function saveMeta(meta) {
    return writeRaw(metaKey, JSON.stringify(meta));
  }

  function loadMeta() {
    const storageAvailable = Boolean(storageLike && typeof storageLike.getItem === 'function');
    const rawMeta = readRaw(metaKey);
    if (!rawMeta) {
      const hasLegacy = Boolean(readRaw(baseStorageKey));
      const meta = defaultMeta(hasLegacy ? Date.now() : null);
      saveMeta(meta);
      return {
        meta,
        available: storageAvailable,
        metaRecovered: false,
        migratedFromLegacy: hasLegacy,
      };
    }

    try {
      const parsed = JSON.parse(rawMeta);
      const rawProfiles = Array.isArray(parsed?.profiles) ? parsed.profiles : [];
      const seen = new Set();
      const profiles = [];
      for (const item of rawProfiles) {
        if (!item || typeof item !== 'object') continue;
        const id = sanitizeProfileId(item.id);
        const name = sanitizeProfileName(item.name);
        if (!id || !name || seen.has(id)) continue;
        seen.add(id);
        const updatedAt =
          typeof item.updatedAt === 'number' && Number.isFinite(item.updatedAt) ? item.updatedAt : null;
        profiles.push({ id, name, updatedAt });
        if (profiles.length >= 12) break;
      }

      if (profiles.length === 0) {
        const hasLegacy = Boolean(readRaw(baseStorageKey));
        const meta = defaultMeta(hasLegacy ? Date.now() : null);
        saveMeta(meta);
        return {
          meta,
          available: storageAvailable,
          metaRecovered: true,
          migratedFromLegacy: hasLegacy,
        };
      }

      const candidateActive = sanitizeProfileId(parsed?.activeProfileId);
      const activeProfileId = profiles.some((p) => p.id === candidateActive)
        ? candidateActive
        : profiles[0].id;
      return {
        meta: {
          version: 1,
          activeProfileId,
          profiles,
        },
        available: storageAvailable,
        metaRecovered: false,
        migratedFromLegacy: false,
      };
    } catch {
      const hasLegacy = Boolean(readRaw(baseStorageKey));
      const meta = defaultMeta(hasLegacy ? Date.now() : null);
      saveMeta(meta);
      return {
        meta,
        available: storageAvailable,
        metaRecovered: true,
        migratedFromLegacy: hasLegacy,
      };
    }
  }

  function adapterFor(profileId) {
    return createStorageAdapter(storageLike, getProfileStorageKey(profileId, baseStorageKey), {
      fallbackMap: memoryFallback,
      memoryOnlyKeys,
    });
  }

  function findProfile(meta, profileId) {
    return meta.profiles.find((p) => p.id === profileId) || meta.profiles[0];
  }

  return {
    getProfiles() {
      const { meta, available, metaRecovered, migratedFromLegacy } = loadMeta();
      return {
        profiles: meta.profiles.map((p) => ({ ...p })),
        activeProfileId: meta.activeProfileId,
        activeProfile: { ...findProfile(meta, meta.activeProfileId) },
        available,
        metaRecovered,
        migratedFromLegacy,
      };
    },

    getActiveProfileId() {
      return loadMeta().meta.activeProfileId;
    },

    loadActiveState(tripData) {
      const { meta, metaRecovered, migratedFromLegacy } = loadMeta();
      const activeProfile = findProfile(meta, meta.activeProfileId);
      const loadRes = adapterFor(activeProfile.id).loadWithStatus(tripData);
      return {
        ...loadRes,
        profileId: activeProfile.id,
        profile: { ...activeProfile },
        profiles: meta.profiles.map((p) => ({ ...p })),
        metaRecovered,
        migratedFromLegacy,
      };
    },

    saveActiveState(state, { now = Date.now() } = {}) {
      const { meta } = loadMeta();
      const saveRes = adapterFor(meta.activeProfileId).saveWithStatus(state);
      if (saveRes.ok || saveRes.usedMemoryFallback) {
        const nextProfiles = meta.profiles.map((p) =>
          p.id === meta.activeProfileId ? { ...p, updatedAt: now } : p,
        );
        const nextMeta = { ...meta, profiles: nextProfiles };
        saveMeta(nextMeta);
        const activeProfile = findProfile(nextMeta, nextMeta.activeProfileId);
        return {
          ...saveRes,
          profileId: nextMeta.activeProfileId,
          profile: { ...activeProfile },
          profiles: nextProfiles.map((p) => ({ ...p })),
        };
      }
      const activeProfile = findProfile(meta, meta.activeProfileId);
      return {
        ...saveRes,
        profileId: meta.activeProfileId,
        profile: { ...activeProfile },
        profiles: meta.profiles.map((p) => ({ ...p })),
      };
    },

    switchProfile(profileId, tripData) {
      const cleanId = sanitizeProfileId(profileId);
      const { meta } = loadMeta();
      const target = meta.profiles.find((p) => p.id === cleanId);
      if (!target) {
        return {
          ok: false,
          reason: 'not-found',
          profiles: meta.profiles.map((p) => ({ ...p })),
        };
      }
      const nextMeta = {
        ...meta,
        activeProfileId: target.id,
      };
      const metaSaveRes = saveMeta(nextMeta);
      const loadRes = adapterFor(target.id).loadWithStatus(tripData);
      return {
        ok: true,
        ...loadRes,
        metaUsedMemoryFallback: Boolean(metaSaveRes.usedMemoryFallback),
        profileId: target.id,
        profile: { ...target },
        profiles: nextMeta.profiles.map((p) => ({ ...p })),
      };
    },

    createProfile(name, tripData, { copyFromState = null, now = Date.now() } = {}) {
      const cleanName = sanitizeProfileName(name);
      if (!cleanName) {
        return {
          ok: false,
          reason: 'empty-name',
          message: '사람 이름을 입력해 주세요.',
        };
      }
      const { meta } = loadMeta();
      if (meta.profiles.length >= 12) {
        return {
          ok: false,
          reason: 'limit',
          message: '프로필은 최대 12명까지 추가할 수 있습니다.',
        };
      }
      const duplicate = meta.profiles.some(
        (p) => p.name.trim().toLowerCase() === cleanName.toLowerCase(),
      );
      if (duplicate) {
        return {
          ok: false,
          reason: 'duplicate-name',
          message: '이미 같은 이름의 프로필이 있습니다.',
        };
      }

      let newId = `p-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      while (meta.profiles.some((p) => p.id === newId)) {
        newId = `p-${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
      }

      const initialState = copyFromState
        ? importStateJson(exportStateJson(copyFromState), tripData)
        : createInitialState(tripData);

      const saveRes = adapterFor(newId).saveWithStatus(initialState);
      if (!saveRes.ok && !saveRes.usedMemoryFallback) {
        return {
          ok: false,
          reason: saveRes.reason,
          message: saveRes.message,
        };
      }

      const newProfile = {
        id: newId,
        name: cleanName,
        updatedAt: now,
      };
      const nextMeta = {
        ...meta,
        activeProfileId: newId,
        profiles: [...meta.profiles, newProfile],
      };
      saveMeta(nextMeta);

      return {
        ok: true,
        usedMemoryFallback: Boolean(saveRes.usedMemoryFallback),
        storageReason: saveRes.reason,
        storageMessage: saveRes.message,
        profileId: newId,
        profile: { ...newProfile },
        profiles: nextMeta.profiles.map((p) => ({ ...p })),
        state: initialState,
        saveResult: saveRes,
      };
    },

    renameProfile(profileId, newName) {
      const cleanId = sanitizeProfileId(profileId);
      const cleanName = sanitizeProfileName(newName);
      if (!cleanName) {
        return {
          ok: false,
          reason: 'empty-name',
          message: '변경할 이름을 입력해 주세요.',
        };
      }
      const { meta } = loadMeta();
      const target = meta.profiles.find((p) => p.id === cleanId);
      if (!target) {
        return {
          ok: false,
          reason: 'not-found',
          message: '이름을 바꿀 프로필을 찾지 못했습니다.',
        };
      }
      const duplicate = meta.profiles.some(
        (p) => p.id !== cleanId && p.name.trim().toLowerCase() === cleanName.toLowerCase(),
      );
      if (duplicate) {
        return {
          ok: false,
          reason: 'duplicate-name',
          message: '이미 같은 이름의 프로필이 있습니다.',
        };
      }

      const nextProfiles = meta.profiles.map((p) =>
        p.id === cleanId ? { ...p, name: cleanName } : p,
      );
      const nextMeta = { ...meta, profiles: nextProfiles };
      saveMeta(nextMeta);
      const updatedProfile = nextProfiles.find((p) => p.id === cleanId);
      return {
        ok: true,
        profile: { ...updatedProfile },
        profiles: nextProfiles.map((p) => ({ ...p })),
      };
    },

    deleteProfile(profileId, tripData) {
      const cleanId = sanitizeProfileId(profileId);
      const { meta } = loadMeta();
      if (meta.profiles.length <= 1) {
        return {
          ok: false,
          reason: 'last-profile',
          message: '최소 1명의 프로필은 유지해야 합니다.',
        };
      }
      const target = meta.profiles.find((p) => p.id === cleanId);
      if (!target) {
        return {
          ok: false,
          reason: 'not-found',
          message: '삭제할 프로필을 찾지 못했습니다.',
        };
      }
      adapterFor(target.id).clear();

      const remaining = meta.profiles.filter((p) => p.id !== target.id);
      const nextActiveId =
        meta.activeProfileId === target.id ? remaining[0].id : meta.activeProfileId;
      const nextMeta = {
        ...meta,
        activeProfileId: nextActiveId,
        profiles: remaining,
      };
      const metaSaveRes = saveMeta(nextMeta);
      const loadResult = adapterFor(nextActiveId).loadWithStatus(tripData);
      const nextActiveProfile = findProfile(nextMeta, nextActiveId);
      return {
        ok: true,
        metaUsedMemoryFallback: Boolean(metaSaveRes.usedMemoryFallback),
        activeProfileId: nextActiveId,
        profile: { ...nextActiveProfile },
        profiles: remaining.map((p) => ({ ...p })),
        loadResult,
      };
    },

    clearActiveProfile() {
      const { meta } = loadMeta();
      const cleared = adapterFor(meta.activeProfileId).clear();
      const nextProfiles = meta.profiles.map((p) =>
        p.id === meta.activeProfileId ? { ...p, updatedAt: null } : p,
      );
      saveMeta({ ...meta, profiles: nextProfiles });
      return cleared;
    },
  };
}

export const FEEDBACK_VIBRATION_PATTERNS = {
  complete: [18, 28, 16],
  planb: [14],
  expense: [12, 22, 12],
};

export function prefersReducedMotion(winLike = typeof window !== 'undefined' ? window : null) {
  if (!winLike || typeof winLike.matchMedia !== 'function') return false;
  try {
    return Boolean(winLike.matchMedia('(prefers-reduced-motion: reduce)')?.matches);
  } catch {
    return false;
  }
}

export function triggerActionFeedback(
  actionType,
  {
    winLike = typeof window !== 'undefined' ? window : null,
    navLike = typeof navigator !== 'undefined' ? navigator : null,
  } = {},
) {
  const cleanType = typeof actionType === 'string' && actionType.trim() ? actionType.trim() : 'complete';
  if (prefersReducedMotion(winLike)) {
    return {
      actionType: cleanType,
      reducedMotion: true,
      animate: false,
      vibrated: false,
      pattern: null,
    };
  }
  const pattern = FEEDBACK_VIBRATION_PATTERNS[cleanType] || FEEDBACK_VIBRATION_PATTERNS.complete;
  let vibrated = false;
  if (navLike && typeof navLike.vibrate === 'function') {
    try {
      vibrated = Boolean(navLike.vibrate(pattern));
    } catch {
      vibrated = false;
    }
  }
  return {
    actionType: cleanType,
    reducedMotion: false,
    animate: true,
    vibrated,
    pattern: [...pattern],
  };
}

export const OVERLAY_HISTORY_STATE_KEY = '__tripOverlayGuard';

export function getOpenOverlayLayerCount({
  imageViewerSlot = null,
  vjwModalOpen = false,
  pendingArrivalSpot = null,
  activePhraseId = null,
  pendingResetScope = null,
  commandPaletteOpen = false,
  summaryCardSheetOpen = false,
  yenHelperSheetOpen = false,
  taxFreeCalcSheetOpen = false,
  amenityFinderSheetOpen = false,
  photoDiarySheetOpen = false,
  foodCompareSheetOpen = false,
  menuScanSheetOpen = false,
  basicInfoSheetOpen = false,
  planBSheetSpotId = null,
  openSpotDetailsCount = 0,
} = {}) {
  const detailsCount =
    openSpotDetailsCount instanceof Set
      ? openSpotDetailsCount.size
      : Array.isArray(openSpotDetailsCount)
        ? openSpotDetailsCount.length
        : Math.max(0, Math.round(Number(openSpotDetailsCount || 0)));
  return (
    (imageViewerSlot ? 1 : 0) +
    (vjwModalOpen ? 1 : 0) +
    (pendingArrivalSpot ? 1 : 0) +
    (activePhraseId ? 1 : 0) +
    (pendingResetScope ? 1 : 0) +
    (commandPaletteOpen ? 1 : 0) +
    (summaryCardSheetOpen ? 1 : 0) +
    (yenHelperSheetOpen ? 1 : 0) +
    (taxFreeCalcSheetOpen ? 1 : 0) +
    (amenityFinderSheetOpen ? 1 : 0) +
    (photoDiarySheetOpen ? 1 : 0) +
    (foodCompareSheetOpen ? 1 : 0) +
    (menuScanSheetOpen ? 1 : 0) +
    (basicInfoSheetOpen ? 1 : 0) +
    (planBSheetSpotId ? 1 : 0) +
    Math.max(0, Number.isFinite(detailsCount) ? detailsCount : 0)
  );
}

export function resolveNextOverlayToClose({
  imageViewerSlot = null,
  vjwModalOpen = false,
  pendingArrivalSpot = null,
  activePhraseId = null,
  pendingResetScope = null,
  commandPaletteOpen = false,
  summaryCardSheetOpen = false,
  yenHelperSheetOpen = false,
  taxFreeCalcSheetOpen = false,
  amenityFinderSheetOpen = false,
  photoDiarySheetOpen = false,
  foodCompareSheetOpen = false,
  menuScanSheetOpen = false,
  basicInfoSheetOpen = false,
  planBSheetSpotId = null,
  openSpotDetails = [],
} = {}) {
  if (imageViewerSlot) {
    return { layer: 'image-viewer', targetId: imageViewerSlot };
  }
  if (vjwModalOpen) {
    return { layer: 'vjw-modal', targetId: 'vjw' };
  }
  if (pendingArrivalSpot) {
    return { layer: 'arrival-modal', targetId: pendingArrivalSpot.spotId || 'arrival' };
  }
  if (activePhraseId) {
    return { layer: 'phrase', targetId: activePhraseId };
  }
  if (pendingResetScope) {
    return { layer: 'reset-modal', targetId: pendingResetScope };
  }
  if (commandPaletteOpen) {
    return { layer: 'command-palette', targetId: 'command-palette' };
  }
  if (summaryCardSheetOpen) {
    return { layer: 'summary-card-sheet', targetId: 'summary-card' };
  }
  if (yenHelperSheetOpen) {
    return { layer: 'yen-helper-sheet', targetId: 'yen-helper' };
  }
  if (taxFreeCalcSheetOpen) {
    return { layer: 'taxfree-calc-sheet', targetId: 'taxfree-calc' };
  }
  if (amenityFinderSheetOpen) {
    return { layer: 'amenity-finder-sheet', targetId: 'amenity-finder' };
  }
  if (photoDiarySheetOpen) {
    return { layer: 'photo-diary-sheet', targetId: 'photo-diary' };
  }
  if (foodCompareSheetOpen) {
    return { layer: 'food-compare-sheet', targetId: 'food-compare' };
  }
  if (menuScanSheetOpen) {
    return { layer: 'menu-scan-sheet', targetId: 'menu-scan' };
  }
  if (basicInfoSheetOpen) {
    return { layer: 'basic-info-sheet', targetId: 'basic-info' };
  }
  if (planBSheetSpotId) {
    return { layer: 'planb-sheet', targetId: planBSheetSpotId };
  }
  const detailList =
    openSpotDetails instanceof Set
      ? Array.from(openSpotDetails)
      : Array.isArray(openSpotDetails)
        ? openSpotDetails
        : [];
  for (let i = detailList.length - 1; i >= 0; i -= 1) {
    const id = detailList[i];
    if (typeof id === 'string' && id.trim()) {
      return { layer: 'spot-detail', targetId: id };
    }
  }
  return null;
}


export function computeOverlayHistoryTransition({
  prevOpenCount = 0,
  nextOpenCount = 0,
  hasHistoryGuard = false,
  fromPopstate = false,
} = {}) {
  const next = Math.max(0, Math.round(Number(nextOpenCount || 0)));
  if (fromPopstate) {
    if (next > 0) {
      return { action: 'push', nextHasGuard: true };
    }
    return { action: 'none', nextHasGuard: false };
  }
  if (next > 0 && !hasHistoryGuard) {
    return { action: 'push', nextHasGuard: true };
  }
  if (next === 0 && hasHistoryGuard) {
    return { action: 'back', nextHasGuard: false };
  }
  return { action: 'none', nextHasGuard: Boolean(hasHistoryGuard) };
}

export function formatSpotExpenseWithCommas(raw) {
  if (raw === null || raw === undefined) return '';
  const str = String(raw);
  if (!str.trim()) return '';
  if (!/^[\d,\s]+$/.test(str)) {
    return str;
  }
  const digits = str.replace(/[,\s]/g, '');
  if (!digits) return '';
  const normalized = digits.replace(/^0+(?=\d)/, '');
  return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function computeFormattedNumericCursor(prevValue, prevCursor, nextValue) {
  const prev = String(prevValue ?? '');
  const next = String(nextValue ?? '');
  const clampedCursor = Math.max(0, Math.min(Number(prevCursor) || 0, prev.length));
  const digitsBeforeCursor = (prev.slice(0, clampedCursor).match(/\d/g) || []).length;
  if (digitsBeforeCursor === 0) return 0;
  let seenDigits = 0;
  for (let i = 0; i < next.length; i += 1) {
    if (/\d/.test(next[i])) {
      seenDigits += 1;
      if (seenDigits === digitsBeforeCursor) {
        return i + 1;
      }
    }
  }
  return next.length;
}

export function detectInAppBrowser(userAgent = '', currentUrl = '') {
  const ua = String(userAgent || '');
  const url = String(currentUrl || '');
  const isKakaoTalk = /KAKAOTALK/i.test(ua);
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const hasHttpUrl = /^https?:\/\//i.test(url);
  const externalOpenUrl =
    isKakaoTalk && hasHttpUrl ? `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}` : '';
  return {
    isInApp: isKakaoTalk,
    isKakaoTalk,
    browserName: isKakaoTalk ? 'KakaoTalk' : '',
    isIos,
    isAndroid,
    externalOpenUrl,
    guideMessage: isKakaoTalk
      ? '카카오톡 인앱 브라우저에서는 홈 화면 추가(PWA)와 백업 파일 다운로드가 제한될 수 있습니다. 외부 브라우저(사파리·크롬)로 열어 이용해 주세요.'
      : '',
  };
}

export async function copyTextWithFallback(text, { navLike, docLike } = {}) {
  const str = String(text ?? '');
  const nav = navLike !== undefined ? navLike : typeof navigator !== 'undefined' ? navigator : null;
  const doc = docLike !== undefined ? docLike : typeof document !== 'undefined' ? document : null;

  if (nav?.clipboard && typeof nav.clipboard.writeText === 'function') {
    try {
      await nav.clipboard.writeText(str);
      return { ok: true, method: 'clipboard' };
    } catch {
      // fall back to execCommand
    }
  }

  if (doc && typeof doc.createElement === 'function' && doc.body && typeof doc.execCommand === 'function') {
    let textarea = null;
    try {
      textarea = doc.createElement('textarea');
      textarea.value = str;
      textarea.readOnly = true;
      textarea.setAttribute?.('readonly', '');
      if (textarea.style) {
        textarea.style.position = 'fixed';
        textarea.style.top = '-9999px';
        textarea.style.left = '-9999px';
        textarea.style.opacity = '0';
      }
      doc.body.appendChild(textarea);
      if (typeof textarea.focus === 'function') textarea.focus();
      if (typeof textarea.select === 'function') textarea.select();
      if (typeof textarea.setSelectionRange === 'function') {
        textarea.setSelectionRange(0, str.length);
      }
      const copied = Boolean(doc.execCommand('copy'));
      if (copied) {
        return { ok: true, method: 'execCommand' };
      }
    } catch {
      // ignore execCommand error
    } finally {
      if (textarea) {
        if (typeof textarea.remove === 'function') {
          textarea.remove();
        } else if (typeof doc.body.removeChild === 'function') {
          try {
            doc.body.removeChild(textarea);
          } catch {
            // ignore cleanup error
          }
        }
      }
    }
  }

  return { ok: false, method: 'failed' };
}

export const SYNC_ROOM_STORAGE_KEY = 'osaka-trip-mate-sync-room-v1';
export const SYNC_ENDPOINT_STORAGE_KEY = 'osaka-trip-mate-sync-endpoint-v1';

export function sanitizeSyncEndpointUrl(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || /[\s<>"'`]/.test(trimmed)) return '';
  if (trimmed === '/api/trip-sync') return '/api/trip-sync';
  if (!/^https?:\/\//i.test(trimmed)) return '';
  try {
    const parsed = new URL(trimmed);
    const isLocalHost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLocalHost)) {
      return '';
    }
    if (!parsed.pathname || parsed.pathname === '/') {
      parsed.pathname = '/api/trip-sync';
    }
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

export function parseSyncEndpointQueryParam(search = '') {
  if (!search || typeof search !== 'string') return '';
  try {
    const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
    return sanitizeSyncEndpointUrl(params.get('syncApi') || params.get('api') || '');
  } catch {
    return '';
  }
}

export function sanitizeSyncRoomCode(raw) {
  if (typeof raw !== 'string') return '';
  const clean = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .replace(/^-+|-+$/g, '');
  if (!/^[a-z0-9][a-z0-9-]{4,30}[a-z0-9]$/.test(clean)) {
    return '';
  }
  return clean;
}

export function generateSyncRoomCode(prefix = 'osaka') {
  const cleanPrefix =
    String(prefix || 'osaka')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 12) || 'osaka';
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(10);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < bytes.length; i += 1) {
      token += alphabet[bytes[i] % alphabet.length];
    }
  } else {
    for (let i = 0; i < 10; i += 1) {
      token += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }
  return sanitizeSyncRoomCode(`${cleanPrefix}-${token}`);
}

export function parseSyncRoomQueryParam(search = '') {
  if (!search || typeof search !== 'string') return '';
  try {
    const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
    return sanitizeSyncRoomCode(params.get('room') || '');
  } catch {
    return '';
  }
}

// 출국·귀국 준비물 체크는 각자 폰에만 저장하고 동행 동기화에서 뺀다.
function getPersonalChecklistIdSet(tripData) {
  const groups = [tripData?.checklist?.personal, tripData?.checklist?.preTrip, tripData?.checklist?.inTrip];
  return new Set(groups.flatMap((items) => (Array.isArray(items) ? items : [])).map((item) => item?.id));
}

export function isPersonalChecklistItem(tripData, itemId) {
  return Boolean(itemId) && getPersonalChecklistIdSet(tripData).has(itemId);
}

export function stripSensitiveForSync(state, tripData) {
  const normalized = importStateJson(exportStateJson(state), tripData);
  const personalIds = getPersonalChecklistIdSet(tripData);
  return {
    ...normalized,
    checkedItems: normalized.checkedItems.filter((id) => !personalIds.has(id)),
    skippedChecklistItems: (normalized.skippedChecklistItems || []).filter((id) => !personalIds.has(id)),
    yenWallet: createEmptyYenWallet(),
    vjwQrMeta: createEmptyVjwQrMeta(),
    dismissedReminderKeys: [],
    showSensitive: false,
  };
}

export function hasSharedBookingData(state) {
  if (!state || typeof state !== 'object') return false;
  if (
    hasConfiguredFlightBooking(state) ||
    hasConfiguredAccommodation(state) ||
    hasConfiguredClinic(state) ||
    hasConfiguredTripPeriod(state)
  ) {
    return true;
  }
  const att = state.bookingAttachments;
  if (
    getFlightAttachments(state).length > 0 ||
    Boolean(att?.accommodation) ||
    Boolean(att?.clinic)
  ) {
    return true;
  }
  return Number(state?.settings?.flightCostKrw || 0) > 0;
}

export function shouldProtectLocalBookingsFromEmptyRemote(
  localState,
  remoteState,
  { isInitialConnect = true } = {},
) {
  if (!isInitialConnect) return false;
  return hasSharedBookingData(localState) && !hasSharedBookingData(remoteState);
}

export function mergeRemoteSyncState(
  localState,
  remoteState,
  tripData,
  { preserveLocalBookingsIfRemoteEmpty = false } = {},
) {
  const normalizedRemote = importStateJson(exportStateJson(remoteState), tripData);
  const personalIds = getPersonalChecklistIdSet(tripData);
  const localChecked = Array.isArray(localState?.checkedItems) ? localState.checkedItems : [];
  const localSkippedChecklist = Array.isArray(localState?.skippedChecklistItems) ? localState.skippedChecklistItems : [];
  const remoteSkippedChecklist = Array.isArray(normalizedRemote.skippedChecklistItems) ? normalizedRemote.skippedChecklistItems : [];
  const mergedSkippedChecklist = [
    ...remoteSkippedChecklist.filter((id) => !personalIds.has(id)),
    ...localSkippedChecklist.filter((id) => personalIds.has(id)),
  ];
  const mergedSkippedSet = new Set(mergedSkippedChecklist);
  const baseMerged = {
    ...normalizedRemote,
    checkedItems: [
      ...normalizedRemote.checkedItems.filter((id) => !personalIds.has(id)),
      ...localChecked.filter((id) => personalIds.has(id)),
    ].filter((id) => !mergedSkippedSet.has(id)),
    skippedChecklistItems: mergedSkippedChecklist,
    spotVotes: mergeSpotVotes(localState?.spotVotes, normalizedRemote.spotVotes),
    companionStatusPings: mergeCompanionStatusPings(
      localState?.companionStatusPings,
      normalizedRemote.companionStatusPings,
    ),
    companionMeetup: mergeCompanionMeetup(localState?.companionMeetup, normalizedRemote.companionMeetup),
    settledTransferKeys: sanitizeSettledTransferKeys(normalizedRemote.settledTransferKeys),
    yenWallet: sanitizeYenWallet(localState?.yenWallet),
    vjwQrMeta: sanitizeVjwQrMeta(localState?.vjwQrMeta),
    dismissedReminderKeys: sanitizeDismissedReminderKeys(localState?.dismissedReminderKeys),
    showSensitive: Boolean(localState?.showSensitive),
    activeTab: localState?.activeTab || normalizedRemote.activeTab,
    activeDayId: localState?.activeDayId || normalizedRemote.activeDayId,
  };
  if (
    !preserveLocalBookingsIfRemoteEmpty ||
    !shouldProtectLocalBookingsFromEmptyRemote(localState, normalizedRemote, { isInitialConnect: true })
  ) {
    return baseMerged;
  }
  const localNormalized = importStateJson(exportStateJson(localState), tripData);
  return {
    ...baseMerged,
    tripPeriod: localNormalized.tripPeriod,
    flightBooking: localNormalized.flightBooking,
    flightTickets: localNormalized.flightTickets,
    bookingSecrets: localNormalized.bookingSecrets,
    accommodation: localNormalized.accommodation,
    clinicBooking: localNormalized.clinicBooking,
    bookingAttachments: localNormalized.bookingAttachments,
    vjwQrMeta: localNormalized.vjwQrMeta,
    quickGuideDismissed: Boolean(localNormalized.quickGuideDismissed),
    settings: {
      ...baseMerged.settings,
      flightCostKrw: Number(localNormalized.settings?.flightCostKrw || 0),
      companionNames:
        Array.isArray(baseMerged.settings?.companionNames) && baseMerged.settings.companionNames.length > 0
          ? baseMerged.settings.companionNames
          : Array.isArray(localNormalized.settings?.companionNames)
            ? localNormalized.settings.companionNames
            : [],
    },
  };
}

function stableSyncStringify(value) {
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableSyncStringify(item)).join(',')}]`;
  }
  if (value && typeof value === 'object') {
    const keys = Object.keys(value)
      .filter((key) => value[key] !== undefined)
      .sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${stableSyncStringify(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

function buildSharedSyncComparable(state, tripData) {
  const stripped = stripSensitiveForSync(state, tripData);
  delete stripped.activeTab;
  delete stripped.activeDayId;
  if (Array.isArray(stripped.checkedItems)) {
    stripped.checkedItems = [...new Set(stripped.checkedItems)].sort();
  }
  return stripped;
}

export function hasSharedSyncChanges(localState, mergedState, tripData) {
  return (
    stableSyncStringify(buildSharedSyncComparable(localState, tripData)) !==
    stableSyncStringify(buildSharedSyncComparable(mergedState, tripData))
  );
}

export function createTripSyncClient({
  roomCode = '',
  endpoint = '/api/trip-sync',
  clientId = '',
  fetchFn = typeof fetch === 'function' ? fetch.bind(globalThis) : null,
  getOnline = () => (typeof navigator === 'undefined' ? true : navigator.onLine !== false),
  onRemoteState = null,
  onStatusChange = null,
  pollIntervalMs = 5000,
  debounceMs = 450,
  requestTimeoutMs = 8000,
  maxConsecutiveFailures = 3,
} = {}) {
  const cleanRoom = sanitizeSyncRoomCode(roomCode);
  const myClientId =
    typeof clientId === 'string' && clientId.trim()
      ? clientId.trim().slice(0, 64)
      : `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

  let status = 'idle';
  let stateRev = 0;
  let updatedAt = null;
  let message = '';
  let pendingState = null;
  let latestTripData = null;
  let pollTimer = null;
  let pushTimer = null;
  let destroyed = false;
  let inFlightPull = null;
  let inFlightPush = null;
  let activeAbortController = null;
  let consecutiveFailures = 0;
  let autoRetryPaused = false;

  function setStatus(nextStatus, nextMessage = '') {
    if (destroyed) return;
    status = nextStatus;
    message = nextMessage;
    onStatusChange?.(getStatusSnapshot());
  }

  function getStatusSnapshot() {
    return {
      roomCode: cleanRoom,
      clientId: myClientId,
      status,
      rev: stateRev,
      updatedAt,
      message,
      hasPending: Boolean(pendingState),
      consecutiveFailures,
      autoRetryPaused,
    };
  }

  function markSuccess() {
    consecutiveFailures = 0;
    autoRetryPaused = false;
  }

  function markFailure({ nonRetryable = false, fallbackMessage = '' } = {}) {
    consecutiveFailures += 1;
    const limit = Math.max(1, Number(maxConsecutiveFailures) || 3);
    if (nonRetryable || consecutiveFailures >= limit) {
      autoRetryPaused = true;
      stopPolling();
      if (pushTimer) {
        clearTimeout(pushTimer);
        pushTimer = null;
      }
      setStatus(
        'error',
        '서버 응답 오류로 자동 동기화를 멈췄습니다. 잠시 후 동기화 버튼을 눌러 다시 시도해 주세요.',
      );
      return;
    }
    setStatus('error', fallbackMessage);
  }

  async function fetchWithTimeout(url, options = {}) {
    const timeoutMs = Math.max(0, Number(requestTimeoutMs) || 0);
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    if (controller) {
      activeAbortController = controller;
    }
    let timeoutId = null;
    let timedOut = false;
    try {
      const fetchPromise = fetchFn(url, {
        ...options,
        ...(controller ? { signal: controller.signal } : {}),
      });
      if (timeoutMs <= 0) {
        return await fetchPromise;
      }
      const timeoutPromise = new Promise((_, reject) => {
        timeoutId = setTimeout(() => {
          timedOut = true;
          if (controller) {
            try {
              controller.abort();
            } catch {
              // ignore abort error
            }
          }
          const err = new Error('SYNC_REQUEST_TIMEOUT');
          err.name = 'AbortError';
          err.isSyncTimeout = true;
          reject(err);
        }, timeoutMs);
      });
      return await Promise.race([fetchPromise, timeoutPromise]);
    } catch (err) {
      if (timedOut && err && typeof err === 'object') {
        err.isSyncTimeout = true;
      }
      throw err;
    } finally {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      if (activeAbortController === controller) {
        activeAbortController = null;
      }
    }
  }

  async function parseJsonSafe(res) {
    if (!res) return { ok: false, data: null };
    try {
      const text = await res.text();
      if (!text) return { ok: false, data: null };
      return { ok: true, data: JSON.parse(text) };
    } catch {
      return { ok: false, data: null };
    }
  }

  async function pull({ silent = false, manual = false } = {}) {
    if (destroyed) {
      return { ok: false, reason: 'destroyed' };
    }
    if (!cleanRoom) {
      return { ok: false, reason: 'invalid-room' };
    }
    if (manual) {
      consecutiveFailures = 0;
      autoRetryPaused = false;
    } else if (autoRetryPaused) {
      return { ok: false, reason: 'retry-paused' };
    }
    if (!getOnline()) {
      setStatus('offline', '오프라인 대기 중 · 연결 시 자동 동기화');
      return { ok: false, reason: 'offline' };
    }
    if (typeof fetchFn !== 'function') {
      setStatus('unsupported', '동기화 네트워크 기능을 사용할 수 없습니다.');
      return { ok: false, reason: 'unsupported' };
    }
    if (inFlightPull) {
      return inFlightPull;
    }

    const emitSyncing = !silent || status !== 'synced';
    if (emitSyncing) {
      setStatus('syncing', '동기화 확인 중...');
    }

    const runPull = async () => {
      try {
        const targetUrl = `${endpoint}?room=${encodeURIComponent(cleanRoom)}`;
        const res = await fetchWithTimeout(targetUrl, {
          method: 'GET',
          headers: { accept: 'application/json' },
          cache: 'no-store',
        });
        if (destroyed) {
          return { ok: false, reason: 'destroyed' };
        }
        const parsed = await parseJsonSafe(res);
        if (destroyed) {
          return { ok: false, reason: 'destroyed' };
        }
        if (!parsed.ok || !parsed.data || typeof parsed.data !== 'object') {
          autoRetryPaused = true;
          stopPolling();
          setStatus('unsupported', '현재 주소에서는 자동 동기화가 지원되지 않습니다. 공식 공유 링크로 열거나 JSON 백업을 이용해 주세요.');
          return { ok: false, reason: 'unsupported' };
        }

        const data = parsed.data;
        if (res.status === 404 && data.reason === 'not-found') {
          markSuccess();
          if (status !== 'synced' || message) {
            setStatus('synced', '');
          }
          return { ok: true, empty: true, rev: stateRev };
        }

        if (!res.ok || !data.ok) {
          const nonRetryable = res.status >= 400 && res.status < 500;
          markFailure({
            nonRetryable,
            fallbackMessage:
              data.message || '동행자 동기화 상태를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.',
          });
          return { ok: false, reason: data.reason || 'http-error', status: res.status };
        }

        markSuccess();
        const nextRev = Number(data.rev || 0);
        if (nextRev > stateRev) {
          stateRev = nextRev;
          updatedAt = Number(data.updatedAt || Date.now());
          const isSelf = Boolean(data.updatedBy && data.updatedBy === myClientId);
          if (!isSelf && data.state) {
            onRemoteState?.(data);
          }
        }
        if (status !== 'synced' || message) {
          setStatus('synced', '');
        }
        return {
          ok: true,
          rev: stateRev,
          updatedAt,
          updatedBy: data.updatedBy || '',
        };
      } catch (err) {
        if (destroyed) {
          return { ok: false, reason: 'destroyed' };
        }
        if (!getOnline()) {
          setStatus('offline', '오프라인 대기 중 · 연결 시 자동 동기화');
          return { ok: false, reason: 'offline' };
        }
        const isTimeout = Boolean(err?.isSyncTimeout || err?.name === 'AbortError');
        if (isTimeout) {
          markFailure({
            fallbackMessage: '동행자 동기화 요청 시간이 초과되었습니다. 잠시 후 다시 시도해 주세요.',
          });
          return { ok: false, reason: 'timeout' };
        }
        markFailure({
          fallbackMessage: '동기화 서버 연결을 확인해 주세요.',
        });
        return { ok: false, reason: 'network-error' };
      } finally {
        if (inFlightPull === pullPromise) {
          inFlightPull = null;
        }
      }
    };

    const pullPromise = runPull();
    inFlightPull = pullPromise;
    return pullPromise;
  }

  async function push(stateObj, tripData = latestTripData, { force = false, manual = false } = {}) {
    if (destroyed) {
      return { ok: false, reason: 'destroyed' };
    }
    if (!cleanRoom) {
      return { ok: false, reason: 'invalid-room' };
    }
    if (tripData) {
      latestTripData = tripData;
    }
    const payloadState = stripSensitiveForSync(stateObj, tripData || latestTripData);
    if (manual) {
      consecutiveFailures = 0;
      autoRetryPaused = false;
    } else if (autoRetryPaused) {
      pendingState = payloadState;
      return { ok: false, reason: 'retry-paused' };
    }
    if (!getOnline()) {
      pendingState = payloadState;
      setStatus('offline', '오프라인 변경 대기 중 · 연결 시 자동 동기화');
      return { ok: false, reason: 'offline' };
    }
    if (typeof fetchFn !== 'function') {
      setStatus('unsupported', '동기화 네트워크 기능을 사용할 수 없습니다.');
      return { ok: false, reason: 'unsupported' };
    }
    if (inFlightPush) {
      pendingState = payloadState;
      return inFlightPush;
    }

    setStatus('syncing', '동행자와 동기화 중...');
    const runPush = async () => {
      try {
        const targetUrl = `${endpoint}?room=${encodeURIComponent(cleanRoom)}`;
        const res = await fetchWithTimeout(targetUrl, {
          method: 'PUT',
          headers: {
            'content-type': 'application/json',
            accept: 'application/json',
          },
          body: JSON.stringify({
            state: payloadState,
            baseRev: stateRev,
            clientId: myClientId,
            force: Boolean(force),
          }),
        });
        if (destroyed) {
          return { ok: false, reason: 'destroyed' };
        }
        const parsed = await parseJsonSafe(res);
        if (destroyed) {
          return { ok: false, reason: 'destroyed' };
        }
        if (!parsed.ok || !parsed.data || typeof parsed.data !== 'object') {
          autoRetryPaused = true;
          stopPolling();
          setStatus('unsupported', '현재 주소에서는 자동 동기화가 지원되지 않습니다. 공식 공유 링크로 열거나 JSON 백업을 이용해 주세요.');
          return { ok: false, reason: 'unsupported' };
        }

        const data = parsed.data;
        if (res.status === 409 && data.reason === 'conflict') {
          markSuccess();
          stateRev = Number(data.rev || stateRev);
          updatedAt = Number(data.updatedAt || Date.now());
          if (!pendingState || pendingState === payloadState) {
            pendingState = null;
          }
          if (data.state) {
            onRemoteState?.(data);
          }
          setStatus('synced', '다른 동행자의 최신 변경을 먼저 반영했습니다.');
          return { ok: false, reason: 'conflict', remote: data };
        }

        if (!res.ok || !data.ok) {
          pendingState = payloadState;
          const nonRetryable = res.status >= 400 && res.status < 500;
          markFailure({
            nonRetryable,
            fallbackMessage:
              data.message || '변경 내용을 동기화하지 못했습니다. 이 기기에는 안전하게 저장되어 있습니다.',
          });
          return { ok: false, reason: data.reason || 'http-error', status: res.status };
        }

        markSuccess();
        stateRev = Number(data.rev || stateRev + 1);
        updatedAt = Number(data.updatedAt || Date.now());
        if (!pendingState || pendingState === payloadState) {
          pendingState = null;
        }
        setStatus('synced', '');
        return { ok: true, rev: stateRev, updatedAt };
      } catch (err) {
        if (destroyed) {
          return { ok: false, reason: 'destroyed' };
        }
        pendingState = payloadState;
        if (!getOnline()) {
          setStatus('offline', '오프라인 변경 대기 중 · 연결 시 자동 동기화');
          return { ok: false, reason: 'offline' };
        }
        const isTimeout = Boolean(err?.isSyncTimeout || err?.name === 'AbortError');
        if (isTimeout) {
          markFailure({
            fallbackMessage: '동기화 요청 시간이 초과되었습니다. 이 기기에는 안전하게 저장되어 있습니다.',
          });
          return { ok: false, reason: 'timeout' };
        }
        markFailure({
          fallbackMessage: '네트워크 불안정으로 잠시 후 다시 동기화합니다.',
        });
        return { ok: false, reason: 'network-error' };
      } finally {
        if (inFlightPush === pushPromise) {
          inFlightPush = null;
        }
      }
    };

    const pushPromise = runPush();
    inFlightPush = pushPromise;
    return pushPromise;
  }

  function schedulePush(stateObj, tripData) {
    if (destroyed || !cleanRoom) return;
    if (tripData) {
      latestTripData = tripData;
    }
    pendingState = stripSensitiveForSync(stateObj, tripData || latestTripData);
    if (autoRetryPaused) {
      return;
    }
    if (!getOnline()) {
      setStatus('offline', '오프라인 변경 대기 중 · 연결 시 자동 동기화');
      return;
    }
    if (pushTimer) {
      clearTimeout(pushTimer);
    }
    pushTimer = setTimeout(() => {
      pushTimer = null;
      if (pendingState && !destroyed && !autoRetryPaused) {
        push(pendingState, latestTripData);
      }
    }, Math.max(0, Number(debounceMs) || 0));
  }

  async function flushPending(tripData = latestTripData, { silent = false, manual = false } = {}) {
    if (destroyed) return { ok: false, reason: 'destroyed' };
    if (!cleanRoom) return { ok: false, reason: 'invalid-room' };
    if (tripData) {
      latestTripData = tripData;
    }
    if (!pendingState) {
      return pull({ silent, manual });
    }
    return push(pendingState, latestTripData, { manual });
  }

  function startPolling(tripData = null) {
    if (tripData) {
      latestTripData = tripData;
    }
    if (destroyed || !cleanRoom || pollTimer) return;
    pollTimer = setInterval(() => {
      if (!destroyed && getOnline() && status !== 'unsupported' && !autoRetryPaused && !inFlightPull && !inFlightPush) {
        if (pendingState) {
          flushPending(latestTripData);
        } else {
          pull();
        }
      }
    }, Math.max(1500, Number(pollIntervalMs) || 5000));
  }

  function stopPolling() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  function destroy() {
    destroyed = true;
    stopPolling();
    if (pushTimer) {
      clearTimeout(pushTimer);
      pushTimer = null;
    }
    if (activeAbortController) {
      try {
        activeAbortController.abort();
      } catch {
        // ignore abort failure
      }
      activeAbortController = null;
    }
    inFlightPull = null;
    inFlightPush = null;
    pendingState = null;
  }

  return {
    pull,
    push,
    schedulePush,
    flushPending,
    startPolling,
    stopPolling,
    destroy,
    getStatusSnapshot,
  };
}

export function shouldInterceptOfflineMapClick(isOffline, href = '') {
  return Boolean(isOffline) && /google\.[^/]+\/maps|maps\.app\.goo\.gl/i.test(String(href || ''));
}

export function resolveOfflineMapCopyPayload({
  name = '',
  address = '',
  mapQuery = '',
  area = '',
} = {}) {
  const cleanName = String(name || '').trim();
  const cleanAddr = String(address || '').trim();
  const cleanQuery = String(mapQuery || '').trim();
  const cleanArea = String(area || '').trim();
  const isQueryUrl = /^https?:\/\//i.test(cleanQuery);

  let copyText = '';
  if (cleanAddr) {
    copyText = cleanName && !cleanAddr.includes(cleanName) ? `${cleanName} · ${cleanAddr}` : cleanAddr;
  } else if (cleanQuery && !isQueryUrl) {
    copyText = cleanName && !cleanQuery.includes(cleanName) ? `${cleanName} · ${cleanQuery}` : cleanQuery;
  } else {
    copyText = [cleanName, cleanArea].filter(Boolean).join(' · ') || '오사카 여행 장소';
  }

  const addressText = cleanAddr || (!isQueryUrl ? cleanQuery : '');
  return {
    copyText,
    displayName: cleanName || cleanArea || '장소',
    addressText,
    hasJapaneseAddress: /[\u3040-\u30ff\u4e00-\u9faf]/.test(copyText),
  };
}

export function computeBudgetConversion({
  scope = 'total',
  currency = 'JPY',
  amount = 0,
  travelerCount = 3,
  krwPer100 = 920,
} = {}) {
  const safeScope = scope === 'perPerson' ? 'perPerson' : 'total';
  const safeCurrency = currency === 'KRW' ? 'KRW' : 'JPY';
  const safeCount = Math.max(1, Math.min(12, Math.round(Number(travelerCount) || 3)));
  const parsedRate = Number(String(krwPer100 ?? 920).replace(/,/g, '').trim());
  const safeKrwPer100 = Number.isFinite(parsedRate) && parsedRate > 0 ? parsedRate : 920;
  const exchangeRate = safeKrwPer100 / 100;

  const parsedRaw = Number(String(amount ?? 0).replace(/,/g, '').trim());
  const safeAmount = Number.isFinite(parsedRaw) && parsedRaw >= 0 ? Math.round(parsedRaw) : 0;

  let totalJpy = 0;
  let perPersonJpy = 0;
  let totalKrw = 0;
  let perPersonKrw = 0;

  if (safeCurrency === 'KRW') {
    totalKrw = safeScope === 'perPerson' ? safeAmount * safeCount : safeAmount;
    perPersonKrw = Math.round(totalKrw / safeCount);
    totalJpy = Math.round(totalKrw / exchangeRate);
    perPersonJpy = Math.round(totalJpy / safeCount);
  } else {
    totalJpy = safeScope === 'perPerson' ? safeAmount * safeCount : safeAmount;
    perPersonJpy = Math.round(totalJpy / safeCount);
    totalKrw = Math.round(totalJpy * exchangeRate);
    perPersonKrw = Math.round(perPersonJpy * exchangeRate);
  }

  return {
    scope: safeScope,
    currency: safeCurrency,
    travelerCount: safeCount,
    krwPer100: safeKrwPer100,
    exchangeRate,
    inputAmount: safeAmount,
    totalJpy,
    perPersonJpy,
    totalKrw,
    perPersonKrw,
  };
}

export function convertBudgetInputOnScopeChange({
  prevScope = 'total',
  nextScope = 'total',
  currency = 'JPY',
  amount = 0,
  travelerCount = 3,
  krwPer100 = 920,
} = {}) {
  const conversion = computeBudgetConversion({
    scope: prevScope,
    currency,
    amount,
    travelerCount,
    krwPer100,
  });
  const targetScope = nextScope === 'perPerson' ? 'perPerson' : 'total';
  return {
    scope: targetScope,
    jpy: targetScope === 'perPerson' ? conversion.perPersonJpy : conversion.totalJpy,
    krw: targetScope === 'perPerson' ? conversion.perPersonKrw : conversion.totalKrw,
    conversion,
  };
}

function safeJsonStringifyCircular(value) {
  const seen = new WeakSet();
  return JSON.stringify(
    value,
    (_key, val) => {
      if (val && typeof val === 'object') {
        if (seen.has(val)) return '[Circular]';
        seen.add(val);
      }
      return val;
    },
    2,
  );
}

export function formatFatalErrorDetail(err, { maxLength = 2000 } = {}) {
  let detail = '';
  try {
    if (err instanceof Error) {
      detail =
        err.stack ||
        (err.name ? `${err.name}: ${err.message || ''}` : err.message) ||
        String(err);
    } else if (typeof err === 'string') {
      detail = err.trim();
    } else if (err && typeof err === 'object') {
      if (typeof err.stack === 'string' && err.stack.trim()) {
        detail = err.stack.trim();
      } else if (typeof err.message === 'string' && err.message.trim()) {
        detail = err.name ? `${err.name}: ${err.message.trim()}` : err.message.trim();
      } else {
        try {
          detail = safeJsonStringifyCircular(err) || '';
        } catch {
          detail = String(err);
        }
      }
    } else if (err !== null && err !== undefined) {
      detail = String(err).trim();
    }
  } catch {
    detail = '';
  }

  if (!detail) {
    return '알 수 없는 화면 오류가 발생했습니다.';
  }
  const limit = Number.isFinite(Number(maxLength)) && Number(maxLength) > 0 ? Math.round(Number(maxLength)) : 2000;
  return detail.length > limit ? `${detail.slice(0, limit)}...` : detail;
}

/** 원시 기술 오류(Failed to fetch, AbortError 등)를 사용자 친화적인 한국어 안내 문구로 변환한다. */
export function formatUserFriendlyError(err, fallbackMessage = '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.') {
  const safeFallback =
    typeof fallbackMessage === 'string' && fallbackMessage.trim()
      ? fallbackMessage.trim()
      : '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.';
  if (!err) return safeFallback;

  let name = '';
  let msg = '';
  if (typeof err === 'string') {
    msg = err.trim();
  } else if (typeof err === 'object') {
    name = typeof err.name === 'string' ? err.name.trim() : '';
    msg = typeof err.message === 'string' ? err.message.trim() : '';
  }

  if (name === 'AbortError' || /\b(?:timeout|timed out|aborted)\b/i.test(msg)) {
    return '요청 시간이 초과되었습니다. 잠시 후 다시 시도해 주세요.';
  }
  if (name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || /\bquota\b/i.test(msg)) {
    return '기기 저장 공간이 부족합니다. 불필요한 사진·캐시를 정리한 뒤 다시 시도해 주세요.';
  }
  if (name === 'NotAllowedError' || name === 'SecurityError' || /\b(?:permission|not allowed|denied)\b/i.test(msg)) {
    return '브라우저 권한이 제한되어 있습니다. 브라우저 설정에서 권한을 허용하거나 외부 브라우저에서 시도해 주세요.';
  }
  if (name === 'NotReadableError' || /could not be read/i.test(msg)) {
    return '파일을 읽지 못했습니다. 다른 사진이나 파일로 다시 선택해 주세요.';
  }
  if (/failed to fetch|networkerror|load failed|network request failed/i.test(msg)) {
    return '인터넷 연결이 불안정합니다. 네트워크 상태를 확인한 뒤 다시 시도해 주세요.';
  }

  if (msg && !/^(TypeError|ReferenceError|RangeError|SyntaxError|DOMException)\b/i.test(msg) && /[가-힣]/.test(msg)) {
    return msg;
  }
  return safeFallback;
}

export function isIgnorableBrowserError(errOrMessage) {
  if (!errOrMessage) return false;
  let text = '';
  let hasStack = false;
  try {
    if (typeof errOrMessage === 'string') {
      text = errOrMessage.trim();
    } else if (errOrMessage instanceof Error) {
      hasStack = Boolean(errOrMessage.stack);
      text = `${errOrMessage.name || 'Error'}: ${errOrMessage.message || ''}`.trim();
    } else if (typeof errOrMessage === 'object') {
      hasStack = Boolean(errOrMessage.stack);
      text = errOrMessage.name
        ? `${errOrMessage.name}: ${errOrMessage.message || ''}`.trim()
        : String(errOrMessage.message || errOrMessage).trim();
    } else {
      text = String(errOrMessage).trim();
    }
  } catch {
    return false;
  }

  if (!text) return false;
  if (/ResizeObserver loop/i.test(text)) return true;
  if (/^AbortError\b|signal is aborted|The user aborted a request/i.test(text)) return true;
  if (!hasStack && /^Script error\.?$/i.test(text)) return true;
  if (/^(chrome|moz|safari)-extension:\/\//i.test(text)) return true;
  return false;
}

export function extractSafeBackupJson({
  state = null,
  storageLike = null,
  activeProfileId = DEFAULT_PROFILE_ID,
  baseStorageKey = STORAGE_KEY,
} = {}) {
  const filename = 'osaka-3men-2n3d-emergency-backup.json';
  const looksLikeTripState = Boolean(
    state &&
      typeof state === 'object' &&
      state.settings &&
      typeof state.settings === 'object' &&
      Array.isArray(state.completedSpotIds),
  );

  if (looksLikeTripState) {
    try {
      const sanitizedState = {
        ...state,
        vjwQrMeta: createEmptyVjwQrMeta(),
        yenWallet: createEmptyYenWallet(),
        showSensitive: false,
      };
      const exported = exportStateJson(sanitizedState);
      if (typeof exported === 'string' && exported.trim()) {
        return { json: exported, source: 'state', filename };
      }
    } catch {
      // fall through to storage recovery
    }
  }

  if (storageLike && typeof storageLike.getItem === 'function') {
    const activeKey = getProfileStorageKey(activeProfileId, baseStorageKey);
    try {
      const rawActive = storageLike.getItem(activeKey);
      if (typeof rawActive === 'string' && rawActive.trim()) {
        return { json: rawActive, source: 'active-profile-storage', filename };
      }
    } catch {
      // ignore storage read error
    }

    if (activeKey !== baseStorageKey) {
      try {
        const rawLegacy = storageLike.getItem(baseStorageKey);
        if (typeof rawLegacy === 'string' && rawLegacy.trim()) {
          return { json: rawLegacy, source: 'legacy-storage', filename };
        }
      } catch {
        // ignore storage read error
      }
    }
  }

  if (state && typeof state === 'object') {
    try {
      const rawFallback = safeJsonStringifyCircular(state);
      if (typeof rawFallback === 'string' && rawFallback.trim()) {
        return { json: rawFallback, source: 'raw-state-fallback', filename };
      }
    } catch {
      // ignore fallback stringify error
    }
  }

  return { json: '{}', source: 'empty', filename };
}

export function getNextTrainDepartures(timetable, baseMinutes = 9 * 60, count = 3) {
  if (!timetable || typeof timetable !== 'object') return null;
  const safeBase = Number.isFinite(Number(baseMinutes))
    ? Math.max(0, Math.min(24 * 60 - 1, Math.round(Number(baseMinutes))))
    : 9 * 60;
  const maxItems = Math.max(1, Math.min(6, Math.round(Number(count) || 3)));
  const candidates = [];

  if (Array.isArray(timetable.departures) && timetable.departures.length > 0) {
    for (const [i, timeStr] of timetable.departures.entries()) {
      const m = parseTimeToMinutes(timeStr);
      if (m !== null && m >= safeBase) {
        candidates.push({
          time: formatMinutesToTime(m),
          minutes: m,
          waitMin: m - safeBase,
          ...(timetable.rideMins ? { rideMin: timetable.rideMins[i] } : {}),
        });
      }
    }
  } else if (Array.isArray(timetable.intervalSchedule) && timetable.intervalSchedule.length > 0) {
    for (const block of timetable.intervalSchedule) {
      const startMin = Number(block?.startMin);
      const endMin = Number(block?.endMin);
      const intervalMin = Math.max(1, Math.round(Number(block?.intervalMin || 5)));
      if (!Number.isFinite(startMin) || !Number.isFinite(endMin)) continue;
      for (let t = startMin; t <= endMin; t += intervalMin) {
        if (t >= safeBase) {
          candidates.push({
            time: formatMinutesToTime(t),
            minutes: t,
            waitMin: t - safeBase,
          });
          if (candidates.length >= maxItems) break;
        }
      }
      if (candidates.length >= maxItems) break;
    }
  }

  candidates.sort((a, b) => a.minutes - b.minutes);
  const nextDepartures = candidates.slice(0, maxItems);
  return {
    id: timetable.id || '',
    lineName: timetable.lineName || '',
    direction: timetable.direction || '',
    durationMin: Number(timetable.durationMin || 0),
    firstTrain: timetable.firstTrain || '',
    lastTrain: timetable.lastTrain || '',
    nextDepartures,
    isAfterLastTrain: nextDepartures.length === 0,
    liveUrl: timetable.liveUrl || '',
    note: timetable.note || '',
  };
}

const SPOT_TIMETABLE_IDS_MAP = {
  'd1-airport': ['nankai-rapit-to-namba', 'nankai-express-to-namba'],
  'd3-checkout': ['nankai-rapit-to-kix', 'nankai-express-to-kix'],
  'd3-airport-move': ['nankai-rapit-to-kix', 'nankai-express-to-kix'],
  'd3-departure': ['nankai-rapit-to-kix', 'nankai-express-to-kix'],
  'd2-sf-castle': ['metro-castle', 'metro-midosuji'],
  'd2-clinic': ['metro-midosuji'],
  'd2-fridge-drop': ['metro-midosuji'],
  'd2-sf-sky': ['metro-midosuji'],
  'd2-dinner': ['metro-midosuji'],
};

export function getTrainTimetablesForSpot(spotId, tripData, baseMinutes = 9 * 60, count = 3) {
  if (tripData?.destination && tripData.destination.isOsaka === false) return [];
  const allTables = Array.isArray(tripData?.trainTimetables) ? tripData.trainTimetables : [];
  if (allTables.length === 0) return [];
  const targetIds = SPOT_TIMETABLE_IDS_MAP[spotId];
  if (!Array.isArray(targetIds) || targetIds.length === 0) return [];
  const isoDate = (tripData.days || []).find((d) => (d.spots || []).some((sp) => sp.id === spotId))?.isoDate || '';
  const byId = new Map(allTables.map((t) => [t.id, pickTimetableForDate(t, isoDate)]));
  const result = [];
  for (const id of targetIds) {
    const tbl = byId.get(id);
    if (!tbl) continue;
    const computed = getNextTrainDepartures(tbl, baseMinutes, count);
    if (computed) result.push(computed);
  }
  return result;
}

function resolveTimetableForTransitOption(transitOption, spot, tripData) {
  const allTables = Array.isArray(tripData?.trainTimetables) ? tripData.trainTimetables : [];
  if (allTables.length === 0 || !transitOption) return null;

  const optId = String(transitOption.id || '').trim();
  const mappedId = AIRPORT_TRANSIT_TIMETABLES[optId] || '';
  if (mappedId) {
    return allTables.find((t) => t && t.id === mappedId) || null;
  }

  const mode = String(transitOption.mode || '').toLowerCase();
  if (mode !== 'subway' && mode !== 'train') return null;

  const hintText = `${optId} ${transitOption.label || ''} ${spot?.id || ''}`;
  const metroId = /(나가호리|다니마치|오사카성|d2-sf-castle|d2-lunch)/i.test(hintText)
    ? 'metro-castle'
    : 'metro-midosuji';
  return allTables.find((t) => t && t.id === metroId) || allTables.find((t) => t && t.id === 'metro-midosuji') || null;
}

export function getNextDeparturesForTransitOption(
  transitOption,
  spot = null,
  tripData = null,
  state = null,
  options = {},
) {
  if (!transitOption || tripData?.destination?.isOsaka === false) return null;
  const mode = String(transitOption.mode || '').toLowerCase();
  if (mode === 'walk' || mode === 'taxi') return null;

  const rawTable = resolveTimetableForTransitOption(transitOption, spot, tripData);
  if (!rawTable) return null;

  const dayIsoDate =
    (typeof options.isoDate === 'string' && options.isoDate.trim()) ||
    (Array.isArray(tripData?.days)
      ? tripData.days.find((d) => Array.isArray(d?.spots) && d.spots.some((sp) => sp?.id === spot?.id))?.isoDate
      : '') ||
    '';
  const datedTable = pickTimetableForDate(rawTable, dayIsoDate);

  let baseMin = null;
  let baseReason = '';
  if (Number.isFinite(Number(options.baseMinutes))) {
    baseMin = Math.round(Number(options.baseMinutes));
  } else if (spot?.travelLeg === 'arrival' && Number.isFinite(spot?.effectiveMin)) {
    const immigrationMin = getSpotDuration(state, spot.id) ?? TRAVEL_BUFFERS.immigration;
    baseMin = spot.effectiveMin + immigrationMin + TRAVEL_BUFFERS.toPlatform;
    baseReason = '승강장 도착 기준';
  } else if (spot?.travelLeg === 'departure' && Number.isFinite(spot?.effectiveMin)) {
    const luggageMin = getSpotDuration(state, spot.id) ?? TRAVEL_BUFFERS.luggage;
    const roadWait = mode === 'bus' ? TRAVEL_BUFFERS.roadWait : 0;
    baseMin = spot.effectiveMin + luggageMin + roadWait;
    baseReason = mode === 'bus' ? '정류장 도착 기준' : '승강장 도착 기준';
  } else if (Number.isFinite(spot?.effectiveMin)) {
    const legMin = Number.isFinite(spot.legMin) && spot.legMin > 0 ? Math.round(spot.legMin) : 0;
    baseMin = Math.max(0, spot.effectiveMin - legMin);
    baseReason = legMin > 0 ? '출발 시각 기준' : '일정 시각 기준';
  } else if (Number.isFinite(Number(options.fallbackMinutes))) {
    baseMin = Math.round(Number(options.fallbackMinutes));
  } else {
    baseMin = 9 * 60;
  }

  baseMin = Math.max(0, Math.min(24 * 60 - 1, baseMin));
  const safeCount = Math.max(1, Math.min(4, Math.round(Number(options.count) || 2)));
  const computed = getNextTrainDepartures(datedTable, baseMin, safeCount);
  if (!computed) return null;

  const fallbackRide = Number(computed.durationMin || transitOption.durationMin || 0);
  const departures = (computed.nextDepartures || []).slice(0, safeCount).map((d) => {
    const rideMin = Math.max(1, Math.round(Number(d.rideMin || fallbackRide || 10)));
    return {
      time: d.time,
      minutes: d.minutes,
      waitMin: d.waitMin,
      rideMin,
      arriveTime: formatMinutesToTime(d.minutes + rideMin),
    };
  });

  return {
    timetableId: computed.id,
    lineName: computed.lineName,
    direction: computed.direction,
    durationMin: computed.durationMin,
    baseMin,
    baseTime: formatMinutesToTime(baseMin),
    baseReason,
    isHoliday: Boolean(rawTable.holiday && isJapanHolidayTimetable(dayIsoDate)),
    departures,
    isAfterLastTrain: computed.isAfterLastTrain,
    firstTrain: computed.firstTrain,
    lastTrain: computed.lastTrain,
    liveUrl: computed.liveUrl,
  };
}

const VALID_TRANSLATE_LANGS = new Set(['ko', 'ja']);

export function buildExternalTranslateLinks(text = '', direction = 'ko-ja') {
  const isJaToKo = direction === 'ja-ko';
  const sl = isJaToKo ? 'ja' : 'ko';
  const tl = isJaToKo ? 'ko' : 'ja';
  const raw = typeof text === 'string' ? text.trim().slice(0, 500) : '';
  const encoded = encodeURIComponent(raw);
  return {
    papagoUrl: `https://papago.naver.com/?sk=${sl}&tk=${tl}&st=${encoded}`,
    googleUrl: `https://translate.google.com/?sl=${sl}&tl=${tl}&text=${encoded}&op=translate`,
  };
}

export function resolveTranslateEndpoint(syncEndpoint = '/api/trip-sync', locationObj = globalThis.location) {
  if (typeof syncEndpoint === 'string' && /^https?:\/\//i.test(syncEndpoint.trim())) {
    const clean = syncEndpoint.trim();
    if (/\/api\/trip-sync(?:\/|\?|$)/i.test(clean)) {
      return clean.replace(/\/api\/trip-sync/i, '/api/translate');
    }
    try {
      const parsed = new URL(clean);
      return `${parsed.origin}/api/translate`;
    } catch {
      // fall through
    }
  }
  const hostname = String(locationObj?.hostname || '').toLowerCase();
  if (hostname.endsWith('github.io')) {
    return 'https://osaka-2n3d-trip-mate.cookai.workers.dev/api/translate';
  }
  return '/api/translate';
}

const FEMALE_VOICE_KEYWORDS = [
  'kyoko',
  'nanami',
  'haruka',
  'ayumi',
  'sayaka',
  'mayu',
  'shiori',
  'aoi',
  'mizuki',
  'o-ren',
  'ja-jp-x-jab',
  'ja-jp-x-htm',
  'yuna',
  'sora',
  'sunhi',
  'heami',
  'jimin',
  'ko-kr-x-ism',
  'ko-kr-x-koc',
  '女',
  '여성',
  '여자',
];

const MALE_VOICE_KEYWORDS = [
  'otoya',
  'keita',
  'hattori',
  'ichiro',
  'daichi',
  'naoki',
  'takumi',
  'kenji',
  'shohei',
  'ja-jp-x-jac',
  'ja-jp-x-jad',
  'injae',
  'hyunsu',
  'gookmin',
  'bongjin',
  'ko-kr-x-kod',
  '男',
  '남성',
  '남자',
];

export function classifySpeechVoiceGender(voiceName) {
  const name = String(voiceName || '').toLowerCase();
  if (!name) return 'unknown';
  // 'female' 안에 'male'이 포함되므로 여성 키워드/단어 경계를 먼저 판별한다.
  if (/\b(female|woman)\b/.test(name) || FEMALE_VOICE_KEYWORDS.some((kw) => name.includes(kw))) {
    return 'female';
  }
  if (/\b(male|man)\b/.test(name) || MALE_VOICE_KEYWORDS.some((kw) => name.includes(kw))) {
    return 'male';
  }
  return 'unknown';
}

export function selectPreferredSpeechVoice(voices, lang = 'ja-JP', options = {}) {
  const list = Array.isArray(voices) ? voices : [];
  if (list.length === 0) return null;
  const target = String(lang || 'ja-JP').toLowerCase();
  const basePrefix = target.split(/[-_]/)[0] || 'ja';
  const safeGender = sanitizeSpeechVoiceGender(options?.voiceGender, 'female');

  const normalized = list.map((v) => {
    const rawName = String(v?.name || '');
    return {
      voice: v,
      lang: String(v?.lang || '').toLowerCase().replace(/_/g, '-'),
      name: rawName.toLowerCase(),
      gender: classifySpeechVoiceGender(rawName),
    };
  });

  const exactMatches = normalized.filter((item) => item.lang === target);
  const prefixMatches = normalized.filter(
    (item) => item.lang === basePrefix || item.lang.startsWith(`${basePrefix}-`),
  );
  const candidates = exactMatches.length > 0 ? exactMatches : prefixMatches;
  if (candidates.length === 0) return null;

  const preferredGenderKeywords = safeGender === 'male' ? MALE_VOICE_KEYWORDS : FEMALE_VOICE_KEYWORDS;
  for (const kw of preferredGenderKeywords) {
    const found = candidates.find((item) => item.name.includes(kw));
    if (found) return found.voice;
  }

  const sameGender = candidates.find((item) => item.gender === safeGender);
  if (sameGender) return sameGender.voice;

  const oppositeGender = safeGender === 'male' ? 'female' : 'male';
  const nonOppositePool = candidates.filter((item) => item.gender !== oppositeGender);
  if (nonOppositePool.length > 0) {
    for (const kw of ['google', 'natural']) {
      const found = nonOppositePool.find((item) => item.name.includes(kw));
      if (found) return found.voice;
    }
    return nonOppositePool[0].voice;
  }

  return candidates[0].voice;
}

export function stopSpeech(speechSynthesisObj = globalThis?.speechSynthesis) {
  if (!speechSynthesisObj || typeof speechSynthesisObj.cancel !== 'function') return false;
  try {
    speechSynthesisObj.cancel();
    return true;
  } catch {
    return false;
  }
}

export function speakText(
  text,
  {
    lang = 'ja-JP',
    rate = 1.0,
    voiceGender = 'female',
    pitch = null,
    speechSynthesisObj = globalThis?.speechSynthesis,
    UtteranceCtor = globalThis?.SpeechSynthesisUtterance,
    onStart = null,
    onEnd = null,
    onError = null,
  } = {},
) {
  const cleanText = typeof text === 'string' ? text.replace(/\s*\n+\s*/g, ' ').trim() : '';
  if (!cleanText) {
    return { ok: false, reason: 'empty', message: '읽을 문장이 없습니다.' };
  }
  if (!speechSynthesisObj || typeof speechSynthesisObj.speak !== 'function' || typeof UtteranceCtor !== 'function') {
    return { ok: false, reason: 'unsupported', message: '이 브라우저에서는 음성 읽기가 지원되지 않습니다.' };
  }

  stopSpeech(speechSynthesisObj);

  const safeRate = Number.isFinite(Number(rate)) ? Math.max(0.5, Math.min(1.5, Number(rate))) : 1.0;
  const safeVoiceGender = sanitizeSpeechVoiceGender(voiceGender, 'female');
  let utterance;
  try {
    utterance = new UtteranceCtor(cleanText);
    utterance.lang = lang;
    utterance.rate = safeRate;
  } catch {
    return { ok: false, reason: 'unsupported', message: '이 브라우저에서는 음성 읽기가 지원되지 않습니다.' };
  }

  let detectedGender = 'unknown';
  try {
    const voices = typeof speechSynthesisObj.getVoices === 'function' ? speechSynthesisObj.getVoices() : [];
    const preferredVoice = selectPreferredSpeechVoice(voices, lang, { voiceGender: safeVoiceGender });
    if (preferredVoice) {
      utterance.voice = preferredVoice;
      detectedGender = classifySpeechVoiceGender(preferredVoice.name);
    }
  } catch {
    // ignore getVoices failure
  }

  const matchedGender = detectedGender === safeVoiceGender;
  let safePitch = 1.0;
  let usedPitchFallback = false;
  if (pitch !== null && pitch !== undefined && Number.isFinite(Number(pitch))) {
    safePitch = Math.max(0.5, Math.min(2.0, Number(pitch)));
  } else if (safeVoiceGender === 'male' && !matchedGender) {
    safePitch = 0.78;
    usedPitchFallback = true;
  } else if (safeVoiceGender === 'female' && detectedGender === 'male') {
    safePitch = 1.15;
    usedPitchFallback = true;
  }
  utterance.pitch = safePitch;

  if (typeof onStart === 'function') utterance.onstart = onStart;
  if (typeof onEnd === 'function') utterance.onend = onEnd;
  if (typeof onError === 'function') utterance.onerror = onError;

  try {
    speechSynthesisObj.speak(utterance);
    return {
      ok: true,
      lang,
      rate: safeRate,
      pitch: safePitch,
      voiceGender: safeVoiceGender,
      voiceName: utterance.voice?.name || '',
      matchedGender,
      usedPitchFallback,
    };
  } catch {
    return { ok: false, reason: 'speak-error', message: '음성 재생 중 오류가 발생했습니다.' };
  }
}

export function isSpeechRecognitionSupported(win = globalThis) {
  try {
    return Boolean(win && (typeof win.SpeechRecognition === 'function' || typeof win.webkitSpeechRecognition === 'function'));
  } catch {
    return false;
  }
}

export function createSpeechRecognizer({
  lang = 'ko-KR',
  win = globalThis,
  onResult = null,
  onEnd = null,
  onError = null,
} = {}) {
  const Ctor = win?.SpeechRecognition || win?.webkitSpeechRecognition;
  if (typeof Ctor !== 'function') return null;
  try {
    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const transcript = event?.results?.[0]?.[0]?.transcript || '';
      if (typeof onResult === 'function') onResult(String(transcript).trim());
    };
    recognition.onend = () => {
      if (typeof onEnd === 'function') onEnd();
    };
    recognition.onerror = (event) => {
      if (typeof onError === 'function') onError(String(event?.error || 'speech-error'));
    };
    return recognition;
  } catch {
    return null;
  }
}

export async function translateTextWithFallback({
  text,
  from = 'ko',
  to = 'ja',
  endpoint = '/api/translate',
  fetchFn = typeof fetch === 'function' ? fetch.bind(globalThis) : null,
  isOffline = false,
} = {}) {
  const cleanText = typeof text === 'string' ? text.trim() : '';
  if (!cleanText) {
    return { ok: false, reason: 'empty', message: '번역할 문장을 입력해 주세요.' };
  }
  if (cleanText.length > 500) {
    return { ok: false, reason: 'too-long', message: '번역은 한 번에 500자 이하까지 지원합니다.' };
  }
  const cleanFrom = String(from || '').trim().toLowerCase();
  const cleanTo = String(to || '').trim().toLowerCase();
  if (!VALID_TRANSLATE_LANGS.has(cleanFrom) || !VALID_TRANSLATE_LANGS.has(cleanTo) || cleanFrom === cleanTo) {
    return { ok: false, reason: 'invalid-lang', message: '한국어(ko)와 일본어(ja) 번역만 지원합니다.' };
  }
  if (isOffline) {
    return {
      ok: false,
      reason: 'offline',
      message: '오프라인 상태입니다. 위의 저장된 회화 카드를 사용하거나 연결 후 다시 번역해 주세요.',
    };
  }
  if (typeof fetchFn !== 'function') {
    return { ok: false, reason: 'network-error', message: '번역 요청 기능을 사용할 수 없습니다.' };
  }

  // 1차: Cloudflare Worker(/api/translate) 프록시 호출
  if (typeof endpoint === 'string' && endpoint.trim()) {
    try {
      const res = await fetchFn(endpoint.trim(), {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ text: cleanText, from: cleanFrom, to: cleanTo }),
      });
      if (res && res.ok) {
        const data = await res.json();
        const translatedText = typeof data?.translatedText === 'string' ? data.translatedText.trim() : '';
        if (data?.ok && translatedText) {
          return {
            ok: true,
            translatedText,
            provider: typeof data.provider === 'string' && data.provider ? data.provider : 'worker',
          };
        }
      }
    } catch {
      // Fall back to MyMemory directly
    }
  }

  // 2차: MyMemory 무료 공개 API 직접 호출 폴백
  try {
    const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(cleanText)}&langpair=${encodeURIComponent(`${cleanFrom}|${cleanTo}`)}`;
    const mmRes = await fetchFn(mmUrl, { headers: { accept: 'application/json' } });
    if (mmRes && mmRes.ok) {
      const mmData = await mmRes.json();
      const translatedText =
        typeof mmData?.responseData?.translatedText === 'string'
          ? mmData.responseData.translatedText.trim()
          : '';
      if (translatedText && !/^MYMEMORY WARNING/i.test(translatedText)) {
        return {
          ok: true,
          translatedText,
          provider: 'mymemory-direct',
        };
      }
    }
  } catch {
    // ignore and return structured network error below
  }

  return {
    ok: false,
    reason: 'network-error',
    message: '실시간 번역 서버에 연결하지 못했습니다. 아래 파파고·구글 번역 바로가기를 이용해 주세요.',
  };
}

export function addLockerMemo(state, { location = '', number = '', pin = '', sizeLabel = '', feeJpy = 0, memo = '' } = {}) {
  const cleanLocation = typeof location === 'string' ? location.trim().slice(0, 80) : '';
  const cleanNumber = typeof number === 'string' ? number.trim().slice(0, 40) : '';
  if (!cleanLocation && !cleanNumber) return state;
  const cleanFee = Number.isFinite(Number(feeJpy)) && Number(feeJpy) >= 0 ? Math.round(Number(feeJpy)) : 0;
  const entry = {
    id: `lk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    location: cleanLocation,
    number: cleanNumber,
    pin: typeof pin === 'string' ? pin.trim().slice(0, 30) : '',
    sizeLabel: typeof sizeLabel === 'string' ? sizeLabel.trim().slice(0, 30) : '',
    feeJpy: cleanFee,
    memo: typeof memo === 'string' ? memo.trim().slice(0, 200) : '',
    createdAt: Date.now(),
  };
  const prev = Array.isArray(state?.lockerMemos) ? state.lockerMemos : [];
  return {
    ...state,
    lockerMemos: [entry, ...prev],
  };
}

export function removeLockerMemo(state, memoId) {
  if (!memoId) return state;
  const prev = Array.isArray(state?.lockerMemos) ? state.lockerMemos : [];
  return {
    ...state,
    lockerMemos: prev.filter((item) => item && item.id !== memoId),
  };
}

export function addShoppingItem(state, { store = '돈키호테', name = '', unitJpy = 0, qty = 1, taxRate = 10, owner = '', memo = '' } = {}) {
  const cleanName = typeof name === 'string' ? name.trim().slice(0, 80) : '';
  if (!cleanName) return state;
  const cleanStore = typeof store === 'string' && store.trim() ? store.trim().slice(0, 40) : '돈키호테';
  const cleanUnit = Number.isFinite(Number(unitJpy)) && Number(unitJpy) >= 0 ? Math.round(Number(unitJpy)) : 0;
  const cleanQty = Number.isFinite(Number(qty)) && Number(qty) >= 1 ? Math.min(99, Math.round(Number(qty))) : 1;
  const entry = {
    id: `sh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    store: cleanStore,
    name: cleanName,
    unitJpy: cleanUnit,
    qty: cleanQty,
    taxRate: Number(taxRate) === 8 ? 8 : 10,
    owner: typeof owner === 'string' ? owner.trim().slice(0, 30) : '',
    memo: typeof memo === 'string' ? memo.trim().slice(0, 120) : '',
    purchased: false,
  };
  const prev = Array.isArray(state?.shoppingItems) ? state.shoppingItems : [];
  return {
    ...state,
    shoppingItems: [...prev, entry],
  };
}

export function toggleShoppingItemPurchased(state, itemId) {
  if (!itemId) return state;
  const prev = Array.isArray(state?.shoppingItems) ? state.shoppingItems : [];
  return {
    ...state,
    shoppingItems: prev.map((item) => (item && item.id === itemId ? { ...item, purchased: !item.purchased } : item)),
  };
}

export function removeShoppingItem(state, itemId) {
  if (!itemId) return state;
  const prev = Array.isArray(state?.shoppingItems) ? state.shoppingItems : [];
  return {
    ...state,
    shoppingItems: prev.filter((item) => item && item.id !== itemId),
  };
}

export const CHECKLIST_SHOPPING_STORES = Object.freeze(['돈키호테', '편의점', '공항 면세점']);

export const CHECKLIST_SHOPPING_PRESETS = Object.freeze([
  Object.freeze({ id: 'cl-sp-donki-coin', store: '돈키호테', name: '동전파스 (로이히 156매)', unitJpy: 798, qty: 1, taxRate: 10, memo: '면세 인기 1위' }),
  Object.freeze({ id: 'cl-sp-donki-whip', store: '돈키호테', name: '센카 퍼펙트휩', unitJpy: 498, qty: 2, taxRate: 10, memo: '가성비 선물' }),
  Object.freeze({ id: 'cl-sp-donki-ichiran', store: '돈키호테', name: '이치란 라멘 밀키트 (5인분)', unitJpy: 2160, qty: 1, taxRate: 8, memo: '식품 8%' }),
  Object.freeze({ id: 'cl-sp-donki-cabagin', store: '돈키호테', name: '카베진 알파 300정', unitJpy: 1980, qty: 1, taxRate: 10, memo: '국민 위장약' }),
  Object.freeze({ id: 'cl-sp-conv-pudding', store: '편의점', name: '저지 우유 푸딩 (세븐·로손)', unitJpy: 185, qty: 2, taxRate: 8, memo: '오하요 인기 간식' }),
  Object.freeze({ id: 'cl-sp-conv-roll', store: '편의점', name: '로손 모찌롤 케이크', unitJpy: 397, qty: 1, taxRate: 8, memo: '로손 시그니처' }),
  Object.freeze({ id: 'cl-sp-conv-sando', store: '편의점', name: '타마고 산도 (계란 샌드위치)', unitJpy: 290, qty: 2, taxRate: 8, memo: '아침·야식 필수' }),
  Object.freeze({ id: 'cl-sp-conv-cup', store: '편의점', name: '닛신 컵누들·유부우동', unitJpy: 254, qty: 2, taxRate: 8, memo: '캐리어 틈새 간식' }),
  Object.freeze({ id: 'cl-sp-kix-royce', store: '공항 면세점', name: '로이스 생초콜릿 (오레)', unitJpy: 864, qty: 2, taxRate: 8, memo: '보냉백 ¥100 별도' }),
  Object.freeze({ id: 'cl-sp-kix-banana', store: '공항 면세점', name: '도쿄 바나나 (8입)', unitJpy: 1180, qty: 1, taxRate: 8, memo: '출국장 대표 선물' }),
  Object.freeze({ id: 'cl-sp-kix-shiroi', store: '공항 면세점', name: '시로이 코이비토 (18입)', unitJpy: 1440, qty: 1, taxRate: 8, memo: '회사·가족 선물' }),
  Object.freeze({ id: 'cl-sp-kix-whisky', store: '공항 면세점', name: '산토리 위스키·사케 (면세)', unitJpy: 4800, qty: 1, taxRate: 10, memo: '면세 한도 확인' }),
]);

/** 체크·설정 탭 쇼핑 품목 구매 체크 시 예산 지출에 자동 추가/취소한다. */
export function toggleShoppingItemPurchaseAndBudgetSync(
  state,
  itemId,
  { autoSyncExpense = true, dayId = '' } = {},
) {
  if (!itemId) {
    return {
      state,
      purchased: false,
      expenseSynced: false,
      expenseRemoved: false,
      expenseAmountJpy: 0,
      item: null,
    };
  }
  const prevItems = Array.isArray(state?.shoppingItems) ? state.shoppingItems : [];
  const target = prevItems.find((item) => item && item.id === itemId) || null;
  if (!target) {
    return {
      state,
      purchased: false,
      expenseSynced: false,
      expenseRemoved: false,
      expenseAmountJpy: 0,
      item: null,
    };
  }

  const nextPurchased = !target.purchased;
  const lineTotalJpy = Math.max(
    0,
    Math.round(Number(target.unitJpy || 0) * Math.max(1, Math.round(Number(target.qty || 1)))),
  );
  let nextState = state;
  let expenseSynced = false;
  let expenseRemoved = false;
  let syncedAmountJpy = 0;

  if (nextPurchased) {
    let linkedId = typeof target.linkedExpenseId === 'string' ? target.linkedExpenseId : '';
    if (autoSyncExpense && lineTotalJpy > 0 && !linkedId) {
      const prevExpenses = Array.isArray(state?.extraExpenses) ? state.extraExpenses : [];
      const prevExpenseIds = new Set(prevExpenses.map((e) => e?.id).filter(Boolean));
      const qtySuffix = target.qty > 1 ? ` ×${target.qty}` : '';
      const withExpense = addExtraExpense(state, {
        dayId: dayId || state?.activeDayId || 'day1',
        category: '쇼핑·기념품',
        label: `${target.store} · ${target.name}${qtySuffix}`,
        amountJpy: lineTotalJpy,
      });
      const nextExpenses = Array.isArray(withExpense?.extraExpenses) ? withExpense.extraExpenses : [];
      const addedExpense =
        nextExpenses.find((e) => e && e.id && !prevExpenseIds.has(e.id)) ||
        nextExpenses[nextExpenses.length - 1] ||
        null;
      if (addedExpense?.id) {
        linkedId = addedExpense.id;
        expenseSynced = true;
        syncedAmountJpy = lineTotalJpy;
        nextState = withExpense;
      }
    }
    const nextShoppingItems = (Array.isArray(nextState?.shoppingItems) ? nextState.shoppingItems : prevItems).map(
      (item) => {
        if (!item || item.id !== itemId) return item;
        const updated = { ...item, purchased: true };
        if (linkedId) {
          updated.linkedExpenseId = linkedId;
        }
        return updated;
      },
    );
    nextState = { ...nextState, shoppingItems: nextShoppingItems };
    const updatedTarget = nextShoppingItems.find((i) => i && i.id === itemId) || null;
    return {
      state: nextState,
      purchased: true,
      expenseSynced,
      expenseRemoved: false,
      expenseAmountJpy: syncedAmountJpy,
      item: updatedTarget,
    };
  }

  const prevLinkedId = typeof target.linkedExpenseId === 'string' ? target.linkedExpenseId.trim() : '';
  if (prevLinkedId) {
    const prevExpenses = Array.isArray(state?.extraExpenses) ? state.extraExpenses : [];
    const removedEntry = prevExpenses.find((e) => e && e.id === prevLinkedId) || null;
    if (removedEntry) {
      expenseRemoved = true;
      syncedAmountJpy = Math.max(0, Math.round(Number(removedEntry.amountJpy || 0)));
      nextState = {
        ...nextState,
        extraExpenses: prevExpenses.filter((e) => e && e.id !== prevLinkedId),
      };
    }
  }

  const nextShoppingItems = (Array.isArray(nextState?.shoppingItems) ? nextState.shoppingItems : prevItems).map(
    (item) => {
      if (!item || item.id !== itemId) return item;
      const { linkedExpenseId: _ignored, ...rest } = item;
      return { ...rest, purchased: false };
    },
  );
  nextState = { ...nextState, shoppingItems: nextShoppingItems };
  const updatedTarget = nextShoppingItems.find((i) => i && i.id === itemId) || null;
  return {
    state: nextState,
    purchased: false,
    expenseSynced: false,
    expenseRemoved,
    expenseAmountJpy: syncedAmountJpy,
    item: updatedTarget,
  };
}

export function computeShoppingTaxFreeSummary(shoppingItems, exchangeRate = 9.2) {
  const fx = Number.isFinite(Number(exchangeRate)) && Number(exchangeRate) > 0 ? Number(exchangeRate) : 9.2;
  const list = sanitizeShoppingItems(shoppingItems);
  const storeMap = new Map();

  for (const item of list) {
    const storeKey = item.store || '돈키호테';
    if (!storeMap.has(storeKey)) {
      storeMap.set(storeKey, {
        store: storeKey,
        items: [],
        totalTaxIncludedJpy: 0,
        purchasedTaxIncludedJpy: 0,
        tax8Jpy: 0,
        tax10Jpy: 0,
      });
    }
    const bucket = storeMap.get(storeKey);
    const lineTotal = item.unitJpy * item.qty;
    bucket.items.push({ ...item, lineTotalJpy: lineTotal });
    bucket.totalTaxIncludedJpy += lineTotal;
    if (item.purchased) {
      bucket.purchasedTaxIncludedJpy += lineTotal;
    }
    if (item.taxRate === 8) {
      bucket.tax8Jpy += lineTotal;
    } else {
      bucket.tax10Jpy += lineTotal;
    }
  }

  let grandTotalJpy = 0;
  let grandPurchasedJpy = 0;
  let eligibleStoresCount = 0;
  let totalSavedTaxJpy = 0;

  const stores = Array.from(storeMap.values()).map((bucket) => {
    const dominantRate = bucket.tax8Jpy > 0 && bucket.tax10Jpy === 0 ? 8 : 10;
    const taxFree = calculateTaxFreeShopping({
      amountJpy: bucket.totalTaxIncludedJpy,
      taxRate: dominantRate,
      exchangeRate: fx,
    });
    grandTotalJpy += bucket.totalTaxIncludedJpy;
    grandPurchasedJpy += bucket.purchasedTaxIncludedJpy;
    if (taxFree.isEligible) {
      eligibleStoresCount += 1;
      totalSavedTaxJpy += taxFree.savedTaxJpy;
    }
    return {
      store: bucket.store,
      items: bucket.items,
      itemCount: bucket.items.length,
      purchasedCount: bucket.items.filter((i) => i.purchased).length,
      totalTaxIncludedJpy: bucket.totalTaxIncludedJpy,
      totalTaxIncludedKrw: Math.round(bucket.totalTaxIncludedJpy * fx),
      purchasedTaxIncludedJpy: bucket.purchasedTaxIncludedJpy,
      taxFree,
    };
  });

  return {
    stores,
    totalItemCount: list.length,
    grandTotalJpy,
    grandTotalKrw: Math.round(grandTotalJpy * fx),
    grandPurchasedJpy,
    eligibleStoresCount,
    totalSavedTaxJpy,
    totalSavedTaxKrw: Math.round(totalSavedTaxJpy * fx),
  };
}

export function setVjwQrMeta(state, slot, meta) {
  if (slot !== 'immigration' && slot !== 'customs') return state;
  const cleanMeta = sanitizeVjwQrMetaSlot(meta);
  const prev = sanitizeVjwQrMeta(state?.vjwQrMeta);
  return {
    ...state,
    vjwQrMeta: {
      ...prev,
      [slot]: cleanMeta,
    },
  };
}

export function clearVjwQrMeta(state, slot) {
  if (slot !== 'immigration' && slot !== 'customs') return state;
  const prev = sanitizeVjwQrMeta(state?.vjwQrMeta);
  return {
    ...state,
    vjwQrMeta: {
      ...prev,
      [slot]: null,
    },
  };
}

export function updateYenWallet(state, patch = {}) {
  const base = sanitizeYenWallet(state?.yenWallet);
  const next = { ...base };
  for (const denom of YEN_DENOMINATIONS) {
    if (denom in patch || String(denom) in patch) {
      const val = Number(patch[denom] ?? patch[String(denom)]);
      next[denom] = Number.isFinite(val) && val > 0 ? Math.min(999, Math.round(val)) : 0;
    }
  }
  return {
    ...state,
    yenWallet: next,
  };
}

function breakDownYenAmount(amountJpy) {
  let rem = Math.max(0, Math.round(Number(amountJpy) || 0));
  const breakdown = createEmptyYenWallet();
  let coinCount = 0;
  for (const denom of YEN_DENOMINATIONS) {
    if (rem <= 0) break;
    const cnt = Math.floor(rem / denom);
    if (cnt > 0) {
      breakdown[denom] = cnt;
      rem -= cnt * denom;
      if (denom < 1000) coinCount += cnt;
    }
  }
  return { breakdown, coinCount };
}

export function computeOptimalYenPayment(holdings, targetJpy) {
  const target = Number(targetJpy);
  if (!Number.isFinite(target) || target <= 0 || Math.round(target) !== target) {
    return {
      ok: false,
      reason: 'invalid-target',
      message: '결제할 엔화 금액을 1엔 이상 정수로 입력해 주세요.',
    };
  }

  const wallet = sanitizeYenWallet(holdings);
  let totalHeldJpy = 0;
  let totalCoinSum = 0;
  let totalCoinCountHeld = 0;
  let totalBillUnitsHeld = 0;
  for (const denom of YEN_DENOMINATIONS) {
    const cnt = wallet[denom];
    totalHeldJpy += denom * cnt;
    if (denom < 1000) {
      totalCoinSum += denom * cnt;
      totalCoinCountHeld += cnt;
    } else {
      totalBillUnitsHeld += (denom / 1000) * cnt;
    }
  }

  if (totalHeldJpy < target) {
    return {
      ok: false,
      reason: 'insufficient',
      targetJpy: target,
      totalHeldJpy,
      shortageJpy: target - totalHeldJpy,
      message: `보유 엔화(${totalHeldJpy.toLocaleString('ko-KR')}엔)가 ${ (target - totalHeldJpy).toLocaleString('ko-KR') }엔 부족합니다.`,
    };
  }

  // 1) 동전 bounded DP (이진 분할 청크별 2D 선택 기록으로 역추적 덮어쓰기 방지)
  const coinCap = Math.min(totalCoinSum, target + 5000);
  const dpCoinCnt = new Int32Array(coinCap + 1).fill(-1);
  dpCoinCnt[0] = 0;

  const coinChunks = [];
  for (const denom of YEN_COIN_DENOMINATIONS) {
    let rem = Math.min(wallet[denom], Math.floor(coinCap / denom));
    let mult = 1;
    while (rem > 0) {
      const take = Math.min(mult, rem);
      const weight = denom * take;
      if (weight <= coinCap) {
        coinChunks.push({ denom, mult: take, weight });
      }
      rem -= take;
      mult *= 2;
    }
  }

  const coinTook = coinChunks.map(() => new Uint8Array(coinCap + 1));
  for (let idx = 0; idx < coinChunks.length; idx += 1) {
    const { mult, weight } = coinChunks[idx];
    const tookRow = coinTook[idx];
    for (let s = coinCap; s >= weight; s -= 1) {
      const prevCnt = dpCoinCnt[s - weight];
      if (prevCnt >= 0 && prevCnt + mult > dpCoinCnt[s]) {
        dpCoinCnt[s] = prevCnt + mult;
        tookRow[s] = 1;
      }
    }
  }

  // 2) 지폐 [10, 5, 1] 천엔 단위 DP + 청크별 2D 선택 기록 + 필요 단위 이상 최소 도달 지폐합 테이블
  const maxBillNeed = Math.ceil(target / 1000) + 10;
  const billCap = totalBillUnitsHeld <= 200 ? totalBillUnitsHeld : Math.min(totalBillUnitsHeld, maxBillNeed);
  const billReach = new Uint8Array(billCap + 1);
  billReach[0] = 1;

  const billChunks = [];
  for (const denom of YEN_BILL_DENOMINATIONS) {
    const unit = denom / 1000;
    let rem = Math.min(wallet[denom], Math.floor(billCap / unit));
    let mult = 1;
    while (rem > 0) {
      const take = Math.min(mult, rem);
      const weight = unit * take;
      if (weight <= billCap) {
        billChunks.push({ denom, mult: take, weight });
      }
      rem -= take;
      mult *= 2;
    }
  }

  const billTook = billChunks.map(() => new Uint8Array(billCap + 1));
  for (let idx = 0; idx < billChunks.length; idx += 1) {
    const { weight } = billChunks[idx];
    const tookRow = billTook[idx];
    for (let u = billCap; u >= weight; u -= 1) {
      if (billReach[u - weight] && !billReach[u]) {
        billReach[u] = 1;
        tookRow[u] = 1;
      }
    }
  }

  const nextReachBill = new Int32Array(billCap + 1).fill(-1);
  let lastValid = -1;
  for (let u = billCap; u >= 0; u -= 1) {
    if (billReach[u]) lastValid = u;
    nextReachBill[u] = lastValid;
  }

  // 3) 전역 최적 조합 탐색: (거스름돈 동전 수 -> 결제 후 남는 동전 수 -> 총 지불액)
  let best = null;
  for (let coinSum = 0; coinSum <= coinCap; coinSum += 1) {
    const usedCoinCount = dpCoinCnt[coinSum];
    if (usedCoinCount < 0) continue;
    const neededFromBills = Math.max(0, target - coinSum);
    const needUnits = Math.ceil(neededFromBills / 1000);
    if (needUnits > billCap) continue;
    const billUnits = nextReachBill[needUnits];
    if (billUnits < 0) continue;

    const paidJpy = billUnits * 1000 + coinSum;
    const changeJpy = paidJpy - target;
    const { breakdown: changeBreakdown, coinCount: changeCoinCount } = breakDownYenAmount(changeJpy);
    const remainingCoinCount = totalCoinCountHeld - usedCoinCount;

    if (
      !best ||
      changeCoinCount < best.changeCoinCount ||
      (changeCoinCount === best.changeCoinCount &&
        (remainingCoinCount < best.remainingCoinCount ||
          (remainingCoinCount === best.remainingCoinCount && paidJpy < best.paidJpy)))
    ) {
      best = {
        coinSum,
        billUnits,
        usedCoinCount,
        paidJpy,
        changeJpy,
        changeBreakdown,
        changeCoinCount,
        remainingCoinCount,
      };
    }
  }

  if (!best) {
    return {
      ok: false,
      reason: 'insufficient',
      targetJpy: target,
      totalHeldJpy,
      shortageJpy: Math.max(0, target - totalHeldJpy),
      message: '지불 가능한 지폐·동전 조합을 찾지 못했습니다.',
    };
  }

  const used = createEmptyYenWallet();
  let curCoinSum = best.coinSum;
  for (let idx = coinChunks.length - 1; idx >= 0 && curCoinSum > 0; idx -= 1) {
    const chunk = coinChunks[idx];
    if (curCoinSum >= chunk.weight && coinTook[idx][curCoinSum]) {
      used[chunk.denom] += chunk.mult;
      curCoinSum -= chunk.weight;
    }
  }

  let curBillU = best.billUnits;
  for (let idx = billChunks.length - 1; idx >= 0 && curBillU > 0; idx -= 1) {
    const chunk = billChunks[idx];
    if (curBillU >= chunk.weight && billTook[idx][curBillU]) {
      used[chunk.denom] += chunk.mult;
      curBillU -= chunk.weight;
    }
  }

  const afterWallet = createEmptyYenWallet();
  for (const denom of YEN_DENOMINATIONS) {
    afterWallet[denom] = Math.max(0, wallet[denom] - used[denom] + best.changeBreakdown[denom]);
  }

  return {
    ok: true,
    targetJpy: target,
    paidJpy: best.paidJpy,
    changeJpy: best.changeJpy,
    used,
    changeBreakdown: best.changeBreakdown,
    usedCoinCount: best.usedCoinCount,
    changeCoinCount: best.changeCoinCount,
    remainingCoinCount: best.remainingCoinCount,
    afterWallet,
  };
}

export function applyYenPaymentToWallet(state, paymentResult) {
  if (!paymentResult || !paymentResult.ok || !paymentResult.afterWallet) return state;
  return {
    ...state,
    yenWallet: sanitizeYenWallet(paymentResult.afterWallet),
  };
}

const WEATHER_RAIN_CODES = new Set([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 85, 86, 95, 96, 99]);

export function resolveDecemberWeatherAdvice(weatherData, tripData, { forceRain = false } = {}) {
  const guide = tripData?.decemberWeatherGuide || {};
  const avg = guide.averageDecember || {
    tempMinC: 4,
    tempMaxC: 12,
    rainProb: 25,
    precipitationMm: 0,
    label: '12월 평년(맑음~구름)',
    isLive: false,
  };
  const outfits = guide.outfits || {};
  const indoorAlternatives = Array.isArray(guide.indoorAlternatives) ? guide.indoorAlternatives : [];

  const hasLive = Boolean(
    weatherData &&
      typeof weatherData === 'object' &&
      Number.isFinite(Number(weatherData.tempMaxC)) &&
      Number.isFinite(Number(weatherData.tempMinC)),
  );
  const tempMinC = hasLive ? Math.round(Number(weatherData.tempMinC)) : Number(avg.tempMinC);
  const tempMaxC = hasLive ? Math.round(Number(weatherData.tempMaxC)) : Number(avg.tempMaxC);
  const rainProb = hasLive && Number.isFinite(Number(weatherData.rainProb))
    ? Math.max(0, Math.min(100, Math.round(Number(weatherData.rainProb))))
    : Number(avg.rainProb || 0);
  const precipitationMm = hasLive && Number.isFinite(Number(weatherData.precipitationMm))
    ? Math.max(0, Number(weatherData.precipitationMm))
    : Number(avg.precipitationMm || 0);
  const weatherCode = hasLive && Number.isFinite(Number(weatherData.weatherCode)) ? Number(weatherData.weatherCode) : null;

  const isRainy = Boolean(
    forceRain ||
      rainProb >= 50 ||
      precipitationMm > 0 ||
      (weatherCode !== null && WEATHER_RAIN_CODES.has(weatherCode)),
  );

  let outfitKey = 'typical';
  if (isRainy) {
    outfitKey = 'rain';
  } else if (tempMaxC >= 13) {
    outfitKey = 'mild';
  } else if (tempMaxC <= 8 || tempMinC <= 2) {
    outfitKey = 'cold';
  }

  const baseOutfit = outfits[outfitKey] || outfits.typical || { label: '', summary: '', items: [] };
  const label = forceRain
    ? '우천 시뮬레이션 (비 예보 가정)'
    : hasLive && typeof weatherData.label === 'string' && weatherData.label.trim()
      ? weatherData.label.trim()
      : avg.label;

  return {
    isLive: hasLive,
    isRainy,
    forceRain: Boolean(forceRain),
    tempMinC,
    tempMaxC,
    rainProb,
    precipitationMm,
    label,
    outfitKey,
    outfit: baseOutfit,
    indoorAlternatives,
  };
}

export function getIndoorAlternativeForSpot(spotId, tripData) {
  if (!spotId || typeof spotId !== 'string') return null;
  const alts = Array.isArray(tripData?.decemberWeatherGuide?.indoorAlternatives)
    ? tripData.decemberWeatherGuide.indoorAlternatives
    : [];
  return alts.find((item) => item && item.spotId === spotId) || null;
}

const RAINY_ZONE_INDOOR_FALLBACKS = {
  food: {
    umeda: {
      id: 'ind-zone-umeda-food',
      name: '루쿠아(LUCUA) 지하 발치카 식당가',
      area: '우메다역 직결',
      tip: '비 맞지 않고 역 직결로 이동하는 우메다 실내 맛집·카페 스트리트',
      mapQuery: 'LUCUA Osaka Baltica',
    },
    shinsaibashi: {
      id: 'ind-zone-shinsaibashi-food',
      name: '다이마루 신사이바시 본관 B2 푸드홀',
      area: '신사이바시역 직결',
      tip: '지하철 직결 실내 푸드홀에서 비 피하며 식사·디저트 해결',
      mapQuery: 'Daimaru Shinsaibashi Osaka',
    },
    tennoji: {
      id: 'ind-zone-tennoji-food',
      name: '아베노 하루카스 킨테츠 식당가',
      area: '텐노지역 직결',
      tip: '역 직결 백화점 실내 식당가·카페로 비 걱정 없이 이동',
      mapQuery: 'Abeno Harukas Dining Osaka',
    },
    default: {
      id: 'ind-zone-namba-food',
      name: '난바 워크 지하상가 식당가 & 다카시마야 지하 식품관',
      area: '난바역 직결',
      tip: '지하상가 직결로 비 안 맞고 이동 가능한 실내 먹방·카페 코스',
      mapQuery: 'Namba Walk Osaka',
    },
  },
  sight: {
    umeda: {
      id: 'ind-zone-umeda-indoor',
      name: '우메다 지하상가(화이티) & 루쿠아(LUCUA) 쇼핑',
      area: '우메다역 직결',
      tip: '비 올 때 지하상가·백화점 직결 실내 동선으로 대체',
      mapQuery: 'Whity Umeda Osaka',
    },
    shinsaibashi: {
      id: 'ind-zone-shinsaibashi-indoor',
      name: '신사이바시스지 아케이드 & 파르코·다이마루 백화점',
      area: '신사이바시',
      tip: '지붕 아케이드와 백화점 직결 실내 코스로 전환',
      mapQuery: 'Shinsaibashi-suji Shopping Street Osaka',
    },
    osakacastle: {
      id: 'ind-zone-shinsaibashi-indoor',
      name: '신사이바시스지 아케이드 & 파르코·다이마루 백화점',
      area: '신사이바시',
      tip: '지붕 아케이드와 백화점 직결 실내 코스로 전환',
      mapQuery: 'Shinsaibashi-suji Shopping Street Osaka',
    },
    tennoji: {
      id: 'ind-zone-tennoji-indoor',
      name: '아베노 하루카스 킨테츠 백화점 & 큐즈몰',
      area: '텐노지역 직결',
      tip: '역 직결 대형 실내 쇼핑·전망 코스로 대체',
      mapQuery: 'Abeno Harukas Kintetsu Osaka',
    },
    default: {
      id: 'ind-zone-namba-indoor',
      name: '구로몬시장 아케이드 & 난바 워크 지하상가',
      area: '난바·니혼바시',
      tip: '비 맞지 않는 지붕 아케이드 + 지하상가 실내 코스로 대체',
      mapQuery: 'Kuromon Ichiba Market Osaka',
    },
  },
};

export function isRainySwapEligibleSpot(spot) {
  if (!spot || typeof spot !== 'object' || !spot.id) return false;
  const spotId = String(spot.id).trim();
  const labelText = `${spot.name || ''} ${spot.category || ''}`;
  const isFoodEntry = Boolean(
    spot.isFoodSpot || spot.spotType === 'restaurant' || spot.spotType === 'cafe',
  );
  if (
    spot.travelLeg ||
    spot.requiresBooking === 'flight' ||
    spotId === 'd1-airport' ||
    spotId === 'd3-airport-move' ||
    spotId === 'd3-departure' ||
    /(공항|출국|입국|항공|수속|비행)/i.test(labelText)
  ) {
    return false;
  }
  if (
    spot.requiresBooking === 'accommodation' ||
    spot.flexTime === 'checkin' ||
    spot.flexTime === 'checkout' ||
    spotId === 'd1-checkin' ||
    spotId === 'd3-checkout' ||
    spotId === 'd2-fridge-drop' ||
    (!isFoodEntry && /(체크인|체크아웃|짐\s*보관|호텔\s*(체크|복귀|도착)|^숙소(\s|$))/i.test(labelText))
  ) {
    return false;
  }
  if (
    spot.requiresBooking === 'clinic' ||
    spotId === 'd2-clinic' ||
    (!isFoodEntry && /(병원|클리닉|진료)/i.test(labelText))
  ) {
    return false;
  }
  if (String(spot.sourceRecoId || '').startsWith('ind-')) {
    return false;
  }
  return true;
}

export function resolveIndoorAlternativeForSpot(spot, tripData) {
  if (!spot || tripData?.destination?.isOsaka === false || !isRainySwapEligibleSpot(spot)) {
    return null;
  }
  const presetAlt = getIndoorAlternativeForSpot(spot.id, tripData);
  if (presetAlt) {
    return { ...presetAlt, spotId: spot.id };
  }

  const isFood = Boolean(
    spot.isFoodSpot ||
      spot.spotType === 'restaurant' ||
      spot.spotType === 'cafe' ||
      /(food|식비|식사|맛집|카페|라멘|스시|먹방|간식|디저트)/i.test(
        `${spot.costCategory || ''} ${spot.category || ''} ${spot.name || ''}`,
      ),
  );
  const pool = isFood ? RAINY_ZONE_INDOOR_FALLBACKS.food : RAINY_ZONE_INDOOR_FALLBACKS.sight;
  const zone = String(spot.zone || '').trim().toLowerCase();
  let picked = pool[zone] || pool.default;
  const cleanSpotName = String(spot.name || '').trim();
  if (cleanSpotName && picked.name === cleanSpotName) {
    const otherPool = isFood ? RAINY_ZONE_INDOOR_FALLBACKS.sight : RAINY_ZONE_INDOOR_FALLBACKS.food;
    const altCandidate =
      Object.values(pool).find((entry) => entry && entry.name !== cleanSpotName) ||
      otherPool[zone] ||
      otherPool.default;
    if (altCandidate) picked = altCandidate;
  }
  return { ...picked, spotId: spot.id };
}

export function isSpotRainySwapped(state, spotId, tripData = null) {
  if (!spotId) return false;
  const ov = state?.customSpotOverrides?.[spotId];
  if (!ov || typeof ov !== 'object') return false;
  if (ov.isRainySwap === true) return true;
  const presetAlt = getIndoorAlternativeForSpot(spotId, tripData);
  return Boolean(presetAlt && ov.name === presetAlt.name);
}

export function countRainySwappedSpots(state, tripData = null) {
  return Object.keys(state?.customSpotOverrides || {}).filter((id) =>
    isSpotRainySwapped(state, id, tripData),
  ).length;
}

export function applyIndoorAlternativeToSpot(state, spot, tripData) {
  const alt = resolveIndoorAlternativeForSpot(spot, tripData);
  if (!alt) {
    return { state, alt: null, applied: false };
  }
  const nextState = setCustomSpot(state, spot.id, {
    name: alt.name,
    area: alt.area || '',
    mapQuery: alt.mapQuery || alt.name,
    tip: alt.tip || '',
    isRainySwap: true,
    rainyAltId: alt.id || '',
  });
  return { state: nextState, alt, applied: true };
}

export function applyAllIndoorAlternatives(state, tripData) {
  const alts = Array.isArray(tripData?.decemberWeatherGuide?.indoorAlternatives)
    ? tripData.decemberWeatherGuide.indoorAlternatives
    : [];
  const completed = new Set(Array.isArray(state?.completedSpotIds) ? state.completedSpotIds : []);
  const skipped = new Set(Array.isArray(state?.skippedSpotIds) ? state.skippedSpotIds : []);
  let nextState = state;
  let appliedCount = 0;

  for (const alt of alts) {
    if (!alt || !alt.spotId) continue;
    if (completed.has(alt.spotId) || skipped.has(alt.spotId)) continue;
    const currentCustom = nextState?.customSpotOverrides?.[alt.spotId];
    if (currentCustom && currentCustom.name === alt.name) continue;
    nextState = setCustomSpot(nextState, alt.spotId, {
      name: alt.name,
      area: alt.area || '',
      mapQuery: alt.mapQuery || alt.name,
      tip: alt.tip || '',
      isRainySwap: true,
      rainyAltId: alt.id || '',
    });
    appliedCount += 1;
  }

  return { state: nextState, appliedCount };
}

export function restoreOutdoorSpotsFromIndoor(state, tripData) {
  const alts = Array.isArray(tripData?.decemberWeatherGuide?.indoorAlternatives)
    ? tripData.decemberWeatherGuide.indoorAlternatives
    : [];
  let nextState = state;
  let restoredCount = 0;
  const restoredIds = new Set();

  for (const alt of alts) {
    if (!alt || !alt.spotId) continue;
    const currentCustom = nextState?.customSpotOverrides?.[alt.spotId];
    if (currentCustom && currentCustom.name === alt.name) {
      nextState = clearCustomSpot(nextState, alt.spotId);
      restoredIds.add(alt.spotId);
      restoredCount += 1;
    }
  }

  for (const spotId of Object.keys(nextState?.customSpotOverrides || {})) {
    if (restoredIds.has(spotId)) continue;
    if (isSpotRainySwapped(nextState, spotId, tripData)) {
      nextState = clearCustomSpot(nextState, spotId);
      restoredIds.add(spotId);
      restoredCount += 1;
    }
  }

  return { state: nextState, restoredCount };
}

export const BOOKING_FORM_DRAFT_STORAGE_KEY_PREFIX = 'osaka-trip-mate-form-drafts-v1';
export const BOOKING_DRAFT_FORM_TYPES = Object.freeze([
  'wizard-flight-setup',
  'flight-booking-edit',
  'add-flight-ticket',
  'booking-secrets',
  'accommodation',
  'clinic-booking',
  'flight-cost',
  'basic-info-sheet',
  'quick-onboarding',
  'integrated-settings',
  'budget-settings',
]);

export function resolveBookingFormDraftKey(formType, slot = '') {
  const cleanType = typeof formType === 'string' ? formType.trim() : '';
  if (!cleanType) return '';
  if (cleanType === 'paste-booking-parse') {
    const cleanSlot = typeof slot === 'string' ? slot.trim() : '';
    return ['flight', 'accommodation', 'clinic'].includes(cleanSlot)
      ? `paste-booking-parse:${cleanSlot}`
      : '';
  }
  return BOOKING_DRAFT_FORM_TYPES.includes(cleanType) ? cleanType : '';
}

function sanitizeDraftProfileId(profileId = DEFAULT_PROFILE_ID) {
  const clean =
    typeof profileId === 'string'
      ? profileId.trim().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 48)
      : '';
  return clean || DEFAULT_PROFILE_ID;
}

export function getBookingFormDraftStorageKey(profileId = DEFAULT_PROFILE_ID) {
  return `${BOOKING_FORM_DRAFT_STORAGE_KEY_PREFIX}:${sanitizeDraftProfileId(profileId)}`;
}

export function sanitizeBookingFormDraftFields(rawFields) {
  if (!rawFields || typeof rawFields !== 'object' || Array.isArray(rawFields)) {
    return {};
  }
  const clean = {};
  const entries = Object.entries(rawFields).slice(0, 60);
  for (const [rawKey, rawVal] of entries) {
    const key = typeof rawKey === 'string' ? rawKey.trim().slice(0, 64) : '';
    if (!key) continue;
    if (typeof rawVal !== 'string' && typeof rawVal !== 'number') continue;
    clean[key] = String(rawVal).slice(0, 4000);
  }
  return clean;
}

export function getWizardDraftExtraPassengerCount(draftFields, baseCount = 3) {
  if (!draftFields || typeof draftFields !== 'object' || Array.isArray(draftFields)) {
    return 0;
  }
  let maxIdx = -1;
  for (const [key, val] of Object.entries(draftFields)) {
    const match = key.match(/^pax(?:Name|Agency|Ticket|AirlineRef)_(\d+)$/);
    if (!match) continue;
    if (typeof val === 'string' && val.trim()) {
      const idx = Number(match[1]);
      if (Number.isInteger(idx) && idx >= 0 && idx < 12 && idx > maxIdx) {
        maxIdx = idx;
      }
    }
  }
  if (maxIdx < 0) return 0;
  const base = Math.max(1, Number(baseCount) || 1);
  return Math.max(0, Math.min(12, maxIdx + 1) - base);
}

export function createBookingFormDraftStore(storage = null) {
  const memoryFallback = new Map();

  const readMap = (profileId = DEFAULT_PROFILE_ID) => {
    const storageKey = getBookingFormDraftStorageKey(profileId);
    let raw = null;
    if (storage && typeof storage.getItem === 'function') {
      try {
        raw = storage.getItem(storageKey);
      } catch {
        raw = memoryFallback.get(storageKey) || null;
      }
    } else {
      raw = memoryFallback.get(storageKey) || null;
    }
    if (!raw || typeof raw !== 'string') return {};
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return {};
      }
      const next = {};
      for (const [formKey, entry] of Object.entries(parsed)) {
        const cleanFormKey =
          typeof formKey === 'string' ? formKey.trim().slice(0, 64) : '';
        if (!cleanFormKey || !entry || typeof entry !== 'object' || Array.isArray(entry)) {
          continue;
        }
        const fields = sanitizeBookingFormDraftFields(entry.fields);
        if (Object.values(fields).every((v) => !v.trim())) {
          continue;
        }
        const updatedAt = Number(entry.updatedAt);
        next[cleanFormKey] = {
          updatedAt: Number.isFinite(updatedAt) && updatedAt > 0 ? Math.round(updatedAt) : 0,
          fields,
        };
      }
      return next;
    } catch {
      return {};
    }
  };

  const writeMap = (profileId = DEFAULT_PROFILE_ID, draftMap = {}) => {
    const storageKey = getBookingFormDraftStorageKey(profileId);
    const keys = Object.keys(draftMap || {});
    if (keys.length === 0) {
      memoryFallback.delete(storageKey);
      if (storage && typeof storage.removeItem === 'function') {
        try {
          storage.removeItem(storageKey);
          return { ok: true, usedMemoryFallback: false };
        } catch {
          return { ok: true, usedMemoryFallback: true };
        }
      }
      return { ok: true, usedMemoryFallback: true };
    }

    const json = JSON.stringify(draftMap);
    memoryFallback.set(storageKey, json);
    if (storage && typeof storage.setItem === 'function') {
      try {
        storage.setItem(storageKey, json);
        return { ok: true, usedMemoryFallback: false };
      } catch {
        return { ok: false, usedMemoryFallback: true };
      }
    }
    return { ok: true, usedMemoryFallback: true };
  };

  const getDraft = (profileId = DEFAULT_PROFILE_ID, formKey = '') => {
    const cleanKey = typeof formKey === 'string' ? formKey.trim() : '';
    if (!cleanKey) return null;
    const all = readMap(profileId);
    return all[cleanKey] || null;
  };

  const hasDraft = (profileId = DEFAULT_PROFILE_ID, formKey = '') =>
    Boolean(getDraft(profileId, formKey));

  const saveDraft = (profileId = DEFAULT_PROFILE_ID, formKey = '', rawFields = {}, nowMs = Date.now()) => {
    const cleanKey = typeof formKey === 'string' ? formKey.trim().slice(0, 64) : '';
    if (!cleanKey) {
      return { ok: false, formKey: '', saved: false, draft: null, usedMemoryFallback: true };
    }
    const cleanFields = sanitizeBookingFormDraftFields(rawFields);
    const all = readMap(profileId);
    if (Object.values(cleanFields).every((v) => !v.trim())) {
      if (cleanKey in all) {
        delete all[cleanKey];
        const res = writeMap(profileId, all);
        return { ok: res.ok, formKey: cleanKey, saved: false, draft: null, usedMemoryFallback: res.usedMemoryFallback };
      }
      return { ok: true, formKey: cleanKey, saved: false, draft: null, usedMemoryFallback: false };
    }
    const updatedAt = Number.isFinite(Number(nowMs)) && Number(nowMs) > 0 ? Math.round(Number(nowMs)) : Date.now();
    const draft = { updatedAt, fields: cleanFields };
    all[cleanKey] = draft;
    const res = writeMap(profileId, all);
    return {
      ok: res.ok,
      formKey: cleanKey,
      saved: true,
      draft,
      usedMemoryFallback: res.usedMemoryFallback,
    };
  };

  const clearDraft = (profileId = DEFAULT_PROFILE_ID, formKey = '') => {
    const cleanKey = typeof formKey === 'string' ? formKey.trim() : '';
    if (!cleanKey) return { ok: true, cleared: false };
    const all = readMap(profileId);
    if (!(cleanKey in all)) {
      return { ok: true, cleared: false };
    }
    delete all[cleanKey];
    const res = writeMap(profileId, all);
    return { ok: res.ok, cleared: true, usedMemoryFallback: res.usedMemoryFallback };
  };

  const clearDrafts = (profileId = DEFAULT_PROFILE_ID, formKeys = []) => {
    const list = Array.isArray(formKeys) ? formKeys : [];
    const all = readMap(profileId);
    let changed = false;
    for (const rawKey of list) {
      const cleanKey = typeof rawKey === 'string' ? rawKey.trim() : '';
      if (cleanKey && cleanKey in all) {
        delete all[cleanKey];
        changed = true;
      }
    }
    if (!changed) return { ok: true, cleared: false };
    const res = writeMap(profileId, all);
    return { ok: res.ok, cleared: true, usedMemoryFallback: res.usedMemoryFallback };
  };

  const clearAllDrafts = (profileId = DEFAULT_PROFILE_ID) => {
    const res = writeMap(profileId, {});
    return { ok: res.ok, usedMemoryFallback: res.usedMemoryFallback };
  };

  const pruneOrphans = (validProfileIds = []) => {
    const validStorageKeys = new Set(
      (Array.isArray(validProfileIds) ? validProfileIds : []).map((id) =>
        getBookingFormDraftStorageKey(id),
      ),
    );
    for (const memKey of [...memoryFallback.keys()]) {
      if (memKey.startsWith(`${BOOKING_FORM_DRAFT_STORAGE_KEY_PREFIX}:`) && !validStorageKeys.has(memKey)) {
        memoryFallback.delete(memKey);
      }
    }
    if (storage && typeof storage.length === 'number' && typeof storage.key === 'function' && typeof storage.removeItem === 'function') {
      try {
        const toRemove = [];
        for (let i = 0; i < storage.length; i += 1) {
          const k = storage.key(i);
          if (typeof k === 'string' && k.startsWith(`${BOOKING_FORM_DRAFT_STORAGE_KEY_PREFIX}:`) && !validStorageKeys.has(k)) {
            toRemove.push(k);
          }
        }
        for (const k of toRemove) {
          storage.removeItem(k);
        }
      } catch {
        // ignore storage enumeration/removal error
      }
    }
  };

  return {
    loadAll: readMap,
    getDraft,
    hasDraft,
    saveDraft,
    clearDraft,
    clearDrafts,
    clearAllDrafts,
    pruneOrphans,
  };
}

export const DEFAULT_ZONE_LABELS = {
  'dotonbori-namba': '도톤보리·난바',
  'shinsaibashi-horie': '신사이바시·호리에',
  umeda: '우메다',
  'kuromon-namba': '구로몬·니폰바시',
  shinsekai: '신세카이·텐노지',
  castle: '오사카성·모리노미야',
  airport: '간사이공항·린쿠',
};

function getAvailableNearbyZones(tripData) {
  const foodPool = tripData?.nearbyFoodPool && typeof tripData.nearbyFoodPool === 'object' ? tripData.nearbyFoodPool : {};
  const sightPool =
    tripData?.nearbySightseeingPool && typeof tripData.nearbySightseeingPool === 'object'
      ? tripData.nearbySightseeingPool
      : {};
  const zoneCoordsMap =
    tripData?.zoneCoords && typeof tripData.zoneCoords === 'object' ? tripData.zoneCoords : DEFAULT_ZONE_COORDS;
  return Object.keys(zoneCoordsMap).filter(
    (z) =>
      (Array.isArray(foodPool[z]) && foodPool[z].length > 0) ||
      (Array.isArray(sightPool[z]) && sightPool[z].length > 0),
  );
}

export function resolveNearbyContext(
  tripData,
  state,
  { anchor = 'destination', userCoords = null, spotId = null, zone = null } = {},
) {
  const zoneLabels = {
    ...DEFAULT_ZONE_LABELS,
    ...(tripData?.zoneLabels && typeof tripData.zoneLabels === 'object' ? tripData.zoneLabels : {}),
  };
  const zoneCoordsMap = {
    ...DEFAULT_ZONE_COORDS,
    ...(tripData?.zoneCoords && typeof tripData.zoneCoords === 'object' ? tripData.zoneCoords : {}),
  };
  const availableZones = getAvailableNearbyZones(tripData);

  if (anchor === 'zone' && typeof zone === 'string' && zoneCoordsMap[zone]) {
    const zoneLabel = zoneLabels[zone] || zone;
    return {
      anchor: 'zone',
      zone,
      zoneLabel,
      configured: true,
      hasGps: isValidCoord(userCoords),
      title: `📍 ${zoneLabel} 권역 추천`,
      subtitle: `${zoneLabel} 일대 추천 맛집·구경하기 좋은 곳`,
      originCoords: { ...zoneCoordsMap[zone] },
    };
  }

  const point = anchor === 'point' && typeof zone === 'string' ? tripData?.nearbyPoints?.[zone] : null;
  if (point && isValidCoord(point)) {
    return {
      anchor: 'point',
      pointId: zone,
      zone: point.zone,
      zoneLabel: zoneLabels[point.zone] || point.zone,
      configured: true,
      hasGps: isValidCoord(userCoords),
      title: `${point.label} 근처`,
      subtitle: `${point.label}에서 가까운 순 추천`,
      originCoords: { lat: point.lat, lng: point.lng },
    };
  }

  if (anchor === 'accommodation') {
    const acc = state?.accommodation && typeof state.accommodation === 'object' ? state.accommodation : {};
    const configured = hasConfiguredAccommodation(state);
    const accText = configured ? [acc.name, acc.area, acc.address].filter(Boolean).join(' ') : '';
    const inferred = inferOsakaZoneFromText(accText, 'shinsaibashi-horie');
    const resolvedZone = availableZones.includes(inferred.zone) ? inferred.zone : 'shinsaibashi-horie';
    const zoneLabel = zoneLabels[resolvedZone] || resolvedZone;
    const accName = typeof acc.name === 'string' && acc.name.trim() ? acc.name.trim() : typeof acc.area === 'string' ? acc.area.trim() : '';
    return {
      anchor: 'accommodation',
      zone: resolvedZone,
      zoneLabel,
      configured,
      hasGps: isValidCoord(userCoords),
      title: configured && accName ? `🏨 ${accName} 근처 (${zoneLabel})` : `🏨 숙소 권역 추천 (${zoneLabel})`,
      subtitle: configured
        ? `${[acc.area, acc.address].filter(Boolean).join(' · ') || zoneLabel} 주변 맛집·구경거리`
        : '숙소를 등록하면 숙소 위치에 맞춰 주변 맛집·구경거리를 자동 추천합니다.',
      originCoords: zoneCoordsMap[resolvedZone] ? { ...zoneCoordsMap[resolvedZone] } : inferred.coords,
    };
  }

  if (anchor === 'gps') {
    if (isValidCoord(userCoords) && availableZones.length > 0) {
      const safeUserCoords = { lat: Number(userCoords.lat), lng: Number(userCoords.lng) };
      let bestZone = availableZones[0];
      let bestDist = Infinity;
      for (const z of availableZones) {
        const coords = zoneCoordsMap[z];
        const dist = calculateDistanceMeters(safeUserCoords, coords);
        if (dist !== null && Number.isFinite(dist) && dist >= 0 && dist < bestDist) {
          bestDist = dist;
          bestZone = z;
        }
      }
      if (Number.isFinite(bestDist) && bestDist >= 0) {
        const zoneLabel = zoneLabels[bestZone] || bestZone;
        const distanceMeters = Math.round(bestDist);
        const distanceLabel = formatDistanceLabel(distanceMeters);
        if (distanceMeters > LOCAL_DISTANCE_MAX_METERS) {
          const accContext = resolveNearbyContext(tripData, state, { anchor: 'accommodation', userCoords: null });
          return {
            ...accContext,
            anchor: 'gps',
            hasGps: true,
            isPreTripFarGps: true,
            anchorFallbackFrom: 'gps-far',
            distanceMeters,
            distanceLabel,
            title: `📡 내 위치 (여행 전 · ${accContext.zoneLabel} 기준)`,
            subtitle: `${PRE_TRIP_DISTANCE_NOTICE} · 지금은 숙소(${accContext.zoneLabel}) 기준으로 추천 중`,
          };
        }
        return {
          anchor: 'gps',
          zone: bestZone,
          zoneLabel,
          configured: true,
          hasGps: true,
          distanceMeters,
          distanceLabel,
          title: `📡 내 현재 위치 근처 (${zoneLabel})`,
          subtitle: `${zoneLabel} 중심에서 ${distanceLabel} · 지금 가기 좋은 곳`,
          originCoords: safeUserCoords,
        };
      }
    }
    const fallbackDest = resolveNearbyContext(tripData, state, { anchor: 'destination', userCoords: null, spotId });
    return {
      ...fallbackDest,
      anchor: 'gps',
      hasGps: false,
      distanceMeters: null,
      distanceLabel: '',
      subtitle: 'GPS를 켜면 현재 내 위치 기준 가장 가까운 맛집·구경거리를 바로 보여줍니다.',
    };
  }

  const days = Array.isArray(tripData?.days) ? tripData.days : [];
  let targetSpot = null;
  if (typeof spotId === 'string' && spotId.trim()) {
    for (const day of days) {
      const evaluated = evaluateDaySchedule(day, state, tripData);
      const found = (evaluated.spots || []).find((s) => s && s.id === spotId.trim());
      if (found) {
        targetSpot = found;
        break;
      }
    }
  }
  if (!targetSpot) {
    targetSpot = getNowSpot(tripData, state)?.spot || null;
  }
  if (!targetSpot && days.length > 0) {
    const activeDay = days.find((d) => d && d.id === state?.activeDayId) || days[0];
    const evaluated = evaluateDaySchedule(activeDay, state, tripData);
    targetSpot = (evaluated.spots || []).find((s) => s && !s.skipped) || (evaluated.spots || [])[0] || null;
  }

  const rawZone = typeof targetSpot?.zone === 'string' ? targetSpot.zone.trim() : '';
  const inferred = inferOsakaZoneFromText(
    [targetSpot?.name, targetSpot?.area, targetSpot?.address].filter(Boolean).join(' '),
    'dotonbori-namba',
  );
  const resolvedZone = availableZones.includes(rawZone)
    ? rawZone
    : availableZones.includes(inferred.zone)
      ? inferred.zone
      : availableZones[0] || 'dotonbori-namba';
  const zoneLabel = zoneLabels[resolvedZone] || resolvedZone;
  const spotName = typeof targetSpot?.name === 'string' ? targetSpot.name.trim() : '';

  return {
    anchor: 'destination',
    zone: resolvedZone,
    zoneLabel,
    configured: Boolean(targetSpot),
    hasGps: isValidCoord(userCoords),
    spotId: targetSpot?.id || '',
    spotName,
    title: spotName ? `📍 ${spotName} 근처 (${zoneLabel})` : `📍 주요 목적지 근처 (${zoneLabel})`,
    subtitle: `${zoneLabel} 일대 추천 맛집·구경하기 좋은 곳`,
    originCoords: targetSpot?.coords || (zoneCoordsMap[resolvedZone] ? { ...zoneCoordsMap[resolvedZone] } : null),
  };
}

function estimateDistanceMetersFromWalkHint(walkHint = '') {
  if (typeof walkHint !== 'string' || !walkHint.trim()) return null;
  const text = walkHint.trim();
  const shuttleMatch = text.match(/셔틀\s*(\d+)\s*분/);
  if (shuttleMatch) {
    return Number(shuttleMatch[1]) * 200;
  }
  const walkMinMatch = text.match(/(\d+)\s*분/);
  if (walkMinMatch) {
    return Number(walkMinMatch[1]) * 80;
  }
  if (/(한가운데|직결|바로\s*앞|스카이빌딩\s*내)/.test(text)) {
    return 60;
  }
  return null;
}


const placeNameKeyCache = new WeakMap();

function getPlaceNameKey(item) {
  let key = placeNameKeyCache.get(item);
  if (key === undefined) {
    key = normalizePlaceMatchKey(item.name || '');
    placeNameKeyCache.set(item, key);
  }
  return key;
}

function normalizePlaceMatchKey(text = '') {
  if (typeof text !== 'string') return '';
  return text
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/[\s·\-_/.,!@#$%^&*]+/g, '')
    .trim();
}

function collectScheduledPlaceIndex(tripData, state) {
  const byRecoId = new Map();
  const byName = new Map();
  const byMapQuery = new Map();

  const pushEntry = (map, key, dayInfo) => {
    if (!key) return;
    const list = map.get(key) || [];
    if (!list.some((d) => d.dayId === dayInfo.dayId)) {
      list.push(dayInfo);
      map.set(key, list);
    }
  };

  const days = Array.isArray(tripData?.days) ? tripData.days : [];
  for (const day of days) {
    const dayInfo = { dayId: day.id, dayShortLabel: day.shortLabel || day.id };
    const evaluated = evaluateDaySchedule(day, state, tripData);
    for (const spot of evaluated?.spots || []) {
      if (!spot || spot.skipped) continue;
      if (spot.sourceRecoId) {
        pushEntry(byRecoId, spot.sourceRecoId, dayInfo);
      }
      pushEntry(byName, normalizePlaceMatchKey(spot.name), dayInfo);
      pushEntry(byMapQuery, normalizePlaceMatchKey(spot.mapQuery), dayInfo);
    }
  }

  const customMap = state?.customAddedSpots && typeof state.customAddedSpots === 'object' ? state.customAddedSpots : {};
  for (const [dayId, list] of Object.entries(customMap)) {
    if (!Array.isArray(list)) continue;
    const matchedDay = days.find((d) => d.id === dayId);
    const dayInfo = { dayId, dayShortLabel: matchedDay?.shortLabel || dayId };
    for (const spot of list) {
      if (!spot || state?.skippedSpotIds?.includes(spot.id)) continue;
      if (spot.sourceRecoId) {
        pushEntry(byRecoId, spot.sourceRecoId, dayInfo);
      }
      pushEntry(byName, normalizePlaceMatchKey(spot.name), dayInfo);
      pushEntry(byMapQuery, normalizePlaceMatchKey(spot.mapQuery), dayInfo);
    }
  }

  return { byRecoId, byName, byMapQuery };
}

export function getNearbyRecommendations(
  tripData,
  state,
  {
    anchor = undefined,
    kind = 'all',
    foodCategory = 'all',
    query = '',
    userCoords = null,
    spotId = null,
    zone = null,
    sortBy = undefined,
    maxDistanceMeters = undefined,
    openOnly = undefined,
    maxPerPersonJpy = undefined,
    now = null,
  } = {},
) {
  const effectiveNow = now !== null && now !== undefined ? now : Date.now();
  const searchQuery = typeof query === 'string' ? query.trim() : '';
  const isSearchActive = Boolean(searchQuery);
  const criteria = sanitizeNearbyCriteria(state?.settings?.nearbyCriteria);
  const effectiveAnchor =
    anchor || (typeof zone === 'string' && zone.trim() && !spotId ? 'zone' : criteria.defaultAnchor) || 'destination';
  const effectiveSort = (sortBy || criteria.defaultSort) === 'default' ? 'default' : 'distance';
  const effectiveMaxDist =
    maxDistanceMeters !== undefined
      ? Number(maxDistanceMeters) > 0
        ? Math.round(Number(maxDistanceMeters))
        : 0
      : criteria.maxDistanceMeters;
  const effectiveOpenOnly = openOnly !== undefined ? Boolean(openOnly) : criteria.openOnly;
  const effectiveMaxPerPersonJpy =
    maxPerPersonJpy !== undefined
      ? Number(maxPerPersonJpy) > 0
        ? Math.round(Number(maxPerPersonJpy))
        : 0
      : criteria.maxPerPersonJpy;

  const foodPool = tripData?.nearbyFoodPool && typeof tripData.nearbyFoodPool === 'object' ? tripData.nearbyFoodPool : {};
  let context = resolveNearbyContext(tripData, state, { anchor: effectiveAnchor, userCoords, spotId, zone });
  // 전체 일정 완료·건너뜀 상태이거나, 현재 일정 스팟이 공항처럼 맛집 풀이 없으면 숙소 기준으로 전환한다.
  const isPoolEmptyZone = !(Array.isArray(foodPool[context.zone]) && foodPool[context.zone].length > 0);
  const hasNowSpot = Boolean(getNowSpot(tripData, state));
  if (effectiveAnchor === 'destination' && !spotId && !hasNowSpot) {
    const accContext = resolveNearbyContext(tripData, state, { anchor: 'accommodation', userCoords });
    const hasCompletedAny = Array.isArray(state?.completedSpotIds) && state.completedSpotIds.length > 0;
    context = {
      ...accContext,
      anchorFallbackFrom: 'destination',
      subtitle: `${hasCompletedAny ? '전체 일정을 완료해' : '남은 일정이 없어'} 숙소 기준으로 표시 중 · ${accContext.subtitle}`,
    };
  } else if (effectiveAnchor === 'destination' && isPoolEmptyZone) {
    const accContext = resolveNearbyContext(tripData, state, { anchor: 'accommodation', userCoords });
    context = {
      ...accContext,
      anchorFallbackFrom: 'destination',
      subtitle: `현재 일정(${context.zoneLabel})에는 주변 맛집이 없어 숙소 기준으로 표시 중 · ${accContext.subtitle}`,
    };
  } else if (effectiveAnchor === 'gps' && context.hasGps && !context.isPreTripFarGps && isValidCoord(context.originCoords)) {
    const accContext = resolveNearbyContext(tripData, state, { anchor: 'accommodation', userCoords: null });
    const refCoords = isValidCoord(accContext.originCoords)
      ? accContext.originCoords
      : { lat: 34.6697, lng: 135.5013 };
    const distFromTripArea = calculateDistanceMeters(context.originCoords, refCoords);
    if (distFromTripArea !== null && distFromTripArea > LOCAL_DISTANCE_MAX_METERS) {
      context = {
        ...accContext,
        anchor: 'gps',
        hasGps: true,
        isPreTripFarGps: true,
        anchorFallbackFrom: 'gps-far',
        distanceMeters: distFromTripArea,
        distanceLabel: PRE_TRIP_DISTANCE_NOTICE,
        title: `📡 내 위치 (여행 전 · ${accContext.zoneLabel} 기준)`,
        subtitle: `${PRE_TRIP_DISTANCE_NOTICE} · 지금은 숙소(${accContext.zoneLabel}) 기준으로 추천 중`,
      };
    }
  } else if (effectiveAnchor === 'gps' && !context.hasGps && (isPoolEmptyZone || !hasNowSpot)) {
    const accContext = resolveNearbyContext(tripData, state, { anchor: 'accommodation', userCoords: null });
    context = {
      ...accContext,
      anchor: 'gps',
      hasGps: false,
      anchorFallbackFrom: 'gps',
      subtitle: `GPS를 켜면 내 위치 기준으로 전환됩니다 · 현재는 숙소 기준으로 표시 중 · ${accContext.subtitle}`,
    };
  }
  const travelerCount = Math.max(1, Number(state?.settings?.travelerCount || 3));
  const sightPool =
    tripData?.nearbySightseeingPool && typeof tripData.nearbySightseeingPool === 'object'
      ? tripData.nearbySightseeingPool
      : {};

  // 거리 "제한 없음"도 전 권역 대상으로 한다. 권역 칩을 직접 고른 경우(zone)만 그 권역으로 한정한다.
  const shouldExpandAllZones =
    isSearchActive ||
    (isValidCoord(context.originCoords) && (effectiveMaxDist > 0 || effectiveAnchor !== 'zone'));

  const collectPoolItems = (pool) => {
    const primary = Array.isArray(pool[context.zone]) ? pool[context.zone] : [];
    if (!shouldExpandAllZones) return primary;
    const collected = [];
    const seenIds = new Set();
    const seenNames = new Set();
    const pushList = (list, sourceZoneKey) => {
      for (const item of list) {
        if (!item || typeof item !== 'object' || !item.id) continue;
        const nameKey = getPlaceNameKey(item);
        if (seenIds.has(item.id) || (nameKey && seenNames.has(nameKey))) continue;
        seenIds.add(item.id);
        if (nameKey) seenNames.add(nameKey);
        // 복사하면 검색 글 캐시를 못 쓰므로 권역이 이미 있으면 그대로 쓴다
        collected.push(item.zone ? item : { ...item, zone: sourceZoneKey });
      }
    };
    pushList(primary, context.zone);
    for (const [zKey, items] of Object.entries(pool)) {
      if (zKey === context.zone || !Array.isArray(items)) continue;
      pushList(items, zKey);
    }
    return collected;
  };

  // 손으로 고른 목록을 먼저, 지도에서 모은 추가 목록을 뒤에 둔다
  const rawFoods = [...collectPoolItems(foodPool), ...collectPoolItems(tripData?.nearbyExtraFoodPool || {})];
  const rawSights = collectPoolItems(sightPool);
  const scheduledIndex = collectScheduledPlaceIndex(tripData, state);
  const activeDayId = state?.activeDayId || 'day1';

  const mapItem = (item, itemType, sourceIndex) => {
    const hasExactCoords = isValidCoord(context.originCoords) && isValidCoord(item.coords);
    const exactMeters = hasExactCoords ? calculateDistanceMeters(context.originCoords, item.coords) : null;
    const estimatedMeters = exactMeters === null ? estimateDistanceMetersFromWalkHint(item.walkHint) : null;
    const distanceMeters = exactMeters !== null ? exactMeters : estimatedMeters;
    const isDistanceEstimated =
      (exactMeters === null && estimatedMeters !== null) || (exactMeters !== null && Boolean(item.coordsApprox));
    const distanceLabel = distanceMeters !== null ? formatDistanceLabel(distanceMeters) : '';

    const matchedDays = [];
    const seenDayIds = new Set();
    const addMatches = (arr) => {
      if (!Array.isArray(arr)) return;
      for (const entry of arr) {
        if (!seenDayIds.has(entry.dayId)) {
          seenDayIds.add(entry.dayId);
          matchedDays.push(entry);
        }
      }
    };
    addMatches(scheduledIndex.byRecoId.get(item.id));
    addMatches(scheduledIndex.byName.get(normalizePlaceMatchKey(item.name)));
    addMatches(scheduledIndex.byMapQuery.get(normalizePlaceMatchKey(item.mapQuery)));

    const addedDayIds = matchedDays.map((d) => d.dayId);
    const addedDayLabels = matchedDays.map((d) => d.dayShortLabel);

    return {
      ...item,
      itemType,
      _sourceIndex: sourceIndex,
      zone: item.zone || context.zone,
      estimatedJpy: Number(item.estimatedJpy || 0),
      perPersonJpy: Math.round(Number(item.estimatedJpy || 0) / travelerCount),
      mapUrl: buildGoogleMapsUrl(item.mapQuery || item.name, userCoords),
      distanceMeters,
      distanceLabel,
      isDistanceEstimated,
      isAdded: addedDayIds.length > 0,
      addedDayIds,
      addedDayLabels,
      addedInActiveDay: addedDayIds.includes(activeDayId),
      businessStatus: getBusinessHoursStatus(item, effectiveNow),
    };
  };

  const getSearchNameScore = (item) => {
    if (!isSearchActive) return 0;
    const cleanQ = searchQuery.toLowerCase();
    const compactQ = cleanQ.replace(/\s+/g, '');
    const lowerName = String(item.name || '').toLowerCase();
    const compactName = lowerName.replace(/\s+/g, '');
    if (compactName === compactQ) return 3;
    const tokens = cleanQ.split(/\s+/).filter(Boolean);
    if (tokens.some((tok) => lowerName.includes(tok) || compactName.includes(tok.replace(/\s+/g, '')))) {
      return 2;
    }
    return 1;
  };

  const sortByDistanceIfNeeded = (list) => {
    if (!isSearchActive && effectiveSort !== 'distance') return list;
    return [...list].sort((a, b) => {
      if (isSearchActive) {
        const sa = getSearchNameScore(a);
        const sb = getSearchNameScore(b);
        if (sa !== sb) return sb - sa;
        const za = a.zone === context.zone ? 1 : 0;
        const zb = b.zone === context.zone ? 1 : 0;
        if (za !== zb) return zb - za;
      }
      if (effectiveSort === 'distance') {
        const da = a.distanceMeters !== null ? a.distanceMeters : Infinity;
        const db = b.distanceMeters !== null ? b.distanceMeters : Infinity;
        if (da !== db) return da - db;
      }
      return a._sourceIndex - b._sourceIndex;
    });
  };

  const isOpenItem = (item) =>
    item.businessStatus
      ? item.businessStatus.status !== 'closed' && item.businessStatus.status !== 'break'
      : !item.hoursUnknown;

  const mappedFoods = sortByDistanceIfNeeded(rawFoods.map((item, idx) => [item, idx]).filter(([item]) => !isSearchActive || matchesPlaceSearchQuery(item, searchQuery)).map(([item, idx]) => mapItem(item, 'food', idx)));
  const allFoods = mappedFoods.filter((item) => {
    if (isSearchActive && !matchesPlaceSearchQuery(item, searchQuery)) return false;
    if (effectiveMaxDist > 0 && (item.distanceMeters === null || item.distanceMeters > effectiveMaxDist)) {
      return false;
    }
    if (effectiveOpenOnly && !isOpenItem(item)) return false;
    if (effectiveMaxPerPersonJpy > 0 && (item.priceUnknown || item.perPersonJpy > effectiveMaxPerPersonJpy)) return false;
    return true;
  });
  const foods =
    foodCategory && foodCategory !== 'all'
      ? allFoods.filter((item) => item.foodCategory === foodCategory)
      : allFoods;

  const mappedSights = sortByDistanceIfNeeded(rawSights.map((item, idx) => mapItem(item, 'sight', idx)));
  const sights = mappedSights.filter((item) => {
    if (isSearchActive && !matchesPlaceSearchQuery(item, searchQuery)) return false;
    if (effectiveMaxDist > 0 && (item.distanceMeters === null || item.distanceMeters > effectiveMaxDist)) {
      return false;
    }
    if (effectiveOpenOnly && !isOpenItem(item)) return false;
    return true;
  });

  const items =
    kind === 'food'
      ? foods
      : kind === 'sight'
        ? sights
        : sortByDistanceIfNeeded([...foods, ...sights]);

  return {
    context,
    foods,
    sights,
    query: searchQuery,
    isSearchActive,
    totalFoodCount: allFoods.length,
    totalSightCount: sights.length,
    rawFoodCount: rawFoods.length,
    rawSightCount: mappedSights.length,
    sortBy: effectiveSort,
    appliedCriteria: {
      anchor: effectiveAnchor,
      sortBy: effectiveSort,
      maxDistanceMeters: effectiveMaxDist,
      openOnly: effectiveOpenOnly,
      maxPerPersonJpy: effectiveMaxPerPersonJpy,
      alertRadiusMeters: criteria.alertRadiusMeters,
    },
    jstTime: getJstTimeParts(effectiveNow).hhmm,
    items,
  };
}

export function detectNearbyZoneAlert(
  tripData,
  state,
  userCoords,
  { radiusMeters = undefined, maxAccuracyMeters = 250, accuracyMeters = null, excludedZones = [] } = {},
) {
  if (!isValidCoord(userCoords)) return null;
  if (accuracyMeters !== null && accuracyMeters !== undefined) {
    const acc = Number(accuracyMeters);
    if (!Number.isFinite(acc) || acc < 0 || acc > maxAccuracyMeters) return null;
  }

  const criteria = sanitizeNearbyCriteria(state?.settings?.nearbyCriteria);
  const maxRadius = Number(radiusMeters) > 0 ? Number(radiusMeters) : criteria.alertRadiusMeters || 550;
  const travelerCount = Math.max(1, Number(state?.settings?.travelerCount || 3));
  const excludedSet = new Set(Array.isArray(excludedZones) ? excludedZones : Array.from(excludedZones || []));
  const zoneLabels = {
    ...DEFAULT_ZONE_LABELS,
    ...(tripData?.zoneLabels && typeof tripData.zoneLabels === 'object' ? tripData.zoneLabels : {}),
  };
  const zoneCoordsMap = {
    ...DEFAULT_ZONE_COORDS,
    ...(tripData?.zoneCoords && typeof tripData.zoneCoords === 'object' ? tripData.zoneCoords : {}),
  };
  const availableZones = getAvailableNearbyZones(tripData);
  const foodPool = tripData?.nearbyFoodPool && typeof tripData.nearbyFoodPool === 'object' ? tripData.nearbyFoodPool : {};
  const sightPool =
    tripData?.nearbySightseeingPool && typeof tripData.nearbySightseeingPool === 'object'
      ? tripData.nearbySightseeingPool
      : {};

  let best = null;
  for (const z of availableZones) {
    if (excludedSet.has(z)) continue;
    const coords = zoneCoordsMap[z];
    const distanceMeters = calculateDistanceMeters(userCoords, coords);
    if (distanceMeters === null || !Number.isFinite(distanceMeters) || distanceMeters < 0 || distanceMeters > maxRadius) continue;
    if (!best || distanceMeters < best.distanceMeters) {
      const foods = Array.isArray(foodPool[z]) ? foodPool[z] : [];
      const sights = Array.isArray(sightPool[z]) ? sightPool[z] : [];
      const topFood =
        (criteria.maxPerPersonJpy > 0
          ? foods.find((f) => !f.priceUnknown && Math.round(Number(f.estimatedJpy || 0) / travelerCount) <= criteria.maxPerPersonJpy)
          : null) ||
        foods[0] ||
        null;
      const topSight = sights[0] || null;
      const firstTarget = topFood || topSight;
      if (!firstTarget) continue;
      best = {
        zone: z,
        zoneLabel: zoneLabels[z] || z,
        distanceMeters,
        distanceLabel: formatDistanceLabel(distanceMeters),
        topFood,
        topSight,
        foodCount: foods.length,
        sightCount: sights.length,
        mapUrl: buildGoogleMapsUrl(firstTarget.mapQuery || firstTarget.name, userCoords),
      };
    }
  }
  return best;
}

export function isFoodStampSpot(spot) {
  return Boolean(spot && (spot.isFoodSpot || spot.category === '먹방'));
}

function inferFoodStampMeta(spot) {
  const text = `${spot?.name || ''} ${spot?.signature || ''}`;
  if (/타코야키|와나카|쿠쿠루|아카오니/i.test(text)) return { icon: '🐙', tag: '타코야키' };
  if (/오코노미야키|야키소바|아지노야|치보|미즈노/i.test(text)) return { icon: '🥞', tag: '오코노미야키' };
  if (/규카츠|돈카츠|미소카츠|모토무라/i.test(text)) return { icon: '🥩', tag: '규카츠' };
  if (/야키니쿠|와규|잇토|리키마루|징기스칸/i.test(text)) return { icon: '🔥', tag: '야키니쿠' };
  if (/라멘|이치란|츠케멘|우동|소바/i.test(text)) return { icon: '🍜', tag: '라멘·면' };
  if (/스시|초밥|카이센동|해산물|시장|구로몬|키즈|쓰키지/i.test(text)) return { icon: '🍣', tag: '해산물·시장' };
  if (/치즈케이크|리쿠로|디저트|카페|커피|토스트|말차/i.test(text)) return { icon: '🍰', tag: '디저트·카페' };
  if (/호라이|부타만|만두|교자|모츠나베|테바사키|이자카야|야키토리/i.test(text)) return { icon: '🥟', tag: '로컬 먹방' };
  return { icon: '🍽️', tag: '맛집' };
}

export function toggleFoodStamp(state, spotId) {
  const cleanId = typeof spotId === 'string' ? spotId.trim() : '';
  if (!cleanId) return state;
  const isSpotDone = Array.isArray(state?.completedSpotIds) && state.completedSpotIds.includes(cleanId);
  const prevMap =
    state?.foodStamps && typeof state.foodStamps === 'object' && !Array.isArray(state.foodStamps)
      ? state.foodStamps
      : {};
  const currentlyStamped = prevMap[cleanId] === true ? true : prevMap[cleanId] === false ? false : isSpotDone;
  const nextMap = { ...prevMap };
  if (currentlyStamped) {
    if (isSpotDone) nextMap[cleanId] = false;
    else delete nextMap[cleanId];
  } else {
    if (isSpotDone) delete nextMap[cleanId];
    else nextMap[cleanId] = true;
  }
  return {
    ...state,
    foodStamps: nextMap,
  };
}

/** 먹거리 도장깨기 스팟에 현장 사진 메타데이터를 저장하고 미체크 시 도장도 함께 찍는다. */
export function setFoodStampPhotoMeta(state, spotId, meta = {}) {
  const cleanId = typeof spotId === 'string' ? spotId.trim() : '';
  if (!cleanId) return state;
  const prevPhotos = sanitizeFoodStampPhotos(state?.foodStampPhotos);
  const nextEntry = sanitizeFoodStampPhotos({ [cleanId]: meta })[cleanId];
  if (!nextEntry) return state;

  const isSpotDone = Array.isArray(state?.completedSpotIds) && state.completedSpotIds.includes(cleanId);
  const prevStamps = sanitizeFoodStamps(state?.foodStamps);
  const currentlyStamped =
    prevStamps[cleanId] === true ? true : prevStamps[cleanId] === false ? false : isSpotDone;
  const nextStamps = { ...prevStamps };
  if (!currentlyStamped) {
    if (isSpotDone) delete nextStamps[cleanId];
    else nextStamps[cleanId] = true;
  }

  return {
    ...state,
    foodStamps: nextStamps,
    foodStampPhotos: {
      ...prevPhotos,
      [cleanId]: nextEntry,
    },
  };
}

/** 먹거리 도장깨기 스팟의 현장 사진 메타데이터를 삭제한다. */
export function clearFoodStampPhotoMeta(state, spotId) {
  const cleanId = typeof spotId === 'string' ? spotId.trim() : '';
  if (!cleanId) return state;
  const prevPhotos = sanitizeFoodStampPhotos(state?.foodStampPhotos);
  if (!prevPhotos[cleanId]) return state;
  const nextPhotos = { ...prevPhotos };
  delete nextPhotos[cleanId];
  return {
    ...state,
    foodStampPhotos: nextPhotos,
  };
}

export function buildFoodStampRally(tripData, state) {
  const safeData = tripData || {};
  const days = Array.isArray(safeData.days) ? safeData.days : [];
  const stampMap =
    state?.foodStamps && typeof state.foodStamps === 'object' && !Array.isArray(state.foodStamps)
      ? state.foodStamps
      : {};
  const photoMap = sanitizeFoodStampPhotos(state?.foodStampPhotos);
  const stamps = [];

  for (const day of days) {
    const evalDay = evaluateDaySchedule(day, state, safeData);
    for (const r of evalDay.spots || []) {
      if (!isFoodStampSpot(r) || r.skipped) continue;
      const manualVal = stampMap[r.id];
      const spotCompleted = Boolean(r.completed);
      const stamped = manualVal === true ? true : manualVal === false ? false : spotCompleted;
      const autoLinked = Boolean(stamped && spotCompleted && manualVal !== false);
      const stampSource = !stamped ? 'none' : autoLinked ? 'spot-auto' : 'manual';
      const visitedTime =
        r.hasActualCompletedAt && Number.isFinite(r.completedAtMin)
          ? formatMinutesToTime(r.completedAtMin)
          : r.effectiveTime || '';
      const meta = inferFoodStampMeta(r);
      const photoMeta = photoMap[r.id] || null;
      stamps.push({
        id: r.id,
        spotId: r.id,
        dayId: day.id,
        dayShortLabel: day.shortLabel || day.id,
        name: r.name,
        signature: r.signature || '',
        area: r.area || '',
        time: r.effectiveTime || r.time || '',
        visitedTime,
        hasActualCompletedAt: Boolean(r.hasActualCompletedAt),
        icon: meta.icon,
        tag: meta.tag,
        spotCompleted,
        stamped,
        autoLinked,
        stampSource,
        photoMeta,
        hasPhoto: Boolean(photoMeta),
      });
    }
  }

  const totalCount = stamps.length;
  const completedCount = stamps.filter((s) => s.stamped).length;
  const photoCount = stamps.filter((s) => s.hasPhoto).length;
  const autoLinkedCount = stamps.filter((s) => s.autoLinked).length;
  const manualCount = stamps.filter((s) => s.stampSource === 'manual').length;
  const remainingCount = Math.max(0, totalCount - completedCount);
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isAllComplete = totalCount > 0 && completedCount === totalCount;

  return {
    stamps,
    totalCount,
    completedCount,
    photoCount,
    autoLinkedCount,
    manualCount,
    remainingCount,
    percent,
    isAllComplete,
  };
}

/** 완료 스팟의 별점·1줄 소감·현장 사진을 1~3일차 시간순 앨범으로 묶어 반환한다. */
export function buildMiniPhotoDiary(tripData, state) {
  const safeData = tripData || {};
  const rawDays = Array.isArray(safeData.days) ? safeData.days : [];
  const photoMap = sanitizeFoodStampPhotos(state?.foodStampPhotos);

  const days = [];
  let totalEntries = 0;
  let totalCompleted = 0;
  let totalPhotos = 0;
  let ratedCount = 0;
  let ratingSum = 0;
  let commentCount = 0;

  for (const day of rawDays) {
    const evalDay = evaluateDaySchedule(day, state, safeData);
    const spots = Array.isArray(evalDay?.spots) ? evalDay.spots : [];
    const entries = [];

    for (const r of spots) {
      if (!r || r.skipped) continue;
      const photoMeta = photoMap[r.id] || null;
      const hasPhoto = Boolean(photoMeta);
      const rating = Number(r.reviewRating || 0);
      const comment = typeof r.reviewComment === 'string' ? r.reviewComment.trim() : '';
      const completed = Boolean(r.completed);
      if (!completed && !hasPhoto && rating <= 0 && !comment) continue;

      const sortMinutes = Number.isFinite(r.completedAtMin)
        ? Number(r.completedAtMin)
        : Number.isFinite(r.effectiveMin)
          ? Number(r.effectiveMin)
          : 9999;
      const timeLabel =
        r.hasActualCompletedAt && Number.isFinite(r.completedAtMin)
          ? formatMinutesToTime(r.completedAtMin)
          : r.effectiveTime || r.time || '';

      entries.push({
        spotId: r.id,
        dayId: day.id,
        dayShortLabel: day.shortLabel || day.id,
        dayDateLabel: day.dateLabel || '',
        name: r.name,
        area: r.area || '',
        timeLabel,
        completed,
        rating,
        comment,
        hasPhoto,
        photoMeta,
        sortMinutes,
      });

      totalEntries += 1;
      if (completed) totalCompleted += 1;
      if (hasPhoto) totalPhotos += 1;
      if (rating > 0) {
        ratedCount += 1;
        ratingSum += rating;
      }
      if (comment) commentCount += 1;
    }

    entries.sort((a, b) => a.sortMinutes - b.sortMinutes);
    days.push({
      dayId: day.id,
      shortLabel: day.shortLabel || day.id,
      dateLabel: day.dateLabel || '',
      title: day.title || '',
      entries,
      entryCount: entries.length,
      photoCount: entries.filter((e) => e.hasPhoto).length,
    });
  }

  return {
    days,
    totalEntries,
    totalCompleted,
    totalPhotos,
    ratedCount,
    avgRating: ratedCount > 0 ? Number((ratingSum / ratedCount).toFixed(1)) : 0,
    commentCount,
  };
}

export function buildTripSummaryReport(state, tripData, { now = Date.now() } = {}) {
  const safeData = tripData || {};
  const summary = computeSummary(safeData, state);
  const dest = resolveTripDestination(state);
  const periodLabel = hasConfiguredTripPeriod(state)
    ? formatHeaderPeriodLabel(state.tripPeriod)
    : '여행 기간 미설정';

  const days = Array.isArray(safeData.days) ? safeData.days : [];
  const visitedEntries = [];

  for (const day of days) {
    const evalDay = evaluateDaySchedule(day, state, safeData);
    for (const r of evalDay.spots || []) {
      const isFood = isFoodStampSpot(r);
      if (r.completed) {
        const visitedTime =
          r.hasActualCompletedAt && Number.isFinite(r.completedAtMin)
            ? formatMinutesToTime(r.completedAtMin)
            : r.effectiveTime || '';
        const review = sanitizeSpotReviewEntry(state?.spotReviews?.[r.id]);
        const entry = {
          dayId: day.id,
          dayShortLabel: day.shortLabel || day.id,
          spotId: r.id,
          name: r.name,
          area: r.area || '',
          visitedTime,
          hasActualCompletedAt: Boolean(r.hasActualCompletedAt),
          isFood,
          rating: review?.rating || 0,
          comment: review?.comment || '',
        };
        visitedEntries.push(entry);
      }
    }
  }

  const ratedEntries = visitedEntries.filter((item) => item.rating > 0);
  const ratedCount = ratedEntries.length;
  const averageRating =
    ratedCount > 0
      ? Math.round((ratedEntries.reduce((sum, item) => sum + item.rating, 0) / ratedCount) * 10) / 10
      : null;

  const foodRally = buildFoodStampRally(safeData, state);
  const foodTotalCount = foodRally.totalCount;
  const foodVisitedEntries = foodRally.stamps
    .filter((st) => st.stamped)
    .map((st) => ({
      dayId: st.dayId,
      dayShortLabel: st.dayShortLabel,
      spotId: st.spotId,
      name: st.name,
      area: st.area,
      visitedTime: st.visitedTime,
      hasActualCompletedAt: st.hasActualCompletedAt,
      isFood: true,
      autoLinked: st.autoLinked,
      stampSource: st.stampSource,
    }));

  const fmtJpy = (n) => `¥${Math.round(Number(n || 0)).toLocaleString('ko-KR')}`;
  const fmtKrw = (n) => `${Math.round(Number(n || 0)).toLocaleString('ko-KR')}원`;
  const localSpentJpy = Number(summary.spotSpentJpy || 0) + Number(summary.extraSpentJpy || 0);

  const lines = [
    `✈️ ${dest.cityLabel} 여행 요약 리포트 (${periodLabel} · ${summary.travelerCount}명)`,
    `📍 일정 진행: ${summary.completedCount}/${summary.totalSpots} (${summary.progressPercent}%)`,
    ...(ratedCount > 0 ? [`⭐ 평균 만족도: ${averageRating}/5 (${ratedCount}곳 평가)`] : []),
    `🍽️ 먹거리 도장깨기: ${foodVisitedEntries.length}/${foodTotalCount}곳 완료`,
    `💰 총 지출: ${fmtJpy(summary.totalSpentJpy)} (약 ${fmtKrw(summary.totalSpentKrw)}) · 1인 ${fmtJpy(summary.perPerson.spentJpy)} (${fmtKrw(summary.perPerson.spentKrw)})`,
    `   └ 현지 사용 ${fmtJpy(localSpentJpy)}${summary.flightCostKrw > 0 ? ` · 항공 ${fmtKrw(summary.flightCostKrw)}` : ''}${summary.accommodationCostKrw > 0 ? ` · 숙소 ${fmtKrw(summary.accommodationCostKrw)}` : ''}`,
    '',
    '✅ 완료된 일정',
  ];

  if (visitedEntries.length > 0) {
    for (const item of visitedEntries) {
      const timeTag = item.visitedTime
        ? `${item.dayShortLabel} ${item.visitedTime}${item.hasActualCompletedAt ? ' 실제 방문' : ''}`
        : item.dayShortLabel;
      const starBadge =
        item.rating > 0 ? ` · ${'★'.repeat(item.rating)}${'☆'.repeat(5 - item.rating)} (${item.rating}/5)` : '';
      lines.push(`- [${timeTag}] ${item.name}${item.area ? ` (${item.area})` : ''}${starBadge}`);
      if (item.comment) {
        lines.push(`   └ 한 줄 후기: ${item.comment}`);
      }
    }
  } else {
    lines.push('- 아직 완료 체크한 일정이 없습니다.');
  }

  lines.push('');
  lines.push(`🍜 먹거리 도장깨기 (${foodVisitedEntries.length}/${foodTotalCount}곳)`);
  if (foodVisitedEntries.length > 0) {
    lines.push(foodVisitedEntries.map((f) => `✓ ${f.name}`).join(' · '));
  } else {
    lines.push('- 아직 완료한 먹거리 스팟이 없습니다.');
  }

  const generatedDate = new Date(now);
  if (!Number.isNaN(generatedDate.getTime())) {
    const jst = getJstTimeParts(generatedDate.getTime());
    lines.push('');
    lines.push(`작성 시각 ${jst.hhmm}`);
  }

  return {
    text: lines.join('\n'),
    completedCount: summary.completedCount,
    totalSpots: summary.totalSpots,
    progressPercent: summary.progressPercent,
    ratedCount,
    averageRating,
    foodCompletedCount: foodVisitedEntries.length,
    foodTotalCount,
    foodStampRally: foodRally,
    totalSpentJpy: summary.totalSpentJpy,
    totalSpentKrw: summary.totalSpentKrw,
    perPersonSpentJpy: summary.perPerson.spentJpy,
    perPersonSpentKrw: summary.perPerson.spentKrw,
    visitedEntries,
    foodVisitedEntries,
  };
}

// =========================================================================
// 순수 JS ISO/IEC 18004 QR 코드 생성기 (ECC-L, Version 1~10) & 카톡 초대 문구
// =========================================================================
const QR_GF_EXP = new Uint8Array(512);
const QR_GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    QR_GF_EXP[i] = x;
    QR_GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) {
    QR_GF_EXP[i] = QR_GF_EXP[i - 255];
  }
})();

function qrGfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return QR_GF_EXP[QR_GF_LOG[a] + QR_GF_LOG[b]];
}

function qrRsEncode(dataBlock, ecCount) {
  let gen = [1];
  for (let i = 0; i < ecCount; i += 1) {
    const next = new Array(gen.length + 1).fill(0);
    const factor = QR_GF_EXP[i];
    for (let j = 0; j < gen.length; j += 1) {
      next[j] ^= gen[j];
      next[j + 1] ^= qrGfMul(gen[j], factor);
    }
    gen = next;
  }
  const msg = new Uint8Array(dataBlock.length + ecCount);
  msg.set(dataBlock);
  for (let i = 0; i < dataBlock.length; i += 1) {
    const coef = msg[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j += 1) {
        msg[i + j] ^= qrGfMul(gen[j], coef);
      }
    }
  }
  return msg.slice(dataBlock.length);
}

const QR_VERSION_SPECS_L = [
  null,
  { version: 1, maxBytes: 17, totalData: 19, ecPerBlock: 7, blocks: [[1, 19]], align: [] },
  { version: 2, maxBytes: 32, totalData: 34, ecPerBlock: 10, blocks: [[1, 34]], align: [6, 18] },
  { version: 3, maxBytes: 53, totalData: 55, ecPerBlock: 15, blocks: [[1, 55]], align: [6, 22] },
  { version: 4, maxBytes: 78, totalData: 80, ecPerBlock: 20, blocks: [[1, 80]], align: [6, 26] },
  { version: 5, maxBytes: 106, totalData: 108, ecPerBlock: 26, blocks: [[1, 108]], align: [6, 30] },
  { version: 6, maxBytes: 134, totalData: 136, ecPerBlock: 18, blocks: [[2, 68]], align: [6, 34] },
  { version: 7, maxBytes: 154, totalData: 156, ecPerBlock: 20, blocks: [[2, 78]], align: [6, 22, 38] },
  { version: 8, maxBytes: 192, totalData: 194, ecPerBlock: 24, blocks: [[2, 97]], align: [6, 24, 42] },
  { version: 9, maxBytes: 230, totalData: 232, ecPerBlock: 30, blocks: [[2, 116]], align: [6, 26, 46] },
  { version: 10, maxBytes: 271, totalData: 274, ecPerBlock: 18, blocks: [[2, 68], [2, 69]], align: [6, 28, 50] },
];

export function generateQrMatrix(text) {
  const rawStr = String(text || '');
  let bytes = new TextEncoder().encode(rawStr);
  if (bytes.length > 271) {
    bytes = bytes.slice(0, 271);
  }
  const spec = QR_VERSION_SPECS_L.find((s) => s && bytes.length <= s.maxBytes) || QR_VERSION_SPECS_L[10];
  const { version, totalData, ecPerBlock, blocks, align } = spec;
  const size = version * 4 + 17;

  // 1) 비트 스트림 (Byte mode 0100)
  const bitBuf = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i -= 1) {
      bitBuf.push((val >>> i) & 1);
    }
  };
  pushBits(0b0100, 4);
  pushBits(bytes.length, version >= 10 ? 16 : 8);
  for (const b of bytes) {
    pushBits(b, 8);
  }
  const totalDataBits = totalData * 8;
  const termLen = Math.min(4, totalDataBits - bitBuf.length);
  pushBits(0, termLen);
  while (bitBuf.length % 8 !== 0) {
    bitBuf.push(0);
  }
  let padToggle = 0;
  while (bitBuf.length < totalDataBits) {
    pushBits(padToggle === 0 ? 0xec : 0x11, 8);
    padToggle ^= 1;
  }

  const dataCw = new Uint8Array(totalData);
  for (let i = 0; i < totalData; i += 1) {
    let v = 0;
    for (let b = 0; b < 8; b += 1) {
      v = (v << 1) | bitBuf[i * 8 + b];
    }
    dataCw[i] = v;
  }

  // 2) 블록 분할 + Reed-Solomon ECC + 인터리브
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (const [count, len] of blocks) {
    for (let c = 0; c < count; c += 1) {
      const blk = dataCw.slice(offset, offset + len);
      offset += len;
      dataBlocks.push(blk);
      ecBlocks.push(qrRsEncode(blk, ecPerBlock));
    }
  }
  const interleaved = [];
  const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxDataLen; i += 1) {
    for (const blk of dataBlocks) {
      if (i < blk.length) interleaved.push(blk[i]);
    }
  }
  for (let i = 0; i < ecPerBlock; i += 1) {
    for (const ec of ecBlocks) {
      interleaved.push(ec[i]);
    }
  }

  // 3) 기능 패턴 배치
  const modules = Array.from({ length: size }, () => Array(size).fill(false));
  const isFunction = Array.from({ length: size }, () => Array(size).fill(false));
  const setFn = (r, c, dark) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    modules[r][c] = Boolean(dark);
    isFunction[r][c] = true;
  };
  const drawFinder = (topR, leftC) => {
    for (let dr = -1; dr <= 7; dr += 1) {
      for (let dc = -1; dc <= 7; dc += 1) {
        const rr = topR + dr;
        const cc = leftC + dc;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
        setFn(rr, cc, dist !== 2 && dist !== 4);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i += 1) {
    setFn(6, i, i % 2 === 0);
    setFn(i, 6, i % 2 === 0);
  }

  for (const r of align) {
    for (const c of align) {
      if (isFunction[r][c]) continue;
      for (let dr = -2; dr <= 2; dr += 1) {
        for (let dc = -2; dc <= 2; dc += 1) {
          setFn(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
        }
      }
    }
  }

  // 포맷 정보 영역 예약 + Dark module
  for (let i = 0; i <= 8; i += 1) {
    if (i !== 6) {
      isFunction[8][i] = true;
      isFunction[i][8] = true;
    }
  }
  for (let i = size - 8; i < size; i += 1) {
    isFunction[8][i] = true;
    isFunction[i][8] = true;
  }
  setFn(size - 8, 8, true);

  // V7+ 버전 정보
  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i += 1) {
      rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    }
    const verBits = (version << 12) | rem;
    for (let i = 0; i < 18; i += 1) {
      const bit = ((verBits >>> i) & 1) !== 0;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFn(b, a, bit);
      setFn(a, b, bit);
    }
  }

  // 4) 데이터 비트 지그재그 배치
  const totalBits = interleaved.length * 8;
  let bitIdx = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert += 1) {
      const upward = ((right + 1) & 2) === 0;
      const r = upward ? size - 1 - vert : vert;
      for (let j = 0; j < 2; j += 1) {
        const c = right - j;
        if (!isFunction[r][c]) {
          let dark = false;
          if (bitIdx < totalBits) {
            const byteVal = interleaved[bitIdx >>> 3];
            dark = ((byteVal >>> (7 - (bitIdx & 7))) & 1) !== 0;
            bitIdx += 1;
          }
          modules[r][c] = dark;
        }
      }
    }
  }

  // 5) 마스크 평가 & 포맷 정보 기록
  const applyFormat = (grid, maskId) => {
    const data = (1 << 3) | maskId; // ECC-L = 01
    let rem = data;
    for (let i = 0; i < 10; i += 1) {
      rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    }
    const fmt = ((data << 10) | rem) ^ 0x5412;
    for (let i = 0; i <= 5; i += 1) grid[8][i] = ((fmt >>> i) & 1) !== 0;
    grid[8][7] = ((fmt >>> 6) & 1) !== 0;
    grid[8][8] = ((fmt >>> 7) & 1) !== 0;
    grid[7][8] = ((fmt >>> 8) & 1) !== 0;
    for (let i = 9; i < 15; i += 1) grid[14 - i][8] = ((fmt >>> i) & 1) !== 0;

    for (let i = 0; i < 7; i += 1) grid[size - 1 - i][8] = ((fmt >>> i) & 1) !== 0;
    for (let i = 7; i < 15; i += 1) grid[8][size - 15 + i] = ((fmt >>> i) & 1) !== 0;
    grid[size - 8][8] = true;
  };

  const maskInvert = (maskId, r, c) => {
    switch (maskId) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
      case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
      case 7: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
      default: return false;
    }
  };

  const scorePenalty = (grid) => {
    let penalty = 0;
    for (let r = 0; r < size; r += 1) {
      let runColor = grid[r][0];
      let runLen = 1;
      for (let c = 1; c < size; c += 1) {
        if (grid[r][c] === runColor) {
          runLen += 1;
          if (runLen === 5) penalty += 3;
          else if (runLen > 5) penalty += 1;
        } else {
          runColor = grid[r][c];
          runLen = 1;
        }
      }
    }
    for (let c = 0; c < size; c += 1) {
      let runColor = grid[0][c];
      let runLen = 1;
      for (let r = 1; r < size; r += 1) {
        if (grid[r][c] === runColor) {
          runLen += 1;
          if (runLen === 5) penalty += 3;
          else if (runLen > 5) penalty += 1;
        } else {
          runColor = grid[r][c];
          runLen = 1;
        }
      }
    }
    for (let r = 0; r < size - 1; r += 1) {
      for (let c = 0; c < size - 1; c += 1) {
        const v = grid[r][c];
        if (grid[r][c + 1] === v && grid[r + 1][c] === v && grid[r + 1][c + 1] === v) {
          penalty += 3;
        }
      }
    }
    let darkCount = 0;
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (grid[r][c]) darkCount += 1;
      }
    }
    const pct = (darkCount * 100) / (size * size);
    penalty += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return penalty;
  };

  let bestMask = 0;
  let bestPenalty = Infinity;
  let bestGrid = null;
  for (let m = 0; m < 8; m += 1) {
    const candidate = modules.map((row, r) =>
      row.map((val, c) => (!isFunction[r][c] && maskInvert(m, r, c) ? !val : val)),
    );
    applyFormat(candidate, m);
    const p = scorePenalty(candidate);
    if (p < bestPenalty) {
      bestPenalty = p;
      bestMask = m;
      bestGrid = candidate;
    }
  }

  return {
    version,
    size,
    mask: bestMask,
    modules: bestGrid || modules,
  };
}

export function renderQrCodeSvg(text, { label = '동기화 방 QR 코드', quietZone = 4 } = {}) {
  const { size, modules } = generateQrMatrix(text);
  const q = Math.max(2, Math.round(Number(quietZone) || 4));
  const total = size + q * 2;
  const cmds = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (modules[r][c]) {
        cmds.push(`M${c + q} ${r + q}h1v1h-1z`);
      }
    }
  }
  return `<svg class="sync-qr-svg" viewBox="0 0 ${total} ${total}" width="100%" height="100%" shape-rendering="crispEdges" role="img" aria-label="${escapeHtml(label)}"><rect width="${total}" height="${total}" fill="#ffffff"/><path d="${cmds.join('')}" fill="#181a2a"/></svg>`;
}

export function buildSyncKakaoInviteText({ roomCode = '', shareUrl = '', state = null, tripData = null } = {}) {
  const dest = resolveTripDestination(state || {});
  const periodLabel = state && hasConfiguredTripPeriod(state)
    ? formatHeaderPeriodLabel(state.tripPeriod)
    : '2박 3일';
  const count = clampTravelerCount(state?.settings?.travelerCount, clampTravelerCount(tripData?.meta?.travelerCount, 3));
  const roomShort = String(roomCode || '').trim().slice(-6).toUpperCase() || 'SYNC';
  return [
    `✈️ [${dest.cityLabel} 여행 가이드] 동행자 ${count}명 실시간 동기화 초대`,
    `📅 일정: ${periodLabel} · 방 코드 ${roomShort}`,
    '아래 링크를 열거나 화면 QR 코드를 스캔하면 일정·체크·지출이 자동으로 맞춰집니다.',
    shareUrl,
  ]
    .filter(Boolean)
    .join('\n');
}

// =========================================================================
// 오프라인 수정 대기 큐(체크·지출·메모) & 네트워크 복귀(online) 재시도 동기화
// =========================================================================
export const OFFLINE_SYNC_QUEUE_STORAGE_KEY = 'osaka-trip-mate-offline-sync-queue-v1';

function isPersonalChecklistItemId(id = '', tripData = null) {
  const clean = String(id || '').trim();
  if (!clean) return false;
  if (/^(pre|in|personal)-/.test(clean)) return true;
  if (tripData) {
    return getPersonalChecklistIdSet(tripData).has(clean);
  }
  return false;
}

export function classifyOfflineSyncChanges(prevState, nextState, tripData = null) {
  const categories = [];
  const prev = prevState && typeof prevState === 'object' ? prevState : {};
  const next = nextState && typeof nextState === 'object' ? nextState : {};
  const diffJson = (a, b) => stableSyncStringify(a ?? null) !== stableSyncStringify(b ?? null);

  const sharedPrevChecked = Array.isArray(prev.checkedItems)
    ? prev.checkedItems.filter((id) => !isPersonalChecklistItemId(id, tripData)).sort()
    : [];
  const sharedNextChecked = Array.isArray(next.checkedItems)
    ? next.checkedItems.filter((id) => !isPersonalChecklistItemId(id, tripData)).sort()
    : [];
  const sharedPrevSkippedChecklist = Array.isArray(prev.skippedChecklistItems)
    ? prev.skippedChecklistItems.filter((id) => !isPersonalChecklistItemId(id, tripData)).sort()
    : [];
  const sharedNextSkippedChecklist = Array.isArray(next.skippedChecklistItems)
    ? next.skippedChecklistItems.filter((id) => !isPersonalChecklistItemId(id, tripData)).sort()
    : [];

  if (
    diffJson(prev.completedSpotIds, next.completedSpotIds) ||
    diffJson(prev.skippedSpotIds, next.skippedSpotIds) ||
    diffJson(prev.spotCompletedAt, next.spotCompletedAt) ||
    diffJson(prev.foodStamps, next.foodStamps) ||
    diffJson(prev.spotVotes, next.spotVotes) ||
    diffJson(prev.companionStatusPings, next.companionStatusPings) ||
    diffJson(prev.companionMeetup, next.companionMeetup) ||
    diffJson(sharedPrevChecked, sharedNextChecked) ||
    diffJson(sharedPrevSkippedChecklist, sharedNextSkippedChecklist)
  ) {
    categories.push('check');
  }

  if (
    diffJson(prev.spotExpenses, next.spotExpenses) ||
    diffJson(prev.extraExpenses, next.extraExpenses) ||
    diffJson(prev.settledTransferKeys, next.settledTransferKeys) ||
    diffJson(prev.settings, next.settings)
  ) {
    categories.push('expense');
  }

  if (
    diffJson(prev.spotNotes, next.spotNotes) ||
    diffJson(prev.spotReviews, next.spotReviews) ||
    diffJson(prev.lockerMemos, next.lockerMemos) ||
    diffJson(prev.shoppingItems, next.shoppingItems) ||
    diffJson(prev.customSpotOverrides, next.customSpotOverrides) ||
    diffJson(prev.customAddedSpots, next.customAddedSpots)
  ) {
    categories.push('note');
  }

  if (categories.length === 0) {
    const prevForShared = { ...prev, checkedItems: sharedPrevChecked, skippedChecklistItems: sharedPrevSkippedChecklist };
    const nextForShared = { ...next, checkedItems: sharedNextChecked, skippedChecklistItems: sharedNextSkippedChecklist };
    if (hasSharedSyncChanges(prevForShared, nextForShared, tripData)) {
      categories.push('schedule');
    }
  }

  return categories;
}

export function mergeOfflineQueuedChangesIntoRemote(remoteState, queuedLocalState, categories = [], tripData = null) {
  const remote = normalizeState(remoteState || {}, tripData);
  const local = normalizeState(queuedLocalState || {}, tripData);
  const cats = new Set(Array.isArray(categories) && categories.length > 0 ? categories : ['check', 'expense', 'note', 'schedule']);

  const merged = { ...remote };
  const mergeById = (remoteArr = [], localArr = []) => {
    const map = new Map();
    for (const item of remoteArr) {
      if (item && item.id) map.set(item.id, item);
    }
    for (const item of localArr) {
      if (item && item.id) map.set(item.id, item);
    }
    return Array.from(map.values());
  };

  if (cats.has('check')) {
    const completedSet = new Set([...(remote.completedSpotIds || []), ...(local.completedSpotIds || [])]);
    const skippedSet = new Set([...(remote.skippedSpotIds || []), ...(local.skippedSpotIds || [])]);
    for (const id of completedSet) skippedSet.delete(id);
    const sharedChecked = new Set([
      ...(remote.checkedItems || []).filter((id) => !isPersonalChecklistItemId(id, tripData)),
      ...(local.checkedItems || []).filter((id) => !isPersonalChecklistItemId(id, tripData)),
    ]);
    const sharedSkippedChecklist = new Set([
      ...(remote.skippedChecklistItems || []).filter((id) => !isPersonalChecklistItemId(id, tripData)),
      ...(local.skippedChecklistItems || []).filter((id) => !isPersonalChecklistItemId(id, tripData)),
    ]);
    for (const id of sharedChecked) sharedSkippedChecklist.delete(id);
    merged.completedSpotIds = Array.from(completedSet);
    merged.skippedSpotIds = Array.from(skippedSet);
    merged.spotCompletedAt = { ...(remote.spotCompletedAt || {}), ...(local.spotCompletedAt || {}) };
    const mergedFoodStamps = { ...(remote.foodStamps || {}), ...(local.foodStamps || {}) };
    const remoteCompletedSet = new Set(remote.completedSpotIds || []);
    for (const id of local.completedSpotIds || []) {
      if (!remoteCompletedSet.has(id) && mergedFoodStamps[id] === false && local.foodStamps?.[id] !== false) {
        delete mergedFoodStamps[id];
      }
    }
    merged.foodStamps = mergedFoodStamps;
    merged.companionStatusPings = mergeCompanionStatusPings(local.companionStatusPings, remote.companionStatusPings);
    merged.companionMeetup = mergeCompanionMeetup(local.companionMeetup, remote.companionMeetup);
    merged.checkedItems = Array.from(sharedChecked);
    merged.skippedChecklistItems = Array.from(sharedSkippedChecklist);
  }

  if (cats.has('expense')) {
    merged.spotExpenses = { ...(remote.spotExpenses || {}), ...(local.spotExpenses || {}) };
    merged.extraExpenses = mergeById(remote.extraExpenses, local.extraExpenses);
    merged.settledTransferKeys = sanitizeSettledTransferKeys(local.settledTransferKeys);
    merged.settings = { ...(remote.settings || {}), ...(local.settings || {}) };
  }

  if (cats.has('note')) {
    merged.spotNotes = { ...(remote.spotNotes || {}), ...(local.spotNotes || {}) };
    merged.spotReviews = { ...(remote.spotReviews || {}), ...(local.spotReviews || {}) };
    merged.lockerMemos = mergeById(remote.lockerMemos, local.lockerMemos);
    merged.shoppingItems = mergeById(remote.shoppingItems, local.shoppingItems);
    merged.customSpotOverrides = { ...(remote.customSpotOverrides || {}), ...(local.customSpotOverrides || {}) };
    const nextCustom = { ...(remote.customAddedSpots || {}) };
    for (const [dayId, list] of Object.entries(local.customAddedSpots || {})) {
      nextCustom[dayId] = mergeById(nextCustom[dayId] || [], list || []);
    }
    merged.customAddedSpots = nextCustom;
  }

  if (cats.has('schedule')) {
    merged.transitSelections = { ...(remote.transitSelections || {}), ...(local.transitSelections || {}) };
    merged.planBSelections = { ...(remote.planBSelections || {}), ...(local.planBSelections || {}) };
    merged.spotDurations = { ...(remote.spotDurations || {}), ...(local.spotDurations || {}) };
    merged.spotVisitTimes = { ...(remote.spotVisitTimes || {}), ...(local.spotVisitTimes || {}) };
    merged.spotTimeOffsets = { ...(remote.spotTimeOffsets || {}), ...(local.spotTimeOffsets || {}) };
  }

  return normalizeState(merged, tripData);
}

export function createOfflineSyncQueue({
  storage = null,
  storageKey = OFFLINE_SYNC_QUEUE_STORAGE_KEY,
  maxEntries = 50,
} = {}) {
  let memoryMap = {};

  const readStore = () => {
    if (storage && typeof storage.getItem === 'function') {
      try {
        const raw = storage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            memoryMap = parsed;
            return parsed;
          }
        }
      } catch {
        // fallback to memoryMap
      }
    }
    return memoryMap;
  };

  const writeStore = (nextMap) => {
    memoryMap = nextMap;
    if (storage && typeof storage.setItem === 'function') {
      try {
        storage.setItem(storageKey, JSON.stringify(nextMap));
      } catch {
        // ignore storage quota / restriction
      }
    }
  };

  function getBucket(roomCode) {
    const cleanRoom = sanitizeSyncRoomCode(roomCode);
    if (!cleanRoom) return null;
    const all = readStore();
    return all[cleanRoom] || null;
  }

  function enqueue({ roomCode = '', categories = [], summary = '', state = null, tripData = null } = {}) {
    const cleanRoom = sanitizeSyncRoomCode(roomCode);
    if (!cleanRoom || !state) return { ok: false, reason: 'invalid-args', pendingCount: 0 };
    const all = { ...readStore() };
    const prevBucket = all[cleanRoom] && typeof all[cleanRoom] === 'object' ? all[cleanRoom] : { entries: [], attempts: 0, lastError: '' };
    const prevEntries = Array.isArray(prevBucket.entries) ? prevBucket.entries : [];
    const safeCats = Array.isArray(categories) && categories.length > 0 ? categories : ['schedule'];
    const nextEntry = {
      id: `oq-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      categories: safeCats,
      summary: String(summary || ''),
      createdAt: Date.now(),
    };
    const nextEntries = [...prevEntries, nextEntry].slice(-Math.max(1, Number(maxEntries) || 50));
    all[cleanRoom] = {
      entries: nextEntries,
      attempts: Number(prevBucket.attempts || 0),
      lastError: String(prevBucket.lastError || ''),
      updatedAt: Date.now(),
      latestState: stripSensitiveForSync(state, tripData),
    };
    writeStore(all);
    return { ok: true, pendingCount: nextEntries.length, summary: getSummary(cleanRoom) };
  }

  function getEntries(roomCode) {
    const bucket = getBucket(roomCode);
    return Array.isArray(bucket?.entries) ? [...bucket.entries] : [];
  }

  function getPendingCount(roomCode) {
    return getEntries(roomCode).length;
  }

  function getSummary(roomCode) {
    const bucket = getBucket(roomCode);
    const entries = Array.isArray(bucket?.entries) ? bucket.entries : [];
    let checkCount = 0;
    let expenseCount = 0;
    let noteCount = 0;
    let scheduleCount = 0;
    const catSet = new Set();
    for (const e of entries) {
      const cats = Array.isArray(e?.categories) ? e.categories : [];
      for (const c of cats) catSet.add(c);
      if (cats.includes('check')) checkCount += 1;
      if (cats.includes('expense')) expenseCount += 1;
      if (cats.includes('note')) noteCount += 1;
      if (cats.includes('schedule')) scheduleCount += 1;
    }
    return {
      totalCount: entries.length,
      checkCount,
      expenseCount,
      noteCount,
      scheduleCount,
      categories: Array.from(catSet),
      attempts: Number(bucket?.attempts || 0),
      lastError: String(bucket?.lastError || ''),
      latestState: bucket?.latestState || null,
    };
  }

  function clear(roomCode) {
    const cleanRoom = sanitizeSyncRoomCode(roomCode);
    if (!cleanRoom) return;
    const all = { ...readStore() };
    if (cleanRoom in all) {
      delete all[cleanRoom];
      writeStore(all);
    }
  }

  async function flush({
    roomCode = '',
    syncClient = null,
    tripData = null,
    getOnline = () => (typeof navigator === 'undefined' ? true : navigator.onLine !== false),
    maxRetries = 3,
    retryDelayMs = 0,
  } = {}) {
    const cleanRoom = sanitizeSyncRoomCode(roomCode);
    if (!cleanRoom) return { ok: false, reason: 'invalid-room', pendingCount: 0 };
    const bucket = getBucket(cleanRoom);
    const entries = Array.isArray(bucket?.entries) ? bucket.entries : [];
    if (entries.length === 0 || !bucket?.latestState) {
      return { ok: true, flushedCount: 0, pendingCount: 0 };
    }
    if (!getOnline()) {
      return { ok: false, reason: 'offline', pendingCount: entries.length };
    }
    if (!syncClient || typeof syncClient.push !== 'function') {
      return { ok: false, reason: 'no-client', pendingCount: entries.length };
    }
    const clientRoom =
      typeof syncClient.getStatusSnapshot === 'function'
        ? sanitizeSyncRoomCode(syncClient.getStatusSnapshot()?.roomCode || '')
        : '';
    if (clientRoom && clientRoom !== cleanRoom) {
      return { ok: false, reason: 'room-mismatch', pendingCount: entries.length };
    }

    const totalQueued = entries.length;
    const allCategories = getSummary(cleanRoom).categories;
    let stateToPush = bucket.latestState;
    const maxTry = Math.max(1, Number(maxRetries) || 1);

    for (let attempt = 1; attempt <= maxTry; attempt += 1) {
      const res = await syncClient.push(stateToPush, tripData);
      if (res?.ok) {
        clear(cleanRoom);
        return { ok: true, flushedCount: totalQueued, pendingCount: 0, rev: res.rev, attempts: attempt };
      }
      if (res?.reason === 'conflict' && res.remote?.state) {
        stateToPush = stripSensitiveForSync(
          mergeOfflineQueuedChangesIntoRemote(res.remote.state, stateToPush, allCategories, tripData),
          tripData,
        );
        const retryAfterMerge = await syncClient.push(stateToPush, tripData);
        if (retryAfterMerge?.ok) {
          clear(cleanRoom);
          return {
            ok: true,
            flushedCount: totalQueued,
            pendingCount: 0,
            rev: retryAfterMerge.rev,
            mergedConflict: true,
          };
        }
        if (retryAfterMerge?.reason === 'destroyed' || retryAfterMerge?.reason === 'invalid-room') {
          return { ok: false, reason: retryAfterMerge.reason, pendingCount: entries.length };
        }
      }
      if (
        res?.reason === 'offline' ||
        res?.reason === 'unsupported' ||
        res?.reason === 'destroyed' ||
        res?.reason === 'invalid-room'
      ) {
        return { ok: false, reason: res.reason, pendingCount: entries.length };
      }

      const all = { ...readStore() };
      if (all[cleanRoom]) {
        all[cleanRoom] = {
          ...all[cleanRoom],
          attempts: Number(all[cleanRoom].attempts || 0) + 1,
          lastError: String(res?.reason || 'push-failed'),
          latestState: stateToPush,
        };
        writeStore(all);
      }

      if (attempt < maxTry && retryDelayMs > 0) {
        await new Promise((r) => setTimeout(r, retryDelayMs));
      }
    }

    return { ok: false, reason: 'retry-exhausted', pendingCount: entries.length };
  }

  return {
    enqueue,
    getEntries,
    getPendingCount,
    getSummary,
    clear,
    flush,
  };
}

export function buildPhotoGalleryState(rawItems = [], initialIndex = 0) {
  const source = Array.isArray(rawItems) ? rawItems : [];
  const items = [];
  const seenKeys = new Map();
  let resolvedInitial = 0;

  for (let i = 0; i < source.length; i += 1) {
    const raw = source[i];
    if (!raw || typeof raw !== 'object') continue;
    const src = typeof raw.src === 'string' ? raw.src.trim() : '';
    if (!src) continue;
    const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : '여행 사진';
    const caption = typeof raw.caption === 'string' ? raw.caption.trim() : '';
    const fallbackSrc = typeof raw.fallbackSrc === 'string' ? raw.fallbackSrc.trim() : '';
    const key = `${src}|${title}`;

    let mappedIdx;
    if (seenKeys.has(key)) {
      mappedIdx = seenKeys.get(key);
    } else {
      mappedIdx = items.length;
      seenKeys.set(key, mappedIdx);
      items.push({ src, fallbackSrc, title, caption });
    }
    if (i === initialIndex) {
      resolvedInitial = mappedIdx;
    }
  }

  return {
    items,
    activeIndex: items.length > 0 ? Math.max(0, Math.min(items.length - 1, resolvedInitial)) : 0,
  };
}

export function stepPhotoGalleryIndex(currentIndex, step, totalLength) {
  const total = Math.floor(Number(totalLength || 0));
  if (total <= 0) return 0;
  const cur = Number.isFinite(Number(currentIndex)) ? Math.floor(Number(currentIndex)) : 0;
  const delta = Number.isFinite(Number(step)) ? Math.trunc(Number(step)) : 1;
  return (((cur + delta) % total) + total) % total;
}

export function resolveImageViewerSwipeStep(dx, dy, { thresholdPx = 40, ratio = 1.2 } = {}) {
  const x = Number(dx);
  const y = Number(dy);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return 0;
  if (Math.abs(x) >= thresholdPx && Math.abs(x) > Math.abs(y) * ratio) {
    return x < 0 ? 1 : -1;
  }
  return 0;
}

export function formatPhotoCounterLabel(currentIndex, totalLength) {
  const total = Math.floor(Number(totalLength || 0));
  if (total <= 0) return '';
  const cur = Number.isFinite(Number(currentIndex))
    ? Math.max(0, Math.min(total - 1, Math.floor(Number(currentIndex))))
    : 0;
  return `${cur + 1}/${total}`;
}

export const ROUTE_GAP_MOOD_OPTIONS = Object.freeze([
  { id: 'all', label: '전체', icon: '✨' },
  { id: 'snack', label: '간식·카페', icon: '🍡' },
  { id: 'meal', label: '끼니', icon: '🍽️' },
  { id: 'drink', label: '술·야식', icon: '🍺' },
]);

const ROUTE_GAP_MOOD_META = Object.freeze({
  snack: { label: '간식·카페', icon: '🍡' },
  meal: { label: '끼니', icon: '🍽️' },
  drink: { label: '술·야식', icon: '🍺' },
});

export function classifyFoodStopMood(foodItem) {
  const cat = String(foodItem?.foodCategory || '').toLowerCase();
  const text = `${foodItem?.name || ''} ${foodItem?.signature || ''} ${foodItem?.tip || ''}`;

  const isSnack =
    cat === 'cafe' ||
    /타코야키|커피|카페|라떼|주스|핫케이크|산도|치즈케이크|디저트|간식|부타만/i.test(text);
  const isDrink =
    cat === 'izakaya' ||
    /이자카야|토리키조쿠|쿠시카츠|다루마|하이볼|생맥주|야키토리|네기야키/i.test(text);
  const isMeal =
    ['okonomi', 'ramen', 'meat', 'sushi', 'curry', 'asian'].includes(cat) ||
    /라멘|츠케멘|규카츠|돈카츠|스시|초밥|오코노미|야키소바|부타동|버거|스테이크|우동/i.test(text);

  let primaryMood = 'snack';
  if (cat === 'cafe' || (isSnack && !isMeal && !isDrink)) {
    primaryMood = 'snack';
  } else if (cat === 'izakaya') {
    primaryMood = 'drink';
  } else if (isMeal) {
    primaryMood = 'meal';
  }

  const moods = [];
  if (isSnack) moods.push('snack');
  if (isMeal) moods.push('meal');
  if (isDrink) moods.push('drink');
  if (!moods.includes(primaryMood)) {
    moods.unshift(primaryMood);
  }

  const meta = ROUTE_GAP_MOOD_META[primaryMood] || ROUTE_GAP_MOOD_META.snack;
  return {
    mood: primaryMood,
    moods,
    moodLabel: meta.label,
    moodIcon: meta.icon,
  };
}

function isFoodOpenAtMinute(foodItem, targetMin) {
  const min = Number(targetMin);
  if (!Number.isFinite(min)) return true;
  const bh = sanitizeBusinessHours(foodItem?.businessHours);
  if (!bh) return true;
  if (bh.is24Hours || bh.isAlwaysOpen) return true;
  const openMin = parseTimeToMinutes(bh.open || '');
  const closeMin = parseTimeToMinutes(bh.close || '');
  if (openMin === null || closeMin === null) return true;
  const adjustedClose = closeMin <= openMin ? closeMin + 1440 : closeMin;
  const adjustedTarget = min < openMin && adjustedClose > 1440 ? min + 1440 : min;
  if (adjustedTarget < openMin || adjustedTarget >= adjustedClose) return false;
  if (Array.isArray(bh.breaks)) {
    for (const br of bh.breaks) {
      const bStart = parseTimeToMinutes(br?.start || '');
      const bEnd = parseTimeToMinutes(br?.end || '');
      if (bStart !== null && bEnd !== null && adjustedTarget >= bStart && adjustedTarget < bEnd) {
        return false;
      }
    }
  }
  return true;
}

function formatRouteDistanceLabel(meters) {
  if (!Number.isFinite(meters)) return '인근';
  if (meters > LOCAL_DISTANCE_MAX_METERS) return PRE_TRIP_DISTANCE_NOTICE;
  if (meters < 1000) return `${Math.max(10, Math.round(meters / 10) * 10)}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

export function getRouteGapFoodRecommendations(
  tripData,
  state,
  dayId,
  { mood = 'all', limitPerGap = 4 } = {},
) {
  const safeData = tripData || {};
  const validMood = new Set(['all', 'snack', 'meal', 'drink']).has(mood) ? mood : 'all';
  const day = (Array.isArray(safeData.days) ? safeData.days : []).find((d) => d.id === dayId);
  const dest = resolveTripDestination(state);

  if (!day || !dest.isOsaka) {
    return {
      dayId: dayId || '',
      dayShortLabel: day?.shortLabel || dayId || '',
      mood: validMood,
      slots: [],
      appliedCount: 0,
      totalRecommendations: 0,
    };
  }

  const dayEval = evaluateDaySchedule(day, state, safeData);
  const allNonSkipped = (dayEval.spots || []).filter((s) => s && !s.skipped);
  const backboneSpots = allNonSkipped.filter((s) => !s.routeGapKey);
  const appliedByGapKey = new Map();
  for (const s of allNonSkipped) {
    if (s.routeGapKey) {
      appliedByGapKey.set(s.routeGapKey, s);
    }
  }

  const poolEntries = [];
  const rawPool = safeData.nearbyFoodPool || {};
  for (const [zoneKey, list] of Object.entries(rawPool)) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item || !item.id || !item.name) continue;
      poolEntries.push({
        ...item,
        zone: item.zone || zoneKey,
      });
    }
  }

  const rawSegments = [];
  for (let i = 0; i < backboneSpots.length - 1; i += 1) {
    const prev = backboneSpots[i];
    const next = backboneSpots[i + 1];
    if ((prev.zone === 'airport' && next.zone === 'airport') || next.id === 'd3-departure') {
      continue;
    }
    const zones = Array.from(
      new Set([prev.zone, next.zone].filter((z) => z && z !== 'airport' && z !== 'custom')),
    );
    if (zones.length === 0) continue;

    const prevStart = Number.isFinite(prev.effectiveMin)
      ? prev.effectiveMin
      : parseTimeToMinutes(prev.time) ?? 10 * 60;
    const prevEndMin = prevStart + Number(prev.durationMin || 45);
    const nextStartMin = Number.isFinite(next.effectiveMin)
      ? next.effectiveMin
      : parseTimeToMinutes(next.time) ?? prevEndMin + 30;
    const gapMin = Math.max(0, nextStartMin - prevEndMin);
    const suggestedTimeMin = Math.min(23 * 60 + 30, prevEndMin + Math.min(10, Math.floor(gapMin / 2)));

    let defaultMood = 'snack';
    if (suggestedTimeMin >= 20 * 60) {
      defaultMood = 'drink';
    } else if (prev.isFoodSpot || next.isFoodSpot) {
      defaultMood = 'snack';
    } else if (
      (suggestedTimeMin >= 11 * 60 && suggestedTimeMin < 14 * 60) ||
      (suggestedTimeMin >= 17 * 60 + 30 && suggestedTimeMin < 20 * 60)
    ) {
      defaultMood = 'meal';
    }

    const prevCoords = getSpotCoords(prev, safeData) || DEFAULT_ZONE_COORDS[prev.zone] || null;
    const nextCoords = getSpotCoords(next, safeData) || DEFAULT_ZONE_COORDS[next.zone] || null;
    const anchorCoords =
      prevCoords && nextCoords
        ? { lat: (prevCoords.lat + nextCoords.lat) / 2, lng: (prevCoords.lng + nextCoords.lng) / 2 }
        : prevCoords || nextCoords || DEFAULT_ZONE_COORDS[zones[0]] || null;

    rawSegments.push({
      gapKey: `${day.id}:${prev.id}->${next.id}`,
      afterSpotId: prev.id,
      fromName: prev.name,
      toName: next.name,
      isNightCap: false,
      label: `${prev.name} → ${next.name}`,
      zones,
      anchorCoords,
      suggestedTimeMin,
      suggestedTime: formatMinutesToTime(suggestedTimeMin),
      defaultMood,
    });
  }

  if (backboneSpots.length > 0) {
    const lastSpot = backboneSpots[backboneSpots.length - 1];
    const lastStart = Number.isFinite(lastSpot.effectiveMin)
      ? lastSpot.effectiveMin
      : parseTimeToMinutes(lastSpot.time) ?? 18 * 60;
    const lastEndMin = lastStart + Number(lastSpot.durationMin || 45);
    if (lastSpot.zone && lastSpot.zone !== 'airport' && lastSpot.zone !== 'custom' && lastEndMin >= 19 * 60) {
      const suggestedTimeMin = Math.min(23 * 60 + 30, lastEndMin + 10);
      const anchorCoords = getSpotCoords(lastSpot, safeData) || DEFAULT_ZONE_COORDS[lastSpot.zone] || null;
      rawSegments.push({
        gapKey: `${day.id}:${lastSpot.id}->night`,
        afterSpotId: lastSpot.id,
        fromName: lastSpot.name,
        toName: '저녁 마무리 · 술/야식',
        isNightCap: true,
        label: `${lastSpot.name} 이후 마무리 · 술/야식`,
        zones: [lastSpot.zone],
        anchorCoords,
        suggestedTimeMin,
        suggestedTime: formatMinutesToTime(suggestedTimeMin),
        defaultMood: 'drink',
      });
    }
  }

  const maxPerGap = Math.max(1, Math.min(8, Math.round(Number(limitPerGap || 4))));
  const slots = [];
  let appliedCount = 0;
  let totalRecommendations = 0;

  for (const seg of rawSegments) {
    const zoneSet = new Set(seg.zones);
    let zonePool = poolEntries.filter((f) => zoneSet.has(f.zone));
    if (zonePool.length < 3) {
      const seenIds = new Set(zonePool.map((f) => f.id));
      for (const fallbackItem of poolEntries) {
        if (
          !seenIds.has(fallbackItem.id) &&
          (fallbackItem.zone === 'dotonbori-namba' || fallbackItem.zone === 'shinsaibashi-horie')
        ) {
          seenIds.add(fallbackItem.id);
          zonePool.push(fallbackItem);
        }
      }
    }

    const appliedSpot = appliedByGapKey.get(seg.gapKey) || null;
    if (appliedSpot) appliedCount += 1;

    const candidates = [];
    const seenNames = new Set();
    for (const food of zonePool) {
      if (food.name === seg.fromName || food.name === seg.toName) continue;
      if (seenNames.has(food.name)) continue;
      const moodInfo = classifyFoodStopMood(food);
      if (validMood !== 'all' && !moodInfo.moods.includes(validMood)) continue;
      seenNames.add(food.name);

      const foodCoords = getSpotCoords(food, safeData) || DEFAULT_ZONE_COORDS[food.zone] || null;
      const distanceMeters =
        seg.anchorCoords && foodCoords
          ? Math.round(calculateDistanceMeters(seg.anchorCoords, foodCoords))
          : null;
      const isOpenAtTime = !food.hoursUnknown && isFoodOpenAtMinute(food, seg.suggestedTimeMin);
      const isMoodMatch =
        validMood === 'all' ? moodInfo.moods.includes(seg.defaultMood) : moodInfo.mood === validMood;

      candidates.push({
        id: food.id,
        name: food.name,
        area: food.area || '',
        zone: food.zone || '',
        foodCategory: food.foodCategory || '',
        signature: food.signature || '',
        walkHint: food.walkHint || '',
        tip: food.tip || '',
        estimatedJpy: Number(food.estimatedJpy || 0),
        priceUnknown: Boolean(food.priceUnknown),
        durationMin: Number(food.durationMin || (moodInfo.mood === 'snack' ? 35 : 55)),
        mapQuery: food.mapQuery || food.name,
        mapUrl: buildGoogleMapsUrl(food.mapQuery || food.name),
        businessHours: food.businessHours || null,
        holidayNote: food.holidayNote || '',
        media: food.media || null,
        mood: moodInfo.mood,
        moods: moodInfo.moods,
        moodLabel: moodInfo.moodLabel,
        moodIcon: moodInfo.moodIcon,
        distanceMeters,
        distanceLabel: formatRouteDistanceLabel(distanceMeters),
        isOpenAtTime,
        isMoodMatch,
        isApplied: Boolean(appliedSpot && appliedSpot.sourceRecoId === food.id),
      });
    }

    candidates.sort((a, b) => {
      if (a.isApplied !== b.isApplied) return a.isApplied ? -1 : 1;
      if (a.isOpenAtTime !== b.isOpenAtTime) return a.isOpenAtTime ? -1 : 1;
      if (a.isMoodMatch !== b.isMoodMatch) return a.isMoodMatch ? -1 : 1;
      const da = Number.isFinite(a.distanceMeters) ? a.distanceMeters : 99999;
      const db = Number.isFinite(b.distanceMeters) ? b.distanceMeters : 99999;
      return da - db;
    });

    const recommendations = candidates.slice(0, maxPerGap);
    if (recommendations.length === 0 && !appliedSpot) continue;
    totalRecommendations += recommendations.length;

    const defaultMeta = ROUTE_GAP_MOOD_META[seg.defaultMood] || ROUTE_GAP_MOOD_META.snack;
    slots.push({
      gapKey: seg.gapKey,
      gapSpotId: `rg-${day.id}-${seg.afterSpotId}`,
      afterSpotId: seg.afterSpotId,
      fromName: seg.fromName,
      toName: seg.toName,
      isNightCap: seg.isNightCap,
      label: seg.label,
      zones: seg.zones,
      suggestedTime: seg.suggestedTime,
      suggestedTimeMin: seg.suggestedTimeMin,
      defaultMood: seg.defaultMood,
      defaultMoodLabel: defaultMeta.label,
      defaultMoodIcon: defaultMeta.icon,
      appliedSpot: appliedSpot
        ? {
            id: appliedSpot.id,
            name: appliedSpot.name,
            sourceRecoId: appliedSpot.sourceRecoId || '',
            routeGapMood: appliedSpot.routeGapMood || seg.defaultMood,
          }
        : null,
      recommendations,
    });
  }

  return {
    dayId: day.id,
    dayShortLabel: day.shortLabel || day.id,
    mood: validMood,
    slots,
    appliedCount,
    totalRecommendations,
  };
}

export function applyRouteGapFoodRecommendation(
  state,
  dayId,
  { gapKey = '', afterSpotId = '', suggestedTime = '', mood = 'snack', foodItem = null, baseDaySpots = [] } = {},
) {
  const cleanDayId = typeof dayId === 'string' ? dayId.trim() : '';
  const cleanAfterId = typeof afterSpotId === 'string' ? afterSpotId.trim() : '';
  const cleanGapKey = typeof gapKey === 'string' ? gapKey.trim() : '';
  if (!cleanDayId || !cleanAfterId || !cleanGapKey || !foodItem || typeof foodItem !== 'object' || !foodItem.name) {
    return state;
  }

  const gapSpotId = `rg-${cleanDayId}-${cleanAfterId}`;
  const moodInfo = classifyFoodStopMood(foodItem);
  const resolvedMood = mood && mood !== 'all' ? mood : moodInfo.mood;
  const spotType = resolvedMood === 'snack' && foodItem.foodCategory === 'cafe' ? 'cafe' : 'restaurant';
  const durationMin = Number(foodItem.durationMin || (resolvedMood === 'snack' ? 35 : 55));

  const customSpot = normalizeCustomSpot(
    {
      id: gapSpotId,
      name: foodItem.name,
      spotType,
      time: suggestedTime,
      durationMin,
      estimatedJpy: Number(foodItem.estimatedJpy || 0),
      mapQuery: foodItem.mapQuery || foodItem.name,
      area: foodItem.area || '',
      zone: foodItem.zone || 'custom',
      signature: foodItem.signature || '',
      tip: foodItem.tip || '',
      sourceRecoId: foodItem.id || '',
      businessHours: foodItem.businessHours || null,
      media: foodItem.media || null,
      routeGapKey: cleanGapKey,
      routeGapMood: resolvedMood,
    },
    cleanDayId,
    0,
  );
  if (!customSpot) return state;

  const prevCustom =
    state?.customAddedSpots && typeof state.customAddedSpots === 'object' ? state.customAddedSpots : {};
  const prevList = Array.isArray(prevCustom[cleanDayId]) ? prevCustom[cleanDayId] : [];
  const existsIdx = prevList.findIndex((item) => item && item.id === gapSpotId);
  const nextList =
    existsIdx >= 0
      ? prevList.map((item, idx) => (idx === existsIdx ? customSpot : item))
      : [...prevList, customSpot];

  const nextState = {
    ...state,
    customAddedSpots: {
      day1: [],
      day2: [],
      day3: [],
      ...prevCustom,
      [cleanDayId]: nextList,
    },
  };

  const allSpots = [...(Array.isArray(baseDaySpots) ? baseDaySpots : []), ...nextList];
  const syntheticDay = { id: cleanDayId, spots: Array.isArray(baseDaySpots) ? baseDaySpots : [] };
  const currentOrderIds = getOrderedDaySpots(syntheticDay, nextState)
    .map((s) => s.id)
    .filter((id) => id !== gapSpotId);
  const afterIdx = currentOrderIds.indexOf(cleanAfterId);
  if (afterIdx >= 0) {
    currentOrderIds.splice(afterIdx + 1, 0, gapSpotId);
  } else {
    currentOrderIds.push(gapSpotId);
  }

  return reorderDaySpots(nextState, cleanDayId, currentOrderIds, allSpots);
}

export function removeRouteGapFoodRecommendation(state, dayId, gapSpotId, baseDaySpots = null) {
  return removeCustomAddedSpot(state, dayId, gapSpotId, baseDaySpots);
}

const QUICK_OSAKA_ZONE_PRESETS = Object.freeze({
  namba: { name: '난바·도톤보리 숙소', area: '난바', address: '난바 도톤보리 오사카', checkIn: '15:00', checkOut: '11:00' },
  umeda: { name: '우메다 숙소', area: '우메다', address: '우메다 오사카', checkIn: '15:00', checkOut: '11:00' },
  shinsaibashi: { name: '신사이바시 숙소', area: '신사이바시', address: '신사이바시 오사카', checkIn: '15:00', checkOut: '11:00' },
  tennoji: { name: '텐노지 숙소', area: '텐노지', address: '텐노지 오사카', checkIn: '15:00', checkOut: '11:00' },
});

/** 출발일·인원·숙소 권역만으로 2박 3일 오사카 일정을 즉시 시작한다. */
export function applyQuickOsakaStart(state, options = {}, _tripData = null) {
  const rawStart = typeof options?.startDate === 'string' ? options.startDate.trim() : '';
  const resolvedStart = isIsoDateString(rawStart) ? rawStart : '2026-12-08';
  const resolvedEnd = addDaysToIsoDate(resolvedStart, 2);

  let next = updateTripPeriod(state, { startDate: resolvedStart, endDate: resolvedEnd });
  const rawCount = Number(options?.travelerCount);
  if (Number.isFinite(rawCount) && rawCount >= 1 && rawCount <= 12) {
    next = updateSettings(next, { travelerCount: Math.round(rawCount) });
  }

  if (!hasConfiguredAccommodation(next)) {
    const zoneKey = typeof options?.zone === 'string' ? options.zone.trim().toLowerCase() : 'namba';
    const preset = QUICK_OSAKA_ZONE_PRESETS[zoneKey] || QUICK_OSAKA_ZONE_PRESETS.namba;
    next = updateAccommodation(next, preset);
  }

  next = dismissQuickGuide(next, true);
  next = setActiveTab(next, 'schedule');
  return setActiveDay(next, 'day1');
}

function resolveTransitIconFromText(text = '') {
  if (/도보|걸어/.test(text)) return '🚶';
  if (/택시/.test(text)) return '🚕';
  if (/버스|리무진/.test(text)) return '🚌';
  return '🚇';
}

/** 이전 스팟에서 현재 스팟까지의 이동 아이콘·시간(분)을 추출해 타임라인 커넥터용 데이터를 반환한다. */
export function extractSpotTransitConnector(resolvedSpot, prevSpot = null) {
  if (!prevSpot || !resolvedSpot) return null;

  const activeTransit = resolvedSpot.activeTransit;
  const activeMin = Number(activeTransit?.durationMin);
  if (Number.isFinite(activeMin) && activeMin > 0) {
    const durationMin = Math.round(activeMin);
    const icon = activeTransit.icon || '🚇';
    const prefix = activeTransit.label ? `${activeTransit.label} ` : '';
    return {
      icon,
      durationMin,
      shortLabel: `${durationMin}분`,
      detailText: `${prefix}${durationMin}분`,
    };
  }

  const transitText = typeof resolvedSpot.transitFromPrev === 'string' ? resolvedSpot.transitFromPrev.trim() : '';
  if (transitText) {
    const hourMatch = transitText.match(/(\d+)\s*시간(?:\s*(\d+)\s*분)?/);
    const minMatch = transitText.match(/(\d+)\s*분/);
    let parsedMin = 0;
    if (hourMatch) {
      parsedMin = Number(hourMatch[1]) * 60 + Number(hourMatch[2] || 0);
    } else if (minMatch) {
      parsedMin = Number(minMatch[1]);
    }
    if (Number.isFinite(parsedMin) && parsedMin > 0) {
      const durationMin = Math.round(parsedMin);
      return {
        icon: resolveTransitIconFromText(transitText),
        durationMin,
        shortLabel: `${durationMin}분`,
        detailText: transitText,
      };
    }
  }

  const prevCoord = getSpotCoords(prevSpot);
  const currCoord = getSpotCoords(resolvedSpot);
  const distMeters = prevCoord && currCoord ? calculateDistanceMeters(prevCoord, currCoord) : null;
  if (Number.isFinite(distMeters) && distMeters >= 0) {
    if (distMeters <= 900) {
      const durationMin = Math.max(3, Math.round(distMeters / 75));
      return {
        icon: '🚶',
        durationMin,
        shortLabel: `${durationMin}분`,
        detailText: `도보 약 ${durationMin}분`,
      };
    }
    const durationMin = Math.max(8, Math.round(distMeters / 280) + 6);
    return {
      icon: '🚇',
      durationMin,
      shortLabel: `${durationMin}분`,
      detailText: `전철 약 ${durationMin}분`,
    };
  }

  return null;
}

export const OSAKA_SUBWAY_LINES = Object.freeze({
  midosuji: Object.freeze({ id: 'midosuji', code: 'M', name: '미도스지선', colorHex: '#C8102E', textHex: '#FFFFFF' }),
  nagahori: Object.freeze({ id: 'nagahori', code: 'N', name: '나가호리선', colorHex: '#4D7C0F', textHex: '#FFFFFF' }),
  chuo: Object.freeze({ id: 'chuo', code: 'C', name: '추오선', colorHex: '#047857', textHex: '#FFFFFF' }),
  tanimachi: Object.freeze({ id: 'tanimachi', code: 'T', name: '다니마치선', colorHex: '#5B21B6', textHex: '#FFFFFF' }),
  sakaisuji: Object.freeze({ id: 'sakaisuji', code: 'K', name: '사카이스지선', colorHex: '#78350F', textHex: '#FFFFFF' }),
  sennichimae: Object.freeze({ id: 'sennichimae', code: 'S', name: '센니치마에선', colorHex: '#BE185D', textHex: '#FFFFFF' }),
  yotsubashi: Object.freeze({ id: 'yotsubashi', code: 'Y', name: '요쓰바시선', colorHex: '#0369A1', textHex: '#FFFFFF' }),
  nankai: Object.freeze({ id: 'nankai', code: 'NK', name: '난카이선', colorHex: '#C2410C', textHex: '#FFFFFF' }),
  jr: Object.freeze({ id: 'jr', code: 'JR', name: 'JR선', colorHex: '#005BAC', textHex: '#FFFFFF' }),
  walk: Object.freeze({ id: 'walk', code: '도보', name: '도보 이동', colorHex: '#475569', textHex: '#FFFFFF' }),
});

export const OSAKA_SUBWAY_STATIONS = Object.freeze({
  kix: Object.freeze({ code: 'NK32', name: '간사이공항역', lineId: 'nankai' }),
  'nankai-namba': Object.freeze({ code: 'NK01', name: '난카이 난바역', lineId: 'nankai' }),
  'namba-m': Object.freeze({ code: 'M20', name: '난바역', lineId: 'midosuji' }),
  'shinsaibashi-m': Object.freeze({ code: 'M19', name: '신사이바시역', lineId: 'midosuji' }),
  'shinsaibashi-n': Object.freeze({ code: 'N15', name: '신사이바시역', lineId: 'nagahori' }),
  'umeda-m': Object.freeze({ code: 'M16', name: '우메다역', lineId: 'midosuji' }),
  'morinomiya-n': Object.freeze({ code: 'N20', name: '모리노미야역', lineId: 'nagahori' }),
  'tanimachi4-t': Object.freeze({ code: 'T23', name: '다니마치4초메역', lineId: 'tanimachi' }),
  'nipponbashi-s': Object.freeze({ code: 'S17', name: '닛폰바시역', lineId: 'sennichimae' }),
  'ebisucho-k': Object.freeze({ code: 'K18', name: '에비스초역', lineId: 'sakaisuji' }),
  'dobutsuenmae-m': Object.freeze({ code: 'M22', name: '도부쓰엔마에역', lineId: 'midosuji' }),
  'tennoji-m': Object.freeze({ code: 'M23', name: '덴노지역', lineId: 'midosuji' }),
});

function detectSpotSubwayZone(spot) {
  if (!spot || typeof spot !== 'object') return 'namba';
  const haystack = `${spot.id || ''} ${spot.name || ''} ${spot.area || ''} ${spot.zone || ''}`.toLowerCase();
  if (/d1-airport|d3-airport-move|d3-departure|간사이공항|kix|공항/.test(haystack)) return 'kix';
  if (/우메다|umeda|스카이빌딩|헵파이브|hepfive|오사카역|그랑프론트/.test(haystack)) return 'umeda';
  if (/오사카성|모리노미야|morinomiya|다니마치|역사박물관|osakacastle|castle/.test(haystack)) return 'castle';
  if (/신세카이|쓰텐카쿠|도부쓰엔마에|에비스초|텐노지|덴노지|하루카스|shinsekai|tennoji/.test(haystack)) return 'shinsekai';
  if (/구로몬|닛폰바시|니혼바시|쿠로몬|kuromon|nipponbashi/.test(haystack)) return 'kuromon';
  if (/신사이바시|헨나|아메리카무라|아메무라|슬림클리닉|shinsaibashi|henn/.test(haystack)) return 'shinsaibashi';
  return 'namba';
}

function getDefaultStationForZone(zoneId) {
  if (zoneId === 'kix') return OSAKA_SUBWAY_STATIONS.kix;
  if (zoneId === 'umeda') return OSAKA_SUBWAY_STATIONS['umeda-m'];
  if (zoneId === 'castle') return OSAKA_SUBWAY_STATIONS['morinomiya-n'];
  if (zoneId === 'shinsekai') return OSAKA_SUBWAY_STATIONS['dobutsuenmae-m'];
  if (zoneId === 'kuromon') return OSAKA_SUBWAY_STATIONS['nipponbashi-s'];
  if (zoneId === 'shinsaibashi') return OSAKA_SUBWAY_STATIONS['shinsaibashi-m'];
  return OSAKA_SUBWAY_STATIONS['namba-m'];
}

/** 이동 구간(이전 스팟 → 현재 스팟)에 맞는 노선 색상, 역 번호, 추천 출구, 환승 팁을 생성한다. */
export function resolveMiniSubwayGuide(resolvedSpot, prevSpot = null, connector = null) {
  const fromZone = detectSpotSubwayZone(prevSpot);
  const toZone = detectSpotSubwayZone(resolvedSpot);
  const transitText = String(resolvedSpot?.transitFromPrev || connector?.detailText || '').trim();
  const activeTransitId = String(resolvedSpot?.activeTransit?.id || '');
  const activeTransitMode = String(resolvedSpot?.activeTransit?.mode || '');
  const isWalkOnly =
    connector?.icon === '🚶' &&
    fromZone === toZone &&
    !/미도스지|나가호리|난카이|라피트|공항급행|지하철|전철|노선/.test(transitText);

  const durationText = connector?.shortLabel || (connector?.durationMin ? `${connector.durationMin}분` : '');

  if (
    toZone === 'kix' ||
    fromZone === 'kix' ||
    resolvedSpot?.id === 'd3-airport-move' ||
    resolvedSpot?.id === 'd1-checkin' && /난카이/.test(transitText)
  ) {
    if (activeTransitMode === 'bus' || activeTransitId.includes('bus')) {
      return {
        isRail: false,
        primaryLine: OSAKA_SUBWAY_LINES.walk,
        secondaryLine: OSAKA_SUBWAY_LINES.nankai,
        fromStation: OSAKA_SUBWAY_STATIONS['namba-m'],
        toStation: OSAKA_SUBWAY_STATIONS.kix,
        stopsNote: '난바 OCAT ↔ 간사이공항 T1 직행 리무진',
        recommendedExit: 'JR 난바역 직결 OCAT 2층 공항버스 승강장 · T1 1층 도착(4층 출발층 엘리베이터)',
        transferTip: '캐리어를 트렁크에 실어 환승 없이 이동합니다(난카이 난바역과 위치가 다르니 OCAT 표지판 확인).',
        durationText,
      };
    }
    if (activeTransitId.includes('jr') || /하루카/.test(transitText)) {
      return {
        isRail: true,
        primaryLine: OSAKA_SUBWAY_LINES.jr,
        secondaryLine: OSAKA_SUBWAY_LINES.midosuji,
        fromStation: toZone === 'kix' ? OSAKA_SUBWAY_STATIONS['tennoji-m'] : OSAKA_SUBWAY_STATIONS.kix,
        toStation: toZone === 'kix' ? OSAKA_SUBWAY_STATIONS.kix : OSAKA_SUBWAY_STATIONS['tennoji-m'],
        stopsNote: 'JR 특급 하루카 · 덴노지/신오사카 직통',
        recommendedExit: '파란색 JR 개찰구 이용 · 간사이공항역 T1 2층 연결 브리지 직결',
        transferTip: '난바·신사이바시 숙소라면 덴노지/신오사카보다 난카이선 난바 직통이 걷는 거리가 훨씬 짧습니다.',
        durationText,
      };
    }
    const headingAirport = toZone === 'kix' || resolvedSpot?.id === 'd3-airport-move';
    const isDepartureTerminal = resolvedSpot?.id === 'd3-departure';
    return {
      isRail: true,
      primaryLine: OSAKA_SUBWAY_LINES.nankai,
      secondaryLine: OSAKA_SUBWAY_LINES.midosuji,
      fromStation: headingAirport ? OSAKA_SUBWAY_STATIONS['nankai-namba'] : OSAKA_SUBWAY_STATIONS.kix,
      toStation: headingAirport ? OSAKA_SUBWAY_STATIONS.kix : OSAKA_SUBWAY_STATIONS['nankai-namba'],
      stopsNote: isDepartureTerminal
        ? '공항역 하차 → T1 4층 국제선 출발층 이동'
        : '난카이 라피트(38분) · 공항급행(45분)',
      recommendedExit: headingAirport
        ? '난카이 난바역 3층 북개찰구 진입 → 간사이공항역 개찰 후 T1 2층 연결통로'
        : '간사이공항 T1 2층 주황색 난카이 개찰구 · 하차 시 난카이 난바 3층 북출구',
      transferTip:
        '공항급행은 ICOCA 탭만으로 바로 승차 가능(라피트는 전석 지정 특급권 ¥520 필요). 미도스지선(M20) 환승은 3층→B1 남쪽 중앙 엘리베이터가 편합니다.',
      durationText,
    };
  }

  if (toZone === 'castle' || fromZone === 'castle') {
    const goingToCastle = toZone === 'castle';
    const spotHint = `${resolvedSpot?.name || ''} ${prevSpot?.name || ''}`;
    const isHistoryMuseum = /역사박물관/.test(spotHint);
    return {
      isRail: true,
      primaryLine: OSAKA_SUBWAY_LINES.nagahori,
      secondaryLine: OSAKA_SUBWAY_LINES.tanimachi,
      fromStation: goingToCastle
        ? OSAKA_SUBWAY_STATIONS['shinsaibashi-n']
        : isHistoryMuseum
          ? OSAKA_SUBWAY_STATIONS['tanimachi4-t']
          : OSAKA_SUBWAY_STATIONS['morinomiya-n'],
      toStation: goingToCastle
        ? isHistoryMuseum
          ? OSAKA_SUBWAY_STATIONS['tanimachi4-t']
          : OSAKA_SUBWAY_STATIONS['morinomiya-n']
        : OSAKA_SUBWAY_STATIONS['shinsaibashi-n'],
      stopsNote: goingToCastle ? '신사이바시 → 모리노미야 직통 5정거장' : '모리노미야 → 신사이바시 직통 5정거장',
      recommendedExit: goingToCastle
        ? isHistoryMuseum
          ? '다니마치4초메역(T23) 9번·2번 출구 (NHK·오사카역사박물관 방면)'
          : '모리노미야역(N20) 1번 또는 3-B 출구 (오사카성 공원 분수대 바로 연결)'
        : '신사이바시역(N15/M19) 7번·8번 출구 (아메무라·도톤보리 도보 5분)',
      transferTip:
        '나가호리선(N, 연두색)을 타면 신사이바시(N15)↔모리노미야(N20) 환승 없이 11분 만에 이동합니다. 오사카역사박물관 우선이면 사카이스지혼마치(K15)에서 추오선(C) 환승도 빠릅니다.',
      durationText,
    };
  }

  if (toZone === 'umeda' || (fromZone === 'umeda' && (toZone === 'namba' || toZone === 'shinsaibashi'))) {
    const toUmeda = toZone === 'umeda';
    const isSky = /스카이빌딩/.test(`${resolvedSpot?.name || ''}`);
    const isHep = /헵파이브|hep/.test(`${resolvedSpot?.name || ''}`);
    return {
      isRail: true,
      primaryLine: OSAKA_SUBWAY_LINES.midosuji,
      secondaryLine: null,
      fromStation: toUmeda
        ? fromZone === 'namba'
          ? OSAKA_SUBWAY_STATIONS['namba-m']
          : OSAKA_SUBWAY_STATIONS['shinsaibashi-m']
        : OSAKA_SUBWAY_STATIONS['umeda-m'],
      toStation: toUmeda
        ? OSAKA_SUBWAY_STATIONS['umeda-m']
        : toZone === 'shinsaibashi'
          ? OSAKA_SUBWAY_STATIONS['shinsaibashi-m']
          : OSAKA_SUBWAY_STATIONS['namba-m'],
      stopsNote: toUmeda ? '미도스지선(빨간선) 북행 3~4정거장 직통' : '미도스지선(빨간선) 남행 3~4정거장 직통',
      recommendedExit: toUmeda
        ? isSky
          ? '우메다역(M16) 북개찰구 → 5번 출구(요도바시·그랑프론트 거쳐 스카이빌딩 지하보도)'
          : isHep
            ? '우메다역(M16) 6번·1번 출구 (한큐백화점 옆 헵파이브 대관람차 방면)'
            : '우메다역(M16) 중앙북·남개찰구 (목적지에 따라 5번/6번 출구 선택)'
        : toZone === 'shinsaibashi'
          ? '신사이바시역(M19) 7번 출구 (오파·아메무라·헨나 호텔 방면)'
          : '난바역(M20) 14번 출구 (도톤보리·글리코상 도보 3분)',
      transferTip:
        '환승 없이 미도스지선 한 번으로 약 7~9분이면 도착합니다. 우메다 지하도는 매우 넓으니 개찰 전 "M16 우메다 北(북)/南(남)" 표지판을 먼저 확인하세요.',
      durationText,
    };
  }

  if (toZone === 'shinsekai' || fromZone === 'shinsekai') {
    const toShinsekai = toZone === 'shinsekai';
    return {
      isRail: true,
      primaryLine: OSAKA_SUBWAY_LINES.midosuji,
      secondaryLine: OSAKA_SUBWAY_LINES.sakaisuji,
      fromStation: toShinsekai ? getDefaultStationForZone(fromZone) : OSAKA_SUBWAY_STATIONS['dobutsuenmae-m'],
      toStation: toShinsekai ? OSAKA_SUBWAY_STATIONS['dobutsuenmae-m'] : getDefaultStationForZone(toZone),
      stopsNote: '미도스지선 도부쓰엔마에(M22) 또는 사카이스지선 에비스초(K18)',
      recommendedExit: toShinsekai
        ? '도부쓰엔마에역(M22) 1번 출구 (잔잔요코초 직결) 또는 에비스초역(K18) 3번 출구(쓰텐카쿠 정면)'
        : '신사이바시 7번·난바 14번 출구 (도톤보리 중심)',
      transferTip:
        '난바(M20)에서 미도스지선으로 2정거장(4분)이면 도부쓰엔마에역에 닿습니다. 쓰텐카쿠 정면 사진은 사카이스지선 에비스초역(K18) 3번 출구가 가장 예쁩니다.',
      durationText,
    };
  }

  if (toZone === 'kuromon' && fromZone === 'namba' && !/지하철|센니치마에/.test(transitText)) {
    return {
      isRail: false,
      primaryLine: OSAKA_SUBWAY_LINES.walk,
      secondaryLine: OSAKA_SUBWAY_LINES.sennichimae,
      fromStation: OSAKA_SUBWAY_STATIONS['namba-m'],
      toStation: OSAKA_SUBWAY_STATIONS['nipponbashi-s'],
      stopsNote: '지상·난바워크 도보 약 8분 (또는 지하철 1정거장)',
      recommendedExit: '난바워크 B26·B28 출구 또는 닛폰바시역(S17) 10번 출구(구로몬시장 북쪽 입구)',
      transferTip:
        '비 오거나 더운 날에는 지하상가 "난바워크(なんばウォーク)"를 끝까지 걸어 B26/10번 출구로 나오면 쾌적하게 구로몬시장으로 이어집니다.',
      durationText,
    };
  }

  if (isWalkOnly) {
    const baseStation = getDefaultStationForZone(toZone);
    return {
      isRail: false,
      primaryLine: OSAKA_SUBWAY_LINES.walk,
      secondaryLine: null,
      fromStation: baseStation,
      toStation: null,
      stopsNote: '전철 환승 없이 도보 이동 구간',
      recommendedExit:
        toZone === 'shinsaibashi'
          ? '가까운 지하철 출구: 신사이바시역(M19) 7번 출구 · 나가호리역 방면'
          : '가까운 지하철 출구: 난바역(M20) 14번(도톤보리) / 25번(아메무라)',
      transferTip:
        /택시/.test(transitText)
          ? '캐리어 등 짐이 많다면 무리해 걷기보다 큰길에서 택시(5분 내외·기본요금권)를 타는 편이 훨씬 수월합니다.'
          : '신사이바시스지 아케이드 지붕 구간을 이용하면 비를 피하면서 도보로 편하게 이동할 수 있습니다.',
      durationText,
    };
  }

  const fromSt = getDefaultStationForZone(fromZone);
  const toSt = getDefaultStationForZone(toZone);
  return {
    isRail: true,
    primaryLine: OSAKA_SUBWAY_LINES.midosuji,
    secondaryLine: null,
    fromStation: fromSt,
    toStation: toSt,
    stopsNote: `${fromSt.name} → ${toSt.name} 노선 이동`,
    recommendedExit:
      toZone === 'shinsaibashi'
        ? '신사이바시역(M19) 7번·8번 출구 (서쪽 아메무라·숙소 방면)'
        : toZone === 'kuromon'
          ? '닛폰바시역(S17/K17) 10번 출구 (구로몬시장 바로 앞)'
          : '난바역(M20) 14번 출구 (도톤보리·글리코 방면)',
    transferTip:
      '미도스지선(빨간색 M 노선)이 난바·신사이바시·우메다·덴노지를 남북으로 직통 연결해 초행에도 가장 헷갈리지 않습니다.',
    durationText,
  };
}

/** 일차의 활성 스팟 수·체류시간·예상 이동시간 합계를 요약한다. */
export function summarizeDayRouteStats(dayEval) {
  const spots = Array.isArray(dayEval?.spots) ? dayEval.spots.filter((sp) => sp && !sp.skipped) : [];
  const spotCount = spots.length;
  const completedCount = spots.filter((sp) => sp.completed).length;
  const totalStayMin = spots.reduce((sum, sp) => sum + Math.max(0, Number(sp.durationMin) || 0), 0);

  let totalTransitMin = 0;
  for (let i = 1; i < spots.length; i += 1) {
    const conn = extractSpotTransitConnector(spots[i], spots[i - 1]);
    if (conn && conn.durationMin > 0) {
      totalTransitMin += conn.durationMin;
    }
  }

  const summaryLabel = totalTransitMin > 0 ? `${spotCount}곳 · 이동 약 ${totalTransitMin}분` : `${spotCount}곳`;
  return {
    spotCount,
    completedCount,
    totalStayMin,
    totalTransitMin,
    summaryLabel,
  };
}

export const OSAKA_MENU_KO_GLOSSARY = Object.freeze([
  ['豚玉お好み焼き', '돼지고기 오코노미야키'],
  ['お好み焼き', '오코노미야키'],
  ['おこのみやき', '오코노미야키'],
  ['ソフトドリンク', '음료'],
  ['ソフトクリーム', '아이스크림'],
  ['チーズケーキ', '치즈케이크'],
  ['レモンサワー', '레몬사와'],
  ['ウーロン茶', '우롱차'],
  ['烏龍茶', '우롱차'],
  ['たこ焼き', '타코야키'],
  ['たこやき', '타코야키'],
  ['串カツ', '쿠시카츠'],
  ['串かつ', '쿠시카츠'],
  ['ラーメン', '라멘'],
  ['らーめん', '라멘'],
  ['生ビール', '생맥주'],
  ['ビール', '맥주'],
  ['ハイボール', '하이볼'],
  ['サワー', '사와'],
  ['コーラ', '콜라'],
  ['ギョーザ', '교자'],
  ['餃子', '교자'],
  ['唐揚げ', '가라아게'],
  ['から揚げ', '가라아게'],
  ['モダン焼', '모단야키'],
  ['ねぎ焼', '네기야키'],
  ['焼きそば', '야키소바'],
  ['やきそば', '야키소바'],
  ['どて焼き', '도테야키'],
  ['いか焼き', '이카야키'],
  ['豚玉', '돼지고기 오코노미야키'],
  ['肉吸い', '니쿠스이'],
  ['うどん', '우동'],
  ['そば', '소바'],
  ['とんかつ', '돈카츠'],
  ['焼肉', '야키니쿠'],
  ['ホルモン', '호르몬'],
  ['和牛', '와규'],
  ['牛タン', '우설'],
  ['寿司', '스시'],
  ['すし', '스시'],
  ['刺身', '사시미'],
  ['天ぷら', '덴푸라'],
  ['定食', '정식'],
  ['セット', '세트'],
  ['大盛', '곱빼기'],
  ['替え玉', '면 추가'],
  ['お通し', '기본안주'],
  ['オムライス', '오므라이스'],
  ['カレー', '카레'],
  ['海鮮丼', '카이센동'],
  ['親子丼', '오야코동'],
  ['牛丼', '규동'],
  ['うなぎ', '장어'],
  ['すき焼き', '스키야키'],
  ['しゃぶしゃぶ', '샤브しゃぶ'.replace('しゃぶ', '샤브')],
  ['枝豆', '에다마메'],
  ['ポテト', '감자튀김'],
  ['サラダ', '샐러드'],
  ['抹茶', '말차'],
  ['コーヒー', '커피'],
  ['プリン', '푸딩'],
  ['たこせん', '타코센'],
  ['お土産', '기념품'],
]);

function normalizeMenuScanText(rawText) {
  return String(rawText || '')
    .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/[￥]/g, '¥')
    .replace(/[，]/g, ',')
    .replace(/[．]/g, '.')
    .replace(/[（]/g, '(')
    .replace(/[）]/g, ')')
    .replace(/[\u3000]/g, ' ');
}

function resolveMenuKoreanHint(rawLabel) {
  const clean = String(rawLabel || '').trim();
  if (!clean) return '';
  for (const [jp, ko] of OSAKA_MENU_KO_GLOSSARY) {
    if (jp && clean.includes(jp)) {
      return ko;
    }
  }
  return '';
}

/** 선택된 스캔 항목 또는 직접 입력 총액 기준 원화·N인 1/N 금액을 계산한다. */
export function computeMenuScanTotals(
  items = [],
  { exchangeRate = 9.2, travelerCount = 3, overrideTotalJpy = null } = {},
) {
  const safeRate = Number.isFinite(Number(exchangeRate)) && Number(exchangeRate) > 0 ? Number(exchangeRate) : 9.2;
  const safeCount = Math.max(1, Math.min(12, Math.round(Number(travelerCount) || 3)));
  const list = Array.isArray(items) ? items : [];
  const selectedItems = list.filter((it) => it && it.selected !== false && Number(it.amountJpy) > 0);
  const selectedSum = selectedItems.reduce((sum, it) => sum + Math.round(Number(it.amountJpy) || 0), 0);
  const overrideParsed = Number(overrideTotalJpy);
  const totalJpy =
    Number.isFinite(overrideParsed) && overrideParsed > 0 ? Math.round(overrideParsed) : selectedSum;
  const totalKrw = Math.round(totalJpy * safeRate);
  const perPersonJpy = totalJpy > 0 ? Math.round(totalJpy / safeCount) : 0;
  const perPersonKrw = totalKrw > 0 ? Math.round(totalKrw / safeCount) : 0;

  return {
    selectedCount: selectedItems.length,
    totalJpy,
    totalKrw,
    perPersonJpy,
    perPersonKrw,
    exchangeRate: safeRate,
    travelerCount: safeCount,
  };
}

/** 오사카 식당 메뉴판·영수증 OCR 텍스트에서 일본어 항목·엔화 가격을 추출하고 원화·1/N 환산한다. */
export function parseOsakaMenuReceiptText(rawText, { exchangeRate = 9.2, travelerCount = 3 } = {}) {
  const safeRate = Number.isFinite(Number(exchangeRate)) && Number(exchangeRate) > 0 ? Number(exchangeRate) : 9.2;
  const safeCount = Math.max(1, Math.min(12, Math.round(Number(travelerCount) || 3)));
  const normalized = normalizeMenuScanText(rawText);
  const lines = normalized
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const ignoreLineRegex =
    /(お預り|お預かり|お釣り|おつり|釣銭|クレジット|現金|ポイント|残高|うち消費税|消費税|内税|外税|対象|人数|テーブル|席番号|TEL|FAX|登録番号|T\d{13}|^\d{4}[\/\-年]\d{1,2}[\/\-月]\d{1,2})/i;
  const totalLineRegex = /(合計|お会計|税込合計|お買上|領収|TOTAL|SUBTOTAL|합계|총액)/i;
  const taxExcludedRegex = /(税抜|税別|\+税)/i;
  const shoppingKeywordRegex = /(ドラッグ|薬局|ドンキ|免税|お土産)/;

  const items = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (ignoreLineRegex.test(line)) continue;

    let amountJpy = 0;
    let matchedToken = '';

    const explicitPrefixMatch = line.match(/(?:¥|JPY)\s*([0-9][0-9,]{1,6})/i);
    const explicitSuffixMatch = !explicitPrefixMatch
      ? line.match(/([0-9][0-9,]{1,6})\s*(?:円|엔|JPY)/i)
      : null;

    if (explicitPrefixMatch) {
      amountJpy = Number(String(explicitPrefixMatch[1]).replace(/,/g, ''));
      matchedToken = explicitPrefixMatch[0];
    } else if (explicitSuffixMatch) {
      amountJpy = Number(String(explicitSuffixMatch[1]).replace(/,/g, ''));
      matchedToken = explicitSuffixMatch[0];
    } else {
      const bareMatch = line.match(/(?:^|\s)([1-9][0-9,]{1,5})(?:\s*(?:\((?:税込|税抜)\)|税込|税抜|税別))?$/);
      if (bareMatch && !/[:\/\-]\d+$/.test(line) && !/%\s*$/.test(line)) {
        const prefixCheck = line.slice(0, bareMatch.index || 0);
        if (!/(?:個|名|点|本|枚|杯)$/.test(`${prefixCheck}${bareMatch[1]}`)) {
          amountJpy = Number(String(bareMatch[1]).replace(/,/g, ''));
          matchedToken = bareMatch[0];
        }
      }
    }

    if (!Number.isFinite(amountJpy) || amountJpy < 50 || amountJpy > 500000) continue;

    const isTotal = totalLineRegex.test(line);
    const isTaxExcluded = taxExcludedRegex.test(line);
    const withoutPrice = (matchedToken ? line.replace(matchedToken, ' ') : line)
      .replace(/\((?:税込|税抜|税別)\)|税込|税抜|税別/g, ' ')
      .replace(/[¥|*·•・:=]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const rawLabel = withoutPrice || (isTotal ? '영수증 합계' : '식당 항목');
    const koreanHint = isTotal ? '영수증 합계' : resolveMenuKoreanHint(rawLabel);
    const displayLabel =
      koreanHint && !rawLabel.includes(koreanHint) ? `${rawLabel} (${koreanHint})` : rawLabel;
    const roundedAmount = Math.round(amountJpy);
    const amountKrw = Math.round(roundedAmount * safeRate);

    items.push({
      id: `scan-${items.length + 1}`,
      rawLabel,
      koreanHint,
      displayLabel,
      amountJpy: roundedAmount,
      amountKrw,
      perPersonJpy: Math.round(roundedAmount / safeCount),
      perPersonKrw: Math.round(amountKrw / safeCount),
      isTotal,
      isTaxExcluded,
      selected: false,
    });
  }

  const totalItems = items.filter((it) => it.isTotal);
  const mode = totalItems.length > 0 ? 'receipt' : 'menu';
  let detectedTotalJpy = 0;

  if (mode === 'receipt') {
    const finalTotalItem = totalItems.reduce((best, cur) =>
      !best || cur.amountJpy >= best.amountJpy ? cur : best,
    null);
    if (finalTotalItem) {
      finalTotalItem.selected = true;
      detectedTotalJpy = finalTotalItem.amountJpy;
    }
  } else {
    for (const item of items) {
      item.selected = true;
    }
    detectedTotalJpy = items.reduce((sum, it) => sum + it.amountJpy, 0);
  }

  const suggestedCategory = shoppingKeywordRegex.test(normalized) ? '쇼핑·기념품' : '식비·편의점·간식';
  const nonTotalItems = items.filter((it) => !it.isTotal);
  let suggestedLabel = '';
  if (nonTotalItems.length > 0) {
    const previewNames = nonTotalItems
      .slice(0, 2)
      .map((it) => it.koreanHint || it.rawLabel)
      .filter(Boolean);
    suggestedLabel =
      nonTotalItems.length > 2
        ? `${previewNames.join(' · ')} 외 ${nonTotalItems.length - 2}건`
        : previewNames.join(' · ');
  } else if (items.length > 0) {
    suggestedLabel = items[0].koreanHint || items[0].rawLabel || '오사카 식당 식사';
  }

  const summary = computeMenuScanTotals(items, {
    exchangeRate: safeRate,
    travelerCount: safeCount,
  });

  return {
    mode,
    items,
    detectedTotalJpy,
    suggestedCategory,
    suggestedLabel: suggestedLabel || (suggestedCategory === '쇼핑·기념품' ? '오사카 쇼핑' : '오사카 식당 식사'),
    summary,
  };
}

/** 현재 접속 호스팅(Cloudflare·Netlify·GitHub Pages 등)을 판별한다. */
export function detectHostingEnvironment(locationLike = null) {
  const hostname = String(locationLike?.hostname || '').trim().toLowerCase();
  const origin = String(locationLike?.origin || '').trim();

  if (hostname.endsWith('.workers.dev') || hostname.endsWith('.pages.dev')) {
    return { id: 'cloudflare', label: 'Cloudflare', origin, supportsApiSync: true };
  }
  if (hostname.endsWith('.netlify.app')) {
    return { id: 'netlify', label: 'Netlify', origin, supportsApiSync: true };
  }
  if (hostname.endsWith('.github.io')) {
    return { id: 'github-pages', label: 'GitHub Pages', origin, supportsApiSync: false };
  }
  if (hostname === 'localhost' || hostname === '127.0.0.1' || !hostname) {
    return { id: 'local', label: '로컬 미리보기', origin, supportsApiSync: true };
  }
  return { id: 'custom', label: hostname, origin, supportsApiSync: true };
}

/** Cloudflare·Netlify·GitHub Pages 간 주소 이동 시 QR/백업 JSON 이전 안내 정보를 구성한다. */
export function buildHostMigrationPlan({ locationLike = null, roomCode = '', shareUrl = '' } = {}) {
  const host = detectHostingEnvironment(locationLike);
  const cleanRoom = sanitizeSyncRoomCode(roomCode);
  const hasSyncRoom = Boolean(cleanRoom);
  const cleanShareUrl = String(shareUrl || '').trim();
  const canShowQr = Boolean(hasSyncRoom && cleanShareUrl);

  let qrTip = '동기화 방을 만들면 QR 코드로 공유 일정·지출·체크를 빠르게 옮길 수 있습니다.';
  if (host.id === 'github-pages') {
    qrTip =
      'GitHub Pages는 정적 호스팅이라 동기화 서버가 없으면 아래 백업 JSON으로 100% 안전하게 이전하세요.';
  } else if (hasSyncRoom) {
    qrTip =
      '새 주소(Cloudflare·Netlify·GitHub Pages)로 이동한 기기에서 QR을 스캔하거나 링크를 열면 같은 방 데이터로 바로 이어집니다.';
  }

  return {
    host,
    hasSyncRoom,
    roomShort: cleanRoom ? cleanRoom.slice(-6).toUpperCase() : '',
    shareUrl: cleanShareUrl,
    canShowQr,
    qrTip,
    jsonSteps: [
      '기존 주소에서 아래 [JSON 파일 저장] 또는 [JSON 복사] 실행',
      '이동할 새 주소(Cloudflare · Netlify · GitHub Pages)로 앱 열기',
      '체크·설정 → 백업·동기화에서 JSON 붙여넣기/불러오기 후 [복원 미리보기 → 복원 확정]',
    ],
    localOnlyNotice:
      '내 폰 전용 입국 QR 이미지와 예약 첨부 사진 원본은 보안상 자동 이전되지 않으므로 새 주소에서 다시 첨부해 주세요.',
  };
}

/** 타임라인 스팟 카드 좌/우 한 손 스와이프 제스처 방향·잠금·실행 여부를 판정한다. */
export function resolveSpotSwipeGesture({
  dx = 0,
  dy = 0,
  thresholdPx = 68,
  maxTranslatePx = 112,
} = {}) {
  const safeDx = Number.isFinite(Number(dx)) ? Number(dx) : 0;
  const safeDy = Number.isFinite(Number(dy)) ? Number(dy) : 0;
  const absX = Math.abs(safeDx);
  const absY = Math.abs(safeDy);
  const safeThreshold = Math.max(24, Number(thresholdPx) || 68);
  const safeMax = Math.max(safeThreshold, Number(maxTranslatePx) || 112);

  const locked = absX >= 12 && absX > absY * 1.35;
  const direction = !locked ? 'none' : safeDx > 0 ? 'right' : safeDx < 0 ? 'left' : 'none';
  const isArmed = locked && absX >= safeThreshold;
  const action = !isArmed
    ? null
    : direction === 'right'
      ? 'complete'
      : direction === 'left'
        ? 'planb'
        : null;
  const progress = locked ? Math.min(1, absX / safeThreshold) : 0;
  const dampedAbs = absX <= safeThreshold ? absX : safeThreshold + (absX - safeThreshold) * 0.35;
  const clampedX = !locked ? 0 : Math.round((safeDx < 0 ? -1 : 1) * Math.min(safeMax, dampedAbs));

  return {
    locked,
    direction,
    action,
    isArmed,
    progress,
    clampedX,
  };
}

export const FIELD_TIMER_PRESET_MINUTES = Object.freeze([5, 10, 15, 30, 60]);

/** 첫 화면 Now 카드 미니 현장 타이머(5~60분) 상태를 생성한다. */
export function createFieldTimerState({ minutes = 15, label = '', nowMs = Date.now() } = {}) {
  const safeNow = Number.isFinite(Number(nowMs)) ? Math.round(Number(nowMs)) : Date.now();
  const presetMin = Math.max(5, Math.min(60, Math.round(Number(minutes) || 15)));
  const totalMs = presetMin * 60 * 1000;
  return {
    active: true,
    presetMin,
    totalMs,
    endsAtMs: safeNow + totalMs,
    label: String(label || '').trim(),
    alerted: false,
  };
}

/** 실행 중인 현장 타이머를 지정 분만큼 연장한다(최대 60분 상한). */
export function extendFieldTimerState(timer, addMinutes = 5, nowMs = Date.now()) {
  const safeNow = Number.isFinite(Number(nowMs)) ? Math.round(Number(nowMs)) : Date.now();
  if (!timer || !timer.active) {
    return createFieldTimerState({ minutes: addMinutes, nowMs: safeNow });
  }
  const addMs = Math.max(1, Math.min(60, Math.round(Number(addMinutes) || 5))) * 60 * 1000;
  const baseEnd = Math.max(safeNow, Number(timer.endsAtMs) || safeNow);
  const nextEndsAtMs = Math.min(safeNow + 60 * 60 * 1000, baseEnd + addMs);
  const nextTotalMs = Math.max(Number(timer.totalMs) || addMs, nextEndsAtMs - safeNow);
  return {
    ...timer,
    active: true,
    totalMs: nextTotalMs,
    endsAtMs: nextEndsAtMs,
    alerted: false,
  };
}

/** 현장 타이머의 남은 시간·진행률·상태(idle/running/urgent/finished)를 계산한다. */
export function evaluateFieldTimer(timer, nowMs = Date.now()) {
  if (!timer || !timer.active || !Number.isFinite(Number(timer.endsAtMs))) {
    return {
      status: 'idle',
      remainingMs: 0,
      remainingSec: 0,
      formatted: '00:00',
      progressPercent: 0,
      presetMin: 0,
      label: '',
    };
  }
  const safeNow = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
  const remainingMs = Math.max(0, Math.round(Number(timer.endsAtMs) - safeNow));
  const remainingSec = Math.ceil(remainingMs / 1000);
  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const totalMs = Math.max(1000, Number(timer.totalMs) || 60000);
  const progressPercent =
    remainingMs <= 0 ? 100 : Math.min(100, Math.max(0, Math.round(((totalMs - remainingMs) / totalMs) * 100)));
  const status = remainingMs <= 0 ? 'finished' : remainingSec <= 60 ? 'urgent' : 'running';

  return {
    status,
    remainingMs,
    remainingSec,
    formatted,
    progressPercent,
    presetMin: Number(timer.presetMin || 0),
    label: String(timer.label || ''),
  };
}

/** 동행 방 연결 상태에서 플랜 B·주변 추천 후보의 가자/보류 투표를 토글한다. */
export function toggleSpotVote(
  state,
  { targetKey = '', voterKey = '', voterName = '', choice = 'go', nowMs = Date.now() } = {},
) {
  const cleanTarget = typeof targetKey === 'string' ? targetKey.trim().slice(0, 120) : '';
  const cleanVoter = typeof voterKey === 'string' ? voterKey.trim().slice(0, 64) : '';
  const cleanChoice = choice === 'hold' ? 'hold' : choice === 'go' ? 'go' : '';
  if (!cleanTarget || !cleanVoter || !cleanChoice) return state;

  const currentVotes = sanitizeSpotVotes(state?.spotVotes);
  const currentTargetVotes = { ...(currentVotes[cleanTarget] || {}) };
  const prevEntry = currentTargetVotes[cleanVoter];
  const nextChoice = prevEntry?.choice === cleanChoice ? 'none' : cleanChoice;
  const safeNow = Number.isFinite(Number(nowMs)) && Number(nowMs) > 0 ? Math.round(Number(nowMs)) : Date.now();
  const nextUpdatedAt = Math.max(safeNow, Number(prevEntry?.updatedAt || 0) + 1);
  const cleanName = typeof voterName === 'string' ? voterName.trim().slice(0, 24) : '';

  currentTargetVotes[cleanVoter] = {
    choice: nextChoice,
    voterName: cleanName || prevEntry?.voterName || '',
    updatedAt: nextUpdatedAt,
  };

  return {
    ...state,
    spotVotes: {
      ...currentVotes,
      [cleanTarget]: currentTargetVotes,
    },
  };
}

/** 대상 카드(플랜 B·주변 추천)의 가자/보류 표 수와 내 선택을 집계한다. */
export function summarizeSpotVotes(spotVotes, targetKey = '', myVoterKey = '') {
  const cleanTarget = typeof targetKey === 'string' ? targetKey.trim().slice(0, 120) : '';
  const cleanMyVoter = typeof myVoterKey === 'string' ? myVoterKey.trim().slice(0, 64) : '';
  const empty = {
    goCount: 0,
    holdCount: 0,
    totalCount: 0,
    myChoice: '',
    goVoters: [],
    holdVoters: [],
  };
  if (!cleanTarget || !spotVotes || typeof spotVotes !== 'object' || Array.isArray(spotVotes)) {
    return empty;
  }
  const voters = spotVotes[cleanTarget];
  if (!voters || typeof voters !== 'object' || Array.isArray(voters)) {
    return empty;
  }

  let goCount = 0;
  let holdCount = 0;
  let myChoice = '';
  const goVoters = [];
  const holdVoters = [];

  for (const [voterKey, entry] of Object.entries(voters)) {
    const choice = typeof entry === 'string' ? entry.trim() : typeof entry?.choice === 'string' ? entry.choice.trim() : '';
    if (choice !== 'go' && choice !== 'hold') continue;
    const label = typeof entry?.voterName === 'string' && entry.voterName.trim() ? entry.voterName.trim() : '동행';
    if (choice === 'go') {
      goCount += 1;
      goVoters.push(label);
    } else {
      holdCount += 1;
      holdVoters.push(label);
    }
    if (cleanMyVoter && voterKey.trim() === cleanMyVoter) {
      myChoice = choice;
    }
  }

  return {
    goCount,
    holdCount,
    totalCount: goCount + holdCount,
    myChoice,
    goVoters,
    holdVoters,
  };
}

/** 귀국 완료 · 여행 요약 모바일 공유 PNG 카드 렌더링용 집계 데이터를 생성한다. */
export function buildTripSummaryCardData(state, tripData, { now = Date.now() } = {}) {
  const safeData = tripData || {};
  const report = buildTripSummaryReport(state, safeData, { now });
  const summary = computeSummary(safeData, state);
  const foodRally = buildFoodStampRally(safeData, state);
  const dest = resolveTripDestination(state);
  const periodLabel = hasConfiguredTripPeriod(state)
    ? formatHeaderPeriodLabel(state.tripPeriod)
    : '2박 3일 여행 기록';

  const stampedItems = Array.isArray(foodRally?.stamps) ? foodRally.stamps.filter((s) => s && s.stamped) : [];
  const foodTotalCount = Number(foodRally?.totalCount || 0);
  const foodStampedCount = Number.isFinite(Number(foodRally?.stampedCount))
    ? Number(foodRally.stampedCount)
    : stampedItems.length;
  const foodPercent = Number.isFinite(Number(foodRally?.percent))
    ? Number(foodRally.percent)
    : foodTotalCount > 0
      ? Math.round((foodStampedCount / foodTotalCount) * 100)
      : 0;

  const visitedCount = Number(summary.completedCount || 0);
  const totalSpots = Number(summary.totalSpots || 0);
  const visitedPercent = Number(summary.progressPercent || 0);
  const totalSpentJpy = Math.round(Number(summary.totalSpentJpy || 0));
  const totalSpentKrw = Math.round(Number(summary.totalSpentKrw || 0));
  const perPersonJpy = Math.round(Number(summary.perPerson?.spentJpy || 0));
  const perPersonKrw = Math.round(Number(summary.perPerson?.spentKrw || 0));
  const localSpentJpy = Math.round(Number(summary.spotSpentJpy || 0) + Number(summary.extraSpentJpy || 0));
  const flightCostKrw = Math.round(Number(summary.flightCostKrw || 0));
  const accommodationCostKrw = Math.round(Number(summary.accommodationCostKrw || 0));
  const dateStamp = getJstTimeParts(now).isoDate.replace(/-/g, '') || 'trip';
  const cityLabel = dest?.cityLabel || '오사카';
  const foodRank = resolveFoodStampRank(foodStampedCount, foodTotalCount);
  const flightConfigured = hasConfiguredFlightBooking(state);
  const depCode = String(state?.flightBooking?.inDepCode || state?.flightBooking?.outArrCode || safeData?.flights?.inbound?.depCode || 'KIX').trim().toUpperCase() || 'KIX';
  const arrCode = String(state?.flightBooking?.inArrCode || state?.flightBooking?.outDepCode || safeData?.flights?.inbound?.arrCode || '').trim().toUpperCase();
  const routeCode = flightConfigured && arrCode ? `${depCode} ✈ ${arrCode}` : `${depCode} ✈ HOME`;
  const airlineLabel = String(state?.flightBooking?.airline || safeData?.flights?.outbound?.airline || '').trim() || 'OSAKA AIR';

  const receiptItems = [];
  const seenReceiptNames = new Set();
  const visitedList = Array.isArray(report.visitedEntries) ? report.visitedEntries : [];
  for (const entry of visitedList) {
    if (receiptItems.length >= 6) break;
    const amt = Math.round(Number(state?.spotExpenses?.[entry.spotId] || 0));
    if (!entry?.name || seenReceiptNames.has(entry.name)) continue;
    seenReceiptNames.add(entry.name);
    receiptItems.push({
      name: entry.name,
      amountJpy: Number.isFinite(amt) && amt > 0 ? amt : 0,
    });
  }
  if (receiptItems.length < 6 && Array.isArray(state?.extraExpenses)) {
    for (const ex of state.extraExpenses) {
      if (receiptItems.length >= 6) break;
      const exName = String(ex?.label || '').trim();
      const exAmt = Math.round(Number(ex?.amountJpy || 0));
      if (!exName || seenReceiptNames.has(exName)) continue;
      seenReceiptNames.add(exName);
      receiptItems.push({
        name: exName,
        amountJpy: Number.isFinite(exAmt) && exAmt > 0 ? exAmt : 0,
      });
    }
  }

  return {
    title: `${cityLabel} 2박 3일 여행 기록`,
    subtitle: `${periodLabel} · 동행 ${summary.travelerCount}명`,
    cityLabel,
    periodLabel,
    travelerCount: Number(summary.travelerCount || 1),
    visitedCount,
    totalSpots,
    visitedPercent,
    foodStampedCount,
    foodTotalCount,
    foodPercent,
    foodRank,
    routeCode,
    airlineLabel,
    receiptItems,
    totalSpentJpy,
    totalSpentKrw,
    perPersonJpy,
    perPersonKrw,
    localSpentJpy,
    flightCostKrw,
    accommodationCostKrw,
    averageRating: report.averageRating ?? null,
    ratedCount: Number(report.ratedCount || 0),
    topVisitedNames: visitedList.slice(0, 5).map((e) => e.name).filter(Boolean),
    stampedFoodNames: stampedItems.slice(0, 6).map((s) => s.name).filter(Boolean),
    fileName: `osaka-trip-summary-${dateStamp}.png`,
    shareTitle: `${cityLabel} 2박 3일 여행 요약 카드`,
    shareText: `${cityLabel} 여행 완료! 방문 ${visitedCount}/${totalSpots}곳(${visitedPercent}%) · 먹거리 도장깨기 ${foodPercent}% · 총 지출 ¥${totalSpentJpy.toLocaleString('ko-KR')}`,
  };
}

// =========================================================================
// 1) 주변 맛집 룰렛·빠른 투표 결정 도우미
// =========================================================================
export const MIN_DECISION_CANDIDATES = 2;
export const MAX_DECISION_CANDIDATES = 4;

/** 주변 추천 맛집 결정 후보(2~4곳)에 항목을 담거나 이미 담겨 있으면 뺀다. */
export function toggleDecisionCandidate(candidates, item) {
  const list = Array.isArray(candidates) ? candidates.map((c) => ({ ...c })) : [];
  const cleanId = typeof item?.id === 'string' ? item.id.trim() : '';
  if (!cleanId) return list;

  const existingIdx = list.findIndex((c) => c.id === cleanId);
  if (existingIdx >= 0) {
    return list.filter((_, idx) => idx !== existingIdx);
  }
  if (list.length >= MAX_DECISION_CANDIDATES) {
    return list;
  }
  list.push({
    id: cleanId,
    name: String(item?.name || '추천 맛집').trim(),
    area: String(item?.area || '').trim(),
    zone: String(item?.zone || '').trim(),
    mapQuery: String(item?.mapQuery || item?.name || '').trim(),
    estimatedJpy: Math.max(0, Math.round(Number(item?.estimatedJpy || 0))),
    durationMin: Math.max(20, Math.round(Number(item?.durationMin || 60))),
    itemType: item?.itemType === 'sight' ? 'sight' : 'food',
  });
  return list;
}

/** 후보별 빠른 투표 표 수를 1표씩 올리고 상한(기본 3표)을 넘으면 0으로 순환한다. */
export function tallyDecisionQuickVote(votesMap, candidateId, maxVotes = 3) {
  const next = votesMap && typeof votesMap === 'object' && !Array.isArray(votesMap) ? { ...votesMap } : {};
  const cleanId = typeof candidateId === 'string' ? candidateId.trim() : '';
  if (!cleanId) return next;
  const cap = Math.max(1, Math.round(Number(maxVotes) || 3));
  const current = Math.max(0, Math.round(Number(next[cleanId] || 0)));
  next[cleanId] = current >= cap ? 0 : current + 1;
  return next;
}

/** 빠른 투표 결과를 집계해 1위 또는 동률 후보를 반환한다. */
export function pickDecisionWinnerByVote(candidates, votesMap) {
  const list = Array.isArray(candidates) ? candidates : [];
  if (list.length === 0) {
    return { winner: null, isTie: false, tiedCandidates: [], maxVotes: 0 };
  }
  let maxVotes = 0;
  for (const cand of list) {
    const count = Math.max(0, Math.round(Number(votesMap?.[cand.id] || 0)));
    if (count > maxVotes) maxVotes = count;
  }
  if (maxVotes <= 0) {
    return { winner: null, isTie: false, tiedCandidates: [], maxVotes: 0 };
  }
  const leaders = list.filter((cand) => Math.max(0, Math.round(Number(votesMap?.[cand.id] || 0))) === maxVotes);
  if (leaders.length > 1) {
    return { winner: null, isTie: true, tiedCandidates: leaders, maxVotes };
  }
  return { winner: leaders[0], isTie: false, tiedCandidates: leaders, maxVotes };
}

/** 후보 목록에서 난수(0<=r<1) 기반으로 룰렛 당첨 맛집 1곳을 결정한다. */
export function pickDecisionWinnerByRoulette(candidates, randomValue = Math.random()) {
  const list = Array.isArray(candidates) ? candidates : [];
  if (list.length === 0) {
    return { winner: null, winnerIndex: -1 };
  }
  const clamped = Number.isFinite(Number(randomValue))
    ? Math.max(0, Math.min(0.999999, Number(randomValue)))
    : 0;
  const winnerIndex = Math.floor(clamped * list.length);
  return {
    winner: list[winnerIndex] || list[0],
    winnerIndex,
  };
}

// =========================================================================
// 2) 귀국 요약 PNG 카드 스타일 템플릿(보딩패스·일본 영수증·기본)
// =========================================================================
export const SUMMARY_CARD_TEMPLATES = ['boarding', 'receipt', 'classic'];

export function sanitizeSummaryCardTemplate(val) {
  const clean = typeof val === 'string' ? val.trim() : '';
  return SUMMARY_CARD_TEMPLATES.includes(clean) ? clean : 'boarding';
}

// =========================================================================
// 3) 오사카 주요 역별 환승 생존 카드 (오프라인 1초 확인 데이터)
// =========================================================================
export const OSAKA_STATION_SURVIVAL_GUIDES = [
  {
    id: 'namba',
    shortLabel: '난바',
    name: '난바역 (난카이 · 미도스지 · 센니치마에선)',
    lines: '난카이 라피트/공항급행 · 지하철 미도스지·요쓰바시·센니치마에선',
    recommendedExits: '도톤보리·글리코 14번 출구 / 난카이 공항열차 3층 북개찰구 / 난바워크 B16~B22',
    elevatorTip: '난카이 3층 개찰구↔지하1층 미도스지선 통로는 남쪽 중앙 엘리베이터가 가장 가깝습니다. B14번 옆 백화점 엘리베이터도 지상 연결이 편합니다.',
    lockerTip: '난카이 난바역 2층 중앙개찰구 오른편 대형 코인라커존 + 지하1층 난바워크 동쪽·서쪽 라커(수하물 28인치 보관 다수).',
    icocaTip: 'ICOCA로 난카이 공항급행(¥970)은 바로 탑승 가능! 라피트 특급은 개찰 후 승강장 앞 창구·QR에서 특급권(¥520) 별도 확인.',
    keywords: ['난바', 'namba', '도톤보리', '구로몬', '호젠지', '닛폰바시', '난카이'],
  },
  {
    id: 'umeda',
    shortLabel: '우메다',
    name: '우메다·JR 오사카역 (미도스지 · JR · 한큐)',
    lines: 'JR 오사카환상선 · 지하철 미도스지/다니마치/요쓰바시선 · 한큐·한신',
    recommendedExits: '스카이빌딩 중앙북출구(미도스지 북개찰 5번) / 다이마루·그랑프론트 사우스게이트 / 헵파이브 한큐방면',
    elevatorTip: '미도스지선 북개찰구는 계단이 많아 캐리어 이동 시 남개찰구·JR 연락 브리지 엘리베이터를 타면 지상/백화점 연결이 수월합니다.',
    lockerTip: 'JR 오사카역 1층 중앙남출구·미도스지 남출구 옆 대형 라커(ICOCA 터치 결제 가능, 빈칸 LED 확인).',
    icocaTip: '‘우메다’는 지하철(우메다·히가시우메다·니시우메다)과 JR 오사카역 이름이 다릅니다! 스카이빌딩 도보 이동 시 JR 지하보도 안내판 확인.',
    keywords: ['우메다', 'umeda', '오사카역', '스카이빌딩', '공중정원', '나카자키', '한큐', '그랑프론트'],
  },
  {
    id: 'shinsaibashi',
    shortLabel: '신사이바시',
    name: '신사이바시·나가호리바시역 (미도스지 · 나가호리선)',
    lines: '지하철 미도스지선 · 나가호리쓰루미료쿠치선 · 요쓰바시선(요쓰바시역)',
    recommendedExits: '파르코·다이마루 4-B / 아메리카무라 7번 출구 / 상점가·오렌지스트리트 8번 출구',
    elevatorTip: '4-B(파르코 직결)와 북쪽 개찰구 쪽 대합실 엘리베이터를 이용하면 비·더위를 피해 지상으로 바로 올라갑니다.',
    lockerTip: '북개찰구·남개찰구 사이 대합실 벽면 코인라커와 파르코 지하 1층 물품보관소 이용.',
    icocaTip: '우메다·난바·덴노지까지 미도스지선(빨간 노선) 한 번으로 직통! 출퇴근 시간(08~09시·18~19시)엔 여성전용칸 위치만 확인.',
    keywords: ['신사이바시', 'shinsaibashi', '아메리카무라', '오렌지스트리트', '파르코', '다이마루', '클리닉'],
  },
  {
    id: 'kix',
    shortLabel: '간사이공항',
    name: '간사이국제공항역 (KIX 제1·제2터미널)',
    lines: '난카이 공항선(라피트·공항급행) · JR 하루카 특급',
    recommendedExits: '제1터미널 2층 연결통로 직진 → 공항역(파란 JR=왼편 / 주황 난카이=오른편)',
    elevatorTip: '2층 국제선 도착 로비에서 에스컬레이터로 2층 보행 브리지를 건너면 바로 공항역 개찰구 층과 단차 없이 연결됩니다.',
    lockerTip: '제1터미널 1층 남북 로비 및 2층 국내선 쪽 코인라커(여권·택배 카운터 인근 대형 라커 구비).',
    icocaTip: '아이폰 애플월렛 ICOCA 또는 KIX 티켓 카운터에서 ICOCA 충전(현금 전용 자판기 다수, ¥2,000~¥3,000 충전 추천).',
    keywords: ['공항', '간사이', 'kix', '입국', '출국', '하루카', '라피트', 'airport'],
  },
  {
    id: 'tennoji',
    shortLabel: '덴노지·신세카이',
    name: '덴노지·도부쓰엔마에·에비스초 (신세카이·하루카스)',
    lines: '지하철 미도스지선 · 사카이스지선 · JR 하루카/환상선',
    recommendedExits: '아베노 하루카스 9·10번 출구 / 츠텐카쿠(에비스초 3번·도부쓰엔마에 1번)',
    elevatorTip: '덴노지역 미도스지선 동개찰구→아베노 하루카스 B1 직결 엘리베이터가 전망대·긴테쓰백화점으로 가장 빠릅니다.',
    lockerTip: 'JR 덴노지역 중앙개찰구 앞 대형 라커존 · 하루카스 2층 코인라커(쇼핑/전망대 전 보관 편리).',
    icocaTip: '도부쓰엔마에·에비스초는 사카이스지선(갈색)↔미도스지선(빨간선) 환승이 편리하며, 밤 늦은 시간은 큰길(사카이스지)로 이동하세요.',
    keywords: ['덴노지', '텐노지', '신세카이', '츠텐카쿠', '하루카스', '도부쓰엔마에', '에비스초'],
  },
];

/** 스팟 또는 선택 역 ID에 맞는 오사카 주요 역별 환승 생존 가이드를 반환한다. */
export function resolveStationSurvivalGuide(spot = null, activeData = null, overrideStationId = '') {
  const cleanOverride = typeof overrideStationId === 'string' ? overrideStationId.trim().toLowerCase() : '';
  if (cleanOverride) {
    const direct = OSAKA_STATION_SURVIVAL_GUIDES.find((st) => st.id === cleanOverride);
    if (direct) {
      return { station: direct, stations: OSAKA_STATION_SURVIVAL_GUIDES };
    }
  }
  const haystack = [
    spot?.zone,
    spot?.area,
    spot?.name,
    spot?.transitFromPrev,
    spot?.id,
    activeData?.accommodation?.area,
    activeData?.accommodation?.name,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  for (const st of OSAKA_STATION_SURVIVAL_GUIDES) {
    if (st.keywords.some((kw) => haystack.includes(kw))) {
      return { station: st, stations: OSAKA_STATION_SURVIVAL_GUIDES };
    }
  }
  return { station: OSAKA_STATION_SURVIVAL_GUIDES[0], stations: OSAKA_STATION_SURVIVAL_GUIDES };
}

// =========================================================================
// 4) 먹거리 도장깨기 역 스탬프 미식 등급 배지
// =========================================================================
export function resolveFoodStampRank(completedCount = 0, totalCount = 0) {
  const done = Math.max(0, Math.round(Number(completedCount || 0)));
  const total = Math.max(0, Math.round(Number(totalCount || 0)));
  const percent = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;

  if (total > 0 && done >= total) {
    return {
      tier: 'master',
      badgeIcon: '👑',
      title: '쿠이다오레 마스터',
      nextHint: '오사카 먹거리 정복 100% 달성!',
      percent: 100,
    };
  }
  if (percent >= 75) {
    return {
      tier: 'artisan',
      badgeIcon: '🔥',
      title: '오사카 식도락 장인',
      nextHint: `${Math.max(1, total - done)}곳만 더 모으면 마스터!`,
      percent,
    };
  }
  if (percent >= 40) {
    return {
      tier: 'hunter',
      badgeIcon: '🍜',
      title: '오사카 미식 헌터',
      nextHint: '도장 절반 돌파 · 다음 등급까지 직진!',
      percent,
    };
  }
  if (done > 0) {
    return {
      tier: 'explorer',
      badgeIcon: '🥢',
      title: '도톤보리 탐험가',
      nextHint: '첫 먹방 도장을 찍었습니다!',
      percent,
    };
  }
  return {
    tier: 'rookie',
    badgeIcon: '🍙',
    title: '오사카 입문자',
    nextHint: '첫 맛집을 완료하거나 도장을 찍어 보세요.',
    percent: 0,
  };
}

// =========================================================================
// 엔화 잔돈 결제 도우미 (동전·지폐 조합 & 거스름돈 안내)
// =========================================================================
export const YEN_DENOM_LIST = [...YEN_DENOMINATIONS];

export function saveYenWalletHoldings(state, patch = {}) {
  return updateYenWallet(state, patch);
}

export function commitYenPaymentPlan(state, paymentResult) {
  return applyYenPaymentToWallet(state, paymentResult);
}

export const YEN_DENOMINATION_META = {
  10000: { denom: 10000, kind: 'bill', label: '1만엔 지폐', shortLabel: '¥10,000', colorClass: 'is-bill-10k', hasHole: false },
  5000: { denom: 5000, kind: 'bill', label: '5천엔 지폐', shortLabel: '¥5,000', colorClass: 'is-bill-5k', hasHole: false },
  1000: { denom: 1000, kind: 'bill', label: '천엔 지폐', shortLabel: '¥1,000', colorClass: 'is-bill-1k', hasHole: false },
  500: { denom: 500, kind: 'coin', label: '500엔 동전', shortLabel: '¥500', colorClass: 'is-coin-500', hasHole: false },
  100: { denom: 100, kind: 'coin', label: '100엔 동전', shortLabel: '¥100', colorClass: 'is-coin-100', hasHole: false },
  50: { denom: 50, kind: 'coin', label: '50엔 동전', shortLabel: '¥50', colorClass: 'is-coin-50', hasHole: true },
  10: { denom: 10, kind: 'coin', label: '10엔 동전', shortLabel: '¥10', colorClass: 'is-coin-10', hasHole: false },
  5: { denom: 5, kind: 'coin', label: '5엔 동전', shortLabel: '¥5', colorClass: 'is-coin-5', hasHole: true },
  1: { denom: 1, kind: 'coin', label: '1엔 동전', shortLabel: '¥1', colorClass: 'is-coin-1', hasHole: false },
};

function breakdownYenAmount(amountJpy) {
  let rem = Math.max(0, Math.round(Number(amountJpy || 0)));
  const out = createEmptyYenWallet();
  for (const denom of YEN_DENOMINATIONS) {
    if (rem <= 0) break;
    const cnt = Math.floor(rem / denom);
    if (cnt > 0) {
      out[denom] = cnt;
      rem -= cnt * denom;
    }
  }
  return out;
}

function walletMapToItems(map) {
  const items = [];
  for (const denom of YEN_DENOMINATIONS) {
    const qty = Math.max(0, Math.round(Number(map?.[denom] || 0)));
    if (qty <= 0) continue;
    items.push({
      ...YEN_DENOMINATION_META[denom],
      qty,
      subtotalJpy: denom * qty,
    });
  }
  return items;
}

/** 결제할 엔화 금액에 대해 동전·지폐 조합(보유 지갑 최적화·지정 지불액·딱 맞춘 조합)과 거스름돈을 계산한다. */
export function buildYenPaymentHelperPlan({ targetJpy, holdings = null, paidOverrideJpy = null } = {}) {
  const parsedTarget = Math.round(Number(targetJpy));
  if (!Number.isFinite(parsedTarget) || parsedTarget < 1 || parsedTarget > 10000000) {
    return {
      ok: false,
      reason: 'invalid-target',
      message: '결제할 엔화 금액을 1엔 이상 정수로 입력해 주세요.',
      walletTotalJpy: 0,
      quickTenderOptions: [],
      payItems: [],
      changeItems: [],
    };
  }

  const wallet = sanitizeYenWallet(holdings);
  let walletTotalJpy = 0;
  for (const denom of YEN_DENOMINATIONS) {
    walletTotalJpy += denom * wallet[denom];
  }

  const tenderSet = new Set([parsedTarget]);
  for (const step of [500, 1000, 5000, 10000]) {
    const roundedUp = Math.ceil(parsedTarget / step) * step;
    if (roundedUp > parsedTarget && tenderSet.size < 5) {
      tenderSet.add(roundedUp);
    }
  }
  const quickTenderOptions = Array.from(tenderSet).sort((a, b) => a - b);
  const exactPay = breakdownYenAmount(parsedTarget);

  const cleanOverride = Math.round(Number(paidOverrideJpy));
  if (Number.isFinite(cleanOverride) && cleanOverride >= parsedTarget) {
    const used = breakdownYenAmount(cleanOverride);
    const changeJpy = cleanOverride - parsedTarget;
    const changeBreakdown = breakdownYenAmount(changeJpy);
    return {
      ok: true,
      mode: 'custom-tender',
      targetJpy: parsedTarget,
      paidJpy: cleanOverride,
      changeJpy,
      walletTotalJpy,
      shortageJpy: 0,
      used,
      changeBreakdown,
      exactPay,
      payItems: walletMapToItems(used),
      changeItems: walletMapToItems(changeBreakdown),
      quickTenderOptions,
      remainingCoinCount: null,
      afterWallet: null,
      message:
        changeJpy === 0
          ? `¥${parsedTarget.toLocaleString('ko-KR')} 딱 맞는 조합입니다.`
          : `¥${cleanOverride.toLocaleString('ko-KR')} 지불 시 거스름돈 ¥${changeJpy.toLocaleString('ko-KR')}`,
    };
  }

  if (walletTotalJpy >= parsedTarget) {
    const optRes = computeOptimalYenPayment(wallet, parsedTarget);
    if (optRes && optRes.ok) {
      return {
        ok: true,
        mode: 'wallet',
        targetJpy: parsedTarget,
        paidJpy: optRes.paidJpy,
        changeJpy: optRes.changeJpy,
        walletTotalJpy,
        shortageJpy: 0,
        used: optRes.used,
        changeBreakdown: optRes.changeBreakdown,
        exactPay,
        payItems: walletMapToItems(optRes.used),
        changeItems: walletMapToItems(optRes.changeBreakdown),
        quickTenderOptions,
        remainingCoinCount: optRes.remainingCoinCount,
        afterWallet: optRes.afterWallet,
        message:
          optRes.changeJpy === 0
            ? `내 지갑 동전·지폐로 딱 맞게 결제하고 동전 ${optRes.remainingCoinCount}개가 남습니다.`
            : `내 지갑 기준 최적 지불 조합 (결제 후 남은 동전 ${optRes.remainingCoinCount}개)`,
      };
    }
  }

  const shortageJpy = walletTotalJpy > 0 ? Math.max(0, parsedTarget - walletTotalJpy) : 0;
  return {
    ok: true,
    mode: walletTotalJpy > 0 ? 'insufficient' : 'exact',
    targetJpy: parsedTarget,
    paidJpy: parsedTarget,
    changeJpy: 0,
    walletTotalJpy,
    shortageJpy,
    used: exactPay,
    changeBreakdown: createEmptyYenWallet(),
    exactPay,
    payItems: walletMapToItems(exactPay),
    changeItems: [],
    quickTenderOptions,
    remainingCoinCount: null,
    afterWallet: null,
    message:
      walletTotalJpy > 0
        ? `내 지갑 보유액(¥${walletTotalJpy.toLocaleString('ko-KR')})이 ¥${shortageJpy.toLocaleString('ko-KR')} 부족해 표준 조합을 표시합니다.`
        : `¥${parsedTarget.toLocaleString('ko-KR')} 표준 지불 조합입니다. 위 칩으로 지폐 내고 거스름돈도 계산해 보세요.`,
  };
}

// =========================================================================
// 상단 1탭 경량 빠른 명령 팔레트 (스팟·맛집·회화 통합 검색 & 현장 액션)
// =========================================================================
export function searchQuickCommandPalette({
  query = '',
  state = null,
  tripData = null,
  forceRain = false,
  fieldFocusMode = false,
} = {}) {
  const safeData = tripData || {};
  const cleanQuery = String(query ?? '')
    .replace(/[\u3000\u00A0]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const qLower = cleanQuery.toLowerCase();
  const matchesQuery = (fields = []) => {
    if (!qLower) return true;
    return fields.some((f) => String(f || '').toLowerCase().includes(qLower));
  };

  const allActions = [
    {
      cmd: 'shift-30',
      icon: '⏰',
      label: '현재 일정 30분 미루기',
      hint: '현재 일차 남은 일정 시각 +30분',
      keywords: '30분 미루기 지연 시간 연기 늦음 shift',
    },
    {
      cmd: 'toggle-rain',
      icon: forceRain ? '☀️' : '☔',
      label: forceRain ? '우천모드 끄기' : '우천모드 켜기',
      hint: forceRain ? '맑은 기본 일정 표시로 복귀' : '야외 스팟 실내 대안 추천 표시',
      keywords: '우천 비 비올때 실내 날씨 rain',
    },
    {
      cmd: 'quick-expense',
      icon: '💴',
      label: '빠른 지출 등록',
      hint: '화면 이동 없이 현재 팔레트에서 바로 입력',
      keywords: '지출 돈 결제 입력 예산 엔화 추가',
    },
    {
      cmd: 'toggle-focus',
      icon: '☀️',
      label: fieldFocusMode ? '현장 집중 보기 끄기' : '현장 집중 보기 켜기',
      hint: '야외 고대비 · 장소명/시간/길찾기 크게',
      keywords: '현장 집중 고대비 야외 햇빛 focus',
    },
    {
      cmd: 'open-yen-helper',
      icon: '🪙',
      label: '엔화 잔돈 결제 도우미',
      hint: '동전·지폐 조합 및 거스름돈 계산',
      keywords: '잔돈 동전 거스름돈 엔화 지폐 yen',
    },
    {
      cmd: 'open-taxi-hotel',
      icon: '🚕',
      label: '숙소 주소 제시 카드',
      hint: '택시 기사에게 큰 일본어 주소 바로 보여주기',
      keywords: '택시 숙소 호텔 주소 일본어 카드 taxi hotel',
    },
  ];
  const actions = allActions.filter((act) => matchesQuery([act.label, act.hint, act.keywords]));

  // 1) 일정 스팟 통합 검색
  const days = Array.isArray(safeData.days) ? safeData.days : [];
  const allSpots = [];
  for (const day of days) {
    const evalDay = evaluateDaySchedule(day, state, safeData);
    for (const sp of evalDay.spots || []) {
      if (!sp || sp.skipped) continue;
      allSpots.push({
        dayId: day.id,
        dayShortLabel: day.shortLabel || day.id,
        spotId: sp.id,
        name: sp.name,
        area: sp.area || '',
        effectiveTime: sp.effectiveTime || sp.time || '',
        signature: sp.signature || '',
        tip: sp.tip || '',
        completed: Boolean(sp.completed),
      });
    }
  }
  const spots = cleanQuery
    ? allSpots
        .filter((sp) => matchesQuery([sp.name, sp.area, sp.signature, sp.tip, sp.dayShortLabel]))
        .slice(0, 6)
    : allSpots.filter((sp) => !sp.completed).slice(0, 3);

  // 2) 주변 추천 맛집 통합 검색
  const foods = [];
  if (cleanQuery) {
    const seenFoodIds = new Set();
    const foodSources = [
      ...Object.entries(safeData.nearbyFoodPool || {}),
      ...Object.entries(safeData.nearbyExtraFoodPool || {}),
    ];
    for (const [zone, list] of foodSources) {
      if (!Array.isArray(list)) continue;
      for (const item of list) {
        if (!item || !item.id || seenFoodIds.has(item.id)) continue;
        if (
          matchesQuery([
            item.name,
            item.area,
            item.signature,
            item.highlight,
            item.tip,
            item.foodCategory,
            zone,
          ])
        ) {
          seenFoodIds.add(item.id);
          foods.push({
            id: item.id,
            name: item.name,
            area: item.area || '',
            zone: item.zone || zone,
            signature: item.signature || item.highlight || '',
            estimatedJpy: Math.round(Number(item.estimatedJpy || 0)),
            durationMin: Math.round(Number(item.durationMin || 60)),
            mapQuery: item.mapQuery || item.name,
          });
          if (foods.length >= 6) break;
        }
      }
      if (foods.length >= 6) break;
    }
  }

  // 3) 일본어 회화 통합 검색
  const rawPhrases = Array.isArray(safeData.diningPhrases) ? safeData.diningPhrases : [];
  const phrases = (
    cleanQuery
      ? rawPhrases
          .filter((p) => matchesQuery([p?.ko, p?.jp, p?.pron, p?.category, p?.situation]))
          .slice(0, 6)
      : rawPhrases.slice(0, 2)
  ).map((p) => ({
    id: p.id,
    category: p.category || '',
    ko: p.ko || '',
    jp: p.jp || '',
    pron: p.pron || '',
  }));

  return {
    query: cleanQuery,
    actions,
    spots,
    foods,
    phrases,
    totalMatches: actions.length + spots.length + foods.length + phrases.length,
  };
}

// ============================================================
// 기능 1: 1~3일차 초슬림 시간 밀도 바 (도보·이동 / 체류 / 여유)
// ============================================================

export function buildTripTimeDensityBars(tripData, state) {
  const safeData = tripData || {};
  const days = Array.isArray(safeData.days) ? safeData.days : [];
  const tightDayIds = [];

  const resultDays = days.map((day) => {
    const dayEval = evaluateDaySchedule(day, state, safeData);
    const activeSpots = (dayEval?.spots || []).filter((sp) => !sp?.skipped);
    let totalTransitMin = 0;
    let totalStayMin = 0;
    let totalSlackMin = 0;
    let prevEndMin = null;

    const rawSegments = activeSpots.map((sp, idx) => {
      const legMin = Math.max(
        0,
        Math.round(Number(sp.legMin ?? sp.activeTransit?.durationMin ?? 0)),
      );
      const stayMin = Math.max(15, Math.round(Number(sp.durationMin || 45)));
      const startMin = Number.isFinite(sp.effectiveMin) ? sp.effectiveMin : null;
      let gapMin = 0;
      if (idx > 0 && prevEndMin !== null && startMin !== null) {
        const rawGap = startMin - prevEndMin - legMin;
        if (rawGap > 0) {
          gapMin = Math.min(180, Math.round(rawGap));
        }
      }
      if (startMin !== null) {
        prevEndMin = startMin + stayMin;
      } else if (prevEndMin !== null) {
        prevEndMin += legMin + stayMin;
      }

      totalTransitMin += legMin;
      totalStayMin += stayMin;
      totalSlackMin += gapMin;

      const isTight = !sp.completed && (legMin >= 35 || (idx > 0 && gapMin === 0 && legMin >= 20));
      return {
        type: 'stay',
        dayId: day.id,
        spotId: sp.id,
        label: String(sp.name || '').split(' → ')[0] || sp.id,
        timeLabel: sp.effectiveTime || sp.time || '',
        stayMin,
        transitMin: legMin,
        slackMin: gapMin,
        weight: stayMin + legMin,
        isTight,
        completed: Boolean(sp.completed),
      };
    });

    const totalSpanMin = Math.max(1, totalTransitMin + totalStayMin + totalSlackMin);
    const transitPct = Math.round((totalTransitMin / totalSpanMin) * 100);
    const stayPct = Math.min(100 - transitPct, Math.round((totalStayMin / totalSpanMin) * 100));
    const slackPct = Math.max(0, 100 - transitPct - stayPct);

    let densityLevel = 'balanced';
    let densityLabel = '적정';
    if (activeSpots.length > 0 && (slackPct <= 10 || transitPct >= 35 || activeSpots.length >= 7)) {
      densityLevel = 'tight';
      densityLabel = '빡빡';
      tightDayIds.push(day.id);
    } else if (activeSpots.length === 0 || (slackPct >= 22 && transitPct <= 22)) {
      densityLevel = 'relaxed';
      densityLabel = '여유';
    }

    const totalWeight = rawSegments.reduce((acc, s) => acc + Math.max(15, s.weight), 0) || 1;
    const rawPcts = rawSegments.map((s) => Math.max(6, Math.round((Math.max(15, s.weight) / totalWeight) * 100)));
    const pctSum = rawPcts.reduce((acc, v) => acc + v, 0) || 1;
    const segments = rawSegments.map((s, idx) => ({
      ...s,
      pct: Math.round((rawPcts[idx] / pctSum) * 1000) / 10,
    }));

    return {
      dayId: day.id,
      shortLabel: day.shortLabel || day.id,
      dateLabel: day.dateLabel || '',
      spotCount: activeSpots.length,
      transitMin: totalTransitMin,
      stayMin: totalStayMin,
      slackMin: totalSlackMin,
      totalSpanMin: activeSpots.length > 0 ? totalSpanMin : 0,
      transitPct: activeSpots.length > 0 ? transitPct : 0,
      stayPct: activeSpots.length > 0 ? stayPct : 0,
      slackPct: activeSpots.length > 0 ? slackPct : 100,
      densityLevel,
      densityLabel,
      segments,
    };
  });

  return {
    days: resultDays,
    tightDayIds,
  };
}

// ============================================================
// 기능 2: 관심 맛집 2~3곳 나란히 비교 순수 헬퍼
// ============================================================

export const MIN_COMPARE_FOODS = 2;
export const MAX_COMPARE_FOODS = 3;

function parseWalkMinutesFromText(text) {
  const str = String(text || '');
  const minMatch = str.match(/도보\s*(\d+)\s*분/) || str.match(/(\d+)\s*분/);
  if (minMatch) return Number(minMatch[1]);
  const mMatch = str.match(/(\d+)\s*m\b/i);
  if (mMatch) return Math.max(1, Math.round(Number(mMatch[1]) / 80));
  return Infinity;
}

export function toggleFoodCompareItem(list, item) {
  const current = Array.isArray(list) ? list : [];
  const itemId = typeof item?.id === 'string' ? item.id.trim() : '';
  if (!itemId) {
    return { items: [...current], action: 'invalid', limitReached: false };
  }

  const exists = current.some((entry) => entry && entry.id === itemId);
  if (exists) {
    return {
      items: current.filter((entry) => entry && entry.id !== itemId),
      action: 'removed',
      limitReached: false,
    };
  }

  if (current.length >= MAX_COMPARE_FOODS) {
    return {
      items: [...current],
      action: 'limit',
      limitReached: true,
    };
  }

  const normalized = {
    id: itemId,
    name: String(item.name || '').trim() || '맛집',
    area: String(item.area || '').trim(),
    zone: String(item.zone || '').trim(),
    signature: String(item.signature || item.highlight || '').trim(),
    estimatedJpy: Math.max(0, Math.round(Number(item.estimatedJpy || 0))),
    durationMin: Math.max(15, Math.round(Number(item.durationMin || 60))),
    closeTime: String(item.closeTime || '').trim(),
    openHours: String(item.openHours || '').trim(),
    walkHint: String(item.walkHint || '').trim(),
    distanceLabel: String(item.distanceLabel || '').trim(),
    distanceMeters:
      item.distanceMeters !== null && item.distanceMeters !== undefined && item.distanceMeters !== '' && Number.isFinite(Number(item.distanceMeters))
        ? Math.round(Number(item.distanceMeters))
        : null,
    tip: String(item.tip || '').trim(),
    peakNote: String(item.peakNote || '').trim(),
    holidayNote: String(item.holidayNote || '').trim(),
    mapQuery: String(item.mapQuery || item.name || '').trim(),
    sourceType: item.sourceType === 'planb' ? 'planb' : 'nearby',
    sourceSpotId: String(item.sourceSpotId || '').trim(),
    planBId: String(item.planBId || '').trim(),
  };

  return {
    items: [...current, normalized],
    action: 'added',
    limitReached: false,
  };
}

export function buildFoodCompareMatrix(items, travelerCount = 3, exchangeRate = 9.2) {
  const safeList = Array.isArray(items) ? items.filter(Boolean).slice(0, MAX_COMPARE_FOODS) : [];
  const count = clampTravelerCount(travelerCount, 3);
  const rate = sanitizeExchangeRate(exchangeRate, 9.2);

  const enriched = safeList.map((it) => {
    const totalJpy = Math.max(0, Math.round(Number(it.estimatedJpy || 0)));
    const perPersonJpy = totalJpy > 0 ? Math.round(totalJpy / count) : 0;
    const perPersonKrw = Math.round(perPersonJpy * rate);
    const hoursLabel = it.openHours || (it.closeTime ? `영업 ~${it.closeTime}` : '현지 영업시간 확인');
    const walkLabel = it.distanceLabel || it.walkHint || (it.area ? `${it.area} 인근` : '도보 이동 확인');
    const signatureLabel = it.signature || it.highlight || '대표 메뉴 현장 확인';
    const waitingTip =
      [it.peakNote, it.tip, it.holidayNote].filter(Boolean).join(' · ') ||
      '피크 시간(12~13시·18~19시) 전후 방문 추천';
    const rawMeters = Number(it.distanceMeters);
    const walkMinFallback = parseWalkMinutesFromText(walkLabel);
    const distanceRankValue =
      it.distanceMeters !== null && it.distanceMeters !== undefined && Number.isFinite(rawMeters)
        ? rawMeters
        : Number.isFinite(walkMinFallback)
          ? walkMinFallback * 80
          : Infinity;

    return {
      ...it,
      totalJpy,
      perPersonJpy,
      perPersonKrw,
      hoursLabel,
      walkLabel,
      signatureLabel,
      waitingTip,
      distanceRankValue,
      isCheapest: false,
      isClosest: false,
    };
  });

  if (enriched.length >= MIN_COMPARE_FOODS) {
    const priced = enriched.filter((it) => it.perPersonJpy > 0);
    if (priced.length >= 2) {
      const minPrice = Math.min(...priced.map((it) => it.perPersonJpy));
      enriched.forEach((it) => {
        if (it.perPersonJpy > 0 && it.perPersonJpy === minPrice) it.isCheapest = true;
      });
    }
    const distanced = enriched.filter((it) => Number.isFinite(it.distanceRankValue));
    if (distanced.length >= 2) {
      const minDist = Math.min(...distanced.map((it) => it.distanceRankValue));
      enriched.forEach((it) => {
        if (it.distanceRankValue === minDist) it.isClosest = true;
      });
    }
  }

  return {
    items: enriched,
    count: enriched.length,
    canCompare: enriched.length >= MIN_COMPARE_FOODS,
    maxItems: MAX_COMPARE_FOODS,
    travelerCount: count,
  };
}

// ============================================================
// 기능 3: 남은 미완료 일정 원클릭 재정렬 프리셋
// ============================================================

export const SCHEDULE_REORDER_PRESETS = [
  { id: 'min-walk', label: '🚶 도보 최소화', desc: '앞 스팟에서 가까운 순으로 동선 압축' },
  { id: 'food-focus', label: '🍜 먹방 집중', desc: '식사·카페 스팟을 앞 순서로 우선 배치' },
  { id: 'indoor-first', label: '☔ 실내 위주', desc: '실내·아케이드·백화점을 앞으로, 야외를 뒤로 배치' },
];

function isFoodSpotForPreset(spot, evalView = null) {
  if (!spot) return false;
  if (spot.isFoodSpot || spot.spotType === 'restaurant' || spot.spotType === 'cafe') return true;
  const text = `${spot.costCategory || ''} ${spot.category || ''} ${evalView?.name || spot.name || ''} ${spot.signature || ''}`;
  return /(food|식비|식사|먹방|맛집|카페|라멘|스시|이자카야|타코야키|디저트|카레|규카츠)/i.test(text);
}

function isIndoorSpotForPreset(spot, evalView = null) {
  if (!spot) return false;
  if (spot.indoor === true) return true;
  if (spot.indoor === false) return false;
  const text = `${evalView?.name || spot.name || ''} ${spot.category || ''} ${spot.area || ''} ${spot.signature || ''}`;
  if (/(공원|오사카성|크루즈|야외|전망|산책|강변|도톤보리 리버)/i.test(text) && !/(백화점|몰|식당|카페|라멘|돈키호테)/i.test(text)) {
    return false;
  }
  return Boolean(
    spot.isFoodSpot ||
      spot.spotType === 'restaurant' ||
      spot.spotType === 'cafe' ||
      spot.spotType === 'shopping' ||
      /(실내|백화점|아케이드|쇼핑|식당|카페|시장|박물관|수족관|온천|돈키호테|한큐|다이마루|난바워크|파르코|클리닉|체크인|호텔|숙소)/i.test(
        text,
      ),
  );
}

function estimatePresetLegMinutes(spotA, spotB, tripData) {
  if (!spotA || !spotB) return 0;
  const cA = getSpotCoords(spotA, tripData);
  const cB = getSpotCoords(spotB, tripData);
  if (cA && cB) {
    const meters = calculateDistanceMeters(cA, cB);
    if (meters !== null) {
      if (meters <= 1200) {
        return Math.max(4, Math.round(meters / 75));
      }
      return Math.max(12, Math.round(meters / 280) + 6);
    }
  }
  if (spotA.zone && spotB.zone && spotA.zone === spotB.zone) return 8;
  return 22;
}

function sortGroupNearestNeighbor(group, anchorSpot, tripData) {
  if (group.length <= 1) return [...group];
  const remaining = [...group];
  const ordered = [];
  let cursor = anchorSpot || remaining.shift();
  if (!anchorSpot && cursor) {
    ordered.push(cursor);
  }
  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestMin = Infinity;
    for (let i = 0; i < remaining.length; i += 1) {
      const distMin = estimatePresetLegMinutes(cursor, remaining[i], tripData);
      if (distMin < bestMin) {
        bestMin = distMin;
        bestIdx = i;
      }
    }
    const [picked] = remaining.splice(bestIdx, 1);
    ordered.push(picked);
    cursor = picked;
  }
  return ordered;
}

export function buildScheduleReorderPreview(day, state, tripData, presetId = 'min-walk') {
  const safePreset = SCHEDULE_REORDER_PRESETS.find((p) => p.id === presetId) || SCHEDULE_REORDER_PRESETS[0];
  if (!day || !Array.isArray(day.spots)) {
    return {
      presetId: safePreset.id,
      presetLabel: safePreset.label,
      dayId: day?.id || '',
      movableCount: 0,
      lockedCount: 0,
      beforeTransitMin: 0,
      afterTransitMin: 0,
      deltaMin: 0,
      prevOrderIds: [],
      nextOrderIds: [],
      beforeNames: [],
      afterNames: [],
      changedCount: 0,
      canApply: false,
    };
  }

  const orderedSpots = getOrderedDaySpots(day, state);
  const dayEval = evaluateDaySchedule(day, state, tripData);
  const evalMap = new Map((dayEval?.spots || []).map((sp) => [sp.id, sp]));
  const spotMap = new Map(orderedSpots.map((sp) => [sp.id, sp]));

  const isLockedSpot = (sp) => {
    const ev = evalMap.get(sp.id);
    if (ev?.completed || ev?.skipped) return true;
    if (sp.isFixedTime || sp.travelLeg || sp.requiresBooking === 'flight' || sp.requiresBooking === 'clinic') {
      return true;
    }
    return false;
  };

  const prevOrderIds = orderedSpots.map((sp) => sp.id);
  const movableSlots = [];
  const movableSpots = [];
  let lockedCount = 0;

  orderedSpots.forEach((sp, idx) => {
    if (isLockedSpot(sp)) {
      lockedCount += 1;
    } else {
      movableSlots.push(idx);
      movableSpots.push(sp);
    }
  });

  const firstMovableIdx = movableSlots.length > 0 ? movableSlots[0] : -1;
  let anchorSpot = null;
  for (let i = firstMovableIdx - 1; i >= 0; i -= 1) {
    const cand = orderedSpots[i];
    if (!evalMap.get(cand.id)?.skipped) {
      anchorSpot = cand;
      break;
    }
  }

  let sortedMovable = [];
  if (movableSpots.length <= 1) {
    sortedMovable = [...movableSpots];
  } else if (safePreset.id === 'food-focus') {
    const foodGroup = movableSpots.filter((sp) => isFoodSpotForPreset(sp, evalMap.get(sp.id)));
    const otherGroup = movableSpots.filter((sp) => !isFoodSpotForPreset(sp, evalMap.get(sp.id)));
    const orderedFood = sortGroupNearestNeighbor(foodGroup, anchorSpot, tripData);
    const nextAnchor = orderedFood.length > 0 ? orderedFood[orderedFood.length - 1] : anchorSpot;
    const orderedOther = sortGroupNearestNeighbor(otherGroup, nextAnchor, tripData);
    sortedMovable = [...orderedFood, ...orderedOther];
  } else if (safePreset.id === 'indoor-first') {
    const indoorGroup = movableSpots.filter((sp) => isIndoorSpotForPreset(sp, evalMap.get(sp.id)));
    const outdoorGroup = movableSpots.filter((sp) => !isIndoorSpotForPreset(sp, evalMap.get(sp.id)));
    const orderedIndoor = sortGroupNearestNeighbor(indoorGroup, anchorSpot, tripData);
    const nextAnchor = orderedIndoor.length > 0 ? orderedIndoor[orderedIndoor.length - 1] : anchorSpot;
    const orderedOutdoor = sortGroupNearestNeighbor(outdoorGroup, nextAnchor, tripData);
    sortedMovable = [...orderedIndoor, ...orderedOutdoor];
  } else {
    sortedMovable = sortGroupNearestNeighbor(movableSpots, anchorSpot, tripData);
  }

  const nextOrderIds = [...prevOrderIds];
  movableSlots.forEach((slotIdx, i) => {
    if (sortedMovable[i]) {
      nextOrderIds[slotIdx] = sortedMovable[i].id;
    }
  });

  const calcTotalTransitMin = (ids) => {
    const active = ids
      .map((id) => spotMap.get(id))
      .filter((sp) => sp && !evalMap.get(sp.id)?.skipped);
    let total = 0;
    for (let i = 1; i < active.length; i += 1) {
      total += estimatePresetLegMinutes(active[i - 1], active[i], tripData);
    }
    return total;
  };

  const beforeTransitMin = calcTotalTransitMin(prevOrderIds);
  const afterTransitMin = calcTotalTransitMin(nextOrderIds);
  const deltaMin = afterTransitMin - beforeTransitMin;
  const changedCount = prevOrderIds.reduce((cnt, id, idx) => (nextOrderIds[idx] !== id ? cnt + 1 : cnt), 0);

  const pickNames = (ids) =>
    ids
      .filter((id) => !isLockedSpot(spotMap.get(id)))
      .map((id) => String(evalMap.get(id)?.name || spotMap.get(id)?.name || id).split(' → ')[0]);

  return {
    presetId: safePreset.id,
    presetLabel: safePreset.label,
    presetDesc: safePreset.desc,
    dayId: day.id,
    movableCount: movableSpots.length,
    lockedCount,
    beforeTransitMin,
    afterTransitMin,
    deltaMin,
    prevOrderIds,
    nextOrderIds,
    beforeNames: pickNames(prevOrderIds),
    afterNames: pickNames(nextOrderIds),
    changedCount,
    canApply: movableSpots.length >= 2 && changedCount > 0,
  };
}

// ============================================================
// 기능 4: 예산·정산 경량 SVG 시각화 대시보드
// ============================================================

export function buildBudgetVisualDashboard(summary, state, tripData, options = {}) {
  const safeSummary = summary || {};
  const safeData = tripData || {};
  const rate = sanitizeExchangeRate(state?.settings?.exchangeRate, 9.2);
  const travelerCount = clampTravelerCount(
    safeSummary.travelerCount ?? state?.settings?.travelerCount,
    clampTravelerCount(safeData?.meta?.travelerCount, 3),
  );

  const actualBuckets = { food: 0, transit: 0, shopping: 0, other: 0 };
  const estimatedBuckets = { food: 0, transit: 0, shopping: 0, other: 0 };

  const addBucket = (buckets, key, amount) => {
    const clean = Math.max(0, Math.round(Number(amount || 0)));
    if (clean > 0 && buckets[key] !== undefined) {
      buckets[key] += clean;
    }
  };

  const classifyCategory = (rawCat, nameHint = '') => {
    if (isShoppingExpenseCategory(rawCat) || isShoppingExpenseCategory(nameHint)) return 'shopping';
    const mapped = mapExpenseCategoryToKey(rawCat);
    if (mapped === 'food') return 'food';
    if (mapped === 'transit') return 'transit';
    return 'other';
  };

  addBucket(actualBuckets, 'other', safeSummary.flightCostJpy || 0);
  addBucket(actualBuckets, 'other', safeSummary.accommodationCostJpy || 0);

  for (const item of state?.extraExpenses || []) {
    const amt = Math.round(Number(item?.amountJpy || 0));
    if (amt > 0) {
      const bucketKey = classifyCategory(item.category, item.label);
      addBucket(actualBuckets, bucketKey, amt);
    }
  }

  for (const day of safeData.days || []) {
    const spots = getOrderedDaySpots(day, state);
    for (const spot of spots) {
      const view = resolveSpotView(spot, state, day.id, safeData);
      if (view.skipped) continue;
      const bucketKey = classifyCategory(view.costCategory, view.name);
      if (view.actualJpy !== null && view.actualJpy > 0) {
        addBucket(actualBuckets, bucketKey, view.actualJpy);
      }
      addBucket(estimatedBuckets, bucketKey, view.estimatedJpy || 0);
      if ((view.transitCostJpy || 0) > 0) {
        addBucket(estimatedBuckets, 'transit', view.transitCostJpy);
      }
    }
  }

  const actualTotalJpy = Object.values(actualBuckets).reduce((acc, v) => acc + v, 0);
  const estimatedTotalJpy = Object.values(estimatedBuckets).reduce((acc, v) => acc + v, 0);
  const mode = actualTotalJpy > 0 ? 'actual' : 'estimated';
  const activeBuckets = mode === 'actual' ? actualBuckets : estimatedBuckets;
  const totalJpy = mode === 'actual' ? actualTotalJpy : estimatedTotalJpy;

  const sliceMeta = [
    { key: 'food', label: '식비', icon: '🍽️', color: '#ea580c' },
    { key: 'transit', label: '교통', icon: '🚇', color: '#0284c7' },
    { key: 'shopping', label: '쇼핑', icon: '🛍️', color: '#7c3aed' },
    { key: 'other', label: '기타·숙소', icon: '🏨', color: '#0f766e' },
  ];

  const radius = 46;
  const circumference = Math.round(2 * Math.PI * radius * 100) / 100;
  let offsetCursor = 0;

  const slices = sliceMeta.map((meta) => {
    const amountJpy = activeBuckets[meta.key] || 0;
    const ratio = totalJpy > 0 ? amountJpy / totalJpy : 0;
    const pct = totalJpy > 0 ? Math.round(ratio * 100) : 0;
    const arcLen = Math.round(ratio * circumference * 100) / 100;
    const dashArray = `${arcLen} ${circumference}`;
    const dashOffset = Math.round(-offsetCursor * 100) / 100;
    offsetCursor += arcLen;
    return {
      ...meta,
      amountJpy,
      amountKrw: Math.round(amountJpy * rate),
      pct,
      dashArray,
      dashOffset,
    };
  });

  // 남은 여행 일수 계산 (JST 기준 YYYY-MM-DD 비교)
  const nowMs = Number.isFinite(options.nowMs) ? options.nowMs : Date.now();
  const jstDate = new Date(nowMs + 9 * 60 * 60 * 1000);
  const todayIso = `${jstDate.getUTCFullYear()}-${String(jstDate.getUTCMonth() + 1).padStart(2, '0')}-${String(jstDate.getUTCDate()).padStart(2, '0')}`;
  const days = Array.isArray(safeData.days) ? safeData.days : [];
  const isoDates = days.map((d) => resolveDayIsoDate(d.id, state, safeData)).filter(Boolean);

  let remainingDays = Math.max(1, days.length || 3);
  let remainingDaysLabel = `전체 ${remainingDays}일 기준`;
  if (isoDates.length > 0) {
    const firstIso = isoDates[0];
    const lastIso = isoDates[isoDates.length - 1];
    if (todayIso < firstIso) {
      remainingDays = isoDates.length;
      remainingDaysLabel = `여행 전 · 전체 ${remainingDays}일 기준`;
    } else if (todayIso > lastIso) {
      remainingDays = 1;
      remainingDaysLabel = '귀국 완료 기준';
    } else {
      remainingDays = Math.max(1, isoDates.filter((d) => d >= todayIso).length);
      remainingDaysLabel = `남은 ${remainingDays}일 기준`;
    }
  } else if (Array.isArray(safeSummary.days) && safeSummary.days.length > 0) {
    const activeRem = safeSummary.days.filter((d) => d.isDayRemaining).length;
    remainingDays = Math.max(1, activeRem || safeSummary.days.length);
    remainingDaysLabel = `남은 ${remainingDays}일 기준`;
  }

  const totalBudgetJpy = Math.max(0, Math.round(Number(safeSummary.totalBudgetJpy || 0)));
  const remainingBudgetJpy = Math.round(Number(safeSummary.remainingBudgetJpy || 0));
  const remainingBudgetKrw = Math.round(Number(safeSummary.remainingBudgetKrw || remainingBudgetJpy * rate));
  const dailyAllowanceJpy = remainingBudgetJpy > 0 ? Math.floor(remainingBudgetJpy / remainingDays) : 0;
  const dailyAllowanceKrw = Math.round(dailyAllowanceJpy * rate);
  const perPersonDailyJpy = Math.floor(dailyAllowanceJpy / travelerCount);
  const usagePercent = Math.round(Number(safeSummary.budgetUsagePercent || 0));

  let paceStatus = 'safe';
  let paceLabel = '🟢 여유 페이스';
  let paceSummary = `남은 ${remainingDays}일 동안 하루 ¥${dailyAllowanceJpy.toLocaleString('ko-KR')} 권장`;
  if (remainingBudgetJpy < 0 || safeSummary.isOverBudget) {
    paceStatus = 'over';
    paceLabel = '🔴 예산 초과';
    paceSummary = `예산 ¥${Math.abs(remainingBudgetJpy).toLocaleString('ko-KR')} 초과 · 지출 조절 필요`;
  } else if (usagePercent >= 80 || (totalBudgetJpy > 0 && dailyAllowanceJpy < 4000 * travelerCount)) {
    paceStatus = 'caution';
    paceLabel = '🟡 페이스 주의';
    paceSummary = `일일 권장 ¥${dailyAllowanceJpy.toLocaleString('ko-KR')} · 큰 쇼핑·식사 전 확인`;
  }

  return {
    mode,
    totalJpy,
    totalBudgetJpy,
    remainingBudgetJpy,
    remainingBudgetKrw,
    remainingDays,
    remainingDaysLabel,
    dailyAllowanceJpy,
    dailyAllowanceKrw,
    perPersonDailyJpy,
    usagePercent,
    paceStatus,
    paceLabel,
    paceSummary,
    radius,
    circumference,
    slices,
  };
}

export const COMPANION_PING_STATUSES = Object.freeze([
  Object.freeze({ id: 'shopping', label: '쇼핑 중', icon: '🛍️' }),
  Object.freeze({ id: 'queuing', label: '줄 서는 중', icon: '⏳' }),
  Object.freeze({ id: 'restroom', label: '화장실', icon: '🚻' }),
  Object.freeze({ id: 'arrived', label: '집합 도착', icon: '🚩' }),
]);

export const COMPANION_MEETUP_DURATION_PRESETS = Object.freeze([10, 15, 20, 30, 45]);

const COMPANION_PING_STATUS_SET = new Set(COMPANION_PING_STATUSES.map((s) => s.id));

function createEmptyCompanionMeetup() {
  return {
    place: '',
    targetAtMs: null,
    updatedAtMs: 0,
    updatedBy: '',
  };
}

export function sanitizeCompanionStatusPings(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  const entries = Object.entries(raw);
  for (const [rawKey, entry] of entries) {
    if (Object.keys(out).length >= 16) break;
    const memberKey = typeof rawKey === 'string' ? rawKey.trim().slice(0, 64) : '';
    const statusId = typeof entry?.statusId === 'string' ? entry.statusId.trim() : '';
    if (!memberKey || !COMPANION_PING_STATUS_SET.has(statusId)) continue;
    const parsedTime = Number(entry?.updatedAtMs);
    const updatedAtMs = Number.isFinite(parsedTime) && parsedTime > 0 ? Math.round(parsedTime) : 1;
    const memberName =
      typeof entry?.memberName === 'string' && entry.memberName.trim()
        ? entry.memberName.replace(/\s+/g, ' ').trim().slice(0, 20)
        : '동행';
    out[memberKey] = {
      statusId,
      memberName,
      updatedAtMs,
    };
  }
  return out;
}

export function sanitizeCompanionMeetup(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return createEmptyCompanionMeetup();
  }
  const place = typeof raw.place === 'string' ? raw.place.replace(/\s+/g, ' ').trim().slice(0, 40) : '';
  const parsedTarget = Number(raw.targetAtMs);
  const targetAtMs = Number.isFinite(parsedTarget) && parsedTarget > 0 ? Math.round(parsedTarget) : null;
  const parsedUpdated = Number(raw.updatedAtMs);
  const updatedAtMs = Number.isFinite(parsedUpdated) && parsedUpdated > 0 ? Math.round(parsedUpdated) : 0;
  const updatedBy = typeof raw.updatedBy === 'string' ? raw.updatedBy.replace(/\s+/g, ' ').trim().slice(0, 20) : '';
  return {
    place,
    targetAtMs,
    updatedAtMs,
    updatedBy,
  };
}

export function mergeCompanionStatusPings(localPings, remotePings) {
  const localClean = sanitizeCompanionStatusPings(localPings);
  const remoteClean = sanitizeCompanionStatusPings(remotePings);
  const keys = new Set([...Object.keys(localClean), ...Object.keys(remoteClean)]);
  const merged = {};
  for (const key of keys) {
    if (Object.keys(merged).length >= 16) break;
    const l = localClean[key] || null;
    const r = remoteClean[key] || null;
    if (l && r) {
      merged[key] = l.updatedAtMs > r.updatedAtMs ? l : r;
    } else if (r) {
      merged[key] = r;
    } else if (l) {
      merged[key] = l;
    }
  }
  return merged;
}

export function mergeCompanionMeetup(localMeetup, remoteMeetup) {
  const localClean = sanitizeCompanionMeetup(localMeetup);
  const remoteClean = sanitizeCompanionMeetup(remoteMeetup);
  return localClean.updatedAtMs > remoteClean.updatedAtMs ? localClean : remoteClean;
}

export function setCompanionStatusPing(
  state,
  { memberKey = '', memberName = '동행', statusId = '', nowMs = Date.now(), toggleOff = true } = {},
) {
  const cleanKey = typeof memberKey === 'string' ? memberKey.trim().slice(0, 64) : '';
  const cleanStatus = typeof statusId === 'string' ? statusId.trim() : '';
  if (!cleanKey || !COMPANION_PING_STATUS_SET.has(cleanStatus)) return state;
  const current = sanitizeCompanionStatusPings(state?.companionStatusPings);
  const prev = current[cleanKey] || null;
  if (toggleOff && prev && prev.statusId === cleanStatus) {
    const nextPings = { ...current };
    delete nextPings[cleanKey];
    return {
      ...state,
      companionStatusPings: nextPings,
    };
  }
  const safeNow = Number.isFinite(Number(nowMs)) && Number(nowMs) > 0 ? Math.round(Number(nowMs)) : Date.now();
  const nextUpdatedAt = Math.max(safeNow, Number(prev?.updatedAtMs || 0) + 1);
  const cleanName =
    typeof memberName === 'string' && memberName.trim()
      ? memberName.replace(/\s+/g, ' ').trim().slice(0, 20)
      : prev?.memberName || '동행';
  return {
    ...state,
    companionStatusPings: {
      ...current,
      [cleanKey]: {
        statusId: cleanStatus,
        memberName: cleanName,
        updatedAtMs: nextUpdatedAt,
      },
    },
  };
}

export function setCompanionMeetup(
  state,
  { place = '', minutesFromNow = null, targetAtMs = null, updatedBy = '', nowMs = Date.now() } = {},
) {
  const prev = sanitizeCompanionMeetup(state?.companionMeetup);
  const safeNow = Number.isFinite(Number(nowMs)) && Number(nowMs) > 0 ? Math.round(Number(nowMs)) : Date.now();
  const cleanPlace = typeof place === 'string' ? place.replace(/\s+/g, ' ').trim().slice(0, 40) : prev.place;
  const parsedMinutes = Number(minutesFromNow);
  let resolvedTarget = prev.targetAtMs;
  if (minutesFromNow !== null && minutesFromNow !== undefined && Number.isFinite(parsedMinutes) && parsedMinutes > 0) {
    const clampedMin = Math.min(240, Math.max(1, Math.round(parsedMinutes)));
    resolvedTarget = safeNow + clampedMin * 60000;
  } else if (targetAtMs !== null && targetAtMs !== undefined) {
    const parsedTarget = Number(targetAtMs);
    resolvedTarget = Number.isFinite(parsedTarget) && parsedTarget > 0 ? Math.round(parsedTarget) : null;
  }
  const cleanBy = typeof updatedBy === 'string' ? updatedBy.replace(/\s+/g, ' ').trim().slice(0, 20) : prev.updatedBy;
  return {
    ...state,
    companionMeetup: {
      place: cleanPlace,
      targetAtMs: resolvedTarget,
      updatedAtMs: Math.max(safeNow, prev.updatedAtMs + 1),
      updatedBy: cleanBy,
    },
  };
}

export function clearCompanionMeetup(state, nowMs = Date.now()) {
  const prev = sanitizeCompanionMeetup(state?.companionMeetup);
  const safeNow = Number.isFinite(Number(nowMs)) && Number(nowMs) > 0 ? Math.round(Number(nowMs)) : Date.now();
  return {
    ...state,
    companionMeetup: {
      place: '',
      targetAtMs: null,
      updatedAtMs: Math.max(safeNow, prev.updatedAtMs + 1),
      updatedBy: '',
    },
  };
}

function formatPingAgeLabel(updatedAtMs, nowMs) {
  const diffSec = Math.max(0, Math.round((nowMs - updatedAtMs) / 1000));
  if (diffSec < 60) return '방금';
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.round(diffMin / 60);
  return `${diffHour}시간 전`;
}

function formatJstClockFromMs(targetAtMs) {
  if (!Number.isFinite(Number(targetAtMs)) || Number(targetAtMs) <= 0) return '';
  const jstIso = new Date(Number(targetAtMs) + 9 * 60 * 60 * 1000).toISOString();
  return jstIso.slice(11, 16);
}

export function summarizeCompanionStatusPings(
  pings,
  meetup,
  { myMemberKey = '', fallbackMeetupPlace = '', nowMs = Date.now() } = {},
) {
  const safeNow = Number.isFinite(Number(nowMs)) && Number(nowMs) > 0 ? Math.round(Number(nowMs)) : Date.now();
  const cleanPings = sanitizeCompanionStatusPings(pings);
  const cleanMeetup = sanitizeCompanionMeetup(meetup);
  const cleanMyKey = typeof myMemberKey === 'string' ? myMemberKey.trim().slice(0, 64) : '';
  const statusMap = new Map(COMPANION_PING_STATUSES.map((s) => [s.id, s]));

  const members = Object.entries(cleanPings)
    .map(([memberKey, entry]) => {
      const meta = statusMap.get(entry.statusId) || COMPANION_PING_STATUSES[0];
      return {
        memberKey,
        memberName: entry.memberName,
        statusId: entry.statusId,
        label: meta.label,
        icon: meta.icon,
        updatedAtMs: entry.updatedAtMs,
        ageLabel: formatPingAgeLabel(entry.updatedAtMs, safeNow),
        isMe: Boolean(cleanMyKey && memberKey === cleanMyKey),
      };
    })
    .sort((a, b) => {
      if (a.isMe !== b.isMe) return a.isMe ? -1 : 1;
      return b.updatedAtMs - a.updatedAtMs;
    });

  const me = members.find((m) => m.isMe) || null;
  const arrivedCount = members.filter((m) => m.statusId === 'arrived').length;
  const fallbackPlace = typeof fallbackMeetupPlace === 'string' ? fallbackMeetupPlace.trim().slice(0, 40) : '';
  const meetupPlace = cleanMeetup.place || fallbackPlace;
  const hasExplicitMeetup = Boolean(cleanMeetup.place || cleanMeetup.targetAtMs);
  const targetAtMs = cleanMeetup.targetAtMs;
  const remainingMinutes = targetAtMs ? Math.ceil((targetAtMs - safeNow) / 60000) : null;
  const isMeetupDue = remainingMinutes !== null && remainingMinutes <= 0;
  const isMeetupSoon = remainingMinutes !== null && remainingMinutes > 0 && remainingMinutes <= 5;
  let remainingLabel = '시간 미설정';
  if (remainingMinutes !== null) {
    if (remainingMinutes <= 0) {
      const overdueMin = Math.abs(remainingMinutes);
      remainingLabel = overdueMin <= 1 ? '지금 집합!' : `${overdueMin}분 경과`;
    } else {
      remainingLabel = `남은 ${remainingMinutes}분`;
    }
  }

  return {
    members,
    activeCount: members.length,
    arrivedCount,
    myStatusId: me?.statusId || '',
    meetupPlace,
    hasExplicitMeetup,
    targetAtMs,
    remainingMinutes,
    remainingLabel,
    meetupTimeClock: formatJstClockFromMs(targetAtMs),
    isMeetupDue,
    isMeetupSoon,
  };
}

export const AMENITY_FINDER_CATEGORIES = Object.freeze([
  Object.freeze({
    id: 'locker',
    icon: '🧳',
    label: '코인로커',
    subLabel: '캐리어·짐 보관',
    jpQuery: 'コインロッカー',
    tip: '역 개찰구 안팎 대형 로커·ICOCA 결제 확인',
  }),
  Object.freeze({
    id: 'convenience',
    icon: '🏪',
    label: '편의점',
    subLabel: '세븐·로손·패밀리마트',
    jpQuery: 'コンビニ',
    tip: 'ATM 출금·우산·간식·상비품 구매',
  }),
  Object.freeze({
    id: 'restroom',
    icon: '🚻',
    label: '화장실',
    subLabel: '역·백화점·공중화장실',
    jpQuery: '公衆トイレ',
    tip: '지하철역 내부·백화점/쇼핑몰이 쾌적함',
  }),
  Object.freeze({
    id: 'pharmacy',
    icon: '💊',
    label: '약국·드럭',
    subLabel: '마츠키요·선드럭·약국',
    jpQuery: '薬局 ドラッグストア',
    tip: '상비약 구매·면세(¥5,000 이상 여권 지참)',
  }),
]);

const AMENITY_OSAKA_CENTER = Object.freeze({ lat: 34.6716, lng: 135.4998 });

export function buildAmenitySearchAnchorList({
  tripData,
  state,
  nowSpot = null,
  gpsCoords = null,
} = {}) {
  const hasValidGps = isValidCoord(gpsCoords);
  const distMeters = hasValidGps ? calculateDistanceMeters(gpsCoords, AMENITY_OSAKA_CENTER) : null;
  const isLocalOsakaGps = Number.isFinite(distMeters) && distMeters <= 30000;
  const isFarOutsideOsaka = Number.isFinite(distMeters) && distMeters > 30000;

  const anchors = [];
  const seenIds = new Set();
  const pushAnchor = (entry) => {
    if (!entry || !entry.id || seenIds.has(entry.id)) return;
    seenIds.add(entry.id);
    anchors.push(entry);
  };

  if (isLocalOsakaGps) {
    pushAnchor({
      id: 'gps',
      kind: 'gps',
      label: '📍 현재 GPS 위치',
      subLabel: '실제 내 위치 기준 검색',
      coords: { lat: Number(gpsCoords.lat), lng: Number(gpsCoords.lng) },
      areaQuery: '大阪',
    });
  }

  if (nowSpot && nowSpot.id) {
    pushAnchor({
      id: `spot:${nowSpot.id}`,
      kind: 'now',
      label: `⭐ 지금 · ${nowSpot.name}`,
      subLabel: nowSpot.area || '현재 스팟',
      coords: getSpotCoords(nowSpot, tripData),
      areaQuery: nowSpot.mapQuery || nowSpot.name,
    });
  }

  const days = Array.isArray(tripData?.days) ? tripData.days : [];
  const activeDay = days.find((d) => d && d.id === state?.activeDayId) || days[0] || null;
  if (activeDay) {
    const dayEval = evaluateDaySchedule(activeDay, state, tripData);
    const activeSpots = (dayEval?.spots || []).filter((sp) => sp && !sp.skipped);
    let addedDayCount = 0;
    for (const sp of activeSpots) {
      if (addedDayCount >= 5) break;
      const anchorId = `spot:${sp.id}`;
      if (seenIds.has(anchorId)) continue;
      pushAnchor({
        id: anchorId,
        kind: 'spot',
        label: sp.name,
        subLabel: sp.area || activeDay.shortLabel || '',
        coords: sp.coords || getSpotCoords(sp, tripData),
        areaQuery: sp.mapQuery || sp.name,
      });
      addedDayCount += 1;
    }
  }

  if (hasConfiguredAccommodation(state)) {
    const acc = state?.accommodation || {};
    pushAnchor({
      id: 'hotel',
      kind: 'hotel',
      label: `🏨 ${acc.name || acc.area || '숙소'}`,
      subLabel: acc.area || '내 숙소 기준',
      coords: resolveLateNightHotelCoords(state),
      areaQuery: getAccommodationMapQuery(acc) || acc.name || acc.area || '難波',
    });
  }

  if (anchors.length === 0) {
    pushAnchor({
      id: 'default-namba',
      kind: 'fallback',
      label: '📍 난바·도톤보리 중심',
      subLabel: '오사카 미나미',
      coords: { lat: 34.6687, lng: 135.5013 },
      areaQuery: '難波',
    });
  }

  return {
    anchors,
    defaultAnchorId: anchors[0].id,
    isLocalOsakaGps,
    isFarOutsideOsaka,
  };
}

export function buildAmenityGoogleMapsUrl({ categoryId = 'locker', anchor = null } = {}) {
  const cat =
    AMENITY_FINDER_CATEGORIES.find((c) => c.id === categoryId) || AMENITY_FINDER_CATEGORIES[0];
  if (anchor && isValidCoord(anchor.coords)) {
    return buildGoogleMapsSearchUrl(cat.jpQuery, anchor.coords);
  }
  const cleanArea = typeof anchor?.areaQuery === 'string' && anchor.areaQuery.trim() ? anchor.areaQuery.trim() : '難波';
  return buildGoogleMapsSearchUrl(`${cleanArea} ${cat.jpQuery}`, null);
}
