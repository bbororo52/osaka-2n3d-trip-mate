import { FOOD_CATEGORIES, TRIP_DATA, getTripDataForPreset } from './data/tripData.js';
import {
  addExtraExpense,
  applyRecommendedAccommodation,
  applyRecommendedClinic,
  buildGoogleMapsUrl,
  computeChecklistProgress,
  computeScheduleTimeDiffs,
  computeSummary,
  createStorageAdapter,
  evaluateDaySchedule,
  exportStateJson,
  getNearbyFoodCategories,
  getNearbyFoodOptions,
  getNowSpot,
  importStateJson,
  maskSensitiveValue,
  removeExtraExpense,
  resetDayTimeOffset,
  resetTripState,
  resolveCustomSpotMapQuery,
  resolveSpotView,
  selectPlanB,
  selectSpotTransit,
  setActiveDay,
  setActiveTab,
  setCustomSpot,
  setSpotExpense,
  setSpotNote,
  shiftDayTimeOffset,
  toggleChecklistItem,
  toggleShowSensitive,
  toggleSpotComplete,
  toggleSpotSkip,
  updateAccommodation,
  updateBookingSecrets,
  updateClinicBooking,
  updateSettings,
} from './core/tripStore.js';

const VALID_HASH_TABS = new Set(['schedule', 'budget', 'flight', 'checklist']);
const storage = createStorageAdapter(typeof window !== 'undefined' ? window.localStorage : null);

let state = storage.load(TRIP_DATA);
let planBSheetSpotId = null;
let activeFoodCategory = 'all';
const openSpotDrawers = new Set();
const openSpotDetails = new Set();
const tabScrollPositions = {};
let showSecretEditForm = false;
let toastTimer = null;
let recentTimeShifts = {};
let recentTimeShiftDayId = null;
let recentTimeShiftTimer = null;

const mainEl = document.getElementById('app-main');
const headerChipsEl = document.getElementById('header-chips');
const planBSheetEl = document.getElementById('planb-sheet');
const planBSheetBodyEl = document.getElementById('planb-sheet-body');
const planBSheetEyebrowEl = document.getElementById('planb-sheet-eyebrow');
const planBSheetTitleEl = document.getElementById('planb-sheet-title');
const toastEl = document.getElementById('toast');

function getTabFromHash() {
  if (typeof window === 'undefined') return null;
  const raw = window.location.hash.replace(/^#/, '').trim();
  return VALID_HASH_TABS.has(raw) ? raw : null;
}

function syncHashToTab(tabId) {
  if (typeof window === 'undefined' || window.location.protocol === 'file:') return;
  if (!VALID_HASH_TABS.has(tabId)) return;
  const targetHash = `#${tabId}`;
  if (window.location.hash !== targetHash) {
    try {
      window.history.replaceState(null, '', targetHash);
    } catch {
      // ignore history restriction
    }
  }
}

function getActiveTripData() {
  return getTripDataForPreset(state.coursePreset);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatJpy(amount) {
  return `¥${Math.round(Number(amount || 0)).toLocaleString('ko-KR')}`;
}

function formatKrw(amount) {
  return `${Math.round(Number(amount || 0)).toLocaleString('ko-KR')}원`;
}

function toKrw(jpyAmount) {
  return Math.round(Number(jpyAmount || 0) * Number(state.settings.exchangeRate || 9.2));
}

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('visible');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('visible');
  }, 2200);
}

function commitState(nextState, toastMsg = '') {
  state = nextState;
  storage.save(state);
  render();
  if (toastMsg) showToast(toastMsg);
}

function clearRecentTimeShifts({ rerender = false } = {}) {
  if (recentTimeShiftTimer) {
    clearTimeout(recentTimeShiftTimer);
    recentTimeShiftTimer = null;
  }
  const hadShifts = Object.keys(recentTimeShifts).length > 0 || recentTimeShiftDayId !== null;
  recentTimeShifts = {};
  recentTimeShiftDayId = null;
  if (rerender && hadShifts) {
    render();
  }
}

function findDayBySpotId(tripData, spotId) {
  if (!tripData || !Array.isArray(tripData.days) || !spotId) return null;
  return tripData.days.find((day) => Array.isArray(day.spots) && day.spots.some((s) => s.id === spotId)) || null;
}

function commitScheduleChangeWithDiff(spotId, nextState, toastMsg = '') {
  const activeData = getActiveTripData();
  const targetDay = findDayBySpotId(activeData, spotId);
  const prevEval = targetDay ? evaluateDaySchedule(targetDay, state, activeData) : null;
  const nextEval = targetDay ? evaluateDaySchedule(targetDay, nextState, activeData) : null;
  const diffs = prevEval && nextEval ? computeScheduleTimeDiffs(prevEval, nextEval) : {};

  clearRecentTimeShifts();
  if (targetDay && Object.keys(diffs).length > 0) {
    recentTimeShifts = diffs;
    recentTimeShiftDayId = targetDay.id;
    recentTimeShiftTimer = setTimeout(() => {
      clearRecentTimeShifts({ rerender: true });
    }, 5000);
  }
  commitState(nextState, toastMsg);
}

function switchTab(nextTab, { syncHash = true } = {}) {
  if (!nextTab) return;
  if (typeof window !== 'undefined' && state.activeTab) {
    tabScrollPositions[state.activeTab] = window.scrollY || window.pageYOffset || 0;
  }
  if (syncHash) {
    syncHashToTab(nextTab);
  }
  commitState(setActiveTab(state, nextTab));
  if (typeof window !== 'undefined') {
    const savedY = Number(tabScrollPositions[nextTab] || 0);
    const restoreScroll = () => window.scrollTo({ top: savedY, behavior: 'auto' });
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(restoreScroll);
    } else {
      restoreScroll();
    }
  }
}

function findSpotById(spotId) {
  const activeData = getActiveTripData();
  for (const day of activeData.days) {
    const spot = day.spots.find((item) => item.id === spotId);
    if (spot) return { day, spot };
  }
  return null;
}

function renderHeaderChips(summary) {
  const remainClass = summary.isOverBudget ? 'stat-chip warn' : 'stat-chip';
  const remainLabel = summary.isOverBudget
    ? `${summary.travelerCount}인 초과 ${formatJpy(Math.abs(summary.remainingBudgetJpy))}`
    : `${summary.travelerCount}인 잔액 ${formatJpy(summary.remainingBudgetJpy)} (1인 ${formatJpy(summary.perPerson.remainingJpy)})`;

  headerChipsEl.innerHTML = `
    <span class="stat-chip">진행 ${summary.completedCount}/${summary.totalSpots} (${summary.progressPercent}%)</span>
    <span class="${remainClass}">${remainLabel}</span>
  `;
}

function renderNav() {
  const buttons = document.querySelectorAll('.nav-btn[data-tab]');
  for (const btn of buttons) {
    const isActive = btn.dataset.tab === state.activeTab;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-current', isActive ? 'page' : 'false');
  }
}

function renderNowBanner(nowInfo, travelerCount) {
  if (!nowInfo) {
    return `
      <section class="now-card" aria-label="여행 진행 완료">
        <div class="now-top">
          <span class="now-pill">🎉 ${travelerCount}명 오사카 일정 완주</span>
          <span class="badge badge-matcha">모든 스팟 완료</span>
        </div>
        <h2 class="now-name">2박 3일 먹방 · 클리닉 동선 완료!</h2>
        <p class="small muted">예산·정산 탭에서 1인당 더치페이를 확인하고, 항공·숙소·병원 탭에서 귀국편 LJ0330(14:50 KIX)과 보냉백 기내 수하물을 확인하세요.</p>
      </section>
    `;
  }

  const { dayId, dayShortLabel, dayDateLabel, resolved } = nowInfo;
  const timeText = resolved.isShifted
    ? `${resolved.autoTime} → ${resolved.effectiveTime}`
    : resolved.isAutoAdjusted
      ? `${resolved.originalTime} → ${resolved.autoTime}`
      : resolved.effectiveTime;

  return `
    <section class="now-card" aria-label="지금 갈 다음 스팟">
      <div class="now-top">
        <span class="now-pill">지금 순서 · ${escapeHtml(dayShortLabel)} (${escapeHtml(dayDateLabel)})</span>
        <span class="badge ${resolved.conflictLevel === 'danger' ? 'badge-danger' : resolved.conflictLevel === 'warn' ? 'badge-amber' : ''}">${escapeHtml(timeText)} · ${escapeHtml(resolved.category)}</span>
      </div>
      <h2 class="now-name">${escapeHtml(resolved.name)}</h2>
      <p class="small muted">🚇 ${escapeHtml(resolved.transitFromPrev)}</p>
      ${
        resolved.cautionBadges && resolved.cautionBadges.length > 0
          ? `<div class="spot-caution-row" aria-label="피크타임 및 휴무 주의">${resolved.cautionBadges.map((b) => `<span class="caution-badge is-${escapeHtml(b.type)}">${escapeHtml(b.icon)} ${escapeHtml(b.label)}</span>`).join('')}</div>`
          : ''
      }
      <p class="small" style="margin:6px 0 0;">🍽️ ${escapeHtml(resolved.signature)} · ${travelerCount}인 예상 ${formatJpy(resolved.estimatedJpy)} (1인 ${formatJpy(resolved.perPersonEstimatedJpy)})</p>
      ${
        resolved.warnings.length > 0
          ? `<div class="spot-conflict-box ${resolved.conflictLevel}">⚠️ ${escapeHtml(resolved.warnings.map((w) => `${w.label} (${w.detail})`).join(' · '))}</div>`
          : ''
      }
      <div class="now-actions">
        <button type="button" class="btn btn-matcha" data-action="toggle-complete" data-spot-id="${escapeHtml(resolved.id)}">✓ 방문 완료</button>
        <a class="btn btn-primary" href="${escapeHtml(resolved.mapUrl)}" target="_blank" rel="noopener noreferrer">📍 구글맵 열기</a>
        <button type="button" class="btn btn-soft" data-action="open-planb" data-spot-id="${escapeHtml(resolved.id)}">${resolved.isFoodSpot && resolved.nearbyCount > 0 ? `🍽️ 맛집 변경·편집` : '✏️ 변경·빼기'}</button>
        <button type="button" class="btn btn-ghost" data-action="focus-day-spot" data-day-id="${escapeHtml(dayId)}" data-spot-id="${escapeHtml(resolved.id)}">상세 · 지출</button>
      </div>
    </section>
  `;
}

