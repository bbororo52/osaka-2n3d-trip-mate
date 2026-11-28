import { COURSE_PRESETS, TRIP_DATA, getTripDataForPreset } from './data/tripData.js';
import {
  addExtraExpense,
  applyRecommendedAccommodation,
  applyRecommendedClinic,
  buildGoogleMapsUrl,
  completeOnboarding,
  computeChecklistProgress,
  computeSummary,
  createStorageAdapter,
  evaluateDaySchedule,
  exportStateJson,
  getNowSpot,
  importStateJson,
  maskSensitiveValue,
  removeExtraExpense,
  resetDayTimeOffset,
  resetTripState,
  resolveSpotView,
  selectPlanB,
  setActiveDay,
  setActiveTab,
  setCoursePreset,
  setSpotExpense,
  setSpotNote,
  shiftDayTimeOffset,
  toggleChecklistItem,
  toggleHighContrast,
  toggleLargeText,
  toggleShowSensitive,
  toggleSpotComplete,
  toggleSpotSkip,
  updateAccommodation,
  updateBookingSecrets,
  updateClinicBooking,
  updateSettings,
} from './core/tripStore.js';

const storage = createStorageAdapter(typeof window !== 'undefined' ? window.localStorage : null);

let state = storage.load(TRIP_DATA);
let planBSheetSpotId = null;
const openSpotDrawers = new Set();
let showSecretEditForm = false;
let toastTimer = null;

const mainEl = document.getElementById('app-main');
const headerA11yEl = document.getElementById('header-a11y');
const headerChipsEl = document.getElementById('header-chips');
const planBSheetEl = document.getElementById('planb-sheet');
const planBSheetBodyEl = document.getElementById('planb-sheet-body');
const planBSheetTitleEl = document.getElementById('planb-sheet-title');
const onboardingModalEl = document.getElementById('onboarding-modal');
const onboardingBodyEl = document.getElementById('onboarding-body');
const toastEl = document.getElementById('toast');

function getActiveTripData() {
  return getTripDataForPreset(state.coursePreset);
}

