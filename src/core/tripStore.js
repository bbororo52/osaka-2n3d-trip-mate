export const STORAGE_KEY = 'osaka-trip-mate-v1';

const VALID_TABS = new Set(['schedule', 'budget', 'flight', 'checklist']);
export const DEFAULT_COURSE_PRESET = 'sightseeing-food';
export const VALID_PRESETS = new Set(['sightseeing-food']);

const CATEGORY_META = [
  { key: 'food', label: '식비 · 먹방' },
  { key: 'lodging', label: '숙소 (2박)' },
  { key: 'clinic', label: '병원 · 마운자로' },
  { key: 'transit', label: '교통 · 공항' },
  { key: 'activity', label: '관광 · 액티비티' },
  { key: 'other', label: '쇼핑 · 기타' },
];

export function mapExpenseCategoryToKey(category) {
  const value = typeof category === 'string' ? category.trim() : '';
  if (value === 'food' || value.includes('식비') || value.includes('편의점') || value.includes('먹방')) return 'food';
  if (value === 'lodging' || value.includes('숙소')) return 'lodging';
  if (value === 'clinic' || value.includes('병원') || value.includes('마운자로')) return 'clinic';
  if (value === 'transit' || value.includes('교통') || value.includes('공항')) return 'transit';
  if (value === 'activity' || value.includes('관광')) return 'activity';
  return 'other';
}

function clampTravelerCount(val, fallback = 3) {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 1) return fallback;
  return Math.min(12, Math.round(num));
}

function cloneDefaultAccommodation(tripData) {
  return {
    name: tripData?.defaultAccommodation?.name || '',
    area: tripData?.defaultAccommodation?.area || '',
    address: tripData?.defaultAccommodation?.address || '',
    checkIn: tripData?.defaultAccommodation?.checkIn || '',
    checkOut: tripData?.defaultAccommodation?.checkOut || '',
    memo: tripData?.defaultAccommodation?.memo || '',
  };
}

function cloneDefaultClinicBooking(tripData) {
  return {
    name: tripData?.defaultClinicBooking?.name || '',
    area: tripData?.defaultClinicBooking?.area || '',
    visitTime: tripData?.defaultClinicBooking?.visitTime || '',
    address: tripData?.defaultClinicBooking?.address || '',
    estimatedJpy: Number(tripData?.defaultClinicBooking?.estimatedJpy || 0),
    memo: tripData?.defaultClinicBooking?.memo || '',
  };
}