function renderScheduleTab(summary) {
  const activeData = getActiveTripData();
  const nowInfo = getNowSpot(activeData, state);
  const currentDay = activeData.days.find((d) => d.id === state.activeDayId) || activeData.days[0];
  const daySummaryMap = new Map(summary.days.map((d) => [d.dayId, d]));
  const count = summary.travelerCount;
  const dayEval = evaluateDaySchedule(currentDay, state, activeData);

  const dayTabsHtml = activeData.days
    .map((day) => {
      const ds = daySummaryMap.get(day.id);
      const isActive = day.id === currentDay.id;
      return `
        <button type="button" class="day-tab ${isActive ? 'active' : ''}" data-action="select-day" data-day-id="${escapeHtml(day.id)}">
          <span class="day-tab-title">${escapeHtml(day.shortLabel)} · ${escapeHtml(day.dateLabel)}</span>
          <span class="day-tab-sub">${ds ? `${ds.completedCount}/${ds.totalSpots} 완료` : ''}</span>
        </button>
      `;
    })
    .join('');

  const day3DeadlineBanner =
    currentDay.id === 'day3'
      ? `
        <section class="day3-deadline-hero" aria-label="출국 역산 데드라인 안내">
          <strong>⏰ Day 3 출국 데드라인 · 11:30 난카이 난바역 출발 필수</strong>
          <div class="small">14:50 간사이공항 T1 출발(진에어 LJ0330) 기준 12:20 공항 도착 목표입니다. 11:15까지 코인라커·보냉백(기내 휴대)을 정리하고 난카이 난바역으로 출발하세요.</div>
          <div class="input-row">
            <a class="btn btn-sm btn-primary" href="${escapeHtml(buildGoogleMapsUrl('Nankai Namba Station Osaka'))}" target="_blank" rel="noopener noreferrer">📍 난카이 난바역 길찾기</a>
            <button type="button" class="btn btn-sm btn-ghost" data-action="go-flight-tab">✈️ 항공·수하물 확인</button>
          </div>
        </section>
      `
      : '';

  const timeShiftBarHtml = `
    <section class="time-shift-bar" aria-label="남은 일정 시각 일괄 조정">
      <div>
        <strong class="small">⏱️ 남은 일정 일괄 조정 (적용 대상 ${dayEval.shiftedCount}곳)</strong>
        <div class="small muted">완료·건너뛴 스팟은 원래 시각을 유지합니다.</div>
      </div>
      <div class="time-shift-controls">
        <button type="button" class="btn btn-sm btn-ghost" data-action="shift-day-time" data-day-id="${escapeHtml(currentDay.id)}" data-delta="-30">-30분</button>
        <span class="badge ${dayEval.offsetMin !== 0 ? 'badge-accent' : ''}">${escapeHtml(dayEval.offsetLabel)}</span>
        <button type="button" class="btn btn-sm btn-soft" data-action="shift-day-time" data-day-id="${escapeHtml(currentDay.id)}" data-delta="30">+30분</button>
        ${
          dayEval.offsetMin !== 0
            ? `<button type="button" class="btn btn-sm btn-ghost" data-action="reset-day-time" data-day-id="${escapeHtml(currentDay.id)}">정시 초기화</button>`
            : ''
        }
      </div>
    </section>
  `;

  const conflictBannerHtml =
    dayEval.warnings.length > 0
      ? `
        <section class="schedule-alert-banner ${dayEval.dangerCount > 0 ? 'is-danger' : ''}" role="alert">
          <strong>⚠️ 일정 시간 충돌 경고 (${dayEval.warnings.length}건)</strong>
          <ul>
            ${dayEval.warnings
              .map((w) => `<li><strong>${escapeHtml(w.spotName)}</strong> — ${escapeHtml(w.label)} (${escapeHtml(w.detail)})</li>`)
              .join('')}
          </ul>
        </section>
      `
      : '';

  const timelineHtml = dayEval.spots
    .map((r) => {
      const isNow = nowInfo && nowInfo.spot.id === r.id;
      const isDrawerOpen = openSpotDrawers.has(r.id);
      const isDetailsOpen = openSpotDetails.has(r.id);
      const isClinic = r.costCategory === 'clinic';
      const timeShift = recentTimeShiftDayId === currentDay.id ? recentTimeShifts[r.id] || null : null;
      const cardClass = [
        'spot-card',
        isNow ? 'is-now' : '',
        isClinic ? 'is-clinic' : '',
        r.completed ? 'is-done' : '',
        r.skipped ? 'is-skipped' : '',
        timeShift ? (timeShift.direction === 'pulled' ? 'is-time-pulled' : 'is-time-pushed') : '',
      ]
        .filter(Boolean)
        .join(' ');

      const timeHtml = r.isShifted
        ? `<span class="time-shifted-old">${escapeHtml(r.autoTime)}</span><span class="spot-time">${escapeHtml(r.effectiveTime)}</span>`
        : r.isAutoAdjusted
          ? `<span class="time-shifted-old">${escapeHtml(r.originalTime)}</span><span class="spot-time">${escapeHtml(r.autoTime)}</span>`
          : `<span class="spot-time">${escapeHtml(r.effectiveTime)}</span>`;

      const conflictBadgesHtml = r.warnings
        .map((w) => `<span class="badge ${w.severity === 'danger' ? 'badge-danger' : 'badge-amber'}">${escapeHtml(w.label)}</span>`)
        .join('');

      const limitHintParts = [`약 ${r.durationMin}분`];
      if (r.closeTime) limitHintParts.push(`마감 ${r.closeTime}`);
      if (r.deadlineTime) limitHintParts.push(`데드라인 ${r.deadlineTime}`);

      const titleHintText =
        r.isFoodSpot && r.nearbyCount > 0
          ? `🍽️ 눌러서 근처 맛집 변경 (${r.nearbyCount}곳) · 직접 수정 · 빼기`
          : '✏️ 눌러서 대안 교체 · 직접 수정 · 빼기';

      const titleBlockHtml = `
        <button type="button" class="spot-title-trigger" data-action="open-planb" data-spot-id="${escapeHtml(r.id)}">
          <h3 class="spot-name">${escapeHtml(r.name)}</h3>
          <span class="spot-title-hint">${escapeHtml(titleHintText)}</span>
        </button>
      `;

      const transitOptionsHtml =
        !r.skipped && r.transitOptions && r.transitOptions.length > 0
          ? `
            <div class="transit-option-bar" role="group" aria-label="구간 이동 수단 선택">
              ${r.transitOptions
                .map((opt) => {
                  const isActive = r.activeTransitId === opt.id;
                  const fareText = opt.costJpy > 0 ? formatJpy(opt.costJpy) : '무료';
                  return `
                    <button
                      type="button"
                      class="transit-chip ${isActive ? 'is-active' : ''}"
                      data-action="select-transit"
                      data-spot-id="${escapeHtml(r.id)}"
                      data-transit-id="${escapeHtml(opt.id)}"
                      aria-pressed="${isActive}"
                    >
                      ${escapeHtml(opt.icon || '🚶')} ${escapeHtml(opt.label)} · ${Number(opt.durationMin)}분 · ${escapeHtml(fareText)}
                    </button>
                  `;
                })
                .join('')}
            </div>
            ${
              r.activeTransit
                ? `<div class="transit-timetable-note">🕒 ${escapeHtml(r.activeTransit.timetableNote || r.activeTransit.detail)}${
                    r.activeTransit.costJpy > 0
                      ? ` · ${count}인 ${formatJpy(r.activeTransit.costJpy)} (1인 ${formatJpy(r.activeTransit.perPersonJpy)})`
                      : ''
                  }</div>`
                : ''
            }
          `
          : '';

      const detailsObj = r.details || {};
      const detailPanelHtml = isDetailsOpen
        ? `
          <div class="spot-detail-panel">
            ${detailsObj.address ? `<div class="spot-detail-row"><strong>📍 위치</strong><span>${escapeHtml(detailsObj.address)}</span></div>` : ''}
            ${detailsObj.hours ? `<div class="spot-detail-row"><strong>🕒 시간</strong><span>${escapeHtml(detailsObj.hours)}</span></div>` : ''}
            ${detailsObj.priceBreakdown ? `<div class="spot-detail-row"><strong>💴 요금</strong><span>${escapeHtml(detailsObj.priceBreakdown)}</span></div>` : ''}
            ${
              Array.isArray(detailsObj.highlights) && detailsObj.highlights.length > 0
                ? `<ul class="spot-detail-list">${detailsObj.highlights.map((hl) => `<li>${escapeHtml(hl)}</li>`).join('')}</ul>`
                : ''
            }
            ${detailsObj.notice ? `<div class="spot-detail-notice">📌 ${escapeHtml(detailsObj.notice)}</div>` : ''}
          </div>
        `
        : '';

      return `
        <div class="transit-block">
          <div class="transit-pill">↳ ${escapeHtml(r.transitFromPrev)}</div>
          ${transitOptionsHtml}
        </div>
        <article class="${cardClass}" id="spot-card-${escapeHtml(r.id)}">
          <div class="spot-head">
            <div style="width:100%;">
              <div class="spot-meta">
                ${timeHtml}
                <span class="badge ${isClinic ? 'badge-clinic' : ''}">${escapeHtml(r.category)}</span>
                ${r.isFixedTime ? '<span class="badge badge-clinic">고정 시각</span>' : ''}
                ${isNow ? '<span class="badge badge-accent">NOW</span>' : ''}
                ${r.completed ? '<span class="badge badge-matcha">완료</span>' : ''}
                ${r.skipped ? '<span class="badge badge-amber">건너뜀</span>' : ''}
                ${
                  timeShift
                    ? `<span class="badge time-delta-badge is-${escapeHtml(timeShift.direction)}" role="status" aria-live="polite">${escapeHtml(timeShift.label)}</span>`
                    : r.isAutoAdjusted
                      ? '<span class="badge badge-accent">자동 재조정</span>'
                      : ''
                }
                ${r.isCustomEdited ? '<span class="badge badge-accent">직접 수정</span>' : ''}
                ${r.isPlanBApplied ? `<span class="badge badge-accent">${r.isFoodSpot ? '맛집 변경됨' : '대안 적용 중'}</span>` : ''}
                ${conflictBadgesHtml}
              </div>
              ${titleBlockHtml}
              <p class="spot-area">${escapeHtml(r.area)}${r.isPlanBApplied || r.isCustomEdited ? ` · 원래: ${escapeHtml(r.originalName)}` : ''}${limitHintParts.length ? ` · ${escapeHtml(limitHintParts.join(' / '))}` : ''}</p>
            </div>
          </div>

          ${
            r.cautionBadges && r.cautionBadges.length > 0
              ? `<div class="spot-caution-row" aria-label="피크타임 및 휴무 주의">${r.cautionBadges.map((b) => `<span class="caution-badge is-${escapeHtml(b.type)}">${escapeHtml(b.icon)} ${escapeHtml(b.label)}</span>`).join('')}</div>`
              : ''
          }

          <p class="spot-signature">${isClinic ? '🏥' : '🍽️'} ${escapeHtml(r.signature)}</p>

          <div class="spot-price-row">
            <span>${count}인 예상 ${formatJpy(r.estimatedJpy)} (1인 ${formatJpy(r.perPersonEstimatedJpy)} · ${formatKrw(toKrw(r.perPersonEstimatedJpy))})${
              r.transitCostJpy > 0 ? ` + 이동 ${formatJpy(r.transitCostJpy)}` : ''
            }</span>
            ${
              r.actualJpy !== null
                ? `<span class="badge badge-matcha">실제 ${formatJpy(r.actualJpy)} (1인 ${formatJpy(r.perPersonActualJpy)})</span>`
                : ''
            }
          </div>

          <div class="spot-tip">💡 ${escapeHtml(r.tip)}</div>

          ${
            r.warnings.length > 0
              ? `<div class="spot-conflict-box ${r.conflictLevel}">⚠️ ${escapeHtml(r.warnings.map((w) => `${w.label}: ${w.detail}`).join(' · '))}</div>`
              : ''
          }

          ${r.note ? `<div class="spot-note-preview">📝 ${escapeHtml(r.note)}</div>` : ''}

          <div class="spot-detail-toggle-row">
            <button type="button" class="btn btn-sm btn-ghost spot-detail-toggle" data-action="toggle-details" data-spot-id="${escapeHtml(r.id)}" aria-expanded="${isDetailsOpen}">
              ${isDetailsOpen ? '▲ 장소 상세정보 접기' : 'ℹ️ 장소 상세정보 보기'}
            </button>
          </div>
          ${detailPanelHtml}

          <div class="spot-actions">
            <button type="button" class="btn ${r.completed ? 'btn-matcha' : 'btn-ghost'}" data-action="toggle-complete" data-spot-id="${escapeHtml(r.id)}">
              ${r.completed ? '✓ 완료됨' : '✓ 완료'}
            </button>
            <button type="button" class="btn btn-soft" data-action="open-planb" data-spot-id="${escapeHtml(r.id)}">
              ${r.isFoodSpot && r.nearbyCount > 0 ? `🍽️ 맛집 변경·편집` : '✏️ 변경·빼기'}
            </button>
            <a class="btn btn-primary" href="${escapeHtml(r.mapUrl)}" target="_blank" rel="noopener noreferrer">📍 구글맵</a>
            <button type="button" class="btn btn-ghost" data-action="toggle-drawer" data-spot-id="${escapeHtml(r.id)}">
              ${isDrawerOpen ? '접기' : '💴 지출·메모'}
            </button>
          </div>

          ${
            isDrawerOpen
              ? `
                <div class="spot-drawer">
                  <div class="quick-chips">
                    <button type="button" class="btn btn-sm btn-ghost" data-action="add-spot-chip" data-spot-id="${escapeHtml(r.id)}" data-amount="1000">+¥1,000</button>
                    <button type="button" class="btn btn-sm btn-ghost" data-action="add-spot-chip" data-spot-id="${escapeHtml(r.id)}" data-amount="3000">+¥3,000</button>
                    <button type="button" class="btn btn-sm btn-ghost" data-action="add-spot-chip" data-spot-id="${escapeHtml(r.id)}" data-amount="5000">+¥5,000</button>
                    <button type="button" class="btn btn-sm btn-ghost" data-action="use-estimated-expense" data-spot-id="${escapeHtml(r.id)}" data-amount="${r.estimatedJpy}">예상금액 입력</button>
                  </div>
                  <form class="input-row" data-form="spot-expense" data-spot-id="${escapeHtml(r.id)}">
                    <input
                      type="number"
                      inputmode="numeric"
                      min="0"
                      step="10"
                      class="input input-inline"
                      name="amountJpy"
                      placeholder="${count}인 실제 지출 엔화 (예: 7500)"
                      value="${r.actualJpy !== null ? r.actualJpy : ''}"
                    />
                    <button type="submit" class="btn btn-sm btn-primary">지출 저장</button>
                  </form>
                  <form class="input-row" data-form="spot-note" data-spot-id="${escapeHtml(r.id)}">
                    <input
                      type="text"
                      class="input input-inline"
                      name="note"
                      placeholder="현장 메모 (예: 3인 자리 대기 10분, 영수증 보관)"
                      value="${escapeHtml(r.note)}"
                    />
                    <button type="submit" class="btn btn-sm btn-ghost">메모 저장</button>
                  </form>
                  <div class="input-row">
                    <button type="button" class="btn btn-sm btn-ghost" data-action="toggle-skip" data-spot-id="${escapeHtml(r.id)}">
                      ${r.skipped ? '이 일정 복구하기' : '이 일정 빼기 (자동 재계산)'}
                    </button>
                  </div>
                </div>
              `
              : ''
          }
        </article>
      `;
    })
    .join('');

  return `
    ${renderNowBanner(nowInfo, count)}
    <section class="day-tabs" aria-label="일자 선택">${dayTabsHtml}</section>
    ${day3DeadlineBanner}
    <section class="day-overview">
      <div class="input-row" style="justify-content:space-between;margin-bottom:4px;">
        <h2 style="margin:0;">${escapeHtml(currentDay.shortLabel)} (${escapeHtml(currentDay.dateLabel)}) · ${escapeHtml(currentDay.title)}</h2>
        <span class="badge badge-accent">첫 방문 관광+먹방</span>
      </div>
      <p>📍 ${escapeHtml(currentDay.areaSummary)} — ${escapeHtml(currentDay.theme)}</p>
    </section>
    ${timeShiftBarHtml}
    ${conflictBannerHtml}
    <section class="timeline" aria-label="시간대별 동선">${timelineHtml}</section>
  `;
}