function applyAccessibilityClasses() {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('mode-large-text', Boolean(state.settings?.largeText));
  document.documentElement.classList.toggle('mode-high-contrast', Boolean(state.settings?.highContrast));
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

function findSpotById(spotId) {
  const activeData = getActiveTripData();
  for (const day of activeData.days) {
    const spot = day.spots.find((item) => item.id === spotId);
    if (spot) return { day, spot };
  }
  return null;
}

function renderHeaderA11y() {
  if (!headerA11yEl) return;
  const largeOn = Boolean(state.settings?.largeText);
  const contrastOn = Boolean(state.settings?.highContrast);
  headerA11yEl.innerHTML = `
    <button type="button" class="a11y-btn ${largeOn ? 'active' : ''}" data-action="toggle-large-text" aria-pressed="${largeOn}">
      가+ 큰글씨
    </button>
    <button type="button" class="a11y-btn ${contrastOn ? 'active' : ''}" data-action="toggle-high-contrast" aria-pressed="${contrastOn}">
      ◐ 고대비
    </button>
  `;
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
  const hasPlanB = resolved.planBs.length > 0 || resolved.isPlanBApplied;
  const timeText = resolved.isShifted
    ? `${resolved.originalTime} → ${resolved.effectiveTime}`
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
        ${
          hasPlanB
            ? `<button type="button" class="btn btn-soft" data-action="open-planb" data-spot-id="${escapeHtml(resolved.id)}">🔄 Plan B (${resolved.planBs.length})</button>`
            : `<button type="button" class="btn btn-ghost" data-action="focus-day-spot" data-day-id="${escapeHtml(dayId)}" data-spot-id="${escapeHtml(resolved.id)}">카드로 이동</button>`
        }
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
  const activePreset = COURSE_PRESETS.find((p) => p.id === activeData.activePresetId) || COURSE_PRESETS[0];
  const dayEval = evaluateDaySchedule(currentDay, state);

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
      const isClinic = r.costCategory === 'clinic';
      const cardClass = [
        'spot-card',
        isNow ? 'is-now' : '',
        isClinic ? 'is-clinic' : '',
        r.completed ? 'is-done' : '',
        r.skipped ? 'is-skipped' : '',
      ]
        .filter(Boolean)
        .join(' ');

      const hasPlanB = r.planBs.length > 0 || r.isPlanBApplied;
      const timeHtml = r.isShifted
        ? `<span class="time-shifted-old">${escapeHtml(r.originalTime)}</span><span class="spot-time">${escapeHtml(r.effectiveTime)}</span>`
        : `<span class="spot-time">${escapeHtml(r.effectiveTime)}</span>`;

      const conflictBadgesHtml = r.warnings
        .map((w) => `<span class="badge ${w.severity === 'danger' ? 'badge-danger' : 'badge-amber'}">${escapeHtml(w.label)}</span>`)
        .join('');

      const limitHintParts = [];
      if (r.closeTime) limitHintParts.push(`마감 ${r.closeTime}`);
      if (r.deadlineTime) limitHintParts.push(`데드라인 ${r.deadlineTime}`);

      return `
        <div class="transit-pill">↳ ${escapeHtml(r.transitFromPrev)}</div>
        <article class="${cardClass}" id="spot-card-${escapeHtml(r.id)}">
          <div class="spot-head">
            <div>
              <div class="spot-meta">
                ${timeHtml}
                <span class="badge ${isClinic ? 'badge-clinic' : ''}">${escapeHtml(r.category)}</span>
                ${isNow ? '<span class="badge badge-accent">NOW</span>' : ''}
                ${r.completed ? '<span class="badge badge-matcha">완료</span>' : ''}
                ${r.skipped ? '<span class="badge badge-amber">건너뜀</span>' : ''}
                ${r.isPlanBApplied ? '<span class="badge badge-accent">Plan B 적용 중</span>' : ''}
                ${conflictBadgesHtml}
              </div>
              <h3 class="spot-name">${escapeHtml(r.name)}</h3>
              <p class="spot-area">${escapeHtml(r.area)}${r.isPlanBApplied ? ` · 원래: ${escapeHtml(r.originalName)}` : ''}${limitHintParts.length ? ` · ${escapeHtml(limitHintParts.join(' / '))}` : ''}</p>
            </div>
          </div>

          ${
            r.cautionBadges && r.cautionBadges.length > 0
              ? `<div class="spot-caution-row" aria-label="피크타임 및 휴무 주의">${r.cautionBadges.map((b) => `<span class="caution-badge is-${escapeHtml(b.type)}">${escapeHtml(b.icon)} ${escapeHtml(b.label)}</span>`).join('')}</div>`
              : ''
          }

          <p class="spot-signature">${isClinic ? '🏥' : '🍽️'} ${escapeHtml(r.signature)}</p>

          <div class="spot-price-row">
            <span>${count}인 예상 ${formatJpy(r.estimatedJpy)} (1인 ${formatJpy(r.perPersonEstimatedJpy)} · ${formatKrw(toKrw(r.perPersonEstimatedJpy))})</span>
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

          <div class="spot-actions">
            <button type="button" class="btn ${r.completed ? 'btn-matcha' : 'btn-ghost'}" data-action="toggle-complete" data-spot-id="${escapeHtml(r.id)}">
              ${r.completed ? '✓ 완료됨' : '✓ 완료'}
            </button>
            ${
              hasPlanB
                ? `<button type="button" class="btn btn-soft" data-action="open-planb" data-spot-id="${escapeHtml(r.id)}">🔄 Plan B (${r.planBs.length})</button>`
                : `<button type="button" class="btn btn-ghost" data-action="toggle-skip" data-spot-id="${escapeHtml(r.id)}">${r.skipped ? '복구' : '건너뛰기'}</button>`
            }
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
                  ${
                    hasPlanB
                      ? `
                        <div class="input-row">
                          <button type="button" class="btn btn-sm btn-ghost" data-action="toggle-skip" data-spot-id="${escapeHtml(r.id)}">
                            ${r.skipped ? '이 일정 복구하기' : '이 일정 건너뛰기'}
                          </button>
                        </div>
                      `
                      : ''
                  }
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
        <span class="badge badge-accent">${escapeHtml(activePreset.name)}</span>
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

  return `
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
          <h2 class="section-title" style="margin-bottom:2px;">성인 남자 3명 추천 숙소 (객실 냉장고 구비)</h2>
          <p class="small muted" style="margin:0;">원하는 숙소를 1탭 적용한 뒤 실제 예약한 호텔명·주소로 수정하세요.</p>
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
          <h2 class="section-title" style="margin-bottom:2px;">마운자로 처방 클리닉 (Day 2 · 12/9 수 평일)</h2>
          <p class="small muted" style="margin:0;">오전 진료 후 숙소 냉장고(2~8°C)에 바로 넣고 우메다로 이동하는 동선 기준입니다.</p>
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
  const largeOn = Boolean(state.settings?.largeText);
  const contrastOn = Boolean(state.settings?.highContrast);
  const clProgress = computeChecklistProgress(TRIP_DATA, state);
  const presetCardsHtml = COURSE_PRESETS.map((preset) => {
    const isActive = state.coursePreset === preset.id;
    return `
      <div class="preset-card ${isActive ? 'is-active' : ''}">
        <div>
          <div class="input-row" style="justify-content:space-between;margin-bottom:4px;">
            <strong>${escapeHtml(preset.name)}</strong>
            <span class="badge ${isActive ? 'badge-accent' : ''}">${isActive ? '현재 적용' : escapeHtml(preset.badge)}</span>
          </div>
          <p class="small muted" style="margin:0;">${escapeHtml(preset.summary)}</p>
        </div>
        <button type="button" class="btn btn-sm ${isActive ? 'btn-matcha' : 'btn-primary'}" data-action="select-preset" data-preset-id="${escapeHtml(preset.id)}">
          ${isActive ? '✓ 적용 중' : '이 코스로 전환'}
        </button>
      </div>
    `;
  }).join('');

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
      <h2 class="section-title">2박 3일 코스 프리셋 전환</h2>
      <p class="small muted" style="margin-top:0;">코스를 바꿔도 예약번호·숙소·병원·지출 기록은 그대로 유지됩니다.</p>
      <div class="preset-grid">${presetCardsHtml}</div>
    </section>

    <section class="card">
      <h2 class="section-title">야외 시인성 설정 (햇빛 아래 보기 편하게)</h2>
      <div class="input-row">
        <button type="button" class="btn ${largeOn ? 'btn-primary' : 'btn-ghost'}" data-action="toggle-large-text">
          ${largeOn ? '✓ 큰 글씨 모드 켜짐' : '가+ 큰 글씨 모드 켜기'}
        </button>
        <button type="button" class="btn ${contrastOn ? 'btn-primary' : 'btn-ghost'}" data-action="toggle-high-contrast">
          ${contrastOn ? '✓ 고대비 모드 켜짐' : '◐ 야외 고대비 모드 켜기'}
        </button>
      </div>
    </section>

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

function renderOnboardingModal() {
  if (!onboardingModalEl || !onboardingBodyEl) return;
  if (state.onboardingDone) {
    onboardingModalEl.classList.add('hidden');
    return;
  }

  onboardingBodyEl.innerHTML = COURSE_PRESETS.map((preset) => {
    const isDefault = preset.id === (state.coursePreset || 'food-full');
    return `
      <div class="planb-card ${isDefault ? 'is-selected' : ''}">
        <div class="input-row" style="justify-content:space-between;">
          <strong>${escapeHtml(preset.name)}</strong>
          <span class="badge badge-accent">${escapeHtml(preset.badge)}</span>
        </div>
        <div class="small muted">${escapeHtml(preset.summary)}</div>
        <button type="button" class="btn btn-sm ${isDefault ? 'btn-primary' : 'btn-matcha'}" data-action="finish-onboarding" data-preset-id="${escapeHtml(preset.id)}">
          이 코스로 시작하기
        </button>
      </div>
    `;
  }).join('');

  onboardingModalEl.classList.remove('hidden');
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

  const { spot } = found;
  const resolved = resolveSpotView(spot, state);
  const count = state.settings.travelerCount || 3;
  planBSheetTitleEl.textContent = `${spot.name} — Plan B 교체`;

  const originalCard = `
    <div class="planb-card ${!resolved.isPlanBApplied ? 'is-selected' : ''}">
      <div class="input-row" style="justify-content:space-between;">
        <strong>기본 추천 · ${escapeHtml(spot.name)}</strong>
        <span class="badge">${count}인 ${formatJpy(spot.estimatedJpy)}</span>
      </div>
      <div class="small muted">${escapeHtml(spot.area)} · ${escapeHtml(spot.signature)}</div>
      ${
        resolved.isPlanBApplied
          ? `<button type="button" class="btn btn-sm btn-ghost" data-action="pick-planb" data-spot-id="${escapeHtml(spot.id)}" data-planb-id="">원래 장소로 복구</button>`
          : '<span class="badge badge-accent">현재 선택됨</span>'
      }
    </div>
  `;

  const optionCards = (spot.planBs || [])
    .map((pb) => {
      const isSelected = resolved.activePlanBId === pb.id;
      return `
        <div class="planb-card ${isSelected ? 'is-selected' : ''}">
          <div class="input-row" style="justify-content:space-between;">
            <strong>${escapeHtml(pb.name)}</strong>
            <span class="badge badge-accent">${escapeHtml(pb.walkHint)} · ${formatJpy(pb.estimatedJpy)}</span>
          </div>
          <div class="small">🍽️ ${escapeHtml(pb.signature)}</div>
          <div class="small muted">💡 ${escapeHtml(pb.tip)}</div>
          <div class="input-row" style="margin-top:4px;">
            <button type="button" class="btn btn-sm ${isSelected ? 'btn-matcha' : 'btn-primary'}" data-action="pick-planb" data-spot-id="${escapeHtml(spot.id)}" data-planb-id="${escapeHtml(pb.id)}">
              ${isSelected ? '✓ 현재 적용 중' : '이 대안으로 즉시 교체'}
            </button>
            <a class="btn btn-sm btn-ghost" href="${escapeHtml(buildGoogleMapsUrl(pb.mapQuery))}" target="_blank" rel="noopener noreferrer">📍 지도</a>
          </div>
        </div>
      `;
    })
    .join('');

  planBSheetBodyEl.innerHTML = originalCard + optionCards;
  planBSheetEl.classList.remove('hidden');
}

function render() {
  applyAccessibilityClasses();
  const activeData = getActiveTripData();
  const summary = computeSummary(activeData, state);
  renderHeaderA11y();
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
  renderOnboardingModal();
}

document.addEventListener('click', (event) => {
  const navBtn = event.target.closest('.nav-btn[data-tab]');
  if (navBtn) {
    commitState(setActiveTab(state, navBtn.dataset.tab));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) return;

  const { action } = actionEl.dataset;

  if (action === 'toggle-large-text') {
    const next = toggleLargeText(state);
    commitState(next, next.settings.largeText ? '큰 글씨 모드를 켰습니다.' : '기본 글씨 크기로 돌아왔습니다.');
    return;
  }

  if (action === 'toggle-high-contrast') {
    const next = toggleHighContrast(state);
    commitState(next, next.settings.highContrast ? '야외 고대비 모드를 켰습니다.' : '기본 색상 모드로 돌아왔습니다.');
    return;
  }

  if (action === 'select-preset') {
    const { presetId } = actionEl.dataset;
    const preset = COURSE_PRESETS.find((p) => p.id === presetId);
    commitState(setCoursePreset(state, presetId), `${preset ? preset.name : '코스'}로 전환했습니다.`);
    return;
  }

  if (action === 'finish-onboarding') {
    const { presetId } = actionEl.dataset;
    const preset = COURSE_PRESETS.find((p) => p.id === presetId);
    commitState(completeOnboarding(state, presetId), `${preset ? preset.name : '코스'} 일정으로 시작합니다!`);
    return;
  }

  if (action === 'go-flight-tab') {
    commitState(setActiveTab(state, 'flight'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (action === 'select-day') {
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
    commitState(toggleSpotSkip(state, spotId), wasSkipped ? '일정을 다시 활성화했습니다.' : '이 일정을 건너뛰기로 표시했습니다.');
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

  if (action === 'open-planb') {
    planBSheetSpotId = actionEl.dataset.spotId;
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
    commitState(selectPlanB(state, spotId, planbId || null), planbId ? 'Plan B 대안으로 교체했습니다!' : '원래 추천 장소로 복구했습니다.');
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
      openSpotDrawers.clear();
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

render();