export function createInitialState(tripData) {
  const firstDayId = tripData?.days?.[0]?.id || 'day1';
  const defaultRate = Number(tripData?.meta?.defaultExchangeRate) > 0 ? Number(tripData.meta.defaultExchangeRate) : 9.2;
  const defaultBudget = Number(tripData?.meta?.defaultBudgetJpy) >= 0 ? Number(tripData.meta.defaultBudgetJpy) : 225000;
  const defaultTravelers = clampTravelerCount(tripData?.meta?.travelerCount, 3);

  return {
    version: 1,
    coursePreset: DEFAULT_COURSE_PRESET,
    onboardingDone: true,
    activeDayId: firstDayId,
    activeTab: 'schedule',
    dayTimeOffsets: { day1: 0, day2: 0, day3: 0 },
    completedSpotIds: [],
    skippedSpotIds: [],
    planBSelections: {},
    customSpotOverrides: {},
    transitSelections: {},
    spotExpenses: {},
    extraExpenses: [],
    spotNotes: {},
    checkedItems: [],
    settings: {
      exchangeRate: defaultRate,
      totalBudgetJpy: defaultBudget,
      travelerCount: defaultTravelers,
    },
    accommodation: cloneDefaultAccommodation(tripData),
    clinicBooking: cloneDefaultClinicBooking(tripData),
    bookingSecrets: {
      passengerName: '',
      agencyRef: '',
      ticketNo: '',
      airlineRef: '',
    },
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

export function buildGoogleMapsUrl(query) {
  const trimmed = typeof query === 'string' ? query.trim() : '';
  if (!trimmed) {
    return 'https://www.google.com/maps';
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(trimmed)}`;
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
  const details = buildSpotDetails(spot, c, travelerCount);

  const activeDeadlineTime = spot.deadlineTime || null;
  const activeDeadlineType = spot.deadlineType || null;
  const cautionBadges = [];
  if (c.peakNote) cautionBadges.push({ type: 'peak', icon: '⏳', label: c.peakNote });
  if (c.holidayNote) cautionBadges.push({ type: 'holiday', icon: '🗓️', label: c.holidayNote });

  const completed = Boolean(state?.completedSpotIds?.includes(spot.id));
  const skipped = Boolean(state?.skippedSpotIds?.includes(spot.id));
  const rawExpense = state?.spotExpenses?.[spot.id];
  const actualJpy = Number.isFinite(rawExpense) && rawExpense > 0 ? Math.round(rawExpense) : null;
  const note = typeof state?.spotNotes?.[spot.id] === 'string' ? state.spotNotes[spot.id] : '';

  const rawOffset = dayId ? clampOffsetMinutes(state?.dayTimeOffsets?.[dayId] || 0) : 0;
  const baseMin = parseTimeToMinutes(spot.time);
  const autoMin =
    scheduleOverride && Number.isFinite(scheduleOverride.autoMin) ? scheduleOverride.autoMin : baseMin;
  const autoTime = autoMin !== null ? formatMinutesToTime(autoMin) : spot.time;
  const isAutoAdjusted = !completed && !skipped && autoMin !== null && baseMin !== null && autoMin !== baseMin;

  const effectiveOffset = !completed && !skipped ? rawOffset : 0;
  const effectiveMin = autoMin !== null ? autoMin + effectiveOffset : null;
  const effectiveTime = effectiveMin !== null ? formatMinutesToTime(effectiveMin) : spot.time;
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

  return {
    id: spot.id,
    time: spot.time,
    originalTime: spot.time,
    autoMin,
    autoTime,
    isAutoAdjusted,
    effectiveMin,
    effectiveTime,
    isShifted,
    timeOffsetMin: isShifted ? effectiveOffset : 0,
    durationMin: effectiveDurationMin,
    zone: c.activeZone,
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
    signature: c.activeSignature,
    estimatedJpy: resolvedEstimatedJpy,
    perPersonEstimatedJpy: Math.round(resolvedEstimatedJpy / travelerCount),
    tip: c.activeTip,
    mapQuery: c.activeMapQuery,
    mapUrl: buildGoogleMapsUrl(c.activeMapQuery),
    isFoodSpot: Boolean(spot.isFoodSpot),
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
    skipped,
    actualJpy,
    perPersonActualJpy: actualJpy !== null ? Math.round(actualJpy / travelerCount) : null,
    note,
  };
}

export function evaluateDaySchedule(day, state, tripData = null) {
  const dayId = day?.id || 'day1';
  const offsetMin = clampOffsetMinutes(state?.dayTimeOffsets?.[dayId] || 0);
  const rawSpots = Array.isArray(day?.spots) ? day.spots : [];
  const travelerCount = clampTravelerCount(state?.settings?.travelerCount, 3);

  const resolvedSpots = [];
  let prevActive = null;
  let segmentDirty = false;

  for (const spot of rawSpots) {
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
      const view = resolveSpotView(spot, state, dayId, tripData, {
        autoMin: baseMin,
        prevZone,
      });
      resolvedSpots.push(view);
      prevActive = {
        id: spot.id,
        name: c.activeName,
        autoMin: baseMin,
        durationMin: view.durationMin,
        zone: c.activeZone,
        isFixedTime,
        resolvedIndex: resolvedSpots.length - 1,
      };
      segmentDirty = false;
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
      } else if (spot.transitCostIncludedInSpot && isCustomTransit && activeTransit) {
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
      segmentDirty = c.changedSchedule || (Boolean(spot.transitCostIncludedInSpot) && transitDeltaMin !== 0);
      continue;
    }

    let autoMin = baseMin;
    let nextTransit = spot.transitFromPrev;

    if (segmentDirty && baseMin !== null) {
      if (prevActive && prevActive.autoMin !== null) {
        const transit = estimateZoneTransit(prevActive.zone, c.activeZone);
        const legMinutes = isCustomTransit && activeTransit ? activeTransit.durationMin : transit.minutes;
        const projected = prevActive.autoMin + prevActive.durationMin + legMinutes;
        autoMin = roundMinutesTo5(projected);
        nextTransit =
          isCustomTransit && activeTransit
            ? formatTransitSummary(activeTransit)
            : `${prevActive.name} → ${transit.text} (자동 재연결)`;
      } else if (isCustomTransit && activeTransit) {
        autoMin = roundMinutesTo5(baseMin + transitDeltaMin);
        nextTransit = formatTransitSummary(activeTransit);
      } else {
        nextTransit = '오늘 첫 일정 · 숙소에서 출발';
      }
    } else if (isCustomTransit && activeTransit && baseMin !== null) {
      autoMin = roundMinutesTo5(baseMin + transitDeltaMin);
      nextTransit = formatTransitSummary(activeTransit);
    }

    const view = resolveSpotView(spot, state, dayId, tripData, {
      autoMin,
      transitFromPrev: nextTransit,
      prevZone,
    });
    resolvedSpots.push(view);

    if (c.changedSchedule || transitDeltaMin !== 0) {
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
  for (const day of days) {
    const evaluated = evaluateDaySchedule(day, state, tripData);
    for (let idx = 0; idx < (day.spots || []).length; idx += 1) {
      const spot = day.spots[idx];
      const resolved = evaluated.spots[idx];
      if (resolved && !resolved.completed && !resolved.skipped) {
        return {
          dayId: day.id,
          dayShortLabel: day.shortLabel,
          dayDateLabel: day.dateLabel,
          dayTitle: day.title,
          spot,
          resolved,
        };
      }
    }
  }
  return null;
}

export function setActiveDay(state, dayId) {
  if (!dayId || state.activeDayId === dayId) return state;
  return { ...state, activeDayId: dayId };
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

export function toggleSpotComplete(state, spotId) {
  if (!spotId) return state;
  const already = state.completedSpotIds.includes(spotId);
  const completedSpotIds = already
    ? state.completedSpotIds.filter((id) => id !== spotId)
    : [...state.completedSpotIds, spotId];
  const skippedSpotIds = already
    ? state.skippedSpotIds
    : state.skippedSpotIds.filter((id) => id !== spotId);

  return {
    ...state,
    completedSpotIds,
    skippedSpotIds,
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

  return {
    ...state,
    completedSpotIds,
    skippedSpotIds,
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

export function addExtraExpense(state, { dayId = 'day1', label, amountJpy, category = '기타', payer = '' }) {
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
      },
    ],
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

export function updateSettings(state, { exchangeRate, totalBudgetJpy, travelerCount } = {}) {
  const nextRate = Number(exchangeRate);
  const nextBudget = Number(totalBudgetJpy);
  const nextCount = travelerCount !== undefined ? clampTravelerCount(travelerCount, state.settings.travelerCount || 3) : (state.settings.travelerCount || 3);

  return {
    ...state,
    settings: {
      exchangeRate: Number.isFinite(nextRate) && nextRate > 0 ? Math.round(nextRate * 100) / 100 : state.settings.exchangeRate,
      totalBudgetJpy: Number.isFinite(nextBudget) && nextBudget >= 0 ? Math.round(nextBudget) : state.settings.totalBudgetJpy,
      travelerCount: nextCount,
    },
  };
}

export function updateAccommodation(state, patch = {}) {
  const sanitize = (key) => (typeof patch[key] === 'string' ? patch[key].trim() : state.accommodation[key]);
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
  const current = state.clinicBooking || cloneDefaultClinicBooking({});
  const sanitize = (key) => (typeof patch[key] === 'string' ? patch[key].trim() : current[key]);
  const rawEstimated = patch.estimatedJpy !== undefined ? Number(patch.estimatedJpy) : current.estimatedJpy;
  const estimatedJpy = Number.isFinite(rawEstimated) && rawEstimated >= 0 ? Math.round(rawEstimated) : current.estimatedJpy;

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

export function computeSummary(tripData, state) {
  const rate = Number(state?.settings?.exchangeRate) > 0 ? Number(state.settings.exchangeRate) : 9.2;
  const totalBudgetJpy = Number(state?.settings?.totalBudgetJpy) >= 0 ? Number(state.settings.totalBudgetJpy) : 0;
  const travelerCount = clampTravelerCount(state?.settings?.travelerCount, clampTravelerCount(tripData?.meta?.travelerCount, 3));

  let totalSpots = 0;
  let completedCount = 0;
  let skippedCount = 0;
  let estimatedTotalJpy = 0;
  let remainingEstimatedJpy = 0;
  let spotSpentJpy = 0;
  let extraSpentJpy = 0;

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
    const spots = day.spots || [];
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

  const totalSpentJpy = spotSpentJpy + extraSpentJpy;
  const totalSpentKrw = Math.round(totalSpentJpy * rate);
  const totalBudgetKrw = Math.round(totalBudgetJpy * rate);
  const remainingBudgetJpy = totalBudgetJpy - totalSpentJpy;
  const remainingBudgetKrw = Math.round(remainingBudgetJpy * rate);
  const projectedBalanceJpy = remainingBudgetJpy - remainingEstimatedJpy;
  const projectedBalanceKrw = Math.round(projectedBalanceJpy * rate);
  const isProjectedShortfall = projectedBalanceJpy < 0;
  const remainingDaysCount = rawDays.filter((d) => d.remainingSpotsCount > 0).length;
  const spendableRemainingJpy = Math.max(0, remainingBudgetJpy);
  const dailyRecommendedJpy = remainingDaysCount > 0 ? Math.round(spendableRemainingJpy / remainingDaysCount) : 0;
  const dailyRecommendedKrw = Math.round(dailyRecommendedJpy * rate);
  const perPersonDailyRecommendedJpy =
    remainingDaysCount > 0 ? Math.round(dailyRecommendedJpy / travelerCount) : 0;
  const perPersonDailyRecommendedKrw = Math.round(perPersonDailyRecommendedJpy * rate);

  const days = rawDays.map((d) => ({
    ...d,
    recommendedDailyJpy: d.isDayRemaining ? dailyRecommendedJpy : 0,
    recommendedDailyKrw: d.isDayRemaining ? dailyRecommendedKrw : 0,
    perPersonRecommendedDailyJpy: d.isDayRemaining ? perPersonDailyRecommendedJpy : 0,
    perPersonRecommendedDailyKrw: d.isDayRemaining ? perPersonDailyRecommendedKrw : 0,
  }));
  const progressPercent = totalSpots > 0 ? Math.round((completedCount / totalSpots) * 100) : 0;
  const budgetUsagePercent = totalBudgetJpy > 0 ? Math.min(999, Math.round((totalSpentJpy / totalBudgetJpy) * 100)) : 0;

  const byCategory = CATEGORY_META.map((meta) => {
    const row = categoryTotals[meta.key];
    return {
      key: row.key,
      label: row.label,
      estimatedJpy: row.estimatedJpy,
      actualJpy: row.actualJpy,
      actualKrw: Math.round(row.actualJpy * rate),
      perPersonActualJpy: Math.round(row.actualJpy / travelerCount),
    };
  });

  const perPersonSpentJpy = Math.round(totalSpentJpy / travelerCount);
  const perPersonBudgetJpy = Math.round(totalBudgetJpy / travelerCount);
  const perPersonEstimatedJpy = Math.round(estimatedTotalJpy / travelerCount);
  const perPersonRemainingJpy = Math.round(remainingBudgetJpy / travelerCount);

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
    remainingEstimatedKrw: Math.round(remainingEstimatedJpy * rate),
    spotSpentJpy,
    extraSpentJpy,
    totalSpentJpy,
    totalSpentKrw,
    totalBudgetJpy,
    totalBudgetKrw,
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
    isOverBudget: totalSpentJpy > totalBudgetJpy,
    budgetUsagePercent,
    perPerson: {
      budgetJpy: perPersonBudgetJpy,
      budgetKrw: Math.round(perPersonBudgetJpy * rate),
      estimatedJpy: perPersonEstimatedJpy,
      estimatedKrw: Math.round(perPersonEstimatedJpy * rate),
      remainingEstimatedJpy: Math.round(remainingEstimatedJpy / travelerCount),
      projectedBalanceJpy: Math.round(projectedBalanceJpy / travelerCount),
      dailyRecommendedJpy: perPersonDailyRecommendedJpy,
      dailyRecommendedKrw: perPersonDailyRecommendedKrw,
      spentJpy: perPersonSpentJpy,
      spentKrw: Math.round(perPersonSpentJpy * rate),
      remainingJpy: perPersonRemainingJpy,
      remainingKrw: Math.round(perPersonRemainingJpy * rate),
    },
    byPayer,
    payerSummary,
    byCategory,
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
        }))
    : [];

  const settingsRate = Number(raw.settings?.exchangeRate);
  const settingsBudget = Number(raw.settings?.totalBudgetJpy);
  const settingsTravelers = clampTravelerCount(raw.settings?.travelerCount, base.settings.travelerCount);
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
  const rawAccAddress = typeof raw.accommodation?.address === 'string' ? raw.accommodation.address.trim() : '';
  const hasCustomAcc = Boolean(rawAccName);

  const rawClinicName = typeof raw.clinicBooking?.name === 'string' ? raw.clinicBooking.name.trim() : '';
  const rawClinicAddress = typeof raw.clinicBooking?.address === 'string' ? raw.clinicBooking.address.trim() : '';
  const hasCustomClinic = Boolean(rawClinicName);

  return {
    version: 1,
    coursePreset,
    onboardingDone,
    activeDayId: typeof raw.activeDayId === 'string' && validDayIds.has(raw.activeDayId) ? raw.activeDayId : base.activeDayId,
    activeTab: typeof raw.activeTab === 'string' && VALID_TABS.has(raw.activeTab) ? raw.activeTab : base.activeTab,
    dayTimeOffsets,
    completedSpotIds: toStringArray(raw.completedSpotIds),
    skippedSpotIds: toStringArray(raw.skippedSpotIds),
    planBSelections,
    customSpotOverrides,
    transitSelections,
    spotExpenses,
    extraExpenses,
    spotNotes,
    checkedItems: toStringArray(raw.checkedItems),
    settings: {
      exchangeRate: Number.isFinite(settingsRate) && settingsRate > 0 ? Math.round(settingsRate * 100) / 100 : base.settings.exchangeRate,
      totalBudgetJpy: Number.isFinite(settingsBudget) && settingsBudget >= 0 ? Math.round(settingsBudget) : base.settings.totalBudgetJpy,
      travelerCount: settingsTravelers,
    },
    accommodation: {
      name: hasCustomAcc ? rawAccName : base.accommodation.name,
      area:
        hasCustomAcc && typeof raw.accommodation?.area === 'string' && raw.accommodation.area.trim()
          ? raw.accommodation.area.trim()
          : base.accommodation.area,
      address: rawAccAddress || base.accommodation.address,
      checkIn:
        typeof raw.accommodation?.checkIn === 'string' && raw.accommodation.checkIn.trim()
          ? raw.accommodation.checkIn.trim()
          : base.accommodation.checkIn,
      checkOut:
        typeof raw.accommodation?.checkOut === 'string' && raw.accommodation.checkOut.trim()
          ? raw.accommodation.checkOut.trim()
          : base.accommodation.checkOut,
      memo: hasCustomAcc
        ? (typeof raw.accommodation?.memo === 'string' ? raw.accommodation.memo.trim() : base.accommodation.memo)
        : base.accommodation.memo,
    },
    clinicBooking: {
      name: hasCustomClinic ? rawClinicName : base.clinicBooking.name,
      area:
        hasCustomClinic && typeof raw.clinicBooking?.area === 'string' && raw.clinicBooking.area.trim()
          ? raw.clinicBooking.area.trim()
          : base.clinicBooking.area,
      visitTime:
        hasCustomClinic && typeof raw.clinicBooking?.visitTime === 'string' && raw.clinicBooking.visitTime.trim()
          ? raw.clinicBooking.visitTime.trim()
          : base.clinicBooking.visitTime,
      address: rawClinicAddress || base.clinicBooking.address,
      estimatedJpy:
        hasCustomClinic && Number.isFinite(clinicEstimated) && clinicEstimated >= 0
          ? Math.round(clinicEstimated)
          : base.clinicBooking.estimatedJpy,
      memo: hasCustomClinic
        ? (typeof raw.clinicBooking?.memo === 'string' ? raw.clinicBooking.memo.trim() : base.clinicBooking.memo)
        : base.clinicBooking.memo,
    },
    bookingSecrets: {
      passengerName: typeof raw.bookingSecrets?.passengerName === 'string' ? raw.bookingSecrets.passengerName.trim() : '',
      agencyRef: typeof raw.bookingSecrets?.agencyRef === 'string' ? raw.bookingSecrets.agencyRef.trim() : '',
      ticketNo: typeof raw.bookingSecrets?.ticketNo === 'string' ? raw.bookingSecrets.ticketNo.trim() : '',
      airlineRef: typeof raw.bookingSecrets?.airlineRef === 'string' ? raw.bookingSecrets.airlineRef.trim() : '',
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

export function createStorageAdapter(storageLike, storageKey = STORAGE_KEY) {
  return {
    load(tripData) {
      if (!storageLike || typeof storageLike.getItem !== 'function') {
        return createInitialState(tripData);
      }
      try {
        const raw = storageLike.getItem(storageKey);
        if (!raw) {
          return createInitialState(tripData);
        }
        return importStateJson(raw, tripData);
      } catch {
        return createInitialState(tripData);
      }
    },
    save(state) {
      if (!storageLike || typeof storageLike.setItem !== 'function') {
        return false;
      }
      try {
        storageLike.setItem(storageKey, exportStateJson(state));
        return true;
      } catch {
        return false;
      }
    },
    clear() {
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
