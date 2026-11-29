export const STORAGE_KEY = 'osaka-trip-mate-v1';

const VALID_TABS = new Set(['schedule', 'budget', 'flight', 'checklist']);
export const DEFAULT_COURSE_PRESET = 'sightseeing-food';
export const VALID_PRESETS = new Set(['sightseeing-food']);

const CATEGORY_META = [
  { key: 'flight', label: '항공권' },
  { key: 'food', label: '식비 · 먹방' },
  { key: 'lodging', label: '숙소 (2박)' },
  { key: 'clinic', label: '병원 · 마운자로' },
  { key: 'transit', label: '교통 · 공항' },
  { key: 'activity', label: '관광 · 액티비티' },
  { key: 'other', label: '쇼핑 · 기타' },
];

export function mapExpenseCategoryToKey(category) {
  const value = typeof category === 'string' ? category.trim() : '';
  if (value === 'flight' || value.includes('항공') || value.includes('비행')) return 'flight';
  if (value === 'food' || value.includes('식비') || value.includes('편의점') || value.includes('먹방')) return 'food';
  if (value === 'lodging' || value.includes('숙소')) return 'lodging';
  if (value === 'clinic' || value.includes('병원') || value.includes('마운자로')) return 'clinic';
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
  let endDate = isIsoDateString(endRaw) ? endRaw : '';
  if (startDate && (!endDate || endDate < startDate)) {
    endDate = addDaysToIsoDate(startDate, 2);
  }
  return { startDate, endDate };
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
      (typeof acc.area === 'string' && acc.area.trim()),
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

export function createEmptyBookingAttachments() {
  return {
    flight: null,
    accommodation: null,
    clinic: null,
  };
}

function sanitizeBookingAttachmentMeta(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const fileName = typeof raw.fileName === 'string' ? raw.fileName.trim().slice(0, 120) : '';
  const rawMime = typeof raw.mimeType === 'string' ? raw.mimeType.trim().toLowerCase() : '';
  const mimeType = ['image/jpeg', 'image/png', 'image/webp'].includes(rawMime) ? rawMime : 'image/jpeg';
  const sizeBytes = Number.isFinite(Number(raw.sizeBytes)) && Number(raw.sizeBytes) >= 0 ? Math.round(Number(raw.sizeBytes)) : 0;
  const width = Number.isFinite(Number(raw.width)) && Number(raw.width) >= 0 ? Math.round(Number(raw.width)) : 0;
  const height = Number.isFinite(Number(raw.height)) && Number(raw.height) >= 0 ? Math.round(Number(raw.height)) : 0;
  const updatedAt = Number.isFinite(Number(raw.updatedAt)) && Number(raw.updatedAt) > 0 ? Math.round(Number(raw.updatedAt)) : 0;
  const rawDataUrl = typeof raw.dataUrl === 'string' ? raw.dataUrl.trim() : '';
  const dataUrl =
    rawDataUrl &&
    rawDataUrl.length <= 450000 &&
    /^data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(rawDataUrl)
      ? rawDataUrl
      : '';
  if (!fileName && !sizeBytes && !updatedAt && !dataUrl) return null;
  return {
    fileName: fileName || '예약 확인서.jpg',
    mimeType,
    sizeBytes,
    width,
    height,
    updatedAt,
    ...(dataUrl ? { dataUrl } : {}),
  };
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
    activeDayId: firstDayId,
    activeTab: 'schedule',
    manualNowSpotId: null,
    daySpotOrders: {},
    dayTimeOffsets: { day1: 0, day2: 0, day3: 0 },
    customAddedSpots,
    completedSpotIds: [],
    spotCompletedAt: {},
    skippedSpotIds: [],
    planBSelections: {},
    customSpotOverrides: {},
    transitSelections: {},
    spotExpenses: {},
    extraExpenses: [],
    spotNotes: {},
    checkedItems: [],
    tripPeriod: cloneEmptyTripPeriod(),
    settings: {
      exchangeRate: defaultRate,
      totalBudgetJpy: defaultBudget,
      totalBudgetKrw: null,
      travelerCount: defaultTravelers,
      companionNames: [],
      flightCostKrw: 0,
    },
    accommodation: cloneEmptyAccommodation(),
    clinicBooking: cloneEmptyClinicBooking(),
    bookingSecrets: {
      passengerName: '',
      agencyRef: '',
      ticketNo: '',
      airlineRef: '',
    },
    bookingAttachments: createEmptyBookingAttachments(),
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

function isValidCoord(coord) {
  if (!coord || typeof coord !== 'object') return false;
  const lat = Number(coord.lat);
  const lng = Number(coord.lng);
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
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
  const trimmed = typeof query === 'string' ? query.trim() : '';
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
  let url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(trimmed)}`;
  if (isValidCoord(originCoords)) {
    url += `&origin=${Number(originCoords.lat).toFixed(6)},${Number(originCoords.lng).toFixed(6)}`;
  }
  return url;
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
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(6371000 * c);
}

export function formatDistanceLabel(meters) {
  const num = Number(meters);
  if (!Number.isFinite(num) || num < 0) return '';
  const rounded = Math.round(num);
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
  return [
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

export function getNearbyFoodOptions(spot, tripData = null, categoryId = 'all') {
  if (!spot || typeof spot !== 'object') return [];
  const planBs = Array.isArray(spot.planBs) ? spot.planBs : [];
  const zonePool =
    spot.zone && tripData?.nearbyFoodPool && Array.isArray(tripData.nearbyFoodPool[spot.zone])
      ? tripData.nearbyFoodPool[spot.zone]
      : [];
  const spotNearby = Array.isArray(spot.nearbyOptions) ? spot.nearbyOptions : [];

  const merged = [];
  const seenIds = new Set();
  const seenNames = new Set();
  const baseKey = normalizePlaceName(spot.name);
  if (baseKey) seenNames.add(baseKey);

  for (const item of [...planBs, ...zonePool, ...spotNearby]) {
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

  if (!categoryId || categoryId === 'all') {
    return merged;
  }
  return merged.filter((opt) => opt.foodCategory === categoryId);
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

function extractSpotContent(spot, state, tripData = null) {
  const customOverride = state?.customSpotOverrides?.[spot.id] || null;
  const selectedPlanBId = state?.planBSelections?.[spot.id] || null;
  const planBs = Array.isArray(spot.planBs) ? spot.planBs : [];
  const nearbyOptions = getNearbyFoodOptions(spot, tripData, 'all');
  const activePlanB =
    !customOverride && selectedPlanBId
      ? planBs.find((item) => item.id === selectedPlanBId) ||
        nearbyOptions.find((item) => item.id === selectedPlanBId) ||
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
    ? customOverride.signature || `직접 변경 일정 (${customOverride.durationMin || baseDuration}분)`
    : activePlanB
      ? activePlanB.signature
      : spot.signature;
  const activeEstimatedJpy = customOverride
    ? Number(customOverride.estimatedJpy ?? spot.estimatedJpy ?? 0)
    : activePlanB
      ? Number(activePlanB.estimatedJpy || 0)
      : Number(spot.estimatedJpy || 0);
  const activeTip = customOverride
    ? customOverride.tip || '사용자 직접 수정 일정입니다.'
    : activePlanB
      ? activePlanB.tip
      : spot.tip;
  const activeMapQuery = customOverride
    ? customOverride.mapQuery || (customOverride.name === spot.name ? spot.mapQuery : customOverride.name)
    : activePlanB
      ? activePlanB.mapQuery
      : spot.mapQuery;
  const activeCloseTime = customOverride ? null : (activePlanB && activePlanB.closeTime) || spot.closeTime || null;
  const activeDurationMin = customOverride
    ? Number(customOverride.durationMin) > 0
      ? Number(customOverride.durationMin)
      : baseDuration
    : activePlanB && Number(activePlanB.durationMin) > 0
      ? Number(activePlanB.durationMin)
      : baseDuration;
  const activeZone = customOverride
    ? customOverride.zone || baseZone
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
    activeZone,
    peakNote,
    holidayNote,
    isCustomEdited: Boolean(customOverride),
    isPlanBApplied: Boolean(activePlanB),
    changedSchedule:
      Boolean(customOverride) ||
      Boolean(activePlanB && (activeDurationMin !== baseDuration || activeZone !== baseZone)),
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

export function resolveSpotView(spot, state, dayId = null, tripData = null, scheduleOverride = null) {
  const c = extractSpotContent(spot, state, tripData);
  const travelerCount = clampTravelerCount(state?.settings?.travelerCount, 3);
  const prevZone = scheduleOverride?.prevZone ?? null;
  const transitOptions = getSpotTransitOptions(spot, prevZone, c.activeZone, travelerCount);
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
  const effectiveDurationMin =
    transitCostIncludedInSpot && isCustomTransit && !c.isCustomEdited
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

  const rawOffset = dayId ? clampOffsetMinutes(state?.dayTimeOffsets?.[dayId] || 0) : 0;
  const baseMin = parseTimeToMinutes(spot.time);
  const autoMin =
    scheduleOverride && Number.isFinite(scheduleOverride.autoMin) ? scheduleOverride.autoMin : baseMin;
  const autoTime = autoMin !== null ? formatMinutesToTime(autoMin) : spot.time || '';
  const isAutoAdjusted = !completed && !skipped && autoMin !== null && baseMin !== null && autoMin !== baseMin;

  const effectiveOffset = !completed && !skipped ? rawOffset : 0;
  const effectiveMin = autoMin !== null ? autoMin + effectiveOffset : null;
  const effectiveTime = effectiveMin !== null ? formatMinutesToTime(effectiveMin) : spot.time || '';
  const isShifted = !completed && !skipped && effectiveOffset !== 0 && effectiveTime !== autoTime;

  const warnings = [];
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
    if (c.activeCloseTime) {
      const closeMin = parseTimeToMinutes(c.activeCloseTime);
      if (closeMin !== null) {
        if (effectiveMin >= closeMin) {
          warnings.push({
            spotId: spot.id,
            spotName: c.activeName,
            type: 'close-exceeded',
            severity: 'danger',
            label: '영업 마감 초과',
            detail: `${effectiveTime} 도착 예상 (마감 ${c.activeCloseTime})`,
          });
        } else if (closeMin - effectiveMin <= 30) {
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

  return {
    id: spot.id,
    time: spot.time || autoTime || '',
    originalTime: spot.time || '',
    autoMin,
    autoTime,
    isAutoAdjusted,
    effectiveMin,
    effectiveTime,
    isShifted,
    timeOffsetMin: isShifted ? effectiveOffset : 0,
    durationMin: effectiveDurationMin,
    zone: c.activeZone,
    coords: getSpotCoords(spot, tripData),
    isFixedTime: Boolean(spot.isFixedTime),
    closeTime: c.activeCloseTime,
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
    mapQuery: c.activeMapQuery,
    mapUrl: buildGoogleMapsUrl(c.activeMapQuery),
    isFoodSpot: Boolean(spot.isFoodSpot),
    isCustomAdded: Boolean(spot.isCustomAdded),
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
  };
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

function extractTimeFromBookingText(rawText, fallback = null) {
  if (typeof rawText !== 'string' || !rawText.trim()) return fallback;
  const text = rawText.trim();
  const ampmMatch = text.match(/(오전|오후|AM|PM|午前|午後)\s*(\d{1,2}):(\d{2})/i);
  if (ampmMatch) {
    const marker = ampmMatch[1].toUpperCase();
    let hour = Number(ampmMatch[2]);
    const min = Number(ampmMatch[3]);
    if (Number.isInteger(hour) && Number.isInteger(min) && min >= 0 && min <= 59) {
      if ((marker === '오후' || marker === 'PM' || marker === '午後') && hour < 12) hour += 12;
      if ((marker === '오전' || marker === 'AM' || marker === '午前') && hour === 12) hour = 0;
      if (hour >= 0 && hour <= 23) {
        return `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
      }
    }
  }
  const match = text.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (match) {
    return `${String(Number(match[1])).padStart(2, '0')}:${match[2]}`;
  }
  return fallback;
}