function renderBudgetTab(summary) {
  const ratePer100 = Math.round(state.settings.exchangeRate * 100);
  const barWidth = Math.min(100, summary.budgetUsagePercent);
  const barClass = summary.isOverBudget ? 'progress-fill danger' : 'progress-fill matcha';
  const count = summary.travelerCount;
  const guide = TRIP_DATA.budgetGuide || {};

  const guideMap = {
    food: guide.foodDrinkJpy || 0,
    lodging: guide.lodging2NightsJpy || 0,
    clinic: guide.clinicReserveJpy || 0,
    transit: guide.transitTicketJpy || 0,
    activity: 0,
    other: 0,
  };

  const categoryRows = summary.byCategory
    .map((c) => {
      const refBudget = guideMap[c.key] || c.estimatedJpy;
      return `
        <div class="list-item">
          <div>
            <strong>${escapeHtml(c.label)}</strong>
            <div class="small muted">코스 예상 ${formatJpy(c.estimatedJpy)}${refBudget ? ` · 참고 가이드 ${formatJpy(refBudget)}` : ''}</div>
          </div>
          <div style="text-align:right;">
            <strong>${formatJpy(c.actualJpy)}</strong>
            <div class="small muted">1인 ${formatJpy(c.perPersonActualJpy)} · ${formatKrw(c.actualKrw)}</div>
          </div>
        </div>
      `;
    })
    .join('');

  const dayRows = summary.days
    .map(
      (d) => `
      <div class="list-item">
        <div>
          <strong>${escapeHtml(d.shortLabel)} (${escapeHtml(d.dateLabel)})</strong>
          <div class="small muted">완료 ${d.completedCount}/${d.totalSpots} · ${count}인 예상 ${formatJpy(d.estimatedJpy)}</div>
        </div>
        <div style="text-align:right;">
          <strong>${formatJpy(d.actualJpy)}</strong>
          <div class="small muted">1인 ${formatJpy(d.perPersonActualJpy)} · ${formatKrw(d.actualKrw)}</div>
        </div>
      </div>
    `,
    )
    .join('');

  const extraList = state.extraExpenses.length
    ? state.extraExpenses
        .map(
          (item) => `
        <div class="list-item">
          <div>
            <strong>${escapeHtml(item.label)}</strong>
            <div class="small muted">${escapeHtml(item.dayId.toUpperCase())} · ${escapeHtml(item.category)}${item.payer ? ` · 👤 ${escapeHtml(item.payer)}` : ''}</div>
          </div>
          <div class="input-row">
            <span><strong>${formatJpy(item.amountJpy)}</strong> (1인 ${formatJpy(Math.round(item.amountJpy / count))})</span>
            <button type="button" class="btn btn-sm btn-danger" data-action="remove-extra-expense" data-expense-id="${escapeHtml(item.id)}">삭제</button>
          </div>
        </div>
      `,
        )
        .join('')
    : '<p class="small muted">숙소 2박 결제비, 병원 처방 추가비, 편의점·ICOCA 충전 내역을 여기에 기록하세요.</p>';

  const payerNames = summary.payerSummary?.payerNames || [];
  const payerListOptions = payerNames.map((name) => `<option value="${escapeHtml(name)}"></option>`).join('');
  const byPayerHtml = summary.byPayer?.length
    ? summary.byPayer
        .map((p) => {
          const diffLabel =
            p.diffJpy > 0
              ? `<span class="diff-plus">+${formatJpy(p.diffJpy)} 받을 금액</span>`
              : p.diffJpy < 0
                ? `<span class="diff-minus">-${formatJpy(Math.abs(p.diffJpy))} 보낼 금액</span>`
                : `<span class="small muted">정산 일치</span>`;
          return `
            <div class="list-item">
              <div>
                <strong>👤 ${escapeHtml(p.payer)}</strong>
                <div class="small muted">${p.count}건 · ${diffLabel}</div>
              </div>
              <div style="text-align:right;">
                <strong>${formatJpy(p.totalJpy)}</strong>
                <div class="small muted">${formatKrw(p.totalKrw)}</div>
              </div>
            </div>
          `;
        })
        .join('')
    : '<p class="small muted">사용자 이름과 사용한 금액(JPY)을 입력하면 개인별 합계와 더치페이 정산 차액이 자동 계산됩니다.</p>';

  const dailyLimitRowsHtml = summary.days
    .map((d) => {
      if (!d.isDayRemaining) {
        return `
          <div class="daily-limit-row is-done">
            <div>
              <strong>${escapeHtml(d.shortLabel)} (${escapeHtml(d.dateLabel)})</strong>
              <div class="small muted">모든 일정 완료 · 추가 지출 예정 없음</div>
            </div>
            <span class="badge badge-matcha">완료</span>
          </div>
        `;
      }
      return `
        <div class="daily-limit-row">
          <div>
            <strong>${escapeHtml(d.shortLabel)} (${escapeHtml(d.dateLabel)}) · 남은 ${d.remainingSpotsCount}곳</strong>
            <div class="small muted">남은 예상비 ${formatJpy(d.remainingEstimatedJpy)} (1인 ${formatJpy(d.perPersonRemainingEstimatedJpy)})</div>
          </div>
          <div style="text-align:right;">
            <strong>하루 권장 ${formatJpy(d.recommendedDailyJpy)}</strong>
            <div class="small muted">1인 ${formatJpy(d.perPersonRecommendedDailyJpy)} · ${formatKrw(d.perPersonRecommendedDailyKrw)}</div>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <section class="card budget-diagnosis-card" aria-label="남은 예산 진단 및 일차별 권장 한도">
      <div class="input-row" style="justify-content:space-between;margin-bottom:8px;">
        <h2 class="section-title" style="margin:0;">📊 남은 일정 예상비 vs 잔액 진단</h2>
        <span class="badge ${summary.isProjectedShortfall ? 'badge-danger' : 'badge-matcha'}">
          ${summary.isProjectedShortfall ? '예산 부족 예상' : '예산 여유'}
        </span>
      </div>
      <div class="summary-grid">
        <div class="metric-box">
          <div class="metric-label">남은 미완료 스팟 예상</div>
          <div class="metric-value">${formatJpy(summary.remainingEstimatedJpy)}</div>
          <div class="metric-sub">1인 ${formatJpy(summary.perPerson.remainingEstimatedJpy)} · ${formatKrw(summary.remainingEstimatedKrw)}</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">현재 남은 예산</div>
          <div class="metric-value">${formatJpy(summary.remainingBudgetJpy)}</div>
          <div class="metric-sub">1인 ${formatJpy(summary.perPerson.remainingJpy)} · ${formatKrw(summary.remainingBudgetKrw)}</div>
        </div>
      </div>
      <div class="diagnosis-banner ${summary.isProjectedShortfall ? 'is-shortfall' : 'is-ok'}">
        <div>
          <strong>${summary.isProjectedShortfall ? `⚠️ 예상보다 ${formatJpy(Math.abs(summary.projectedBalanceJpy))} 부족` : `✅ 예상비 제외 ${formatJpy(summary.projectedBalanceJpy)} 여유`}</strong>
          <div class="small">
            ${
              summary.isProjectedShortfall
                ? `1인당 약 ${formatJpy(Math.abs(summary.perPerson.projectedBalanceJpy))} (${formatKrw(Math.abs(Math.round(summary.projectedBalanceKrw / count)))}) 초과 예상 · 식사/이동 조정 권장`
                : `1인당 약 ${formatJpy(summary.perPerson.projectedBalanceJpy)} (${formatKrw(Math.round(summary.projectedBalanceKrw / count))}) 여유 · 간식/쇼핑 활용 가능`
            }
          </div>
        </div>
      </div>
      <div class="diagnosis-daily-summary">
        <div class="input-row" style="justify-content:space-between;">
          <strong class="small">🗓️ 일차별 하루 권장 지출 한도 (${summary.remainingDaysCount > 0 ? `남은 ${summary.remainingDaysCount}일 기준` : '모든 일정 완료'})</strong>
          ${
            summary.remainingDaysCount > 0
              ? `<span class="badge badge-accent">${count}인 ${formatJpy(summary.dailyRecommendedJpy)} / 1인 ${formatJpy(summary.perPersonDailyRecommendedJpy)}</span>`
              : ''
          }
        </div>
        <div class="daily-limit-grid">${dailyLimitRowsHtml}</div>
      </div>
    </section>

    <section class="card">
      <h2 class="section-title">${count}인 총액 & 1인당 정산 (100엔 ≈ ${ratePer100.toLocaleString('ko-KR')}원)</h2>
      <div class="summary-grid">
        <div class="metric-box">
          <div class="metric-label">${count}인 총 예산</div>
          <div class="metric-value">${formatJpy(summary.totalBudgetJpy)}</div>
          <div class="metric-sub">${formatKrw(summary.totalBudgetKrw)}</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">${count}인 실제 지출</div>
          <div class="metric-value">${formatJpy(summary.totalSpentJpy)}</div>
          <div class="metric-sub">${formatKrw(summary.totalSpentKrw)}</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">${summary.isOverBudget ? `${count}인 예산 초과` : `${count}인 남은 예산`}</div>
          <div class="metric-value" style="color:${summary.isOverBudget ? 'var(--danger)' : 'var(--matcha)'};">
            ${formatJpy(Math.abs(summary.remainingBudgetJpy))}
          </div>
          <div class="metric-sub">${formatKrw(Math.abs(summary.remainingBudgetKrw))}</div>
        </div>
      </div>

      <div class="split-highlight">
        <div>
          <strong class="small" style="color:var(--matcha);">🤝 1인당 더치페이 정산 (${count}명 기준)</strong>
          <div class="small muted">1인 예산 ${formatJpy(summary.perPerson.budgetJpy)} (${formatKrw(summary.perPerson.budgetKrw)}) · 코스 예상 ${formatJpy(summary.perPerson.estimatedJpy)}</div>
        </div>
        <div style="text-align:right;">
          <strong style="font-size:1.05rem;">1인 실지출 ${formatJpy(summary.perPerson.spentJpy)}</strong>
          <div class="small muted">${formatKrw(summary.perPerson.spentKrw)} · 잔액 ${formatJpy(summary.perPerson.remainingJpy)}</div>
        </div>
      </div>

      <div style="margin-top:12px;">
        <div class="input-row" style="justify-content:space-between;margin-bottom:6px;">
          <span class="small muted">총 예산 사용률</span>
          <strong class="small">${summary.budgetUsagePercent}% (코스 예상 합계 ${formatJpy(summary.estimatedTotalJpy)})</strong>
        </div>
        <div class="progress-track">
          <div class="${barClass}" style="width:${barWidth}%;"></div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="input-row" style="justify-content:space-between;margin-bottom:10px;">
        <div>
          <h2 class="section-title" style="margin-bottom:2px;">사용자별 지출 입력 & 합산</h2>
          <p class="small muted" style="margin:0;">이름별 합계 ${formatJpy(summary.payerSummary.totalNamedJpy)} · ${count}명 평균 ${formatJpy(summary.payerSummary.avgShareJpy)} (${formatKrw(summary.payerSummary.avgShareKrw)})</p>
        </div>
      </div>
      <datalist id="payer-name-list">${payerListOptions}</datalist>
      <form class="form-grid" data-form="payer-expense">
        <label class="field-label">
          사용자 이름
          <input type="text" name="payer" list="payer-name-list" class="input" placeholder="예: 병민, 민수, 준호" required />
        </label>
        <label class="field-label">
          사용 금액 (JPY)
          <input type="number" name="amountJpy" class="input" min="1" step="10" placeholder="예: 4500" required />
        </label>
        <label class="field-label">
          간단 메모 (선택)
          <input type="text" name="label" class="input" placeholder="예: 라멘·하이볼, 택시" />
        </label>
        <div style="display:flex;align-items:flex-end;">
          <button type="submit" class="btn btn-matcha" style="width:100%;">+ 합산 추가</button>
        </div>
      </form>
      <div class="list-stack" style="margin-top:12px;">${byPayerHtml}</div>
    </section>

    <section class="card">
      <h2 class="section-title">카테고리별 비용 (식비 · 숙소 · 병원 · 교통)</h2>
      <div class="list-stack">${categoryRows}</div>
    </section>

    <section class="card">
      <h2 class="section-title">일자별 지출 요약</h2>
      <div class="list-stack">${dayRows}</div>
    </section>

    <section class="card">
      <h2 class="section-title">숙소·병원·자유 지출 추가</h2>
      <form class="form-grid" data-form="extra-expense">
        <label class="field-label">
          날짜
          <select name="dayId" class="select">
            ${TRIP_DATA.days
              .map((d) => `<option value="${escapeHtml(d.id)}" ${d.id === state.activeDayId ? 'selected' : ''}>${escapeHtml(d.shortLabel)} (${escapeHtml(d.dateLabel)})</option>`)
              .join('')}
          </select>
        </label>
        <label class="field-label">
          카테고리
          <select name="category" class="select">
            <option value="숙소(2박)">숙소(2박)</option>
            <option value="병원·마운자로">병원·마운자로</option>
            <option value="식비·편의점·간식" selected>식비·편의점·간식</option>
            <option value="교통·ICOCA">교통·ICOCA</option>
            <option value="쇼핑·기념품">쇼핑·기념품</option>
            <option value="기타">기타</option>
          </select>
        </label>
        <label class="field-label">
          결제자 이름 (선택)
          <input type="text" name="payer" list="payer-name-list" class="input" placeholder="비우면 공용 지출" />
        </label>
        <label class="field-label">
          내역
          <input type="text" name="label" class="input" placeholder="예: 3인 숙소 2박 결제, 보냉백" required />
        </label>
        <label class="field-label">
          금액 (JPY)
          <input type="number" name="amountJpy" class="input" min="1" step="10" placeholder="예: 62000" required />
        </label>
        <div style="display:flex;align-items:flex-end;">
          <button type="submit" class="btn btn-primary" style="width:100%;">+ 지출 추가</button>
        </div>
      </form>
      <div class="list-stack" style="margin-top:12px;">${extraList}</div>
    </section>

    <section class="card">
      <h2 class="section-title">인원 · 환율 · 총 예산 설정</h2>
      <form class="form-grid" data-form="budget-settings">
        <label class="field-label">
          여행 인원 (명)
          <input type="number" name="travelerCount" class="input" min="1" max="12" step="1" value="${count}" required />
        </label>
        <label class="field-label">
          100엔당 원화 (KRW)
          <input type="number" name="krwPer100" class="input" min="100" step="1" value="${ratePer100}" required />
        </label>
        <label class="field-label">
          ${count}인 총 여행 예산 (JPY)
          <input type="number" name="totalBudgetJpy" class="input" min="0" step="1000" value="${state.settings.totalBudgetJpy}" required />
        </label>
        <div style="display:flex;align-items:flex-end;">
          <button type="submit" class="btn btn-soft" style="width:100%;">설정 저장</button>
        </div>
      </form>
    </section>
  `;
}

function renderFlightCard(flight) {
  return `
    <article class="flight-card">
      <div class="input-row" style="justify-content:space-between;">
        <span class="badge badge-accent">${escapeHtml(flight.label)} · ${escapeHtml(flight.date)}</span>
        <span class="badge">${escapeHtml(flight.airline)} ${escapeHtml(flight.flightNo)}</span>
      </div>
      <div class="flight-route">
        <div>
          <div class="airport-code">${escapeHtml(flight.depCode)}</div>
          <div class="flight-time">${escapeHtml(flight.depTime)}</div>
          <div class="small muted">${escapeHtml(flight.depAirport)}</div>
        </div>
        <div style="text-align:center;">
          <div class="small muted">${escapeHtml(flight.duration)}</div>
          <div aria-hidden="true">─── ✈️ ───</div>
          <div class="small muted">${escapeHtml(flight.baggage)}</div>
        </div>
        <div style="text-align:right;">
          <div class="airport-code">${escapeHtml(flight.arrCode)}</div>
          <div class="flight-time">${escapeHtml(flight.arrTime)}</div>
          <div class="small muted">${escapeHtml(flight.arrAirport)}</div>
        </div>
      </div>
      ${flight.airportDeadline ? `<div class="deadline-banner">⏰ ${escapeHtml(flight.airportDeadline)}</div>` : ''}
    </article>
  `;
}

function renderFlightTab() {
  const { flights } = TRIP_DATA;
  const secrets = state.bookingSecrets;
  const hints = flights.sensitiveHints;
  const displaySecret = (raw, hint) => (state.showSensitive ? raw || `${hint} (미입력)` : maskSensitiveValue(raw, hint));

  const acc = state.accommodation;
  const accMapQuery = acc.address || acc.name;
  const accMapUrl = accMapQuery ? buildGoogleMapsUrl(accMapQuery) : '';

  const clinic = state.clinicBooking || TRIP_DATA.defaultClinicBooking;
  const clinicMapQuery = clinic.address || clinic.name;
  const clinicMapUrl = clinicMapQuery ? buildGoogleMapsUrl(clinicMapQuery) : '';

  const recAccCards = (TRIP_DATA.recommendedAccommodations || [])
    .map(
      (rec) => `
      <div class="rec-card">
        <div>
          <div class="input-row" style="justify-content:space-between;margin-bottom:4px;">
            <span class="badge badge-matcha">${escapeHtml(rec.area)}</span>
            <span class="badge">2박 참고 ${formatJpy(rec.estimated2NightsJpy)}</span>
          </div>
          <h3>${escapeHtml(rec.name)}</h3>
          <p>🛏️ ${escapeHtml(rec.bedConfig)}</p>
          <p>❄️ ${escapeHtml(rec.fridgeSpec)}</p>
          <p>${escapeHtml(rec.highlight)}</p>
        </div>
        <div class="input-row">
          <button type="button" class="btn btn-sm btn-matcha" data-action="apply-rec-acc" data-rec-id="${escapeHtml(rec.id)}">이 숙소로 적용</button>
          <a class="btn btn-sm btn-ghost" href="${escapeHtml(buildGoogleMapsUrl(rec.mapQuery))}" target="_blank" rel="noopener noreferrer">📍 지도</a>
        </div>
      </div>
    `,
    )
    .join('');

  const recClinicCards = (TRIP_DATA.recommendedClinics || [])
    .map(
      (rec) => `
      <div class="rec-card">
        <div>
          <div class="input-row" style="justify-content:space-between;margin-bottom:4px;">
            <span class="badge badge-clinic">${escapeHtml(rec.area)}</span>
            <span class="badge">${escapeHtml(rec.recommendedTime)}</span>
          </div>
          <h3>${escapeHtml(rec.name)}</h3>
          <p>💊 ${escapeHtml(rec.priceHint)}</p>
          <p>💡 ${escapeHtml(rec.tip)}</p>
        </div>
        <div class="input-row">
          <button type="button" class="btn btn-sm btn-clinic" data-action="apply-rec-clinic" data-rec-id="${escapeHtml(rec.id)}">이 후보로 입력</button>
          <a class="btn btn-sm btn-ghost" href="${escapeHtml(buildGoogleMapsUrl(rec.mapQuery))}" target="_blank" rel="noopener noreferrer">📍 구글맵 검색</a>
        </div>
      </div>
    `,
    )
    .join('');

  const noticeList = (TRIP_DATA.clinicNotice || []).map((line) => `<li>${escapeHtml(line)}</li>`).join('');

  return `
    <section class="list-stack">
      ${renderFlightCard(flights.outbound)}
      ${renderFlightCard(flights.inbound)}
    </section>

    <section class="card">
      <div class="input-row" style="justify-content:space-between;">
        <div>
          <h2 class="section-title" style="margin-bottom:2px;">예약 민감정보 (기본 마스킹 보호)</h2>
          <p class="small muted" style="margin:0;">${escapeHtml(flights.agency)} · ${escapeHtml(flights.baggage)} · 이 기기 브라우저에만 저장됩니다.</p>
        </div>
        <div class="input-row">
          <button type="button" class="btn btn-sm btn-soft" data-action="toggle-sensitive">
            ${state.showSensitive ? '🙈 숨기기' : '👁️ 보기'}
          </button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="toggle-secret-edit">
            ${showSecretEditForm ? '편집 닫기' : '내 정보 입력'}
          </button>
        </div>
      </div>

      <div class="secret-grid">
        <div class="secret-box">
          <div class="small muted">대표 탑승객 영문명</div>
          <div class="secret-value">${escapeHtml(displaySecret(secrets.passengerName, hints.passengerName))}</div>
        </div>
        <div class="secret-box">
          <div class="small muted">마이리얼트립 예약번호</div>
          <div class="secret-value">${escapeHtml(displaySecret(secrets.agencyRef, hints.agencyRef))}</div>
        </div>
        <div class="secret-box">
          <div class="small muted">항공권 번호</div>
          <div class="secret-value">${escapeHtml(displaySecret(secrets.ticketNo, hints.ticketNo))}</div>
        </div>
        <div class="secret-box">
          <div class="small muted">항공사(진에어) 예약번호</div>
          <div class="secret-value">${escapeHtml(displaySecret(secrets.airlineRef, hints.airlineRef))}</div>
        </div>
      </div>

      ${
        showSecretEditForm
          ? `
            <form class="form-grid" data-form="booking-secrets" style="margin-top:12px;">
              <label class="field-label">
                대표 탑승객 영문명
                <input type="text" name="passengerName" class="input" placeholder="여권 영문명" value="${escapeHtml(secrets.passengerName)}" />
              </label>
              <label class="field-label">
                마이리얼트립 예약번호
                <input type="text" name="agencyRef" class="input" placeholder="예약번호 입력" value="${escapeHtml(secrets.agencyRef)}" />
              </label>
              <label class="field-label">
                항공권 번호
                <input type="text" name="ticketNo" class="input" placeholder="13자리 티켓번호" value="${escapeHtml(secrets.ticketNo)}" />
              </label>
              <label class="field-label">
                진에어 예약번호
                <input type="text" name="airlineRef" class="input" placeholder="6자리 코드" value="${escapeHtml(secrets.airlineRef)}" />
              </label>
              <div style="display:flex;align-items:flex-end;">
                <button type="submit" class="btn btn-primary" style="width:100%;">내 기기에 저장</button>
              </div>
            </form>
          `
          : ''
      }
    </section>

    <section class="card">
      <div class="input-row" style="justify-content:space-between;margin-bottom:10px;">
        <div>
          <h2 class="section-title" style="margin-bottom:2px;">성인 남자 3명 확정 숙소 (헨나 호텔 오사카 난바 · 2박)</h2>
          <p class="small muted" style="margin:0;">기본 확정 숙소가 자동 입력되어 있습니다. 다른 후보 비교나 메모 수정 후 바로 구글맵을 열 수 있습니다.</p>
        </div>
        ${
          accMapUrl
            ? `<a class="btn btn-sm btn-primary" href="${escapeHtml(accMapUrl)}" target="_blank" rel="noopener noreferrer">📍 내 숙소 구글맵</a>`
            : '<span class="badge">주소 입력 시 구글맵 활성화</span>'
        }
      </div>

      <div class="rec-grid">${recAccCards}</div>

      <form class="form-grid" data-form="accommodation">
        <label class="field-label">
          확정 숙소명
          <input type="text" name="name" class="input" placeholder="예: 미마루 오사카 난바 스테이션" value="${escapeHtml(acc.name)}" />
        </label>
        <label class="field-label">
          권역 / 가까운 역
          <input type="text" name="area" class="input" value="${escapeHtml(acc.area)}" />
        </label>
        <label class="field-label">
          주소 또는 구글맵 검색어
          <input type="text" name="address" class="input" placeholder="영문/일본어 주소 또는 호텔명" value="${escapeHtml(acc.address)}" />
        </label>
        <label class="field-label">
          체크인 예정
          <input type="text" name="checkIn" class="input" value="${escapeHtml(acc.checkIn)}" />
        </label>
        <label class="field-label">
          체크아웃 예정
          <input type="text" name="checkOut" class="input" value="${escapeHtml(acc.checkOut)}" />
        </label>
        <label class="field-label">
          숙소 메모 (냉장고·보관·비밀번호)
          <input type="text" name="memo" class="input" value="${escapeHtml(acc.memo)}" />
        </label>
        <div style="display:flex;align-items:flex-end;">
          <button type="submit" class="btn btn-matcha" style="width:100%;">숙소 저장</button>
        </div>
      </form>
    </section>

    <section class="card">
      <div class="input-row" style="justify-content:space-between;margin-bottom:10px;">
        <div>
          <h2 class="section-title" style="margin-bottom:2px;">슬림클리닉 마운자로 예약 (12/9 수 13:00 · 3명 확정)</h2>
          <p class="small muted" style="margin:0;">신사이바시점(AND미용외과 케이즈 빌딩 10층) 기준이며 우메다점 예약 시 아래에서 1탭 전환할 수 있습니다.</p>
        </div>
        ${
          clinicMapUrl
            ? `<a class="btn btn-sm btn-clinic" href="${escapeHtml(clinicMapUrl)}" target="_blank" rel="noopener noreferrer">📍 예약 병원 구글맵</a>`
            : '<span class="badge badge-clinic">사전 예약 필수</span>'
        }
      </div>

      <div class="notice-banner" style="margin-bottom:12px;">
        <strong>⚠️ 병원 방문 · 냉장 보관 · 국내 반입 필수 확인</strong>
        <ul>${noticeList}</ul>
      </div>

      <div class="rec-grid">${recClinicCards}</div>

      <form class="form-grid" data-form="clinic-booking">
        <label class="field-label">
          예약 확정 클리닉명
          <input type="text" name="name" class="input" placeholder="예약한 병원 이름 입력" value="${escapeHtml(clinic.name)}" />
        </label>
        <label class="field-label">
          권역 / 출구
          <input type="text" name="area" class="input" value="${escapeHtml(clinic.area)}" />
        </label>
        <label class="field-label">
          예약 날짜·시간
          <input type="text" name="visitTime" class="input" value="${escapeHtml(clinic.visitTime)}" />
        </label>
        <label class="field-label">
          병원 주소 또는 구글맵 검색어
          <input type="text" name="address" class="input" placeholder="구글맵에 열릴 병원명/주소" value="${escapeHtml(clinic.address)}" />
        </label>
        <label class="field-label">
          예상 진료·처방 총액 (JPY)
          <input type="number" name="estimatedJpy" class="input" min="0" step="100" value="${Number(clinic.estimatedJpy || 0)}" />
        </label>
        <label class="field-label">
          준비 메모 (여권·처방전·보냉백)
          <input type="text" name="memo" class="input" value="${escapeHtml(clinic.memo)}" />
        </label>
        <div style="display:flex;align-items:flex-end;">
          <button type="submit" class="btn btn-clinic" style="width:100%;">병원 정보 저장</button>
        </div>
      </form>
    </section>
  `;
}

function renderChecklistGroup(title, items, groupProgress) {
  const checkedSet = new Set(state.checkedItems);
  const doneCount = groupProgress ? groupProgress.completed : items.filter((item) => checkedSet.has(item.id)).length;
  const totalCount = groupProgress ? groupProgress.total : items.length;
  const percent = groupProgress ? groupProgress.percent : (totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0);

  return `
    <section class="card">
      <div class="input-row" style="justify-content:space-between;margin-bottom:8px;">
        <h2 class="section-title" style="margin:0;">${escapeHtml(title)}</h2>
        <span class="badge badge-matcha">${doneCount}/${totalCount} (${percent}%)</span>
      </div>
      <div class="progress-track" style="margin-bottom:10px;">
        <div class="progress-fill matcha" style="width:${percent}%;"></div>
      </div>
      <div class="list-stack">
        ${items
          .map((item) => {
            const checked = checkedSet.has(item.id);
            return `
              <button type="button" class="check-item ${checked ? 'is-checked' : ''}" data-action="toggle-check" data-item-id="${escapeHtml(item.id)}">
                <span class="check-box" aria-hidden="true">${checked ? '✓' : ''}</span>
                <span>
                  <div class="check-title">${escapeHtml(item.label)}</div>
                  <div class="check-hint">${escapeHtml(item.hint)}</div>
                </span>
              </button>
            `;
          })
          .join('')}
      </div>
    </section>
  `;
}

function renderChecklistTab() {
  const qg = TRIP_DATA.quickGuide || { transit: [], emergency: [], essentials: [] };
  const transitHtml = (qg.transit || []).map((t) => `<div class="list-item"><span class="small">🚇 ${escapeHtml(t)}</span></div>`).join('');
  const emergencyHtml = (qg.emergency || [])
    .map(
      (em) => `
      <a class="tel-chip" href="tel:${escapeHtml(em.number)}">
        <span class="muted">${escapeHtml(em.label)}</span>
        <strong>📞 ${escapeHtml(em.number)}</strong>
      </a>
    `,
    )
    .join('');
  const essentialsHtml = (qg.essentials || []).map((e) => `<li>${escapeHtml(e)}</li>`).join('');
  const clProgress = computeChecklistProgress(TRIP_DATA, state);

  return `
    <section class="card checklist-summary-card" aria-label="출국 및 귀국 준비물 완료율 요약">
      <div class="input-row" style="justify-content:space-between;margin-bottom:8px;">
        <div>
          <h2 class="section-title" style="margin:0;">🧳 출국·귀국 준비물 전체 완료율</h2>
          <p class="small muted" style="margin:2px 0 0;">출국 전 ${clProgress.groups.preTrip.completed}/${clProgress.groups.preTrip.total} (${clProgress.groups.preTrip.percent}%) · 현지/귀국 ${clProgress.groups.inTrip.completed}/${clProgress.groups.inTrip.total} (${clProgress.groups.inTrip.percent}%)</p>
        </div>
        <span class="badge badge-matcha" style="font-size:0.9rem;">${clProgress.completed}/${clProgress.total} (${clProgress.percent}%)</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill matcha" style="width:${clProgress.percent}%;"></div>
      </div>
      <p class="small muted" style="margin:8px 0 0;">${clProgress.remaining === 0 ? '모든 출국·귀국 필수 준비물을 완료했습니다!' : `남은 준비물 ${clProgress.remaining}개 (여권·eSIM·돼지코·위탁 15kg 확인)`}</p>
    </section>

    ${renderChecklistGroup('출발 전 필수 체크리스트 (여권 · eSIM · 돼지코 · 병원)', TRIP_DATA.checklist.preTrip, clProgress.groups.preTrip)}
    ${renderChecklistGroup('현지 · 냉장 보관 · 귀국 체크리스트 (위탁 15kg · 면세)', TRIP_DATA.checklist.inTrip, clProgress.groups.inTrip)}

    <section class="card">
      <h2 class="section-title">오사카 현지 핵심 정보 (심플 요약)</h2>
      <div class="list-stack" style="margin-bottom:10px;">${transitHtml}</div>
      <div class="tel-grid" style="margin-bottom:10px;">${emergencyHtml}</div>
      <div class="notice-banner">
        <strong>면세 · 수하물 · 냉장 핵심 규칙</strong>
        <ul>${essentialsHtml}</ul>
      </div>
    </section>

    <section class="card">
      <h2 class="section-title">데이터 백업 · 복원 · 초기화</h2>
      <p class="small muted">모든 체크·지출·Plan B·숙소·병원 기록은 이 브라우저에 자동 저장됩니다. 일행 3명이 같은 일정/정산을 나눌 때 JSON으로 내보낼 수 있습니다.</p>
      <div class="input-row" style="margin-bottom:12px;">
        <button type="button" class="btn btn-primary" data-action="export-download">⬇️ JSON 백업 파일 저장</button>
        <button type="button" class="btn btn-soft" data-action="export-copy">📋 JSON 복사</button>
      </div>

      <form class="list-stack" data-form="import-json">
        <label class="field-label">
          JSON 파일 불러오기 또는 붙여넣기 복원
          <input type="file" accept="application/json,.json" id="import-file-input" class="input" />
        </label>
        <textarea name="jsonText" id="import-json-text" class="textarea" placeholder='여기에 백업 JSON을 붙여넣고 "복원 적용"을 누르세요.'></textarea>
        <div class="input-row" style="justify-content:space-between;">
          <button type="submit" class="btn btn-matcha">복원 적용</button>
          <button type="button" class="btn btn-danger" data-action="reset-all">기록 전체 초기화</button>
        </div>
      </form>
    </section>
  `;
}

function renderPlanBSheet() {
  if (!planBSheetSpotId) {
    planBSheetEl.classList.add('hidden');
    return;
  }
  const found = findSpotById(planBSheetSpotId);
  if (!found) {
    planBSheetEl.classList.add('hidden');
    return;
  }

  const activeData = getActiveTripData();
  const { day, spot } = found;
  const dayEval = evaluateDaySchedule(day, state, activeData);
  const resolved = dayEval.spots.find((item) => item.id === spot.id) || resolveSpotView(spot, state, day.id, activeData);
  const count = state.settings.travelerCount || 3;
  const isFoodSpot = Boolean(spot.isFoodSpot);
  const categoryMetaMap = new Map(FOOD_CATEGORIES.map((c) => [c.id, c]));
  const isModified = resolved.isPlanBApplied || resolved.isCustomEdited;

  if (planBSheetEyebrowEl) {
    planBSheetEyebrowEl.textContent = isFoodSpot
      ? '근처 맛집 변경 · 직접 수정 · 빼기 (자동 재계산)'
      : '대안 교체 · 직접 수정 · 빼기 (자동 재계산)';
  }
  planBSheetTitleEl.textContent = `${resolved.name}`;

  const originalCard = `
    <div class="planb-card ${!isModified && !resolved.skipped ? 'is-selected' : ''}">
      <div class="input-row" style="justify-content:space-between;">
        <strong>기본 코스 · ${escapeHtml(spot.name)}</strong>
        <span class="badge">${count}인 ${formatJpy(spot.estimatedJpy)}</span>
      </div>
      <div class="small muted">${escapeHtml(spot.area)} · 약 ${Number(spot.durationMin || 45)}분 · ${escapeHtml(spot.signature)}</div>
      ${
        isModified
          ? `<button type="button" class="btn btn-sm btn-ghost" data-action="pick-planb" data-spot-id="${escapeHtml(spot.id)}" data-planb-id="">원래 추천 일정으로 복구</button>`
          : '<span class="badge badge-accent">현재 기본 코스 적용 중</span>'
      }
    </div>
  `;

  let categoryBarHtml = '';
  if (isFoodSpot) {
    const categories = getNearbyFoodCategories(spot, activeData).filter((c) => c.count > 0);
    if (categories.length > 0) {
      categoryBarHtml = `
        <div class="food-cat-bar" role="tablist" aria-label="음식 카테고리 필터">
          ${categories
            .map((cat) => {
              const isActive = activeFoodCategory === cat.id;
              return `
                <button
                  type="button"
                  class="food-cat-chip ${isActive ? 'is-active' : ''}"
                  data-action="select-food-category"
                  data-category-id="${escapeHtml(cat.id)}"
                  aria-pressed="${isActive}"
                >
                  ${escapeHtml(cat.icon)} ${escapeHtml(cat.label)} (${cat.count})
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    }
  }

  const candidateList = isFoodSpot
    ? getNearbyFoodOptions(spot, activeData, activeFoodCategory)
    : spot.planBs || [];

  const optionCards = candidateList.length
    ? candidateList
        .map((pb) => {
          const isSelected = resolved.activePlanBId === pb.id && !resolved.isCustomEdited;
          const catMeta = pb.foodCategory ? categoryMetaMap.get(pb.foodCategory) : null;
          const cautionTags = [];
          if (pb.peakNote) cautionTags.push(`<span class="caution-badge is-peak">⏳ ${escapeHtml(pb.peakNote)}</span>`);
          if (pb.holidayNote) cautionTags.push(`<span class="caution-badge is-holiday">🗓️ ${escapeHtml(pb.holidayNote)}</span>`);

          return `
            <div class="planb-card ${isSelected ? 'is-selected' : ''}">
              <div class="input-row" style="justify-content:space-between;">
                <strong>${escapeHtml(pb.name)}</strong>
                <span class="badge badge-accent">${escapeHtml(pb.walkHint || pb.area || '근처')}${pb.estimatedJpy ? ` · ${count}인 ${formatJpy(pb.estimatedJpy)}` : ''}</span>
              </div>
              <div class="input-row" style="gap:6px;">
                ${catMeta ? `<span class="badge">${escapeHtml(catMeta.icon)} ${escapeHtml(catMeta.label)}</span>` : ''}
                ${pb.durationMin ? `<span class="badge">약 ${Number(pb.durationMin)}분</span>` : ''}
                ${pb.closeTime ? `<span class="badge">마감 ${escapeHtml(pb.closeTime)}</span>` : ''}
                ${pb.estimatedJpy ? `<span class="small muted">1인 ${formatJpy(Math.round(Number(pb.estimatedJpy) / count))}</span>` : ''}
              </div>
              <div class="small">🍽️ ${escapeHtml(pb.signature)}</div>
              ${cautionTags.length ? `<div class="spot-caution-row">${cautionTags.join('')}</div>` : ''}
              <div class="small muted">💡 ${escapeHtml(pb.tip)}</div>
              <div class="input-row" style="margin-top:4px;">
                <button type="button" class="btn btn-sm ${isSelected ? 'btn-matcha' : 'btn-primary'}" data-action="pick-planb" data-spot-id="${escapeHtml(spot.id)}" data-planb-id="${escapeHtml(pb.id)}">
                  ${isSelected ? '✓ 현재 적용 중' : isFoodSpot ? '이 맛집으로 변경' : '이 대안으로 교체'}
                </button>
                <a class="btn btn-sm btn-ghost" href="${escapeHtml(buildGoogleMapsUrl(pb.mapQuery))}" target="_blank" rel="noopener noreferrer">📍 지도</a>
              </div>
            </div>
          `;
        })
        .join('')
    : isFoodSpot
      ? '<p class="small muted">해당 카테고리의 근처 맛집이 없습니다. 상단 "전체"를 눌러 확인하세요.</p>'
      : '<p class="small muted">이 일정은 고정 대안이 없으며 아래에서 직접 수정하거나 빼기를 선택할 수 있습니다.</p>';

  const savedCustomMapQuery = state.customSpotOverrides?.[spot.id]?.mapQuery || '';
  const customEditSectionHtml = `
    <section class="sheet-section">
      <h3 class="sheet-section-title">✏️ 다른 장소로 직접 수정</h3>
      <form class="form-grid" data-form="custom-spot" data-spot-id="${escapeHtml(spot.id)}" data-prev-name="${escapeHtml(resolved.name)}" data-prev-map-query="${escapeHtml(resolved.mapQuery)}">
        <label class="field-label">
          변경할 장소·일정명
          <input type="text" name="name" class="input" value="${escapeHtml(resolved.name)}" placeholder="예: 츠텐카쿠 전망대 또는 이치란" required />
        </label>
        <label class="field-label">
          예상 소요시간 (분)
          <input type="number" name="durationMin" class="input" min="15" max="360" step="5" value="${Number(resolved.durationMin || 45)}" required />
        </label>
        <label class="field-label">
          ${count}인 예상 비용 (JPY)
          <input type="number" name="estimatedJpy" class="input" min="0" step="100" value="${Number(resolved.estimatedJpy || 0)}" required />
        </label>
        <label class="field-label">
          구글맵 검색어 (선택)
          <input type="text" name="mapQuery" class="input" value="${escapeHtml(savedCustomMapQuery)}" placeholder="비우면 변경한 장소명으로 자동 검색" />
        </label>
        <div style="display:flex;align-items:flex-end;">
          <button type="submit" class="btn btn-primary" style="width:100%;">수정 적용 · 이후 자동 재계산</button>
        </div>
      </form>
    </section>
  `;

  const skipSectionHtml = `
    <section class="sheet-section">
      <h3 class="sheet-section-title">⏭️ 일정 빼기 / 복구</h3>
      ${
        spot.isFixedTime
          ? '<div class="sheet-danger-note">⚠️ 공항 출발·13:00 슬림클리닉 등 고정 시각 일정입니다. 실제 일정 변경 시에만 빼기를 선택하세요.</div>'
          : '<p class="small muted" style="margin:0;">이 일정을 빼면 다음 일정 시각과 이동 안내, 예상 총액이 자동으로 앞당겨져 재계산됩니다.</p>'
      }
      <button type="button" class="btn ${resolved.skipped ? 'btn-matcha' : 'btn-danger'}" data-action="toggle-skip-from-sheet" data-spot-id="${escapeHtml(spot.id)}" style="width:100%;">
        ${resolved.skipped ? '✓ 이 일정 다시 포함하기' : '✕ 이 일정 빼기 (이후 일정 자동 재계산)'}
      </button>
    </section>
  `;

  planBSheetBodyEl.innerHTML = categoryBarHtml + originalCard + optionCards + customEditSectionHtml + skipSectionHtml;
  planBSheetEl.classList.remove('hidden');
}

function render() {
  syncHashToTab(state.activeTab);
  const activeData = getActiveTripData();
  const summary = computeSummary(activeData, state);
  renderHeaderChips(summary);
  renderNav();

  if (state.activeTab === 'schedule') {
    mainEl.innerHTML = renderScheduleTab(summary);
  } else if (state.activeTab === 'budget') {
    mainEl.innerHTML = renderBudgetTab(summary);
  } else if (state.activeTab === 'flight') {
    mainEl.innerHTML = renderFlightTab();
  } else {
    mainEl.innerHTML = renderChecklistTab();
  }

  renderPlanBSheet();
}

document.addEventListener('click', (event) => {
  const navBtn = event.target.closest('.nav-btn[data-tab]');
  if (navBtn) {
    event.preventDefault();
    const nextTab = navBtn.dataset.tab;
    switchTab(nextTab);
    return;
  }

  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) return;

  const { action } = actionEl.dataset;

  if (action === 'copy-page-link') {
    const shareUrl =
      window.location.protocol === 'file:'
        ? `https://bbororo52.github.io/osaka-2n3d-trip-mate/#${state.activeTab}`
        : window.location.href;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard
        .writeText(shareUrl)
        .then(() => showToast('현재 페이지 링크를 복사했습니다!'))
        .catch(() => {
          window.prompt('아래 링크를 복사해 공유하세요.', shareUrl);
        });
    } else {
      window.prompt('아래 링크를 복사해 공유하세요.', shareUrl);
    }
    return;
  }

  if (action === 'go-flight-tab') {
    switchTab('flight');
    return;
  }

  if (action === 'select-day') {
    clearRecentTimeShifts();
    commitState(setActiveDay(state, actionEl.dataset.dayId));
    return;
  }

  if (action === 'shift-day-time') {
    const { dayId, delta } = actionEl.dataset;
    const deltaMin = Number(delta || 0);
    const next = shiftDayTimeOffset(state, dayId, deltaMin);
    const currentOffset = next.dayTimeOffsets?.[dayId] || 0;
    const label = currentOffset === 0 ? '정시' : currentOffset > 0 ? `+${currentOffset}분` : `${currentOffset}분`;
    commitState(next, `남은 일정 시각을 ${label} 기준으로 조정했습니다.`);
    return;
  }

  if (action === 'reset-day-time') {
    const { dayId } = actionEl.dataset;
    commitState(resetDayTimeOffset(state, dayId), '해당 일자 시각을 정시로 초기화했습니다.');
    return;
  }

  if (action === 'focus-day-spot') {
    const { dayId, spotId } = actionEl.dataset;
    if (dayId !== recentTimeShiftDayId) {
      clearRecentTimeShifts();
    }
    openSpotDrawers.add(spotId);
    commitState(setActiveDay(setActiveTab(state, 'schedule'), dayId));
    const target = document.getElementById(`spot-card-${spotId}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return;
  }

  if (action === 'toggle-complete') {
    const { spotId } = actionEl.dataset;
    const wasDone = state.completedSpotIds.includes(spotId);
    commitState(toggleSpotComplete(state, spotId), wasDone ? '완료 체크를 해제했습니다.' : '방문 완료! 다음 순서가 자동 갱신됩니다.');
    return;
  }

  if (action === 'toggle-skip') {
    const { spotId } = actionEl.dataset;
    const wasSkipped = state.skippedSpotIds.includes(spotId);
    commitScheduleChangeWithDiff(spotId, toggleSpotSkip(state, spotId), wasSkipped ? '일정을 다시 활성화했습니다.' : '이 일정을 건너뛰기로 표시했습니다.');
    return;
  }

  if (action === 'toggle-drawer') {
    const { spotId } = actionEl.dataset;
    if (openSpotDrawers.has(spotId)) {
      openSpotDrawers.delete(spotId);
    } else {
      openSpotDrawers.add(spotId);
    }
    render();
    return;
  }

  if (action === 'toggle-details') {
    const { spotId } = actionEl.dataset;
    if (openSpotDetails.has(spotId)) {
      openSpotDetails.delete(spotId);
    } else {
      openSpotDetails.add(spotId);
    }
    render();
    return;
  }

  if (action === 'select-transit') {
    const { spotId, transitId } = actionEl.dataset;
    commitScheduleChangeWithDiff(
      spotId,
      selectSpotTransit(state, spotId, transitId || null),
      '이동 수단을 변경해 금액과 시간표를 재계산했습니다.',
    );
    return;
  }

  if (action === 'open-planb') {
    activeFoodCategory = 'all';
    planBSheetSpotId = actionEl.dataset.spotId;
    renderPlanBSheet();
    return;
  }

  if (action === 'select-food-category') {
    activeFoodCategory = actionEl.dataset.categoryId || 'all';
    renderPlanBSheet();
    return;
  }

  if (action === 'close-sheet') {
    planBSheetSpotId = null;
    renderPlanBSheet();
    return;
  }

  if (action === 'pick-planb') {
    const { spotId, planbId } = actionEl.dataset;
    planBSheetSpotId = null;
    commitScheduleChangeWithDiff(
      spotId,
      selectPlanB(state, spotId, planbId || null),
      planbId ? '선택한 일정으로 교체하고 이후 동선을 자동 재계산했습니다!' : '원래 추천 일정으로 복구했습니다.',
    );
    return;
  }

  if (action === 'toggle-skip-from-sheet') {
    const { spotId } = actionEl.dataset;
    const wasSkipped = state.skippedSpotIds.includes(spotId);
    planBSheetSpotId = null;
    commitScheduleChangeWithDiff(
      spotId,
      toggleSpotSkip(state, spotId),
      wasSkipped ? '일정을 복구하고 시각·동선을 재계산했습니다.' : '일정을 뺐습니다. 이후 시각·동선·예산이 자동 조정됩니다.',
    );
    return;
  }

  if (action === 'add-spot-chip') {
    const { spotId, amount } = actionEl.dataset;
    const current = Number(state.spotExpenses[spotId] || 0);
    const nextAmount = current + Number(amount || 0);
    commitState(setSpotExpense(state, spotId, nextAmount), `지출 ${formatJpy(nextAmount)} 기록됨`);
    return;
  }

  if (action === 'use-estimated-expense') {
    const { spotId, amount } = actionEl.dataset;
    const nextAmount = Number(amount || 0);
    commitState(setSpotExpense(state, spotId, nextAmount), `예상 금액 ${formatJpy(nextAmount)} 반영됨`);
    return;
  }

  if (action === 'remove-extra-expense') {
    commitState(removeExtraExpense(state, actionEl.dataset.expenseId), '추가 지출을 삭제했습니다.');
    return;
  }

  if (action === 'toggle-sensitive') {
    state = toggleShowSensitive(state);
    render();
    return;
  }

  if (action === 'toggle-secret-edit') {
    showSecretEditForm = !showSecretEditForm;
    render();
    return;
  }

  if (action === 'apply-rec-acc') {
    const rec = (TRIP_DATA.recommendedAccommodations || []).find((item) => item.id === actionEl.dataset.recId);
    if (rec) {
      commitState(applyRecommendedAccommodation(state, rec), `${rec.name} 정보를 숙소 폼에 적용했습니다.`);
    }
    return;
  }

  if (action === 'apply-rec-clinic') {
    const rec = (TRIP_DATA.recommendedClinics || []).find((item) => item.id === actionEl.dataset.recId);
    if (rec) {
      commitState(applyRecommendedClinic(state, rec), `${rec.name} 정보를 병원 폼에 입력했습니다.`);
    }
    return;
  }

  if (action === 'toggle-check') {
    commitState(toggleChecklistItem(state, actionEl.dataset.itemId));
    return;
  }

  if (action === 'export-download') {
    const json = exportStateJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'osaka-3men-2n3d-backup.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('백업 JSON 파일을 저장했습니다.');
    return;
  }

  if (action === 'export-copy') {
    const json = exportStateJson(state);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard
        .writeText(json)
        .then(() => showToast('백업 JSON을 클립보드에 복사했습니다.'))
        .catch(() => showToast('복사에 실패했습니다. 파일 저장을 이용해 주세요.'));
    } else {
      showToast('이 브라우저에서는 파일 저장을 이용해 주세요.');
    }
    return;
  }

  if (action === 'reset-all') {
    if (window.confirm('완료 체크, 지출, Plan B, 숙소·병원·예약 입력값을 모두 초기화할까요?')) {
      clearRecentTimeShifts();
      openSpotDrawers.clear();
      openSpotDetails.clear();
      for (const k of Object.keys(tabScrollPositions)) {
        delete tabScrollPositions[k];
      }
      showSecretEditForm = false;
      storage.clear();
      commitState(resetTripState(TRIP_DATA), '모든 여행 기록을 초기화했습니다.');
    }
  }
});

document.addEventListener('submit', (event) => {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();

  const formType = form.dataset.form;
  const formData = new FormData(form);

  if (formType === 'spot-expense') {
    const { spotId } = form.dataset;
    const rawAmount = formData.get('amountJpy');
    commitState(setSpotExpense(state, spotId, rawAmount), Number(rawAmount) > 0 ? '스팟 지출을 저장했습니다.' : '스팟 지출을 비웠습니다.');
    return;
  }

  if (formType === 'spot-note') {
    const { spotId } = form.dataset;
    commitState(setSpotNote(state, spotId, String(formData.get('note') || '')), '현장 메모를 저장했습니다.');
    return;
  }

  if (formType === 'custom-spot') {
    const { spotId } = form.dataset;
    const nextName = String(formData.get('name') || '');
    const nextMapQuery = resolveCustomSpotMapQuery({
      prevName: form.dataset.prevName || '',
      prevMapQuery: form.dataset.prevMapQuery || '',
      nextName,
      rawMapQuery: String(formData.get('mapQuery') || ''),
    });
    planBSheetSpotId = null;
    commitScheduleChangeWithDiff(
      spotId,
      setCustomSpot(state, spotId, {
        name: nextName,
        durationMin: Number(formData.get('durationMin')),
        estimatedJpy: Number(formData.get('estimatedJpy')),
        mapQuery: nextMapQuery,
      }),
      '일정을 수정했습니다. 이후 시각·경로·예산이 자동 재계산되었습니다.',
    );
    return;
  }

  if (formType === 'payer-expense') {
    const payer = String(formData.get('payer') || '').trim();
    const label = String(formData.get('label') || '').trim();
    const amountJpy = formData.get('amountJpy');
    const nextState = addExtraExpense(state, {
      dayId: state.activeDayId || 'day1',
      category: '식비·편의점·간식',
      payer,
      label,
      amountJpy,
    });
    commitState(nextState, payer ? `${payer} 지출을 합산했습니다.` : '지출 내역을 추가했습니다.');
    return;
  }

  if (formType === 'extra-expense') {
    const nextState = addExtraExpense(state, {
      dayId: String(formData.get('dayId') || 'day1'),
      category: String(formData.get('category') || '기타'),
      payer: String(formData.get('payer') || ''),
      label: String(formData.get('label') || ''),
      amountJpy: formData.get('amountJpy'),
    });
    commitState(nextState, '지출 내역을 추가했습니다.');
    return;
  }

  if (formType === 'budget-settings') {
    const travelerCount = Number(formData.get('travelerCount'));
    const krwPer100 = Number(formData.get('krwPer100'));
    const totalBudgetJpy = Number(formData.get('totalBudgetJpy'));
    const exchangeRate = Number.isFinite(krwPer100) && krwPer100 > 0 ? krwPer100 / 100 : state.settings.exchangeRate;
    commitState(updateSettings(state, { exchangeRate, totalBudgetJpy, travelerCount }), '인원·환율·예산 설정을 저장했습니다.');
    return;
  }

  if (formType === 'booking-secrets') {
    showSecretEditForm = false;
    commitState(
      updateBookingSecrets(state, {
        passengerName: String(formData.get('passengerName') || ''),
        agencyRef: String(formData.get('agencyRef') || ''),
        ticketNo: String(formData.get('ticketNo') || ''),
        airlineRef: String(formData.get('airlineRef') || ''),
      }),
      '예약정보를 이 기기 로컬 저장소에 저장했습니다.',
    );
    return;
  }

  if (formType === 'accommodation') {
    commitState(
      updateAccommodation(state, {
        name: String(formData.get('name') || ''),
        area: String(formData.get('area') || ''),
        address: String(formData.get('address') || ''),
        checkIn: String(formData.get('checkIn') || ''),
        checkOut: String(formData.get('checkOut') || ''),
        memo: String(formData.get('memo') || ''),
      }),
      '숙소 정보를 저장했습니다.',
    );
    return;
  }

  if (formType === 'clinic-booking') {
    commitState(
      updateClinicBooking(state, {
        name: String(formData.get('name') || ''),
        area: String(formData.get('area') || ''),
        visitTime: String(formData.get('visitTime') || ''),
        address: String(formData.get('address') || ''),
        estimatedJpy: Number(formData.get('estimatedJpy') || 0),
        memo: String(formData.get('memo') || ''),
      }),
      '마운자로 클리닉 예약 정보를 저장했습니다.',
    );
    return;
  }

  if (formType === 'import-json') {
    const text = String(formData.get('jsonText') || '');
    try {
      const restored = importStateJson(text, TRIP_DATA);
      commitState(restored, '백업 데이터 복원을 완료했습니다!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'JSON 복원에 실패했습니다.');
    }
  }
});

document.addEventListener('change', (event) => {
  if (event.target && event.target.id === 'import-file-input') {
    const file = event.target.files?.[0];
    if (!file) return;
    file
      .text()
      .then((content) => {
        const textArea = document.getElementById('import-json-text');
        if (textArea) textArea.value = content;
        const restored = importStateJson(content, TRIP_DATA);
        commitState(restored, '백업 파일에서 데이터를 복원했습니다!');
      })
      .catch((err) => {
        showToast(err instanceof Error ? err.message : '백업 파일을 읽지 못했습니다.');
      });
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && planBSheetSpotId) {
    planBSheetSpotId = null;
    renderPlanBSheet();
  }
});

const initialHashTab = getTabFromHash();
if (initialHashTab) {
  state = setActiveTab(state, initialHashTab);
} else {
  syncHashToTab(state.activeTab);
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    const nextTab = getTabFromHash();
    if (nextTab && nextTab !== state.activeTab) {
      switchTab(nextTab, { syncHash: false });
    }
  });
}

render();
