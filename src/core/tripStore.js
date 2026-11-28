export const STORAGE_KEY = 'osaka-trip-mate-v1';

const VALID_TABS = new Set(['schedule', 'budget', 'flight', 'checklist']);
export const VALID_PRESETS = new Set(['food-full', 'sightseeing-food', 'shopping-cafe']);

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
    name: '',
    area: tripData?.defaultAccommodation?.area || '',
    address: '',
    checkIn: tripData?.defaultAccommodation?.checkIn || '',
    checkOut: tripData?.defaultAccommodation?.checkOut || '',
    memo: tripData?.defaultAccommodation?.memo || '',
  };
}

function cloneDefaultClinicBooking(tripData) {
  return {
    name: '',
    area: tripData?.defaultClinicBooking?.area || '',
    visitTime: tripData?.defaultClinicBooking?.visitTime || '',
    address: '',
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
    coursePreset: 'food-full',
    onboardingDone: false,
    activeDayId: firstDayId,
    activeTab: 'schedule',
    dayTimeOffsets: { day1: 0, day2: 0, day3: 0 },
    completedSpotIds: [],
    skippedSpotIds: [],
    planBSelections: {},
    spotExpenses: {},
    extraExpenses: [],
    spotNotes: {},
    checkedItems: [],
    settings: {
      exchangeRate: defaultRate,
      totalBudgetJpy: defaultBudget,
      travelerCount: defaultTravelers,
      largeText: false,
      highContrast: false,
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

export function resolveSpotView(spot, state, dayId = null) {
  const selectedPlanBId = state?.planBSelections?.[spot.id] || null;
  const planBs = Array.isArray(spot.planBs) ? spot.planBs : [];
  const activePlanB = selectedPlanBId ? planBs.find((item) => item.id === selectedPlanBId) || null : null;
  const travelerCount = clampTravelerCount(state?.settings?.travelerCount, 3);

  const activeName = activePlanB ? activePlanB.name : spot.name;
  const activeArea = activePlanB ? activePlanB.area : spot.area;
  const activeSignature = activePlanB ? activePlanB.signature : spot.signature;
  const activeEstimatedJpy = activePlanB ? Number(activePlanB.estimatedJpy || 0) : Number(spot.estimatedJpy || 0);
  const activeTip = activePlanB ? activePlanB.tip : spot.tip;
  const activeMapQuery = activePlanB ? activePlanB.mapQuery : spot.mapQuery;
  const activeCloseTime = (activePlanB && activePlanB.closeTime) || spot.closeTime || null;
  const activeDeadlineTime = spot.deadlineTime || null;
  const activeDeadlineType = spot.deadlineType || null;
  const peakNote = activePlanB ? activePlanB.peakNote || '' : spot.peakNote || '';
  const holidayNote = activePlanB ? activePlanB.holidayNote || '' : spot.holidayNote || '';
  const cautionBadges = [];
  if (peakNote) cautionBadges.push({ type: 'peak', icon: '⏳', label: peakNote });
  if (holidayNote) cautionBadges.push({ type: 'holiday', icon: '🗓️', label: holidayNote });

  const completed = Boolean(state?.completedSpotIds?.includes(spot.id));
  const skipped = Boolean(state?.skippedSpotIds?.includes(spot.id));
  const rawExpense = state?.spotExpenses?.[spot.id];
  const actualJpy = Number.isFinite(rawExpense) && rawExpense > 0 ? Math.round(rawExpense) : null;
  const note = typeof state?.spotNotes?.[spot.id] === 'string' ? state.spotNotes[spot.id] : '';

  const rawOffset = dayId ? clampOffsetMinutes(state?.dayTimeOffsets?.[dayId] || 0) : 0;
  const baseMin = parseTimeToMinutes(spot.time);
  const effectiveOffset = !completed && !skipped ? rawOffset : 0;
  const effectiveMin = baseMin !== null ? baseMin + effectiveOffset : null;
  const effectiveTime = effectiveMin !== null ? formatMinutesToTime(effectiveMin) : spot.time;
  const isShifted = !completed && !skipped && effectiveOffset !== 0 && effectiveTime !== spot.time;

  const warnings = [];
  if (!completed && !skipped && effectiveMin !== null) {
    if (activeDeadlineType === 'airport' && activeDeadlineTime) {
      const deadlineMin = parseTimeToMinutes(activeDeadlineTime);
      if (deadlineMin !== null && effectiveMin > deadlineMin) {
        warnings.push({
          spotId: spot.id,
          spotName: activeName,
          type: 'airport-exceeded',
          severity: 'danger',
          label: '공항 출발 데드라인 초과',
          detail: `${effectiveTime} 예상 (데드라인 ${activeDeadlineTime})`,
        });
      }
    }
    if (activeCloseTime) {
      const closeMin = parseTimeToMinutes(activeCloseTime);
      if (closeMin !== null) {
        if (effectiveMin >= closeMin) {
          warnings.push({
            spotId: spot.id,
            spotName: activeName,
            type: 'close-exceeded',
            severity: 'danger',
            label: '영업 마감 초과',
            detail: `${effectiveTime} 도착 예상 (마감 ${activeCloseTime})`,
          });
        } else if (closeMin - effectiveMin <= 30) {
          warnings.push({
            spotId: spot.id,
            spotName: activeName,
            type: 'close-soon',
            severity: 'warn',
            label: '마감 임박 (30분 이내)',
            detail: `${effectiveTime} 도착 예상 (마감 ${activeCloseTime})`,
          });
        }
      }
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
    effectiveTime,
    isShifted,
    timeOffsetMin: isShifted ? effectiveOffset : 0,
    closeTime: activeCloseTime,
    deadlineTime: activeDeadlineTime,
    deadlineType: activeDeadlineType,
    peakNote,
    holidayNote,
    cautionBadges,
    warnings,
    conflictLevel,
    category: spot.category,
    costCategory: spot.costCategory || 'other',
    transitFromPrev: spot.transitFromPrev,
    name: activeName,
    area: activeArea,
    signature: activeSignature,
    estimatedJpy: activeEstimatedJpy,
    perPersonEstimatedJpy: Math.round(activeEstimatedJpy / travelerCount),
    tip: activeTip,
    mapQuery: activeMapQuery,
    mapUrl: buildGoogleMapsUrl(activeMapQuery),
    isPlanBApplied: Boolean(activePlanB),
    activePlanBId: activePlanB ? activePlanB.id : null,
    activePlanB,
    walkHint: activePlanB ? activePlanB.walkHint : '',
    originalName: spot.name,
    originalEstimatedJpy: Number(spot.estimatedJpy || 0),
    planBs,
    completed,
    skipped,
    actualJpy,
    perPersonActualJpy: actualJpy !== null ? Math.round(actualJpy / travelerCount) : null,
    note,
  };
}

export function getNowSpot(tripData, state) {
  const days = Array.isArray(tripData?.days) ? tripData.days : [];
  for (const day of days) {
    for (const spot of day.spots || []) {
      const isCompleted = state?.completedSpotIds?.includes(spot.id);
      const isSkipped = state?.skippedSpotIds?.includes(spot.id);
      if (!isCompleted && !isSkipped) {
        return {
          dayId: day.id,
          dayShortLabel: day.shortLabel,
          dayDateLabel: day.dateLabel,
          dayTitle: day.title,
          spot,
          resolved: resolveSpotView(spot, state, day.id),
        };
      }
    }
  }
  return null;
}

export function evaluateDaySchedule(day, state) {
  const dayId = day?.id || 'day1';
  const offsetMin = clampOffsetMinutes(state?.dayTimeOffsets?.[dayId] || 0);
  const spots = (day?.spots || []).map((spot) => resolveSpotView(spot, state, dayId));
  const warnings = [];
  let shiftedCount = 0;

  for (const r of spots) {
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
    spots,
    warnings,
    hasAirportConflict: warnings.some((w) => w.type === 'airport-exceeded'),
    hasCloseConflict: warnings.some((w) => w.type === 'close-exceeded' || w.type === 'close-soon'),
    dangerCount: warnings.filter((w) => w.severity === 'danger').length,
    warnCount: warnings.filter((w) => w.severity === 'warn').length,
  };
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

export function setCoursePreset(state, presetId) {
  const validPreset = VALID_PRESETS.has(presetId) ? presetId : 'food-full';
  return {
    ...state,
    coursePreset: validPreset,
    onboardingDone: true,
    activeDayId: 'day1',
  };
}

export function completeOnboarding(state, presetId) {
  const validPreset = VALID_PRESETS.has(presetId) ? presetId : state.coursePreset || 'food-full';
  return {
    ...state,
    coursePreset: validPreset,
    onboardingDone: true,
  };
}

export function toggleLargeText(state) {
  return {
    ...state,
    settings: {
      ...state.settings,
      largeText: !state.settings?.largeText,
    },
  };
}

export function toggleHighContrast(state) {
  return {
    ...state,
    settings: {
      ...state.settings,
      highContrast: !state.settings?.highContrast,
    },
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
  return {
    ...state,
    planBSelections: next,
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

export function updateSettings(state, { exchangeRate, totalBudgetJpy, travelerCount, largeText, highContrast } = {}) {
  const nextRate = Number(exchangeRate);
  const nextBudget = Number(totalBudgetJpy);
  const nextCount = travelerCount !== undefined ? clampTravelerCount(travelerCount, state.settings.travelerCount || 3) : (state.settings.travelerCount || 3);

  return {
    ...state,
    settings: {
      exchangeRate: Number.isFinite(nextRate) && nextRate > 0 ? Math.round(nextRate * 100) / 100 : state.settings.exchangeRate,
      totalBudgetJpy: Number.isFinite(nextBudget) && nextBudget >= 0 ? Math.round(nextBudget) : state.settings.totalBudgetJpy,
      travelerCount: nextCount,
      largeText: typeof largeText === 'boolean' ? largeText : Boolean(state.settings?.largeText),
      highContrast: typeof highContrast === 'boolean' ? highContrast : Boolean(state.settings?.highContrast),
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

  const days = (tripData?.days || []).map((day) => {
    const spots = day.spots || [];
    let dayCompleted = 0;
    let daySkipped = 0;
    let dayEstimatedJpy = 0;
    let daySpotActualJpy = 0;

    for (const spot of spots) {
      const resolved = resolveSpotView(spot, state);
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
        estimatedTotalJpy += resolved.estimatedJpy;
        dayEstimatedJpy += resolved.estimatedJpy;
        categoryTotals[catKey].estimatedJpy += resolved.estimatedJpy;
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
      estimatedJpy: dayEstimatedJpy,
      perPersonEstimatedJpy: Math.round(dayEstimatedJpy / travelerCount),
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
    spotSpentJpy,
    extraSpentJpy,
    totalSpentJpy,
    totalSpentKrw,
    totalBudgetJpy,
    totalBudgetKrw,
    remainingBudgetJpy,
    remainingBudgetKrw,
    isOverBudget: totalSpentJpy > totalBudgetJpy,
    budgetUsagePercent,
    perPerson: {
      budgetJpy: perPersonBudgetJpy,
      budgetKrw: Math.round(perPersonBudgetJpy * rate),
      estimatedJpy: perPersonEstimatedJpy,
      estimatedKrw: Math.round(perPersonEstimatedJpy * rate),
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
  const coursePreset = VALID_PRESETS.has(raw.coursePreset) ? raw.coursePreset : base.coursePreset;
  const onboardingDone = typeof raw.onboardingDone === 'boolean' ? raw.onboardingDone : true;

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
    spotExpenses,
    extraExpenses,
    spotNotes,
    checkedItems: toStringArray(raw.checkedItems),
    settings: {
      exchangeRate: Number.isFinite(settingsRate) && settingsRate > 0 ? Math.round(settingsRate * 100) / 100 : base.settings.exchangeRate,
      totalBudgetJpy: Number.isFinite(settingsBudget) && settingsBudget >= 0 ? Math.round(settingsBudget) : base.settings.totalBudgetJpy,
      travelerCount: settingsTravelers,
      largeText: Boolean(raw.settings?.largeText),
      highContrast: Boolean(raw.settings?.highContrast),
    },
    accommodation: {
      name: typeof raw.accommodation?.name === 'string' ? raw.accommodation.name.trim() : base.accommodation.name,
      area: typeof raw.accommodation?.area === 'string' ? raw.accommodation.area.trim() : base.accommodation.area,
      address: typeof raw.accommodation?.address === 'string' ? raw.accommodation.address.trim() : base.accommodation.address,
      checkIn: typeof raw.accommodation?.checkIn === 'string' ? raw.accommodation.checkIn.trim() : base.accommodation.checkIn,
      checkOut: typeof raw.accommodation?.checkOut === 'string' ? raw.accommodation.checkOut.trim() : base.accommodation.checkOut,
      memo: typeof raw.accommodation?.memo === 'string' ? raw.accommodation.memo.trim() : base.accommodation.memo,
    },
    clinicBooking: {
      name: typeof raw.clinicBooking?.name === 'string' ? raw.clinicBooking.name.trim() : base.clinicBooking.name,
      area: typeof raw.clinicBooking?.area === 'string' ? raw.clinicBooking.area.trim() : base.clinicBooking.area,
      visitTime: typeof raw.clinicBooking?.visitTime === 'string' ? raw.clinicBooking.visitTime.trim() : base.clinicBooking.visitTime,
      address: typeof raw.clinicBooking?.address === 'string' ? raw.clinicBooking.address.trim() : base.clinicBooking.address,
      estimatedJpy: Number.isFinite(clinicEstimated) && clinicEstimated >= 0 ? Math.round(clinicEstimated) : base.clinicBooking.estimatedJpy,
      memo: typeof raw.clinicBooking?.memo === 'string' ? raw.clinicBooking.memo.trim() : base.clinicBooking.memo,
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