function extractIsoDateFromBookingText(rawText, fallbackYear = 2026) {
  if (typeof rawText !== 'string' || !rawText.trim()) return '';
  const text = rawText.trim();
  const ymdMatch = text.match(/(\d{4})[-./년]\s*(\d{1,2})[-./월]\s*(\d{1,2})일?/);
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
  const ymdGlobal = /(\d{4})[-./년]\s*(\d{1,2})[-./월]\s*(\d{1,2})일?/g;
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

function hydrateDynamicBookingSpot(spot, state) {
  if (!spot || typeof spot !== 'object') return spot;
  const req = getSpotBookingRequirement(spot);
  if (!req) return spot;

  const acc = state?.accommodation || {};
  const clinic = state?.clinicBooking || {};
  const accName = (typeof acc.name === 'string' && acc.name.trim()) || '입력한 숙소';
  const accArea = (typeof acc.area === 'string' && acc.area.trim()) || accName;
  const accAddress = (typeof acc.address === 'string' && acc.address.trim()) || accName;
  const accZoneInfo = inferOsakaZoneFromText(`${accName} ${accArea} ${accAddress}`, spot.zone || 'shinsaibashi-horie');

  const clinicName = (typeof clinic.name === 'string' && clinic.name.trim()) || '예약 병원';
  const clinicArea = (typeof clinic.area === 'string' && clinic.area.trim()) || clinicName;
  const clinicAddress = (typeof clinic.address === 'string' && clinic.address.trim()) || clinicName;
  const clinicZoneInfo = inferOsakaZoneFromText(
    `${clinicName} ${clinicArea} ${clinicAddress}`,
    spot.zone || 'shinsaibashi-horie',
  );

  if (spot.id === 'd1-checkin') {
    const checkInTime = extractTimeFromBookingText(acc.checkIn, spot.time || '18:00');
    const zoneChanged = accZoneInfo.zone !== (spot.zone || '');
    const zoneTransit = estimateZoneTransit('dotonbori-namba', accZoneInfo.zone);
    return {
      ...spot,
      time: checkInTime,
      zone: accZoneInfo.zone,
      coords: accZoneInfo.coords || spot.coords,
      name: `${accName} 체크인 & 객실 냉장고 확인`,
      area: accArea,
      transitFromPrev: zoneChanged
        ? `난카이 난바역 → ${accArea} (${zoneTransit.text} · 약 ${zoneTransit.minutes}분)`
        : spot.transitFromPrev,
      signature: acc.checkIn
        ? `체크인 ${acc.checkIn} · 객실 냉장고 전원 확인`
        : `${accName} 체크인 · 객실 냉장고 전원 확인`,
      tip: acc.memo ? `숙소 메모: ${acc.memo}` : '입실 직후 객실 냉장고 작동 상태를 확인하고 가볍게 이동하세요.',
      mapQuery: accAddress,
      details: {
        ...(spot.details || {}),
        address: accAddress,
        hours: acc.checkIn ? `체크인 ${acc.checkIn}` : spot.details?.hours || '',
      },
      transitOptions: zoneChanged ? [] : spot.transitOptions,
      _bookingZoneChanged: zoneChanged,
      _bookingTimeChanged: checkInTime !== spot.time,
    };
  }

  if (spot.id === 'd3-checkout') {
    const checkOutTime = extractTimeFromBookingText(acc.checkOut, spot.time || '09:00');
    const zoneChanged = accZoneInfo.zone !== (spot.zone || '');
    const toNambaTransit = estimateZoneTransit(accZoneInfo.zone, 'dotonbori-namba');
    return {
      ...spot,
      time: checkOutTime,
      zone: accZoneInfo.zone,
      coords: accZoneInfo.coords || spot.coords,
      name: `${accName} 체크아웃 · 짐 보관/공항 이동 준비`,
      area: accArea,
      transitFromPrev: zoneChanged
        ? `${accName} → 난카이 난바역 (${toNambaTransit.text} · 약 ${toNambaTransit.minutes}분)`
        : spot.transitFromPrev,
      mapQuery: accAddress,
      details: {
        ...(spot.details || {}),
        address: accAddress,
        hours: acc.checkOut ? `체크아웃 ${acc.checkOut}` : spot.details?.hours || '',
      },
      transitOptions: zoneChanged ? [] : spot.transitOptions,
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
      mapQuery: clinicAddress,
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
      mapQuery: accAddress,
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

export function resolveEffectiveTripData(tripData, state) {
  if (!tripData || typeof tripData !== 'object') return tripData;
  const resolvedDates = resolveDayDatesForState(tripData, state);
  const dateByDayId = new Map(resolvedDates.map((d) => [d.id, d]));
  const hasAcc = hasConfiguredAccommodation(state);
  const hasClinic = hasConfiguredClinic(state);
  const accName = hasAcc ? state.accommodation.name.trim() || '숙소' : '숙소';
  const clinicName = hasClinic ? state.clinicBooking.name.trim() || '예약 병원' : '';

  const days = (Array.isArray(tripData.days) ? tripData.days : []).map((day) => {
    const info = dateByDayId.get(day.id);
    let title = day.title || '';
    let areaSummary = day.areaSummary || '';
    let theme = day.theme || '';

    if (day.id === 'day1') {
      title = hasAcc ? `도착 & ${accName} 체크인 · 도톤보리 크루즈 · 먹방` : '오사카 도착 · 도톤보리 크루즈 · 오코노미야키';
      areaSummary = hasAcc ? `간사이공항 T1 → ${accName} · 도톤보리 · 먹방` : '간사이공항 T1 → 난바 · 도톤보리 리버 크루즈 · 먹방';
      theme = hasAcc
        ? `입국 후 ${accName} 체크인 뒤 도톤보리 야경 크루즈와 대표 먹방 즐기기`
        : '입국 후 난바·도톤보리 야경 크루즈와 오사카 대표 먹방을 여유롭게 즐기기';
    } else if (day.id === 'day2') {
      if (hasClinic && hasAcc) {
        title = `오사카성 · ${clinicName} · ${accName} 복귀 & 우메다 야경`;
        areaSummary = `오사카성 → ${clinicName} → ${accName} → 우메다 · 야키니쿠`;
      } else if (hasClinic) {
        title = `오사카성 · 점심 · ${clinicName} · 우메다 야경`;
        areaSummary = `오사카성 → 점심 → ${clinicName} → 우메다 공중정원 · 야키니쿠`;
      } else {
        title = '오사카성 천수각 · 신사이바시 점심 · 우메다 스카이빌딩 야경';
        areaSummary = '오사카성 → 신사이바시 → 우메다 공중정원 · 야키니쿠';
        theme = '오전 오사카성 산책 후 신사이바시 점심과 우메다 야경 코스로 알차게 이동';
      }
    } else if (day.id === 'day3') {
      title = hasAcc ? `${accName} 체크아웃 · 구로몬시장 · 간사이공항 출국` : '구로몬시장 · 난바 쇼핑 · 간사이공항 출국';
      areaSummary = hasAcc ? `${accName} → 난카이 난바역 · 구로몬시장 → 간사이공항 T1` : '난카이 난바역 · 구로몬시장 · 쇼핑 → 간사이공항 T1';
      theme = hasAcc
        ? `아침 ${accName} 체크아웃 후 구로몬시장을 둘러보고 11:30 공항 열차 데드라인 사수`
        : '구로몬시장·난바 쇼핑을 마치고 11:30 난카이 난바역 공항 열차 데드라인 사수';
    }

    return {
      ...day,
      isoDate: info ? info.isoDate : '',
      dateLabel: info ? info.dateLabel : '날짜 미설정',
      title,
      areaSummary,
      theme,
    };
  });

  const periodLabel = formatHeaderPeriodLabel(state?.tripPeriod, days.length || 3);
  return {
    ...tripData,
    meta: {
      ...(tripData.meta || {}),
      dateRange: periodLabel,
    },
    days,
  };
}

export function getDayAllSpots(day, state) {
  const baseSpots = (Array.isArray(day?.spots) ? day.spots : [])
    .filter((spot) => isBookingSpotEnabled(spot, state))
    .map((spot) => hydrateDynamicBookingSpot(spot, state));
  const dayId = day?.id;
  const addedSpots = dayId && Array.isArray(state?.customAddedSpots?.[dayId]) ? state.customAddedSpots[dayId] : [];
  if (addedSpots.length === 0) {
    return baseSpots;
  }
  return [...baseSpots, ...addedSpots];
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
      ordered.push(spot);
    }
  }
  return ordered;
}

export function evaluateDaySchedule(day, state, tripData = null) {
  const dayId = day?.id || 'day1';
  const offsetMin = clampOffsetMinutes(state?.dayTimeOffsets?.[dayId] || 0);
  const defaultAllSpots = getDayAllSpots(day, state);
  const orderedSpots = getOrderedDaySpots(day, state);
  const firstBaseSpotMin = defaultAllSpots.length > 0 ? parseTimeToMinutes(defaultAllSpots[0].time) : null;
  const isCustomOrder = Boolean(Array.isArray(state?.daySpotOrders?.[dayId]) && state.daySpotOrders[dayId].length > 0);
  const travelerCount = clampTravelerCount(state?.settings?.travelerCount, 3);
  const rawSpotIndexById = new Map(
    (Array.isArray(day?.spots) ? day.spots : []).map((rawSpot, rawIdx) => [rawSpot.id, rawIdx]),
  );

  const resolvedSpots = [];
  let prevActive = null;
  let segmentDirty = false;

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
        }),
      );
      continue;
    }

    const prevZone = prevActive?.zone || null;
    const transitOptions = getSpotTransitOptions(spot, prevZone, c.activeZone, travelerCount);
    const selectedTransitId = state?.transitSelections?.[spot.id] || null;
    const defaultTransit = transitOptions[0] || null;
    const activeTransit =
      (selectedTransitId && transitOptions.find((opt) => opt.id === selectedTransitId)) || defaultTransit;
    const isCustomTransit = Boolean(activeTransit && defaultTransit && activeTransit.id !== defaultTransit.id);
    const transitDeltaMin = isCustomTransit ? activeTransit.durationMin - defaultTransit.durationMin : 0;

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
      });
      resolvedSpots.push(view);
      prevActive = {
        id: spot.id,
        name: c.activeName,
        autoMin: completedAutoMin,
        durationMin: actualCompletedAt !== null ? 0 : view.durationMin,
        zone: c.activeZone,
        isFixedTime,
        resolvedIndex: resolvedSpots.length - 1,
      };
      segmentDirty = actualCompletedAt !== null;
      continue;
    }

    if (isFixedTime) {
      let nextTransit = spot.transitFromPrev;
      const zoneChanged = c.activeZone !== (spot.zone || '');
      if (
        (segmentDirty || zoneChanged || (isCustomTransit && !spot.transitCostIncludedInSpot)) &&
        prevActive &&
        prevActive.autoMin !== null &&
        baseMin !== null
      ) {
        const useSelectedIncoming = isCustomTransit && !spot.transitCostIncludedInSpot && activeTransit;
        const transit = estimateZoneTransit(prevActive.zone, c.activeZone);
        const legMinutes = useSelectedIncoming ? activeTransit.durationMin : transit.minutes;
        const projectedArrival = prevActive.autoMin + prevActive.durationMin + legMinutes;
        if (projectedArrival > baseMin) {
          const prevResolved = resolvedSpots[prevActive.resolvedIndex];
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
        nextTransit = useSelectedIncoming
          ? formatTransitSummary(activeTransit)
          : `${prevActive.name} → ${transit.text} (자동 재연결)`;
      }
      if (spot.transitCostIncludedInSpot && isCustomTransit && activeTransit) {
        nextTransit = formatTransitSummary(activeTransit);
      }

      const view = resolveSpotView(spot, state, dayId, tripData, {
        autoMin: baseMin,
        transitFromPrev: nextTransit,
        prevZone,
      });
      resolvedSpots.push(view);
      prevActive = {
        id: spot.id,
        name: c.activeName,
        autoMin: baseMin,
        durationMin: view.durationMin,
        zone: c.activeZone,
        isFixedTime: true,
        resolvedIndex: resolvedSpots.length - 1,
      };
      segmentDirty =
        c.changedSchedule ||
        Boolean(spot._bookingZoneChanged) ||
        Boolean(spot._bookingTimeChanged) ||
        (Boolean(spot.transitCostIncludedInSpot) && transitDeltaMin !== 0) ||
        isOrderChangedHere;
      continue;
    }

    let autoMin = baseMin;
    let nextTransit = spot.transitFromPrev || (spot.isCustomAdded ? '직접 추가한 일정' : '');

    if (baseMin === null) {
      if (prevActive && prevActive.autoMin !== null) {
        const transit = estimateZoneTransit(prevActive.zone, c.activeZone);
        const legMinutes = isCustomTransit && activeTransit ? activeTransit.durationMin : transit.minutes;
        const projected = prevActive.autoMin + prevActive.durationMin + legMinutes;
        autoMin = roundMinutesTo5(projected);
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
    } else if (segmentDirty) {
      if (prevActive && prevActive.autoMin !== null) {
        const transit = estimateZoneTransit(prevActive.zone, c.activeZone);
        const legMinutes = isCustomTransit && activeTransit ? activeTransit.durationMin : transit.minutes;
        const projected = prevActive.autoMin + prevActive.durationMin + legMinutes;
        autoMin = roundMinutesTo5(projected);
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
    } else if (isCustomTransit && activeTransit) {
      autoMin = roundMinutesTo5(baseMin + transitDeltaMin);
      nextTransit = formatTransitSummary(activeTransit);
    }

    const view = resolveSpotView(spot, state, dayId, tripData, {
      autoMin,
      transitFromPrev: nextTransit,
      prevZone,
    });
    resolvedSpots.push(view);

    if (c.changedSchedule || spot._bookingZoneChanged || spot._bookingTimeChanged || transitDeltaMin !== 0) {
      segmentDirty = true;
    }
    prevActive = {
      id: spot.id,
      name: c.activeName,
      autoMin,
      durationMin: view.durationMin,
      zone: c.activeZone,
      isFixedTime: false,
      resolvedIndex: resolvedSpots.length - 1,
    };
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
    offsetMin,
    offsetLabel: formatOffsetLabel(offsetMin),
    shiftedCount,
    isCustomOrder,
    spots: resolvedSpots,
    warnings,
    hasAirportConflict: warnings.some((w) => w.type === 'airport-exceeded'),
    hasCloseConflict: warnings.some((w) => w.type === 'close-exceeded' || w.type === 'close-soon'),
    hasAnchorConflict: warnings.some((w) => w.type === 'fixed-anchor-conflict'),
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

export function getNowSpot(tripData, state) {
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

export function partitionChecklistItemsByStatus(items, checkedItems = []) {
  const list = Array.isArray(items) ? items : [];
  const checkedSet =
    checkedItems instanceof Set
      ? checkedItems
      : new Set(Array.isArray(checkedItems) ? checkedItems : []);
  const activeItems = [];
  const completedItems = [];

  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    if (checkedSet.has(item.id)) {
      completedItems.push(item);
    } else {
      activeItems.push(item);
    }
  }

  const totalCount = activeItems.length + completedItems.length;
  const completedCount = completedItems.length;
  const activeCount = activeItems.length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return {
    activeItems,
    completedItems,
    totalCount,
    activeCount,
    completedCount,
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
      if (distanceMeters === null) continue;
      candidates.push({
        dayId: day.id,
        dayShortLabel: day.shortLabel || day.id,
        spotId: resolved.id,
        name: resolved.name,
        effectiveTime: resolved.effectiveTime || '',
        distanceMeters,
        walkMinutes: Math.max(1, Math.round(distanceMeters / 80)),
        distanceLabel: formatDistanceLabel(distanceMeters),
        mapQuery: resolved.mapQuery,
        mapUrl: buildGoogleMapsUrl(resolved.mapQuery, userCoords),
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
    if (!Number.isFinite(acc) || acc > maxAccuracyMeters) return null;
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
      if (distanceMeters === null || distanceMeters > maxRadius) continue;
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

  const effMin = Number.isFinite(resolvedSpot.effectiveMin)
    ? resolvedSpot.effectiveMin
    : parseTimeToMinutes(resolvedSpot.effectiveTime ?? resolvedSpot.time);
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
  const fx = Number.isFinite(Number(exchangeRate)) && Number(exchangeRate) > 0 ? Number(exchangeRate) : 9.2;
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

export function resetDayTimeOffset(state, dayId) {
  if (!dayId) return state;
  const currentOffsets = state?.dayTimeOffsets || {};
  return {
    ...state,
    dayTimeOffsets: {
      day1: 0,
      day2: 0,
      day3: 0,
      ...currentOffsets,
      [dayId]: 0,
    },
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

export function reorderDaySpots(state, dayId, orderedSpotIds, daySpots = null) {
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

  const nextOrders = { ...(state.daySpotOrders || {}) };
  const matchesBase =
    Array.isArray(daySpots) &&
    daySpots.length === normalized.length &&
    daySpots.every((s, idx) => s && s.id === normalized[idx]);

  if (matchesBase || normalized.length === 0) {
    delete nextOrders[dayId];
  } else {
    nextOrders[dayId] = normalized;
  }

  return {
    ...state,
    daySpotOrders: nextOrders,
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
    area: typeof rawSpot.area === 'string' && rawSpot.area.trim() ? rawSpot.area.trim() : '직접 추가',
    zone: typeof rawSpot.zone === 'string' && rawSpot.zone.trim() ? rawSpot.zone.trim() : 'custom',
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
  };
}

export function addCustomAddedSpot(
  state,
  dayId,
  { name, spotType = 'restaurant', time = '', durationMin = 45, estimatedJpy = 0, mapQuery = '' } = {},
) {
  const targetDayId = typeof dayId === 'string' ? dayId.trim() : '';
  if (!targetDayId) return state;

  const id = `custom-${targetDayId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const spot = normalizeCustomSpot(
    { id, name, spotType, time, durationMin, estimatedJpy, mapQuery },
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
  if (Array.isArray(nextOrders[targetDayId]) && nextOrders[targetDayId].length > 0) {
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
  const nextPlanB = { ...(state?.planBSelections || {}) };
  delete nextPlanB[cleanId];
  const nextCustomOverrides = { ...(state?.customSpotOverrides || {}) };
  delete nextCustomOverrides[cleanId];
  const nextTransitSelections = { ...(state?.transitSelections || {}) };
  delete nextTransitSelections[cleanId];
  const nextSpotCompletedAt = { ...(state?.spotCompletedAt || {}) };
  delete nextSpotCompletedAt[cleanId];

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
    skippedSpotIds: (state?.skippedSpotIds || []).filter((id) => id !== cleanId),
    spotExpenses: nextSpotExpenses,
    spotNotes: nextSpotNotes,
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
  }

  return {
    ...state,
    completedSpotIds,
    spotCompletedAt: nextSpotCompletedAt,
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

  return {
    ...state,
    completedSpotIds,
    spotCompletedAt: nextSpotCompletedAt,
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

export function setCustomSpot(state, spotId, { name, durationMin, estimatedJpy, area, mapQuery, tip } = {}) {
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
  const next = { ...state.spotExpenses };
  if (!Number.isFinite(parsed) || parsed <= 0) {
    delete next[spotId];
  } else {
    next[spotId] = Math.round(parsed);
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
  if (!Number.isFinite(parsed) || parsed <= 0) return state;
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
        amountJpy: Math.round(parsed),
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

export function updateSettings(
  state,
  { exchangeRate, totalBudgetJpy, totalBudgetKrw, travelerCount, companionNames, flightCostKrw } = {},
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

  return {
    ...state,
    settings: {
      exchangeRate: Number.isFinite(nextRate) && nextRate > 0 ? Math.round(nextRate * 100) / 100 : state.settings.exchangeRate,
      totalBudgetJpy: Number.isFinite(nextBudget) && nextBudget >= 0 ? Math.round(nextBudget) : state.settings.totalBudgetJpy,
      totalBudgetKrw: nextBudgetKrw,
      travelerCount: nextCount,
      companionNames: nextCompanions,
      flightCostKrw: nextFlightCostKrw,
    },
  };
}

export function dismissQuickGuide(state, dismissed = true) {
  return {
    ...state,
    quickGuideDismissed: Boolean(dismissed),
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
  return {
    ...state,
    accommodation: {
      name: sanitize('name'),
      area: sanitize('area'),
      address: sanitize('address'),
      checkIn: sanitize('checkIn'),
      checkOut: sanitize('checkOut'),
      memo: sanitize('memo'),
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

export function updateBookingSecrets(state, patch = {}) {
  const sanitize = (key) => (typeof patch[key] === 'string' ? patch[key].trim() : state.bookingSecrets[key]);
  return {
    ...state,
    bookingSecrets: {
      passengerName: sanitize('passengerName'),
      agencyRef: sanitize('agencyRef'),
      ticketNo: sanitize('ticketNo'),
      airlineRef: sanitize('airlineRef'),
    },
  };
}

export function setBookingAttachmentMeta(state, slot, meta) {
  if (!ATTACHMENT_SLOTS.includes(slot)) return state;
  const cleanMeta = sanitizeBookingAttachmentMeta(meta);
  const prev = state?.bookingAttachments && typeof state.bookingAttachments === 'object' ? state.bookingAttachments : {};
  return {
    ...state,
    bookingAttachments: {
      flight: slot === 'flight' ? cleanMeta : sanitizeBookingAttachmentMeta(prev.flight),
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
      flight: slot === 'flight' ? null : sanitizeBookingAttachmentMeta(prev.flight),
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
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  if (cleaned.includes('/')) {
    cleaned = cleaned.replace(/\s*\/\s*/, '/').trim();
    const parts = cleaned.split('/');
    if (parts.length >= 2 && parts[0].length >= 2 && parts[1].length >= 2) {
      return `${parts[0].toUpperCase()}/${parts[1].replace(/\s+/g, ' ').trim().toUpperCase()}`.slice(0, 50);
    }
  }
  const words = cleaned.split(/\s+/).filter((w) => w.length >= 2);
  if (words.length >= 2 && words.length <= 4) {
    return words.join(' ').toUpperCase().slice(0, 50);
  }
  return '';
}

export function parseFlightBookingText(rawText) {
  const text = typeof rawText === 'string' ? rawText.replace(/\r\n/g, '\n') : '';
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);

  let ticketNo = '';
  const labeledTicketMatch = text.match(
    /(?:티켓\s*번호|항공권\s*번호|e[-\s]?ticket(?:\s*no\.?)?|ticket\s*no\.?|etkt)\s*[:：#-]?\s*([0-9][0-9\-\s]{11,16}[0-9])/i,
  );
  if (labeledTicketMatch) {
    const digits = labeledTicketMatch[1].replace(/\D/g, '');
    if (digits.length === 13) ticketNo = digits;
  }
  if (!ticketNo) {
    const fallbackTicketMatch = text.match(/(?<!\d)(\d{3}[-\s]?\d{10})(?!\d)/);
    if (fallbackTicketMatch) {
      const digits = fallbackTicketMatch[1].replace(/\D/g, '');
      if (digits.length === 13) ticketNo = digits;
    }
  }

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
        // 라벨-값이 줄바꿈된 경우 다음 1~2줄의 단독 코드 줄에서만 예약번호 후보를 탐색한다.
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

  let passengerName = '';
  for (const line of lines) {
    const m = line.match(
      /(?:대표\s*)?(?:탑승객(?:\s*명|\s*영문명)?|승객명?|성명|passenger(?:\s*name)?|pax|name)\s*[:：-]?\s*([^\n]+)/i,
    );
    if (m) {
      const normalized = normalizeParsedPassengerName(m[1]);
      if (normalized) {
        passengerName = normalized;
        break;
      }
    }
  }
  if (!passengerName) {
    const slashMatch = text.match(/\b([A-Z]{2,20}\/[A-Z]{2,20})(?:\s+(?:MR|MS|MRS|MISS))?\b/);
    if (slashMatch) {
      passengerName = normalizeParsedPassengerName(slashMatch[1]);
    }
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

  const matchedFields = [];
  if (passengerName) matchedFields.push('passengerName');
  if (agencyRef) matchedFields.push('agencyRef');
  if (ticketNo) matchedFields.push('ticketNo');
  if (airlineRef) matchedFields.push('airlineRef');
  if (flightCostKrw > 0) matchedFields.push('flightCostKrw');
  if (startDate) matchedFields.push('startDate');
  if (endDate) matchedFields.push('endDate');

  return {
    passengerName,
    agencyRef,
    ticketNo,
    airlineRef,
    flightCostKrw,
    startDate,
    endDate,
    matchedFields,
  };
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

  let checkIn = '';
  let checkOut = '';
  for (const line of lines) {
    if (!checkIn) {
      const mIn = line.match(/(?:체크인|입실|check[-\s]?in|チェックイン)\s*[:：-]?\s*(.+)/i);
      if (mIn && mIn[1].trim()) checkIn = mIn[1].trim().slice(0, 50);
    }
    if (!checkOut) {
      const mOut = line.match(/(?:체크아웃|퇴실|check[-\s]?out|チェックアウト)\s*[:：-]?\s*(.+)/i);
      if (mOut && mOut[1].trim()) checkOut = mOut[1].trim().slice(0, 50);
    }
  }

  const startFromIn = extractIsoDateFromBookingText(checkIn);
  const endFromOut = extractIsoDateFromBookingText(checkOut);
  const allDates = extractAllIsoDatesFromBookingText(text);
  const startDate = startFromIn || allDates[0] || '';
  let endDate = endFromOut || (allDates.length >= 2 ? allDates[1] : '');
  if (startDate && (!endDate || endDate < startDate)) {
    endDate = addDaysToIsoDate(startDate, 2);
  }

  const memoParts = [];
  for (const line of lines) {
    const m = line.match(/(?:메모|냉장고|객실|예약\s*번호|참고|note|memo|confirmation|備考)\s*[:：-]\s*(.+)/i);
    if (m && m[1].trim()) {
      memoParts.push(m[1].trim());
      if (memoParts.length >= 2) break;
    }
  }
  const memo = memoParts.join(' · ').slice(0, 160);

  const matchedFields = [];
  if (name) matchedFields.push('name');
  if (area) matchedFields.push('area');
  if (address) matchedFields.push('address');
  if (checkIn) matchedFields.push('checkIn');
  if (checkOut) matchedFields.push('checkOut');
  if (startDate) matchedFields.push('startDate');
  if (endDate) matchedFields.push('endDate');
  if (memo) matchedFields.push('memo');

  return {
    name,
    area,
    address,
    checkIn,
    checkOut,
    startDate,
    endDate,
    memo,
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

  let visitTime = '';
  const timePatterns = [
    /\d{4}[-./]\d{1,2}[-./]\d{1,2}(?:\s*\([^)]+\))?\s*\d{1,2}:\d{2}/,
    /\d{1,2}[/.]\d{1,2}(?:\s*\([^)]+\))?\s*\d{1,2}:\d{2}/,
    /\d{1,2}월\s*\d{1,2}일(?:\s*\([^)]+\))?(?:\s*(?:오전|오후))?\s*\d{1,2}:\d{2}/,
    /\d{1,2}月\s*\d{1,2}日(?:\s*(?:午前|午後))?\s*\d{1,2}:\d{2}/,
  ];
  for (const pat of timePatterns) {
    const m = text.match(pat);
    if (m) {
      visitTime = m[0].replace(/\s+/g, ' ').trim().slice(0, 50);
      break;
    }
  }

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

  const visitDate = extractIsoDateFromBookingText(visitTime || text);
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
  let nextState = Object.keys(patch).length > 0 ? updateAccommodation(state, patch) : state;
  const startDate =
    (typeof parsed.startDate === 'string' && isIsoDateString(parsed.startDate) ? parsed.startDate : '') ||
    extractIsoDateFromBookingText(parsed.checkIn || '');
  const endDate =
    (typeof parsed.endDate === 'string' && isIsoDateString(parsed.endDate) ? parsed.endDate : '') ||
    extractIsoDateFromBookingText(parsed.checkOut || '');
  if (startDate) {
    nextState = updateTripPeriod(nextState, { startDate, endDate });
  }
  return nextState;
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
  const exists = state.checkedItems.includes(itemId);
  return {
    ...state,
    checkedItems: exists
      ? state.checkedItems.filter((id) => id !== itemId)
      : [...state.checkedItems, itemId],
  };
}

export function computeChecklistProgress(tripData, state) {
  const checkedSet = new Set(Array.isArray(state?.checkedItems) ? state.checkedItems : []);
  const preItems = Array.isArray(tripData?.checklist?.preTrip) ? tripData.checklist.preTrip : [];
  const inItems = Array.isArray(tripData?.checklist?.inTrip) ? tripData.checklist.inTrip : [];

  const summarizeGroup = (items) => {
    const validIds = items.map((item) => item?.id).filter((id) => typeof id === 'string' && id);
    const total = validIds.length;
    const completed = validIds.filter((id) => checkedSet.has(id)).length;
    const remaining = Math.max(0, total - completed);
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, remaining, percent };
  };

  const preTrip = summarizeGroup(preItems);
  const inTrip = summarizeGroup(inItems);
  const total = preTrip.total + inTrip.total;
  const completed = preTrip.completed + inTrip.completed;
  const remaining = Math.max(0, total - completed);
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    total,
    completed,
    remaining,
    percent,
    groups: {
      preTrip,
      inTrip,
    },
  };
}

export function formatDiningPhrase(phrase, travelerCount = 3) {
  if (!phrase || typeof phrase !== 'object') return null;
  const count = clampTravelerCount(travelerCount, 3);
  if (!phrase.isPartyCount) {
    return { ...phrase };
  }
  const pronMap = {
    1: '히토리데스 (이치메이데스)',
    2: '후타리데스 (니메이데스)',
    3: '산닌데스 (산메이데스)',
    4: '요닌데스 (욘메이데스)',
    5: '고닌데스 (고메이데스)',
    6: '로쿠닌데스 (로쿠메이데스)',
  };
  return {
    ...phrase,
    ko: `${count}명입니다`,
    jp: `${count}名です`,
    pron: pronMap[count] || `${count}메이데스`,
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
  const rate = Number(state?.settings?.exchangeRate) > 0 ? Number(state.settings.exchangeRate) : 9.2;
  const totalBudgetJpy = Number(state?.settings?.totalBudgetJpy) >= 0 ? Number(state.settings.totalBudgetJpy) : 0;
  const explicitTotalBudgetKrw = sanitizeOptionalBudgetKrw(state?.settings?.totalBudgetKrw, null);
  const hasExplicitBudgetKrw = explicitTotalBudgetKrw !== null;
  const travelerCount = clampTravelerCount(state?.settings?.travelerCount, clampTravelerCount(tripData?.meta?.travelerCount, 3));
  const flightCostKrw = sanitizeFlightCostKrw(state?.settings?.flightCostKrw, 0);
  const flightCostJpy = flightCostKrw > 0 ? Math.round(flightCostKrw / rate) : 0;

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

  const extraByDay = {};
  const payerMap = new Map();
  let namedTotalJpy = 0;

  for (const item of state?.extraExpenses || []) {
    const amt = Number(item?.amountJpy || 0);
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
    let dayCompleted = 0;
    let daySkipped = 0;
    let dayRemainingSpotsCount = 0;
    let dayEstimatedJpy = 0;
    let dayRemainingEstimatedJpy = 0;
    let daySpotActualJpy = 0;
    let prevZone = null;

    for (const spot of spots) {
      const resolved = resolveSpotView(spot, state, day.id, tripData, { prevZone });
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
  const totalSpentJpy = localSpentJpy + flightCostJpy;
  const totalSpentKrw =
    flightCostKrw > 0 ? Math.round(localSpentJpy * rate) + flightCostKrw : Math.round(totalSpentJpy * rate);
  const totalBudgetKrw = hasExplicitBudgetKrw ? explicitTotalBudgetKrw : Math.round(totalBudgetJpy * rate);
  const remainingBudgetJpy = totalBudgetJpy - totalSpentJpy;
  const remainingBudgetKrw = hasExplicitBudgetKrw
    ? totalBudgetKrw - totalSpentKrw
    : flightCostKrw > 0
      ? Math.round((totalBudgetJpy - localSpentJpy) * rate) - flightCostKrw
      : Math.round(remainingBudgetJpy * rate);
  const remainingEstimatedKrw = Math.round(remainingEstimatedJpy * rate);
  const projectedBalanceJpy = remainingBudgetJpy - remainingEstimatedJpy;
  const projectedBalanceKrw = hasExplicitBudgetKrw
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
    const actualKrw =
      row.key === 'flight' && flightCostKrw > 0
        ? Math.round(Math.max(0, row.actualJpy - flightCostJpy) * rate) + flightCostKrw
        : Math.round(row.actualJpy * rate);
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
  const sharedLocalJpy = Math.max(0, localSpentJpy - personalSpentJpy);
  const sharedSpentKrw =
    flightCostKrw > 0 ? Math.round(sharedLocalJpy * rate) + flightCostKrw : Math.round(sharedSpentJpy * rate);
  const personalSpentKrw = Math.round(personalSpentJpy * rate);
  const perPersonSpentJpy = Math.round(sharedSpentJpy / travelerCount);
  const perPersonSpentKrw =
    flightCostKrw > 0 ? Math.round(sharedSpentKrw / travelerCount) : Math.round(perPersonSpentJpy * rate);
  const perPersonFlightKrw = Math.round(flightCostKrw / travelerCount);
  const perPersonFlightJpy = Math.round(flightCostJpy / travelerCount);
  const perPersonBudgetJpy = Math.round(totalBudgetJpy / travelerCount);
  const perPersonBudgetKrw = hasExplicitBudgetKrw
    ? Math.round(totalBudgetKrw / travelerCount)
    : Math.round(perPersonBudgetJpy * rate);
  const perPersonEstimatedJpy = Math.round(estimatedTotalJpy / travelerCount);
  const perPersonRemainingJpy = Math.round(remainingBudgetJpy / travelerCount);
  const perPersonRemainingKrw =
    hasExplicitBudgetKrw || flightCostKrw > 0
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
  const fx = Number(exchangeRate) > 0 ? Number(exchangeRate) : 9.2;

  const creditors = [];
  const debtors = [];
  for (const row of list) {
    if (!row || typeof row.payer !== 'string' || !row.payer.trim()) continue;
    const diff = Math.round(Number(row.diffJpy || 0));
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

export function formatKakaoSettlementNotice(tripData, state) {
  const summary = computeSummary(tripData, state);
  const rate = Number(state?.settings?.exchangeRate) > 0 ? Number(state.settings.exchangeRate) : 9.2;
  const ratePer100 = Math.round(rate * 100);
  const transfers = computeSettlementTransfers(summary.byPayer, rate);

  const lines = [
    `[오사카 2박 3일 더치페이 정산] (${summary.travelerCount}인 기준 · 100엔 ≈ ${ratePer100}원)`,
    `💰 총 실제 지출: ¥${summary.totalSpentJpy.toLocaleString('ko-KR')} (${summary.totalSpentKrw.toLocaleString('ko-KR')}원)`,
  ];

  if (summary.flightCostKrw > 0) {
    lines.push(
      `✈️ 항공권 포함: ${summary.flightCostKrw.toLocaleString('ko-KR')}원 (약 ¥${summary.flightCostJpy.toLocaleString('ko-KR')} · 1인 ${summary.perPerson.flightKrw.toLocaleString('ko-KR')}원)`,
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
    for (const t of transfers) {
      lines.push(
        `- ${t.from} → ${t.to}: ¥${t.amountJpy.toLocaleString('ko-KR')} (약 ${t.amountKrw.toLocaleString('ko-KR')}원)`,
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
      const transitMin = s.transitCostIncludedInSpot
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
        .filter((item) => item && typeof item === 'object' && Number(item.amountJpy) > 0)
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

  const manualNowSpotId =
    typeof raw.manualNowSpotId === 'string' && raw.manualNowSpotId.trim() ? raw.manualNowSpotId.trim() : null;

  return {
    version: 1,
    coursePreset,
    onboardingDone,
    quickGuideDismissed: Boolean(raw.quickGuideDismissed),
    activeDayId: typeof raw.activeDayId === 'string' && validDayIds.has(raw.activeDayId) ? raw.activeDayId : base.activeDayId,
    activeTab: typeof raw.activeTab === 'string' && VALID_TABS.has(raw.activeTab) ? raw.activeTab : base.activeTab,
    manualNowSpotId,
    daySpotOrders,
    dayTimeOffsets,
    customAddedSpots,
    completedSpotIds: toStringArray(raw.completedSpotIds),
    spotCompletedAt,
    skippedSpotIds: toStringArray(raw.skippedSpotIds),
    planBSelections,
    customSpotOverrides,
    transitSelections,
    spotExpenses,
    extraExpenses,
    spotNotes,
    checkedItems: toStringArray(raw.checkedItems),
    tripPeriod,
    settings: {
      exchangeRate: Number.isFinite(settingsRate) && settingsRate > 0 ? Math.round(settingsRate * 100) / 100 : base.settings.exchangeRate,
      totalBudgetJpy: Number.isFinite(settingsBudget) && settingsBudget >= 0 ? Math.round(settingsBudget) : base.settings.totalBudgetJpy,
      totalBudgetKrw: settingsBudgetKrw,
      travelerCount: settingsTravelers,
      companionNames: sanitizeCompanionNames(raw.settings?.companionNames),
      flightCostKrw: settingsFlightCostKrw,
    },
    accommodation: {
      name: rawAccName,
      area: rawAccArea,
      address: rawAccAddress,
      checkIn: rawAccCheckIn,
      checkOut: rawAccCheckOut,
      memo: rawAccMemo,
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
    bookingSecrets: {
      passengerName: typeof raw.bookingSecrets?.passengerName === 'string' ? raw.bookingSecrets.passengerName.trim() : '',
      agencyRef: typeof raw.bookingSecrets?.agencyRef === 'string' ? raw.bookingSecrets.agencyRef.trim() : '',
      ticketNo: typeof raw.bookingSecrets?.ticketNo === 'string' ? raw.bookingSecrets.ticketNo.trim() : '',
      airlineRef: typeof raw.bookingSecrets?.airlineRef === 'string' ? raw.bookingSecrets.airlineRef.trim() : '',
    },
    bookingAttachments: {
      flight: sanitizeBookingAttachmentMeta(raw.bookingAttachments?.flight),
      accommodation: sanitizeBookingAttachmentMeta(raw.bookingAttachments?.accommodation),
      clinic: sanitizeBookingAttachmentMeta(raw.bookingAttachments?.clinic),
    },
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

export function resetTripState(tripData) {
  return createInitialState(tripData);
}

export function resetVisitsOnly(state) {
  return {
    ...state,
    completedSpotIds: [],
    spotCompletedAt: {},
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

  let title = '전체 기록 초기화 확인';
  const deleteItems = [];
  const preserveItems = [];

  if (scope === 'visits') {
    title = '방문 기록만 초기화할까요?';
    deleteItems.push(`완료 체크 ${completedCount}건 · 건너뜀 ${skippedCount}건${hasManualNow ? ' · 수동 Now 지정' : ''}`);
    preserveItems.push(`실제 지출 기록 ${totalExpenseCount}건 (¥${totalSpentJpy.toLocaleString('ko-KR')}) 보존`);
    preserveItems.push('일정 교체·직접 수정·직접 추가 스팟·순서·메모·숙소·병원·체크리스트 보존');
  } else if (scope === 'expenses') {
    title = '지출 내역만 초기화할까요?';
    deleteItems.push(`스팟 지출 ${spotExpenseCount}건 + 추가 지출 ${extraExpenseCount}건 (합계 ¥${totalSpentJpy.toLocaleString('ko-KR')})`);
    preserveItems.push(`방문 완료(${completedCount}건)·건너뜀(${skippedCount}건)·일정 구성${customAddedCount > 0 ? `(직접 추가 ${customAddedCount}건)` : ''} 보존`);
    preserveItems.push('일정 메모·숙소·병원·예약정보·체크리스트 보존');
  } else {
    deleteItems.push(`방문 기록(완료 ${completedCount} · 건너뜀 ${skippedCount}) 및 수동 일정 변경`);
    deleteItems.push(`지출 내역 ${totalExpenseCount}건 (¥${totalSpentJpy.toLocaleString('ko-KR')}) · 메모 ${noteCount}건 · 체크리스트 ${checkedCount}건`);
    deleteItems.push(`일정 교체 ${planBCount}건 · 직접 수정 ${customSpotCount}건 · 직접 추가 ${customAddedCount}건 · 교통 ${transitCount}건 · 순서 ${orderCount}건`);
    preserveItems.push('여행 기간·숙소·병원 예약과 모든 기록이 빈 초기 상태로 초기화됩니다.');
  }

  return {
    scope: scope === 'visits' || scope === 'expenses' ? scope : 'all',
    title,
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
    },
  };
}

export function getEmergencySosContacts(tripData, state) {
  const baseContacts = Array.isArray(tripData?.emergencySosContacts) ? tripData.emergencySosContacts : [];
  const acc = state?.accommodation || {};
  const clinic = state?.clinicBooking || {};
  const hasAcc = hasConfiguredAccommodation(state);
  const hasClinic = hasConfiguredClinic(state);

  return baseContacts.map((entry) => {
    let name = entry.name || '';
    let phone = entry.phone || '';
    let phoneNote = entry.phoneNote || '';
    let jpAddress = entry.jpAddress || '';
    let koAddress = entry.koAddress || '';
    const note = entry.note || '';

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
          phone = entry.phone || '+81-50-5576-8350';
          jpAddress = entry.jpAddress || '';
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
          jpAddress =
            entry.umedaJpAddress ||
            '〒530-0057 大阪府大阪市北区曾根崎2-12-4 コフレ梅田B2F (AND美容外科 梅田院)';
        } else if (isShinsaibashi) {
          jpAddress = entry.jpAddress || '';
        } else {
          jpAddress = (typeof clinic.address === 'string' && clinic.address.trim()) || '';
        }
      }
    }

    const telHref = phone ? `tel:${phone}` : '';
    const copyText = [name, jpAddress || koAddress, phone ? `TEL: ${phone}` : ''].filter(Boolean).join('\n');

    return {
      id: entry.id,
      category: entry.category || '',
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
  pendingArrivalSpot = null,
  activePhraseId = null,
  pendingResetScope = null,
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
    (pendingArrivalSpot ? 1 : 0) +
    (activePhraseId ? 1 : 0) +
    (pendingResetScope ? 1 : 0) +
    (basicInfoSheetOpen ? 1 : 0) +
    (planBSheetSpotId ? 1 : 0) +
    Math.max(0, Number.isFinite(detailsCount) ? detailsCount : 0)
  );
}

export function resolveNextOverlayToClose({
  imageViewerSlot = null,
  pendingArrivalSpot = null,
  activePhraseId = null,
  pendingResetScope = null,
  basicInfoSheetOpen = false,
  planBSheetSpotId = null,
  openSpotDetails = [],
} = {}) {
  if (imageViewerSlot) {
    return { layer: 'image-viewer', targetId: imageViewerSlot };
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
  const groups = [tripData?.checklist?.preTrip, tripData?.checklist?.inTrip];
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
    showSensitive: false,
  };
}

export function mergeRemoteSyncState(localState, remoteState, tripData) {
  const normalizedRemote = importStateJson(exportStateJson(remoteState), tripData);
  const personalIds = getPersonalChecklistIdSet(tripData);
  const localChecked = Array.isArray(localState?.checkedItems) ? localState.checkedItems : [];
  return {
    ...normalizedRemote,
    checkedItems: [
      ...normalizedRemote.checkedItems.filter((id) => !personalIds.has(id)),
      ...localChecked.filter((id) => personalIds.has(id)),
    ],
    showSensitive: Boolean(localState?.showSensitive),
    activeTab: localState?.activeTab || normalizedRemote.activeTab,
    activeDayId: localState?.activeDayId || normalizedRemote.activeDayId,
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

  function setStatus(nextStatus, nextMessage = '') {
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
    };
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

  async function pull() {
    if (destroyed || !cleanRoom) {
      return { ok: false, reason: 'invalid-room' };
    }
    if (!getOnline()) {
      setStatus('offline', '오프라인 대기 중 · 연결 시 자동 동기화');
      return { ok: false, reason: 'offline' };
    }
    if (typeof fetchFn !== 'function') {
      setStatus('unsupported', '동기화 네트워크 기능을 사용할 수 없습니다.');
      return { ok: false, reason: 'unsupported' };
    }

    setStatus('syncing', '동기화 확인 중...');
    try {
      const targetUrl = `${endpoint}?room=${encodeURIComponent(cleanRoom)}`;
      const res = await fetchFn(targetUrl, {
        method: 'GET',
        headers: { accept: 'application/json' },
        cache: 'no-store',
      });
      const parsed = await parseJsonSafe(res);
      if (!parsed.ok || !parsed.data || typeof parsed.data !== 'object') {
        setStatus('unsupported', 'Cloudflare Workers 주소(또는 동기화 API 연결)에서 자동 동기화가 활성화됩니다.');
        return { ok: false, reason: 'unsupported' };
      }

      const data = parsed.data;
      if (res.status === 404 && data.reason === 'not-found') {
        setStatus('synced', '');
        return { ok: true, empty: true, rev: stateRev };
      }

      if (!res.ok || !data.ok) {
        setStatus('error', data.message || '동기화 확인에 실패했습니다.');
        return { ok: false, reason: data.reason || 'http-error', status: res.status };
      }

      const nextRev = Number(data.rev || 0);
      if (nextRev > stateRev) {
        stateRev = nextRev;
        updatedAt = Number(data.updatedAt || Date.now());
        const isSelf = Boolean(data.updatedBy && data.updatedBy === myClientId);
        if (!isSelf && data.state) {
          onRemoteState?.(data);
        }
      }
      setStatus('synced', '');
      return {
        ok: true,
        rev: stateRev,
        updatedAt,
        updatedBy: data.updatedBy || '',
      };
    } catch {
      if (!getOnline()) {
        setStatus('offline', '오프라인 대기 중 · 연결 시 자동 동기화');
        return { ok: false, reason: 'offline' };
      }
      setStatus('error', '동기화 서버 연결을 확인해 주세요.');
      return { ok: false, reason: 'network-error' };
    }
  }

  async function push(stateObj, tripData = latestTripData, { force = false } = {}) {
    if (destroyed || !cleanRoom) {
      return { ok: false, reason: 'invalid-room' };
    }
    if (tripData) {
      latestTripData = tripData;
    }
    const payloadState = stripSensitiveForSync(stateObj, tripData || latestTripData);
    if (!getOnline()) {
      pendingState = payloadState;
      setStatus('offline', '오프라인 변경 대기 중 · 연결 시 자동 동기화');
      return { ok: false, reason: 'offline' };
    }
    if (typeof fetchFn !== 'function') {
      setStatus('unsupported', '동기화 네트워크 기능을 사용할 수 없습니다.');
      return { ok: false, reason: 'unsupported' };
    }

    setStatus('syncing', '동행자와 동기화 중...');
    try {
      const targetUrl = `${endpoint}?room=${encodeURIComponent(cleanRoom)}`;
      const res = await fetchFn(targetUrl, {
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
      const parsed = await parseJsonSafe(res);
      if (!parsed.ok || !parsed.data || typeof parsed.data !== 'object') {
        setStatus('unsupported', 'Cloudflare Workers 주소(또는 동기화 API 연결)에서 자동 동기화가 활성화됩니다.');
        return { ok: false, reason: 'unsupported' };
      }

      const data = parsed.data;
      if (res.status === 409 && data.reason === 'conflict') {
        stateRev = Number(data.rev || stateRev);
        updatedAt = Number(data.updatedAt || Date.now());
        pendingState = null;
        if (data.state) {
          onRemoteState?.(data);
        }
        setStatus('synced', '다른 동행자의 최신 변경을 먼저 반영했습니다.');
        return { ok: false, reason: 'conflict', remote: data };
      }

      if (!res.ok || !data.ok) {
        pendingState = payloadState;
        setStatus('error', data.message || '동기화 저장에 실패했습니다.');
        return { ok: false, reason: data.reason || 'http-error', status: res.status };
      }

      stateRev = Number(data.rev || stateRev + 1);
      updatedAt = Number(data.updatedAt || Date.now());
      pendingState = null;
      setStatus('synced', '');
      return { ok: true, rev: stateRev, updatedAt };
    } catch {
      pendingState = payloadState;
      if (!getOnline()) {
        setStatus('offline', '오프라인 변경 대기 중 · 연결 시 자동 동기화');
        return { ok: false, reason: 'offline' };
      }
      setStatus('error', '네트워크 불안정으로 잠시 후 다시 동기화합니다.');
      return { ok: false, reason: 'network-error' };
    }
  }

  function schedulePush(stateObj, tripData) {
    if (destroyed || !cleanRoom) return;
    if (tripData) {
      latestTripData = tripData;
    }
    pendingState = stripSensitiveForSync(stateObj, tripData || latestTripData);
    if (!getOnline()) {
      setStatus('offline', '오프라인 변경 대기 중 · 연결 시 자동 동기화');
      return;
    }
    if (pushTimer) {
      clearTimeout(pushTimer);
    }
    pushTimer = setTimeout(() => {
      pushTimer = null;
      if (pendingState && !destroyed) {
        push(pendingState, latestTripData);
      }
    }, Math.max(0, Number(debounceMs) || 0));
  }

  async function flushPending(tripData = latestTripData) {
    if (destroyed || !cleanRoom) return { ok: false, reason: 'invalid-room' };
    if (tripData) {
      latestTripData = tripData;
    }
    if (!pendingState) {
      return pull();
    }
    return push(pendingState, latestTripData);
  }

  function startPolling(tripData = null) {
    if (tripData) {
      latestTripData = tripData;
    }
    if (destroyed || !cleanRoom || pollTimer) return;
    pollTimer = setInterval(() => {
      if (!destroyed && getOnline() && status !== 'unsupported') {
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
      const exported = exportStateJson(state);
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
    for (const timeStr of timetable.departures) {
      const m = parseTimeToMinutes(timeStr);
      if (m !== null && m >= safeBase) {
        candidates.push({
          time: formatMinutesToTime(m),
          minutes: m,
          waitMin: m - safeBase,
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
  const allTables = Array.isArray(tripData?.trainTimetables) ? tripData.trainTimetables : [];
  if (allTables.length === 0) return [];
  const targetIds = SPOT_TIMETABLE_IDS_MAP[spotId];
  if (!Array.isArray(targetIds) || targetIds.length === 0) return [];
  const byId = new Map(allTables.map((t) => [t.id, t]));
  const result = [];
  for (const id of targetIds) {
    const tbl = byId.get(id);
    if (!tbl) continue;
    const computed = getNextTrainDepartures(tbl, baseMinutes, count);
    if (computed) result.push(computed);
  }
  return result;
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

export function selectPreferredSpeechVoice(voices, lang = 'ja-JP') {
  const list = Array.isArray(voices) ? voices : [];
  if (list.length === 0) return null;
  const target = String(lang || 'ja-JP').toLowerCase();
  const basePrefix = target.split(/[-_]/)[0] || 'ja';

  const normalized = list.map((v) => ({
    voice: v,
    lang: String(v?.lang || '').toLowerCase().replace(/_/g, '-'),
    name: String(v?.name || '').toLowerCase(),
  }));

  const exactMatches = normalized.filter((item) => item.lang === target);
  const prefixMatches = normalized.filter(
    (item) => item.lang === basePrefix || item.lang.startsWith(`${basePrefix}-`),
  );
  const candidates = exactMatches.length > 0 ? exactMatches : prefixMatches;
  if (candidates.length === 0) return null;

  const preferredKeywords = ['kyoko', 'otoya', 'nanami', 'keita', 'haruka', 'ayumi', 'google', 'natural'];
  for (const kw of preferredKeywords) {
    const found = candidates.find((item) => item.name.includes(kw));
    if (found) return found.voice;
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
  const utterance = new UtteranceCtor(cleanText);
  utterance.lang = lang;
  utterance.rate = safeRate;

  try {
    const voices = typeof speechSynthesisObj.getVoices === 'function' ? speechSynthesisObj.getVoices() : [];
    const preferredVoice = selectPreferredSpeechVoice(voices, lang);
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
  } catch {
    // ignore getVoices failure
  }

  if (typeof onStart === 'function') utterance.onstart = onStart;
  if (typeof onEnd === 'function') utterance.onend = onEnd;
  if (typeof onError === 'function') utterance.onerror = onError;

  try {
    speechSynthesisObj.speak(utterance);
    return { ok: true, lang, rate: safeRate, voiceName: utterance.voice?.name || '' };
  } catch {
    return { ok: false, reason: 'speak-error', message: '음성 재생 중 오류가 발생했습니다.' };
  }
}

export function isSpeechRecognitionSupported(win = globalThis) {
  return Boolean(win && (typeof win.SpeechRecognition === 'function' || typeof win.webkitSpeechRecognition === 'function'));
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
