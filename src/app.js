import {
  FOOD_CATEGORIES,
  SCHEDULE_HERO_PHOTOS,
  SIGHTSEEING_CATEGORIES,
  TRIP_DATA,
  ZONE_LABELS,
  getTripDataForPreset,
  resolvePlaceMedia,
} from './data/tripData.js';
import {
  AIRPORT_CITY_MAP,
  AMENITY_FINDER_CATEGORIES,
  CHECKLIST_SHOPPING_PRESETS,
  CHECKLIST_SHOPPING_STORES,
  COMPANION_MEETUP_DURATION_PRESETS,
  COMPANION_PING_STATUSES,
  DEFAULT_PROFILE_ID,
  MAX_DECISION_CANDIDATES,
  MAX_FLIGHT_ATTACHMENTS,
  MIN_DECISION_CANDIDATES,
  OSAKA_STATION_SURVIVAL_GUIDES,
  OVERLAY_HISTORY_STATE_KEY,
  STORAGE_KEY,
  SUMMARY_CARD_TEMPLATES,
  SYNC_ENDPOINT_STORAGE_KEY,
  SYNC_ROOM_STORAGE_KEY,
  TAX_FREE_QUICK_PRESETS,
  YEN_DENOM_LIST,
  YEN_DENOMINATION_META,
  addCustomAddedSpot,
  addExtraExpense,
  addFlightAttachmentMeta,
  addLockerMemo,
  addShoppingItem,
  buildAmenityGoogleMapsUrl,
  buildAmenitySearchAnchorList,
  applyParsedAccommodationBooking,
  applyParsedClinicBooking,
  applyParsedFlightBooking,
  applyQuickOsakaStart,
  applyRecommendedAccommodation,
  applyRecommendedClinic,
  applyRouteGapFoodRecommendation,
  applyAllIndoorAlternatives,
  applyIndoorAlternativeToSpot,
  countRainySwappedSpots,
  isRainySwapEligibleSpot,
  isSpotRainySwapped,
  resolveIndoorAlternativeForSpot,
  buildDayRouteUrl,
  buildBudgetVisualDashboard,
  buildFoodCompareMatrix,
  buildScheduleReorderPreview,
  buildSettlementTransferChecklist,
  buildTripTimeDensityBars,
  commitYenPaymentPlan,
  MAX_COMPARE_FOODS,
  MIN_COMPARE_FOODS,
  SCHEDULE_REORDER_PRESETS,
  toggleFoodCompareItem,
  buildExternalTranslateLinks,
  buildFoodStampRally,
  buildGoogleMapsUrl,
  buildGoogleMapsPlaceUrl,
  buildGoogleMapsSearchUrl,
  buildHostMigrationPlan,
  detectHostingEnvironment,
  parseGoogleMapsPlaceInput,
  getAccommodationMapQuery,
  buildKakaoFullScheduleText,
  buildLateNightNowReturnCard,
  buildMiniPhotoDiary,
  buildPhotoGalleryState,
  buildPhraseAudioAssetUrl,
  buildSafeTelHref,
  buildSyncKakaoInviteText,
  buildTaxiHotelCardData,
  buildTripSummaryCardData,
  buildTripSummaryReport,
  buildYenPaymentHelperPlan,
  calculateDistanceMeters,
  calculateTaxFreeShopping,
  classifyFoodStopMood,
  classifyOfflineSyncChanges,
  clearAccommodationInfo,
  clearBookingAttachmentMeta,
  clearClinicBookingInfo,
  clearCompanionMeetup,
  clearCustomSpot,
  clearFlightBookingInfo,
  clearFoodStampPhotoMeta,
  clearManualNowSpot,
  clearSettledTransferKeys,
  clearSpotCompletedAt,
  clearTripBasicInfo,
  clearVjwQrMeta,
  completeSpotAtTime,
  computeAccommodationNights,
  computeBudgetConversion,
  computeChecklistProgress,
  computeClinicChecklistProgress,
  computeDay3DepartureCountdown,
  computeFormattedNumericCursor,
  computeOverlayHistoryTransition,
  computePreservedScrollY,
  computeScheduleTimeDiffs,
  computeSettlementTransfers,
  computeShoppingTaxFreeSummary,
  computeSummary,
  computeTaxFreeBasketSummary,
  computeTransitPassComparison,
  computeTripBalanceReport,
  convertBudgetInputOnScopeChange,
  copyTextWithFallback,
  createBookingFormDraftStore,
  createInitialState,
  createOfflineSyncQueue,
  createProfileStorageManager,
  createSpeechRecognizer,
  createStorageAdapter,
  createTripSyncClient,
  DEFAULT_NEARBY_CRITERIA,
  detectArrivedSpot,
  detectInAppBrowser,
  detectNearbyZoneAlert,
  dismissQuickGuide,
  dismissSpotReminder,
  escapeHtml,
  evaluateDaySchedule,
  evaluateFieldTimer,
  evaluateShoppingTaxFreeExpense,
  evaluateSpotBusinessSchedule,
  extendFieldTimerState,
  FIELD_TIMER_PRESET_MINUTES,
  createFieldTimerState,
  exportStateJson,
  extractSafeBackupJson,
  extractSpotTransitConnector,
  filterAllDaysRemainingSpots,
  filterDaySpotsForRemainingView,
  findNearestSpots,
  FONT_SCALE_OPTIONS,
  formatCountdownLabel,
  formatDiningPhrase,
  ORDER_BUILDER_OPTIONS,
  ORDER_BUILDER_PARTY_SIZES,
  buildJapaneseOrderPhrase,
  toggleOrderBuilderOption,
  formatDistanceLabel,
  formatFatalErrorDetail,
  formatUserFriendlyError,
  formatHeaderPeriodLabel,
  formatKakaoScheduleNotice,
  formatKakaoSettlementNotice,
  formatMinutesToTime,
  formatPhotoCounterLabel,
  formatSpotExpenseWithCommas,
  generateSyncRoomCode,
  getAdjacentDayId,
  getAfterSpotShiftSummary,
  getBusinessHoursStatus,
  getDayAllSpots,
  getDayExecutionSummary,
  getEmergencySosContacts,
  getFlightAttachments,
  getSpotContextualReminder,
  getSpotReminderDismissKey,
  getIndoorAlternativeForSpot,
  getJstTimeParts,
  getNearbyFoodCategories,
  getNearbyFoodOptions,
  getNearbyRecommendations,
  resolveNearbyContext,
  getWizardDraftExtraPassengerCount,
  getNextSpotDepartureCountdown,
  getNextSpotAfterNow,
  getNextDeparturesForTransitOption,
  getNextTrainDepartures,
  getNowSpot,
  getOpenOverlayLayerCount,
  getOrderedDaySpots,
  getResetImpactSummary,
  getRouteGapFoodRecommendations,
  getSafeBrowserStorage,
  getSpotCoords,
  getSpotTimingStatus,
  getTrainTimetablesForSpot,
  getUpcomingKeyDeadlines,
  hasConfiguredAccommodation,
  hasConfiguredClinic,
  hasConfiguredFlightBooking,
  hasConfiguredTripPeriod,
  hasSharedBookingData,
  hasSharedSyncChanges,
  importStateJson,
  importTripJson,
  isIgnorableBrowserError,
  isShoppingExpenseCategory,
  isSpeechRecognitionSupported,
  maskSensitiveValue,
  mergeParsedFlightBookings,
  mergeRemoteSyncState,
  parseAccommodationBookingText,
  parseClinicBookingText,
  parseDayQueryParam,
  parseFlightBookingText,
  parseOsakaMenuReceiptText,
  computeMenuScanTotals,
  parseSyncEndpointQueryParam,
  parseSyncRoomQueryParam,
  parseTimeToMinutes,
  partitionChecklistItemsByStatus,
  partitionDaySpotsByStatus,
  pickDecisionWinnerByRoulette,
  pickDecisionWinnerByVote,
  prefersReducedMotion,
  removeCustomAddedSpot,
  renderQrCodeSvg,
  sanitizeFontScale,
  sanitizeUiMode,
  UI_MODE_OPTIONS,
  sanitizeNearbyCriteria,
  sanitizeSpeechVoiceGender,
  SPEECH_VOICE_GENDER_OPTIONS,
  removeExtraExpense,
  removeFlightAttachmentMeta,
  removeFlightTicket,
  removeLockerMemo,
  removeRouteGapFoodRecommendation,
  removeShoppingItem,
  resolveAutoActiveDayId,
  reorderDaySpots,
  replaceFlightAttachmentMeta,
  ROUTE_GAP_MOOD_OPTIONS,
  resetBookingsOnly,
  resetDaySpotOrder,
  resetDayTimeOffset,
  resetScheduleAfterSpot,
  resetExpensesOnly,
  resetTripState,
  resetVisitsOnly,
  resolveCustomSpotMapQuery,
  resolveDecemberWeatherAdvice,
  resolveEffectiveTripData,
  resolveBookingFormDraftKey,
  resolveNextOverlayToClose,
  resolveImageViewerSwipeStep,
  resolveOfflineMapCopyPayload,
  resolveSpotSwipeGesture,
  resolveSpotView,
  resolveMiniSubwayGuide,
  resolveStationSurvivalGuide,
  resolveFoodStampRank,
  resolveTranslateEndpoint,
  resolveTripDestination,
  restoreOutdoorSpotsFromIndoor,
  sanitizeSummaryCardTemplate,
  sanitizeSyncEndpointUrl,
  sanitizeSyncRoomCode,
  searchQuickCommandPalette,
  selectPlanB,
  selectSpotTransit,
  setActiveDay,
  setActiveTab,
  setBookingAttachmentMeta,
  setCustomSpot,
  setFoodStampPhotoMeta,
  getSpotDuration,
  setSpotDuration,
  setSpotVisitTime,
  TRAVEL_BUFFERS,
  setManualNowSpot,
  setSpotExpense,
  setSpotNote,
  setSpotReview,
  setVjwQrMeta,
  stepPhotoGalleryIndex,
  shiftDayTimeOffset,
  shiftScheduleAfterSpot,
  shouldInterceptOfflineMapClick,
  shouldProtectLocalBookingsFromEmptyRemote,
  setCompanionMeetup,
  setCompanionStatusPing,
  speakText,
  stopSpeech,
  summarizeCompanionStatusPings,
  summarizeDayRouteStats,
  summarizeSpotVotes,
  tallyDecisionQuickVote,
  toggleChecklistItem,
  toggleChecklistSkip,
  isPersonalChecklistItem,
  isFoodStampSpot,
  toggleDecisionCandidate,
  toggleExtraExpensePersonal,
  toggleFoodStamp,
  toggleShoppingItemPurchaseAndBudgetSync,
  toggleShoppingItemPurchased,
  toggleShowSensitive,
  toggleSettlementTransferDone,
  toggleSpotComplete,
  toggleSpotSkip,
  toggleSpotVote,
  translateTextWithFallback,
  triggerActionFeedback,
  updateAccommodation,
  updateBookingSecrets,
  updateClinicBooking,
  updateExtraExpense,
  updateFlightBooking,
  updateSettings,
  updateTripPeriod,
  saveYenWalletHoldings,
  upsertFlightTicket,
  validateSpotExpenseInput,
} from './core/tripStore.js';

const VALID_HASH_TABS = new Set(['schedule', 'budget', 'flight', 'checklist']);
const safeLocalStorage = getSafeBrowserStorage(typeof window !== 'undefined' ? window : null);
const inAppBrowserInfo = detectInAppBrowser(
  typeof navigator !== 'undefined' ? navigator.userAgent : '',
  typeof window !== 'undefined' ? window.location.href : '',
);

let state = null;
let profileState = {
  activeProfileId: DEFAULT_PROFILE_ID,
  profiles: [],
};
let showProfileAddForm = false;
let storageHealth = {
  status: 'ok',
  message: '',
  bannerDismissed: false,
};
let inAppBannerDismissed = false;
let vjwUploadErrorMessage = '';
let lastUndoSnapshot = null;
const spotExpenseErrors = {};
const spotExpenseDrafts = {};
let recentCompletedSpotId = null;
let recentPromotedNowSpotId = null;
let basicInfoSheetOpen = false;
let summaryCardSheetOpen = false;
let yenHelperSheetOpen = false;
let taxFreeCalcSheetOpen = false;
let amenityFinderSheetOpen = false;
let amenityFinderSelectedAnchorId = '';
let photoDiarySheetOpen = false;
let photoDiaryDayFilter = 'all';
let foodCompareSheetOpen = false;
let foodCompareItems = [];
let activeReorderPreview = null;
let lastReorderUndo = null;
let companionMeetupEditorOpen = false;
let activeChecklistShopStore = '돈키호테';
const taxFreeCalcUiState = {
  items: [],
  draftName: '',
  draftAmountJpy: '',
  draftIsConsumable: true,
  priceMode: 'tax-included',
  taxRate: 10,
  nextSeq: 1,
};
const yenHelperUiState = {
  targetJpy: '1380',
  paidOverrideJpy: null,
  label: '',
  category: '식비·편의점·간식',
  dayId: '',
  payer: '',
  walletOpen: false,
};
let commandPaletteOpen = false;
const commandPaletteState = {
  query: '',
  quickExpenseOpen: false,
  expenseLabel: '',
  expenseAmountJpy: '',
  expenseCategory: '식비·편의점·간식',
};
let menuScanSheetOpen = false;
let menuScanRunSeq = 0;
function createEmptyMenuScanUiState() {
  return {
    status: 'idle',
    progress: 0,
    message: '',
    previewUrl: '',
    rawText: '',
    mode: 'menu',
    items: [],
    suggestedCategory: '식비·편의점·간식',
    labelDraft: '',
    amountDraft: '',
    dayIdDraft: '',
    categoryDraft: '식비·편의점·간식',
    payerDraft: '',
    isPersonalDraft: false,
    textEditorOpen: false,
  };
}
let menuScanUiState = createEmptyMenuScanUiState();
let planBSheetSpotId = null;
let imageViewerSlot = null;
let imageViewerAttachmentId = null;
let imageViewerZoomed = false;
let imageViewerGalleryItems = [];
let imageViewerGalleryIndex = 0;
let imageViewerTouchStart = null;
let wizardPassengerExtraRows = 0;
let keepFlightWizardOpen = false;
const ATTACHMENT_SLOTS = ['flight', 'accommodation', 'clinic'];
const VJW_SLOTS = ['immigration', 'customs'];
const ALL_LOCAL_BLOB_SLOTS = [...ATTACHMENT_SLOTS, 'vjw-immigration', 'vjw-customs'];
const attachmentPreviewUrls = { flight: '', accommodation: '', clinic: '' };
const attachmentBlobs = { flight: null, accommodation: null, clinic: null };
const flightAttachmentPreviewUrls = new Map();
const flightAttachmentBlobs = new Map();
const vjwPreviewUrls = { immigration: '', customs: '' };
const vjwBlobs = { immigration: null, customs: null };
const foodStampPreviewUrls = new Map();
const foodStampBlobs = new Map();
let recentFoodPhotoStampId = null;
let vjwModalOpen = false;
let lastVjwModalRenderSignature = '';
let vjwFilePickerActiveUntilMs = 0;
let vjwUploadSeq = 0;
const handledVjwChangeEvents = new WeakSet();

function isVjwFilePickerActive() {
  return vjwFilePickerActiveUntilMs > Date.now();
}
let weatherUiState = { status: 'idle', liveData: null, forceRain: false, errorMessage: '' };
const revealedLockerPins = new Set();
let attachmentHydrateToken = 0;
let tesseractLoaderPromise = null;
let flightOcrRunSeq = 0;
const ocrUiState = {
  flight: { status: 'idle', progress: 0, message: '', parsed: null, rawText: '' },
  accommodation: { status: 'idle', progress: 0, message: '', parsed: null, rawText: '' },
  clinic: { status: 'idle', progress: 0, message: '', parsed: null, rawText: '' },
};
let activeFoodCategory = 'all';
let planBFoodSearchQuery = '';
let isImeComposing = false;
let lastAdditiveSubmitSignature = '';
let lastAdditiveSubmitAt = 0;
const openSpotDrawers = new Set();
const openTransitGuideSpotIds = new Set();

function isImeComposingEvent(event) {
  return Boolean(
    event &&
      (event.isComposing || event.keyCode === 229 || event.which === 229 || isImeComposing),
  );
}

function normalizeSearchInputText(raw) {
  return String(raw ?? '')
    .replace(/[\u3000\u00A0]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isDuplicateAdditiveSubmit(formType, payloadKey, windowMs = 450) {
  const sig = `${String(formType || '')}|${String(payloadKey || '')}`;
  const now = Date.now();
  if (sig && sig === lastAdditiveSubmitSignature && now - lastAdditiveSubmitAt <= windowMs) {
    return true;
  }
  lastAdditiveSubmitSignature = sig;
  lastAdditiveSubmitAt = now;
  return false;
}
const openSpotDetails = new Set();
const collapsedSpotDetails = new Set();
const tabScrollPositions = {};
let showSecretEditForm = false;
const editingInfoSections = new Set();

function hasAnyBookingFormDraft(formKeys = []) {
  const profileId = getActiveDraftProfileId();
  return formKeys.some((key) => bookingDraftStore.hasDraft(profileId, key));
}

function isInfoSectionEditing(editKey, formKeys = []) {
  return editingInfoSections.has(editKey) || hasAnyBookingFormDraft(formKeys);
}
let toastTimer = null;
let toastClearTimer = null;
let recentTimeShifts = {};
let recentTimeShiftDayId = null;
let recentTimeShiftTimer = null;
let taxFreeAmountInput = '5500';
let taxFreeRate = 10;
let activeDrag = null;
let rowPress = null;
let pendingResetScope = null;
let resetModalBackedUp = false;
let daySwipeState = null;
let spotSwipeState = null;
let suppressClickAfterSwipeUntilMs = 0;
let hasFatalRenderError = false;
let bootLoadError = null;
let countdownIntervalId = null;
let lastCountdownSpotKey = '';
const COMPANION_VOTER_KEY_STORAGE = 'osaka-trip-mate:voter-id-v1';
let cachedCompanionVoterKey = '';

function getCompanionVoterIdentity() {
  if (!cachedCompanionVoterKey) {
    let stored = '';
    try {
      stored = safeLocalStorage ? String(safeLocalStorage.getItem(COMPANION_VOTER_KEY_STORAGE) || '').trim() : '';
    } catch {
      stored = '';
    }
    if (stored) {
      cachedCompanionVoterKey = stored.slice(0, 64);
    } else {
      cachedCompanionVoterKey = `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      try {
        safeLocalStorage?.setItem(COMPANION_VOTER_KEY_STORAGE, cachedCompanionVoterKey);
      } catch {
        // ignore storage write errors
      }
    }
  }
  const activeProfile = Array.isArray(profileState?.profiles)
    ? profileState.profiles.find((p) => p && p.id === profileState.activeProfileId)
    : null;
  const voterName = String(activeProfile?.name || '').trim().slice(0, 20) || '동행';
  return { voterKey: cachedCompanionVoterKey, voterName };
}

function renderCompanionVoteBarHtml(targetKey, itemLabel = '') {
  if (!activeSyncRoomCode || !targetKey) return '';
  const { voterKey } = getCompanionVoterIdentity();
  const summary = summarizeSpotVotes(state?.spotVotes, targetKey, voterKey);
  const leadText =
    summary.totalCount > 0
      ? summary.goCount > summary.holdCount
        ? '가자 우세'
        : summary.holdCount > summary.goCount
          ? '보류 우세'
          : '동률'
      : '';
  const cleanLabel = String(itemLabel || '후보').trim() || '후보';
  return `
    <div class="companion-vote-bar" role="group" aria-label="${escapeHtml(`${cleanLabel} 동행 투표`)}">
      <span class="companion-vote-label">🗳️ 동행 투표</span>
      <div class="companion-vote-actions">
        <button type="button" class="companion-vote-btn is-go ${summary.myChoice === 'go' ? 'is-active' : ''}" data-action="vote-spot-choice" data-vote-target="${escapeHtml(targetKey)}" data-vote-choice="go" data-vote-label="${escapeHtml(cleanLabel)}" aria-pressed="${summary.myChoice === 'go' ? 'true' : 'false'}">👍 가자${summary.goCount > 0 ? `<span class="companion-vote-count">${summary.goCount}</span>` : ''}</button>
        <button type="button" class="companion-vote-btn is-hold ${summary.myChoice === 'hold' ? 'is-active' : ''}" data-action="vote-spot-choice" data-vote-target="${escapeHtml(targetKey)}" data-vote-choice="hold" data-vote-label="${escapeHtml(cleanLabel)}" aria-pressed="${summary.myChoice === 'hold' ? 'true' : 'false'}">⏸️ 보류${summary.holdCount > 0 ? `<span class="companion-vote-count">${summary.holdCount}</span>` : ''}</button>
      </div>
      ${summary.totalCount > 0 ? `<span class="companion-vote-tally">총 ${summary.totalCount}표 · ${leadText}</span>` : ''}
    </div>
  `;
}

function renderCompanionStatusPingBarHtml(nowInfo = null, nowMs = Date.now()) {
  if (!activeSyncRoomCode) return '';
  const { voterKey } = getCompanionVoterIdentity();
  const fallbackPlace = nowInfo?.spot?.name || '';
  const summary = summarizeCompanionStatusPings(state?.companionStatusPings, state?.companionMeetup, {
    myMemberKey: voterKey,
    fallbackMeetupPlace: fallbackPlace,
    nowMs,
  });

  const meetupTimeText =
    summary.remainingMinutes !== null
      ? `${summary.remainingLabel}${summary.meetupTimeClock ? ` · ${summary.meetupTimeClock}` : ''}`
      : '남은 시간 미설정';
  const meetupBadgeClass = summary.isMeetupDue ? 'is-due' : summary.isMeetupSoon ? 'is-soon' : '';

  const statusButtonsHtml = COMPANION_PING_STATUSES.map(
    (st) => `
      <button
        type="button"
        class="companion-ping-btn ${summary.myStatusId === st.id ? 'is-active' : ''}"
        data-action="set-companion-ping"
        data-status-id="${escapeHtml(st.id)}"
        aria-pressed="${summary.myStatusId === st.id ? 'true' : 'false'}"
      >${escapeHtml(st.icon)} ${escapeHtml(st.label)}</button>
    `,
  ).join('');

  const membersHtml =
    summary.members.length > 0
      ? summary.members
          .map(
            (m) => `
              <span class="companion-ping-member-chip ${m.statusId === 'arrived' ? 'is-arrived' : ''} ${m.isMe ? 'is-me' : ''}">
                ${escapeHtml(m.icon)} <strong>${escapeHtml(m.memberName)}${m.isMe ? '(나)' : ''}</strong> · ${escapeHtml(m.label)}
                <span class="companion-ping-age">${escapeHtml(m.ageLabel)}</span>
              </span>
            `,
          )
          .join('')
      : '<span class="small muted">동행 방 연결됨 · 위 상태를 1탭하면 동행자 화면에 즉시 공유됩니다.</span>';

  const presetChipsHtml = COMPANION_MEETUP_DURATION_PRESETS.map(
    (min) => `
      <button
        type="button"
        class="btn btn-sm btn-ghost"
        data-action="set-companion-meetup-quick"
        data-minutes="${min}"
      >+${min}분</button>
    `,
  ).join('');

  const editorHtml = companionMeetupEditorOpen
    ? `
      <form class="companion-ping-editor" data-form="companion-meetup-set" aria-label="동행 집합 장소·시간 설정">
        <div class="companion-ping-editor-row">
          <input
            type="text"
            name="place"
            class="input"
            placeholder="집합 장소 (예: 돈키호테 정문, 도톤보리 글리코)"
            aria-label="집합 장소"
            value="${escapeHtml(state?.companionMeetup?.place || fallbackPlace)}"
          />
          <button type="submit" class="btn btn-sm btn-primary">장소 저장</button>
        </div>
        <div class="companion-ping-preset-row" role="group" aria-label="집합까지 남은 시간 빠르게 설정">
          ${presetChipsHtml}
          <button type="button" class="btn btn-sm btn-ghost" data-action="clear-companion-meetup">초기화</button>
        </div>
      </form>
    `
    : '';

  return `
    <section class="companion-ping-bar" role="region" aria-label="동행 실시간 상태 핑 및 집합 안내">
      <div class="companion-ping-meetup-row">
        <div class="companion-ping-meetup-main">
          <strong class="small">📍 집합: ${escapeHtml(summary.meetupPlace || '장소 미정')}</strong>
          <span class="companion-ping-meetup-badge ${meetupBadgeClass}">⏱️ ${escapeHtml(meetupTimeText)}</span>
        </div>
        <button
          type="button"
          class="btn btn-sm btn-ghost companion-ping-edit-toggle"
          data-action="toggle-companion-meetup-editor"
          aria-expanded="${companionMeetupEditorOpen ? 'true' : 'false'}"
        >${companionMeetupEditorOpen ? '닫기' : '⚙️ 집합 설정'}</button>
      </div>
      ${editorHtml}
      <div class="companion-ping-actions" role="group" aria-label="내 현재 상태 1탭 공유">${statusButtonsHtml}</div>
      <div class="companion-ping-members" aria-live="polite">${membersHtml}</div>
    </section>
  `;
}

const FIELD_FOCUS_STORAGE_KEY = 'osaka-trip-mate:field-focus-v1';
let fieldFocusMode = false;
try {
  safeLocalStorage?.removeItem?.(FIELD_FOCUS_STORAGE_KEY);
} catch {
  // ignore storage errors
}

function saveFieldFocusMode() {
  fieldFocusMode = false;
  try {
    safeLocalStorage?.removeItem?.(FIELD_FOCUS_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
  syncFieldFocusModeClass();
}

function syncFieldFocusModeClass() {
  if (typeof document === 'undefined') return;
  document.body?.classList.toggle('is-field-focus-mode', fieldFocusMode);
  mainEl?.classList.toggle('is-field-focus-mode', fieldFocusMode);
}

function renderFieldFocusBarHtml() {
  return `
    <div class="field-focus-bar" role="region" aria-label="야외 현장 집중 보기 전환">
      <div class="field-focus-bar-info">
        <strong class="small">${fieldFocusMode ? '☀️ 현장 집중 보기 켜짐' : '☀️ 야외 고대비 · 현장 집중 보기'}</strong>
        <span class="small muted">${fieldFocusMode ? '장소명·시간·길찾기 버튼만 크게 표시 중입니다.' : '햇빛 아래에서 장소명·시간·길찾기만 크게 봅니다.'}</span>
      </div>
      <button
        type="button"
        class="btn btn-sm field-focus-btn ${fieldFocusMode ? 'btn-primary is-active' : 'btn-soft'}"
        data-action="toggle-field-focus-mode"
        aria-pressed="${fieldFocusMode ? 'true' : 'false'}"
      >${fieldFocusMode ? '✓ 현장 집중 ON' : '☀️ 현장 집중'}</button>
    </div>
  `;
}

function renderTimeDensityBarHtml(activeData, currentDay) {
  const density = buildTripTimeDensityBars(activeData, state);
  const days = Array.isArray(density?.days) ? density.days : [];
  if (!days.length) return '';

  const activeDayDensity = (currentDay && days.find((d) => d.dayId === currentDay.id)) || days[0];
  const summarySubText = `${activeDayDensity.shortLabel} ${activeDayDensity.densityLabel} · 이동 ${activeDayDensity.transitMin}분 · 체류 ${activeDayDensity.stayMin}분 · 여유 ${activeDayDensity.slackMin}분`;

  const rowsHtml = days
    .map((d) => {
      const isActive = currentDay && d.dayId === currentDay.id;
      const levelClass = d.densityLevel === 'tight' ? 'is-tight' : d.densityLevel === 'relaxed' ? 'is-relaxed' : 'is-balanced';
      const segsHtml = (d.segments || [])
        .map((seg) => {
          const shortTitle = seg.label.length > 8 ? `${seg.label.slice(0, 7)}…` : seg.label;
          const titleText = `${seg.timeLabel ? `${seg.timeLabel} ` : ''}${seg.label} · 체류 ${seg.stayMin}분${seg.transitMin > 0 ? ` · 이동 ${seg.transitMin}분` : ''}`;
          return `<button
            type="button"
            class="time-density-seg-btn ${seg.isTight ? 'is-tight' : ''} ${seg.completed ? 'is-done' : ''}"
            style="width:${seg.pct}%;"
            data-action="focus-day-spot"
            data-day-id="${escapeHtml(d.dayId)}"
            data-spot-id="${escapeHtml(seg.spotId)}"
            title="${escapeHtml(titleText)}"
            aria-label="${escapeHtml(titleText)}로 바로 이동"
          ><span class="time-density-seg-label">${escapeHtml(shortTitle)}</span></button>`;
        })
        .join('');

      return `
        <div class="time-density-day-row ${isActive ? 'is-active' : ''} ${levelClass}" data-density-day-id="${escapeHtml(d.dayId)}">
          <div class="time-density-day-head">
            <div class="time-density-day-title">
              <strong class="small">${escapeHtml(d.shortLabel)}</strong>
              <span class="time-density-level-pill ${levelClass}">${escapeHtml(d.densityLabel)}</span>
            </div>
            <span class="small muted time-density-day-stats">이동 ${d.transitMin}분 · 체류 ${d.stayMin}분 · 여유 ${d.slackMin}분</span>
          </div>
          <div class="time-density-ratio-bar" role="img" aria-label="${escapeHtml(d.shortLabel)} 이동 ${d.transitPct}%, 체류 ${d.stayPct}%, 여유 ${d.slackPct}%">
            <span class="time-density-ratio-seg is-transit" style="width:${d.transitPct}%;"></span>
            <span class="time-density-ratio-seg is-stay" style="width:${d.stayPct}%;"></span>
            <span class="time-density-ratio-seg is-slack" style="width:${d.slackPct}%;"></span>
          </div>
          ${segsHtml ? `<div class="time-density-seg-strip" aria-label="${escapeHtml(d.shortLabel)} 일정 빠른 점프">${segsHtml}</div>` : ''}
        </div>
      `;
    })
    .join('');

  return `
    <details class="card card-accordion info-card-accordion time-density-card" data-details-key="sched-time-density" aria-label="1~3일차 이동·체류·여유 시간 밀도 바">
      <summary class="card-accordion-summary info-card-summary time-density-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">⏱️ 1~3일차 시간 밀도</div>
          <div class="info-card-summary-sub">${escapeHtml(summarySubText)}</div>
        </div>
        <div class="info-card-summary-right">
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body time-density-body">
        <div class="time-density-header">
          <span class="small muted">구간 막대를 누르면 해당 일정으로 바로 이동합니다.</span>
          <div class="time-density-legend" aria-hidden="true">
            <span class="time-density-legend-item"><i class="time-density-dot is-transit"></i>이동</span>
            <span class="time-density-legend-item"><i class="time-density-dot is-stay"></i>체류</span>
            <span class="time-density-legend-item"><i class="time-density-dot is-slack"></i>여유</span>
          </div>
        </div>
        <div class="time-density-rows">${rowsHtml}</div>
      </div>
    </details>
  `;
}

function renderFoodCompareDockHtml() {
  if (!Array.isArray(foodCompareItems) || foodCompareItems.length === 0) return '';
  const count = foodCompareItems.length;
  const canOpen = count >= MIN_COMPARE_FOODS;
  const chipsHtml = foodCompareItems
    .map(
      (it) => `
        <span class="food-compare-dock-chip">
          <span>${escapeHtml(it.name)}</span>
          <button
            type="button"
            class="food-compare-chip-remove"
            data-action="remove-food-compare-item"
            data-item-id="${escapeHtml(it.id)}"
            aria-label="${escapeHtml(it.name)} 비교함에서 빼기"
          >×</button>
        </span>
      `,
    )
    .join('');

  return `
    <div class="food-compare-dock" role="region" aria-label="관심 맛집 비교함">
      <div class="food-compare-dock-top">
        <strong class="small">⚖️ 비교함 (${count}/${MAX_COMPARE_FOODS})</strong>
        <div class="food-compare-dock-actions">
          <button type="button" class="btn btn-sm ${canOpen ? 'btn-primary' : 'btn-soft'}" data-action="open-food-compare-sheet">
            ${canOpen ? `⚖️ ${count}곳 나란히 비교` : `⚖️ 비교 보기 (${count}/2)`}
          </button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="clear-food-compare">비우기</button>
        </div>
      </div>
      <div class="food-compare-dock-chips">${chipsHtml}</div>
    </div>
  `;
}

function renderScheduleReorderPresetCardHtml(activeData, currentDay) {
  if (!currentDay) return '';
  const orderedCount = getOrderedDaySpots(currentDay, state).length;
  if (orderedCount < 2) return '';
  const activePresetId =
    activeReorderPreview && activeReorderPreview.dayId === currentDay.id ? activeReorderPreview.presetId : '';
  const preview = activePresetId
    ? buildScheduleReorderPreview(currentDay, state, activeData, activePresetId)
    : null;
  const showUndo = Boolean(lastReorderUndo && lastReorderUndo.dayId === currentDay.id && Array.isArray(lastReorderUndo.prevOrderIds));

  const presetBtnsHtml = SCHEDULE_REORDER_PRESETS.map((p) => {
    const isSelected = activePresetId === p.id;
    return `<button
      type="button"
      class="btn btn-sm ${isSelected ? 'btn-primary' : 'btn-soft'} reorder-preset-btn"
      data-action="preview-reorder-preset"
      data-day-id="${escapeHtml(currentDay.id)}"
      data-preset-id="${escapeHtml(p.id)}"
      aria-pressed="${String(isSelected)}"
    >${escapeHtml(p.label)}</button>`;
  }).join('');

  let previewHtml = '';
  if (preview) {
    const deltaClass = preview.deltaMin < 0 ? 'is-save' : preview.deltaMin > 0 ? 'is-more' : 'is-same';
    const deltaText =
      preview.deltaMin < 0
        ? `▼ ${Math.abs(preview.deltaMin)}분 단축`
        : preview.deltaMin > 0
          ? `+${preview.deltaMin}분 이동`
          : '이동 시간 동일';
    const beforeTrail = preview.beforeNames.slice(0, 4).join(' → ') + (preview.beforeNames.length > 4 ? ' …' : '');
    const afterTrail = preview.afterNames.slice(0, 4).join(' → ') + (preview.afterNames.length > 4 ? ' …' : '');

    previewHtml = `
      <div class="reorder-preview-box" role="status" aria-live="polite">
        <div class="reorder-preview-head">
          <strong class="small">${escapeHtml(preview.presetLabel)} 미리보기</strong>
          <span class="reorder-delta-pill ${deltaClass}">이동 ${preview.beforeTransitMin}분 → ${preview.afterTransitMin}분 (${escapeHtml(deltaText)})</span>
        </div>
        <div class="small muted">${escapeHtml(preview.presetDesc)} · 고정·완료 ${preview.lockedCount}곳 유지, 이동 가능 ${preview.movableCount}곳</div>
        ${
          preview.canApply
            ? `
              <div class="reorder-order-diff">
                <div class="small muted">전: ${escapeHtml(beforeTrail)}</div>
                <div class="small"><strong>후: ${escapeHtml(afterTrail)}</strong></div>
              </div>
            `
            : `<div class="small muted">현재 순서가 이미 선택한 프리셋 기준과 동일합니다.</div>`
        }
        <div class="reorder-preview-actions">
          ${
            preview.canApply
              ? `<button type="button" class="btn btn-sm btn-primary" data-action="apply-reorder-preset" data-day-id="${escapeHtml(currentDay.id)}" data-preset-id="${escapeHtml(preview.presetId)}">✓ 1탭 일괄 적용</button>`
              : ''
          }
          <button type="button" class="btn btn-sm btn-ghost" data-action="cancel-reorder-preset">닫기</button>
        </div>
      </div>
    `;
  }

  const undoHtml = showUndo
    ? `
      <div class="reorder-undo-bar" role="status">
        <span class="small">✓ <strong>${escapeHtml(lastReorderUndo.presetLabel || '재정렬')}</strong> 적용됨</span>
        <button type="button" class="btn btn-sm btn-accent" data-action="undo-reorder-preset" data-day-id="${escapeHtml(currentDay.id)}">↺ 방금 재정렬 즉시 원복</button>
      </div>
    `
    : '';

  return `
    <section class="reorder-preset-card" aria-label="남은 일정 원클릭 재정렬 프리셋">
      <div class="reorder-preset-head">
        <strong class="small">🧭 남은 일정 원클릭 재정렬</strong>
        <span class="small muted">완료·고정 제외 즉시 배치</span>
      </div>
      <div class="reorder-preset-btns">${presetBtnsHtml}</div>
      ${previewHtml}
      ${undoHtml}
    </section>
  `;
}

function renderBudgetVisualDashboardHtml(summary, activeData) {
  const dash = buildBudgetVisualDashboard(summary, state, activeData);
  const slices = Array.isArray(dash?.slices) ? dash.slices : [];
  const circlesHtml = slices
    .filter((s) => s.amountJpy > 0)
    .map(
      (s) =>
        `<circle cx="60" cy="60" r="${dash.radius}" fill="none" stroke-width="14" stroke="${escapeHtml(s.color)}" stroke-dasharray="${escapeHtml(s.dashArray)}" stroke-dashoffset="${dash.dashOffset}" transform="rotate(-90 60 60)" data-slice-key="${escapeHtml(s.key)}" />`,
    )
    .join('');

  const legendHtml = slices
    .map(
      (s) => `
        <li class="budget-donut-legend-item">
          <span class="budget-donut-legend-name">
            <i class="budget-donut-swatch" style="background:${escapeHtml(s.color)};"></i>
            <span>${escapeHtml(s.icon)} ${escapeHtml(s.label)}</span>
          </span>
          <span class="budget-donut-legend-val">
            <strong>${s.pct}%</strong>
            <span class="small muted">${formatJpy(s.amountJpy)}</span>
          </span>
        </li>
      `,
    )
    .join('');

  const centerUsageText = dash.totalBudgetJpy > 0 ? `${dash.usagePercent}%` : '예산';

  return `
    <section class="card budget-svg-dashboard" aria-label="카테고리별 지출 비중 및 일일 권장 잔여 한도 대시보드">
      <div class="budget-svg-dashboard-head">
        <div>
          <h2 class="section-title" style="margin:0;">📊 지출 비중 &amp; 일일 권장 한도</h2>
          <div class="small muted">${dash.mode === 'actual' ? '실제 기록 지출 기준' : '지출 입력 전 · 코스 예상 비중 기준'} · ${escapeHtml(dash.remainingDaysLabel)}</div>
        </div>
        <span class="badge budget-pace-badge is-${escapeHtml(dash.paceStatus)}">${escapeHtml(dash.paceLabel)}</span>
      </div>
      <div class="budget-dashboard-grid">
        <div class="budget-donut-wrap">
          <svg class="budget-donut-svg" viewBox="0 0 120 120" width="112" height="112" role="img" aria-label="식비·교통·쇼핑·기타 지출 비중 도넛 차트">
            <circle cx="60" cy="60" r="${dash.radius}" fill="none" stroke-width="14" class="budget-donut-track" />
            ${circlesHtml}
          </svg>
          <div class="budget-donut-center" aria-hidden="true">
            <strong>${escapeHtml(centerUsageText)}</strong>
            <span>${formatJpy(dash.totalJpy)}</span>
          </div>
        </div>
        <div class="budget-dashboard-side">
          <ul class="budget-donut-legend">${legendHtml}</ul>
          <div class="budget-daily-limit-box is-${escapeHtml(dash.paceStatus)}">
            <div class="budget-daily-limit-row">
              <span class="small muted">일일 권장 잔여 한도</span>
              <strong class="budget-daily-limit-amount">${formatJpy(dash.dailyAllowanceJpy)}/일</strong>
            </div>
            <div class="small muted">약 ${formatKrw(dash.dailyAllowanceKrw)}/일 · 1인 ${formatJpy(dash.perPersonDailyJpy)}/일</div>
            <div class="small budget-pace-summary">${escapeHtml(dash.paceSummary)}</div>
          </div>
        </div>
      </div>
    </section>
  `;
}

let summaryCardTemplate = 'boarding';
let planBStationOverrideId = '';

const nearbyDecisionState = {
  candidates: [],
  votes: {},
  spinning: false,
  highlightId: '',
  winnerId: '',
  mode: '',
};
let nearbyRouletteTimers = [];

function clearNearbyRouletteTimers() {
  for (const tid of nearbyRouletteTimers) {
    clearTimeout(tid);
  }
  nearbyRouletteTimers = [];
  nearbyDecisionState.spinning = false;
  nearbyDecisionState.highlightId = '';
}

function renderNearbyDecisionHelperHtml(activeData, currentDay) {
  const candidates = nearbyDecisionState.candidates;
  if (!candidates.length) {
    return `
      <div class="nearby-decision-helper is-empty" role="region" aria-label="3인 동행 맛집 결정 도우미">
        <div class="nearby-decision-head">
          <strong class="small">🎲 3인 동행 맛집 결정 도우미</strong>
          <span class="small muted">아래 맛집 카드에서 <strong>후보 담기</strong>(${MIN_DECISION_CANDIDATES}~${MAX_DECISION_CANDIDATES}곳)를 누르면 3초 룰렛·빠른 투표로 바로 정합니다.</span>
        </div>
      </div>
    `;
  }

  const winner = candidates.find((c) => c.id === nearbyDecisionState.winnerId) || null;
  const chipsHtml = candidates
    .map((c) => {
      const voteCount = Math.max(0, Math.round(Number(nearbyDecisionState.votes[c.id] || 0)));
      const isHighlight = nearbyDecisionState.highlightId === c.id;
      const isWinner = !nearbyDecisionState.spinning && nearbyDecisionState.winnerId === c.id;
      return `
        <div class="nearby-decision-chip ${isHighlight ? 'is-highlight' : ''} ${isWinner ? 'is-winner' : ''}" data-decision-id="${escapeHtml(c.id)}">
          <span class="nearby-decision-chip-name">${isWinner ? '🎉 ' : ''}${escapeHtml(c.name)}</span>
          <div class="nearby-decision-chip-actions">
            <button type="button" class="btn btn-sm btn-soft" data-action="vote-decision-candidate" data-candidate-id="${escapeHtml(c.id)}">👍 ${voteCount}표</button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="remove-decision-candidate" data-candidate-id="${escapeHtml(c.id)}" aria-label="${escapeHtml(c.name)} 후보에서 빼기">✕</button>
          </div>
        </div>
      `;
    })
    .join('');

  const canDecide = candidates.length >= MIN_DECISION_CANDIDATES && !nearbyDecisionState.spinning;
  const dayShort = currentDay?.shortLabel || '현재 일차';

  return `
    <section class="nearby-decision-helper" role="region" aria-label="3인 동행 맛집 결정 도우미">
      <div class="nearby-decision-head">
        <strong class="small">🎲 메뉴 결정 도우미 (${candidates.length}/${MAX_DECISION_CANDIDATES}곳)</strong>
        <button type="button" class="btn btn-sm btn-ghost" data-action="clear-decision-candidates">↺ 비우기</button>
      </div>
      <div class="nearby-decision-chips">${chipsHtml}</div>
      <div class="nearby-decision-controls">
        <button type="button" class="btn btn-sm btn-primary" data-action="spin-decision-roulette" ${canDecide ? '' : 'disabled'}>${nearbyDecisionState.spinning ? '🎰 고르는 중...' : '🎰 3초 룰렛 돌리기'}</button>
        <button type="button" class="btn btn-sm btn-soft" data-action="decide-by-quick-vote" ${canDecide ? '' : 'disabled'}>🗳️ 투표로 결정</button>
      </div>
      ${
        candidates.length < MIN_DECISION_CANDIDATES
          ? `<p class="small muted" style="margin:0;">${MIN_DECISION_CANDIDATES - candidates.length}곳만 더 담으면 룰렛·투표를 시작할 수 있습니다.</p>`
          : ''
      }
      ${
        winner && !nearbyDecisionState.spinning
          ? `
            <div class="nearby-decision-winner" role="status">
              <div>
                <strong>🏆 오늘의 결정: ${escapeHtml(winner.name)}</strong>
                <div class="small muted">${nearbyDecisionState.mode === 'vote' ? '빠른 투표 최다 득표로 확정' : '3초 룰렛 당첨'} · ${escapeHtml(winner.area || '오사카')}</div>
              </div>
              <div class="nearby-decision-winner-actions">
                <button type="button" class="btn btn-sm btn-matcha" data-action="apply-decision-winner-add" data-winner-id="${escapeHtml(winner.id)}">➕ ${escapeHtml(dayShort)} 일정에 추가</button>
                <button type="button" class="btn btn-sm btn-primary" data-action="apply-decision-winner-planb" data-winner-id="${escapeHtml(winner.id)}">⇄ 현재 일정 Plan B 교체</button>
              </div>
            </div>
          `
          : ''
      }
    </section>
  `;
}

function renderStationSurvivalCardHtml(spot, activeData) {
  const { station, stations } = resolveStationSurvivalGuide(spot, activeData, planBStationOverrideId);
  const tabsHtml = stations
    .map(
      (st) =>
        `<button type="button" class="btn btn-sm ${st.id === station.id ? 'btn-primary' : 'btn-ghost'}" data-action="select-station-survival" data-station-id="${escapeHtml(st.id)}" aria-pressed="${String(st.id === station.id)}">${escapeHtml(st.shortLabel)}</button>`,
    )
    .join('');

  return `
    <section class="sheet-section station-survival-card" aria-label="오사카 주요 역별 환승 생존 카드">
      <div class="station-survival-head">
        <div>
          <h3 class="sheet-section-title" style="margin:0;">🚇 역별 환승 생존 카드</h3>
          <div class="small muted">${escapeHtml(station.name)}</div>
        </div>
        <span class="badge badge-matcha">📴 오프라인 1초 확인</span>
      </div>
      <div class="station-survival-tabs" role="group" aria-label="주요 역 선택">${tabsHtml}</div>
      <div class="station-survival-grid">
        <div class="station-survival-row">
          <strong class="station-survival-label">🚪 추천 출구</strong>
          <span class="small">${escapeHtml(station.recommendedExits)}</span>
        </div>
        <div class="station-survival-row">
          <strong class="station-survival-label">🛗 엘리베이터</strong>
          <span class="small">${escapeHtml(station.elevatorTip)}</span>
        </div>
        <div class="station-survival-row">
          <strong class="station-survival-label">🔐 코인라커</strong>
          <span class="small">${escapeHtml(station.lockerTip)}</span>
        </div>
        <div class="station-survival-row">
          <strong class="station-survival-label">💳 ICOCA 팁</strong>
          <span class="small">${escapeHtml(station.icocaTip)}</span>
        </div>
      </div>
    </section>
  `;
}

const FIELD_TIMER_STORAGE_KEY = 'osaka-trip-mate:field-timer-v1';
let fieldTimerIntervalId = null;
let fieldTimerState = (() => {
  try {
    if (!safeLocalStorage) return null;
    const raw = safeLocalStorage.getItem(FIELD_TIMER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.active || !Number.isFinite(Number(parsed.endsAtMs))) return null;
    if (Date.now() - Number(parsed.endsAtMs) > 30 * 60 * 1000) {
      safeLocalStorage.removeItem(FIELD_TIMER_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
})();

function saveFieldTimerState(nextTimer) {
  fieldTimerState = nextTimer && nextTimer.active ? nextTimer : null;
  try {
    if (!safeLocalStorage) return;
    if (fieldTimerState) {
      safeLocalStorage.setItem(FIELD_TIMER_STORAGE_KEY, JSON.stringify(fieldTimerState));
    } else {
      safeLocalStorage.removeItem(FIELD_TIMER_STORAGE_KEY);
    }
  } catch {
    // ignore storage restriction
  }
}

function stopFieldTimerInterval() {
  if (fieldTimerIntervalId !== null && typeof window !== 'undefined') {
    window.clearInterval(fieldTimerIntervalId);
    fieldTimerIntervalId = null;
  }
}

function playFieldTimerChime() {
  if (typeof window === 'undefined' || prefersReducedMotion()) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (typeof AudioCtx !== 'function') return;
  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [880, 1174.66].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);
      gain.gain.setValueAtTime(0.08, now + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 0.15);
    });
    window.setTimeout(() => {
      ctx.close?.().catch?.(() => {});
    }, 600);
  } catch {
    // ignore blocked audio context
  }
}

function notifyFieldTimerFinished(timer) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate([220, 110, 220, 110, 320]);
    } catch {
      // ignore unsupported vibration
    }
  }
  playFieldTimerChime();
  const labelPrefix = timer?.label ? `[${timer.label}] ` : '';
  showToast(`⏰ ${labelPrefix}현장 타이머가 종료되었습니다! 지금 이동·입장을 확인하세요.`);
  if (
    typeof Notification !== 'undefined' &&
    Notification.permission === 'granted'
  ) {
    try {
      new Notification('⏰ 오사카 현장 타이머 종료', {
        body: `${labelPrefix}설정한 ${Number(timer?.presetMin || 0)}분 타이머가 끝났습니다.`,
      });
    } catch {
      // ignore restricted notification
    }
  }
}

function renderNowFieldTimerHtml(spotLabel = '') {
  const evalRes = evaluateFieldTimer(fieldTimerState, Date.now());
  const safeLabel = String(spotLabel || fieldTimerState?.label || '').trim();
  if (evalRes.status === 'idle') {
    const presetButtons = FIELD_TIMER_PRESET_MINUTES.map(
      (min) =>
        `<button type="button" class="now-timer-chip" data-action="start-field-timer" data-minutes="${min}" data-timer-label="${escapeHtml(safeLabel)}">${min}분</button>`,
    ).join('');
    return `
      <div class="now-field-timer is-idle" data-now-field-timer="true" data-timer-status="idle" data-spot-label="${escapeHtml(safeLabel)}">
        <span class="now-field-timer-label">⏱️ 대기·탑승 타이머</span>
        <div class="now-field-timer-presets" role="group" aria-label="현장 타이머 빠른 시작">${presetButtons}</div>
      </div>
    `;
  }

  const isFinished = evalRes.status === 'finished';
  const isUrgent = evalRes.status === 'urgent';
  const badgeLabel = isFinished ? '⏰ 종료!' : isUrgent ? '⚡ 곧 종료' : '⏱️ 카운트다운';
  return `
    <div class="now-field-timer is-${escapeHtml(evalRes.status)}" data-now-field-timer="true" data-timer-status="${escapeHtml(evalRes.status)}" data-spot-label="${escapeHtml(safeLabel)}" aria-live="polite">
      <div class="now-field-timer-active-row">
        <div class="now-field-timer-readout">
          <span class="badge ${isFinished ? 'badge-danger' : isUrgent ? 'badge-amber' : 'badge-accent'}">${badgeLabel}</span>
          <strong class="now-field-timer-clock">${escapeHtml(evalRes.formatted)}</strong>
          <span class="small muted">${isFinished ? '종료됨' : '남음'}</span>
        </div>
        <div class="now-field-timer-controls">
          <button type="button" class="btn btn-sm btn-soft" data-action="extend-field-timer" data-minutes="5">+5분</button>
          <button type="button" class="btn btn-sm ${isFinished ? 'btn-primary' : 'btn-ghost'}" data-action="stop-field-timer">${isFinished ? '✓ 확인' : '중지'}</button>
        </div>
      </div>
      <div class="now-field-timer-progress" aria-hidden="true">
        <div class="now-field-timer-progress-fill" style="width:${evalRes.progressPercent}%;"></div>
      </div>
    </div>
  `;
}

function refreshFieldTimerInDom(nowMs = Date.now()) {
  if (typeof document === 'undefined' || !mainEl) return;
  const el = mainEl.querySelector('[data-now-field-timer]');
  if (!el) return;
  const evalRes = evaluateFieldTimer(fieldTimerState, nowMs);
  if (evalRes.status === 'finished' && fieldTimerState && !fieldTimerState.alerted) {
    saveFieldTimerState({ ...fieldTimerState, alerted: true });
    stopFieldTimerInterval();
    notifyFieldTimerFinished(fieldTimerState);
  }
  const label = el.dataset?.spotLabel || fieldTimerState?.label || '';
  el.outerHTML = renderNowFieldTimerHtml(label);
}

function syncFieldTimerTick() {
  stopFieldTimerInterval();
  if (!fieldTimerState || !fieldTimerState.active) return;
  const evalRes = evaluateFieldTimer(fieldTimerState, Date.now());
  if (evalRes.status === 'finished') {
    if (!fieldTimerState.alerted) {
      saveFieldTimerState({ ...fieldTimerState, alerted: true });
      notifyFieldTimerFinished(fieldTimerState);
    }
    refreshFieldTimerInDom(Date.now());
    return;
  }
  if (typeof window !== 'undefined' && typeof window.setInterval === 'function') {
    fieldTimerIntervalId = window.setInterval(() => {
      refreshFieldTimerInDom(Date.now());
    }, 1000);
  }
}
let activePhraseId = null;
let activeCustomOverlay = null;
let activePhraseCategoryGroup = 'all';
let phraseOverlayPresentMode = true;
let phraseOverlayHighContrast = false;
const orderBuilderUiState = {
  partySize: null,
  optionIds: [],
};
let translatorUiState = {
  direction: 'ko-ja',
  sourceText: '',
  translatedText: '',
  provider: '',
  status: 'idle',
  errorMessage: '',
  isListening: false,
};
let activeSpeechRecognizer = null;
let editingExpenseId = null;
let isCompactView = true;
let nowDetailsExpanded = false;
let routeGapMoodFilter = 'all';
let pendingJsonImport = null;
const openNearbyItemDetails = new Set();
const expandedPastDays = new Set();
const expandedCompletedChecklists = new Set();
const pendingOpenDetailsKeys = new Set();
const COLLAPSED_DETAILS_PREF_KEY = 'osaka-trip-mate:collapsed-details-v1';
const userCollapsedDetailsKeys = (() => {
  try {
    const raw = safeLocalStorage ? safeLocalStorage.getItem(COLLAPSED_DETAILS_PREF_KEY) : null;
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter((k) => typeof k === 'string' && k) : []);
  } catch {
    return new Set();
  }
})();
function saveUserCollapsedDetailsKeys() {
  try {
    if (!safeLocalStorage) return;
    if (userCollapsedDetailsKeys.size === 0) {
      safeLocalStorage.removeItem(COLLAPSED_DETAILS_PREF_KEY);
    } else {
      safeLocalStorage.setItem(
        COLLAPSED_DETAILS_PREF_KEY,
        JSON.stringify(Array.from(userCollapsedDetailsKeys)),
      );
    }
  } catch {
    // ignore storage restriction
  }
}
let lastRenderedTab = null;
let pendingScrollAnchorSelector = null;
let pendingScrollAnchorMaxDelta = 600;
let pendingDirectScrollRestoreY = null;
let rainModeReturnContext = null;
let pendingFocusSelector = null;
const overlayOpenerMap = new Map();
let skipNextScrollRestore = false;
let recentFeedbackSpotId = null;
let recentFeedbackType = null;
let recentToggledSpotId = null;
let tabSwitchAnimTimer = null;
let recentPastBarPulsedDayId = null;
let actionCheckPopTimer = null;
let hasOverlayHistoryGuard = false;
let lastOverlayOpenCount = 0;
let ignoreNextOverlayPopstate = false;
let activePhraseAudio = null;
let activePhraseAudioCleanup = null;
let activePhraseBlobUrl = '';
let activePhraseFetchController = null;
let speechPlaybackSeq = 0;
let gpsState = { status: 'idle', coords: null, updatedAt: null, error: '' };
let isOffline = typeof navigator !== 'undefined' ? navigator.onLine === false : false;
let isSwReady = false;
let swRegistration = null;
let arrivalWatchEnabled = false;
let arrivalWatchId = null;
let arrivalWatchStatusText = '';
const GPS_WATCH_MIN_RENDER_INTERVAL_MS = 15000;
const GPS_WATCH_MIN_MOVE_METERS = 35;
let lastGpsRenderedCoords = null;
let lastGpsRenderedAtMs = 0;
let lastGpsRenderedStatusText = '';
let pendingArrivalSpot = null;
const arrivalCooldownMap = new Map();
const ARRIVAL_COOLDOWN_MS = 15 * 60 * 1000;
const GPS_AUTO_PREF_KEY = 'osaka-trip-mate:gps-auto-v1';
const NEARBY_ALERTS_PREF_KEY = 'osaka-trip-mate:nearby-alerts-v1';
const FONT_SCALE_PREF_KEY = 'osaka-trip-mate:font-scale-v1';
const UI_MODE_PREF_KEY = 'osaka-trip-mate:ui-mode-v1';
const SPEECH_VOICE_GENDER_PREF_KEY = 'osaka-trip-mate:speech-voice-gender-v1';
const NEARBY_RECO_COOLDOWN_MS = 30 * 60 * 1000;
const HIDE_COMPLETED_SPOTS_PREF_KEY = 'osaka-trip-mate:hide-completed-spots-v1';
let gpsBannerDismissed = false;
let hideCompletedSpots = (() => {
  try {
    return Boolean(safeLocalStorage && safeLocalStorage.getItem(HIDE_COMPLETED_SPOTS_PREF_KEY) === '1');
  } catch {
    return false;
  }
})();
let activeFontScale = (() => {
  try {
    return sanitizeFontScale(safeLocalStorage ? safeLocalStorage.getItem(FONT_SCALE_PREF_KEY) : 'normal');
  } catch {
    return 'normal';
  }
})();
function applyFontScale(scale) {
  const safe = sanitizeFontScale(scale);
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.dataset.fontScale = safe;
  }
  return safe;
}
function saveFontScalePref(scale) {
  try {
    if (safeLocalStorage) {
      safeLocalStorage.setItem(FONT_SCALE_PREF_KEY, sanitizeFontScale(scale));
    }
  } catch {
    // ignore storage restriction
  }
}
applyFontScale(activeFontScale);
// 간편/고급 모드는 글씨 크기처럼 이 기기에만 저장한다(동기화 대상 아님)
let activeUiMode = (() => {
  try {
    return sanitizeUiMode(safeLocalStorage ? safeLocalStorage.getItem(UI_MODE_PREF_KEY) : null);
  } catch {
    return 'simple';
  }
})();
function isSimpleMode() {
  return activeUiMode === 'simple';
}
function applyUiMode(mode) {
  activeUiMode = sanitizeUiMode(mode);
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.dataset.uiMode = activeUiMode;
  }
}
function saveUiModePref() {
  try {
    if (safeLocalStorage) safeLocalStorage.setItem(UI_MODE_PREF_KEY, activeUiMode);
  } catch {
    // ignore storage restriction
  }
}
applyUiMode(activeUiMode);
let activeSpeechVoiceGender = (() => {
  try {
    return sanitizeSpeechVoiceGender(
      safeLocalStorage ? safeLocalStorage.getItem(SPEECH_VOICE_GENDER_PREF_KEY) : 'female',
    );
  } catch {
    return 'female';
  }
})();
function saveSpeechVoiceGenderPref(gender) {
  try {
    if (safeLocalStorage) {
      safeLocalStorage.setItem(SPEECH_VOICE_GENDER_PREF_KEY, sanitizeSpeechVoiceGender(gender));
    }
  } catch {
    // ignore storage restriction
  }
}
function getSafeSpeechSynthesis() {
  try {
    return typeof window !== 'undefined' ? window.speechSynthesis || null : globalThis?.speechSynthesis || null;
  } catch {
    return null;
  }
}

function getSafeSpeechUtteranceCtor() {
  try {
    return typeof window !== 'undefined'
      ? window.SpeechSynthesisUtterance || null
      : globalThis?.SpeechSynthesisUtterance || null;
  } catch {
    return null;
  }
}

const initSpeechSynth = getSafeSpeechSynthesis();
if (initSpeechSynth && typeof initSpeechSynth.getVoices === 'function') {
  try {
    initSpeechSynth.getVoices();
    initSpeechSynth.addEventListener?.('voiceschanged', () => {
      try {
        initSpeechSynth.getVoices();
      } catch {
        // ignore voiceschanged refresh failure
      }
    });
  } catch {
    // ignore speech voice warmup failure
  }
}
let nearbyRecoAlertsEnabled = (() => {
  try {
    return safeLocalStorage ? safeLocalStorage.getItem(NEARBY_ALERTS_PREF_KEY) !== 'off' : true;
  } catch {
    return true;
  }
})();
const nearbyZoneCooldownMap = new Map();
let lastNearbyZoneAlert = null;
const QUICK_INTRO_DISMISSED_KEY = 'osaka-trip-mate-quick-intro-dismissed-v1';
let quickIntroDismissed = (() => {
  try {
    const store = getSafeBrowserStorage(typeof window !== 'undefined' ? window : null);
    return store ? store.getItem(QUICK_INTRO_DISMISSED_KEY) === '1' : false;
  } catch {
    return false;
  }
})();
let quickIntroStep = 0;
const SPOTLIGHT_GUIDE_DONE_KEY = 'osaka-trip-mate:spotlight-guide-done-v1';
let spotlightGuideDone = (() => {
  try {
    const store = getSafeBrowserStorage(typeof window !== 'undefined' ? window : null);
    return store ? store.getItem(SPOTLIGHT_GUIDE_DONE_KEY) === '1' : false;
  } catch {
    return false;
  }
})();
let spotlightGuideActive = false;
let spotlightGuideStep = 0;
let spotlightGuideRepositionTimer = null;
let spotlightGuideRafId = 0;
const SPOTLIGHT_GUIDE_STEPS = Object.freeze([
  {
    id: 'now',
    selector: '.now-card .now-top, .now-card',
    badge: '지금 갈 곳',
    title: '지금 갈 곳을 3초 안에 확인해요',
    desc: '앱을 열면 현재 이동할 장소와 출발 시각, 바로 아래 다음 일정까지 한눈에 보여요.',
  },
  {
    id: 'map',
    selector: '.now-actions a[data-map-link="true"], .now-actions [data-action="copy-address"]',
    badge: '길찾기',
    title: '1탭으로 바로 길찾기하세요',
    desc: '지도 버튼을 누르면 구글맵 길찾기가 열리고, 오프라인일 땐 주소가 자동으로 복사돼요.',
  },
  {
    id: 'rain',
    selector:
      '[data-section-key="simple-rain-head"] [data-action="toggle-rain-mode"], .rainy-mode-toggle-btn[data-action="toggle-rain-mode"], [data-action="toggle-rain-mode"]',
    badge: '우천 토글',
    title: '비 오면 1탭으로 실내 코스로 바꿔요',
    desc: '갑자기 비가 올 때 여기서 우천모드를 켜면 현재 일차에 실내 추천 코스를 바로 담을 수 있어요.',
  },
]);
const OG_PHOTO_FAILED_SESSION_KEY = 'osaka-trip-mate-og-photo-failed-v1';
const OG_PHOTO_FAILED_CACHE_LIMIT = 250;
const ogPhotoMemoryCache = new Map();
const loadedMagazinePhotoUrls = new Set();
function markMagazinePhotoLoaded(url) {
  const key = normalizeOgPhotoKey(url);
  if (!key || key.startsWith('data:')) return;
  if (loadedMagazinePhotoUrls.size >= 240 && !loadedMagazinePhotoUrls.has(key)) {
    const oldest = loadedMagazinePhotoUrls.values().next().value;
    if (oldest) loadedMagazinePhotoUrls.delete(oldest);
  }
  loadedMagazinePhotoUrls.add(key);
}
function isMagazinePhotoLoaded(url) {
  const key = normalizeOgPhotoKey(url);
  return Boolean(key && loadedMagazinePhotoUrls.has(key));
}
const ogPhotoInFlight = new Set();
let placePhotoEndpointUnavailable = false;
const PWA_INSTALL_DISMISSED_KEY = 'osaka-trip-mate:pwa-install-dismissed-v1';
let deferredPwaInstallPrompt = null;
let pwaInstallBannerDismissed = (() => {
  try {
    return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(PWA_INSTALL_DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
})();

function isPwaStandaloneMode() {
  return (
    typeof window !== 'undefined' &&
    (Boolean(window.matchMedia?.('(display-mode: standalone)')?.matches) || window.navigator?.standalone === true)
  );
}

let pwaInstalledNow = isPwaStandaloneMode();

function isIosSafariBrowser() {
  if (typeof navigator === 'undefined') return false;
  const ua = String(navigator.userAgent || '');
  const isIos =
    /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && Number(navigator.maxTouchPoints || 0) > 1);
  return isIos && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|KAKAOTALK/i.test(ua);
}

function renderPwaInstallBarHtml() {
  if (!deferredPwaInstallPrompt || pwaInstalledNow || pwaInstallBannerDismissed) return '';
  return `
    <section class="pwa-install-bar" data-section-key="pwa-install-bar" aria-label="홈 화면에 앱 설치">
      <span class="small"><strong>📲 홈 화면에 앱으로 설치</strong></span>
      <div class="pwa-install-bar-actions">
        <button type="button" class="btn btn-sm btn-primary" data-action="trigger-pwa-install">앱 설치</button>
        <button type="button" class="btn btn-sm btn-ghost" data-action="dismiss-pwa-install-bar" aria-label="설치 안내 닫기">✕</button>
      </div>
    </section>
  `;
}

function renderPwaInstallCardHtml() {
  const hint = pwaInstalledNow
    ? '홈 화면 앱으로 실행 중입니다. 오프라인에서도 일정과 입국 QR을 바로 열 수 있습니다.'
    : deferredPwaInstallPrompt
      ? '홈 화면에 아이콘을 추가하면 주소창 없이 앱처럼 바로 열고 오프라인에서도 빠르게 실행됩니다.'
      : inAppBrowserInfo?.isKakaoTalk
        ? '카카오톡 안에서는 앱 설치가 제한됩니다. 오른쪽 아래 메뉴에서 외부 브라우저(Chrome·Safari)로 열어 주세요.'
        : isIosSafariBrowser()
          ? '하단 공유(□↑) 버튼을 누른 뒤 "홈 화면에 추가"를 선택하면 앱처럼 설치됩니다.'
          : '브라우저 오른쪽 위 메뉴(⋮)에서 "홈 화면에 추가" 또는 "앱 설치"를 눌러 설치할 수 있습니다.';

  return `
    <section class="card pwa-install-card" data-section-key="pwa-install-card" aria-label="앱 설치 안내">
      <div class="pwa-install-row">
        <div>
          <h2 class="section-title" style="margin:0;">📲 앱으로 설치</h2>
          <p class="small muted" style="margin:4px 0 0;">${escapeHtml(hint)}</p>
        </div>
        ${
          pwaInstalledNow
            ? '<span class="badge badge-matcha">✅ 설치 완료</span>'
            : '<button type="button" class="btn btn-sm btn-primary" data-action="trigger-pwa-install">📲 앱 설치하기</button>'
        }
      </div>
    </section>
  `;
}

function normalizeOgPhotoKey(url) {
  return typeof url === 'string' ? url.trim() : '';
}

function loadOgPhotoFailedCache() {
  const set = new Set();
  if (typeof window === 'undefined') return set;
  try {
    const raw = window.sessionStorage?.getItem(OG_PHOTO_FAILED_SESSION_KEY);
    if (!raw) return set;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        const key = normalizeOgPhotoKey(item);
        if (key) set.add(key);
        if (set.size >= OG_PHOTO_FAILED_CACHE_LIMIT) break;
      }
    }
  } catch {
    // ignore sessionStorage read/parse failure in restricted WebView
  }
  return set;
}

const ogPhotoFailedCache = loadOgPhotoFailedCache();

function persistOgPhotoFailedCache() {
  if (typeof window === 'undefined') return;
  try {
    const list = Array.from(ogPhotoFailedCache).slice(-OG_PHOTO_FAILED_CACHE_LIMIT);
    window.sessionStorage?.setItem(OG_PHOTO_FAILED_SESSION_KEY, JSON.stringify(list));
  } catch {
    // ignore sessionStorage quota/security failure
  }
}

function isOgPhotoFailed(url) {
  const key = normalizeOgPhotoKey(url);
  return Boolean(key && ogPhotoFailedCache.has(key));
}

function markOgPhotoFailed(url) {
  const key = normalizeOgPhotoKey(url);
  if (!key) return;
  ogPhotoMemoryCache.delete(key);
  if (ogPhotoFailedCache.has(key)) return;
  if (ogPhotoFailedCache.size >= OG_PHOTO_FAILED_CACHE_LIMIT) {
    const oldest = ogPhotoFailedCache.values().next().value;
    if (oldest) ogPhotoFailedCache.delete(oldest);
  }
  ogPhotoFailedCache.add(key);
  persistOgPhotoFailedCache();
}
let nearbyRecoUiState = {
  anchor: null,
  kind: 'all',
  foodCategory: 'all',
  query: '',
  sortBy: null,
  spotId: null,
  zone: null,
};
const NEARBY_PAGE_SIZE = 60;
let nearbyVisibleLimit = NEARBY_PAGE_SIZE;
let nearbyVisibleKey = '';
const flightCostDrafts = {
  'flight-cost': { scope: 'total' },
  'basic-info-sheet': { scope: 'total' },
  'quick-onboarding': { scope: 'total' },
  'integrated-settings': { scope: 'total' },
  'budget-settings': { scope: 'total' },
};
let activeSyncRoomCode = '';
const LIVE_SYNC_ENDPOINT = 'https://osaka-2n3d-trip-mate.cookai.workers.dev/api/trip-sync';
let activeSyncEndpoint = '/api/trip-sync';
let tripSyncClient = null;
const offlineSyncQueue = createOfflineSyncQueue({ storage: safeLocalStorage });
let offlineQueueRetryTimer = null;
let syncSessionSeq = 0;
let offlineQueueFlushingSessionSeq = 0;
let manualSyncInFlight = false;
let syncUiState = {
  roomCode: '',
  status: 'off',
  rev: 0,
  updatedAt: null,
  message: '',
  hasPending: false,
};

function clearOfflineQueueRetryTimer() {
  if (offlineQueueRetryTimer) {
    clearTimeout(offlineQueueRetryTimer);
    offlineQueueRetryTimer = null;
  }
}

async function flushOfflineQueueToSyncRoom({ showFeedback = false, retryAttempt = 0, manual = false } = {}) {
  const sessionSeq = syncSessionSeq;
  const targetRoom = activeSyncRoomCode;
  const targetClient = tripSyncClient;
  if (!targetRoom || !targetClient || isOffline || offlineQueueFlushingSessionSeq === sessionSeq) {
    return { ok: false, reason: isOffline ? 'offline' : 'skip' };
  }
  if (!manual && syncUiState?.autoRetryPaused) {
    return { ok: false, reason: 'retry-paused' };
  }
  if (manual && syncUiState?.autoRetryPaused) {
    syncUiState = { ...syncUiState, autoRetryPaused: false };
  }
  const pendingCount = offlineSyncQueue.getPendingCount(targetRoom);
  if (pendingCount <= 0) {
    clearOfflineQueueRetryTimer();
    return { ok: true, flushedCount: 0, pendingCount: 0 };
  }
  offlineQueueFlushingSessionSeq = sessionSeq;
  let res = null;
  try {
    res = await offlineSyncQueue.flush({
      roomCode: targetRoom,
      syncClient: targetClient,
      tripData: TRIP_DATA,
      getOnline: () => !isOffline,
      maxRetries: 1,
      retryDelayMs: 0,
    });
  } finally {
    if (offlineQueueFlushingSessionSeq === sessionSeq) {
      offlineQueueFlushingSessionSeq = 0;
    }
  }
  if (sessionSeq !== syncSessionSeq || activeSyncRoomCode !== targetRoom || tripSyncClient !== targetClient) {
    return { ok: false, reason: 'stale-room' };
  }
  renderProfileBar();
  if (res?.ok && res.flushedCount > 0) {
    clearOfflineQueueRetryTimer();
    syncUiState = { ...syncUiState, autoRetryPaused: false };
    if (showFeedback) {
      showToast(
        `🔄 오프라인 대기 변경 ${res.flushedCount}건을 동행 방에 자동 반영했습니다.${res.mergedConflict ? ' (충돌 병합)' : ''}`,
      );
    }
    return res;
  }
  if (
    res?.reason === 'unsupported' ||
    res?.reason === 'retry-paused' ||
    (Number(res?.status) >= 400 && Number(res?.status) < 500)
  ) {
    clearOfflineQueueRetryTimer();
    return res;
  }
  const remaining = offlineSyncQueue.getPendingCount(targetRoom);
  if (remaining > 0 && !isOffline && typeof window !== 'undefined') {
    if (retryAttempt < 2) {
      const delays = [3000, 8000];
      clearOfflineQueueRetryTimer();
      offlineQueueRetryTimer = setTimeout(() => {
        offlineQueueRetryTimer = null;
        if (sessionSeq !== syncSessionSeq || activeSyncRoomCode !== targetRoom || tripSyncClient !== targetClient) {
          return;
        }
        flushOfflineQueueToSyncRoom({ showFeedback: true, retryAttempt: retryAttempt + 1 });
      }, delays[retryAttempt] || 8000);
    } else {
      clearOfflineQueueRetryTimer();
      const pausedMsg = '서버 오류·지연으로 자동 재시도를 멈췄습니다. 잠시 후 동기화 버튼을 눌러 주세요.';
      syncUiState = {
        ...syncUiState,
        status: 'error',
        autoRetryPaused: true,
        message: pausedMsg,
      };
      renderProfileBar();
      if (showFeedback) {
        showToast(pausedMsg, { tone: 'error' });
      }
    }
  }
  return res || { ok: false, pendingCount: remaining };
}

if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => {
    if (event && event.target && event.target !== window && !event.error && !event.message) {
      return;
    }
    const candidate = event?.error || event?.message;
    if (isIgnorableBrowserError(candidate) || isIgnorableBrowserError(event?.filename || '')) {
      return;
    }
    renderFatalErrorFallback(candidate, { source: 'window-error' });
  });

  window.addEventListener('unhandledrejection', (event) => {
    if (isIgnorableBrowserError(event?.reason)) {
      return;
    }
    if (typeof event?.preventDefault === 'function') {
      event.preventDefault();
    }
    renderFatalErrorFallback(event?.reason, { source: 'unhandledrejection' });
  });
}

const profileStore = createProfileStorageManager(safeLocalStorage);
const bookingDraftStore = createBookingFormDraftStore(safeLocalStorage);
const dirtyDraftFormKeys = new Set();
try {
  const initialLoadResult = profileStore.loadActiveState(TRIP_DATA);
  state = initialLoadResult.state;
  profileState = {
    activeProfileId: initialLoadResult.profileId,
    profiles: initialLoadResult.profiles,
  };
  if (bookingDraftStore.hasDraft(initialLoadResult.profileId, 'booking-secrets')) {
    showSecretEditForm = true;
  }
  storageHealth = {
    status:
      initialLoadResult.status === 'corrupted' || initialLoadResult.status === 'unavailable'
        ? initialLoadResult.status
        : 'ok',
    message: initialLoadResult.message || '',
    bannerDismissed: false,
  };
} catch (err) {
  bootLoadError = err;
  state = createInitialState(TRIP_DATA);
  storageHealth = {
    status: 'unavailable',
    message: '초기 데이터 로드 중 오류가 발생했습니다.',
    bannerDismissed: false,
  };
}

try {
  const urlRoom =
    typeof window !== 'undefined' ? parseSyncRoomQueryParam(window.location.search || '') : '';
  const storedRoom = safeLocalStorage ? sanitizeSyncRoomCode(safeLocalStorage.getItem(SYNC_ROOM_STORAGE_KEY) || '') : '';
  activeSyncRoomCode = urlRoom || storedRoom;

  const urlEndpoint =
    typeof window !== 'undefined' ? parseSyncEndpointQueryParam(window.location.search || '') : '';
  const storedEndpoint = safeLocalStorage
    ? sanitizeSyncEndpointUrl(safeLocalStorage.getItem(SYNC_ENDPOINT_STORAGE_KEY) || '')
    : '';
  // GitHub Pages·파일로 열면 같은 출처에 API가 없으므로 라이브 Cloudflare Worker로 연결한다.
  const isStaticOnlyHost =
    typeof window !== 'undefined' &&
    (window.location.protocol === 'file:' || /\.github\.io$/i.test(window.location.hostname || ''));
  const defaultEndpoint = isStaticOnlyHost ? LIVE_SYNC_ENDPOINT : '/api/trip-sync';
  activeSyncEndpoint = urlEndpoint || storedEndpoint || defaultEndpoint;
  if (urlEndpoint && safeLocalStorage) {
    safeLocalStorage.setItem(SYNC_ENDPOINT_STORAGE_KEY, urlEndpoint);
  }
} catch {
  activeSyncRoomCode = '';
  activeSyncEndpoint = '/api/trip-sync';
}
syncUiState = {
  roomCode: activeSyncRoomCode,
  status: activeSyncRoomCode ? 'idle' : 'off',
  rev: 0,
  updatedAt: null,
  message: '',
  hasPending: false,
};

const appShellEl = document.querySelector('.app-shell');
const appHeaderEl = document.getElementById('app-header') || document.querySelector('.app-header');
const mainEl = document.getElementById('app-main');
const headerEyebrowEl = document.getElementById('header-eyebrow');
const headerChipsEl = document.getElementById('header-chips');
const profileBarEl = document.getElementById('profile-bar');
const basicInfoSheetEl = document.getElementById('basic-info-sheet');
const basicInfoSheetBodyEl = document.getElementById('basic-info-sheet-body');
const summaryCardSheetEl = document.getElementById('summary-card-sheet');
const summaryCardSheetBodyEl = document.getElementById('summary-card-sheet-body');
const yenHelperSheetEl = document.getElementById('yen-helper-sheet');
const yenHelperSheetBodyEl = document.getElementById('yen-helper-sheet-body');
const taxFreeCalcSheetEl = document.getElementById('taxfree-calc-sheet');
const taxFreeCalcSheetBodyEl = document.getElementById('taxfree-calc-sheet-body');
const amenityFinderSheetEl = document.getElementById('amenity-finder-sheet');
const amenityFinderSheetBodyEl = document.getElementById('amenity-finder-sheet-body');
const photoDiarySheetEl = document.getElementById('photo-diary-sheet');
const photoDiarySheetBodyEl = document.getElementById('photo-diary-sheet-body');
const foodCompareSheetEl = document.getElementById('food-compare-sheet');
const foodCompareSheetBodyEl = document.getElementById('food-compare-sheet-body');
const commandPaletteModalEl = document.getElementById('command-palette-modal');
const commandPaletteInputEl = document.getElementById('command-palette-input');
const commandPaletteBodyEl = document.getElementById('command-palette-body');
const menuScanSheetEl = document.getElementById('menu-scan-sheet');
const menuScanSheetBodyEl = document.getElementById('menu-scan-sheet-body');
const planBSheetEl = document.getElementById('planb-sheet');
const planBSheetBodyEl = document.getElementById('planb-sheet-body');
const planBSheetEyebrowEl = document.getElementById('planb-sheet-eyebrow');
const planBSheetTitleEl = document.getElementById('planb-sheet-title');
const resetModalEl = document.getElementById('reset-confirm-modal');
const resetModalTitleEl = document.getElementById('reset-modal-title');
const resetModalBodyEl = document.getElementById('reset-modal-body');
const imageViewerModalEl = document.getElementById('image-viewer-modal');
const imageViewerTitleEl = document.getElementById('image-viewer-title');
const imageViewerMetaEl = document.getElementById('image-viewer-meta');
const imageViewerStageEl = document.getElementById('image-viewer-stage');
const imageViewerZoomBtnEl = document.getElementById('image-viewer-zoom-btn');
const arrivalModalEl = document.getElementById('arrival-confirm-modal');
const arrivalModalTitleEl = document.getElementById('arrival-modal-title');
const arrivalModalBodyEl = document.getElementById('arrival-modal-body');
const vjwModalEl = document.getElementById('vjw-qr-modal');
const vjwModalBodyEl = document.getElementById('vjw-modal-body');
const toastEl = document.getElementById('toast');

function getTabFromHash() {
  if (typeof window === 'undefined') return null;
  const raw = window.location.hash.replace(/^#/, '').trim();
  return VALID_HASH_TABS.has(raw) ? raw : null;
}

function getDayQueryNumber(dayId) {
  const days = getActiveTripData()?.days || [];
  const idx = days.findIndex((d) => d.id === dayId);
  return String(idx >= 0 ? idx + 1 : 1);
}

function buildAppRelativeUrl(tabId, dayId = state.activeDayId) {
  const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  params.set('day', getDayQueryNumber(dayId));
  if (activeSyncRoomCode) {
    params.set('room', activeSyncRoomCode);
  } else {
    params.delete('room');
  }
  if (activeSyncEndpoint && activeSyncEndpoint !== '/api/trip-sync') {
    params.set('syncApi', activeSyncEndpoint);
  }
  params.delete('arrivalSpot');
  params.delete('arrivalDay');
  params.delete('arrivalAction');
  params.delete('nearbyZone');
  params.delete('nearbyItem');
  params.delete('nearbyType');
  const basePath = typeof window !== 'undefined' ? window.location.pathname : '/';
  return `${basePath}?${params.toString()}#${tabId}`;
}

function syncHashToTab(tabId, dayId = state.activeDayId) {
  if (typeof window === 'undefined' || window.location.protocol === 'file:') return;
  if (!VALID_HASH_TABS.has(tabId)) return;
  const nextUrl = buildAppRelativeUrl(tabId, dayId);
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (currentUrl !== nextUrl) {
    try {
      window.history.replaceState(window.history.state ?? null, '', nextUrl);
    } catch {
      // ignore history restriction
    }
  }
}

function getActiveTripData() {
  return resolveEffectiveTripData(getTripDataForPreset(state.coursePreset), state);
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

function showActionCheckPop(actionType, label) {
  if (!label || typeof document === 'undefined' || !document.body) return;
  let popEl = document.getElementById('action-check-pop');
  if (!popEl) {
    popEl = document.createElement('div');
    popEl.id = 'action-check-pop';
    popEl.setAttribute('aria-hidden', 'true');
    document.body.appendChild(popEl);
  }
  if (actionCheckPopTimer) {
    clearTimeout(actionCheckPopTimer);
    actionCheckPopTimer = null;
  }
  popEl.className = `action-check-pop is-${actionType || 'complete'}`;
  popEl.textContent = label;
  void popEl.offsetWidth;
  popEl.classList.add('is-visible');
  actionCheckPopTimer = setTimeout(() => {
    popEl.classList.remove('is-visible');
  }, 560);
}

function triggerUiFeedback(actionType, { spotId = null, label = '', dayId = null } = {}) {
  const fb = triggerActionFeedback(actionType);
  if (!fb.animate) {
    recentFeedbackSpotId = null;
    recentFeedbackType = null;
    recentPastBarPulsedDayId = null;
    return fb;
  }
  recentFeedbackSpotId = spotId || null;
  recentFeedbackType = actionType;
  recentPastBarPulsedDayId = actionType === 'complete' ? dayId || state.activeDayId : null;
  if (label) {
    showActionCheckPop(actionType, label);
  }
  return fb;
}

let overlayHistoryPrevScrollRestoration = null;
let pendingOverlayHistoryScrollY = null;
let pendingOverlayScrollRestoreRafId = null;
let pendingOverlayScrollRestorationTimerId = null;

function cancelPendingOverlayScrollRestore() {
  if (
    pendingOverlayScrollRestoreRafId !== null &&
    typeof window !== 'undefined' &&
    typeof window.cancelAnimationFrame === 'function'
  ) {
    window.cancelAnimationFrame(pendingOverlayScrollRestoreRafId);
  }
  pendingOverlayScrollRestoreRafId = null;
  if (pendingOverlayScrollRestorationTimerId !== null) {
    clearTimeout(pendingOverlayScrollRestorationTimerId);
    pendingOverlayScrollRestorationTimerId = null;
  }
}

function scheduleRestoreOverlayHistoryScrollRestoration() {
  if (
    typeof window === 'undefined' ||
    !window.history ||
    !('scrollRestoration' in window.history) ||
    overlayHistoryPrevScrollRestoration === null
  ) {
    return;
  }
  if (pendingOverlayScrollRestorationTimerId !== null) {
    clearTimeout(pendingOverlayScrollRestorationTimerId);
    pendingOverlayScrollRestorationTimerId = null;
  }
  pendingOverlayScrollRestorationTimerId = setTimeout(() => {
    pendingOverlayScrollRestorationTimerId = null;
    if (
      !hasOverlayHistoryGuard &&
      !overlayScrollLocked &&
      !hasBlockingOverlayOpen() &&
      overlayHistoryPrevScrollRestoration !== null &&
      typeof window !== 'undefined' &&
      window.history &&
      'scrollRestoration' in window.history
    ) {
      window.history.scrollRestoration = overlayHistoryPrevScrollRestoration;
      overlayHistoryPrevScrollRestoration = null;
    }
  }, 0);
}

function restoreOverlayScrollPosition(rawY) {
  if (typeof window === 'undefined' || typeof window.scrollTo !== 'function') return;
  cancelPendingTabScrollRestore();
  cancelPendingOverlayScrollRestore();
  const applyRestore = () => {
    if (overlayScrollLocked || hasBlockingOverlayOpen()) return;
    const targetY = clampWindowScrollY(rawY);
    window.scrollTo({ top: targetY, behavior: 'auto' });
  };
  applyRestore();
  if (typeof window.requestAnimationFrame === 'function') {
    pendingOverlayScrollRestoreRafId = window.requestAnimationFrame(() => {
      pendingOverlayScrollRestoreRafId = null;
      if (overlayScrollLocked || hasBlockingOverlayOpen()) return;
      const targetY = clampWindowScrollY(rawY);
      if (Math.abs((window.scrollY || window.pageYOffset || 0) - targetY) > 2) {
        window.scrollTo({ top: targetY, behavior: 'auto' });
      }
    });
  }
}

function syncOverlayHistoryGuard({ fromPopstate = false } = {}) {
  syncOverlayScrollLock();
  const nextCount = getOpenOverlayLayerCount({
    imageViewerSlot,
    vjwModalOpen,
    pendingArrivalSpot,
    activePhraseId: activePhraseId || (activeCustomOverlay ? 'custom-translate' : null),
    pendingResetScope,
    commandPaletteOpen,
    summaryCardSheetOpen,
    yenHelperSheetOpen,
    taxFreeCalcSheetOpen,
    amenityFinderSheetOpen,
    photoDiarySheetOpen,
    foodCompareSheetOpen,
    menuScanSheetOpen,
    basicInfoSheetOpen,
    planBSheetSpotId,
    openSpotDetailsCount: openSpotDetails.size,
  });
  const transition = computeOverlayHistoryTransition({
    prevOpenCount: lastOverlayOpenCount,
    nextOpenCount: nextCount,
    hasHistoryGuard: hasOverlayHistoryGuard,
    fromPopstate,
  });
  lastOverlayOpenCount = nextCount;
  hasOverlayHistoryGuard = transition.nextHasGuard;

  if (typeof window === 'undefined' || window.location?.protocol === 'file:' || !window.history) {
    return;
  }

  if (transition.action === 'push' && typeof window.history.pushState === 'function') {
    try {
      if (pendingOverlayScrollRestorationTimerId !== null) {
        clearTimeout(pendingOverlayScrollRestorationTimerId);
        pendingOverlayScrollRestorationTimerId = null;
      }
      if ('scrollRestoration' in window.history && overlayHistoryPrevScrollRestoration === null) {
        overlayHistoryPrevScrollRestoration = window.history.scrollRestoration;
        window.history.scrollRestoration = 'manual';
      }
      const baseState =
        window.history.state && typeof window.history.state === 'object' ? window.history.state : {};
      const nextHistoryState = { ...baseState, [OVERLAY_HISTORY_STATE_KEY]: true };
      window.history.pushState(nextHistoryState, '', window.location.href);
    } catch {
      hasOverlayHistoryGuard = false;
    }
  } else if (transition.action === 'back' && typeof window.history.back === 'function') {
    try {
      pendingOverlayHistoryScrollY = !overlayScrollLocked ? getEffectiveWindowScrollY() : null;
      ignoreNextOverlayPopstate = true;
      window.history.back();
    } catch {
      ignoreNextOverlayPopstate = false;
      pendingOverlayHistoryScrollY = null;
    }
  } else if (
    !hasOverlayHistoryGuard &&
    overlayHistoryPrevScrollRestoration !== null &&
    'scrollRestoration' in window.history
  ) {
    scheduleRestoreOverlayHistoryScrollRestoration();
  }
}

function isErrorToastMessage(message) {
  const text = String(message || '').trim();
  if (!text) return false;
  return /(실패|오류|못했습니다|지원하지 않|입력해 주세요|초과되었습니다|거부되어|1엔 이상|이미지 파일만|최대 \d+장까지|찾지 못했습니다|준비하지 못했습니다|정보가 없습니다|문구가 없습니다|항목이 아직 없습니다)/.test(
    text,
  );
}

function showToast(message, { undoable = false, tone = 'auto' } = {}) {
  if (!toastEl) return;
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
  if (toastClearTimer) {
    clearTimeout(toastClearTimer);
    toastClearTimer = null;
  }

  const resolvedTone = tone === 'error' || (tone === 'auto' && isErrorToastMessage(message)) ? 'error' : 'status';
  const isError = resolvedTone === 'error';

  toastEl.setAttribute('role', isError ? 'alert' : 'status');
  toastEl.setAttribute('aria-live', isError ? 'assertive' : 'polite');
  toastEl.setAttribute('aria-atomic', 'true');
  toastEl.dataset.toastTone = resolvedTone;
  toastEl.classList.toggle('is-error', isError);
  toastEl.textContent = '';
  void toastEl.offsetWidth;

  const scheduleToastHide = (durationMs) => {
    toastTimer = setTimeout(() => {
      toastTimer = null;
      toastEl.classList.remove('visible', 'has-action', 'is-error');
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      toastEl.setAttribute('aria-atomic', 'true');
      toastEl.dataset.toastTone = 'status';
      toastClearTimer = setTimeout(() => {
        toastClearTimer = null;
        if (!toastEl.classList.contains('visible')) {
          toastEl.textContent = '';
        }
      }, 220);
    }, durationMs);
  };

  if (undoable && lastUndoSnapshot) {
    toastEl.innerHTML = `<span>${escapeHtml(message)}</span><button type="button" class="toast-undo-btn" data-action="undo-last-action">되돌리기</button>`;
    toastEl.classList.add('has-action', 'visible');
    scheduleToastHide(4500);
    return;
  }
  toastEl.classList.remove('has-action');
  toastEl.textContent = message;
  toastEl.classList.add('visible');
  scheduleToastHide(isError ? 3200 : 2200);
}

function setDragScrollLock(locked) {
  if (typeof document === 'undefined') return;
  const flag = Boolean(locked);
  document.documentElement?.classList?.toggle('is-drag-scroll-locked', flag);
  document.body?.classList?.toggle('is-drag-scroll-locked', flag);
}

let overlayScrollLocked = false;
let overlayLockedScrollY = 0;
let manualCopyModalOpen = false;
let manualCopyModalCleanup = null;
let rowMenuEl = null;
let rowMenuOpenerRowEl = null;
let rowMenuClosingForAction = false;

function hasBlockingOverlayOpen() {
  return Boolean(
    rowMenuEl?.open ||
    imageViewerSlot ||
    vjwModalOpen ||
    pendingArrivalSpot ||
    activePhraseId ||
    activeCustomOverlay ||
    pendingResetScope ||
    commandPaletteOpen ||
    summaryCardSheetOpen ||
    yenHelperSheetOpen ||
    taxFreeCalcSheetOpen ||
    amenityFinderSheetOpen ||
    photoDiarySheetOpen ||
    foodCompareSheetOpen ||
    menuScanSheetOpen ||
    basicInfoSheetOpen ||
    planBSheetSpotId ||
    manualCopyModalOpen,
  );
}

function getEffectiveWindowScrollY() {
  if (overlayScrollLocked) return overlayLockedScrollY;
  if (typeof window === 'undefined') return 0;
  return Math.max(0, Math.round(window.scrollY || window.pageYOffset || 0));
}

function setElementBackgroundInert(el, isInert, { markStacked = false } = {}) {
  if (!el || typeof el.setAttribute !== 'function') return;
  if (isInert) {
    if (
      typeof document !== 'undefined' &&
      document.activeElement &&
      typeof el.contains === 'function' &&
      el.contains(document.activeElement) &&
      typeof document.activeElement.blur === 'function'
    ) {
      try {
        document.activeElement.blur();
      } catch {
        // ignore blur failure
      }
    }
    el.inert = true;
    el.setAttribute('inert', '');
    el.setAttribute('aria-hidden', 'true');
    if (markStacked) {
      el.setAttribute('data-overlay-stacked-inert', 'true');
    }
    return;
  }
  el.inert = false;
  el.removeAttribute('inert');
  if (markStacked) {
    el.removeAttribute('data-overlay-stacked-inert');
    if (el.tagName === 'DIALOG') {
      el.removeAttribute('aria-hidden');
    } else {
      el.setAttribute('aria-hidden', 'false');
    }
  } else {
    el.removeAttribute('aria-hidden');
  }
}

function syncOverlayBackgroundInert() {
  if (typeof document === 'undefined') return;
  const shellEl = appShellEl || document.querySelector('.app-shell');
  const phraseOverlayEl = document.getElementById('phrase-overlay');
  const manualCopyEl = document.getElementById('manual-copy-fallback-modal');
  const knownOverlays = [
    rowMenuEl,
    manualCopyEl,
    imageViewerModalEl,
    vjwModalEl,
    arrivalModalEl,
    phraseOverlayEl,
    resetModalEl,
    commandPaletteModalEl,
    summaryCardSheetEl,
    yenHelperSheetEl,
    taxFreeCalcSheetEl,
    amenityFinderSheetEl,
    photoDiarySheetEl,
    foodCompareSheetEl,
    menuScanSheetEl,
    basicInfoSheetEl,
    planBSheetEl,
  ];
  const openOverlays = [
    rowMenuEl?.open ? rowMenuEl : null,
    manualCopyModalOpen ? manualCopyEl : null,
    imageViewerSlot ? imageViewerModalEl : null,
    vjwModalOpen ? vjwModalEl : null,
    pendingArrivalSpot ? arrivalModalEl : null,
    activePhraseId || activeCustomOverlay ? phraseOverlayEl : null,
    pendingResetScope ? resetModalEl : null,
    commandPaletteOpen ? commandPaletteModalEl : null,
    summaryCardSheetOpen ? summaryCardSheetEl : null,
    yenHelperSheetOpen ? yenHelperSheetEl : null,
    taxFreeCalcSheetOpen ? taxFreeCalcSheetEl : null,
    amenityFinderSheetOpen ? amenityFinderSheetEl : null,
    photoDiarySheetOpen ? photoDiarySheetEl : null,
    foodCompareSheetOpen ? foodCompareSheetEl : null,
    menuScanSheetOpen ? menuScanSheetEl : null,
    basicInfoSheetOpen ? basicInfoSheetEl : null,
    planBSheetSpotId ? planBSheetEl : null,
  ].filter(
    (el) => Boolean(el && el.isConnected && !el.classList.contains('hidden') && (el.tagName !== 'DIALOG' || el.open)),
  );

  const topOverlay = openOverlays[0] || null;
  const shouldHideBackground = hasBlockingOverlayOpen() || Boolean(topOverlay);
  if (shellEl) {
    setElementBackgroundInert(shellEl, shouldHideBackground, { markStacked: false });
  }

  const openSet = new Set(openOverlays);
  const visited = new Set();
  for (const overlayEl of knownOverlays) {
    if (!overlayEl || visited.has(overlayEl)) continue;
    visited.add(overlayEl);
    if (!openSet.has(overlayEl)) {
      overlayEl.inert = false;
      overlayEl.removeAttribute('inert');
      overlayEl.removeAttribute('data-overlay-stacked-inert');
      continue;
    }
    setElementBackgroundInert(overlayEl, overlayEl !== topOverlay, { markStacked: true });
  }
}

function syncOverlayScrollLock() {
  if (typeof document === 'undefined' || !document.body || !document.documentElement) return;
  const shouldLock = hasBlockingOverlayOpen();
  if (shouldLock && !overlayScrollLocked) {
    cancelPendingOverlayScrollRestore();
    overlayLockedScrollY = Math.max(
      0,
      Math.round((typeof window !== 'undefined' && (window.scrollY || window.pageYOffset)) || 0),
    );
    overlayScrollLocked = true;
    document.documentElement.classList.add('is-overlay-scroll-locked');
    document.body.classList.add('is-overlay-scroll-locked');
    document.body.style.top = overlayLockedScrollY > 0 ? `-${overlayLockedScrollY}px` : '0px';
  } else if (!shouldLock && overlayScrollLocked) {
    const restoreY = overlayLockedScrollY;
    overlayScrollLocked = false;
    overlayLockedScrollY = 0;
    document.documentElement.classList.remove('is-overlay-scroll-locked');
    document.body.classList.remove('is-overlay-scroll-locked');
    document.body.style.top = '';
    restoreOverlayScrollPosition(restoreY);
  }
  syncOverlayBackgroundInert();
}

function saveRoomCodeToBrowser(roomCode) {
  if (!safeLocalStorage) return;
  const cleanRoom = sanitizeSyncRoomCode(roomCode);
  try {
    if (cleanRoom) {
      safeLocalStorage.setItem(SYNC_ROOM_STORAGE_KEY, cleanRoom);
    } else {
      safeLocalStorage.removeItem(SYNC_ROOM_STORAGE_KEY);
    }
  } catch {
    // ignore storage quota/security failure
  }
}

function applyRemoteSyncedState(remote, { isInitialConnect = false } = {}) {
  if (!remote || !remote.state) return { applied: false, protectedLocal: false };
  const prevAttachments = state?.bookingAttachments || {};
  const protectedLocal = Boolean(
    isInitialConnect && shouldProtectLocalBookingsFromEmptyRemote(state, remote.state, { isInitialConnect: true }),
  );
  const merged = mergeRemoteSyncState(state, remote.state, TRIP_DATA, {
    preserveLocalBookingsIfRemoteEmpty: protectedLocal,
  });
  if (!protectedLocal && !hasSharedSyncChanges(state, merged, TRIP_DATA)) {
    return { applied: false, protectedLocal: false };
  }
  state = merged;
  lastUndoSnapshot = null;
  const activeProfileId = profileState?.activeProfileId || DEFAULT_PROFILE_ID;
  const prevFlights = Array.isArray(prevAttachments.flight) ? prevAttachments.flight : prevAttachments.flight ? [prevAttachments.flight] : [];
  const nextFlights = getFlightAttachments(state);
  const nextById = new Map(nextFlights.map((item) => [item.id, item]));
  let flightChanged = prevFlights.length !== nextFlights.length;
  for (const prevItem of prevFlights) {
    const nextItem = prevItem?.id ? nextById.get(prevItem.id) : null;
    const itemChanged =
      !nextItem ||
      prevItem.updatedAt !== nextItem.updatedAt ||
      prevItem.fileName !== nextItem.fileName ||
      prevItem.sizeBytes !== nextItem.sizeBytes ||
      prevItem.dataUrl !== nextItem.dataUrl;
    if (itemChanged) {
      flightChanged = true;
      if (prevItem?.id) {
        clearFlightAttachmentPreviewMemory(prevItem.id);
        attachmentStore.remove(activeProfileId, toFlightStorageSlot(prevItem.id)).catch(() => {});
      }
      attachmentStore.remove(activeProfileId, 'flight').catch(() => {});
      if (imageViewerSlot === 'flight' && imageViewerAttachmentId === prevItem?.id) {
        imageViewerAttachmentId = nextFlights[0]?.id || null;
        if (!imageViewerAttachmentId) imageViewerSlot = null;
      }
    }
  }
  if (flightChanged) {
    clearAttachmentPreviewMemory('flight');
    if (nextFlights.length === 0) {
      attachmentStore.remove(activeProfileId, 'flight').catch(() => {});
      if (imageViewerSlot === 'flight') {
        imageViewerSlot = null;
        imageViewerAttachmentId = null;
      }
    }
  }
  for (const slot of ['accommodation', 'clinic']) {
    const prevMeta = prevAttachments[slot] || null;
    const nextMeta = state?.bookingAttachments?.[slot] || null;
    const changed =
      Boolean(prevMeta) !== Boolean(nextMeta) ||
      (prevMeta &&
        nextMeta &&
        (prevMeta.updatedAt !== nextMeta.updatedAt ||
          prevMeta.fileName !== nextMeta.fileName ||
          prevMeta.sizeBytes !== nextMeta.sizeBytes ||
          prevMeta.dataUrl !== nextMeta.dataUrl));
    if (changed) {
      clearAttachmentPreviewMemory(slot);
      attachmentStore.remove(activeProfileId, slot).catch(() => {});
      if (!nextMeta && imageViewerSlot === slot) {
        imageViewerSlot = null;
      }
    }
  }
  const saveResult = profileStore.saveActiveState(state);
  if (saveResult.profiles) {
    profileState = {
      activeProfileId: saveResult.profileId,
      profiles: saveResult.profiles,
    };
  }
  renderInBackground();
  showToast(
    protectedLocal
      ? '🛡️ 서버 방의 예약 정보가 비어 있어 이 기기의 항공권·예약 정보를 보호하고 동기화 방에 반영했습니다.'
      : '🔄 동행자가 변경한 최신 일정·지출을 반영했습니다.',
  );
  return { applied: true, protectedLocal };
}

function disconnectSyncRoom({ clearUrlAndStorage = true } = {}) {
  syncSessionSeq += 1;
  offlineQueueFlushingSessionSeq = 0;
  manualSyncInFlight = false;
  clearOfflineQueueRetryTimer();
  if (tripSyncClient) {
    tripSyncClient.destroy();
    tripSyncClient = null;
  }
  if (clearUrlAndStorage) {
    if (activeSyncRoomCode) {
      offlineSyncQueue.clear(activeSyncRoomCode);
    }
    activeSyncRoomCode = '';
    saveRoomCodeToBrowser('');
    syncUiState = {
      roomCode: '',
      status: 'off',
      rev: 0,
      updatedAt: null,
      message: '',
      hasPending: false,
    };
    if (typeof window !== 'undefined') {
      syncHashToTab(state.activeTab, state.activeDayId);
    }
    render();
  }
}

function connectSyncRoom(roomCode, { pushInitialIfEmpty = false } = {}) {
  const cleanRoom = sanitizeSyncRoomCode(roomCode);
  if (!cleanRoom) return false;
  const prevRoom = activeSyncRoomCode;
  syncSessionSeq += 1;
  const sessionSeq = syncSessionSeq;
  offlineQueueFlushingSessionSeq = 0;
  manualSyncInFlight = false;
  clearOfflineQueueRetryTimer();
  if (tripSyncClient) {
    tripSyncClient.destroy();
    tripSyncClient = null;
  }
  if (prevRoom && prevRoom !== cleanRoom) {
    offlineSyncQueue.clear(prevRoom);
  }
  activeSyncRoomCode = cleanRoom;
  saveRoomCodeToBrowser(cleanRoom);
  if (typeof window !== 'undefined') {
    syncHashToTab(state.activeTab, state.activeDayId);
  }
  let isInitialConnectSync = true;
  let needsPushAfterProtectedConnect = false;
  const client = createTripSyncClient({
    roomCode: cleanRoom,
    endpoint: activeSyncEndpoint,
    onRemoteState(remote) {
      if (tripSyncClient !== client || syncSessionSeq !== sessionSeq || activeSyncRoomCode !== cleanRoom) return;
      const res = applyRemoteSyncedState(remote, { isInitialConnect: isInitialConnectSync });
      if (res?.protectedLocal) {
        needsPushAfterProtectedConnect = true;
      }
    },
    onStatusChange(snapshot) {
      if (tripSyncClient !== client || syncSessionSeq !== sessionSeq || activeSyncRoomCode !== cleanRoom) return;
      syncUiState = snapshot;
      renderProfileBar();
    },
  });
  tripSyncClient = client;
  syncUiState = client.getStatusSnapshot();
  renderProfileBar();

  client
    .pull()
    .then(async (pullRes) => {
      if (tripSyncClient !== client || syncSessionSeq !== sessionSeq || activeSyncRoomCode !== cleanRoom) return;
      if (needsPushAfterProtectedConnect) {
        needsPushAfterProtectedConnect = false;
        await client.push(state, TRIP_DATA);
        return;
      }
      if (offlineSyncQueue.getPendingCount(cleanRoom) > 0 && !isOffline) {
        await flushOfflineQueueToSyncRoom({ showFeedback: true });
        return;
      }
      if (pullRes?.ok && pullRes.empty && (pushInitialIfEmpty || hasSharedBookingData(state))) {
        await client.push(state, TRIP_DATA);
      }
    })
    .finally(() => {
      isInitialConnectSync = false;
    });
  return true;
}

function buildSyncShareUrl(roomCode = activeSyncRoomCode) {
  const cleanRoom = sanitizeSyncRoomCode(roomCode);
  const dayNum = getDayQueryNumber(state.activeDayId);
  const endpointSuffix =
    activeSyncEndpoint && activeSyncEndpoint !== '/api/trip-sync'
      ? `&syncApi=${encodeURIComponent(activeSyncEndpoint)}`
      : '';
  if (typeof window === 'undefined' || window.location.protocol === 'file:') {
    const base = 'https://bbororo52.github.io/osaka-2n3d-trip-mate/';
    return cleanRoom ? `${base}?day=${dayNum}&room=${encodeURIComponent(cleanRoom)}${endpointSuffix}#${state.activeTab}` : `${base}?day=${dayNum}#${state.activeTab}`;
  }
  const params = new URLSearchParams(window.location.search);
  params.set('day', dayNum);
  if (cleanRoom) {
    params.set('room', cleanRoom);
  } else {
    params.delete('room');
  }
  if (activeSyncEndpoint && activeSyncEndpoint !== '/api/trip-sync') {
    params.set('syncApi', activeSyncEndpoint);
  }
  return `${window.location.origin}${window.location.pathname}?${params.toString()}#${state.activeTab}`;
}

function getActiveDraftProfileId() {
  return profileState?.activeProfileId || DEFAULT_PROFILE_ID;
}

function getFormDraftKeyForElement(formEl) {
  if (!formEl || !formEl.dataset) return '';
  return resolveBookingFormDraftKey(formEl.dataset.form || '', formEl.dataset.slot || '');
}

function captureBookingFormFields(formEl) {
  const fields = {};
  if (!formEl) return fields;
  for (const el of formEl.querySelectorAll('input[name], select[name], textarea[name]')) {
    const name = el.getAttribute('name') || '';
    if (!name || el.disabled || el.type === 'file' || el.type === 'hidden') continue;
    fields[name] = String(el.value ?? '');
  }
  return fields;
}

function renderFormDraftNoticeHtml(draftKey) {
  if (!draftKey) return '';
  return `
    <div class="form-draft-bar hidden" data-draft-status="${escapeHtml(draftKey)}" role="status" aria-live="polite">
      <span class="small" data-draft-message>💾 자동 임시저장됨 · 새로고침해도 유지</span>
      <button type="button" class="btn btn-sm btn-ghost" data-action="discard-form-draft" data-draft-key="${escapeHtml(draftKey)}">임시저장 비우기</button>
    </div>
  `;
}

function updateFormDraftNoticeEl(formEl, draftKey, { saved = false, restored = false } = {}) {
  if (!formEl || !draftKey) return;
  const bar = formEl.querySelector(`[data-draft-status="${escapeSelectorValue(draftKey)}"]`);
  if (!bar) return;
  if (!saved) {
    bar.classList.add('hidden');
    return;
  }
  const msgEl = bar.querySelector('[data-draft-message]');
  if (msgEl) {
    msgEl.textContent = restored
      ? '💾 입력 중 임시저장 복원됨 · 저장 버튼을 눌러 반영하세요'
      : '💾 자동 임시저장됨 · 새로고침해도 유지';
  }
  bar.classList.remove('hidden');
}

function saveBookingFormDraftFromElement(formEl) {
  const draftKey = getFormDraftKeyForElement(formEl);
  if (!draftKey) return { ok: false, saved: false };
  const res = bookingDraftStore.saveDraft(getActiveDraftProfileId(), draftKey, captureBookingFormFields(formEl));
  updateFormDraftNoticeEl(formEl, draftKey, { saved: res.saved, restored: false });
  return res;
}

function clearBookingFormDrafts(formKeys = [], profileId = getActiveDraftProfileId()) {
  const list = Array.isArray(formKeys) ? formKeys : [formKeys];
  for (const k of list) {
    dirtyDraftFormKeys.delete(k);
  }
  bookingDraftStore.clearDrafts(profileId, list);
}

function isUserActivelyEditingForm() {
  if (basicInfoSheetOpen || dirtyDraftFormKeys.size > 0) return true;
  if (typeof document !== 'undefined') {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      return true;
    }
  }
  return false;
}

function flushVisibleBookingFormDrafts() {
  const scopeEl = typeof document !== 'undefined' ? document : mainEl;
  if (!scopeEl || dirtyDraftFormKeys.size === 0) return;
  for (const formEl of scopeEl.querySelectorAll('form[data-form]')) {
    const draftKey = getFormDraftKeyForElement(formEl);
    if (!draftKey || !dirtyDraftFormKeys.has(draftKey)) continue;
    saveBookingFormDraftFromElement(formEl);
  }
}

function hydrateBookingFormDraftsInDom(rootEl) {
  if (!rootEl) return;
  const profileId = getActiveDraftProfileId();
  for (const formEl of rootEl.querySelectorAll('form[data-form]')) {
    const draftKey = getFormDraftKeyForElement(formEl);
    if (!draftKey) continue;
    const draft = bookingDraftStore.getDraft(profileId, draftKey);
    if (!draft || !draft.fields) continue;
    let restoredAny = false;
    for (const [name, val] of Object.entries(draft.fields)) {
      const targetEl = formEl.elements?.namedItem?.(name);
      if (!targetEl || typeof targetEl.tagName !== 'string') continue;
      if (targetEl.type === 'file' || targetEl.type === 'hidden') continue;
      targetEl.value = String(val ?? '');
      restoredAny = true;
    }
    if (formEl.querySelector('[data-budget-editor]')) {
      syncBudgetEditorFormInputs(formEl);
    }
    if (draftKey === 'flight-cost' || formEl.querySelector('[data-flight-cost-editor]')) {
      syncFlightCostFormInputs(formEl);
    }
    if (restoredAny) {
      let parentDetails = formEl.closest('details');
      while (parentDetails) {
        parentDetails.open = true;
        parentDetails = parentDetails.parentElement?.closest('details') || null;
      }
      const editPanel = formEl.closest('.info-edit-panel.hidden');
      if (editPanel) editPanel.classList.remove('hidden');
      updateFormDraftNoticeEl(formEl, draftKey, { saved: true, restored: true });
    }
  }
}

function commitState(nextState, toastMsg = '', { undoable = false, skipSyncPush = false } = {}) {
  const prevState = state;
  lastUndoSnapshot = undoable ? { prevState } : null;
  state = nextState;
  if (prevState?.activeTab && state?.activeTab && prevState.activeTab !== state.activeTab) {
    stopAllSpeech();
  }
  const saveResult = profileStore.saveActiveState(state);
  if (saveResult.profiles) {
    profileState = {
      activeProfileId: saveResult.profileId,
      profiles: saveResult.profiles,
    };
  }
  if (saveResult.ok) {
    if (storageHealth.status !== 'corrupted') {
      storageHealth = { status: 'ok', message: '', bannerDismissed: false };
    }
  } else {
    storageHealth = {
      status: saveResult.reason,
      message: saveResult.message,
      bannerDismissed: false,
    };
  }
  if (
    !skipSyncPush &&
    activeSyncRoomCode &&
    hasSharedSyncChanges(prevState, state, TRIP_DATA)
  ) {
    const categories = classifyOfflineSyncChanges(prevState, state, TRIP_DATA);
    if (isOffline || !tripSyncClient) {
      offlineSyncQueue.enqueue({
        roomCode: activeSyncRoomCode,
        categories,
        summary: toastMsg || '',
        state,
        tripData: TRIP_DATA,
      });
    } else if (offlineSyncQueue.getPendingCount(activeSyncRoomCode) > 0) {
      offlineSyncQueue.enqueue({
        roomCode: activeSyncRoomCode,
        categories,
        summary: toastMsg || '',
        state,
        tripData: TRIP_DATA,
      });
      flushOfflineQueueToSyncRoom({ showFeedback: true });
    } else {
      tripSyncClient.schedulePush(state, TRIP_DATA);
    }
  }
  render();
  if (toastMsg) showToast(toastMsg, { undoable });
}

function createLocalAttachmentStore() {
  const DB_NAME = 'osaka-trip-mate-attachments-v1';
  const STORE_NAME = 'images';
  const memoryFallback = new Map();
  let dbPromise = null;

  const makeKey = (profileId, slot) => `${profileId || DEFAULT_PROFILE_ID}:${slot}`;

  function openDb() {
    if (typeof indexedDB === 'undefined') {
      return Promise.resolve(null);
    }
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        };
        req.onsuccess = () => {
          const db = req.result;
          db.onclose = () => {
            dbPromise = null;
          };
          db.onversionchange = () => {
            try {
              db.close();
            } catch {
              // ignore close error
            }
            dbPromise = null;
          };
          resolve(db);
        };
        req.onerror = () => {
          dbPromise = null;
          resolve(null);
        };
        req.onblocked = () => {
          dbPromise = null;
          resolve(null);
        };
      } catch {
        dbPromise = null;
        resolve(null);
      }
    });
    return dbPromise;
  }

  return {
    async get(profileId, slot) {
      const key = makeKey(profileId, slot);
      const db = await openDb();
      if (!db) {
        return memoryFallback.get(key) || null;
      }
      return new Promise((resolve) => {
        let settled = false;
        const finish = (val) => {
          if (settled) return;
          settled = true;
          clearTimeout(timerId);
          resolve(val);
        };
        const timerId = setTimeout(() => finish(memoryFallback.get(key) || null), 4000);
        try {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).get(key);
          req.onsuccess = () => finish(req.result || memoryFallback.get(key) || null);
          req.onerror = () => finish(memoryFallback.get(key) || null);
          tx.onabort = () => {
            dbPromise = null;
            finish(memoryFallback.get(key) || null);
          };
        } catch {
          dbPromise = null;
          finish(memoryFallback.get(key) || null);
        }
      });
    },
    async set(profileId, slot, blob) {
      const key = makeKey(profileId, slot);
      memoryFallback.set(key, blob);
      const db = await openDb();
      if (!db) return { ok: true, usedMemoryFallback: true };
      return new Promise((resolve) => {
        let settled = false;
        const finish = (val) => {
          if (settled) return;
          settled = true;
          clearTimeout(timerId);
          resolve(val);
        };
        const timerId = setTimeout(() => finish({ ok: true, usedMemoryFallback: true }), 4000);
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put(blob, key);
          tx.oncomplete = () => finish({ ok: true, usedMemoryFallback: false });
          tx.onerror = () => finish({ ok: true, usedMemoryFallback: true });
          tx.onabort = () => {
            dbPromise = null;
            finish({ ok: true, usedMemoryFallback: true });
          };
        } catch {
          dbPromise = null;
          finish({ ok: true, usedMemoryFallback: true });
        }
      });
    },
    async remove(profileId, slot) {
      const key = makeKey(profileId, slot);
      memoryFallback.delete(key);
      const db = await openDb();
      if (!db) return;
      await new Promise((resolve) => {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timerId);
          resolve();
        };
        const timerId = setTimeout(finish, 4000);
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).delete(key);
          tx.oncomplete = finish;
          tx.onerror = finish;
          tx.onabort = () => {
            dbPromise = null;
            finish();
          };
        } catch {
          dbPromise = null;
          finish();
        }
      });
    },
    async removeByProfile(profileId) {
      const targetPrefix = `${profileId || DEFAULT_PROFILE_ID}:`;
      for (const memKey of [...memoryFallback.keys()]) {
        if (String(memKey).startsWith(targetPrefix)) {
          memoryFallback.delete(memKey);
        }
      }
      await Promise.all(ALL_LOCAL_BLOB_SLOTS.map((slot) => this.remove(profileId, slot)));
      const db = await openDb();
      if (!db) return;
      await new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          const deleteMatchingKey = (k) => {
            if (typeof k === 'string' && k.startsWith(targetPrefix)) {
              store.delete(k);
            }
          };
          if (typeof store.getAllKeys === 'function') {
            const req = store.getAllKeys();
            req.onsuccess = () => {
              for (const k of req.result || []) deleteMatchingKey(k);
            };
          } else {
            const cursorReq = store.openCursor();
            cursorReq.onsuccess = (ev) => {
              const cursor = ev.target.result;
              if (!cursor) return;
              deleteMatchingKey(cursor.key);
              cursor.continue();
            };
          }
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    },
    async pruneOrphans(validProfileIds = []) {
      const validSet = new Set(Array.isArray(validProfileIds) ? validProfileIds : []);
      const isOrphanKey = (key) => {
        if (typeof key !== 'string') return true;
        const idx = key.indexOf(':');
        if (idx <= 0) return true;
        const pid = key.slice(0, idx);
        const slot = key.slice(idx + 1);
        return !validSet.has(pid) || (!ALL_LOCAL_BLOB_SLOTS.includes(slot) && !slot.startsWith('flight:'));
      };
      for (const memKey of [...memoryFallback.keys()]) {
        if (isOrphanKey(memKey)) memoryFallback.delete(memKey);
      }
      const db = await openDb();
      if (!db) return;
      await new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          if (typeof store.getAllKeys === 'function') {
            const req = store.getAllKeys();
            req.onsuccess = () => {
              for (const k of req.result || []) {
                if (isOrphanKey(k)) store.delete(k);
              }
            };
          } else {
            const cursorReq = store.openCursor();
            cursorReq.onsuccess = (ev) => {
              const cursor = ev.target.result;
              if (!cursor) return;
              if (isOrphanKey(cursor.key)) store.delete(cursor.key);
              cursor.continue();
            };
          }
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    },
  };
}

const attachmentStore = createLocalAttachmentStore();

function setAttachmentPreviewBlob(slot, blob) {
  if (!ATTACHMENT_SLOTS.includes(slot)) return;
  if (attachmentPreviewUrls[slot] && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    try {
      URL.revokeObjectURL(attachmentPreviewUrls[slot]);
    } catch {
      // ignore revoke error
    }
  }
  attachmentPreviewUrls[slot] = '';
  attachmentBlobs[slot] = blob || null;
  if (blob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    try {
      attachmentPreviewUrls[slot] = URL.createObjectURL(blob);
    } catch {
      attachmentPreviewUrls[slot] = '';
    }
  }
}

function toFlightStorageSlot(attachmentId) {
  return attachmentId ? `flight:${attachmentId}` : 'flight';
}

function setFlightAttachmentPreviewBlob(attachmentId, blob) {
  if (!attachmentId) return;
  const prevUrl = flightAttachmentPreviewUrls.get(attachmentId);
  if (prevUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    try {
      URL.revokeObjectURL(prevUrl);
    } catch {
      // ignore revoke error
    }
  }
  flightAttachmentPreviewUrls.delete(attachmentId);
  if (!blob) {
    flightAttachmentBlobs.delete(attachmentId);
    return;
  }
  flightAttachmentBlobs.set(attachmentId, blob);
  if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    try {
      flightAttachmentPreviewUrls.set(attachmentId, URL.createObjectURL(blob));
    } catch {
      flightAttachmentPreviewUrls.delete(attachmentId);
    }
  }
}

function clearFlightAttachmentPreviewMemory(targetId = null) {
  const ids = targetId ? [targetId] : [...new Set([...flightAttachmentPreviewUrls.keys(), ...flightAttachmentBlobs.keys()])];
  for (const id of ids) {
    setFlightAttachmentPreviewBlob(id, null);
  }
}

function clearAttachmentPreviewMemory(targetSlot = null) {
  const slots = targetSlot ? [targetSlot] : ATTACHMENT_SLOTS;
  for (const slot of slots) {
    setAttachmentPreviewBlob(slot, null);
    if (slot === 'flight' && !targetSlot) {
      clearFlightAttachmentPreviewMemory();
    }
    ocrUiState[slot] = { status: 'idle', progress: 0, message: '', parsed: null, rawText: '' };
  }
}

function toVjwStorageSlot(vjwSlot) {
  return vjwSlot === 'customs' ? 'vjw-customs' : 'vjw-immigration';
}

function setVjwQrPreviewBlob(vjwSlot, blob) {
  if (!VJW_SLOTS.includes(vjwSlot)) return;
  if (vjwPreviewUrls[vjwSlot] && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    try {
      URL.revokeObjectURL(vjwPreviewUrls[vjwSlot]);
    } catch {
      // ignore revoke error
    }
  }
  vjwPreviewUrls[vjwSlot] = '';
  vjwBlobs[vjwSlot] = blob || null;
  if (blob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    try {
      vjwPreviewUrls[vjwSlot] = URL.createObjectURL(blob);
    } catch {
      vjwPreviewUrls[vjwSlot] = '';
    }
  }
}

function clearVjwQrPreviewMemory(targetSlot = null) {
  const slots = targetSlot ? [targetSlot] : VJW_SLOTS;
  for (const slot of slots) {
    setVjwQrPreviewBlob(slot, null);
  }
}

function toFoodStampStorageSlot(spotId) {
  return `food-stamp:${String(spotId || '').trim()}`;
}

function setFoodStampPreviewBlob(spotId, blob) {
  const cleanId = typeof spotId === 'string' ? spotId.trim() : '';
  if (!cleanId) return;
  const prevUrl = foodStampPreviewUrls.get(cleanId);
  if (prevUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    try {
      URL.revokeObjectURL(prevUrl);
    } catch {
      // ignore revoke error
    }
  }
  foodStampPreviewUrls.delete(cleanId);
  if (!blob) {
    foodStampBlobs.delete(cleanId);
    return;
  }
  foodStampBlobs.set(cleanId, blob);
  if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    try {
      foodStampPreviewUrls.set(cleanId, URL.createObjectURL(blob));
    } catch {
      foodStampPreviewUrls.delete(cleanId);
    }
  }
}

function clearFoodStampPreviewMemory(targetSpotId = null) {
  const ids = targetSpotId
    ? [targetSpotId]
    : [...new Set([...foodStampPreviewUrls.keys(), ...foodStampBlobs.keys()])];
  for (const id of ids) {
    setFoodStampPreviewBlob(id, null);
  }
}

async function hydrateActiveProfileAttachments() {
  const token = ++attachmentHydrateToken;
  const activeProfileId = profileState?.activeProfileId || DEFAULT_PROFILE_ID;
  const flightList = getFlightAttachments(state);
  const foodPhotoSpotIds = Object.keys(state?.foodStampPhotos || {});
  const [singleBlobs, flightIndexedBlobs, legacyFlightBlob, vjwLoadedBlobs, foodLoadedBlobs] = await Promise.all([
    Promise.all(['accommodation', 'clinic'].map((slot) => attachmentStore.get(activeProfileId, slot))),
    Promise.all(flightList.map((item) => attachmentStore.get(activeProfileId, toFlightStorageSlot(item.id)))),
    attachmentStore.get(activeProfileId, 'flight'),
    Promise.all(VJW_SLOTS.map((slot) => attachmentStore.get(activeProfileId, toVjwStorageSlot(slot)))),
    Promise.all(foodPhotoSpotIds.map((spotId) => attachmentStore.get(activeProfileId, toFoodStampStorageSlot(spotId)))),
  ]);
  if (token !== attachmentHydrateToken) return;

  for (let i = 0; i < flightList.length; i += 1) {
    const item = flightList[i];
    const resolvedBlob = flightIndexedBlobs[i] || (i === 0 ? legacyFlightBlob : null);
    setFlightAttachmentPreviewBlob(item.id, resolvedBlob || null);
  }
  if (flightList.length === 0 && legacyFlightBlob) {
    attachmentStore.remove(activeProfileId, 'flight').catch(() => {});
  }

  for (let i = 0; i < 2; i += 1) {
    const slot = i === 0 ? 'accommodation' : 'clinic';
    const meta = state?.bookingAttachments?.[slot] || null;
    if (!meta && singleBlobs[i]) {
      attachmentStore.remove(activeProfileId, slot).catch(() => {});
      setAttachmentPreviewBlob(slot, null);
    } else {
      setAttachmentPreviewBlob(slot, singleBlobs[i]);
    }
  }
  for (let i = 0; i < VJW_SLOTS.length; i += 1) {
    const vjwSlot = VJW_SLOTS[i];
    const meta = state?.vjwQrMeta?.[vjwSlot] || null;
    if (!meta && vjwLoadedBlobs[i]) {
      attachmentStore.remove(activeProfileId, toVjwStorageSlot(vjwSlot)).catch(() => {});
      setVjwQrPreviewBlob(vjwSlot, null);
    } else {
      setVjwQrPreviewBlob(vjwSlot, vjwLoadedBlobs[i]);
    }
  }
  const activeFoodIds = new Set(foodPhotoSpotIds);
  for (const prevId of [...foodStampPreviewUrls.keys()]) {
    if (!activeFoodIds.has(prevId)) setFoodStampPreviewBlob(prevId, null);
  }
  for (let i = 0; i < foodPhotoSpotIds.length; i += 1) {
    setFoodStampPreviewBlob(foodPhotoSpotIds[i], foodLoadedBlobs[i] || null);
  }
  if (!hasFatalRenderError) {
    if (state?.activeTab === 'flight' || state?.activeTab === 'schedule' || imageViewerSlot) {
      renderInBackground();
    } else if (photoDiarySheetOpen) {
      renderPhotoDiarySheet();
    } else if (vjwModalOpen) {
      renderVjwQrModal();
    }
  }
}

async function compressImageFileToJpegBlob(file, maxEdge = 1400, quality = 0.82) {
  if (!file) {
    throw new Error('첨부할 이미지 파일을 선택해 주세요.');
  }
  const lowerName = String(file.name || '').toLowerCase();
  const mime = String(file.type || '').toLowerCase();
  const isSvg = mime === 'image/svg+xml' || lowerName.endsWith('.svg');
  const hasSupportedImageExt = /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/i.test(lowerName);
  const isHeic = mime === 'image/heic' || mime === 'image/heif' || /\.(heic|heif)$/i.test(lowerName);
  const isSupportedImage = Boolean(
    !isSvg && ((mime && mime.startsWith('image/')) || ((!mime || mime === 'application/octet-stream') && hasSupportedImageExt)),
  );
  if (!isSupportedImage) {
    throw new Error(
      isSvg
        ? 'SVG 벡터 파일은 지원하지 않습니다. JPG, PNG, WebP 사진·스크린샷만 첨부할 수 있습니다.'
        : 'JPG, PNG, WebP 등 일반 사진·스크린샷 이미지 파일만 첨부할 수 있습니다.',
    );
  }
  if (Number(file.size || 0) <= 0) {
    throw new Error('빈 파일은 첨부할 수 없습니다. 다른 이미지를 선택해 주세요.');
  }
  if (file.size > 15 * 1024 * 1024) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    throw new Error(`파일 크기(${mb}MB)가 제한을 초과했습니다. 15MB 이하의 이미지 파일만 첨부할 수 있습니다.`);
  }
  if (typeof document === 'undefined') {
    throw new Error('현재 환경에서는 이미지를 처리할 수 없습니다. 크롬·사파리 등 일반 브라우저에서 시도해 주세요.');
  }

  let source = null;
  let objectUrl = '';
  let srcWidth = 0;
  let srcHeight = 0;
  try {
    if (typeof createImageBitmap === 'function') {
      try {
        source = await createImageBitmap(file);
        srcWidth = source.width;
        srcHeight = source.height;
      } catch {
        source = null;
      }
    }
    if (!source && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      try {
        objectUrl = URL.createObjectURL(file);
        source = await new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error('이미지 ObjectURL 로드 실패'));
          img.src = objectUrl;
        });
        srcWidth = source.naturalWidth || source.width;
        srcHeight = source.naturalHeight || source.height;
      } catch {
        source = null;
      }
    }
    if (!source && typeof FileReader !== 'undefined') {
      try {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string' && reader.result) resolve(reader.result);
            else reject(new Error('FileReader 결과가 비어 있습니다.'));
          };
          reader.onerror = () => reject(new Error('FileReader 읽기 실패'));
          reader.readAsDataURL(file);
        });
        source = await new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error('DataURL 이미지 로드 실패'));
          img.src = dataUrl;
        });
        srcWidth = source.naturalWidth || source.width;
        srcHeight = source.naturalHeight || source.height;
      } catch {
        source = null;
      }
    }

    if (!source || !srcWidth || !srcHeight) {
      throw new Error(
        isHeic
          ? 'HEIC 형식은 일부 인앱 브라우저에서 변환되지 않을 수 있습니다. JPG·PNG 스크린샷을 선택하거나 외부 브라우저에서 등록해 주세요.'
          : '이미지를 불러오지 못했습니다. 다른 사진·스크린샷을 선택하거나 외부 브라우저에서 시도해 주세요.',
      );
    }

    const scale = Math.min(1, maxEdge / Math.max(srcWidth, srcHeight));
    const width = Math.max(1, Math.round(srcWidth * scale));
    const height = Math.max(1, Math.round(srcHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('이미지를 처리하지 못했습니다. 페이지를 새로고침하거나 다른 사진으로 다시 시도해 주세요.');
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(source, 0, 0, width, height);

    const canvasDataUrlToBlob = () => {
      if (typeof canvas.toDataURL !== 'function' || typeof atob !== 'function') {
        return null;
      }
      try {
        const encoded = canvas.toDataURL('image/jpeg', quality);
        const commaIdx = encoded.indexOf(',');
        if (commaIdx < 0) return null;
        const bin = atob(encoded.slice(commaIdx + 1));
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i += 1) {
          bytes[i] = bin.charCodeAt(i);
        }
        return new Blob([bytes], { type: 'image/jpeg' });
      } catch {
        return null;
      }
    };

    const blob = await new Promise((resolve, reject) => {
      if (typeof canvas.toBlob === 'function') {
        canvas.toBlob(
          (result) => {
            if (result) {
              resolve(result);
              return;
            }
            const fallbackBlob = canvasDataUrlToBlob();
            if (fallbackBlob) resolve(fallbackBlob);
            else reject(new Error('이미지 JPEG 변환에 실패했습니다.'));
          },
          'image/jpeg',
          quality,
        );
      } else {
        const fallbackBlob = canvasDataUrlToBlob();
        if (fallbackBlob) resolve(fallbackBlob);
        else reject(new Error('이 브라우저는 이미지 저장 변환을 지원하지 않습니다.'));
      }
    });

    return { blob, width, height };
  } finally {
    if (source && typeof source.close === 'function') {
      try {
        source.close();
      } catch {
        // ignore close failure
      }
    }
    if (objectUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {
        // ignore revoke failure
      }
    }
  }
}

function loadTesseractGlobal() {
  if (typeof window !== 'undefined' && window.Tesseract) {
    return Promise.resolve(window.Tesseract);
  }
  if (typeof document === 'undefined') {
    return Promise.reject(new Error('브라우저 환경에서만 이미지 인식을 실행할 수 있습니다.'));
  }
  if (tesseractLoaderPromise) return tesseractLoaderPromise;

  tesseractLoaderPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-ocr-cdn="tesseract"]');
    if (existing && window.Tesseract) {
      resolve(window.Tesseract);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.dataset.ocrCdn = 'tesseract';

    const timeoutId = window.setTimeout(() => {
      tesseractLoaderPromise = null;
      script.remove();
      reject(new Error('OCR 엔진 로드 시간이 초과되었습니다.'));
    }, 25000);

    script.onload = () => {
      window.clearTimeout(timeoutId);
      if (window.Tesseract) {
        resolve(window.Tesseract);
      } else {
        tesseractLoaderPromise = null;
        reject(new Error('OCR 엔진을 초기화하지 못했습니다.'));
      }
    };
    script.onerror = () => {
      window.clearTimeout(timeoutId);
      tesseractLoaderPromise = null;
      script.remove();
      reject(new Error('OCR 엔진(CDN)을 불러오지 못했습니다.'));
    };
    document.head.appendChild(script);
  });

  return tesseractLoaderPromise;
}

async function createSyncAttachmentDataUrl(
  blob,
  { isMultiFlight = false, isVjwQr = false } = {},
) {
  if (!blob || typeof document === 'undefined' || typeof FileReader === 'undefined') return '';
  const maxLen = isVjwQr ? 240000 : isMultiFlight ? 145000 : 420000;
  const maxEdge = isVjwQr ? 900 : isMultiFlight ? 760 : 860;
  const directLimit = isVjwQr ? 150 * 1024 : isMultiFlight ? 95 * 1024 : 240 * 1024;
  const qualities = isVjwQr ? [0.82, 0.7, 0.55] : [0.65, 0.5, 0.36];
  const readAsDataUrl = (targetBlob) =>
    new Promise((resolve) => {
      try {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
        reader.onerror = () => resolve('');
        reader.readAsDataURL(targetBlob);
      } catch {
        resolve('');
      }
    });

  if (blob.size <= directLimit) {
    const direct = await readAsDataUrl(blob);
    if (direct && direct.length <= maxLen) return direct;
  }

  let source = null;
  try {
    if (typeof createImageBitmap === 'function') {
      source = await createImageBitmap(blob);
    }
    if (!source) {
      return await readAsDataUrl(blob);
    }
    const scale = Math.min(1, maxEdge / Math.max(source.width || 1, source.height || 1));
    const width = Math.max(1, Math.round((source.width || 1) * scale));
    const height = Math.max(1, Math.round((source.height || 1) * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(source, 0, 0, width, height);
    for (const q of qualities) {
      const candidate = canvas.toDataURL('image/jpeg', q);
      if (candidate && candidate.length <= maxLen) {
        return candidate;
      }
    }
    return '';
  } catch {
    return await readAsDataUrl(blob);
  } finally {
    if (source && typeof source.close === 'function') {
      try {
        source.close();
      } catch {
        // ignore close error
      }
    }
  }
}

function updateOcrStatusDom(slot, message, isError = false) {
  if (typeof document === 'undefined') return;
  const els = document.querySelectorAll(`[data-ocr-status="${slot}"]`);
  for (const el of els) {
    el.textContent = message;
    el.classList.remove('hidden');
    el.classList.toggle('is-error', Boolean(isError));
    el.classList.toggle('is-loading', !isError && Boolean(message));
  }
}

async function resolveBlobForAttachmentItem(slot, attachmentId = null) {
  if (slot === 'flight') {
    const list = getFlightAttachments(state);
    const target = attachmentId ? list.find((it) => it.id === attachmentId) : list[0];
    if (!target) return null;
    let blob = flightAttachmentBlobs.get(target.id) || (list[0]?.id === target.id ? attachmentBlobs.flight : null);
    if (!blob && target.dataUrl && typeof fetch === 'function') {
      try {
        blob = await (await fetch(target.dataUrl)).blob();
      } catch {
        blob = null;
      }
    }
    return blob;
  }
  let blob = attachmentBlobs[slot];
  if (!blob) {
    const sharedDataUrl = state?.bookingAttachments?.[slot]?.dataUrl;
    if (sharedDataUrl && typeof fetch === 'function') {
      try {
        blob = await (await fetch(sharedDataUrl)).blob();
      } catch {
        blob = null;
      }
    }
  }
  return blob;
}

async function runBookingImageOcr(slot, targetIds = null) {
  if (!ATTACHMENT_SLOTS.includes(slot)) return;

  const flightList = slot === 'flight' ? getFlightAttachments(state) : [];
  const requestedIds =
    slot === 'flight'
      ? Array.isArray(targetIds) && targetIds.length > 0
        ? targetIds
        : typeof targetIds === 'string' && targetIds
          ? [targetIds]
          : flightList.length > 0
            ? [flightList[0].id]
            : []
      : [null];

  const blobsToScan = [];
  for (const id of requestedIds) {
    const b = await resolveBlobForAttachmentItem(slot, id);
    if (b) blobsToScan.push({ id, blob: b });
  }
  if (blobsToScan.length === 0) {
    showToast('먼저 예약 확인서 이미지를 첨부해 주세요.');
    return;
  }

  const offlineNow = isOffline || (typeof navigator !== 'undefined' && navigator.onLine === false);
  if (offlineNow) {
    ocrUiState[slot] = {
      ...ocrUiState[slot],
      status: 'error',
      progress: 0,
      message: '오프라인 상태라 이미지 자동 인식을 실행할 수 없습니다. 이미지는 그대로 볼 수 있으며 아래 텍스트 붙여넣기 자동추출을 이용할 수 있습니다.',
    };
    showToast('📴 오프라인에서는 이미지 열람 및 텍스트 붙여넣기 자동추출을 이용해 주세요.');
    render();
    return;
  }

  const runToken = slot === 'flight' ? ++flightOcrRunSeq : 0;

  ocrUiState[slot] = {
    status: 'running',
    progress: 5,
    message:
      blobsToScan.length > 1
        ? `🔍 항공권 이미지 ${blobsToScan.length}장 동시 인식 준비 중...`
        : '🔍 이미지 자동 인식 엔진을 준비하는 중...',
    parsed: null,
    rawText: '',
  };
  render();

  const workers = [];
  try {
    const Tesseract = await loadTesseractGlobal();
    const totalCount = blobsToScan.length;
    const primaryLang = slot === 'flight' ? 'kor+eng' : 'kor+eng+jpn';

    if (slot === 'flight') {
      const concurrency = Math.min(totalCount, 3);
      const progressByIdx = new Array(totalCount).fill(0);
      const parsedItems = new Array(totalCount).fill(null);
      const rawTexts = new Array(totalCount).fill('');
      const activeIdxByWorker = new Array(concurrency).fill(0);
      let finishedCount = 0;
      let failedCount = 0;

      const updateFlightConcurrentStatus = () => {
        if (runToken !== flightOcrRunSeq || ocrUiState.flight.status !== 'running') return;
        const avgPct = Math.max(
          5,
          Math.min(
            99,
            Math.round(progressByIdx.reduce((sum, v) => sum + v, 0) / Math.max(1, totalCount)),
          ),
        );
        const msg =
          totalCount > 1
            ? `🔍 항공권 이미지 ${totalCount}장 동시 인식 중 (${finishedCount}/${totalCount} 완료 · ${avgPct}%)`
            : `🔍 이미지 글자 인식 중... ${avgPct}%`;
        ocrUiState.flight.progress = avgPct;
        ocrUiState.flight.message = msg;
        updateOcrStatusDom('flight', msg, false);
      };

      const createdWorkers = await Promise.all(
        Array.from({ length: concurrency }, (_, workerSlot) =>
          Tesseract.createWorker('kor+eng', 1, {
            logger(info) {
              if (!info || runToken !== flightOcrRunSeq || ocrUiState.flight.status !== 'running') return;
              const targetIdx = activeIdxByWorker[workerSlot];
              const pct = Math.max(5, Math.min(99, Math.round((Number(info.progress) || 0) * 100)));
              if (Number.isInteger(targetIdx) && targetIdx >= 0 && targetIdx < totalCount) {
                progressByIdx[targetIdx] = Math.max(progressByIdx[targetIdx], pct);
              }
              updateFlightConcurrentStatus();
            },
          }),
        ),
      );
      workers.push(...createdWorkers);

      let nextCursor = 0;
      await Promise.all(
        createdWorkers.map(async (worker, workerSlot) => {
          while (nextCursor < totalCount) {
            const idx = nextCursor;
            nextCursor += 1;
            activeIdxByWorker[workerSlot] = idx;
            try {
              const res = await worker.recognize(blobsToScan[idx].blob);
              const text = String(res?.data?.text || '');
              rawTexts[idx] = text;
              parsedItems[idx] = parseFlightBookingText(text);
            } catch {
              failedCount += 1;
            } finally {
              progressByIdx[idx] = 100;
              finishedCount += 1;
              updateFlightConcurrentStatus();
            }
          }
        }),
      );

      if (runToken !== flightOcrRunSeq) return;

      const validParsed = parsedItems.filter(Boolean);
      const merged = mergeParsedFlightBookings(validParsed);
      const rawText = rawTexts.filter(Boolean).join('\n---\n');
      if (merged.matchedFields.length > 0) {
        const paxSuffix = merged.passengers?.length > 1 ? ` · 탑승객 ${merged.passengers.length}명` : '';
        const countPrefix = totalCount > 1 ? `${totalCount}장 동시 인식 완료 · ` : '';
        const failSuffix = failedCount > 0 ? ` (${failedCount}장 읽기 오류 제외)` : '';
        ocrUiState.flight = {
          status: 'done',
          progress: 100,
          message: `✓ ${countPrefix}${merged.matchedFields.length}개 항목${paxSuffix}을 찾았습니다.${failSuffix} 확인 후 아래 버튼으로 자동 입력하세요.`,
          parsed: merged,
          rawText,
        };
      } else {
        ocrUiState.flight = {
          status: 'empty',
          progress: 100,
          message:
            totalCount > 1
              ? `${totalCount}장을 동시 인식했으나 예약 항목을 찾지 못했습니다. 이미지를 크게 보며 직접 입력하거나 아래 문자·메일 붙여넣기를 이용해 주세요.`
              : '이미지에서 예약 항목을 찾지 못했습니다. 이미지를 크게 보며 직접 입력하거나 아래 문자·메일 붙여넣기를 이용해 주세요.',
          parsed: merged,
          rawText,
        };
      }
    } else {
      const logger = (info) => {
        if (!info || ocrUiState[slot].status !== 'running') return;
        const pct = Math.max(5, Math.min(99, Math.round((Number(info.progress) || 0) * 100)));
        const msg = `🔍 이미지 글자 인식 중... ${pct}%`;
        ocrUiState[slot].progress = pct;
        ocrUiState[slot].message = msg;
        updateOcrStatusDom(slot, msg, false);
      };

      let singleWorker = null;
      try {
        singleWorker = await Tesseract.createWorker(primaryLang, 1, { logger });
      } catch {
        singleWorker = await Tesseract.createWorker('kor+eng', 1, { logger });
      }
      workers.push(singleWorker);

      const result = await singleWorker.recognize(blobsToScan[0].blob);
      const rawText = String(result?.data?.text || '');
      const parsed = slot === 'accommodation' ? parseAccommodationBookingText(rawText) : parseClinicBookingText(rawText);
      if (parsed.matchedFields.length > 0) {
        ocrUiState[slot] = {
          status: 'done',
          progress: 100,
          message: `✓ ${parsed.matchedFields.length}개 예약 항목을 찾았습니다. 확인 후 아래 버튼으로 자동 입력하세요.`,
          parsed,
          rawText,
        };
      } else {
        ocrUiState[slot] = {
          status: 'empty',
          progress: 100,
          message: '이미지에서 예약 항목을 찾지 못했습니다. 이미지를 크게 보며 직접 입력하거나 아래 문자·메일 붙여넣기를 이용해 주세요.',
          parsed,
          rawText,
        };
      }
    }
  } catch (err) {
    if (slot === 'flight' && runToken !== flightOcrRunSeq) return;
    ocrUiState[slot] = {
      status: 'error',
      progress: 0,
      message: `${formatUserFriendlyError(err, '이미지 자동 인식에 실패했습니다.')} (아래 텍스트 붙여넣기 자동추출을 이용할 수 있습니다)`,
      parsed: null,
      rawText: '',
    };
    showToast('이미지 자동 인식에 실패했습니다. 아래 텍스트 붙여넣기를 이용해 주세요.', { tone: 'error' });
  } finally {
    await Promise.allSettled(
      workers.map((w) => (w && typeof w.terminate === 'function' ? w.terminate() : Promise.resolve())),
    );
  }
  if (slot === 'flight' && runToken !== flightOcrRunSeq) return;
  render();
}

function resetMenuScanUiState({ keepPreview = false } = {}) {
  const prevUrl = menuScanUiState?.previewUrl || '';
  if (!keepPreview && prevUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    try {
      URL.revokeObjectURL(prevUrl);
    } catch {
      // ignore ObjectURL revoke failure
    }
  }
  const fresh = createEmptyMenuScanUiState();
  fresh.dayIdDraft = state?.activeDayId || 'day1';
  if (keepPreview) {
    fresh.previewUrl = prevUrl;
  }
  menuScanUiState = fresh;
}

function syncMenuScanDraftFromItems({ updateLabel = true } = {}) {
  const rate = Number(state?.settings?.exchangeRate || 9.2);
  const count = Number(state?.settings?.travelerCount || 3);
  const items = Array.isArray(menuScanUiState.items) ? menuScanUiState.items : [];
  const totals = computeMenuScanTotals(items, { exchangeRate: rate, travelerCount: count });
  menuScanUiState.amountDraft = totals.totalJpy > 0 ? String(totals.totalJpy) : '';
  if (updateLabel) {
    const selected = items.filter((it) => it && it.selected !== false);
    const nonTotalSelected = selected.filter((it) => !it.isTotal);
    const nonTotalAll = items.filter((it) => it && !it.isTotal);
    if (nonTotalSelected.length > 0) {
      const names = nonTotalSelected
        .slice(0, 2)
        .map((it) => it.koreanHint || it.rawLabel)
        .filter(Boolean);
      menuScanUiState.labelDraft =
        nonTotalSelected.length > 2 ? `${names.join(' · ')} 외 ${nonTotalSelected.length - 2}건` : names.join(' · ');
    } else if (selected.some((it) => it.isTotal) && nonTotalAll.length > 0) {
      const names = nonTotalAll
        .slice(0, 2)
        .map((it) => it.koreanHint || it.rawLabel)
        .filter(Boolean);
      menuScanUiState.labelDraft =
        nonTotalAll.length > 2 ? `${names.join(' · ')} 외 ${nonTotalAll.length - 2}건` : names.join(' · ');
    } else if (selected.length > 0) {
      menuScanUiState.labelDraft = selected[0].koreanHint || selected[0].rawLabel || '오사카 식당 식사';
    }
  }
  return totals;
}

function applyParsedMenuScanText(rawText, { source = 'ocr' } = {}) {
  const rate = Number(state?.settings?.exchangeRate || 9.2);
  const count = Number(state?.settings?.travelerCount || 3);
  const parsed = parseOsakaMenuReceiptText(rawText, {
    exchangeRate: rate,
    travelerCount: count,
  });
  menuScanUiState.rawText = String(rawText || '');
  menuScanUiState.mode = parsed.mode || 'menu';
  menuScanUiState.items = parsed.items || [];
  menuScanUiState.suggestedCategory = parsed.suggestedCategory || '식비·편의점·간식';
  menuScanUiState.categoryDraft = menuScanUiState.suggestedCategory;
  menuScanUiState.dayIdDraft = menuScanUiState.dayIdDraft || state?.activeDayId || 'day1';
  menuScanUiState.labelDraft = parsed.suggestedLabel || '';
  menuScanUiState.amountDraft =
    parsed.summary?.totalJpy > 0 ? String(parsed.summary.totalJpy) : '';

  if (menuScanUiState.items.length > 0) {
    const modeLabel = parsed.mode === 'receipt' ? '영수증 합계' : `메뉴 ${menuScanUiState.items.length}개 항목`;
    menuScanUiState.status = 'done';
    menuScanUiState.progress = 100;
    menuScanUiState.message = `✓ ${modeLabel}을 읽어 원화·${count}인 1/N 금액을 계산했습니다.`;
  } else {
    menuScanUiState.status = 'empty';
    menuScanUiState.progress = 100;
    menuScanUiState.textEditorOpen = true;
    menuScanUiState.message =
      source === 'text'
        ? '입력한 텍스트에서 엔화 가격을 찾지 못했습니다. 한 줄에 항목명과 가격(예: たこ焼き ¥680)을 적어 주세요.'
        : '사진에서 가격 숫자를 찾지 못했습니다. 아래 텍스트 수정/직접 입력으로 바로 환산할 수 있어요.';
  }
  renderMenuScanSheet({ force: true });
}

async function runMenuReceiptOcr(file) {
  if (!file) return;
  if (file.type && !String(file.type).startsWith('image/')) {
    showToast('이미지 파일만 스캔할 수 있습니다.', { tone: 'error' });
    return;
  }

  const prevUrl = menuScanUiState.previewUrl;
  if (prevUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    try {
      URL.revokeObjectURL(prevUrl);
    } catch {
      // ignore revoke failure
    }
  }
  let nextPreviewUrl = '';
  if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    try {
      nextPreviewUrl = URL.createObjectURL(file);
    } catch {
      nextPreviewUrl = '';
    }
  }
  menuScanUiState.previewUrl = nextPreviewUrl;

  const hasLoadedTesseract = typeof window !== 'undefined' && Boolean(window.Tesseract);
  const offlineNow = (isOffline || (typeof navigator !== 'undefined' && navigator.onLine === false)) && !hasLoadedTesseract;
  if (offlineNow) {
    menuScanUiState.status = 'error';
    menuScanUiState.progress = 0;
    menuScanUiState.textEditorOpen = true;
    menuScanUiState.message =
      '오프라인 상태라 OCR 엔진을 새로 불러올 수 없습니다. 아래 텍스트 입력에 항목·가격을 입력하면 즉시 환산·등록됩니다.';
    showToast('📴 오프라인에서는 아래 텍스트 입력으로 바로 환산할 수 있습니다.');
    renderMenuScanSheet({ force: true });
    return;
  }

  const runToken = ++menuScanRunSeq;
  menuScanUiState.status = 'running';
  menuScanUiState.progress = 8;
  menuScanUiState.message = '🔍 일본어 메뉴·영수증 글자를 읽는 중...';
  renderMenuScanSheet({ force: true });

  let worker = null;
  try {
    const Tesseract = await loadTesseractGlobal();
    if (runToken !== menuScanRunSeq) return;

    const logger = (info) => {
      if (!info || runToken !== menuScanRunSeq || menuScanUiState.status !== 'running') return;
      const pct = Math.max(8, Math.min(99, Math.round((Number(info.progress) || 0) * 100)));
      const msg = `🔍 일본어 메뉴·영수증 인식 중... ${pct}%`;
      menuScanUiState.progress = pct;
      menuScanUiState.message = msg;
      updateOcrStatusDom('menu-scan', msg, false);
    };

    try {
      worker = await Tesseract.createWorker('jpn+eng', 1, { logger });
    } catch {
      worker = await Tesseract.createWorker('kor+eng', 1, { logger });
    }
    const res = await worker.recognize(file);
    if (runToken !== menuScanRunSeq) return;
    const rawText = String(res?.data?.text || '');
    applyParsedMenuScanText(rawText, { source: 'ocr' });
  } catch (err) {
    if (runToken !== menuScanRunSeq) return;
    menuScanUiState.status = 'error';
    menuScanUiState.progress = 0;
    menuScanUiState.textEditorOpen = true;
    menuScanUiState.message = `${formatUserFriendlyError(err, '이미지 자동 인식에 실패했습니다.')} 아래 텍스트 입력이나 직접 금액 입력을 이용해 주세요.`;
    showToast('메뉴·영수증 인식에 실패했습니다. 직접 입력을 이용해 주세요.', { tone: 'error' });
    renderMenuScanSheet({ force: true });
  } finally {
    if (worker && typeof worker.terminate === 'function') {
      await Promise.allSettled([worker.terminate()]);
    }
  }
}

function resetTransientUiForProfileSwitch() {
  lastUndoSnapshot = null;
  dirtyDraftFormKeys.clear();
  editingExpenseId = null;
  commandPaletteOpen = false;
  summaryCardSheetOpen = false;
  yenHelperSheetOpen = false;
  taxFreeCalcSheetOpen = false;
  amenityFinderSheetOpen = false;
  amenityFinderSelectedAnchorId = '';
  photoDiarySheetOpen = false;
  photoDiaryDayFilter = 'all';
  foodCompareSheetOpen = false;
  foodCompareItems = [];
  activeReorderPreview = null;
  lastReorderUndo = null;
  companionMeetupEditorOpen = false;
  activeChecklistShopStore = '돈키호테';
  menuScanSheetOpen = false;
  resetMenuScanUiState();
  basicInfoSheetOpen = false;
  planBSheetSpotId = null;
  imageViewerSlot = null;
  imageViewerAttachmentId = null;
  imageViewerZoomed = false;
  wizardPassengerExtraRows = 0;
  keepFlightWizardOpen = false;
  pendingArrivalSpot = null;
  clearAttachmentPreviewMemory();
  clearVjwQrPreviewMemory();
  vjwModalOpen = false;
  revealedLockerPins.clear();
  activePhraseId = null;
  activeCustomOverlay = null;
  orderBuilderUiState.partySize = null;
  orderBuilderUiState.optionIds = [];
  stopAllSpeech();
  if (activeSpeechRecognizer && typeof activeSpeechRecognizer.abort === 'function') {
    try {
      activeSpeechRecognizer.abort();
    } catch {
      // ignore
    }
    activeSpeechRecognizer = null;
  }
  translatorUiState.isListening = false;
  pendingResetScope = null;
  activeDrag = null;
  setDragScrollLock(false);
  pendingFocusSelector = null;
  overlayOpenerMap.clear();
  showSecretEditForm = false;
  editingInfoSections.clear();
  openSpotDrawers.clear();
  openTransitGuideSpotIds.clear();
  openSpotDetails.clear();
  collapsedSpotDetails.clear();
  expandedPastDays.clear();
  expandedCompletedChecklists.clear();
  for (const k of Object.keys(spotExpenseErrors)) delete spotExpenseErrors[k];
  for (const k of Object.keys(spotExpenseDrafts)) delete spotExpenseDrafts[k];
  for (const k of Object.keys(tabScrollPositions)) delete tabScrollPositions[k];
  pendingScrollAnchorSelector = null;
  pendingScrollAnchorMaxDelta = 600;
  pendingDirectScrollRestoreY = null;
  rainModeReturnContext = null;
  skipNextScrollRestore = false;
  lastRenderedTab = null;
  clearRecentTimeShifts();
  syncOverlayHistoryGuard();
}

function formatProfileSavedTime(updatedAt) {
  if (typeof updatedAt !== 'number' || !Number.isFinite(updatedAt)) return '';
  try {
    const dt = new Date(updatedAt);
    const hh = String(dt.getHours()).padStart(2, '0');
    const mm = String(dt.getMinutes()).padStart(2, '0');
    return `${hh}:${mm} 저장`;
  } catch {
    return '';
  }
}

function renderProfileBar() {
  if (!profileBarEl) return;
  const profiles = Array.isArray(profileState?.profiles) ? profileState.profiles : [];
  const activeId = profileState?.activeProfileId;
  const activeProfile = profiles.find((p) => p.id === activeId) || profiles[0];
  const savedLabel = activeProfile?.updatedAt ? formatProfileSavedTime(activeProfile.updatedAt) : '';

  const pillsHtml = profiles
    .map((p) => {
      const isActive = p.id === activeId;
      return `<button type="button" class="profile-pill ${isActive ? 'is-active' : ''}" data-action="switch-profile" data-profile-id="${escapeHtml(p.id)}" aria-pressed="${String(isActive)}">👤 ${escapeHtml(p.name)}</button>`;
    })
    .join('');

  const addFormHtml = showProfileAddForm
    ? `
      <form class="profile-add-inline" data-form="add-profile">
        <input type="text" name="profileName" class="input" maxlength="20" placeholder="사람 이름 (예: 민수)" required />
        <label class="profile-copy-check">
          <input type="checkbox" name="copyCurrent" />
          <span>현재 일정 복사</span>
        </label>
        <button type="submit" class="btn btn-sm btn-primary">추가</button>
        <button type="button" class="btn btn-sm btn-ghost" data-action="toggle-profile-add">취소</button>
      </form>
    `
    : '';

  const syncBarHtml = (() => {
    const syncCount = Math.max(1, Number(state?.settings?.travelerCount || 3));
    if (!activeSyncRoomCode) {
      return `
        <div class="sync-bar" aria-label="동행자 ${syncCount}명 실시간 동기화">
          <div class="sync-status-wrap">
            <span class="sync-status-pill">👥 ${syncCount}명 동행 화면 공유</span>
            <span class="small muted">한 명이 수정하면 동행자 화면에도 바로 반영됩니다</span>
          </div>
          <div class="sync-bar-actions">
            <button type="button" class="btn btn-sm btn-primary" data-action="start-team-sync">🔗 ${syncCount}명 공동 동기화 시작</button>
          </div>
        </div>
      `;
    }
    const statusLabelMap = {
      synced: `🟢 ${syncCount}명 동기화 연결됨`,
      syncing: '🔄 동기화 중...',
      offline: '📴 오프라인 대기 중',
      unsupported: 'ℹ️ 공유 서버 연결 시 동행자 실시간 반영',
      error: '⚠️ 재연결 대기 중',
      idle: '🔄 연결 준비 중...',
    };
    const pillClass =
      syncUiState.status === 'synced'
        ? 'is-synced'
        : syncUiState.status === 'syncing' || syncUiState.status === 'idle'
          ? 'is-syncing'
          : syncUiState.status === 'offline' || syncUiState.status === 'error'
            ? 'is-offline'
            : '';
    const statusText = statusLabelMap[syncUiState.status] || '🔄 연결 중';
    const roomShort = activeSyncRoomCode.slice(-6).toUpperCase();
    const isSyncingNow = syncUiState.status === 'syncing';
    const syncNowLabel = isSyncingNow
      ? '⏳ 맞추는 중...'
      : syncUiState.status === 'error' || syncUiState.status === 'offline'
        ? '↻ 다시 연결'
        : '↻ 지금 맞춤';
    const queueSummary = offlineSyncQueue.getSummary(activeSyncRoomCode);
    const queueDetailParts = [
      queueSummary.checkCount > 0 ? `체크 ${queueSummary.checkCount}` : '',
      queueSummary.expenseCount > 0 ? `지출 ${queueSummary.expenseCount}` : '',
      queueSummary.noteCount > 0 ? `메모 ${queueSummary.noteCount}` : '',
      queueSummary.scheduleCount > 0 ? `일정 ${queueSummary.scheduleCount}` : '',
    ].filter(Boolean);
    const queueBadgeHtml =
      queueSummary.totalCount > 0
        ? `<span class="sync-queue-badge" title="네트워크 복귀 시 자동 반영">⏳ 대기 ${queueSummary.totalCount}건${queueDetailParts.length > 0 ? ` (${escapeHtml(queueDetailParts.join(' · '))})` : ''}</span>`
        : '';
    const shareUrl = buildSyncShareUrl(activeSyncRoomCode);
    const qrSvgHtml = renderQrCodeSvg(shareUrl, { label: `방 ${roomShort} 동행 동기화 QR 코드` });
    return `
      <div class="sync-bar" aria-label="동행자 ${syncCount}명 실시간 동기화 상태">
        <div class="sync-status-wrap">
          <span class="sync-status-pill ${pillClass}">${escapeHtml(statusText)}</span>
          ${queueBadgeHtml}
          <span class="small muted">방 ${escapeHtml(roomShort)} · 저장·복귀·수동 맞춤 시 동기화 (개인 준비물·지갑 제외 · 입국 QR 각자 폰 전용)</span>
          ${syncUiState.message && syncUiState.status !== 'synced' ? `<span class="small muted">(${escapeHtml(syncUiState.message)})</span>` : ''}
        </div>
        <div class="sync-bar-actions">
          <button type="button" class="btn btn-sm btn-primary" data-action="copy-sync-kakao-invite">💬 카톡 초대 복사</button>
          <button type="button" class="btn btn-sm btn-soft" data-action="copy-sync-link">🔗 공유 링크 복사</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="sync-now" ${isSyncingNow ? 'disabled' : ''}>${escapeHtml(syncNowLabel)}</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="leave-team-sync">해제</button>
        </div>
        <div class="sync-qr-panel" aria-label="동기화 방 QR 코드 바로 참여">
          <div class="sync-qr-box">${qrSvgHtml}</div>
          <div class="sync-qr-meta">
            <strong class="small">📱 QR 코드 스캔 참여 (방 ${escapeHtml(roomShort)})</strong>
            <span class="small muted">동행자 폰 카메라로 스캔하면 같은 일정·체크·지출 방으로 바로 열립니다.</span>
          </div>
        </div>
      </div>
    `;
  })();

  profileBarEl.innerHTML = `
    <div class="profile-bar-row">
      <div class="profile-pills">
        ${pillsHtml}
        <button type="button" class="profile-pill profile-pill-add" data-action="toggle-profile-add" aria-expanded="${String(showProfileAddForm)}">+ 사람 추가</button>
      </div>
      ${savedLabel ? `<span class="stat-chip">${escapeHtml(activeProfile.name)} · ${escapeHtml(savedLabel)}</span>` : ''}
    </div>
    ${addFormHtml}
    ${syncBarHtml}
  `;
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
    renderInBackground();
  }
}

function findDayBySpotId(tripData, spotId) {
  if (!tripData || !Array.isArray(tripData.days) || !spotId) return null;
  return tripData.days.find((day) => getDayAllSpots(day, state).some((s) => s.id === spotId)) || null;
}

function trackPromotedNowSpot(activeData, prevState, nextState) {
  const prevNowId = getNowSpot(activeData, prevState)?.spot?.id || null;
  const nextNowId = getNowSpot(activeData, nextState)?.spot?.id || null;
  if (nextNowId && nextNowId !== prevNowId) {
    recentPromotedNowSpotId = nextNowId;
  }
}

function commitScheduleChangeWithDiff(spotId, nextState, toastMsg = '', options = {}) {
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
  commitState(nextState, toastMsg, options);
}

function applySpotDuration(spotId, minutes) {
  const nextState = setSpotDuration(state, spotId, minutes);
  const saved = getSpotDuration(nextState, spotId);
  planBSheetSpotId = null;
  syncOverlayHistoryGuard();
  commitScheduleChangeWithDiff(
    spotId,
    nextState,
    saved === null ? '소요 시간을 기본값으로 되돌렸습니다.' : `소요 시간을 ${saved}분으로 정했습니다. 뒤 일정을 다시 계산했습니다.`,
    { undoable: true },
  );
  restoreOverlayFocus('planb');
}

function applySpotVisitTime(spotId, time) {
  const found = findSpotById(spotId);
  if (!found) return;
  const nextState = setSpotVisitTime(state, found.day.id, spotId, time);
  const spots = evaluateDaySchedule(found.day, nextState, getActiveTripData()).spots;
  const viewIdx = spots.findIndex((r) => r.id === spotId);
  const view = viewIdx >= 0 ? spots[viewIdx] : null;
  const prevView = viewIdx > 0 ? spots.slice(0, viewIdx).reverse().find((r) => !r.skipped) : null;
  const hasVisitWarning = Boolean(
    view?.warnings?.some((w) => ['early-checkin', 'checkout-exceeded', 'airport-exceeded', 'close-exceeded', 'before-open'].includes(w.type)) ||
      prevView?.warnings?.some((w) => w.type === 'user-time-conflict'),
  );
  planBSheetSpotId = null;
  syncOverlayHistoryGuard();
  commitScheduleChangeWithDiff(
    spotId,
    nextState,
    !time
      ? '방문 시각을 자동으로 되돌렸습니다.'
      : hasVisitWarning
        ? `방문 시각을 ${time}로 정했습니다. 시간·영업 경고를 확인해 주세요.`
        : `방문 시각을 ${time}로 정했습니다. 일정을 다시 계산했습니다.`,
    { undoable: true },
  );
  restoreOverlayFocus('planb');
}

let pendingTabScrollRafId = null;

function cancelPendingTabScrollRestore() {
  if (pendingTabScrollRafId !== null && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
    window.cancelAnimationFrame(pendingTabScrollRafId);
  }
  pendingTabScrollRafId = null;
}

function clampWindowScrollY(rawY) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 0;
  const docHeight = Math.max(
    document.documentElement?.scrollHeight || 0,
    document.body?.scrollHeight || 0,
  );
  const maxScrollY = Math.max(0, docHeight - (window.innerHeight || 0));
  const numY = Number(rawY);
  if (!Number.isFinite(numY) || numY <= 0) return 0;
  return Math.min(Math.round(numY), maxScrollY);
}

function scrollElementIntoViewSafe(el, { block = 'start', behavior } = {}) {
  if (!el || typeof el.scrollIntoView !== 'function') return;
  cancelPendingTabScrollRestore();
  cancelPendingOverlayScrollRestore();
  el.scrollIntoView({
    behavior: behavior || (prefersReducedMotion() ? 'auto' : 'smooth'),
    block,
  });
}

function scrollNearbyResultsToTop({ toSection = false } = {}) {
  const resultsBody = document.getElementById('nearby-reco-results-body');
  const grid = resultsBody?.querySelector('.nearby-reco-grid');
  if (grid && 'scrollTop' in grid) grid.scrollTop = 0;
  if (resultsBody && 'scrollTop' in resultsBody) resultsBody.scrollTop = 0;
  const anchorEl =
    (toSection ? document.getElementById('nearby-reco-section') : resultsBody) ||
    document.getElementById('nearby-reco-section');
  if (anchorEl && typeof anchorEl.getBoundingClientRect === 'function') {
    const rect = anchorEl.getBoundingClientRect();
    if (rect.top < 0 || rect.top > 180) {
      scrollElementIntoViewSafe(anchorEl, { block: 'start', behavior: 'auto' });
    }
  }
}

function scrollPlanBListToTop() {
  const listEl = document.getElementById('planb-options-list');
  if (listEl && 'scrollTop' in listEl) listEl.scrollTop = 0;
  const panel = planBSheetEl?.querySelector('.sheet-panel');
  if (!panel) return;
  const targetEl =
    planBSheetBodyEl?.querySelector('.planb-search-row, .food-cat-bar') || listEl;
  panel.scrollTop =
    targetEl && typeof targetEl.offsetTop === 'number'
      ? Math.max(0, targetEl.offsetTop - 12)
      : 0;
}

function switchTab(nextTab, { syncHash = true } = {}) {
  if (!nextTab) return;
  stopAllSpeech();
  cancelPendingTabScrollRestore();
  cancelPendingOverlayScrollRestore();
  const prevTab = state.activeTab;
  if (nextTab === prevTab) {
    tabScrollPositions[nextTab] = 0;
    if (syncHash) {
      syncHashToTab(nextTab);
    }
    if (typeof window !== 'undefined' && !overlayScrollLocked && getEffectiveWindowScrollY() > 0) {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
    return;
  }
  if (typeof window !== 'undefined' && prevTab) {
    tabScrollPositions[prevTab] = getEffectiveWindowScrollY();
  }
  skipNextScrollRestore = true;
  if (syncHash) {
    syncHashToTab(nextTab);
  }
  commitState(setActiveTab(state, nextTab), '', { skipSyncPush: true });
  if (typeof window !== 'undefined' && !overlayScrollLocked) {
    const savedRawY = Number(tabScrollPositions[nextTab] || 0);
    const applyRestore = () => {
      if (state.activeTab !== nextTab || overlayScrollLocked) return;
      const clampedY = clampWindowScrollY(savedRawY);
      window.scrollTo({ top: clampedY, behavior: 'auto' });
    };
    applyRestore();
    if (typeof window.requestAnimationFrame === 'function') {
      pendingTabScrollRafId = window.requestAnimationFrame(() => {
        pendingTabScrollRafId = null;
        applyRestore();
      });
    }
  }
}

function findSpotById(spotId) {
  const activeData = getActiveTripData();
  for (const day of activeData.days) {
    const spot = getDayAllSpots(day, state).find((item) => item.id === spotId);
    if (spot) return { day, spot };
  }
  return null;
}

function hasUserTripPlan(currentState = state) {
  return Boolean(
    hasConfiguredFlightBooking(currentState) ||
      hasConfiguredAccommodation(currentState) ||
      hasConfiguredClinic(currentState) ||
      hasConfiguredTripPeriod(currentState) ||
      (Array.isArray(currentState?.completedSpotIds) && currentState.completedSpotIds.length > 0),
  );
}

function resolveTripVisualPhase(summary = null, nowMs = Date.now(), currentState = state) {
  const activeData = getActiveTripData();
  const tripEntered = hasUserTripPlan(currentState);
  const nowJstDate = getJstTimeParts(nowMs).isoDate;
  const days = Array.isArray(activeData?.days) ? activeData.days : [];
  const startDate =
    (typeof currentState?.tripPeriod?.startDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(currentState.tripPeriod.startDate.trim())
      ? currentState.tripPeriod.startDate.trim()
      : '') || (days[0]?.isoDate || '');
  const endDate =
    (typeof currentState?.tripPeriod?.endDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(currentState.tripPeriod.endDate.trim())
      ? currentState.tripPeriod.endDate.trim()
      : '') || (days[days.length - 1]?.isoDate || '');
  const isAllDone = Boolean(
    tripEntered && summary && summary.totalSpots > 0 && summary.completedCount >= summary.totalSpots,
  );

  if (!tripEntered) {
    return { phase: 'pre-trip', badgeLabel: '✈️ 출발 전 준비', toneLabel: '여행 전' };
  }
  if ((endDate && nowJstDate > endDate) || isAllDone) {
    return {
      phase: 'post-trip',
      badgeLabel: isAllDone ? '🎉 일정 완주 · 귀국 완료' : '🏁 귀국 완료',
      toneLabel: '귀국 완료',
    };
  }
  if (startDate && nowJstDate < startDate) {
    const diffDays = Math.max(
      1,
      Math.round((Date.parse(`${startDate}T00:00:00Z`) - Date.parse(`${nowJstDate}T00:00:00Z`)) / 86400000),
    );
    return { phase: 'pre-trip', badgeLabel: `✈️ 출발 D-${diffDays} · 여행 전`, toneLabel: '여행 전' };
  }
  const todayDay = days.find((d) => d?.isoDate === nowJstDate) || null;
  const isFinalDay = Boolean(todayDay && endDate && todayDay.isoDate === endDate);
  const dayTag = todayDay ? ` · ${todayDay.shortLabel}${isFinalDay ? ' 귀국일' : ''}` : '';
  return { phase: 'in-trip', badgeLabel: `📍 현지 진행 중${dayTag}`, toneLabel: '현지 진행' };
}

function buildTripHeaderSummaryData(summary) {
  const activeData = getActiveTripData();
  const dest = activeData?.destination || resolveTripDestination(state);
  const tripEntered = hasUserTripPlan(state);
  const flightEntered = hasConfiguredFlightBooking(state);
  const effectiveAirline = state?.flightBooking?.airline?.trim() || activeData?.flights?.outbound?.airline || '';
  const eyebrowText = !tripEntered
    ? '항공권 입력 전 · 여행지 미설정'
    : flightEntered && effectiveAirline
      ? `${formatHeaderPeriodLabel(state.tripPeriod)} · ${effectiveAirline} 왕복 · ${summary.travelerCount}명`
      : `${formatHeaderPeriodLabel(state.tripPeriod)} · ${summary.travelerCount}명`;

  const hasDestInput = hasConfiguredFlightBooking(state) || hasConfiguredAccommodation(state);
  const titleText = !tripEntered || !hasDestInput ? '일본 여행 가이드' : `일본 여행 가이드 · ${dest.cityLabel}`;

  const isBudgetUnconfigured = summary.totalBudgetJpy <= 0 && !summary.hasExplicitBudgetKrw;
  const remainClass = !isBudgetUnconfigured && summary.isOverBudget ? 'stat-chip warn' : 'stat-chip';
  const remainLabel = isBudgetUnconfigured
    ? '예산 미입력'
    : summary.hasExplicitBudgetKrw
      ? summary.isOverBudget
        ? `${summary.travelerCount}인 초과 ${formatKrw(Math.abs(summary.remainingBudgetKrw))}`
        : `${summary.travelerCount}인 잔액 ${formatKrw(summary.remainingBudgetKrw)} (1인 ${formatKrw(summary.perPerson.remainingKrw)})`
      : summary.isOverBudget
        ? `${summary.travelerCount}인 초과 ${formatJpy(Math.abs(summary.remainingBudgetJpy))}`
        : `${summary.travelerCount}인 잔액 ${formatJpy(summary.remainingBudgetJpy)} (1인 ${formatJpy(summary.perPerson.remainingJpy)})`;
  const networkChip = isOffline
    ? '<span class="stat-chip is-offline-badge" role="status">📴 오프라인 · 지도 클릭 시 주소 복사</span>'
    : '';

  const chipsHtml = tripEntered
    ? `
      <span class="stat-chip">진행 ${summary.completedCount}/${summary.totalSpots} (${summary.progressPercent}%)</span>
      <span class="${remainClass}">${escapeHtml(remainLabel)}</span>
      ${networkChip}
    `
    : `
      <span class="stat-chip">✈️ 항공권 미입력</span>
      ${networkChip}
    `;

  const scheduleChipsHtml = (
    tripEntered
      ? networkChip
      : `<span class="stat-chip">✈️ 항공권 미입력</span>${networkChip}`
  ).trim();

  return { eyebrowText, titleText, chipsHtml, scheduleChipsHtml };
}

let scheduleHeroSlideIndex = 0;
let scheduleHeroTimerId = null;
const failedHeroSlideUrls = new Set();

function syncScheduleHeroRotation() {
  if (typeof window === 'undefined') return;
  if (scheduleHeroTimerId !== null) {
    window.clearInterval(scheduleHeroTimerId);
    scheduleHeroTimerId = null;
  }
  if (
    state.activeTab !== 'schedule' ||
    isOffline ||
    prefersReducedMotion() ||
    !Array.isArray(SCHEDULE_HERO_PHOTOS) ||
    SCHEDULE_HERO_PHOTOS.length <= 1
  ) {
    return;
  }
  scheduleHeroTimerId = window.setInterval(() => {
    if (document.hidden || state.activeTab !== 'schedule' || !mainEl) return;
    const slides = Array.from(mainEl.querySelectorAll('.schedule-hero-slide'));
    if (slides.length <= 1) return;
    const readyIndices = [];
    slides.forEach((el, idx) => {
      if (el.dataset?.heroFailed !== '1' && el.style.display !== 'none' && el.complete && el.naturalWidth > 0) {
        readyIndices.push(idx);
      }
    });
    if (readyIndices.length <= 1) return;
    const currentActivePos = readyIndices.findIndex((idx) => slides[idx].classList.contains('is-active'));
    const nextReadyIdx = readyIndices[(currentActivePos + 1) % readyIndices.length];
    scheduleHeroSlideIndex = nextReadyIdx;
    slides.forEach((el, idx) => {
      el.classList.toggle('is-active', idx === nextReadyIdx);
    });
  }, 15000);
}

function renderScheduleTopSummaryHtml(summary) {
  const { eyebrowText, titleText, scheduleChipsHtml } = buildTripHeaderSummaryData(summary);
  const phaseInfo = resolveTripVisualPhase(summary);
  const filteredHeroPhotos = Array.isArray(SCHEDULE_HERO_PHOTOS)
    ? SCHEDULE_HERO_PHOTOS.filter((photo) => !failedHeroSlideUrls.has(String(photo?.url || '').trim()))
    : [];
  const availableHeroPhotos =
    filteredHeroPhotos.length > 0 ? filteredHeroPhotos : Array.isArray(SCHEDULE_HERO_PHOTOS) ? SCHEDULE_HERO_PHOTOS : [];
  const activeHeroIdx = availableHeroPhotos.length > 0 ? scheduleHeroSlideIndex % availableHeroPhotos.length : 0;
  const slidesHtml =
    !isOffline && availableHeroPhotos.length > 0
      ? availableHeroPhotos.map(
          (photo, idx) =>
            `<img class="schedule-hero-slide ${idx === activeHeroIdx ? 'is-active' : ''}" src="${escapeHtml(photo.url)}" data-photo-title="${escapeHtml(photo.label || photo.alt || '오사카 풍경')}" data-photo-caption="일정 상단 배경 풍경" alt="" loading="${idx === activeHeroIdx ? 'eager' : 'lazy'}" decoding="async" referrerpolicy="no-referrer" />`,
        ).join('')
      : '';
  return `
    <section class="schedule-top-summary" data-trip-phase="${escapeHtml(phaseInfo.phase)}" data-hero-bg="1" data-section-key="schedule-top-summary" aria-label="여행 요약 및 현황">
      <div class="schedule-hero-backdrop" aria-hidden="true">${slidesHtml}</div>
      <div class="schedule-hero-fade" aria-hidden="true"></div>
      <div class="schedule-hero-content">
        <div class="schedule-phase-row">
          <span class="schedule-phase-pill" data-trip-phase="${escapeHtml(phaseInfo.phase)}">${escapeHtml(phaseInfo.badgeLabel)}</span>
          <p class="header-eyebrow">${escapeHtml(eyebrowText)}</p>
        </div>
        <h2 class="header-title">${escapeHtml(titleText)}</h2>
        <div class="header-chips" aria-live="polite">${scheduleChipsHtml}</div>
      </div>
    </section>
  `;
}

function renderHeaderChips(summary) {
  const { eyebrowText, titleText, chipsHtml } = buildTripHeaderSummaryData(summary);
  if (headerEyebrowEl) {
    headerEyebrowEl.textContent = eyebrowText;
  }
  if (typeof document !== 'undefined') {
    for (const el of document.querySelectorAll('.header-title')) {
      el.textContent = titleText;
    }
    document.title = titleText;
  }
  if (headerChipsEl) {
    headerChipsEl.innerHTML = chipsHtml;
  }
}

function renderOfflineStatusBanner() {
  if (!isOffline) return '';
  return `
    <section class="offline-status-banner" role="status" aria-live="polite">
      <div><strong>📴 오프라인 모드 · 저장된 일정·체크·예산 사용 가능</strong></div>
      <div class="small">인터넷이 없는 상태에서는 <strong>📍 지도</strong> 버튼을 누르면 구글맵 오류 페이지 대신 <strong>일본어 주소·장소명이 자동 복사</strong>되어 오프라인 지도 앱에 바로 붙여넣을 수 있습니다.</div>
    </section>
  `;
}

function getCurrentLocalMinutes() {
  return getJstTimeParts(Date.now()).totalMinutes;
}

function formatMinutesForTimeInput(min) {
  const num = Number(min);
  const normalized = Number.isFinite(num) ? ((Math.round(num) % 1440) + 1440) % 1440 : 9 * 60;
  const hh = String(Math.floor(normalized / 60)).padStart(2, '0');
  const mm = String(normalized % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}


function renderMapLinkAttributes({ name = '', address = '', mapQuery = '', area = '' } = {}) {
  return `data-map-link="true" data-map-name="${escapeHtml(name)}" data-map-address="${escapeHtml(address)}" data-map-query="${escapeHtml(mapQuery)}" data-map-area="${escapeHtml(area)}"`;
}

function parseOptionalBudgetInput(rawValue) {
  if (rawValue === null || rawValue === undefined) return null;
  if (typeof rawValue === 'string') {
    const cleaned = rawValue.replace(/[,\s원¥]/g, '').trim();
    if (!cleaned) return null;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : null;
  }
  const parsed = Number(rawValue);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : null;
}

function renderBudgetEditorSection(formKey, { travelerCount, totalBudgetJpy, totalBudgetKrw = null }) {
  const count = Math.max(1, Math.min(12, Math.round(Number(travelerCount) || 3)));
  const totalJpy = parseOptionalBudgetInput(totalBudgetJpy) ?? 0;
  const totalKrw = parseOptionalBudgetInput(totalBudgetKrw);
  const jpyDisplayVal = formatSpotExpenseWithCommas(totalJpy);
  const krwDisplayVal = totalKrw !== null ? formatSpotExpenseWithCommas(totalKrw) : '';

  return `
    <div class="budget-editor-box" data-budget-editor="${escapeHtml(formKey)}">
      <div class="budget-editor-head">
        <span class="field-label" style="margin:0;">환전금액 · 원화 금액 (자동 계산 없음 · 적은 대로 각각 저장)</span>
      </div>
      <input type="hidden" name="totalBudgetJpy" value="${totalJpy}" />
      <input type="hidden" name="totalBudgetKrw" value="${totalKrw !== null ? totalKrw : ''}" />
      <div class="budget-currency-pair">
        <label class="field-label">
          <span data-budget-jpy-label>${count}인 총 환전금액 (JPY · ¥)</span>
          <input type="text" inputmode="numeric" name="budgetJpyInput" data-budget-field="jpy" class="input" value="${escapeHtml(jpyDisplayVal)}" placeholder="예: 225,000" required />
        </label>
        <label class="field-label">
          <span data-budget-krw-label>${count}인 총 원화 금액 (KRW · 원)</span>
          <input type="text" inputmode="numeric" name="budgetKrwInput" data-budget-field="krw" class="input" value="${escapeHtml(krwDisplayVal)}" placeholder="예: 3,000,000 (선택)" />
        </label>
      </div>
    </div>
  `;
}

function formatFlightCostPreviewHtml(conv) {
  return `총 항공권 <strong>${formatKrw(conv.totalKrw)}</strong> (약 ${formatJpy(conv.totalJpy)}) · 1인당 <strong>${formatKrw(conv.perPersonKrw)}</strong> (약 ${formatJpy(conv.perPersonJpy)})`;
}

function renderFlightCostEditorSection(formKey, { travelerCount, krwPer100, flightCostKrw }) {
  const draft = flightCostDrafts[formKey] || { scope: 'total' };
  const scope = draft.scope === 'perPerson' ? 'perPerson' : 'total';
  const conv = computeBudgetConversion({
    scope: 'total',
    currency: 'KRW',
    amount: flightCostKrw,
    travelerCount,
    krwPer100,
  });
  const krwDisplayVal = formatSpotExpenseWithCommas(scope === 'perPerson' ? conv.perPersonKrw : conv.totalKrw);

  return `
    <div class="budget-editor-box flight-cost-box" data-flight-cost-editor="${escapeHtml(formKey)}">
      <div class="budget-editor-head">
        <span class="field-label" style="margin:0;">✈️ 항공권 결제 금액 (KRW · 원화)</span>
        <div class="budget-scope-toggle" role="group" aria-label="항공권 입력 기준 선택">
          <button type="button" class="budget-scope-btn ${scope === 'total' ? 'is-active' : ''}" data-action="toggle-flight-cost-scope" data-form-key="${escapeHtml(formKey)}" data-scope="total" aria-pressed="${String(scope === 'total')}">${conv.travelerCount}인 총액</button>
          <button type="button" class="budget-scope-btn ${scope === 'perPerson' ? 'is-active' : ''}" data-action="toggle-flight-cost-scope" data-form-key="${escapeHtml(formKey)}" data-scope="perPerson" aria-pressed="${String(scope === 'perPerson')}">1인당 금액</button>
        </div>
      </div>
      <input type="hidden" name="flightCostScope" value="${escapeHtml(scope)}" />
      <input type="hidden" name="flightCostKrw" value="${conv.totalKrw}" />
      <label class="field-label">
        <span data-flight-cost-label>${scope === 'perPerson' ? '1인당 항공권 금액 (KRW · 원)' : `${conv.travelerCount}인 총 항공권 금액 (KRW · 원)`}</span>
        <input type="text" inputmode="numeric" name="flightCostKrwInput" class="input" value="${escapeHtml(krwDisplayVal)}" placeholder="예: 1,050,000 (미포함 시 0)" />
      </label>
      <div class="budget-convert-preview" data-flight-cost-preview aria-live="polite">${formatFlightCostPreviewHtml(conv)}</div>
    </div>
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

function renderStorageBadge() {
  if (storageHealth.status === 'ok') {
    return '<span class="badge badge-saved">✓ 기기 저장됨</span>';
  }
  if (storageHealth.status === 'corrupted') {
    return '<span class="badge badge-amber">⚠️ 복구됨</span>';
  }
  return '<span class="badge badge-danger">⚠️ 임시 메모리 모드</span>';
}

function getCurrentExternalBrowserUrl() {
  return typeof window !== 'undefined' && /^https?:\/\//i.test(window.location.href)
    ? window.location.href
    : 'https://bbororo52.github.io/osaka-2n3d-trip-mate/';
}

function buildKakaoExternalOpenUrl(targetUrl = '') {
  const raw = String(targetUrl || getCurrentExternalBrowserUrl()).trim();
  if (!/^https?:\/\//i.test(raw)) return '';
  return `kakaotalk://web/openExternal?url=${encodeURIComponent(raw)}`;
}

function getInAppBrowserGuideText() {
  if (inAppBrowserInfo.isIos) {
    return '카카오톡 인앱 브라우저에서는 구글맵 열기, 일정 복사, 입국 QR 사진 업로드가 제한될 수 있습니다. 아래 버튼으로 Safari에서 열어 주세요.';
  }
  if (inAppBrowserInfo.isAndroid) {
    return '카카오톡 인앱 브라우저에서는 구글맵 열기, 일정 복사, 입국 QR 사진 업로드가 제한될 수 있습니다. 아래 버튼으로 Chrome에서 열어 주세요.';
  }
  return '카카오톡 인앱 브라우저에서는 구글맵 열기, 일정 복사, 입국 QR 사진 업로드가 제한될 수 있습니다. 아래 버튼으로 크롬·사파리에서 열어 주세요.';
}

function renderInAppBrowserBanner() {
  if (!inAppBrowserInfo.isKakaoTalk || inAppBannerDismissed) {
    return '';
  }
  const externalOpenUrl = buildKakaoExternalOpenUrl() || inAppBrowserInfo.externalOpenUrl || '';
  const externalBtnHtml = externalOpenUrl
    ? `<a class="btn btn-sm btn-primary" href="${escapeHtml(externalOpenUrl)}" rel="noopener noreferrer">🌐 외부 브라우저로 열기</a>`
    : '';
  return `
    <section class="inapp-browser-banner" role="region" aria-label="외부 브라우저 이용 안내">
      <div><strong>💬 카카오톡 인앱 브라우저 안내</strong></div>
      <div class="small">${escapeHtml(getInAppBrowserGuideText())}</div>
      <div class="inapp-browser-actions">
        ${externalBtnHtml}
        <button type="button" class="btn btn-sm btn-soft" data-action="copy-external-url">🔗 주소 복사</button>
        <button type="button" class="btn btn-sm btn-ghost" data-action="dismiss-inapp-banner">닫기</button>
      </div>
    </section>
  `;
}

function renderStorageStatusBanner() {
  if (storageHealth.status === 'ok' || storageHealth.bannerDismissed || !storageHealth.message) {
    return '';
  }
  const isDanger =
    storageHealth.status === 'quota' ||
    storageHealth.status === 'blocked' ||
    storageHealth.status === 'unavailable';
  return `
    <section class="storage-status-banner ${isDanger ? 'is-danger' : ''}" role="alert">
      <div><strong>${isDanger ? '⚠️ 임시 메모리 모드로 동작 중' : '⚠️ 손상 데이터 복구 안내'}</strong></div>
      <div class="small">${escapeHtml(storageHealth.message)}</div>
      <div class="storage-status-actions">
        <button type="button" class="btn btn-sm btn-soft" data-action="export-copy">📋 JSON 백업 복사</button>
        <button type="button" class="btn btn-sm btn-ghost" data-action="dismiss-storage-banner">닫기</button>
      </div>
    </section>
  `;
}

function saveQuickIntroDismissed(dismissed) {
  quickIntroDismissed = Boolean(dismissed);
  try {
    const store = getSafeBrowserStorage(typeof window !== 'undefined' ? window : null);
    if (store) {
      if (quickIntroDismissed) {
        store.setItem(QUICK_INTRO_DISMISSED_KEY, '1');
      } else {
        store.removeItem(QUICK_INTRO_DISMISSED_KEY);
      }
    }
  } catch {
    // ignore storage restriction
  }
}

function saveSpotlightGuideDone(done) {
  spotlightGuideDone = Boolean(done);
  try {
    const store = getSafeBrowserStorage(typeof window !== 'undefined' ? window : null);
    if (store) {
      if (spotlightGuideDone) {
        store.setItem(SPOTLIGHT_GUIDE_DONE_KEY, '1');
      } else {
        store.removeItem(SPOTLIGHT_GUIDE_DONE_KEY);
      }
    }
  } catch {
    // ignore storage restriction
  }
}

function ensureSpotlightGuideLayer() {
  if (typeof document === 'undefined' || !document.body) return null;
  let layer = document.getElementById('spotlight-guide-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'spotlight-guide-layer';
    layer.className = 'spotlight-guide-layer hidden';
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-modal', 'false');
    layer.setAttribute('aria-label', '첫 화면 3단계 가이드');
    document.body.appendChild(layer);
  }
  return layer;
}

function dismissSpotlightGuide({ markDone = true, toastMessage = '' } = {}) {
  if (spotlightGuideRepositionTimer !== null) {
    clearTimeout(spotlightGuideRepositionTimer);
    spotlightGuideRepositionTimer = null;
  }
  if (spotlightGuideRafId && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
    window.cancelAnimationFrame(spotlightGuideRafId);
    spotlightGuideRafId = 0;
  }
  spotlightGuideActive = false;
  if (markDone) saveSpotlightGuideDone(true);
  renderSpotlightGuide();
  if (toastMessage) showToast(toastMessage);
}

function resolveSpotlightTarget(stepIdx) {
  if (typeof mainEl === 'undefined' || !mainEl) return null;
  const clamped = Math.max(0, Math.min(SPOTLIGHT_GUIDE_STEPS.length - 1, Number(stepIdx) || 0));
  for (let offset = 0; offset < SPOTLIGHT_GUIDE_STEPS.length; offset += 1) {
    const idx = (clamped + offset) % SPOTLIGHT_GUIDE_STEPS.length;
    const step = SPOTLIGHT_GUIDE_STEPS[idx];
    const selectors = String(step?.selector || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    for (const sel of selectors) {
      const el = mainEl.querySelector(sel);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return { index: idx, step, element: el };
      }
    }
  }
  return null;
}

function positionSpotlightGuide({ scrollTarget = false } = {}) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const layer = document.getElementById('spotlight-guide-layer');
  if (!layer || layer.classList.contains('hidden')) return;
  const resolved = resolveSpotlightTarget(spotlightGuideStep);
  if (!resolved) {
    layer.classList.add('hidden');
    layer.innerHTML = '';
    return;
  }
  const { element } = resolved;
  const ring = layer.querySelector('.spotlight-ring');
  const bubble = layer.querySelector('.spotlight-bubble');
  if (!ring || !bubble) return;

  const vw = window.innerWidth || document.documentElement?.clientWidth || 360;
  const vh = window.innerHeight || document.documentElement?.clientHeight || 800;
  let rect = element.getBoundingClientRect();

  if (scrollTarget && (rect.top < 72 || rect.bottom > vh - 190)) {
    try {
      element.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'center',
      });
    } catch {
      element.scrollIntoView();
    }
    if (spotlightGuideRepositionTimer !== null) clearTimeout(spotlightGuideRepositionTimer);
    spotlightGuideRepositionTimer = setTimeout(() => {
      spotlightGuideRepositionTimer = null;
      positionSpotlightGuide({ scrollTarget: false });
    }, prefersReducedMotion() ? 20 : 260);
    rect = element.getBoundingClientRect();
  }

  const pad = 4;
  const ringLeft = Math.max(4, Math.round(rect.left - pad));
  const ringTop = Math.max(4, Math.round(rect.top - pad));
  const ringRight = Math.min(vw - 4, Math.round(rect.right + pad));
  const ringBottom = Math.min(vh - 4, Math.round(rect.bottom + pad));
  const ringWidth = Math.max(24, ringRight - ringLeft);
  const ringHeight = Math.max(24, ringBottom - ringTop);

  ring.style.left = `${ringLeft}px`;
  ring.style.top = `${ringTop}px`;
  ring.style.width = `${ringWidth}px`;
  ring.style.height = `${ringHeight}px`;

  const bubbleRect = bubble.getBoundingClientRect();
  const bubbleWidth = bubbleRect.width || Math.min(332, vw - 24);
  const bubbleHeight = bubbleRect.height || 176;
  const gap = 12;
  const bottomSafeLimit = vh - 78;

  const spaceBelow = bottomSafeLimit - (ringBottom + gap);
  const spaceAbove = ringTop - gap - 12;
  const placeBelow = spaceBelow >= bubbleHeight || spaceBelow >= spaceAbove;
  const bubbleTop = placeBelow
    ? Math.max(12, Math.min(bottomSafeLimit - bubbleHeight, ringBottom + gap))
    : Math.max(12, Math.min(bottomSafeLimit - bubbleHeight, ringTop - gap - bubbleHeight));

  const targetCenterX = ringLeft + ringWidth / 2;
  const bubbleLeft = Math.max(12, Math.min(vw - bubbleWidth - 12, Math.round(targetCenterX - bubbleWidth / 2)));
  const arrowLeft = Math.max(20, Math.min(bubbleWidth - 20, Math.round(targetCenterX - bubbleLeft)));

  bubble.dataset.placement = placeBelow ? 'below' : 'above';
  bubble.style.left = `${bubbleLeft}px`;
  bubble.style.top = `${Math.round(bubbleTop)}px`;
  bubble.style.setProperty('--spotlight-arrow-left', `${arrowLeft}px`);
}

function renderSpotlightGuide({ scrollTarget = false } = {}) {
  const layer = typeof document !== 'undefined' ? document.getElementById('spotlight-guide-layer') : null;
  const shouldShow =
    spotlightGuideActive &&
    state?.activeTab === 'schedule' &&
    hasUserTripPlan(state) &&
    !hasBlockingOverlayOpen();

  if (!shouldShow) {
    if (layer) {
      layer.classList.add('hidden');
      layer.innerHTML = '';
    }
    return;
  }

  const resolved = resolveSpotlightTarget(spotlightGuideStep);
  if (!resolved) {
    if (layer) {
      layer.classList.add('hidden');
      layer.innerHTML = '';
    }
    return;
  }

  spotlightGuideStep = resolved.index;
  const { index, step } = resolved;
  const total = SPOTLIGHT_GUIDE_STEPS.length;
  const isLast = index >= total - 1;
  const activeLayer = layer || ensureSpotlightGuideLayer();
  if (!activeLayer) return;

  const dotsHtml = SPOTLIGHT_GUIDE_STEPS.map(
    (item, dotIdx) =>
      `<span class="spotlight-dot${dotIdx === index ? ' is-active' : ''}" aria-hidden="true"></span>`,
  ).join('');

  activeLayer.innerHTML = `
    <div class="spotlight-ring" aria-hidden="true"></div>
    <div class="spotlight-bubble" data-step-index="${index}" data-step-id="${escapeHtml(step.id)}" data-placement="below">
      <span class="spotlight-arrow" aria-hidden="true"></span>
      <div class="spotlight-head">
        <span class="spotlight-step-badge">${index + 1}/${total} · ${escapeHtml(step.badge)}</span>
        <div class="spotlight-head-right">
          <span class="spotlight-dots">${dotsHtml}</span>
          <button type="button" class="spotlight-close-btn" data-action="spotlight-dismiss" aria-label="가이드 닫기">✕</button>
        </div>
      </div>
      <h3 class="spotlight-title">${escapeHtml(step.title)}</h3>
      <p class="spotlight-desc">${escapeHtml(step.desc)}</p>
      <div class="spotlight-actions">
        ${
          index === 0
            ? `<button type="button" class="btn btn-sm btn-ghost" data-action="spotlight-dismiss">건너뛰기</button>`
            : `<button type="button" class="btn btn-sm btn-ghost" data-action="spotlight-prev">이전</button>`
        }
        ${
          isLast
            ? `<button type="button" class="btn btn-sm btn-primary" data-action="spotlight-dismiss" data-spotlight-complete="1">시작하기</button>`
            : `<button type="button" class="btn btn-sm btn-primary" data-action="spotlight-next">다음 (${index + 1}/${total})</button>`
        }
      </div>
    </div>
  `;
  activeLayer.classList.remove('hidden');

  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    if (spotlightGuideRafId) window.cancelAnimationFrame(spotlightGuideRafId);
    spotlightGuideRafId = window.requestAnimationFrame(() => {
      spotlightGuideRafId = 0;
      positionSpotlightGuide({ scrollTarget });
    });
  } else {
    positionSpotlightGuide({ scrollTarget });
  }
}

function startSpotlightGuide({ force = false, scrollTarget = false } = {}) {
  if (!force && spotlightGuideDone) return;
  if (force) saveSpotlightGuideDone(false);
  spotlightGuideStep = 0;
  spotlightGuideActive = true;
  renderSpotlightGuide({ scrollTarget });
}

const ZONE_THUMBNAIL_THEMES = Object.freeze({
  'dotonbori-namba': {
    key: 'dotonbori-namba',
    label: '도톤보리·난바',
    shortLabel: '도톤보리',
    icon: '🦀',
    from: '#d94e28',
    to: '#ea580c',
  },
  'shinsaibashi-horie': {
    key: 'shinsaibashi-horie',
    label: '신사이바시·호리에',
    shortLabel: '신사이바시',
    icon: '🛍️',
    from: '#6366f1',
    to: '#4f46e5',
  },
  umeda: {
    key: 'umeda',
    label: '우메다',
    shortLabel: '우메다',
    icon: '🌃',
    from: '#1e3a8a',
    to: '#0f766e',
  },
  'kuromon-namba': {
    key: 'kuromon-namba',
    label: '구로몬·니폰바시',
    shortLabel: '구로몬시장',
    icon: '🍣',
    from: '#b45309',
    to: '#d97706',
  },
  shinsekai: {
    key: 'shinsekai',
    label: '신세카이·텐노지',
    shortLabel: '신세카이',
    icon: '🗼',
    from: '#be123c',
    to: '#e11d48',
  },
  castle: {
    key: 'castle',
    label: '오사카성·모리노미야',
    shortLabel: '오사카성',
    icon: '🏯',
    from: '#0f766e',
    to: '#15803d',
  },
  airport: {
    key: 'airport',
    label: '간사이공항·린쿠',
    shortLabel: '간사이공항',
    icon: '✈️',
    from: '#0369a1',
    to: '#1d4ed8',
  },
  'osaka-default': {
    key: 'osaka-default',
    label: '오사카',
    shortLabel: '오사카',
    icon: '📍',
    from: '#475569',
    to: '#334155',
  },
});

function resolvePhotoZoneTheme({ zone = '', area = '', title = '', category = '' } = {}) {
  const cleanZone = typeof zone === 'string' ? zone.trim() : '';
  if (cleanZone && ZONE_THUMBNAIL_THEMES[cleanZone]) {
    return ZONE_THUMBNAIL_THEMES[cleanZone];
  }
  const combined = `${area} ${title} ${category}`;
  if (/도톤보리|난바|호젠지|돈키호테|에비스바시/i.test(combined)) {
    return ZONE_THUMBNAIL_THEMES['dotonbori-namba'];
  }
  if (/신사이바시|호리에|아메리카무라|아메무라|헨나/i.test(combined)) {
    return ZONE_THUMBNAIL_THEMES['shinsaibashi-horie'];
  }
  if (/우메다|스카이빌딩|공중정원|한큐|오사카역|키지|카메스시|그란비아/i.test(combined)) {
    return ZONE_THUMBNAIL_THEMES.umeda;
  }
  if (/구로몬|니폰바시|닛폰바시|덴덴타운/i.test(combined)) {
    return ZONE_THUMBNAIL_THEMES['kuromon-namba'];
  }
  if (/신세카이|텐노지|츠텐카쿠|도부쓰엔마에|치토세/i.test(combined)) {
    return ZONE_THUMBNAIL_THEMES.shinsekai;
  }
  if (/오사카성|천수각|모리노미야/i.test(combined)) {
    return ZONE_THUMBNAIL_THEMES.castle;
  }
  if (/간사이|공항|KIX|ITM|라피트|항공|출국|입국|린쿠/i.test(combined)) {
    return ZONE_THUMBNAIL_THEMES.airport;
  }
  return ZONE_THUMBNAIL_THEMES['osaka-default'];
}

function buildPlaceFallbackArtDataUrl(category = '', title = '', zoneTheme = null) {
  const theme = zoneTheme || resolvePhotoZoneTheme({ title, category });
  const safeCat = String(category || theme.label || '오사카').slice(0, 14);
  const safeTitle = String(title || '여행 스팟').slice(0, 22);
  const zoneLabel = String(theme.label || '오사카').slice(0, 16);
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${theme.from}"/><stop offset="100%" stop-color="${theme.to}"/></linearGradient></defs><rect width="640" height="320" fill="url(#g)"/><circle cx="560" cy="60" r="90" fill="#ffffff" fill-opacity="0.12"/><circle cx="90" cy="280" r="110" fill="#ffffff" fill-opacity="0.09"/><text x="36" y="122" font-family="sans-serif" font-size="22" font-weight="700" fill="#ffffff" fill-opacity="0.92">${esc(theme.icon)} ${esc(zoneLabel)} · ${esc(safeCat)}</text><text x="36" y="176" font-family="sans-serif" font-size="30" font-weight="800" fill="#ffffff">${esc(safeTitle)}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function resolveGmapsApiUrl() {
  if (typeof window === 'undefined') return '/api/resolve-gmaps';
  const host = String(window.location.hostname || '').toLowerCase();
  if (window.location.protocol === 'file:' || host === '127.0.0.1' || host === 'localhost' || host.endsWith('github.io')) {
    return 'https://osaka-2n3d-trip-mate.cookai.workers.dev/api/resolve-gmaps';
  }
  return '/api/resolve-gmaps';
}

function resolvePlacePhotoApiBase() {
  if (typeof window === 'undefined') return '';
  if (window.location.protocol === 'file:') {
    return 'https://osaka-2n3d-trip-mate.cookai.workers.dev/api/place-photo';
  }
  const host = String(window.location.hostname || '').toLowerCase();
  if (host === '127.0.0.1' || host === 'localhost') {
    return '';
  }
  if (host.endsWith('github.io')) {
    return 'https://osaka-2n3d-trip-mate.cookai.workers.dev/api/place-photo';
  }
  return '/api/place-photo';
}

function renderMagazinePhotoHtml({
  media = null,
  title = '',
  category = '',
  zone = '',
  area = '',
  mapQuery = '',
  address = '',
  variant = 'spot',
  topBadgeHtml = '',
  overlayLeftHtml = '',
  overlayRightHtml = '',
} = {}) {
  const resolvedMedia = media && media.photoUrl ? media : resolvePlaceMedia({ name: title, category, area, zone });
  const zoneTheme = resolvePhotoZoneTheme({ zone, area, title, category });
  const fallbackSvg = buildPlaceFallbackArtDataUrl(resolvedMedia.kindLabel || category, title, zoneTheme);
  const offlineNow = isOffline || (typeof navigator !== 'undefined' && navigator.onLine === false);
  const rawInitialSrc = offlineNow ? fallbackSvg : resolvedMedia.photoUrl || fallbackSvg;
  const initialSrc =
    rawInitialSrc && !rawInitialSrc.startsWith('data:') && isOgPhotoFailed(rawInitialSrc)
      ? fallbackSvg
      : rawInitialSrc;
  const officialUrl = normalizeOgPhotoKey(resolvedMedia.officialSiteUrl);
  const cachedOg = officialUrl && !isOgPhotoFailed(officialUrl) ? ogPhotoMemoryCache.get(officialUrl) || '' : '';
  const apiBase = resolvePlacePhotoApiBase();
  const displaySrc =
    !offlineNow && cachedOg && apiBase
      ? `${apiBase}?mode=image&img=${encodeURIComponent(cachedOg)}`
      : initialSrc;
  const isCompactThumb = variant === 'reco-split' || variant === 'planb-thumb';
  const useFallbackInitially = offlineNow || !displaySrc || displaySrc === fallbackSvg;
  const isAlreadyLoaded = !useFallbackInitially && isMagazinePhotoLoaded(displaySrc);

  const photoTitle = title || category || '대표 사진';
  const photoCaption = category && category !== title ? category : '';
  const resolvedMapQuery = String(mapQuery || address || title || area || '').trim();
  const placeInfoUrl = buildGoogleMapsPlaceUrl(resolvedMapQuery);
  const placeMapAttrs = renderMapLinkAttributes({
    name: photoTitle,
    address,
    mapQuery: resolvedMapQuery,
    area,
  });

  return `
    <a
      class="magazine-card-media is-${escapeHtml(variant)}${useFallbackInitially ? ' is-photo-fallback' : isAlreadyLoaded ? ' is-photo-loaded' : ' is-photo-loading'}"
      href="${escapeHtml(placeInfoUrl)}"
      ${placeMapAttrs}
      data-place-photo-link="true"
      data-zone-theme="${escapeHtml(zoneTheme.key)}"
      data-photo-title="${escapeHtml(photoTitle)}"
      data-photo-caption="${escapeHtml(photoCaption)}"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="${escapeHtml(`${photoTitle} 구글맵 장소 정보 보기`)}"
    >
      <img
        class="magazine-photo-img"
        src="${escapeHtml(displaySrc)}"
        data-fallback-src="${escapeHtml(fallbackSvg)}"
        data-official-site-url="${escapeHtml(officialUrl)}"
        ${useFallbackInitially ? 'data-fallback-applied="1"' : ''}
        alt="${escapeHtml(photoTitle)}"
        loading="eager"
        decoding="async"
        referrerpolicy="no-referrer"
      />
      <div
        class="zone-fallback-thumb-card is-zone-${escapeHtml(zoneTheme.key)}${isCompactThumb ? ' is-compact' : ''}"
        data-zone-theme="${escapeHtml(zoneTheme.key)}"
        aria-hidden="true"
      >
        <div class="zone-fallback-thumb-top">
          <span class="zone-fallback-thumb-icon">${escapeHtml(zoneTheme.icon)}</span>
          <span class="zone-fallback-thumb-zone">${escapeHtml(isCompactThumb ? zoneTheme.shortLabel : zoneTheme.label)}</span>
        </div>
        <div class="zone-fallback-thumb-title">${escapeHtml(photoTitle)}</div>
        ${!isCompactThumb && category ? `<div class="zone-fallback-thumb-meta">${escapeHtml(category)}</div>` : ''}
      </div>
      <div class="magazine-media-scrim" aria-hidden="true"></div>
      ${topBadgeHtml ? `<div class="magazine-media-top-badge">${topBadgeHtml}</div>` : ''}
      ${
        overlayLeftHtml || overlayRightHtml
          ? `
            <div class="magazine-media-overlay">
              <div class="magazine-overlay-left">${overlayLeftHtml}</div>
              <div class="magazine-overlay-right">${overlayRightHtml}</div>
            </div>
          `
          : ''
      }
    </a>
  `;
}

function applyMagazinePhotoFallback(img) {
  if (!img || !img.classList?.contains('magazine-photo-img')) return;
  const failedSrc = normalizeOgPhotoKey(img.getAttribute('src') || '');
  const officialSiteUrl = normalizeOgPhotoKey(img.dataset?.officialSiteUrl || '');
  if (failedSrc && !failedSrc.startsWith('data:')) {
    if (failedSrc.includes('mode=image') && officialSiteUrl) {
      markOgPhotoFailed(officialSiteUrl);
    } else {
      markOgPhotoFailed(failedSrc);
    }
  }
  const mediaBox = typeof img.closest === 'function' ? img.closest('.magazine-card-media') : null;
  if (mediaBox) {
    mediaBox.classList.remove('is-photo-loading', 'is-photo-loaded');
    mediaBox.classList.add('is-photo-fallback');
  }
  if (img.dataset?.fallbackSrc && img.dataset.fallbackApplied !== '1') {
    img.dataset.fallbackApplied = '1';
    img.src = img.dataset.fallbackSrc;
  }
}

function fetchWithTimeout(url, options = {}, timeoutMs = 7000) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timerId =
    controller && typeof setTimeout === 'function'
      ? setTimeout(() => {
          try {
            controller.abort();
          } catch {
            // ignore abort error
          }
        }, timeoutMs)
      : null;
  const fetchOptions = controller ? { ...options, signal: controller.signal } : options;
  return Promise.resolve()
    .then(() => fetch(url, fetchOptions))
    .finally(() => {
      if (timerId !== null && typeof clearTimeout === 'function') {
        clearTimeout(timerId);
      }
    });
}

function hydrateOfficialOgPhotosInDom(rootEl = mainEl) {
  if (typeof window === 'undefined') return;
  const scopeEl = rootEl || mainEl || document;
  if (!scopeEl) return;
  const offlineNow = isOffline || (typeof navigator !== 'undefined' && navigator.onLine === false);
  for (const img of scopeEl.querySelectorAll('img.magazine-photo-img')) {
    const mediaBox = img.closest?.('.magazine-card-media');
    if (offlineNow || (img.complete && img.naturalWidth === 0) || img.dataset?.fallbackApplied === '1') {
      applyMagazinePhotoFallback(img);
    } else if (img.complete && img.naturalWidth > 0) {
      markMagazinePhotoLoaded(img.getAttribute('src') || '');
      mediaBox?.classList.remove('is-photo-fallback', 'is-photo-loading');
      mediaBox?.classList.add('is-photo-loaded');
    } else if (mediaBox && img.dataset?.photoLoadBound !== '1') {
      img.dataset.photoLoadBound = '1';
      if (!isMagazinePhotoLoaded(img.getAttribute('src') || '')) {
        mediaBox.classList.add('is-photo-loading');
      }
      img.addEventListener(
        'load',
        () => {
          if (img.dataset.fallbackApplied !== '1' && img.naturalWidth > 0) {
            markMagazinePhotoLoaded(img.getAttribute('src') || '');
            mediaBox.classList.remove('is-photo-fallback', 'is-photo-loading');
            mediaBox.classList.add('is-photo-loaded');
          }
        },
        { once: true },
      );
      img.addEventListener(
        'error',
        () => {
          applyMagazinePhotoFallback(img);
        },
        { once: true },
      );
    }
  }
  if (offlineNow) return;
  const apiBase = resolvePlacePhotoApiBase();
  if (!apiBase || placePhotoEndpointUnavailable || typeof fetch !== 'function') return;

  const swapPhotoWithoutFlicker = (el, proxySrc) => {
    const mediaBox = el.closest?.('.magazine-card-media');
    const currentVisible =
      mediaBox?.classList.contains('is-photo-loaded') || (el.complete && el.naturalWidth > 0);
    if (isMagazinePhotoLoaded(proxySrc)) {
      mediaBox?.classList.remove('is-photo-fallback', 'is-photo-loading');
      mediaBox?.classList.add('is-photo-loaded');
      el.src = proxySrc;
      return;
    }
    if (currentVisible && typeof Image === 'function') {
      const preloader = new Image();
      preloader.referrerPolicy = 'no-referrer';
      preloader.onload = () => {
        if (el.dataset.fallbackApplied === '1' || preloader.naturalWidth <= 0) return;
        markMagazinePhotoLoaded(proxySrc);
        mediaBox?.classList.remove('is-photo-fallback', 'is-photo-loading');
        mediaBox?.classList.add('is-photo-loaded');
        el.src = proxySrc;
      };
      preloader.onerror = () => {
        mediaBox?.classList.remove('is-photo-loading');
      };
      preloader.src = proxySrc;
      return;
    }
    mediaBox?.classList.add('is-photo-loading');
    el.addEventListener(
      'load',
      () => {
        if (el.dataset.fallbackApplied !== '1' && el.naturalWidth > 0) {
          markMagazinePhotoLoaded(proxySrc);
          mediaBox?.classList.remove('is-photo-fallback', 'is-photo-loading');
          mediaBox?.classList.add('is-photo-loaded');
        }
      },
      { once: true },
    );
    el.addEventListener(
      'error',
      () => {
        mediaBox?.classList.remove('is-photo-loading');
      },
      { once: true },
    );
    el.src = proxySrc;
  };

  for (const img of scopeEl.querySelectorAll('img.magazine-photo-img[data-official-site-url]')) {
    const siteUrl = normalizeOgPhotoKey(img.dataset.officialSiteUrl || '');
    if (!siteUrl || isOgPhotoFailed(siteUrl)) continue;
    const cached = ogPhotoMemoryCache.get(siteUrl);
    if (cached === '') continue;
    if (cached) {
      const proxySrc = `${apiBase}?mode=image&img=${encodeURIComponent(cached)}`;
      if (img.getAttribute('src') !== proxySrc && img.dataset.fallbackApplied !== '1') {
        swapPhotoWithoutFlicker(img, proxySrc);
      }
      continue;
    }
    if (ogPhotoInFlight.has(siteUrl)) continue;
    ogPhotoInFlight.add(siteUrl);
    fetchWithTimeout(`${apiBase}?url=${encodeURIComponent(siteUrl)}`, {}, 7000)
      .then((res) => {
        if (!res) return null;
        if (res.status === 404) {
          const ct = String(res.headers?.get?.('content-type') || '').toLowerCase();
          if (!ct.includes('application/json')) {
            placePhotoEndpointUnavailable = true;
          }
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then((data) => {
        const ogUrl = data?.ok && typeof data.imageUrl === 'string' ? data.imageUrl : '';
        if (!ogUrl) {
          markOgPhotoFailed(siteUrl);
          return;
        }
        ogPhotoMemoryCache.set(siteUrl, ogUrl);
        const proxySrc = `${apiBase}?mode=image&img=${encodeURIComponent(ogUrl)}`;
        const targetImgs = new Set([
          ...(mainEl ? mainEl.querySelectorAll('img.magazine-photo-img[data-official-site-url]') : []),
          ...(planBSheetBodyEl ? planBSheetBodyEl.querySelectorAll('img.magazine-photo-img[data-official-site-url]') : []),
        ]);
        for (const el of targetImgs) {
          if (normalizeOgPhotoKey(el.dataset.officialSiteUrl) === siteUrl && !el.dataset.fallbackApplied) {
            swapPhotoWithoutFlicker(el, proxySrc);
          }
        }
      })
      .catch(() => {
        markOgPhotoFailed(siteUrl);
      })
      .finally(() => {
        ogPhotoInFlight.delete(siteUrl);
      });
  }
}

function renderQuickIntroCardHtml() {
  if (quickIntroDismissed) return '';
  const steps = [
    {
      title: '1. 항공권 입력 · 자동 일정 세팅',
      desc: '항공권 사진이나 예약을 입력하면 날짜·공항 이동·숙소 동선이 자동으로 맞춰집니다.',
      tag: '✈️ 빠른 시작',
    },
    {
      title: '2. Plan B·우천 교체 & 지출·면세',
      desc: '줄이 길거나 비 올 때 1탭으로 대안 교체하고, 쇼핑 ¥5,000+ 지출은 면세 대상을 자동 표시합니다.',
      tag: '🍽️·🛂 현장 대응',
    },
    {
      title: '3. GPS 도착 · 주변 맛집 추천 알림',
      desc: '이동 중 반경 도착 알림과 주변 음식점·관광지 추천을 거리순·영업상태 배지로 바로 확인하세요.',
      tag: '📍 실시간 동행',
    },
  ];
  const idx = Math.max(0, Math.min(steps.length - 1, Number(quickIntroStep) || 0));
  const cur = steps[idx];
  return `
    <section class="card quick-intro-card" data-section-key="quick-intro-guide" aria-label="첫 사용 10초 3단계 퀵 가이드">
      <div class="quick-intro-head">
        <span class="badge badge-accent">${escapeHtml(cur.tag)} · 10초 가이드 (${idx + 1}/3)</span>
        <div class="quick-intro-dots" aria-hidden="true">
          ${steps.map((_, i) => `<span class="quick-intro-dot ${i === idx ? 'is-active' : ''}"></span>`).join('')}
        </div>
      </div>
      <h3 class="quick-intro-title">${escapeHtml(cur.title)}</h3>
      <p class="small muted quick-intro-desc">${escapeHtml(cur.desc)}</p>
      <div class="quick-intro-actions">
        ${
          idx > 0
            ? '<button type="button" class="btn btn-sm btn-ghost" data-action="quick-intro-prev">← 이전</button>'
            : ''
        }
        ${
          idx < steps.length - 1
            ? '<button type="button" class="btn btn-sm btn-primary" data-action="quick-intro-next">다음 →</button>'
            : '<button type="button" class="btn btn-sm btn-matcha" data-action="dismiss-quick-intro">✓ 시작하기</button>'
        }
        <button type="button" class="btn btn-sm btn-ghost" data-action="dismiss-quick-intro">다시 보지 않기</button>
      </div>
    </section>
  `;
}

function renderProgressFillStyle(percent) {
  const num = Number(percent);
  const clamped = Number.isFinite(num) ? Math.max(0, Math.min(100, num)) : 0;
  return `transform:scaleX(${(clamped / 100).toFixed(4)});`;
}

function renderTravelStepsHtml(view) {
  if (view.completed || view.skipped || !view.travelSteps?.length) return '';
  return `<span class="travel-steps">${view.travelSteps
    .map((st) => `<span><strong>${escapeHtml(st.time)}</strong> ${escapeHtml(st.label)}</span>`)
    .join('')}</span>`;
}

function renderTrainTimetableRowsHtml(timetables) {
  if (!Array.isArray(timetables) || timetables.length === 0) return '';
  return timetables
    .map((tbl) => {
      const chipsHtml = tbl.isAfterLastTrain
        ? '<span class="badge badge-danger">막차 종료 (택시 이동 권장)</span>'
        : tbl.nextDepartures
            .map(
              (d) =>
                `<span class="badge ${d.waitMin <= 15 ? 'badge-matcha' : ''}">${escapeHtml(d.time)} (${d.waitMin === 0 ? '곧 출발' : `${d.waitMin}분 후`})</span>`,
            )
            .join('');
      return `
        <div class="train-timetable-row">
          <div class="input-row" style="justify-content:space-between;gap:6px;">
            <strong class="small">${escapeHtml(tbl.lineName)}</strong>
            <span class="badge">약 ${Number(tbl.durationMin || 0)}분</span>
          </div>
          <div class="small muted">${escapeHtml(tbl.direction)} · 첫차 ${escapeHtml(tbl.firstTrain)} / 막차 ${escapeHtml(tbl.lastTrain)}</div>
          <div class="train-time-chips">${chipsHtml}</div>
          ${tbl.note ? `<div class="small muted">💡 ${escapeHtml(tbl.note)}</div>` : ''}
          ${
            tbl.liveUrl
              ? `<div><a class="btn btn-sm btn-ghost" href="${escapeHtml(tbl.liveUrl)}" target="_blank" rel="noopener noreferrer">🌐 실시간 열차 시간표 확인</a></div>`
              : ''
          }
        </div>
      `;
    })
    .join('');
}

function renderTrainTimetableDetailsHtml(timetables, detailsKey, summaryTitle = '🕒 열차 시간표 · 다음 출발편 보기') {
  const rowsHtml = renderTrainTimetableRowsHtml(timetables);
  if (!rowsHtml) return '';

  return `
    <details class="inline-details train-timetable-details" data-details-key="${escapeHtml(detailsKey)}">
      <summary class="inline-details-summary">${escapeHtml(summaryTitle)}</summary>
      <div class="inline-details-body">
        <div class="train-timetable-list">${rowsHtml}</div>
      </div>
    </details>
  `;
}

function renderTransitNextDeparturesHtml(
  resolved,
  activeData,
  { transitOption = null, fallbackMinutes = null, isoDate = '' } = {},
) {
  const opt = transitOption || resolved?.activeTransit;
  const info = getNextDeparturesForTransitOption(opt, resolved, activeData, state, {
    count: 2,
    fallbackMinutes: fallbackMinutes ?? getCurrentLocalMinutes(),
    isoDate,
  });
  if (!info) return '';

  if (info.isAfterLastTrain) {
    return `
      <div class="transit-next-departures is-after-last" data-transit-timetable-id="${escapeHtml(info.timetableId)}">
        ⚠️ ${escapeHtml(info.baseTime)} 이후 운행 종료 (막차 ${escapeHtml(info.lastTrain)}) · 택시 이용 권장
      </div>
    `;
  }

  const chipsHtml = info.departures
    .map(
      (d, idx) => `
        <div class="transit-next-dep-chip ${idx === 0 ? 'is-first' : ''}">
          <strong class="transit-next-dep-time">${escapeHtml(d.time)} → ${escapeHtml(d.arriveTime)}</strong>
          <span class="transit-next-dep-meta">${d.waitMin === 0 ? '곧 출발' : `${d.waitMin}분 후`} · ${d.rideMin}분</span>
        </div>
      `,
    )
    .join('');

  const headLabel = info.baseReason
    ? `${info.baseTime} ${info.baseReason} · 빠른 ${info.departures.length}편`
    : `${info.baseTime} 이후 빠른 ${info.departures.length}편`;

  return `
    <div class="transit-next-departures" data-transit-timetable-id="${escapeHtml(info.timetableId)}" aria-label="${escapeHtml(info.lineName)} 다음 빠른 출발편">
      <div class="transit-next-dep-head">
        <span>🚆 <strong>${escapeHtml(headLabel)}</strong></span>
        <span class="small muted">${escapeHtml(info.lineName)}${info.isHoliday ? ' · 휴일' : ''}</span>
      </div>
      <div class="transit-next-dep-list">${chipsHtml}</div>
    </div>
  `;
}

function renderScheduleBizWarningBadgesHtml(warnings = []) {
  if (!Array.isArray(warnings) || warnings.length === 0) return '';
  return warnings
    .map(
      (w) =>
        `<span class="badge ${w.severity === 'danger' ? 'badge-danger' : 'badge-amber'} schedule-biz-warning-badge is-${escapeHtml(w.type)}" data-biz-warning="${escapeHtml(w.type)}" title="${escapeHtml(w.detail || w.label)}">${escapeHtml(w.label)}</span>`,
    )
    .join('');
}

function renderPassportDepartureReminderHtml(resolved, { variant = 'card' } = {}) {
  const reminder = getSpotContextualReminder(resolved, state);
  if (!reminder) return '';
  const dismissKey = getSpotReminderDismissKey(resolved, reminder);
  const toneClass = reminder.tone ? ` is-tone-${escapeHtml(reminder.tone)}` : '';
  return `
    <div class="passport-depart-reminder is-${escapeHtml(variant)}${reminder.isFinalDay ? ' is-final-day' : ''}${toneClass}" data-reminder-kind="${escapeHtml(reminder.kind || '')}" data-reminder-key="${escapeHtml(dismissKey)}" role="note" aria-label="${escapeHtml(reminder.badge)}">
      <span class="passport-depart-icon" aria-hidden="true">${escapeHtml(reminder.icon || '🛂')}</span>
      <div class="passport-depart-body">
        <strong>${escapeHtml(reminder.badge)}</strong>
        <span class="passport-depart-text">${escapeHtml(reminder.text)}</span>
      </div>
      ${
        dismissKey
          ? `<button type="button" class="passport-depart-dismiss-btn" data-action="dismiss-spot-reminder" data-reminder-key="${escapeHtml(dismissKey)}" aria-label="${escapeHtml(reminder.badge)} 알림 닫기" title="알림 닫기">✕</button>`
          : ''
      }
    </div>
  `;
}

function renderNowLateNightReturnCardHtml(resolved, activeData, nowMs = Date.now()) {
  const card = buildLateNightNowReturnCard({
    state,
    tripData: activeData,
    resolvedSpot: resolved,
    gpsCoords: gpsState.coords || null,
    nowMs,
  });
  if (!card) return '';
  const hotelName = card.taxiCard?.hotelName || '숙소';
  const jpText = card.taxiCard?.jpDisplayText || '難波駅までお願いします。';
  const hotelMapUrl = card.taxiCard?.mapUrl || buildGoogleMapsUrl('Namba Station Osaka');
  return `
    <section class="now-latenight-card is-${escapeHtml(card.lastTrainStatus)}" role="region" aria-label="밤 9시 이후 심야 숙소 복귀 모드">
      <div class="now-latenight-head">
        <div class="now-latenight-title-wrap">
          <span class="now-latenight-badge">🌙 심야 복귀 모드</span>
          <span class="small muted">${escapeHtml(card.locationSourceLabel)}${card.distanceLabel ? ` · ${escapeHtml(card.distanceLabel)}` : ''}</span>
        </div>
        <span class="small muted">${escapeHtml(card.jstClock)} JST</span>
      </div>
      <div class="now-latenight-grid">
        <div class="now-latenight-kpi">
          <div class="now-latenight-kpi-label">🚇 숙소행 막차</div>
          <div class="now-latenight-kpi-value">${escapeHtml(card.lastTrainRemainingLabel)}</div>
          <div class="small muted">${escapeHtml(card.lastTrainLineLabel)} · 도보 약 ${card.walkMinutes}분</div>
        </div>
        <div class="now-latenight-kpi">
          <div class="now-latenight-kpi-label">🚕 택시 예상 요금</div>
          <div class="now-latenight-kpi-value">약 ${formatJpy(card.taxiFareJpy)}</div>
          <div class="small muted">약 ${formatKrw(card.taxiFareKrw)} · 1인 ${formatJpy(card.perPersonTaxiJpy)}${card.isLateNightSurcharge ? ' (심야+20%)' : ''}</div>
        </div>
      </div>
      <div class="now-latenight-hotel-box">
        <div class="now-latenight-hotel-head">
          <strong class="small">🏨 ${escapeHtml(hotelName)}</strong>
          <span class="small muted">기사님 제시 카드</span>
        </div>
        <div class="now-latenight-jp" lang="ja">${escapeHtml(jpText)}</div>
        <div class="now-latenight-actions">
          <button type="button" class="btn btn-sm btn-primary" data-action="open-taxi-hotel-card" data-present-mode="1">🚕 기사님께 크게 보기</button>
          <a class="btn btn-sm btn-soft" href="${escapeHtml(hotelMapUrl)}" target="_blank" rel="noopener noreferrer">🗺️ 숙소 길찾기</a>
        </div>
      </div>
    </section>
  `;
}

function renderNowBanner(nowInfo, summary, activeData, nowMs = Date.now()) {
  const travelerCount = summary.travelerCount;
  const storageBadgeHtml = renderStorageBadge();
  const nowProgressHtml = `
    <div class="now-progress-wrap">
      <div class="now-progress-meta">
        <span>전체 진행 ${summary.completedCount}/${summary.totalSpots} (${summary.progressPercent}%)</span>
        ${storageBadgeHtml}
      </div>
      <div class="progress-track">
        <div class="progress-fill matcha" style="${renderProgressFillStyle(summary.progressPercent)}"></div>
      </div>
    </div>
  `;

  if (!nowInfo) {
    const destLabel = activeData?.destination?.cityLabel || '오사카';
    const hasClinic = hasConfiguredClinic(state);
    const hasFlight = hasConfiguredFlightBooking(state);
    const inbound = activeData?.flights?.inbound || {};
    const inboundCode = [inbound.airline, inbound.flightNo].filter(Boolean).join(' ').trim();
    const isAllSkipped = summary.completedCount === 0 && summary.skippedCount > 0;
    const postIntroParts = ['예산·정산 탭에서 1인당 더치페이를 확인하고, 여행 요약 리포트로 기록을 보관하세요.'];
    if (hasFlight && inboundCode && inbound.depTime) {
      postIntroParts.push(
        `귀국편 ${inboundCode}(${inbound.depTime} ${inbound.depCode || 'KIX'}) 정보는 항공 탭에서 다시 확인할 수 있습니다.`,
      );
    }
    if (hasClinic) {
      postIntroParts.push('처방 물품 기내 수하물도 함께 확인하세요.');
    }
    if (isAllSkipped) {
      const phaseInfo = resolveTripVisualPhase(summary, nowMs);
      return `
        <section class="now-card empty-phase-card" data-trip-phase="${escapeHtml(phaseInfo.phase)}" aria-label="남은 일정 없음">
          <div class="now-top">
            <span class="now-pill">🗓️ ${travelerCount}명 ${escapeHtml(destLabel)} 일정</span>
            <span class="badge badge-amber">모든 일정 건너뜀</span>
          </div>
          ${nowProgressHtml}
          <h2 class="now-name">현재 남은 일정이 없습니다</h2>
          <p class="small muted">아래 전체 일정에서 뺀 일정을 복구하거나, 숙소 근처 맛집·볼거리를 새로 담아 보세요.</p>
          <div class="input-row" style="margin-top:8px;flex-wrap:wrap;gap:8px;">
            <button type="button" class="btn btn-primary" data-action="jump-nearby-reco">🍽️ 주변 맛집 담기</button>
            <button type="button" class="btn btn-soft" data-action="open-full-timeline">🗓️ 전체 일정 보기</button>
          </div>
        </section>
      `;
    }
    return `
      <section class="now-card empty-phase-card is-post-trip-complete" data-trip-phase="post-trip" aria-label="여행 진행 완료">
        <div class="now-top">
          <span class="now-pill">🎉 ${travelerCount}명 ${escapeHtml(destLabel)} 일정 완주</span>
          <span class="badge badge-matcha">모든 일정 완료</span>
        </div>
        ${nowProgressHtml}
        <h2 class="now-name">${escapeHtml(destLabel)} 2박 3일 여행 완료!</h2>
        <p class="small muted">${escapeHtml(postIntroParts.join(' '))}</p>
        <div class="input-row" style="margin-top:8px;flex-wrap:wrap;gap:8px;">
          <button type="button" class="btn btn-primary" data-action="open-summary-card-sheet">🖼️ 요약 카드 저장·공유</button>
          <button type="button" class="btn btn-soft" data-action="copy-trip-summary-report">📋 여행 요약 리포트 복사</button>
          <button type="button" class="btn btn-matcha" data-action="go-budget-tab">💴 예산·정산 확인</button>
          <button type="button" class="btn btn-soft" data-action="jump-nearby-reco">🍽️ 주변 맛집 보기</button>
        </div>
      </section>
    `;
  }

  const { dayId, dayShortLabel, dayDateLabel, resolved } = nowInfo;
  const nowDay = activeData?.days?.find((d) => d.id === dayId) || null;
  const nowDayExec = getDayExecutionSummary(nowDay, state, activeData);
  const tripEndDate =
    typeof state?.tripPeriod?.endDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(state.tripPeriod.endDate.trim())
      ? state.tripPeriod.endDate.trim()
      : '';
  const isPostTripEnded = Boolean(tripEndDate && getJstTimeParts(nowMs).isoDate > tripEndDate);
  const nowTiming = getSpotTimingStatus(nowDay, resolved, nowMs);
  const departureCountdown = getNextSpotDepartureCountdown(nowDay, resolved, nowMs);
  const isNowOverdue = !isPostTripEnded && (departureCountdown.isOverdue || nowTiming.isOverdue);
  const delayBadgeText = isPostTripEnded
    ? ''
    : departureCountdown.delayBadgeLabel || (nowTiming.isOverdue ? '⏰ 지연' : '');
  const keyDeadlines = getUpcomingKeyDeadlines(activeData, state, nowMs, resolved.id);
  const countdownVariant = isNowOverdue ? 'is-overdue' : nowTiming.isUrgent || departureCountdown.isUrgent ? 'is-urgent' : 'is-upcoming';
  const countdownMainText = departureCountdown.departureText ||
    (nowTiming.countdownText
      ? `${nowTiming.isOverdue ? '예정 시각 초과 · ' : '다음 스팟까지 '}${nowTiming.countdownText} (목표 ${resolved.effectiveTime})`
      : `목표 시각 ${resolved.effectiveTime}`);
  const isEnteringNow = recentPromotedNowSpotId === resolved.id && !prefersReducedMotion();

  const milestonesHtml =
    keyDeadlines.length > 0
      ? `
        <div class="now-milestones" aria-label="주요 고정 일정 카운트다운">
          ${keyDeadlines
            .map((m) => {
              const mClass = m.timing.isOverdue ? 'is-overdue' : m.timing.isUrgent ? 'is-urgent' : '';
              const mDate = String(m.dayDateLabel || '').split(' ')[0];
              const mText = m.timing.isOverdue ? `지연 중 (${m.timing.countdownText})` : m.timing.countdownText;
              return `<span class="now-milestone-chip ${mClass}">${escapeHtml(m.label)} (${escapeHtml(mDate)} ${escapeHtml(m.timeLabel)}) · ${escapeHtml(mText)}</span>`;
            })
            .join('')}
        </div>
      `
      : '';

  const timeText = resolved.isShifted
    ? `${resolved.autoTime} → ${resolved.effectiveTime}`
    : resolved.isAutoAdjusted
      ? `${resolved.originalTime} → ${resolved.autoTime}`
      : resolved.effectiveTime;
  const nowTrainBaseMin = Number.isFinite(resolved.effectiveMin)
    ? resolved.effectiveMin
    : getCurrentLocalMinutes();
  const nowTimetables = getTrainTimetablesForSpot(resolved.id, activeData, nowTrainBaseMin, 3);
  const nowTimetableHtml = renderTrainTimetableDetailsHtml(
    nowTimetables,
    `now-timetable-${resolved.id}`,
    '🕒 열차 시간표 · 다음 출발편 보기',
  );
  const afterShift = nowDay
    ? getAfterSpotShiftSummary(nowDay, state, resolved.id)
    : { affectedCount: 0, hasShift: false, currentOffsetMin: 0, offsetLabel: '정시' };
  const nowShiftBarHtml =
    afterShift.affectedCount > 0
      ? `
        <div class="now-shift-bar" aria-label="현재 스팟 이후 일정 시각 조정">
          <div class="now-shift-meta">
            <span class="small"><strong>⏱️ 이후 일정 ${afterShift.affectedCount}곳</strong></span>
            ${
              afterShift.hasShift
                ? `<span class="badge badge-accent">${escapeHtml(afterShift.offsetLabel)}</span>`
                : '<span class="small muted">정시</span>'
            }
          </div>
          <div class="now-shift-actions">
            <button type="button" class="btn btn-sm btn-soft" data-action="shift-after-spot" data-day-id="${escapeHtml(dayId)}" data-spot-id="${escapeHtml(resolved.id)}" data-delta="30">+30분 미루기</button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="shift-after-spot" data-day-id="${escapeHtml(dayId)}" data-spot-id="${escapeHtml(resolved.id)}" data-delta="-30">-30분</button>
            ${
              afterShift.hasShift
                ? `<button type="button" class="btn btn-sm btn-ghost" data-action="reset-after-spot" data-day-id="${escapeHtml(dayId)}" data-spot-id="${escapeHtml(resolved.id)}">↺ 되돌리기</button>`
                : ''
            }
          </div>
        </div>
      `
      : '';

  const nowMediaHtml = renderMagazinePhotoHtml({
    media: resolved.media,
    title: resolved.name,
    category: resolved.category,
    zone: resolved.zone || '',
    area: resolved.area || '',
    mapQuery: resolved.mapQuery || resolved.name || '',
    address: resolved.details?.address || '',
    variant: 'hero',
    topBadgeHtml: `<span class="media-float-pill is-coral">${escapeHtml(resolved.isFoodSpot ? '현재 맛집' : '지금 일정')} · ${escapeHtml(dayShortLabel)}</span>`,
    overlayLeftHtml: '',
    overlayRightHtml: '',
  });

  const nowTransitOptionsHtml =
    !resolved.skipped && Array.isArray(resolved.transitOptions) && resolved.transitOptions.length > 0
      ? `
        <div class="now-transit-box" aria-label="현재 일정 이동 수단 선택">
          <div class="small muted"><strong>🚆 이동 수단 선택</strong></div>
          <div class="transit-option-bar" role="group" aria-label="구간 이동 수단 선택">
            ${resolved.transitOptions
              .map((opt) => {
                const isActive = resolved.activeTransitId === opt.id;
                const fareText = opt.costJpy > 0 ? formatJpy(opt.costJpy) : '무료';
                return `
                  <button
                    type="button"
                    class="transit-chip ${isActive ? 'is-active' : ''}"
                    data-action="select-transit"
                    data-spot-id="${escapeHtml(resolved.id)}"
                    data-transit-id="${escapeHtml(opt.id)}"
                    aria-pressed="${isActive}"
                  >
                    ${escapeHtml(opt.icon || '🚶')} ${escapeHtml(opt.label)} · ${Number(opt.durationMin)}분 · ${escapeHtml(fareText)}
                  </button>
                `;
              })
              .join('')}
          </div>
          ${renderTransitNextDeparturesHtml(resolved, activeData)}
          ${
            resolved.activeTransit
              ? `<div class="transit-timetable-note">🕒 ${escapeHtml(resolved.activeTransit.timetableNote || resolved.activeTransit.detail)}${
                  resolved.activeTransit.costJpy > 0
                    ? ` · ${travelerCount}인 ${formatJpy(resolved.activeTransit.costJpy)} (1인 ${formatJpy(resolved.activeTransit.perPersonJpy)})`
                    : ''
                }</div>`
              : ''
          }
        </div>
      `
      : '';

  const nowSpotCoords = resolved.coords || getSpotCoords(resolved, activeData);
  const nowDistMeters =
    gpsState.coords && nowSpotCoords ? calculateDistanceMeters(gpsState.coords, nowSpotCoords) : null;
  const isFarNowGps = nowDistMeters !== null && nowDistMeters > 50000;
  const nowMapUrl = gpsState.coords && !isFarNowGps ? buildGoogleMapsUrl(resolved.mapQuery, gpsState.coords) : resolved.mapUrl;

  const nextSpot = getNextSpotAfterNow(activeData, state, nowInfo);
  const nextSpotPreviewHtml = !nextSpot
    ? '<div class="now-next-preview is-final">🏁 이번 여행의 마지막 일정입니다</div>'
    : `
      <button
        type="button"
        class="now-next-preview"
        data-action="focus-day-spot"
        data-day-id="${escapeHtml(nextSpot.dayId)}"
        data-spot-id="${escapeHtml(nextSpot.spotId)}"
        aria-label="다음 일정 ${escapeHtml(nextSpot.effectiveTime)} ${escapeHtml(nextSpot.name)} 보기"
      >
        <span class="now-next-meta">
          <span class="now-next-label">${escapeHtml(nextSpot.isSameDay ? '다음 일정' : `다음 일정 · ${nextSpot.dayShortLabel}`)}</span>
          <span class="now-next-time">${escapeHtml(nextSpot.effectiveTime)}</span>
        </span>
        <span class="now-next-body">
          <span class="now-next-name">${escapeHtml(nextSpot.name)}</span>
          <span class="now-next-arrow" aria-hidden="true">›</span>
        </span>
      </button>
    `;

  return `
    <section class="now-card is-magazine ${isNowOverdue ? 'is-overdue' : ''} ${isEnteringNow ? 'is-entering' : ''}" aria-label="지금 갈 다음 스팟">
      ${nowMediaHtml}
      <div class="now-top">
        <span class="now-pill">지금 갈 곳 · ${escapeHtml(dayShortLabel)}</span>
        <div class="input-row now-top-meta">
          ${isNowOverdue ? `<span class="badge badge-danger now-overdue-badge">${escapeHtml(delayBadgeText)}</span>` : ''}
          ${renderScheduleBizWarningBadgesHtml(
            (resolved.warnings || []).filter(
              (w) => w.type === 'closed-day' || w.type === 'break-time' || w.type === 'before-open',
            ),
          )}
          <span class="badge now-time-badge ${resolved.conflictLevel === 'danger' ? 'badge-danger' : resolved.conflictLevel === 'warn' ? 'badge-amber' : ''}">${escapeHtml(timeText)}</span>
        </div>
      </div>
      <h2 class="now-name">${escapeHtml(resolved.name)}</h2>
      ${
        isPostTripEnded
          ? `
            <div class="now-departure-strip is-upcoming" data-countdown-status="post-trip" aria-live="polite">
              <div class="now-departure-main">
                <span class="now-departure-icon" aria-hidden="true">🏁</span>
                <strong>여행 기간(${escapeHtml(formatHeaderPeriodLabel(state.tripPeriod))})이 지났습니다</strong>
              </div>
              <div class="now-departure-sub small muted">남은 일정이 있다면 완료 처리하거나 예산·정산과 요약 리포트를 확인해 보세요.</div>
            </div>
          `
          : departureCountdown.status !== 'inactive'
            ? `
              <div class="now-departure-strip is-${escapeHtml(departureCountdown.status === 'overdue' ? 'overdue' : departureCountdown.isUrgent ? 'urgent' : 'upcoming')}" data-countdown-status="${escapeHtml(departureCountdown.status)}" aria-live="polite">
                <div class="now-departure-main">
                  <span class="now-departure-icon" aria-hidden="true">${departureCountdown.isOverdue ? '🚨' : departureCountdown.isUrgent ? '⚡' : '⏱️'}</span>
                  <strong>${escapeHtml(departureCountdown.countdownLabel)}</strong>
                </div>
                ${departureCountdown.suggestedDepartTime ? `<div class="now-departure-sub small muted">권장 출발 ${escapeHtml(departureCountdown.suggestedDepartTime)}</div>` : ''}
              </div>
            `
            : ''
      }
      <div class="now-actions">
        <button type="button" class="btn btn-matcha" data-action="toggle-complete" data-spot-id="${escapeHtml(resolved.id)}">✓ 완료</button>
        <a class="btn btn-primary" href="${escapeHtml(nowMapUrl)}" ${renderMapLinkAttributes({ name: resolved.name, address: resolved.details?.address || '', mapQuery: resolved.mapQuery, area: resolved.area })} target="_blank" rel="noopener noreferrer">📍 지도</a>
        <button type="button" class="btn btn-soft" data-action="toggle-now-details" aria-expanded="${String(nowDetailsExpanded)}" aria-controls="now-more-panel">${nowDetailsExpanded ? '접기 ▲' : '자세히 ▾'}</button>
      </div>
      ${nextSpotPreviewHtml}
      ${renderNowFieldTimerHtml(resolved.name)}
      ${
        resolved.warnings.length > 0
          ? `<div class="spot-conflict-box ${escapeHtml(resolved.conflictLevel)}">⚠️ ${escapeHtml(resolved.warnings.map((w) => `${w.label} (${w.detail})`).join(' · '))}</div>`
          : ''
      }
      ${renderPassportDepartureReminderHtml(resolved, { variant: 'now' })}
      ${renderRainySpotAltStripHtml(resolved, activeData)}
      ${renderNowLateNightReturnCardHtml(resolved, activeData, nowMs)}
      ${nowTransitOptionsHtml}
      <div class="now-more-panel ${nowDetailsExpanded ? '' : 'hidden'}" id="now-more-panel" aria-hidden="${String(!nowDetailsExpanded)}">
        <div class="now-more-meta">
          ${nowDayExec.currentSpotOrder ? `<span class="badge">${escapeHtml(dayShortLabel)} ${nowDayExec.currentSpotOrder}/${nowDayExec.activeTotal} (${escapeHtml(dayDateLabel)})</span>` : ''}
          ${nowInfo.isManualNow ? '<span class="badge badge-accent">수동 지정</span>' : ''}
        </div>
        ${nowProgressHtml}
        <div class="now-countdown-box ${countdownVariant}" aria-live="polite">
          <div class="now-countdown-main">⏱️ ${escapeHtml(countdownMainText)}</div>
          ${milestonesHtml}
        </div>
        <p class="small muted" style="margin:6px 0 0;">🚇 ${escapeHtml(resolved.transitFromPrev)} · ${travelerCount}인 예상 ${formatJpy(resolved.estimatedJpy)}</p>
        ${resolved.legSummary ? `<p class="small muted">🕒 ${escapeHtml(resolved.legSummary)}</p>` : ''}
        ${renderTravelStepsHtml(resolved)}
        ${nowTimetableHtml}
        ${nowShiftBarHtml}
        <div class="now-more-footer">
          <button type="button" class="btn btn-sm btn-soft" data-action="focus-day-spot" data-day-id="${escapeHtml(dayId)}" data-spot-id="${escapeHtml(resolved.id)}">🗓️ 전체 일정에서 보기</button>
          <button type="button" class="btn btn-sm btn-soft" data-action="open-planb" data-spot-id="${escapeHtml(resolved.id)}">⇄ 대안·수정</button>
          <button type="button" class="btn btn-sm btn-matcha" data-action="open-summary-card-sheet">🖼️ 요약 PNG 카드</button>
          <button type="button" class="btn btn-sm btn-primary" data-action="copy-trip-summary-report">📋 여행 요약 리포트 복사</button>
          ${
            nowInfo.isManualNow
              ? '<button type="button" class="btn btn-sm btn-ghost now-auto-reset-btn" data-action="clear-now-spot">↺ 자동 순서로 복귀</button>'
              : ''
          }
        </div>
      </div>
    </section>
  `;
}

function renderFieldQuickBarHtml() {
  return `
    <section class="field-quick-bar" aria-label="여행 현장 1탭 도구">
      <button type="button" class="field-quick-btn" data-action="open-quick-phrase">
        <span class="field-quick-icon" aria-hidden="true">🗣️</span>
        <span class="field-quick-label">회화·음성</span>
      </button>
      <button type="button" class="field-quick-btn" data-action="jump-nearby-reco">
        <span class="field-quick-icon" aria-hidden="true">🍽️</span>
        <span class="field-quick-label">주변 맛집</span>
      </button>
      <button type="button" class="field-quick-btn" data-action="open-taxi-hotel-card">
        <span class="field-quick-icon" aria-hidden="true">🚕</span>
        <span class="field-quick-label">숙소·택시</span>
      </button>
      <button type="button" class="field-quick-btn" data-action="open-amenity-finder-sheet">
        <span class="field-quick-icon" aria-hidden="true">🧭</span>
        <span class="field-quick-label">편의시설</span>
      </button>
      <button type="button" class="field-quick-btn" data-action="open-vjw-modal">
        <span class="field-quick-icon" aria-hidden="true">🪪</span>
        <span class="field-quick-label">VJW QR</span>
      </button>
    </section>
  `;
}

async function fetchOsakaLiveWeather() {
  if (isOffline) {
    weatherUiState = {
      ...weatherUiState,
      status: 'error',
      errorMessage: '오프라인 상태여서 12월 평년 기온 기준으로 표시합니다.',
    };
    renderInBackground();
    return;
  }
  weatherUiState = { ...weatherUiState, status: 'loading', errorMessage: '' };
  renderInBackground();

  const coords = getActiveTripData()?.decemberWeatherGuide?.coords || { lat: 34.6937, lng: 135.5023 };
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(coords.lat)}&longitude=${encodeURIComponent(coords.lng)}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,weather_code&timezone=Asia%2FTokyo&forecast_days=3`;
  try {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timerId = controller ? setTimeout(() => controller.abort(), 8000) : null;
    const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
    if (timerId) clearTimeout(timerId);
    if (!res.ok) throw new Error('HTTP error');
    const data = await res.json();
    const daily = data?.daily || {};
    const tempMaxC = Number(daily.temperature_2m_max?.[0]);
    const tempMinC = Number(daily.temperature_2m_min?.[0]);
    const rainProb = Number(daily.precipitation_probability_max?.[0]);
    const precipitationMm = Number(daily.precipitation_sum?.[0]);
    const weatherCode = Number(daily.weather_code?.[0]);
    if (!Number.isFinite(tempMaxC) || !Number.isFinite(tempMinC)) {
      throw new Error('Missing daily data');
    }
    weatherUiState = {
      ...weatherUiState,
      status: 'ready',
      liveData: {
        tempMinC,
        tempMaxC,
        rainProb: Number.isFinite(rainProb) ? rainProb : 0,
        precipitationMm: Number.isFinite(precipitationMm) ? precipitationMm : 0,
        weatherCode: Number.isFinite(weatherCode) ? weatherCode : null,
        label: 'Open-Meteo 오사카 오늘 예보',
        updatedAt: Date.now(),
      },
      errorMessage: '',
    };
  } catch {
    weatherUiState = {
      ...weatherUiState,
      status: 'error',
      errorMessage: '실시간 예보를 불러오지 못해 12월 평년 데이터로 안내합니다.',
    };
  }
  renderInBackground();
}

function readGpsAutoPref() {
  try {
    const store = getSafeBrowserStorage(typeof window !== 'undefined' ? window : null);
    return store ? store.getItem(GPS_AUTO_PREF_KEY) || '' : '';
  } catch {
    return '';
  }
}

function saveGpsAutoPref(value) {
  try {
    const store = getSafeBrowserStorage(typeof window !== 'undefined' ? window : null);
    if (store) {
      store.setItem(GPS_AUTO_PREF_KEY, value);
    }
  } catch {
    // ignore storage error
  }
}

function saveNearbyAlertsPref(enabled) {
  try {
    const store = getSafeBrowserStorage(typeof window !== 'undefined' ? window : null);
    if (store) {
      store.setItem(NEARBY_ALERTS_PREF_KEY, enabled ? 'on' : 'off');
    }
  } catch {
    // ignore storage error
  }
}

function renderPwaGpsBannerHtml() {
  const showGpsBtn = !arrivalWatchEnabled;
  if (gpsBannerDismissed || !showGpsBtn) return '';

  return `
    <section class="pwa-gps-banner is-slim" aria-label="GPS 자동 알림 설정">
      <div class="pwa-gps-banner-main">
        <strong class="small">📍 GPS 자동 알림</strong>
      </div>
      <div class="pwa-gps-banner-actions">
        <button type="button" class="btn btn-sm btn-primary" data-action="enable-gps-and-alerts">🔔 자동 켜기</button>
        <button type="button" class="btn btn-sm btn-ghost" data-action="dismiss-pwa-install" aria-label="안내 닫기">✕</button>
      </div>
    </section>
  `;
}

function renderNearbyZoneAlertBannerHtml() {
  if (!lastNearbyZoneAlert) return '';
  const alert = lastNearbyZoneAlert;
  const previewParts = [];
  if (alert.topFood?.name) previewParts.push(`🍜 ${alert.topFood.name}`);
  if (alert.topSight?.name) previewParts.push(`👀 ${alert.topSight.name}`);
  return `
    <section class="nearby-zone-alert-banner" role="status" aria-live="polite" aria-label="주변 권역 맛집 및 볼거리 알림">
      <div class="nearby-zone-alert-main">
        <strong class="small">📍 ${escapeHtml(alert.zoneLabel)} 근처 도착! (${escapeHtml(alert.distanceLabel)})</strong>
        <div class="small muted">${escapeHtml(previewParts.join(' · ') || '주변 추천 맛집·볼거리를 확인하세요.')}</div>
      </div>
      <div class="nearby-zone-alert-actions">
        <button type="button" class="btn btn-sm btn-primary" data-action="open-nearby-for-zone" data-zone="${escapeHtml(alert.zone)}">🍽️ 추천 펼쳐보기</button>
        <button type="button" class="btn btn-sm btn-ghost" data-action="dismiss-nearby-alert" aria-label="추천 알림 닫기">✕</button>
      </div>
    </section>
  `;
}

function buildNearbyCriteriaSummaryParts(criteria) {
  const safe = sanitizeNearbyCriteria(criteria);
  const anchorLabel =
    safe.defaultAnchor === 'accommodation'
      ? '숙소 기준'
      : safe.defaultAnchor === 'gps'
        ? '내 위치 기준'
        : '목적지 기준';
  const sortLabel = safe.defaultSort === 'default' ? '추천순' : '거리순';
  const distLabel =
    safe.maxDistanceMeters > 0
      ? safe.maxDistanceMeters >= 1000
        ? `${(safe.maxDistanceMeters / 1000).toFixed(1)}km 이내`
        : `${safe.maxDistanceMeters}m 이내`
      : '거리 전체';
  const openLabel = safe.openOnly ? '영업 중만' : '';
  const priceLabel = safe.maxPerPersonJpy > 0 ? `1인 ${formatJpy(safe.maxPerPersonJpy)} 이하` : '';
  const alertLabel = `알림 ${safe.alertRadiusMeters}m`;
  return {
    anchorLabel,
    sortLabel,
    distLabel,
    openLabel,
    priceLabel,
    alertLabel,
    cardSummary: [distLabel, openLabel, priceLabel, alertLabel].filter(Boolean).join(' · '),
    fullSummary: [anchorLabel, sortLabel, distLabel, openLabel, priceLabel, alertLabel].filter(Boolean).join(' · '),
  };
}

function renderNearbyRecoResultsHtml(activeData, currentDay, nowMs = Date.now()) {
  const normalizedQuery = normalizeSearchInputText(nearbyRecoUiState.query);
  const reco = getNearbyRecommendations(activeData, state, {
    anchor: nearbyRecoUiState.anchor || undefined,
    kind: nearbyRecoUiState.kind,
    foodCategory: nearbyRecoUiState.foodCategory,
    query: normalizedQuery,
    userCoords: gpsState.coords,
    spotId: nearbyRecoUiState.spotId,
    zone: nearbyRecoUiState.zone,
    sortBy: nearbyRecoUiState.sortBy || (isSimpleMode() ? 'default' : undefined),
    now: nowMs,
  });
  const ctx = reco.context || {};
  // 조건이 바뀌면 처음 60개부터 다시 보여 준다
  const visibleKey = JSON.stringify([nearbyRecoUiState, reco.appliedCriteria]);
  if (visibleKey !== nearbyVisibleKey) {
    nearbyVisibleKey = visibleKey;
    nearbyVisibleLimit = NEARBY_PAGE_SIZE;
  }
  const hiddenCount = Math.max(0, reco.items.length - nearbyVisibleLimit);
  const activeDayLabel = currentDay?.shortLabel || '현재 일차';
  const foodCategories = Array.isArray(activeData?.foodCategories) && activeData.foodCategories.length > 0
    ? activeData.foodCategories
    : FOOD_CATEGORIES;
  const foodCategoryLabelMap = Object.fromEntries(foodCategories.map((c) => [c.id, `${c.icon} ${c.label}`]));
  const sightCategoryLabelMap = Object.fromEntries(SIGHTSEEING_CATEGORIES.map((c) => [c.id, `${c.icon} ${c.label}`]));
  const zoneLabelsMap = activeData?.zoneLabels || ZONE_LABELS;

  const cardsHtml =
    reco.items.length > 0
      ? reco.items
          .slice(0, nearbyVisibleLimit)
          .map((item) => {
            const isFood = item.itemType === 'food';
            const catLabel = isFood
              ? foodCategoryLabelMap[item.foodCategory] || '🍽️ 맛집'
              : sightCategoryLabelMap[item.sightCategory] || '👀 구경';
            const priceLabel =
              Number(item.estimatedJpy || 0) > 0
                ? `예상 ${formatJpy(item.estimatedJpy)} (1인 ${formatJpy(item.perPersonJpy)})`
                : item.priceUnknown
                  ? '가격 미확인'
                  : '무료 / 자유';
            const subLine = isFood ? item.signature || '' : item.highlight || '';
            const timeLine = isFood
              ? item.closeTime
                ? `영업 ~${item.closeTime}`
                : ''
              : item.openHours || item.bestTime || '';
            const bizBadgeHtml = item.businessStatus
              ? `<span class="badge biz-status-badge is-${escapeHtml(item.businessStatus.tone)}" data-biz-status="${escapeHtml(item.businessStatus.status)}" title="현지(JST) ${escapeHtml(item.businessStatus.jstTime)} · ${escapeHtml(item.businessStatus.detail)}">${escapeHtml(item.businessStatus.label)}</span>`
              : item.hoursUnknown
                ? `<span class="badge">🕒 영업시간 확인${item.holidayNote ? ` · ${escapeHtml(item.holidayNote)}` : ''}</span>`
                : '';
            const zoneBadgeHtml =
              item.zone && item.zone !== ctx.zone
                ? `<span class="badge">${escapeHtml(zoneLabelsMap[item.zone] || item.zone)}</span>`
                : '';
            const addedBadgeHtml = item.isAdded
              ? `<span class="badge badge-matcha nearby-added-badge">✓ 추가됨${
                  item.addedDayLabels?.length ? ` (${escapeHtml(item.addedDayLabels.join('·'))})` : ''
                }</span>`
              : '';
            const distanceText = item.coordsApprox
              ? `📍 위치 미확인 · ${item.walkHint}`
              : item.distanceLabel
              ? `📍 ${item.isDistanceEstimated ? '약 ' : ''}${item.distanceLabel}`
              : item.walkHint || '';
            const mapLinkAttrs = renderMapLinkAttributes({
              name: item.name,
              address: item.area || '',
              mapQuery: item.mapQuery || item.name,
              area: item.area || '',
            });
            const addBtnHtml = item.addedInActiveDay
              ? `<button type="button" class="btn btn-sm btn-matcha" disabled aria-disabled="true">✓ ${escapeHtml(activeDayLabel)} 추가됨</button>`
              : `<button type="button" class="btn btn-sm btn-primary" data-action="add-nearby-reco-to-day" data-item-type="${escapeHtml(item.itemType)}" data-item-id="${escapeHtml(item.id)}" data-zone="${escapeHtml(item.zone || ctx.zone)}">${
                  item.isAdded
                    ? `➕ ${escapeHtml(activeDayLabel)}에도 추가`
                    : `➕ ${escapeHtml(activeDayLabel)} 추가`
                }</button>`;
            const isDecisionPicked = nearbyDecisionState.candidates.some((c) => c.id === item.id);
            const decisionBtnHtml = isFood
              ? `<button type="button" class="btn btn-sm ${isDecisionPicked ? 'btn-accent is-picked' : 'btn-ghost'}" data-action="toggle-decision-candidate" data-item-id="${escapeHtml(item.id)}" data-item-name="${escapeHtml(item.name)}" data-item-area="${escapeHtml(item.area || '')}" data-item-zone="${escapeHtml(item.zone || ctx.zone || '')}" data-item-query="${escapeHtml(item.mapQuery || item.name)}" data-item-jpy="${Number(item.estimatedJpy || 0)}" data-item-min="${Number(item.durationMin || 60)}" aria-pressed="${String(isDecisionPicked)}">${isDecisionPicked ? '✓ 후보 담김' : '🎲 후보 담기'}</button>`
              : '';
            const isComparePicked = foodCompareItems.some((c) => c.id === item.id);
            const compareBtnHtml = isFood
              ? `<button type="button" class="btn btn-sm ${isComparePicked ? 'btn-accent is-picked' : 'btn-ghost'}" data-action="toggle-food-compare-item" data-compare-source="nearby" data-item-id="${escapeHtml(item.id)}" data-item-name="${escapeHtml(item.name)}" data-item-area="${escapeHtml(item.area || '')}" data-item-zone="${escapeHtml(item.zone || ctx.zone || '')}" data-item-signature="${escapeHtml(item.signature || '')}" data-item-jpy="${Number(item.estimatedJpy || 0)}" data-item-min="${Number(item.durationMin || 60)}" data-item-close="${escapeHtml(item.closeTime || '')}" data-item-open="${escapeHtml(item.openHours || '')}" data-item-walk="${escapeHtml(item.walkHint || '')}" data-item-dist-label="${escapeHtml(item.distanceLabel || '')}" data-item-dist-meters="${item.distanceMeters ?? ''}" data-item-tip="${escapeHtml(item.tip || '')}" data-item-peak="${escapeHtml(item.peakNote || '')}" data-item-holiday="${escapeHtml(item.holidayNote || '')}" data-item-query="${escapeHtml(item.mapQuery || item.name)}" aria-pressed="${String(isComparePicked)}">${isComparePicked ? '✓ 비교 중' : '⚖️ 비교'}</button>`
              : '';
            const isItemExpanded = openNearbyItemDetails.has(item.id);
            const detailHtml = isItemExpanded
              ? `
                <div class="nearby-reco-detail">
                  <div class="nearby-reco-detail-meta">
                    <span class="badge ${isFood ? 'badge-accent' : 'badge-matcha'}">${escapeHtml(catLabel)}</span>
                    <span class="small muted">${escapeHtml([item.area, timeLine, priceLabel].filter(Boolean).join(' · '))}</span>
                  </div>
                  ${subLine ? `<div class="small">${escapeHtml(subLine)}</div>` : ''}
                  ${item.tip ? `<div class="small muted">💡 ${escapeHtml(item.tip)}</div>` : ''}
                </div>
              `
              : '';
            const recoMediaHtml = renderMagazinePhotoHtml({
              media: item.media,
              title: item.name,
              category: catLabel,
              zone: item.zone || ctx.zone || '',
              area: item.area || '',
              mapQuery: item.mapQuery || item.name || '',
              address: item.address || '',
              variant: 'reco-split',
              topBadgeHtml: `<span class="media-float-pill is-mint">${escapeHtml(item.isMapListing ? '지도 등록' : isFood ? '추천 맛집' : '추천 스팟')}</span>`,
            });
            return `
              <article class="nearby-reco-item is-magazine is-split-card ${item.isAdded ? 'is-added' : ''}" data-nearby-item-id="${escapeHtml(item.id)}" data-nearby-item-type="${escapeHtml(item.itemType)}" data-nearby-added="${item.isAdded ? 'true' : 'false'}" data-distance-meters="${item.distanceMeters ?? ''}">
                <div class="reco-split-top">
                  ${recoMediaHtml}
                  <div class="nearby-reco-head" style="flex:1;min-width:0;flex-direction:column;align-items:flex-start;gap:4px;">
                    <div class="nearby-reco-title-wrap">
                      <strong>${escapeHtml(item.name)}</strong>
                      ${zoneBadgeHtml}
                      ${bizBadgeHtml}
                      ${addedBadgeHtml}
                    </div>
                    ${subLine ? `<div class="small muted">${escapeHtml(subLine)}</div>` : ''}
                    ${distanceText ? `<span class="small muted">${escapeHtml(distanceText)}</span>` : ''}
                  </div>
                </div>
                <div class="nearby-reco-actions">
                  <a class="btn btn-sm btn-soft" href="${escapeHtml(item.mapUrl)}" ${mapLinkAttrs} target="_blank" rel="noopener noreferrer">🗺️ 지도</a>
                  ${addBtnHtml}
                  ${decisionBtnHtml}
                  ${compareBtnHtml}
                  <button type="button" class="btn btn-sm btn-ghost" data-action="toggle-nearby-item-detail" data-item-id="${escapeHtml(item.id)}" aria-expanded="${String(isItemExpanded)}">${isItemExpanded ? '접기 ▲' : '자세히 ▾'}</button>
                </div>
                ${renderCompanionVoteBarHtml(`nearby:${item.id}`, item.name)}
                ${detailHtml}
              </article>
            `;
          })
          .join('')
      : reco.isSearchActive
        ? `
          <div class="empty-state-box is-compact" role="status">
            <strong class="small">"${escapeHtml(reco.query)}"에 맞는 추천 맛집·장소가 없습니다.</strong>
            <div class="small muted">다른 이름이나 메뉴명으로 찾아보거나 검색어를 지워 전체 추천을 확인해 보세요.</div>
            <div class="empty-state-actions">
              <button type="button" class="btn btn-sm btn-primary" data-action="clear-nearby-search">↺ 검색어 지우기</button>
              ${
                nearbyRecoUiState.kind !== 'all' || nearbyRecoUiState.foodCategory !== 'all'
                  ? '<button type="button" class="btn btn-sm btn-soft" data-action="reset-nearby-filters">✨ 전체 필터 초기화</button>'
                  : ''
              }
              <button type="button" class="btn btn-sm btn-ghost" data-action="open-nearby-criteria-settings">⚙️ 기준 변경</button>
            </div>
          </div>
        `
        : `
          <div class="empty-state-box is-compact" role="status">
            <strong class="small">선택한 조건에 맞는 주변 추천이 없습니다.</strong>
            <div class="small muted">필터를 전체로 되돌리거나 거리·영업시간 기준을 넓혀 보세요.</div>
            <div class="empty-state-actions">
              <button type="button" class="btn btn-sm btn-primary" data-action="reset-nearby-filters">✨ 전체 추천 보기</button>
              <button type="button" class="btn btn-sm btn-soft" data-action="open-nearby-criteria-settings">⚙️ 기준 변경</button>
            </div>
          </div>
        `;

  const resultsHtml = `
    ${
      parseGoogleMapsPlaceInput(reco.query)
        ? `<div class="input-row" style="gap:8px;flex-wrap:wrap;margin:8px 0;">
      <button type="button" class="btn btn-sm btn-primary" id="nearby-gmaps-link-add" data-action="add-nearby-query-spot">➕ 붙여넣은 구글 지도 가게를 일정에 추가</button>
    </div>`
        : `<div class="input-row" style="gap:8px;flex-wrap:wrap;margin:8px 0;">
      <a class="btn btn-sm ${reco.query ? 'btn-primary' : 'btn-soft is-compact-link'}" id="nearby-google-search" href="${escapeHtml(buildGoogleMapsSearchUrl(reco.query, ctx.originCoords))}" target="_blank" rel="noopener noreferrer">🔎 구글 지도에서 ${reco.query ? `"${escapeHtml(reco.query)}" 검색` : '주변 맛집 보기'}</a>
      ${
        reco.query
          ? `<button type="button" class="btn btn-sm btn-soft" data-action="add-nearby-query-spot">➕ "${escapeHtml(reco.query)}" 일정에 추가</button>`
          : ''
      }
    </div>`
    }
    <div class="nearby-filter-sort-row">
      <div class="nearby-kind-tabs" role="group" aria-label="맛집·구경거리 필터">
        <button type="button" class="btn btn-sm ${nearbyRecoUiState.kind === 'all' ? 'btn-primary' : 'btn-ghost'}" data-action="set-nearby-kind" data-kind="all" aria-pressed="${String(nearbyRecoUiState.kind === 'all')}">✨ 전체${isSimpleMode() ? '' : ` (${reco.totalFoodCount + reco.totalSightCount})`}</button>
        <button type="button" class="btn btn-sm ${nearbyRecoUiState.kind === 'food' ? 'btn-primary' : 'btn-ghost'}" data-action="set-nearby-kind" data-kind="food" aria-pressed="${String(nearbyRecoUiState.kind === 'food')}">🍜 맛집${isSimpleMode() ? '' : ` (${reco.totalFoodCount})`}</button>
        <button type="button" class="btn btn-sm ${nearbyRecoUiState.kind === 'sight' ? 'btn-primary' : 'btn-ghost'}" data-action="set-nearby-kind" data-kind="sight" aria-pressed="${String(nearbyRecoUiState.kind === 'sight')}">👀 구경${isSimpleMode() ? '' : ` (${reco.totalSightCount})`}</button>
      </div>
      <div class="nearby-sort-bar" role="group" aria-label="주변 추천 정렬">
        <button type="button" class="btn btn-sm ${reco.sortBy === 'distance' ? 'btn-primary' : 'btn-ghost'}" data-action="set-nearby-sort" data-sort="distance" aria-pressed="${String(reco.sortBy === 'distance')}">📏 거리순</button>
        <button type="button" class="btn btn-sm ${reco.sortBy === 'default' ? 'btn-primary' : 'btn-ghost'}" data-action="set-nearby-sort" data-sort="default" aria-pressed="${String(reco.sortBy === 'default')}">✨ 추천순</button>
      </div>
    </div>
    ${
      nearbyRecoUiState.kind !== 'sight'
        ? `
          <details class="nearby-menu-filter-details" data-details-key="nearby-food-filter">
            <summary class="small muted">🍽️ 메뉴 종류 필터${nearbyRecoUiState.foodCategory !== 'all' ? ' (적용 중)' : ''} ▾</summary>
            <div class="phrase-filter-bar" role="group" aria-label="맛집 메뉴 필터" style="margin-top:6px;">
              ${foodCategories
                .map(
                  (cat) => `
                    <button type="button" class="btn btn-sm ${nearbyRecoUiState.foodCategory === cat.id ? 'btn-primary' : 'btn-ghost'}" data-action="set-nearby-food-category" data-food-category="${escapeHtml(cat.id)}" aria-pressed="${String(nearbyRecoUiState.foodCategory === cat.id)}">${escapeHtml(cat.icon)} ${escapeHtml(cat.label)}</button>
                  `,
                )
                .join('')}
            </div>
          </details>
        `
        : ''
    }
    ${renderFoodCompareDockHtml()}
    ${renderNearbyDecisionHelperHtml(activeData, currentDay)}
    <div class="nearby-reco-grid">${cardsHtml}</div>
    ${
      hiddenCount > 0
        ? `<button type="button" class="btn btn-soft" data-action="show-more-nearby" style="width:100%;margin:8px 0;">더 보기 (${hiddenCount}곳 남음)</button>`
        : ''
    }
    <p class="small muted">🏆 수상 정보: 타베로그 백명점 · 가게 목록·좌표·영업시간 일부 © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a> (ODbL)</p>
  `;

  return { ctx, reco, resultsHtml };
}

function renderNearbyRecommendationsCard(activeData, currentDay, nowMs = Date.now()) {
  const dest = activeData?.destination || resolveTripDestination(state);
  if (dest && dest.isOsaka === false) {
    return '';
  }
  const nearbyCriteria = sanitizeNearbyCriteria(state?.settings?.nearbyCriteria);
  const criteriaSummary = buildNearbyCriteriaSummaryParts(nearbyCriteria);
  const { ctx, reco, resultsHtml } = renderNearbyRecoResultsHtml(activeData, currentDay, nowMs);
  const travelerCount = Math.max(1, Number(state?.settings?.travelerCount || 3));
  const zoneLabelsMap = activeData?.zoneLabels || ZONE_LABELS;
  const foodPoolMap = activeData?.nearbyFoodPool || {};
  const zoneOptionsHtml = Object.entries(zoneLabelsMap)
    .filter(([zKey]) => zKey === ctx.zone || (Array.isArray(foodPoolMap[zKey]) && foodPoolMap[zKey].length > 0))
    .map(
      ([zKey, zLabel]) =>
        `<option value="${escapeHtml(zKey)}" ${ctx.anchor !== 'point' && ctx.zone === zKey ? 'selected' : ''}>${escapeHtml(zLabel)}</option>`,
    )
    .join('');
  const pointOptionsHtml = Object.entries(activeData?.nearbyPoints || {})
    .map(
      ([pKey, p]) =>
        `<option value="point:${escapeHtml(pKey)}" ${ctx.pointId === pKey ? 'selected' : ''}>${escapeHtml(p.label)}</option>`,
    )
    .join('');

  return `
    <details class="card card-accordion info-card-accordion nearby-reco-card" id="nearby-reco-section" data-section-key="nearby-reco" data-details-key="sched-nearby-reco" aria-label="숙소·목적지 근처 맛집 및 구경거리 추천">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">🍽️ 근처 맛집 · 볼거리</div>
          <div class="info-card-summary-sub">${escapeHtml(ctx.title || '오사카 주변 추천')}</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge badge-accent" id="nearby-reco-count-badge">${reco.totalFoodCount + reco.totalSightCount}곳</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <div class="nearby-anchor-tabs" role="group" aria-label="추천 기준 선택">
          <button type="button" class="btn btn-sm ${ctx.anchor === 'accommodation' ? 'btn-primary' : 'btn-soft'}" data-action="set-nearby-anchor" data-anchor="accommodation" aria-pressed="${String(ctx.anchor === 'accommodation')}">🏨 숙소 근처</button>
          <button type="button" class="btn btn-sm ${ctx.anchor === 'destination' ? 'btn-primary' : 'btn-soft'}" data-action="set-nearby-anchor" data-anchor="destination" aria-pressed="${String(ctx.anchor === 'destination')}">📍 목적지 근처</button>
          <button type="button" class="btn btn-sm ${ctx.anchor === 'gps' ? 'btn-primary' : 'btn-soft'}" data-action="set-nearby-anchor" data-anchor="gps" aria-pressed="${String(ctx.anchor === 'gps')}">📡 내 위치</button>
          <select class="input nearby-zone-select" data-action="select-nearby-zone" aria-label="권역·병원·역 직접 선택"><optgroup label="권역">${zoneOptionsHtml}</optgroup><optgroup label="병원·역 근처">${pointOptionsHtml}</optgroup></select>
        </div>
        <p class="small muted nearby-reco-subtitle" style="margin:4px 0 8px;">${escapeHtml(ctx.subtitle || '')} (${travelerCount}인 · 현지 JST ${escapeHtml(reco.jstTime)} 기준)</p>
        <div class="nearby-criteria-strip" aria-label="적용 중인 근처 추천 기준">
          <span class="nearby-criteria-strip-text">적용 기준: <strong>${escapeHtml(criteriaSummary.cardSummary)}</strong></span>
          <button type="button" class="btn btn-sm btn-ghost" data-action="open-nearby-criteria-settings">⚙️ 기준 변경</button>
        </div>
        <div class="nearby-search-row">
          <input
            type="search"
            class="input nearby-search-input"
            id="nearby-reco-search-input"
            data-action="search-nearby-reco"
            placeholder="🔍 이름 검색 · 구글 지도 공유 링크 붙여넣기"
            value="${escapeHtml(nearbyRecoUiState.query || '')}"
            aria-label="맛집 및 장소 이름 검색"
            autocomplete="off"
          />
          <button
            type="button"
            class="btn btn-sm btn-ghost nearby-search-clear-btn ${nearbyRecoUiState.query ? '' : 'hidden'}"
            id="nearby-reco-search-clear"
            data-action="clear-nearby-search"
            aria-label="검색어 지우기"
          >✕</button>
        </div>
        <div id="nearby-reco-results-body">${resultsHtml}</div>
      </div>
    </details>
  `;
}

function renderWeatherGuideCard(activeData) {
  const advice = resolveDecemberWeatherAdvice(weatherUiState.liveData, activeData, {
    forceRain: weatherUiState.forceRain,
  });
  const badgeText = advice.isRainy
    ? `${advice.tempMinC}~${advice.tempMaxC}°C · ☔ 비 대비`
    : `${advice.tempMinC}~${advice.tempMaxC}°C · 강수 ${advice.rainProb}%`;
  const outfitItemsHtml = (advice.outfit?.items || []).map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  const altsHtml = (advice.indoorAlternatives || [])
    .map((alt) => {
      const altMapUrl = buildGoogleMapsUrl(alt.mapQuery || alt.name);
      return `
        <div class="weather-alt-item" data-indoor-alt-id="${escapeHtml(alt.id)}">
          <div class="input-row" style="justify-content:space-between;align-items:center;">
            <strong>🏛️ ${escapeHtml(alt.name)}</strong>
            <span class="badge badge-amber">${escapeHtml(alt.area)}</span>
          </div>
          <p class="small muted" style="margin:0;">${escapeHtml(alt.tip)}</p>
          <div class="input-row">
            <a class="btn btn-sm btn-soft" href="${escapeHtml(altMapUrl)}" ${renderMapLinkAttributes({ name: alt.name, mapQuery: alt.mapQuery, area: alt.area })} target="_blank" rel="noopener noreferrer">📍 지도</a>
            <button type="button" class="btn btn-sm btn-primary" data-action="apply-indoor-alt" data-alt-id="${escapeHtml(alt.id)}">🌧️ 일정에 바로 적용</button>
          </div>
        </div>
      `;
    })
    .join('');

  const weatherUpdatedLabel =
    weatherUiState.liveData?.updatedAt && weatherUiState.status === 'ready'
      ? (() => {
          const d = new Date(weatherUiState.liveData.updatedAt);
          return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} 기준`;
        })()
      : '';
  const weatherStatusClass =
    weatherUiState.status === 'loading'
      ? 'is-loading'
      : weatherUiState.status === 'error'
        ? 'is-error'
        : weatherUiState.status === 'ready'
          ? 'is-ready'
          : '';
  const weatherStatusText =
    weatherUiState.status === 'loading'
      ? '⏳ 실시간 오사카 날씨를 불러오는 중입니다...'
      : weatherUiState.status === 'error'
        ? `⚠️ ${weatherUiState.errorMessage || '실시간 예보를 불러오지 못해 12월 평년 데이터로 안내합니다.'}`
        : `${advice.label}${weatherUpdatedLabel ? ` (${weatherUpdatedLabel})` : ''}`;

  return `
    <details class="card card-accordion info-card-accordion weather-guide-card" data-details-key="sched-weather" aria-label="12월 오사카 날씨·옷차림 및 실내 대체 코스">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">${advice.isRainy ? '☔' : '🧥'} 오사카 날씨 · 옷차림</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge ${advice.isRainy ? 'badge-amber' : 'badge-accent'}">${escapeHtml(badgeText)}</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <div class="async-status-bar ${weatherStatusClass}" style="margin-bottom:8px;" role="status" aria-live="polite">
          <span>${escapeHtml(weatherStatusText)}</span>
          <div class="input-row">
            <button type="button" class="btn btn-sm btn-soft" data-action="refresh-weather" ${weatherUiState.status === 'loading' ? 'disabled' : ''}>
              ${weatherUiState.status === 'loading' ? '⏳ 조회 중...' : weatherUiState.status === 'error' ? '↻ 다시 시도' : '↻ 실시간 조회'}
            </button>
            <button type="button" class="btn btn-sm ${weatherUiState.forceRain ? 'btn-primary' : 'btn-ghost'}" data-action="toggle-rain-mode" aria-pressed="${String(weatherUiState.forceRain)}">
              ☔ 비 예보 시뮬레이션
            </button>
          </div>
        </div>
        <div class="weather-outfit-box">
          <strong>${escapeHtml(advice.outfit?.label || '12월 옷차림')}</strong>
          <p class="small muted" style="margin:4px 0 0;">${escapeHtml(advice.outfit?.summary || '')}</p>
          ${outfitItemsHtml ? `<ul class="weather-outfit-list">${outfitItemsHtml}</ul>` : ''}
        </div>
        <h3 class="small" style="margin:0 0 8px;">🌧️ 비·강풍 시 추천 실내 대체 코스 (1탭 일정 전환)</h3>
        <div class="weather-alt-list">${altsHtml}</div>
      </div>
    </details>
  `;
}

function renderFoodStampRallyCard(activeData, detailsKey = 'sched-food-stamps') {
  const rally = buildFoodStampRally(activeData, state);
  if (rally.totalCount === 0) return '';
  const foodRank = resolveFoodStampRank(rally.completedCount, rally.totalCount);

  const subtitleText = rally.isAllComplete
    ? `${foodRank.badgeIcon} ${foodRank.title} · 완료!${rally.photoCount > 0 ? ` · 사진 ${rally.photoCount}장` : ''}`
    : `${foodRank.badgeIcon} ${foodRank.title} (${rally.completedCount}/${rally.totalCount} 완료 · 사진 ${rally.photoCount}장)`;

  const boardTilesHtml = rally.stamps
    .map((st) => {
      const photoUrl = foodStampPreviewUrls.get(st.spotId) || '';
      const isJustStamped = recentFoodPhotoStampId === st.spotId;
      const stampClass = isJustStamped && !prefersReducedMotion() ? 'is-stamping' : '';
      return `
        <div class="food-photo-tile ${st.stamped ? 'is-stamped' : ''} ${photoUrl ? 'has-photo' : ''}" data-spot-id="${escapeHtml(st.spotId)}">
          <input
            type="file"
            accept="image/*"
            capture="environment"
            class="sr-only-file"
            data-food-stamp-photo-input="${escapeHtml(st.spotId)}"
          />
          ${
            photoUrl
              ? `
                <div class="food-photo-frame">
                  <img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(st.name)} 현장 먹방 사진" class="food-photo-img" loading="lazy" />
                  <span class="food-photo-ink-stamp ${stampClass}" aria-hidden="true">
                    <strong>CLEAR</strong>
                    <span>${escapeHtml(st.dayShortLabel)}</span>
                  </span>
                </div>
              `
              : `
                <button
                  type="button"
                  class="food-photo-slot-btn ${st.stamped ? 'is-stamped' : ''}"
                  data-action="trigger-food-stamp-photo"
                  data-spot-id="${escapeHtml(st.spotId)}"
                  aria-label="${escapeHtml(st.name)} 현장 사진 첨부"
                >
                  <span class="food-photo-slot-icon" aria-hidden="true">${escapeHtml(st.icon)}</span>
                  <span class="food-photo-slot-text">${st.stamped ? '📷 현장 사진 1장 첨부' : '📸 사진 찍고 도장'}</span>
                  ${
                    st.stamped
                      ? `<span class="food-photo-mini-ink ${stampClass}">CLEAR</span>`
                      : `<span class="small muted">${escapeHtml(st.dayShortLabel)} · ${escapeHtml(st.tag)}</span>`
                  }
                </button>
              `
          }
          <div class="food-photo-tile-caption">
            <strong class="food-photo-tile-name">${escapeHtml(st.name)}</strong>
            <div class="food-photo-tile-meta">
              <span class="small muted">${escapeHtml(st.dayShortLabel)}${st.visitedTime ? ` · ${escapeHtml(st.visitedTime)}` : ''}</span>
              ${
                photoUrl
                  ? `
                    <span class="food-photo-tile-actions">
                      <button type="button" class="btn btn-sm btn-soft" data-action="trigger-food-stamp-photo" data-spot-id="${escapeHtml(st.spotId)}">교체</button>
                      <button type="button" class="btn btn-sm btn-ghost" data-action="remove-food-stamp-photo" data-spot-id="${escapeHtml(st.spotId)}" aria-label="${escapeHtml(st.name)} 사진 삭제">🗑️</button>
                    </span>
                  `
                  : ''
              }
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  const stampsHtml = rally.stamps
    .map((st) => {
      const statusHtml = st.autoLinked
        ? `<span class="food-stamp-status is-auto">✓ 일정 완료 자동 연동${st.hasActualCompletedAt && st.visitedTime ? ` (${escapeHtml(st.visitedTime)})` : ''}</span>`
        : st.stampSource === 'manual'
          ? '<span class="food-stamp-status is-manual">✓ 수동 도장 체크</span>'
          : '<span class="food-stamp-status">미방문 · 완료 시 자동 체크</span>';
      const subText = st.area || st.signature || '';
      const isJustStamped = recentFoodPhotoStampId === st.spotId || recentCompletedSpotId === st.spotId;
      return `
        <article class="food-stamp-item eki-stamp-tile ${st.stamped ? 'is-stamped' : ''} ${st.autoLinked ? 'is-auto-linked' : ''}" data-spot-id="${escapeHtml(st.spotId)}">
          <button
            type="button"
            class="food-stamp-toggle"
            data-action="toggle-food-stamp"
            data-spot-id="${escapeHtml(st.spotId)}"
            aria-pressed="${String(st.stamped)}"
          >
            <span class="food-stamp-seal eki-stamp-circle ${st.stamped ? 'is-stamped' : ''} ${isJustStamped && !prefersReducedMotion() ? 'is-stamping' : ''}" aria-hidden="true">
              <span class="eki-stamp-ring">
                <span class="eki-stamp-top">OSAKA EKI</span>
                <span class="food-stamp-seal-icon">${escapeHtml(st.icon)}</span>
                <span class="food-stamp-seal-mark">${st.stamped ? '完 · CLEAR' : '도장'}</span>
                <span class="eki-stamp-sub">${escapeHtml(st.stamped && st.visitedTime ? st.visitedTime : st.dayShortLabel)}</span>
              </span>
            </span>
            <span class="food-stamp-info">
              <span class="food-stamp-meta">
                <span class="badge">${escapeHtml(st.dayShortLabel)} · ${escapeHtml(st.tag)}</span>
                ${statusHtml}
                ${st.hasPhoto ? '<span class="badge badge-matcha">📸 사진</span>' : ''}
              </span>
              <strong class="food-stamp-name">${escapeHtml(st.name)}</strong>
              ${subText ? `<span class="small muted food-stamp-sub">${escapeHtml(subText)}</span>` : ''}
            </span>
          </button>
          <div class="food-stamp-actions">
            <button
              type="button"
              class="btn btn-sm btn-soft"
              data-action="trigger-food-stamp-photo"
              data-spot-id="${escapeHtml(st.spotId)}"
            >${st.hasPhoto ? '🖼️ 사진 교체' : '📷 사진 첨부'}</button>
            <button
              type="button"
              class="btn btn-sm btn-ghost food-stamp-jump-btn"
              data-action="focus-day-spot"
              data-day-id="${escapeHtml(st.dayId)}"
              data-spot-id="${escapeHtml(st.spotId)}"
            >📍 일정 보기</button>
          </div>
        </article>
      `;
    })
    .join('');

  return `
    <details class="card card-accordion info-card-accordion food-stamp-card${rally.isAllComplete ? ' is-complete' : ''}" data-details-key="${escapeHtml(detailsKey)}" aria-label="먹거리 도장깨기">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">🍽️ 먹거리 도장깨기</div>
          <div class="info-card-summary-sub">${escapeHtml(subtitleText)}</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge ${rally.isAllComplete ? 'badge-matcha' : 'badge-accent'} food-stamp-progress-badge">${rally.completedCount}/${rally.totalCount} (${rally.percent}%)</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <div class="food-rank-banner is-${escapeHtml(foodRank.tier)}">
          <span class="food-rank-badge is-${escapeHtml(foodRank.tier)}">${escapeHtml(foodRank.badgeIcon)} ${escapeHtml(foodRank.title)}</span>
          <span class="small muted">${escapeHtml(foodRank.nextHint)}</span>
        </div>
        <div class="food-stamp-intro">
          <div class="progress-track" role="progressbar" aria-valuenow="${rally.percent}" aria-valuemin="0" aria-valuemax="100" aria-label="먹거리 도장깨기 진행률">
            <div class="progress-fill matcha" style="${renderProgressFillStyle(rally.percent)}"></div>
          </div>
          ${
            rally.isAllComplete
              ? `
                <div class="completion-notice-box food-stamp-complete-banner" role="status">
                  <strong class="completion-notice-title">🎉 모든 일정 맛집 도장깨기 100% 완료! (${rally.completedCount}/${rally.totalCount})</strong>
                  <p class="small completion-notice-sub">일정 완료 자동 연동과 수동 체크가 모두 반영되었습니다. 아래 도장을 눌러 개별 해제할 수 있습니다.</p>
                </div>
              `
              : `<p class="small muted food-stamp-intro-note">진행률 ${rally.percent}% · 남은 먹거리 ${rally.remainingCount}곳 · 완료 연동 또는 도장을 눌러 역 스탬프 잉크를 찍어 보세요.</p>`
          }
        </div>
        <section class="food-photo-board" aria-label="2박 3일 먹방 포토 스탬프 보드">
          <div class="food-photo-board-head">
            <strong class="small">📸 2박 3일 먹방 포토 스탬프 보드</strong>
            <span class="badge badge-accent">사진 ${rally.photoCount}/${rally.totalCount}장</span>
          </div>
          <div class="food-photo-board-grid">${boardTilesHtml}</div>
        </section>
        <div class="food-stamp-grid eki-stamp-book">${stampsHtml}</div>
      </div>
    </details>
  `;
}

function renderDay3ReturnCountdownCard(
  activeData,
  { variant = 'banner', airportTransitHtml = '', detailsKey = 'sched-day3-return-card' } = {},
) {
  const dest = activeData?.destination || resolveTripDestination(state);
  const countdown = computeDay3DepartureCountdown(state, activeData);
  const inbFlightSummary = [countdown.airline, countdown.flightNo].filter(Boolean).join(' ');
  const mapQuery = dest.isOsaka ? 'Nankai Namba Station Osaka' : countdown.airportLabel;
  const mapBtnLabel = dest.isOsaka ? '📍 난카이 난바역 길찾기' : `📍 ${countdown.airportLabel} 길찾기`;
  const mapLinkAttrs = dest.isOsaka
    ? renderMapLinkAttributes({
        name: '난카이 난바역 (南海なんば駅)',
        address: '大阪府大阪市中央区難波5-1-60',
        mapQuery: 'Nankai Namba Station Osaka',
        area: '난바',
      })
    : renderMapLinkAttributes({
        name: countdown.airportLabel,
        mapQuery,
        area: dest.cityLabel,
      });

  const d3NextDeparturesHtml = (() => {
    if (airportTransitHtml || countdown.transitOptionsSummary.length === 0 || dest.isOsaka === false) return '';
    const day3 = (activeData?.days || []).find((d) => d.id === 'day3');
    const d3Resolved = day3 ? evaluateDaySchedule(day3, state, activeData)?.spots?.find((s) => s.id === 'd3-airport-move') : null;
    if (!d3Resolved || d3Resolved.skipped) return '';
    return renderTransitNextDeparturesHtml(d3Resolved, activeData, { isoDate: day3?.isoDate || '' });
  })();

  const transitChipRowHtml =
    !airportTransitHtml && countdown.transitOptionsSummary.length > 0
      ? `
        <div class="day3-transit-summary-row" role="group" aria-label="귀국 이동 수단별 출발 마감 비교">
          ${countdown.transitOptionsSummary
            .map(
              (opt) => `
                <button
                  type="button"
                  class="transit-chip ${opt.selected ? 'is-active' : ''}"
                  data-action="select-transit"
                  data-spot-id="d3-airport-move"
                  data-transit-id="${escapeHtml(opt.id)}"
                  aria-pressed="${String(opt.selected)}"
                >
                  ${escapeHtml(opt.icon)} ${escapeHtml(opt.label)} · ${escapeHtml(opt.departDeadline)} 출발
                </button>
              `,
            )
            .join('')}
        </div>
        ${d3NextDeparturesHtml}
      `
      : '';

  const coreBodyHtml = `
    <div class="small">${escapeHtml(countdown.flightDepTime)} ${escapeHtml(countdown.airportLabel)} 출발${inbFlightSummary ? ` (${escapeHtml(inbFlightSummary)})` : ''} 기준${countdown.isUserFlightConfigured ? '' : ' (항공권 입력 시 자동 갱신)'}</div>
    <div class="day3-countdown-grid">
      <div class="day3-countdown-step is-primary">
        <span class="day3-countdown-label">${escapeHtml(countdown.stationDeadlineLabel)}</span>
        <strong class="day3-countdown-time">${escapeHtml(countdown.cityDepartDeadline)}</strong>
        <span class="day3-countdown-sub">${escapeHtml(countdown.hubLabel)} (${countdown.transitMin}분)</span>
      </div>
      <div class="day3-countdown-step">
        <span class="day3-countdown-label">공항 도착 권장</span>
        <strong class="day3-countdown-time">${escapeHtml(countdown.airportArriveTime)}</strong>
        <span class="day3-countdown-sub">출발 2시간 30분 전</span>
      </div>
      <div class="day3-countdown-step">
        <span class="day3-countdown-label">귀국편 출발</span>
        <strong class="day3-countdown-time">${escapeHtml(countdown.flightDepTime)}</strong>
        <span class="day3-countdown-sub">${escapeHtml(countdown.flightNo || countdown.airportLabel)}</span>
      </div>
    </div>
    <div class="day3-reverse-meta">🧳 코인라커·수하물 정리 <strong>${escapeHtml(countdown.baggagePrepTime)}</strong> 시작 · 🛂 수속 마감 참고 <strong>${escapeHtml(countdown.checkinCloseTime)}</strong> (출발 60분 전)</div>
    <form class="day3-return-time-form" data-form="day3-return-time-quick">
      <label class="day3-return-time-label small">
        <span>귀국편 출발 시각 변경</span>
        <input type="time" name="inboundDepTime" class="input day3-return-time-input" value="${escapeHtml(countdown.flightDepTime)}" required />
      </label>
      <button type="submit" class="btn btn-sm btn-soft day3-return-time-apply-btn">⏱️ 역산 적용</button>
    </form>
    ${airportTransitHtml || transitChipRowHtml}
    <div class="input-row">
      <a class="btn btn-sm btn-primary" href="${escapeHtml(buildGoogleMapsUrl(mapQuery))}" ${mapLinkAttrs} target="_blank" rel="noopener noreferrer">${escapeHtml(mapBtnLabel)}</a>
      <button type="button" class="btn btn-sm btn-ghost" data-action="go-flight-tab">✈️ 항공권 시각 수정</button>
    </div>
  `;

  if (variant === 'accordion') {
    return `
      <details class="card card-accordion info-card-accordion day3-return-accordion" data-details-key="${escapeHtml(detailsKey)}" aria-label="Day 3 귀국편 공항·난바역 출발 마감 자동 역산">
        <summary class="card-accordion-summary info-card-summary">
          <div class="info-card-summary-main">
            <div class="info-card-summary-title">🛫 Day 3 귀국 역산</div>
            <div class="info-card-summary-sub">귀국편 ${escapeHtml(countdown.flightDepTime)} → 공항 도착 권장 ${escapeHtml(countdown.airportArriveTime)} · ${escapeHtml(countdown.hubLabel)}</div>
          </div>
          <div class="info-card-summary-right">
            <span class="badge badge-accent">${escapeHtml(countdown.cityDepartDeadline)} 출발</span>
            <span class="info-card-chevron" aria-hidden="true">▾</span>
          </div>
        </summary>
        <div class="card-accordion-body">
          ${coreBodyHtml}
        </div>
      </details>
    `;
  }

  return `
    <section class="day3-deadline-hero day3-departure-countdown-card" aria-label="출국 역산 데드라인 안내">
      <strong>⏰ Day 3 출국 시간 역산 · ${escapeHtml(countdown.cityDepartDeadline)} ${escapeHtml(countdown.stationDeadlineLabel)}</strong>
      ${coreBodyHtml}
    </section>
  `;
}

function renderRouteGapFoodCard(activeData, currentDay) {
  const gapResult = getRouteGapFoodRecommendations(activeData, state, currentDay.id, {
    mood: routeGapMoodFilter,
    limitPerGap: 4,
  });
  if (!gapResult || gapResult.slots.length === 0) return '';

  const days = Array.isArray(activeData?.days) ? activeData.days : [];
  const daySwitchHtml = days
    .map((d) => {
      const isActive = d.id === currentDay.id;
      return `<button type="button" class="btn btn-sm ${isActive ? 'btn-primary' : 'btn-ghost'}" data-action="select-day" data-day-id="${escapeHtml(d.id)}" aria-pressed="${String(isActive)}">${escapeHtml(d.shortLabel || d.id)}</button>`;
    })
    .join('');

  const moodChipsHtml = ROUTE_GAP_MOOD_OPTIONS.map((opt) => {
    const active = routeGapMoodFilter === opt.id;
    return `<button type="button" class="btn btn-sm ${active ? 'btn-primary' : 'btn-soft'} route-gap-mood-btn" data-action="set-route-gap-mood" data-mood="${escapeHtml(opt.id)}" aria-pressed="${String(active)}">${escapeHtml(opt.icon)} ${escapeHtml(opt.label)}</button>`;
  }).join('');

  const travelerCount = Math.max(1, Number(state.settings?.travelerCount || 3));
  const slotsHtml = gapResult.slots
    .map((slot) => {
      const appliedBarHtml = slot.appliedSpot
        ? `
          <div class="route-gap-applied-bar">
            <span class="small">✓ 일정 반영 중: <strong>${escapeHtml(slot.appliedSpot.name)}</strong></span>
            <button
              type="button"
              class="btn btn-sm btn-ghost"
              data-action="remove-route-gap-food"
              data-day-id="${escapeHtml(currentDay.id)}"
              data-spot-id="${escapeHtml(slot.appliedSpot.id)}"
            >✕ 빼기</button>
          </div>
        `
        : '';

      const recosHtml = slot.recommendations
        .map((reco) => {
          const btnLabel = reco.isApplied
            ? '✓ 일정 적용 중 (누르면 해제)'
            : slot.appliedSpot
              ? '⇄ 이 맛집으로 변경'
              : '➕ 이 사이에 추가';
          const gapBizCheck = evaluateSpotBusinessSchedule(reco, {
            isoDate: currentDay.isoDate || '',
            scheduledTime: slot.suggestedTime || '',
            skipCloseCheck: true,
          });
          const gapBizBadgesHtml = renderScheduleBizWarningBadgesHtml(
            gapBizCheck.warnings.filter(
              (w) => w.type === 'closed-day' || w.type === 'break-time' || w.type === 'before-open',
            ),
          );
          return `
            <article class="route-gap-reco-item ${reco.isApplied ? 'is-applied' : ''}" data-food-id="${escapeHtml(reco.id)}">
              <div class="route-gap-reco-meta">
                <span class="badge">${escapeHtml(reco.moodIcon)} ${escapeHtml(reco.moodLabel)}</span>
                <span class="badge ${reco.isOpenAtTime && !gapBizCheck.isClosedDay ? 'badge-matcha' : 'badge-amber'}">${reco.isOpenAtTime && !gapBizCheck.isClosedDay ? '영업시간 맞춤' : '영업시간 확인'}</span>
                ${gapBizBadgesHtml}
                <span class="small muted">${escapeHtml(reco.distanceLabel)} · ${reco.priceUnknown ? '가격 미확인' : `${travelerCount}인 ${escapeHtml(formatJpy(reco.estimatedJpy))}`}</span>
              </div>
              <strong class="route-gap-reco-name">${escapeHtml(reco.name)}</strong>
              ${reco.signature ? `<div class="small muted route-gap-reco-sub">${escapeHtml(reco.signature)}</div>` : ''}
              ${reco.walkHint || reco.area ? `<div class="small muted">📍 ${escapeHtml(reco.walkHint || reco.area)}</div>` : ''}
              <div class="route-gap-reco-actions">
                <button
                  type="button"
                  class="btn btn-sm ${reco.isApplied ? 'btn-matcha' : 'btn-primary'} route-gap-apply-btn"
                  data-action="apply-route-gap-food"
                  data-day-id="${escapeHtml(currentDay.id)}"
                  data-gap-key="${escapeHtml(slot.gapKey)}"
                  data-after-spot-id="${escapeHtml(slot.afterSpotId)}"
                  data-suggested-time="${escapeHtml(slot.suggestedTime)}"
                  data-mood="${escapeHtml(reco.mood)}"
                  data-food-id="${escapeHtml(reco.id)}"
                >${btnLabel}</button>
                <a class="btn btn-sm btn-ghost" href="${escapeHtml(reco.mapUrl)}" ${renderMapLinkAttributes({ name: reco.name, address: reco.area || '', mapQuery: reco.mapQuery, area: reco.area || '' })} target="_blank" rel="noopener noreferrer">🗺️ 지도</a>
              </div>
            </article>
          `;
        })
        .join('');

      return `
        <section class="route-gap-slot" data-gap-key="${escapeHtml(slot.gapKey)}">
          <div class="route-gap-slot-head">
            <div class="route-gap-slot-title-wrap">
              <strong class="route-gap-slot-title">${escapeHtml(slot.label)}</strong>
              <span class="small muted">추천 시각 약 ${escapeHtml(slot.suggestedTime)}</span>
            </div>
            <span class="badge badge-accent">${escapeHtml(slot.defaultMoodIcon)} ${escapeHtml(slot.defaultMoodLabel)} 추천</span>
          </div>
          ${appliedBarHtml}
          <div class="route-gap-reco-grid">${recosHtml}</div>
        </section>
      `;
    })
    .join('');

  return `
    <details class="card card-accordion info-card-accordion route-gap-food-card" data-details-key="sched-route-gap-food" aria-label="동선 사이사이 간식·끼니·술 맛집 추천">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">🍢 동선 맛집 추천 (${escapeHtml(currentDay.shortLabel)})</div>
          <div class="info-card-summary-sub">확정된 이동 동선 사이 구간별 맛집을 골라 눌러서 바로 추가·변경하세요</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge ${gapResult.appliedCount > 0 ? 'badge-matcha' : 'badge-accent'}">${gapResult.appliedCount > 0 ? `${gapResult.appliedCount}곳 반영` : `${gapResult.slots.length}구간`}</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <div class="route-gap-day-bar" role="group" aria-label="동선 추천 일차 선택">${daySwitchHtml}</div>
        <div class="route-gap-mood-bar" role="group" aria-label="맛집 유형 필터">${moodChipsHtml}</div>
        <div class="route-gap-slots-list">${slotsHtml}</div>
      </div>
    </details>
  `;
}

function renderRainySpotAltStripHtml(spot, activeData) {
  if (!spot || !spot.id) return '';
  const isSwapped = isSpotRainySwapped(state, spot.id, activeData);
  if (!isSwapped && !weatherUiState.forceRain) return '';

  if (isSwapped) {
    const origSpot = findSpotById(spot.id)?.spot || null;
    const origName = origSpot?.name && origSpot.name !== spot.name ? String(origSpot.name).split(' → ')[0] : '';
    return `
      <div class="rainy-spot-alt-strip is-swapped" data-rainy-spot-id="${escapeHtml(spot.id)}">
        <span class="small">
          <strong>☔ 우천 대체 적용 중</strong>${origName ? ` · <span class="muted">원래: ${escapeHtml(origName)}</span>` : ''}
        </span>
        <button type="button" class="btn btn-sm btn-ghost" data-action="restore-outdoor-spot" data-spot-id="${escapeHtml(spot.id)}">↺ 우천 취소 (원래대로)</button>
      </div>
    `;
  }

  const alt = resolveIndoorAlternativeForSpot(spot, activeData);
  if (!alt) return '';
  return `
    <div class="rainy-spot-alt-strip" data-rainy-spot-id="${escapeHtml(spot.id)}">
      <span class="small"><strong>☔ 우천 대체 추천:</strong> ${escapeHtml(alt.name)}</span>
      <button type="button" class="btn btn-sm btn-primary" data-action="apply-spot-rainy-alt" data-spot-id="${escapeHtml(spot.id)}" data-alt-id="${escapeHtml(alt.id)}">☔ 우천 변경 추천</button>
    </div>
  `;
}

function resolveOsakaSafeOriginCoords(targetCoords = null, activeData = null) {
  if (!gpsState.coords) return null;
  const anchor =
    targetCoords || activeData?.decemberWeatherGuide?.coords || { lat: 34.6937, lng: 135.5023 };
  const distMeters = calculateDistanceMeters(gpsState.coords, anchor);
  return Number.isFinite(distMeters) && distMeters <= 50000 ? gpsState.coords : null;
}

// 간편모드 "전체 일정" 제목 줄. 오른쪽에 우천모드 버튼을 두고, 켜면 비 올 때 갈 실내 추천을 보여 준다.
function renderSimpleTimelineHeadHtml(activeData, currentDay = null, dayEval = null) {
  const dest = activeData?.destination || resolveTripDestination(state);
  const alts = Array.isArray(activeData?.decemberWeatherGuide?.indoorAlternatives)
    ? activeData.decemberWeatherGuide.indoorAlternatives
    : [];
  const canRain = !(dest && dest.isOsaka === false) && alts.length > 0;
  const isRainOn = canRain && Boolean(weatherUiState.forceRain);
  const resolvedDay = currentDay || activeData?.days?.find((d) => d.id === state.activeDayId) || activeData?.days?.[0] || null;
  const resolvedDayId = resolvedDay?.id || state.activeDayId || 'day1';
  const dayLabel = resolvedDay?.shortLabel || '현재 일차';
  const skippedSet = new Set(Array.isArray(state?.skippedSpotIds) ? state.skippedSpotIds : []);
  const activeDaySpots = Array.isArray(dayEval?.spots)
    ? dayEval.spots.filter((s) => s && !s.skipped)
    : resolvedDay
      ? getDayAllSpots(resolvedDay, state).filter((s) => s && !skippedSet.has(s.id))
      : [];
  const rainySwappedCount = countRainySwappedSpots(state, activeData);
  const restoreBtnHtml =
    rainySwappedCount > 0
      ? `<button type="button" class="btn btn-sm btn-ghost" data-action="restore-all-outdoor-spots">↺ 우천 취소 · 원복 (${rainySwappedCount})</button>`
      : '';
  const buttonHtml = canRain
    ? `<div class="simple-rain-btn-group"><button type="button" class="btn btn-sm ${isRainOn ? 'btn-primary' : 'btn-soft'}" data-action="toggle-rain-mode" data-rain-day-id="${escapeHtml(resolvedDayId)}" aria-pressed="${String(isRainOn)}" aria-label="${escapeHtml(dayLabel)} 우천모드 ${isRainOn ? '끄기' : '켜기'}">☔ ${escapeHtml(dayLabel)} 우천${isRainOn ? ' ON' : ''}</button>${restoreBtnHtml}</div>`
    : restoreBtnHtml;
  const panelHtml = isRainOn
    ? `
      <section class="card simple-rain-panel" data-rain-day-id="${escapeHtml(resolvedDayId)}" aria-label="${escapeHtml(dayLabel)} 비 올 때 실내 추천">
        <div class="simple-rain-panel-head">
          <p class="small simple-rain-intro">
            <span class="badge badge-accent simple-rain-day-badge">${escapeHtml(dayLabel)} 선택 중</span>
            비 맞지 않는 실내 코스 · <strong>${escapeHtml(dayLabel)}</strong>에 추가됩니다.
          </p>
          <button type="button" class="btn btn-sm btn-ghost simple-rain-close-btn" data-action="toggle-rain-mode" aria-label="${escapeHtml(dayLabel)} 실내 추천 닫기">닫기</button>
        </div>
        ${alts
          .map((alt) => {
            const mapUrl = buildGoogleMapsUrl(
              alt.mapQuery || alt.name,
              resolveOsakaSafeOriginCoords(null, activeData),
            );
            const matchedSpot = activeDaySpots.find((s) => s && (s.sourceRecoId === alt.id || s.name === alt.name)) || null;
            const isAdded = Boolean(matchedSpot);
            return `
              <article class="simple-rain-row">
                <strong>🏛️ ${escapeHtml(alt.name)}</strong>
                <div class="small muted">${escapeHtml(alt.area || '실내')}</div>
                ${alt.tip ? `<div class="small simple-rain-tip">${escapeHtml(alt.tip)}</div>` : ''}
                <div class="simple-rain-actions">
                  <a class="btn btn-sm btn-soft" href="${escapeHtml(mapUrl)}" ${renderMapLinkAttributes({ name: alt.name, mapQuery: alt.mapQuery || alt.name, area: alt.area || '' })} target="_blank" rel="noopener noreferrer">📍 지도</a>
                  ${
                    isAdded
                      ? `<button type="button" class="btn btn-sm btn-soft is-added" data-action="add-rainy-reco-spot" data-alt-id="${escapeHtml(alt.id)}" aria-label="${escapeHtml(alt.name)} (${escapeHtml(dayLabel)}에 추가됨, 누르면 이동)">✓ ${escapeHtml(dayLabel)}에 추가됨</button>`
                      : `<button type="button" class="btn btn-sm btn-primary" data-action="add-rainy-reco-spot" data-alt-id="${escapeHtml(alt.id)}">+ ${escapeHtml(dayLabel)}에 추가</button>`
                  }
                </div>
              </article>
            `;
          })
          .join('')}
      </section>
    `
    : '';
  return `
    <div class="simple-section-head" data-section-key="simple-rain-head">
      <h2 class="simple-section-title">🗓️ 전체 일정</h2>
      ${buttonHtml}
    </div>
    ${panelHtml}
  `;
}

function renderRainyModeBarAndPanelHtml(activeData, currentDay, summary = null) {
  const dest = activeData?.destination || resolveTripDestination(state);
  const alts = Array.isArray(activeData?.decemberWeatherGuide?.indoorAlternatives)
    ? activeData.decemberWeatherGuide.indoorAlternatives
    : [];
  const hasRainyToggle = !(dest && dest.isOsaka === false) && alts.length > 0;
  const progressHtml =
    summary && hasUserTripPlan(state)
      ? `
        <div class="schedule-inline-progress" role="progressbar" aria-label="일정 진행률" aria-valuenow="${summary.progressPercent}" aria-valuemin="0" aria-valuemax="100">
          <div class="schedule-inline-progress-track" aria-hidden="true">
            <div class="progress-fill matcha" style="${renderProgressFillStyle(summary.progressPercent)}"></div>
          </div>
          <span class="schedule-inline-progress-text">진행 ${summary.completedCount}/${summary.totalSpots} <strong class="schedule-inline-progress-pct">${summary.progressPercent}%</strong></span>
        </div>
      `
      : '';

  if (!hasRainyToggle) {
    if (!progressHtml) return '';
    return `
      <div class="rainy-mode-wrap">
        <div class="rainy-mode-bar is-progress-only" aria-label="일정 진행률">
          ${progressHtml}
        </div>
      </div>
    `;
  }

  const appliedCount = countRainySwappedSpots(state, activeData);
  const isRainOn = Boolean(weatherUiState.forceRain);
  const currentDayObj = currentDay || activeData?.days?.find((d) => d.id === state.activeDayId) || activeData?.days?.[0] || null;
  const currentDayLabel = currentDayObj?.shortLabel || '현재 일차';
  const currentDayId = currentDayObj?.id || state.activeDayId || 'day1';

  const sortedAlts = [...alts].sort((a, b) => {
    const aDayId = findSpotById(a.spotId)?.day?.id || '';
    const bDayId = findSpotById(b.spotId)?.day?.id || '';
    const aCurrent = aDayId === currentDayId ? 0 : 1;
    const bCurrent = bDayId === currentDayId ? 0 : 1;
    return aCurrent - bCurrent;
  });

  const panelHtml = isRainOn
    ? `
      <section class="rainy-mode-panel" data-rain-day-id="${escapeHtml(currentDayId)}" aria-label="${escapeHtml(currentDayLabel)} 우천 모드 실내 대안 전환">
        <div class="rainy-mode-panel-head">
          <div class="small">
            <span class="badge badge-accent">${escapeHtml(currentDayLabel)} 선택 중</span>
            <strong>☔ 우천 모드 켜짐</strong> · ${escapeHtml(currentDayLabel)} 우선으로 야외 일정을 인근 실내 맛집·쇼핑으로 바로 바꿀 수 있습니다.
          </div>
          <div class="rainy-mode-panel-actions">
            <button type="button" class="btn btn-sm btn-primary" data-action="apply-all-indoor-alts">☔ 야외 전체 실내로 전환</button>
            ${
              appliedCount > 0
                ? '<button type="button" class="btn btn-sm btn-ghost" data-action="restore-all-outdoor-spots">☀️ 원래 일정 복원</button>'
                : ''
            }
          </div>
        </div>
        <div class="rainy-alt-list">
          ${sortedAlts
            .map((alt) => {
              const found = findSpotById(alt.spotId);
              const dayLabel = found?.day?.shortLabel || '';
              const isCurrentDayAlt = Boolean(found?.day?.id && found.day.id === currentDayId);
              const origName = found?.spot?.name || alt.spotId;
              const currentCustom = state?.customSpotOverrides?.[alt.spotId];
              const isApplied = Boolean(currentCustom && currentCustom.name === alt.name);
              const altMapUrl = buildGoogleMapsUrl(
                alt.mapQuery || alt.name,
                resolveOsakaSafeOriginCoords(null, activeData),
              );
              return `
                <article class="rainy-alt-row ${isApplied ? 'is-applied' : ''}" data-rainy-alt-id="${escapeHtml(alt.id)}" data-is-current-day="${String(isCurrentDayAlt)}">
                  <div class="rainy-alt-row-head">
                    <span class="small muted">${escapeHtml(dayLabel ? `${dayLabel}${isCurrentDayAlt ? ' (현재 일차)' : ''} · ` : '')}${escapeHtml(origName)}</span>
                    ${isApplied ? '<span class="badge badge-matcha">✓ 실내 적용됨</span>' : `<span class="badge">${escapeHtml(alt.area || '실내')}</span>`}
                  </div>
                  <strong>🏛️ ${escapeHtml(alt.name)}</strong>
                  ${alt.tip ? `<div class="small muted">${escapeHtml(alt.tip)}</div>` : ''}
                  <div class="rainy-alt-row-actions">
                    <a class="btn btn-sm btn-soft" href="${escapeHtml(altMapUrl)}" ${renderMapLinkAttributes({ name: alt.name, mapQuery: alt.mapQuery || alt.name, area: alt.area || '' })} target="_blank" rel="noopener noreferrer">🗺️ 지도</a>
                    ${
                      isApplied
                        ? `<button type="button" class="btn btn-sm btn-ghost" data-action="restore-outdoor-spot" data-spot-id="${escapeHtml(alt.spotId)}">☀️ 원래대로</button>`
                        : `<button type="button" class="btn btn-sm btn-primary" data-action="apply-indoor-alt" data-alt-id="${escapeHtml(alt.id)}">☔ 실내로 바꾸기</button>`
                    }
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      </section>
    `
    : '';

  return `
    <div class="rainy-mode-wrap" data-section-key="rainy-mode-bar">
      <div class="rainy-mode-bar" aria-label="우천 모드 전환 및 진행률">
        <div class="rainy-mode-bar-left">
          <button type="button" class="btn btn-sm ${isRainOn ? 'btn-primary is-active' : 'btn-soft'} rainy-mode-toggle-btn" data-action="toggle-rain-mode" data-rain-day-id="${escapeHtml(currentDayId)}" aria-pressed="${String(isRainOn)}">
            ${isRainOn ? `☔ ${escapeHtml(currentDayLabel)} 우천 모드 ON · 끄기` : `☔ 비 올 때 · ${escapeHtml(currentDayLabel)} 실내 전환`}
          </button>
          ${appliedCount > 0 ? `<span class="badge badge-matcha">우천 변경 ${appliedCount}곳</span><button type="button" class="btn btn-sm btn-ghost" data-action="restore-all-outdoor-spots">↺ 우천 취소 · 원복</button>` : ''}
        </div>
        ${progressHtml}
      </div>
      ${panelHtml}
    </div>
  `;
}

// 일정 보조 도구(GPS·도착 알림·시각 일괄 조정·카톡 공지). 고급모드 설정 탭에서 보여 준다.
function renderScheduleToolsCardHtml() {
  const activeData = getActiveTripData();
  const currentDay = activeData.days.find((d) => d.id === state.activeDayId) || activeData.days[0];
  const dayEval = evaluateDaySchedule(currentDay, state, activeData);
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
          dayEval.offsetMin !== 0 || dayEval.hasSpotTimeShifts
            ? `<button type="button" class="btn btn-sm btn-ghost" data-action="reset-day-time" data-day-id="${escapeHtml(currentDay.id)}">정시 초기화</button>`
            : ''
        }
        ${
          dayEval.isCustomOrder
            ? `<button type="button" class="btn btn-sm btn-soft" data-action="reset-day-order" data-day-id="${escapeHtml(currentDay.id)}">↺ 순서 초기화</button>`
            : ''
        }
      </div>
    </section>
  `;

  const nearestSpots =
    gpsState.coords ? findNearestSpots(activeData, state, gpsState.coords, { limit: 1 }) : [];
  const nearest = nearestSpots[0] || null;
  const isFarPreTripGps = Boolean(
    gpsState.coords && nearest && Number.isFinite(Number(nearest.distanceMeters)) && Number(nearest.distanceMeters) > 50000,
  );
  const gpsToolbarHtml = `
    <section class="gps-toolbar" aria-label="내 위치 GPS 거리 안내">
      <div class="gps-toolbar-head">
        <span class="small"><strong>📍 내 위치 기반 거리 · 가까운 일정</strong>${
          gpsState.coords
            ? isFarPreTripGps
              ? ' <span class="badge gps-dist-badge">여행 전 위치</span>'
              : ' <span class="badge gps-dist-badge">위치 확인됨</span>'
            : ''
        }</span>
        <div class="gps-toolbar-actions">
          <button type="button" class="btn btn-sm btn-soft" data-action="request-gps" ${gpsState.status === 'loading' ? 'disabled' : ''}>
            ${gpsState.status === 'loading' ? '위치 확인 중...' : gpsState.coords ? '↻ 위치 새로고침' : '📍 가까운 스팟 찾기'}
          </button>
          ${gpsState.coords ? '<button type="button" class="btn btn-sm btn-ghost" data-action="clear-gps">초기화</button>' : ''}
        </div>
      </div>
      <div class="arrival-watch-bar">
        <div style="min-width:0;flex:1 1 190px;">
          <div class="small"><strong>🔔 도착 자동 알림 · 완료 연동</strong></div>
          <div class="small muted">${escapeHtml(
            arrivalWatchStatusText || '브라우저에서 이 페이지가 열려 있는 동안 반경 120m 도착 시 푸시 알림과 완료 확인 창을 띄웁니다.',
          )}</div>
        </div>
        <button type="button" class="btn btn-sm btn-soft arrival-watch-btn ${arrivalWatchEnabled ? 'is-active' : ''}" data-action="toggle-arrival-watch" aria-pressed="${String(arrivalWatchEnabled)}">
          ${arrivalWatchEnabled ? '🟢 도착 감지 중 · 끄기' : '🔔 도착 자동 알림 켜기'}
        </button>
      </div>
      <div class="arrival-watch-bar">
        <div style="min-width:0;flex:1 1 190px;">
          <div class="small"><strong>🍽️ 근처 맛집·볼거리 알림 (${sanitizeNearbyCriteria(state?.settings?.nearbyCriteria).alertRadiusMeters}m)</strong></div>
          <div class="small muted">오사카 주요 권역 근처에 들어가면 추천 맛집·구경거리를 알림으로 띄웁니다.</div>
        </div>
        <button type="button" class="btn btn-sm btn-soft ${nearbyRecoAlertsEnabled ? 'is-active' : ''}" data-action="toggle-nearby-reco-alerts" aria-pressed="${String(nearbyRecoAlertsEnabled)}">
          ${nearbyRecoAlertsEnabled ? '🟢 근처 맛집·볼거리 알림 켜짐' : '🍽️ 근처 맛집·볼거리 알림 켜기'}
        </button>
      </div>
      ${gpsState.error ? `<div class="small" style="color:var(--danger);">⚠️ ${escapeHtml(gpsState.error)}</div>` : ''}
      ${
        nearest && isFarPreTripGps
          ? `
            <div class="gps-nearest-box is-pretrip-gps">
              <div>
                <div class="small muted">✈️ 아직 한국(여행지 밖)에 있어요</div>
                <strong>현지에 도착하면 거리가 나와요</strong>
                <div class="small muted">지금은 숙소·일정 기준으로 주변 맛집과 동선을 편하게 살펴보세요.</div>
              </div>
              <div class="gps-toolbar-actions">
                <button type="button" class="btn btn-sm btn-ghost" data-action="focus-day-spot" data-day-id="${escapeHtml(nearest.dayId)}" data-spot-id="${escapeHtml(nearest.spotId)}">첫 일정 보기</button>
              </div>
            </div>
          `
          : nearest
          ? `
            <div class="gps-nearest-box">
              <div>
                <div class="small muted">가장 가까운 남은 일정 · ${escapeHtml(nearest.dayShortLabel)} ${escapeHtml(nearest.effectiveTime)}</div>
                <strong>${escapeHtml(nearest.name)}</strong>
                <div class="small" style="color:#0369a1;font-weight:700;">${escapeHtml(nearest.distanceLabel)}</div>
              </div>
              <div class="gps-toolbar-actions">
                <button type="button" class="btn btn-sm btn-ghost" data-action="focus-day-spot" data-day-id="${escapeHtml(nearest.dayId)}" data-spot-id="${escapeHtml(nearest.spotId)}">카드 보기</button>
                <a class="btn btn-sm btn-primary" href="${escapeHtml(nearest.mapUrl)}" ${renderMapLinkAttributes({ name: nearest.name, address: nearest.address || '', mapQuery: nearest.mapQuery || nearest.name, area: nearest.area || '' })} target="_blank" rel="noopener noreferrer">📍 내 위치 출발</a>
              </div>
            </div>
          `
          : ''
      }
    </section>
  `;

  const activeToolBadges = [];
  if (gpsState.coords) activeToolBadges.push('GPS 켜짐');
  if (dayEval.offsetMin !== 0) activeToolBadges.push(`시각 ${dayEval.offsetLabel}`);
  if (dayEval.isCustomOrder) activeToolBadges.push('순서 변경됨');

  return `
    <details class="card schedule-tools-accordion" data-details-key="schedule-tools">
      <summary class="schedule-tools-summary">
        <span>🛠️ 보조 도구 · ${escapeHtml(currentDay.shortLabel)} 기준</span>
        <span class="info-card-summary-right">
          ${activeToolBadges.length > 0 ? `<span class="badge badge-accent">${escapeHtml(activeToolBadges.join(' · '))}</span>` : ''}
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </span>
      </summary>
      <div class="schedule-tools-body">
        ${gpsToolbarHtml}
        ${timeShiftBarHtml}
        <div>
          <button type="button" class="btn btn-sm btn-soft kakao-copy-btn" data-action="copy-kakao-notice">💬 카톡 일정 공지 복사</button>
        </div>
      </div>
    </details>
  `;
}

function renderScheduleTab(summary) {
  const nowMs = Date.now();
  const activeData = getActiveTripData();
  const nowJstDate = getJstTimeParts(nowMs).isoDate;
  const isDuringTripNow = (activeData?.days || []).some((d) => d?.isoDate === nowJstDate);
  const nowInfo = getNowSpot(activeData, state, isDuringTripNow ? { nowMs } : null);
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
          <span class="day-tab-title">${escapeHtml(day.shortLabel)}</span>
          <span class="day-tab-date">${escapeHtml(day.dateLabel)}</span>
        </button>
      `;
    })
    .join('');

  const airportMoveResolved =
    currentDay.id === 'day3' ? dayEval.spots.find((s) => s.id === 'd3-airport-move') || null : null;
  const airportTransitHtml =
    airportMoveResolved && !airportMoveResolved.skipped && airportMoveResolved.transitOptions?.length
      ? `
        <div class="transit-option-bar" role="group" aria-label="난카이 난바역 공항 이동 수단 선택">
          ${airportMoveResolved.transitOptions
            .map((opt) => {
              const isActive = airportMoveResolved.activeTransitId === opt.id;
              const fareText = opt.costJpy > 0 ? formatJpy(opt.costJpy) : '무료';
              return `
                <button
                  type="button"
                  class="transit-chip ${isActive ? 'is-active' : ''}"
                  data-action="select-transit"
                  data-spot-id="d3-airport-move"
                  data-transit-id="${escapeHtml(opt.id)}"
                  aria-pressed="${isActive}"
                >
                  ${escapeHtml(opt.icon || '🚄')} ${escapeHtml(opt.label)} · ${Number(opt.durationMin)}분 · ${escapeHtml(fareText)}
                </button>
              `;
            })
            .join('')}
        </div>
        ${renderTransitNextDeparturesHtml(airportMoveResolved, activeData)}
        ${
          airportMoveResolved.activeTransit
            ? `<div class="transit-timetable-note">🕒 ${escapeHtml(airportMoveResolved.activeTransit.timetableNote || airportMoveResolved.activeTransit.detail)}${
                airportMoveResolved.activeTransit.costJpy > 0
                  ? ` · ${count}인 ${formatJpy(airportMoveResolved.activeTransit.costJpy)} (1인 ${formatJpy(airportMoveResolved.activeTransit.perPersonJpy)})`
                  : ''
              }</div>`
            : ''
        }
      `
      : '';

  const day3DeadlineBanner =
    currentDay.id === 'day3'
      ? renderDay3ReturnCountdownCard(activeData, { variant: 'banner', airportTransitHtml })
      : '';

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

  const renderSpotCardItem = (r, spotIndex = 0, visibleList = []) => {
    const isNow = nowInfo && nowInfo.spot.id === r.id;
    const isDrawerOpen = openSpotDrawers.has(r.id);
    const showRichSections = isCompactView ? openSpotDetails.has(r.id) : !collapsedSpotDetails.has(r.id);
    const isClinic = r.costCategory === 'clinic';
    const timing = getSpotTimingStatus(currentDay, r, nowMs);
    const bizStatus = !r.completed && !r.skipped ? getBusinessHoursStatus(r, nowMs) : null;
    const timeShift = recentTimeShiftDayId === currentDay.id ? recentTimeShifts[r.id] || null : null;
    const spotCoords = r.coords || getSpotCoords(r, activeData);
    const distMeters =
      gpsState.coords && spotCoords ? calculateDistanceMeters(gpsState.coords, spotCoords) : null;
    const isFarSpotGps = distMeters !== null && distMeters > 50000;
    const distLabel = distMeters !== null ? formatDistanceLabel(distMeters) : '';
    const effectiveMapUrl =
      gpsState.coords && !isFarSpotGps ? buildGoogleMapsUrl(r.mapQuery, gpsState.coords) : r.mapUrl;
    const simpleMode = isSimpleMode();
    const prevSpot = spotIndex > 0 && Array.isArray(visibleList) ? visibleList[spotIndex - 1] : null;
    const connector = prevSpot ? extractSpotTransitConnector(r, prevSpot) : null;
    const hasNextItem = Array.isArray(visibleList) && spotIndex < visibleList.length - 1;

    const reducedMotion = prefersReducedMotion();
    const cardClass = [
      'spot-card',
      simpleMode ? 'is-compact-row' : '',
      !showRichSections ? 'is-compact' : '',
      isNow ? 'is-now' : '',
      isClinic ? 'is-clinic' : '',
      r.completed ? 'is-done' : '',
      !reducedMotion && r.id === recentCompletedSpotId ? 'is-just-completed' : '',
      !reducedMotion &&
      recentFeedbackSpotId === r.id &&
      (recentFeedbackType === 'planb' || recentFeedbackType === 'expense')
        ? 'is-just-updated'
        : '',
      r.skipped ? 'is-skipped' : '',
      timing.isOverdue ? 'is-overdue' : '',
      timeShift ? (timeShift.direction === 'pulled' ? 'is-time-pulled' : 'is-time-pushed') : '',
    ]
      .filter(Boolean)
      .join(' ');

    const timeHtml = r.isShifted
      ? `<span class="time-shifted-old">${escapeHtml(r.autoTime)}</span><span class="spot-time">${escapeHtml(r.effectiveTime)}</span>`
      : r.isAutoAdjusted
        ? `<span class="time-shifted-old">${escapeHtml(r.originalTime)}</span><span class="spot-time">${escapeHtml(r.autoTime)}</span>`
        : `<span class="spot-time">${escapeHtml(r.effectiveTime)}</span>`;

    const conflictBadgesHtml = renderScheduleBizWarningBadgesHtml(r.warnings);

    const compactSummaryLine = simpleMode
      ? `${r.area}${r.durationMin ? ` · 약 ${r.durationMin}분` : ''}${r.note ? ' · 📝' : ''}`
      : r.note
        ? `${r.area} · 📝`
        : r.area;
    const expandedMetaChipsHtml = `
      <div class="spot-expanded-meta">
        <span class="badge ${isClinic ? 'badge-clinic' : ''}">${escapeHtml(r.category)}</span>
        ${r.isFixedTime ? '<span class="badge badge-clinic">고정</span>' : ''}
        <span class="badge">약 ${r.durationMin}분</span>
        ${distLabel ? `<span class="badge gps-dist-badge">📍 ${escapeHtml(distLabel)}</span>` : ''}
        ${
          timeShift
            ? `<span class="badge time-delta-badge is-${escapeHtml(timeShift.direction)}" role="status" aria-live="polite">${escapeHtml(timeShift.label)}</span>`
            : r.isAutoAdjusted
              ? '<span class="badge badge-accent">자동 재조정</span>'
              : ''
        }
      </div>
    `;

    const headerSummaryTriggerHtml = `
      <button
        type="button"
        class="spot-summary-trigger"
        data-action="toggle-details"
        data-spot-id="${escapeHtml(r.id)}"
        aria-expanded="${String(showRichSections)}"
      >
        <div class="spot-meta">
          ${timeHtml}
          ${isNow ? '<span class="badge badge-accent">NOW</span>' : ''}
          ${
            r.completed
              ? r.hasActualCompletedAt && r.completedAtTime
                ? `<span class="badge completed-time-badge">✓ ${escapeHtml(r.completedAtTime)} 완료</span>`
                : '<span class="badge badge-matcha">완료</span>'
              : ''
          }
          ${r.skipped ? '<span class="badge badge-amber">건너뜀</span>' : ''}
          ${
            bizStatus
              ? `<span class="badge biz-status-badge is-${escapeHtml(bizStatus.tone)}" data-biz-status="${escapeHtml(bizStatus.status)}" title="현지(JST) ${escapeHtml(bizStatus.jstTime)} · ${escapeHtml(bizStatus.detail)}">${escapeHtml(bizStatus.label)}</span>`
              : ''
          }
          ${timing.isOverdue ? '<span class="badge badge-danger spot-overdue-badge">⏰ 지연</span>' : ''}
          ${conflictBadgesHtml}
        </div>
        <div class="spot-summary-top">
          <h3 class="spot-name">${escapeHtml(r.name)}</h3>
          <span class="spot-expand-hint" aria-hidden="true">${showRichSections ? '▲' : '▾'}</span>
        </div>
        <p class="spot-summary-line">${escapeHtml(compactSummaryLine)}</p>
        ${isSimpleMode() ? '' : `${r.legSummary ? `<p class="spot-summary-line">🕒 ${escapeHtml(r.legSummary)}</p>` : ''}${renderTravelStepsHtml(r)}`}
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
          ${renderTransitNextDeparturesHtml(r, activeData)}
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
    const detailPanelHtml =
      detailsObj.address || detailsObj.hours || detailsObj.priceBreakdown || (detailsObj.highlights && detailsObj.highlights.length > 0) || detailsObj.notice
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

    const drawerHtml = isDrawerOpen
      ? `
        <div class="spot-drawer">
          <div class="quick-chips">
            <button type="button" class="btn btn-sm btn-ghost" data-action="add-spot-chip" data-spot-id="${escapeHtml(r.id)}" data-amount="1000">+¥1,000</button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="add-spot-chip" data-spot-id="${escapeHtml(r.id)}" data-amount="3000">+¥3,000</button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="add-spot-chip" data-spot-id="${escapeHtml(r.id)}" data-amount="5000">+¥5,000</button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="add-spot-chip" data-spot-id="${escapeHtml(r.id)}" data-amount="10000">+¥10,000</button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="use-estimated-expense" data-spot-id="${escapeHtml(r.id)}" data-amount="${Number(r.estimatedJpy || 0)}">예상금액 입력</button>
          </div>
          ${(() => {
            const expenseError = spotExpenseErrors[r.id] || '';
            const expenseErrorId = `spot-expense-error-${r.id}`;
            const expenseInputVal =
              spotExpenseDrafts[r.id] ?? (r.actualJpy !== null ? formatSpotExpenseWithCommas(r.actualJpy) : '');
            return `
              <form class="input-row" data-form="spot-expense" data-spot-id="${escapeHtml(r.id)}" novalidate>
                <input
                  type="text"
                  inputmode="numeric"
                  class="input input-inline ${expenseError ? 'is-invalid' : ''}"
                  name="amountJpy"
                  placeholder="${count}인 실제 지출 엔화 (예: 7,500)"
                  value="${escapeHtml(expenseInputVal)}"
                  aria-invalid="${Boolean(expenseError)}"
                  ${expenseError ? `aria-describedby="${escapeHtml(expenseErrorId)}"` : ''}
                />
                <button type="submit" class="btn btn-sm btn-primary">지출 저장</button>
              </form>
              ${expenseError ? `<div id="${escapeHtml(expenseErrorId)}" class="field-error-text" role="alert" aria-live="assertive" aria-atomic="true">⚠️ ${escapeHtml(expenseError)}</div>` : ''}
            `;
          })()}
          <form class="input-row" data-form="spot-note" data-spot-id="${escapeHtml(r.id)}">
            <textarea
              class="input input-inline note-textarea"
              name="note"
              rows="2"
              placeholder="현장 메모 (Enter 줄넘김 · Ctrl+Enter 저장)"
            >${escapeHtml(r.note)}</textarea>
            <button type="submit" class="btn btn-sm btn-ghost">메모 저장</button>
          </form>
        </div>
      `
      : '';

    const expandedBodyHtml = showRichSections
      ? `
        <div class="spot-expanded-body${!reducedMotion && r.id === recentToggledSpotId ? ' is-expanding' : ''}">
          ${expandedMetaChipsHtml}
          <div class="transit-pill">↳ ${escapeHtml(r.transitFromPrev)}</div>
          ${transitOptionsHtml}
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
                ? `<span class="badge badge-matcha">실제 ${formatJpy(r.actualJpy)} (${formatKrw(toKrw(r.actualJpy))} · 1인 ${formatJpy(r.perPersonActualJpy)})</span>`
                : ''
            }
          </div>
          ${r.isPlanBApplied || r.isCustomEdited ? `<div class="small muted">원래 일정: ${escapeHtml(r.originalName)}</div>` : ''}
          ${r.tip ? `<div class="spot-tip">💡 ${escapeHtml(r.tip)}</div>` : ''}
          ${
            !r.skipped && r.returnGuide
              ? `
                <div class="spot-return-guide ${r.returnGuide.isLateNight ? 'is-late-night' : ''}">
                  <div><strong>🏨 ${escapeHtml(r.returnGuide.hotelName)} 귀가 안내</strong>${r.returnGuide.isLateNight ? ' <span class="badge badge-amber">23시 이후 심야 귀가</span>' : ''}</div>
                  <div>🚶 도보 약 ${r.returnGuide.walkMinutes}분 · 🚕 택시 1대 약 ${formatJpy(r.returnGuide.displayTaxiJpy)} (1인 ${formatJpy(r.returnGuide.perPersonTaxiJpy)}${r.returnGuide.isLateNight ? ' · 심야할증 +20% 반영' : ` · 23시 이후 약 ${formatJpy(r.returnGuide.taxiLateNightJpy)}`})</div>
                  <div class="small muted">🚇 ${escapeHtml(r.returnGuide.lastTrainNote)}</div>
                </div>
              `
              : ''
          }
          ${r.note ? `<div class="spot-note-preview">📝 ${escapeHtml(r.note)}</div>` : ''}
          ${renderTrainTimetableDetailsHtml(
            getTrainTimetablesForSpot(
              r.id,
              activeData,
              Number.isFinite(r.effectiveMin) ? r.effectiveMin : getCurrentLocalMinutes(),
              3,
            ),
            `spot-timetable-${r.id}`,
            '🕒 열차 시간표 · 다음 출발편',
          )}
          ${detailPanelHtml}
          <div class="spot-secondary-actions">
            <button type="button" class="btn btn-sm btn-soft" data-action="open-planb" data-spot-id="${escapeHtml(r.id)}">
              ${r.isFoodSpot && r.nearbyCount > 0 ? '🍽️ 맛집 변경·편집' : '✏️ 대안 변경·빼기'}
            </button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="open-nearby-for-spot" data-spot-id="${escapeHtml(r.id)}">
              🍽️ 주변 추천
            </button>
            ${
              !isNow
                ? `<button type="button" class="btn btn-sm btn-soft" data-action="set-now-spot" data-spot-id="${escapeHtml(r.id)}">🎯 지금 일정으로</button>`
                : nowInfo?.isManualNow
                  ? '<button type="button" class="btn btn-sm btn-ghost" data-action="clear-now-spot">↺ 자동 순서</button>'
                  : ''
            }
            <button type="button" class="btn btn-sm btn-ghost" data-action="toggle-drawer" data-spot-id="${escapeHtml(r.id)}">
              ${isDrawerOpen ? '▲ 지출·메모 닫기' : '💴 지출·메모'}
            </button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="toggle-skip" data-spot-id="${escapeHtml(r.id)}">
              ${r.skipped ? '일정 복구' : '건너뛰기'}
            </button>
            ${
              r.isCustomAdded
                ? `<button type="button" class="btn btn-sm btn-ghost custom-spot-delete-btn" data-action="delete-custom-spot" data-day-id="${escapeHtml(currentDay.id)}" data-spot-id="${escapeHtml(r.id)}">🗑️ 삭제</button>`
                : ''
            }
          </div>
          ${drawerHtml}
        </div>
      `
      : '';

    const spotMediaHtml = renderMagazinePhotoHtml({
      media: r.media,
      title: r.name,
      category: r.category,
      zone: r.zone || '',
      area: r.area || '',
      mapQuery: r.mapQuery || r.name || '',
      address: r.details?.address || '',
      variant: 'spot',
      topBadgeHtml: `<span class="media-float-pill ${r.completed ? 'is-mint' : r.isFoodSpot ? 'is-coral' : 'is-indigo'}">${escapeHtml(r.completed ? '✓ 완료' : r.isFoodSpot ? '맛집' : r.category || '일정')}</span>`,
      overlayLeftHtml: `<span class="badge">${escapeHtml(r.effectiveTime || '')}</span>${isNow ? '<span class="badge badge-accent">NOW</span>' : ''}`,
      overlayRightHtml: `${
        bizStatus
          ? `<span class="badge biz-status-badge is-${escapeHtml(bizStatus.tone)}">${escapeHtml(bizStatus.label)}</span>`
          : `<span class="badge">${escapeHtml(r.category)}</span>`
      }`,
    });

    const reviewSectionHtml = r.completed
      ? `
        <div class="spot-review-box" data-spot-id="${escapeHtml(r.id)}" aria-label="완료 스팟 만족도 및 한 줄 후기">
          <div class="spot-review-stars-row">
            <span class="spot-review-label small"><strong>⭐ 만족도</strong>${r.reviewRating > 0 ? ` <span class="badge badge-accent">${Number(r.reviewRating)}/5</span>` : ''}</span>
            <div class="spot-star-buttons" role="group" aria-label="별점 1~5점 선택">
              ${[1, 2, 3, 4, 5]
                .map((star) => {
                  const isFilled = star <= Number(r.reviewRating || 0);
                  const isExact = Number(r.reviewRating || 0) === star;
                  return `<button type="button" class="btn btn-sm spot-star-btn ${isFilled ? 'is-active' : ''}" data-action="set-spot-rating" data-spot-id="${escapeHtml(r.id)}" data-rating="${star}" aria-label="${star}점" aria-pressed="${String(isExact)}">${isFilled ? '★' : '☆'}</button>`;
                })
                .join('')}
            </div>
          </div>
          <form class="spot-review-form" data-form="spot-review" data-spot-id="${escapeHtml(r.id)}">
            <input
              type="text"
              class="input spot-review-input"
              name="comment"
              maxlength="160"
              value="${escapeHtml(r.reviewComment || '')}"
              placeholder="한 줄 후기 남기기 (예: 오코노미야키 줄 설 가치 있음)"
              aria-label="완료 스팟 한 줄 후기"
            />
            <button type="submit" class="btn btn-sm btn-soft spot-review-save-btn">후기 저장</button>
          </form>
          ${(() => {
            const spotPhotoUrl = foodStampPreviewUrls.get(r.id) || '';
            const hasSpotPhotoMeta = Boolean(state?.foodStampPhotos?.[r.id]);
            return `
              <div class="spot-review-photo-row">
                <input
                  type="file"
                  accept="image/*"
                  class="visually-hidden"
                  data-spot-diary-photo-input="${escapeHtml(r.id)}"
                  aria-label="${escapeHtml(r.name)} 현장 사진 1장 첨부"
                />
                ${
                  spotPhotoUrl
                    ? `
                      <img class="spot-review-photo-thumb" src="${escapeHtml(spotPhotoUrl)}" alt="${escapeHtml(r.name)} 현장 추억 사진" />
                      <div class="spot-review-photo-actions">
                        <button type="button" class="btn btn-sm btn-ghost" data-action="pick-spot-diary-photo" data-spot-id="${escapeHtml(r.id)}">🔄 사진 변경</button>
                        <button type="button" class="btn btn-sm btn-ghost" data-action="clear-spot-diary-photo" data-spot-id="${escapeHtml(r.id)}" aria-label="${escapeHtml(r.name)} 현장 사진 삭제">✕</button>
                        <button type="button" class="btn btn-sm btn-soft" data-action="open-photo-diary-sheet">📖 포토 다이어리</button>
                      </div>
                    `
                    : `
                      <div class="spot-review-photo-actions">
                        <button type="button" class="btn btn-sm btn-soft" data-action="pick-spot-diary-photo" data-spot-id="${escapeHtml(r.id)}">${hasSpotPhotoMeta ? '🖼️ 사진 불러오는 중...' : '📸 현장 사진 1장'}</button>
                        <button type="button" class="btn btn-sm btn-ghost" data-action="open-photo-diary-sheet">📖 포토 다이어리</button>
                      </div>
                    `
                }
              </div>
            `;
          })()}
        </div>
      `
      : '';

    const guidePreview = connector ? resolveMiniSubwayGuide(r, prevSpot, connector) : null;
    const isTransitGuideOpen = Boolean(connector && openTransitGuideSpotIds.has(r.id));
    const renderMiniSubwayCard = (guide) => {
      if (!guide) return '';
      const primaryColor = guide.primaryLine?.colorHex || '#C8102E';
      const primaryText = guide.primaryLine?.textHex || '#FFFFFF';
      const secondaryBadgeHtml = guide.secondaryLine
        ? `<span class="mini-subway-line-badge is-secondary" style="background:${escapeHtml(guide.secondaryLine.colorHex)};color:${escapeHtml(guide.secondaryLine.textHex || '#FFFFFF')};">${escapeHtml(guide.secondaryLine.code)} ${escapeHtml(guide.secondaryLine.name)}</span>`
        : '';
      const renderStationNode = (st, fallbackColor) => {
        if (!st) return '';
        return `
          <span class="mini-subway-station">
            <span class="mini-subway-station-code" style="border-color:${escapeHtml(fallbackColor)};color:${escapeHtml(fallbackColor)};">${escapeHtml(st.code)}</span>
            <span class="mini-subway-station-name">${escapeHtml(st.name)}</span>
          </span>
        `;
      };
      const routeHtml =
        guide.fromStation && guide.toStation
          ? `
            <div class="mini-subway-route" aria-label="탑승역 및 하차역">
              ${renderStationNode(guide.fromStation, primaryColor)}
              <span class="mini-subway-arrow" aria-hidden="true">→</span>
              ${renderStationNode(guide.toStation, primaryColor)}
            </div>
          `
          : guide.fromStation
            ? `<div class="mini-subway-route" aria-label="인접 지하철역">${renderStationNode(guide.fromStation, primaryColor)}<span class="small muted">기준 도보 구간</span></div>`
            : '';

      return `
        <div class="mini-subway-guide" role="region" aria-label="${escapeHtml(r.name)} 이동 노선·출구·환승 안내">
          <div class="mini-subway-head">
            <div class="mini-subway-badges">
              <span class="mini-subway-line-badge" style="background:${escapeHtml(primaryColor)};color:${escapeHtml(primaryText)};">${escapeHtml(guide.primaryLine.code)} ${escapeHtml(guide.primaryLine.name)}</span>
              ${secondaryBadgeHtml}
            </div>
            ${guide.stopsNote ? `<span class="small muted mini-subway-stops">${escapeHtml(guide.stopsNote)}</span>` : ''}
          </div>
          ${routeHtml}
          <div class="mini-subway-details">
            <div class="mini-subway-row">
              <strong class="mini-subway-row-label">🚪 추천 출구</strong>
              <span class="mini-subway-row-text">${escapeHtml(guide.recommendedExit)}</span>
            </div>
            <div class="mini-subway-row">
              <strong class="mini-subway-row-label">🔄 환승 팁</strong>
              <span class="mini-subway-row-text">${escapeHtml(guide.transferTip)}</span>
            </div>
          </div>
        </div>
      `;
    };

    const connectorHtml = connector
      ? `
        <div class="timeline-transit-connector" aria-label="이전 일정에서 이동 시간 및 미니 지하철 가이드">
          <button
            type="button"
            class="timeline-transit-pill ${isTransitGuideOpen ? 'is-open' : ''}"
            data-action="toggle-transit-guide"
            data-spot-id="${escapeHtml(r.id)}"
            aria-expanded="${isTransitGuideOpen ? 'true' : 'false'}"
            aria-label="${escapeHtml(`${connector.detailText || connector.shortLabel} 이동 가이드 ${isTransitGuideOpen ? '접기' : '열기'}`)}"
          >
            <span>${escapeHtml(connector.icon)} ${escapeHtml(connector.shortLabel)}</span>
            ${
              guidePreview?.isRail && guidePreview?.primaryLine
                ? `<span class="timeline-transit-line-tag" style="background:${escapeHtml(guidePreview.primaryLine.colorHex)};color:${escapeHtml(guidePreview.primaryLine.textHex || '#FFFFFF')};">${escapeHtml(guidePreview.toStation?.code || guidePreview.primaryLine.code)}</span>`
                : ''
            }
            <span class="timeline-transit-chevron" aria-hidden="true">${isTransitGuideOpen ? '▴' : '▾'}</span>
          </button>
          ${isTransitGuideOpen ? renderMiniSubwayCard(guidePreview) : ''}
        </div>
      `
      : '';
    const railHtml = `
      <div class="timeline-rail" aria-hidden="true">
        <span class="timeline-pin day-pin-${escapeHtml(currentDay.id)} ${r.completed ? 'is-done' : r.skipped ? 'is-skipped' : ''}">${r.completed ? '✓' : spotIndex + 1}</span>
        ${hasNextItem ? '<span class="timeline-line"></span>' : ''}
      </div>
    `;
    const dragHandleHtml =
      !r.completed && !r.skipped
        ? `<button type="button" class="spot-drag-handle" data-drag-handle="true" data-spot-id="${escapeHtml(r.id)}" data-day-id="${escapeHtml(currentDay.id)}" aria-label="드래그해 일정 순서 변경" title="드래그해 순서 변경">⠿</button>`
        : '';

    return `
      <div class="timeline-item" data-spot-id="${escapeHtml(r.id)}" data-day-id="${escapeHtml(currentDay.id)}" data-row-name="${escapeHtml(r.name)}" data-row-custom="${r.isCustomAdded ? '1' : ''}" data-row-skipped="${r.skipped ? '1' : ''}">
        ${connectorHtml}
        <div class="timeline-item-row">
          ${railHtml}
          <div class="spot-swipe-shell" data-spot-swipe-shell="${escapeHtml(r.id)}">
            <div class="spot-swipe-underlay" aria-hidden="true">
              <span class="spot-swipe-cue is-complete">${r.completed ? '↺ 완료 해제' : '✓ 1초 완료'}</span>
              <span class="spot-swipe-cue is-planb">🍽️ Plan B · 대체 맛집</span>
            </div>
            <article class="${cardClass} is-magazine" id="spot-card-${escapeHtml(r.id)}" style="flex:1;min-width:0;">
              ${
                simpleMode
                  ? `
                    <div class="spot-compact-top">
                      <div class="spot-compact-thumb">${spotMediaHtml}</div>
                      <div style="flex:1;min-width:0;">
                        ${headerSummaryTriggerHtml}
                      </div>
                      ${dragHandleHtml}
                    </div>
                  `
                  : `
                    ${spotMediaHtml}
                    <div class="spot-head">
                      <div style="flex:1;min-width:0;">
                        ${headerSummaryTriggerHtml}
                      </div>
                      ${dragHandleHtml}
                    </div>
                  `
              }
              ${
                r.warnings.length > 0
                  ? `<div class="spot-conflict-box ${escapeHtml(r.conflictLevel)}">⚠️ ${escapeHtml(r.warnings.map((w) => `${w.label}: ${w.detail}`).join(' · '))}</div>`
                  : ''
              }
              ${!r.completed && !r.skipped ? renderPassportDepartureReminderHtml(r, { variant: 'card' }) : ''}
              ${!r.completed && !r.skipped ? renderRainySpotAltStripHtml(r, activeData) : ''}
              <div class="spot-actions is-simple">
                <button type="button" class="btn ${r.completed ? 'btn-matcha' : 'btn-ghost'}" data-action="toggle-complete" data-spot-id="${escapeHtml(r.id)}">
                  ${r.completed ? '✓ 완료됨' : '✓ 완료'}
                </button>
                <a class="btn btn-primary" href="${escapeHtml(effectiveMapUrl)}" ${renderMapLinkAttributes({ name: r.name, address: r.details?.address || '', mapQuery: r.mapQuery, area: r.area })} target="_blank" rel="noopener noreferrer">📍 지도</a>
              </div>
              ${reviewSectionHtml}
              ${expandedBodyHtml}
            </article>
          </div>
        </div>
      </div>
    `;
  };

  const remainingView = filterDaySpotsForRemainingView(dayEval.spots, { hideCompleted: hideCompletedSpots });
  const allDaysRemaining = filterAllDaysRemainingSpots(activeData, state, { hideCompleted: hideCompletedSpots });
  const spotPartition = remainingView;
  const pastExpanded = expandedPastDays.has(currentDay.id);
  const pastSpotsHtml =
    remainingView.showPastSection && pastExpanded
      ? `<div class="past-spots-list">${remainingView.pastSpots.map((sp, idx, arr) => renderSpotCardItem(sp, idx, arr)).join('')}</div>`
      : '';
  const pastBarPulseClass =
    recentPastBarPulsedDayId === currentDay.id && !prefersReducedMotion() ? 'is-just-pulsed' : '';
  const pastSpotsSectionHtml =
    remainingView.showPastSection
      ? `
        <section class="past-spots-bar ${pastBarPulseClass}" aria-label="지난 일정 접기 요약">
          <span class="small">✅ <strong>지난 일정 ${remainingView.pastCount}건</strong> (완료 ${remainingView.completedCount} · 건너뜀 ${remainingView.skippedCount})</span>
          <button type="button" class="btn btn-sm btn-ghost" data-action="toggle-past-spots" data-day-id="${escapeHtml(currentDay.id)}" aria-expanded="${pastExpanded}">
            ${pastExpanded ? '▲ 접기' : '▼ 펼쳐보기'}
          </button>
        </section>
        ${pastSpotsHtml}
      `
      : '';

  const schedulePhaseInfo = resolveTripVisualPhase(summary, nowMs);
  const emptyDayPhaseCopy =
    schedulePhaseInfo.phase === 'pre-trip'
      ? {
          icon: '🧳',
          title: `${currentDay.shortLabel} 일정을 미리 채워 보세요`,
          desc: '출발 전에 숙소 근처 맛집이나 가고 싶은 곳을 담아 두면 현지에서 바로 길 안내로 이어집니다.',
        }
      : schedulePhaseInfo.phase === 'post-trip'
        ? {
            icon: '🏁',
            title: `${currentDay.shortLabel} 등록된 일정이 없습니다`,
            desc: '귀국 후에도 방문 기록을 정리해 두고 싶다면 아래에서 스팟이나 맛집을 추가할 수 있습니다.',
          }
        : {
            icon: '📍',
            title: `${currentDay.shortLabel} 여유 시간 · 바로 담아 보세요`,
            desc: '현지 동선·숙소 근처 맛집이나 우천 실내 코스를 1탭으로 오늘 일정에 추가할 수 있습니다.',
          };

  const emptyDayScheduleHtml = `
      <div class="empty-state-box is-compact empty-day-schedule-box" data-trip-phase="${escapeHtml(schedulePhaseInfo.phase)}">
        <div class="empty-state-head">
          <span class="empty-state-icon" aria-hidden="true">${emptyDayPhaseCopy.icon}</span>
          <div class="empty-state-copy">
            <div class="empty-state-title-row">
              <strong class="empty-state-title">${escapeHtml(emptyDayPhaseCopy.title)}</strong>
              <span class="badge empty-state-phase-badge">${escapeHtml(schedulePhaseInfo.toneLabel)}</span>
            </div>
            <p class="small muted empty-state-desc">${escapeHtml(emptyDayPhaseCopy.desc)}</p>
          </div>
        </div>
        <div class="empty-state-actions">
          <button type="button" class="btn btn-sm btn-primary" data-action="jump-nearby-reco">🍽️ 주변 맛집 담기</button>
          <button type="button" class="btn btn-sm btn-soft" data-action="focus-selector" data-target="details[data-details-key='custom-spot-add-${escapeHtml(currentDay.id)}'] summary">+ 일정 직접 추가</button>
        </div>
      </div>
    `;

  const timelineHtml =
    remainingView.activeCount > 0
      ? remainingView.visibleSpots.map((sp, idx, arr) => renderSpotCardItem(sp, idx, arr)).join('')
      : remainingView.pastCount === 0
        ? emptyDayScheduleHtml
        : `<div class="small muted" style="margin:6px 0;">
          <p style="margin:0 0 6px;">${
            hideCompletedSpots && remainingView.pastCount > 0
              ? `이 일차의 방문 완료·건너뛴 일정 ${remainingView.pastCount}건이 숨겨져 있으며 남은 일정이 없습니다.`
              : '이 일차의 모든 일정이 완료 또는 건너뜀 처리되었습니다. 위 지난 일정에서 언제든 펼쳐 확인할 수 있습니다.'
          }</p>
          ${
            hideCompletedSpots && remainingView.pastCount > 0
              ? '<button type="button" class="btn btn-sm btn-ghost" data-action="toggle-hide-completed-spots">완료 스팟 다시 보기</button>'
              : ''
          }
        </div>`;

  const scheduleViewBarHtml = `
    <section class="schedule-view-bar" aria-label="화면 보기 모드 전환">
      <span class="small muted">남은 일정 <strong>${remainingView.activeCount}곳</strong>${
        remainingView.pastCount > 0
          ? hideCompletedSpots
            ? ` · 완료/건너뜀 ${remainingView.hiddenCount}건 숨김 중`
            : ` · 지난 일정 ${remainingView.pastCount}건 접힘`
          : ''
      }</span>
      <div class="view-mode-switch" role="group" aria-label="카드 상세도 선택">
        <button type="button" class="btn btn-sm ${isCompactView ? 'btn-primary' : 'btn-ghost'}" data-action="set-view-mode" data-mode="compact" aria-pressed="${isCompactView}">간단 보기</button>
        <button type="button" class="btn btn-sm ${!isCompactView ? 'btn-primary' : 'btn-ghost'}" data-action="set-view-mode" data-mode="detailed" aria-pressed="${!isCompactView}">자세히 보기</button>
      </div>
    </section>
  `;

  const currentDayExec = getDayExecutionSummary(currentDay, state, activeData);
  const nextDayId = getAdjacentDayId(activeData.days, currentDay.id, 'next');
  const nextDay = nextDayId ? activeData.days.find((d) => d.id === nextDayId) : null;
  const dayCompleteBannerHtml = currentDayExec.isDayComplete
    ? `
      <section class="day-complete-banner" aria-label="일차 완주 축하">
        <div>
          <strong>🎉 ${escapeHtml(currentDay.shortLabel)} 일정 완주! (${currentDayExec.completedCount}곳 완료)</strong>
          <div class="small">${
            nextDay
              ? `${escapeHtml(nextDay.shortLabel)} (${escapeHtml(nextDay.dateLabel)}) 일정을 미리 확인해 보세요.`
              : '예산·정산 탭에서 최종 더치페이 정산을 확인해 보세요.'
          }</div>
        </div>
        ${
          nextDay
            ? `<button type="button" class="btn btn-sm btn-matcha" data-action="select-day" data-day-id="${escapeHtml(nextDay.id)}">다음: ${escapeHtml(nextDay.shortLabel)} 보기</button>`
            : '<button type="button" class="btn btn-sm btn-matcha" data-action="go-budget-tab">예산·정산 확인</button>'
        }
      </section>
    `
    : '';

function renderSetupGuideBanner() {
  const periodConfigured = hasConfiguredTripPeriod(state);
  const accConfigured = hasConfiguredAccommodation(state);
  const clinicConfigured = hasConfiguredClinic(state);
  if (periodConfigured && accConfigured && clinicConfigured) return '';
  const accBadgeLabel = accConfigured ? `🏨 ${state.accommodation.name || state.accommodation.area}` : '🏨 숙소 미입력';
  const clinicBadgeLabel = clinicConfigured
    ? `🏥 ${state.clinicBooking.visitTime ? `${state.clinicBooking.visitTime} ` : ''}${state.clinicBooking.name || '병원 예약'}`
    : '🏥 병원 예약 미입력';
  return `
    <section class="card onboarding-card" data-section-key="trip-setup-guide" aria-label="여행 기간·숙소·병원 시작 설정">
      <div class="input-row" style="justify-content:space-between;margin-bottom:6px;">
        <div>
          <h2 class="section-title" style="margin:0;">🧭 여행 기간·숙소·병원 예약을 먼저 채워주세요</h2>
          <p class="small muted" style="margin:2px 0 0;">입력하거나 예약 이미지·문자를 붙여넣으면 날짜·체크인·병원 일정과 이동 동선이 자동으로 잡힙니다.</p>
        </div>
        <span class="badge badge-accent">초기 설정 안내</span>
      </div>
      <div class="input-row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px;">
        <span class="badge ${periodConfigured ? 'badge-matcha' : 'badge-amber'}">📅 ${escapeHtml(periodConfigured ? formatHeaderPeriodLabel(state.tripPeriod) : '여행 기간 미입력')}</span>
        <span class="badge ${accConfigured ? 'badge-matcha' : 'badge-amber'}">${escapeHtml(accBadgeLabel)}</span>
        <span class="badge ${clinicConfigured ? 'badge-clinic' : 'badge-amber'}">${escapeHtml(clinicBadgeLabel)}</span>
      </div>
      <div class="input-row" style="gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm btn-primary" data-action="open-basic-info-sheet">📅 여행 기간·인원 입력</button>
        <button type="button" class="btn btn-sm btn-soft" data-action="go-flight-tab">🏨 숙소·🏥 병원·📷 이미지 등록하기</button>
      </div>
    </section>
  `;
}

function renderQuickOnboardingCard(summaryData) {
  if (state.quickGuideDismissed) return '';
  const accConfigured = hasConfiguredAccommodation(state);
  const clinicConfigured = hasConfiguredClinic(state);
  const accBadgeLabel = accConfigured ? `🏨 ${state.accommodation.name || state.accommodation.area}` : '🏨 숙소 미입력';
  const clinicBadgeLabel = clinicConfigured
    ? `🏥 ${state.clinicBooking.visitTime ? `${state.clinicBooking.visitTime} ` : ''}${state.clinicBooking.name || '병원 예약'}`
    : '🏥 병원 예약 미입력';
  const count = summaryData.travelerCount;
  const ratePer100 = Math.round(state.settings.exchangeRate * 100);
  const companions = Array.isArray(state.settings.companionNames) ? state.settings.companionNames : [];
  const periodVal = state.tripPeriod || {};

  return `
    <section class="card onboarding-card" aria-label="첫 방문 빠른 여행 설정">
      <div class="input-row" style="justify-content:space-between;margin-bottom:6px;">
        <div>
          <h2 class="section-title" style="margin:0;">👋 오사카 2박 3일 빠른 시작 설정</h2>
          <p class="small muted" style="margin:2px 0 0;">여행 기간과 인원·예산을 입력하면 모든 일자 날짜와 정산이 자동 연동됩니다.</p>
        </div>
        <span class="badge badge-accent">첫 방문 안내</span>
      </div>
      <div class="onboarding-facts">
        <span class="badge">📅 ${escapeHtml(formatHeaderPeriodLabel(periodVal))}</span>
        <span class="badge">${escapeHtml(accBadgeLabel)}</span>
        <span class="badge badge-clinic">${escapeHtml(clinicBadgeLabel)}</span>
      </div>
      <form class="form-grid" data-form="quick-onboarding" style="margin-top:10px;">
        ${renderFormDraftNoticeHtml('quick-onboarding')}
        <label class="field-label">
          출발일 (Day 1)
          <input type="date" name="startDate" class="input" value="${escapeHtml(periodVal.startDate || '')}" />
        </label>
        <label class="field-label">
          귀국일 (Day 3)
          <input type="date" name="endDate" class="input" value="${escapeHtml(periodVal.endDate || '')}" />
        </label>
        <label class="field-label">
          여행 인원 (명)
          <input type="number" name="travelerCount" class="input" min="1" max="12" step="1" value="${count}" required />
        </label>
        <label class="field-label">
          100엔당 원화 (KRW)
          <input type="number" name="krwPer100" class="input" min="100" step="1" value="${ratePer100}" required />
        </label>
        ${renderBudgetEditorSection('quick-onboarding', {
          travelerCount: count,
          krwPer100: ratePer100,
          totalBudgetJpy: state.settings.totalBudgetJpy,
          totalBudgetKrw: state.settings.totalBudgetKrw,
        })}
        ${renderFlightCostEditorSection('quick-onboarding', {
          travelerCount: count,
          krwPer100: ratePer100,
          flightCostKrw: state.settings.flightCostKrw,
        })}
        <label class="field-label">
          동행자 1 (선택)
          <input type="text" name="companion1" class="input" placeholder="예: 지수" value="${escapeHtml(companions[0] || '')}" />
        </label>
        <label class="field-label">
          동행자 2 (선택)
          <input type="text" name="companion2" class="input" placeholder="예: 민수" value="${escapeHtml(companions[1] || '')}" />
        </label>
        <label class="field-label">
          동행자 3 (선택)
          <input type="text" name="companion3" class="input" placeholder="예: 준호" value="${escapeHtml(companions[2] || '')}" />
        </label>
        <div class="onboarding-actions" style="grid-column:1 / -1;">
          <button type="submit" class="btn btn-primary">✓ 설정 저장 후 시작</button>
          <button type="button" class="btn btn-ghost" data-action="dismiss-quick-guide">나중에 설정하기</button>
        </div>
      </form>
    </section>
  `;
}

  const setupInnerHtml = renderSetupGuideBanner();
  const setupSummaryStatus = [];
  if (!hasConfiguredTripPeriod(state)) setupSummaryStatus.push('기간');
  if (!hasConfiguredAccommodation(state)) setupSummaryStatus.push('숙소');
  if (!hasConfiguredClinic(state)) setupSummaryStatus.push('병원');
  const setupSummarySectionHtml = setupInnerHtml.trim()
    ? `
      <details class="card card-accordion info-card-accordion" data-details-key="sched-setup-guide" aria-label="여행 시작 설정 및 빠른 입력">
        <summary class="card-accordion-summary info-card-summary">
          <div class="info-card-summary-main">
            <div class="info-card-summary-title">🧭 여행 기본 설정</div>
          </div>
          <div class="info-card-summary-right">
            <span class="badge ${setupSummaryStatus.length > 0 ? 'badge-amber' : 'badge-matcha'}">${
              setupSummaryStatus.length > 0 ? `${setupSummaryStatus.length}개 미입력` : '완료'
            }</span>
            <span class="info-card-chevron" aria-hidden="true">▾</span>
          </div>
        </summary>
        <div class="card-accordion-body">${setupInnerHtml}</div>
      </details>
    `
    : '';

  const needsFlightStartWizard =
    !state.quickGuideDismissed && (!hasConfiguredFlightBooking(state) || keepFlightWizardOpen);
  const needsFirstRunGuide =
    !state.quickGuideDismissed &&
    (!hasConfiguredTripPeriod(state) || !hasConfiguredAccommodation(state) || !hasConfiguredClinic(state));

  const renderAirportSelectOptions = (countryFilter, selectedCode) =>
    Object.values(AIRPORT_CITY_MAP)
      .filter((a) => a.country === countryFilter)
      .map(
        (a) =>
          `<option value="${escapeHtml(a.code)}" ${selectedCode === a.code ? 'selected' : ''}>${escapeHtml(a.cityLabel)} (${escapeHtml(a.code)} · ${escapeHtml(a.name)})</option>`,
      )
      .join('');

  const renderWizardFlightStartHtml = () => {
    const fb = state?.flightBooking || {};
    const acc = state?.accommodation || {};
    const tickets = Array.isArray(state?.flightTickets) ? state.flightTickets : [];
    const travelerGoal = Math.max(1, Number(state?.settings?.travelerCount || 3));
    const wizDraft = bookingDraftStore.getDraft(getActiveDraftProfileId(), 'wizard-flight-setup');
    const basePaxRows = Math.max(travelerGoal, tickets.length, 1);
    const draftExtraRows = getWizardDraftExtraPassengerCount(wizDraft?.fields, basePaxRows);
    const rowCount = Math.min(12, basePaxRows + Math.max(wizardPassengerExtraRows, draftExtraRows));
    const flightAtts = getFlightAttachments(state);
    const flightOcr = ocrUiState.flight || { status: 'idle', progress: 0, message: '', parsed: null };
    const paxRowsHtml = Array.from({ length: rowCount }, (_, i) => {
      const t = tickets[i] || {};
      return `
        <div class="wizard-passenger-row">
          <span class="badge">${i + 1}번 탑승객</span>
          <input type="text" name="paxName_${i}" class="input" placeholder="영문명 (예: HONG/GILDONG)" value="${escapeHtml(t.passengerName || '')}" />
          <input type="text" name="paxAgency_${i}" class="input" placeholder="예약번호 (선택)" value="${escapeHtml(t.agencyRef || '')}" />
          <input type="text" name="paxTicket_${i}" class="input" placeholder="항공권 번호 13자리 (선택)" value="${escapeHtml(t.ticketNo || '')}" />
          <input type="text" name="paxAirlineRef_${i}" class="input" placeholder="항공사 PNR (선택)" value="${escapeHtml(t.airlineRef || '')}" />
        </div>
      `;
    }).join('');

    const wizOcrStatusHtml =
      flightOcr.status !== 'idle' && flightOcr.message
        ? `<div class="async-status-bar ${flightOcr.status === 'running' ? 'is-loading' : flightOcr.status === 'error' ? 'is-error' : flightOcr.status === 'done' ? 'is-ready' : ''}" data-ocr-status="flight" role="${flightOcr.status === 'error' ? 'alert' : 'status'}" aria-live="${flightOcr.status === 'error' ? 'assertive' : 'polite'}" aria-atomic="true"><span>${escapeHtml(flightOcr.message)}</span></div>`
        : '<div class="async-status-bar hidden" data-ocr-status="flight" role="status" aria-live="polite" aria-atomic="true"></div>';

    const wizardThumbStripHtml =
      flightAtts.length > 0
        ? `
          <div class="wizard-flight-thumbs">
            ${flightAtts
              .map((item, idx) => {
                const thumbUrl =
                  flightAttachmentPreviewUrls.get(item.id) ||
                  (idx === 0 ? attachmentPreviewUrls.flight : '') ||
                  item.dataUrl ||
                  '';
                return `
                  <div class="wizard-flight-thumb-item">
                    <button type="button" class="wizard-flight-thumb-btn" data-action="open-image-viewer" data-slot="flight" data-attachment-id="${escapeHtml(item.id)}" aria-label="${escapeHtml(item.fileName || `항공권 ${idx + 1}`)} 크게 보기">
                      ${
                        thumbUrl
                          ? `<img class="wizard-flight-thumb-img" src="${escapeHtml(thumbUrl)}" alt="${escapeHtml(item.fileName || `항공권 ${idx + 1}`)}" />`
                          : `<span class="small muted">${idx + 1}번</span>`
                      }
                    </button>
                    <div class="wizard-flight-thumb-meta">
                      <span class="small muted">${escapeHtml(item.fileName || `항공권 ${idx + 1}`)}</span>
                      <button type="button" class="btn btn-sm btn-ghost" data-action="remove-booking-attachment" data-slot="flight" data-attachment-id="${escapeHtml(item.id)}" aria-label="${escapeHtml(item.fileName || `항공권 ${idx + 1}`)} 삭제">✕</button>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        `
        : '';

    return `
      <section class="card flight-start-wizard first-run-cta-bar" data-trip-phase="pre-trip" data-section-key="flight-start-wizard" aria-label="첫 시작 항공기·숙소 입력 위저드">
        <div class="wizard-step-box quick-osaka-start-box">
          <div class="input-row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <h2 class="section-title" style="margin:0;">⚡ 오사카 2박 3일 3초 시작</h2>
              <p class="small muted" style="margin:2px 0 0;">출발일과 숙소 동네만 고르면 바로 내 일정·주변 맛집·회화가 열립니다.</p>
            </div>
          </div>
          <form class="list-stack" data-form="quick-osaka-start" style="margin-top:8px;">
            <div class="form-grid">
              <label class="field-label">
                출발일 (2박 3일)
                <input type="date" name="startDate" class="input" value="${escapeHtml(state.tripPeriod?.startDate || new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10))}" />
              </label>
              <label class="field-label">
                인원
                <select name="travelerCount" class="select">
                  ${[1, 2, 3, 4, 5, 6]
                    .map(
                      (n) =>
                        `<option value="${n}" ${Number(travelerGoal) === n ? 'selected' : ''}>${n}명</option>`,
                    )
                    .join('')}
                </select>
              </label>
            </div>
            <div>
              <div class="field-label" style="margin-bottom:6px;">숙소 위치 (나중에 바꿔도 됩니다)</div>
              <div class="quick-start-zone-grid" role="radiogroup" aria-label="오사카 숙소 권역 선택">
                <label class="quick-start-zone-chip">
                  <input type="radio" name="zone" value="namba" checked />
                  <span>난바·도톤보리</span>
                </label>
                <label class="quick-start-zone-chip">
                  <input type="radio" name="zone" value="umeda" />
                  <span>우메다</span>
                </label>
                <label class="quick-start-zone-chip">
                  <input type="radio" name="zone" value="shinsaibashi" />
                  <span>신사이바시</span>
                </label>
                <label class="quick-start-zone-chip">
                  <input type="radio" name="zone" value="tennoji" />
                  <span>텐노지</span>
                </label>
              </div>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">✨ 내 2박 3일 일정 바로 시작</button>
          </form>
        </div>

        <details class="wizard-advanced-details" data-details-key="wizard-flight-advanced" ${flightAtts.length > 0 || flightOcr.status === 'running' || Boolean(flightOcr.parsed) ? 'open' : ''}>
          <summary class="wizard-advanced-summary">
            <span>✈️ 항공권 사진·예약번호로 자세히 시작</span>
            <span class="wizard-advanced-summary-right">
              <span class="badge badge-accent">${flightAtts.length}/${MAX_FLIGHT_ATTACHMENTS}장</span>
              <span class="info-card-chevron" aria-hidden="true">▾</span>
            </span>
          </summary>
          <div class="wizard-advanced-body list-stack">
        <div class="input-row" style="justify-content:space-between;align-items:flex-start;gap:8px;margin-top:4px;">
          <div>
            <h2 class="section-title" style="margin:0;">✈️ 처음 시작: 항공권 입력부터</h2>
            <p class="small muted" style="margin:2px 0 0;">항공권 이미지를 여러 장 한 번에 불러오면 동시에 자동 인식합니다. 도착 공항·동행인·숙소를 바탕으로 일정이 자동 잡힙니다.</p>
          </div>
          <span class="badge badge-accent">${flightAtts.length}/${MAX_FLIGHT_ATTACHMENTS}장</span>
        </div>

        <div class="wizard-step-box">
          <div class="input-row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;">
            <strong class="small">📷 항공권 사진 불러오기 · 자동 인식</strong>
            <div class="input-row">
              <label class="btn btn-sm btn-primary" style="cursor:pointer;">
                📷 항공권 이미지 여러 장 불러오기
                <input type="file" multiple accept="image/*" data-attachment-input="flight" data-attachment-mode="add" class="sr-only-file" />
              </label>
              ${
                flightAtts.length > 0
                  ? `<button type="button" class="btn btn-sm btn-soft" data-action="run-all-flight-ocr" ${flightOcr.status === 'running' ? 'disabled' : ''}>${flightOcr.status === 'running' ? '⏳ 동시 인식 중...' : `✨ ${flightAtts.length}장 동시 자동 인식`}</button>`
                  : ''
              }
            </div>
          </div>
          ${wizardThumbStripHtml}
          ${wizOcrStatusHtml}
          ${renderOcrParsedPreviewHtml('flight', flightOcr.parsed)}
        </div>

        <form class="list-stack" data-form="wizard-flight-setup">
          ${renderFormDraftNoticeHtml('wizard-flight-setup')}
          <div class="wizard-step-box">
            <strong class="small">🛫 직접 입력 · 출도착 공항 및 항공편</strong>
            <div class="form-grid">
              <label class="field-label">
                출발 공항 (한국)
                <select name="depAirport" class="select">
                  <option value="">출발 공항 선택</option>
                  ${renderAirportSelectOptions('KR', fb.depAirport || '')}
                </select>
              </label>
              <label class="field-label">
                도착 공항 (목적지 자동 인식)
                <select name="arrAirport" class="select">
                  <option value="">도착 공항 선택</option>
                  ${renderAirportSelectOptions('JP', fb.arrAirport || '')}
                </select>
              </label>
              <label class="field-label">
                항공사
                <input type="text" name="airline" class="input" placeholder="예: 진에어, 대한항공" value="${escapeHtml(fb.airline || '')}" />
              </label>
              <label class="field-label">
                가는 편명 / 오는 편명
                <div class="input-row">
                  <input type="text" name="outboundFlightNo" class="input" placeholder="가는편 (예: KE 723)" value="${escapeHtml(fb.outboundFlightNo || '')}" />
                  <input type="text" name="inboundFlightNo" class="input" placeholder="오는편 (예: KE 724)" value="${escapeHtml(fb.inboundFlightNo || '')}" />
                </div>
              </label>
              <label class="field-label">
                출국일 · 출발 / 도착 시각
                <div class="input-row">
                  <input type="date" name="outboundDate" class="input" value="${escapeHtml(fb.outboundDate || state.tripPeriod?.startDate || '')}" />
                  <input type="time" name="outboundDepTime" class="input" aria-label="가는편 출발 시각" value="${escapeHtml(fb.outboundDepTime || '')}" />
                  <input type="time" name="outboundArrTime" class="input" aria-label="가는편 도착 시각" value="${escapeHtml(fb.outboundArrTime || '')}" />
                </div>
              </label>
              <label class="field-label">
                귀국일 · 출발 / 도착 시각
                <div class="input-row">
                  <input type="date" name="inboundDate" class="input" value="${escapeHtml(fb.inboundDate || state.tripPeriod?.endDate || '')}" />
                  <input type="time" name="inboundDepTime" class="input" aria-label="오는편 출발 시각" value="${escapeHtml(fb.inboundDepTime || '')}" />
                  <input type="time" name="inboundArrTime" class="input" aria-label="오는편 도착 시각" value="${escapeHtml(fb.inboundArrTime || '')}" />
                </div>
              </label>
            </div>
            <details class="wizard-pax-details">
              <summary class="wizard-pax-summary">
                <span>👥 동행인 전원 항공권 정보 (선택 · ${rowCount}명)</span>
                <span class="info-card-chevron" aria-hidden="true">▾</span>
              </summary>
              <div class="wizard-pax-body">
                <div class="input-row" style="justify-content:flex-end;align-items:center;margin:4px 0;">
                  <button type="button" class="btn btn-sm btn-ghost" data-action="add-wizard-passenger-row">+ 동행인 칸 추가</button>
                </div>
                <div class="list-stack">${paxRowsHtml}</div>
              </div>
            </details>
          </div>

          <div class="wizard-step-box">
            <strong class="small">🏨 2단계: 숙소 입력 (목적지·세부 권역 자동 배치)</strong>
            <div class="form-grid">
              <label class="field-label">
                숙소명
                <input type="text" name="accName" class="input" placeholder="예: 크로스 호텔 오사카, 난바 호텔 또는 신주쿠 호텔" value="${escapeHtml(acc.name || '')}" />
              </label>
              <label class="field-label">
                권역 / 주소 (역 이름 포함 권장)
                <input type="text" name="accAddress" class="input" placeholder="예: 난바, 우메다, 신주쿠, 하카타" value="${escapeHtml(acc.address || acc.area || '')}" />
              </label>
              <label class="field-label">
                체크인 가능 시각 (선택)
                <input type="text" name="accCheckIn" class="input" placeholder="예: 15:00" value="${escapeHtml(acc.checkIn || '')}" />
              </label>
              <label class="field-label">
                체크아웃 마감 시각 (선택)
                <input type="text" name="accCheckOut" class="input" placeholder="예: 11:00" value="${escapeHtml(acc.checkOut || '')}" />
              </label>
            </div>
          </div>

          <div class="first-run-cta-actions">
            <button type="submit" class="btn btn-sm btn-primary">✨ 항공·숙소 저장하고 일정 계획 잡기</button>
            <button type="button" class="btn btn-sm btn-soft" data-action="open-full-timeline">🗺️ 추천 일정 먼저 둘러보기</button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="clear-wizard-inputs">🗑️ 입력 지우기</button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="dismiss-quick-guide">나중에 입력하기</button>
          </div>
        </form>
          </div>
        </details>
      </section>
    `;
  };

  const quickIntroHtml = !initialArrivalSpot && !initialNearbyZone ? renderQuickIntroCardHtml() : '';
  const showBlankFlightStartOnly = !hasUserTripPlan(state) && !state.quickGuideDismissed;
  if (showBlankFlightStartOnly) {
    return renderScheduleTopSummaryHtml(summary) + renderWizardFlightStartHtml() + renderPwaInstallBarHtml();
  }

  const firstRunCtaBarHtml = needsFlightStartWizard
    ? renderWizardFlightStartHtml()
    : needsFirstRunGuide
      ? `
        <section class="first-run-cta-bar" aria-label="처음 사용 빠른 시작">
          <div class="small"><strong>👋 처음 열었다면 1분 안에 아래 버튼으로 바로 시작하세요.</strong></div>
          <div class="first-run-cta-actions">
            <button type="button" class="btn btn-sm btn-primary" data-action="open-basic-info-sheet">📅 기간·예산 설정</button>
            <button type="button" class="btn btn-sm btn-soft" data-action="open-full-timeline">🗓️ 전체 일정 펼치기</button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="go-flight-tab">🏨 숙소·병원 등록</button>
          </div>
        </section>
      `
      : '';

  const reopenFlightWizardBannerHtml =
    !needsFlightStartWizard && !hasConfiguredFlightBooking(state)
      ? `
        <section class="first-run-cta-bar is-slim" data-section-key="reopen-flight-wizard-bar" aria-label="항공권 입력 다시 열기">
          <div class="input-row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="small"><strong>✈️ 항공권 미입력</strong></span>
            <button type="button" class="btn btn-sm btn-primary" data-action="reopen-flight-wizard">입력하기</button>
          </div>
        </section>
      `
      : '';

  const customSpotAddHtml = `
        <section class="custom-spot-add-card" aria-label="이 일차에 새 스팟 추가">
          <details class="custom-spot-add-details" data-details-key="custom-spot-add-${escapeHtml(currentDay.id)}">
            <summary class="custom-spot-add-summary">➕ ${escapeHtml(currentDay.shortLabel)}에 카페·식당·쇼핑 직접 추가</summary>
            <form class="custom-spot-form-grid" data-form="add-custom-spot" data-day-id="${escapeHtml(currentDay.id)}" novalidate>
              <label class="field-label">
                장소명 (필수)
                <input type="text" name="name" class="input" placeholder="예: 블루보틀 우메다" required />
              </label>
              <label class="field-label">
                유형
                <select name="spotType" class="input">
                  <option value="cafe">☕ 카페</option>
                  <option value="restaurant">🍽️ 식당</option>
                  <option value="shopping">🛍️ 쇼핑</option>
                </select>
              </label>
              <label class="field-label">
                방문 시각 (선택)
                <input type="text" name="time" class="input" placeholder="예: 15:30 (비우면 자동 배치)" />
              </label>
              <label class="field-label">
                소요 시간 (분)
                <input type="number" name="durationMin" class="input" min="15" max="360" step="5" value="45" />
              </label>
              <label class="field-label">
                ${count}인 예상 비용 (JPY)
                <input type="number" name="estimatedJpy" class="input" min="0" step="100" value="0" />
              </label>
              <label class="field-label">
                구글맵 검색어 또는 링크 (선택)
                <input type="text" name="mapQuery" class="input" placeholder="검색어 또는 https://maps.app.goo.gl/..." />
              </label>
              <div class="custom-spot-form-submit">
                <button type="submit" class="btn btn-primary" style="width:100%;">➕ 이 일차에 스팟 추가</button>
              </div>
            </form>
          </details>
        </section>
  `;

  if (isSimpleMode()) {
    // 뺀 일정은 목록에서 감추고 복구할 수 있게만 접어 둔다
    const activeDaySpots = dayEval.spots.filter((r) => !r.skipped);
    const routeStats = summarizeDayRouteStats(dayEval);
    const dayRouteUrl = buildDayRouteUrl(activeDaySpots, { originCoords: gpsState.coords || null });
    const dayRouteNames = activeDaySpots.map((s) => s.name || s.mapQuery || '').filter(Boolean).join(' → ');
    const simpleDayRouteBarHtml =
      activeDaySpots.length > 0
        ? `
      <div class="simple-day-route-bar" aria-label="오늘 동선 요약 및 공유">
        <span class="simple-day-route-stat">📍 ${escapeHtml(routeStats.summaryLabel)}</span>
        <div class="simple-day-route-actions">
          ${
            dayRouteUrl
              ? `<a class="btn btn-sm btn-soft" href="${escapeHtml(dayRouteUrl)}" ${renderMapLinkAttributes({ name: `${currentDay.shortLabel} 하루 동선`, address: dayRouteNames, mapQuery: dayRouteNames, area: currentDay.areaSummary || '' })} target="_blank" rel="noopener noreferrer">🗺️ 동선 지도</a>`
              : ''
          }
          <button type="button" class="btn btn-sm btn-ghost" data-action="share-or-copy-schedule">📤 공유</button>
        </div>
      </div>
    `
        : '';
    const skippedRows = dayEval.spots.filter((r) => r.skipped);
    const skippedRowsHtml = skippedRows.length
      ? `<details class="simple-skipped" data-details-key="simple-skipped-${escapeHtml(currentDay.id)}">
          <summary class="small muted">뺀 일정 ${skippedRows.length}개</summary>
          ${skippedRows
            .map(
              (r) =>
                `<div class="simple-skipped-row"><span>${escapeHtml(r.name.split(' → ')[0])}</span><button type="button" class="btn btn-sm btn-ghost" data-action="toggle-skip" data-spot-id="${escapeHtml(r.id)}">복구</button></div>`,
            )
            .join('')}
        </details>`
      : '';
    return `
      ${renderScheduleTopSummaryHtml(summary)}
      ${renderNearbyZoneAlertBannerHtml()}
      ${needsFlightStartWizard ? firstRunCtaBarHtml : ''}
      ${(() => {
        const nowHtml = renderNowBanner(nowInfo, summary, activeData, nowMs);
        const flightReopenHtml = !needsFlightStartWizard ? reopenFlightWizardBannerHtml : '';
        return nowHtml
          ? `${nowHtml}${flightReopenHtml}${renderFieldQuickBarHtml()}`
          : `${flightReopenHtml}${renderFieldQuickBarHtml()}`;
      })()}
      ${renderTimeDensityBarHtml(activeData, currentDay)}
      ${renderPwaInstallBarHtml()}
      ${renderSimpleTimelineHeadHtml(activeData, currentDay, dayEval)}
      <details class="card simple-day" data-details-key="sched-full-timeline" open>
        <summary>🗓️ 전체 일정</summary>
        <section class="day-tabs" aria-label="일자 선택">${dayTabsHtml}</section>
        ${simpleDayRouteBarHtml}
        ${renderScheduleReorderPresetCardHtml(activeData, currentDay)}
        <section class="timeline" data-day-id="${escapeHtml(currentDay.id)}" aria-label="시간대별 동선">${activeDaySpots.length > 0 ? dayEval.spots.filter((r) => !r.skipped).map(renderSpotCardItem).join('') : emptyDayScheduleHtml}</section>
        ${customSpotAddHtml}
        ${skippedRowsHtml}
      </details>
      ${renderNearbyRecommendationsCard(activeData, currentDay, nowMs)}
    `;
  }

  return `
    ${renderScheduleTopSummaryHtml(summary)}
    ${quickIntroHtml}
    ${renderPwaGpsBannerHtml()}
    ${renderNearbyZoneAlertBannerHtml()}
    ${renderRainyModeBarAndPanelHtml(activeData, currentDay, summary)}
    ${needsFlightStartWizard ? firstRunCtaBarHtml : reopenFlightWizardBannerHtml}
    ${renderNowBanner(nowInfo, summary, activeData, nowMs)}
    ${renderFieldQuickBarHtml()}
    ${renderTimeDensityBarHtml(activeData, currentDay)}
    ${renderPwaInstallBarHtml()}
    ${needsFlightStartWizard ? '' : firstRunCtaBarHtml}
    <details class="card card-accordion info-card-accordion" data-details-key="sched-full-timeline" aria-label="전체 일정 및 시간대별 동선">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">🗓️ 전체 일정 (${escapeHtml(currentDay.shortLabel)})</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge badge-accent">${summary.completedCount}/${summary.totalSpots}</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <div class="schedule-top-toolbar" role="toolbar" aria-label="전체 일정 공유 및 남은 일정 필터">
          <button type="button" class="btn btn-sm btn-soft schedule-kakao-share-btn" data-action="copy-kakao-full-schedule">💬 Day 1~3 전체 일정 카톡 복사</button>
          <button type="button" class="btn btn-sm btn-soft" data-action="open-photo-diary-sheet">📸 포토 다이어리</button>
          <button
            type="button"
            class="btn btn-sm ${hideCompletedSpots ? 'btn-primary' : 'btn-ghost'} schedule-remaining-filter-btn"
            data-action="toggle-hide-completed-spots"
            aria-pressed="${String(hideCompletedSpots)}"
          >${hideCompletedSpots ? `👁️ 남은 일정만 보기 ON (${allDaysRemaining.totalRemaining}곳)` : `👁️ 남은 일정만 보기 (${allDaysRemaining.totalRemaining}/${allDaysRemaining.totalSpots})`}</button>
        </div>
        <section class="day-tabs" aria-label="일자 선택">${dayTabsHtml}</section>
        ${day3DeadlineBanner}
        ${(() => {
          const remainingDaySpots = dayEval.spots.filter((sp) => !sp.skipped && !sp.completed);
          const activeDaySpots = dayEval.spots.filter((sp) => !sp.skipped);
          const dayRouteTargetSpots =
            hideCompletedSpots && remainingDaySpots.length > 0 ? remainingDaySpots : activeDaySpots;
          const dayRouteUrl = buildDayRouteUrl(dayRouteTargetSpots, {
            originCoords: gpsState.coords || null,
          });
          const dayRouteSpotNames = dayRouteTargetSpots
            .map((sp) => sp.name || sp.mapQuery || '')
            .filter(Boolean)
            .join(' → ');
          return `
            <section class="day-overview">
              <div class="input-row" style="justify-content:space-between;margin-bottom:4px;">
                <h2 style="margin:0;">${escapeHtml(currentDay.shortLabel)} (${escapeHtml(currentDay.dateLabel)}) · ${escapeHtml(currentDay.title)}</h2>
                <span class="badge badge-accent">관광+먹방</span>
              </div>
              <p>📍 ${escapeHtml(currentDay.areaSummary)} — ${escapeHtml(currentDay.theme)}</p>
              ${
                dayRouteUrl
                  ? `
                    <div class="day-overview-actions">
                      <a
                        class="btn btn-sm btn-soft day-route-map-btn"
                        href="${escapeHtml(dayRouteUrl)}"
                        ${renderMapLinkAttributes({
                          name: `${currentDay.shortLabel} 하루 동선 (${dayRouteTargetSpots.length}곳)`,
                          address: dayRouteSpotNames,
                          mapQuery: dayRouteSpotNames,
                          area: currentDay.areaSummary || '',
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-day-route-count="${dayRouteTargetSpots.length}"
                      >🗺️ ${escapeHtml(currentDay.shortLabel)} 하루 동선 한 번에 보기 (${dayRouteTargetSpots.length}곳)</a>
                    </div>
                  `
                  : ''
              }
            </section>
          `;
        })()}
        ${dayCompleteBannerHtml}
        ${conflictBannerHtml}
        ${scheduleViewBarHtml}
        ${renderScheduleReorderPresetCardHtml(activeData, currentDay)}
        ${pastSpotsSectionHtml}
        <section class="timeline" data-day-id="${escapeHtml(currentDay.id)}" aria-label="시간대별 동선">${timelineHtml}</section>
        ${customSpotAddHtml}
      </div>
    </details>
    ${renderRouteGapFoodCard(activeData, currentDay)}
    ${renderNearbyRecommendationsCard(activeData, currentDay, nowMs)}
    ${renderFoodStampRallyCard(activeData, 'sched-food-stamps')}
    ${renderDay3ReturnCountdownCard(activeData, { variant: 'accordion', detailsKey: 'sched-day3-return-card' })}
    ${renderWeatherGuideCard(activeData)}
    ${setupSummarySectionHtml}
  `;
}

function renderTaxFreeResultHtml(rawAmount, rate, exchangeRate) {
  const res = calculateTaxFreeShopping({
    amountJpy: Number(rawAmount),
    taxRate: rate,
    exchangeRate,
  });

  if (res.taxIncludedJpy <= 0) {
    return `
      <div class="taxfree-status is-pending">
        <strong>금액을 입력하면 면세 여부를 바로 계산합니다</strong>
        <div class="small">기준: ${res.taxRate}% 세율 기준 세금 포함 ${formatJpy(res.thresholdIncludedJpy)} (세전 ¥5,000) 이상</div>
      </div>
    `;
  }

  return `
    <div class="taxfree-status ${res.isEligible ? 'is-ok' : 'is-pending'}">
      <strong>${
        res.isEligible
          ? `✅ 면세 충족! ${res.taxRate}% 소비세 ${formatJpy(res.savedTaxJpy)} (${formatKrw(res.savedTaxKrw)}) 절약`
          : `📌 면세 기준(${formatJpy(res.thresholdIncludedJpy)})까지 ${formatJpy(res.shortfallJpy)} (${formatKrw(res.shortfallKrw)}) 더 담기`
      }</strong>
      <div class="small">${
        res.isEligible
          ? '여권 실물 제시 후 세전 금액으로 결제하거나 카운터 면세 환급을 받으세요.'
          : '1회 합산 세전 ¥5,000 이상이어야 면세 적용됩니다.'
      }</div>
    </div>
    <div class="taxfree-grid">
      <div class="metric-box">
        <div class="metric-label">${res.isEligible ? '면세 적용 결제액' : '현재 결제액'}</div>
        <div class="metric-value" style="color:${res.isEligible ? 'var(--matcha)' : 'var(--text)'};">${formatJpy(res.payableJpy)}</div>
        <div class="metric-sub">${formatKrw(res.payableKrw)}</div>
      </div>
      <div class="metric-box">
        <div class="metric-label">세전 물품가 · 소비세(${res.taxRate}%)</div>
        <div class="metric-value">${formatJpy(res.taxExcludedJpy)}</div>
        <div class="metric-sub">세금 ${formatJpy(res.taxAmountJpy)} · ${formatKrw(res.taxExcludedKrw)}</div>
      </div>
    </div>
  `;
}

function renderShoppingSection(rate) {
  const presets = TRIP_DATA.shoppingPresets || [];
  const items = Array.isArray(state?.shoppingItems) ? state.shoppingItems : [];
  const summary = computeShoppingTaxFreeSummary(items, rate);

  const presetChipsHtml = presets
    .map(
      (p) =>
        `<button type="button" class="btn btn-sm btn-ghost" data-action="add-shopping-preset" data-preset-id="${escapeHtml(p.id)}">+ ${escapeHtml(p.store)} · ${escapeHtml(p.name)} (${formatJpy(p.unitJpy)})</button>`,
    )
    .join('');

  const storeBlocksHtml =
    summary.stores.length > 0
      ? summary.stores
          .map((st) => {
            const tf = st.taxFree;
            const rowsHtml = st.items
              .map(
                (item) => `
                <div class="shopping-item-row ${item.purchased ? 'is-purchased' : ''}" data-shopping-id="${escapeHtml(item.id)}" data-row-name="${escapeHtml(item.name)}">
                  <label class="checkbox-inline" style="flex:1;min-width:0;">
                    <input type="checkbox" data-action="toggle-shopping-item" data-shopping-id="${escapeHtml(item.id)}" ${item.purchased ? 'checked' : ''} />
                    <span class="shopping-item-name">${escapeHtml(item.name)} ×${item.qty}</span>
                    <span class="badge">${item.taxRate}%</span>
                    ${item.owner ? `<span class="small muted">(${escapeHtml(item.owner)})</span>` : ''}
                  </label>
                  <div class="input-row">
                    <strong class="small">${formatJpy(item.lineTotalJpy)}</strong>
                    <button type="button" class="btn btn-sm btn-ghost" data-action="remove-shopping-item" data-shopping-id="${escapeHtml(item.id)}" aria-label="${escapeHtml(item.name)} 삭제">✕</button>
                  </div>
                </div>
              `,
              )
              .join('');

            return `
              <div class="shopping-store-card" data-shopping-store="${escapeHtml(st.store)}">
                <div class="input-row" style="justify-content:space-between;align-items:center;">
                  <div>
                    <strong>🏬 ${escapeHtml(st.store)} (${st.itemCount}종)</strong>
                    <div class="small muted">합계 ${formatJpy(st.totalTaxIncludedJpy)} (${formatKrw(st.totalTaxIncludedKrw)}) · 구매완료 ${formatJpy(st.purchasedTaxIncludedJpy)}</div>
                  </div>
                  <span class="badge ${tf.isEligible ? 'badge-matcha' : 'badge-amber'}">
                    ${tf.isEligible ? `✅ 면세 가능 (-${formatJpy(tf.savedTaxJpy)})` : `${formatJpy(tf.shortfallJpy)} 더 담으면 면세`}
                  </span>
                </div>
                <div class="list-stack">${rowsHtml}</div>
                <div class="input-row" style="justify-content:flex-end;">
                  <button type="button" class="btn btn-sm btn-soft" data-action="add-shopping-store-expense" data-store="${escapeHtml(st.store)}">💴 이 매장 합계 지출에 반영</button>
                </div>
              </div>
            `;
          })
          .join('')
      : `
        <div class="empty-state-box is-compact">
          <div class="small muted">아직 담은 쇼핑 품목이 없습니다. 위 추천 품목을 1탭으로 담거나 직접 추가하면 매장별 면세 기준(세전 ¥5,000)을 자동 계산합니다.</div>
          <div class="empty-state-actions">
            <button type="button" class="btn btn-sm btn-soft" data-action="add-shopping-preset" data-preset-id="sp-donki-ichiran">🛒 인기 돈키호테 품목 1탭 담기</button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="focus-selector" data-target="form[data-form='shopping-item'] input[name='name']">✏️ 직접 품목 입력</button>
          </div>
        </div>
      `;

  return `
    <details class="card card-accordion info-card-accordion shopping-card" id="shopping-taxfree-section" data-section-key="shopping-taxfree" data-details-key="budget-shopping" aria-label="돈키호테·드럭스토어 쇼핑 목록 및 면세 합산">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">🛒 쇼핑 · 면세 목록</div>
          <div class="info-card-summary-sub">${escapeHtml(
            items.length > 0
              ? `${items.length}종 · 총 ${formatJpy(summary.grandTotalJpy)}${summary.eligibleStoresCount > 0 ? ` · 세금 ${formatJpy(summary.totalSavedTaxJpy)} 절약` : ''}`
              : '동행자 공유 쇼핑 목록 · 매장별 면세 기준(세후 약 ¥5,500) 자동 체크',
          )}</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge ${items.length > 0 ? 'badge-matcha' : ''}">${items.length > 0 ? formatJpy(summary.grandTotalJpy) : '0건'}</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <div class="shopping-preset-bar" aria-label="인기 쇼핑 프리셋 빠른 추가">${presetChipsHtml}</div>
        <form class="form-grid" data-form="shopping-item" style="margin-bottom:12px;">
          <label class="field-label">
            매장
            <select name="store" class="input">
              <option value="돈키호테">돈키호테</option>
              <option value="편의점">편의점</option>
              <option value="공항 면세점">공항 면세점</option>
              <option value="드럭스토어">드럭스토어</option>
              <option value="편의점·기타">편의점·기타</option>
            </select>
          </label>
          <label class="field-label">
            품목명
            <input type="text" name="name" class="input" placeholder="예: 카베진 / 동전파스" required />
          </label>
          <label class="field-label">
            단가 (JPY)
            <input type="number" name="unitJpy" class="input" min="1" step="1" placeholder="예: 1980" required />
          </label>
          <label class="field-label">
            수량
            <input type="number" name="qty" class="input" min="1" max="99" step="1" value="1" required />
          </label>
          <label class="field-label">
            세율
            <select name="taxRate" class="input">
              <option value="10">10% 일반 (약품·화장품)</option>
              <option value="8">8% 식품·음료</option>
            </select>
          </label>
          <label class="field-label">
            담은 사람 (선택)
            <input type="text" name="owner" class="input" placeholder="예: 민수" />
          </label>
          <div style="display:flex;align-items:flex-end;">
            <button type="submit" class="btn btn-primary" style="width:100%;">+ 쇼핑 추가</button>
          </div>
        </form>
        <div class="list-stack">${storeBlocksHtml}</div>
      </div>
    </details>
  `;
}

function renderBudgetTab(summary) {
  const activeData = getActiveTripData();
  const ratePer100 = Math.round(state.settings.exchangeRate * 100);
  const barWidth = Math.min(100, summary.budgetUsagePercent);
  const barClass = summary.isOverBudget ? 'progress-fill danger' : 'progress-fill matcha';
  const count = summary.travelerCount;
  const guide = TRIP_DATA.budgetGuide || {};

  const guideMap = {
    flight: 0,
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
      const subLabel =
        c.key === 'flight'
          ? `원화 결제 기준 · 1인 ${formatKrw(c.perPersonActualKrw)}`
          : `코스 예상 ${formatJpy(c.estimatedJpy)}${refBudget ? ` · 참고 가이드 ${formatJpy(refBudget)}` : ''}`;
      return `
        <div class="list-item">
          <div>
            <strong>${escapeHtml(c.label)}</strong>
            <div class="small muted">${subLabel}</div>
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

  const extraCategories = [
    '숙소(2박)',
    '병원·약국',
    '식비·편의점·간식',
    '교통·ICOCA',
    '쇼핑·기념품',
    '기타',
  ];

  const extraList = state.extraExpenses.length
    ? state.extraExpenses
        .map((item) => {
          if (editingExpenseId === item.id) {
            const catOptions = extraCategories.includes(item.category)
              ? extraCategories
              : [item.category, ...extraCategories];
            return `
              <form class="expense-edit-form" data-form="edit-extra-expense" data-expense-id="${escapeHtml(item.id)}">
                <label class="field-label">
                  날짜
                  <select name="dayId" class="select">
                    ${activeData.days
                      .map((d) => `<option value="${escapeHtml(d.id)}" ${d.id === item.dayId ? 'selected' : ''}>${escapeHtml(d.shortLabel)} (${escapeHtml(d.dateLabel)})</option>`)
                      .join('')}
                  </select>
                </label>
                <label class="field-label">
                  카테고리
                  <select name="category" class="select">
                    ${catOptions
                      .map((cat) => `<option value="${escapeHtml(cat)}" ${cat === item.category ? 'selected' : ''}>${escapeHtml(cat)}</option>`)
                      .join('')}
                  </select>
                </label>
                <label class="field-label">
                  결제자 (선택)
                  <input type="text" name="payer" list="payer-name-list" class="input" value="${escapeHtml(item.payer || '')}" placeholder="비우면 공용 지출" />
                </label>
                <label class="field-label">
                  항목명
                  <input type="text" name="label" class="input" value="${escapeHtml(item.label)}" required />
                </label>
                <label class="field-label">
                  금액 (JPY)
                  <input type="number" name="amountJpy" class="input" min="1" step="1" value="${Number(item.amountJpy || 0)}" required />
                </label>
                <label class="checkbox-inline expense-edit-full">
                  <input type="checkbox" name="isPersonal" value="1" ${item.isPersonal ? 'checked' : ''} />
                  1인 개인 지출 (더치페이 정산 제외)
                </label>
                <div class="input-row expense-edit-full" style="justify-content:flex-end;">
                  <button type="button" class="btn btn-sm btn-ghost" data-action="cancel-edit-expense">취소</button>
                  <button type="submit" class="btn btn-sm btn-primary">저장</button>
                </div>
              </form>
            `;
          }

          const isPersonal = Boolean(item.isPersonal);
          const taxFreeEval = evaluateShoppingTaxFreeExpense({
            category: item.category,
            amountJpy: item.amountJpy,
            exchangeRate: state.settings.exchangeRate,
          });
          return `
            <div class="list-item expense-item-card" data-expense-id="${escapeHtml(item.id)}" data-row-name="${escapeHtml(item.label)}">
              <div>
                <div class="input-row" style="gap:6px;flex-wrap:wrap;">
                  <strong>${escapeHtml(item.label)}</strong>
                  ${isPersonal ? '<span class="badge badge-amber">개인(정산 제외)</span>' : ''}
                  ${
                    taxFreeEval.isEligible
                      ? `<span class="badge badge-sky">${escapeHtml(taxFreeEval.badgeLabel)}</span>`
                      : ''
                  }
                </div>
                <div class="small muted">${escapeHtml(item.dayId.toUpperCase())} · ${escapeHtml(item.category)}${item.payer ? ` · 👤 ${escapeHtml(item.payer)}` : ''}</div>
              </div>
              <div class="expense-item-actions">
                <span>
                  <strong>${formatJpy(item.amountJpy)}</strong>
                  ${
                    isPersonal
                      ? `<span class="small muted">(${formatKrw(toKrw(item.amountJpy))} · 개인 · 정산 제외)</span>`
                      : `<span class="small muted">(${formatKrw(toKrw(item.amountJpy))} · 1인 ${formatJpy(Math.round(item.amountJpy / count))})</span>`
                  }
                </span>
                <div class="input-row" style="gap:6px;">
                  <button type="button" class="btn btn-sm btn-ghost" data-action="toggle-extra-personal" data-expense-id="${escapeHtml(item.id)}">
                    ${isPersonal ? '공용 전환' : '개인 제외'}
                  </button>
                  <button type="button" class="btn btn-sm btn-soft" data-action="edit-extra-expense" data-expense-id="${escapeHtml(item.id)}">✏️ 편집</button>
                  <button type="button" class="btn btn-sm btn-danger" data-action="remove-extra-expense" data-expense-id="${escapeHtml(item.id)}">삭제</button>
                </div>
              </div>
            </div>
          `;
        })
        .join('')
    : `
      <div class="empty-state-box is-compact">
        <div class="small muted">아직 기록된 지출이 없습니다. 위 빠른 칩(편의점·식사·교통)을 누르거나 아래에서 바로 입력해 보세요.</div>
        <div class="empty-state-actions">
          <button type="button" class="btn btn-sm btn-soft" data-action="focus-selector" data-target="form[data-form='extra-expense'] input[name='label']">+ 첫 지출 입력하기</button>
        </div>
      </div>
    `;

  const savedCompanions = Array.isArray(state.settings?.companionNames) ? state.settings.companionNames : [];
  const payerNames = summary.payerSummary?.payerNames || [];
  const quickChipNames = savedCompanions.length > 0 ? savedCompanions : payerNames;
  const datalistNames = Array.from(new Set([...savedCompanions, ...payerNames]));
  const payerListOptions = datalistNames.map((name) => `<option value="${escapeHtml(name)}"></option>`).join('');
  const payerQuickChipsHtml = quickChipNames.length
    ? `<div class="companion-chip-row" aria-label="동행자 빠른 선택">${quickChipNames
        .map(
          (name) =>
            `<button type="button" class="btn btn-sm btn-ghost companion-chip" data-action="fill-payer-input" data-payer="${escapeHtml(name)}">👤 ${escapeHtml(name)}</button>`,
        )
        .join('')}</div>`
    : '';
  const settlementChecklist = buildSettlementTransferChecklist(
    summary.byPayer,
    state.settings.exchangeRate,
    state.settledTransferKeys,
  );
  const transfers = settlementChecklist.transfers;
  const transferRowsHtml = transfers.length
    ? transfers
        .map(
          (t) => `
            <label class="transfer-row is-checkable ${t.isSettled ? 'is-settled' : ''}">
              <span class="transfer-row-main">
                <input
                  type="checkbox"
                  data-action="toggle-settlement-transfer"
                  data-transfer-key="${escapeHtml(t.key)}"
                  ${t.isSettled ? 'checked' : ''}
                />
                <span class="transfer-row-route">
                  <strong>${escapeHtml(t.from)} → ${escapeHtml(t.to)}</strong>
                  <span class="transfer-status-pill ${t.isSettled ? 'is-done' : ''}">${t.isSettled ? '✓ 송금 완료' : '송금 대기'}</span>
                </span>
              </span>
              <span class="transfer-row-amount"><strong>${formatJpy(t.amountJpy)}</strong> <span class="small muted">(약 ${formatKrw(t.amountKrw)})</span></span>
            </label>
          `,
        )
        .join('')
    : '<p class="small muted" style="margin:0;">결제자별 공용 지출이 쌓이면 최소 송금 경로가 자동 계산됩니다.</p>';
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
    : `
      <div class="empty-state-box is-compact">
        <div class="small muted">아직 결제자별 지출이 없습니다. 결제자 이름을 함께 남기면 1인당 더치페이 차액이 자동 계산됩니다.</div>
        <div class="empty-state-actions">
          <button type="button" class="btn btn-sm btn-soft" data-action="focus-selector" data-target="form[data-form='extra-expense'] input[name='payer']">+ 결제 내역 바로 입력</button>
        </div>
      </div>
    `;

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
            <div class="small muted">남은 예상비 ${
              summary.hasExplicitBudgetKrw
                ? `${formatKrw(Math.round(d.remainingEstimatedJpy * state.settings.exchangeRate))} (${formatJpy(d.remainingEstimatedJpy)})`
                : `${formatJpy(d.remainingEstimatedJpy)} (1인 ${formatJpy(d.perPersonRemainingEstimatedJpy)})`
            }</div>
          </div>
          <div style="text-align:right;">
            <strong>하루 권장 ${summary.hasExplicitBudgetKrw ? formatKrw(d.recommendedDailyKrw) : formatJpy(d.recommendedDailyJpy)}</strong>
            <div class="small muted">${
              summary.hasExplicitBudgetKrw
                ? `1인 ${formatKrw(d.perPersonRecommendedDailyKrw)} · 약 ${formatJpy(d.perPersonRecommendedDailyJpy)}`
                : `1인 ${formatJpy(d.perPersonRecommendedDailyJpy)} · ${formatKrw(d.perPersonRecommendedDailyKrw)}`
            }</div>
          </div>
        </div>
      `;
    })
    .join('');

  const isBudgetUnconfigured = summary.totalBudgetJpy <= 0 && !summary.hasExplicitBudgetKrw;
  const diagnosisBannerHtml = isBudgetUnconfigured
    ? `
      <div class="empty-state-box">
        <div class="small"><strong>아직 여행 예산(환전액·원화 예산)이 입력되지 않았습니다.</strong></div>
        <div class="small muted">예산을 넣으면 남은 일정 예상비와 하루 권장 지출 한도를 바로 계산해 드립니다.</div>
        <div class="empty-state-actions">
          <button type="button" class="btn btn-sm btn-primary" data-action="open-basic-info-sheet">⚙️ 예산·환율 입력</button>
          <button type="button" class="btn btn-sm btn-soft" data-action="apply-estimated-budget">💴 코스 예상(${formatJpy(summary.estimatedTotalJpy)})으로 채우기</button>
        </div>
      </div>
    `
    : (() => {
        const projectedDiffText = summary.hasExplicitBudgetKrw
          ? formatKrw(Math.abs(summary.projectedBalanceKrw))
          : formatJpy(Math.abs(summary.projectedBalanceJpy));
        const perPersonProjectedText = summary.hasExplicitBudgetKrw
          ? formatKrw(Math.abs(summary.perPerson.projectedBalanceKrw))
          : formatJpy(Math.abs(summary.perPerson.projectedBalanceJpy));
        return `
      <div class="diagnosis-banner ${summary.isProjectedShortfall ? 'is-shortfall' : 'is-ok'}">
        <strong class="diagnosis-banner-line">${
          summary.isProjectedShortfall
            ? `⚠️ 예산 부족 · ${projectedDiffText} (1인 ${perPersonProjectedText})`
            : `✅ 예산 여유 · ${projectedDiffText} (1인 ${perPersonProjectedText})`
        }</strong>
      </div>
    `;
      })();

  return `
    ${renderBudgetVisualDashboardHtml(summary, activeData)}
    <details class="card card-accordion info-card-accordion budget-diagnosis-card" data-details-key="budget-diagnosis" aria-label="남은 예산 진단 및 일차별 권장 한도">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">📊 예산 진단</div>
          <div class="info-card-summary-sub">${escapeHtml(
            `남은 예상 ${summary.hasExplicitBudgetKrw ? formatKrw(summary.remainingEstimatedKrw) : formatJpy(summary.remainingEstimatedJpy)} · 잔액 ${
              isBudgetUnconfigured
                ? '미입력'
                : summary.hasExplicitBudgetKrw
                  ? formatKrw(summary.remainingBudgetKrw)
                  : formatJpy(summary.remainingBudgetJpy)
            }`,
          )}</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge ${isBudgetUnconfigured ? 'badge-amber' : summary.isProjectedShortfall ? 'badge-danger' : 'badge-matcha'}">
            ${isBudgetUnconfigured ? '예산 미입력' : summary.isProjectedShortfall ? '예산 부족' : '예산 여유'}
          </span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <div class="summary-grid">
          <div class="metric-box">
            <div class="metric-label">남은 미완료 스팟 예상</div>
            <div class="metric-value">${summary.hasExplicitBudgetKrw ? formatKrw(summary.remainingEstimatedKrw) : formatJpy(summary.remainingEstimatedJpy)}</div>
            <div class="metric-sub">${
              summary.hasExplicitBudgetKrw
                ? `1인 ${formatKrw(summary.perPerson.remainingEstimatedKrw)} · ${formatJpy(summary.remainingEstimatedJpy)}`
                : `1인 ${formatJpy(summary.perPerson.remainingEstimatedJpy)} · ${formatKrw(summary.remainingEstimatedKrw)}`
            }</div>
          </div>
          <div class="metric-box">
            <div class="metric-label">현재 남은 예산</div>
            <div class="metric-value">${
              isBudgetUnconfigured
                ? '미입력'
                : summary.hasExplicitBudgetKrw
                  ? formatKrw(summary.remainingBudgetKrw)
                  : formatJpy(summary.remainingBudgetJpy)
            }</div>
            <div class="metric-sub">${
              isBudgetUnconfigured
                ? '예산 입력 시 잔액 자동 계산'
                : summary.hasExplicitBudgetKrw
                  ? `1인 ${formatKrw(summary.perPerson.remainingKrw)} · 환전 잔액 ${summary.remainingBudgetJpy < 0 ? '-' : ''}${formatJpy(Math.abs(summary.remainingBudgetJpy))}`
                  : `1인 ${formatJpy(summary.perPerson.remainingJpy)} · ${formatKrw(summary.remainingBudgetKrw)}`
            }</div>
          </div>
        </div>
        ${diagnosisBannerHtml}
        <div class="diagnosis-daily-summary">
          <div class="input-row" style="justify-content:space-between;">
            <strong class="small">🗓️ 일차별 하루 권장 지출 한도 (${summary.remainingDaysCount > 0 ? `남은 ${summary.remainingDaysCount}일 기준` : '모든 일정 완료'})</strong>
            ${
              summary.remainingDaysCount > 0
                ? `<span class="badge badge-accent">${
                    summary.hasExplicitBudgetKrw
                      ? `${count}인 ${formatKrw(summary.dailyRecommendedKrw)} / 1인 ${formatKrw(summary.perPersonDailyRecommendedKrw)}`
                      : `${count}인 ${formatJpy(summary.dailyRecommendedJpy)} / 1인 ${formatJpy(summary.perPersonDailyRecommendedJpy)}`
                  }</span>`
                : ''
            }
          </div>
          <div class="daily-limit-grid">${dailyLimitRowsHtml}</div>
        </div>
      </div>
    </details>

    <details class="card card-accordion info-card-accordion taxfree-card" data-details-key="budget-taxfree" aria-label="돈키호테·드럭스토어 미니 면세 계산기">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">🧾 면세 계산기</div>
          <div class="info-card-summary-sub">소비세율(${taxFreeRate}%) 기준 세전·환급액 및 원화 환산 즉시 계산</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge badge-accent">${taxFreeRate}% 면세</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <div class="input-row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <p class="small muted" style="margin:0;flex:1 1 200px;">세금 포함 가격(표시 합계)을 입력하면 면세 가능 금액(세전 ¥5,000 · 세후 ¥5,500/¥5,400)과 원화 환산액을 즉시 계산합니다.</p>
          <button type="button" class="btn btn-sm btn-primary" data-action="open-taxfree-calc-sheet">🛒 장바구니 면세 계산기 시트 열기</button>
        </div>
        <div class="taxfree-rate-bar" role="group" aria-label="일본 소비세율 선택">
          <button type="button" class="taxfree-rate-chip ${taxFreeRate === 10 ? 'is-active' : ''}" data-action="set-taxfree-rate" data-rate="10" aria-pressed="${taxFreeRate === 10}">
            10% 일반 물품 (기준 ¥5,500)
          </button>
          <button type="button" class="taxfree-rate-chip ${taxFreeRate === 8 ? 'is-active' : ''}" data-action="set-taxfree-rate" data-rate="8" aria-pressed="${taxFreeRate === 8}">
            8% 식품·음료 (기준 ¥5,400)
          </button>
        </div>
        <div class="input-row">
          <input
            id="taxfree-amount-input"
            type="number"
            inputmode="numeric"
            min="0"
            step="100"
            class="input input-inline"
            aria-label="세금 포함 결제 금액 엔화"
            placeholder="세금 포함 결제액 (예: 5500)"
            value="${escapeHtml(taxFreeAmountInput)}"
          />
        </div>
        <div class="quick-chips" aria-label="빠른 금액 입력">
          <button type="button" class="btn btn-sm btn-ghost" data-action="set-taxfree-amount" data-amount="5500">¥5,500</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="set-taxfree-amount" data-amount="10000">¥10,000</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="set-taxfree-amount" data-amount="15000">¥15,000</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="set-taxfree-amount" data-amount="30000">¥30,000</button>
          <button type="button" class="btn btn-sm btn-soft" data-action="set-taxfree-amount" data-amount="1000" data-mode="add">+¥1,000</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="set-taxfree-amount" data-amount="">초기화</button>
        </div>
        <div id="taxfree-result" aria-live="polite">${renderTaxFreeResultHtml(taxFreeAmountInput, taxFreeRate, state.settings.exchangeRate)}</div>
      </div>
    </details>

    ${renderShoppingSection(state.settings.exchangeRate)}

    <section class="card">
      <div class="input-row" style="justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
        <h2 class="section-title" style="margin:0;">${count}인 총액 & 1인당 정산 (100엔 ≈ ${ratePer100.toLocaleString('ko-KR')}원)</h2>
        <button type="button" class="btn btn-sm btn-soft" data-action="open-basic-info-sheet">⚙️ 기본정보 설정</button>
      </div>
      <div class="budget-hero-banner">
        <div class="small" style="opacity:0.9;">총 지출 (엔화)</div>
        <div class="budget-hero-amount">${formatJpy(summary.totalSpentJpy)}</div>
        <div class="small" style="opacity:0.9;">약 ${formatKrw(summary.totalSpentKrw)} · 1인 ${formatJpy(summary.perPerson.spentJpy)}</div>
      </div>
      <div class="summary-grid">
        <div class="metric-box">
          <div class="metric-label">${count}인 총 환전금액</div>
          <div class="metric-value">${formatJpy(summary.totalBudgetJpy)}</div>
          <div class="metric-sub">1인 ${formatJpy(summary.perPerson.budgetJpy)}${summary.totalBudgetJpy > 0 ? ` · 약 ${formatKrw(toKrw(summary.totalBudgetJpy))}` : ''}</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">${count}인 총 원화 금액</div>
          <div class="metric-value">${summary.hasExplicitBudgetKrw ? formatKrw(summary.totalBudgetKrw) : '미입력'}</div>
          <div class="metric-sub">${
            summary.hasExplicitBudgetKrw
              ? `1인 ${formatKrw(summary.perPerson.budgetKrw)}`
              : '기본정보 설정에서 입력'
          }</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">${count}인 실제 지출</div>
          <div class="metric-value">${formatJpy(summary.totalSpentJpy)}</div>
          <div class="metric-sub">${formatKrw(summary.totalSpentKrw)}</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">${
            summary.hasExplicitBudgetKrw
              ? summary.isOverBudget
                ? `${count}인 예산 초과`
                : `${count}인 남은 예산`
              : summary.isOverBudget
                ? `${count}인 환전 초과`
                : `${count}인 남은 환전 금액`
          }</div>
          <div class="metric-value" style="color:${summary.isOverBudget ? 'var(--danger)' : 'var(--matcha)'};">
            ${
              summary.hasExplicitBudgetKrw
                ? formatKrw(Math.abs(summary.remainingBudgetKrw))
                : formatJpy(Math.abs(summary.remainingBudgetJpy))
            }
          </div>
          <div class="metric-sub">${
            summary.hasExplicitBudgetKrw
              ? `환전 잔액 ${summary.remainingBudgetJpy < 0 ? '-' : ''}${formatJpy(Math.abs(summary.remainingBudgetJpy))}`
              : formatKrw(Math.abs(summary.remainingBudgetKrw))
          }</div>
        </div>
      </div>

      <div class="split-highlight">
        <div>
          <strong class="small" style="color:var(--matcha);">🤝 1인당 더치페이 정산 (${count}명 기준)</strong>
          <div class="small muted">1인 환전 ${formatJpy(summary.perPerson.budgetJpy)}${
            summary.hasExplicitBudgetKrw ? ` · 1인 원화 ${formatKrw(summary.perPerson.budgetKrw)}` : ''
          } · 코스 예상 ${formatJpy(summary.perPerson.estimatedJpy)}${
            summary.personalExpenseCount > 0
              ? ` · 공용 ${formatJpy(summary.sharedSpentJpy)} 기준 N빵 (개인 ${summary.personalExpenseCount}건 ${formatJpy(summary.personalSpentJpy)} 제외)`
              : ''
          }</div>
        </div>
        <div style="text-align:right;">
          <strong style="font-size:1.05rem;">1인 실지출 ${formatJpy(summary.perPerson.spentJpy)}</strong>
          <div class="small muted">${formatKrw(summary.perPerson.spentKrw)} · 잔액 ${
            summary.hasExplicitBudgetKrw
              ? formatKrw(summary.perPerson.remainingKrw)
              : formatJpy(summary.perPerson.remainingJpy)
          }</div>
        </div>
      </div>

      <div class="budget-flight-summary">
        ${
          summary.flightCostKrw > 0
            ? `
              <div>
                <strong class="small">✈️ 항공권 반영됨: ${formatKrw(summary.flightCostKrw)}</strong>
                <div class="small muted">약 ${formatJpy(summary.flightCostJpy)} · 1인 ${formatKrw(summary.perPerson.flightKrw)}</div>
              </div>
              <button type="button" class="btn btn-sm btn-soft" data-action="open-basic-info-sheet">수정</button>
            `
            : `
              <div>
                <strong class="small">✈️ 항공권 미입력</strong>
                <div class="small muted">입력 시 총 지출·1인당 정산에 자동 합산됩니다</div>
              </div>
              <button type="button" class="btn btn-sm btn-soft" data-action="open-basic-info-sheet">항공권 입력</button>
            `
        }
      </div>

      <div class="budget-flight-summary budget-accommodation-summary">
        ${
          summary.accommodationCostKrw > 0
            ? `
              <div>
                <strong class="small">🏨 숙소 반영됨 (${summary.accommodationNights}박): ${formatKrw(summary.accommodationCostKrw)}</strong>
                <div class="small muted">1박 ${
                  summary.accommodationNightlyCurrency === 'JPY'
                    ? formatJpy(summary.accommodationNightlyCost)
                    : formatKrw(summary.accommodationNightlyCost)
                } × ${summary.accommodationNights}박 · 약 ${formatJpy(summary.accommodationCostJpy)} · 1인 ${formatKrw(summary.perPerson.accommodationKrw)}</div>
              </div>
              <button type="button" class="btn btn-sm btn-soft" data-action="open-basic-info-sheet">수정</button>
            `
            : `
              <div>
                <strong class="small">🏨 숙소 1박 비용 미입력</strong>
                <div class="small muted">숙소 정보에 1박 비용 입력 시 ${summary.accommodationNights}박 총액이 예산에서 자동 차감됩니다</div>
              </div>
              <button type="button" class="btn btn-sm btn-soft" data-action="open-basic-info-sheet">숙소 입력</button>
            `
        }
      </div>

      ${
        summary.taxFreeSummary && summary.taxFreeSummary.shoppingTotalJpy > 0
          ? `
            <div class="budget-taxfree-summary">
              <div>
                <strong class="small">🛂 면세(Tax-Free) 대상 쇼핑 합계: ${formatJpy(summary.taxFreeSummary.eligibleTotalJpy)}</strong>
                <div class="small muted">
                  ${
                    summary.taxFreeSummary.eligibleCount > 0
                      ? `여권 제시 대상 ${summary.taxFreeSummary.eligibleCount}건 (약 ${formatKrw(summary.taxFreeSummary.eligibleTotalKrw)}) · 예상 부가세 환급 약 ${formatJpy(summary.taxFreeSummary.estimatedRefundJpy)} (${formatKrw(summary.taxFreeSummary.estimatedRefundKrw)})`
                      : `쇼핑 지출 ${formatJpy(summary.taxFreeSummary.shoppingTotalJpy)} 기록됨 · 건당 ${formatJpy(summary.taxFreeSummary.thresholdJpy)} 이상 입력 시 면세 대상 자동 표시`
                  }
                </div>
              </div>
              <span class="badge ${summary.taxFreeSummary.eligibleCount > 0 ? 'badge-sky' : 'badge-amber'}">${
                summary.taxFreeSummary.eligibleCount > 0 ? '여권 챙기기' : '5,000엔 기준'
              }</span>
            </div>
          `
          : ''
      }

      <div style="margin-top:12px;">
        <div class="input-row" style="justify-content:space-between;margin-bottom:6px;">
          <span class="small muted">${summary.hasExplicitBudgetKrw ? '전체 예산(원화) 사용률' : '환전 금액 사용률'}</span>
          <strong class="small">${summary.budgetUsagePercent}% (코스 예상 합계 ${formatJpy(summary.estimatedTotalJpy)})</strong>
        </div>
        <div class="progress-track">
          <div class="${barClass}" style="${renderProgressFillStyle(barWidth)}"></div>
        </div>
      </div>
      <div class="input-row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:10px;">
        <div class="input-row" style="gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-primary" data-action="focus-budget-expense-form">+ 지출 추가</button>
          <button type="button" class="btn btn-sm btn-soft" data-action="open-menu-scan-sheet">📷 메뉴·영수증 스캔</button>
          <button type="button" class="btn btn-sm btn-soft" data-action="open-yen-helper-sheet">🪙 엔화 잔돈 도우미</button>
        </div>
        <div class="input-row" style="gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-soft" data-action="open-taxfree-calc-sheet">🧾 면세 쇼핑 계산기</button>
          <button type="button" class="btn btn-sm btn-matcha" data-action="open-summary-card-sheet">🖼️ 요약 PNG 카드</button>
          <button type="button" class="btn btn-sm btn-soft" data-action="copy-trip-summary-report">📋 여행 요약 리포트 복사</button>
        </div>
      </div>
    </section>

    <details class="card card-accordion info-card-accordion" data-details-key="budget-expenses" aria-label="지출 입력 및 더치페이 정산">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">💳 지출 · 정산</div>
          <div class="info-card-summary-sub">${escapeHtml(
            `추가 지출 ${(state.extraExpenses || []).length}건 · 결제자 합계 ${formatJpy(summary.payerSummary.totalNamedJpy)} · ${count}명 평균 ${formatJpy(summary.payerSummary.avgShareJpy)}`,
          )}</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge ${summary.payerSummary.totalNamedJpy > 0 || (state.extraExpenses || []).length > 0 ? 'badge-matcha' : ''}">${
            summary.payerSummary.totalNamedJpy > 0
              ? formatJpy(summary.payerSummary.totalNamedJpy)
              : `${(state.extraExpenses || []).length}건`
          }</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <div class="quick-expense-chips" role="group" aria-label="1탭 빠른 지출 채우기">
          <button type="button" class="btn btn-sm btn-ghost" data-action="prefill-quick-expense" data-category="식비·편의점·간식" data-label="편의점" data-amount="500">🏪 편의점 ¥500</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="prefill-quick-expense" data-category="식비·편의점·간식" data-label="간식·음료" data-amount="1000">🐙 간식 ¥1,000</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="prefill-quick-expense" data-category="식비·편의점·간식" data-label="식사" data-amount="3000">🍜 식사 ¥3,000</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="prefill-quick-expense" data-category="교통·ICOCA" data-label="전철·교통" data-amount="1000">🚇 교통 ¥1,000</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="prefill-quick-expense" data-category="쇼핑·기념품" data-label="쇼핑" data-amount="5500">🛍️ 쇼핑 ¥5,500</button>
        </div>
        <datalist id="payer-name-list">${payerListOptions}</datalist>
        <form class="form-grid" data-form="extra-expense">
          <label class="field-label">
            날짜
            <select name="dayId" class="select">
              ${activeData.days
                .map((d) => `<option value="${escapeHtml(d.id)}" ${d.id === state.activeDayId ? 'selected' : ''}>${escapeHtml(d.shortLabel)} (${escapeHtml(d.dateLabel)})</option>`)
                .join('')}
            </select>
          </label>
          <label class="field-label">
            카테고리
            <select name="category" class="select">
              <option value="숙소(2박)">숙소(2박)</option>
              <option value="병원·약국">병원·약국</option>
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
          ${payerQuickChipsHtml ? `<div style="grid-column:1 / -1;">${payerQuickChipsHtml}</div>` : ''}
          <label class="field-label">
            내역
            <input type="text" name="label" class="input" placeholder="예: 숙소 2박, 라멘·하이볼, 기념품" required />
          </label>
          <label class="field-label">
            금액 (JPY)
            <input type="number" name="amountJpy" class="input" min="1" step="1" placeholder="예: 4500" required />
          </label>
          <div class="expense-taxfree-hint" id="extra-expense-taxfree-hint" aria-live="polite" style="grid-column:1 / -1;"></div>
          <label class="checkbox-inline" style="grid-column:1 / -1;">
            <input type="checkbox" name="isPersonal" value="1" />
            1인 개인 지출 (더치페이 정산 제외)
          </label>
          <div style="display:flex;align-items:flex-end;grid-column:1 / -1;">
            <button type="submit" class="btn btn-primary" style="width:100%;">+ 지출 추가</button>
          </div>
        </form>
        <div class="list-stack" style="margin-top:12px;">${byPayerHtml}</div>
        <div class="settlement-transfer-box">
          <div class="settlement-transfer-head">
            <div class="settlement-transfer-title-wrap">
              <strong class="small">💸 최소 송금 더치페이 정산</strong>
              ${
                settlementChecklist.totalCount > 0
                  ? `<span class="badge ${settlementChecklist.isAllSettled ? 'badge-matcha' : 'badge-accent'}">${
                      settlementChecklist.isAllSettled
                        ? `🎉 전원 송금 완료 (${settlementChecklist.settledCount}/${settlementChecklist.totalCount})`
                        : `${settlementChecklist.settledCount}/${settlementChecklist.totalCount} 완료`
                    }</span>`
                  : ''
              }
            </div>
            <div class="settlement-transfer-actions">
              ${
                settlementChecklist.settledCount > 0
                  ? '<button type="button" class="btn btn-sm btn-ghost" data-action="clear-settled-transfers">↺ 초기화</button>'
                  : ''
              }
              <button type="button" class="btn btn-sm btn-soft" data-action="copy-kakao-settlement">💬 카톡 정산 복사</button>
            </div>
          </div>
          <div class="list-stack">${transferRowsHtml}</div>
          ${
            settlementChecklist.totalCount > 0
              ? `<div class="settlement-summary-bar small muted">${
                  settlementChecklist.isAllSettled
                    ? '모든 인원 정산 송금이 완료되었습니다.'
                    : `남은 송금 합계: <strong>${formatJpy(settlementChecklist.remainingJpy)}</strong> (약 ${formatKrw(settlementChecklist.remainingKrw)}) · 최소 ${settlementChecklist.pendingCount}건`
                }</div>`
              : ''
          }
        </div>
        <div class="list-stack" style="margin-top:12px;">${extraList}</div>
      </div>
    </details>

    <details class="card card-accordion info-card-accordion" data-details-key="budget-categories" aria-label="카테고리별 비용">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">🗂️ 카테고리별 비용</div>
          <div class="info-card-summary-sub">${escapeHtml(`${summary.byCategory.length}개 항목 · 실지출 합계 ${formatJpy(summary.totalSpentJpy)}`)}</div>
        </div>
        <div class="info-card-summary-right">
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <div class="list-stack">${categoryRows}</div>
      </div>
    </details>

    <details class="card card-accordion info-card-accordion" data-details-key="budget-daily-summary" aria-label="일자별 지출 요약">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">📅 일자별 지출</div>
          <div class="info-card-summary-sub">${escapeHtml(`${summary.days.length}일 일정별 실제 지출 및 예상 비교`)}</div>
        </div>
        <div class="info-card-summary-right">
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <div class="list-stack">${dayRows}</div>
      </div>
    </details>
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

function formatAttachmentByteSize(bytes) {
  const n = Number(bytes || 0);
  if (!Number.isFinite(n) || n <= 0) return '';
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)}MB`;
  return `${Math.max(1, Math.round(n / 1024))}KB`;
}

function renderOcrParsedPreviewHtml(slot, parsed) {
  if (!parsed || !Array.isArray(parsed.matchedFields) || parsed.matchedFields.length === 0) {
    return '';
  }
  const rows = [];
  if (slot === 'flight') {
    if (parsed.depAirport || parsed.arrAirport) {
      rows.push({
        label: '출도착 공항·목적지',
        value: `${parsed.depAirport || '?'} → ${parsed.arrAirport || '?'}${parsed.arrCity ? ` (${parsed.arrCity})` : ''}`,
      });
    }
    if (parsed.airline) rows.push({ label: '항공사', value: parsed.airline });
    if (parsed.outboundFlightNo || parsed.inboundFlightNo) {
      rows.push({
        label: '편명',
        value: [parsed.outboundFlightNo, parsed.inboundFlightNo].filter(Boolean).join(' / '),
      });
    }
    if (parsed.outboundDepTime || parsed.outboundArrTime || parsed.inboundDepTime || parsed.inboundArrTime) {
      rows.push({
        label: '출도착 시각',
        value: [
          parsed.outboundDepTime || parsed.outboundArrTime ? `출국 ${parsed.outboundDepTime || '?'}→${parsed.outboundArrTime || '?'}` : '',
          parsed.inboundDepTime || parsed.inboundArrTime ? `귀국 ${parsed.inboundDepTime || '?'}→${parsed.inboundArrTime || '?'}` : '',
        ]
          .filter(Boolean)
          .join(' · '),
      });
    }
    if (Array.isArray(parsed.passengers) && parsed.passengers.length > 1) {
      rows.push({
        label: `동행인 전원 (${parsed.passengers.length}명)`,
        value: parsed.passengers
          .map((p, idx) => `${idx + 1}. ${p.passengerName || '탑승객'}${p.ticketNo ? ` (${p.ticketNo})` : ''}`)
          .join(', '),
      });
    } else {
      if (parsed.passengerName) rows.push({ label: '대표 탑승객 영문명', value: parsed.passengerName });
      if (parsed.ticketNo) rows.push({ label: '항공권 번호', value: parsed.ticketNo });
    }
    if (parsed.agencyRef) rows.push({ label: '대행사 예약번호', value: parsed.agencyRef });
    if (parsed.airlineRef) rows.push({ label: '항공사 예약번호', value: parsed.airlineRef });
    if (Number(parsed.flightCostKrw) > 0) rows.push({ label: '항공권 결제 금액', value: formatKrw(parsed.flightCostKrw) });
    if (parsed.startDate) rows.push({ label: '출국일(자동 기간 연동)', value: parsed.startDate });
    if (parsed.endDate) rows.push({ label: '귀국일(자동 기간 연동)', value: parsed.endDate });
  } else if (slot === 'accommodation') {
    if (parsed.name) rows.push({ label: '숙소명', value: parsed.name });
    if (parsed.area) rows.push({ label: '권역 / 역', value: parsed.area });
    if (parsed.address) rows.push({ label: '숙소 주소', value: parsed.address });
    if (parsed.checkIn) rows.push({ label: '체크인', value: parsed.checkIn });
    if (parsed.checkOut) rows.push({ label: '체크아웃', value: parsed.checkOut });
    if (Number(parsed.nightlyCost) > 0) {
      rows.push({
        label: '1박 숙소 비용',
        value: parsed.nightlyCostCurrency === 'JPY' ? formatJpy(parsed.nightlyCost) : formatKrw(parsed.nightlyCost),
      });
    }
    if (Number(parsed.totalCost) > 0) {
      const totalCur = parsed.totalCostCurrency || parsed.nightlyCostCurrency;
      rows.push({
        label: parsed.nights ? `총 숙박비 (${parsed.nights}박)` : '총 숙박비',
        value: totalCur === 'JPY' ? formatJpy(parsed.totalCost) : formatKrw(parsed.totalCost),
      });
    }
    if (parsed.startDate) rows.push({ label: '연동 여행 시작일', value: parsed.startDate });
    if (parsed.endDate) rows.push({ label: '연동 여행 종료일', value: parsed.endDate });
    if (parsed.memo) rows.push({ label: '숙소 메모', value: parsed.memo });
  } else {
    if (parsed.name) rows.push({ label: '클리닉명', value: parsed.name });
    if (parsed.area) rows.push({ label: '권역 / 출구', value: parsed.area });
    if (parsed.visitTime) rows.push({ label: '예약 날짜·시간', value: parsed.visitTime });
    if (parsed.visitDate) rows.push({ label: '예약일', value: parsed.visitDate });
    if (parsed.address) rows.push({ label: '병원 주소', value: parsed.address });
    if (Number(parsed.estimatedJpy) > 0) rows.push({ label: '예상 진료 총액', value: formatJpy(parsed.estimatedJpy) });
    if (parsed.memo) rows.push({ label: '준비 메모', value: parsed.memo });
  }
  if (rows.length === 0) return '';
  const listHtml = rows
    .map((row) => `<li><strong>${escapeHtml(row.label)}:</strong> ${escapeHtml(row.value)}</li>`)
    .join('');

  return `
    <div class="attachment-ocr-preview">
      <div class="small"><strong>✨ 추출된 예약 정보 (${rows.length}건)</strong> · 비어 있는 항목은 기존 입력을 유지합니다.</div>
      <ul class="attachment-ocr-field-list">${listHtml}</ul>
      <div class="attachment-actions-row">
        <button type="button" class="btn btn-sm btn-matcha" data-action="apply-ocr-parsed" data-slot="${escapeHtml(slot)}">✓ 추출 항목 자동 입력 적용</button>
        <button type="button" class="btn btn-sm btn-ghost" data-action="dismiss-ocr-preview" data-slot="${escapeHtml(slot)}">닫기</button>
      </div>
    </div>
  `;
}

function renderBookingAttachmentPanel(slot) {
  const isFlight = slot === 'flight';
  const isAccommodation = slot === 'accommodation';
  const ocr = ocrUiState[slot] || { status: 'idle', progress: 0, message: '', parsed: null };
  const inputId = `attachment-input-${slot}`;
  const titleText = isFlight
    ? '📷 항공권 · e-티켓 이미지'
    : isAccommodation
      ? '📷 숙소 예약 확인서 이미지'
      : '📷 병원 예약 확인서 이미지';
  const pastePlaceholder = isFlight
    ? '예: ICN → KIX, 진에어 LJ0367/LJ0330, 출국 2026-12-08 14:50→16:35, 귀국 2026-12-10 14:50→16:50, 탑승객 HONG/GILDONG, KIM/MINSU, 예약번호 MRT20261208'
    : isAccommodation
      ? '예: 숙소명 미마루 오사카 난바, 주소 3-6-15 Nambanaka Naniwa-ku Osaka, 체크인 2026-12-08 16:00, 체크아웃 2026-12-10 10:00'
      : '예: 신사이바시 슬림클리닉, 예약일시 2026-12-09 13:00, 예상비용 ¥45,000, 준비물 여권·보냉백';

  let thumbHtml = '';
  let headerActionHtml = '';
  let countBadgeHtml = '';

  if (isFlight) {
    const flightList = getFlightAttachments(state);
    countBadgeHtml = `<span class="badge ${flightList.length > 0 ? 'badge-accent' : ''}" style="margin-left:4px;">${flightList.length}/${MAX_FLIGHT_ATTACHMENTS}장</span>`;
    headerActionHtml = `
      <div class="input-row" style="gap:6px;flex-wrap:wrap;">
        <input type="file" id="${escapeHtml(inputId)}" class="sr-only-file" multiple accept="image/*" data-attachment-input="flight" data-attachment-mode="add" />
        <label for="${escapeHtml(inputId)}" class="btn btn-sm btn-primary" style="cursor:pointer;">📷 여러 장 추가 · 동시 인식</label>
        ${
          flightList.length >= 2
            ? `<button type="button" class="btn btn-sm btn-soft" data-action="run-all-flight-ocr" ${ocr.status === 'running' ? 'disabled' : ''}>${ocr.status === 'running' ? '⏳ 동시 인식 중...' : `✨ 전체 동시 인식 (${flightList.length}장)`}</button>`
            : ''
        }
      </div>
    `;
    thumbHtml =
      flightList.length > 0
        ? `
          <div class="flight-attachment-grid">
            ${flightList
              .map((item, idx) => {
                const itemPreviewUrl =
                  flightAttachmentPreviewUrls.get(item.id) ||
                  (idx === 0 ? attachmentPreviewUrls.flight : '') ||
                  item.dataUrl ||
                  '';
                const itemMetaDetails = [
                  item.width && item.height ? `${item.width}×${item.height}` : '',
                  formatAttachmentByteSize(item.sizeBytes),
                ]
                  .filter(Boolean)
                  .join(' · ');
                const replaceInputId = `attachment-replace-flight-${escapeHtml(item.id)}`;
                return `
                  <div class="flight-attachment-card" data-flight-attachment-id="${escapeHtml(item.id)}">
                    <div class="attachment-thumb-row">
                      <button type="button" class="attachment-thumb-btn" data-action="open-image-viewer" data-slot="flight" data-attachment-id="${escapeHtml(item.id)}" aria-label="${escapeHtml(item.fileName || '항공권')} 크게 보기">
                        ${
                          itemPreviewUrl
                            ? `<img class="attachment-thumb-img" src="${escapeHtml(itemPreviewUrl)}" alt="${escapeHtml(item.fileName || `항공권 ${idx + 1}`)}" />`
                            : '<span class="badge">🖼️ 저장됨</span>'
                        }
                      </button>
                      <div class="attachment-thumb-meta">
                        <div class="input-row" style="gap:6px;align-items:center;">
                          <span class="badge badge-accent">#${idx + 1}</span>
                          <strong class="small" style="word-break:break-all;">${escapeHtml(item.fileName || `항공권-${idx + 1}.jpg`)}</strong>
                        </div>
                        <span class="small muted">${escapeHtml(itemMetaDetails || '이 기기 브라우저 보관')}</span>
                        <div class="attachment-actions-row">
                          <button type="button" class="btn btn-sm btn-soft" data-action="open-image-viewer" data-slot="flight" data-attachment-id="${escapeHtml(item.id)}">🔍 확대 보기</button>
                          <label for="${replaceInputId}" class="btn btn-sm btn-ghost" style="cursor:pointer;">📷 변경</label>
                          <input type="file" id="${replaceInputId}" class="sr-only-file" accept="image/*" data-attachment-input="flight" data-attachment-mode="replace" data-attachment-id="${escapeHtml(item.id)}" />
                          <button type="button" class="btn btn-sm btn-primary" data-action="run-booking-ocr" data-slot="flight" data-attachment-id="${escapeHtml(item.id)}" ${ocr.status === 'running' ? 'disabled' : ''}>✨ 자동 인식</button>
                          <button type="button" class="btn btn-sm btn-ghost" data-action="remove-booking-attachment" data-slot="flight" data-attachment-id="${escapeHtml(item.id)}">🗑️ 삭제</button>
                        </div>
                      </div>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        `
        : `
          <div class="empty-state-box is-compact">
            <div class="small muted">아직 첨부된 항공권이 없습니다. 여러 장을 한 번에 추가하면 장별로 확대·변경·삭제하거나 일괄 자동 인식할 수 있습니다.</div>
            <div class="empty-state-actions">
              <label for="${escapeHtml(inputId)}" class="btn btn-sm btn-primary" style="cursor:pointer;">➕ 항공권 이미지 추가</label>
              <button type="button" class="btn btn-sm btn-soft" data-action="open-paste-parse" data-slot="flight">📋 문자·메일 붙여넣기</button>
            </div>
          </div>
        `;
  } else {
    const meta = state?.bookingAttachments?.[slot] || null;
    const previewUrl = attachmentPreviewUrls[slot] || meta?.dataUrl || '';
    const metaDetails = meta
      ? [
          meta.width && meta.height ? `${meta.width}×${meta.height}` : '',
          formatAttachmentByteSize(meta.sizeBytes),
        ]
          .filter(Boolean)
          .join(' · ')
      : '';
    headerActionHtml = `
      <div>
        <input type="file" id="${escapeHtml(inputId)}" class="sr-only-file" accept="image/*" data-attachment-input="${escapeHtml(slot)}" />
        <label for="${escapeHtml(inputId)}" class="btn btn-sm btn-soft">${meta ? '📷 이미지 변경' : '📷 이미지 첨부'}</label>
      </div>
    `;
    thumbHtml = meta
      ? `
        <div class="attachment-thumb-row">
          <button type="button" class="attachment-thumb-btn" data-action="open-image-viewer" data-slot="${escapeHtml(slot)}" aria-label="${escapeHtml(titleText)} 크게 보기">
            ${
              previewUrl
                ? `<img class="attachment-thumb-img" src="${escapeHtml(previewUrl)}" alt="${escapeHtml(meta.fileName || '예약 확인서')}" />`
                : '<span class="badge">🖼️ 저장됨</span>'
            }
          </button>
          <div class="attachment-thumb-meta">
            <strong class="small" style="word-break:break-all;">${escapeHtml(meta.fileName || '예약 확인서.jpg')}</strong>
            <span class="small muted">${escapeHtml(metaDetails || '이 기기 브라우저 보관')}</span>
            <div class="attachment-actions-row">
              <button type="button" class="btn btn-sm btn-soft" data-action="open-image-viewer" data-slot="${escapeHtml(slot)}">🔍 확대 보기</button>
              <button type="button" class="btn btn-sm btn-primary" data-action="run-booking-ocr" data-slot="${escapeHtml(slot)}" ${ocr.status === 'running' ? 'disabled' : ''}>
                ${ocr.status === 'running' ? '⏳ 인식 중...' : '✨ 이미지 자동 인식'}
              </button>
              <button type="button" class="btn btn-sm btn-ghost" data-action="remove-booking-attachment" data-slot="${escapeHtml(slot)}">🗑️ 삭제</button>
            </div>
          </div>
        </div>
      `
      : `
        <div class="empty-state-box is-compact">
          <div class="small muted">아직 첨부된 예약 확인서가 없습니다. 이미지를 올리거나 예약 문자·메일을 붙여넣으면 항목을 자동으로 채워 줍니다.</div>
          <div class="empty-state-actions">
            <label for="${escapeHtml(inputId)}" class="btn btn-sm btn-primary" style="cursor:pointer;">📷 확인서 이미지 첨부</label>
            <button type="button" class="btn btn-sm btn-soft" data-action="open-paste-parse" data-slot="${escapeHtml(slot)}">📋 문자·메일 붙여넣기</button>
          </div>
        </div>
      `;
  }

  const ocrStatusClass =
    ocr.status === 'running'
      ? 'is-loading'
      : ocr.status === 'error'
        ? 'is-error'
        : ocr.status === 'done'
          ? 'is-ready'
          : '';
  const statusHtml =
    ocr.status !== 'idle' && ocr.message
      ? `
        <div class="async-status-bar ${ocrStatusClass}" data-ocr-status="${escapeHtml(slot)}" role="${ocr.status === 'error' ? 'alert' : 'status'}" aria-live="${ocr.status === 'error' ? 'assertive' : 'polite'}" aria-atomic="true">
          <span>${escapeHtml(ocr.message)}</span>
          ${
            ocr.status === 'error'
              ? `
                <div class="input-row">
                  <button type="button" class="btn btn-sm btn-soft" data-action="${isFlight ? 'run-all-flight-ocr' : 'run-booking-ocr'}" data-slot="${escapeHtml(slot)}">↻ 다시 인식</button>
                  <button type="button" class="btn btn-sm btn-ghost" data-action="open-paste-parse" data-slot="${escapeHtml(slot)}">📋 텍스트로 대신 추출</button>
                </div>
              `
              : ''
          }
        </div>
      `
      : `<div class="async-status-bar hidden" data-ocr-status="${escapeHtml(slot)}" role="status" aria-live="polite" aria-atomic="true"></div>`;

  return `
    <div class="booking-attachment-panel" data-attachment-slot="${escapeHtml(slot)}">
      <div class="attachment-header-row">
        <div>
          <strong class="small">${escapeHtml(titleText)}</strong>
          <span class="badge badge-matcha" style="margin-left:4px;">동행자 공유 보관</span>
          ${countBadgeHtml}
        </div>
        ${headerActionHtml}
      </div>
      ${thumbHtml}
      ${statusHtml}
      ${renderOcrParsedPreviewHtml(slot, ocr.parsed)}
      <details class="inline-details" data-details-key="paste-parse-${escapeHtml(slot)}">
        <summary class="inline-details-summary">📋 예약 문자·메일 붙여넣기 자동추출 (오프라인 가능)</summary>
        <div class="inline-details-body">
          <form class="list-stack" data-form="paste-booking-parse" data-slot="${escapeHtml(slot)}" style="margin-top:8px;">
            ${renderFormDraftNoticeHtml(`paste-booking-parse:${slot}`)}
            <textarea name="rawText" class="textarea" rows="3" placeholder="${escapeHtml(pastePlaceholder)}"></textarea>
            <div style="display:flex;justify-content:flex-end;">
              <button type="submit" class="btn btn-sm btn-soft">✨ 텍스트에서 예약정보 추출</button>
            </div>
          </form>
        </div>
      </details>
    </div>
  `;
}

function renderFlightTab() {
  const activeData = getActiveTripData();
  const flights = activeData?.flights || TRIP_DATA.flights;
  const dest = activeData?.destination || resolveTripDestination(state);
  const fb = state?.flightBooking || {};
  const tickets = Array.isArray(state?.flightTickets) ? state.flightTickets : [];
  const secrets = state.bookingSecrets;
  const hints = flights.sensitiveHints;
  const displaySecret = (raw, hint) => (state.showSensitive ? raw || `${hint} (미입력)` : maskSensitiveValue(raw, hint));
  const displayTicketVal = (raw, fallback = '미입력') =>
    state.showSensitive ? raw || fallback : raw ? maskSensitiveValue(raw, fallback) : fallback;

  const renderAirportSelectOptions = (countryFilter, selectedCode) =>
    Object.values(AIRPORT_CITY_MAP)
      .filter((a) => a.country === countryFilter)
      .map(
        (a) =>
          `<option value="${escapeHtml(a.code)}" ${selectedCode === a.code ? 'selected' : ''}>${escapeHtml(a.cityLabel)} (${escapeHtml(a.code)} · ${escapeHtml(a.name)})</option>`,
      )
      .join('');

  const acc = state.accommodation || {};
  const accConfigured = hasConfiguredAccommodation(state);
  const accMapQuery = getAccommodationMapQuery(acc);
  const accMapUrl = accMapQuery ? buildGoogleMapsUrl(accMapQuery) : '';

  const clinic = state.clinicBooking || {};
  const clinicConfigured = hasConfiguredClinic(state);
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
          <a class="btn btn-sm btn-ghost" href="${escapeHtml(buildGoogleMapsUrl(rec.mapQuery))}" ${renderMapLinkAttributes({ name: rec.name, address: rec.address || '', mapQuery: rec.mapQuery, area: rec.area })} target="_blank" rel="noopener noreferrer">📍 지도</a>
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
          <a class="btn btn-sm btn-ghost" href="${escapeHtml(buildGoogleMapsUrl(rec.mapQuery))}" ${renderMapLinkAttributes({ name: rec.name, address: rec.address || '', mapQuery: rec.mapQuery, area: rec.area })} target="_blank" rel="noopener noreferrer">📍 구글맵 검색</a>
        </div>
      </div>
    `,
    )
    .join('');

  const noticeList = (TRIP_DATA.clinicNotice || []).map((line) => `<li>${escapeHtml(line)}</li>`).join('');
  const clinicProgress = computeClinicChecklistProgress(TRIP_DATA, state);
  const checkedSet = new Set(state.checkedItems || []);
  const clinicChecklistHtml = clinicConfigured && clinicProgress.total
    ? `
      <div class="clinic-checklist-box" data-section-key="clinic-checklist">
        <div class="input-row" style="justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
          <strong class="small">🩺 병원·처방 3단계 체크리스트 (준비·냉장·귀국)</strong>
          <div class="input-row" style="gap:4px;flex-wrap:wrap;">
            <span class="badge checklist-scope-badge is-shared">🤝 동행 방 공유</span>
            <span class="badge badge-clinic">${clinicProgress.completed}/${clinicProgress.total} (${clinicProgress.percent}%)</span>
          </div>
        </div>
        <div class="progress-track" style="margin-bottom:10px;">
          <div class="progress-fill clinic" style="${renderProgressFillStyle(clinicProgress.percent)}"></div>
        </div>
        <div class="list-stack">
          ${clinicProgress.stages
            .map((group, idx) => {
              const stageGroupId = `clinic-stage-${idx}`;
              const stagePart = partitionChecklistItemsByStatus(group.items, state.checkedItems);
              const isStageExpanded = expandedCompletedChecklists.has(stageGroupId);
              const renderStageBtn = (item) => {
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
              };
              const activeHtml =
                stagePart.activeCount > 0
                  ? stagePart.activeItems.map(renderStageBtn).join('')
                  : '<p class="small muted" style="margin:2px 0;">✅ 이 단계 항목을 모두 완료했습니다.</p>';
              const completedToggleHtml =
                stagePart.completedCount > 0
                  ? `
                    <div class="completed-collapse-bar is-compact">
                      <span class="small">✅ 완료 ${stagePart.completedCount}건</span>
                      <button type="button" class="btn btn-sm btn-ghost" data-action="toggle-completed-checklist" data-group-id="${escapeHtml(stageGroupId)}" aria-expanded="${String(isStageExpanded)}">
                        ${isStageExpanded ? '▲ 접기' : '▼ 펼쳐보기'}
                      </button>
                    </div>
                    ${isStageExpanded ? `<div class="completed-collapse-list">${stagePart.completedItems.map(renderStageBtn).join('')}</div>` : ''}
                  `
                  : '';
              return `
                <div class="clinic-stage-group">
                  <div class="clinic-stage-title">
                    <span>${escapeHtml(group.stage)}</span>
                    <span class="small muted">${group.completed}/${group.total}</span>
                  </div>
                  <div class="list-stack">
                    ${activeHtml}
                    ${completedToggleHtml}
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `
    : '';

function renderTransitPassComparisonCard(tripData, currentState) {
  const comp = computeTransitPassComparison(tripData, currentState);
  const { travelerCount, airport, city, combined } = comp;
  const airportBestTag =
    airport.expressSavingsTotalJpy > 0
      ? `공항급행 시 ${travelerCount}인 ${formatJpy(airport.expressSavingsTotalJpy)} (${formatKrw(airport.expressSavingsTotalKrw)}) 절약`
      : '구간 변동 없음';

  const dayRowsHtml = city.days
    .map((d) => {
      const dayTypeLabel = d.isWeekend ? '주말/공휴일' : '평일';
      const badgeHtml = d.recommendPass
        ? `<span class="badge badge-matcha">1일권 추천 (1인 -${formatJpy(d.savingsPerPersonJpy)} · ${travelerCount}인 -${formatJpy(d.savingsTotalJpy)})</span>`
        : d.icocaPerPersonJpy > 0
          ? `<span class="badge">ICOCA 유리 (${formatJpy(d.icocaPerPersonJpy)} ≤ ${formatJpy(d.passPricePerPersonJpy)})</span>`
          : '<span class="badge">지하철 0회 · ICOCA 유리</span>';

      return `
        <div class="transit-day-row ${d.recommendPass ? 'is-pass-best' : ''}">
          <div>
            <strong>${escapeHtml(d.shortLabel)} (${escapeHtml(d.dateLabel)})</strong>
            <div class="small muted">지하철 ${d.subwayRideCount}회 · ICOCA 1인 ${formatJpy(d.icocaPerPersonJpy)} (${travelerCount}인 ${formatJpy(d.icocaTotalJpy)}) vs ${dayTypeLabel} 패스 1인 ${formatJpy(d.passPricePerPersonJpy)}</div>
          </div>
          ${badgeHtml}
        </div>
      `;
    })
    .join('');

  return `
    <details class="card card-accordion info-card-accordion transit-pass-card" data-details-key="flight-section-transit" aria-label="공항 및 시내 교통 패스 비교 계산기">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">🚆 교통 패스 비교</div>
          <div class="info-card-summary-sub">${escapeHtml(
            `최적안 1인 ${formatJpy(combined.bestValuePerPersonJpy)} · ${travelerCount}인 ${formatJpy(combined.bestValueTotalJpy)} (${formatKrw(combined.bestValueTotalKrw)})`,
          )}</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge ${city.recommendationType === 'hybrid-pass' ? 'badge-matcha' : 'badge-accent'}">${escapeHtml(city.recommendationLabel)}</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <p class="small muted" style="margin:0 0 10px;">현재 일정(건너뛴 스팟·교통수단 선택)에 맞춰 라피트/급행과 ICOCA/메트로 1일권을 실시간 비교합니다.</p>

        <div class="transit-compare-grid">
          <div class="transit-compare-box">
            <div class="input-row" style="justify-content:space-between;">
              <strong>✈️ 공항 철도 (간사이 T1 ↔ 난바 · ${airport.legCount}구간)</strong>
              <span class="badge badge-accent">${escapeHtml(airportBestTag)}</span>
            </div>
            <div class="transit-compare-row">
              <span>난카이 라피트</span>
              <strong>1인 ${formatJpy(airport.rapitPerPersonJpy)} · ${travelerCount}인 ${formatJpy(airport.rapitTotalJpy)} (${formatKrw(airport.rapitTotalKrw)})</strong>
            </div>
            <div class="transit-compare-row">
              <span>난카이 공항급행</span>
              <strong>1인 ${formatJpy(airport.expressPerPersonJpy)} · ${travelerCount}인 ${formatJpy(airport.expressTotalJpy)} (${formatKrw(airport.expressTotalKrw)})</strong>
            </div>
            <div class="transit-compare-row">
              <span class="muted">현재 일정 선택 합계</span>
              <strong>1인 ${formatJpy(airport.currentSelectedPerPersonJpy)} · ${travelerCount}인 ${formatJpy(airport.currentSelectedTotalJpy)} (${formatKrw(airport.currentSelectedTotalKrw)})</strong>
            </div>
          </div>

          <div class="transit-compare-box ${city.savingsTotalJpy > 0 ? 'is-recommended' : ''}">
            <div class="input-row" style="justify-content:space-between;">
              <strong>🚇 오사카 시내 지하철 (ICOCA vs 메트로 1일권)</strong>
              ${
                city.savingsTotalJpy > 0
                  ? `<span class="badge badge-matcha">${travelerCount}인 ${formatJpy(city.savingsTotalJpy)} (${formatKrw(city.savingsTotalKrw)}) 절약</span>`
                  : '<span class="badge">추가 절약 없음</span>'
              }
            </div>
            <div class="transit-compare-row">
              <span>전 일차 ICOCA 개별 결제</span>
              <strong>1인 ${formatJpy(city.icocaPerPersonJpy)} · ${travelerCount}인 ${formatJpy(city.icocaTotalJpy)} (${formatKrw(city.icocaTotalKrw)})</strong>
            </div>
            <div class="transit-compare-row">
              <span>일차별 최적 패스 조합</span>
              <strong>1인 ${formatJpy(city.optimalPerPersonJpy)} · ${travelerCount}인 ${formatJpy(city.optimalTotalJpy)} (${formatKrw(city.optimalTotalKrw)})</strong>
            </div>
            <div class="transit-compare-row">
              <span class="muted">전 일차 1일권 구매 시</span>
              <span class="muted">1인 ${formatJpy(city.allDaysPassPerPersonJpy)} · ${travelerCount}인 ${formatJpy(city.allDaysPassTotalJpy)}</span>
            </div>
          </div>
        </div>

        <details class="inline-details" data-details-key="flight-transit-days">
          <summary class="inline-details-summary">📅 일차별 지하철 상세 비교 보기</summary>
          <div class="inline-details-body">
            <div class="transit-day-list">${dayRowsHtml}</div>
          </div>
        </details>

        <div class="transit-total-banner">
          <div class="transit-compare-row">
            <span>라피트 + ICOCA 기준 총액</span>
            <strong>1인 ${formatJpy(combined.rapitPlusIcocaPerPersonJpy)} · ${travelerCount}인 ${formatJpy(combined.rapitPlusIcocaTotalJpy)} (${formatKrw(combined.rapitPlusIcocaTotalKrw)})</strong>
          </div>
          <div class="transit-compare-row">
            <span>최적 절약안 (공항급행 + 최적패스)</span>
            <strong>1인 ${formatJpy(combined.bestValuePerPersonJpy)} · ${travelerCount}인 ${formatJpy(combined.bestValueTotalJpy)} (${formatKrw(combined.bestValueTotalKrw)})</strong>
          </div>
          <div class="small muted">최대 ${travelerCount}인 ${formatJpy(combined.maxSavingsTotalJpy)} (${formatKrw(combined.maxSavingsTotalKrw)}) 절감 가능 · 현재 공항 선택 기준 시내 최적 합계 ${formatJpy(combined.currentPlusOptimalTotalJpy)} (${formatKrw(combined.currentPlusOptimalTotalKrw)})</div>
        </div>
      </div>
    </details>
  `;
}

function renderFlightTrainTimetableCard(tripData) {
  const rawTimetables = Array.isArray(tripData?.trainTimetables) ? tripData.trainTimetables : [];
  const computedTimetables = rawTimetables.map((t) => getNextTrainDepartures(t, getCurrentLocalMinutes(), 3));
  const rowsHtml = renderTrainTimetableRowsHtml(computedTimetables);
  if (!rowsHtml) return '';

  return `
    <details class="card card-accordion info-card-accordion train-timetable-card" data-details-key="flight-section-timetable" aria-label="난카이·JR·메트로 열차 시간표">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">🕒 난카이·JR·메트로 열차 시간표</div>
          <div class="info-card-summary-sub">공항철도(라피트·급행·하루카)·오사카 메트로 다음 출발편</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge">${computedTimetables.length}개 노선</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <div class="train-timetable-list">${rowsHtml}</div>
      </div>
    </details>
  `;
}

  const destSourceLabel =
    dest.source === 'flight'
      ? '항공 도착 공항 기준 자동 인식'
      : dest.source === 'accommodation'
        ? '숙소 주소 기준 자동 인식'
        : '기본 오사카 코스';
  const flightTicketsHtml =
    tickets.length > 0
      ? `
        <div class="flight-ticket-list" data-section-key="flight-tickets">
          ${tickets
            .map(
              (t, idx) => `
                <div class="flight-ticket-card" data-ticket-id="${escapeHtml(t.id)}">
                  <div class="input-row" style="justify-content:space-between;align-items:center;">
                    <div class="input-row" style="gap:6px;align-items:center;">
                      <span class="badge ${idx === 0 ? 'badge-accent' : 'badge-matcha'}">${idx + 1}번 탑승객</span>
                      <strong>${escapeHtml(displayTicketVal(t.passengerName, '영문명 미입력'))}</strong>
                    </div>
                    <button type="button" class="btn btn-sm btn-ghost" data-action="remove-flight-ticket" data-ticket-id="${escapeHtml(t.id)}" aria-label="${escapeHtml(t.passengerName || `탑승객 ${idx + 1}`)} 삭제">🗑️</button>
                  </div>
                  <div class="flight-ticket-meta small muted">
                    <span>대행사 예약: <strong>${escapeHtml(displayTicketVal(t.agencyRef))}</strong></span>
                    <span>항공권 번호: <strong>${escapeHtml(displayTicketVal(t.ticketNo))}</strong></span>
                    <span>항공사 PNR: <strong>${escapeHtml(displayTicketVal(t.airlineRef))}</strong></span>
                    ${t.seatNo ? `<span>좌석: <strong>${escapeHtml(t.seatNo)}</strong></span>` : ''}
                  </div>
                </div>
              `,
            )
            .join('')}
        </div>
      `
      : '<p class="small muted" style="margin:6px 0;">동행인 전원의 영문명·예약번호·항공권 번호를 아래 폼이나 항공권 이미지 OCR로 한꺼번에 추가할 수 있습니다.</p>';

  const flightConfigured = hasConfiguredFlightBooking(state);
  const accConfiguredForDest = hasConfiguredAccommodation(state);
  const hasDestinationInput = flightConfigured || accConfiguredForDest;
  const travelerCount = Math.max(1, Number(state.settings?.travelerCount || 3));
  const flightCostKrw = Number(state.settings?.flightCostKrw || 0);
  const flightCostConfigured = flightCostKrw > 0;
  const flightAttachCount = getFlightAttachments(state).length;
  const hasSecretInfo = Boolean(
    secrets.passengerName ||
      secrets.agencyRef ||
      secrets.ticketNo ||
      secrets.airlineRef ||
      tickets.length > 0 ||
      flightAttachCount > 0,
  );
  const isFlightEditing = isInfoSectionEditing('flight-booking', ['flight-booking-edit']);
  const flightOverviewOpen = isFlightEditing;
  const isFlightCostEditing = isInfoSectionEditing('flight-cost', ['flight-cost']);
  const flightCostOpen = isFlightCostEditing;
  const flightOcrActive = ocrUiState.flight?.status === 'running' || Boolean(ocrUiState.flight?.parsed);
  const secretsOpen =
    showSecretEditForm ||
    flightOcrActive ||
    hasAnyBookingFormDraft(['booking-secrets', 'add-flight-ticket', 'paste-booking-parse:flight']);
  const isAccEditing = isInfoSectionEditing('accommodation', ['accommodation']);
  const accOcrActive = ocrUiState.accommodation?.status === 'running' || Boolean(ocrUiState.accommodation?.parsed);
  const accOpen =
    isAccEditing || accOcrActive || hasAnyBookingFormDraft(['paste-booking-parse:accommodation']);
  const isClinicEditing = isInfoSectionEditing('clinic-booking', ['clinic-booking']);
  const clinicOcrActive = ocrUiState.clinic?.status === 'running' || Boolean(ocrUiState.clinic?.parsed);
  const clinicOpen =
    isClinicEditing || clinicOcrActive || hasAnyBookingFormDraft(['paste-booking-parse:clinic']);

  const hasAnyFlightInfo =
    flightConfigured ||
    tickets.length > 0 ||
    Boolean(secrets.passengerName || secrets.agencyRef || secrets.ticketNo || secrets.airlineRef) ||
    flightAttachCount > 0 ||
    flightCostConfigured;

  const flightSummaryTitle = flightConfigured
    ? `✈️ ${fb.airline || dest.cityLabel} (${flights.outbound.depCode}↔${flights.outbound.arrCode})`
    : '✈️ 항공편 정보';
  const flightSummarySub = flightConfigured
    ? `출국 ${flights.outbound.date} ${flights.outbound.depTime}→${flights.outbound.arrTime} · 귀국 ${flights.inbound.date} ${flights.inbound.depTime}→${flights.inbound.arrTime}`
    : '항공편·출도착 공항·시각을 입력하면 3일 동선이 자동 구성됩니다.';
  const secretSummaryParts = [];
  if (secrets.passengerName || secrets.agencyRef || secrets.ticketNo || secrets.airlineRef) {
    secretSummaryParts.push(`대표 ${displaySecret(secrets.passengerName, hints.passengerName)}`);
  }
  if (tickets.length > 0) secretSummaryParts.push(`동행인 ${tickets.length}명`);
  if (flightAttachCount > 0) secretSummaryParts.push(`첨부 ${flightAttachCount}장`);
  const secretSummarySub =
    secretSummaryParts.length > 0
      ? secretSummaryParts.join(' · ')
      : '예약번호·동행인 항공권·e-티켓 이미지를 입력해 함께 공유하세요.';
  const accNights = computeAccommodationNights(state, activeData);
  const accNightly = Number(acc.nightlyCost || 0);
  const accNightlyCurrency = acc.nightlyCostCurrency === 'JPY' ? 'JPY' : 'KRW';
  const accCostPart =
    accNightly > 0
      ? `1박 ${accNightlyCurrency === 'JPY' ? formatJpy(accNightly) : formatKrw(accNightly)} × ${accNights}박`
      : '';
  const accSummarySub = accConfigured
    ? [acc.area, acc.checkIn && acc.checkOut ? `${acc.checkIn} ~ ${acc.checkOut}` : acc.checkIn || acc.checkOut, accCostPart]
        .filter(Boolean)
        .join(' · ') || '일정·동선에 자동 반영되었습니다.'
    : '숙소 정보 또는 예약 이미지를 입력하면 Day 1 체크인·동선이 자동 구성됩니다.';
  const clinicSummarySub = clinicConfigured
    ? [
        clinic.visitTime,
        clinic.area,
        Number(clinic.estimatedJpy || 0) > 0 ? formatJpy(clinic.estimatedJpy) : '',
      ]
        .filter(Boolean)
        .join(' · ') || 'Day 2 고정 일정에 자동 반영되었습니다.'
    : '해외 병원·클리닉 일정이 있을 때만 입력하세요 (일반 여행은 건너뛰어도 됩니다).';

  return `
    <details class="card card-accordion info-card-accordion destination-banner" data-details-key="flight-section-overview" aria-label="항공편 정보 및 목적지 연동 상태" ${flightOverviewOpen ? 'open' : ''}>
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">${escapeHtml(flightSummaryTitle)}</div>
          <div class="info-card-summary-sub">${escapeHtml(flightSummarySub)}</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge ${flightConfigured ? (dest.isOsaka ? 'badge-matcha' : 'badge-accent') : 'badge-amber'}">${
            flightConfigured ? '입력됨' : '미입력'
          }</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <div class="input-row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
          <div>
            <strong class="small">${
              hasDestinationInput
                ? `🧭 자동 인식된 여행지: ${escapeHtml(dest.cityLabel)} (${escapeHtml(dest.airportCode)} · ${escapeHtml(dest.zoneLabel)})`
                : '🧭 여행지 미설정 (항공권·숙소 입력 전)'
            }</strong>
            <div class="small muted">${
              hasDestinationInput
                ? `${escapeHtml(destSourceLabel)} · 항공 출도착 시각과 숙소 위치에 맞춰 3일 동선이 자동 구성됩니다.`
                : '항공권 이미지를 여러 장 불러와 동시 인식하거나 아래에서 항공편·숙소를 입력하면 목적지와 3일 동선이 자동으로 생성됩니다.'
            }</div>
          </div>
          <div class="input-row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            ${
              flightConfigured
                ? `<button type="button" class="btn btn-sm ${isFlightEditing ? 'btn-ghost' : 'btn-soft'}" data-action="toggle-info-edit" data-edit-key="flight-booking" data-details-key="flight-section-overview">${isFlightEditing ? '편집 닫기' : '✏️ 수정'}</button>`
                : ''
            }
            ${
              hasAnyFlightInfo
                ? '<button type="button" class="btn btn-sm btn-ghost" data-action="open-reset-modal" data-reset-scope="flight">🗑️ 항공권 지우기</button>'
                : ''
            }
          </div>
        </div>

        ${
          flightConfigured
            ? `
              <div class="list-stack" style="margin-bottom:10px;">
                ${renderFlightCard(flights.outbound)}
                ${renderFlightCard(flights.inbound)}
              </div>
            `
            : `
              <div class="empty-state-box" style="margin-bottom:10px;">
                <strong>✈️ 아직 입력된 항공편이 없습니다</strong>
                <p class="small muted" style="margin:4px 0 0;">아래에서 항공편을 직접 입력하거나 아래 예약 정보 카드에서 항공권 이미지를 여러 장 불러와 자동 인식해 주세요.</p>
              </div>
            `
        }

        <div class="info-edit-panel ${!flightConfigured || isFlightEditing ? '' : 'hidden'}">
          <form class="form-grid" data-form="flight-booking-edit">
            ${renderFormDraftNoticeHtml('flight-booking-edit')}
            <label class="field-label">
              출발 공항 (한국)
              <select name="depAirport" class="select">
                <option value="">선택</option>
                ${renderAirportSelectOptions('KR', fb.depAirport || '')}
              </select>
            </label>
            <label class="field-label">
              도착 공항 (목적지 연동)
              <select name="arrAirport" class="select">
                <option value="">선택</option>
                ${renderAirportSelectOptions('JP', fb.arrAirport || '')}
              </select>
            </label>
            <label class="field-label">
              항공사
              <input type="text" name="airline" class="input" placeholder="예: 진에어, 대한항공" value="${escapeHtml(fb.airline || '')}" />
            </label>
            <label class="field-label">
              가는 편명
              <input type="text" name="outboundFlightNo" class="input" placeholder="예: KE 723" value="${escapeHtml(fb.outboundFlightNo || '')}" />
            </label>
            <label class="field-label">
              오는 편명
              <input type="text" name="inboundFlightNo" class="input" placeholder="예: KE 724" value="${escapeHtml(fb.inboundFlightNo || '')}" />
            </label>
            <label class="field-label">
              출국일 · 출발 / 도착 시각
              <div class="input-row">
                <input type="date" name="outboundDate" class="input" value="${escapeHtml(fb.outboundDate || state.tripPeriod?.startDate || '')}" />
                <input type="time" name="outboundDepTime" class="input" aria-label="가는편 출발 시각" value="${escapeHtml(fb.outboundDepTime || '')}" />
                <input type="time" name="outboundArrTime" class="input" aria-label="가는편 도착 시각" value="${escapeHtml(fb.outboundArrTime || '')}" />
              </div>
            </label>
            <label class="field-label">
              귀국일 · 출발 / 도착 시각
              <div class="input-row">
                <input type="date" name="inboundDate" class="input" value="${escapeHtml(fb.inboundDate || state.tripPeriod?.endDate || '')}" />
                <input type="time" name="inboundDepTime" class="input" aria-label="오는편 출발 시각" value="${escapeHtml(fb.inboundDepTime || '')}" />
                <input type="time" name="inboundArrTime" class="input" aria-label="오는편 도착 시각" value="${escapeHtml(fb.inboundArrTime || '')}" />
              </div>
            </label>
            <div style="display:flex;align-items:flex-end;">
              <button type="submit" class="btn btn-primary" style="width:100%;">항공편 저장 · 일정 연동</button>
            </div>
          </form>
        </div>
      </div>
    </details>

    <details class="card card-accordion info-card-accordion flight-cost-card" data-details-key="flight-section-cost" aria-label="항공권 결제 금액 입력" ${flightCostOpen ? 'open' : ''}>
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">💳 항공권 결제 금액</div>
          <div class="info-card-summary-sub">${
            flightCostConfigured
              ? escapeHtml(`총 ${formatKrw(flightCostKrw)} (1인 ${formatKrw(Math.round(flightCostKrw / travelerCount))}) · 정산 자동 반영`)
              : '총액 또는 1인당 원화로 입력하면 총 지출·더치페이 정산에 자동 반영됩니다.'
          }</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge ${flightCostConfigured ? 'badge-matcha' : 'badge-amber'}">${flightCostConfigured ? '입력됨' : '미입력'}</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        ${
          flightCostConfigured
            ? `
              <div class="info-summary-kv">
                <div><span class="small muted">${travelerCount}인 총 결제금액</span><strong>${formatKrw(flightCostKrw)}</strong></div>
                <div><span class="small muted">1인당 항공권</span><strong>${formatKrw(Math.round(flightCostKrw / travelerCount))}</strong></div>
              </div>
              <div class="input-row" style="justify-content:flex-end;margin-bottom:8px;">
                <button type="button" class="btn btn-sm btn-ghost" data-action="clear-flight-cost">0원으로 비우기</button>
                <button type="button" class="btn btn-sm ${isFlightCostEditing ? 'btn-ghost' : 'btn-soft'}" data-action="toggle-info-edit" data-edit-key="flight-cost" data-details-key="flight-section-cost">
                  ${isFlightCostEditing ? '편집 닫기' : '✏️ 수정'}
                </button>
              </div>
            `
            : ''
        }
        <div class="info-edit-panel ${!flightCostConfigured || isFlightCostEditing ? '' : 'hidden'}">
          <form class="form-grid" data-form="flight-cost">
            ${renderFormDraftNoticeHtml('flight-cost')}
            ${renderFlightCostEditorSection('flight-cost', {
              travelerCount,
              krwPer100: Math.round(Number(state.settings.exchangeRate || 9.2) * 100),
              flightCostKrw,
            })}
            <div class="input-row" style="grid-column:1 / -1;justify-content:flex-end;">
              ${
                flightCostConfigured
                  ? '<button type="button" class="btn btn-sm btn-ghost" data-action="clear-flight-cost">0원으로 비우기</button>'
                  : ''
              }
              <button type="submit" class="btn btn-primary">💾 항공권 금액 저장</button>
            </div>
          </form>
        </div>
      </div>
    </details>

    <details class="card card-accordion info-card-accordion" data-details-key="flight-section-secrets" aria-label="예약번호 및 동행인 항공권" ${secretsOpen ? 'open' : ''}>
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">🎫 예약번호 · 항공권</div>
          <div class="info-card-summary-sub">${escapeHtml(secretSummarySub)}</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge ${hasSecretInfo ? 'badge-matcha' : 'badge-amber'}">${hasSecretInfo ? '입력됨' : '미입력'}</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <div class="input-row" style="justify-content:space-between;margin-bottom:8px;">
          <div>
            <strong class="small">예약 정보 (동행자 공유 · 기본 마스킹)</strong>
            <p class="small muted" style="margin:2px 0 0;">${
              flightConfigured
                ? `${escapeHtml(flights.agency)} · ${escapeHtml(flights.baggage)} · 누구나 입력하면 동행 방과 공유됩니다(보기 토글만 내 폰 전용).`
                : '누구나 항공권 정보를 입력하면 동행 방과 공유됩니다(보기 토글만 내 폰 전용).'
            }</p>
          </div>
          <div class="input-row">
            <button type="button" class="btn btn-sm btn-soft" data-action="toggle-sensitive">
              ${state.showSensitive ? '🙈 숨기기' : '👁️ 보기'}
            </button>
            <button type="button" class="btn btn-sm ${showSecretEditForm ? 'btn-ghost' : 'btn-soft'}" data-action="toggle-secret-edit">
              ${showSecretEditForm ? '편집 닫기' : '✏️ 수정'}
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
            <div class="small muted">${escapeHtml(fb.airline ? `${fb.airline} 예약번호` : '항공사 예약번호')}</div>
            <div class="secret-value">${escapeHtml(displaySecret(secrets.airlineRef, hints.airlineRef))}</div>
          </div>
        </div>

        <div style="margin-top:12px;">
          <div class="input-row" style="justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong class="small">👥 동행인 전원 항공권 (${tickets.length}명)</strong>
            <span class="small muted">모두에게 함께 공유 표시</span>
          </div>
          ${flightTicketsHtml}
          <details class="inline-details" data-details-key="flight-ticket-add" style="margin-top:8px;">
            <summary class="inline-details-summary">➕ 동행인 항공권 개별 추가</summary>
            <div class="inline-details-body">
              <form class="form-grid" data-form="add-flight-ticket" style="margin-top:8px;">
                ${renderFormDraftNoticeHtml('add-flight-ticket')}
                <label class="field-label">
                  탑승객 영문명 (필수)
                  <input type="text" name="passengerName" class="input" placeholder="예: KIM/MINSU" required />
                </label>
                <label class="field-label">
                  대행사 예약번호
                  <input type="text" name="agencyRef" class="input" placeholder="예: MRT20261208" />
                </label>
                <label class="field-label">
                  항공권 번호 (13자리)
                  <input type="text" name="ticketNo" class="input" placeholder="예: 7183000000381" />
                </label>
                <label class="field-label">
                  항공사 예약번호 (PNR)
                  <input type="text" name="airlineRef" class="input" placeholder="예: Q2X9VF" />
                </label>
                <label class="field-label">
                  좌석 / 메모 (선택)
                  <input type="text" name="seatNo" class="input" placeholder="예: 18A" />
                </label>
                <div style="display:flex;align-items:flex-end;">
                  <button type="submit" class="btn btn-matcha" style="width:100%;">+ 동행인 항공권 추가</button>
                </div>
              </form>
            </div>
          </details>
        </div>

        ${
          showSecretEditForm
            ? `
              <form class="form-grid" data-form="booking-secrets" style="margin-top:12px;">
                ${renderFormDraftNoticeHtml('booking-secrets')}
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
                  ${escapeHtml(fb.airline ? `${fb.airline} 예약번호` : '항공사 예약번호')}
                  <input type="text" name="airlineRef" class="input" placeholder="6자리 코드" value="${escapeHtml(secrets.airlineRef)}" />
                </label>
                <div style="display:flex;align-items:flex-end;">
                  <button type="submit" class="btn btn-primary" style="width:100%;">동행자와 저장·공유</button>
                </div>
              </form>
            `
            : ''
        }
        ${renderBookingAttachmentPanel('flight')}
      </div>
    </details>

    <details class="card card-accordion info-card-accordion" data-section-key="accommodation-booking" data-details-key="flight-section-accommodation" aria-label="숙소 예약 정보" ${accOpen ? 'open' : ''}>
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">🏨 ${escapeHtml(accConfigured ? acc.name || '숙소 예약' : '숙소 예약')}</div>
          <div class="info-card-summary-sub">${escapeHtml(accSummarySub)}</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge ${accConfigured ? 'badge-matcha' : 'badge-amber'}">${accConfigured ? '입력됨' : '미입력'}</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        ${renderMagazinePhotoHtml({
          media: resolvePlaceMedia({
            id: 'acc-booking',
            name: acc.name || '숙소',
            area: acc.area || '',
            category: '숙소',
            media: acc.media || null,
          }),
          title: acc.name || '오사카 숙소',
          category: '숙소',
          zone: acc.zone || '',
          area: acc.area || acc.address || '',
          mapQuery: accMapQuery || acc.name || acc.address || '',
          address: acc.address || '',
          variant: 'acc',
          eyebrow: accConfigured ? acc.area || '예약 숙소' : '추천 숙소',
        })}
        <div class="input-row" style="justify-content:space-between;margin-bottom:8px;">
          <div>
            <strong class="small">${escapeHtml(accConfigured ? acc.address || acc.area || acc.name || '숙소 정보' : '숙소 미입력')}</strong>
            <p class="small muted" style="margin:2px 0 0;">${escapeHtml(accSummarySub)}</p>
          </div>
          <div class="input-row">
            <button type="button" class="btn btn-sm btn-soft" data-action="open-nearby-for-accommodation">🍽️ 숙소 근처 맛집·볼거리</button>
            <button type="button" class="btn btn-sm btn-soft" data-action="open-locker-memos">🔐 코인라커 메모</button>
            ${
              accMapUrl
                ? `<a class="btn btn-sm btn-primary" href="${escapeHtml(accMapUrl)}" ${renderMapLinkAttributes({ name: acc.name || '숙소', address: acc.address || '', mapQuery: accMapQuery, area: acc.area || '' })} target="_blank" rel="noopener noreferrer">📍 숙소 구글맵</a>`
                : '<span class="badge badge-amber">숙소 입력 시 일정 연동</span>'
            }
            ${
              accConfigured
                ? `<button type="button" class="btn btn-sm ${isAccEditing ? 'btn-ghost' : 'btn-soft'}" data-action="toggle-info-edit" data-edit-key="accommodation" data-details-key="flight-section-accommodation">${isAccEditing ? '편집 닫기' : '✏️ 수정'}</button>`
                : ''
            }
            ${
              accConfigured || Boolean(state?.bookingAttachments?.accommodation)
                ? '<button type="button" class="btn btn-sm btn-ghost" data-action="open-reset-modal" data-reset-scope="accommodation">🗑️ 숙소 지우기</button>'
                : ''
            }
          </div>
        </div>
        ${acc.memo ? `<p class="small muted memo-multiline" style="margin:4px 0 8px;">💡 ${escapeHtml(acc.memo)}</p>` : ''}
        ${renderBookingAttachmentPanel('accommodation')}

        <div class="info-edit-panel ${!accConfigured || isAccEditing ? '' : 'hidden'}">
          <div class="rec-grid">${recAccCards}</div>
          <form class="form-grid" data-form="accommodation">
            ${renderFormDraftNoticeHtml('accommodation')}
            <label class="field-label">
              숙소명
              <input type="text" name="name" class="input" placeholder="예: 헨나 호텔 오사카 난바 또는 미마루 난바" value="${escapeHtml(acc.name || '')}" />
            </label>
            <label class="field-label">
              권역 / 가까운 역
              <input type="text" name="area" class="input" placeholder="예: 신사이바시 · 아메리카무라" value="${escapeHtml(acc.area || '')}" />
            </label>
            <label class="field-label">
              주소 또는 구글맵 검색어
              <input type="text" name="address" class="input" placeholder="영문/일본어 주소 또는 호텔명" value="${escapeHtml(acc.address || '')}" />
            </label>
            <label class="field-label">
              체크인 가능 시각 (이 시각부터)
              <input type="text" name="checkIn" class="input" placeholder="예: 2026-12-08 16:00" value="${escapeHtml(acc.checkIn || '')}" />
            </label>
            <label class="field-label">
              체크아웃 마감 시각 (이 시각까지)
              <input type="text" name="checkOut" class="input" placeholder="예: 2026-12-10 10:00" value="${escapeHtml(acc.checkOut || '')}" />
            </label>
            <label class="field-label">
              1박 숙소 비용
              <input type="number" name="nightlyCost" class="input" min="0" step="1" placeholder="예: 180000 (원) 또는 20000 (엔)" value="${accNightly > 0 ? accNightly : ''}" />
            </label>
            <label class="field-label">
              비용 통화
              <select name="nightlyCostCurrency" class="select">
                <option value="KRW" ${accNightlyCurrency !== 'JPY' ? 'selected' : ''}>원 (KRW)</option>
                <option value="JPY" ${accNightlyCurrency === 'JPY' ? 'selected' : ''}>엔 (JPY)</option>
              </select>
            </label>
            <div class="small muted" style="grid-column:1 / -1;">💡 1박 비용 입력 시 ${accNights}박 총액이 예산·남은 금액에서 자동 차감됩니다.</div>
            <label class="field-label">
              숙소 메모 (냉장고·보관·비밀번호)
              <textarea name="memo" class="input note-textarea" rows="2" placeholder="냉장고 전원·수하물 보관 등 (Enter 줄넘김 · Ctrl+Enter 저장)">${escapeHtml(acc.memo || '')}</textarea>
            </label>
            <div style="display:flex;align-items:flex-end;">
              <button type="submit" class="btn btn-matcha" style="width:100%;">숙소 저장 및 일정 연동</button>
            </div>
          </form>
        </div>
      </div>
    </details>

    <details class="card card-accordion info-card-accordion" data-section-key="clinic-booking" data-details-key="flight-section-clinic" aria-label="병원 예약 정보" ${clinicOpen ? 'open' : ''}>
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">🏥 ${escapeHtml(clinicConfigured ? clinic.name || '병원 예약' : '병원·클리닉 예약 (선택)')}</div>
          <div class="info-card-summary-sub">${escapeHtml(clinicSummarySub)}</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge ${clinicConfigured ? 'badge-clinic' : ''}">${clinicConfigured ? '입력됨' : '선택'}</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <div class="input-row" style="justify-content:space-between;margin-bottom:8px;">
          <div>
            <strong class="small">${escapeHtml(clinicConfigured ? clinic.address || clinic.area || clinic.name || '병원 정보' : '병원 미입력')}</strong>
            <p class="small muted" style="margin:2px 0 0;">${escapeHtml(clinicSummarySub)}</p>
          </div>
          <div class="input-row">
            ${
              clinicMapUrl
                ? `<a class="btn btn-sm btn-clinic" href="${escapeHtml(clinicMapUrl)}" ${renderMapLinkAttributes({ name: clinic.name || '클리닉', address: clinic.address || '', mapQuery: clinicMapQuery, area: clinic.area || '' })} target="_blank" rel="noopener noreferrer">📍 병원 구글맵</a>`
                : '<span class="badge badge-clinic">병원 입력 시 일정 연동</span>'
            }
            ${
              clinicConfigured
                ? `<button type="button" class="btn btn-sm ${isClinicEditing ? 'btn-ghost' : 'btn-soft'}" data-action="toggle-info-edit" data-edit-key="clinic-booking" data-details-key="flight-section-clinic">${isClinicEditing ? '편집 닫기' : '✏️ 수정'}</button>`
                : ''
            }
            ${
              clinicConfigured || Boolean(state?.bookingAttachments?.clinic)
                ? '<button type="button" class="btn btn-sm btn-ghost" data-action="open-reset-modal" data-reset-scope="clinic">🗑️ 병원 지우기</button>'
                : ''
            }
          </div>
        </div>
        ${clinic.memo ? `<p class="small muted memo-multiline" style="margin:4px 0 8px;">💡 ${escapeHtml(clinic.memo)}</p>` : ''}

        ${clinicChecklistHtml}
        ${renderBookingAttachmentPanel('clinic')}

        <div class="info-edit-panel ${!clinicConfigured || isClinicEditing ? '' : 'hidden'}">
          <div class="notice-banner" style="margin:10px 0 12px;">
            <strong>⚠️ 병원 방문 · 냉장 보관 · 국내 반입 필수 확인</strong>
            <ul>${noticeList}</ul>
          </div>

          <div class="rec-grid">${recClinicCards}</div>

          <form class="form-grid" data-form="clinic-booking">
            ${renderFormDraftNoticeHtml('clinic-booking')}
            <label class="field-label">
              예약 확정 병원명
              <input type="text" name="name" class="input" placeholder="예약한 병원 이름 입력" value="${escapeHtml(clinic.name || '')}" />
            </label>
            <label class="field-label">
              권역 / 출구
              <input type="text" name="area" class="input" placeholder="예: 신사이바시 / 우메다" value="${escapeHtml(clinic.area || '')}" />
            </label>
            <label class="field-label">
              예약 날짜·시간
              <input type="text" name="visitTime" class="input" placeholder="예: 2026-12-09 13:00" value="${escapeHtml(clinic.visitTime || '')}" />
            </label>
            <label class="field-label">
              병원 주소 또는 구글맵 검색어
              <input type="text" name="address" class="input" placeholder="구글맵에 열릴 병원명/주소" value="${escapeHtml(clinic.address || '')}" />
            </label>
            <label class="field-label">
              예상 진료·처방 총액 (JPY)
              <input type="number" name="estimatedJpy" class="input" min="0" step="100" value="${Number(clinic.estimatedJpy || 0)}" />
            </label>
            <label class="field-label">
              준비 메모 (여권·처방전·보냉백)
              <textarea name="memo" class="input note-textarea" rows="2" placeholder="여권 원본·보냉백 등 (Enter 줄넘김 · Ctrl+Enter 저장)">${escapeHtml(clinic.memo || '')}</textarea>
            </label>
            <div style="display:flex;align-items:flex-end;">
              <button type="submit" class="btn btn-clinic" style="width:100%;">병원 정보 저장 및 일정 연동</button>
            </div>
          </form>
        </div>
      </div>
    </details>

    ${dest.isOsaka && hasDestinationInput ? renderFlightTrainTimetableCard(activeData) : ''}
    ${dest.isOsaka && hasDestinationInput ? renderTransitPassComparisonCard(activeData, state) : ''}
  `;
}

function renderChecklistGroup(groupId, title, items, groupProgress) {
  const checkedSet = new Set(state.checkedItems);
  const skippedSet = new Set(Array.isArray(state.skippedChecklistItems) ? state.skippedChecklistItems : []);
  const part = partitionChecklistItemsByStatus(items, checkedSet, skippedSet);
  const doneCount = groupProgress ? groupProgress.completed : part.completedCount;
  const totalCount = groupProgress ? groupProgress.total : part.totalCount;
  const skippedCount = groupProgress ? Number(groupProgress.skipped || 0) : part.skippedCount;
  const percent = groupProgress ? groupProgress.percent : part.percent;
  const isCompletedExpanded = expandedCompletedChecklists.has(groupId);
  const isGroupComplete = (totalCount > 0 || skippedCount > 0) && part.activeCount === 0;

  const renderCheckItemBtn = (item) => {
    const skipped = skippedSet.has(item.id);
    const checked = !skipped && checkedSet.has(item.id);
    return `
      <div class="check-item-row ${checked ? 'is-checked' : ''} ${skipped ? 'is-skipped' : ''}">
        <button type="button" class="check-item ${checked ? 'is-checked' : ''} ${skipped ? 'is-skipped' : ''}" data-action="toggle-check" data-item-id="${escapeHtml(item.id)}">
          <span class="check-box" aria-hidden="true">${checked ? '✓' : skipped ? '—' : ''}</span>
          <span class="check-copy">
            <div class="check-title">${escapeHtml(item.label)}</div>
            <div class="check-hint">${escapeHtml(item.hint)}</div>
          </span>
        </button>
        <button
          type="button"
          class="btn btn-sm ${skipped ? 'btn-soft check-skip-btn is-restore' : 'btn-ghost check-skip-btn'}"
          data-action="toggle-check-skip"
          data-item-id="${escapeHtml(item.id)}"
          aria-label="${escapeHtml(item.label)} ${skipped ? '필요없음 해제' : '필요없음 표시'}"
        >${skipped ? '복원' : '필요없음'}</button>
      </div>
    `;
  };

  const activeItemsHtml =
    part.activeCount > 0
      ? part.activeItems.map(renderCheckItemBtn).join('')
      : isGroupComplete
        ? `<div class="completion-notice-box is-compact checklist-group-complete-note" role="status">✅ 이 그룹의 모든 준비물을 완료했습니다! (${percent}%${skippedCount > 0 ? ` · 필요없음 ${skippedCount}개 제외` : ''})</div>`
        : '<p class="small muted" style="margin:4px 0;">등록된 준비물이 없습니다.</p>';

  const collapsedCount = part.completedCount + part.skippedCount;
  const collapsedSummaryParts = [
    part.completedCount > 0 ? `✅ <strong>완료 ${part.completedCount}건</strong>` : '',
    part.skippedCount > 0 ? `➖ <strong>필요없음 ${part.skippedCount}건</strong>` : '',
  ].filter(Boolean);

  const completedSectionHtml =
    collapsedCount > 0
      ? `
        <div class="completed-collapse-bar">
          <span class="small">${collapsedSummaryParts.join(' · ')}</span>
          <button type="button" class="btn btn-sm btn-ghost" data-action="toggle-completed-checklist" data-group-id="${escapeHtml(groupId)}" aria-expanded="${String(isCompletedExpanded)}">
            ${isCompletedExpanded ? '▲ 접기' : '▼ 펼쳐보기'}
          </button>
        </div>
        ${
          isCompletedExpanded
            ? `<div class="completed-collapse-list">${[...part.completedItems, ...part.skippedItems].map(renderCheckItemBtn).join('')}</div>`
            : ''
        }
      `
      : '';

  const skipSubSuffix = skippedCount > 0 ? ` · 필요없음 ${skippedCount}개` : '';

  return `
    <details class="card card-accordion info-card-accordion checklist-group-card${isGroupComplete ? ' is-complete' : ''}" data-section-key="checklist-${escapeHtml(groupId)}" data-details-key="cl-group-${escapeHtml(groupId)}"${groupId === 'personal' ? ' open' : ''}>
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">${escapeHtml(title)}</div>
          <div class="checklist-scope-badge-row">
            <span class="badge checklist-scope-badge is-personal">🔒 내 폰 전용</span>
          </div>
          <div class="info-card-summary-sub">${escapeHtml(
            part.activeCount > 0
              ? `미완료 ${part.activeCount}개${skipSubSuffix} · 내 폰 전용`
              : isGroupComplete
                ? `✅ 100% 완료${skipSubSuffix} · 내 폰 전용`
                : '항목 없음 · 내 폰 전용',
          )}</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge badge-matcha checklist-group-badge">${doneCount}/${totalCount} (${percent}%)</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <div class="progress-track" style="margin-bottom:10px;" role="progressbar" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(title)} 진행률">
          <div class="progress-fill matcha" style="${renderProgressFillStyle(percent)}"></div>
        </div>
        <div class="list-stack">
          ${activeItemsHtml}
        </div>
        ${completedSectionHtml}
      </div>
    </details>
  `;
}

const PHRASE_CATEGORY_FILTERS = [
  { key: 'all', label: '전체' },
  { key: 'dining', label: '식당·주문', categories: ['입장', '주문', '포장'] },
  { key: 'pay', label: '결제·쇼핑', categories: ['결제', '쇼핑'] },
  { key: 'medical', label: '병원·숙소', categories: ['병원', '숙소'] },
  { key: 'transit', label: '이동·편의', categories: ['택시', '관광', '편의', '이동'] },
];

function renderSpeechVoiceGenderBarHtml({ compact = false } = {}) {
  const buttonsHtml = SPEECH_VOICE_GENDER_OPTIONS.map((opt) => {
    const isActive = activeSpeechVoiceGender === opt.id;
    return `<button type="button" class="btn btn-sm ${isActive ? 'btn-primary' : 'btn-soft'} phrase-voice-btn" data-action="set-speech-voice-gender" data-voice-gender="${escapeHtml(opt.id)}" aria-pressed="${String(isActive)}" aria-label="${escapeHtml(opt.label)} 선택">${escapeHtml(opt.shortLabel)}</button>`;
  }).join('');
  return `
    <div class="phrase-voice-bar ${compact ? 'is-compact' : ''}" role="group" aria-label="음성 읽기 목소리 선택">
      <span class="phrase-voice-label">🗣️ 읽기 목소리</span>
      <div class="phrase-voice-pills">${buttonsHtml}</div>
    </div>
  `;
}

function revokeActivePhraseBlobUrl() {
  if (!activePhraseBlobUrl) return;
  const targetUrl = activePhraseBlobUrl;
  activePhraseBlobUrl = '';
  try {
    if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(targetUrl);
    }
  } catch {
    // ignore revoke error
  }
}

function stopAllSpeech() {
  speechPlaybackSeq += 1;
  if (activePhraseFetchController) {
    const controller = activePhraseFetchController;
    activePhraseFetchController = null;
    try {
      controller.abort();
    } catch {
      // ignore abort error
    }
  }
  stopSpeech(getSafeSpeechSynthesis());
  if (activePhraseAudioCleanup) {
    const cleanup = activePhraseAudioCleanup;
    activePhraseAudioCleanup = null;
    try {
      cleanup();
    } catch {
      // ignore cleanup error
    }
  }
  if (activePhraseAudio) {
    const prevAudio = activePhraseAudio;
    activePhraseAudio = null;
    try {
      prevAudio.pause?.();
      if ('currentTime' in prevAudio) prevAudio.currentTime = 0;
      if (typeof prevAudio.removeAttribute === 'function') {
        prevAudio.removeAttribute('src');
        prevAudio.load?.();
      }
    } catch {
      // ignore audio stop error
    }
  }
  revokeActivePhraseBlobUrl();
}

function playSpeechFeedback(text, { lang = 'ja-JP', rate = 1.0, phraseId = '', isPartyCount = false } = {}) {
  stopAllSpeech();
  const playbackId = speechPlaybackSeq;
  const safeRate = Number.isFinite(Number(rate)) ? Math.max(0.5, Math.min(1.5, Number(rate))) : 1.0;
  const phraseAudioUrl =
    lang === 'ja-JP' && phraseId
      ? buildPhraseAudioAssetUrl(phraseId, {
          voiceGender: activeSpeechVoiceGender,
          travelerCount: state?.settings?.travelerCount || 3,
          isPartyCount,
        })
      : '';

  let fellBack = false;
  const fallbackToWebSpeech = () => {
    if (fellBack || playbackId !== speechPlaybackSeq) return;
    fellBack = true;
    const res = speakText(text, {
      lang,
      rate: safeRate,
      voiceGender: activeSpeechVoiceGender,
      speechSynthesisObj: getSafeSpeechSynthesis(),
      UtteranceCtor: getSafeSpeechUtteranceCtor(),
    });
    if (!res.ok) {
      if (res.reason === 'unsupported') {
        showToast(
          inAppBrowserInfo.isInApp
            ? '인앱 브라우저에서는 음성 읽기가 제한됩니다. 큰 글씨 카드를 보여주거나 외부 브라우저에서 열어 주세요.'
            : '이 브라우저에서는 음성 읽기가 지원되지 않습니다. 큰 글씨 카드를 보여주거나 외부 브라우저에서 열어 주세요.',
        );
      } else {
        showToast(res.message || '음성 읽기가 지원되지 않는 브라우저입니다. 큰 글씨 카드를 보여주세요.');
      }
    } else if (
      (activeSpeechVoiceGender === 'male' && !res.matchedGender) ||
      (activeSpeechVoiceGender === 'female' && res.usedPitchFallback)
    ) {
      showToast('기기 기본 음성으로 재생되어 목소리 성별이 다를 수 있습니다.');
    }
  };

  const wireAndPlay = (audio, sourceUrl, onAudioError) => {
    if (playbackId !== speechPlaybackSeq) {
      try {
        audio.pause?.();
      } catch {
        // ignore stale pause error
      }
      return;
    }
    if (activePhraseAudioCleanup) {
      const prevCleanup = activePhraseAudioCleanup;
      activePhraseAudioCleanup = null;
      try {
        prevCleanup();
      } catch {
        // ignore cleanup error
      }
    }
    audio.preload = 'auto';
    audio.playsInline = true;
    audio.setAttribute?.('playsinline', '');
    audio.defaultPlaybackRate = safeRate;
    audio.playbackRate = safeRate;
    if ('preservesPitch' in audio) audio.preservesPitch = true;
    if ('webkitPreservesPitch' in audio) audio.webkitPreservesPitch = true;
    if ('mozPreservesPitch' in audio) audio.mozPreservesPitch = true;
    activePhraseAudio = audio;
    let handledError = false;
    let cleanup = () => {};
    const syncRate = () => {
      if (playbackId !== speechPlaybackSeq || activePhraseAudio !== audio) return;
      audio.playbackRate = safeRate;
    };
    const handleEnded = () => {
      if (playbackId !== speechPlaybackSeq || activePhraseAudio !== audio) return;
      if (activePhraseAudioCleanup === cleanup) activePhraseAudioCleanup = null;
      cleanup();
      activePhraseAudio = null;
      revokeActivePhraseBlobUrl();
    };
    const handleError = () => {
      if (handledError || playbackId !== speechPlaybackSeq || activePhraseAudio !== audio) return;
      handledError = true;
      if (activePhraseAudioCleanup === cleanup) activePhraseAudioCleanup = null;
      cleanup();
      activePhraseAudio = null;
      onAudioError();
    };
    cleanup = () => {
      audio.removeEventListener?.('loadedmetadata', syncRate);
      audio.removeEventListener?.('playing', syncRate);
      audio.removeEventListener?.('ended', handleEnded);
      audio.removeEventListener?.('error', handleError);
    };
    activePhraseAudioCleanup = cleanup;
    audio.addEventListener('loadedmetadata', syncRate, { once: true });
    audio.addEventListener('playing', syncRate, { once: true });
    audio.addEventListener('ended', handleEnded, { once: true });
    audio.addEventListener('error', handleError, { once: true });
    if (sourceUrl && audio.src !== sourceUrl) {
      audio.src = sourceUrl;
      if (typeof audio.load === 'function') audio.load();
    }
    if (typeof audio.play !== 'function') {
      handleError();
      return;
    }
    let playPromise = null;
    try {
      playPromise = audio.play();
    } catch {
      handleError();
      return;
    }
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(
        () => {
          if (playbackId !== speechPlaybackSeq || activePhraseAudio !== audio) {
            try {
              audio.pause?.();
              if ('currentTime' in audio) audio.currentTime = 0;
            } catch {
              // ignore stale pause error
            }
          }
        },
        (err) => {
          if (playbackId !== speechPlaybackSeq || err?.name === 'AbortError') return;
          handleError();
        },
      );
    }
  };

  const tryPlayAudioUrl = (audioUrl, onAudioError) => {
    const audio = new Audio(audioUrl);
    wireAndPlay(audio, '', onAudioError);
    return audio;
  };

  const tryBlobFallback = (reusedAudio = null) => {
    if (playbackId !== speechPlaybackSeq) return;
    if (
      typeof fetch !== 'function' ||
      typeof URL === 'undefined' ||
      typeof URL.createObjectURL !== 'function'
    ) {
      fallbackToWebSpeech();
      return;
    }
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    activePhraseFetchController = controller;
    fetch(phraseAudioUrl, { cache: 'no-store', ...(controller ? { signal: controller.signal } : {}) })
      .then((resp) => {
        if (!resp.ok) throw new Error('Audio fetch failed');
        return resp.blob();
      })
      .then((blob) => {
        if (activePhraseFetchController === controller) activePhraseFetchController = null;
        if (playbackId !== speechPlaybackSeq) return;
        revokeActivePhraseBlobUrl();
        const blobUrl = URL.createObjectURL(blob);
        activePhraseBlobUrl = blobUrl;
        const onBlobError = () => {
          revokeActivePhraseBlobUrl();
          fallbackToWebSpeech();
        };
        if (reusedAudio) {
          try {
            wireAndPlay(reusedAudio, blobUrl, onBlobError);
            return;
          } catch {
            activePhraseAudio = null;
          }
        }
        tryPlayAudioUrl(blobUrl, onBlobError);
      })
      .catch((err) => {
        if (activePhraseFetchController === controller) activePhraseFetchController = null;
        if (playbackId !== speechPlaybackSeq || err?.name === 'AbortError') return;
        fallbackToWebSpeech();
      });
  };

  if (phraseAudioUrl && typeof Audio === 'function') {
    try {
      let primaryAudio = null;
      primaryAudio = tryPlayAudioUrl(phraseAudioUrl, () => tryBlobFallback(primaryAudio));
      return true;
    } catch {
      activePhraseAudio = null;
      revokeActivePhraseBlobUrl();
    }
  }

  fallbackToWebSpeech();
  return !fellBack;
}

async function runInAppTranslate() {
  const isJaToKo = translatorUiState.direction === 'ja-ko';
  const from = isJaToKo ? 'ja' : 'ko';
  const to = isJaToKo ? 'ko' : 'ja';
  const text = String(translatorUiState.sourceText || '').trim();
  if (!text) {
    translatorUiState = {
      ...translatorUiState,
      status: 'error',
      errorMessage: '번역할 문장을 먼저 입력해 주세요.',
    };
    render();
    return;
  }
  translatorUiState = {
    ...translatorUiState,
    status: 'loading',
    errorMessage: '',
  };
  render();

  const endpoint = resolveTranslateEndpoint(activeSyncEndpoint);
  const res = await translateTextWithFallback({
    text,
    from,
    to,
    endpoint,
    isOffline,
  });

  if (res.ok) {
    translatorUiState = {
      ...translatorUiState,
      translatedText: res.translatedText,
      provider: res.provider || '',
      status: 'done',
      errorMessage: '',
    };
  } else {
    translatorUiState = {
      ...translatorUiState,
      status: 'error',
      errorMessage: res.message || '번역 중 오류가 발생했습니다.',
    };
  }
  render();
}

function renderLockerMemosSection() {
  const memos = Array.isArray(state?.lockerMemos) ? state.lockerMemos : [];
  const itemsHtml =
    memos.length > 0
      ? memos
          .map((item) => {
            const isRevealed = revealedLockerPins.has(item.id);
            const pinDisplay = item.pin ? (isRevealed ? item.pin : '••••') : '비밀번호 없음';
            return `
              <div class="locker-item" data-locker-id="${escapeHtml(item.id)}" data-row-name="${escapeHtml(item.location || '코인라커')}">
                <div class="input-row" style="justify-content:space-between;align-items:center;">
                  <strong>🔐 ${escapeHtml(item.location || '코인라커')} ${item.number ? `· #${escapeHtml(item.number)}` : ''}</strong>
                  <div class="input-row">
                    ${item.sizeLabel ? `<span class="badge">${escapeHtml(item.sizeLabel)}</span>` : ''}
                    ${item.feeJpy > 0 ? `<span class="badge badge-accent">${formatJpy(item.feeJpy)}</span>` : ''}
                  </div>
                </div>
                <div class="input-row" style="justify-content:space-between;align-items:center;">
                  <span class="small">PIN/비밀번호: <strong data-locker-pin>${escapeHtml(pinDisplay)}</strong></span>
                  <div class="input-row">
                    ${
                      item.pin
                        ? `<button type="button" class="btn btn-sm btn-soft" data-action="toggle-locker-pin" data-locker-id="${escapeHtml(item.id)}">${isRevealed ? '🙈 PIN 숨김' : '👁️ PIN 보기'}</button>`
                        : ''
                    }
                    <button type="button" class="btn btn-sm btn-ghost" data-action="copy-locker-memo" data-locker-id="${escapeHtml(item.id)}">📋 복사</button>
                    <button type="button" class="btn btn-sm btn-ghost" data-action="remove-locker-memo" data-locker-id="${escapeHtml(item.id)}">🗑️</button>
                  </div>
                </div>
                ${item.memo ? `<div class="small muted memo-multiline">📝 ${escapeHtml(item.memo)}</div>` : ''}
              </div>
            `;
          })
          .join('')
      : `
        <div class="empty-state-box is-compact">
          <div class="small muted">아직 저장된 코인라커 메모가 없습니다. 캐리어·쇼핑백을 맡긴 위치와 비밀번호를 적어 두면 동행자와 바로 공유됩니다.</div>
          <div class="empty-state-actions">
            <button type="button" class="btn btn-sm btn-soft" data-action="focus-selector" data-target="form[data-form='locker-memo'] input[name='location']">🔐 첫 코인라커 바로 기록</button>
          </div>
        </div>
      `;

  return `
    <details class="card card-accordion info-card-accordion locker-card" id="locker-memos-section" data-section-key="locker-memos" data-details-key="cl-locker" aria-label="동행자 공유 코인라커 메모">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">🔐 코인라커 메모</div>
          <div class="info-card-summary-sub">${escapeHtml(
            memos.length > 0
              ? `${memos.length}건 저장됨 · 펼쳐서 위치·PIN 확인 또는 추가`
              : '저장 시 동행자 방 실시간 공유 · PIN 기본 가림',
          )}</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge badge-accent">${memos.length}건</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <form class="form-grid" data-form="locker-memo" style="margin-bottom:12px;">
          <label class="field-label">
            라커 위치 (역·출구·층)
            <input type="text" name="location" class="input" placeholder="예: 난바역 중앙출구 B1 개찰구 앞" required />
          </label>
          <label class="field-label">
            라커 번호
            <input type="text" name="number" class="input" placeholder="예: A-14" />
          </label>
          <label class="field-label">
            비밀번호 / PIN (선택)
            <input type="text" name="pin" class="input" placeholder="예: 4829" />
          </label>
          <label class="field-label">
            크기 · 요금 (선택)
            <input type="text" name="sizeLabel" class="input" placeholder="예: 특대" />
          </label>
          <label class="field-label">
            이용 요금 (JPY)
            <input type="number" name="feeJpy" class="input" min="0" step="100" placeholder="예: 700" />
          </label>
          <label class="field-label" style="grid-column:1 / -1;">
            추가 메모 (선택)
            <textarea name="memo" class="input note-textarea" rows="2" placeholder="예: 22시 이후 개찰구 닫힘 주의"></textarea>
          </label>
          <div style="display:flex;align-items:flex-end;grid-column:1 / -1;">
            <button type="submit" class="btn btn-primary" style="width:100%;">+ 코인라커 메모 저장·공유</button>
          </div>
        </form>
        <div class="list-stack">${itemsHtml}</div>
      </div>
    </details>
  `;
}

function renderHostMigrationCardHtml() {
  const shareUrl = activeSyncRoomCode ? buildSyncShareUrl(activeSyncRoomCode) : '';
  const plan = buildHostMigrationPlan({
    locationLike: typeof window !== 'undefined' ? window.location : null,
    roomCode: activeSyncRoomCode,
    shareUrl,
  });
  const qrSvgHtml = plan.canShowQr
    ? renderQrCodeSvg(plan.shareUrl, { label: '호스팅 주소 이전용 동기화 QR 코드' })
    : '';

  const stepsHtml = (plan.jsonSteps || [])
    .map((step) => `<li>${escapeHtml(step)}</li>`)
    .join('');

  return `
    <section class="host-migration-card" aria-label="Cloudflare·Netlify·GitHub Pages 주소 이전 안내">
      <div class="host-migration-head">
        <div>
          <strong class="host-migration-title">🚚 주소 이동 시 데이터 안전 이전</strong>
          <div class="host-migration-hosts" aria-label="지원 호스팅 주소">
            <span class="badge ${plan.host.id === 'cloudflare' ? 'badge-matcha' : ''}">Cloudflare</span>
            <span class="badge ${plan.host.id === 'netlify' ? 'badge-matcha' : ''}">Netlify</span>
            <span class="badge ${plan.host.id === 'github-pages' ? 'badge-matcha' : ''}">GitHub Pages</span>
          </div>
        </div>
        <span class="badge badge-accent">현재: ${escapeHtml(plan.host.label)}</span>
      </div>
      <p class="small muted" style="margin:0;">브라우저는 주소마다 <code>localStorage</code>를 따로 저장하므로 호스팅 주소를 옮길 때 QR 코드 또는 백업 JSON으로 데이터를 안전하게 이전하세요.</p>
      <div class="host-migration-methods">
        <div class="host-migration-method">
          <div class="small"><strong>방법 1 · QR / 동기화 링크 이전</strong></div>
          <p class="small muted" style="margin:0;">${escapeHtml(plan.qrTip)}</p>
          ${
            plan.canShowQr
              ? `
                <div class="host-migration-qr-wrap">
                  <div class="host-migration-qr-box">${qrSvgHtml}</div>
                  <div class="host-migration-qr-meta">
                    <div class="small"><strong>방 ${escapeHtml(plan.roomShort)}</strong> QR 준비됨</div>
                    <button type="button" class="btn btn-sm btn-soft" data-action="copy-sync-link">🔗 이전용 링크 복사</button>
                  </div>
                </div>
              `
              : `
                <div class="input-row" style="margin-top:4px;">
                  <button type="button" class="btn btn-sm btn-primary" data-action="start-team-sync">📱 동기화 QR 만들기</button>
                </div>
              `
          }
        </div>
        <div class="host-migration-method">
          <div class="small"><strong>방법 2 · 백업 JSON 전체 이전 (권장 · 오프라인 가능)</strong></div>
          <ol class="host-migration-steps">${stepsHtml}</ol>
          <div class="input-row" style="gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-primary" data-action="export-download">⬇️ JSON 파일 저장</button>
            <button type="button" class="btn btn-sm btn-soft" data-action="export-copy">📋 JSON 복사</button>
          </div>
        </div>
      </div>
      <div class="host-migration-note">🔒 ${escapeHtml(plan.localOnlyNotice)}</div>
    </section>
  `;
}

function renderChecklistShoppingSection(rate = 9.2) {
  const safeRate = Number.isFinite(Number(rate)) && Number(rate) > 0 ? Number(rate) : 9.2;
  const toKrw = (jpy) => Math.round(Number(jpy || 0) * safeRate);
  const items = Array.isArray(state?.shoppingItems) ? state.shoppingItems : [];
  const activeStore = CHECKLIST_SHOPPING_STORES.includes(activeChecklistShopStore)
    ? activeChecklistShopStore
    : CHECKLIST_SHOPPING_STORES[0];

  const storePresets = CHECKLIST_SHOPPING_PRESETS.filter((p) => p.store === activeStore);
  const existingNameSet = new Set(items.map((it) => `${it?.store || ''}|${it?.name || ''}`));

  let purchasedCount = 0;
  let totalEstimatedJpy = 0;
  let purchasedTotalJpy = 0;
  for (const item of items) {
    const lineJpy = Math.max(0, Math.round(Number(item?.unitJpy || 0) * Math.max(1, Number(item?.qty || 1))));
    totalEstimatedJpy += lineJpy;
    if (item?.purchased) {
      purchasedCount += 1;
      purchasedTotalJpy += lineJpy;
    }
  }

  const storeTabsHtml = CHECKLIST_SHOPPING_STORES.map(
    (storeName) => `
      <button
        type="button"
        class="checklist-shop-store-tab ${activeStore === storeName ? 'is-active' : ''}"
        data-action="select-checklist-shop-store"
        data-store="${escapeHtml(storeName)}"
        aria-pressed="${activeStore === storeName ? 'true' : 'false'}"
      >${escapeHtml(storeName === '돈키호테' ? '🐧 돈키호테' : storeName === '편의점' ? '🏪 편의점' : '🛫 공항 면세점')}</button>
    `,
  ).join('');

  const presetsHtml = storePresets
    .map((preset) => {
      const presetTotalJpy = Math.round(preset.unitJpy * preset.qty);
      const isAdded = existingNameSet.has(`${preset.store}|${preset.name}`);
      return `
        <button
          type="button"
          class="checklist-shop-preset-btn ${isAdded ? 'is-added' : ''}"
          data-action="add-checklist-shopping-preset"
          data-preset-id="${escapeHtml(preset.id)}"
        >
          <div class="checklist-shop-preset-top">
            <strong class="checklist-shop-preset-name">${escapeHtml(preset.name)}</strong>
            ${isAdded ? '<span class="badge badge-matcha">담김</span>' : ''}
          </div>
          <div class="checklist-shop-preset-meta">
            <span>${formatJpy(presetTotalJpy)} (${formatKrw(presetTotalJpy)})</span>
            ${preset.memo ? ` · ${escapeHtml(preset.memo)}` : ''}
          </div>
        </button>
      `;
    })
    .join('');

  const listRowsHtml =
    items.length > 0
      ? items
          .map((item) => {
            const lineJpy = Math.max(0, Math.round(Number(item.unitJpy || 0) * Math.max(1, Number(item.qty || 1))));
            return `
              <div class="checklist-shop-row ${item.purchased ? 'is-purchased' : ''}" data-shopping-id="${escapeHtml(item.id)}">
                <label class="checklist-shop-check-label">
                  <input
                    type="checkbox"
                    data-action="toggle-checklist-shopping-purchase"
                    data-shopping-id="${escapeHtml(item.id)}"
                    ${item.purchased ? 'checked' : ''}
                  />
                  <span class="checklist-shop-item-body">
                    <span class="checklist-shop-item-title-row">
                      <span class="badge">${escapeHtml(item.store)}</span>
                      <strong class="checklist-shop-item-name">${escapeHtml(item.name)} ×${item.qty}</strong>
                    </span>
                    <span class="small muted">
                      예상 ${formatJpy(lineJpy)} (약 ${formatKrw(lineJpy)})
                      ${item.linkedExpenseId ? ' · <span class="checklist-shop-synced-tag">💴 예산 지출 반영됨</span>' : ''}
                    </span>
                  </span>
                </label>
                <button
                  type="button"
                  class="btn btn-sm btn-ghost"
                  data-action="remove-shopping-item"
                  data-shopping-id="${escapeHtml(item.id)}"
                  aria-label="${escapeHtml(item.name)} 삭제"
                >✕</button>
              </div>
            `;
          })
          .join('')
      : '<p class="small muted checklist-shop-empty">위 매장별 인기 기념품을 1탭으로 담거나 아래에서 직접 추가해 보세요. 구매 체크 시 예산·정산 탭 지출에 자동 반영됩니다.</p>';

  return `
    <details class="card card-accordion info-card-accordion checklist-shop-card" id="checklist-shopping-section" data-section-key="checklist-shopping" data-details-key="cl-shopping" aria-label="돈키호테·편의점·공항 면세점 쇼핑 리스트">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">🛍️ 쇼핑 리스트 · 예산 연동</div>
          <div class="checklist-scope-badge-row">
            <span class="badge checklist-scope-badge is-shared">🤝 동행 방 공유</span>
          </div>
          <div class="info-card-summary-sub">${escapeHtml(
            items.length > 0
              ? `구매 ${purchasedCount}/${items.length}건 · 예상 ${formatJpy(totalEstimatedJpy)} (${formatKrw(totalEstimatedJpy)})`
              : '돈키호테·편의점·공항 면세점 인기 품목 · 구매 체크 시 예산 지출 바로 반영',
          )}</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge ${purchasedCount > 0 ? 'badge-matcha' : items.length > 0 ? 'badge-accent' : ''}">${
            items.length > 0 ? `${purchasedCount}/${items.length}` : '0건'
          }</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <div class="checklist-shop-store-tabs" role="group" aria-label="쇼핑 매장 선택">${storeTabsHtml}</div>
        <div class="checklist-shop-presets" aria-label="${escapeHtml(activeStore)} 인기 기념품 빠른 담기">${presetsHtml}</div>

        <form class="checklist-shop-add-form" data-form="checklist-shopping-add" aria-label="쇼핑 품목 직접 추가">
          <select name="store" class="input" aria-label="구매 매장">
            <option value="돈키호테" ${activeStore === '돈키호테' ? 'selected' : ''}>돈키호테</option>
            <option value="편의점" ${activeStore === '편의점' ? 'selected' : ''}>편의점</option>
            <option value="공항 면세점" ${activeStore === '공항 면세점' ? 'selected' : ''}>공항 면세점</option>
            <option value="드럭스토어">드럭스토어</option>
          </select>
          <input type="text" name="name" class="input" placeholder="직접 추가 품목명" aria-label="품목명" required />
          <input type="number" name="unitJpy" inputmode="numeric" min="1" step="1" class="input" placeholder="예상 엔화가(¥)" aria-label="예상 엔화 가격" required />
          <div class="checklist-shop-add-tail">
            <input type="number" name="qty" inputmode="numeric" min="1" max="99" step="1" class="input" value="1" aria-label="수량" required />
            <button type="submit" class="btn btn-sm btn-primary">+ 품목 추가</button>
          </div>
        </form>

        <div class="checklist-shop-list">${listRowsHtml}</div>

        <div class="checklist-shop-footer">
          <div class="small">
            <strong>예상 합계 ${formatJpy(totalEstimatedJpy)}</strong>
            <span class="muted"> (약 ${formatKrw(totalEstimatedJpy)} · 구매 완료 ${formatJpy(purchasedTotalJpy)})</span>
          </div>
          <button type="button" class="btn btn-sm btn-matcha" data-action="go-budget-tab">💳 예산 탭 지출 보기</button>
        </div>
      </div>
    </details>
  `;
}

function renderChecklistTab() {
  const qg = TRIP_DATA.quickGuide || { transit: [], emergency: [], essentials: [] };
  const transitHtml = (qg.transit || []).map((t) => `<div class="list-item"><span class="small">🚇 ${escapeHtml(t)}</span></div>`).join('');
  const emergencyHtml = (qg.emergency || [])
    .map((em) => {
      const label = sanitizeTaxiTextLine(em?.label);
      const number = sanitizeTaxiTextLine(em?.number);
      const telHref = buildSafeTelHref(number);
      if (!label && !number) return '';
      if (telHref && number) {
        return `
      <a class="tel-chip" href="${escapeHtml(telHref)}" aria-label="${escapeHtml(label || '긴급')} ${escapeHtml(number)} 전화 걸기">
        <span class="muted">${escapeHtml(label || '긴급 연락처')}</span>
        <strong>📞 ${escapeHtml(number)}</strong>
      </a>
    `;
      }
      return `
      <div class="tel-chip" role="note">
        <span class="muted">${escapeHtml(label || '긴급 연락처')}</span>
        <strong>📋 ${escapeHtml(number || '번호 확인 필요')}</strong>
      </div>
    `;
    })
    .filter(Boolean)
    .join('');
  const essentialsHtml = (qg.essentials || []).map((e) => `<li>${escapeHtml(e)}</li>`).join('');
  const clProgress = computeChecklistProgress(TRIP_DATA, state);
  const travelerCount = Number(state?.settings?.travelerCount || 3);
  const activeFilterDef =
    PHRASE_CATEGORY_FILTERS.find((f) => f.key === activePhraseCategoryGroup) || PHRASE_CATEGORY_FILTERS[0];
  const allFormattedPhrases = (TRIP_DATA.diningPhrases || [])
    .map((rawPhrase) => formatDiningPhrase(rawPhrase, travelerCount))
    .filter(Boolean);
  const filteredPhrases =
    activeFilterDef.key === 'all' || !Array.isArray(activeFilterDef.categories)
      ? allFormattedPhrases
      : allFormattedPhrases.filter((p) => activeFilterDef.categories.includes(p.category));

  const phraseFilterHtml = PHRASE_CATEGORY_FILTERS.map((f) => {
    const isActive = f.key === activeFilterDef.key;
    return `<button type="button" class="phrase-filter-chip ${isActive ? 'is-active' : ''}" data-action="filter-phrase-category" data-category-group="${escapeHtml(f.key)}" aria-pressed="${String(isActive)}">${escapeHtml(f.label)}</button>`;
  }).join('');

  const phraseCardsHtml = filteredPhrases
    .map((p) => `
      <div class="phrase-tile" data-phrase-id="${escapeHtml(p.id)}">
        <button type="button" class="phrase-tile-main" data-action="open-phrase-overlay" data-phrase-id="${escapeHtml(p.id)}" data-present-mode="1">
          <div class="phrase-tile-head">
            <span class="badge badge-accent">${escapeHtml(p.category)}</span>
            <span class="phrase-tile-present-hint">📺 1탭 제시</span>
          </div>
          <strong class="phrase-tile-ko">${escapeHtml(p.ko)}</strong>
          <span class="phrase-tile-jp" lang="ja">${escapeHtml(p.jp.replaceAll('\n', ' '))}</span>
          <span class="small muted phrase-tile-pron">${escapeHtml(p.pron)}</span>
        </button>
        <div class="phrase-tile-actions">
          <button type="button" class="btn btn-sm btn-soft" data-action="speak-phrase" data-phrase-id="${escapeHtml(p.id)}" aria-label="${escapeHtml(p.ko)} 일본어 음성 읽기">🔊 읽기</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="open-phrase-overlay" data-phrase-id="${escapeHtml(p.id)}" data-present-mode="1">📺 제시 카드</button>
        </div>
      </div>
    `)
    .join('');

  const taxiHotelCard = buildTaxiHotelCardData(getActiveTripData(), state) || {};
  const taxiHotelPreviewAddress = sanitizeTaxiTextLine(
    state?.accommodation?.address || state?.accommodation?.area || taxiHotelCard.jpDisplayText || '難波駅周辺',
  );
  const taxiHotelPresentCardHtml = `
    <div class="phrase-hotel-present-wrap" aria-label="택시·숙소 주소 1탭 초대형 제시 카드">
      <button type="button" class="phrase-hotel-present-btn" data-action="open-taxi-hotel-card" data-present-mode="1">
        <div class="phrase-hotel-present-top">
          <strong class="small">🚕 ${escapeHtml(taxiHotelCard.hotelName || '숙소 주소 · 난바역')}</strong>
          <span class="badge badge-accent">📺 1탭 전체화면 제시</span>
        </div>
        <div class="phrase-hotel-present-jp" lang="ja">${escapeHtml(taxiHotelPreviewAddress)}</div>
        <div class="small muted">기사님·직원에게 화면 전체 초대형 일본어와 핵심 발음을 바로 보여줍니다</div>
      </button>
    </div>
  `;

  const resolvedOrderPartySize = Number.isFinite(Number(orderBuilderUiState.partySize))
    ? Math.max(1, Math.min(4, Math.round(Number(orderBuilderUiState.partySize))))
    : Math.max(1, Math.min(4, Math.round(Number(travelerCount || 3))));
  const orderBuilt = buildJapaneseOrderPhrase({
    partySize: resolvedOrderPartySize,
    optionIds: orderBuilderUiState.optionIds,
  });
  const orderBuilderHtml = `
    <section class="order-builder-card" aria-label="1탭 일본어 주문 문장 빌더">
      <div class="order-builder-head">
        <div>
          <strong class="small">🍜 1탭 주문 문장 빌더</strong>
          <div class="small muted">인원수·요청 옵션을 고르면 주문 문장이 바로 완성됩니다</div>
        </div>
        ${
          orderBuilt.optionIds.length > 0 || orderBuilderUiState.partySize !== null
            ? '<button type="button" class="btn btn-sm btn-ghost" data-action="reset-order-builder">↺ 초기화</button>'
            : ''
        }
      </div>
      <div class="order-builder-party-row" role="group" aria-label="주문 인원수 선택">
        ${ORDER_BUILDER_PARTY_SIZES.map((cnt) => {
          const isActive = resolvedOrderPartySize === cnt;
          return `<button type="button" class="order-builder-chip ${isActive ? 'is-active' : ''}" data-action="set-order-builder-party" data-party-size="${cnt}" aria-pressed="${String(isActive)}">${cnt}인</button>`;
        }).join('')}
      </div>
      <div class="order-builder-options-grid" role="group" aria-label="주문 요청 옵션 조합">
        ${ORDER_BUILDER_OPTIONS.map((opt) => {
          const isSelected = orderBuilt.optionIds.includes(opt.id);
          return `<button type="button" class="order-builder-chip ${isSelected ? 'is-active' : ''}" data-action="toggle-order-builder-option" data-option-id="${escapeHtml(opt.id)}" aria-pressed="${String(isSelected)}">${escapeHtml(opt.icon)} ${escapeHtml(opt.label)}</button>`;
        }).join('')}
      </div>
      <div class="order-builder-preview" aria-live="polite">
        <div class="small muted">${escapeHtml(orderBuilt.ko)}</div>
        <div class="order-builder-jp" lang="ja">${escapeHtml(orderBuilt.jp)}</div>
        <div class="small muted order-builder-pron">${escapeHtml(orderBuilt.pron)}</div>
      </div>
      <div class="order-builder-actions">
        <button type="button" class="btn btn-sm btn-soft" data-action="speak-order-builder">🔊 음성 읽기</button>
        <button type="button" class="btn btn-sm btn-primary" data-action="open-order-builder-overlay" data-present-mode="1">📺 전체화면 카드</button>
      </div>
    </section>
  `;

  const extLinks = buildExternalTranslateLinks(translatorUiState.sourceText, translatorUiState.direction);
  const companions = Array.isArray(state.settings?.companionNames) ? state.settings.companionNames : [];
  const ratePer100 = Math.round(Number(state.settings?.exchangeRate || 9.2) * 100);
  const sosContacts = getEmergencySosContacts(TRIP_DATA, state);
  const sosItemsHtml = sosContacts
    .map((c) => {
      const safeName = sanitizeTaxiTextLine(c.name) || '긴급 정보';
      const safePhone = sanitizeTaxiTextLine(c.phone);
      const safeTelHref = buildSafeTelHref(c.telHref || safePhone);
      const jpAddr = sanitizeTaxiTextLine(c.jpAddress);
      const koAddr = sanitizeTaxiTextLine(c.koAddress);
      const showSubKoAddr = Boolean(jpAddr && koAddr && jpAddr.toLowerCase() !== koAddr.toLowerCase());
      const missingHotelAddrHint =
        c.id === 'sos-hotel' && !jpAddr && !koAddr
          ? '<div class="small muted">숙소 일본어·영문 주소 미입력 (항공·숙소 탭에서 입력 가능)</div>'
          : '';
      const safeCopyText =
        sanitizeTaxiMultilineText(c.copyText) ||
        [safeName, jpAddr || koAddr, safePhone ? `TEL: ${safePhone}` : ''].filter(Boolean).join('\n');
      const copyBtnLabel = jpAddr ? '일본어·영문 주소 복사' : safePhone ? '연락처 복사' : koAddr ? '주소 복사' : '연락처 복사';
      return `
      <div class="sos-item" data-sos-id="${escapeHtml(c.id)}">
        <div class="sos-head">
          <div class="sos-title-wrap">
            <span class="badge badge-accent">${escapeHtml(c.category)}</span>
            <strong>${escapeHtml(c.icon)} ${escapeHtml(safeName)}</strong>
          </div>
          ${c.phoneNote ? `<span class="small muted">${escapeHtml(c.phoneNote)}</span>` : ''}
        </div>
        ${
          jpAddr
            ? `<div class="sos-jp-addr" lang="ja">${escapeHtml(jpAddr)}</div>`
            : koAddr
              ? `<div class="small muted">${escapeHtml(koAddr)}</div>`
              : missingHotelAddrHint
        }
        ${showSubKoAddr ? `<div class="small muted">${escapeHtml(koAddr)}</div>` : ''}
        ${c.note ? `<div class="small muted">💡 ${escapeHtml(c.note)}</div>` : ''}
        <div class="sos-actions">
          ${
            safeTelHref && safePhone
              ? `<a class="btn btn-sm btn-primary sos-call-btn" href="${escapeHtml(safeTelHref)}" aria-label="${escapeHtml(safeName)} ${escapeHtml(safePhone)} 전화 걸기">📞 ${escapeHtml(safePhone)}</a>`
              : `<span class="badge badge-clinic">📋 예약 확인서 내 번호 확인</span>`
          }
          <button
            type="button"
            class="btn btn-sm btn-soft"
            data-action="copy-sos-text"
            data-copy-text="${escapeHtml(safeCopyText)}"
            data-sos-name="${escapeHtml(safeName)}"
          >📋 ${escapeHtml(copyBtnLabel)}</button>
        </div>
      </div>
    `;
    })
    .join('');

  const isAllChecklistComplete = (clProgress.total > 0 || clProgress.skipped > 0) && clProgress.remaining === 0;
  const skippedSummarySuffix = clProgress.skipped > 0 ? ` · 필요없음 ${clProgress.skipped}개 제외` : '';

  return `
    <h2 class="simple-section-title checklist-section-label">🎒 여행 준비 · 현장 도구</h2>

    <section class="card checklist-summary-card${isAllChecklistComplete ? ' is-complete' : ''}" aria-label="출국 및 귀국 준비물 완료율 요약">
      <div class="input-row checklist-summary-head">
        <h2 class="section-title checklist-summary-title">🧳 준비물 완료율</h2>
        <span class="badge badge-matcha checklist-summary-badge">${clProgress.completed}/${clProgress.total} (${clProgress.percent}%)</span>
      </div>
      <div class="progress-track" role="progressbar" aria-valuenow="${clProgress.percent}" aria-valuemin="0" aria-valuemax="100" aria-label="준비물 전체 완료율">
        <div class="progress-fill matcha" style="${renderProgressFillStyle(clProgress.percent)}"></div>
      </div>
      ${
        isAllChecklistComplete
          ? `
            <div class="completion-notice-box checklist-complete-banner" role="status">
              <strong class="completion-notice-title">🎉 모든 준비물을 완료했습니다! (${clProgress.percent}%)</strong>
              <p class="small completion-notice-sub">출발 전·현지 준비물 ${clProgress.total}개 모두 체크 완료${skippedSummarySuffix} · 🔒 내 폰 전용 보관</p>
            </div>
          `
          : `<p class="small muted checklist-summary-note">${
              clProgress.total === 0
                ? `등록된 준비물이 없습니다${skippedSummarySuffix} · 🔒 내 폰 전용 보관`
                : `남은 ${clProgress.remaining}개${skippedSummarySuffix} · 🔒 내 폰 전용 보관`
            }</p>`
      }
      <div class="checklist-scope-legend" role="note" aria-label="항목별 저장 및 동행 공유 범위 안내">
        <span class="badge checklist-scope-badge is-personal">🔒 내 폰 전용 · 개인·출발·현지 준비물</span>
        <span class="badge checklist-scope-badge is-shared">🤝 동행 방 공유 · 병원 준비물·쇼핑 목록</span>
      </div>
    </section>

    ${renderChecklistGroup('personal', '🙋 개인 준비물', TRIP_DATA.checklist.personal, clProgress.groups.personal)}
    ${renderChecklistGroup('preTrip', '🧳 출발 전 준비물', TRIP_DATA.checklist.preTrip, clProgress.groups.preTrip)}
    ${renderChecklistGroup('inTrip', '🎒 현지 · 귀국 준비물', TRIP_DATA.checklist.inTrip, clProgress.groups.inTrip)}
    ${renderChecklistShoppingSection(state?.settings?.exchangeRate || 9.2)}

    <details class="card card-accordion info-card-accordion phrase-card-section" id="phrase-translator-section" data-section-key="phrase-translator" data-details-key="cl-phrase" aria-label="자주 쓰는 일본어 회화 및 번역 바로가기">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">🗣️ 일본어 회화 · 번역</div>
          <div class="info-card-summary-sub">📺 1탭 초대형 제시 카드(식당·택시) · 🔊 음성 읽기 · 파파고/구글 번역</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge badge-accent">${allFormattedPhrases.length}종</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        ${taxiHotelPresentCardHtml}
        ${orderBuilderHtml}
        ${renderSpeechVoiceGenderBarHtml()}
        <div class="phrase-filter-bar" role="group" aria-label="회화 상황 필터">${phraseFilterHtml}</div>
        <div class="phrase-grid">${phraseCardsHtml}</div>

        <div class="translator-box" aria-label="외부 실시간 통역 앱 바로가기">
          <p class="small muted" style="margin:0;">💡 긴 대화는 갤럭시 기본 <strong>통역(듀얼 스크린)</strong> 또는 아래 앱으로 바로 열어 사용하세요.</p>
          <div class="translate-external-row">
            <a id="external-papago-link" class="btn btn-sm btn-soft" href="${escapeHtml(extLinks.papagoUrl)}" target="_blank" rel="noopener noreferrer">🦜 파파고 열기</a>
            <a id="external-google-link" class="btn btn-sm btn-soft" href="${escapeHtml(extLinks.googleUrl)}" target="_blank" rel="noopener noreferrer">🔤 구글 번역 열기</a>
          </div>
        </div>
      </div>
    </details>

    ${renderLockerMemosSection()}

    <details class="card card-accordion info-card-accordion sos-card" data-details-key="cl-sos" aria-label="현지 긴급 SOS 및 오사카 핵심 정보">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">🚨 긴급 SOS · 핵심 정보</div>
        </div>
        <div class="info-card-summary-right">
          <span class="badge badge-accent">110 · 119</span>
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        <p class="small muted" style="margin:0 0 10px;">긴급 통화(110·119·영사관·호텔) 및 택시 기사님용 일본어 주소 1탭 복사</p>
        <div class="sos-list">${sosItemsHtml}</div>
        <div class="list-stack" style="margin:12px 0 10px;">${transitHtml}</div>
        <div class="tel-grid" style="margin-bottom:10px;">${emergencyHtml}</div>
        <div class="notice-banner">
          <strong>면세 · 수하물 · 냉장 핵심 규칙</strong>
          <ul>${essentialsHtml}</ul>
        </div>
      </div>
    </details>

    <h2 class="simple-section-title checklist-section-label">⚙️ 앱 · 여행 설정</h2>

    <section class="card ui-mode-card" aria-label="화면 모드 선택">
      <h2 class="section-title" style="margin:0 0 8px;">🪄 화면 모드</h2>
      <div class="ui-mode-group" role="group" aria-label="간편모드 고급모드 선택">
        ${UI_MODE_OPTIONS.map(
          (opt) => `<button type="button" class="btn ${activeUiMode === opt.id ? 'btn-primary' : 'btn-soft'}" data-action="set-ui-mode" data-ui-mode="${opt.id}" aria-pressed="${String(activeUiMode === opt.id)}">${escapeHtml(opt.label)}<span class="small">${escapeHtml(opt.hint)}</span></button>`,
        ).join('')}
      </div>
      <p class="small muted" style="margin:8px 0 0;">이 폰에만 저장됩니다. 숨긴 내용은 지워지지 않습니다.</p>
    </section>

    ${renderPwaInstallCardHtml()}

    ${isSimpleMode() ? '' : renderScheduleToolsCardHtml()}

    ${(() => {
      const periodText = hasConfiguredTripPeriod(state) ? formatHeaderPeriodLabel(state.tripPeriod) : '미입력';
      const budgetText =
        Number(state.settings.totalBudgetKrw || 0) > 0
          ? formatKrw(state.settings.totalBudgetKrw)
          : Number(state.settings.totalBudgetJpy || 0) > 0
            ? formatJpy(state.settings.totalBudgetJpy)
            : '미입력';
      const flightText = Number(state.settings.flightCostKrw || 0) > 0 ? formatKrw(state.settings.flightCostKrw) : '미입력';
      return `
        <details class="card card-accordion info-card-accordion trip-settings-card" data-details-key="cl-settings" aria-label="여행 기본 설정 요약">
          <summary class="card-accordion-summary info-card-summary">
            <div class="info-card-summary-main">
              <div class="info-card-summary-title">⚙️ 여행 기본 설정</div>
            </div>
            <div class="info-card-summary-right">
              ${renderStorageBadge()}
              <span class="info-card-chevron" aria-hidden="true">▾</span>
            </div>
          </summary>
          <div class="card-accordion-body">
            <div class="info-summary-kv">
              <div><span class="small muted">여행 기간</span><strong>${escapeHtml(periodText)}</strong></div>
              <div><span class="small muted">인원·환율</span><strong>${travelerCount}명 · 100엔 = ${ratePer100}원</strong></div>
              <div><span class="small muted">예산 · 항공</span><strong>${escapeHtml(budgetText)} · ${escapeHtml(flightText)}</strong></div>
              <div><span class="small muted">동행자</span><strong>${escapeHtml(companions.length > 0 ? companions.join(', ') : '미입력')}</strong></div>
            </div>
            <div class="input-row" style="justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <div class="input-row" style="gap:6px;flex-wrap:wrap;">
                <button type="button" class="btn btn-sm btn-ghost" data-action="reopen-quick-intro">📖 10초 퀵 가이드</button>
                <button type="button" class="btn btn-sm btn-ghost" data-action="reopen-quick-guide">👋 빠른 시작 안내 다시 보기</button>
              </div>
              <button type="button" class="btn btn-sm btn-primary" data-action="open-basic-info-sheet">⚙️ 기본정보 수정</button>
            </div>
          </div>
        </details>
      `;
    })()}

    ${(() => {
      const currentFontMeta =
        FONT_SCALE_OPTIONS.find((opt) => opt.id === activeFontScale) || FONT_SCALE_OPTIONS[1];
      return `
        <details class="card card-accordion info-card-accordion font-scale-card" data-details-key="cl-font-scale" aria-label="화면 글씨 크기 조절">
          <summary class="card-accordion-summary info-card-summary">
            <div class="info-card-summary-main">
              <div class="info-card-summary-title">🔤 글씨 크기</div>
            </div>
            <div class="info-card-summary-right">
              <span class="badge badge-accent">${escapeHtml(currentFontMeta.label)} (${escapeHtml(currentFontMeta.percentLabel)})</span>
              <span class="info-card-chevron" aria-hidden="true">▾</span>
            </div>
          </summary>
          <div class="card-accordion-body">
            <p class="small muted" style="margin:0 0 8px;">이 기기에서만 저장되며 동행자 화면에는 영향을 주지 않습니다.</p>
            <div class="font-scale-group" role="group" aria-label="글씨 크기 선택">
              ${FONT_SCALE_OPTIONS.map((opt) => {
                const isSelected = activeFontScale === opt.id;
                return `
                  <button
                    type="button"
                    class="btn btn-sm ${isSelected ? 'btn-primary' : 'btn-soft'} font-scale-btn"
                    data-action="set-font-scale"
                    data-font-scale="${escapeHtml(opt.id)}"
                    aria-pressed="${String(isSelected)}"
                  >
                    <span>${escapeHtml(opt.label)}</span>
                    <span class="small muted">${escapeHtml(opt.percentLabel)}</span>
                  </button>
                `;
              }).join('')}
            </div>
            <p class="font-scale-preview">미리보기: 간사이공항 → 난바 라피트 38분 · 모든 탭 글씨에 즉시 반영됩니다.</p>
          </div>
        </details>
      `;
    })()}

    ${(() => {
      const nc = sanitizeNearbyCriteria(state?.settings?.nearbyCriteria);
      const ncSummary = buildNearbyCriteriaSummaryParts(nc);
      return `
        <details class="card card-accordion info-card-accordion nearby-criteria-settings-card" id="nearby-criteria-settings-card" data-details-key="cl-nearby-criteria" aria-label="근처 맛집 및 볼거리 추천 기준 설정">
          <summary class="card-accordion-summary info-card-summary">
            <div class="info-card-summary-main">
              <div class="info-card-summary-title">🍽️ 추천 기준 설정</div>
            </div>
            <div class="info-card-summary-right">
              <span class="badge badge-accent">${escapeHtml(ncSummary.cardSummary)}</span>
              <span class="info-card-chevron" aria-hidden="true">▾</span>
            </div>
          </summary>
          <div class="card-accordion-body">
            <p class="small muted" style="margin:0 0 10px;">현재 적용 기준: <strong>${escapeHtml(ncSummary.fullSummary)}</strong> (오사카 7대 권역 좌표·영업시간·1인 예상가 기반)</p>
            <form class="form-grid" data-form="nearby-criteria-settings">
              <label class="field-label">
                기본 기준 위치
                <select name="defaultAnchor" class="select">
                  <option value="destination" ${nc.defaultAnchor === 'destination' ? 'selected' : ''}>📍 현재 목적지 근처</option>
                  <option value="accommodation" ${nc.defaultAnchor === 'accommodation' ? 'selected' : ''}>🏨 숙소 근처</option>
                  <option value="gps" ${nc.defaultAnchor === 'gps' ? 'selected' : ''}>📡 내 위치 (GPS)</option>
                </select>
              </label>
              <label class="field-label">
                기본 정렬 순서
                <select name="defaultSort" class="select">
                  <option value="distance" ${nc.defaultSort === 'distance' ? 'selected' : ''}>📏 가까운 거리순</option>
                  <option value="default" ${nc.defaultSort === 'default' ? 'selected' : ''}>✨ 추천순</option>
                </select>
              </label>
              <label class="field-label">
                추천 거리 범위
                <select name="maxDistanceMeters" class="select">
                  <option value="0" ${nc.maxDistanceMeters === 0 ? 'selected' : ''}>전 권역 (제한 없음)</option>
                  <option value="300" ${nc.maxDistanceMeters === 300 ? 'selected' : ''}>300m 이내 (도보 4분)</option>
                  <option value="500" ${nc.maxDistanceMeters === 500 ? 'selected' : ''}>500m 이내 (도보 6분)</option>
                  <option value="800" ${nc.maxDistanceMeters === 800 ? 'selected' : ''}>800m 이내 (도보 10분)</option>
                  <option value="1200" ${nc.maxDistanceMeters === 1200 ? 'selected' : ''}>1.2km 이내 (도보 15분)</option>
                  <option value="2000" ${nc.maxDistanceMeters === 2000 ? 'selected' : ''}>2km 이내 (인접 권역 포함)</option>
                  <option value="3000" ${nc.maxDistanceMeters === 3000 ? 'selected' : ''}>3km 이내 (넓은 권역 포함)</option>
                  <option value="5000" ${nc.maxDistanceMeters === 5000 ? 'selected' : ''}>5km 이내 (오사카 전역)</option>
                </select>
              </label>
              <label class="field-label">
                1인 음식 예산 상한
                <select name="maxPerPersonJpy" class="select">
                  <option value="0" ${nc.maxPerPersonJpy === 0 ? 'selected' : ''}>제한 없음</option>
                  <option value="1500" ${nc.maxPerPersonJpy === 1500 ? 'selected' : ''}>1인 ¥1,500 이하</option>
                  <option value="2500" ${nc.maxPerPersonJpy === 2500 ? 'selected' : ''}>1인 ¥2,500 이하</option>
                  <option value="4000" ${nc.maxPerPersonJpy === 4000 ? 'selected' : ''}>1인 ¥4,000 이하</option>
                </select>
              </label>
              <label class="field-label">
                GPS 권역 자동 알림 반경
                <select name="alertRadiusMeters" class="select">
                  <option value="300" ${nc.alertRadiusMeters === 300 ? 'selected' : ''}>300m (바로 근처)</option>
                  <option value="550" ${nc.alertRadiusMeters === 550 ? 'selected' : ''}>550m (기본)</option>
                  <option value="800" ${nc.alertRadiusMeters === 800 ? 'selected' : ''}>800m (넉넉하게)</option>
                  <option value="1200" ${nc.alertRadiusMeters === 1200 ? 'selected' : ''}>1.2km (넓게)</option>
                </select>
              </label>
              <label class="nearby-criteria-check-label">
                <input type="checkbox" name="openOnly" value="1" ${nc.openOnly ? 'checked' : ''} />
                <span>지금 영업 중인 곳만 표시 (현지 JST 기준, 영업 종료·브레이크 제외)</span>
              </label>
              <div class="input-row" style="grid-column:1 / -1;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn-sm btn-ghost" data-action="reset-nearby-criteria-settings">↺ 기본값</button>
                <button type="submit" class="btn btn-sm btn-primary">✓ 기준 저장</button>
              </div>
            </form>
          </div>
        </details>
      `;
    })()}

    <details class="card card-accordion info-card-accordion" data-details-key="cl-backup">
      <summary class="card-accordion-summary info-card-summary">
        <div class="info-card-summary-main">
          <div class="info-card-summary-title">💾 백업 · 동기화 · 초기화</div>
          <div class="info-card-summary-sub">JSON 백업·복원 · Cloudflare/Netlify/GitHub Pages 주소 이전 안내</div>
        </div>
        <div class="info-card-summary-right">
          <span class="info-card-chevron" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="card-accordion-body">
        ${renderHostMigrationCardHtml()}
        <p class="small muted" style="margin:0 0 10px;">모든 체크·지출·Plan B·숙소·병원 기록은 이 브라우저에 자동 저장됩니다. 동행자와 일정·정산을 나눌 때 JSON으로 내보낼 수 있습니다.</p>
        <div class="input-row" style="margin-bottom:12px;">
          <button type="button" class="btn btn-primary" data-action="export-download">⬇️ JSON 백업 파일 저장</button>
          <button type="button" class="btn btn-soft" data-action="export-copy">📋 JSON 복사</button>
        </div>

        <form class="list-stack" data-form="import-json">
          <label class="field-label">
            JSON 파일 불러오기 또는 붙여넣기 복원
            <input type="file" accept="application/json,.json" id="import-file-input" class="input" />
          </label>
          <textarea name="jsonText" id="import-json-text" class="textarea" placeholder='여기에 백업 JSON을 붙여넣고 "복원 미리보기"를 누르세요.'>${escapeHtml(pendingJsonImport?.rawText || '')}</textarea>
          <div class="input-row" style="justify-content:flex-start;">
            <button type="submit" class="btn btn-matcha">🔍 복원 미리보기</button>
          </div>
          ${
            pendingJsonImport
              ? pendingJsonImport.ok && pendingJsonImport.preview
                ? `
                  <div class="import-preview-box is-ready" role="region" aria-label="복원 JSON 미리보기">
                    <div class="import-preview-title">📋 복원 미리보기 (${escapeHtml(pendingJsonImport.sourceLabel || '붙여넣기 JSON')})</div>
                    <div class="import-preview-metrics">
                      <div>🗓️ 일정 <strong>${pendingJsonImport.preview.totalScheduleSpots}곳</strong> · 완료 ${pendingJsonImport.preview.completedSpotCount}곳${pendingJsonImport.preview.customAddedSpotCount > 0 ? ` · 추가 ${pendingJsonImport.preview.customAddedSpotCount}곳` : ''}</div>
                      <div>💳 지출 <strong>${pendingJsonImport.preview.totalExpenseCount}건</strong> (스팟 ${pendingJsonImport.preview.spotExpenseCount} · 추가 ${pendingJsonImport.preview.extraExpenseCount} · 총 ${formatJpy(pendingJsonImport.preview.totalSpentJpy)})</div>
                      <div>📅 기간 ${escapeHtml(pendingJsonImport.preview.tripPeriodLabel)} · 체크 ${pendingJsonImport.preview.checkedItemCount}개</div>
                    </div>
                    <p class="small muted" style="margin:6px 0 0;">확정을 누르기 전까지는 기존 데이터가 그대로 유지됩니다.</p>
                    <div class="import-preview-actions">
                      <button type="button" class="btn btn-matcha" data-action="confirm-import-json">✓ 이 내용으로 복원 확정</button>
                      <button type="button" class="btn btn-soft" data-action="cancel-import-json">취소 (기존 유지)</button>
                    </div>
                  </div>
                `
                : `
                  <div class="import-preview-box is-error" role="alert">
                    <div class="import-preview-title">⚠️ ${escapeHtml(pendingJsonImport.error || 'JSON 형식이 올바르지 않습니다.')}</div>
                    <p class="small muted" style="margin:4px 0 0;">형식 오류가 있어 기존 데이터는 안전하게 보호되었습니다.</p>
                    <div class="import-preview-actions">
                      <button type="button" class="btn btn-soft" data-action="cancel-import-json">닫기</button>
                    </div>
                  </div>
                `
              : ''
          }
          <div class="reset-actions-grid" aria-label="기록 선택 초기화">
            <button type="button" class="btn btn-soft" data-action="open-reset-modal" data-reset-scope="visits">방문 기록만 초기화</button>
            <button type="button" class="btn btn-soft" data-action="open-reset-modal" data-reset-scope="expenses">지출 내역만 초기화</button>
            <button type="button" class="btn btn-soft" data-action="open-reset-modal" data-reset-scope="bookings">항공·숙소·병원 입력만 초기화</button>
            <button type="button" class="btn btn-danger" data-action="open-reset-modal" data-reset-scope="all">전체 초기화</button>
          </div>
        </form>
      </div>
    </details>
  `;
}

function isElementFocusableVisible(el) {
  if (!el || el.nodeType !== 1 || !el.isConnected || el.disabled) return false;
  if (el.closest?.('.hidden') || el.closest?.('[aria-hidden="true"]') || el.closest?.('[inert]')) return false;
  const closedDetails = el.closest?.('details:not([open])');
  if (closedDetails) {
    const summaryEl = el.closest?.('summary');
    if (!summaryEl || summaryEl.parentElement !== closedDetails) {
      return false;
    }
  }
  if (typeof el.focus !== 'function') return false;
  if (typeof el.getClientRects === 'function' && el.getClientRects().length === 0) {
    return false;
  }
  return true;
}

function getTopmostOpenDialogEl() {
  if (typeof document === 'undefined') return null;
  const candidates = [
    rowMenuEl?.open ? rowMenuEl : null,
    document.getElementById('manual-copy-fallback-modal'),
    imageViewerModalEl,
    vjwModalEl,
    arrivalModalEl,
    document.getElementById('phrase-overlay'),
    resetModalEl,
    basicInfoSheetEl,
    planBSheetEl,
  ];
  for (const el of candidates) {
    if (
      el &&
      !el.classList.contains('hidden') &&
      (el.getAttribute('aria-hidden') !== 'true' || el.hasAttribute('data-overlay-stacked-inert'))
    ) {
      return el;
    }
  }
  return null;
}

function getDialogFocusableElements(overlayEl) {
  if (!overlayEl || typeof overlayEl.querySelectorAll !== 'function') return [];
  const panel =
    overlayEl.querySelector('.sheet-panel, .modal-panel, .image-viewer-panel, .phrase-overlay-panel') || overlayEl;
  const raw = Array.from(
    panel.querySelectorAll(
      'button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    ),
  );
  return raw.filter((el) => isElementFocusableVisible(el));
}

function buildOverlayOpenerSelector(el) {
  if (!el || el.nodeType !== 1) return '';
  if (el.id) return `#${escapeSelectorValue(el.id)}`;
  if (!el.dataset?.action) return '';

  const tagPrefix = el.tagName === 'BUTTON' ? 'button' : '';
  let selector = `${tagPrefix}[data-action="${escapeSelectorValue(el.dataset.action)}"]`;
  if (el.dataset.spotId) selector += `[data-spot-id="${escapeSelectorValue(el.dataset.spotId)}"]`;
  if (el.dataset.phraseId) selector += `[data-phrase-id="${escapeSelectorValue(el.dataset.phraseId)}"]`;
  if (el.dataset.slot) selector += `[data-slot="${escapeSelectorValue(el.dataset.slot)}"]`;
  if (el.dataset.attachmentId) selector += `[data-attachment-id="${escapeSelectorValue(el.dataset.attachmentId)}"]`;
  if (el.dataset.resetScope) selector += `[data-reset-scope="${escapeSelectorValue(el.dataset.resetScope)}"]`;
  if (el.dataset.vjwSlot) selector += `[data-vjw-slot="${escapeSelectorValue(el.dataset.vjwSlot)}"]`;
  if (el.dataset.gallerySource) selector += `[data-gallery-source="${escapeSelectorValue(el.dataset.gallerySource)}"]`;
  if (el.dataset.photoTitle) selector += `[data-photo-title="${escapeSelectorValue(el.dataset.photoTitle)}"]`;
  if (el.dataset.categoryId) selector += `[data-category-id="${escapeSelectorValue(el.dataset.categoryId)}"]`;
  if (el.dataset.dayId) selector += `[data-day-id="${escapeSelectorValue(el.dataset.dayId)}"]`;
  if (el.dataset.tab) selector += `[data-tab="${escapeSelectorValue(el.dataset.tab)}"]`;

  if (el.closest?.('.header-actions')) {
    selector = `.header-actions ${selector}`;
  } else if (el.closest?.('#vjw-qr-modal')) {
    selector = `#vjw-qr-modal ${selector}`;
  } else if (el.closest?.('#basic-info-sheet')) {
    selector = `#basic-info-sheet ${selector}`;
  } else if (el.closest?.('#planb-sheet')) {
    selector = `#planb-sheet ${selector}`;
  } else if (el.closest?.('#food-compare-sheet')) {
    selector = `#food-compare-sheet ${selector}`;
  } else if (el.closest?.('#taxfree-calc-sheet')) {
    selector = `#taxfree-calc-sheet ${selector}`;
  } else if (el.closest?.('#amenity-finder-sheet')) {
    selector = `#amenity-finder-sheet ${selector}`;
  } else if (el.closest?.('#photo-diary-sheet')) {
    selector = `#photo-diary-sheet ${selector}`;
  } else if (el.closest?.('#reset-confirm-modal')) {
    selector = `#reset-confirm-modal ${selector}`;
  } else if (el.closest?.('#arrival-confirm-modal')) {
    selector = `#arrival-confirm-modal ${selector}`;
  } else if (el.closest?.('#phrase-overlay')) {
    selector = `#phrase-overlay ${selector}`;
  } else if (el.closest?.('.now-card')) {
    selector = `.now-card ${selector}`;
  } else if (el.closest?.('.first-run-cta-bar')) {
    selector = `.first-run-cta-bar ${selector}`;
  } else if (el.closest?.('.onboarding-card')) {
    selector = `.onboarding-card ${selector}`;
  } else if (el.closest?.('.profile-bar')) {
    selector = `.profile-bar ${selector}`;
  } else {
    const spotCard = el.closest?.('[id^="spot-card-"]');
    if (spotCard?.id) {
      selector = `#${escapeSelectorValue(spotCard.id)} ${selector}`;
    } else {
      const sec = el.closest?.('[data-section-key]');
      if (sec?.dataset?.sectionKey) {
        selector = `[data-section-key="${escapeSelectorValue(sec.dataset.sectionKey)}"] ${selector}`;
      }
    }
  }
  return selector;
}

function captureOverlayOpener(overlayKey, triggerEl = null) {
  if (!overlayKey || typeof document === 'undefined') return;
  let target = null;
  if (triggerEl && triggerEl.nodeType === 1) {
    if (triggerEl.matches?.('button, a[href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')) {
      target = triggerEl;
    } else {
      target = triggerEl.closest?.('button, a[href], summary, [tabindex]:not([tabindex="-1"])') || null;
      if (!target && triggerEl.dataset?.action) {
        const container =
          triggerEl.closest?.('#vjw-qr-modal, #basic-info-sheet, #food-compare-sheet, #taxfree-calc-sheet, #amenity-finder-sheet, #photo-diary-sheet, #planb-sheet, #reset-confirm-modal, #arrival-confirm-modal, #phrase-overlay, main, .app-shell') ||
          document;
        let siblingSel = `button[data-action="${escapeSelectorValue(triggerEl.dataset.action)}"]`;
        if (triggerEl.dataset.slot) {
          siblingSel += `[data-slot="${escapeSelectorValue(triggerEl.dataset.slot)}"]`;
        }
        const siblingBtn = container.querySelector(siblingSel);
        if (siblingBtn && isElementFocusableVisible(siblingBtn)) {
          target = siblingBtn;
        }
      }
    }
  }
  if (!target && document.activeElement && document.activeElement !== document.body && document.activeElement !== document.documentElement) {
    target = document.activeElement;
  }
  const selector = buildOverlayOpenerSelector(target);
  const matchIndex = selector && target ? Array.from(document.querySelectorAll(selector)).indexOf(target) : -1;
  overlayOpenerMap.set(overlayKey, {
    element: target,
    selector,
    matchIndex,
  });
}

function focusDialogPanel(overlayEl) {
  if (!overlayEl || typeof overlayEl.querySelector !== 'function') return;
  const panel =
    overlayEl.querySelector('.sheet-panel, .modal-panel, .image-viewer-panel, .phrase-overlay-panel') || overlayEl;
  const focusable = getDialogFocusableElements(overlayEl);
  const focusTarget = focusable[0] || panel;
  if (focusTarget && typeof focusTarget.focus === 'function') {
    try {
      focusTarget.focus({ preventScroll: true });
    } catch {
      try {
        focusTarget.focus();
      } catch {
        // ignore focus errors
      }
    }
  }
}

function restoreOverlayFocus(overlayKey) {
  const entry = overlayOpenerMap.get(overlayKey);
  overlayOpenerMap.delete(overlayKey);
  if (pendingFocusSelector || typeof document === 'undefined') return;

  let target = null;
  if (isElementFocusableVisible(entry?.element)) {
    target = entry.element;
  } else if (entry?.selector) {
    const matches = Array.from(document.querySelectorAll(entry.selector));
    if (Number.isInteger(entry.matchIndex) && entry.matchIndex >= 0 && isElementFocusableVisible(matches[entry.matchIndex])) {
      target = matches[entry.matchIndex];
    } else {
      target = matches.find((el) => isElementFocusableVisible(el)) || null;
    }
  }

  if (!target) {
    const topDialog = getTopmostOpenDialogEl();
    if (topDialog) {
      focusDialogPanel(topDialog);
      return;
    }
    const activeNav = document.querySelector('.top-nav .nav-btn.is-active');
    if (isElementFocusableVisible(activeNav)) {
      target = activeNav;
    }
  }

  if (target && typeof target.focus === 'function') {
    try {
      target.focus({ preventScroll: true });
    } catch {
      try {
        target.focus();
      } catch {
        // ignore focus errors
      }
    }
  }
}

function renderPlanBOptionCardsHtml({
  spot,
  day,
  dayEval,
  resolved,
  activeData,
  isFoodSpot,
  count,
  categoryMetaMap,
}) {
  const cleanSearch = normalizeSearchInputText(planBFoodSearchQuery);
  const candidateList = isFoodSpot
    ? getNearbyFoodOptions(spot, activeData, activeFoodCategory, cleanSearch)
    : spot.planBs || [];

  if (!candidateList.length) {
    if (!isFoodSpot) {
      return '<p class="small muted">이 일정은 고정 대안이 없으며 아래에서 직접 수정하거나 빼기를 선택할 수 있습니다.</p>';
    }
    return cleanSearch
      ? `
        <div class="empty-state-box is-compact" role="status">
          <strong class="small">"${escapeHtml(cleanSearch)}"에 해당하는 대체 맛집이 없습니다.</strong>
          <div class="small muted">다른 이름이나 카테고리로 찾아보거나 검색어를 지워 보세요.</div>
          <div class="empty-state-actions">
            <button type="button" class="btn btn-sm btn-primary" data-action="clear-planb-search">↺ 검색어 지우기</button>
            ${
              activeFoodCategory !== 'all'
                ? '<button type="button" class="btn btn-sm btn-soft" data-action="select-food-category" data-category-id="all">✨ 전체 카테고리 보기</button>'
                : ''
            }
          </div>
        </div>
      `
      : `
        <div class="empty-state-box is-compact" role="status">
          <strong class="small">해당 카테고리의 근처 맛집이 없습니다.</strong>
          <div class="small muted">전체 카테고리로 되돌려 다른 추천 맛집을 확인해 보세요.</div>
          <div class="empty-state-actions">
            <button type="button" class="btn btn-sm btn-primary" data-action="select-food-category" data-category-id="all">✨ 전체 맛집 보기</button>
          </div>
        </div>
      `;
  }

  return candidateList
    .map((pb) => {
      const isSelected = resolved.activePlanBId === pb.id && !resolved.isCustomEdited;
      const catMeta = pb.foodCategory ? categoryMetaMap.get(pb.foodCategory) : null;
      const cautionTags = [];
      const pbBizCheck = evaluateSpotBusinessSchedule(pb, {
        isoDate: dayEval.dayIsoDate || day.isoDate || '',
        scheduledMin: resolved.effectiveMin,
        scheduledTime: resolved.effectiveTime || '',
      });
      for (const bw of pbBizCheck.warnings) {
        if (bw.type === 'closed-day' || bw.type === 'break-time' || bw.type === 'before-open') {
          cautionTags.push(
            `<span class="badge ${bw.severity === 'danger' ? 'badge-danger' : 'badge-amber'} schedule-biz-warning-badge is-${escapeHtml(bw.type)}" data-biz-warning="${escapeHtml(bw.type)}" title="${escapeHtml(bw.detail || bw.label)}">${escapeHtml(bw.label)}</span>`,
          );
        }
      }
      if (pb.peakNote) cautionTags.push(`<span class="caution-badge is-peak">⏳ ${escapeHtml(pb.peakNote)}</span>`);
      if (pb.holidayNote) cautionTags.push(`<span class="caution-badge is-holiday">🗓️ ${escapeHtml(pb.holidayNote)}</span>`);
      const pbMediaHtml = renderMagazinePhotoHtml({
        media: pb.media || resolvePlaceMedia(pb),
        title: pb.name,
        category: catMeta?.label || pb.area || '대체 추천',
        zone: pb.zone || spot.zone || '',
        area: pb.area || '',
        mapQuery: pb.mapQuery || pb.name || '',
        address: pb.address || '',
        variant: 'planb-thumb',
        topBadgeHtml: `<span class="media-float-pill ${isSelected ? 'is-indigo' : 'is-mint'}">${isSelected ? '적용 중' : isFoodSpot ? '대체 맛집' : '대체 추천'}</span>`,
      });

      return `
        <div class="planb-card is-planb-split ${isSelected ? 'is-selected' : ''}">
          <div class="planb-split-row">
            ${pbMediaHtml}
            <div class="planb-split-info">
              <strong>${escapeHtml(pb.name)}</strong>
              <div class="small muted">${escapeHtml([catMeta ? `${catMeta.icon} ${catMeta.label}` : '', pb.walkHint || pb.area || '근처'].filter(Boolean).join(' · '))}</div>
              <div class="input-row" style="gap:5px;flex-wrap:wrap;">
                ${pb.durationMin ? `<span class="badge">약 ${Number(pb.durationMin)}분</span>` : ''}
                ${pb.estimatedJpy ? `<span class="badge badge-accent">1인 ${formatJpy(Math.round(Number(pb.estimatedJpy) / count))}</span>` : ''}
                ${pb.closeTime ? `<span class="badge">~${escapeHtml(pb.closeTime)}</span>` : ''}
              </div>
            </div>
          </div>
          <div class="small">🍽️ ${escapeHtml(pb.signature)}</div>
          ${cautionTags.length ? `<div class="spot-caution-row">${cautionTags.join('')}</div>` : ''}
          <div class="small muted">💡 ${escapeHtml(pb.tip)}</div>
          <div class="input-row" style="margin-top:4px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm ${isSelected ? 'btn-matcha' : 'btn-primary'}" data-action="pick-planb" data-spot-id="${escapeHtml(spot.id)}" data-planb-id="${escapeHtml(pb.id)}">
              ${isSelected ? '✓ 현재 적용 중' : isFoodSpot ? '⇄ Plan B로 변경하기' : '⇄ 이 대안으로 교체'}
            </button>
            ${
              isFoodSpot
                ? (() => {
                    const cmpId = `planb:${spot.id}:${pb.id}`;
                    const isCmpPicked = foodCompareItems.some((it) => it.id === cmpId);
                    return `<button type="button" class="btn btn-sm ${isCmpPicked ? 'btn-accent is-picked' : 'btn-ghost'}" data-action="toggle-food-compare-item" data-compare-source="planb" data-source-spot-id="${escapeHtml(spot.id)}" data-planb-id="${escapeHtml(pb.id)}" data-item-id="${escapeHtml(cmpId)}" data-item-name="${escapeHtml(pb.name)}" data-item-area="${escapeHtml(pb.area || spot.area || '')}" data-item-zone="${escapeHtml(pb.zone || spot.zone || '')}" data-item-signature="${escapeHtml(pb.signature || '')}" data-item-jpy="${Number(pb.estimatedJpy || 0)}" data-item-min="${Number(pb.durationMin || 60)}" data-item-close="${escapeHtml(pb.closeTime || '')}" data-item-open="${escapeHtml(pb.openHours || '')}" data-item-walk="${escapeHtml(pb.walkHint || '')}" data-item-tip="${escapeHtml(pb.tip || '')}" data-item-peak="${escapeHtml(pb.peakNote || '')}" data-item-holiday="${escapeHtml(pb.holidayNote || '')}" data-item-query="${escapeHtml(pb.mapQuery || pb.name)}" aria-pressed="${String(isCmpPicked)}">${isCmpPicked ? '✓ 비교 중' : '⚖️ 비교'}</button>`;
                  })()
                : ''
            }
            <a class="btn btn-sm btn-soft" href="${escapeHtml(buildGoogleMapsUrl(pb.mapQuery))}" ${renderMapLinkAttributes({ name: pb.name, address: pb.address || '', mapQuery: pb.mapQuery, area: pb.area || '' })} target="_blank" rel="noopener noreferrer">📍 지도</a>
          </div>
          ${renderCompanionVoteBarHtml(`planb:${spot.id}:${pb.id}`, pb.name)}
        </div>
      `;
    })
    .join('');
}

function renderPlanBSheet() {
  if (!planBSheetSpotId) {
    planBSheetEl.classList.add('hidden');
    planBSheetEl.setAttribute('aria-hidden', 'true');
    syncOverlayScrollLock();
    return;
  }
  const found = findSpotById(planBSheetSpotId);
  if (!found) {
    planBSheetEl.classList.add('hidden');
    planBSheetEl.setAttribute('aria-hidden', 'true');
    syncOverlayScrollLock();
    return;
  }
  const wasHidden = planBSheetEl.classList.contains('hidden');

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
  planBSheetEl.setAttribute('aria-label', `${resolved.name || '일정 변경 및 대체 맛집 선택'}`);

  const currentHeroMediaHtml = renderMagazinePhotoHtml({
    media: resolved.media || resolvePlaceMedia(resolved),
    title: resolved.name,
    category: resolved.category || (isFoodSpot ? '맛집' : '일정'),
    zone: resolved.zone || '',
    area: resolved.area || '',
    mapQuery: resolved.mapQuery || resolved.name || '',
    address: resolved.details?.address || '',
    variant: 'hero',
    topBadgeHtml: `<span class="media-float-pill is-coral">${isFoodSpot ? '현재 맛집' : '현재 일정'}</span>`,
    overlayRightHtml: `<span class="badge">${escapeHtml(resolved.effectiveTime || '')} · 약 ${Number(resolved.durationMin || 45)}분</span>`,
  });

  const currentHeroCard = `
    <div class="planb-card planb-current-card ${!isModified && !resolved.skipped ? 'is-selected' : ''}">
      ${currentHeroMediaHtml}
      <div class="input-row" style="justify-content:space-between;align-items:flex-start;gap:8px;">
        <div style="min-width:0;flex:1;">
          <strong>${escapeHtml(resolved.name)}</strong>
          <div class="small muted">${escapeHtml(resolved.area || spot.area || '오사카')} · 약 ${Number(resolved.durationMin || 45)}분 · ${count}인 ${formatJpy(resolved.estimatedJpy || spot.estimatedJpy || 0)}</div>
        </div>
        ${
          !isModified && !resolved.skipped
            ? '<span class="badge badge-accent">적용 중</span>'
            : `<button type="button" class="btn btn-sm btn-ghost" data-action="pick-planb" data-spot-id="${escapeHtml(spot.id)}" data-planb-id="">원래 일정 복구</button>`
        }
      </div>
    </div>
  `;

  const calloutBoxHtml = `
    <div class="planb-callout-box" role="note">
      <span class="planb-callout-icon" aria-hidden="true">⇄</span>
      <div class="small" style="min-width:0;flex:1;">
        <strong>${isFoodSpot ? '현재 맛집이 혼잡하거나 대기가 긴가요?' : '일정을 1탭으로 대체할 수 있어요!'}</strong>
        <div class="muted">${isFoodSpot ? '1탭으로 비슷한 분위기의 추천 대체 맛집을 바로 적용해 보세요.' : '비슷한 동선의 추천 대안으로 1탭 교체합니다.'}</div>
      </div>
    </div>
  `;

  let searchBarHtml = '';
  let categoryBarHtml = '';
  if (isFoodSpot) {
    searchBarHtml = `
      <div class="nearby-search-row planb-search-row">
        <input
          type="search"
          class="input nearby-search-input"
          id="planb-food-search-input"
          data-action="search-planb-food"
          placeholder="🔍 바꿀 맛집 이름 검색 (예: 이치란, 키지, 후쿠타로)"
          value="${escapeHtml(planBFoodSearchQuery || '')}"
          aria-label="대체 맛집 이름 검색"
          autocomplete="off"
        />
        <button
          type="button"
          class="btn btn-sm btn-ghost nearby-search-clear-btn ${planBFoodSearchQuery ? '' : 'hidden'}"
          id="planb-food-search-clear"
          data-action="clear-planb-search"
          aria-label="검색어 지우기"
        >✕</button>
      </div>
    `;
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

  const optionCards = renderPlanBOptionCardsHtml({
    spot,
    day,
    dayEval,
    resolved,
    activeData,
    isFoodSpot,
    count,
    categoryMetaMap,
  });

  const isAirportLeg = Boolean(resolved.travelLeg) && !resolved.isCustomEdited;
  const savedDuration = getSpotDuration(state, spot.id);
  const durationLabel = isAirportLeg
    ? resolved.travelLeg === 'arrival'
      ? '입국심사·수하물 시간 (분)'
      : '짐 회수 시간 (분)'
    : spot.id === 'd3-departure'
      ? '출국 수속·공항 머무는 시간 (분)'
      : '이 일정에 머무는 시간 (분)';
  const defaultDuration = isAirportLeg
    ? resolved.travelLeg === 'arrival'
      ? TRAVEL_BUFFERS.immigration
      : TRAVEL_BUFFERS.luggage
    : Number(resolved.defaultDurationMin || 45);
  const durationPresets = isAirportLeg ? [20, 30, 45, 60, 90] : [30, 60, 90, 120, 180];
  const canEditDuration = !resolved.travelLeg || isAirportLeg;
  const durationSectionHtml = canEditDuration
    ? `
    <section class="sheet-section" id="spot-duration-section">
      <h3 class="sheet-section-title">⏱️ 소요 시간</h3>
      <form data-form="spot-duration" data-spot-id="${escapeHtml(spot.id)}">
        <label class="field-label">
          ${durationLabel}
          <span class="input-row">
            <input type="number" name="durationMin" class="input" inputmode="numeric" min="5" max="720" step="1" value="${savedDuration ?? defaultDuration}" required style="flex:1;min-width:0;" />
            <button type="submit" class="btn btn-primary">저장</button>
          </span>
        </label>
      </form>
      <div class="input-row" style="flex-wrap:wrap;">
        ${durationPresets
          .map(
            (m) =>
              `<button type="button" class="btn btn-sm ${(savedDuration ?? defaultDuration) === m ? 'btn-matcha' : 'btn-soft'}" data-action="set-spot-duration" data-spot-id="${escapeHtml(spot.id)}" data-minutes="${m}">${m}분</button>`,
          )
          .join('')}
        ${savedDuration !== null ? `<button type="button" class="btn btn-sm btn-ghost" data-action="set-spot-duration" data-spot-id="${escapeHtml(spot.id)}" data-minutes="">기본값 ${defaultDuration}분으로</button>` : ''}
      </div>
      <p class="small muted" style="margin:0;">${isAirportLeg ? '열차·도보 시간은 시간표로 자동 계산합니다.' : '뒤 일정의 시각이 자동으로 다시 계산됩니다.'}</p>
    </section>
  `
    : '';

  const visitMin = Number.isFinite(resolved.effectiveMin) ? resolved.effectiveMin : null;
  const toClock = (min) => formatMinutesToTime(((min % 1440) + 1440) % 1440);
  const visitInputLabel =
    spot.id === 'd1-airport'
      ? '공항 도착(착륙) 시각'
      : spot.id === 'd3-airport-move'
        ? '공항 이동 시작(짐 회수) 시각'
        : spot.id === 'd3-checkout'
          ? '체크아웃하는 시각'
          : spot.id === 'd2-clinic'
            ? '병원 방문 시각'
            : spot.id === 'd3-departure'
              ? '공항 수속 시작 시각'
              : '이 일정을 시작하는 시각';
  const visitHintText =
    spot.id === 'd1-airport' || spot.id === 'd3-airport-move' || spot.id === 'd3-departure'
      ? '항공편 기준으로 자동 계산되지만 원하는 시각으로 직접 바꿀 수 있습니다. 열차·버스 이동 시간은 자동 계산되며, 늦으면 경고가 뜹니다.'
      : spot.id === 'd2-clinic'
        ? '병원 예약 시각이 기본값이지만 여기서 직접 바꿀 수 있습니다. 앞 일정과 겹치면 경고를 띄웁니다.'
        : resolved.flexTime === 'checkin'
          ? `숙소 기준 체크인 가능 시각은 ${resolved.flexLimit}부터지만, 짐 보관·얼리 체크인 등 원하는 시각으로 직접 정할 수 있습니다.`
          : resolved.flexTime === 'checkout'
            ? `${resolved.flexLimit}까지 아무 때나 됩니다. 정하지 않으면 앞뒤 일정에 맞춰 자동으로 정해지며, 카드를 끌어 순서도 바꿀 수 있습니다.`
            : spot.isCustomAdded
              ? '정한 시각을 그대로 유지하며 순서도 자동으로 맞춥니다. 앞 일정과 겹치면 경고가 뜹니다.'
              : '정한 시각을 그대로 유지하며 이동 시간만 자동 계산합니다. 앞 일정과 겹치면 경고가 뜹니다.';
  const visitSectionHtml = `
    <section class="sheet-section" id="spot-visit-section">
      <h3 class="sheet-section-title">🕒 방문 시각</h3>
      <form data-form="spot-visit-time" data-spot-id="${escapeHtml(spot.id)}" novalidate>
        <label class="field-label">
          ${visitInputLabel}
          <span class="input-row">
            <input type="time" name="time" class="input" value="${visitMin === null ? '' : toClock(visitMin)}" required style="flex:1;min-width:0;" />
            <button type="submit" class="btn btn-primary">저장</button>
          </span>
        </label>
      </form>
      ${
        resolved.hotelLegMin !== null && visitMin !== null
          ? `<form data-form="spot-hotel-depart" data-spot-id="${escapeHtml(spot.id)}" data-leg-min="${resolved.hotelLegMin}" novalidate>
        <label class="field-label">
          숙소에서 나오는 시각 (이동·여유 ${resolved.hotelLegMin}분)
          <span class="input-row">
            <input type="time" name="time" class="input" value="${toClock(visitMin - resolved.hotelLegMin)}" required style="flex:1;min-width:0;" />
            <button type="submit" class="btn btn-primary">저장</button>
          </span>
        </label>
        <div class="small passport-sheet-hint">${
          resolved.isFinalDayHotelDeparture
            ? hasConfiguredClinic(state)
              ? '🛂❄️ 숙소에서 나오기 전 실물 여권과 냉장고에 둔 마운자로(보냉백·기내 가방)를 꼭 챙기세요.'
              : '🛂🧳 체크아웃 전 실물 여권과 객실 짐·면세품을 꼭 챙기세요.'
            : '🛂 숙소에서 나오기 전 실물 여권을 꼭 챙기세요.'
        }</div>
      </form>`
          : ''
      }
      ${resolved.isUserTime ? `<button type="button" class="btn btn-sm btn-ghost" data-action="clear-spot-visit-time" data-spot-id="${escapeHtml(spot.id)}">자동 시각으로 되돌리기</button>` : ''}
      <p class="small muted" style="margin:0;">${visitHintText}</p>
    </section>
  `;

  const savedCustomMapQuery = state.customSpotOverrides?.[spot.id]?.mapQuery || '';
  const customEditSectionHtml = `
    <section class="sheet-section">
      <h3 class="sheet-section-title">✏️ 다른 장소로 직접 수정</h3>
      <form class="form-grid" data-form="custom-spot" data-spot-id="${escapeHtml(spot.id)}" data-prev-name="${escapeHtml(resolved.name)}" data-prev-map-query="${escapeHtml(resolved.mapQuery)}" novalidate>
        <label class="field-label">
          변경할 장소·일정명
          <input type="text" name="name" class="input" value="${escapeHtml(resolved.name)}" placeholder="예: 츠텐카쿠 전망대 또는 이치란" required />
        </label>
        ${
          canEditDuration
            ? `<input type="hidden" name="durationMin" value="${isAirportLeg ? Number(resolved.durationMin || 45) : defaultDuration}" />`
            : `<label class="field-label">
          예상 소요시간 (분)
          <input type="number" name="durationMin" class="input" min="15" max="360" step="5" value="${Number(resolved.durationMin || 45)}" required />
        </label>`
        }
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
          ? '<div class="sheet-danger-note">⚠️ 공항 출발·예약 일정 등 고정 시각 일정입니다. 실제 일정 변경 시에만 빼기를 선택하세요.</div>'
          : '<p class="small muted" style="margin:0;">이 일정을 빼면 다음 일정 시각과 이동 안내, 예상 총액이 자동으로 앞당겨져 재계산됩니다.</p>'
      }
      <button type="button" class="btn ${resolved.skipped ? 'btn-matcha' : 'btn-danger'}" data-action="toggle-skip-from-sheet" data-spot-id="${escapeHtml(spot.id)}" style="width:100%;">
        ${resolved.skipped ? '✓ 이 일정 다시 포함하기' : '✕ 이 일정 빼기 (이후 일정 자동 재계산)'}
      </button>
    </section>
  `;

  planBSheetBodyEl.innerHTML =
    currentHeroCard +
    (isFoodSpot ? renderFoodCompareDockHtml() : '') +
    renderStationSurvivalCardHtml(spot, activeData) +
    visitSectionHtml +
    durationSectionHtml +
    calloutBoxHtml +
    searchBarHtml +
    categoryBarHtml +
    `<div id="planb-options-list">${optionCards}</div>` +
    customEditSectionHtml +
    skipSectionHtml;
  planBSheetEl.classList.remove('hidden');
  planBSheetEl.setAttribute('aria-hidden', 'false');
  syncOverlayScrollLock();
  hydrateOfficialOgPhotosInDom(planBSheetBodyEl);
  if (wasHidden) {
    const panel = planBSheetEl.querySelector('.sheet-panel');
    if (panel) panel.scrollTop = 0;
    focusDialogPanel(planBSheetEl);
  }
}

function renderResetConfirmModal() {
  if (!resetModalEl || !resetModalTitleEl || !resetModalBodyEl) return;
  if (!pendingResetScope) {
    resetModalBackedUp = false;
    resetModalEl.classList.add('hidden');
    resetModalEl.setAttribute('aria-hidden', 'true');
    syncOverlayScrollLock();
    return;
  }
  const wasHidden = resetModalEl.classList.contains('hidden');
  if (wasHidden) {
    resetModalBackedUp = false;
  }
  const summary = getResetImpactSummary(state, pendingResetScope);
  const countBadgesHtml = Array.isArray(summary.deleteCountBadges) && summary.deleteCountBadges.length > 0
    ? `<div class="reset-count-chips">${summary.deleteCountBadges.map((b) => `<span class="reset-count-chip">${escapeHtml(b)}</span>`).join('')}</div>`
    : '';
  resetModalTitleEl.textContent = summary.title;
  resetModalEl.setAttribute('aria-label', summary.title || '기록 초기화 확인');
  resetModalBodyEl.innerHTML = `
    <div class="reset-delete-count-summary" id="reset-delete-count-summary">
      <strong>총 ${Number(summary.totalDeleteCount || 0)}건 초기화 예정</strong>
      ${countBadgesHtml}
    </div>
    <div class="modal-summary-box">
      <strong>⚠️ 삭제·초기화되는 항목</strong>
      <ul>${summary.deleteItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
    </div>
    <div class="modal-preserve-box">
      <strong>✓ 유지·안내</strong>
      <ul>${summary.preserveItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
    </div>
    <div class="reset-prebackup-box" id="reset-prebackup-box">
      <div class="small"><strong>💾 초기화 전 1탭 백업</strong> · 혹시 모를 복원을 위해 현재 기록을 파일로 먼저 저장할 수 있습니다.</div>
      <button type="button" class="btn btn-sm ${resetModalBackedUp ? 'btn-matcha' : 'btn-primary'}" id="reset-modal-backup-btn" data-action="export-download-from-reset">${resetModalBackedUp ? '✓ JSON 백업 저장됨 (다시 저장)' : '💾 먼저 JSON 백업 파일 저장'}</button>
    </div>
  `;
  resetModalEl.classList.remove('hidden');
  resetModalEl.setAttribute('aria-hidden', 'false');
  syncOverlayScrollLock();
  if (wasHidden) {
    focusDialogPanel(resetModalEl);
  }
}

function renderBasicInfoSheet({ force = false } = {}) {
  if (!basicInfoSheetEl || !basicInfoSheetBodyEl) return;
  if (!basicInfoSheetOpen) {
    basicInfoSheetEl.classList.add('hidden');
    basicInfoSheetEl.setAttribute('aria-hidden', 'true');
    syncOverlayScrollLock();
    return;
  }
  const wasHidden = basicInfoSheetEl.classList.contains('hidden');
  if (!wasHidden && !force) return;

  const count = Number(state.settings.travelerCount || 3);
  const ratePer100 = Math.round(Number(state.settings.exchangeRate || 9.2) * 100);
  const companions = Array.isArray(state.settings.companionNames) ? state.settings.companionNames : [];
  const periodVal = state.tripPeriod || {};
  const accNights = computeAccommodationNights(state, getActiveTripData());
  const accNightly = Number(state.accommodation?.nightlyCost || 0);
  const accNightlyCurrency = state.accommodation?.nightlyCostCurrency === 'JPY' ? 'JPY' : 'KRW';

  basicInfoSheetBodyEl.innerHTML = `
    <p class="small muted" style="margin:0;">여행 기간·인원·환율·예산·항공권·숙소 1박 비용·동행자 이름을 변경하면 모든 탭에 즉시 반영됩니다.</p>
    <form class="form-grid" data-form="basic-info-sheet">
      ${renderFormDraftNoticeHtml('basic-info-sheet')}
      <label class="field-label">
        출발일 (Day 1)
        <input type="date" name="startDate" class="input" value="${escapeHtml(periodVal.startDate || '')}" />
      </label>
      <label class="field-label">
        귀국일 (Day 3)
        <input type="date" name="endDate" class="input" value="${escapeHtml(periodVal.endDate || '')}" />
      </label>
      <label class="field-label">
        여행 인원 (명)
        <input type="number" name="travelerCount" class="input" min="1" max="12" step="1" value="${count}" required />
      </label>
      <label class="field-label">
        100엔당 원화 (KRW)
        <input type="number" name="krwPer100" class="input" min="100" step="1" value="${ratePer100}" required />
      </label>
      ${renderBudgetEditorSection('basic-info-sheet', {
        travelerCount: count,
        krwPer100: ratePer100,
        totalBudgetJpy: state.settings.totalBudgetJpy,
        totalBudgetKrw: state.settings.totalBudgetKrw,
      })}
      ${renderFlightCostEditorSection('basic-info-sheet', {
        travelerCount: count,
        krwPer100: ratePer100,
        flightCostKrw: state.settings.flightCostKrw,
      })}
      <label class="field-label">
        숙소 1박 비용 (${accNights}박 자동 차감)
        <input type="number" name="accommodationNightlyCost" class="input" min="0" step="1" placeholder="예: 180000 (원) 또는 20000 (엔)" value="${accNightly > 0 ? accNightly : ''}" />
      </label>
      <label class="field-label">
        숙소 비용 통화
        <select name="accommodationNightlyCurrency" class="select">
          <option value="KRW" ${accNightlyCurrency !== 'JPY' ? 'selected' : ''}>원 (KRW)</option>
          <option value="JPY" ${accNightlyCurrency === 'JPY' ? 'selected' : ''}>엔 (JPY)</option>
        </select>
      </label>
      <label class="field-label">
        동행자 1 (선택)
        <input type="text" name="companion1" class="input" placeholder="예: 지수" value="${escapeHtml(companions[0] || '')}" />
      </label>
      <label class="field-label">
        동행자 2 (선택)
        <input type="text" name="companion2" class="input" placeholder="예: 민수" value="${escapeHtml(companions[1] || '')}" />
      </label>
      <label class="field-label">
        동행자 3 (선택)
        <input type="text" name="companion3" class="input" placeholder="예: 준호" value="${escapeHtml(companions[2] || '')}" />
      </label>
      <div class="input-row" style="grid-column:1 / -1;justify-content:flex-end;">
        ${
          hasConfiguredTripPeriod(state) ||
          Number(state.settings.totalBudgetJpy || 0) > 0 ||
          Number(state.settings.totalBudgetKrw || 0) > 0 ||
          Number(state.settings.flightCostKrw || 0) > 0 ||
          companions.length > 0
            ? '<button type="button" class="btn btn-ghost" data-action="open-reset-modal" data-reset-scope="basic-info">🗑️ 기본정보 비우기</button>'
            : ''
        }
        <button type="button" class="btn btn-ghost" data-action="close-basic-info-sheet">닫기</button>
        <button type="submit" class="btn btn-primary">✓ 기본정보 저장</button>
      </div>
    </form>
  `;
  basicInfoSheetEl.setAttribute('aria-label', '여행 기본정보 설정');
  basicInfoSheetEl.classList.remove('hidden');
  basicInfoSheetEl.setAttribute('aria-hidden', 'false');
  syncOverlayScrollLock();
  hydrateBookingFormDraftsInDom(basicInfoSheetBodyEl);
  if (wasHidden) {
    const panel = basicInfoSheetEl.querySelector('.sheet-panel');
    if (panel) panel.scrollTop = 0;
    focusDialogPanel(basicInfoSheetEl);
  }
}

function renderMenuScanSummaryCardHtml(totals) {
  const ratePer100 = Math.round((totals.exchangeRate || 9.2) * 100);
  const count = totals.travelerCount || 3;
  return `
    <div class="menu-scan-summary-box" id="menu-scan-summary-box" aria-live="polite">
      <div class="menu-scan-summary-head">
        <span class="small muted">즉시 환산 결과 (100엔 ≈ ${ratePer100.toLocaleString('ko-KR')}원)</span>
        <span class="badge badge-accent">${count}인 1/N 기준</span>
      </div>
      <div class="menu-scan-summary-grid">
        <div class="menu-scan-metric">
          <div class="menu-scan-metric-label">엔화 합계</div>
          <div class="menu-scan-metric-value">${formatJpy(totals.totalJpy)}</div>
        </div>
        <div class="menu-scan-metric">
          <div class="menu-scan-metric-label">원화 환산</div>
          <div class="menu-scan-metric-value">${formatKrw(totals.totalKrw)}</div>
        </div>
        <div class="menu-scan-metric is-highlight">
          <div class="menu-scan-metric-label">${count}인 1/N (1인)</div>
          <div class="menu-scan-metric-value">${formatJpy(totals.perPersonJpy)}</div>
          <div class="small muted">약 ${formatKrw(totals.perPersonKrw)}</div>
        </div>
      </div>
    </div>
  `;
}

function drawCanvasRoundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawCanvasBarcode(ctx, x, y, width, height, seedText = 'OSAKA2N3D') {
  const barCount = 54;
  const step = width / barCount;
  ctx.fillStyle = '#0f172a';
  let seed = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    seed = (seed * 31 + seedText.charCodeAt(i)) % 997;
  }
  for (let i = 0; i < barCount; i += 1) {
    const val = (seed + i * 17) % 5;
    if (val === 0) continue;
    const w = val >= 3 ? Math.max(2, step * 0.65) : Math.max(1.5, step * 0.36);
    ctx.fillRect(x + i * step, y, w, height);
  }
}

function drawReceiptZigzagEdge(ctx, x, y, width, toothWidth, toothHeight, flipDown = false) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  const steps = Math.max(1, Math.floor(width / toothWidth));
  const realTooth = width / steps;
  for (let i = 0; i < steps; i += 1) {
    const midX = x + (i + 0.5) * realTooth;
    const nextX = x + (i + 1) * realTooth;
    const peakY = flipDown ? y + toothHeight : y - toothHeight;
    ctx.lineTo(midX, peakY);
    ctx.lineTo(nextX, y);
  }
  ctx.closePath();
}

function resolveSummaryCardFileName(cardData, template = summaryCardTemplate) {
  const cleanTpl = sanitizeSummaryCardTemplate(template);
  const baseName = String(cardData?.fileName || 'osaka-trip-summary.png');
  if (cleanTpl === 'boarding') {
    return baseName.replace('osaka-trip-summary', 'osaka-boarding-pass');
  }
  if (cleanTpl === 'receipt') {
    return baseName.replace('osaka-trip-summary', 'osaka-receipt');
  }
  return baseName;
}

function renderBoardingPassCardToCanvas(canvas, cardData) {
  const ctx = canvas?.getContext?.('2d');
  if (!ctx) return false;
  const W = 1080;
  const H = 1480;
  canvas.width = W;
  canvas.height = H;
  const fontStack = '"Pretendard", "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

  // 외곽 감성 배경
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(0.55, '#1e293b');
  bg.addColorStop(1, '#115e59');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 보딩패스 메인 티켓 카드
  const tx = 58;
  const ty = 58;
  const tw = W - 116;
  const th = H - 116;
  drawCanvasRoundedRect(ctx, tx, ty, tw, th, 40);
  ctx.fillStyle = '#fffdf7';
  ctx.fill();

  // 상단 항공사 스트립
  ctx.save();
  drawCanvasRoundedRect(ctx, tx, ty, tw, 250, 40);
  ctx.clip();
  const topGrad = ctx.createLinearGradient(tx, ty, tx + tw, ty + 250);
  topGrad.addColorStop(0, '#312e81');
  topGrad.addColorStop(1, '#4f46e5');
  ctx.fillStyle = topGrad;
  ctx.fillRect(tx, ty, tw, 250);
  ctx.restore();

  ctx.fillStyle = '#c7d2fe';
  ctx.font = `800 22px ${fontStack}`;
  ctx.fillText(`BOARDING PASS · ${String(cardData.airlineLabel || 'OSAKA AIR').toUpperCase().slice(0, 20)}`, tx + 46, ty + 68);

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 56px ${fontStack}`;
  ctx.fillText(String(cardData.routeCode || 'KIX ✈ HOME'), tx + 46, ty + 148);

  ctx.fillStyle = '#e0e7ff';
  ctx.font = `700 28px ${fontStack}`;
  ctx.fillText(String(cardData.subtitle || '2박 3일 동행 기록').slice(0, 38), tx + 46, ty + 206);

  // 등급 뱃지 (우상단)
  const rank = cardData.foodRank || { badgeIcon: '🍙', title: '오사카 입문자' };
  drawCanvasRoundedRect(ctx, W - 365, ty + 48, 260, 56, 28);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 22px ${fontStack}`;
  ctx.fillText(`${rank.badgeIcon} ${String(rank.title).slice(0, 12)}`, W - 342, ty + 84);

  // 좌우 천공 절취선 (티켓 감성)
  const perfY = 1130;
  ctx.save();
  ctx.setLineDash([14, 12]);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(tx + 34, perfY);
  ctx.lineTo(tx + tw - 34, perfY);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#172536';
  ctx.beginPath();
  ctx.arc(tx, perfY, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(tx + tw, perfY, 26, 0, Math.PI * 2);
  ctx.fill();

  // 본문 KPI 2열 (방문 스팟 · 도장깨기)
  drawCanvasRoundedRect(ctx, tx + 38, ty + 292, (tw - 102) / 2, 236, 26);
  ctx.fillStyle = '#eef2ff';
  ctx.fill();
  ctx.fillStyle = '#4338ca';
  ctx.font = `800 24px ${fontStack}`;
  ctx.fillText('VISITED SPOTS · 방문 스팟', tx + 68, ty + 346);
  ctx.fillStyle = '#0f172a';
  ctx.font = `900 58px ${fontStack}`;
  ctx.fillText(`${cardData.visitedCount} / ${cardData.totalSpots}곳`, tx + 68, ty + 424);
  ctx.fillStyle = '#475569';
  ctx.font = `700 26px ${fontStack}`;
  ctx.fillText(`일정 완료율 ${cardData.visitedPercent}%`, tx + 68, ty + 482);

  const c2x = tx + 38 + (tw - 102) / 2 + 26;
  drawCanvasRoundedRect(ctx, c2x, ty + 292, (tw - 102) / 2, 236, 26);
  ctx.fillStyle = '#ecfdf5';
  ctx.fill();
  ctx.fillStyle = '#047857';
  ctx.font = `800 24px ${fontStack}`;
  ctx.fillText('EKI FOOD STAMPS · 도장깨기', c2x + 30, ty + 346);
  ctx.fillStyle = '#0f172a';
  ctx.font = `900 58px ${fontStack}`;
  ctx.fillText(`${cardData.foodPercent}%`, c2x + 30, ty + 424);
  ctx.fillStyle = '#475569';
  ctx.font = `700 26px ${fontStack}`;
  ctx.fillText(`${cardData.foodStampedCount} / ${cardData.foodTotalCount}곳 도장 날인`, c2x + 30, ty + 482);

  // 총 지출 & 1인당 정산 블록
  drawCanvasRoundedRect(ctx, tx + 38, ty + 558, tw - 76, 256, 26);
  ctx.fillStyle = '#fefce8';
  ctx.fill();
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#a16207';
  ctx.font = `800 25px ${fontStack}`;
  ctx.fillText('TOTAL EXPENSE & SPLIT · 총 지출 / 1인 정산', tx + 70, ty + 616);

  ctx.fillStyle = '#111827';
  ctx.font = `900 62px ${fontStack}`;
  ctx.fillText(`¥${Number(cardData.totalSpentJpy || 0).toLocaleString('ko-KR')}`, tx + 70, ty + 694);

  ctx.fillStyle = '#334155';
  ctx.font = `700 30px ${fontStack}`;
  ctx.fillText(
    `총 약 ${Number(cardData.totalSpentKrw || 0).toLocaleString('ko-KR')}원 · 1인당 ¥${Number(cardData.perPersonJpy || 0).toLocaleString('ko-KR')} (${Number(cardData.perPersonKrw || 0).toLocaleString('ko-KR')}원)`,
    tx + 70,
    ty + 754,
  );

  // 스팟·먹방 하이라이트
  const names = cardData.stampedFoodNames?.length ? cardData.stampedFoodNames : cardData.topVisitedNames || [];
  ctx.fillStyle = '#1e293b';
  ctx.font = `800 24px ${fontStack}`;
  ctx.fillText('TRIP HIGHLIGHTS', tx + 44, ty + 872);
  ctx.fillStyle = '#475569';
  ctx.font = `700 26px ${fontStack}`;
  const highlightText = names.length
    ? names.slice(0, 4).map((n) => `✓ ${n}`).join('  ·  ')
    : '2박 3일 오사카 여행 기록 완주';
  ctx.fillText(highlightText.slice(0, 46), tx + 44, ty + 924);
  if (names.length > 4) {
    ctx.fillText(names.slice(4, 6).map((n) => `✓ ${n}`).join('  ·  ').slice(0, 46), tx + 44, ty + 968);
  }

  // 하단 스텁(바코드)
  ctx.fillStyle = '#64748b';
  ctx.font = `700 22px ${fontStack}`;
  ctx.fillText(`PASSENGER x${cardData.travelerCount} · STATUS: ARRIVED HOME`, tx + 44, perfY + 62);
  drawCanvasBarcode(ctx, tx + 44, perfY + 92, tw - 88, 128, cardData.fileName);
  ctx.fillStyle = '#334155';
  ctx.font = `700 22px monospace`;
  ctx.fillText(`${String(cardData.periodLabel || 'OSAKA-2N3D').slice(0, 28)}  //  THANK YOU FOR TRAVELING`, tx + 44, perfY + 252);
  return true;
}

function renderReceiptCardToCanvas(canvas, cardData) {
  const ctx = canvas?.getContext?.('2d');
  if (!ctx) return false;
  const W = 1080;
  const H = 1540;
  canvas.width = W;
  canvas.height = H;
  const fontStack = '"Pretendard", "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  const monoStack = '"JetBrains Mono", "Consolas", monospace';

  // 테이블 매트 배경
  const matGrad = ctx.createLinearGradient(0, 0, W, H);
  matGrad.addColorStop(0, '#e2e8f0');
  matGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = matGrad;
  ctx.fillRect(0, 0, W, H);

  // 영수증 본문 종이 + 상하 톱니
  const rx = 90;
  const ry = 76;
  const rw = W - 180;
  const rh = H - 152;
  ctx.fillStyle = '#fcfaf2';
  ctx.fillRect(rx, ry, rw, rh);
  drawReceiptZigzagEdge(ctx, rx, ry, rw, 24, 16, false);
  ctx.fill();
  drawReceiptZigzagEdge(ctx, rx, ry + rh, rw, 24, 16, true);
  ctx.fill();

  // 헤더
  ctx.fillStyle = '#111827';
  ctx.font = `900 46px ${fontStack}`;
  ctx.fillText('大阪 2泊3日 思い出レシート', rx + 54, ry + 86);

  ctx.fillStyle = '#475569';
  ctx.font = `700 25px ${monoStack}`;
  ctx.fillText(`${cardData.cityLabel} TRIP RECEIPT  //  ${cardData.periodLabel}`, rx + 54, ry + 136);
  ctx.fillText(`TRAVELERS: ${cardData.travelerCount}명  ·  RANK: ${cardData.foodRank?.badgeIcon || '🍙'} ${cardData.foodRank?.title || ''}`, rx + 54, ry + 174);

  const drawDashLine = (lineY) => {
    ctx.save();
    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rx + 48, lineY);
    ctx.lineTo(rx + rw - 48, lineY);
    ctx.stroke();
    ctx.restore();
  };

  drawDashLine(ry + 212);

  // 달성률 내역
  ctx.fillStyle = '#0f172a';
  ctx.font = `800 30px ${fontStack}`;
  ctx.fillText(`📍 방문 스팟 완료`, rx + 54, ry + 270);
  ctx.font = `900 32px ${monoStack}`;
  ctx.fillText(`${cardData.visitedCount} / ${cardData.totalSpots} (${cardData.visitedPercent}%)`, rx + rw - 320, ry + 270);

  ctx.font = `800 30px ${fontStack}`;
  ctx.fillText(`🍡 먹거리 도장깨기`, rx + 54, ry + 324);
  ctx.font = `900 32px ${monoStack}`;
  ctx.fillText(`${cardData.foodStampedCount} / ${cardData.foodTotalCount} (${cardData.foodPercent}%)`, rx + rw - 320, ry + 324);

  drawDashLine(ry + 362);

  // 항목별 영수증 라인
  ctx.fillStyle = '#64748b';
  ctx.font = `800 23px ${fontStack}`;
  ctx.fillText('ITEM · 다녀온 스팟 / 지출 내역', rx + 54, ry + 408);

  const items = Array.isArray(cardData.receiptItems) && cardData.receiptItems.length > 0
    ? cardData.receiptItems
    : [{ name: '오사카 2박 3일 자유 일정', amountJpy: cardData.localSpentJpy || 0 }];
  let rowY = ry + 462;
  for (const item of items.slice(0, 6)) {
    ctx.fillStyle = '#1e293b';
    ctx.font = `700 27px ${fontStack}`;
    ctx.fillText(`• ${String(item.name || '').slice(0, 22)}`, rx + 54, rowY);
    ctx.font = `800 27px ${monoStack}`;
    const amtText = item.amountJpy > 0 ? `¥${Number(item.amountJpy).toLocaleString('ko-KR')}` : 'CHECKED';
    ctx.fillText(amtText, rx + rw - 240, rowY);
    rowY += 54;
  }

  drawDashLine(ry + 802);

  // 합계 & 1인 정산
  ctx.fillStyle = '#111827';
  ctx.font = `900 38px ${fontStack}`;
  ctx.fillText('合計 · TOTAL SPENT', rx + 54, ry + 868);
  ctx.font = `900 54px ${fontStack}`;
  ctx.fillText(`¥${Number(cardData.totalSpentJpy || 0).toLocaleString('ko-KR')}`, rx + rw - 360, ry + 872);

  ctx.fillStyle = '#334155';
  ctx.font = `700 28px ${fontStack}`;
  ctx.fillText(`원화 환산 약 ${Number(cardData.totalSpentKrw || 0).toLocaleString('ko-KR')}원`, rx + 54, ry + 926);

  drawCanvasRoundedRect(ctx, rx + 50, ry + 958, rw - 100, 108, 18);
  ctx.fillStyle = '#f1f5f9';
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = `800 30px ${fontStack}`;
  ctx.fillText(
    `1人あたり (${cardData.travelerCount}인 정산): ¥${Number(cardData.perPersonJpy || 0).toLocaleString('ko-KR')} (${Number(cardData.perPersonKrw || 0).toLocaleString('ko-KR')}원)`,
    rx + 78,
    ry + 1024,
  );

  drawDashLine(ry + 1106);

  // 감사 문구 & 바코드
  ctx.fillStyle = '#0f172a';
  ctx.font = `900 30px ${fontStack}`;
  ctx.fillText('ありがとうございました！ · OSAKA TRIP COMPLETE', rx + 54, ry + 1164);
  drawCanvasBarcode(ctx, rx + 54, ry + 1196, rw - 108, 120, cardData.fileName);
  ctx.fillStyle = '#64748b';
  ctx.font = `700 21px ${monoStack}`;
  ctx.fillText(`* ${cardData.fileName}  //  KEEP FOR YOUR MEMORIES *`, rx + 54, ry + 1348);
  return true;
}

function renderTripSummaryCardToCanvas(canvas, cardData, template = summaryCardTemplate) {
  if (!canvas || typeof canvas.getContext !== 'function' || !cardData) return false;
  const cleanTemplate = sanitizeSummaryCardTemplate(template);
  if (cleanTemplate === 'boarding') {
    return renderBoardingPassCardToCanvas(canvas, cardData);
  }
  if (cleanTemplate === 'receipt') {
    return renderReceiptCardToCanvas(canvas, cardData);
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const W = 1080;
  const H = 1350;
  canvas.width = W;
  canvas.height = H;
  const fontStack = '"Pretendard", "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

  // 배경
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#eef2ff');
  bgGrad.addColorStop(0.5, '#f8fafc');
  bgGrad.addColorStop(1, '#ecfdf5');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 상단 히어로 배너
  drawCanvasRoundedRect(ctx, 56, 56, W - 112, 290, 42);
  const heroGrad = ctx.createLinearGradient(56, 56, W - 56, 346);
  heroGrad.addColorStop(0, '#1e1b4b');
  heroGrad.addColorStop(0.55, '#4338ca');
  heroGrad.addColorStop(1, '#0f766e');
  ctx.fillStyle = heroGrad;
  ctx.fill();

  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(W - 140, 125, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(W - 220, 295, 68, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 배지
  drawCanvasRoundedRect(ctx, 102, 102, 346, 48, 24);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.fill();
  ctx.fillStyle = '#e0e7ff';
  ctx.font = `800 22px ${fontStack}`;
  ctx.fillText('OSAKA 2N3D TRIP CARD', 126, 134);

  // 타이틀 & 기간
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 56px ${fontStack}`;
  ctx.fillText(String(cardData.title || '오사카 2박 3일 여행 기록').slice(0, 22), 102, 224);

  ctx.fillStyle = '#c7d2fe';
  ctx.font = `700 30px ${fontStack}`;
  ctx.fillText(String(cardData.subtitle || '2박 3일 여행 기록').slice(0, 40), 102, 286);

  // KPI 카드 1: 방문 스팟
  drawCanvasRoundedRect(ctx, 56, 382, (W - 140) / 2, 286, 34);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#c7d2fe';
  ctx.stroke();

  ctx.fillStyle = '#4f46e5';
  ctx.font = `800 26px ${fontStack}`;
  ctx.fillText('📍 방문 스팟', 96, 444);

  ctx.fillStyle = '#111827';
  ctx.font = `900 62px ${fontStack}`;
  ctx.fillText(`${cardData.visitedCount} / ${cardData.totalSpots}곳`, 96, 530);

  drawCanvasRoundedRect(ctx, 96, 564, 386, 18, 9);
  ctx.fillStyle = '#e2e8f0';
  ctx.fill();
  if (cardData.visitedPercent > 0) {
    const fillW = Math.max(22, Math.round((386 * Math.min(100, cardData.visitedPercent)) / 100));
    drawCanvasRoundedRect(ctx, 96, 564, fillW, 18, 9);
    ctx.fillStyle = '#4f46e5';
    ctx.fill();
  }
  ctx.fillStyle = '#475569';
  ctx.font = `700 26px ${fontStack}`;
  ctx.fillText(`일정 달성률 ${cardData.visitedPercent}%`, 96, 628);

  // KPI 카드 2: 먹거리 도장깨기
  const card2X = 56 + (W - 140) / 2 + 28;
  drawCanvasRoundedRect(ctx, card2X, 382, (W - 140) / 2, 286, 34);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#a7f3d0';
  ctx.stroke();

  ctx.fillStyle = '#059669';
  ctx.font = `800 26px ${fontStack}`;
  ctx.fillText('🍡 먹거리 도장깨기', card2X + 40, 444);

  ctx.fillStyle = '#111827';
  ctx.font = `900 62px ${fontStack}`;
  ctx.fillText(`${cardData.foodPercent}%`, card2X + 40, 530);

  drawCanvasRoundedRect(ctx, card2X + 40, 564, 386, 18, 9);
  ctx.fillStyle = '#e2e8f0';
  ctx.fill();
  if (cardData.foodPercent > 0) {
    const foodFillW = Math.max(22, Math.round((386 * Math.min(100, cardData.foodPercent)) / 100));
    drawCanvasRoundedRect(ctx, card2X + 40, 564, foodFillW, 18, 9);
    ctx.fillStyle = '#10b981';
    ctx.fill();
  }
  ctx.fillStyle = '#475569';
  ctx.font = `700 26px ${fontStack}`;
  ctx.fillText(`${cardData.foodStampedCount} / ${cardData.foodTotalCount}곳 스탬프 완료`, card2X + 40, 628);

  // KPI 카드 3: 총 지출 & 1인당 정산
  drawCanvasRoundedRect(ctx, 56, 700, W - 112, 280, 34);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#fde68a';
  ctx.stroke();

  ctx.fillStyle = '#b45309';
  ctx.font = `800 28px ${fontStack}`;
  ctx.fillText('💴 총 지출 요약', 98, 764);

  ctx.fillStyle = '#111827';
  ctx.font = `900 64px ${fontStack}`;
  ctx.fillText(`¥${Number(cardData.totalSpentJpy || 0).toLocaleString('ko-KR')}`, 98, 846);

  ctx.fillStyle = '#334155';
  ctx.font = `700 32px ${fontStack}`;
  ctx.fillText(
    `약 ${Number(cardData.totalSpentKrw || 0).toLocaleString('ko-KR')}원 · 1인당 ¥${Number(cardData.perPersonJpy || 0).toLocaleString('ko-KR')} (${Number(cardData.perPersonKrw || 0).toLocaleString('ko-KR')}원)`,
    98,
    904,
  );

  const subCostParts = [`현지 지출 ¥${Number(cardData.localSpentJpy || 0).toLocaleString('ko-KR')}`];
  if (cardData.flightCostKrw > 0) subCostParts.push(`항공 ${Number(cardData.flightCostKrw).toLocaleString('ko-KR')}원`);
  if (cardData.accommodationCostKrw > 0) subCostParts.push(`숙소 ${Number(cardData.accommodationCostKrw).toLocaleString('ko-KR')}원`);
  ctx.fillStyle = '#64748b';
  ctx.font = `600 24px ${fontStack}`;
  ctx.fillText(subCostParts.join(' · '), 98, 948);

  // 하단 스탬프 하이라이트 카드
  drawCanvasRoundedRect(ctx, 56, 1012, W - 112, 214, 34);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#cbd5e1';
  ctx.stroke();

  ctx.fillStyle = '#1e293b';
  ctx.font = `800 28px ${fontStack}`;
  const highlightTitle =
    cardData.ratedCount > 0 && cardData.averageRating
      ? `⭐ 평균 만족도 ${cardData.averageRating}/5 (${cardData.ratedCount}곳) · 다녀온 스팟·먹방`
      : '🏆 오사카 2박 3일 다녀온 스팟 · 먹방 기록';
  ctx.fillText(highlightTitle, 98, 1072);

  const highlights = cardData.stampedFoodNames?.length
    ? cardData.stampedFoodNames
    : cardData.topVisitedNames?.length
      ? cardData.topVisitedNames
      : ['일정·맛집 기록이 쌓이면 여기에 하이라이트로 표시됩니다.'];
  const line1 = highlights.slice(0, 3).map((n) => `• ${n}`).join('   ');
  const line2 = highlights.slice(3, 6).map((n) => `• ${n}`).join('   ');
  ctx.fillStyle = '#475569';
  ctx.font = `700 25px ${fontStack}`;
  ctx.fillText(line1.slice(0, 52), 98, 1134);
  if (line2) {
    ctx.fillText(line2.slice(0, 52), 98, 1180);
  }

  // 푸터
  ctx.fillStyle = '#64748b';
  ctx.font = `700 24px ${fontStack}`;
  ctx.fillText('오사카 2박 3일 동행 가이드 · 모바일 공유 카드', 64, 1284);
  return true;
}

function canvasToPngBlob(canvas) {
  return new Promise((resolve, reject) => {
    if (!canvas) {
      reject(new Error('Canvas 요소가 없습니다.'));
      return;
    }
    if (typeof canvas.toBlob === 'function') {
      try {
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
            return;
          }
          try {
            const dataUrl = canvas.toDataURL('image/png');
            const b64 = dataUrl.split(',')[1] || '';
            const bin = atob(b64);
            const arr = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i += 1) arr[i] = bin.charCodeAt(i);
            resolve(new Blob([arr], { type: 'image/png' }));
          } catch (err) {
            reject(err);
          }
        }, 'image/png');
        return;
      } catch {
        // fall through to toDataURL
      }
    }
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const b64 = dataUrl.split(',')[1] || '';
      const bin = atob(b64);
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) arr[i] = bin.charCodeAt(i);
      resolve(new Blob([arr], { type: 'image/png' }));
    } catch (err) {
      reject(err);
    }
  });
}

function downloadBlobAsFile(blob, fileName = 'osaka-trip-summary.png') {
  if (typeof document === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    return false;
  }
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => {
    try {
      URL.revokeObjectURL(objectUrl);
    } catch {
      // ignore revoke errors
    }
  }, 1500);
  return true;
}

function renderCommandPaletteBodyHtml() {
  const activeData = getActiveTripData();
  const res = searchQuickCommandPalette({
    query: commandPaletteState.query,
    state,
    tripData: activeData,
    forceRain: Boolean(weatherUiState.forceRain),
    fieldFocusMode: Boolean(fieldFocusMode),
  });
  const currentDay = activeData?.days?.find((d) => d.id === state?.activeDayId) || activeData?.days?.[0];
  const dayLabel = currentDay?.shortLabel || '현재 일차';
  const categories = ['식비·편의점·간식', '쇼핑·기념품', '교통·ICOCA', '병원·약국', '숙소(2박)', '기타'];

  const actionsHtml = res.actions.length
    ? `
      <section class="command-palette-section" aria-label="빠른 현장 액션">
        <div class="command-palette-section-title">⚡ 빠른 현장 액션</div>
        <div class="command-palette-actions">
          ${res.actions
            .map(
              (act) => `
                <button type="button" class="btn btn-sm ${act.cmd === 'quick-expense' && commandPaletteState.quickExpenseOpen ? 'btn-primary' : 'btn-soft'} command-palette-action-btn" data-action="palette-exec-action" data-cmd="${escapeHtml(act.cmd)}">
                  <span>${escapeHtml(act.icon)} ${escapeHtml(act.label)}</span>
                </button>
              `,
            )
            .join('')}
        </div>
      </section>
    `
    : '';

  const quickExpenseHtml = commandPaletteState.quickExpenseOpen
    ? `
      <form class="command-palette-quick-expense" data-form="palette-quick-expense" novalidate>
        <div class="input-row" style="justify-content:space-between;align-items:center;">
          <strong class="small">💴 화면 이동 없이 빠른 지출 등록 (${escapeHtml(dayLabel)})</strong>
          <button type="button" class="btn btn-sm btn-ghost" data-action="palette-exec-action" data-cmd="quick-expense">접기</button>
        </div>
        <div class="command-palette-expense-grid">
          <input
            type="number"
            name="amountJpy"
            id="palette-expense-amount-input"
            class="input"
            inputmode="numeric"
            min="1"
            step="1"
            value="${escapeHtml(commandPaletteState.expenseAmountJpy)}"
            placeholder="금액(엔) 예: 1200"
            aria-label="빠른 지출 금액(엔)"
            required
          />
          <input
            type="text"
            name="label"
            id="palette-expense-label-input"
            class="input"
            value="${escapeHtml(commandPaletteState.expenseLabel)}"
            placeholder="내용 예: 타코야키·커피"
            aria-label="빠른 지출 내용"
          />
          <select name="category" id="palette-expense-category-select" class="input" aria-label="빠른 지출 카테고리">
            ${categories
              .map(
                (cat) =>
                  `<option value="${escapeHtml(cat)}" ${commandPaletteState.expenseCategory === cat ? 'selected' : ''}>${escapeHtml(cat)}</option>`,
              )
              .join('')}
          </select>
        </div>
        <button type="submit" class="btn btn-matcha" style="width:100%;">💾 현재 화면 유지하며 지출 등록</button>
      </form>
    `
    : '';

  const spotsHtml = res.spots.length
    ? `
      <section class="command-palette-section" aria-label="일정 스팟 검색 결과">
        <div class="command-palette-section-title">📍 일정 스팟</div>
        <div class="command-palette-list">
          ${res.spots
            .map(
              (sp) => `
                <div class="command-palette-item">
                  <div class="command-palette-item-main">
                    <strong class="small">${escapeHtml(sp.name)}</strong>
                    <div class="small muted">${escapeHtml([sp.dayShortLabel, sp.effectiveTime, sp.area].filter(Boolean).join(' · '))}</div>
                  </div>
                  <div class="command-palette-item-btns">
                    <button type="button" class="btn btn-sm btn-soft" data-action="palette-pick-spot" data-day-id="${escapeHtml(sp.dayId)}" data-spot-id="${escapeHtml(sp.spotId)}">이동</button>
                    <button type="button" class="btn btn-sm btn-ghost" data-action="palette-open-spot-sheet" data-spot-id="${escapeHtml(sp.spotId)}">상세</button>
                  </div>
                </div>
              `,
            )
            .join('')}
        </div>
      </section>
    `
    : '';

  const foodsHtml = res.foods.length
    ? `
      <section class="command-palette-section" aria-label="주변 맛집 검색 결과">
        <div class="command-palette-section-title">🍜 추천 맛집</div>
        <div class="command-palette-list">
          ${res.foods
            .map(
              (fd) => `
                <div class="command-palette-item">
                  <div class="command-palette-item-main">
                    <strong class="small">${escapeHtml(fd.name)}</strong>
                    <div class="small muted">${escapeHtml([fd.area, fd.signature].filter(Boolean).join(' · '))}</div>
                  </div>
                  <div class="command-palette-item-btns">
                    <button type="button" class="btn btn-sm btn-primary" data-action="palette-add-food" data-item-id="${escapeHtml(fd.id)}" data-zone="${escapeHtml(fd.zone)}">➕ ${escapeHtml(dayLabel)}</button>
                    <a class="btn btn-sm btn-ghost" href="${escapeHtml(buildGoogleMapsUrl(fd.mapQuery))}" target="_blank" rel="noopener noreferrer">지도</a>
                  </div>
                </div>
              `,
            )
            .join('')}
        </div>
      </section>
    `
    : '';

  const phrasesHtml = res.phrases.length
    ? `
      <section class="command-palette-section" aria-label="일본어 회화 검색 결과">
        <div class="command-palette-section-title">🗣️ 일본어 회화 (1탭 제시 카드)</div>
        <div class="command-palette-list">
          ${res.phrases
            .map(
              (ph) => `
                <button type="button" class="command-palette-item is-clickable" data-action="palette-pick-phrase" data-phrase-id="${escapeHtml(ph.id)}">
                  <div class="command-palette-item-main">
                    <strong class="small">${escapeHtml(ph.ko)}</strong>
                    <div class="small muted">${escapeHtml(ph.jp)} · ${escapeHtml(ph.pron)}</div>
                  </div>
                  <span class="badge badge-accent">📺 크게</span>
                </button>
              `,
            )
            .join('')}
        </div>
      </section>
    `
    : '';

  const emptyHtml =
    res.totalMatches === 0 && !commandPaletteState.quickExpenseOpen
      ? `
        <div class="empty-state-box is-compact" role="status">
          <strong class="small">"${escapeHtml(res.query)}"에 맞는 결과가 없습니다.</strong>
          <div class="small muted">스팟명, 타코야키/라멘, 일본어 회화 또는 '30분', '우천', '지출'로 검색해 보세요.</div>
          <button type="button" class="btn btn-sm btn-soft" data-action="clear-command-palette-query">↺ 검색어 지우기</button>
        </div>
      `
      : '';

  return `${actionsHtml}${quickExpenseHtml}${spotsHtml}${foodsHtml}${phrasesHtml}${emptyHtml}`;
}

function updateCommandPaletteBody() {
  if (!commandPaletteBodyEl) return;
  commandPaletteBodyEl.innerHTML = renderCommandPaletteBodyHtml();
}

function renderCommandPaletteModal() {
  if (!commandPaletteModalEl || !commandPaletteBodyEl) return;
  if (!commandPaletteOpen) {
    commandPaletteModalEl.classList.add('hidden');
    commandPaletteModalEl.setAttribute('aria-hidden', 'true');
    syncOverlayScrollLock();
    return;
  }
  const wasHidden = commandPaletteModalEl.classList.contains('hidden');
  if (commandPaletteInputEl && commandPaletteInputEl.value !== commandPaletteState.query) {
    commandPaletteInputEl.value = commandPaletteState.query;
  }
  updateCommandPaletteBody();
  commandPaletteModalEl.classList.remove('hidden');
  commandPaletteModalEl.setAttribute('aria-hidden', 'false');
  syncOverlayScrollLock();
  if (wasHidden && commandPaletteInputEl && typeof commandPaletteInputEl.focus === 'function') {
    try {
      commandPaletteInputEl.focus({ preventScroll: true });
    } catch {
      commandPaletteInputEl.focus();
    }
  }
}

function renderSummaryCardSheet() {
  if (!summaryCardSheetEl || !summaryCardSheetBodyEl) return;
  if (!summaryCardSheetOpen) {
    summaryCardSheetEl.classList.add('hidden');
    summaryCardSheetEl.setAttribute('aria-hidden', 'true');
    syncOverlayScrollLock();
    return;
  }
  const wasHidden = summaryCardSheetEl.classList.contains('hidden');
  const cardData = buildTripSummaryCardData(state, getActiveTripData());
  summaryCardTemplate = sanitizeSummaryCardTemplate(summaryCardTemplate);
  const templateTabs = [
    { id: 'boarding', label: '🎫 보딩패스' },
    { id: 'receipt', label: '🧾 일본 영수증' },
    { id: 'classic', label: '🖼️ 기본 카드' },
  ];

  summaryCardSheetBodyEl.innerHTML = `
    <div class="summary-card-template-tabs" role="group" aria-label="공유 카드 스타일 선택">
      ${templateTabs
        .map(
          (tpl) =>
            `<button type="button" class="btn btn-sm ${summaryCardTemplate === tpl.id ? 'btn-primary' : 'btn-ghost'}" data-action="select-summary-card-template" data-template="${escapeHtml(tpl.id)}" aria-pressed="${String(summaryCardTemplate === tpl.id)}">${escapeHtml(tpl.label)}</button>`,
        )
        .join('')}
    </div>
    <div class="summary-card-preview-wrap">
      <canvas id="summary-card-canvas" class="summary-card-canvas" width="1080" height="1480" role="img" aria-label="${escapeHtml(`${cardData.title} 공유 카드 미리보기`)}"></canvas>
    </div>
    <div class="summary-card-meta-strip">
      <span class="badge badge-accent">방문 ${cardData.visitedCount}/${cardData.totalSpots} (${cardData.visitedPercent}%)</span>
      <span class="badge badge-matcha">도장깨기 ${cardData.foodPercent}% · ${escapeHtml(cardData.foodRank?.badgeIcon || '')} ${escapeHtml(cardData.foodRank?.title || '')}</span>
      <span class="badge">총 지출 ${formatJpy(cardData.totalSpentJpy)} (1인 ${formatJpy(cardData.perPersonJpy)})</span>
    </div>
    <div class="summary-card-actions">
      <button type="button" class="btn btn-primary" data-action="download-summary-card-png">💾 PNG 이미지 저장</button>
      <button type="button" class="btn btn-matcha" data-action="share-summary-card-png">📤 모바일 공유하기</button>
      <button type="button" class="btn btn-soft" data-action="copy-trip-summary-report">📋 텍스트 요약 복사</button>
    </div>
  `;

  const canvasEl = document.getElementById('summary-card-canvas');
  renderTripSummaryCardToCanvas(canvasEl, cardData, summaryCardTemplate);

  summaryCardSheetEl.classList.remove('hidden');
  summaryCardSheetEl.setAttribute('aria-hidden', 'false');
  syncOverlayScrollLock();
  if (wasHidden) {
    const panel = summaryCardSheetEl.querySelector('.sheet-panel');
    if (panel) panel.scrollTop = 0;
    focusDialogPanel(summaryCardSheetEl);
  }
}

function renderYenTokenBadgeHtml(item) {
  const holeHtml = item.hasHole ? '<span class="yen-token-hole" aria-hidden="true"></span>' : '';
  return `
    <div class="yen-token-chip ${item.kind === 'bill' ? 'is-bill' : 'is-coin'} ${escapeHtml(item.colorClass || '')}" aria-label="${escapeHtml(`${item.label} ${item.qty}개`)}">
      <span class="yen-token-visual ${item.kind === 'bill' ? 'is-bill' : 'is-coin'} ${escapeHtml(item.colorClass || '')}">
        ${holeHtml}
        <span class="yen-token-denom">${escapeHtml(item.shortLabel)}</span>
      </span>
      <span class="yen-token-qty">×${Number(item.qty)}</span>
    </div>
  `;
}

function renderYenHelperPlanRegionHtml() {
  const rate = Number(state?.settings?.exchangeRate || 9.2);
  const rawTargetNum = Number(String(yenHelperUiState.targetJpy || '').replace(/[^\d]/g, ''));
  const plan = buildYenPaymentHelperPlan({
    targetJpy: rawTargetNum,
    holdings: state?.yenWallet,
    paidOverrideJpy: yenHelperUiState.paidOverrideJpy,
  });

  if (!plan.ok) {
    return `
      <div class="empty-state-box is-compact" role="status">
        <strong class="small">결제할 엔화 금액을 입력해 주세요.</strong>
        <div class="small muted">${escapeHtml(plan.message || '1엔 이상 입력하면 동전·지폐 조합을 바로 계산합니다.')}</div>
      </div>
    `;
  }

  const tenderChipsHtml = plan.quickTenderOptions
    .map((amt, idx) => {
      const isSelected =
        yenHelperUiState.paidOverrideJpy !== null
          ? Number(yenHelperUiState.paidOverrideJpy) === amt
          : plan.paidJpy === amt;
      const chipLabel = idx === 0 && amt === plan.targetJpy ? `딱 맞게 ${formatJpy(amt)}` : `${formatJpy(amt)} 내기`;
      return `<button type="button" class="btn btn-sm ${isSelected ? 'btn-primary' : 'btn-ghost'}" data-action="select-yen-helper-tender" data-tender-jpy="${amt}" aria-pressed="${String(isSelected)}">${escapeHtml(chipLabel)}</button>`;
    })
    .join('');

  const payGridHtml = plan.payItems.length
    ? `<div class="yen-token-grid">${plan.payItems.map(renderYenTokenBadgeHtml).join('')}</div>`
    : '<p class="small muted">표시할 조합이 없습니다.</p>';

  const changeSectionHtml =
    plan.changeJpy === 0
      ? `
        <div class="yen-helper-change-box is-exact" role="status">
          <strong class="small">✨ 거스름돈 없음 (¥0)</strong>
          <span class="small muted">동전 늘지 않고 딱 맞게 계산됩니다.</span>
        </div>
      `
      : `
        <div class="yen-helper-change-box" role="status">
          <div class="input-row" style="justify-content:space-between;align-items:center;">
            <strong class="small">🔄 받을 거스름돈</strong>
            <strong class="small">${formatJpy(plan.changeJpy)} (약 ${formatKrw(Math.round(plan.changeJpy * rate))})</strong>
          </div>
          <div class="yen-token-grid">${plan.changeItems.map(renderYenTokenBadgeHtml).join('')}</div>
        </div>
      `;

  return `
    <div class="yen-helper-krw-hint small muted">
      원화 환산 약 <strong>${formatKrw(Math.round(plan.targetJpy * rate))}</strong> · 1인(3인 기준) ${formatJpy(Math.round(plan.targetJpy / Math.max(1, Number(state?.settings?.travelerCount || 3))))}
    </div>
    <div class="yen-helper-tender-row" role="group" aria-label="지불 금액 빠른 선택">${tenderChipsHtml}</div>
    <section class="yen-helper-result-card" aria-label="추천 동전 및 지폐 조합">
      <div class="input-row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <strong class="small">🤲 이렇게 내세요 (지불 ${formatJpy(plan.paidJpy)})</strong>
        <span class="badge ${plan.mode === 'wallet' ? 'badge-matcha' : 'badge-accent'}">${plan.mode === 'wallet' ? '내 지갑 최적화' : plan.changeJpy === 0 ? '딱 맞는 조합' : '거스름돈 안내'}</span>
      </div>
      <div class="small muted">${escapeHtml(plan.message)}</div>
      ${payGridHtml}
      ${changeSectionHtml}
    </section>
  `;
}

function updateYenHelperPlanRegion() {
  const regionEl = document.getElementById('yen-helper-plan-region');
  if (regionEl) {
    regionEl.innerHTML = renderYenHelperPlanRegionHtml();
  }
  const registerBtn = document.getElementById('yen-helper-register-btn');
  if (registerBtn) {
    const amt = Math.round(Number(String(yenHelperUiState.targetJpy || '').replace(/[^\d]/g, '')));
    const valid = Number.isFinite(amt) && amt >= 1;
    registerBtn.disabled = !valid;
    registerBtn.textContent = valid ? `💾 1탭 지출에 등록 (${formatJpy(amt)})` : '💾 1탭 지출에 등록';
  }
}

function renderYenHelperSheet() {
  if (!yenHelperSheetEl || !yenHelperSheetBodyEl) return;
  if (!yenHelperSheetOpen) {
    yenHelperSheetEl.classList.add('hidden');
    yenHelperSheetEl.setAttribute('aria-hidden', 'true');
    syncOverlayScrollLock();
    return;
  }
  const wasHidden = yenHelperSheetEl.classList.contains('hidden');
  const activeData = getActiveTripData();
  const categories = ['식비·편의점·간식', '쇼핑·기념품', '교통·ICOCA', '병원·약국', '숙소(2박)', '기타'];
  const selectedCategory = categories.includes(yenHelperUiState.category) ? yenHelperUiState.category : categories[0];
  const selectedDayId = yenHelperUiState.dayId || state?.activeDayId || activeData?.days?.[0]?.id || 'day1';
  const savedCompanions = Array.isArray(state?.settings?.companionNames) ? state.settings.companionNames : [];
  const wallet = state?.yenWallet || {};
  let walletSum = 0;
  for (const denom of YEN_DENOM_LIST) {
    walletSum += denom * Math.max(0, Number(wallet[denom] || 0));
  }
  const rawAmt = Math.round(Number(String(yenHelperUiState.targetJpy || '').replace(/[^\d]/g, '')));
  const isAmtValid = Number.isFinite(rawAmt) && rawAmt >= 1;

  yenHelperSheetBodyEl.innerHTML = `
    <div class="yen-helper-amount-box">
      <label class="field-label" style="margin:0;">
        결제할 엔화 금액 (JPY)
        <div class="input-row">
          <input
            type="text"
            id="yen-helper-target-input"
            class="input"
            inputmode="numeric"
            value="${escapeHtml(yenHelperUiState.targetJpy)}"
            placeholder="예: 1380"
            aria-label="결제할 엔화 금액"
          />
          <button type="button" class="btn btn-sm btn-ghost" data-action="clear-yen-helper-target">지우기</button>
        </div>
      </label>
      <div class="yen-helper-quick-row" role="group" aria-label="금액 빠른 더하기">
        <button type="button" class="btn btn-sm btn-soft" data-action="add-yen-helper-quick" data-delta="100">+¥100</button>
        <button type="button" class="btn btn-sm btn-soft" data-action="add-yen-helper-quick" data-delta="500">+¥500</button>
        <button type="button" class="btn btn-sm btn-soft" data-action="add-yen-helper-quick" data-delta="1000">+¥1,000</button>
        <button type="button" class="btn btn-sm btn-soft" data-action="add-yen-helper-quick" data-delta="5000">+¥5,000</button>
      </div>
    </div>

    <div id="yen-helper-plan-region">${renderYenHelperPlanRegionHtml()}</div>

    <details class="yen-wallet-details" ${yenHelperUiState.walletOpen ? 'open' : ''}>
      <summary class="small" style="cursor:pointer;font-weight:800;">👛 내 현금 지갑 맞추기 (현재 ${formatJpy(walletSum)}) ▾</summary>
      <div class="yen-wallet-editor-wrap">
        <div class="input-row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px;">
          <button type="button" class="btn btn-sm btn-soft" data-action="fill-yen-wallet-starter">💵 기본 현금 예시 채우기</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="clear-yen-wallet">↺ 지갑 비우기</button>
        </div>
        <div class="yen-wallet-editor-grid">
          ${YEN_DENOM_LIST.map((denom) => {
            const meta = YEN_DENOMINATION_META[denom];
            const cnt = Math.max(0, Math.round(Number(wallet[denom] || 0)));
            return `
              <div class="yen-wallet-row">
                <span class="yen-wallet-denom-label">${escapeHtml(meta.shortLabel)}</span>
                <div class="yen-denom-controls">
                  <button type="button" class="btn btn-sm btn-ghost" data-action="adjust-yen-wallet-denom" data-denom="${denom}" data-delta="-1" aria-label="${escapeHtml(meta.label)} 1개 빼기">-</button>
                  <strong class="yen-wallet-cnt">${cnt}</strong>
                  <button type="button" class="btn btn-sm btn-soft" data-action="adjust-yen-wallet-denom" data-denom="${denom}" data-delta="1" aria-label="${escapeHtml(meta.label)} 1개 추가">+</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </details>

    <section class="yen-helper-register-box" aria-label="1탭 지출 등록">
      <strong class="small">🧾 결제 완료 후 1탭 지출 등록</strong>
      <div class="yen-helper-register-fields">
        <input
          type="text"
          id="yen-helper-label-input"
          class="input"
          value="${escapeHtml(yenHelperUiState.label)}"
          placeholder="예: 로손 간식 또는 타코야키 (비우면 '엔화 현금 결제')"
          aria-label="지출 항목명"
        />
        <div class="yen-helper-select-row">
          <select id="yen-helper-category-select" class="input" aria-label="지출 카테고리">
            ${categories
              .map((cat) => `<option value="${escapeHtml(cat)}" ${selectedCategory === cat ? 'selected' : ''}>${escapeHtml(cat)}</option>`)
              .join('')}
          </select>
          <select id="yen-helper-day-select" class="input" aria-label="일차 선택">
            ${(activeData?.days || [])
              .map((d) => `<option value="${escapeHtml(d.id)}" ${selectedDayId === d.id ? 'selected' : ''}>${escapeHtml(d.shortLabel)}</option>`)
              .join('')}
          </select>
        </div>
        ${
          savedCompanions.length
            ? `
              <select id="yen-helper-payer-select" class="input" aria-label="결제자 선택">
                <option value="" ${!yenHelperUiState.payer ? 'selected' : ''}>결제자 선택 안 함</option>
                ${savedCompanions
                  .map((name) => `<option value="${escapeHtml(name)}" ${yenHelperUiState.payer === name ? 'selected' : ''}>👤 ${escapeHtml(name)}</option>`)
                  .join('')}
              </select>
            `
            : ''
        }
      </div>
      <button
        type="button"
        id="yen-helper-register-btn"
        class="btn btn-matcha"
        data-action="register-yen-helper-expense"
        style="width:100%;"
        ${isAmtValid ? '' : 'disabled'}
      >${isAmtValid ? `💾 1탭 지출에 등록 (${formatJpy(rawAmt)})` : '💾 1탭 지출에 등록'}</button>
    </section>
  `;

  yenHelperSheetEl.classList.remove('hidden');
  yenHelperSheetEl.setAttribute('aria-hidden', 'false');
  syncOverlayScrollLock();
  if (wasHidden) {
    const panel = yenHelperSheetEl.querySelector('.sheet-panel');
    if (panel) panel.scrollTop = 0;
    focusDialogPanel(yenHelperSheetEl);
  }
}

function renderFoodCompareSheet() {
  if (!foodCompareSheetEl || !foodCompareSheetBodyEl) return;
  if (!foodCompareSheetOpen) {
    foodCompareSheetEl.classList.add('hidden');
    foodCompareSheetEl.setAttribute('aria-hidden', 'true');
    syncOverlayScrollLock();
    return;
  }
  const wasHidden = foodCompareSheetEl.classList.contains('hidden');
  const count = Math.max(1, Number(state?.settings?.travelerCount || 3));
  const rate = Number(state?.settings?.exchangeRate || 9.2);
  const matrix = buildFoodCompareMatrix(foodCompareItems, count, rate);
  const activeData = getActiveTripData();
  const activeDay = activeData?.days?.find((d) => d.id === state?.activeDayId) || activeData?.days?.[0];
  const dayLabel = activeDay?.shortLabel || '오늘 일정';

  if (matrix.count === 0) {
    foodCompareSheetBodyEl.innerHTML = `
      <div class="empty-state-box">
        <strong class="small">비교함에 담긴 맛집이 없습니다.</strong>
        <div class="small muted">근처 맛집 추천이나 Plan B 목록에서 ⚖️ 비교 버튼을 눌러 2~3곳을 담아보세요.</div>
        <div class="empty-state-actions">
          <button type="button" class="btn btn-sm btn-primary" data-action="close-food-compare-sheet">닫기</button>
        </div>
      </div>
    `;
  } else {
    const noticeHtml = !matrix.canCompare
      ? `<div class="food-compare-notice small">💡 1곳 더 담으면(최대 3곳) 가격·도보 거리·대기 팁을 나란히 비교할 수 있습니다.</div>`
      : `<div class="food-compare-notice small">✓ <strong>${matrix.count}곳</strong>을 나란히 비교 중입니다. 마음에 드는 곳을 1탭으로 ${escapeHtml(dayLabel)}에 확정하세요.</div>`;

    const cardsHtml = matrix.items
      .map((item) => {
        const badges = [];
        if (item.isCheapest) badges.push('<span class="badge badge-matcha">💰 최저가</span>');
        if (item.isClosest) badges.push('<span class="badge badge-sky">📍 가장 가까움</span>');
        const mapUrl = buildGoogleMapsUrl(item.mapQuery || item.name);
        const priceText =
          item.perPersonJpy > 0
            ? `1인 ${formatJpy(item.perPersonJpy)} (약 ${formatKrw(item.perPersonKrw)}) · ${matrix.travelerCount}인 ${formatJpy(item.totalJpy)}`
            : '현장 메뉴별 상이';

        return `
          <article class="food-compare-card" data-compare-item-id="${escapeHtml(item.id)}">
            <div class="food-compare-card-head">
              <div class="food-compare-card-title-wrap">
                <strong>${escapeHtml(item.name)}</strong>
                ${item.area ? `<span class="small muted">${escapeHtml(item.area)}</span>` : ''}
              </div>
              <button
                type="button"
                class="btn btn-sm btn-ghost"
                data-action="remove-food-compare-item"
                data-item-id="${escapeHtml(item.id)}"
                aria-label="${escapeHtml(item.name)} 비교에서 제거"
              >✕</button>
            </div>
            ${badges.length ? `<div class="food-compare-badges">${badges.join('')}</div>` : ''}
            <dl class="food-compare-dl">
              <div class="food-compare-row">
                <dt>🕒 영업시간</dt>
                <dd>${escapeHtml(item.hoursLabel)}</dd>
              </div>
              <div class="food-compare-row">
                <dt>🚶 도보 거리</dt>
                <dd>${escapeHtml(item.walkLabel)}</dd>
              </div>
              <div class="food-compare-row">
                <dt>🍽️ 대표 메뉴</dt>
                <dd>${escapeHtml(item.signatureLabel)}</dd>
              </div>
              <div class="food-compare-row">
                <dt>💴 예상 가격</dt>
                <dd>${escapeHtml(priceText)}</dd>
              </div>
              <div class="food-compare-row">
                <dt>⏳ 웨이팅 팁</dt>
                <dd>${escapeHtml(item.waitingTip)}</dd>
              </div>
            </dl>
            <div class="food-compare-card-actions">
              <button
                type="button"
                class="btn btn-sm btn-primary"
                data-action="confirm-compare-food-item"
                data-item-id="${escapeHtml(item.id)}"
                style="width:100%;"
              >✓ ${item.sourceType === 'planb' && item.sourceSpotId ? 'Plan B로 일정 확정' : `${escapeHtml(dayLabel)} 일정에 확정`}</button>
              <a
                class="btn btn-sm btn-soft"
                href="${escapeHtml(mapUrl)}"
                ${renderMapLinkAttributes({ name: item.name, mapQuery: item.mapQuery || item.name, area: item.area || '' })}
                target="_blank"
                rel="noopener noreferrer"
                style="width:100%;"
              >🗺️ 구글 지도</a>
            </div>
          </article>
        `;
      })
      .join('');

    foodCompareSheetBodyEl.innerHTML = `
      ${noticeHtml}
      <div class="food-compare-grid">${cardsHtml}</div>
      <div class="input-row" style="justify-content:flex-end;margin-top:10px;">
        <button type="button" class="btn btn-sm btn-ghost" data-action="clear-food-compare">🗑️ 비교함 비우기</button>
      </div>
    `;
  }

  foodCompareSheetEl.classList.remove('hidden');
  foodCompareSheetEl.setAttribute('aria-hidden', 'false');
  syncOverlayScrollLock();
  if (wasHidden) {
    const panel = foodCompareSheetEl.querySelector('.sheet-panel');
    if (panel) panel.scrollTop = 0;
    focusDialogPanel(foodCompareSheetEl);
  }
}

function renderTaxFreeCalcSheet() {
  if (!taxFreeCalcSheetEl || !taxFreeCalcSheetBodyEl) return;
  if (!taxFreeCalcSheetOpen) {
    taxFreeCalcSheetEl.classList.add('hidden');
    taxFreeCalcSheetEl.setAttribute('aria-hidden', 'true');
    syncOverlayScrollLock();
    return;
  }
  const wasHidden = taxFreeCalcSheetEl.classList.contains('hidden');
  const rate = Number(state?.settings?.exchangeRate || 9.2);
  const summary = computeTaxFreeBasketSummary(taxFreeCalcUiState.items, {
    exchangeRate: rate,
    taxRate: taxFreeCalcUiState.taxRate,
    priceMode: taxFreeCalcUiState.priceMode,
  });

  const gaugeStatusText = summary.isEligible
    ? '✓ ¥5,000 면세 기준 달성!'
    : summary.totalQty > 0
      ? `세전 ${formatJpy(summary.shortfallExcludedJpy)} (표시 ${formatJpy(summary.shortfallIncludedJpy)}) 더 담으면 면세`
      : `세전 ¥5,000 (표시 ${formatJpy(summary.thresholdIncludedJpy)}) 이상 면세`;

  const gaugeBadgeClass = summary.isEligible ? 'badge-matcha' : summary.totalQty > 0 ? 'badge-amber' : '';
  const gaugeBadgeText = summary.isEligible
    ? '면세 달성'
    : summary.totalQty > 0
      ? `${summary.shortfallIncludedJpy.toLocaleString('ko-KR')}엔 부족`
      : '기준 ¥5,000';

  const refundAmountJpy = summary.isEligible ? summary.estimatedRefundJpy : summary.potentialRefundJpy;
  const refundAmountKrw = summary.isEligible ? summary.estimatedRefundKrw : summary.potentialRefundKrw;
  const refundSubText = summary.isEligible
    ? `약 ${formatKrw(refundAmountKrw)} · 면세 환급 적용`
    : summary.totalQty > 0
      ? `약 ${formatKrw(refundAmountKrw)} · 기준 달성 시 절감`
      : '품목을 담으면 예상 환급액 계산';

  const presetsHtml = TAX_FREE_QUICK_PRESETS.map(
    (preset) => `
      <button
        type="button"
        class="taxfree-sheet-preset-chip"
        data-action="add-taxfree-preset"
        data-preset-id="${escapeHtml(preset.id)}"
      >
        <span class="taxfree-sheet-preset-name">${escapeHtml(preset.name)}</span>
        <span class="taxfree-sheet-preset-meta">${formatJpy(preset.amountJpy)} · ${preset.isConsumable ? '소모품' : '일반품'}</span>
      </button>
    `,
  ).join('');

  const itemsHtml = summary.items.length
    ? summary.items
        .map(
          (item) => `
            <div class="taxfree-sheet-item">
              <div class="taxfree-sheet-item-info">
                <div class="taxfree-sheet-item-title-row">
                  <strong class="taxfree-sheet-item-name">${escapeHtml(item.name)}</strong>
                  <button
                    type="button"
                    class="taxfree-sheet-type-pill ${item.isConsumable ? 'is-consumable' : 'is-general'}"
                    data-action="toggle-taxfree-item-type"
                    data-item-id="${escapeHtml(item.id)}"
                    aria-label="${escapeHtml(item.name)} 구분 전환 (현재 ${item.isConsumable ? '소모품' : '일반품'})"
                  >${item.isConsumable ? '🧴 소모품' : '👕 일반품'}</button>
                </div>
                <div class="small muted">
                  ${formatJpy(item.amountJpy)} × ${item.qty}개 = <strong>${formatJpy(item.lineTotalJpy)}</strong>
                  (약 ${formatKrw(Math.round(item.lineTotalJpy * summary.exchangeRate))})
                </div>
              </div>
              <div class="taxfree-sheet-item-controls">
                <button
                  type="button"
                  class="btn btn-sm btn-ghost"
                  data-action="step-taxfree-item-qty"
                  data-item-id="${escapeHtml(item.id)}"
                  data-delta="-1"
                  aria-label="${escapeHtml(item.name)} 수량 1 감소"
                >-</button>
                <span class="taxfree-sheet-item-qty" aria-label="수량 ${item.qty}개">${item.qty}</span>
                <button
                  type="button"
                  class="btn btn-sm btn-soft"
                  data-action="step-taxfree-item-qty"
                  data-item-id="${escapeHtml(item.id)}"
                  data-delta="1"
                  aria-label="${escapeHtml(item.name)} 수량 1 증가"
                >+</button>
                <button
                  type="button"
                  class="btn btn-sm btn-ghost"
                  data-action="remove-taxfree-item"
                  data-item-id="${escapeHtml(item.id)}"
                  aria-label="${escapeHtml(item.name)} 삭제"
                >✕</button>
              </div>
            </div>
          `,
        )
        .join('')
    : '<p class="small muted taxfree-sheet-empty">위 인기 프리셋을 1탭으로 담거나 아래 입력란에 쇼핑 예정 금액을 추가해 보세요.</p>';

  taxFreeCalcSheetBodyEl.innerHTML = `
    <section class="taxfree-sheet-gauge-card" aria-label="¥5,000 면세 기준 달성 게이지">
      <div class="taxfree-sheet-gauge-head">
        <div>
          <strong class="small">🎯 ¥5,000 면세 기준 달성 게이지</strong>
          <div class="small muted">${escapeHtml(gaugeStatusText)}</div>
        </div>
        <div class="taxfree-sheet-gauge-right">
          <span class="badge ${gaugeBadgeClass}">${escapeHtml(gaugeBadgeText)}</span>
          <strong class="taxfree-sheet-gauge-pct">${summary.gaugePercent}%</strong>
        </div>
      </div>
      <div
        class="taxfree-sheet-gauge-track"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow="${summary.gaugePercent}"
        aria-label="¥5,000 면세 기준 달성률 ${summary.gaugePercent}%"
      >
        <div class="taxfree-sheet-gauge-fill ${summary.isEligible ? 'is-eligible' : ''}" style="width:${summary.gaugePercent}%;"></div>
      </div>
      <div class="taxfree-sheet-gauge-meta small muted">
        <span>세전 합계 ${formatJpy(summary.totalExcludedJpy)} / ¥5,000</span>
        <span>표시(세후) ${formatJpy(summary.totalIncludedJpy)} / ${formatJpy(summary.thresholdIncludedJpy)}</span>
      </div>
    </section>

    <div class="taxfree-sheet-kpi-grid">
      <div class="taxfree-sheet-kpi-box">
        <div class="small muted">예상 환급액 (${summary.taxRate}%)</div>
        <div class="taxfree-sheet-kpi-value ${summary.isEligible ? 'is-eligible' : ''}">${formatJpy(refundAmountJpy)}</div>
        <div class="small muted">${escapeHtml(refundSubText)}</div>
      </div>
      <div class="taxfree-sheet-kpi-box">
        <div class="small muted">${summary.isEligible ? '면세 적용 예상 결제액' : '예상 결제 금액'}</div>
        <div class="taxfree-sheet-kpi-value">${formatJpy(summary.netPayableJpy)}</div>
        <div class="small muted">약 ${formatKrw(summary.netPayableKrw)} · 총 ${summary.totalQty}개</div>
      </div>
    </div>

    <section class="taxfree-sheet-seal-notice is-${summary.sealWarningLevel}" aria-label="소모품 밀봉 주의 안내">
      <div class="taxfree-sheet-seal-head">
        <strong class="small">${escapeHtml(summary.sealWarningTitle)}</strong>
        <span class="small muted">소모품 ${summary.consumableQty}개 · 일반품 ${summary.generalQty}개</span>
      </div>
      <ul class="taxfree-sheet-seal-list">
        ${summary.sealWarningLines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
      </ul>
    </section>

    <div class="taxfree-sheet-mode-row">
      <div class="taxfree-sheet-chip-group" role="group" aria-label="가격 입력 기준 선택">
        <button
          type="button"
          class="taxfree-rate-chip ${summary.priceMode === 'tax-included' ? 'is-active' : ''}"
          data-action="set-taxfree-calc-mode"
          data-mode="tax-included"
          aria-pressed="${summary.priceMode === 'tax-included'}"
        >세금 포함 가격(표시가)</button>
        <button
          type="button"
          class="taxfree-rate-chip ${summary.priceMode === 'tax-excluded' ? 'is-active' : ''}"
          data-action="set-taxfree-calc-mode"
          data-mode="tax-excluded"
          aria-pressed="${summary.priceMode === 'tax-excluded'}"
        >세전 가격</button>
      </div>
      <div class="taxfree-sheet-chip-group" role="group" aria-label="소비세율 선택">
        <button
          type="button"
          class="taxfree-rate-chip ${summary.taxRate === 10 ? 'is-active' : ''}"
          data-action="set-taxfree-calc-rate"
          data-rate="10"
          aria-pressed="${summary.taxRate === 10}"
        >10% 일반·소모품</button>
        <button
          type="button"
          class="taxfree-rate-chip ${summary.taxRate === 8 ? 'is-active' : ''}"
          data-action="set-taxfree-calc-rate"
          data-rate="8"
          aria-pressed="${summary.taxRate === 8}"
        >8% 식품</button>
      </div>
    </div>

    <section class="taxfree-sheet-section" aria-label="1탭 인기 면세 품목 담기">
      <div class="small muted" style="margin-bottom:6px;">⚡ 돈키호테·드럭스토어 1탭 빠른 담기</div>
      <div class="taxfree-sheet-presets">${presetsHtml}</div>
    </section>

    <form class="taxfree-sheet-add-form" data-form="taxfree-calc-add" aria-label="면세 품목 직접 추가">
      <input
        type="text"
        id="taxfree-calc-name-input"
        name="name"
        class="input"
        placeholder="품목명 (예: 로토 안약)"
        aria-label="쇼핑 품목명"
        value="${escapeHtml(taxFreeCalcUiState.draftName)}"
      />
      <input
        type="number"
        id="taxfree-calc-amount-input"
        name="amountJpy"
        inputmode="numeric"
        min="1"
        step="10"
        class="input"
        placeholder="금액(¥)"
        aria-label="엔화 가격"
        value="${escapeHtml(taxFreeCalcUiState.draftAmountJpy)}"
      />
      <div class="taxfree-sheet-draft-type" role="group" aria-label="품목 구분 선택">
        <button
          type="button"
          class="btn btn-sm ${taxFreeCalcUiState.draftIsConsumable ? 'btn-primary' : 'btn-ghost'}"
          data-action="set-taxfree-draft-type"
          data-consumable="true"
          aria-pressed="${taxFreeCalcUiState.draftIsConsumable}"
        >🧴 소모품</button>
        <button
          type="button"
          class="btn btn-sm ${!taxFreeCalcUiState.draftIsConsumable ? 'btn-primary' : 'btn-ghost'}"
          data-action="set-taxfree-draft-type"
          data-consumable="false"
          aria-pressed="${!taxFreeCalcUiState.draftIsConsumable}"
        >👕 일반품</button>
      </div>
      <button type="submit" class="btn btn-sm btn-primary taxfree-sheet-add-btn">+ 담기</button>
    </form>

    <section class="taxfree-sheet-section" aria-label="담은 면세 쇼핑 목록">
      <div class="taxfree-sheet-list-head">
        <strong class="small">🛍️ 담은 품목 (${summary.itemCount}종 · ${summary.totalQty}개)</strong>
        <button
          type="button"
          class="btn btn-sm btn-ghost"
          data-action="clear-taxfree-basket"
          ${summary.items.length ? '' : 'disabled'}
        >🗑️ 비우기</button>
      </div>
      <div class="taxfree-sheet-list">${itemsHtml}</div>
    </section>

    <div class="taxfree-sheet-footer-actions">
      <button
        type="button"
        class="btn btn-matcha"
        data-action="commit-taxfree-basket-expense"
        style="width:100%;"
        ${summary.netPayableJpy > 0 ? '' : 'disabled'}
      >${summary.netPayableJpy > 0 ? `💾 쇼핑 지출로 등록 (${formatJpy(summary.netPayableJpy)})` : '💾 품목을 담으면 쇼핑 지출로 바로 등록'}</button>
    </div>
  `;

  taxFreeCalcSheetEl.classList.remove('hidden');
  taxFreeCalcSheetEl.setAttribute('aria-hidden', 'false');
  syncOverlayScrollLock();
  if (wasHidden) {
    const panel = taxFreeCalcSheetEl.querySelector('.sheet-panel');
    if (panel) panel.scrollTop = 0;
    focusDialogPanel(taxFreeCalcSheetEl);
  }
}

function renderAmenityFinderSheet() {
  if (!amenityFinderSheetEl || !amenityFinderSheetBodyEl) return;
  if (!amenityFinderSheetOpen) {
    amenityFinderSheetEl.classList.add('hidden');
    amenityFinderSheetEl.setAttribute('aria-hidden', 'true');
    syncOverlayScrollLock();
    return;
  }
  const wasHidden = amenityFinderSheetEl.classList.contains('hidden');
  const activeData = getActiveTripData();
  const nowMs = Date.now();
  const nowJstDate = getJstTimeParts(nowMs).isoDate;
  const isDuringTripNow = (activeData?.days || []).some((d) => d?.isoDate === nowJstDate);
  const nowInfo = getNowSpot(activeData, state, isDuringTripNow ? { nowMs } : null);
  const anchorResult = buildAmenitySearchAnchorList({
    tripData: activeData,
    state,
    nowSpot: nowInfo?.spot || null,
    gpsCoords: gpsState.coords || null,
  });
  const selectedAnchor =
    anchorResult.anchors.find((a) => a.id === amenityFinderSelectedAnchorId) ||
    anchorResult.anchors[0];
  amenityFinderSelectedAnchorId = selectedAnchor?.id || '';

  const anchorChipsHtml = anchorResult.anchors
    .map(
      (anchor) => `
        <button
          type="button"
          class="amenity-anchor-chip ${anchor.id === selectedAnchor?.id ? 'is-active' : ''}"
          data-action="select-amenity-anchor"
          data-anchor-id="${escapeHtml(anchor.id)}"
          aria-pressed="${anchor.id === selectedAnchor?.id ? 'true' : 'false'}"
        >${escapeHtml(anchor.label)}</button>
      `,
    )
    .join('');

  const gpsActionLabel =
    gpsState.status === 'loading'
      ? '위치 확인 중...'
      : anchorResult.isLocalOsakaGps
        ? '↻ GPS 새로고침'
        : '📡 현재 위치 확인';

  const amenityCardsHtml = AMENITY_FINDER_CATEGORIES.map((cat) => {
    const mapUrl = buildAmenityGoogleMapsUrl({ categoryId: cat.id, anchor: selectedAnchor });
    return `
      <a
        class="amenity-card"
        href="${escapeHtml(mapUrl)}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="${escapeHtml(`${selectedAnchor?.label || '선택 위치'} 근처 ${cat.label} 구글맵 열기`)}"
      >
        <div class="amenity-card-top">
          <span class="amenity-card-icon" aria-hidden="true">${escapeHtml(cat.icon)}</span>
          <div class="amenity-card-title-wrap">
            <strong class="amenity-card-title">${escapeHtml(cat.label)}</strong>
            <span class="small muted">${escapeHtml(cat.subLabel)}</span>
          </div>
        </div>
        <p class="amenity-card-tip small muted">${escapeHtml(cat.tip)}</p>
        <span class="amenity-card-cta">🗺️ 구글맵 검색 ↗</span>
      </a>
    `;
  }).join('');

  amenityFinderSheetBodyEl.innerHTML = `
    <section class="amenity-anchor-box" aria-label="편의시설 검색 기준 위치 선택">
      <div class="amenity-anchor-head">
        <div>
          <strong class="small">📍 검색 기준 위치</strong>
          <div class="small muted">${escapeHtml(selectedAnchor?.label || '')}${
            selectedAnchor?.subLabel ? ` · ${escapeHtml(selectedAnchor.subLabel)}` : ''
          }</div>
        </div>
        <button
          type="button"
          class="btn btn-sm btn-soft"
          data-action="request-gps"
          ${gpsState.status === 'loading' ? 'disabled' : ''}
        >${escapeHtml(gpsActionLabel)}</button>
      </div>
      ${
        anchorResult.isFarOutsideOsaka
          ? '<div class="small muted">오사카 도착 전이어서 선택한 일정 스팟 기준으로 검색합니다.</div>'
          : ''
      }
      <div class="amenity-anchor-row" role="group" aria-label="기준 스팟 선택">${anchorChipsHtml}</div>
    </section>

    <div class="amenity-grid" role="list" aria-label="주변 편의시설 1탭 구글맵 검색">${amenityCardsHtml}</div>

    <div class="amenity-footer-row">
      <span class="small muted">💡 일본어 현지 키워드(コインロッカー·コンビニ·公衆トイレ·薬局)로 바로 찾습니다.</span>
      <button type="button" class="btn btn-sm btn-soft" data-action="open-locker-memos-from-amenity">🧳 내 코인라커 메모 보기</button>
    </div>
  `;

  amenityFinderSheetEl.classList.remove('hidden');
  amenityFinderSheetEl.setAttribute('aria-hidden', 'false');
  syncOverlayScrollLock();
  if (wasHidden) {
    const panel = amenityFinderSheetEl.querySelector('.sheet-panel');
    if (panel) panel.scrollTop = 0;
    focusDialogPanel(amenityFinderSheetEl);
  }
}

function renderPhotoDiarySheet() {
  if (!photoDiarySheetEl || !photoDiarySheetBodyEl) return;
  if (!photoDiarySheetOpen) {
    photoDiarySheetEl.classList.add('hidden');
    photoDiarySheetEl.setAttribute('aria-hidden', 'true');
    syncOverlayScrollLock();
    return;
  }
  const wasHidden = photoDiarySheetEl.classList.contains('hidden');
  const activeData = getActiveTripData();
  const diary = buildMiniPhotoDiary(activeData, state);
  const validDayIds = new Set(['all', ...diary.days.map((d) => d.dayId)]);
  const activeFilter = validDayIds.has(photoDiaryDayFilter) ? photoDiaryDayFilter : 'all';
  const visibleDays =
    activeFilter === 'all' ? diary.days : diary.days.filter((d) => d.dayId === activeFilter);

  const filterChipsHtml = [
    `<button type="button" class="photo-diary-filter-chip ${activeFilter === 'all' ? 'is-active' : ''}" data-action="set-photo-diary-day" data-day-id="all" aria-pressed="${activeFilter === 'all' ? 'true' : 'false'}">전체 (${diary.totalEntries})</button>`,
    ...diary.days.map(
      (d) =>
        `<button type="button" class="photo-diary-filter-chip ${activeFilter === d.dayId ? 'is-active' : ''}" data-action="set-photo-diary-day" data-day-id="${escapeHtml(d.dayId)}" aria-pressed="${activeFilter === d.dayId ? 'true' : 'false'}">${escapeHtml(d.shortLabel)} (${d.entryCount})</button>`,
    ),
  ].join('');

  const daysHtml = visibleDays
    .map((day) => {
      const cardsHtml =
        day.entries.length > 0
          ? day.entries
              .map((entry) => {
                const photoUrl = foodStampPreviewUrls.get(entry.spotId) || '';
                const starsText =
                  entry.rating > 0
                    ? `${'★'.repeat(entry.rating)}${'☆'.repeat(Math.max(0, 5 - entry.rating))}`
                    : '별점 미입력';
                return `
                  <article class="photo-diary-card" data-spot-id="${escapeHtml(entry.spotId)}">
                    <div class="photo-diary-media">
                      ${
                        photoUrl
                          ? `<img class="photo-diary-img" src="${escapeHtml(photoUrl)}" alt="${escapeHtml(entry.name)} 추억 사진" />`
                          : `<div class="photo-diary-placeholder"><span>📸</span><span class="small muted">${entry.hasPhoto ? '사진 불러오는 중...' : '현장 사진 1장 남기기'}</span></div>`
                      }
                      <input
                        type="file"
                        accept="image/*"
                        class="visually-hidden"
                        data-spot-diary-photo-input="${escapeHtml(entry.spotId)}"
                        aria-label="${escapeHtml(entry.name)} 포토 다이어리 사진 선택"
                      />
                    </div>
                    <div class="photo-diary-card-body">
                      <div class="photo-diary-card-meta small muted">
                        <span>🕒 ${escapeHtml(entry.timeLabel || '')}</span>
                        <span>${escapeHtml(entry.area || '')}</span>
                      </div>
                      <strong class="photo-diary-card-title">${escapeHtml(entry.name)}</strong>
                      <div class="photo-diary-card-rating">
                        <span class="photo-diary-stars ${entry.rating > 0 ? 'has-rating' : ''}">${escapeHtml(starsText)}</span>
                        ${entry.completed ? '<span class="badge badge-matcha">완료</span>' : ''}
                      </div>
                      ${
                        entry.comment
                          ? `<p class="photo-diary-comment">“${escapeHtml(entry.comment)}”</p>`
                          : '<p class="photo-diary-comment is-empty small muted">1줄 소감은 완료 카드에서 바로 적을 수 있어요.</p>'
                      }
                      <div class="photo-diary-card-actions">
                        <button type="button" class="btn btn-sm btn-soft" data-action="pick-spot-diary-photo" data-spot-id="${escapeHtml(entry.spotId)}">${photoUrl ? '🔄 사진 변경' : '📸 사진 추가'}</button>
                        ${
                          photoUrl || entry.hasPhoto
                            ? `<button type="button" class="btn btn-sm btn-ghost" data-action="clear-spot-diary-photo" data-spot-id="${escapeHtml(entry.spotId)}">삭제</button>`
                            : ''
                        }
                      </div>
                    </div>
                  </article>
                `;
              })
              .join('')
          : '<p class="small muted photo-diary-empty-day">아직 이 날 완료하거나 사진·후기를 남긴 일정이 없습니다.</p>';

      return `
        <section class="photo-diary-day-block" aria-label="${escapeHtml(day.shortLabel)} 추억 앨범">
          <div class="photo-diary-day-head">
            <strong class="small">${escapeHtml(day.shortLabel)} (${escapeHtml(day.dateLabel)}) · ${escapeHtml(day.title)}</strong>
            <span class="small muted">${day.entryCount}곳 · 사진 ${day.photoCount}장</span>
          </div>
          <div class="photo-diary-grid">${cardsHtml}</div>
        </section>
      `;
    })
    .join('');

  photoDiarySheetBodyEl.innerHTML = `
    <div class="photo-diary-kpi-row">
      <div class="photo-diary-kpi-box">
        <span class="small muted">기록한 장소</span>
        <strong>${diary.totalEntries}곳</strong>
      </div>
      <div class="photo-diary-kpi-box">
        <span class="small muted">현장 사진</span>
        <strong>${diary.totalPhotos}장</strong>
      </div>
      <div class="photo-diary-kpi-box">
        <span class="small muted">평균 별점</span>
        <strong>${diary.avgRating > 0 ? `★ ${diary.avgRating}` : '-'}</strong>
      </div>
    </div>
    <div class="photo-diary-filter-bar" role="group" aria-label="일차별 포토 다이어리 필터">${filterChipsHtml}</div>
    ${
      diary.totalEntries === 0
        ? '<p class="small muted photo-diary-empty-all">일정 카드에서 ✓ 완료를 누르고 별점·1줄 소감·현장 사진 1장을 남기면 이곳에 1~3일차 시간순 추억 앨범으로 자동 모아집니다.</p>'
        : daysHtml
    }
  `;

  photoDiarySheetEl.classList.remove('hidden');
  photoDiarySheetEl.setAttribute('aria-hidden', 'false');
  syncOverlayScrollLock();
  if (wasHidden) {
    const panel = photoDiarySheetEl.querySelector('.sheet-panel');
    if (panel) panel.scrollTop = 0;
    focusDialogPanel(photoDiarySheetEl);
  }
}

function renderMenuScanSheet({ force = false } = {}) {
  if (!menuScanSheetEl || !menuScanSheetBodyEl) return;
  if (!menuScanSheetOpen) {
    menuScanSheetEl.classList.add('hidden');
    menuScanSheetEl.setAttribute('aria-hidden', 'true');
    syncOverlayScrollLock();
    return;
  }
  const wasHidden = menuScanSheetEl.classList.contains('hidden');
  if (!wasHidden && !force) return;

  const activeData = getActiveTripData();
  const count = Math.max(1, Number(state.settings?.travelerCount || 3));
  const rate = Number(state.settings?.exchangeRate || 9.2);
  const draftAmountNum = Number(String(menuScanUiState.amountDraft || '').replace(/[^\d]/g, ''));
  const totals = computeMenuScanTotals(menuScanUiState.items, {
    exchangeRate: rate,
    travelerCount: count,
    overrideTotalJpy: Number.isFinite(draftAmountNum) && draftAmountNum > 0 ? draftAmountNum : null,
  });

  const savedCompanions = Array.isArray(state.settings?.companionNames) ? state.settings.companionNames : [];
  const payerChipsHtml = savedCompanions.length
    ? `<div class="companion-chip-row" aria-label="결제자 빠른 선택">${savedCompanions
        .map(
          (name) =>
            `<button type="button" class="btn btn-sm btn-ghost companion-chip" data-action="fill-menu-scan-payer" data-payer="${escapeHtml(name)}">👤 ${escapeHtml(name)}</button>`,
        )
        .join('')}</div>`
    : '';

  const categories = [
    '식비·편의점·간식',
    '쇼핑·기념품',
    '교통·ICOCA',
    '병원·약국',
    '숙소(2박)',
    '기타',
  ];
  const selectedCategory = categories.includes(menuScanUiState.categoryDraft)
    ? menuScanUiState.categoryDraft
    : '식비·편의점·간식';
  const selectedDayId = menuScanUiState.dayIdDraft || state.activeDayId || 'day1';

  const statusHtml = menuScanUiState.message
    ? `<div class="async-status-bar ${
        menuScanUiState.status === 'running'
          ? 'is-loading'
          : menuScanUiState.status === 'error' || menuScanUiState.status === 'empty'
            ? 'is-error'
            : 'is-done'
      }" data-ocr-status="menu-scan" role="status" aria-live="polite" aria-atomic="true">${escapeHtml(
        menuScanUiState.message,
      )}</div>`
    : '<div class="async-status-bar hidden" data-ocr-status="menu-scan" role="status" aria-live="polite" aria-atomic="true"></div>';

  const previewHtml = menuScanUiState.previewUrl
    ? `
      <div class="menu-scan-preview">
        <img src="${escapeHtml(menuScanUiState.previewUrl)}" alt="스캔한 메뉴판·영수증 미리보기" class="menu-scan-preview-img" />
        <button type="button" class="btn btn-sm btn-ghost" data-action="reset-menu-scan">다시 찍기</button>
      </div>
    `
    : '';

  const itemsHtml =
    Array.isArray(menuScanUiState.items) && menuScanUiState.items.length > 0
      ? `
        <div class="menu-scan-items-section">
          <div class="input-row" style="justify-content:space-between;align-items:center;">
            <strong class="small">${
              menuScanUiState.mode === 'receipt'
                ? '🧾 영수증 항목 · 합계 (체크 항목만 합산)'
                : `🍜 인식된 항목 ${menuScanUiState.items.length}건 (체크 항목만 합산)`
            }</strong>
            <span class="small muted">${count}인 1/N 자동 계산</span>
          </div>
          <div class="menu-scan-items-list">
            ${menuScanUiState.items
              .map((item) => {
                const isSelected = item.selected !== false;
                return `
                  <div class="menu-scan-item-row ${isSelected ? 'is-selected' : ''} ${item.isTotal ? 'is-total-row' : ''}">
                    <label class="menu-scan-item-check">
                      <input
                        type="checkbox"
                        data-action="toggle-menu-scan-item"
                        data-item-id="${escapeHtml(item.id)}"
                        ${isSelected ? 'checked' : ''}
                      />
                      <span class="menu-scan-item-main">
                        <span class="menu-scan-item-title-row">
                          <strong>${escapeHtml(item.rawLabel)}</strong>
                          ${
                            item.koreanHint
                              ? `<span class="badge ${item.isTotal ? 'badge-matcha' : 'badge-accent'}">${escapeHtml(
                                  item.koreanHint,
                                )}</span>`
                              : ''
                          }
                          ${item.isTaxExcluded ? '<span class="badge badge-amber">세별도</span>' : ''}
                        </span>
                        <span class="menu-scan-item-prices">
                          <strong>${formatJpy(item.amountJpy)}</strong>
                          <span class="small muted">약 ${formatKrw(item.amountKrw)} · 1인 ${formatJpy(item.perPersonJpy)}</span>
                        </span>
                      </span>
                    </label>
                    <button
                      type="button"
                      class="btn btn-sm btn-soft menu-scan-one-tap-btn"
                      data-action="quick-add-menu-scan-item"
                      data-item-id="${escapeHtml(item.id)}"
                    >1탭 등록</button>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `
      : '';

  const submitLabel =
    totals.totalJpy > 0
      ? `💳 ${formatJpy(totals.totalJpy)} (1인 ${formatJpy(totals.perPersonJpy)}) 지출 바로 등록`
      : '💳 지출 바로 등록';

  menuScanSheetBodyEl.innerHTML = `
    <p class="small muted" style="margin:0;">식당 메뉴판이나 영수증을 찍으면 일본어 항목·엔화 가격을 읽어 원화와 ${count}인 1/N 금액을 바로 계산해 드립니다.</p>
    <div class="menu-scan-capture-row">
      <input
        id="menu-scan-file-input"
        type="file"
        accept="image/*"
        capture="environment"
        class="sr-only-file"
        data-menu-scan-input="camera"
      />
      <input
        id="menu-scan-gallery-input"
        type="file"
        accept="image/*"
        class="sr-only-file"
        data-menu-scan-input="gallery"
      />
      <button type="button" class="btn btn-primary" data-action="trigger-menu-scan-camera">📷 메뉴·영수증 촬영</button>
      <button type="button" class="btn btn-soft" data-action="trigger-menu-scan-gallery">🖼️ 사진 불러오기</button>
    </div>
    ${previewHtml}
    ${statusHtml}
    ${renderMenuScanSummaryCardHtml(totals)}
    ${itemsHtml}
    <form class="form-grid" data-form="menu-scan-register">
      <label class="field-label">
        일차
        <select name="dayId" class="select">
          ${activeData.days
            .map(
              (d) =>
                `<option value="${escapeHtml(d.id)}" ${d.id === selectedDayId ? 'selected' : ''}>${escapeHtml(
                  d.shortLabel,
                )} (${escapeHtml(d.dateLabel)})</option>`,
            )
            .join('')}
        </select>
      </label>
      <label class="field-label">
        카테고리
        <select name="category" class="select">
          ${categories
            .map(
              (cat) =>
                `<option value="${escapeHtml(cat)}" ${cat === selectedCategory ? 'selected' : ''}>${escapeHtml(cat)}</option>`,
            )
            .join('')}
        </select>
      </label>
      <label class="field-label">
        항목명
        <input
          type="text"
          name="label"
          class="input"
          value="${escapeHtml(menuScanUiState.labelDraft)}"
          placeholder="예: 타코야키 · 생맥주"
          required
        />
      </label>
      <label class="field-label">
        금액 (JPY)
        <input
          type="number"
          name="amountJpy"
          class="input"
          min="1"
          step="1"
          value="${escapeHtml(menuScanUiState.amountDraft)}"
          placeholder="예: 2410"
          required
        />
      </label>
      <label class="field-label" style="grid-column:1 / -1;">
        결제자 이름 (선택 · 비우면 공용 지출)
        <input
          type="text"
          name="payer"
          list="payer-name-list"
          class="input"
          value="${escapeHtml(menuScanUiState.payerDraft)}"
          placeholder="예: 지수"
        />
      </label>
      ${payerChipsHtml ? `<div style="grid-column:1 / -1;">${payerChipsHtml}</div>` : ''}
      <label class="checkbox-inline" style="grid-column:1 / -1;">
        <input type="checkbox" name="isPersonal" value="1" ${menuScanUiState.isPersonalDraft ? 'checked' : ''} />
        1인 개인 지출 (더치페이 정산 제외)
      </label>
      <div class="input-row" style="grid-column:1 / -1;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-ghost" data-action="close-menu-scan-sheet">닫기</button>
        <button type="submit" id="menu-scan-submit-btn" class="btn btn-primary" style="flex:1 1 auto;">${escapeHtml(submitLabel)}</button>
      </div>
    </form>
    <details class="menu-scan-text-details" ${menuScanUiState.textEditorOpen ? 'open' : ''}>
      <summary class="small" style="cursor:pointer;font-weight:700;">✏️ 인식 텍스트 수정 · 직접 붙여넣어 분석</summary>
      <div class="list-stack" style="margin-top:8px;">
        <textarea
          id="menu-scan-raw-textarea"
          class="textarea"
          rows="4"
          placeholder="예:
たこ焼き 8個 ¥680
お好み焼き 豚玉 ¥1,180
生ビール ¥550
合計 ¥2,410"
        >${escapeHtml(menuScanUiState.rawText)}</textarea>
        <button type="button" class="btn btn-sm btn-soft" data-action="parse-menu-scan-text">🔍 텍스트로 항목·가격 분석</button>
      </div>
    </details>
  `;

  menuScanSheetEl.setAttribute('aria-label', '메뉴·영수증 OCR 스캔 및 원화·1/N 환산');
  menuScanSheetEl.classList.remove('hidden');
  menuScanSheetEl.setAttribute('aria-hidden', 'false');
  syncOverlayScrollLock();
  if (wasHidden) {
    const panel = menuScanSheetEl.querySelector('.sheet-panel');
    if (panel) panel.scrollTop = 0;
    focusDialogPanel(menuScanSheetEl);
  }
}

function ensurePhraseOverlayEl() {
  if (typeof document === 'undefined') return null;
  let overlayEl = document.getElementById('phrase-overlay');
  if (!overlayEl) {
    overlayEl = document.createElement('div');
    overlayEl.id = 'phrase-overlay';
    overlayEl.className = 'phrase-overlay hidden';
    overlayEl.setAttribute('role', 'dialog');
    overlayEl.setAttribute('aria-modal', 'true');
    overlayEl.setAttribute('aria-hidden', 'true');
    overlayEl.setAttribute('aria-labelledby', 'phrase-overlay-title');
    overlayEl.setAttribute('aria-label', '큰 글씨 일본어 회화 카드');
    document.body.appendChild(overlayEl);
  }
  return overlayEl;
}

function sanitizeTaxiTextLine(raw) {
  const cleaned = String(raw ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/\(\s*\)|\[\s*\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || /^(?:undefined|null|nan)$/i.test(cleaned)) {
    return '';
  }
  return cleaned;
}

function sanitizeTaxiMultilineText(raw) {
  const lines = String(raw ?? '').split(/\r?\n/);
  const seen = new Set();
  const out = [];
  for (const line of lines) {
    const clean = sanitizeTaxiTextLine(line);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out.join('\n');
}

function buildSafeTaxiHotelOverlayPayload(activeData, currentState) {
  const card = buildTaxiHotelCardData(activeData, currentState) || {};
  const acc = currentState?.accommodation || {};
  const rawName = sanitizeTaxiTextLine(acc.name);
  const rawAddress = sanitizeTaxiTextLine(acc.address);
  const rawArea = sanitizeTaxiTextLine(acc.area);
  const hotelName =
    sanitizeTaxiTextLine(card.hotelName) ||
    rawName ||
    (card.hasAccommodation ? '입력한 숙소' : '오사카 난바역 (숙소 미입력)');

  const addressOnlyInput = Boolean(card.hasAccommodation && !rawName && (rawAddress || rawArea));
  let jpDisplayText = addressOnlyInput
    ? sanitizeTaxiMultilineText(['こちらの住所までお願いします。', rawAddress || rawArea].join('\n'))
    : sanitizeTaxiMultilineText(card.jpDisplayText);
  if (!jpDisplayText) {
    jpDisplayText = '難波駅までお願いします。\n(Namba Station, Osaka)';
  }

  const jpLines = jpDisplayText.split('\n');
  const hasAddressInfo =
    !card.hasAccommodation ||
    Boolean(rawAddress) ||
    Boolean(rawArea) ||
    jpLines.length >= 3 ||
    /[周辺駅]/.test(jpDisplayText);

  let note = sanitizeTaxiTextLine(card.note);
  let showRegisterHotelBtn = !card.hasAccommodation;
  let registerHotelBtnLabel = '🏨 내 숙소 등록하기';
  if (!card.hasAccommodation) {
    note = '항공·숙소 탭에서 숙소를 등록하면 내 호텔 주소로 자동 바뀝니다.';
  } else if (!hasAddressInfo) {
    note = '숙소 일본어·영문 주소가 비어 있습니다. 항공·숙소 탭에서 주소를 입력하면 기사님께 더 정확히 전달할 수 있습니다.';
    showRegisterHotelBtn = true;
    registerHotelBtnLabel = '🏨 숙소 주소 입력하기';
  }

  const copyText = sanitizeTaxiMultilineText(card.copyText) || jpDisplayText;
  const speakText = addressOnlyInput
    ? 'こちらの住所までお願いします。'
    : sanitizeTaxiTextLine(card.speakText) || 'こちらのホテルまでお願いします。';
  const rawMapUrl = String(card.mapUrl || '').trim();
  const mapUrl = /^https?:\/\//i.test(rawMapUrl) ? rawMapUrl : '';
  const subtitle = sanitizeTaxiTextLine(card.subtitle) || '택시 기사님께 이 화면을 그대로 보여주세요';

  const keyPron = !card.hasAccommodation
    ? '난바에키마데 오네가이시마스 (난바역까지 부탁드립니다)'
    : addressOnlyInput
      ? '고치라노 쥬쇼마데 오네가이시마스 (이 주소까지 부탁드립니다)'
      : '고치라노 호테루마데 오네가이시마스 (이 호텔까지 부탁드립니다)';

  return {
    isTaxiHotelCard: true,
    category: '택시 기사님',
    ko: addressOnlyInput ? '입력한 숙소 주소' : hotelName,
    targetText: jpDisplayText,
    speakText,
    copyText,
    keyPron,
    sourceLabel: subtitle,
    hidePronPrefix: true,
    note,
    lang: 'ja-JP',
    phraseId: card.hasAccommodation ? 'phrase-taxi-hotel' : 'phrase-taxi-namba',
    mapUrl,
    mapMeta: {
      name: hotelName,
      address: rawAddress || rawArea,
      mapQuery: rawAddress || hotelName,
      area: rawArea,
    },
    showRegisterHotelBtn,
    registerHotelBtnLabel,
  };
}

function renderPhraseOverlay() {
  const overlayEl = ensurePhraseOverlayEl();
  if (!overlayEl) return;
  if (!activePhraseId && !activeCustomOverlay) {
    const wasVisible = !overlayEl.classList.contains('hidden');
    overlayEl.classList.add('hidden');
    overlayEl.classList.remove('is-present-mode', 'is-high-contrast');
    overlayEl.setAttribute('aria-hidden', 'true');
    if (wasVisible) stopAllSpeech();
    syncOverlayScrollLock();
    return;
  }

  if (activeCustomOverlay?.isTaxiHotelCard) {
    activeCustomOverlay = buildSafeTaxiHotelOverlayPayload(getActiveTripData(), state);
  }

  const travelerCount = Number(state?.settings?.travelerCount || 3);
  const phrases = (TRIP_DATA.diningPhrases || [])
    .map((item) => formatDiningPhrase(item, travelerCount))
    .filter(Boolean);
  const activePreset = activePhraseId ? phrases.find((p) => p.id === activePhraseId) || phrases[0] : null;
  const active = activeCustomOverlay
    ? {
        id: 'custom-translate',
        category: activeCustomOverlay.category || '실시간 번역',
        ko: activeCustomOverlay.ko || '번역 결과',
        jp: sanitizeTaxiMultilineText(activeCustomOverlay.targetText) || 'こちらのホテルまでお願いします。',
        pron: activeCustomOverlay.sourceLabel || '',
        keyPron: activeCustomOverlay.keyPron || '',
        note: activeCustomOverlay.note || '',
        lang: activeCustomOverlay.lang || 'ja-JP',
        phraseId: activeCustomOverlay.phraseId || '',
        mapUrl: activeCustomOverlay.mapUrl || '',
        mapMeta: activeCustomOverlay.mapMeta || null,
        showRegisterHotelBtn: Boolean(activeCustomOverlay.showRegisterHotelBtn),
        registerHotelBtnLabel: activeCustomOverlay.registerHotelBtnLabel || '🏨 내 숙소 등록하기',
        hidePronPrefix: Boolean(activeCustomOverlay.hidePronPrefix),
        isCustom: true,
      }
    : activePreset
      ? {
          ...activePreset,
          keyPron: activePreset.pron || '',
          phraseId: activePreset.id,
          lang: 'ja-JP',
          mapUrl: '',
          mapMeta: null,
          showRegisterHotelBtn: false,
          registerHotelBtnLabel: '',
          hidePronPrefix: false,
          isCustom: false,
        }
      : null;

  if (!active) {
    overlayEl.classList.add('hidden');
    overlayEl.classList.remove('is-present-mode', 'is-high-contrast');
    overlayEl.setAttribute('aria-hidden', 'true');
    return;
  }
  const wasHidden = overlayEl.classList.contains('hidden');

  const chipsHtml = active.isCustom
    ? ''
    : phrases
        .map((p) => {
          const isCurrent = p.id === active.id;
          return `<button type="button" class="btn btn-sm ${isCurrent ? 'btn-primary' : 'btn-ghost'}" data-action="open-phrase-overlay" data-phrase-id="${escapeHtml(p.id)}">${escapeHtml(p.icon || '')} ${escapeHtml(p.ko)}</button>`;
        })
        .join('');

  const pronBannerHtml = active.keyPron && active.isCustom
    ? `<div class="phrase-overlay-pron">핵심 발음: ${escapeHtml(active.keyPron)}${active.pron ? `<div class="small muted" style="margin-top:4px;">${escapeHtml(active.pron)}</div>` : ''}</div>`
    : active.pron
      ? `<div class="phrase-overlay-pron">${active.isCustom ? (active.hidePronPrefix ? '' : '원문: ') : '발음: '}${escapeHtml(active.pron)}</div>`
      : '';

  overlayEl.innerHTML = `
    <div class="phrase-overlay-backdrop" data-action="close-phrase-overlay"></div>
    <div class="phrase-overlay-panel" tabindex="-1">
      <div class="phrase-overlay-head">
        <div class="phrase-overlay-head-main">
          <span class="badge badge-accent">${escapeHtml(active.category)}</span>
          <strong id="phrase-overlay-title">${escapeHtml(active.ko)}</strong>
        </div>
        <div class="phrase-overlay-head-actions">
          <button type="button" class="btn btn-sm ${phraseOverlayHighContrast ? 'btn-primary' : 'btn-ghost'}" data-action="toggle-phrase-high-contrast" aria-pressed="${String(phraseOverlayHighContrast)}">☀️ 고대비</button>
          <button type="button" class="btn btn-sm ${phraseOverlayPresentMode ? 'btn-soft' : 'btn-ghost'}" data-action="toggle-phrase-present-mode" aria-pressed="${String(phraseOverlayPresentMode)}">${phraseOverlayPresentMode ? '📋 기본 보기' : '📺 전체 제시'}</button>
          <button type="button" class="btn btn-sm btn-ghost phrase-overlay-close-btn" data-action="close-phrase-overlay">✕ 닫기</button>
        </div>
      </div>
      <div class="phrase-present-stage">
        <div class="phrase-overlay-jp" lang="${active.lang === 'ko-KR' ? 'ko' : 'ja'}">${escapeHtml(active.jp)}</div>
        ${pronBannerHtml}
      </div>
      <div class="phrase-present-dock">
        <div class="phrase-overlay-audio-bar" role="group" aria-label="음성 읽기 속도 및 복사">
          <button type="button" class="btn btn-sm btn-primary" data-action="speak-overlay" data-rate="1.0">🔊 보통 (1.0x)</button>
          <button type="button" class="btn btn-sm btn-soft" data-action="speak-overlay" data-rate="0.78">🐢 천천히 (0.78x)</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="stop-speech">⏹ 중지</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="copy-overlay-text">📋 복사</button>
        </div>
        ${renderSpeechVoiceGenderBarHtml({ compact: true })}
        ${
          active.mapUrl || active.showRegisterHotelBtn
            ? `
              <div class="phrase-overlay-extra-actions">
                ${
                  active.mapUrl
                    ? `<a class="btn btn-sm btn-soft" href="${escapeHtml(active.mapUrl)}" ${renderMapLinkAttributes(active.mapMeta || { name: active.ko, address: active.copyText || '', mapQuery: active.ko })} target="_blank" rel="noopener noreferrer">📍 숙소 지도</a>`
                    : ''
                }
                ${
                  active.showRegisterHotelBtn
                    ? `<button type="button" class="btn btn-sm btn-primary" data-action="go-flight-tab-from-overlay">${escapeHtml(active.registerHotelBtnLabel || '🏨 내 숙소 등록하기')}</button>`
                    : ''
                }
              </div>
            `
            : ''
        }
        ${active.note ? `<p class="small muted" style="margin:0;text-align:center;">💡 ${escapeHtml(active.note)}</p>` : ''}
        ${chipsHtml ? `<div class="phrase-overlay-chips" role="group" aria-label="다른 회화 바로 전환">${chipsHtml}</div>` : ''}
      </div>
    </div>
  `;
  overlayEl.classList.toggle('is-present-mode', Boolean(phraseOverlayPresentMode));
  overlayEl.classList.toggle('is-high-contrast', Boolean(phraseOverlayHighContrast));
  overlayEl.setAttribute('aria-labelledby', 'phrase-overlay-title');
  overlayEl.setAttribute('aria-label', `${active.category}: ${active.ko}` || '큰 글씨 일본어 회화 카드');
  overlayEl.classList.remove('hidden');
  overlayEl.setAttribute('aria-hidden', 'false');
  syncOverlayScrollLock();
  if (wasHidden) {
    focusDialogPanel(overlayEl);
  }
}

function collectPagePhotoGalleryItems(triggerEl) {
  if (!triggerEl || typeof document === 'undefined') {
    return { items: [], activeIndex: 0 };
  }
  const planBSheet = typeof triggerEl.closest === 'function' ? triggerEl.closest('#planb-sheet') : null;
  const scopeEl = planBSheet
    ? document.getElementById('planb-sheet-body') || planBSheet
    : mainEl || document.body;
  if (!scopeEl) {
    return { items: [], activeIndex: 0 };
  }

  const rawItems = [];
  let initialIndex = 0;
  const isHeroTrigger =
    typeof triggerEl.matches === 'function' && triggerEl.matches('.schedule-top-summary');

  if (!planBSheet) {
    const heroSlides = Array.from(scopeEl.querySelectorAll('.schedule-hero-slide'));
    let activeHeroSlide = heroSlides.find((s) => s.classList.contains('is-active')) || heroSlides[0] || null;
    for (const slide of heroSlides) {
      const src = slide.currentSrc || slide.getAttribute('src') || '';
      if (!src) continue;
      if (isHeroTrigger && slide === activeHeroSlide) {
        initialIndex = rawItems.length;
      }
      rawItems.push({
        src,
        fallbackSrc: '',
        title: slide.dataset?.photoTitle || '오사카 풍경',
        caption: slide.dataset?.photoCaption || '일정 상단 배경 풍경',
      });
    }
  }

  const cards = Array.from(scopeEl.querySelectorAll('.magazine-card-media'));
  for (const card of cards) {
    const img = card.querySelector('img.magazine-photo-img');
    if (!img) continue;
    const src = img.currentSrc || img.getAttribute('src') || '';
    if (!src) continue;
    if (!isHeroTrigger && card === triggerEl) {
      initialIndex = rawItems.length;
    }
    rawItems.push({
      src,
      fallbackSrc: img.dataset?.fallbackSrc || '',
      title: card.dataset?.photoTitle || img.getAttribute('alt') || '대표 사진',
      caption: card.dataset?.photoCaption || '',
    });
  }

  return buildPhotoGalleryState(rawItems, initialIndex);
}

function getActiveImageViewerCount() {
  if (imageViewerSlot === 'gallery') {
    return Array.isArray(imageViewerGalleryItems) ? imageViewerGalleryItems.length : 0;
  }
  if (imageViewerSlot === 'flight') {
    return getFlightAttachments(state).length;
  }
  return imageViewerSlot ? 1 : 0;
}

function closeImageViewerModal() {
  imageViewerSlot = null;
  imageViewerAttachmentId = null;
  imageViewerGalleryItems = [];
  imageViewerGalleryIndex = 0;
  imageViewerZoomed = false;
  imageViewerTouchStart = null;
  renderImageViewerModal();
  syncOverlayHistoryGuard();
  restoreOverlayFocus('image-viewer');
}

function stepActiveImageViewer(step) {
  const delta = Number.isFinite(Number(step)) ? Math.trunc(Number(step)) : 1;
  if (imageViewerSlot === 'gallery') {
    if (imageViewerGalleryItems.length <= 1) return false;
    imageViewerGalleryIndex = stepPhotoGalleryIndex(
      imageViewerGalleryIndex,
      delta,
      imageViewerGalleryItems.length,
    );
    imageViewerZoomed = false;
    renderImageViewerModal();
    return true;
  }
  if (imageViewerSlot === 'flight') {
    const list = getFlightAttachments(state);
    if (list.length <= 1) return false;
    const curIdx = Math.max(0, list.findIndex((it) => it.id === imageViewerAttachmentId));
    const nextIdx = stepPhotoGalleryIndex(curIdx, delta, list.length);
    imageViewerAttachmentId = list[nextIdx].id;
    imageViewerZoomed = false;
    renderImageViewerModal();
    return true;
  }
  return false;
}

function renderImageViewerModal() {
  if (!imageViewerModalEl || !imageViewerStageEl) return;
  if (!imageViewerSlot) {
    imageViewerModalEl.classList.add('hidden');
    imageViewerModalEl.setAttribute('aria-hidden', 'true');
    syncOverlayScrollLock();
    return;
  }
  const wasHidden = imageViewerModalEl.classList.contains('hidden');

  const slot = imageViewerSlot;
  const isGallery = slot === 'gallery';
  const isVjw = slot === 'vjw-immigration' || slot === 'vjw-customs';
  const vjwKey = slot === 'vjw-customs' ? 'customs' : 'immigration';
  let meta = null;
  let previewUrl = '';
  let navHtml = '';
  let thumbsHtml = '';
  let title = '';
  let metaText = '';
  let fallbackUrl = '';
  let currentPhotoIndex = 0;
  let totalPhotoCount = 1;
  let counterLabel = '';

  if (isGallery) {
    const list = Array.isArray(imageViewerGalleryItems) ? imageViewerGalleryItems : [];
    if (list.length === 0) {
      imageViewerSlot = null;
      imageViewerGalleryItems = [];
      imageViewerGalleryIndex = 0;
      imageViewerModalEl.classList.add('hidden');
      imageViewerModalEl.setAttribute('aria-hidden', 'true');
      syncOverlayScrollLock();
      return;
    }
    const idx = Math.max(0, Math.min(list.length - 1, Number(imageViewerGalleryIndex || 0)));
    imageViewerGalleryIndex = idx;
    currentPhotoIndex = idx;
    totalPhotoCount = list.length;
    counterLabel = formatPhotoCounterLabel(idx, list.length);
    const currentItem = list[idx];
    previewUrl = currentItem.src;
    fallbackUrl = currentItem.fallbackSrc || '';
    title = `📷 ${currentItem.title}`;
    metaText = `${counterLabel}${currentItem.caption ? ` · ${currentItem.caption}` : ''}`;
    if (list.length > 1) {
      thumbsHtml = `
        <div class="image-viewer-thumbs" role="group" aria-label="이 페이지의 다른 사진 목록">
          ${list
            .map(
              (item, i) => `
                <button
                  type="button"
                  class="image-viewer-thumb ${i === idx ? 'is-active' : ''}"
                  data-action="select-gallery-photo"
                  data-gallery-index="${i}"
                  aria-pressed="${String(i === idx)}"
                  aria-label="${escapeHtml(`${item.title} (${i + 1}/${list.length})`)}"
                >
                  <img
                    src="${escapeHtml(item.src)}"
                    data-fallback-src="${escapeHtml(item.fallbackSrc || '')}"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    referrerpolicy="no-referrer"
                  />
                  <span class="image-viewer-thumb-label">${escapeHtml(item.title)}</span>
                </button>
              `,
            )
            .join('')}
        </div>
      `;
    }
  } else if (isVjw) {
    meta = state?.vjwQrMeta?.[vjwKey] || null;
    previewUrl = vjwPreviewUrls[vjwKey] || meta?.dataUrl || '';
    title = '🪪 VJW 입국·세관 통합 QR';
    currentPhotoIndex = 0;
    totalPhotoCount = 1;
    counterLabel = formatPhotoCounterLabel(0, 1);
  } else if (slot === 'flight') {
    const list = getFlightAttachments(state);
    let idx = imageViewerAttachmentId ? list.findIndex((it) => it.id === imageViewerAttachmentId) : 0;
    if (idx < 0) idx = 0;
    meta = list[idx] || null;
    if (meta && !imageViewerAttachmentId) {
      imageViewerAttachmentId = meta.id;
    }
    previewUrl = meta
      ? flightAttachmentPreviewUrls.get(meta.id) || (idx === 0 ? attachmentPreviewUrls.flight : '') || meta.dataUrl || ''
      : '';
    currentPhotoIndex = idx;
    totalPhotoCount = Math.max(1, list.length);
    counterLabel = formatPhotoCounterLabel(currentPhotoIndex, totalPhotoCount);
    title = list.length > 1 ? `✈️ 항공권 예약 확인서 (${counterLabel})` : '✈️ 항공권 예약 확인서';
  } else {
    meta = state?.bookingAttachments?.[slot] || null;
    previewUrl = attachmentPreviewUrls[slot] || meta?.dataUrl || '';
    title = slot === 'accommodation' ? '🏨 숙소 예약 확인서' : '🏥 병원 예약 확인서';
    currentPhotoIndex = 0;
    totalPhotoCount = 1;
    counterLabel = formatPhotoCounterLabel(0, 1);
  }

  if (totalPhotoCount > 1 && counterLabel) {
    navHtml = `
      <div class="image-viewer-nav" role="group" aria-label="${isGallery ? '페이지 사진 넘기기' : '항공권 이미지 전환'}">
        <button type="button" class="btn btn-sm btn-soft" data-action="step-image-viewer" data-step="-1" aria-label="이전 사진">◀ 이전</button>
        <span class="badge badge-accent image-viewer-counter" data-viewer-counter="1" aria-live="polite">${escapeHtml(counterLabel)}</span>
        <button type="button" class="btn btn-sm btn-soft" data-action="step-image-viewer" data-step="1" aria-label="다음 사진">다음 ▶</button>
      </div>
    `;
  } else if (counterLabel) {
    navHtml = `
      <div class="image-viewer-nav is-single">
        <span class="badge badge-accent image-viewer-counter" data-viewer-counter="1" aria-live="polite">${escapeHtml(counterLabel)}</span>
      </div>
    `;
  }

  const hintHtml =
    totalPhotoCount > 1
      ? '<div class="image-viewer-hint">좌우 스와이프 · 키보드 ← / → 넘기기 · ESC 닫기</div>'
      : '<div class="image-viewer-hint">ESC 또는 배경을 눌러 닫기</div>';

  if (!isGallery) {
    metaText = meta
      ? [
          counterLabel,
          meta.fileName || (isVjw ? 'vjw-qr.jpg' : '예약 확인서.jpg'),
          meta.width && meta.height ? `${meta.width}×${meta.height}` : '',
          formatAttachmentByteSize(meta.sizeBytes),
        ]
          .filter(Boolean)
          .join(' · ')
      : `${counterLabel ? `${counterLabel} · ` : ''}로컬 저장소에서 불러오는 중`;
  }

  if (imageViewerTitleEl) imageViewerTitleEl.textContent = title;
  imageViewerModalEl.setAttribute(
    'aria-label',
    (title || '').replace(/^📷\s*/, '').trim() || '이미지 크게 보기',
  );
  if (imageViewerMetaEl) imageViewerMetaEl.textContent = metaText;
  if (imageViewerZoomBtnEl) {
    imageViewerZoomBtnEl.textContent = imageViewerZoomed ? '🔎 축소 맞춤' : '🔍 원본 확대';
  }

  if (previewUrl) {
    imageViewerStageEl.innerHTML = `${navHtml}<img class="image-viewer-img ${imageViewerZoomed ? 'is-zoomed' : ''}" src="${escapeHtml(previewUrl)}" data-fallback-src="${escapeHtml(fallbackUrl)}" referrerpolicy="no-referrer" alt="${escapeHtml(meta?.fileName || title)}" data-action="toggle-image-zoom" />${hintHtml}${thumbsHtml}`;
  } else {
    imageViewerStageEl.innerHTML = `${navHtml}<p class="small" style="color:#fff;padding:24px;text-align:center;">이 기기에 저장된 이미지 데이터를 찾지 못했습니다. 이미지를 다시 첨부해 주세요.</p>${hintHtml}${thumbsHtml}`;
  }

  for (const img of imageViewerStageEl.querySelectorAll('img[data-fallback-src]')) {
    const fb = img.dataset.fallbackSrc || '';
    if (!fb) continue;
    if (img.complete && img.naturalWidth === 0 && img.dataset.fallbackApplied !== '1') {
      img.dataset.fallbackApplied = '1';
      img.src = fb;
    } else if (img.dataset.fallbackBound !== '1') {
      img.dataset.fallbackBound = '1';
      img.addEventListener(
        'error',
        () => {
          if (img.dataset.fallbackApplied === '1') return;
          img.dataset.fallbackApplied = '1';
          img.src = fb;
        },
        { once: true },
      );
    }
  }

  const thumbsEl = imageViewerStageEl.querySelector('.image-viewer-thumbs');
  const activeThumb = thumbsEl?.querySelector('.image-viewer-thumb.is-active');
  if (thumbsEl && activeThumb) {
    const targetLeft = Math.max(0, activeThumb.offsetLeft - (thumbsEl.clientWidth - activeThumb.clientWidth) / 2);
    thumbsEl.scrollLeft = targetLeft;
  }

  imageViewerModalEl.classList.remove('hidden');
  imageViewerModalEl.setAttribute('aria-hidden', 'false');
  syncOverlayScrollLock();
  if (wasHidden) {
    imageViewerStageEl.scrollTop = 0;
    imageViewerStageEl.scrollLeft = 0;
    focusDialogPanel(imageViewerModalEl);
  }
}

function renderVjwQrModal() {
  if (!vjwModalEl || !vjwModalBodyEl) return;
  if (!vjwModalOpen) {
    vjwUploadErrorMessage = '';
    lastVjwModalRenderSignature = '';
    vjwModalEl.classList.add('hidden');
    vjwModalEl.setAttribute('aria-hidden', 'true');
    syncOverlayScrollLock();
    return;
  }
  const wasHidden = vjwModalEl.classList.contains('hidden');

  const hasImmigration = Boolean(state?.vjwQrMeta?.immigration || vjwPreviewUrls.immigration);
  const hasLegacyCustoms = Boolean(state?.vjwQrMeta?.customs || vjwPreviewUrls.customs);
  const slot = !hasImmigration && hasLegacyCustoms ? 'customs' : 'immigration';
  const storageSlot = toVjwStorageSlot(slot);
  const meta = state?.vjwQrMeta?.[slot] || null;
  const previewUrl = vjwPreviewUrls[slot] || meta?.dataUrl || '';
  const nextSignature = JSON.stringify([
    slot,
    previewUrl,
    meta?.fileName || '',
    meta?.sizeBytes || 0,
    meta?.updatedAt || 0,
    vjwUploadErrorMessage,
    Boolean(inAppBrowserInfo.isKakaoTalk),
  ]);
  if (!wasHidden && (nextSignature === lastVjwModalRenderSignature || isVjwFilePickerActive())) {
    vjwModalEl.setAttribute('aria-label', 'Visit Japan Web 통합 QR 보관함');
    vjwModalEl.classList.remove('hidden');
    vjwModalEl.setAttribute('aria-hidden', 'false');
    syncOverlayScrollLock();
    return;
  }

  const slotTitle = '입국심사·세관 통합 QR';
  const metaDesc = meta
    ? [meta.fileName, formatAttachmentByteSize(meta.sizeBytes)].filter(Boolean).join(' · ')
    : '아직 등록된 QR 스크린샷이 없습니다.';
  const externalOpenUrl = buildKakaoExternalOpenUrl() || inAppBrowserInfo.externalOpenUrl || '';
  const inAppVjwHintHtml = inAppBrowserInfo.isKakaoTalk
    ? `
      <div class="inapp-browser-banner" role="note" style="margin-bottom:10px;">
        <div class="small"><strong>💬 카카오톡 인앱 브라우저 안내</strong><br />사진 선택 창이 열리지 않거나 QR 저장이 제한되면 외부 브라우저(크롬·사파리)에서 등록해 주세요.</div>
        <div class="inapp-browser-actions">
          ${externalOpenUrl ? `<a class="btn btn-sm btn-primary" href="${escapeHtml(externalOpenUrl)}" rel="noopener noreferrer">🌐 외부 브라우저로 열기</a>` : ''}
          <button type="button" class="btn btn-sm btn-soft" data-action="copy-external-url">🔗 주소 복사</button>
        </div>
      </div>
    `
    : '';
  const vjwErrorHtml = vjwUploadErrorMessage
    ? `<div class="small" role="alert" style="margin-top:6px;color:var(--danger);font-weight:600;">⚠️ ${escapeHtml(vjwUploadErrorMessage)}</div>`
    : '';

  vjwModalBodyEl.innerHTML = `
    ${inAppVjwHintHtml}
    <div class="vjw-qr-stage ${previewUrl ? '' : 'is-empty'}">
      ${
        previewUrl
          ? `<img class="vjw-qr-preview-img" src="${escapeHtml(previewUrl)}" alt="${escapeHtml(slotTitle)}" data-action="open-image-viewer" data-slot="${escapeHtml(storageSlot)}" />`
          : `
            <p class="small muted" style="margin:0;">Visit Japan Web에서 발급받은 <strong>입국심사·세관 통합 QR</strong> 1장을 등록해 두면 공항에서 바로 크게 띄울 수 있습니다.</p>
            <label class="btn btn-sm btn-primary" style="cursor:pointer;">
              📷 지금 QR 스크린샷 등록
              <input type="file" accept="image/*" data-vjw-input="immigration" class="sr-only-file" />
            </label>
          `
      }
      <div class="small muted vjw-qr-meta">${escapeHtml(metaDesc)}</div>
      <div class="small muted">🔒 내 폰 전용 보관 · 동행 방에 공유되지 않으며 각자 본인 QR을 등록합니다.</div>
      ${vjwErrorHtml}
    </div>
    <div class="vjw-modal-actions">
      ${
        meta || previewUrl
          ? `
            <label class="btn btn-sm btn-primary" style="cursor:pointer;">
              📷 QR 이미지 교체
              <input type="file" accept="image/*" data-vjw-input="immigration" class="sr-only-file" />
            </label>
            <button type="button" class="btn btn-sm btn-soft" data-action="open-image-viewer" data-slot="${escapeHtml(storageSlot)}">🔍 크게 보기</button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="remove-vjw-qr" data-vjw-slot="${escapeHtml(slot)}">🗑️ 삭제</button>
          `
          : ''
      }
      <a class="btn btn-sm btn-soft ${meta || previewUrl ? '' : 'is-full'}" href="https://www.vjw.digital.go.jp/" target="_blank" rel="noopener noreferrer">🌐 VJW 공식 사이트</a>
    </div>
  `;
  lastVjwModalRenderSignature = nextSignature;
  for (const inputEl of vjwModalBodyEl.querySelectorAll('input[data-vjw-input]')) {
    inputEl.addEventListener('click', () => {
      vjwFilePickerActiveUntilMs = Date.now() + 120000;
      try {
        inputEl.value = '';
      } catch {
        // ignore WebView input reset failure
      }
    });
    inputEl.addEventListener('change', (ev) => handleVjwQrFileInputChange(inputEl, ev));
    inputEl.addEventListener('cancel', () => {
      vjwFilePickerActiveUntilMs = 0;
    });
  }
  vjwModalEl.setAttribute('aria-label', 'Visit Japan Web 통합 QR 보관함');
  vjwModalEl.classList.remove('hidden');
  vjwModalEl.setAttribute('aria-hidden', 'false');
  syncOverlayScrollLock();
  if (wasHidden) {
    focusDialogPanel(vjwModalEl);
  }
}

function renderArrivalConfirmModal() {
  if (!arrivalModalEl || !arrivalModalBodyEl) return;
  if (!pendingArrivalSpot) {
    arrivalModalEl.classList.add('hidden');
    arrivalModalEl.setAttribute('aria-hidden', 'true');
    syncOverlayScrollLock();
    return;
  }
  const wasHidden = arrivalModalEl.classList.contains('hidden');
  const item = pendingArrivalSpot;
  const timeVal = formatMinutesForTimeInput(
    Number.isFinite(item.detectedAtMin) ? item.detectedAtMin : getCurrentLocalMinutes(),
  );
  if (arrivalModalTitleEl) {
    arrivalModalTitleEl.textContent = `📍 ${item.name} 도착`;
  }
  arrivalModalEl.setAttribute('aria-label', `${item.name} 도착 확인`);
  arrivalModalBodyEl.innerHTML = `
    <div class="small muted">
      ${escapeHtml(item.dayShortLabel || '')}${item.effectiveTime ? ` · 기존 예정 ${escapeHtml(item.effectiveTime)}` : ''} · 현재 위치에서 <strong>${escapeHtml(item.distanceLabel || '근처')}</strong>
    </div>
    <p class="small" style="margin:0;">방문 완료로 기록하면 완료 시각을 기준으로 이후 일정 시각이 자동으로 맞춰집니다.</p>
    <form class="list-stack" data-form="arrival-confirm" data-spot-id="${escapeHtml(item.spotId)}">
      <label class="field-label">
        방문 완료 시각 (미세 조정 가능)
        <input type="time" name="completedTime" class="input" value="${escapeHtml(timeVal)}" required />
      </label>
      <div class="list-stack" style="gap:6px;">
        <button type="submit" class="btn btn-matcha" style="width:100%;">✓ 완료 + 이후 일정 맞춤</button>
        <button type="button" class="btn btn-soft" data-action="arrival-complete-only" data-spot-id="${escapeHtml(item.spotId)}" style="width:100%;">✓ 완료만 (시간 유지)</button>
        <button type="button" class="btn btn-ghost" data-action="snooze-arrival-modal" data-spot-id="${escapeHtml(item.spotId)}" style="width:100%;">나중에 (15분 알림 보류)</button>
      </div>
    </form>
  `;
  arrivalModalEl.classList.remove('hidden');
  arrivalModalEl.setAttribute('aria-hidden', 'false');
  syncOverlayScrollLock();
  if (wasHidden) {
    focusDialogPanel(arrivalModalEl);
  }
}

function openArrivalConfirmModal(arrived) {
  if (!arrived || !arrived.spotId) return;
  if (!pendingArrivalSpot) {
    captureOverlayOpener('arrival', typeof document !== 'undefined' ? document.activeElement : null);
  }
  pendingArrivalSpot = {
    ...arrived,
    detectedAtMin: getCurrentLocalMinutes(),
  };
  renderArrivalConfirmModal();
  syncOverlayHistoryGuard();
}

function snoozeArrivalModal(spotId = '') {
  const targetId = spotId || pendingArrivalSpot?.spotId || '';
  if (targetId) {
    arrivalCooldownMap.set(targetId, Date.now());
  }
  pendingArrivalSpot = null;
  renderArrivalConfirmModal();
  syncOverlayHistoryGuard();
  restoreOverlayFocus('arrival');
}

function applySpotCompletionWithOptionalTime(spotId, completedAtMin = null, toastMessage = '') {
  if (!spotId) return;
  const activeData = getActiveTripData();
  const prevNowId = getNowSpot(activeData, state)?.spot?.id || null;
  const nextState = completeSpotAtTime(state, spotId, completedAtMin);
  const nextNowId = getNowSpot(activeData, nextState)?.spot?.id || null;
  const spotDay = findDayBySpotId(activeData, spotId);

  openSpotDetails.delete(spotId);
  openSpotDrawers.delete(spotId);
  collapsedSpotDetails.add(spotId);
  recentCompletedSpotId = spotId;
  if (nextNowId && nextNowId !== prevNowId) {
    recentPromotedNowSpotId = nextNowId;
  }
  triggerUiFeedback('complete', {
    spotId,
    dayId: spotDay?.id || state.activeDayId,
    label: '✓ 완료!',
  });
  pendingFocusSelector = resolvePostCollapseFocusSelector(spotDay, nextState, activeData);
  syncOverlayHistoryGuard();

  const nextRally = buildFoodStampRally(activeData, nextState);
  const autoStamped = nextRally.stamps.find((st) => st.spotId === spotId && st.autoLinked);
  const foodStampSuffix = autoStamped
    ? ` · 🍽️ 먹거리 도장깨기 자동 체크 (${nextRally.completedCount}/${nextRally.totalCount})`
    : '';

  if (completedAtMin !== null && completedAtMin !== undefined) {
    commitScheduleChangeWithDiff(
      spotId,
      nextState,
      toastMessage || `✓ ${formatMinutesToTime(completedAtMin)} 완료 처리 · 이후 일정을 맞췄습니다.${foodStampSuffix}`,
      { undoable: true },
    );
  } else {
    commitState(nextState, toastMessage || `✓ 방문 완료 처리했습니다.${foodStampSuffix}`, { undoable: true });
  }
}

function showArrivalNotification(arrived) {
  if (!arrived || typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  const title = `📍 ${arrived.name} 도착!`;
  const body = `현재 위치에서 ${arrived.distanceLabel} · 완료 처리하고 이후 일정을 맞출까요?`;
  const options = {
    body,
    tag: `arrival-${arrived.spotId}`,
    renotify: true,
    data: { spotId: arrived.spotId, dayId: arrived.dayId },
    actions: [
      { action: 'complete', title: '✓ 완료+일정맞춤' },
      { action: 'later', title: '나중에' },
    ],
  };

  if (swRegistration && typeof swRegistration.showNotification === 'function') {
    swRegistration.showNotification(title, options).catch(() => {
      try {
        const n = new Notification(title, { body, tag: options.tag });
        n.onclick = () => {
          window.focus?.();
          openArrivalConfirmModal(arrived);
        };
      } catch {
        // ignore notification failure
      }
    });
    return;
  }

  try {
    const n = new Notification(title, { body, tag: options.tag });
    n.onclick = () => {
      window.focus?.();
      openArrivalConfirmModal(arrived);
    };
  } catch {
    // ignore notification failure
  }
}

function showNearbyRecommendationNotification(nearbyAlert) {
  if (!nearbyAlert) return;
  const previewNames = [];
  if (nearbyAlert.topFood?.name) previewNames.push(`🍜 ${nearbyAlert.topFood.name}`);
  if (nearbyAlert.topSight?.name) previewNames.push(`👀 ${nearbyAlert.topSight.name}`);
  const summaryLine = previewNames.join(' · ') || '주변 추천 맛집과 구경거리를 확인하세요.';
  showToast(`📍 ${nearbyAlert.zoneLabel} 근처! ${nearbyAlert.topFood?.name || nearbyAlert.topSight?.name || ''} 등 추천을 확인하세요.`);

  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  const title = `📍 ${nearbyAlert.zoneLabel} 근처 맛집·볼거리 추천`;
  const body = `${summaryLine} (${nearbyAlert.distanceLabel})`;
  const options = {
    body,
    tag: `nearby-reco-${nearbyAlert.zone}`,
    renotify: true,
    data: {
      kind: 'nearby-reco',
      zone: nearbyAlert.zone,
      itemId: nearbyAlert.topFood?.id || nearbyAlert.topSight?.id || '',
      itemType: nearbyAlert.topFood ? 'food' : 'sight',
      mapUrl: nearbyAlert.mapUrl || '',
    },
    actions: [
      { action: 'view', title: '🍽️ 추천 보기' },
      { action: 'map', title: '🗺️ 길찾기' },
    ],
  };

  if (swRegistration && typeof swRegistration.showNotification === 'function') {
    swRegistration.showNotification(title, options).catch(() => {
      try {
        const n = new Notification(title, { body, tag: options.tag });
        n.onclick = () => {
          window.focus?.();
          handleNearbyRecoNotificationAction({ zone: nearbyAlert.zone });
        };
      } catch {
        // ignore notification failure
      }
    });
    return;
  }

  try {
    const n = new Notification(title, { body, tag: options.tag });
    n.onclick = () => {
      window.focus?.();
      handleNearbyRecoNotificationAction({ zone: nearbyAlert.zone });
    };
  } catch {
    // ignore notification failure
  }
}

function handleGpsPositionUpdate(pos, { fromWatch = false } = {}) {
  if (!pos || !pos.coords) return;
  const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
  const accuracyMeters = Number.isFinite(Number(pos.coords.accuracy)) ? Number(pos.coords.accuracy) : null;
  const nowMs = Date.now();
  const prevWatchStatusText = arrivalWatchStatusText;
  let nearbyAlertTriggered = false;
  gpsState = {
    status: 'ready',
    coords,
    updatedAt: nowMs,
    error: '',
  };

  const activeData = getActiveTripData();
  if (arrivalWatchEnabled || fromWatch) {
    const excludedSpotIds = [];
    for (const [id, ts] of arrivalCooldownMap.entries()) {
      if (nowMs - ts < ARRIVAL_COOLDOWN_MS) {
        excludedSpotIds.push(id);
      } else {
        arrivalCooldownMap.delete(id);
      }
    }
    if (pendingArrivalSpot?.spotId) {
      excludedSpotIds.push(pendingArrivalSpot.spotId);
    }

    const arrived = detectArrivedSpot(activeData, state, coords, {
      radiusMeters: 120,
      maxAccuracyMeters: 250,
      accuracyMeters,
      excludedSpotIds,
    });
    if (arrived) {
      arrivalCooldownMap.set(arrived.spotId, nowMs);
      arrivalWatchStatusText = `📍 ${arrived.name} (${arrived.distanceLabel}) 도착 감지됨`;
      lastGpsRenderedCoords = coords;
      lastGpsRenderedAtMs = nowMs;
      lastGpsRenderedStatusText = arrivalWatchStatusText;
      showArrivalNotification(arrived);
      openArrivalConfirmModal(arrived);
      return;
    }

    if (nearbyRecoAlertsEnabled) {
      const excludedZones = [];
      for (const [z, ts] of nearbyZoneCooldownMap.entries()) {
        if (nowMs - ts < NEARBY_RECO_COOLDOWN_MS) {
          excludedZones.push(z);
        } else {
          nearbyZoneCooldownMap.delete(z);
        }
      }
      const nearbyCriteria = sanitizeNearbyCriteria(state?.settings?.nearbyCriteria);
      const nearbyAlert = detectNearbyZoneAlert(activeData, state, coords, {
        radiusMeters: nearbyCriteria.alertRadiusMeters,
        maxAccuracyMeters: 250,
        accuracyMeters,
        excludedZones,
      });
      if (nearbyAlert) {
        nearbyZoneCooldownMap.set(nearbyAlert.zone, nowMs);
        lastNearbyZoneAlert = nearbyAlert;
        nearbyAlertTriggered = true;
        showNearbyRecommendationNotification(nearbyAlert);
      }
    }

    if (accuracyMeters !== null && accuracyMeters > 250) {
      arrivalWatchStatusText = `GPS 오차(${Math.round(accuracyMeters)}m)가 커서 정확한 위치 수신을 기다리는 중입니다.`;
    } else {
      arrivalWatchStatusText = '🟢 도착 감지 중 (앱이 열려 있는 동안 반경 120m 자동 확인)';
    }
  }
  const movedMeters = lastGpsRenderedCoords ? calculateDistanceMeters(lastGpsRenderedCoords, coords) : null;
  const elapsedMs = nowMs - lastGpsRenderedAtMs;
  const statusChanged =
    arrivalWatchStatusText !== prevWatchStatusText || arrivalWatchStatusText !== lastGpsRenderedStatusText;
  const shouldRenderFromWatch =
    !fromWatch ||
    !lastGpsRenderedCoords ||
    nearbyAlertTriggered ||
    statusChanged ||
    (movedMeters !== null &&
      ((movedMeters >= GPS_WATCH_MIN_MOVE_METERS && elapsedMs >= GPS_WATCH_MIN_RENDER_INTERVAL_MS) ||
        (movedMeters >= 15 && elapsedMs >= 60000)));
  if (shouldRenderFromWatch) {
    lastGpsRenderedCoords = coords;
    lastGpsRenderedAtMs = nowMs;
    lastGpsRenderedStatusText = arrivalWatchStatusText;
    renderInBackground();
  }
}

function stopArrivalWatch({ silent = false, persistOff = false } = {}) {
  if (
    arrivalWatchId !== null &&
    typeof navigator !== 'undefined' &&
    navigator.geolocation &&
    typeof navigator.geolocation.clearWatch === 'function'
  ) {
    try {
      navigator.geolocation.clearWatch(arrivalWatchId);
    } catch {
      // ignore clearWatch error
    }
  }
  arrivalWatchId = null;
  arrivalWatchEnabled = false;
  arrivalWatchStatusText = '';
  lastGpsRenderedCoords = null;
  lastGpsRenderedAtMs = 0;
  lastGpsRenderedStatusText = '';
  if (persistOff) {
    saveGpsAutoPref('off');
  }
  if (!silent) {
    render();
  }
}

async function startArrivalWatch({ silent = false, isAuto = false, requestNotification = true } = {}) {
  if (
    typeof navigator === 'undefined' ||
    !navigator.geolocation ||
    typeof navigator.geolocation.watchPosition !== 'function'
  ) {
    if (!silent) {
      showToast('이 브라우저는 GPS 위치 감지를 지원하지 않습니다.');
    }
    return;
  }

  if (!isAuto) {
    saveGpsAutoPref('on');
  }

  if (
    requestNotification &&
    !isAuto &&
    typeof window !== 'undefined' &&
    'Notification' in window &&
    Notification.permission === 'default'
  ) {
    try {
      await Notification.requestPermission();
    } catch {
      // ignore permission prompt error
    }
  }

  stopArrivalWatch({ silent: true });
  arrivalWatchEnabled = true;
  arrivalWatchStatusText = '🟢 도착 감지 시작 중... (실외 GPS 신호 수신 대기)';
  renderInBackground();

  arrivalWatchId = navigator.geolocation.watchPosition(
    (pos) => handleGpsPositionUpdate(pos, { fromWatch: true }),
    (err) => {
      const msg =
        err && err.code === 1
          ? '위치 권한이 거부되어 도착 자동 알림을 켤 수 없습니다. 브라우저 설정에서 위치 권한을 허용해 주세요.'
          : 'GPS 신호가 약해 도착 감지를 잠시 멈췄습니다. 실외로 이동한 뒤 다시 켜 주세요.';
      stopArrivalWatch({ silent: true });
      gpsState = { ...gpsState, status: 'error', error: msg };
      renderInBackground();
      if (!silent || (err && err.code === 1)) {
        showToast(msg);
      }
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
  );

  if (!silent) {
    const hasNotif = typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted';
    showToast(
      hasNotif
        ? '🔔 도착·근처 맛집 자동 알림을 켰습니다. 다음부터는 앱을 열면 GPS가 자동으로 켜집니다.'
        : '📍 도착·근처 추천 감지를 켰습니다. 다음부터는 앱을 열면 GPS가 자동으로 켜집니다.',
    );
  }
}

function tryAutoStartGpsWatch({ fromVisibility = false } = {}) {
  if (
    typeof navigator === 'undefined' ||
    !navigator.geolocation ||
    typeof navigator.geolocation.watchPosition !== 'function'
  ) {
    return;
  }
  const pref = readGpsAutoPref();
  if (pref === 'off') return;
  if (arrivalWatchEnabled) {
    if (fromVisibility && (!gpsState.updatedAt || Date.now() - gpsState.updatedAt >= 60000)) {
      startArrivalWatch({ silent: true, isAuto: true, requestNotification: false });
    }
    return;
  }
  if (pref === 'on') {
    startArrivalWatch({ silent: true, isAuto: true, requestNotification: false });
    return;
  }
  if (typeof navigator.permissions?.query === 'function') {
    navigator.permissions
      .query({ name: 'geolocation' })
      .then((status) => {
        if (status?.state === 'granted' && !arrivalWatchEnabled && readGpsAutoPref() !== 'off') {
          startArrivalWatch({ silent: true, isAuto: true, requestNotification: false });
        }
      })
      .catch(() => {});
  }
}

function openNearbyRecoSection({ anchor = 'destination', spotId = null, zone = null, itemId = '', itemType = '' } = {}) {
  const nextKind =
    (itemType === 'food' || itemType === 'sightseeing') &&
    nearbyRecoUiState.kind !== 'all' &&
    nearbyRecoUiState.kind !== itemType
      ? 'all'
      : nearbyRecoUiState.kind;
  nearbyRecoUiState = {
    ...nearbyRecoUiState,
    anchor,
    kind: nextKind,
    query: '',
    ...(itemId ? { foodCategory: 'all' } : {}),
    spotId: spotId || null,
    zone: zone || null,
  };
  pendingOpenDetailsKeys.add('sched-nearby-reco');
  let stateChanged = false;
  if (!state.quickGuideDismissed) {
    state = dismissQuickGuide(state, true);
    stateChanged = true;
  }
  if (state.activeTab !== 'schedule') {
    if (typeof window !== 'undefined' && state.activeTab) {
      tabScrollPositions[state.activeTab] = getEffectiveWindowScrollY();
    }
    skipNextScrollRestore = true;
    state = setActiveTab(state, 'schedule');
    stateChanged = true;
  }
  if (stateChanged) {
    profileStore.saveActiveState(state);
  }
  render();
  const section = document.getElementById('nearby-reco-section');
  if (section) {
    if ('open' in section) section.open = true;
    const targetCard = itemId
      ? section.querySelector(`[data-nearby-item-id="${escapeSelectorValue(itemId)}"]`)
      : null;
    const scrollTarget = targetCard || section;
    scrollElementIntoViewSafe(scrollTarget, { block: 'start' });
  }
}

function handleNearbyRecoNotificationAction({ zone = '', itemId = '', itemType = '' } = {}) {
  if (zone) {
    openNearbyRecoSection({ anchor: 'zone', zone, itemId, itemType });
  } else {
    openNearbyRecoSection({ anchor: gpsState.coords ? 'gps' : 'destination', itemId, itemType });
  }
}

function handleArrivalNotificationAction({ action = 'confirm', spotId = '', dayId = '' } = {}) {
  if (!spotId) return;
  if (action === 'later') {
    snoozeArrivalModal(spotId);
    return;
  }
  const activeData = getActiveTripData();
  const found = findSpotById(spotId);
  if (!found || !found.spot) return;

  const targetDay =
    (dayId ? activeData.days.find((d) => d.id === dayId) : null) ||
    found.day ||
    findDayBySpotId(activeData, spotId);
  const targetDayId = targetDay?.id || state.activeDayId;

  let stateChanged = false;
  if (!state.quickGuideDismissed) {
    state = dismissQuickGuide(state, true);
    stateChanged = true;
  }
  if (state.activeTab !== 'schedule') {
    if (typeof window !== 'undefined' && state.activeTab) {
      tabScrollPositions[state.activeTab] = getEffectiveWindowScrollY();
    }
    skipNextScrollRestore = true;
    state = setActiveTab(state, 'schedule');
    stateChanged = true;
  }
  if (targetDayId && state.activeDayId !== targetDayId) {
    state = setActiveDay(state, targetDayId);
    stateChanged = true;
  }
  if (stateChanged) {
    profileStore.saveActiveState(state);
  }

  pendingOpenDetailsKeys.add('sched-full-timeline');
  if (action === 'complete') {
    pendingArrivalSpot = null;
    renderArrivalConfirmModal();
    applySpotCompletionWithOptionalTime(spotId, getCurrentLocalMinutes());
    const completedCard = document.getElementById(`spot-card-${spotId}`);
    scrollElementIntoViewSafe(completedCard, { block: 'start' });
    return;
  }

  openSpotDetails.add(spotId);
  collapsedSpotDetails.delete(spotId);
  render();
  const timelineDetails = document.querySelector('details[data-details-key="sched-full-timeline"]');
  if (timelineDetails && 'open' in timelineDetails) {
    timelineDetails.open = true;
  }
  const spotCardEl = document.getElementById(`spot-card-${spotId}`);
  scrollElementIntoViewSafe(spotCardEl, { block: 'start' });

  const view = resolveSpotView(found.spot, state, targetDayId, activeData);
  openArrivalConfirmModal({
    dayId: targetDayId,
    dayShortLabel: targetDay?.shortLabel || '',
    spotId,
    name: view.name,
    effectiveTime: view.effectiveTime || '',
    distanceLabel: '도착 알림',
  });
}

let jumpNowHighlightTimer = null;

function highlightJumpNowTarget(el) {
  if (!el || typeof el.classList === 'undefined') return;
  if (jumpNowHighlightTimer) {
    clearTimeout(jumpNowHighlightTimer);
    jumpNowHighlightTimer = null;
  }
  el.classList.remove('is-jump-highlight');
  void el.offsetWidth;
  el.classList.add('is-jump-highlight');
  jumpNowHighlightTimer = setTimeout(() => {
    el.classList.remove('is-jump-highlight');
    jumpNowHighlightTimer = null;
  }, 1150);
}

function readFallbackBackupInfo() {
  return extractSafeBackupJson({
    state,
    storageLike: getSafeBrowserStorage(typeof window !== 'undefined' ? window : null),
    activeProfileId: profileState?.activeProfileId || DEFAULT_PROFILE_ID,
    baseStorageKey: STORAGE_KEY,
  });
}

function renderFatalErrorFallback(err, { source = 'render' } = {}) {
  if (
    hasFatalRenderError &&
    typeof document !== 'undefined' &&
    document.querySelector('.fatal-error-card')
  ) {
    return;
  }
  hasFatalRenderError = true;
  if (typeof window !== 'undefined') {
    window.__OSAKA_APP_BOOTED__ = true;
  }

  try {
    activeDrag = null;
    setDragScrollLock(false);
    clearDragVisuals();
  } catch {
    // ignore drag cleanup failure
  }

  try {
    stopArrivalWatch({ silent: true });
    imageViewerSlot = null;
    imageViewerAttachmentId = null;
    imageViewerZoomed = false;
    wizardPassengerExtraRows = 0;
    vjwModalOpen = false;
    pendingArrivalSpot = null;
    basicInfoSheetOpen = false;
    planBSheetSpotId = null;
    pendingResetScope = null;
    activePhraseId = null;
    activeCustomOverlay = null;
    manualCopyModalOpen = false;
    if (typeof manualCopyModalCleanup === 'function') {
      manualCopyModalCleanup({ preserveScrollLock: false });
    }
    stopAllSpeech();
    overlayScrollLocked = false;
    overlayLockedScrollY = 0;
    if (typeof document !== 'undefined') {
      for (const elId of [
        'image-viewer-modal',
        'vjw-qr-modal',
        'arrival-confirm-modal',
        'basic-info-sheet',
        'planb-sheet',
        'reset-confirm-modal',
        'phrase-overlay',
      ]) {
        const el = document.getElementById(elId);
        if (el) {
          el.classList.add('hidden');
          el.setAttribute('aria-hidden', 'true');
          el.inert = false;
          el.removeAttribute('inert');
          el.removeAttribute('data-overlay-stacked-inert');
        }
      }
      const manualModalEl = document.getElementById('manual-copy-fallback-modal');
      if (manualModalEl) manualModalEl.remove();
      const shellEl = appShellEl || document.querySelector('.app-shell');
      if (shellEl) {
        shellEl.inert = false;
        shellEl.removeAttribute('inert');
        shellEl.removeAttribute('aria-hidden');
      }
      document.documentElement?.classList?.remove('is-overlay-scroll-locked');
      if (document.body) {
        document.body.classList.remove('is-overlay-scroll-locked');
        document.body.style.top = '';
      }
    }
  } catch {
    // ignore overlay cleanup failure
  }

  try {
    if (countdownIntervalId !== null && typeof window !== 'undefined') {
      window.clearInterval(countdownIntervalId);
      countdownIntervalId = null;
    }
    if (recentTimeShiftTimer) {
      clearTimeout(recentTimeShiftTimer);
      recentTimeShiftTimer = null;
    }
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    if (toastClearTimer) {
      clearTimeout(toastClearTimer);
      toastClearTimer = null;
    }
    if (actionCheckPopTimer) {
      clearTimeout(actionCheckPopTimer);
      actionCheckPopTimer = null;
    }
    syncSessionSeq += 1;
    offlineQueueFlushingSessionSeq = 0;
    manualSyncInFlight = false;
    clearOfflineQueueRetryTimer();
    if (tripSyncClient) {
      tripSyncClient.destroy();
      tripSyncClient = null;
    }
  } catch {
    // ignore timer/sync cleanup failure
  }

  try {
    const rawErrorText = formatFatalErrorDetail(err);
    const host =
      typeof document !== 'undefined' ? document.getElementById('app-main') || document.body : null;
    if (!host) return;
    host.style.minHeight = '';

    const headingText =
      source === 'window-error'
        ? '⚠️ 실행 중 오류가 발생했습니다'
        : source === 'unhandledrejection'
          ? '⚠️ 비동기 작업 처리 중 오류가 발생했습니다'
          : source === 'recover'
            ? '⚠️ 자동 화면 복구 중 오류가 다시 발생했습니다'
            : '⚠️ 화면 표시 중 오류가 발생했습니다';

    host.innerHTML = `
      <section class="fatal-error-card" role="alert" tabindex="-1" data-error-source="${escapeHtml(source)}">
        <h2>${headingText}</h2>
        <p class="small">입력한 여행 기록은 브라우저 저장소에 안전하게 남아 있습니다. 아래 버튼으로 화면 복구·새로고침을 시도하거나 먼저 현재 데이터 JSON을 백업·복사하세요.</p>
        <pre class="fatal-error-detail">${escapeHtml(rawErrorText)}</pre>
        <div class="fatal-error-actions">
          <button type="button" id="fatal-recover-btn" class="btn btn-primary">🛠️ 화면 복구 시도</button>
          <button type="button" id="fatal-reload-btn" class="btn btn-soft">🔄 안전 새로고침</button>
          <button type="button" id="fatal-clear-cache-btn" class="btn btn-soft">🧹 캐시 비우고 복구</button>
          <button type="button" id="fatal-download-json-btn" class="btn btn-matcha">⬇️ 현재 데이터 JSON 즉시 백업</button>
          <button type="button" id="fatal-copy-json-btn" class="btn btn-ghost">📋 JSON 복사</button>
        </div>
        <p id="fatal-copy-status" class="small muted" role="status" aria-live="polite" aria-atomic="true"></p>
        <div id="fatal-backup-textarea-wrap" class="fatal-backup-fallback hidden">
          <label class="small muted" for="fatal-backup-textarea">자동 다운로드·복사가 제한된 환경에서는 아래 백업 JSON을 길게 눌러 전체 복사해 보관하세요.</label>
          <textarea id="fatal-backup-textarea" class="fatal-backup-textarea" readonly></textarea>
        </div>
      </section>
    `;

    const recoverBtn = document.getElementById('fatal-recover-btn');
    const clearCacheBtn = document.getElementById('fatal-clear-cache-btn');
    const downloadBtn = document.getElementById('fatal-download-json-btn');
    const copyBtn = document.getElementById('fatal-copy-json-btn');
    const reloadBtn = document.getElementById('fatal-reload-btn');
    const statusEl = document.getElementById('fatal-copy-status');
    const textareaWrap = document.getElementById('fatal-backup-textarea-wrap');
    const textareaEl = document.getElementById('fatal-backup-textarea');

    const revealBackupTextarea = (jsonText) => {
      if (!textareaWrap || !textareaEl) return;
      textareaEl.value = jsonText;
      textareaWrap.classList.remove('hidden');
      try {
        textareaEl.focus();
        textareaEl.select();
        textareaEl.setSelectionRange?.(0, jsonText.length);
      } catch {
        // ignore selection restrictions
      }
    };

    if (recoverBtn) {
      recoverBtn.addEventListener('click', () => {
        hasFatalRenderError = false;
        bootLoadError = null;
        skipNextScrollRestore = true;
        try {
          if (!state || typeof state !== 'object' || !Array.isArray(state.completedSpotIds)) {
            const loaded = profileStore?.loadActiveState?.(TRIP_DATA);
            state = loaded?.state || createInitialState(TRIP_DATA);
          }
        } catch {
          state = createInitialState(TRIP_DATA);
        }
        try {
          render();
          showToast('✓ 화면을 복구했습니다.');
        } catch (recoverErr) {
          renderFatalErrorFallback(recoverErr, { source: 'recover' });
        }
      });
    }

    if (clearCacheBtn) {
      clearCacheBtn.addEventListener('click', () => {
        clearCacheBtn.disabled = true;
        if (statusEl) statusEl.textContent = '캐시와 서비스 워커를 정리한 뒤 다시 불러옵니다...';
        const tasks = [];
        try {
          if (typeof caches !== 'undefined' && typeof caches.keys === 'function') {
            tasks.push(
              caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))),
            );
          }
          if (typeof navigator !== 'undefined' && navigator?.serviceWorker?.getRegistrations) {
            tasks.push(
              navigator.serviceWorker
                .getRegistrations()
                .then((regs) => Promise.all(regs.map((r) => r.unregister()))),
            );
          }
        } catch {
          // ignore cache cleanup error
        }
        Promise.all(tasks)
          .catch(() => {})
          .finally(() => {
            window.location.reload();
          });
      });
    }

    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        const { json, filename } = readFallbackBackupInfo();
        let downloaded = false;
        if (!inAppBrowserInfo?.isKakaoTalk && typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
          try {
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => {
              try {
                URL.revokeObjectURL(url);
              } catch {
                // ignore revoke error
              }
            }, 1500);
            downloaded = true;
          } catch {
            downloaded = false;
          }
        }
        if (downloaded) {
          if (statusEl) statusEl.textContent = `백업 JSON 파일(${filename})을 저장했습니다.`;
          return;
        }
        revealBackupTextarea(json);
        if (statusEl) statusEl.textContent = '파일 다운로드가 제한되어 아래 백업 JSON 입력창을 열었습니다. 복사 후 보관해 주세요.';
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const { json } = readFallbackBackupInfo();
        copyTextWithFallback(json).then((res) => {
          if (res.ok) {
            if (statusEl) statusEl.textContent = '백업 JSON을 클립보드에 복사했습니다.';
            return;
          }
          revealBackupTextarea(json);
          if (statusEl) statusEl.textContent = '자동 복사가 차단되어 아래 상자에서 백업 JSON을 직접 선택해 복사해 주세요.';
        });
      });
    }

    if (reloadBtn) {
      reloadBtn.addEventListener('click', () => {
        window.location.reload();
      });
    }

    try {
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      const cardEl = host.querySelector('.fatal-error-card');
      cardEl?.focus?.({ preventScroll: true });
    } catch {
      // ignore focus/scroll failure
    }
  } catch {
    // absolute last-resort guard: never rethrow from fatal error handler
  }
}

function escapeSelectorValue(value) {
  const str = String(value ?? '');
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
    return CSS.escape(str);
  }
  return str.replace(/[^a-zA-Z0-9_-]/g, '\\$&');
}

function findVisibleTimelineSpotAnchor() {
  if (!mainEl || typeof window === 'undefined') return null;
  const vh = window.innerHeight || 800;
  const cards = mainEl.querySelectorAll('.timeline article.spot-card[id]');
  let fallback = null;
  for (const card of cards) {
    const rect = card.getBoundingClientRect();
    if (rect.height <= 0) continue;
    if (rect.top >= 0 && rect.top < vh * 0.75) {
      return { selector: `#${escapeSelectorValue(card.id)}`, top: rect.top };
    }
    if (!fallback && rect.bottom > 72 && rect.top < vh * 0.75) {
      fallback = { selector: `#${escapeSelectorValue(card.id)}`, top: rect.top };
    }
  }
  return fallback;
}

function captureInteractionAnchor(sourceEl) {
  if (!sourceEl || !mainEl || !mainEl.contains(sourceEl)) return null;
  const detailsEl = sourceEl.closest('details[data-details-key]');
  if (detailsEl && detailsEl.dataset.detailsKey) {
    return `details[data-details-key="${escapeSelectorValue(detailsEl.dataset.detailsKey)}"]`;
  }
  const sectionEl = sourceEl.closest('[data-section-key]');
  if (sectionEl && sectionEl.dataset.sectionKey) {
    return `[data-section-key="${escapeSelectorValue(sectionEl.dataset.sectionKey)}"]`;
  }
  const spotCardEl = sourceEl.closest('article.spot-card[id]');
  if (spotCardEl && spotCardEl.id) {
    return `#${escapeSelectorValue(spotCardEl.id)}`;
  }
  const formEl = sourceEl.closest('form[data-form]');
  if (formEl && formEl.dataset.form) {
    return `form[data-form="${escapeSelectorValue(formEl.dataset.form)}"]`;
  }
  return null;
}

// 글자를 입력하거나 길게 누르는 중에 화면을 다시 그리면 키보드가 내려가고 누르기가 끊긴다
function isRenderUnsafeNow() {
  if (activeDrag || rowPress || spotSwipeState?.locked || isVjwFilePickerActive()) return true;
  const el = typeof document !== 'undefined' ? document.activeElement : null;
  if (!el) return false;
  if (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true;
  return el.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|file|range)$/.test(el.type);
}

let backgroundRenderTimer = null;

// 위치·동기화·날씨처럼 사용자가 누르지 않은 갱신용. 입력이 끝날 때까지 미룬다.
function renderInBackground() {
  if (!isRenderUnsafeNow()) {
    render();
    return;
  }
  if (backgroundRenderTimer !== null) return;
  backgroundRenderTimer = setTimeout(() => {
    backgroundRenderTimer = null;
    renderInBackground();
  }, 500);
}

function render() {
  if (hasFatalRenderError) return;
  try {
    if (typeof window !== 'undefined') {
      window.__OSAKA_APP_BOOTED__ = true;
    }
    syncFieldFocusModeClass();
    syncHashToTab(state.activeTab, state.activeDayId);
    const activeData = getActiveTripData();
    const summary = computeSummary(activeData, state);
    renderHeaderChips(summary);
    renderProfileBar();
    renderNav();
    const showBottomAppHeader = !['schedule', 'budget', 'flight'].includes(state.activeTab);
    if (appShellEl) {
      appShellEl.dataset.activeTab = showBottomAppHeader ? 'checklist' : state.activeTab;
    }
    if (appHeaderEl) {
      appHeaderEl.classList.toggle('hidden', !showBottomAppHeader);
      appHeaderEl.setAttribute('aria-hidden', showBottomAppHeader ? 'false' : 'true');
    }

    const hasSkeleton = Boolean(mainEl.querySelector('.boot-skeleton'));
    const isSameTab = !hasSkeleton && lastRenderedTab === state.activeTab;
    const isTabSwitch = !hasSkeleton && Boolean(lastRenderedTab) && lastRenderedTab !== state.activeTab;
    const shouldPreserveScroll =
      isSameTab && !skipNextScrollRestore && !overlayScrollLocked && typeof window !== 'undefined';
    const openDetailsKeys = new Set();
    if (isSameTab) {
      let collapsedChanged = false;
      for (const el of mainEl.querySelectorAll('details[data-details-key]')) {
        const key = el.dataset.detailsKey;
        if (!key) continue;
        if (el.open) {
          openDetailsKeys.add(key);
          if (userCollapsedDetailsKeys.delete(key)) {
            collapsedChanged = true;
          }
        } else if (el.dataset.defaultOpen === '1') {
          if (!userCollapsedDetailsKeys.has(key)) {
            userCollapsedDetailsKeys.add(key);
            collapsedChanged = true;
          }
        }
      }
      if (collapsedChanged) {
        saveUserCollapsedDetailsKeys();
      }
    }

    const anchorSelector = pendingScrollAnchorSelector;
    const anchorMaxDelta = pendingScrollAnchorMaxDelta;
    const directScrollRestoreY = pendingDirectScrollRestoreY;
    const prevScrollY = shouldPreserveScroll ? window.scrollY || window.pageYOffset || 0 : 0;
    const prevAnchorEl =
      shouldPreserveScroll && anchorSelector ? mainEl.querySelector(anchorSelector) : null;
    const prevAnchorTop = prevAnchorEl ? prevAnchorEl.getBoundingClientRect().top : null;
    const prevMainHeight = shouldPreserveScroll ? mainEl.offsetHeight || 0 : 0;
    if (shouldPreserveScroll && prevMainHeight > 0) {
      mainEl.style.minHeight = `${prevMainHeight}px`;
    }

    const bannerHtml =
      renderOfflineStatusBanner() +
      renderInAppBrowserBanner() +
      renderStorageStatusBanner();
    flushVisibleBookingFormDrafts();
    if (state.activeTab === 'schedule') {
      mainEl.innerHTML = bannerHtml + renderScheduleTab(summary);
    } else if (state.activeTab === 'budget') {
      mainEl.innerHTML = bannerHtml + renderBudgetTab(summary);
    } else if (state.activeTab === 'flight') {
      mainEl.innerHTML = bannerHtml + renderFlightTab();
    } else {
      mainEl.innerHTML = bannerHtml + renderChecklistTab();
    }

    if (pendingOpenDetailsKeys.size > 0) {
      let collapsedChanged = false;
      for (const key of pendingOpenDetailsKeys) {
        if (userCollapsedDetailsKeys.delete(key)) {
          collapsedChanged = true;
        }
      }
      if (collapsedChanged) {
        saveUserCollapsedDetailsKeys();
      }
    }

    for (const el of mainEl.querySelectorAll('details[data-details-key]')) {
      const key = el.dataset.detailsKey;
      if (!key) continue;
      if (el.open) {
        el.dataset.defaultOpen = '1';
      }
      const shouldForceOpen =
        pendingOpenDetailsKeys.has(key) || (isSameTab && openDetailsKeys.has(key));
      const shouldForceClose =
        !shouldForceOpen && el.open && userCollapsedDetailsKeys.has(key);
      if (shouldForceOpen && !el.open) {
        el.dataset.syncingOpenTarget = '1';
        el.open = true;
      } else if (shouldForceClose) {
        el.dataset.syncingOpenTarget = '0';
        el.open = false;
      }
    }
    pendingOpenDetailsKeys.clear();

    hydrateBookingFormDraftsInDom(mainEl);

    if (shouldPreserveScroll) {
      const nextAnchorEl = anchorSelector ? mainEl.querySelector(anchorSelector) : null;
      const nextAnchorTop = nextAnchorEl ? nextAnchorEl.getBoundingClientRect().top : null;
      mainEl.style.minHeight = '';
      const maxScrollY = Math.max(
        0,
        (document.documentElement?.scrollHeight || document.body?.scrollHeight || 0) - window.innerHeight,
      );
      const targetY =
        directScrollRestoreY !== null && Number.isFinite(directScrollRestoreY)
          ? Math.min(Math.max(0, directScrollRestoreY), maxScrollY)
          : computePreservedScrollY({
              prevScrollY,
              prevAnchorTop,
              nextAnchorTop,
              maxScrollY,
              maxDelta: anchorMaxDelta,
            });
      window.scrollTo({ top: targetY, behavior: 'auto' });
      if (typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(() => {
          if (Math.abs((window.scrollY || window.pageYOffset || 0) - targetY) > 2) {
            window.scrollTo({ top: targetY, behavior: 'auto' });
          }
        });
      }
    } else {
      mainEl.style.minHeight = '';
    }

    if (hasSkeleton && !prefersReducedMotion()) {
      mainEl.classList.add('is-boot-reveal');
      setTimeout(() => mainEl.classList.remove('is-boot-reveal'), 260);
    } else if (isTabSwitch && !prefersReducedMotion()) {
      mainEl.classList.remove('is-tab-switch');
      void mainEl.offsetWidth;
      mainEl.classList.add('is-tab-switch');
      if (tabSwitchAnimTimer !== null) clearTimeout(tabSwitchAnimTimer);
      tabSwitchAnimTimer = setTimeout(() => {
        mainEl.classList.remove('is-tab-switch');
        tabSwitchAnimTimer = null;
      }, 220);
    }

    pendingScrollAnchorSelector = null;
    pendingScrollAnchorMaxDelta = 600;
    pendingDirectScrollRestoreY = null;
    skipNextScrollRestore = false;
    lastRenderedTab = state.activeTab;

    if (pendingFocusSelector) {
      const focusEl = mainEl.querySelector(pendingFocusSelector);
      if (focusEl && typeof focusEl.focus === 'function') {
        try {
          focusEl.focus({ preventScroll: true });
        } catch {
          focusEl.focus();
        }
      }
      pendingFocusSelector = null;
    }

    renderBasicInfoSheet();
    renderCommandPaletteModal();
    renderSummaryCardSheet();
    renderYenHelperSheet();
    renderTaxFreeCalcSheet();
    renderAmenityFinderSheet();
    renderPhotoDiarySheet();
    renderFoodCompareSheet();
    renderMenuScanSheet();
    renderPlanBSheet();
    renderResetConfirmModal();
    renderPhraseOverlay();
    renderImageViewerModal();
    renderVjwQrModal();
    renderArrivalConfirmModal();
    renderSpotlightGuide();
    hydrateOfficialOgPhotosInDom();
    syncScheduleHeroRotation();
    recentCompletedSpotId = null;
    recentToggledSpotId = null;
    recentFoodPhotoStampId = null;
    recentPromotedNowSpotId = null;
    recentFeedbackSpotId = null;
    recentFeedbackType = null;
    recentPastBarPulsedDayId = null;
  } catch (err) {
    if (mainEl) mainEl.style.minHeight = '';
    pendingScrollAnchorSelector = null;
    pendingScrollAnchorMaxDelta = 600;
    pendingDirectScrollRestoreY = null;
    pendingFocusSelector = null;
    skipNextScrollRestore = false;
    renderFatalErrorFallback(err);
  }
}

let lastClickedActionEl = null;
let lastClickedActionAtMs = 0;

function openManualCopyFallbackModal(text, promptLabel = '', triggerEl = null) {
  if (typeof document === 'undefined' || !document.body) return false;
  const str = String(text ?? '');
  const prevActiveEl = triggerEl && triggerEl.nodeType === 1 ? triggerEl : document.activeElement;
  if (!manualCopyModalOpen) {
    captureOverlayOpener('manual-copy', prevActiveEl);
  }
  if (typeof manualCopyModalCleanup === 'function') {
    manualCopyModalCleanup({ preserveScrollLock: true });
  }
  const existing = document.getElementById('manual-copy-fallback-modal');
  if (existing) existing.remove();

  const externalOpenUrl = buildKakaoExternalOpenUrl() || inAppBrowserInfo.externalOpenUrl || '';
  const hintBase = promptLabel || '아래 내용을 전체 선택한 뒤 복사해 주세요.';
  const hintText = inAppBrowserInfo.isKakaoTalk
    ? `${hintBase} 카카오톡 인앱 브라우저에서 자동 복사가 제한되었습니다. [전체 선택] 후 길게 눌러 복사하거나 외부 브라우저로 열어 주세요.`
    : hintBase;

  const modalEl = document.createElement('div');
  modalEl.id = 'manual-copy-fallback-modal';
  modalEl.className = 'modal';
  modalEl.style.zIndex = '130';
  modalEl.setAttribute('role', 'dialog');
  modalEl.setAttribute('aria-modal', 'true');
  modalEl.setAttribute('aria-label', '직접 복사하기');
  modalEl.innerHTML = `
    <div class="modal-backdrop" data-manual-copy-close="true"></div>
    <div class="modal-panel" tabindex="-1">
      <div class="input-row" style="justify-content:space-between;align-items:center;">
        <h2 class="section-title" style="margin:0;">📋 직접 복사하기</h2>
        <button type="button" class="btn btn-sm btn-ghost" data-manual-copy-close="true">✕ 닫기</button>
      </div>
      <div class="list-stack" style="gap:10px;">
        <div class="small muted">${escapeHtml(hintText)}</div>
        <textarea readonly class="input" rows="8" style="width:100%;box-sizing:border-box;line-height:1.45;resize:vertical;" data-manual-copy-textarea="true"></textarea>
        <div class="inapp-browser-actions">
          <button type="button" class="btn btn-sm btn-primary" data-manual-copy-select="true">📋 전체 선택</button>
          ${inAppBrowserInfo.isKakaoTalk && externalOpenUrl ? `<a class="btn btn-sm btn-soft" href="${escapeHtml(externalOpenUrl)}" rel="noopener noreferrer">🌐 외부 브라우저로 열기</a>` : ''}
          <button type="button" class="btn btn-sm btn-ghost" data-manual-copy-close="true">닫기</button>
        </div>
      </div>
    </div>
  `;

  const textarea = modalEl.querySelector('[data-manual-copy-textarea="true"]');
  if (textarea) {
    textarea.value = str;
  }

  function closeModal({ preserveScrollLock = false } = {}) {
    modalEl.remove();
    if (manualCopyModalCleanup === closeModal) {
      manualCopyModalCleanup = null;
    }
    manualCopyModalOpen = false;
    if (!preserveScrollLock) {
      syncOverlayScrollLock();
      restoreOverlayFocus('manual-copy');
    }
  }
  manualCopyModalCleanup = closeModal;

  modalEl.addEventListener('click', (ev) => {
    if (ev.target?.closest?.('[data-manual-copy-close="true"]')) {
      ev.preventDefault();
      closeModal();
      return;
    }
    if (ev.target?.closest?.('[data-manual-copy-select="true"]')) {
      ev.preventDefault();
      if (!textarea) return;
      try {
        try {
          textarea.focus({ preventScroll: true });
        } catch {
          textarea.focus();
        }
        textarea.select();
        if (typeof textarea.setSelectionRange === 'function') {
          textarea.setSelectionRange(0, textarea.value.length);
        }
        if (typeof document.execCommand === 'function' && document.execCommand('copy')) {
          closeModal();
          showToast('📋 클립보드에 복사했습니다!');
          return;
        }
      } catch {
        // ignore selection/execCommand error in restricted WebView
      }
      showToast('전체 선택되었습니다. 길게 눌러 [복사]를 눌러 주세요.');
    }
  });

  document.body.appendChild(modalEl);
  manualCopyModalOpen = true;
  syncOverlayScrollLock();
  if (textarea) {
    try {
      try {
        textarea.focus({ preventScroll: true });
      } catch {
        textarea.focus();
      }
      textarea.select();
      if (typeof textarea.setSelectionRange === 'function') {
        textarea.setSelectionRange(0, textarea.value.length);
      }
    } catch {
      // ignore focus restriction
    }
  }
  return true;
}

function copyWithFeedback(text, successMsg, promptLabel, triggerEl = null) {
  const activeEl =
    typeof document !== 'undefined' &&
    document.activeElement &&
    document.activeElement !== document.body &&
    document.activeElement !== document.documentElement
      ? document.activeElement
      : null;
  const recentClickEl =
    lastClickedActionEl &&
    lastClickedActionEl.isConnected &&
    Date.now() - lastClickedActionAtMs < 500
      ? lastClickedActionEl
      : null;
  const openerEl = (triggerEl && triggerEl.nodeType === 1 ? triggerEl : null) || recentClickEl || activeEl;
  return Promise.resolve()
    .then(() => copyTextWithFallback(text))
    .catch(() => ({ ok: false, method: 'failed' }))
    .then((res) => {
      if (res?.ok) {
        showToast(successMsg);
        return true;
      }
      if (inAppBrowserInfo.isKakaoTalk) {
        inAppBannerDismissed = false;
        renderInBackground();
      }
      if (openManualCopyFallbackModal(text, promptLabel, openerEl)) {
        showToast(
          inAppBrowserInfo.isKakaoTalk
            ? '카카오톡 인앱 브라우저에서 자동 복사가 제한되어 복사 창을 열었습니다.'
            : '복사 창에서 내용을 선택해 복사해 주세요.',
        );
        return false;
      }
      try {
        if (typeof window !== 'undefined' && typeof window.prompt === 'function' && promptLabel) {
          window.prompt(promptLabel, text);
          showToast('복사 창에서 내용을 길게 눌러 복사해 주세요.');
          return false;
        }
      } catch {
        // ignore prompt restriction
      }
      showToast('클립보드 복사를 지원하지 않는 환경입니다. 화면에서 길게 눌러 복사해 주세요.');
      return false;
    });
}

function openGoogleMapInKakaoInApp(href, mapMeta = {}) {
  const targetUrl = String(href || '').trim();
  const payload = resolveOfflineMapCopyPayload(mapMeta);
  const copyFallback = (reasonMsg) => {
    inAppBannerDismissed = false;
    renderInBackground();
    if (payload?.copyText) {
      copyWithFeedback(
        payload.copyText,
        `${reasonMsg} 대신 주소를 복사했습니다: ${payload.copyText}`,
        '카카오톡 인앱 브라우저에서 구글맵이 열리지 않았습니다. 아래 주소를 복사해 지도 앱에 붙여넣으세요.',
      );
    } else {
      showToast(reasonMsg);
    }
  };

  if (!/^https?:\/\//i.test(targetUrl)) {
    copyFallback('구글맵 링크를 열 수 없어');
    return false;
  }

  const externalSchemeUrl = buildKakaoExternalOpenUrl(targetUrl);
  try {
    if (externalSchemeUrl && typeof window !== 'undefined' && window.location) {
      window.location.href = externalSchemeUrl;
      showToast('🗺️ 외부 브라우저·구글맵으로 이동합니다. 열리지 않으면 상단 [외부 브라우저로 열기]를 눌러 주세요.');
      return true;
    }
  } catch {
    // fall through to window.open fallback
  }

  try {
    if (typeof window !== 'undefined' && typeof window.open === 'function') {
      const opened = window.open(targetUrl, '_blank', 'noopener,noreferrer');
      if (opened) return true;
    }
  } catch {
    // fall through to address copy fallback
  }

  copyFallback('카카오톡 인앱 브라우저에서 구글맵 열기가 차단되었습니다.');
  return false;
}

function resolvePostCollapseFocusSelector(dayObj, nextState, activeData = getActiveTripData()) {
  if (!dayObj || dayObj.id !== nextState.activeDayId) {
    return null;
  }
  const evaluated = evaluateDaySchedule(dayObj, nextState, activeData);
  const { activeSpots } = partitionDaySpotsByStatus(evaluated.spots);
  if (activeSpots.length > 0) {
    return `#spot-card-${escapeSelectorValue(activeSpots[0].id)} .spot-summary-trigger`;
  }
  return '.past-spots-bar [data-action="toggle-past-spots"]';
}

function performToggleSpotComplete(spotId) {
  if (!spotId) return;
  const wasDone = state.completedSpotIds.includes(spotId);
  const activeData = getActiveTripData();
  const prevNowId = getNowSpot(activeData, state)?.spot?.id || null;
  const completedAtMin = !wasDone ? getCurrentLocalMinutes() : null;
  const nextState = wasDone
    ? toggleSpotComplete(state, spotId)
    : toggleSpotComplete(state, spotId, { completedAtMin, autoRecordTime: true });
  const nextNowId = getNowSpot(activeData, nextState)?.spot?.id || null;
  const spotDay = findDayBySpotId(activeData, spotId);
  if (!wasDone) {
    openSpotDetails.delete(spotId);
    openSpotDrawers.delete(spotId);
    collapsedSpotDetails.add(spotId);
    recentCompletedSpotId = spotId;
    if (nextNowId && nextNowId !== prevNowId) {
      recentPromotedNowSpotId = nextNowId;
    }
    triggerUiFeedback('complete', {
      spotId,
      dayId: spotDay?.id || state.activeDayId,
      label: '✓ 완료!',
    });
    pendingFocusSelector = resolvePostCollapseFocusSelector(spotDay, nextState, activeData);
  } else {
    collapsedSpotDetails.delete(spotId);
  }
  syncOverlayHistoryGuard();
  const nextRally = !wasDone ? buildFoodStampRally(activeData, nextState) : null;
  const autoStamped = nextRally ? nextRally.stamps.find((st) => st.spotId === spotId && st.autoLinked) : null;
  const completeMsg = autoStamped
    ? `✓ 방문 완료 (${formatMinutesToTime(completedAtMin)} 자동 기록) · 🍽️ 먹거리 도장깨기 자동 체크 (${nextRally.completedCount}/${nextRally.totalCount})`
    : `✓ 방문 완료 (${formatMinutesToTime(completedAtMin)} 자동 기록) · 이후 일정을 자동 조정했습니다.`;
  commitScheduleChangeWithDiff(
    spotId,
    nextState,
    wasDone ? '완료 체크를 해제하고 예정 시각을 복원했습니다.' : completeMsg,
    { undoable: true },
  );
}

function openPlanBSheetForSpot(spotId, openerTrigger = null) {
  if (!spotId) return;
  activeFoodCategory = 'all';
  planBFoodSearchQuery = '';
  planBStationOverrideId = '';
  if (!planBSheetSpotId && openerTrigger) {
    captureOverlayOpener('planb', openerTrigger);
  }
  planBSheetSpotId = spotId;
  renderPlanBSheet();
  syncOverlayHistoryGuard();
}

function resolveProfileTransitionStorageHealth({
  prevHealth = storageHealth,
  saveRes = null,
  loadRes = null,
  metaUsedMemoryFallback = false,
} = {}) {
  if (loadRes && (loadRes.status === 'corrupted' || loadRes.status === 'unavailable')) {
    return {
      status: loadRes.status,
      message:
        loadRes.message ||
        prevHealth?.message ||
        '브라우저 저장소를 사용할 수 없어 임시 메모리 모드로 동작 중입니다. JSON 백업을 복사해 보관해 주세요.',
      bannerDismissed: false,
    };
  }
  if (saveRes && !saveRes.ok) {
    return {
      status: saveRes.reason || 'unavailable',
      message:
        saveRes.message ||
        prevHealth?.message ||
        '임시 메모리 모드로 동작 중입니다. JSON 백업을 복사해 보관해 주세요.',
      bannerDismissed: false,
    };
  }
  if (loadRes?.memoryFallback || metaUsedMemoryFallback) {
    const prevIsMemory =
      prevHealth?.status === 'quota' ||
      prevHealth?.status === 'blocked' ||
      prevHealth?.status === 'unavailable';
    return {
      status: prevIsMemory ? prevHealth.status : 'unavailable',
      message:
        prevHealth?.message ||
        '기기 저장소에 기록하지 못해 임시 메모리 모드로 동작 중입니다. JSON 백업을 복사해 보관해 주세요.',
      bannerDismissed: false,
    };
  }
  return { status: 'ok', message: '', bannerDismissed: false };
}

function syncBudgetEditorFormInputs(form) {
  if (!form) return null;

  const totalJpyHiddenInput = form.querySelector('input[name="totalBudgetJpy"]');
  const totalKrwHiddenInput = form.querySelector('input[name="totalBudgetKrw"]');
  const countInput = form.querySelector('input[name="travelerCount"]');
  const jpyInput = form.querySelector('input[name="budgetJpyInput"]');
  const krwInput = form.querySelector('input[name="budgetKrwInput"]');
  const jpyLabelEl = form.querySelector('[data-budget-jpy-label]');
  const krwLabelEl = form.querySelector('[data-budget-krw-label]');

  const count = Math.max(1, Math.min(12, Math.round(Number(countInput?.value || state.settings.travelerCount || 3))));
  const totalJpy = parseOptionalBudgetInput(jpyInput ? jpyInput.value : state.settings.totalBudgetJpy) ?? 0;
  const totalKrw = krwInput ? parseOptionalBudgetInput(krwInput.value) : parseOptionalBudgetInput(state.settings.totalBudgetKrw);

  if (totalJpyHiddenInput) {
    totalJpyHiddenInput.value = String(totalJpy);
  }
  if (totalKrwHiddenInput) {
    totalKrwHiddenInput.value = totalKrw !== null ? String(totalKrw) : '';
  }
  if (jpyLabelEl) {
    jpyLabelEl.textContent = `${count}인 총 환전금액 (JPY · ¥)`;
  }
  if (krwLabelEl) {
    krwLabelEl.textContent = `${count}인 총 원화 금액 (KRW · 원)`;
  }
  return { totalJpy, totalKrw, travelerCount: count };
}

function syncFlightCostFormInputs(form, { syncInput = false } = {}) {
  if (!form) return null;
  const flightInput = form.querySelector('input[name="flightCostKrwInput"]');
  if (!flightInput) return null;
  const formKey = form.dataset.form || 'flight-cost';
  const draft = flightCostDrafts[formKey] || (flightCostDrafts[formKey] = { scope: 'total' });
  const scopeInput = form.querySelector('input[name="flightCostScope"]');
  const totalHiddenInput = form.querySelector('input[name="flightCostKrw"]');
  const countInput = form.querySelector('input[name="travelerCount"]');
  const rateInput = form.querySelector('input[name="krwPer100"]');
  const labelEl = form.querySelector('[data-flight-cost-label]');
  const previewEl = form.querySelector('[data-flight-cost-preview]');
  const totalScopeBtn = form.querySelector('[data-action="toggle-flight-cost-scope"][data-scope="total"]');

  const scope = scopeInput?.value === 'perPerson' ? 'perPerson' : 'total';
  draft.scope = scope;

  const travelerCount = Number(countInput?.value || state.settings.travelerCount || 3);
  const krwPer100 = Number(rateInput?.value || Math.round((state.settings.exchangeRate || 9.2) * 100));

  const conv = computeBudgetConversion({
    scope,
    currency: 'KRW',
    amount: flightInput.value,
    travelerCount,
    krwPer100,
  });

  if (syncInput) {
    flightInput.value = formatSpotExpenseWithCommas(scope === 'perPerson' ? conv.perPersonKrw : conv.totalKrw);
  }
  if (totalHiddenInput) {
    totalHiddenInput.value = String(conv.totalKrw);
  }
  if (totalScopeBtn) {
    totalScopeBtn.textContent = `${conv.travelerCount}인 총액`;
  }
  if (labelEl) {
    labelEl.textContent =
      scope === 'perPerson' ? '1인당 항공권 금액 (KRW · 원)' : `${conv.travelerCount}인 총 항공권 금액 (KRW · 원)`;
  }
  if (previewEl) {
    previewEl.innerHTML = formatFlightCostPreviewHtml(conv);
  }
  return conv;
}

document.addEventListener('click', (event) => {
  const mapLink = event.target.closest('a[data-map-link="true"]');
  if (mapLink) {
    const offlineNow = isOffline || (typeof navigator !== 'undefined' && navigator.onLine === false);
    if (shouldInterceptOfflineMapClick(offlineNow, mapLink.getAttribute('href') || '')) {
      event.preventDefault();
      const payload = resolveOfflineMapCopyPayload({
        name: mapLink.dataset.mapName || '',
        address: mapLink.dataset.mapAddress || '',
        mapQuery: mapLink.dataset.mapQuery || '',
        area: mapLink.dataset.mapArea || '',
      });
      copyWithFeedback(
        payload.copyText,
        `📴 오프라인 상태라 구글맵 대신 주소를 복사했습니다: ${payload.copyText}`,
        '오프라인 상태입니다. 아래 장소·일본어 주소를 복사해 오프라인 지도에 붙여넣으세요.',
      );
      return;
    }
    if (inAppBrowserInfo.isKakaoTalk) {
      event.preventDefault();
      openGoogleMapInKakaoInApp(mapLink.getAttribute('href') || '', {
        name: mapLink.dataset.mapName || '',
        address: mapLink.dataset.mapAddress || '',
        mapQuery: mapLink.dataset.mapQuery || '',
        area: mapLink.dataset.mapArea || '',
      });
      return;
    }
  }

  const navBtn = event.target.closest('.nav-btn[data-tab]');
  if (navBtn) {
    event.preventDefault();
    if (spotlightGuideActive) {
      dismissSpotlightGuide({ markDone: true });
    }
    const nextTab = navBtn.dataset.tab;
    switchTab(nextTab);
    return;
  }

  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) return;
  lastClickedActionEl = actionEl;
  lastClickedActionAtMs = Date.now();

  const { action } = actionEl.dataset;
  if (action === 'spotlight-next') {
    if (spotlightGuideStep < SPOTLIGHT_GUIDE_STEPS.length - 1) {
      spotlightGuideStep += 1;
      renderSpotlightGuide({ scrollTarget: true });
    } else {
      dismissSpotlightGuide({ markDone: true, toastMessage: '✨ 첫 화면 가이드를 완료했습니다!' });
    }
    return;
  }

  if (action === 'spotlight-prev') {
    spotlightGuideStep = Math.max(0, spotlightGuideStep - 1);
    renderSpotlightGuide({ scrollTarget: true });
    return;
  }

  if (action === 'spotlight-dismiss') {
    const completed = actionEl.dataset.spotlightComplete === '1';
    dismissSpotlightGuide({
      markDone: true,
      toastMessage: completed ? '✨ 첫 화면 가이드를 완료했습니다!' : '',
    });
    return;
  }

  if (
    spotlightGuideActive &&
    action !== 'reopen-quick-intro' &&
    action !== 'reopen-quick-guide'
  ) {
    dismissSpotlightGuide({ markDone: true });
  }

  pendingScrollAnchorSelector = captureInteractionAnchor(actionEl);

  if (action === 'copy-page-link') {
    const shareUrl = buildSyncShareUrl(activeSyncRoomCode);
    copyWithFeedback(
      shareUrl,
      activeSyncRoomCode
        ? '3명 공동 동기화 링크를 복사했습니다!'
        : '현재 페이지 링크를 복사했습니다!',
      '아래 링크를 복사해 공유하세요.',
    );
    return;
  }

  if (action === 'start-team-sync') {
    const insideBackupAccordion = Boolean(actionEl.closest('details[data-details-key="cl-backup"]'));
    if (insideBackupAccordion) {
      pendingOpenDetailsKeys.add('cl-backup');
    }
    const roomCode = activeSyncRoomCode || generateSyncRoomCode('osaka');
    connectSyncRoom(roomCode, { pushInitialIfEmpty: true });
    render();
    const shareUrl = buildSyncShareUrl(roomCode);
    copyWithFeedback(
      shareUrl,
      '3명 공동 동기화를 시작하고 공유 링크를 복사했습니다! 카톡에 붙여넣어 함께 여세요.',
      '아래 3명 공동 동기화 전용 링크를 복사해 동행자에게 보내세요.',
    );
    return;
  }

  if (action === 'copy-sync-link') {
    if (!activeSyncRoomCode) return;
    const shareUrl = buildSyncShareUrl(activeSyncRoomCode);
    copyWithFeedback(
      shareUrl,
      '동행자 3명 공유 링크를 복사했습니다! 이 링크로 열면 자동으로 같은 화면이 동기화됩니다.',
      '아래 공유 링크를 복사해 동행자에게 전달하세요.',
    );
    return;
  }

  if (action === 'copy-sync-kakao-invite') {
    if (!activeSyncRoomCode) return;
    try {
      const shareUrl = buildSyncShareUrl(activeSyncRoomCode);
      const inviteText = buildSyncKakaoInviteText({
        roomCode: activeSyncRoomCode,
        shareUrl,
        state,
        tripData: getActiveTripData(),
      });
      copyWithFeedback(
        inviteText,
        '💬 카카오톡용 동행 초대 문구를 복사했습니다!',
        '아래 초대 문구를 복사해 카카오톡에 붙여넣으세요.',
      );
    } catch {
      showToast('복사할 내용을 준비하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    }
    return;
  }

  if (action === 'copy-trip-summary-report') {
    try {
      const report = buildTripSummaryReport(state, getActiveTripData());
      copyWithFeedback(
        report.text,
        '📋 여행 요약 리포트를 클립보드에 복사했습니다!',
        '아래 여행 요약 리포트를 복사해 공유하세요.',
      );
    } catch {
      showToast('복사할 내용을 준비하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    }
    return;
  }

  if (action === 'set-spot-rating') {
    const spotId = actionEl.dataset.spotId || '';
    const clickedRating = Number(actionEl.dataset.rating || 0);
    if (!spotId || !Number.isFinite(clickedRating) || clickedRating < 1 || clickedRating > 5) return;
    const prevRating = Number(state?.spotReviews?.[spotId]?.rating || 0);
    const nextRating = prevRating === clickedRating ? 0 : clickedRating;
    const cardEl = typeof actionEl.closest === 'function' ? actionEl.closest('.spot-review-box') : null;
    const commentInput = cardEl?.querySelector('input[name="comment"]');
    const draftComment = commentInput ? String(commentInput.value || '') : undefined;
    commitState(
      setSpotReview(state, spotId, {
        rating: nextRating,
        ...(draftComment !== undefined ? { comment: draftComment } : {}),
      }),
      nextRating > 0 ? `⭐ 별점 ${nextRating}/5점을 저장했습니다.` : '별점을 해제했습니다.',
    );
    return;
  }

  if (action === 'sync-now') {
    if (!tripSyncClient || manualSyncInFlight) return;
    const targetClient = tripSyncClient;
    const targetSessionSeq = syncSessionSeq;
    manualSyncInFlight = true;
    const finishManualSync = () => {
      if (tripSyncClient === targetClient && syncSessionSeq === targetSessionSeq) {
        manualSyncInFlight = false;
      }
    };
    if (activeSyncRoomCode && offlineSyncQueue.getPendingCount(activeSyncRoomCode) > 0) {
      flushOfflineQueueToSyncRoom({ showFeedback: true, manual: true })
        .then((res) => {
          if (tripSyncClient !== targetClient || syncSessionSeq !== targetSessionSeq) return;
          if (res?.reason === 'offline') {
            showToast('📴 오프라인 상태입니다. 연결 시 자동 동기화됩니다.');
          } else if (res?.reason === 'unsupported') {
            showToast('ℹ️ 공유 서버가 연결된 주소에서 동행자 자동 동기화가 동작합니다.');
          } else if (res?.reason === 'timeout' || res?.reason === 'http-error' || res?.reason === 'network-error') {
            showToast(
              syncUiState?.message || '동기화 서버 응답이 지연되거나 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
              { tone: 'error' },
            );
          }
        })
        .finally(finishManualSync);
      return;
    }
    targetClient
      .flushPending(TRIP_DATA, { manual: true })
      .then((res) => {
        if (tripSyncClient !== targetClient || syncSessionSeq !== targetSessionSeq) return;
        if (res?.ok) {
          showToast('🔄 최신 동행자 기록과 동기화를 완료했습니다.');
        } else if (res?.reason === 'unsupported') {
          showToast('ℹ️ 공유 서버가 연결된 주소에서 동행자 자동 동기화가 동작합니다.');
        } else if (res?.reason === 'offline') {
          showToast('📴 오프라인 상태입니다. 연결 시 자동 동기화됩니다.');
        } else if (res?.reason === 'timeout' || res?.reason === 'http-error' || res?.reason === 'network-error') {
          showToast(
            syncUiState?.message || '동기화 서버 응답이 지연되거나 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
            { tone: 'error' },
          );
        }
      })
      .finally(finishManualSync);
    return;
  }

  if (action === 'leave-team-sync') {
    disconnectSyncRoom({ clearUrlAndStorage: true });
    showToast('동행자 공동 동기화를 해제했습니다. 이 기기에만 독립 저장됩니다.');
    return;
  }

  if (action === 'open-vjw-modal') {
    if (!vjwModalOpen) captureOverlayOpener('vjw', actionEl);
    lastVjwModalRenderSignature = '';
    vjwModalOpen = true;
    renderVjwQrModal();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'close-vjw-modal') {
    vjwModalOpen = false;
    renderVjwQrModal();
    syncOverlayHistoryGuard();
    restoreOverlayFocus('vjw');
    return;
  }

  if (action === 'remove-vjw-qr') {
    const activeProfileId = profileState?.activeProfileId || DEFAULT_PROFILE_ID;
    vjwFilePickerActiveUntilMs = 0;
    vjwUploadSeq += 1;
    lastVjwModalRenderSignature = '';
    clearVjwQrPreviewMemory();
    let closedViewer = false;
    if (imageViewerSlot === 'vjw-immigration' || imageViewerSlot === 'vjw-customs') {
      imageViewerSlot = null;
      imageViewerZoomed = false;
      renderImageViewerModal();
      closedViewer = true;
    }
    vjwUploadErrorMessage = '';
    attachmentStore.remove(activeProfileId, 'vjw-immigration').catch(() => {});
    attachmentStore.remove(activeProfileId, 'vjw-customs').catch(() => {});
    const clearedState = clearVjwQrMeta(clearVjwQrMeta(state, 'immigration'), 'customs');
    commitState(clearedState, '내 기기의 입국 QR 이미지를 삭제했습니다.', { skipSyncPush: true });
    renderVjwQrModal();
    syncOverlayHistoryGuard();
    if (closedViewer) {
      restoreOverlayFocus('image-viewer');
    }
    return;
  }

  if (action === 'refresh-weather') {
    fetchOsakaLiveWeather();
    return;
  }

  if (action === 'toggle-rain-mode') {
    const activeData = getActiveTripData();
    const currentDayObj =
      activeData?.days?.find((d) => d.id === state.activeDayId) || activeData?.days?.[0] || null;
    const dayLabel = currentDayObj?.shortLabel || '현재 일차';
    const nextForceRain = !weatherUiState.forceRain;
    const isScheduleToggle = state.activeTab === 'schedule' && !actionEl.closest('details[data-details-key]');

    if (isScheduleToggle) {
      const toggleBarSelector = isSimpleMode()
        ? '[data-section-key="simple-rain-head"]'
        : '[data-section-key="rainy-mode-bar"]';
      if (nextForceRain) {
        rainModeReturnContext = {
          tab: state.activeTab,
          dayId: state.activeDayId,
          scrollY: typeof window !== 'undefined' ? window.scrollY || window.pageYOffset || 0 : 0,
        };
        pendingScrollAnchorSelector = toggleBarSelector;
        pendingScrollAnchorMaxDelta = 1600;
      } else {
        pendingScrollAnchorMaxDelta = 1600;
        const toggleBarEl = mainEl?.querySelector(toggleBarSelector) || null;
        const toggleRect = toggleBarEl ? toggleBarEl.getBoundingClientRect() : null;
        const vh = typeof window !== 'undefined' ? window.innerHeight || 800 : 800;
        const toggleBarInView = Boolean(toggleRect && toggleRect.top >= 0 && toggleRect.bottom <= vh);
        const visibleSpot = findVisibleTimelineSpotAnchor();
        if (toggleBarInView) {
          pendingScrollAnchorSelector = toggleBarSelector;
        } else if (visibleSpot) {
          pendingScrollAnchorSelector = visibleSpot.selector;
        } else if (
          rainModeReturnContext &&
          rainModeReturnContext.tab === state.activeTab &&
          rainModeReturnContext.dayId === state.activeDayId
        ) {
          pendingDirectScrollRestoreY = rainModeReturnContext.scrollY;
          pendingScrollAnchorSelector = null;
        } else {
          pendingScrollAnchorSelector = toggleBarSelector;
        }
        rainModeReturnContext = null;
        if (actionEl.classList.contains('simple-rain-close-btn')) {
          pendingFocusSelector = `${toggleBarSelector} [data-action="toggle-rain-mode"]`;
        }
      }
    }

    weatherUiState = {
      ...weatherUiState,
      forceRain: nextForceRain,
    };
    const swappedRemain = !weatherUiState.forceRain ? countRainySwappedSpots(state, activeData) : 0;
    render();
    showToast(
      weatherUiState.forceRain
        ? isSimpleMode()
          ? `☔ ${dayLabel} 우천모드 ON · ${dayLabel} 실내 추천을 열었습니다.`
          : `☔ ${dayLabel} 우천 모드를 켰습니다. 공항·숙소·병원을 제외한 각 일정에서 "우천 변경 추천"을 바로 누를 수 있습니다.`
        : swappedRemain > 0
          ? `☀️ ${dayLabel} 우천 모드를 껐습니다. 우천 변경된 ${swappedRemain}곳은 카드나 상단 "우천 취소 · 원복"으로 되돌릴 수 있습니다.`
          : `☀️ ${dayLabel} 우천 모드를 껐습니다.`,
    );
    return;
  }

  if (action === 'add-rainy-reco-spot') {
    const activeData = getActiveTripData();
    const alts = activeData?.decemberWeatherGuide?.indoorAlternatives || [];
    const alt = alts.find((a) => a.id === actionEl.dataset.altId);
    if (!alt) return;
    const targetDayId = state.activeDayId || 'day1';
    const targetDay = activeData?.days?.find((d) => d.id === targetDayId) || activeData?.days?.[0];
    const resolvedDayId = targetDay?.id || targetDayId;
    const dayLabel = targetDay?.shortLabel || '현재 일차';
    const daySpots = targetDay ? getDayAllSpots(targetDay, state) : [];
    const existingSpot = daySpots.find((s) => s && (s.sourceRecoId === alt.id || s.name === alt.name)) || null;
    const skippedSet = new Set(Array.isArray(state?.skippedSpotIds) ? state.skippedSpotIds : []);

    pendingOpenDetailsKeys.add('sched-full-timeline');
    if (existingSpot) {
      if (skippedSet.has(existingSpot.id)) {
        const nextState = toggleSpotSkip(state, existingSpot.id);
        commitState(nextState, `✓ "${alt.name}"을(를) ${dayLabel} 일정에 다시 복구했습니다.`, { undoable: true });
      } else {
        render();
        showToast(`✓ "${alt.name}"은(는) 이미 ${dayLabel} 일정에 있습니다.`);
      }
      document.getElementById(`spot-card-${existingSpot.id}`)?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'center',
      });
      return;
    }

    const beforeIds = new Set((state?.customAddedSpots?.[resolvedDayId] || []).map((s) => s.id));
    const nextState = addCustomAddedSpot(state, resolvedDayId, {
      name: alt.name,
      spotType: 'shopping',
      durationMin: 90,
      mapQuery: alt.mapQuery || alt.name,
      area: alt.area || '',
      tip: alt.tip || '',
      sourceRecoId: alt.id,
      media: alt.media || null,
    });
    commitState(
      nextState,
      `+ "${alt.name}"을(를) ${dayLabel} 일정에 추가했습니다.`,
      { undoable: true },
    );
    const addedSpot = (nextState?.customAddedSpots?.[resolvedDayId] || []).find((s) => s && !beforeIds.has(s.id));
    if (addedSpot?.id) {
      document.getElementById(`spot-card-${addedSpot.id}`)?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'center',
      });
    }
    return;
  }

  if (action === 'apply-spot-rainy-alt') {
    const spotId = actionEl.dataset.spotId || '';
    if (!spotId) return;
    const activeData = getActiveTripData();
    const found = findSpotById(spotId);
    if (!found?.spot) return;
    const res = applyIndoorAlternativeToSpot(state, found.spot, activeData);
    if (!res.applied || !res.alt) {
      showToast('이 일정은 우천 변경 대상이 아닙니다.');
      return;
    }
    pendingOpenDetailsKeys.add('sched-full-timeline');
    commitState(
      res.state,
      `☔ "${res.alt.name}"(으)로 우천 대체 변경했습니다. (언제든 우천 취소 가능)`,
      { undoable: true },
    );
    return;
  }

  if (action === 'apply-indoor-alt') {
    const altId = actionEl.dataset.altId || '';
    const alts = getActiveTripData()?.decemberWeatherGuide?.indoorAlternatives || [];
    const alt = alts.find((item) => item && item.id === altId);
    if (!alt || !alt.spotId) return;
    const nextState = setCustomSpot(state, alt.spotId, {
      name: alt.name,
      area: alt.area || '',
      mapQuery: alt.mapQuery || alt.name,
      tip: alt.tip || '',
      isRainySwap: true,
      rainyAltId: alt.id || '',
    });
    pendingOpenDetailsKeys.add('sched-full-timeline');
    commitState(nextState, `🌧️ 실내 대체 코스 "${alt.name}"을(를) 일정에 적용했습니다.`, { undoable: true });
    return;
  }

  if (action === 'restore-outdoor-spot') {
    const spotId = actionEl.dataset.spotId || '';
    if (!spotId) return;
    const nextState = clearCustomSpot(state, spotId);
    commitState(nextState, '↺ 우천 변경을 취소하고 원래 일정으로 복원했습니다.', { undoable: true });
    return;
  }

  if (action === 'apply-all-indoor-alts') {
    const res = applyAllIndoorAlternatives(state, getActiveTripData());
    if (res.appliedCount > 0) {
      pendingOpenDetailsKeys.add('sched-full-timeline');
      commitState(res.state, `☔ 야외 스팟 ${res.appliedCount}곳을 인근 실내 대안으로 전환했습니다.`, { undoable: true });
    } else {
      showToast('이미 전환 가능한 실내 대안이 모두 적용되어 있습니다.');
    }
    return;
  }

  if (action === 'restore-all-outdoor-spots') {
    const res = restoreOutdoorSpotsFromIndoor(state, getActiveTripData());
    if (res.restoredCount > 0) {
      commitState(res.state, `↺ 우천 변경 ${res.restoredCount}곳을 모두 원래 일정으로 복원했습니다.`, { undoable: true });
    }
    return;
  }

  if (action === 'open-locker-memos') {
    pendingOpenDetailsKeys.add('cl-locker');
    if (state.activeTab !== 'checklist') {
      if (typeof window !== 'undefined' && state.activeTab) {
        tabScrollPositions[state.activeTab] = getEffectiveWindowScrollY();
      }
      skipNextScrollRestore = true;
      state = setActiveTab(state, 'checklist');
      profileStore.saveActiveState(state);
      render();
    }
    const section = document.getElementById('locker-memos-section');
    if (section) {
      if ('open' in section) section.open = true;
      scrollElementIntoViewSafe(section, { block: 'start' });
    }
    return;
  }

  if (action === 'toggle-locker-pin') {
    const lockerId = actionEl.dataset.lockerId || '';
    if (!lockerId) return;
    if (revealedLockerPins.has(lockerId)) {
      revealedLockerPins.delete(lockerId);
    } else {
      revealedLockerPins.add(lockerId);
    }
    render();
    return;
  }

  if (action === 'copy-locker-memo') {
    const lockerId = actionEl.dataset.lockerId || '';
    const item = (state?.lockerMemos || []).find((m) => m && m.id === lockerId);
    if (!item) return;
    const copyStr = [
      `위치: ${item.location || '-'}`,
      item.number ? `번호: #${item.number}` : '',
      item.pin ? `PIN: ${item.pin}` : '',
      item.memo ? `메모: ${item.memo}` : '',
    ]
      .filter(Boolean)
      .join(' / ');
    copyWithFeedback(copyStr, '코인라커 정보를 복사했습니다!', '아래 코인라커 정보를 복사해 공유하세요.');
    return;
  }

  if (action === 'remove-locker-memo') {
    const lockerId = actionEl.dataset.lockerId || '';
    revealedLockerPins.delete(lockerId);
    commitState(removeLockerMemo(state, lockerId), '코인라커 메모를 삭제했습니다.');
    return;
  }

  if (action === 'add-shopping-preset') {
    const presetId = actionEl.dataset.presetId || '';
    const preset = (TRIP_DATA.shoppingPresets || []).find((p) => p && p.id === presetId);
    if (!preset) return;
    commitState(
      addShoppingItem(state, {
        store: preset.store,
        name: preset.name,
        unitJpy: preset.unitJpy,
        qty: preset.qty,
        taxRate: preset.taxRate,
        memo: preset.memo || '',
      }),
      `🛒 ${preset.store} · ${preset.name}을(를) 쇼핑 목록에 담았습니다.`,
    );
    return;
  }

  if (action === 'toggle-shopping-item') {
    const shoppingId = actionEl.dataset.shoppingId || '';
    commitState(toggleShoppingItemPurchased(state, shoppingId), '쇼핑 구매 상태를 업데이트했습니다.');
    return;
  }

  if (action === 'select-checklist-shop-store') {
    const nextStore = actionEl.dataset.store || '';
    if (!CHECKLIST_SHOPPING_STORES.includes(nextStore)) return;
    activeChecklistShopStore = nextStore;
    render();
    return;
  }

  if (action === 'add-checklist-shopping-preset') {
    const presetId = actionEl.dataset.presetId || '';
    const preset = CHECKLIST_SHOPPING_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    commitState(
      addShoppingItem(state, {
        store: preset.store,
        name: preset.name,
        unitJpy: preset.unitJpy,
        qty: preset.qty,
        taxRate: preset.taxRate,
        memo: preset.memo || '',
      }),
      `🛍️ ${preset.store} · ${preset.name} (${formatJpy(preset.unitJpy * preset.qty)})을(를) 쇼핑 리스트에 담았습니다.`,
    );
    return;
  }

  if (action === 'toggle-checklist-shopping-purchase') {
    const shoppingId = actionEl.dataset.shoppingId || '';
    const res = toggleShoppingItemPurchaseAndBudgetSync(state, shoppingId, {
      autoSyncExpense: true,
      dayId: state?.activeDayId || 'day1',
    });
    if (!res.item) return;
    if (res.purchased && res.expenseSynced) {
      triggerUiFeedback('expense', { label: '💳 지출 반영!' });
      commitState(
        res.state,
        `✅ ${res.item.name} 구매 완료 · 예산 탭 지출(${formatJpy(res.expenseAmountJpy)})에 자동 반영했습니다.`,
        { undoable: true },
      );
    } else if (res.purchased) {
      commitState(res.state, `✅ ${res.item.name} 구매 완료로 표시했습니다.`);
    } else if (res.expenseRemoved) {
      commitState(
        res.state,
        `↺ ${res.item.name} 구매 체크 해제 · 연동된 예산 지출(${formatJpy(res.expenseAmountJpy)})도 함께 취소했습니다.`,
      );
    } else {
      commitState(res.state, `↺ ${res.item.name} 구매 체크를 해제했습니다.`);
    }
    return;
  }

  if (action === 'remove-shopping-item') {
    const shoppingId = actionEl.dataset.shoppingId || '';
    commitState(removeShoppingItem(state, shoppingId), '쇼핑 품목을 삭제했습니다.');
    return;
  }

  if (action === 'add-shopping-store-expense') {
    const storeName = actionEl.dataset.store || '';
    const summary = computeShoppingTaxFreeSummary(state?.shoppingItems, state?.settings?.exchangeRate);
    const storeEntry = summary.stores.find((s) => s.store === storeName);
    if (!storeEntry || storeEntry.totalTaxIncludedJpy <= 0) return;
    const amountToAdd = storeEntry.taxFree.isEligible ? storeEntry.taxFree.payableJpy : storeEntry.totalTaxIncludedJpy;
    commitState(
      addExtraExpense(state, {
        dayId: state.activeDayId || 'day1',
        category: '쇼핑·선물·면세',
        label: `${storeName} 쇼핑 합계`,
        amountJpy: amountToAdd,
      }),
      `💴 ${storeName} 합계 ${formatJpy(amountToAdd)}을(를) 지출 내역에 반영했습니다.`,
    );
    return;
  }

  if (action === 'open-photo-gallery') {
    const gallery = collectPagePhotoGalleryItems(actionEl);
    if (!gallery.items || gallery.items.length === 0) return;
    if (!imageViewerSlot) captureOverlayOpener('image-viewer', actionEl);
    imageViewerSlot = 'gallery';
    imageViewerAttachmentId = null;
    imageViewerGalleryItems = gallery.items;
    imageViewerGalleryIndex = gallery.activeIndex;
    imageViewerZoomed = false;
    renderImageViewerModal();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'open-image-viewer') {
    const slot = actionEl.dataset.slot;
    if (!ALL_LOCAL_BLOB_SLOTS.includes(slot)) return;
    if (!imageViewerSlot) captureOverlayOpener('image-viewer', actionEl);
    imageViewerSlot = slot;
    imageViewerAttachmentId = actionEl.dataset.attachmentId || null;
    imageViewerGalleryItems = [];
    imageViewerGalleryIndex = 0;
    imageViewerZoomed = false;
    renderImageViewerModal();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'close-image-viewer') {
    closeImageViewerModal();
    return;
  }

  if (action === 'select-gallery-photo') {
    if (imageViewerSlot !== 'gallery') return;
    const total = Array.isArray(imageViewerGalleryItems) ? imageViewerGalleryItems.length : 0;
    if (total === 0) return;
    const rawIdx = Number(actionEl.dataset.galleryIndex);
    if (!Number.isFinite(rawIdx)) return;
    imageViewerGalleryIndex = Math.max(0, Math.min(total - 1, Math.floor(rawIdx)));
    imageViewerZoomed = false;
    renderImageViewerModal();
    return;
  }

  if (action === 'step-image-viewer') {
    stepActiveImageViewer(Number(actionEl.dataset.step || 1));
    return;
  }

  if (action === 'toggle-image-zoom') {
    if (!imageViewerSlot) return;
    imageViewerZoomed = !imageViewerZoomed;
    renderImageViewerModal();
    return;
  }

  if (action === 'run-booking-ocr') {
    const slot = actionEl.dataset.slot;
    const attachmentId = actionEl.dataset.attachmentId || null;
    if (ATTACHMENT_SLOTS.includes(slot)) {
      runBookingImageOcr(slot, attachmentId);
    }
    return;
  }

  if (action === 'run-all-flight-ocr') {
    const ids = getFlightAttachments(state).map((it) => it.id);
    if (ids.length === 0) {
      showToast('먼저 항공권 이미지를 추가해 주세요.');
      return;
    }
    runBookingImageOcr('flight', ids);
    return;
  }

  if (action === 'add-wizard-passenger-row') {
    flushVisibleBookingFormDrafts();
    wizardPassengerExtraRows = Math.min(9, wizardPassengerExtraRows + 1);
    render();
    return;
  }

  if (action === 'remove-flight-ticket') {
    const ticketId = actionEl.dataset.ticketId || '';
    if (!ticketId) return;
    commitState(removeFlightTicket(state, ticketId), '동행인 항공권 정보를 삭제했습니다.');
    return;
  }

  if (action === 'remove-booking-attachment') {
    const slot = actionEl.dataset.slot;
    if (!ATTACHMENT_SLOTS.includes(slot)) return;
    const activeProfileId = profileState?.activeProfileId || DEFAULT_PROFILE_ID;
    const attachmentId = actionEl.dataset.attachmentId || '';
    if (slot === 'flight' && attachmentId) {
      clearFlightAttachmentPreviewMemory(attachmentId);
      attachmentStore.remove(activeProfileId, toFlightStorageSlot(attachmentId)).catch(() => {});
      const nextState = removeFlightAttachmentMeta(state, attachmentId);
      const remaining = getFlightAttachments(nextState);
      if (remaining.length === 0) {
        clearAttachmentPreviewMemory('flight');
        attachmentStore.remove(activeProfileId, 'flight').catch(() => {});
      }
      let closedViewer = false;
      if (imageViewerSlot === 'flight' && imageViewerAttachmentId === attachmentId) {
        imageViewerAttachmentId = remaining[0]?.id || null;
        if (!imageViewerAttachmentId) {
          imageViewerSlot = null;
          imageViewerZoomed = false;
          renderImageViewerModal();
          closedViewer = true;
        }
      }
      commitState(nextState, '선택한 항공권 이미지를 삭제했습니다.');
      syncOverlayHistoryGuard();
      if (closedViewer) {
        restoreOverlayFocus('image-viewer');
      }
      return;
    }
    clearAttachmentPreviewMemory(slot);
    if (slot === 'flight') {
      const list = getFlightAttachments(state);
      for (const it of list) {
        attachmentStore.remove(activeProfileId, toFlightStorageSlot(it.id)).catch(() => {});
      }
    }
    let closedViewer = false;
    if (imageViewerSlot === slot) {
      imageViewerSlot = null;
      imageViewerAttachmentId = null;
      imageViewerZoomed = false;
      renderImageViewerModal();
      closedViewer = true;
    }
    attachmentStore.remove(activeProfileId, slot).catch(() => {});
    commitState(clearBookingAttachmentMeta(state, slot), '첨부한 예약 이미지를 삭제했습니다.');
    syncOverlayHistoryGuard();
    if (closedViewer) {
      restoreOverlayFocus('image-viewer');
    }
    return;
  }

  if (action === 'apply-ocr-parsed') {
    const slot = actionEl.dataset.slot;
    if (!ATTACHMENT_SLOTS.includes(slot)) return;
    const parsed = ocrUiState[slot]?.parsed;
    if (!parsed || !Array.isArray(parsed.matchedFields) || parsed.matchedFields.length === 0) {
      showToast('적용할 예약 항목이 아직 없습니다. 먼저 자동 인식이나 텍스트 붙여넣기로 항목을 추출해 주세요.');
      return;
    }
    if (slot === 'flight') {
      showSecretEditForm = true;
      if (state.activeTab === 'schedule' || actionEl.closest('[data-section-key="flight-start-wizard"]')) {
        keepFlightWizardOpen = true;
      }
      const nextState = applyParsedFlightBooking(state, parsed);
      clearBookingFormDrafts([
        'wizard-flight-setup',
        'flight-booking-edit',
        'booking-secrets',
        'paste-booking-parse:flight',
      ]);
      ocrUiState.flight = {
        status: 'done',
        progress: 100,
        message: '✓ 추출된 항공 예약정보·기간·결제 금액을 적용했습니다.',
        parsed: null,
        rawText: '',
      };
      commitState(nextState, '항공 예약정보를 자동 입력하고 기간을 연동했습니다.');
    } else if (slot === 'accommodation') {
      const nextState = applyParsedAccommodationBooking(state, parsed);
      clearBookingFormDrafts(['accommodation', 'paste-booking-parse:accommodation']);
      const hasCost = Number(parsed?.nightlyCost || parsed?.totalCost || 0) > 0;
      ocrUiState.accommodation = {
        status: 'done',
        progress: 100,
        message: hasCost
          ? '✓ 추출된 숙소 예약정보와 1박 비용을 자동 입력해 일정·예산에 반영했습니다.'
          : '✓ 추출된 숙소 예약정보를 적용해 일정·동선에 반영했습니다.',
        parsed: null,
        rawText: '',
      };
      commitState(
        nextState,
        hasCost
          ? '숙소 정보와 1박 비용을 자동 입력해 일정·예산에 반영했습니다.'
          : '숙소 정보를 자동 입력해 일정·동선에 연동했습니다.',
      );
    } else {
      const nextState = applyParsedClinicBooking(state, parsed);
      clearBookingFormDrafts(['clinic-booking', 'paste-booking-parse:clinic']);
      ocrUiState.clinic = {
        status: 'done',
        progress: 100,
        message: '✓ 추출된 병원 예약정보를 적용해 일정·동선에 반영했습니다.',
        parsed: null,
        rawText: '',
      };
      commitState(nextState, '병원 예약정보를 자동 입력해 일정·동선에 연동했습니다.');
    }
    return;
  }

  if (action === 'dismiss-ocr-preview') {
    const slot = actionEl.dataset.slot;
    if (ATTACHMENT_SLOTS.includes(slot)) {
      ocrUiState[slot] = { status: 'idle', progress: 0, message: '', parsed: null, rawText: '' };
      render();
    }
    return;
  }

  if (action === 'open-basic-info-sheet') {
    if (!basicInfoSheetOpen) captureOverlayOpener('basic-info', actionEl);
    basicInfoSheetOpen = true;
    renderBasicInfoSheet();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'close-basic-info-sheet') {
    basicInfoSheetOpen = false;
    renderBasicInfoSheet();
    syncOverlayHistoryGuard();
    restoreOverlayFocus('basic-info');
    return;
  }

  if (action === 'open-menu-scan-sheet') {
    if (!menuScanSheetOpen) captureOverlayOpener('menu-scan', actionEl);
    menuScanSheetOpen = true;
    menuScanUiState.dayIdDraft = menuScanUiState.dayIdDraft || state?.activeDayId || 'day1';
    renderMenuScanSheet({ force: true });
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'close-menu-scan-sheet') {
    menuScanSheetOpen = false;
    renderMenuScanSheet();
    syncOverlayHistoryGuard();
    restoreOverlayFocus('menu-scan');
    return;
  }

  if (action === 'open-summary-card-sheet') {
    if (!summaryCardSheetOpen) captureOverlayOpener('summary-card', actionEl);
    summaryCardSheetOpen = true;
    renderSummaryCardSheet();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'close-summary-card-sheet') {
    summaryCardSheetOpen = false;
    renderSummaryCardSheet();
    syncOverlayHistoryGuard();
    restoreOverlayFocus('summary-card');
    return;
  }

  if (action === 'open-command-palette') {
    if (!commandPaletteOpen) captureOverlayOpener('command-palette', actionEl);
    commandPaletteOpen = true;
    renderCommandPaletteModal();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'close-command-palette') {
    commandPaletteOpen = false;
    commandPaletteState.quickExpenseOpen = false;
    renderCommandPaletteModal();
    syncOverlayHistoryGuard();
    restoreOverlayFocus('command-palette');
    return;
  }

  if (action === 'clear-command-palette-query') {
    commandPaletteState.query = '';
    if (commandPaletteInputEl) {
      commandPaletteInputEl.value = '';
      commandPaletteInputEl.focus();
    }
    updateCommandPaletteBody();
    return;
  }

  if (action === 'palette-exec-action') {
    const cmd = actionEl.dataset.cmd || '';
    if (cmd === 'quick-expense') {
      commandPaletteState.quickExpenseOpen = !commandPaletteState.quickExpenseOpen;
      updateCommandPaletteBody();
      if (commandPaletteState.quickExpenseOpen) {
        const amtInput = document.getElementById('palette-expense-amount-input');
        amtInput?.focus?.();
      }
      return;
    }

    commandPaletteOpen = false;
    commandPaletteState.quickExpenseOpen = false;
    renderCommandPaletteModal();
    syncOverlayHistoryGuard();

    if (cmd === 'shift-30') {
      const targetDayId = state.activeDayId || getActiveTripData()?.days?.[0]?.id || 'day1';
      const next = shiftDayTimeOffset(state, targetDayId, 30);
      const offset = next.dayTimeOffsets?.[targetDayId] || 0;
      commitState(next, `⏰ 남은 일정 시각을 +${offset}분(30분 미루기)으로 조정했습니다.`);
      restoreOverlayFocus('command-palette');
      return;
    }
    if (cmd === 'toggle-rain') {
      weatherUiState = { ...weatherUiState, forceRain: !weatherUiState.forceRain };
      render();
      showToast(weatherUiState.forceRain ? '☔ 우천모드를 켰습니다. 실내 대안을 확인하세요.' : '☀️ 우천모드를 껐습니다.');
      restoreOverlayFocus('command-palette');
      return;
    }
    if (cmd === 'toggle-focus') {
      saveFieldFocusMode(!fieldFocusMode);
      render();
      showToast(fieldFocusMode ? '☀️ 현장 집중 보기를 켰습니다.' : '일정 기본 화면으로 돌아왔습니다.');
      restoreOverlayFocus('command-palette');
      return;
    }
    if (cmd === 'open-yen-helper') {
      const triggerEl = document.getElementById('quick-cmd-trigger-btn') || actionEl;
      captureOverlayOpener('yen-helper', triggerEl);
      yenHelperUiState.dayId = yenHelperUiState.dayId || state?.activeDayId || 'day1';
      yenHelperSheetOpen = true;
      renderYenHelperSheet();
      syncOverlayHistoryGuard();
      return;
    }
    if (cmd === 'open-taxi-hotel') {
      const triggerEl = document.getElementById('quick-cmd-trigger-btn') || actionEl;
      stopAllSpeech();
      captureOverlayOpener('phrase', triggerEl);
      phraseOverlayPresentMode = true;
      activePhraseId = null;
      activeCustomOverlay = buildSafeTaxiHotelOverlayPayload(getActiveTripData(), state);
      renderPhraseOverlay();
      syncOverlayHistoryGuard();
      return;
    }
    return;
  }

  if (action === 'palette-pick-spot') {
    const { dayId, spotId } = actionEl.dataset;
    commandPaletteOpen = false;
    commandPaletteState.quickExpenseOpen = false;
    renderCommandPaletteModal();
    if (dayId && spotId) {
      if (state.completedSpotIds.includes(spotId) || state.skippedSpotIds.includes(spotId)) {
        expandedPastDays.add(dayId);
      }
      pendingOpenDetailsKeys.add('sched-full-timeline');
      openSpotDetails.add(spotId);
      collapsedSpotDetails.delete(spotId);
      skipNextScrollRestore = true;
      syncOverlayHistoryGuard();
      syncHashToTab('schedule', dayId);
      commitState(setActiveDay(setActiveTab(state, 'schedule'), dayId), '', { skipSyncPush: true });
      const target = document.getElementById(`spot-card-${spotId}`);
      if (target) {
        scrollElementIntoViewSafe(target, { block: 'start' });
        highlightJumpNowTarget(target);
      }
    } else {
      syncOverlayHistoryGuard();
    }
    return;
  }

  if (action === 'palette-open-spot-sheet') {
    const { spotId } = actionEl.dataset;
    commandPaletteOpen = false;
    commandPaletteState.quickExpenseOpen = false;
    renderCommandPaletteModal();
    syncOverlayHistoryGuard();
    if (spotId) {
      openPlanBSheetForSpot(spotId, document.getElementById('quick-cmd-trigger-btn'));
    }
    return;
  }

  if (action === 'palette-add-food') {
    const itemId = actionEl.dataset.itemId || '';
    const zone = actionEl.dataset.zone || '';
    const activeData = getActiveTripData();
    const item =
      Object.values(activeData?.nearbyFoodPool || {})
        .flat()
        .find((e) => e && e.id === itemId) ||
      Object.values(activeData?.nearbyExtraFoodPool || {})
        .flat()
        .find((e) => e && e.id === itemId);
    commandPaletteOpen = false;
    commandPaletteState.quickExpenseOpen = false;
    renderCommandPaletteModal();
    syncOverlayHistoryGuard();
    if (item) {
      const targetDayId = state.activeDayId || 'day1';
      const nextState = addCustomAddedSpot(state, targetDayId, {
        name: item.name,
        spotType: item.foodCategory === 'cafe' ? 'cafe' : 'restaurant',
        durationMin: Number(item.durationMin) || 60,
        estimatedJpy: Number(item.estimatedJpy) || 0,
        mapQuery: item.mapQuery || item.name,
        area: item.area || '',
        zone: item.zone || zone,
        signature: item.signature || item.highlight || '',
        sourceRecoId: item.id,
      });
      pendingOpenDetailsKeys.add('sched-full-timeline');
      commitState(nextState, `➕ '${item.name}'을(를) 일정에 추가했습니다.`, { undoable: true });
    }
    return;
  }

  if (action === 'palette-pick-phrase') {
    const phraseId = actionEl.dataset.phraseId || '';
    commandPaletteOpen = false;
    commandPaletteState.quickExpenseOpen = false;
    renderCommandPaletteModal();
    if (phraseId) {
      stopAllSpeech();
      captureOverlayOpener('phrase', document.getElementById('quick-cmd-trigger-btn') || actionEl);
      activeCustomOverlay = null;
      activePhraseId = phraseId;
      phraseOverlayPresentMode = true;
      renderPhraseOverlay();
    }
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'open-yen-helper-sheet') {
    if (!yenHelperSheetOpen) captureOverlayOpener('yen-helper', actionEl);
    yenHelperUiState.dayId = yenHelperUiState.dayId || state?.activeDayId || 'day1';
    yenHelperSheetOpen = true;
    renderYenHelperSheet();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'close-yen-helper-sheet') {
    yenHelperSheetOpen = false;
    renderYenHelperSheet();
    syncOverlayHistoryGuard();
    restoreOverlayFocus('yen-helper');
    return;
  }

  if (action === 'toggle-food-compare-item') {
    const payload = {
      id: actionEl.dataset.itemId || '',
      name: actionEl.dataset.itemName || '',
      area: actionEl.dataset.itemArea || '',
      zone: actionEl.dataset.itemZone || '',
      signature: actionEl.dataset.itemSignature || '',
      estimatedJpy: Number(actionEl.dataset.itemJpy || 0),
      durationMin: Number(actionEl.dataset.itemMin || 60),
      closeTime: actionEl.dataset.itemClose || '',
      openHours: actionEl.dataset.itemOpen || '',
      walkHint: actionEl.dataset.itemWalk || '',
      distanceLabel: actionEl.dataset.itemDistLabel || '',
      distanceMeters: actionEl.dataset.itemDistMeters || null,
      tip: actionEl.dataset.itemTip || '',
      peakNote: actionEl.dataset.itemPeak || '',
      holidayNote: actionEl.dataset.itemHoliday || '',
      mapQuery: actionEl.dataset.itemQuery || actionEl.dataset.itemName || '',
      sourceType: actionEl.dataset.compareSource === 'planb' ? 'planb' : 'nearby',
      sourceSpotId: actionEl.dataset.sourceSpotId || '',
      planBId: actionEl.dataset.planbId || '',
    };
    const res = toggleFoodCompareItem(foodCompareItems, payload);
    if (res.limitReached) {
      showToast(`비교함은 최대 ${MAX_COMPARE_FOODS}곳까지 담을 수 있습니다.`);
      return;
    }
    foodCompareItems = res.items;
    if (planBSheetSpotId) {
      renderPlanBSheet();
    }
    render();
    showToast(
      res.action === 'added'
        ? `⚖️ '${payload.name}' 비교함에 담았습니다 (${foodCompareItems.length}/${MAX_COMPARE_FOODS}).`
        : `'${payload.name}'을(를) 비교함에서 뺐습니다.`,
    );
    return;
  }

  if (action === 'remove-food-compare-item') {
    const itemId = actionEl.dataset.itemId || '';
    foodCompareItems = foodCompareItems.filter((it) => it.id !== itemId);
    if (foodCompareItems.length === 0 && foodCompareSheetOpen) {
      foodCompareSheetOpen = false;
      renderFoodCompareSheet();
      syncOverlayHistoryGuard();
      restoreOverlayFocus('food-compare');
    } else if (foodCompareSheetOpen) {
      renderFoodCompareSheet();
    }
    if (planBSheetSpotId) {
      renderPlanBSheet();
    }
    render();
    return;
  }

  if (action === 'clear-food-compare') {
    foodCompareItems = [];
    if (foodCompareSheetOpen) {
      foodCompareSheetOpen = false;
      renderFoodCompareSheet();
      syncOverlayHistoryGuard();
      restoreOverlayFocus('food-compare');
    }
    if (planBSheetSpotId) {
      renderPlanBSheet();
    }
    render();
    showToast('비교함을 비웠습니다.');
    return;
  }

  if (action === 'open-food-compare-sheet') {
    if (!foodCompareSheetOpen) captureOverlayOpener('food-compare', actionEl);
    foodCompareSheetOpen = true;
    renderFoodCompareSheet();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'close-food-compare-sheet') {
    foodCompareSheetOpen = false;
    renderFoodCompareSheet();
    syncOverlayHistoryGuard();
    restoreOverlayFocus('food-compare');
    return;
  }

  if (action === 'confirm-compare-food-item') {
    const itemId = actionEl.dataset.itemId || '';
    const target = foodCompareItems.find((it) => it.id === itemId);
    if (!target) return;
    foodCompareSheetOpen = false;
    renderFoodCompareSheet();
    syncOverlayHistoryGuard();

    if (target.sourceType === 'planb' && target.sourceSpotId && target.planBId) {
      planBSheetSpotId = null;
      renderPlanBSheet();
      commitState(
        selectPlanB(state, target.sourceSpotId, target.planBId),
        `✓ '${target.name}'(으)로 일정을 확정했습니다!`,
        { undoable: true },
      );
      restoreOverlayFocus('food-compare');
      return;
    }

    const activeData = getActiveTripData();
    const targetDayId = state?.activeDayId || activeData?.days?.[0]?.id || 'day1';
    const nextState = addCustomAddedSpot(state, targetDayId, {
      name: target.name,
      spotType: 'restaurant',
      durationMin: target.durationMin || 60,
      estimatedJpy: target.estimatedJpy || 0,
      mapQuery: target.mapQuery || target.name,
      area: target.area || '',
      zone: target.zone || '',
      signature: target.signature || '',
      tip: target.tip || '',
      sourceRecoId: target.id,
    });
    foodCompareItems = foodCompareItems.filter((it) => it.id !== target.id);
    commitState(
      nextState,
      `✓ '${target.name}'을(를) 오늘 일정에 확정 추가했습니다!`,
      { undoable: true },
    );
    restoreOverlayFocus('food-compare');
    return;
  }

  if (action === 'preview-reorder-preset') {
    const dayId = actionEl.dataset.dayId || state?.activeDayId || 'day1';
    const presetId = actionEl.dataset.presetId || 'min-walk';
    if (activeReorderPreview && activeReorderPreview.dayId === dayId && activeReorderPreview.presetId === presetId) {
      activeReorderPreview = null;
    } else {
      activeReorderPreview = { dayId, presetId };
    }
    render();
    return;
  }

  if (action === 'cancel-reorder-preset') {
    activeReorderPreview = null;
    render();
    return;
  }

  if (action === 'apply-reorder-preset') {
    const dayId = actionEl.dataset.dayId || state?.activeDayId || 'day1';
    const presetId = actionEl.dataset.presetId || activeReorderPreview?.presetId || 'min-walk';
    const activeData = getActiveTripData();
    const targetDay = activeData?.days?.find((d) => d.id === dayId);
    if (!targetDay) return;
    const preview = buildScheduleReorderPreview(targetDay, state, activeData, presetId);
    if (!preview.canApply) {
      activeReorderPreview = null;
      render();
      showToast('현재 순서가 이미 선택한 기준에 최적화되어 있습니다.');
      return;
    }
    lastReorderUndo = {
      dayId,
      presetLabel: preview.presetLabel,
      prevOrderIds: preview.prevOrderIds,
    };
    activeReorderPreview = null;
    const nextState = reorderDaySpots(state, dayId, preview.nextOrderIds, getDayAllSpots(targetDay, state));
    const deltaMsg =
      preview.deltaMin < 0
        ? ` (이동 ${Math.abs(preview.deltaMin)}분 단축)`
        : preview.deltaMin > 0
          ? ` (+${preview.deltaMin}분 이동)`
          : '';
    commitState(nextState, `✓ ${preview.presetLabel} 적용 완료${deltaMsg}`, { undoable: true });
    return;
  }

  if (action === 'undo-reorder-preset') {
    const dayId = actionEl.dataset.dayId || lastReorderUndo?.dayId;
    if (!lastReorderUndo || !dayId || lastReorderUndo.dayId !== dayId) return;
    const activeData = getActiveTripData();
    const targetDay = activeData?.days?.find((d) => d.id === dayId);
    if (!targetDay) return;
    const prevOrderIds = [...lastReorderUndo.prevOrderIds];
    lastReorderUndo = null;
    const nextState = reorderDaySpots(state, dayId, prevOrderIds, getDayAllSpots(targetDay, state));
    commitState(nextState, '↺ 방금 적용한 일정 재정렬을 즉시 원복했습니다.');
    return;
  }

  if (action === 'add-yen-helper-quick') {
    const delta = Math.round(Number(actionEl.dataset.delta || 0));
    const current = Math.max(0, Math.round(Number(String(yenHelperUiState.targetJpy || '').replace(/[^\d]/g, '')) || 0));
    const nextAmt = Math.min(10000000, current + delta);
    yenHelperUiState.targetJpy = String(nextAmt);
    yenHelperUiState.paidOverrideJpy = null;
    const inputEl = document.getElementById('yen-helper-target-input');
    if (inputEl) inputEl.value = yenHelperUiState.targetJpy;
    updateYenHelperPlanRegion();
    return;
  }

  if (action === 'clear-yen-helper-target') {
    yenHelperUiState.targetJpy = '';
    yenHelperUiState.paidOverrideJpy = null;
    const inputEl = document.getElementById('yen-helper-target-input');
    if (inputEl) {
      inputEl.value = '';
      inputEl.focus();
    }
    updateYenHelperPlanRegion();
    return;
  }

  if (action === 'select-yen-helper-tender') {
    const amt = Math.round(Number(actionEl.dataset.tenderJpy || 0));
    yenHelperUiState.paidOverrideJpy = Number.isFinite(amt) && amt > 0 ? amt : null;
    updateYenHelperPlanRegion();
    return;
  }

  if (action === 'adjust-yen-wallet-denom') {
    const denom = Number(actionEl.dataset.denom || 0);
    const delta = Number(actionEl.dataset.delta || 0);
    if (!YEN_DENOM_LIST.includes(denom)) return;
    const detailsEl = actionEl.closest('.yen-wallet-details');
    yenHelperUiState.walletOpen = Boolean(detailsEl?.open ?? true);
    const cur = Math.max(0, Math.round(Number(state?.yenWallet?.[denom] || 0)));
    const nextVal = Math.max(0, Math.min(999, cur + delta));
    yenHelperUiState.paidOverrideJpy = null;
    commitState(saveYenWalletHoldings(state, { [denom]: nextVal }));
    return;
  }

  if (action === 'fill-yen-wallet-starter') {
    yenHelperUiState.walletOpen = true;
    yenHelperUiState.paidOverrideJpy = null;
    commitState(
      saveYenWalletHoldings(state, {
        10000: 1,
        5000: 1,
        1000: 4,
        500: 2,
        100: 6,
        50: 2,
        10: 8,
        5: 2,
        1: 7,
      }),
      '💵 기본 엔화 지폐·동전 구성을 채웠습니다.',
    );
    return;
  }

  if (action === 'clear-yen-wallet') {
    yenHelperUiState.walletOpen = true;
    yenHelperUiState.paidOverrideJpy = null;
    commitState(
      saveYenWalletHoldings(state, { 10000: 0, 5000: 0, 1000: 0, 500: 0, 100: 0, 50: 0, 10: 0, 5: 0, 1: 0 }),
      '↺ 내 현금 지갑 보유량을 비웠습니다.',
    );
    return;
  }

  if (action === 'register-yen-helper-expense') {
    const rawAmt = Math.round(Number(String(yenHelperUiState.targetJpy || '').replace(/[^\d]/g, '')));
    if (!Number.isFinite(rawAmt) || rawAmt < 1) {
      showToast('결제할 엔화 금액을 1엔 이상 입력해 주세요.');
      return;
    }
    const cleanLabel = String(yenHelperUiState.label || '').trim() || '엔화 현금 결제';
    const dayId = yenHelperUiState.dayId || state?.activeDayId || 'day1';
    const category = yenHelperUiState.category || '식비·편의점·간식';
    const payer = String(yenHelperUiState.payer || '').trim();
    const plan = buildYenPaymentHelperPlan({
      targetJpy: rawAmt,
      holdings: state?.yenWallet,
      paidOverrideJpy: yenHelperUiState.paidOverrideJpy,
    });
    let nextState = addExtraExpense(state, {
      label: cleanLabel,
      amountJpy: rawAmt,
      dayId,
      category,
      payer,
    });
    if (plan.ok && plan.mode === 'wallet' && plan.afterWallet) {
      nextState = commitYenPaymentPlan(nextState, plan);
    }
    yenHelperSheetOpen = false;
    renderYenHelperSheet();
    syncOverlayHistoryGuard();
    triggerUiFeedback('expense', { label: '🪙 지출 등록!' });
    commitState(
      setActiveTab(nextState, 'budget'),
      `🪙 ${cleanLabel} ${formatJpy(rawAmt)}을(를) 지출에 등록했습니다.`,
      { undoable: true },
    );
    restoreOverlayFocus('yen-helper');
    return;
  }

  if (action === 'open-taxfree-calc-sheet') {
    if (!taxFreeCalcSheetOpen) captureOverlayOpener('taxfree-calc', actionEl);
    taxFreeCalcSheetOpen = true;
    renderTaxFreeCalcSheet();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'close-taxfree-calc-sheet') {
    taxFreeCalcSheetOpen = false;
    renderTaxFreeCalcSheet();
    syncOverlayHistoryGuard();
    restoreOverlayFocus('taxfree-calc');
    return;
  }

  if (action === 'open-amenity-finder-sheet') {
    if (!amenityFinderSheetOpen) captureOverlayOpener('amenity-finder', actionEl);
    amenityFinderSheetOpen = true;
    renderAmenityFinderSheet();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'close-amenity-finder-sheet') {
    amenityFinderSheetOpen = false;
    renderAmenityFinderSheet();
    syncOverlayHistoryGuard();
    restoreOverlayFocus('amenity-finder');
    return;
  }

  if (action === 'select-amenity-anchor') {
    amenityFinderSelectedAnchorId = actionEl.dataset.anchorId || '';
    renderAmenityFinderSheet();
    return;
  }

  if (action === 'open-photo-diary-sheet') {
    if (!photoDiarySheetOpen) captureOverlayOpener('photo-diary', actionEl);
    photoDiarySheetOpen = true;
    renderPhotoDiarySheet();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'close-photo-diary-sheet') {
    photoDiarySheetOpen = false;
    renderPhotoDiarySheet();
    syncOverlayHistoryGuard();
    restoreOverlayFocus('photo-diary');
    return;
  }

  if (action === 'set-photo-diary-day') {
    photoDiaryDayFilter = actionEl.dataset.dayId || 'all';
    renderPhotoDiarySheet();
    return;
  }

  if (action === 'pick-spot-diary-photo') {
    const spotId = actionEl.dataset.spotId || '';
    if (!spotId) return;
    const scopeRoot = actionEl.closest?.('.photo-diary-card, .spot-review-box') || document;
    const fileInput =
      scopeRoot.querySelector(`input[data-spot-diary-photo-input="${escapeSelectorValue(spotId)}"]`) ||
      document.querySelector(`input[data-spot-diary-photo-input="${escapeSelectorValue(spotId)}"]`);
    fileInput?.click();
    return;
  }

  if (action === 'clear-spot-diary-photo') {
    const spotId = actionEl.dataset.spotId || '';
    if (!spotId) return;
    const activeProfileId = profileState?.activeProfileId || DEFAULT_PROFILE_ID;
    attachmentStore.remove(activeProfileId, toFoodStampStorageSlot(spotId)).catch(() => {});
    setFoodStampPreviewBlob(spotId, null);
    commitState(clearFoodStampPhotoMeta(state, spotId), '현장 사진을 삭제했습니다.');
    return;
  }

  if (action === 'open-locker-memos-from-amenity') {
    amenityFinderSheetOpen = false;
    renderAmenityFinderSheet();
    syncOverlayHistoryGuard();
    pendingScrollAnchorSelector = '#locker-memos-section';
    commitState(setActiveTab(state, 'checklist'), '🧳 코인라커 메모 섹션으로 이동했습니다.');
    setTimeout(() => {
      const lockerEl = document.getElementById('locker-memos-section');
      if (lockerEl) {
        lockerEl.open = true;
        lockerEl.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      }
    }, 60);
    return;
  }

  if (action === 'set-taxfree-calc-mode') {
    taxFreeCalcUiState.priceMode = actionEl.dataset.mode === 'tax-excluded' ? 'tax-excluded' : 'tax-included';
    renderTaxFreeCalcSheet();
    return;
  }

  if (action === 'set-taxfree-calc-rate') {
    taxFreeCalcUiState.taxRate = Number(actionEl.dataset.rate) === 8 ? 8 : 10;
    renderTaxFreeCalcSheet();
    return;
  }

  if (action === 'set-taxfree-draft-type') {
    taxFreeCalcUiState.draftIsConsumable = actionEl.dataset.consumable !== 'false';
    renderTaxFreeCalcSheet();
    return;
  }

  if (action === 'add-taxfree-preset') {
    const presetId = actionEl.dataset.presetId || '';
    const preset = TAX_FREE_QUICK_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const existing = taxFreeCalcUiState.items.find(
      (it) => it.name === preset.name && it.amountJpy === preset.amountJpy && it.isConsumable === preset.isConsumable,
    );
    if (existing) {
      existing.qty = Math.min(99, existing.qty + 1);
    } else {
      const nextId = `tf-${taxFreeCalcUiState.nextSeq}`;
      taxFreeCalcUiState.nextSeq += 1;
      taxFreeCalcUiState.items.push({
        id: nextId,
        name: preset.name,
        amountJpy: preset.amountJpy,
        qty: 1,
        isConsumable: preset.isConsumable,
      });
    }
    renderTaxFreeCalcSheet();
    showToast(`🛍️ ${preset.name} (${formatJpy(preset.amountJpy)}) 담김`);
    return;
  }

  if (action === 'step-taxfree-item-qty') {
    const itemId = actionEl.dataset.itemId || '';
    const delta = Number(actionEl.dataset.delta || 0);
    const target = taxFreeCalcUiState.items.find((it) => it.id === itemId);
    if (!target || !Number.isFinite(delta) || delta === 0) return;
    const nextQty = target.qty + delta;
    if (nextQty <= 0) {
      taxFreeCalcUiState.items = taxFreeCalcUiState.items.filter((it) => it.id !== itemId);
    } else {
      target.qty = Math.min(99, nextQty);
    }
    renderTaxFreeCalcSheet();
    return;
  }

  if (action === 'toggle-taxfree-item-type') {
    const itemId = actionEl.dataset.itemId || '';
    const target = taxFreeCalcUiState.items.find((it) => it.id === itemId);
    if (!target) return;
    target.isConsumable = !target.isConsumable;
    renderTaxFreeCalcSheet();
    return;
  }

  if (action === 'remove-taxfree-item') {
    const itemId = actionEl.dataset.itemId || '';
    taxFreeCalcUiState.items = taxFreeCalcUiState.items.filter((it) => it.id !== itemId);
    renderTaxFreeCalcSheet();
    return;
  }

  if (action === 'clear-taxfree-basket') {
    taxFreeCalcUiState.items = [];
    renderTaxFreeCalcSheet();
    showToast('면세 쇼핑 장바구니를 비웠습니다.');
    return;
  }

  if (action === 'commit-taxfree-basket-expense') {
    const summary = computeTaxFreeBasketSummary(taxFreeCalcUiState.items, {
      exchangeRate: state?.settings?.exchangeRate || 9.2,
      taxRate: taxFreeCalcUiState.taxRate,
      priceMode: taxFreeCalcUiState.priceMode,
    });
    if (summary.netPayableJpy < 1 || summary.items.length === 0) {
      showToast('먼저 쇼핑 품목을 1개 이상 담아 주세요.');
      return;
    }
    const leadNames = summary.items.slice(0, 2).map((it) => it.name).join(', ');
    const extraSuffix = summary.items.length > 2 ? ` 외 ${summary.items.length - 2}건` : '';
    const expenseLabel = `${summary.isEligible ? '면세 쇼핑' : '쇼핑'} (${leadNames}${extraSuffix})`;
    const dayId = state?.activeDayId || getActiveTripData()?.days?.[0]?.id || 'day1';
    const nextState = addExtraExpense(state, {
      label: expenseLabel,
      amountJpy: summary.netPayableJpy,
      dayId,
      category: '쇼핑·기념품',
      payer: '',
    });
    taxFreeCalcSheetOpen = false;
    renderTaxFreeCalcSheet();
    syncOverlayHistoryGuard();
    triggerUiFeedback('expense', { label: '🧾 쇼핑 지출 등록!' });
    commitState(
      setActiveTab(nextState, 'budget'),
      `🧾 ${expenseLabel} ${formatJpy(summary.netPayableJpy)}을(를) 지출에 등록했습니다.`,
      { undoable: true },
    );
    restoreOverlayFocus('taxfree-calc');
    return;
  }

  if (action === 'select-summary-card-template') {
    summaryCardTemplate = sanitizeSummaryCardTemplate(actionEl.dataset.template);
    renderSummaryCardSheet();
    return;
  }

  if (action === 'download-summary-card-png') {
    const canvasEl = document.getElementById('summary-card-canvas');
    const cardData = buildTripSummaryCardData(state, getActiveTripData());
    const fileName = resolveSummaryCardFileName(cardData, summaryCardTemplate);
    renderTripSummaryCardToCanvas(canvasEl, cardData, summaryCardTemplate);
    canvasToPngBlob(canvasEl)
      .then((blob) => {
        const downloaded = downloadBlobAsFile(blob, fileName);
        showToast(
          downloaded
            ? '🖼️ 여행 요약 PNG 카드를 저장했습니다!'
            : '이 브라우저에서는 파일 다운로드를 지원하지 않습니다.',
        );
      })
      .catch(() => {
        showToast('요약 카드 이미지를 생성하지 못했습니다.');
      });
    return;
  }

  if (action === 'share-summary-card-png') {
    const canvasEl = document.getElementById('summary-card-canvas');
    const cardData = buildTripSummaryCardData(state, getActiveTripData());
    const fileName = resolveSummaryCardFileName(cardData, summaryCardTemplate);
    renderTripSummaryCardToCanvas(canvasEl, cardData, summaryCardTemplate);
    canvasToPngBlob(canvasEl)
      .then(async (blob) => {
        const file =
          typeof File === 'function' ? new File([blob], fileName, { type: 'image/png' }) : null;
        if (
          file &&
          typeof navigator !== 'undefined' &&
          typeof navigator.share === 'function' &&
          (typeof navigator.canShare !== 'function' || navigator.canShare({ files: [file] }))
        ) {
          try {
            await navigator.share({
              title: cardData.shareTitle,
              text: cardData.shareText,
              files: [file],
            });
            showToast('📤 여행 요약 PNG 카드를 공유했습니다!');
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        const downloaded = downloadBlobAsFile(blob, fileName);
        showToast(
          downloaded
            ? '📤 파일 직접 공유를 지원하지 않아 PNG 이미지로 저장했습니다!'
            : '이 브라우저에서는 이미지 저장·공유를 지원하지 않습니다.',
        );
      })
      .catch(() => {
        showToast('요약 카드 이미지를 생성하지 못했습니다.');
      });
    return;
  }

  if (action === 'toggle-field-focus-mode') {
    saveFieldFocusMode(!fieldFocusMode);
    render();
    showToast(
      fieldFocusMode
        ? '☀️ 현장 집중 보기를 켰습니다. 장소명·시간·길찾기 버튼만 크게 표시합니다.'
        : '일정 기본 화면으로 돌아왔습니다.',
    );
    return;
  }

  if (action === 'select-station-survival') {
    planBStationOverrideId = String(actionEl.dataset.stationId || '').trim();
    renderPlanBSheet();
    return;
  }

  if (action === 'toggle-decision-candidate') {
    const item = {
      id: actionEl.dataset.itemId || '',
      name: actionEl.dataset.itemName || '',
      area: actionEl.dataset.itemArea || '',
      zone: actionEl.dataset.itemZone || '',
      mapQuery: actionEl.dataset.itemQuery || '',
      estimatedJpy: Number(actionEl.dataset.itemJpy || 0),
      durationMin: Number(actionEl.dataset.itemMin || 60),
      itemType: 'food',
    };
    const wasPicked = nearbyDecisionState.candidates.some((c) => c.id === item.id);
    if (!wasPicked && nearbyDecisionState.candidates.length >= MAX_DECISION_CANDIDATES) {
      showToast(`후보는 최대 ${MAX_DECISION_CANDIDATES}곳까지만 담을 수 있습니다.`);
      return;
    }
    clearNearbyRouletteTimers();
    nearbyDecisionState.candidates = toggleDecisionCandidate(nearbyDecisionState.candidates, item);
    if (wasPicked) {
      delete nearbyDecisionState.votes[item.id];
      if (nearbyDecisionState.winnerId === item.id) nearbyDecisionState.winnerId = '';
    }
    render();
    showToast(wasPicked ? `후보에서 '${item.name}'을(를) 뺐습니다.` : `🎲 '${item.name}'을(를) 결정 후보에 담았습니다.`);
    return;
  }

  if (action === 'remove-decision-candidate') {
    const candId = actionEl.dataset.candidateId || '';
    clearNearbyRouletteTimers();
    nearbyDecisionState.candidates = nearbyDecisionState.candidates.filter((c) => c.id !== candId);
    delete nearbyDecisionState.votes[candId];
    if (nearbyDecisionState.winnerId === candId) nearbyDecisionState.winnerId = '';
    render();
    return;
  }

  if (action === 'clear-decision-candidates') {
    clearNearbyRouletteTimers();
    nearbyDecisionState.candidates = [];
    nearbyDecisionState.votes = {};
    nearbyDecisionState.winnerId = '';
    nearbyDecisionState.mode = '';
    render();
    showToast('결정 도우미 후보를 비웠습니다.');
    return;
  }

  if (action === 'vote-decision-candidate') {
    const candId = actionEl.dataset.candidateId || '';
    if (!candId) return;
    nearbyDecisionState.votes = tallyDecisionQuickVote(nearbyDecisionState.votes, candId, 3);
    render();
    return;
  }

  if (action === 'decide-by-quick-vote') {
    if (nearbyDecisionState.candidates.length < MIN_DECISION_CANDIDATES) {
      showToast(`최소 ${MIN_DECISION_CANDIDATES}곳 이상 담아 주세요.`);
      return;
    }
    const res = pickDecisionWinnerByVote(nearbyDecisionState.candidates, nearbyDecisionState.votes);
    if (!res.winner && res.maxVotes === 0) {
      showToast('먼저 후보의 👍 버튼을 눌러 투표해 주세요.');
      return;
    }
    if (res.isTie) {
      const tiePick = pickDecisionWinnerByRoulette(res.tiedCandidates);
      nearbyDecisionState.winnerId = tiePick.winner?.id || '';
      nearbyDecisionState.mode = 'vote';
      triggerUiFeedback('complete', { label: '🗳️ 동률 확정!' });
      render();
      showToast(`동률(${res.maxVotes}표) 중 추첨으로 '${tiePick.winner?.name}'이(가) 결정되었습니다!`);
      return;
    }
    nearbyDecisionState.winnerId = res.winner.id;
    nearbyDecisionState.mode = 'vote';
    triggerUiFeedback('complete', { label: '🗳️ 투표 확정!' });
    render();
    showToast(`🏆 투표 1위 '${res.winner.name}'(${res.maxVotes}표)로 결정되었습니다!`);
    return;
  }

  if (action === 'spin-decision-roulette') {
    if (nearbyDecisionState.candidates.length < MIN_DECISION_CANDIDATES) {
      showToast(`최소 ${MIN_DECISION_CANDIDATES}곳 이상 담아 주세요.`);
      return;
    }
    clearNearbyRouletteTimers();
    const pool = [...nearbyDecisionState.candidates];
    const picked = pickDecisionWinnerByRoulette(pool);
    if (!picked.winner) return;

    if (prefersReducedMotion()) {
      nearbyDecisionState.winnerId = picked.winner.id;
      nearbyDecisionState.mode = 'roulette';
      triggerUiFeedback('complete', { label: '🎰 당첨!' });
      render();
      showToast(`🎉 룰렛 당첨: ${picked.winner.name}!`);
      return;
    }

    nearbyDecisionState.spinning = true;
    nearbyDecisionState.winnerId = '';
    nearbyDecisionState.mode = 'roulette';
    nearbyDecisionState.highlightId = pool[0].id;
    render();

    const totalTicks = 12;
    const stepMs = 230;
    for (let step = 1; step <= totalTicks; step += 1) {
      const tid = setTimeout(() => {
        if (step < totalTicks) {
          const idx = (step + picked.winnerIndex) % pool.length;
          nearbyDecisionState.highlightId = pool[idx]?.id || pool[0].id;
          render();
          return;
        }
        clearNearbyRouletteTimers();
        nearbyDecisionState.winnerId = picked.winner.id;
        nearbyDecisionState.mode = 'roulette';
        triggerUiFeedback('complete', { label: '🎰 당첨!' });
        render();
        showToast(`🎉 3초 룰렛 당첨: ${picked.winner.name}!`);
      }, step * stepMs);
      nearbyRouletteTimers.push(tid);
    }
    return;
  }

  if (action === 'apply-decision-winner-add' || action === 'apply-decision-winner-planb') {
    const winnerId = actionEl.dataset.winnerId || nearbyDecisionState.winnerId || '';
    const winner = nearbyDecisionState.candidates.find((c) => c.id === winnerId);
    if (!winner) return;
    const activeData = getActiveTripData();
    const currentDay = activeData?.days?.find((d) => d.id === state.activeDayId) || activeData?.days?.[0];

    if (action === 'apply-decision-winner-planb') {
      const dayEval = currentDay ? evaluateDaySchedule(currentDay, state, activeData) : null;
      const nowInfo = getNowSpot(activeData, state);
      const candidatesForReplace = (dayEval?.spots || []).filter(
        (sp) => sp && !sp.skipped && !sp.completed && !sp.isFixedTime && isFoodStampSpot(sp),
      );
      const targetSpot =
        (nowInfo?.resolved && !nowInfo.resolved.isFixedTime && isFoodStampSpot(nowInfo.resolved)
          ? nowInfo.resolved
          : null) || candidatesForReplace[0];
      if (targetSpot) {
        const nextState = selectPlanB(state, targetSpot.id, winner.id);
        commitScheduleChangeWithDiff(
          targetSpot.id,
          nextState,
          `⇄ '${targetSpot.name}' 일정을 '${winner.name}'(으)로 교체했습니다!`,
        );
        return;
      }
    }

    const targetDayId = currentDay?.id || state.activeDayId || 'day1';
    const nextState = addCustomAddedSpot(state, targetDayId, {
      name: winner.name,
      spotType: 'restaurant',
      durationMin: Number(winner.durationMin) || 60,
      estimatedJpy: Number(winner.estimatedJpy) || 0,
      mapQuery: winner.mapQuery || winner.name,
      area: winner.area || '',
      zone: winner.zone || 'namba',
      sourceRecoId: winner.id,
    });
    pendingOpenDetailsKeys.add('sched-full-timeline');
    commitState(
      nextState,
      `➕ '${winner.name}'을(를) ${currentDay?.shortLabel || '현재 일차'} 일정에 추가했습니다.`,
      { undoable: true },
    );
    return;
  }

  if (action === 'trigger-menu-scan-camera') {
    const inputEl = document.getElementById('menu-scan-file-input');
    inputEl?.click();
    return;
  }

  if (action === 'trigger-menu-scan-gallery') {
    const inputEl = document.getElementById('menu-scan-gallery-input');
    inputEl?.click();
    return;
  }

  if (action === 'reset-menu-scan') {
    resetMenuScanUiState();
    renderMenuScanSheet({ force: true });
    return;
  }

  if (action === 'parse-menu-scan-text') {
    const rawText = document.getElementById('menu-scan-raw-textarea')?.value || '';
    applyParsedMenuScanText(rawText, { source: 'text' });
    return;
  }

  if (action === 'fill-menu-scan-payer') {
    const payerName = actionEl.dataset.payer || '';
    menuScanUiState.payerDraft = payerName;
    const payerInput = document.querySelector('form[data-form="menu-scan-register"] input[name="payer"]');
    if (payerInput) {
      payerInput.value = payerName;
      payerInput.focus();
    }
    return;
  }

  if (action === 'quick-add-menu-scan-item') {
    const itemId = actionEl.dataset.itemId || '';
    const found = (menuScanUiState.items || []).find((it) => it && it.id === itemId);
    if (!found || !found.amountJpy) return;
    const formEl = document.querySelector('form[data-form="menu-scan-register"]');
    const dayId = String(formEl?.querySelector('[name="dayId"]')?.value || menuScanUiState.dayIdDraft || state?.activeDayId || 'day1');
    const category = String(formEl?.querySelector('[name="category"]')?.value || menuScanUiState.categoryDraft || '식비·편의점·간식');
    const payer = String(formEl?.querySelector('[name="payer"]')?.value || menuScanUiState.payerDraft || '').trim();
    const isPersonal = Boolean(formEl?.querySelector('[name="isPersonal"]')?.checked);
    const labelText = found.isTotal
      ? (menuScanUiState.labelDraft || '오사카 식당 식사')
      : (found.koreanHint || found.rawLabel || '오사카 식당 식사');
    const nextState = addExtraExpense(state, {
      dayId,
      category,
      payer,
      label: labelText,
      amountJpy: found.amountJpy,
      isPersonal,
    });
    if (nextState !== state) {
      triggerUiFeedback('expense', { label: '💴 스캔 등록!' });
    }
    menuScanSheetOpen = false;
    resetMenuScanUiState();
    renderMenuScanSheet();
    syncOverlayHistoryGuard();
    commitState(
      setActiveTab(nextState, 'budget'),
      `🧾 ${labelText} ${formatJpy(found.amountJpy)}을(를) 지출에 등록했습니다.`,
      { undoable: true },
    );
    restoreOverlayFocus('menu-scan');
    return;
  }

  if (action === 'clear-flight-cost') {
    clearBookingFormDrafts(['flight-cost']);
    commitState(updateSettings(state, { flightCostKrw: 0 }), '항공권 금액을 0원으로 초기화했습니다.');
    return;
  }

  if (action === 'discard-form-draft') {
    const draftKey = actionEl.dataset.draftKey || '';
    if (draftKey) {
      clearBookingFormDrafts([draftKey]);
      if (draftKey === 'wizard-flight-setup') {
        wizardPassengerExtraRows = 0;
      }
      if (draftKey === 'basic-info-sheet') {
        renderBasicInfoSheet({ force: true });
      } else {
        render();
      }
      showToast('임시저장 입력 내용을 비우고 저장된 값으로 되돌렸습니다.');
    }
    return;
  }

  if (action === 'toggle-flight-cost-scope') {
    const form = actionEl.closest('form');
    if (!form) return;
    const nextScope = actionEl.dataset.scope === 'perPerson' ? 'perPerson' : 'total';
    const formKey = form.dataset.form || actionEl.dataset.formKey || 'flight-cost';
    const draft = flightCostDrafts[formKey] || (flightCostDrafts[formKey] = { scope: 'total' });
    const prevScope = form.querySelector('input[name="flightCostScope"]')?.value === 'perPerson' ? 'perPerson' : 'total';
    const flightInput = form.querySelector('input[name="flightCostKrwInput"]');
    const countInput = form.querySelector('input[name="travelerCount"]');
    const rateInput = form.querySelector('input[name="krwPer100"]');

    const converted = convertBudgetInputOnScopeChange({
      prevScope,
      nextScope,
      currency: 'KRW',
      amount: flightInput ? flightInput.value : state.settings.flightCostKrw,
      travelerCount: Number(countInput?.value || state.settings.travelerCount || 3),
      krwPer100: Number(rateInput?.value || Math.round((state.settings.exchangeRate || 9.2) * 100)),
    });

    draft.scope = converted.scope;
    const scopeInput = form.querySelector('input[name="flightCostScope"]');
    if (scopeInput) scopeInput.value = converted.scope;
    if (flightInput) flightInput.value = formatSpotExpenseWithCommas(converted.krw);

    for (const btn of form.querySelectorAll('[data-action="toggle-flight-cost-scope"]')) {
      const isActive = btn.dataset.scope === converted.scope;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    }
    syncFlightCostFormInputs(form, { syncInput: true });
    return;
  }

  if (action === 'copy-kakao-notice') {
    try {
      const noticeText = formatKakaoScheduleNotice(getActiveTripData(), state);
      copyWithFeedback(noticeText, '카톡 일정 공지를 복사했습니다!', '아래 일정을 복사해 카톡에 붙여넣으세요.');
    } catch {
      showToast('복사할 내용을 준비하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    }
    return;
  }

  if (action === 'copy-kakao-full-schedule') {
    try {
      const text = buildKakaoFullScheduleText(getActiveTripData(), state);
      copyWithFeedback(
        text,
        '💬 Day 1~3 전체 일정(시간·이동 수단)을 카톡 공유용으로 복사했습니다!',
        '아래 전체 일정 텍스트를 복사해 카카오톡에 붙여넣으세요.',
      );
    } catch {
      showToast('복사할 내용을 준비하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    }
    return;
  }

  if (action === 'share-or-copy-schedule') {
    let scheduleText = '';
    try {
      scheduleText = buildKakaoFullScheduleText(getActiveTripData(), state);
    } catch {
      showToast('일정 텍스트를 준비하지 못했습니다. 잠시 후 다시 시도해 주세요.');
      return;
    }
    if (!inAppBrowserInfo.isKakaoTalk && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        Promise.resolve(
          navigator.share({
            title: (typeof document !== 'undefined' && document.title) || '오사카 2박 3일 여행 일정',
            text: scheduleText,
          }),
        ).catch((err) => {
          if (err && err.name === 'AbortError') return;
          copyWithFeedback(
            scheduleText,
            '📋 2박 3일 일정표를 복사했습니다! 카톡에 바로 붙여넣으세요.',
            '아래 일정표를 복사해 공유하세요.',
          );
        });
        return;
      } catch {
        // fall through to copyWithFeedback
      }
    }
    copyWithFeedback(
      scheduleText,
      '📋 2박 3일 일정표를 복사했습니다! 카톡에 바로 붙여넣으세요.',
      '아래 일정표를 복사해 공유하세요.',
    );
    return;
  }

  if (action === 'toggle-hide-completed-spots') {
    hideCompletedSpots = !hideCompletedSpots;
    try {
      safeLocalStorage?.setItem(HIDE_COMPLETED_SPOTS_PREF_KEY, hideCompletedSpots ? '1' : '0');
    } catch {
      // ignore storage error
    }
    if (hideCompletedSpots) {
      expandedPastDays.delete(state.activeDayId);
    }
    showToast(
      hideCompletedSpots
        ? '👁️ 방문 완료한 스팟을 숨기고 남은 일정만 표시합니다.'
        : '📋 완료한 스팟을 포함해 전체 일정을 표시합니다.',
    );
    render();
    return;
  }

  if (action === 'set-route-gap-mood') {
    routeGapMoodFilter = actionEl.dataset.mood || 'all';
    pendingOpenDetailsKeys.add('sched-route-gap-food');
    render();
    return;
  }

  if (action === 'apply-route-gap-food') {
    const { dayId, gapKey, afterSpotId, suggestedTime, mood, foodId } = actionEl.dataset;
    const activeData = getActiveTripData();
    const dayObj = (activeData.days || []).find((d) => d.id === dayId);
    let foundFood = null;
    for (const [zoneKey, list] of Object.entries(activeData.nearbyFoodPool || {})) {
      const hit = Array.isArray(list) ? list.find((it) => it && it.id === foodId) : null;
      if (hit) {
        foundFood = { ...hit, zone: hit.zone || zoneKey };
        break;
      }
    }
    if (!foundFood) return;
    const gapSpotId = `rg-${dayId}-${afterSpotId}`;
    const existingSpot = (state?.customAddedSpots?.[dayId] || []).find((it) => it && it.id === gapSpotId);
    pendingOpenDetailsKeys.add('sched-route-gap-food');
    if (existingSpot && existingSpot.sourceRecoId === foundFood.id) {
      const nextState = removeRouteGapFoodRecommendation(state, dayId, gapSpotId, dayObj?.spots || []);
      commitState(nextState, `일정에서 ${foundFood.name}을(를) 뺐습니다.`, { undoable: true });
      return;
    }
    const nextState = applyRouteGapFoodRecommendation(state, dayId, {
      gapKey,
      afterSpotId,
      suggestedTime,
      mood,
      foodItem: foundFood,
      baseDaySpots: dayObj?.spots || [],
    });
    const verbMsg = existingSpot
      ? `⇄ ${foundFood.name}(으)로 맛집을 변경해 일정에 반영했습니다!`
      : `➕ ${foundFood.name}을(를) 이동 동선 사이 일정에 추가했습니다!`;
    commitState(nextState, verbMsg, { undoable: true });
    return;
  }

  if (action === 'remove-route-gap-food') {
    const { dayId, spotId } = actionEl.dataset;
    const activeData = getActiveTripData();
    const dayObj = (activeData.days || []).find((d) => d.id === dayId);
    const existingSpot = (state?.customAddedSpots?.[dayId] || []).find((it) => it && it.id === spotId);
    const nextState = removeRouteGapFoodRecommendation(state, dayId, spotId, dayObj?.spots || []);
    pendingOpenDetailsKeys.add('sched-route-gap-food');
    commitState(nextState, `일정에서 ${existingSpot?.name || '추천 맛집'}을(를) 뺐습니다.`, { undoable: true });
    return;
  }

  if (action === 'dismiss-inapp-banner') {
    inAppBannerDismissed = true;
    render();
    return;
  }

  if (action === 'copy-external-url') {
    const targetUrl = getCurrentExternalBrowserUrl();
    copyWithFeedback(
      targetUrl,
      '주소를 복사했습니다! 사파리·크롬 주소창에 붙여넣어 열어 주세요.',
      '아래 주소를 복사해 사파리 또는 크롬에서 열어 주세요.',
    );
    return;
  }

  if (action === 'delete-custom-spot') {
    const { dayId, spotId } = actionEl.dataset;
    const activeData = getActiveTripData();
    const targetDay = activeData.days.find((d) => d.id === dayId);
    if (planBSheetSpotId === spotId) {
      planBSheetSpotId = null;
    }
    openSpotDrawers.delete(spotId);
    openSpotDetails.delete(spotId);
    collapsedSpotDetails.delete(spotId);
    syncOverlayHistoryGuard();
    commitScheduleChangeWithDiff(
      spotId,
      removeCustomAddedSpot(state, dayId, spotId, targetDay?.spots || null),
      '직접 추가한 스팟을 삭제했습니다.',
    );
    return;
  }

  if (action === 'open-full-timeline') {
    if (!hasUserTripPlan(state) && !state.quickGuideDismissed) {
      keepFlightWizardOpen = false;
      state = dismissQuickGuide(state, true);
      profileStore.saveActiveState(state);
      pendingOpenDetailsKeys.add('sched-full-timeline');
      render();
    }
    const timelineDetails = mainEl?.querySelector('details[data-details-key="sched-full-timeline"]');
    if (timelineDetails) {
      timelineDetails.open = true;
      if (typeof timelineDetails.scrollIntoView === 'function') {
        timelineDetails.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    }
    return;
  }

  if (action === 'apply-estimated-budget') {
    const activeData = getActiveTripData();
    const curSummary = computeSummary(activeData, state);
    const estJpy = Math.max(0, Math.round(Number(curSummary?.estimatedTotalJpy || 0)));
    if (estJpy > 0) {
      triggerActionFeedback('expense');
      commitState(
        updateSettings(state, { totalBudgetJpy: estJpy, totalBudgetKrw: null }),
        `코스 예상 총액 ${formatJpy(estJpy)}으로 예산을 자동 채웠습니다.`,
      );
    }
    return;
  }

  if (action === 'focus-selector') {
    const targetSelector = actionEl.dataset.target || '';
    const targetEl = targetSelector ? document.querySelector(targetSelector) : null;
    if (targetEl) {
      let parentDetails = targetEl.closest('details');
      while (parentDetails) {
        parentDetails.open = true;
        if (parentDetails.dataset?.detailsKey) {
          if (userCollapsedDetailsKeys.delete(parentDetails.dataset.detailsKey)) {
            saveUserCollapsedDetailsKeys();
          }
        }
        parentDetails = parentDetails.parentElement?.closest('details') || null;
      }
      const isSummary = targetEl.tagName === 'SUMMARY';
      const focusTarget = isSummary
        ? targetEl.parentElement?.querySelector('input:not([type="hidden"]), textarea, select') || targetEl
        : targetEl;
      const scrollTarget = isSummary ? targetEl.closest('details') || targetEl : targetEl;
      scrollElementIntoViewSafe(scrollTarget, { block: isSummary ? 'start' : 'center' });
      if (typeof focusTarget.focus === 'function') {
        try {
          focusTarget.focus({ preventScroll: true });
        } catch {
          focusTarget.focus();
        }
      }
    }
    return;
  }

  if (action === 'open-paste-parse') {
    const slot = actionEl.dataset.slot;
    if (!ATTACHMENT_SLOTS.includes(slot)) return;
    const pasteDetails = mainEl?.querySelector(`details[data-details-key="paste-parse-${slot}"]`);
    if (pasteDetails) {
      let currentDetails = pasteDetails;
      while (currentDetails) {
        currentDetails.open = true;
        currentDetails = currentDetails.parentElement?.closest('details') || null;
      }
      const ta = pasteDetails.querySelector('textarea[name="rawText"]');
      if (ta) {
        if (typeof ta.scrollIntoView === 'function') {
          ta.scrollIntoView({
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            block: 'center',
          });
        }
        if (typeof ta.focus === 'function') {
          try {
            ta.focus({ preventScroll: true });
          } catch {
            ta.focus();
          }
        }
      }
    }
    return;
  }

  if (action === 'go-flight-tab') {
    switchTab('flight');
    return;
  }

  if (action === 'go-budget-tab') {
    switchTab('budget');
    return;
  }

  if (action === 'dismiss-quick-guide') {
    keepFlightWizardOpen = false;
    commitState(
      dismissQuickGuide(state, true),
      '빠른 안내를 닫았습니다. 체크·설정 탭에서 언제든 다시 열 수 있습니다.',
    );
    return;
  }

  if (action === 'reopen-flight-wizard') {
    keepFlightWizardOpen = true;
    state = dismissQuickGuide(state, false);
    profileStore.saveActiveState(state);
    render();
    return;
  }

  if (action === 'clear-wizard-inputs') {
    const hasSavedFlightData =
      hasConfiguredFlightBooking(state) ||
      (Array.isArray(state.flightTickets) && state.flightTickets.length > 0) ||
      Boolean(
        state.bookingSecrets?.passengerName ||
          state.bookingSecrets?.agencyRef ||
          state.bookingSecrets?.ticketNo ||
          state.bookingSecrets?.airlineRef,
      ) ||
      getFlightAttachments(state).length > 0 ||
      Number(state.settings?.flightCostKrw || 0) > 0;
    if (hasSavedFlightData) {
      if (!pendingResetScope) captureOverlayOpener('reset', actionEl);
      pendingResetScope = 'flight';
      renderResetConfirmModal();
      syncOverlayHistoryGuard();
      return;
    }
    clearBookingFormDrafts(['wizard-flight-setup']);
    wizardPassengerExtraRows = 0;
    ocrUiState.flight = { status: 'idle', progress: 0, message: '', parsed: null, rawText: '' };
    render();
    showToast('위저드 입력 칸을 비웠습니다.');
    return;
  }

  if (action === 'reopen-quick-guide') {
    const nextState = setActiveTab(dismissQuickGuide(state, false), 'schedule');
    if (hasUserTripPlan(nextState)) {
      saveSpotlightGuideDone(false);
      spotlightGuideActive = true;
      spotlightGuideStep = 0;
    }
    commitState(
      nextState,
      '일정 탭 상단에 빠른 시작 설정을 다시 표시했습니다.',
    );
    return;
  }

  if (action === 'quick-intro-prev') {
    quickIntroStep = Math.max(0, quickIntroStep - 1);
    render();
    return;
  }

  if (action === 'quick-intro-next') {
    quickIntroStep = Math.min(2, quickIntroStep + 1);
    render();
    return;
  }

  if (action === 'dismiss-quick-intro') {
    saveQuickIntroDismissed(true);
    render();
    showToast('10초 퀵 가이드를 숨겼습니다. 체크리스트 탭에서 다시 볼 수 있어요.');
    return;
  }

  if (action === 'reopen-quick-intro') {
    saveQuickIntroDismissed(false);
    quickIntroStep = 0;
    if (hasUserTripPlan(state)) {
      saveSpotlightGuideDone(false);
      spotlightGuideActive = true;
      spotlightGuideStep = 0;
    }
    commitState(
      setActiveTab(state, 'schedule'),
      '일정 탭 상단에 10초 퀵 가이드를 다시 표시했습니다.',
      { skipSyncPush: true },
    );
    return;
  }

  if (action === 'trigger-pwa-install') {
    if (pwaInstalledNow || isPwaStandaloneMode()) {
      pwaInstalledNow = true;
      showToast('✅ 이미 홈 화면 앱으로 실행 중입니다.');
      return;
    }
    if (deferredPwaInstallPrompt && typeof deferredPwaInstallPrompt.prompt === 'function') {
      const promptEvent = deferredPwaInstallPrompt;
      deferredPwaInstallPrompt = null;
      Promise.resolve(promptEvent.prompt())
        .then(() => promptEvent.userChoice)
        .then((choice) => {
          if (choice?.outcome === 'accepted') {
            pwaInstalledNow = true;
            showToast('📲 홈 화면에 앱이 설치되었습니다!');
          } else {
            showToast('브라우저 메뉴에서 언제든 홈 화면에 추가할 수 있습니다.');
          }
          render();
        })
        .catch(() => {
          render();
        });
      return;
    }
    if (inAppBrowserInfo?.isKakaoTalk) {
      showToast('카카오톡 안에서는 앱 설치가 제한됩니다. 외부 브라우저(Chrome·Safari)로 열어 주세요.');
      return;
    }
    if (isIosSafariBrowser()) {
      showToast('iPhone Safari 하단 공유(□↑) → "홈 화면에 추가"를 눌러 설치하세요.');
      return;
    }
    showToast('브라우저 오른쪽 위 메뉴(⋮)에서 "앱 설치" 또는 "홈 화면에 추가"를 눌러 주세요.');
    return;
  }

  if (action === 'dismiss-pwa-install-bar') {
    pwaInstallBannerDismissed = true;
    try {
      sessionStorage?.setItem?.(PWA_INSTALL_DISMISSED_KEY, '1');
    } catch {
      // ignore storage error
    }
    render();
    return;
  }

  if (action === 'fill-payer-input') {
    const form = actionEl.closest('form');
    const payerInput = form?.querySelector('input[name="payer"]');
    if (payerInput) {
      payerInput.value = actionEl.dataset.payer || '';
      payerInput.focus();
    }
    return;
  }

  if (action === 'copy-kakao-settlement') {
    try {
      const noticeText = formatKakaoSettlementNotice(getActiveTripData(), state);
      copyWithFeedback(
        noticeText,
        '카톡 정산 요약을 복사했습니다!',
        '아래 정산 요약을 복사해 카톡에 붙여넣으세요.',
      );
    } catch {
      showToast('복사할 내용을 준비하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    }
    return;
  }

  if (action === 'toggle-settlement-transfer') {
    const transferKey = actionEl.dataset.transferKey || '';
    if (!transferKey) return;
    const nextState = toggleSettlementTransferDone(state, transferKey);
    const isNowSettled = (nextState?.settledTransferKeys || []).includes(transferKey);
    const [fromName, toName] = transferKey.split('->');
    const routeLabel = fromName && toName ? `${fromName} → ${toName}` : '송금';
    commitState(
      nextState,
      isNowSettled ? `✅ ${routeLabel} 송금 완료로 체크했습니다.` : `↺ ${routeLabel} 송금 체크를 해제했습니다.`,
    );
    return;
  }

  if (action === 'clear-settled-transfers') {
    commitState(clearSettledTransferKeys(state), '송금 완료 체크를 모두 초기화했습니다.');
    return;
  }

  if (action === 'copy-sos-text') {
    const copyText = sanitizeTaxiMultilineText(actionEl.dataset.copyText || '');
    const sosName = sanitizeTaxiTextLine(actionEl.dataset.sosName || '') || '긴급 정보';
    if (!copyText) {
      showToast('복사할 주소·연락처 정보가 없습니다.');
      return;
    }
    copyWithFeedback(copyText, `📋 ${sosName} 정보를 복사했습니다.`, `아래 ${sosName} 정보를 복사하세요.`);
    return;
  }

  if (action === 'toggle-arrival-watch') {
    if (arrivalWatchEnabled) {
      stopArrivalWatch({ persistOff: true });
      showToast('🔕 도착 자동 알림을 껐습니다.');
    } else {
      startArrivalWatch();
    }
    return;
  }

  if (action === 'enable-gps-and-alerts') {
    nearbyRecoAlertsEnabled = true;
    saveNearbyAlertsPref(true);
    gpsBannerDismissed = true;
    startArrivalWatch();
    return;
  }

  if (action === 'toggle-nearby-reco-alerts') {
    nearbyRecoAlertsEnabled = !nearbyRecoAlertsEnabled;
    saveNearbyAlertsPref(nearbyRecoAlertsEnabled);
    render();
    showToast(
      nearbyRecoAlertsEnabled
        ? '🍽️ 근처 맛집·볼거리 알림을 켰습니다.'
        : '🔕 근처 맛집·볼거리 알림을 껐습니다.',
    );
    return;
  }

  if (action === 'dismiss-pwa-install') {
    gpsBannerDismissed = true;
    render();
    return;
  }

  if (action === 'dismiss-nearby-alert') {
    lastNearbyZoneAlert = null;
    render();
    return;
  }

  if (action === 'dismiss-spot-reminder') {
    const reminderKey = String(actionEl.dataset.reminderKey || '').trim();
    if (!reminderKey) return;
    const nextState = dismissSpotReminder(state, reminderKey, true);
    if (nextState !== state) {
      skipNextScrollRestore = true;
      commitState(nextState, '안내 배너를 닫았습니다.');
    }
    return;
  }

  if (action === 'set-nearby-anchor') {
    const anchor = actionEl.dataset.anchor || 'destination';
    nearbyRecoUiState = {
      ...nearbyRecoUiState,
      anchor,
      query: '',
      ...(anchor !== 'zone' ? { zone: null } : {}),
    };
    if (anchor === 'gps' && !gpsState.coords && navigator?.geolocation?.getCurrentPosition) {
      navigator.geolocation.getCurrentPosition(
        (pos) => handleGpsPositionUpdate(pos, { fromWatch: false }),
        () => render(),
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
      );
    }
    skipNextScrollRestore = true;
    pendingScrollAnchorSelector = null;
    render();
    scrollNearbyResultsToTop({ toSection: true });
    return;
  }

  if (action === 'set-nearby-kind') {
    nearbyRecoUiState = {
      ...nearbyRecoUiState,
      kind: actionEl.dataset.kind || 'all',
    };
    skipNextScrollRestore = true;
    pendingScrollAnchorSelector = null;
    render();
    scrollNearbyResultsToTop();
    return;
  }

  if (action === 'set-nearby-sort') {
    nearbyRecoUiState = {
      ...nearbyRecoUiState,
      sortBy: actionEl.dataset.sort === 'default' ? 'default' : 'distance',
    };
    skipNextScrollRestore = true;
    pendingScrollAnchorSelector = null;
    render();
    scrollNearbyResultsToTop();
    return;
  }

  if (action === 'toggle-now-details') {
    nowDetailsExpanded = !nowDetailsExpanded;
    render();
    return;
  }

  if (action === 'toggle-nearby-item-detail') {
    const itemId = actionEl.dataset.itemId || '';
    if (!itemId) return;
    if (openNearbyItemDetails.has(itemId)) {
      openNearbyItemDetails.delete(itemId);
    } else {
      openNearbyItemDetails.add(itemId);
    }
    render();
    return;
  }

  if (action === 'show-more-nearby') {
    nearbyVisibleLimit += NEARBY_PAGE_SIZE;
    render();
    return;
  }

  if (action === 'set-nearby-food-category') {
    nearbyRecoUiState = {
      ...nearbyRecoUiState,
      foodCategory: actionEl.dataset.foodCategory || 'all',
    };
    skipNextScrollRestore = true;
    pendingScrollAnchorSelector = null;
    render();
    scrollNearbyResultsToTop();
    return;
  }

  if (action === 'reset-nearby-filters') {
    nearbyRecoUiState = {
      ...nearbyRecoUiState,
      kind: 'all',
      foodCategory: 'all',
      query: '',
    };
    skipNextScrollRestore = true;
    pendingScrollAnchorSelector = null;
    render();
    scrollNearbyResultsToTop();
    return;
  }

  if (action === 'open-nearby-for-accommodation') {
    openNearbyRecoSection({ anchor: 'accommodation' });
    return;
  }

  if (action === 'open-nearby-for-spot') {
    openNearbyRecoSection({ anchor: 'destination', spotId: actionEl.dataset.spotId || null });
    return;
  }

  if (action === 'open-nearby-criteria-settings') {
    pendingOpenDetailsKeys.add('cl-nearby-criteria');
    if (state.activeTab !== 'checklist') {
      if (typeof window !== 'undefined' && state.activeTab) {
        tabScrollPositions[state.activeTab] = getEffectiveWindowScrollY();
      }
      skipNextScrollRestore = true;
      state = setActiveTab(state, 'checklist');
      profileStore.saveActiveState(state);
    }
    render();
    const card = document.getElementById('nearby-criteria-settings-card');
    if (card) {
      if ('open' in card) card.open = true;
      scrollElementIntoViewSafe(card, { block: 'start' });
    }
    return;
  }

  if (action === 'reset-nearby-criteria-settings') {
    const nextState = updateSettings(state, { nearbyCriteria: DEFAULT_NEARBY_CRITERIA });
    nearbyRecoUiState = {
      ...nearbyRecoUiState,
      anchor: null,
      sortBy: null,
      query: '',
      spotId: null,
      zone: null,
    };
    nearbyZoneCooldownMap.clear();
    commitState(nextState, '근처 맛집·볼거리 기준을 기본값으로 되돌렸습니다.');
    return;
  }

  if (action === 'set-ui-mode') {
    applyUiMode(actionEl.dataset.uiMode);
    saveUiModePref();
    isCompactView = true;
    openSpotDetails.clear();
    collapsedSpotDetails.clear();
    render();
    showToast(isSimpleMode() ? '간편모드로 바꿨습니다.' : '고급모드로 바꿨습니다. 모든 기능이 보입니다.');
    return;
  }

  if (action === 'set-font-scale') {
    const nextScale = sanitizeFontScale(actionEl.dataset.fontScale, 'normal');
    activeFontScale = applyFontScale(nextScale);
    saveFontScalePref(activeFontScale);
    const meta = FONT_SCALE_OPTIONS.find((opt) => opt.id === activeFontScale);
    render();
    showToast(`🔤 글씨 크기를 "${meta ? `${meta.label} (${meta.percentLabel})` : activeFontScale}"(으)로 변경했습니다.`);
    return;
  }

  if (action === 'open-nearby-for-zone') {
    openNearbyRecoSection({ anchor: 'zone', zone: actionEl.dataset.zone || '' });
    return;
  }

  // 목록에 없는 가게를 검색창에 적은 이름 그대로 일정에 넣는다
  if (action === 'add-nearby-query-spot') {
    const typed = String(nearbyRecoUiState.query || '').trim();
    if (!typed) return;
    const targetDayId = state.activeDayId || 'day1';
    const targetDay = getActiveTripData()?.days?.find((d) => d.id === targetDayId);
    const addNamed = (name, mapQuery) => {
      pendingOpenDetailsKeys.add('sched-full-timeline');
      commitState(
        addCustomAddedSpot(state, targetDayId, { name, spotType: 'restaurant', durationMin: 60, mapQuery }),
        `➕ "${name}"을(를) ${targetDay?.shortLabel || '현재 일차'} 일정에 추가했습니다.`,
        { undoable: true },
      );
    };
    const link = parseGoogleMapsPlaceInput(typed);
    if (!link) {
      addNamed(typed, `${typed} 오사카`);
      return;
    }
    if (!link.needsResolve && link.name) {
      addNamed(link.name, link.name);
      return;
    }
    showToast('🔎 구글 지도 링크를 확인하는 중입니다.');
    fetchWithTimeout(`${resolveGmapsApiUrl()}?url=${encodeURIComponent(link.url)}`, {}, 7000)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const resolved = data?.ok ? parseGoogleMapsPlaceInput(data.url) : null;
        const name = (resolved?.name || link.name || '').trim();
        if (!name) {
          showToast('가게 이름을 읽지 못했습니다. 이름을 직접 입력해 추가하세요.');
          return;
        }
        addNamed(name, name);
      })
      .catch((err) => {
        const name = (link.name || '').trim();
        if (name) addNamed(name, name);
        else if (err && err.name === 'AbortError') showToast('링크 확인 시간이 초과되었습니다. 이름을 직접 입력해 추가하세요.');
        else showToast('링크를 확인하지 못했습니다. 인터넷 연결을 확인하거나 이름을 직접 입력하세요.');
      });
    return;
  }

  if (action === 'clear-nearby-search') {
    nearbyRecoUiState = { ...nearbyRecoUiState, query: '' };
    const inputEl = document.getElementById('nearby-reco-search-input');
    const clearBtn = document.getElementById('nearby-reco-search-clear');
    const resultsBody = document.getElementById('nearby-reco-results-body');
    if (inputEl) inputEl.value = '';
    if (clearBtn) clearBtn.classList.add('hidden');
    if (resultsBody) {
      const activeData = getActiveTripData();
      const currentDay = activeData.days.find((d) => d.id === state.activeDayId) || activeData.days[0];
      const { reco, resultsHtml } = renderNearbyRecoResultsHtml(activeData, currentDay, Date.now());
      resultsBody.innerHTML = resultsHtml;
      resultsBody.scrollTop = 0;
      const resultsGrid = resultsBody.querySelector('.nearby-reco-grid');
      if (resultsGrid) resultsGrid.scrollTop = 0;
      const countBadge = document.getElementById('nearby-reco-count-badge');
      if (countBadge) countBadge.textContent = `${reco.totalFoodCount + reco.totalSightCount}곳`;
      hydrateOfficialOgPhotosInDom(resultsBody);
      scrollNearbyResultsToTop();
    } else {
      skipNextScrollRestore = true;
      pendingScrollAnchorSelector = null;
      render();
      scrollNearbyResultsToTop();
    }
    inputEl?.focus?.();
    return;
  }

  if (action === 'add-nearby-reco-to-day') {
    const itemType = actionEl.dataset.itemType === 'sight' ? 'sight' : 'food';
    const itemId = actionEl.dataset.itemId || '';
    const zone = actionEl.dataset.zone || '';
    const activeData = getActiveTripData();
    const poolByZone =
      itemType === 'sight' ? activeData?.nearbySightseeingPool || {} : activeData?.nearbyFoodPool || {};
    const primaryPool = Array.isArray(poolByZone[zone]) ? poolByZone[zone] : [];
    const item =
      primaryPool.find((entry) => entry && entry.id === itemId) ||
      Object.values(poolByZone)
        .flat()
        .find((entry) => entry && entry.id === itemId) ||
      (itemType === 'food'
        ? Object.values(activeData?.nearbyExtraFoodPool || {})
            .flat()
            .find((entry) => entry && entry.id === itemId)
        : null);
    if (!item) return;

    const spotType =
      itemType === 'food'
        ? item.foodCategory === 'cafe'
          ? 'cafe'
          : 'restaurant'
        : item.sightCategory === 'shopping'
          ? 'shopping'
          : 'sightseeing';
    const targetDayId = state.activeDayId || 'day1';
    const targetDay = activeData?.days?.find((d) => d.id === targetDayId);
    const nextState = addCustomAddedSpot(state, targetDayId, {
      name: item.name,
      spotType,
      durationMin: Number(item.durationMin) || 60,
      estimatedJpy: Number(item.estimatedJpy) || 0,
      mapQuery: item.mapQuery || item.name,
      area: item.area || '',
      zone: item.zone || zone,
      signature: item.signature || item.highlight || '',
      tip: item.tip || '',
      sourceRecoId: item.id,
      media: item.media || null,
      businessHours: item.businessHours || null,
    });
    pendingOpenDetailsKeys.add('sched-full-timeline');
    commitState(
      nextState,
      `➕ "${item.name}"을(를) ${targetDay?.shortLabel || '현재 일차'} 일정에 추가했습니다.`,
      { undoable: true },
    );
    return;
  }

  if (action === 'arrival-complete-only') {
    const spotId = actionEl.dataset.spotId || pendingArrivalSpot?.spotId || '';
    pendingArrivalSpot = null;
    renderArrivalConfirmModal();
    if (spotId) {
      overlayOpenerMap.delete('arrival');
      applySpotCompletionWithOptionalTime(spotId, null, '✓ 방문 완료 처리했습니다 (이후 일정 시각 유지).');
    } else {
      syncOverlayHistoryGuard();
      restoreOverlayFocus('arrival');
    }
    return;
  }

  if (action === 'snooze-arrival-modal' || action === 'close-arrival-modal') {
    const spotId = actionEl.dataset.spotId || pendingArrivalSpot?.spotId || '';
    snoozeArrivalModal(spotId);
    return;
  }

  if (action === 'request-gps') {
    if (typeof navigator === 'undefined' || !navigator.geolocation || typeof navigator.geolocation.getCurrentPosition !== 'function') {
      gpsState = {
        status: 'error',
        coords: null,
        updatedAt: null,
        error: '이 브라우저는 GPS 위치 기능을 지원하지 않습니다.',
      };
      render();
      return;
    }
    gpsState = { ...gpsState, status: 'loading', error: '' };
    render();
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        handleGpsPositionUpdate(pos, { fromWatch: false });
        if (!pendingArrivalSpot) {
          const checkNearest = gpsState.coords
            ? findNearestSpots(getActiveTripData(), state, gpsState.coords, { limit: 1 })[0]
            : null;
          if (checkNearest && (checkNearest.isFarFromLocalArea || Number(checkNearest.distanceMeters) > 50000)) {
            showToast('아직 여행지 밖이에요 · 현지에 도착하면 거리가 나와요.');
          } else {
            showToast('현재 위치 기준 거리와 가장 가까운 일정을 계산했습니다.');
          }
        }
      },
      (err) => {
        const msg =
          err && err.code === 1
            ? '위치 권한이 거부되어 거리를 계산할 수 없습니다. 브라우저 설정에서 위치 권한을 허용해 주세요.'
            : err && err.code === 3
              ? '위치 확인 시간이 초과되었습니다. 실외에서 다시 시도해 주세요.'
              : '현재 위치를 찾지 못했습니다. 실내·지하라면 실외나 창가에서 다시 시도해 주세요.';
        gpsState = { status: 'error', coords: null, updatedAt: null, error: msg };
        render();
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
    return;
  }

  if (action === 'clear-gps') {
    gpsState = { status: 'idle', coords: null, updatedAt: null, error: '' };
    render();
    return;
  }

  if (action === 'toggle-past-spots') {
    const { dayId } = actionEl.dataset;
    if (dayId) {
      if (expandedPastDays.has(dayId)) {
        expandedPastDays.delete(dayId);
      } else {
        expandedPastDays.add(dayId);
      }
      render();
    }
    return;
  }

  if (action === 'set-view-mode') {
    isCompactView = actionEl.dataset.mode !== 'detailed';
    openSpotDetails.clear();
    collapsedSpotDetails.clear();
    syncOverlayHistoryGuard();
    render();
    return;
  }

  if (action === 'dismiss-storage-banner') {
    storageHealth.bannerDismissed = true;
    render();
    return;
  }

  if (action === 'undo-last-action') {
    if (!lastUndoSnapshot || !lastUndoSnapshot.prevState) return;
    const prevState = lastUndoSnapshot.prevState;
    lastUndoSnapshot = null;
    commitState(prevState, '방금 변경을 되돌렸습니다.');
    return;
  }

  if (action === 'select-day') {
    pendingScrollAnchorSelector = null;
    pendingOpenDetailsKeys.add('sched-full-timeline');
    clearRecentTimeShifts();
    commitState(setActiveDay(state, actionEl.dataset.dayId), '', { skipSyncPush: true });
    return;
  }

  if (action === 'shift-after-spot') {
    const { dayId, spotId, delta } = actionEl.dataset;
    const deltaMin = Number(delta || 0);
    const targetDay = (getActiveTripData()?.days || []).find((d) => d.id === dayId);
    if (!targetDay || !spotId || !Number.isFinite(deltaMin) || deltaMin === 0) return;
    const next = shiftScheduleAfterSpot(state, targetDay, spotId, deltaMin);
    const afterSummary = getAfterSpotShiftSummary(targetDay, next, spotId);
    const dirMsg = deltaMin > 0 ? '+30분 뒤로 미뤘습니다' : '30분 앞으로 당겼습니다';
    commitScheduleChangeWithDiff(
      spotId,
      next,
      `⏱️ 이후 일정 ${afterSummary.affectedCount}곳을 ${dirMsg} (${afterSummary.offsetLabel}).`,
      { undoable: true },
    );
    return;
  }

  if (action === 'reset-after-spot') {
    const { dayId, spotId } = actionEl.dataset;
    const targetDay = (getActiveTripData()?.days || []).find((d) => d.id === dayId);
    if (!targetDay || !spotId) return;
    const next = resetScheduleAfterSpot(state, targetDay, spotId);
    commitScheduleChangeWithDiff(
      spotId,
      next,
      '↺ 현재 스팟 이후 일정 시각을 원래대로 되돌렸습니다.',
      { undoable: true },
    );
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
    const targetDay = (getActiveTripData()?.days || []).find((d) => d.id === dayId) || null;
    commitState(resetDayTimeOffset(state, dayId, targetDay), '해당 일자 시각을 정시로 초기화했습니다.');
    return;
  }

  if (action === 'toggle-completed-checklist') {
    const groupId = actionEl.dataset.groupId || '';
    if (groupId) {
      if (expandedCompletedChecklists.has(groupId)) {
        expandedCompletedChecklists.delete(groupId);
      } else {
        expandedCompletedChecklists.add(groupId);
      }
      render();
    }
    return;
  }

  if (action === 'focus-day-spot') {
    const { dayId, spotId } = actionEl.dataset;
    if (typeof window !== 'undefined' && state.activeTab && state.activeTab !== 'schedule') {
      tabScrollPositions[state.activeTab] = getEffectiveWindowScrollY();
    }
    cancelPendingTabScrollRestore();
    if (dayId !== recentTimeShiftDayId) {
      clearRecentTimeShifts();
    }
    if (state.completedSpotIds.includes(spotId) || state.skippedSpotIds.includes(spotId)) {
      expandedPastDays.add(dayId);
    }
    pendingOpenDetailsKeys.add('sched-full-timeline');
    openSpotDetails.add(spotId);
    collapsedSpotDetails.delete(spotId);
    skipNextScrollRestore = true;
    syncOverlayHistoryGuard();
    syncHashToTab('schedule', dayId);
    commitState(setActiveDay(setActiveTab(state, 'schedule'), dayId), '', { skipSyncPush: true });
    const target = document.getElementById(`spot-card-${spotId}`);
    if (target) {
      scrollElementIntoViewSafe(target, { block: 'start' });
      highlightJumpNowTarget(target);
    }
    return;
  }

  if (action === 'toggle-complete') {
    performToggleSpotComplete(actionEl.dataset.spotId);
    return;
  }

  if (action === 'toggle-food-stamp') {
    const { spotId } = actionEl.dataset;
    const activeData = getActiveTripData();
    const prevRally = buildFoodStampRally(activeData, state);
    const target = prevRally.stamps.find((st) => st.spotId === spotId);
    const nextState = toggleFoodStamp(state, spotId);
    const nextRally = buildFoodStampRally(activeData, nextState);
    const nextTarget = nextRally.stamps.find((st) => st.spotId === spotId);
    if (nextTarget?.stamped) {
      recentFoodPhotoStampId = spotId;
    }
    const toastMsg = nextTarget?.stamped
      ? nextRally.isAllComplete
        ? `🎉 모든 먹거리 도장깨기 완료! (${nextRally.completedCount}/${nextRally.totalCount} · 100%)`
        : `🍽️ ${target?.name || '맛집'} 도장 체크! (${nextRally.completedCount}/${nextRally.totalCount})`
      : `${target?.name || '맛집'} 도장을 해제했습니다. (${nextRally.completedCount}/${nextRally.totalCount})`;
    commitState(nextState, toastMsg, { undoable: true });
    return;
  }

  if (action === 'trigger-food-stamp-photo') {
    const spotId = actionEl.dataset.spotId || '';
    if (!spotId) return;
    const cardRoot = actionEl.closest('.food-stamp-card') || mainEl;
    const inputEl = cardRoot?.querySelector(
      `input[data-food-stamp-photo-input="${escapeSelectorValue(spotId)}"]`,
    );
    inputEl?.click();
    return;
  }

  if (action === 'remove-food-stamp-photo') {
    const spotId = actionEl.dataset.spotId || '';
    if (!spotId) return;
    const activeProfileId = profileState?.activeProfileId || DEFAULT_PROFILE_ID;
    const detailsKey = actionEl.closest('details[data-details-key]')?.dataset?.detailsKey || 'sched-food-stamps';
    pendingOpenDetailsKeys.add(detailsKey);
    attachmentStore.remove(activeProfileId, toFoodStampStorageSlot(spotId)).catch(() => {});
    setFoodStampPreviewBlob(spotId, null);
    commitState(clearFoodStampPhotoMeta(state, spotId), '먹방 스탬프 사진을 삭제했습니다.');
    return;
  }

  if (action === 'toggle-skip') {
    const { spotId } = actionEl.dataset;
    const wasSkipped = state.skippedSpotIds.includes(spotId);
    const activeData = getActiveTripData();
    const spotDay = findDayBySpotId(activeData, spotId);
    const nextState = toggleSpotSkip(state, spotId);
    trackPromotedNowSpot(activeData, state, nextState);
    if (!wasSkipped) {
      openSpotDetails.delete(spotId);
      openSpotDrawers.delete(spotId);
      collapsedSpotDetails.add(spotId);
      pendingFocusSelector = resolvePostCollapseFocusSelector(spotDay, nextState, activeData);
    } else {
      collapsedSpotDetails.delete(spotId);
    }
    syncOverlayHistoryGuard();
    commitScheduleChangeWithDiff(
      spotId,
      nextState,
      wasSkipped ? '일정을 다시 활성화했습니다.' : '일정에서 뺐습니다. 목록 아래 또는 지난 일정에서 복구할 수 있습니다.',
      { undoable: true },
    );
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

  if (action === 'toggle-transit-guide') {
    const { spotId } = actionEl.dataset;
    if (!spotId) return;
    if (openTransitGuideSpotIds.has(spotId)) {
      openTransitGuideSpotIds.delete(spotId);
    } else {
      openTransitGuideSpotIds.add(spotId);
    }
    render();
    return;
  }

  if (action === 'toggle-details') {
    const { spotId } = actionEl.dataset;
    if (isCompactView) {
      if (openSpotDetails.has(spotId)) {
        openSpotDetails.delete(spotId);
      } else {
        openSpotDetails.add(spotId);
      }
    } else if (collapsedSpotDetails.has(spotId)) {
      collapsedSpotDetails.delete(spotId);
    } else {
      collapsedSpotDetails.add(spotId);
    }
    pendingFocusSelector = `#spot-card-${escapeSelectorValue(spotId)} .spot-summary-trigger`;
    recentToggledSpotId = spotId;
    syncOverlayHistoryGuard();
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

  if (action === 'set-now-spot') {
    const { spotId } = actionEl.dataset;
    commitState(setManualNowSpot(state, spotId), '선택한 스팟을 현재 일정(Now)으로 지정했습니다.');
    return;
  }

  if (action === 'clear-now-spot') {
    commitState(clearManualNowSpot(state), '자동 순서 기준 현재 일정으로 복귀했습니다.');
    return;
  }

  if (action === 'reset-day-order') {
    const { dayId } = actionEl.dataset;
    const activeData = getActiveTripData();
    const targetDay = activeData.days.find((d) => d.id === dayId);
    const anchorId = (targetDay ? getDayAllSpots(targetDay, state)[0]?.id : '') || '';
    const nextState = resetDaySpotOrder(state, dayId);
    trackPromotedNowSpot(activeData, state, nextState);
    commitScheduleChangeWithDiff(
      anchorId,
      nextState,
      '일정 순서를 기본 추천 순서로 초기화했습니다.',
    );
    return;
  }

  if (action === 'open-planb') {
    const openerTrigger =
      actionEl.closest?.('dialog.row-menu') && rowMenuOpenerRowEl
        ? rowMenuOpenerRowEl.querySelector(
            'button[data-action="open-planb"], button, a[href], summary, [tabindex]:not([tabindex="-1"])',
          ) || rowMenuOpenerRowEl
        : actionEl;
    if (!planBSheetSpotId) captureOverlayOpener('planb', openerTrigger);
    openPlanBSheetForSpot(actionEl.dataset.spotId, null);
    return;
  }

  if (action === 'clear-spot-visit-time') {
    applySpotVisitTime(actionEl.dataset.spotId, '');
    return;
  }

  if (action === 'set-spot-duration') {
    applySpotDuration(actionEl.dataset.spotId, actionEl.dataset.minutes);
    return;
  }

  if (action === 'clear-planb-search') {
    planBFoodSearchQuery = '';
    const inputEl = document.getElementById('planb-food-search-input');
    const clearBtn = document.getElementById('planb-food-search-clear');
    const listEl = document.getElementById('planb-options-list');
    const found = planBSheetSpotId ? findSpotById(planBSheetSpotId) : null;
    if (inputEl) inputEl.value = '';
    if (clearBtn) clearBtn.classList.add('hidden');
    if (listEl && found) {
      const activeData = getActiveTripData();
      const { day, spot } = found;
      const dayEval = evaluateDaySchedule(day, state, activeData);
      const resolved = dayEval.spots.find((item) => item.id === spot.id) || resolveSpotView(spot, state, day.id, activeData);
      const count = state.settings.travelerCount || 3;
      const categoryMetaMap = new Map(FOOD_CATEGORIES.map((c) => [c.id, c]));
      listEl.innerHTML = renderPlanBOptionCardsHtml({
        spot,
        day,
        dayEval,
        resolved,
        activeData,
        isFoodSpot: Boolean(spot.isFoodSpot),
        count,
        categoryMetaMap,
      });
      listEl.scrollTop = 0;
      hydrateOfficialOgPhotosInDom(listEl);
      scrollPlanBListToTop();
    } else {
      renderPlanBSheet();
      scrollPlanBListToTop();
    }
    inputEl?.focus?.();
    return;
  }

  if (action === 'select-food-category') {
    activeFoodCategory = actionEl.dataset.categoryId || 'all';
    renderPlanBSheet();
    scrollPlanBListToTop();
    return;
  }

  if (action === 'close-sheet') {
    planBSheetSpotId = null;
    renderPlanBSheet();
    syncOverlayHistoryGuard();
    restoreOverlayFocus('planb');
    return;
  }

  if (action === 'pick-planb') {
    const { spotId, planbId } = actionEl.dataset;
    planBSheetSpotId = null;
    syncOverlayHistoryGuard();
    triggerUiFeedback('planb', {
      spotId,
      label: planbId ? '✓ 교체됨!' : '↺ 복구됨!',
    });
    commitScheduleChangeWithDiff(
      spotId,
      selectPlanB(state, spotId, planbId || null),
      planbId ? '선택한 일정으로 교체하고 이후 동선을 자동 재계산했습니다!' : '원래 추천 일정으로 복구했습니다.',
    );
    restoreOverlayFocus('planb');
    return;
  }

  if (action === 'vote-spot-choice') {
    const { voteTarget, voteChoice, voteLabel } = actionEl.dataset;
    if (!activeSyncRoomCode || !voteTarget || (voteChoice !== 'go' && voteChoice !== 'hold')) {
      return;
    }
    const { voterKey, voterName } = getCompanionVoterIdentity();
    const nextState = toggleSpotVote(state, {
      targetKey: voteTarget,
      voterKey,
      voterName,
      choice: voteChoice,
    });
    const nextSummary = summarizeSpotVotes(nextState.spotVotes, voteTarget, voterKey);
    const labelPrefix = voteLabel ? `${voteLabel} ` : '';
    const toastMsg =
      nextSummary.myChoice === 'go'
        ? `👍 ${labelPrefix}'가자' 투표 완료 (가자 ${nextSummary.goCount} · 보류 ${nextSummary.holdCount})`
        : nextSummary.myChoice === 'hold'
          ? `⏸️ ${labelPrefix}'보류' 투표 완료 (가자 ${nextSummary.goCount} · 보류 ${nextSummary.holdCount})`
          : `↺ ${labelPrefix}투표를 취소했습니다.`;
    commitState(nextState, toastMsg);
    return;
  }

  if (action === 'set-companion-ping') {
    if (!activeSyncRoomCode) return;
    const statusId = actionEl.dataset.statusId || '';
    const { voterKey, voterName } = getCompanionVoterIdentity();
    const nextState = setCompanionStatusPing(state, {
      memberKey: voterKey,
      memberName: voterName,
      statusId,
      nowMs: Date.now(),
    });
    const statusMeta = COMPANION_PING_STATUSES.find((s) => s.id === statusId);
    const activePing = nextState?.companionStatusPings?.[voterKey];
    const msg = activePing && statusMeta
      ? `${statusMeta.icon} 내 상태 '${statusMeta.label}'를 동행 방에 공유했습니다.`
      : '↺ 내 동행 상태 공유를 해제했습니다.';
    commitState(nextState, msg);
    return;
  }

  if (action === 'toggle-companion-meetup-editor') {
    if (!activeSyncRoomCode) return;
    companionMeetupEditorOpen = !companionMeetupEditorOpen;
    render();
    return;
  }

  if (action === 'set-companion-meetup-quick') {
    if (!activeSyncRoomCode) return;
    const minutes = Number(actionEl.dataset.minutes || 0);
    if (!Number.isFinite(minutes) || minutes < 1) return;
    const editorInput = document.querySelector('form[data-form="companion-meetup-set"] input[name="place"]');
    const activeData = getActiveTripData();
    const nowInfo = getNowSpot(activeData, state);
    const cleanPlace =
      String(editorInput?.value || state?.companionMeetup?.place || nowInfo?.spot?.name || '').trim();
    const { voterName } = getCompanionVoterIdentity();
    const nextState = setCompanionMeetup(state, {
      place: cleanPlace,
      minutesFromNow: minutes,
      updatedBy: voterName,
      nowMs: Date.now(),
    });
    companionMeetupEditorOpen = false;
    commitState(
      nextState,
      `📍 집합 안내 설정: ${cleanPlace || '현 위치'} (${minutes}분 후)`,
    );
    return;
  }

  if (action === 'clear-companion-meetup') {
    if (!activeSyncRoomCode) return;
    companionMeetupEditorOpen = false;
    commitState(clearCompanionMeetup(state, Date.now()), '집합 장소·시간 설정을 초기화했습니다.');
    return;
  }

  if (action === 'toggle-skip-from-sheet') {
    const { spotId } = actionEl.dataset;
    const wasSkipped = state.skippedSpotIds.includes(spotId);
    const activeData = getActiveTripData();
    const spotDay = findDayBySpotId(activeData, spotId);
    const nextState = toggleSpotSkip(state, spotId);
    trackPromotedNowSpot(activeData, state, nextState);
    if (!wasSkipped) {
      openSpotDetails.delete(spotId);
      openSpotDrawers.delete(spotId);
      collapsedSpotDetails.add(spotId);
      pendingFocusSelector = resolvePostCollapseFocusSelector(spotDay, nextState, activeData);
    } else {
      collapsedSpotDetails.delete(spotId);
    }
    planBSheetSpotId = null;
    syncOverlayHistoryGuard();
    commitScheduleChangeWithDiff(
      spotId,
      nextState,
      wasSkipped ? '일정을 복구하고 시각·동선을 재계산했습니다.' : '일정을 뺐습니다. 이후 시각·동선·예산이 자동 조정됩니다.',
      { undoable: true },
    );
    if (wasSkipped) {
      restoreOverlayFocus('planb');
    } else {
      overlayOpenerMap.delete('planb');
    }
    return;
  }

  if (action === 'add-spot-chip') {
    const { spotId, amount } = actionEl.dataset;
    delete spotExpenseErrors[spotId];
    delete spotExpenseDrafts[spotId];
    const current = Number(state.spotExpenses[spotId] || 0);
    const nextAmount = current + Number(amount || 0);
    triggerUiFeedback('expense', { spotId, label: '💴 반영됨!' });
    commitState(setSpotExpense(state, spotId, nextAmount), `지출 ${formatJpy(nextAmount)} 기록됨`, { undoable: true });
    return;
  }

  if (action === 'use-estimated-expense') {
    const { spotId, amount } = actionEl.dataset;
    delete spotExpenseErrors[spotId];
    delete spotExpenseDrafts[spotId];
    const nextAmount = Number(amount || 0);
    triggerUiFeedback('expense', { spotId, label: '💴 반영됨!' });
    commitState(setSpotExpense(state, spotId, nextAmount), `예상 금액 ${formatJpy(nextAmount)} 반영됨`, { undoable: true });
    return;
  }

  if (action === 'open-phrase-translator') {
    pendingOpenDetailsKeys.add('cl-phrase');
    if (state.activeTab !== 'checklist') {
      if (typeof window !== 'undefined' && state.activeTab) {
        tabScrollPositions[state.activeTab] = getEffectiveWindowScrollY();
      }
      skipNextScrollRestore = true;
      state = setActiveTab(state, 'checklist');
      profileStore.saveActiveState(state);
      render();
    }
    const section = document.getElementById('phrase-translator-section');
    if (section) {
      if ('open' in section) section.open = true;
      scrollElementIntoViewSafe(section, { block: 'start' });
    }
    return;
  }

  if (action === 'filter-phrase-category') {
    activePhraseCategoryGroup = actionEl.dataset.categoryGroup || 'all';
    render();
    return;
  }

  if (action === 'speak-phrase') {
    const phraseId = actionEl.dataset.phraseId || '';
    const travelerCount = Number(state?.settings?.travelerCount || 3);
    const raw = (TRIP_DATA.diningPhrases || []).find((p) => p.id === phraseId);
    const formatted = formatDiningPhrase(raw, travelerCount);
    if (formatted) {
      playSpeechFeedback(formatted.jp, {
        lang: 'ja-JP',
        rate: 1.0,
        phraseId: formatted.id,
        isPartyCount: Boolean(formatted.isPartyCount),
      });
    }
    return;
  }

  if (action === 'speak-overlay') {
    const rate = Number(actionEl.dataset.rate || 1.0);
    if (activeCustomOverlay) {
      playSpeechFeedback(activeCustomOverlay.speakText || activeCustomOverlay.targetText, {
        lang: activeCustomOverlay.lang || 'ja-JP',
        rate,
        phraseId: activeCustomOverlay.phraseId || '',
      });
      return;
    }
    if (activePhraseId) {
      const travelerCount = Number(state?.settings?.travelerCount || 3);
      const raw = (TRIP_DATA.diningPhrases || []).find((p) => p.id === activePhraseId);
      const formatted = formatDiningPhrase(raw, travelerCount);
      if (formatted) {
        playSpeechFeedback(formatted.jp, {
          lang: 'ja-JP',
          rate,
          phraseId: formatted.id,
          isPartyCount: Boolean(formatted.isPartyCount),
        });
      }
    }
    return;
  }

  if (action === 'stop-speech') {
    stopAllSpeech();
    return;
  }

  if (action === 'set-speech-voice-gender') {
    const nextGender = sanitizeSpeechVoiceGender(actionEl.dataset.voiceGender, 'female');
    const fromOverlay = Boolean(actionEl.closest?.('#phrase-overlay'));
    activeSpeechVoiceGender = nextGender;
    saveSpeechVoiceGenderPref(nextGender);
    stopAllSpeech();
    render();
    if (activePhraseId || activeCustomOverlay) {
      renderPhraseOverlay();
      if (fromOverlay) {
        const overlayBtn = document.querySelector(
          `#phrase-overlay [data-action="set-speech-voice-gender"][data-voice-gender="${escapeSelectorValue(nextGender)}"]`,
        );
        overlayBtn?.focus?.({ preventScroll: true });
      }
    }
    showToast(
      nextGender === 'male'
        ? '👨 원어민 남자 목소리로 변경했습니다.'
        : '👩 원어민 여자 목소리로 변경했습니다.',
    );
    return;
  }

  if (action === 'copy-overlay-text') {
    let textToCopy = '';
    if (activeCustomOverlay) {
      textToCopy = activeCustomOverlay.copyText || activeCustomOverlay.targetText || '';
    } else if (activePhraseId) {
      const travelerCount = Number(state?.settings?.travelerCount || 3);
      const raw = (TRIP_DATA.diningPhrases || []).find((p) => p.id === activePhraseId);
      const formatted = formatDiningPhrase(raw, travelerCount);
      textToCopy = formatted?.jp || '';
    }
    textToCopy = sanitizeTaxiMultilineText(textToCopy);
    if (textToCopy) {
      copyWithFeedback(textToCopy, '문장을 클립보드에 복사했습니다!', '아래 문장을 복사해 사용하세요.');
    } else {
      showToast('복사할 주소나 문구가 없습니다.');
    }
    return;
  }

  if (action === 'swap-translate-dir') {
    stopAllSpeech();
    translatorUiState = {
      ...translatorUiState,
      direction: translatorUiState.direction === 'ja-ko' ? 'ko-ja' : 'ja-ko',
      translatedText: '',
      provider: '',
      status: 'idle',
      errorMessage: '',
    };
    render();
    return;
  }

  if (action === 'clear-translate') {
    stopAllSpeech();
    translatorUiState = {
      ...translatorUiState,
      sourceText: '',
      translatedText: '',
      provider: '',
      status: 'idle',
      errorMessage: '',
    };
    render();
    return;
  }

  if (action === 'toggle-voice-input') {
    if (!isSpeechRecognitionSupported(typeof window !== 'undefined' ? window : globalThis)) {
      showToast(
        inAppBrowserInfo.isInApp
          ? '인앱 브라우저에서는 음성 인식이 제한됩니다. 문장을 직접 입력하거나 파파고/구글 번역·외부 브라우저를 이용해 주세요.'
          : '이 브라우저에서는 음성 인식을 지원하지 않습니다. 문장을 직접 입력하거나 파파고/구글 번역을 이용해 주세요.',
      );
      return;
    }
    if (translatorUiState.isListening && activeSpeechRecognizer) {
      try {
        activeSpeechRecognizer.stop();
      } catch {
        // ignore
      }
      activeSpeechRecognizer = null;
      translatorUiState.isListening = false;
      render();
      return;
    }
    const lang = translatorUiState.direction === 'ja-ko' ? 'ja-JP' : 'ko-KR';
    const recognizer = createSpeechRecognizer({
      lang,
      win: typeof window !== 'undefined' ? window : globalThis,
      onResult(transcript) {
        if (transcript) {
          translatorUiState.sourceText = transcript;
          translatorUiState.isListening = false;
          activeSpeechRecognizer = null;
          runInAppTranslate();
        }
      },
      onEnd() {
        translatorUiState.isListening = false;
        activeSpeechRecognizer = null;
        if (translatorUiState.status !== 'loading') render();
      },
      onError(errCode) {
        translatorUiState.isListening = false;
        activeSpeechRecognizer = null;
        const speechMsg =
          errCode === 'not-allowed' || errCode === 'service-not-allowed'
            ? '마이크 권한이 차단되었습니다. 브라우저 설정에서 허용하거나 직접 입력해 주세요.'
            : errCode === 'no-speech'
              ? '음성이 들리지 않았습니다. 마이크 가까이에서 다시 말하거나 직접 입력해 주세요.'
              : errCode === 'audio-capture'
                ? '마이크를 찾지 못했습니다. 기기 마이크 연결을 확인하거나 직접 입력해 주세요.'
                : errCode === 'network'
                  ? '인터넷 연결이 불안정해 음성 인식을 진행하지 못했습니다. 네트워크를 확인하거나 직접 입력해 주세요.'
                  : '음성을 인식하지 못했습니다. 다시 시도하거나 문장을 직접 입력해 주세요.';
        showToast(speechMsg);
        render();
      },
    });
    if (!recognizer) {
      showToast('음성 인식을 시작하지 못했습니다. 문장을 직접 입력해 주세요.');
      return;
    }
    activeSpeechRecognizer = recognizer;
    translatorUiState.isListening = true;
    render();
    try {
      recognizer.start();
    } catch {
      activeSpeechRecognizer = null;
      translatorUiState.isListening = false;
      showToast('음성 인식을 시작하지 못했습니다. 문장을 직접 입력해 주세요.');
      render();
    }
    return;
  }

  if (action === 'run-translate') {
    runInAppTranslate();
    return;
  }

  if (action === 'speak-translated') {
    const rate = Number(actionEl.dataset.rate || 1.0);
    const lang = translatorUiState.direction === 'ja-ko' ? 'ko-KR' : 'ja-JP';
    playSpeechFeedback(translatorUiState.translatedText, { lang, rate });
    return;
  }

  if (action === 'copy-translated-text') {
    if (translatorUiState.translatedText) {
      copyWithFeedback(translatorUiState.translatedText, '번역 결과를 클립보드에 복사했습니다!', '아래 번역 결과를 복사해 사용하세요.');
    }
    return;
  }

  if (action === 'open-translated-overlay') {
    if (!translatorUiState.translatedText) return;
    stopAllSpeech();
    if (!activePhraseId && !activeCustomOverlay) captureOverlayOpener('phrase', actionEl);
    const isJaToKo = translatorUiState.direction === 'ja-ko';
    activePhraseId = null;
    activeCustomOverlay = {
      category: '실시간 번역',
      ko: isJaToKo ? '일본어 → 한국어 번역' : '한국어 → 일본어 번역',
      targetText: translatorUiState.translatedText,
      sourceLabel: translatorUiState.sourceText,
      lang: isJaToKo ? 'ko-KR' : 'ja-JP',
      note: '직원에게 화면을 보여주거나 🔊 버튼으로 음성 재생하세요.',
    };
    renderPhraseOverlay();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'open-phrase-overlay') {
    stopAllSpeech();
    if (!activePhraseId && !activeCustomOverlay) captureOverlayOpener('phrase', actionEl);
    if (actionEl.dataset.presentMode === '1' || actionEl.classList.contains('phrase-tile-main')) {
      phraseOverlayPresentMode = true;
    }
    activeCustomOverlay = null;
    activePhraseId = actionEl.dataset.phraseId || null;
    renderPhraseOverlay();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'open-quick-phrase') {
    stopAllSpeech();
    if (!activePhraseId && !activeCustomOverlay) captureOverlayOpener('phrase', actionEl);
    const activeData = getActiveTripData();
    const nowInfo = getNowSpot(activeData, state);
    const phrases = Array.isArray(TRIP_DATA.diningPhrases) ? TRIP_DATA.diningPhrases : [];
    const targetPhrase = nowInfo?.resolved?.isFoodSpot
      ? phrases.find((p) => p && p.id === 'phrase-party') || phrases[0]
      : phrases[0];
    activeCustomOverlay = null;
    activePhraseId = targetPhrase?.id || 'phrase-party';
    renderPhraseOverlay();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'jump-nearby-reco') {
    const activeData = getActiveTripData();
    const dest = activeData?.destination || resolveTripDestination(state);
    if (dest && dest.isOsaka === false) {
      showToast('현재 설정된 여행지에서는 오사카 주변 추천이 표시되지 않습니다.');
      return;
    }
    pendingOpenDetailsKeys.add('sched-nearby-reco');
    if (nearbyRecoUiState.kind === 'sight') {
      openNearbyRecoSection({
        anchor: nearbyRecoUiState.anchor || 'destination',
        zone: nearbyRecoUiState.zone || null,
        itemType: 'food',
      });
      return;
    }
    const section = document.getElementById('nearby-reco-section');
    if (section) {
      if ('open' in section) section.open = true;
      scrollElementIntoViewSafe(section, { block: 'start' });
      return;
    }
    openNearbyRecoSection({ anchor: 'destination', itemType: 'food' });
    return;
  }

  if (action === 'open-taxi-hotel-card') {
    stopAllSpeech();
    if (!activePhraseId && !activeCustomOverlay) captureOverlayOpener('phrase', actionEl);
    phraseOverlayPresentMode = true;
    const activeData = getActiveTripData();
    activePhraseId = null;
    activeCustomOverlay = buildSafeTaxiHotelOverlayPayload(activeData, state);
    renderPhraseOverlay();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'set-order-builder-party') {
    const size = Math.max(1, Math.min(4, Math.round(Number(actionEl.dataset.partySize || 3))));
    orderBuilderUiState.partySize = size;
    pendingOpenDetailsKeys.add('cl-phrase');
    render();
    return;
  }

  if (action === 'toggle-order-builder-option') {
    const optId = actionEl.dataset.optionId || '';
    orderBuilderUiState.optionIds = toggleOrderBuilderOption(orderBuilderUiState.optionIds, optId);
    pendingOpenDetailsKeys.add('cl-phrase');
    render();
    return;
  }

  if (action === 'reset-order-builder') {
    orderBuilderUiState.partySize = null;
    orderBuilderUiState.optionIds = [];
    pendingOpenDetailsKeys.add('cl-phrase');
    render();
    return;
  }

  if (action === 'speak-order-builder') {
    const defaultCount = Number(state?.settings?.travelerCount || 3);
    const partySize = orderBuilderUiState.partySize ?? defaultCount;
    const built = buildJapaneseOrderPhrase({
      partySize,
      optionIds: orderBuilderUiState.optionIds,
    });
    playSpeechFeedback(built.speakText, {
      lang: 'ja-JP',
      rate: 1.0,
    });
    return;
  }

  if (action === 'open-order-builder-overlay') {
    stopAllSpeech();
    if (!activePhraseId && !activeCustomOverlay) captureOverlayOpener('phrase', actionEl);
    phraseOverlayPresentMode = true;
    const defaultCount = Number(state?.settings?.travelerCount || 3);
    const partySize = orderBuilderUiState.partySize ?? defaultCount;
    const built = buildJapaneseOrderPhrase({
      partySize,
      optionIds: orderBuilderUiState.optionIds,
    });
    activePhraseId = null;
    activeCustomOverlay = {
      category: '주문 빌더',
      ko: built.ko,
      targetText: built.jp,
      speakText: built.speakText,
      copyText: built.jp,
      keyPron: built.pron,
      note: built.note,
      lang: 'ja-JP',
      hidePronPrefix: true,
    };
    renderPhraseOverlay();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'toggle-phrase-present-mode') {
    phraseOverlayPresentMode = !phraseOverlayPresentMode;
    renderPhraseOverlay();
    return;
  }

  if (action === 'toggle-phrase-high-contrast') {
    phraseOverlayHighContrast = !phraseOverlayHighContrast;
    renderPhraseOverlay();
    return;
  }

  if (action === 'focus-budget-expense-form') {
    if (userCollapsedDetailsKeys.delete('budget-expenses')) {
      saveUserCollapsedDetailsKeys();
    }
    const expDetails = document.querySelector('details[data-details-key="budget-expenses"]');
    if (expDetails) {
      expDetails.open = true;
      scrollElementIntoViewSafe(expDetails, { block: 'start' });
    }
    const targetInput =
      document.querySelector('form[data-form="extra-expense"] input[name="label"]') ||
      document.querySelector('form[data-form="extra-expense"] input[name="amountJpy"]');
    if (targetInput && typeof targetInput.focus === 'function') {
      targetInput.focus({ preventScroll: true });
    }
    return;
  }

  if (action === 'go-flight-tab-from-overlay') {
    activePhraseId = null;
    activeCustomOverlay = null;
    stopAllSpeech();
    renderPhraseOverlay();
    syncOverlayHistoryGuard();
    switchTab('flight');
    return;
  }

  if (action === 'prefill-quick-expense') {
    const formEl =
      actionEl.closest('.card-accordion-body')?.querySelector('form[data-form="extra-expense"]') ||
      document.querySelector('form[data-form="extra-expense"]');
    if (!formEl) return;
    const category = actionEl.dataset.category || '식비·편의점·간식';
    const label = actionEl.dataset.label || '';
    const amount = actionEl.dataset.amount || '';
    const catSelect = formEl.querySelector('select[name="category"]');
    const labelInput = formEl.querySelector('input[name="label"]');
    const amountInput = formEl.querySelector('input[name="amountJpy"]');
    if (catSelect) catSelect.value = category;
    if (labelInput) labelInput.value = label;
    if (amountInput) {
      amountInput.value = amount;
      amountInput.dispatchEvent(new Event('input', { bubbles: true }));
      amountInput.focus({ preventScroll: true });
    }
    showToast(`📝 ${label} ¥${Number(amount || 0).toLocaleString('ko-KR')} 채워 넣었습니다. + 지출 추가를 눌러 저장하세요.`);
    return;
  }

  if (action === 'close-phrase-overlay') {
    activePhraseId = null;
    activeCustomOverlay = null;
    phraseOverlayHighContrast = false;
    stopAllSpeech();
    renderPhraseOverlay();
    syncOverlayHistoryGuard();
    restoreOverlayFocus('phrase');
    return;
  }

  if (action === 'start-field-timer') {
    const minutes = Number(actionEl.dataset.minutes || 15);
    const label = actionEl.dataset.timerLabel || '';
    const nextTimer = createFieldTimerState({ minutes, label, nowMs: Date.now() });
    saveFieldTimerState(nextTimer);
    syncFieldTimerTick();
    refreshFieldTimerInDom(Date.now());
    showToast(`⏱️ ${nextTimer.presetMin}분 현장 타이머를 시작했습니다.`);
    return;
  }

  if (action === 'extend-field-timer') {
    const addMinutes = Number(actionEl.dataset.minutes || 5);
    const nextTimer = extendFieldTimerState(fieldTimerState, addMinutes, Date.now());
    saveFieldTimerState(nextTimer);
    syncFieldTimerTick();
    refreshFieldTimerInDom(Date.now());
    showToast(`⏱️ 현장 타이머를 +${addMinutes}분 연장했습니다.`);
    return;
  }

  if (action === 'stop-field-timer') {
    saveFieldTimerState(null);
    syncFieldTimerTick();
    refreshFieldTimerInDom(Date.now());
    showToast('현장 타이머를 종료했습니다.');
    return;
  }

  if (action === 'edit-extra-expense') {
    editingExpenseId = actionEl.dataset.expenseId || null;
    render();
    return;
  }

  if (action === 'cancel-edit-expense') {
    editingExpenseId = null;
    render();
    return;
  }

  if (action === 'toggle-extra-personal') {
    const expenseId = actionEl.dataset.expenseId;
    const target = state.extraExpenses.find((item) => item.id === expenseId);
    const nextIsPersonal = target ? !Boolean(target.isPersonal) : true;
    commitState(
      toggleExtraExpensePersonal(state, expenseId),
      nextIsPersonal ? '1인 개인 지출로 전환해 정산에서 제외했습니다.' : '공용 지출로 전환해 N빵 정산에 포함했습니다.',
    );
    return;
  }

  if (action === 'remove-extra-expense') {
    const expenseId = actionEl.dataset.expenseId;
    if (editingExpenseId === expenseId) {
      editingExpenseId = null;
    }
    commitState(removeExtraExpense(state, expenseId), '추가 지출을 삭제했습니다.');
    return;
  }

  if (action === 'toggle-sensitive') {
    state = toggleShowSensitive(state);
    render();
    return;
  }

  if (action === 'toggle-secret-edit') {
    showSecretEditForm = !showSecretEditForm;
    pendingOpenDetailsKeys.add('flight-section-secrets');
    render();
    return;
  }

  if (action === 'toggle-info-edit') {
    const editKey = actionEl.dataset.editKey || '';
    const detailsKey = actionEl.dataset.detailsKey || '';
    if (editKey) {
      if (editingInfoSections.has(editKey)) {
        editingInfoSections.delete(editKey);
      } else {
        editingInfoSections.add(editKey);
      }
    }
    if (detailsKey) {
      pendingOpenDetailsKeys.add(detailsKey);
    }
    render();
    return;
  }

  if (action === 'apply-rec-acc') {
    const rec = (TRIP_DATA.recommendedAccommodations || []).find((item) => item.id === actionEl.dataset.recId);
    if (rec) {
      clearBookingFormDrafts(['accommodation']);
      commitState(applyRecommendedAccommodation(state, rec), `${rec.name} 정보를 숙소 폼에 적용했습니다.`);
    }
    return;
  }

  if (action === 'apply-rec-clinic') {
    const rec = (TRIP_DATA.recommendedClinics || []).find((item) => item.id === actionEl.dataset.recId);
    if (rec) {
      clearBookingFormDrafts(['clinic-booking']);
      commitState(applyRecommendedClinic(state, rec), `${rec.name} 정보를 병원 폼에 입력했습니다.`);
    }
    return;
  }

  if (action === 'set-taxfree-rate') {
    taxFreeRate = Number(actionEl.dataset.rate) === 8 ? 8 : 10;
    for (const btn of document.querySelectorAll('[data-action="set-taxfree-rate"]')) {
      const active = Number(btn.dataset.rate) === taxFreeRate;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    const resultEl = document.getElementById('taxfree-result');
    if (resultEl) {
      resultEl.innerHTML = renderTaxFreeResultHtml(taxFreeAmountInput, taxFreeRate, state.settings.exchangeRate);
    }
    return;
  }

  if (action === 'set-taxfree-amount') {
    const rawAmt = actionEl.dataset.amount ?? '';
    if (actionEl.dataset.mode === 'add') {
      const current = Math.max(0, Number(taxFreeAmountInput) || 0);
      taxFreeAmountInput = String(current + Number(rawAmt || 0));
    } else {
      taxFreeAmountInput = String(rawAmt);
    }
    const inputEl = document.getElementById('taxfree-amount-input');
    if (inputEl) {
      inputEl.value = taxFreeAmountInput;
    }
    const resultEl = document.getElementById('taxfree-result');
    if (resultEl) {
      resultEl.innerHTML = renderTaxFreeResultHtml(taxFreeAmountInput, taxFreeRate, state.settings.exchangeRate);
    }
    return;
  }

  if (action === 'toggle-check') {
    const itemId = actionEl.dataset.itemId;
    commitState(toggleChecklistItem(state, itemId), '', {
      skipSyncPush: isPersonalChecklistItem(TRIP_DATA, itemId),
    });
    return;
  }

  if (action === 'toggle-check-skip') {
    const itemId = actionEl.dataset.itemId;
    if (!itemId) return;
    const wasSkipped = Array.isArray(state.skippedChecklistItems) && state.skippedChecklistItems.includes(itemId);
    commitState(
      toggleChecklistSkip(state, itemId),
      wasSkipped ? '준비물 목록으로 복원했습니다.' : '필요없음으로 제외했습니다.',
      { skipSyncPush: isPersonalChecklistItem(TRIP_DATA, itemId) },
    );
    return;
  }

  if (action === 'export-download' || action === 'export-download-from-reset') {
    const json = exportStateJson(state);
    let downloaded = false;
    try {
      if (typeof URL?.createObjectURL === 'function') {
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'osaka-3men-2n3d-backup.json';
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => {
          try {
            URL.revokeObjectURL(url);
          } catch {
            // ignore revoke error
          }
        }, 1500);
        downloaded = true;
      }
    } catch {
      downloaded = false;
    }
    if (action === 'export-download-from-reset') {
      resetModalBackedUp = true;
      renderResetConfirmModal();
    }
    if (downloaded) {
      showToast('백업 JSON 파일을 저장했습니다.');
    } else {
      copyWithFeedback(json, '파일 저장이 제한되어 백업 JSON을 클립보드에 복사했습니다.', '아래 백업 JSON을 복사해 보관하세요.');
    }
    return;
  }

  if (action === 'export-copy') {
    const json = exportStateJson(state);
    copyWithFeedback(json, '백업 JSON을 클립보드에 복사했습니다.', '아래 백업 JSON을 복사해 보관하세요.');
    return;
  }

  if (action === 'confirm-import-json') {
    if (!pendingJsonImport?.rawText) {
      pendingJsonImport = null;
      render();
      showToast('먼저 복원할 JSON을 불러오거나 입력해 주세요.');
      return;
    }
    const res = importTripJson(pendingJsonImport.rawText, TRIP_DATA, {
      currentState: state,
      confirmed: true,
    });
    if (!res.ok || !res.applied) {
      pendingJsonImport = {
        ...pendingJsonImport,
        ok: false,
        error: res.error || 'JSON 복원에 실패했습니다.',
        preview: null,
      };
      pendingOpenDetailsKeys.add('cl-backup');
      render();
      showToast(`${res.error || 'JSON 복원에 실패했습니다.'} 기존 데이터는 유지됩니다.`);
      return;
    }
    pendingJsonImport = null;
    pendingOpenDetailsKeys.add('cl-backup');
    commitState(res.state, '백업 데이터 복원을 완료했습니다!');
    return;
  }

  if (action === 'cancel-import-json') {
    pendingJsonImport = null;
    pendingOpenDetailsKeys.add('cl-backup');
    render();
    showToast('복원을 취소했습니다. 기존 데이터를 유지합니다.');
    return;
  }

  if (action === 'open-reset-modal') {
    if (!pendingResetScope) captureOverlayOpener('reset', actionEl);
    pendingResetScope = actionEl.dataset.resetScope || 'all';
    renderResetConfirmModal();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'close-reset-modal') {
    pendingResetScope = null;
    renderResetConfirmModal();
    syncOverlayHistoryGuard();
    restoreOverlayFocus('reset');
    return;
  }

  if (action === 'confirm-reset') {
    const scope = pendingResetScope || 'all';
    pendingResetScope = null;
    const activeProfileId = profileState?.activeProfileId || DEFAULT_PROFILE_ID;

    const clearFlightAttachmentsFromDevice = (profileId) => {
      clearAttachmentPreviewMemory('flight');
      attachmentStore.remove(profileId, 'flight').catch(() => {});
      for (const it of getFlightAttachments(state)) {
        attachmentStore.remove(profileId, toFlightStorageSlot(it.id)).catch(() => {});
      }
      ocrUiState.flight = { status: 'idle', progress: 0, message: '', parsed: null, rawText: '' };
      if (imageViewerSlot === 'flight') {
        imageViewerSlot = null;
        imageViewerAttachmentId = null;
        imageViewerZoomed = false;
        renderImageViewerModal();
      }
    };

    if (scope === 'visits') {
      clearRecentTimeShifts();
      syncOverlayHistoryGuard();
      commitState(resetVisitsOnly(state), '방문 완료·건너뜀·수동 Now 기록을 초기화했습니다.');
      restoreOverlayFocus('reset');
      return;
    }
    if (scope === 'expenses') {
      editingExpenseId = null;
      syncOverlayHistoryGuard();
      commitState(resetExpensesOnly(state), '스팟 및 추가 지출 내역을 초기화했습니다.');
      restoreOverlayFocus('reset');
      return;
    }
    if (scope === 'flight') {
      clearFlightAttachmentsFromDevice(activeProfileId);
      clearBookingFormDrafts(
        [
          'wizard-flight-setup',
          'flight-booking-edit',
          'add-flight-ticket',
          'booking-secrets',
          'flight-cost',
          'paste-booking-parse:flight',
        ],
        activeProfileId,
      );
      wizardPassengerExtraRows = 0;
      showSecretEditForm = false;
      editingInfoSections.delete('flight-booking');
      editingInfoSections.delete('flight-cost');
      syncOverlayHistoryGuard();
      let nextState = clearFlightBookingInfo(state);
      if (!hasUserTripPlan(nextState)) {
        nextState = dismissQuickGuide(nextState, false);
      }
      commitState(nextState, '입력한 항공권 정보와 첨부 이미지를 모두 지웠습니다.');
      restoreOverlayFocus('reset');
      return;
    }
    if (scope === 'accommodation') {
      clearAttachmentPreviewMemory('accommodation');
      clearBookingFormDrafts(['accommodation', 'paste-booking-parse:accommodation'], activeProfileId);
      attachmentStore.remove(activeProfileId, 'accommodation').catch(() => {});
      ocrUiState.accommodation = { status: 'idle', progress: 0, message: '', parsed: null, rawText: '' };
      if (imageViewerSlot === 'accommodation') {
        imageViewerSlot = null;
        imageViewerAttachmentId = null;
        imageViewerZoomed = false;
        renderImageViewerModal();
      }
      editingInfoSections.delete('accommodation');
      syncOverlayHistoryGuard();
      let nextState = clearAccommodationInfo(state);
      if (!hasUserTripPlan(nextState)) {
        nextState = dismissQuickGuide(nextState, false);
      }
      commitState(nextState, '입력한 숙소 정보와 첨부 이미지를 지웠습니다.');
      restoreOverlayFocus('reset');
      return;
    }
    if (scope === 'clinic') {
      clearAttachmentPreviewMemory('clinic');
      clearBookingFormDrafts(['clinic-booking', 'paste-booking-parse:clinic'], activeProfileId);
      attachmentStore.remove(activeProfileId, 'clinic').catch(() => {});
      ocrUiState.clinic = { status: 'idle', progress: 0, message: '', parsed: null, rawText: '' };
      if (imageViewerSlot === 'clinic') {
        imageViewerSlot = null;
        imageViewerAttachmentId = null;
        imageViewerZoomed = false;
        renderImageViewerModal();
      }
      editingInfoSections.delete('clinic-booking');
      syncOverlayHistoryGuard();
      let nextState = clearClinicBookingInfo(state);
      if (!hasUserTripPlan(nextState)) {
        nextState = dismissQuickGuide(nextState, false);
      }
      commitState(nextState, '입력한 병원 예약 정보와 첨부 이미지를 지웠습니다.');
      restoreOverlayFocus('reset');
      return;
    }
    if (scope === 'basic-info') {
      clearBookingFormDrafts(
        ['basic-info-sheet', 'quick-onboarding', 'integrated-settings', 'budget-settings'],
        activeProfileId,
      );
      editingInfoSections.delete('budget-settings');
      editingInfoSections.delete('integrated-settings');
      syncOverlayHistoryGuard();
      commitState(clearTripBasicInfo(state), '여행 기간·예산·항공권 금액·동행자 이름을 비웠습니다.');
      if (basicInfoSheetOpen) {
        renderBasicInfoSheet({ force: true });
      }
      restoreOverlayFocus('reset');
      return;
    }
    if (scope === 'bookings') {
      clearFlightAttachmentsFromDevice(activeProfileId);
      dirtyDraftFormKeys.clear();
      bookingDraftStore.clearAllDrafts(activeProfileId);
      clearAttachmentPreviewMemory('accommodation');
      clearAttachmentPreviewMemory('clinic');
      attachmentStore.remove(activeProfileId, 'accommodation').catch(() => {});
      attachmentStore.remove(activeProfileId, 'clinic').catch(() => {});
      ocrUiState.accommodation = { status: 'idle', progress: 0, message: '', parsed: null, rawText: '' };
      ocrUiState.clinic = { status: 'idle', progress: 0, message: '', parsed: null, rawText: '' };
      if (ATTACHMENT_SLOTS.includes(imageViewerSlot)) {
        imageViewerSlot = null;
        imageViewerAttachmentId = null;
        imageViewerZoomed = false;
        renderImageViewerModal();
      }
      wizardPassengerExtraRows = 0;
      showSecretEditForm = false;
      editingInfoSections.delete('flight-booking');
      editingInfoSections.delete('flight-cost');
      syncOverlayHistoryGuard();
      let nextState = resetBookingsOnly(state);
      if (!hasUserTripPlan(nextState)) {
        nextState = dismissQuickGuide(nextState, false);
      }
      commitState(nextState, '입력한 항공권·숙소·병원·기간 정보를 모두 지웠습니다.');
      restoreOverlayFocus('reset');
      return;
    }
    const allResetOpener = overlayOpenerMap.get('reset');
    activeDrag = null;
    setDragScrollLock(false);
    pendingFocusSelector = null;
    overlayOpenerMap.clear();
    activePhraseId = null;
    editingExpenseId = null;
    lastUndoSnapshot = null;
    expandedPastDays.clear();
    expandedCompletedChecklists.clear();
    for (const k of Object.keys(spotExpenseErrors)) delete spotExpenseErrors[k];
    for (const k of Object.keys(spotExpenseDrafts)) delete spotExpenseDrafts[k];
    clearRecentTimeShifts();
    openSpotDrawers.clear();
    openSpotDetails.clear();
    collapsedSpotDetails.clear();
    for (const k of Object.keys(tabScrollPositions)) {
      delete tabScrollPositions[k];
    }
    const validProfileIds = (profileState?.profiles || []).map((p) => p.id);
    clearAttachmentPreviewMemory();
    clearVjwQrPreviewMemory();
    vjwModalOpen = false;
    revealedLockerPins.clear();
    imageViewerSlot = null;
    imageViewerAttachmentId = null;
    imageViewerZoomed = false;
    wizardPassengerExtraRows = 0;
    keepFlightWizardOpen = false;
    renderImageViewerModal();
    renderVjwQrModal();
    attachmentStore
      .removeByProfile(activeProfileId)
      .then(() => attachmentStore.pruneOrphans(validProfileIds))
      .catch(() => {});
    showSecretEditForm = false;
    editingInfoSections.clear();
    pendingScrollAnchorSelector = null;
    dirtyDraftFormKeys.clear();
    bookingDraftStore.clearAllDrafts(activeProfileId);
    profileStore.clearActiveProfile();
    syncOverlayHistoryGuard();
    commitState(resetTripState(TRIP_DATA), '현재 사람 프로필의 모든 여행 기록과 첨부 이미지를 초기화했습니다.');
    if (allResetOpener) {
      overlayOpenerMap.set('reset', allResetOpener);
    }
    restoreOverlayFocus('reset');
    return;
  }

  if (action === 'toggle-profile-add') {
    showProfileAddForm = !showProfileAddForm;
    renderProfileBar();
    return;
  }

  if (action === 'switch-profile') {
    const targetId = actionEl.dataset.profileId || '';
    if (!targetId || targetId === profileState.activeProfileId) return;
    flushVisibleBookingFormDrafts();
    const prevSaveRes = profileStore.saveActiveState(state);
    const res = profileStore.switchProfile(targetId, TRIP_DATA);
    if (!res.ok) {
      showToast('선택한 사람 기록으로 전환하지 못했습니다. 잠시 후 다시 시도해 주세요.');
      return;
    }
    const prevHealth = storageHealth;
    resetTransientUiForProfileSwitch();
    showProfileAddForm = false;
    state = res.state;
    profileState = {
      activeProfileId: res.profileId,
      profiles: res.profiles,
    };
    if (bookingDraftStore.hasDraft(res.profileId, 'booking-secrets')) {
      showSecretEditForm = true;
    }
    storageHealth = resolveProfileTransitionStorageHealth({
      prevHealth,
      saveRes: prevSaveRes,
      loadRes: res,
      metaUsedMemoryFallback: res.metaUsedMemoryFallback,
    });
    hydrateActiveProfileAttachments();
    render();
    showToast(`👤 ${res.profile.name} 기록으로 전환했습니다.`);
    return;
  }

  if (action === 'delete-profile') {
    const targetId = actionEl.dataset.profileId || '';
    const target = profileState.profiles.find((p) => p.id === targetId);
    const targetName = target ? target.name : '선택한 프로필';
    const res = profileStore.deleteProfile(targetId, TRIP_DATA);
    if (!res.ok) {
      showToast(res.message || '프로필을 삭제할 수 없습니다.');
      return;
    }
    const prevHealth = storageHealth;
    resetTransientUiForProfileSwitch();
    showProfileAddForm = false;
    state = res.loadResult.state;
    profileState = {
      activeProfileId: res.activeProfileId,
      profiles: res.profiles,
    };
    storageHealth = resolveProfileTransitionStorageHealth({
      prevHealth,
      loadRes: res.loadResult,
      metaUsedMemoryFallback: res.metaUsedMemoryFallback,
    });
    const validProfileIds = (res.profiles || []).map((p) => p.id);
    bookingDraftStore.clearAllDrafts(targetId);
    bookingDraftStore.pruneOrphans(validProfileIds);
    if (bookingDraftStore.hasDraft(res.activeProfileId, 'booking-secrets')) {
      showSecretEditForm = true;
    }
    attachmentStore
      .removeByProfile(targetId)
      .then(() => attachmentStore.pruneOrphans(validProfileIds))
      .catch(() => {});
    hydrateActiveProfileAttachments();
    render();
    showToast(`🗑️ ${targetName} 기록을 삭제하고 ${res.profile.name} 기록으로 전환했습니다.`);
    return;
  }

  if (action === 'reset-all') {
    if (!pendingResetScope) captureOverlayOpener('reset', actionEl);
    pendingResetScope = 'all';
    renderResetConfirmModal();
    syncOverlayHistoryGuard();
  }
});

function validateClockTimeInput(rawTime, { required = false } = {}) {
  const trimmed = String(rawTime ?? '').trim();
  if (!trimmed) {
    return required
      ? { ok: false, minutes: null, formatted: '', error: '방문 시각을 00:00~23:59 형식으로 입력해 주세요.' }
      : { ok: true, minutes: null, formatted: '', error: '' };
  }
  const mins = parseTimeToMinutes(trimmed);
  if (mins === null || mins < 0 || mins >= 1440) {
    return { ok: false, minutes: null, formatted: '', error: '시각은 00:00~23:59 형식(예: 15:30)으로 입력해 주세요.' };
  }
  return { ok: true, minutes: mins, formatted: formatMinutesToTime(mins), error: '' };
}

function clearInlineFieldError(inputEl) {
  if (!inputEl) return;
  inputEl.classList.remove('is-invalid');
  inputEl.removeAttribute('aria-invalid');
  inputEl.removeAttribute('aria-describedby');
  const fieldName = String(inputEl.name || '');
  const holder = inputEl.closest('.field-label') || inputEl.closest('form') || inputEl.parentElement;
  if (!holder || !fieldName) return;
  for (const errEl of holder.querySelectorAll('.field-error-text[data-field-error-for]')) {
    if (errEl.dataset.fieldErrorFor === fieldName) {
      errEl.remove();
    }
  }
}

function clearFormInlineErrors(form) {
  if (!form) return;
  for (const el of form.querySelectorAll('.is-invalid')) {
    el.classList.remove('is-invalid');
    el.removeAttribute('aria-invalid');
    el.removeAttribute('aria-describedby');
  }
  for (const errEl of form.querySelectorAll('.field-error-text[data-field-error-for]')) {
    errEl.remove();
  }
}

function applyFormInlineErrors(form, fieldErrors = []) {
  if (!form) return null;
  clearFormInlineErrors(form);
  let firstInvalidInput = null;
  const formTag = String(form.dataset?.form || 'form').replace(/[^a-zA-Z0-9_-]/g, '');

  for (const item of fieldErrors) {
    const fieldName = String(item?.name || '');
    const message = String(item?.message || '');
    if (!fieldName || !message) continue;
    const inputEl =
      Array.from(form.querySelectorAll('[name]')).find(
        (el) => el.name === fieldName && el.type !== 'hidden',
      ) || null;
    if (!inputEl) continue;

    if (!firstInvalidInput) firstInvalidInput = inputEl;
    const errId = `err-${formTag}-${fieldName.replace(/[^a-zA-Z0-9_-]/g, '')}-${Math.random().toString(36).slice(2, 6)}`;
    inputEl.classList.add('is-invalid');
    inputEl.setAttribute('aria-invalid', 'true');
    inputEl.setAttribute('aria-describedby', errId);

    const errEl = document.createElement('div');
    errEl.id = errId;
    errEl.className = 'field-error-text';
    errEl.setAttribute('role', 'alert');
    errEl.setAttribute('aria-live', 'assertive');
    errEl.setAttribute('aria-atomic', 'true');
    errEl.dataset.fieldErrorFor = fieldName;
    errEl.textContent = `⚠️ ${message}`;

    const labelHolder = inputEl.closest('.field-label');
    if (labelHolder) {
      labelHolder.appendChild(errEl);
    } else {
      const rowHolder = inputEl.closest('.input-row');
      if (rowHolder && rowHolder.parentElement) {
        rowHolder.insertAdjacentElement('afterend', errEl);
      } else {
        inputEl.insertAdjacentElement('afterend', errEl);
      }
    }
  }

  if (firstInvalidInput) {
    try {
      if (typeof firstInvalidInput.scrollIntoView === 'function') {
        firstInvalidInput.scrollIntoView({ behavior: 'auto', block: 'nearest' });
      }
    } catch {
      // ignore scrollIntoView errors
    }
    try {
      firstInvalidInput.focus({ preventScroll: true });
    } catch {
      try {
        firstInvalidInput.focus();
      } catch {
        // ignore focus errors
      }
    }
    if (firstInvalidInput.value && typeof firstInvalidInput.select === 'function' && firstInvalidInput.type !== 'time') {
      try {
        firstInvalidInput.select();
      } catch {
        // ignore selection errors
      }
    }
  }
  return firstInvalidInput;
}

document.addEventListener('submit', (event) => {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();
  if (isImeComposing) return;

  const formType = form.dataset.form;
  const formData = new FormData(form);
  pendingScrollAnchorSelector = captureInteractionAnchor(form);

  if (formType === 'palette-quick-expense') {
    const rawAmount = Number(String(formData.get('amountJpy') || '').replace(/[^\d]/g, ''));
    if (!Number.isFinite(rawAmount) || rawAmount < 1) {
      showToast('지출 금액을 1엔 이상 입력해 주세요.');
      return;
    }
    const label = String(formData.get('label') || '').trim() || '빠른 현장 지출';
    const category = String(formData.get('category') || '식비·편의점·간식').trim();
    const dayId = state.activeDayId || getActiveTripData()?.days?.[0]?.id || 'day1';
    const nextState = addExtraExpense(state, {
      label,
      amountJpy: Math.round(rawAmount),
      dayId,
      category,
    });
    commandPaletteOpen = false;
    commandPaletteState.quickExpenseOpen = false;
    commandPaletteState.expenseAmountJpy = '';
    commandPaletteState.expenseLabel = '';
    renderCommandPaletteModal();
    syncOverlayHistoryGuard();
    triggerUiFeedback('expense', { label: '💴 지출 등록!' });
    commitState(nextState, `💴 ${label} ${formatJpy(Math.round(rawAmount))}을(를) 등록했습니다.`, { undoable: true });
    restoreOverlayFocus('command-palette');
    return;
  }

  if (formType === 'taxfree-calc-add') {
    const rawAmount = Math.round(Number(String(formData.get('amountJpy') || taxFreeCalcUiState.draftAmountJpy || '').replace(/[^\d]/g, '')));
    if (!Number.isFinite(rawAmount) || rawAmount < 1) {
      showToast('품목 금액을 1엔 이상 입력해 주세요.');
      return;
    }
    const cleanName = String(formData.get('name') || taxFreeCalcUiState.draftName || '').replace(/\s+/g, ' ').trim() || '면세 쇼핑 품목';
    const isConsumable = taxFreeCalcUiState.draftIsConsumable !== false;
    const existing = taxFreeCalcUiState.items.find(
      (it) => it.name === cleanName && it.amountJpy === rawAmount && it.isConsumable === isConsumable,
    );
    if (existing) {
      existing.qty = Math.min(99, existing.qty + 1);
    } else {
      const nextId = `tf-${taxFreeCalcUiState.nextSeq}`;
      taxFreeCalcUiState.nextSeq += 1;
      taxFreeCalcUiState.items.push({
        id: nextId,
        name: cleanName.slice(0, 48),
        amountJpy: rawAmount,
        qty: 1,
        isConsumable,
      });
    }
    taxFreeCalcUiState.draftName = '';
    taxFreeCalcUiState.draftAmountJpy = '';
    renderTaxFreeCalcSheet();
    showToast(`🛍️ ${cleanName} (${formatJpy(rawAmount)}) 추가됨`);
    return;
  }

  if (formType === 'companion-meetup-set') {
    if (!activeSyncRoomCode) return;
    const rawPlace = String(formData.get('place') || '').replace(/\s+/g, ' ').trim();
    const { voterName } = getCompanionVoterIdentity();
    const hasExistingTarget = Boolean(state?.companionMeetup?.targetAtMs);
    const nextState = setCompanionMeetup(state, {
      place: rawPlace,
      minutesFromNow: hasExistingTarget ? null : 15,
      updatedBy: voterName,
      nowMs: Date.now(),
    });
    companionMeetupEditorOpen = false;
    commitState(
      nextState,
      `📍 집합 장소를 '${rawPlace || '현 위치'}'(으)로 공유했습니다.`,
    );
    return;
  }

  if (formType === 'add-custom-spot') {
    const { dayId } = form.dataset;
    const name = String(formData.get('name') || '').trim();
    const rawTime = String(formData.get('time') || '');
    const timeCheck = validateClockTimeInput(rawTime, { required: false });
    const rawDuration = String(formData.get('durationMin') ?? '').trim();
    const parsedDuration = rawDuration === '' ? 45 : Number(rawDuration);
    const rawEstimated = String(formData.get('estimatedJpy') ?? '').trim();
    const parsedEstimated = rawEstimated === '' ? 0 : Number(rawEstimated);

    const errors = [];
    if (!name) {
      errors.push({ name: 'name', message: '추가할 장소 이름을 입력해 주세요.' });
    }
    if (!timeCheck.ok) {
      errors.push({ name: 'time', message: timeCheck.error });
    }
    if (rawDuration !== '' && (!Number.isFinite(parsedDuration) || parsedDuration < 15 || parsedDuration > 360)) {
      errors.push({ name: 'durationMin', message: '소요 시간은 15~360분 사이로 입력해 주세요.' });
    }
    if (rawEstimated !== '' && (!Number.isFinite(parsedEstimated) || parsedEstimated < 0)) {
      errors.push({ name: 'estimatedJpy', message: '예상 비용은 0 이상 숫자로 입력해 주세요.' });
    }
    if (errors.length > 0) {
      applyFormInlineErrors(form, errors);
      showToast(errors[0].message, { tone: 'error' });
      return;
    }

    const spotType = String(formData.get('spotType') || 'restaurant');
    const mapQuery = String(formData.get('mapQuery') || '').trim();
    if (
      isDuplicateAdditiveSubmit(
        'add-custom-spot',
        `${dayId}|${name}|${spotType}|${timeCheck.formatted}|${parsedDuration}|${parsedEstimated}|${mapQuery}`,
      )
    ) {
      return;
    }

    clearFormInlineErrors(form);
    const nextState = addCustomAddedSpot(state, dayId, {
      name,
      spotType,
      time: timeCheck.formatted,
      durationMin: parsedDuration,
      estimatedJpy: parsedEstimated,
      mapQuery,
    });
    commitState(nextState, '새 스팟을 일정에 추가했습니다.');
    return;
  }

  if (formType === 'spot-expense') {
    const { spotId } = form.dataset;
    const rawAmount = String(formData.get('amountJpy') ?? '');
    const validation = validateSpotExpenseInput(rawAmount);
    if (!validation.ok) {
      spotExpenseErrors[spotId] = validation.error;
      spotExpenseDrafts[spotId] = rawAmount;
      render();
      showToast(validation.error, { tone: 'error' });
      return;
    }
    delete spotExpenseErrors[spotId];
    delete spotExpenseDrafts[spotId];
    const nextAmount = validation.valueJpy || 0;
    if (!validation.isEmpty) {
      triggerUiFeedback('expense', { spotId, label: '💴 저장됨!' });
    }
    commitState(
      setSpotExpense(state, spotId, nextAmount),
      validation.isEmpty ? '스팟 지출을 비웠습니다.' : `스팟 지출 ${formatJpy(validation.valueJpy)}을 저장했습니다.`,
      { undoable: true },
    );
    return;
  }

  if (formType === 'spot-note') {
    const { spotId } = form.dataset;
    const note = String(formData.get('note') || '').trim();
    commitState(setSpotNote(state, spotId, note), note ? '현장 메모를 저장했습니다.' : '현장 메모를 비웠습니다.');
    return;
  }

  if (formType === 'spot-review') {
    const { spotId } = form.dataset;
    const comment = String(formData.get('comment') || '').trim();
    commitState(
      setSpotReview(state, spotId, { comment }),
      comment ? '⭐ 한 줄 후기를 저장했습니다.' : '한 줄 후기를 비웠습니다.',
    );
    return;
  }

  if (formType === 'spot-visit-time' || formType === 'spot-hotel-depart') {
    const timeCheck = validateClockTimeInput(formData.get('time'), { required: true });
    if (!timeCheck.ok || timeCheck.minutes === null) {
      applyFormInlineErrors(form, [{ name: 'time', message: timeCheck.error }]);
      showToast(timeCheck.error, { tone: 'error' });
      return;
    }
    clearFormInlineErrors(form);
    const legMin = formType === 'spot-hotel-depart' ? Number(form.dataset.legMin) || 0 : 0;
    applySpotVisitTime(form.dataset.spotId, formatMinutesToTime((timeCheck.minutes + legMin) % 1440));
    return;
  }

  if (formType === 'spot-duration') {
    applySpotDuration(form.dataset.spotId, formData.get('durationMin'));
    return;
  }

  if (formType === 'custom-spot') {
    const { spotId } = form.dataset;
    const nextName = String(formData.get('name') || '').trim();
    const visibleDurationEl = form.querySelector('input[name="durationMin"]:not([type="hidden"])');
    const rawDuration = String(formData.get('durationMin') ?? '').trim();
    const parsedDuration = Number(rawDuration);
    const rawEstimated = String(formData.get('estimatedJpy') ?? '').trim();
    const parsedEstimated = Number(rawEstimated);

    const errors = [];
    if (!nextName) {
      errors.push({ name: 'name', message: '변경할 장소 이름을 입력해 주세요.' });
    }
    if (visibleDurationEl && (!rawDuration || !Number.isFinite(parsedDuration) || parsedDuration < 15 || parsedDuration > 360)) {
      errors.push({ name: 'durationMin', message: '소요 시간은 15~360분 사이로 입력해 주세요.' });
    }
    if (rawEstimated === '' || !Number.isFinite(parsedEstimated) || parsedEstimated < 0) {
      errors.push({ name: 'estimatedJpy', message: '예상 비용은 0 이상 숫자로 입력해 주세요.' });
    }
    if (errors.length > 0) {
      applyFormInlineErrors(form, errors);
      showToast(errors[0].message, { tone: 'error' });
      return;
    }

    clearFormInlineErrors(form);
    const nextMapQuery = resolveCustomSpotMapQuery({
      prevName: form.dataset.prevName || '',
      prevMapQuery: form.dataset.prevMapQuery || '',
      nextName,
      rawMapQuery: String(formData.get('mapQuery') || ''),
    });
    planBSheetSpotId = null;
    syncOverlayHistoryGuard();
    triggerUiFeedback('planb', { spotId, label: '✓ 수정됨!' });
    commitScheduleChangeWithDiff(
      spotId,
      setCustomSpot(state, spotId, {
        name: nextName,
        durationMin: parsedDuration,
        estimatedJpy: parsedEstimated,
        mapQuery: nextMapQuery,
      }),
      '일정을 수정했습니다. 이후 시각·경로·예산이 자동 재계산되었습니다.',
    );
    restoreOverlayFocus('planb');
    return;
  }

  if (formType === 'payer-expense') {
    const payer = String(formData.get('payer') || '').trim();
    const label = String(formData.get('label') || '').trim();
    const amountJpy = formData.get('amountJpy');
    const isPersonal = Boolean(formData.get('isPersonal'));
    if (
      Number(amountJpy) > 0 &&
      isDuplicateAdditiveSubmit('payer-expense', `${payer}|${label}|${Number(amountJpy)}|${isPersonal}`)
    ) {
      return;
    }
    const nextState = addExtraExpense(state, {
      dayId: state.activeDayId || 'day1',
      category: '식비·편의점·간식',
      payer,
      label,
      amountJpy,
      isPersonal,
    });
    if (nextState !== state) {
      triggerUiFeedback('expense', { label: '💴 저장됨!' });
    }
    commitState(
      nextState,
      isPersonal ? '개인 지출(정산 제외)을 기록했습니다.' : payer ? `${payer} 지출을 합산했습니다.` : '지출 내역을 추가했습니다.',
    );
    return;
  }

  if (formType === 'extra-expense') {
    const isPersonal = Boolean(formData.get('isPersonal'));
    const dayId = String(formData.get('dayId') || 'day1');
    const category = String(formData.get('category') || '기타');
    const payer = String(formData.get('payer') || '').trim();
    const label = String(formData.get('label') || '').trim();
    const amountJpy = formData.get('amountJpy');
    if (
      Number(amountJpy) > 0 &&
      isDuplicateAdditiveSubmit('extra-expense', `${dayId}|${category}|${payer}|${label}|${Number(amountJpy)}|${isPersonal}`)
    ) {
      return;
    }
    const nextState = addExtraExpense(state, {
      dayId,
      category,
      payer,
      label,
      amountJpy,
      isPersonal,
    });
    if (nextState !== state) {
      triggerUiFeedback('expense', { label: '💴 저장됨!' });
    }
    commitState(nextState, isPersonal ? '1인 개인 지출(정산 제외)을 추가했습니다.' : '지출 내역을 추가했습니다.');
    return;
  }

  if (formType === 'menu-scan-register') {
    const isPersonal = Boolean(formData.get('isPersonal'));
    const dayId = String(formData.get('dayId') || state?.activeDayId || 'day1');
    const category = String(formData.get('category') || '식비·편의점·간식');
    const payer = String(formData.get('payer') || '').trim();
    const label = String(formData.get('label') || '').trim();
    const amountJpy = Number(formData.get('amountJpy'));
    if (!Number.isFinite(amountJpy) || amountJpy <= 0) {
      showToast('금액은 1엔 이상으로 입력해 주세요.', { tone: 'error' });
      return;
    }
    const cleanLabel = label || (category === '쇼핑·기념품' ? '오사카 쇼핑' : '오사카 식당 식사');
    if (
      isDuplicateAdditiveSubmit(
        'menu-scan-register',
        `${dayId}|${category}|${payer}|${cleanLabel}|${Math.round(amountJpy)}|${isPersonal}`,
      )
    ) {
      return;
    }
    const nextState = addExtraExpense(state, {
      dayId,
      category,
      payer,
      label: cleanLabel,
      amountJpy,
      isPersonal,
    });
    if (nextState !== state) {
      triggerUiFeedback('expense', { label: '💴 스캔 등록!' });
    }
    menuScanSheetOpen = false;
    resetMenuScanUiState();
    renderMenuScanSheet();
    syncOverlayHistoryGuard();
    commitState(
      setActiveTab(nextState, 'budget'),
      `🧾 ${cleanLabel} ${formatJpy(Math.round(amountJpy))}을(를) 지출에 등록했습니다.`,
      { undoable: true },
    );
    restoreOverlayFocus('menu-scan');
    return;
  }

  if (formType === 'edit-extra-expense') {
    const { expenseId } = form.dataset;
    const parsedAmount = Number(formData.get('amountJpy'));
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      showToast('금액은 1엔 이상으로 입력해 주세요.', { tone: 'error' });
      return;
    }
    editingExpenseId = null;
    const nextState = updateExtraExpense(state, expenseId, {
      dayId: String(formData.get('dayId') || 'day1'),
      category: String(formData.get('category') || '기타'),
      payer: String(formData.get('payer') || ''),
      label: String(formData.get('label') || ''),
      amountJpy: parsedAmount,
      isPersonal: Boolean(formData.get('isPersonal')),
    });
    triggerUiFeedback('expense', { label: '💴 저장됨!' });
    commitState(nextState, '지출 내역을 수정했습니다.');
    return;
  }

  if (formType === 'flight-cost') {
    const flightConv = syncFlightCostFormInputs(form);
    const flightCostKrw = flightConv ? flightConv.totalKrw : Number(formData.get('flightCostKrw'));
    editingInfoSections.delete('flight-cost');
    clearBookingFormDrafts(['flight-cost']);
    commitState(
      updateSettings(state, { flightCostKrw }),
      flightCostKrw > 0 ? '항공권 금액을 저장해 예산·정산에 반영했습니다.' : '항공권 금액을 0원으로 저장했습니다.',
    );
    return;
  }

  if (formType === 'budget-settings') {
    const conv = syncBudgetEditorFormInputs(form);
    const travelerCount = Number(formData.get('travelerCount'));
    const krwPer100 = Number(formData.get('krwPer100'));
    const totalBudgetJpy = conv ? conv.totalJpy : Number(formData.get('totalBudgetJpy'));
    const totalBudgetKrw = conv
      ? conv.totalKrw
      : parseOptionalBudgetInput(formData.get('totalBudgetKrw'));
    const flightConv = syncFlightCostFormInputs(form);
    const flightCostKrw = flightConv ? flightConv.totalKrw : undefined;
    const exchangeRate = Number.isFinite(krwPer100) && krwPer100 > 0 ? krwPer100 / 100 : state.settings.exchangeRate;
    editingInfoSections.delete('budget-settings');
    clearBookingFormDrafts(['budget-settings', 'basic-info-sheet', 'integrated-settings', 'quick-onboarding']);
    commitState(
      updateSettings(state, { exchangeRate, totalBudgetJpy, totalBudgetKrw, travelerCount, flightCostKrw }),
      '인원·환율·환전 금액·전체 예산·항공권 설정을 저장했습니다.',
    );
    return;
  }

  if (formType === 'quick-onboarding' || formType === 'integrated-settings' || formType === 'basic-info-sheet') {
    const conv = syncBudgetEditorFormInputs(form);
    const flightConv = syncFlightCostFormInputs(form);
    const travelerCount = Number(formData.get('travelerCount'));
    const krwPer100 = Number(formData.get('krwPer100'));
    const rawTotalBudgetJpy = conv ? conv.totalJpy : Number(formData.get('totalBudgetJpy'));
    const rawTotalBudgetKrw = conv
      ? conv.totalKrw
      : parseOptionalBudgetInput(formData.get('totalBudgetKrw'));
    const flightCostKrw = flightConv ? flightConv.totalKrw : undefined;
    const exchangeRate = Number.isFinite(krwPer100) && krwPer100 > 0 ? krwPer100 / 100 : state.settings.exchangeRate;
    const companionNames = [
      String(formData.get('companion1') || ''),
      String(formData.get('companion2') || ''),
      String(formData.get('companion3') || ''),
    ];
    let nextState = updateSettings(state, {
      exchangeRate,
      totalBudgetJpy: rawTotalBudgetJpy,
      totalBudgetKrw: rawTotalBudgetKrw,
      travelerCount,
      companionNames,
      flightCostKrw,
    });
    if (formData.has('startDate') || formData.has('endDate')) {
      nextState = updateTripPeriod(nextState, {
        startDate: String(formData.get('startDate') || ''),
        endDate: String(formData.get('endDate') || ''),
      });
    }
    if (formData.has('accommodationNightlyCost')) {
      nextState = updateAccommodation(nextState, {
        nightlyCost: formData.get('accommodationNightlyCost'),
        nightlyCostCurrency: String(formData.get('accommodationNightlyCurrency') || 'KRW'),
      });
    }
    clearBookingFormDrafts([
      'basic-info-sheet',
      'quick-onboarding',
      'integrated-settings',
      'budget-settings',
    ]);
    if (formType === 'quick-onboarding') {
      nextState = dismissQuickGuide(nextState, true);
      commitState(nextState, '여행 기본 설정을 저장하고 시작합니다!');
    } else if (formType === 'basic-info-sheet') {
      basicInfoSheetOpen = false;
      renderBasicInfoSheet();
      syncOverlayHistoryGuard();
      commitState(nextState, '여행 기본정보를 저장했습니다.');
      restoreOverlayFocus('basic-info');
    } else {
      editingInfoSections.delete('integrated-settings');
      commitState(nextState, '여행 설정 및 동행자 이름을 저장했습니다.');
    }
    return;
  }

  if (formType === 'day3-return-time-quick') {
    const rawTime = String(formData.get('inboundDepTime') || '').trim();
    if (!/^\d{1,2}:\d{2}$/.test(rawTime) || parseTimeToMinutes(rawTime) === null) {
      showToast('귀국편 출발 시각을 HH:MM 형식으로 입력해 주세요.');
      return;
    }
    const nextState = updateFlightBooking(state, { inboundDepTime: rawTime });
    const updated = computeDay3DepartureCountdown(nextState, getActiveTripData());
    commitState(
      nextState,
      `✈️ 귀국편 ${updated.flightDepTime} 기준 · 공항 도착 ${updated.airportArriveTime} / ${updated.stationDeadlineLabel} ${updated.cityDepartDeadline}로 역산했습니다.`,
      { undoable: true },
    );
    return;
  }

  if (formType === 'nearby-criteria-settings') {
    const nextCriteria = sanitizeNearbyCriteria({
      defaultAnchor: String(formData.get('defaultAnchor') || 'destination'),
      defaultSort: String(formData.get('defaultSort') || 'distance'),
      maxDistanceMeters: Number(formData.get('maxDistanceMeters') || 0),
      openOnly: formData.get('openOnly') === '1',
      maxPerPersonJpy: Number(formData.get('maxPerPersonJpy') || 0),
      alertRadiusMeters: Number(formData.get('alertRadiusMeters') || 550),
    });
    const nextState = updateSettings(state, { nearbyCriteria: nextCriteria });
    nearbyRecoUiState = {
      ...nearbyRecoUiState,
      anchor: null,
      sortBy: null,
      query: '',
      spotId: null,
      zone: null,
    };
    nearbyZoneCooldownMap.clear();
    commitState(nextState, '🍽️ 근처 맛집·볼거리 기준을 저장했습니다.');
    return;
  }

  if (formType === 'arrival-confirm') {
    const spotId = form.dataset.spotId || pendingArrivalSpot?.spotId || '';
    const parsedTime = parseTimeToMinutes(String(formData.get('completedTime') || ''));
    const targetMin = parsedTime !== null ? parsedTime : getCurrentLocalMinutes();
    pendingArrivalSpot = null;
    renderArrivalConfirmModal();
    if (spotId) {
      overlayOpenerMap.delete('arrival');
      applySpotCompletionWithOptionalTime(spotId, targetMin);
    } else {
      syncOverlayHistoryGuard();
      restoreOverlayFocus('arrival');
    }
    return;
  }

  if (formType === 'paste-booking-parse') {
    const slot = form.dataset.slot;
    if (!ATTACHMENT_SLOTS.includes(slot)) return;
    const rawText = String(formData.get('rawText') || '');
    if (!rawText.trim()) {
      showToast('예약 문자나 메일 내용을 붙여넣어 주세요.');
      return;
    }
    const parsed =
      slot === 'flight'
        ? parseFlightBookingText(rawText)
        : slot === 'accommodation'
          ? parseAccommodationBookingText(rawText)
          : parseClinicBookingText(rawText);
    if (parsed.matchedFields.length > 0) {
      clearBookingFormDrafts([`paste-booking-parse:${slot}`]);
      ocrUiState[slot] = {
        status: 'done',
        progress: 100,
        message: `✓ 붙여넣은 내용에서 ${parsed.matchedFields.length}개 항목을 찾았습니다. 확인 후 아래 버튼으로 자동 입력하세요.`,
        parsed,
        rawText,
      };
      render();
      showToast(`✨ ${parsed.matchedFields.length}개 예약 항목을 추출했습니다.`);
    } else {
      ocrUiState[slot] = {
        status: 'empty',
        progress: 100,
        message: '붙여넣은 내용에서 예약 항목을 찾지 못했습니다. 예약번호·일시·금액 형식을 확인해 주세요.',
        parsed,
        rawText,
      };
      render();
      showToast('예약 항목을 찾지 못했습니다. 날짜·항공편·숙소명·금액이 포함되었는지 확인하거나 직접 입력해 주세요.');
    }
    return;
  }

  if (formType === 'quick-osaka-start') {
    const startDate = String(formData.get('startDate') || '').trim();
    const zone = String(formData.get('zone') || 'namba').trim();
    const travelerCount = Number(formData.get('travelerCount'));
    let nextState = applyQuickOsakaStart(
      state,
      {
        startDate,
        zone,
        travelerCount: Number.isFinite(travelerCount) && travelerCount >= 1 ? travelerCount : null,
      },
      getActiveTripData(),
    );
    const nextTripData = resolveEffectiveTripData(TRIP_DATA, nextState);
    const nowJstDate = getJstTimeParts(Date.now()).isoDate;
    if ((nextTripData?.days || []).some((d) => d?.isoDate === nowJstDate)) {
      const autoDayId = resolveAutoActiveDayId(nextTripData, nextState);
      if (autoDayId && autoDayId !== nextState.activeDayId) {
        nextState = setActiveDay(nextState, autoDayId);
      }
    }
    wizardPassengerExtraRows = 0;
    keepFlightWizardOpen = false;
    saveQuickIntroDismissed(true);
    clearBookingFormDrafts(['wizard-flight-setup']);
    if (!spotlightGuideDone) {
      spotlightGuideActive = true;
      spotlightGuideStep = 0;
    }
    commitState(nextState, '✨ 오사카 2박 3일 일정이 바로 준비되었습니다!');
    return;
  }

  if (formType === 'wizard-flight-setup') {
    let nextState = updateFlightBooking(state, {
      depAirport: String(formData.get('depAirport') || ''),
      arrAirport: String(formData.get('arrAirport') || ''),
      airline: String(formData.get('airline') || ''),
      outboundFlightNo: String(formData.get('outboundFlightNo') || ''),
      inboundFlightNo: String(formData.get('inboundFlightNo') || ''),
      outboundDate: String(formData.get('outboundDate') || ''),
      outboundDepTime: String(formData.get('outboundDepTime') || ''),
      outboundArrTime: String(formData.get('outboundArrTime') || ''),
      inboundDate: String(formData.get('inboundDate') || ''),
      inboundDepTime: String(formData.get('inboundDepTime') || ''),
      inboundArrTime: String(formData.get('inboundArrTime') || ''),
    });

    const existingTickets = Array.isArray(nextState.flightTickets) ? nextState.flightTickets : [];
    for (let i = 0; i < 12; i += 1) {
      if (!formData.has(`paxName_${i}`)) break;
      const pName = String(formData.get(`paxName_${i}`) || '').trim();
      const pAgency = String(formData.get(`paxAgency_${i}`) || '').trim();
      const pTicket = String(formData.get(`paxTicket_${i}`) || '').trim();
      const pAirlineRef = String(formData.get(`paxAirlineRef_${i}`) || '').trim();
      if (!pName && !pAgency && !pTicket && !pAirlineRef) continue;
      nextState = upsertFlightTicket(nextState, {
        id: existingTickets[i]?.id || `ticket-${i + 1}`,
        passengerName: pName,
        agencyRef: pAgency,
        ticketNo: pTicket,
        airlineRef: pAirlineRef,
      });
    }

    const accName = String(formData.get('accName') || '').trim();
    const accAddress = String(formData.get('accAddress') || '').trim();
    const accCheckIn = String(formData.get('accCheckIn') || '').trim();
    const accCheckOut = String(formData.get('accCheckOut') || '').trim();
    if (accName || accAddress || accCheckIn || accCheckOut) {
      nextState = updateAccommodation(nextState, {
        name: accName,
        area: accAddress,
        address: accAddress,
        checkIn: accCheckIn,
        checkOut: accCheckOut,
      });
    }

    const nextCount = Math.max(1, (nextState.flightTickets || []).length || Number(nextState.settings?.travelerCount || 3));
    if (nextCount !== Number(nextState.settings?.travelerCount || 3) && (nextState.flightTickets || []).length >= 2) {
      nextState = updateSettings(nextState, { travelerCount: nextCount });
    }

    nextState = dismissQuickGuide(nextState, true);
    wizardPassengerExtraRows = 0;
    keepFlightWizardOpen = false;
    clearBookingFormDrafts(['wizard-flight-setup', 'flight-booking-edit']);
    if (!spotlightGuideDone) {
      spotlightGuideActive = true;
      spotlightGuideStep = 0;
    }
    const dest = resolveTripDestination(nextState);
    commitState(nextState, `✈️ ${dest.cityLabel} 항공기·동행인·숙소 일정을 자동으로 잡았습니다.`);
    return;
  }

  if (formType === 'flight-booking-edit') {
    const nextState = updateFlightBooking(state, {
      depAirport: String(formData.get('depAirport') || ''),
      arrAirport: String(formData.get('arrAirport') || ''),
      airline: String(formData.get('airline') || ''),
      outboundFlightNo: String(formData.get('outboundFlightNo') || ''),
      inboundFlightNo: String(formData.get('inboundFlightNo') || ''),
      outboundDate: String(formData.get('outboundDate') || ''),
      outboundDepTime: String(formData.get('outboundDepTime') || ''),
      outboundArrTime: String(formData.get('outboundArrTime') || ''),
      inboundDate: String(formData.get('inboundDate') || ''),
      inboundDepTime: String(formData.get('inboundDepTime') || ''),
      inboundArrTime: String(formData.get('inboundArrTime') || ''),
    });
    editingInfoSections.delete('flight-booking');
    clearBookingFormDrafts(['flight-booking-edit', 'wizard-flight-setup']);
    const dest = resolveTripDestination(nextState);
    commitState(nextState, `✈️ 항공편을 저장해 ${dest.cityLabel} 일정을 자동 갱신했습니다.`);
    return;
  }

  if (formType === 'add-flight-ticket') {
    const passengerName = String(formData.get('passengerName') || '').trim();
    const agencyRef = String(formData.get('agencyRef') || '').trim();
    const ticketNo = String(formData.get('ticketNo') || '').trim();
    const airlineRef = String(formData.get('airlineRef') || '').trim();
    const seatNo = String(formData.get('seatNo') || '').trim();
    if (
      (passengerName || agencyRef || ticketNo || airlineRef || seatNo) &&
      isDuplicateAdditiveSubmit('add-flight-ticket', `${passengerName}|${agencyRef}|${ticketNo}|${airlineRef}|${seatNo}`)
    ) {
      return;
    }
    const nextState = upsertFlightTicket(state, {
      passengerName,
      agencyRef,
      ticketNo,
      airlineRef,
      seatNo,
    });
    clearBookingFormDrafts(['add-flight-ticket']);
    form.reset();
    commitState(nextState, '👥 동행인 항공권을 추가하고 공유 목록에 반영했습니다.');
    return;
  }

  if (formType === 'booking-secrets') {
    showSecretEditForm = false;
    clearBookingFormDrafts(['booking-secrets']);
    commitState(
      updateBookingSecrets(state, {
        passengerName: String(formData.get('passengerName') || ''),
        agencyRef: String(formData.get('agencyRef') || ''),
        ticketNo: String(formData.get('ticketNo') || ''),
        airlineRef: String(formData.get('airlineRef') || ''),
      }),
      '예약정보를 저장하고 동행자와 공유했습니다.',
    );
    return;
  }

  if (formType === 'accommodation') {
    const accPatch = {
      name: String(formData.get('name') || ''),
      area: String(formData.get('area') || ''),
      address: String(formData.get('address') || ''),
      checkIn: String(formData.get('checkIn') || ''),
      checkOut: String(formData.get('checkOut') || ''),
      memo: String(formData.get('memo') || ''),
      nightlyCost: formData.get('nightlyCost'),
      nightlyCostCurrency: String(formData.get('nightlyCostCurrency') || 'KRW'),
    };
    let nextState = updateAccommodation(state, accPatch);
    if (!hasConfiguredTripPeriod(nextState) && (accPatch.checkIn || accPatch.checkOut)) {
      const hint = parseAccommodationBookingText(
        `체크인: ${accPatch.checkIn}\n체크아웃: ${accPatch.checkOut}`,
      );
      if (hint.startDate) {
        nextState = updateTripPeriod(nextState, {
          startDate: hint.startDate,
          endDate: hint.endDate,
        });
      }
    }
    editingInfoSections.delete('accommodation');
    clearBookingFormDrafts(['accommodation']);
    const hasNightlyCost = Number(accPatch.nightlyCost || 0) > 0;
    commitState(
      nextState,
      hasNightlyCost
        ? '숙소 정보와 1박 비용을 저장해 일정·예산에 반영했습니다.'
        : '숙소 정보를 저장해 일정·동선에 반영했습니다.',
    );
    return;
  }

  if (formType === 'clinic-booking') {
    const clinicPatch = {
      name: String(formData.get('name') || ''),
      area: String(formData.get('area') || ''),
      visitTime: String(formData.get('visitTime') || ''),
      address: String(formData.get('address') || ''),
      estimatedJpy: Number(formData.get('estimatedJpy') || 0),
      memo: String(formData.get('memo') || ''),
    };
    let nextState = updateClinicBooking(state, clinicPatch);
    if (!hasConfiguredTripPeriod(nextState) && clinicPatch.visitTime) {
      const hint = parseClinicBookingText(clinicPatch.visitTime);
      if (hint.visitDate) {
        nextState = applyParsedClinicBooking(nextState, { visitDate: hint.visitDate });
      }
    }
    editingInfoSections.delete('clinic-booking');
    clearBookingFormDrafts(['clinic-booking']);
    commitState(nextState, '병원 예약 정보를 저장해 일정·동선에 반영했습니다.');
    return;
  }

  if (formType === 'add-profile') {
    const name = String(formData.get('profileName') || '').trim();
    const copyCurrent = Boolean(formData.get('copyCurrent'));
    if (name && isDuplicateAdditiveSubmit('add-profile', `${name}|${copyCurrent}`)) {
      return;
    }
    profileStore.saveActiveState(state);
    const res = profileStore.createProfile(name, TRIP_DATA, {
      copyFromState: copyCurrent ? state : null,
    });
    if (!res.ok) {
      showToast(res.message || '프로필 추가에 실패했습니다.');
      return;
    }
    resetTransientUiForProfileSwitch();
    showProfileAddForm = false;
    state = res.state;
    profileState = {
      activeProfileId: res.profileId,
      profiles: res.profiles,
    };
    storageHealth = res.usedMemoryFallback
      ? {
          status: res.storageReason || 'unavailable',
          message: res.storageMessage || '임시 메모리 모드로 동작 중입니다. JSON 백업을 복사해 보관해 주세요.',
          bannerDismissed: false,
        }
      : { status: 'ok', message: '', bannerDismissed: false };
    render();
    showToast(`👤 ${res.profile.name} 기록을 만들고 전환했습니다.`);
    return;
  }

  if (formType === 'rename-profile') {
    const profileId = form.dataset.profileId || '';
    const nextName = String(formData.get('profileName') || '');
    const res = profileStore.renameProfile(profileId, nextName);
    if (!res.ok) {
      showToast(res.message || '프로필 이름을 변경하지 못했습니다.');
      return;
    }
    profileState = {
      activeProfileId: profileState.activeProfileId,
      profiles: res.profiles,
    };
    render();
    showToast(`✏️ 프로필 이름을 "${res.profile.name}"(으)로 변경했습니다.`);
    return;
  }

  if (formType === 'locker-memo') {
    const location = String(formData.get('location') || '').trim();
    const number = String(formData.get('number') || '').trim();
    const pin = String(formData.get('pin') || '').trim();
    const sizeLabel = String(formData.get('sizeLabel') || '').trim();
    const feeJpy = Number(formData.get('feeJpy') || 0);
    const memo = String(formData.get('memo') || '').trim();
    if (!location && !number) {
      showToast('라커 위치나 번호 중 하나 이상 입력해 주세요.');
      return;
    }
    if (isDuplicateAdditiveSubmit('locker-memo', `${location}|${number}|${pin}|${sizeLabel}|${feeJpy}|${memo}`)) {
      return;
    }
    const nextState = addLockerMemo(state, { location, number, pin, sizeLabel, feeJpy, memo });
    if (nextState === state) {
      showToast('라커 위치나 번호 중 하나 이상 입력해 주세요.');
      return;
    }
    commitState(nextState, '🔐 코인라커 메모를 저장하고 동행자와 공유했습니다.');
    return;
  }

  if (formType === 'shopping-item') {
    const store = String(formData.get('store') || '돈키호테').trim() || '돈키호테';
    const name = String(formData.get('name') || '').trim();
    const unitJpy = Number(formData.get('unitJpy') || 0);
    const qty = Number(formData.get('qty') || 1);
    const taxRate = Number(formData.get('taxRate') || 10);
    const owner = String(formData.get('owner') || '').trim();
    if (!name) {
      showToast('쇼핑 품목명을 입력해 주세요.');
      return;
    }
    if (isDuplicateAdditiveSubmit('shopping-item', `${store}|${name}|${unitJpy}|${qty}|${taxRate}|${owner}`)) {
      return;
    }
    const nextState = addShoppingItem(state, { store, name, unitJpy, qty, taxRate, owner });
    if (nextState === state) {
      showToast('쇼핑 품목명을 입력해 주세요.');
      return;
    }
    commitState(nextState, `🛒 ${store} · ${name}을(를) 쇼핑 목록에 추가했습니다.`);
    return;
  }

  if (formType === 'checklist-shopping-add') {
    const store = String(formData.get('store') || activeChecklistShopStore || '돈키호테').trim() || '돈키호테';
    const name = String(formData.get('name') || '').replace(/\s+/g, ' ').trim();
    const unitJpy = Math.round(Number(formData.get('unitJpy') || 0));
    const qty = Math.max(1, Math.min(99, Math.round(Number(formData.get('qty') || 1))));
    if (!name) {
      showToast('쇼핑 품목명을 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(unitJpy) || unitJpy < 1) {
      showToast('예상 엔화가(¥)를 1엔 이상 입력해 주세요.');
      return;
    }
    if (isDuplicateAdditiveSubmit('checklist-shopping-add', `${store}|${name}|${unitJpy}|${qty}`)) {
      return;
    }
    const nextState = addShoppingItem(state, {
      store,
      name,
      unitJpy,
      qty,
      taxRate: store === '편의점' ? 8 : 10,
    });
    commitState(
      nextState,
      `🛍️ ${store} · ${name} (${formatJpy(unitJpy * qty)})을(를) 쇼핑 리스트에 추가했습니다.`,
    );
    return;
  }

  if (formType === 'import-json') {
    const text = String(formData.get('jsonText') || '');
    const res = importTripJson(text, TRIP_DATA, { currentState: state, confirmed: false });
    pendingJsonImport = {
      rawText: text,
      sourceLabel: '붙여넣기 JSON',
      ok: res.ok,
      error: res.error,
      preview: res.preview,
    };
    pendingOpenDetailsKeys.add('cl-backup');
    render();
    showToast(
      res.ok
        ? '복원 미리보기를 확인한 뒤 확정해 주세요.'
        : `${res.error} 기존 데이터는 유지됩니다.`,
    );
  }
});

function updateExtraExpenseTaxFreeHint(formEl) {
  if (!formEl) return;
  const hintEl =
    formEl.querySelector('#extra-expense-taxfree-hint') ||
    document.getElementById('extra-expense-taxfree-hint');
  if (!hintEl) return;
  const category = String(formEl.querySelector('[name="category"]')?.value || '');
  const amountJpy = formEl.querySelector('[name="amountJpy"]')?.value || '';
  const evalRes = evaluateShoppingTaxFreeExpense({
    category,
    amountJpy,
    exchangeRate: state.settings.exchangeRate,
  });
  if (!evalRes.isShopping || evalRes.amountJpy <= 0) {
    hintEl.innerHTML = '';
    hintEl.classList.remove('is-eligible', 'is-near');
    return;
  }
  if (evalRes.isEligible) {
    hintEl.classList.add('is-eligible');
    hintEl.classList.remove('is-near');
    hintEl.innerHTML = `<span class="badge badge-sky">${escapeHtml(evalRes.badgeLabel)}</span> <span class="small muted">예상 부가세 환급 약 ${formatJpy(evalRes.estimatedRefundJpy)} (${formatKrw(evalRes.estimatedRefundKrw)})</span>`;
    return;
  }
  hintEl.classList.add('is-near');
  hintEl.classList.remove('is-eligible');
  hintEl.innerHTML = `<span class="small muted">🛂 면세 기준(¥5,000)까지 ${formatJpy(evalRes.remainingToThresholdJpy)} 더 구매 시 여권 제시로 면세 가능</span>`;
}

function handleVjwQrFileInputChange(inputEl, event = null) {
  if (event && handledVjwChangeEvents.has(event)) return;
  if (event) handledVjwChangeEvents.add(event);
  const vjwSlot = inputEl?.dataset?.vjwInput;
  if (!VJW_SLOTS.includes(vjwSlot)) return;
  vjwFilePickerActiveUntilMs = 0;
  const file = inputEl.files?.[0];
  if (!file) return;
  vjwUploadErrorMessage = '';
  const uploadSeq = ++vjwUploadSeq;
  attachmentHydrateToken += 1;
  const metaEl = vjwModalBodyEl?.querySelector('.vjw-qr-meta');
  if (metaEl) metaEl.textContent = '⏳ QR 이미지를 저장하는 중...';
  const targetSlot = 'immigration';
  const activeProfileId = profileState?.activeProfileId || DEFAULT_PROFILE_ID;
  compressImageFileToJpegBlob(file)
    .then(async ({ blob, width, height }) => {
      if (uploadSeq !== vjwUploadSeq) return;
      const storageSlot = toVjwStorageSlot(targetSlot);
      clearVjwQrPreviewMemory('customs');
      try {
        setVjwQrPreviewBlob(targetSlot, blob);
      } catch {
        // ignore ObjectURL failure in restricted WebView
      }
      const saveRes = await attachmentStore.set(activeProfileId, storageSlot, blob);
      attachmentStore.remove(activeProfileId, 'vjw-customs').catch(() => {});
      const sharedDataUrl = await createSyncAttachmentDataUrl(blob, { isVjwQr: true }).catch(() => '');
      if (uploadSeq !== vjwUploadSeq) return;
      const meta = {
        fileName: file.name || 'vjw-qr.jpg',
        mimeType: blob.type || 'image/jpeg',
        sizeBytes: blob.size || 0,
        width,
        height,
        updatedAt: Date.now(),
        ...(sharedDataUrl ? { dataUrl: sharedDataUrl } : {}),
      };
      const nextState = clearVjwQrMeta(setVjwQrMeta(state, targetSlot, meta), 'customs');
      const usedMemoryOnly = Boolean(saveRes?.usedMemoryFallback && !sharedDataUrl);
      if (usedMemoryOnly) {
        inAppBannerDismissed = false;
      }
      lastVjwModalRenderSignature = '';
      commitState(
        nextState,
        usedMemoryOnly
          ? '⚠️ QR을 임시 메모리에만 표시했습니다. 인앱 브라우저에서는 창을 닫으면 사라질 수 있으니 외부 브라우저(크롬·사파리)에서 등록해 주세요.'
          : '🪪 내 입국 QR 이미지를 이 기기에만 안전하게 저장했습니다. (동행 방 비공유)',
        { skipSyncPush: true },
      );
      renderVjwQrModal();
    })
    .catch((err) => {
      if (uploadSeq !== vjwUploadSeq) return;
      const baseMsg = formatUserFriendlyError(err, 'QR 이미지를 저장하지 못했습니다. 다른 사진으로 다시 시도해 주세요.');
      if (inAppBrowserInfo.isKakaoTalk) {
        inAppBannerDismissed = false;
        vjwUploadErrorMessage = `${baseMsg} 카카오톡 인앱 브라우저에서 파일 업로드가 제한될 수 있으니 [외부 브라우저로 열기] 후 다시 등록해 주세요.`;
      } else {
        vjwUploadErrorMessage = baseMsg;
      }
      lastVjwModalRenderSignature = '';
      showToast(vjwUploadErrorMessage);
      renderVjwQrModal();
    })
    .finally(() => {
      try {
        inputEl.value = '';
      } catch {
        // ignore WebView input reset failure
      }
    });
}

document.addEventListener('change', (event) => {
  const spotDiaryPhotoId = event.target?.dataset?.spotDiaryPhotoInput;
  if (spotDiaryPhotoId) {
    const file = event.target.files?.[0] || null;
    try {
      event.target.value = '';
    } catch {
      // ignore WebView input reset failure
    }
    if (!file) return;
    if (file.type && !String(file.type).startsWith('image/')) {
      showToast('이미지 파일만 첨부할 수 있습니다.', { tone: 'error' });
      return;
    }
    const activeProfileId = profileState?.activeProfileId || DEFAULT_PROFILE_ID;
    compressImageFileToJpegBlob(file, 960, 0.78)
      .then(async ({ blob, width, height }) => {
        await attachmentStore.set(activeProfileId, toFoodStampStorageSlot(spotDiaryPhotoId), blob);
        setFoodStampPreviewBlob(spotDiaryPhotoId, blob);
        triggerUiFeedback('complete', { spotId: spotDiaryPhotoId, label: '📸 추억 저장!' });
        commitState(
          setFoodStampPhotoMeta(state, spotDiaryPhotoId, {
            fileName: file.name || 'spot-diary.jpg',
            updatedAt: Date.now(),
            width,
            height,
            sizeBytes: blob.size || 0,
          }),
          '📸 현장 사진을 추억 앨범에 저장했습니다!',
          { undoable: true },
        );
      })
      .catch((err) => {
        showToast(formatUserFriendlyError(err, '현장 사진을 저장하지 못했습니다. 다시 시도해 주세요.'), { tone: 'error' });
      });
    return;
  }

  const foodStampSpotId = event.target?.dataset?.foodStampPhotoInput;
  if (foodStampSpotId) {
    const file = event.target.files?.[0] || null;
    const detailsKey = event.target.closest?.('details[data-details-key]')?.dataset?.detailsKey || 'sched-food-stamps';
    try {
      event.target.value = '';
    } catch {
      // ignore WebView input reset failure
    }
    if (!file) return;
    if (file.type && !String(file.type).startsWith('image/')) {
      showToast('이미지 파일만 첨부할 수 있습니다.', { tone: 'error' });
      return;
    }
    const activeProfileId = profileState?.activeProfileId || DEFAULT_PROFILE_ID;
    compressImageFileToJpegBlob(file, 960, 0.78)
      .then(async ({ blob, width, height }) => {
        await attachmentStore.set(activeProfileId, toFoodStampStorageSlot(foodStampSpotId), blob);
        setFoodStampPreviewBlob(foodStampSpotId, blob);
        recentFoodPhotoStampId = foodStampSpotId;
        pendingOpenDetailsKeys.add(detailsKey);
        triggerUiFeedback('complete', { spotId: foodStampSpotId, label: '📸 도장 쾅!' });
        commitState(
          setFoodStampPhotoMeta(state, foodStampSpotId, {
            fileName: file.name || 'food-stamp.jpg',
            updatedAt: Date.now(),
            width,
            height,
            sizeBytes: blob.size || 0,
          }),
          '📸 현장 사진 첨부와 함께 먹거리 도장을 찍었습니다!',
          { undoable: true },
        );
      })
      .catch((err) => {
        showToast(formatUserFriendlyError(err, '먹방 사진을 저장하지 못했습니다. 다시 시도해 주세요.'), { tone: 'error' });
      });
    return;
  }

  const menuScanInputType = event.target?.dataset?.menuScanInput;
  if (menuScanInputType) {
    const pickedFile = event.target.files?.[0] || null;
    try {
      event.target.value = '';
    } catch {
      // ignore WebView input reset failure
    }
    if (pickedFile) {
      runMenuReceiptOcr(pickedFile);
    }
    return;
  }

  if (event.target?.dataset?.action === 'toggle-menu-scan-item') {
    const itemId = event.target.dataset.itemId || '';
    const checked = Boolean(event.target.checked);
    const items = Array.isArray(menuScanUiState.items) ? menuScanUiState.items : [];
    const targetItem = items.find((it) => it && it.id === itemId);
    if (targetItem) {
      targetItem.selected = checked;
      // 영수증 합계와 개별 품목이 동시에 체크되어 이중 합산되지 않도록 상호 배타 처리
      if (checked) {
        if (targetItem.isTotal) {
          for (const it of items) {
            if (it && it.id !== targetItem.id) it.selected = false;
          }
        } else {
          for (const it of items) {
            if (it && it.isTotal) it.selected = false;
          }
        }
      }
      const formEl = document.querySelector('form[data-form="menu-scan-register"]');
      if (formEl) {
        menuScanUiState.dayIdDraft = formEl.querySelector('[name="dayId"]')?.value || menuScanUiState.dayIdDraft;
        menuScanUiState.categoryDraft = formEl.querySelector('[name="category"]')?.value || menuScanUiState.categoryDraft;
        menuScanUiState.payerDraft = formEl.querySelector('[name="payer"]')?.value || '';
        menuScanUiState.isPersonalDraft = Boolean(formEl.querySelector('[name="isPersonal"]')?.checked);
      }
      syncMenuScanDraftFromItems({ updateLabel: true });
      renderMenuScanSheet({ force: true });
    }
    return;
  }

  const vjwSlot = event.target?.dataset?.vjwInput;
  if (VJW_SLOTS.includes(vjwSlot)) {
    handleVjwQrFileInputChange(event.target, event);
    return;
  }

  const extraExpenseForm = event.target?.closest?.('form[data-form="extra-expense"]');
  if (extraExpenseForm) {
    updateExtraExpenseTaxFreeHint(extraExpenseForm);
    return;
  }

  const menuScanFormChange = event.target?.closest?.('form[data-form="menu-scan-register"]');
  if (menuScanFormChange && event.target?.name) {
    const fieldName = event.target.name;
    if (fieldName === 'dayId') menuScanUiState.dayIdDraft = String(event.target.value || 'day1');
    if (fieldName === 'category') menuScanUiState.categoryDraft = String(event.target.value || '식비·편의점·간식');
    if (fieldName === 'isPersonal') menuScanUiState.isPersonalDraft = Boolean(event.target.checked);
    return;
  }

  const attachmentSlot = event.target?.dataset?.attachmentInput;
  if (ATTACHMENT_SLOTS.includes(attachmentSlot)) {
    const files = Array.from(event.target.files || []);
    const attachmentMode = event.target.dataset.attachmentMode === 'replace' ? 'replace' : 'add';
    const targetAttachmentId = event.target.dataset.attachmentId || '';
    try {
      event.target.value = '';
    } catch {
      // ignore WebView input reset failure
    }
    if (files.length === 0) return;
    const activeProfileId = profileState?.activeProfileId || DEFAULT_PROFILE_ID;

    if (attachmentSlot === 'flight') {
      (async () => {
        const currentList = getFlightAttachments(state);
        if (attachmentMode === 'replace' && targetAttachmentId) {
          const file = files[0];
          const { blob, width, height } = await compressImageFileToJpegBlob(file);
          const saveRes = await attachmentStore.set(activeProfileId, toFlightStorageSlot(targetAttachmentId), blob);
          const sharedDataUrl = await createSyncAttachmentDataUrl(blob, { isMultiFlight: true }).catch(() => '');
          try {
            setFlightAttachmentPreviewBlob(targetAttachmentId, blob);
          } catch {
            // ignore ObjectURL failure in restricted WebView
          }
          const meta = {
            id: targetAttachmentId,
            fileName: file.name || 'flight-booking.jpg',
            mimeType: blob.type || 'image/jpeg',
            sizeBytes: blob.size || 0,
            width,
            height,
            updatedAt: Date.now(),
            ...(sharedDataUrl ? { dataUrl: sharedDataUrl } : {}),
          };
          ocrUiState.flight = { status: 'idle', progress: 0, message: '', parsed: null, rawText: '' };
          commitState(
            replaceFlightAttachmentMeta(state, targetAttachmentId, meta),
            saveRes?.usedMemoryFallback
              ? '선택한 항공권 이미지를 임시 메모리에서 교체했습니다.'
              : '선택한 항공권 이미지를 변경하고 동행자와 공유했습니다.',
          );
          const offlineNow = isOffline || (typeof navigator !== 'undefined' && navigator.onLine === false);
          if (!offlineNow) {
            runBookingImageOcr('flight', [targetAttachmentId]);
          }
          return;
        }

        const remainingSlots = Math.max(0, MAX_FLIGHT_ATTACHMENTS - currentList.length);
        if (remainingSlots <= 0) {
          showToast(`항공권 이미지는 최대 ${MAX_FLIGHT_ATTACHMENTS}장까지 추가할 수 있습니다.`);
          return;
        }
        const filesToAdd = files.slice(0, remainingSlots);
        let nextState = state;
        const addedIds = [];
        let usedMemoryFallback = false;
        const baseSeq = Date.now().toString(36);
        for (let i = 0; i < filesToAdd.length; i += 1) {
          const file = filesToAdd[i];
          const newId = `flt-${baseSeq}-${i + 1}`;
          const { blob, width, height } = await compressImageFileToJpegBlob(file);
          const saveRes = await attachmentStore.set(activeProfileId, toFlightStorageSlot(newId), blob);
          if (saveRes?.usedMemoryFallback) usedMemoryFallback = true;
          const sharedDataUrl = await createSyncAttachmentDataUrl(blob, { isMultiFlight: true }).catch(() => '');
          try {
            setFlightAttachmentPreviewBlob(newId, blob);
          } catch {
            // ignore ObjectURL failure in restricted WebView
          }
          const meta = {
            id: newId,
            fileName: file.name || `flight-booking-${i + 1}.jpg`,
            mimeType: blob.type || 'image/jpeg',
            sizeBytes: blob.size || 0,
            width,
            height,
            updatedAt: Date.now() + i,
            ...(sharedDataUrl ? { dataUrl: sharedDataUrl } : {}),
          };
          nextState = addFlightAttachmentMeta(nextState, meta);
          addedIds.push(newId);
        }
        ocrUiState.flight = { status: 'idle', progress: 0, message: '', parsed: null, rawText: '' };
        const skippedMsg = files.length > filesToAdd.length ? ` (최대 ${MAX_FLIGHT_ATTACHMENTS}장 제한으로 ${filesToAdd.length}장만 추가)` : '';
        commitState(
          nextState,
          usedMemoryFallback
            ? `항공권 이미지 ${addedIds.length}장을 임시 메모리에 추가했습니다.${skippedMsg}`
            : `항공권 이미지 ${addedIds.length}장을 추가하고 동행자와 공유했습니다.${skippedMsg}`,
        );
        const offlineNow = isOffline || (typeof navigator !== 'undefined' && navigator.onLine === false);
        if (!offlineNow && addedIds.length > 0) {
          const allFlightIds = getFlightAttachments(nextState).map((it) => it.id);
          runBookingImageOcr('flight', allFlightIds.length > 0 ? allFlightIds : addedIds);
        }
      })().catch((err) => {
        const baseMsg = formatUserFriendlyError(err, '항공권 이미지를 추가하지 못했습니다. 다른 사진으로 다시 시도해 주세요.');
        let errMsg = baseMsg;
        if (inAppBrowserInfo.isKakaoTalk) {
          inAppBannerDismissed = false;
          errMsg = `${baseMsg} 카카오톡 인앱 브라우저에서 파일 업로드가 제한될 수 있으니 [외부 브라우저로 열기] 후 다시 시도해 주세요.`;
        }
        ocrUiState.flight = { status: 'error', progress: 0, message: errMsg, parsed: null, rawText: '' };
        render();
        showToast(errMsg);
      });
      return;
    }

    const file = files[0];
    compressImageFileToJpegBlob(file)
      .then(async ({ blob, width, height }) => {
        const saveRes = await attachmentStore.set(activeProfileId, attachmentSlot, blob);
        const sharedDataUrl = await createSyncAttachmentDataUrl(blob).catch(() => '');
        try {
          setAttachmentPreviewBlob(attachmentSlot, blob);
        } catch {
          // ignore ObjectURL failure in restricted WebView
        }
        const meta = {
          fileName: file.name || `${attachmentSlot}-booking.jpg`,
          mimeType: blob.type || 'image/jpeg',
          sizeBytes: blob.size || 0,
          width,
          height,
          updatedAt: Date.now(),
          ...(sharedDataUrl ? { dataUrl: sharedDataUrl } : {}),
        };
        ocrUiState[attachmentSlot] = {
          status: 'idle',
          progress: 0,
          message: '',
          parsed: null,
          rawText: '',
        };
        commitState(
          setBookingAttachmentMeta(state, attachmentSlot, meta),
          saveRes?.usedMemoryFallback
            ? '이미지를 임시 메모리에 첨부하고 동행자와 공유했습니다.'
            : '예약 확인서 이미지를 저장하고 동행자와 공유했습니다.',
        );
        const offlineNow = isOffline || (typeof navigator !== 'undefined' && navigator.onLine === false);
        if (!offlineNow) {
          runBookingImageOcr(attachmentSlot);
        }
      })
      .catch((err) => {
        const baseMsg = formatUserFriendlyError(err, '예약 확인서 이미지를 첨부하지 못했습니다. 다른 사진으로 다시 시도해 주세요.');
        let errMsg = baseMsg;
        if (inAppBrowserInfo.isKakaoTalk) {
          inAppBannerDismissed = false;
          errMsg = `${baseMsg} 카카오톡 인앱 브라우저에서 파일 업로드가 제한될 수 있으니 [외부 브라우저로 열기] 후 다시 시도해 주세요.`;
        }
        ocrUiState[attachmentSlot] = {
          status: 'error',
          progress: 0,
          message: errMsg,
          parsed: null,
          rawText: '',
        };
        render();
        showToast(errMsg);
      });
    return;
  }

  if (event.target && event.target.dataset?.action === 'select-nearby-zone') {
    const nextZone = String(event.target.value || '').trim();
    if (nextZone) {
      nearbyRecoUiState = {
        ...nearbyRecoUiState,
        anchor: nextZone.startsWith('point:') ? 'point' : 'zone',
        zone: nextZone.replace(/^point:/, ''),
        query: '',
      };
      skipNextScrollRestore = true;
      pendingScrollAnchorSelector = null;
      render();
      scrollNearbyResultsToTop({ toSection: true });
    }
    return;
  }

  if (event.target && event.target.id === 'import-file-input') {
    const file = event.target.files?.[0];
    if (!file) return;
    const fileName = file.name || '백업 파일';
    event.target.value = '';
    file
      .text()
      .then((content) => {
        const res = importTripJson(content, TRIP_DATA, { currentState: state, confirmed: false });
        pendingJsonImport = {
          rawText: content,
          sourceLabel: fileName,
          ok: res.ok,
          error: res.error,
          preview: res.preview,
        };
        pendingOpenDetailsKeys.add('cl-backup');
        render();
        showToast(
          res.ok
            ? '파일 미리보기를 확인한 뒤 복원 확정해 주세요.'
            : `${res.error} 기존 데이터는 유지됩니다.`,
        );
      })
      .catch((err) => {
        showToast(formatUserFriendlyError(err, '백업 파일을 읽지 못했습니다. JSON 백업 파일인지 확인해 주세요.'));
      });
    return;
  }

  const draftForm = event.target?.closest?.('form[data-form]');
  const draftKey = getFormDraftKeyForElement(draftForm);
  if (draftForm && draftKey) {
    dirtyDraftFormKeys.add(draftKey);
    saveBookingFormDraftFromElement(draftForm);
  }
});

function applyNearbySearchQuery(rawValue, { syncInputValue = false } = {}) {
  const normalized = normalizeSearchInputText(rawValue);
  if (syncInputValue) {
    const inputEl = document.getElementById('nearby-reco-search-input');
    if (inputEl && inputEl.value !== normalized) {
      inputEl.value = normalized;
    }
  }
  nearbyRecoUiState = {
    ...nearbyRecoUiState,
    query: normalized,
  };
  const clearBtn = document.getElementById('nearby-reco-search-clear');
  if (clearBtn) clearBtn.classList.toggle('hidden', !normalized);
  const resultsBody = document.getElementById('nearby-reco-results-body');
  if (resultsBody) {
    const activeData = getActiveTripData();
    const currentDay = activeData.days.find((d) => d.id === state.activeDayId) || activeData.days[0];
    const { reco, resultsHtml } = renderNearbyRecoResultsHtml(activeData, currentDay, Date.now());
    resultsBody.innerHTML = resultsHtml;
    resultsBody.scrollTop = 0;
    const resultsGrid = resultsBody.querySelector('.nearby-reco-grid');
    if (resultsGrid) resultsGrid.scrollTop = 0;
    const countBadge = document.getElementById('nearby-reco-count-badge');
    if (countBadge) countBadge.textContent = `${reco.totalFoodCount + reco.totalSightCount}곳`;
    hydrateOfficialOgPhotosInDom(resultsBody);
  }
}

function applyPlanBFoodSearchQuery(rawValue, { syncInputValue = false } = {}) {
  const normalized = normalizeSearchInputText(rawValue);
  if (syncInputValue) {
    const inputEl = document.getElementById('planb-food-search-input');
    if (inputEl && inputEl.value !== normalized) {
      inputEl.value = normalized;
    }
  }
  planBFoodSearchQuery = normalized;
  const clearBtn = document.getElementById('planb-food-search-clear');
  if (clearBtn) clearBtn.classList.toggle('hidden', !normalized);
  const listEl = document.getElementById('planb-options-list');
  const found = planBSheetSpotId ? findSpotById(planBSheetSpotId) : null;
  if (listEl && found) {
    const activeData = getActiveTripData();
    const { day, spot } = found;
    const dayEval = evaluateDaySchedule(day, state, activeData);
    const resolved =
      dayEval.spots.find((item) => item.id === spot.id) || resolveSpotView(spot, state, day.id, activeData);
    const count = state.settings.travelerCount || 3;
    const categoryMetaMap = new Map(FOOD_CATEGORIES.map((c) => [c.id, c]));
    listEl.innerHTML = renderPlanBOptionCardsHtml({
      spot,
      day,
      dayEval,
      resolved,
      activeData,
      isFoodSpot: Boolean(spot.isFoodSpot),
      count,
      categoryMetaMap,
    });
    listEl.scrollTop = 0;
    hydrateOfficialOgPhotosInDom(listEl);
  }
}

document.addEventListener('compositionstart', () => {
  isImeComposing = true;
});

document.addEventListener('compositionend', (event) => {
  isImeComposing = false;
  if (event.target?.id === 'nearby-reco-search-input') {
    applyNearbySearchQuery(event.target.value);
    return;
  }
  if (event.target?.id === 'planb-food-search-input') {
    applyPlanBFoodSearchQuery(event.target.value);
  }
});

document.addEventListener('input', (event) => {
  if (event.target?.id === 'taxfree-calc-name-input') {
    taxFreeCalcUiState.draftName = String(event.target.value || '');
    return;
  }

  if (event.target?.id === 'taxfree-calc-amount-input') {
    taxFreeCalcUiState.draftAmountJpy = String(event.target.value || '');
    return;
  }

  if (event.target?.id === 'nearby-reco-search-input') {
    applyNearbySearchQuery(event.target.value);
    return;
  }

  if (event.target?.id === 'planb-food-search-input') {
    applyPlanBFoodSearchQuery(event.target.value);
    return;
  }

  const expenseForm = event.target?.closest?.('form[data-form="spot-expense"]');
  if (expenseForm && event.target.name === 'amountJpy') {
    const { spotId } = expenseForm.dataset;
    const raw = String(event.target.value ?? '');
    const formatted = formatSpotExpenseWithCommas(raw);
    if (formatted !== raw) {
      const prevCursor = typeof event.target.selectionStart === 'number' ? event.target.selectionStart : raw.length;
      const nextCursor = computeFormattedNumericCursor(raw, prevCursor, formatted);
      event.target.value = formatted;
      if (typeof event.target.setSelectionRange === 'function') {
        try {
          event.target.setSelectionRange(nextCursor, nextCursor);
        } catch {
          // ignore selection range failure on unsupported input states
        }
      }
    }
    if (spotId) {
      spotExpenseDrafts[spotId] = formatted;
      if (spotExpenseErrors[spotId]) {
        delete spotExpenseErrors[spotId];
        event.target.classList.remove('is-invalid');
        event.target.setAttribute('aria-invalid', 'false');
        const errEl = expenseForm.nextElementSibling;
        if (errEl && errEl.classList.contains('field-error-text')) {
          errEl.remove();
        }
      }
    }
    return;
  }

  if (
    event.target?.classList?.contains('is-invalid') &&
    event.target.closest(
      'form[data-form="add-custom-spot"], form[data-form="custom-spot"], form[data-form="spot-visit-time"], form[data-form="spot-hotel-depart"]',
    )
  ) {
    clearInlineFieldError(event.target);
    return;
  }

  if (event.target && event.target.id === 'translate-source-input') {
    translatorUiState.sourceText = String(event.target.value ?? '');
    const countEl = document.getElementById('translate-char-count');
    if (countEl) {
      countEl.textContent = `${translatorUiState.sourceText.length}/500`;
    }
    const extLinks = buildExternalTranslateLinks(translatorUiState.sourceText, translatorUiState.direction);
    const papagoEl = document.getElementById('external-papago-link');
    const googleEl = document.getElementById('external-google-link');
    if (papagoEl) papagoEl.setAttribute('href', extLinks.papagoUrl);
    if (googleEl) googleEl.setAttribute('href', extLinks.googleUrl);
    return;
  }

  if (event.target && event.target.id === 'taxfree-amount-input') {
    taxFreeAmountInput = String(event.target.value ?? '');
    const resultEl = document.getElementById('taxfree-result');
    if (resultEl) {
      resultEl.innerHTML = renderTaxFreeResultHtml(taxFreeAmountInput, taxFreeRate, state.settings.exchangeRate);
    }
    return;
  }

  if (event.target && event.target.id === 'yen-helper-target-input') {
    yenHelperUiState.targetJpy = String(event.target.value ?? '').replace(/[^\d]/g, '').slice(0, 8);
    if (event.target.value !== yenHelperUiState.targetJpy) {
      event.target.value = yenHelperUiState.targetJpy;
    }
    yenHelperUiState.paidOverrideJpy = null;
    updateYenHelperPlanRegion();
    return;
  }

  if (event.target && event.target.id === 'yen-helper-label-input') {
    yenHelperUiState.label = String(event.target.value ?? '');
    return;
  }

  if (event.target && event.target.id === 'yen-helper-category-select') {
    yenHelperUiState.category = String(event.target.value ?? '식비·편의점·간식');
    return;
  }

  if (event.target && event.target.id === 'yen-helper-day-select') {
    yenHelperUiState.dayId = String(event.target.value ?? '');
    return;
  }

  if (event.target && event.target.id === 'yen-helper-payer-select') {
    yenHelperUiState.payer = String(event.target.value ?? '');
    return;
  }

  if (event.target && event.target.id === 'command-palette-input') {
    commandPaletteState.query = String(event.target.value ?? '');
    updateCommandPaletteBody();
    return;
  }

  if (event.target && event.target.id === 'palette-expense-amount-input') {
    commandPaletteState.expenseAmountJpy = String(event.target.value ?? '');
    return;
  }

  if (event.target && event.target.id === 'palette-expense-label-input') {
    commandPaletteState.expenseLabel = String(event.target.value ?? '');
    return;
  }

  if (event.target && event.target.id === 'palette-expense-category-select') {
    commandPaletteState.expenseCategory = String(event.target.value ?? '식비·편의점·간식');
    return;
  }

  const extraExpenseForm = event.target?.closest?.('form[data-form="extra-expense"]');
  if (extraExpenseForm) {
    updateExtraExpenseTaxFreeHint(extraExpenseForm);
    return;
  }

  const menuScanForm = event.target?.closest?.('form[data-form="menu-scan-register"]');
  if (menuScanForm && event.target?.name) {
    const fieldName = event.target.name;
    if (fieldName === 'label') {
      menuScanUiState.labelDraft = String(event.target.value ?? '');
    } else if (fieldName === 'payer') {
      menuScanUiState.payerDraft = String(event.target.value ?? '');
    } else if (fieldName === 'amountJpy') {
      menuScanUiState.amountDraft = String(event.target.value ?? '');
      const parsedVal = Number(String(event.target.value ?? '').replace(/[^\d]/g, ''));
      const totals = computeMenuScanTotals([], {
        exchangeRate: state?.settings?.exchangeRate,
        travelerCount: state?.settings?.travelerCount,
        overrideTotalJpy: Number.isFinite(parsedVal) && parsedVal > 0 ? parsedVal : 0,
      });
      const summaryBox = document.getElementById('menu-scan-summary-box');
      if (summaryBox) {
        summaryBox.outerHTML = renderMenuScanSummaryCardHtml(totals);
      }
      const submitBtn = document.getElementById('menu-scan-submit-btn');
      if (submitBtn) {
        submitBtn.textContent =
          totals.totalJpy > 0
            ? `💳 ${formatJpy(totals.totalJpy)} (1인 ${formatJpy(totals.perPersonJpy)}) 지출 바로 등록`
            : '💳 지출 바로 등록';
      }
    }
    return;
  }

  const budgetSettingsForm = event.target?.closest?.(
    'form[data-form="quick-onboarding"], form[data-form="integrated-settings"], form[data-form="basic-info-sheet"], form[data-form="budget-settings"], form[data-form="flight-cost"]',
  );
  if (budgetSettingsForm && event.target?.name) {
    const fieldName = event.target.name;
    if (fieldName === 'budgetJpyInput' || fieldName === 'budgetKrwInput') {
      const raw = String(event.target.value ?? '');
      const formatted = formatSpotExpenseWithCommas(raw);
      if (formatted !== raw) {
        const prevCursor = typeof event.target.selectionStart === 'number' ? event.target.selectionStart : raw.length;
        const nextCursor = computeFormattedNumericCursor(raw, prevCursor, formatted);
        event.target.value = formatted;
        if (typeof event.target.setSelectionRange === 'function') {
          try {
            event.target.setSelectionRange(nextCursor, nextCursor);
          } catch {
            // ignore
          }
        }
      }
      syncBudgetEditorFormInputs(budgetSettingsForm);
    } else if (fieldName === 'flightCostKrwInput') {
      const raw = String(event.target.value ?? '');
      const formatted = formatSpotExpenseWithCommas(raw);
      if (formatted !== raw) {
        const prevCursor = typeof event.target.selectionStart === 'number' ? event.target.selectionStart : raw.length;
        const nextCursor = computeFormattedNumericCursor(raw, prevCursor, formatted);
        event.target.value = formatted;
        if (typeof event.target.setSelectionRange === 'function') {
          try {
            event.target.setSelectionRange(nextCursor, nextCursor);
          } catch {
            // ignore
          }
        }
      }
      syncFlightCostFormInputs(budgetSettingsForm);
    } else if (fieldName === 'travelerCount' || fieldName === 'krwPer100') {
      if (budgetSettingsForm.querySelector('[data-budget-editor]')) {
        syncBudgetEditorFormInputs(budgetSettingsForm);
      }
      syncFlightCostFormInputs(budgetSettingsForm);
    }
  }

  const draftForm = event.target?.closest?.('form[data-form]');
  const draftKey = getFormDraftKeyForElement(draftForm);
  if (draftForm && draftKey) {
    dirtyDraftFormKeys.add(draftKey);
    saveBookingFormDraftFromElement(draftForm);
  }
});

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => {
    stopAllSpeech();
    flushVisibleBookingFormDrafts();
  });
  window.addEventListener('beforeunload', flushVisibleBookingFormDrafts);
}

if (imageViewerStageEl) {
  const clearImageSwipeVisual = () => {
    const imgEl = imageViewerStageEl.querySelector('.image-viewer-img');
    if (imgEl) {
      imgEl.classList.remove('is-swiping');
      imgEl.style.transform = '';
    }
  };
  imageViewerStageEl.addEventListener(
    'touchstart',
    (event) => {
      if (!imageViewerSlot || imageViewerZoomed || getActiveImageViewerCount() <= 1 || event.touches?.length !== 1) {
        imageViewerTouchStart = null;
        return;
      }
      if (event.target?.closest?.('.image-viewer-thumbs, .image-viewer-nav')) {
        imageViewerTouchStart = null;
        return;
      }
      const touch = event.touches[0];
      imageViewerTouchStart = { x: touch.clientX, y: touch.clientY, swiping: false };
    },
    { passive: true },
  );
  imageViewerStageEl.addEventListener(
    'touchmove',
    (event) => {
      if (!imageViewerTouchStart || imageViewerZoomed) return;
      if (event.touches?.length !== 1) {
        imageViewerTouchStart = null;
        clearImageSwipeVisual();
        return;
      }
      const touch = event.touches[0];
      const dx = touch.clientX - imageViewerTouchStart.x;
      const dy = touch.clientY - imageViewerTouchStart.y;
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        imageViewerTouchStart.swiping = true;
        const imgEl = imageViewerStageEl.querySelector('.image-viewer-img');
        if (imgEl) {
          imgEl.classList.add('is-swiping');
          const offsetX = Math.max(-72, Math.min(72, Math.round(dx * 0.45)));
          imgEl.style.transform = `translateX(${offsetX}px)`;
        }
      }
    },
    { passive: true },
  );
  imageViewerStageEl.addEventListener(
    'touchend',
    (event) => {
      clearImageSwipeVisual();
      if (!imageViewerTouchStart || !imageViewerSlot || imageViewerZoomed) {
        imageViewerTouchStart = null;
        return;
      }
      const touch = event.changedTouches?.[0];
      const start = imageViewerTouchStart;
      imageViewerTouchStart = null;
      if (!touch) return;
      const step = resolveImageViewerSwipeStep(touch.clientX - start.x, touch.clientY - start.y);
      if (step !== 0) {
        stepActiveImageViewer(step);
      }
    },
    { passive: true },
  );
  imageViewerStageEl.addEventListener(
    'touchcancel',
    () => {
      imageViewerTouchStart = null;
      clearImageSwipeVisual();
    },
    { passive: true },
  );
}

document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && String(event.key || '').toLowerCase() === 'k') {
    event.preventDefault();
    if (commandPaletteOpen) {
      commandPaletteOpen = false;
      commandPaletteState.quickExpenseOpen = false;
      renderCommandPaletteModal();
      syncOverlayHistoryGuard();
      restoreOverlayFocus('command-palette');
    } else {
      captureOverlayOpener('command-palette', document.activeElement);
      commandPaletteOpen = true;
      renderCommandPaletteModal();
      syncOverlayHistoryGuard();
    }
    return;
  }

  if (
    event.key === 'Enter' &&
    isImeComposingEvent(event) &&
    event.target?.closest?.('form[data-form], #nearby-reco-search-input, #planb-food-search-input')
  ) {
    event.preventDefault();
    return;
  }

  if (event.key === 'Enter' && !isImeComposingEvent(event)) {
    if (event.target?.id === 'nearby-reco-search-input') {
      event.preventDefault();
      applyNearbySearchQuery(event.target.value, { syncInputValue: true });
      return;
    }
    if (event.target?.id === 'planb-food-search-input') {
      event.preventDefault();
      applyPlanBFoodSearchQuery(event.target.value, { syncInputValue: true });
      return;
    }
  }

  if (event.key === 'Tab') {
    const topDialog = getTopmostOpenDialogEl();
    if (topDialog) {
      const focusable = getDialogFocusableElements(topDialog);
      if (focusable.length === 0) {
        event.preventDefault();
        focusDialogPanel(topDialog);
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (!active || !topDialog.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus({ preventScroll: true });
        return;
      }
      if (event.shiftKey && (active === first || !focusable.includes(active))) {
        event.preventDefault();
        last.focus({ preventScroll: true });
        return;
      }
      if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus({ preventScroll: true });
        return;
      }
    }
  }

  if (
    imageViewerSlot &&
    !isImeComposingEvent(event) &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
  ) {
    const step = event.key === 'ArrowRight' ? 1 : -1;
    if (stepActiveImageViewer(step)) {
      event.preventDefault();
      return;
    }
  }

  if (
    (event.key === 'Enter' || event.key === ' ') &&
    !isImeComposingEvent(event) &&
    event.target &&
    typeof event.target.closest === 'function'
  ) {
    const galleryTrigger = event.target.closest('[data-action="open-photo-gallery"]');
    if (galleryTrigger && event.target === galleryTrigger) {
      event.preventDefault();
      galleryTrigger.click();
      return;
    }
  }

  if (
    event.key === 'Enter' &&
    (event.ctrlKey || event.metaKey) &&
    !isImeComposingEvent(event) &&
    event.target?.tagName === 'TEXTAREA' &&
    !event.target.readOnly
  ) {
    event.preventDefault();
    if (event.target.id === 'translate-source-input') {
      runInAppTranslate();
      return;
    }
    const parentForm = event.target.closest('form');
    if (parentForm) {
      if (typeof parentForm.requestSubmit === 'function') {
        parentForm.requestSubmit();
      } else {
        parentForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      }
    }
    return;
  }

  if (event.key === 'Escape' && !isImeComposingEvent(event)) {
    if (rowMenuEl?.open) {
      event.preventDefault();
      event.stopImmediatePropagation?.();
      rowMenuEl.close();
      return;
    }
    if (manualCopyModalOpen && typeof manualCopyModalCleanup === 'function') {
      event.preventDefault();
      event.stopImmediatePropagation?.();
      manualCopyModalCleanup();
      return;
    }
    if (imageViewerSlot) {
      event.preventDefault();
      closeImageViewerModal();
      return;
    }
    if (vjwModalOpen) {
      event.preventDefault();
      vjwModalOpen = false;
      renderVjwQrModal();
      syncOverlayHistoryGuard();
      restoreOverlayFocus('vjw');
      return;
    }
    if (pendingArrivalSpot) {
      event.preventDefault();
      snoozeArrivalModal(pendingArrivalSpot.spotId);
      return;
    }
    if (activePhraseId || activeCustomOverlay) {
      event.preventDefault();
      activePhraseId = null;
      activeCustomOverlay = null;
      phraseOverlayHighContrast = false;
      stopAllSpeech();
      renderPhraseOverlay();
      syncOverlayHistoryGuard();
      restoreOverlayFocus('phrase');
      return;
    }
    if (pendingResetScope) {
      event.preventDefault();
      pendingResetScope = null;
      renderResetConfirmModal();
      syncOverlayHistoryGuard();
      restoreOverlayFocus('reset');
      return;
    }
    if (commandPaletteOpen) {
      event.preventDefault();
      commandPaletteOpen = false;
      commandPaletteState.quickExpenseOpen = false;
      renderCommandPaletteModal();
      syncOverlayHistoryGuard();
      restoreOverlayFocus('command-palette');
      return;
    }
    if (summaryCardSheetOpen) {
      event.preventDefault();
      summaryCardSheetOpen = false;
      renderSummaryCardSheet();
      syncOverlayHistoryGuard();
      restoreOverlayFocus('summary-card');
      return;
    }
    if (yenHelperSheetOpen) {
      event.preventDefault();
      yenHelperSheetOpen = false;
      renderYenHelperSheet();
      syncOverlayHistoryGuard();
      restoreOverlayFocus('yen-helper');
      return;
    }
    if (taxFreeCalcSheetOpen) {
      event.preventDefault();
      taxFreeCalcSheetOpen = false;
      renderTaxFreeCalcSheet();
      syncOverlayHistoryGuard();
      restoreOverlayFocus('taxfree-calc');
      return;
    }
    if (amenityFinderSheetOpen) {
      event.preventDefault();
      amenityFinderSheetOpen = false;
      renderAmenityFinderSheet();
      syncOverlayHistoryGuard();
      restoreOverlayFocus('amenity-finder');
      return;
    }
    if (photoDiarySheetOpen) {
      event.preventDefault();
      photoDiarySheetOpen = false;
      renderPhotoDiarySheet();
      syncOverlayHistoryGuard();
      restoreOverlayFocus('photo-diary');
      return;
    }
    if (foodCompareSheetOpen) {
      event.preventDefault();
      foodCompareSheetOpen = false;
      renderFoodCompareSheet();
      syncOverlayHistoryGuard();
      restoreOverlayFocus('food-compare');
      return;
    }
    if (menuScanSheetOpen) {
      event.preventDefault();
      menuScanSheetOpen = false;
      renderMenuScanSheet();
      syncOverlayHistoryGuard();
      restoreOverlayFocus('menu-scan');
      return;
    }
    if (basicInfoSheetOpen) {
      event.preventDefault();
      basicInfoSheetOpen = false;
      renderBasicInfoSheet();
      syncOverlayHistoryGuard();
      restoreOverlayFocus('basic-info');
      return;
    }
    if (planBSheetSpotId) {
      event.preventDefault();
      planBSheetSpotId = null;
      renderPlanBSheet();
      syncOverlayHistoryGuard();
      restoreOverlayFocus('planb');
      return;
    }
    if (spotlightGuideActive) {
      event.preventDefault();
      dismissSpotlightGuide({ markDone: true });
    }
  }
});

if (typeof window !== 'undefined') {
  const scheduleSpotlightReposition = () => {
    if (!spotlightGuideActive) return;
    if (spotlightGuideRafId && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(spotlightGuideRafId);
    }
    if (typeof window.requestAnimationFrame === 'function') {
      spotlightGuideRafId = window.requestAnimationFrame(() => {
        spotlightGuideRafId = 0;
        positionSpotlightGuide({ scrollTarget: false });
      });
    } else {
      positionSpotlightGuide({ scrollTarget: false });
    }
  };
  window.addEventListener('resize', scheduleSpotlightReposition);
  window.addEventListener('scroll', scheduleSpotlightReposition, { passive: true });
}

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    if (ignoreNextOverlayPopstate) {
      ignoreNextOverlayPopstate = false;
      const restoreY = pendingOverlayHistoryScrollY;
      pendingOverlayHistoryScrollY = null;
      if (restoreY !== null && !overlayScrollLocked && !hasBlockingOverlayOpen()) {
        restoreOverlayScrollPosition(restoreY);
      }
      scheduleRestoreOverlayHistoryScrollRestoration();
      return;
    }
    const target = resolveNextOverlayToClose({
      imageViewerSlot,
      vjwModalOpen,
      pendingArrivalSpot,
      activePhraseId: activePhraseId || (activeCustomOverlay ? 'custom-translate' : null),
      pendingResetScope,
      commandPaletteOpen,
      summaryCardSheetOpen,
      yenHelperSheetOpen,
      taxFreeCalcSheetOpen,
      amenityFinderSheetOpen,
      photoDiarySheetOpen,
      foodCompareSheetOpen,
      menuScanSheetOpen,
      basicInfoSheetOpen,
      planBSheetSpotId,
      openSpotDetails,
    });
    if (!target) {
      hasOverlayHistoryGuard = false;
      lastOverlayOpenCount = 0;
      return;
    }
    if (target.layer === 'image-viewer') {
      imageViewerSlot = null;
      imageViewerAttachmentId = null;
      imageViewerGalleryItems = [];
      imageViewerGalleryIndex = 0;
      imageViewerZoomed = false;
      renderImageViewerModal();
      restoreOverlayFocus('image-viewer');
    } else if (target.layer === 'vjw-modal') {
      vjwModalOpen = false;
      renderVjwQrModal();
      restoreOverlayFocus('vjw');
    } else if (target.layer === 'arrival-modal') {
      const targetId = pendingArrivalSpot?.spotId || '';
      if (targetId) arrivalCooldownMap.set(targetId, Date.now());
      pendingArrivalSpot = null;
      renderArrivalConfirmModal();
      restoreOverlayFocus('arrival');
    } else if (target.layer === 'phrase') {
      activePhraseId = null;
      activeCustomOverlay = null;
      phraseOverlayHighContrast = false;
      stopAllSpeech();
      renderPhraseOverlay();
      restoreOverlayFocus('phrase');
    } else if (target.layer === 'reset-modal') {
      pendingResetScope = null;
      renderResetConfirmModal();
      restoreOverlayFocus('reset');
    } else if (target.layer === 'command-palette') {
      commandPaletteOpen = false;
      commandPaletteState.quickExpenseOpen = false;
      renderCommandPaletteModal();
      restoreOverlayFocus('command-palette');
    } else if (target.layer === 'summary-card-sheet') {
      summaryCardSheetOpen = false;
      renderSummaryCardSheet();
      restoreOverlayFocus('summary-card');
    } else if (target.layer === 'yen-helper-sheet') {
      yenHelperSheetOpen = false;
      renderYenHelperSheet();
      restoreOverlayFocus('yen-helper');
    } else if (target.layer === 'taxfree-calc-sheet') {
      taxFreeCalcSheetOpen = false;
      renderTaxFreeCalcSheet();
      restoreOverlayFocus('taxfree-calc');
    } else if (target.layer === 'amenity-finder-sheet') {
      amenityFinderSheetOpen = false;
      renderAmenityFinderSheet();
      restoreOverlayFocus('amenity-finder');
    } else if (target.layer === 'photo-diary-sheet') {
      photoDiarySheetOpen = false;
      renderPhotoDiarySheet();
      restoreOverlayFocus('photo-diary');
    } else if (target.layer === 'food-compare-sheet') {
      foodCompareSheetOpen = false;
      renderFoodCompareSheet();
      restoreOverlayFocus('food-compare');
    } else if (target.layer === 'menu-scan-sheet') {
      menuScanSheetOpen = false;
      renderMenuScanSheet();
      restoreOverlayFocus('menu-scan');
    } else if (target.layer === 'basic-info-sheet') {
      basicInfoSheetOpen = false;
      renderBasicInfoSheet();
      restoreOverlayFocus('basic-info');
    } else if (target.layer === 'planb-sheet') {
      planBSheetSpotId = null;
      renderPlanBSheet();
      restoreOverlayFocus('planb');
    } else if (target.layer === 'spot-detail') {
      openSpotDetails.delete(target.targetId);
      render();
    }
    syncOverlayHistoryGuard({ fromPopstate: true });
  });
}

const initialBootParams =
  typeof window !== 'undefined' ? new URLSearchParams(window.location.search || '') : null;
const initialArrivalSpot = initialBootParams ? initialBootParams.get('arrivalSpot') || '' : '';
const initialArrivalDay = initialBootParams ? initialBootParams.get('arrivalDay') || '' : '';
const initialArrivalAction = initialBootParams ? initialBootParams.get('arrivalAction') || 'confirm' : 'confirm';
const initialNearbyZone = initialBootParams ? initialBootParams.get('nearbyZone') || '' : '';
const initialNearbyItem = initialBootParams ? initialBootParams.get('nearbyItem') || '' : '';
const initialNearbyType = initialBootParams ? initialBootParams.get('nearbyType') || '' : '';
const initialQueryDay =
  typeof window !== 'undefined' ? parseDayQueryParam(window.location.search, getActiveTripData().days) : null;
const initialHashTab = getTabFromHash();
if (initialQueryDay) {
  state = setActiveDay(state, initialQueryDay);
  if (!initialHashTab) {
    state = setActiveTab(state, 'schedule');
  }
} else {
  const bootTrip = getActiveTripData();
  const bootJst = getJstTimeParts(Date.now());
  const isDuringTrip = (bootTrip?.days || []).some((d) => d?.isoDate === bootJst.isoDate);
  if (isDuringTrip) {
    const savedDay = (bootTrip?.days || []).find((d) => d?.id === state.activeDayId) || null;
    const shouldAutoAdvance =
      state.activeDayId === 'day1' ||
      !savedDay?.isoDate ||
      savedDay.isoDate < bootJst.isoDate;
    if (shouldAutoAdvance) {
      const autoDayId = resolveAutoActiveDayId(bootTrip, state);
      if (autoDayId && autoDayId !== state.activeDayId) {
        state = setActiveDay(state, autoDayId);
      }
    }
  }
}
if (initialHashTab) {
  state = setActiveTab(state, initialHashTab);
}
syncHashToTab(state.activeTab, state.activeDayId);

// 드래그하는 동안 손가락을 따라다니는 반투명 카드 복제본. 원래 카드는 자리 표시로 흐리게 남는다
let dragGhostEl = null;
let dragGhostOffsetY = 0;

function removeDragGhost() {
  dragGhostEl?.remove();
  dragGhostEl = null;
}

function createDragGhost(itemEl, clientY) {
  removeDragGhost();
  const rect = itemEl.getBoundingClientRect();
  const ghost = itemEl.cloneNode(true);
  ghost.classList.remove('is-dragging');
  ghost.classList.add('drag-ghost');
  ghost.removeAttribute('data-spot-id');
  ghost.setAttribute('aria-hidden', 'true');
  for (const el of ghost.querySelectorAll('[id]')) el.removeAttribute('id');
  ghost.style.width = `${rect.width}px`;
  ghost.style.left = `${rect.left}px`;
  ghost.style.top = `${rect.top}px`;
  document.body.appendChild(ghost);
  dragGhostEl = ghost;
  dragGhostOffsetY = clientY - rect.top;
}

let dragAutoScrollRaf = 0;

function stopDragAutoScroll() {
  if (dragAutoScrollRaf && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(dragAutoScrollRaf);
  }
  dragAutoScrollRaf = 0;
}

function computeDragAutoScrollDelta(clientY) {
  if (typeof window === 'undefined' || !Number.isFinite(clientY)) return 0;
  const topEdge = 96;
  const bottomEdge = window.innerHeight - 120;
  if (clientY < topEdge) {
    const ratio = Math.min(1, (topEdge - clientY) / topEdge);
    return -Math.round(4 + ratio * 10);
  }
  if (clientY > bottomEdge) {
    const bottomSpan = Math.max(40, window.innerHeight - bottomEdge);
    const ratio = Math.min(1, (clientY - bottomEdge) / bottomSpan);
    return Math.round(4 + ratio * 10);
  }
  return 0;
}

function stepDragAutoScroll() {
  dragAutoScrollRaf = 0;
  if (!activeDrag || typeof window === 'undefined') return;
  const delta = computeDragAutoScrollDelta(activeDrag.lastClientY);
  if (!delta) return;
  const beforeY = window.scrollY;
  window.scrollBy(0, delta);
  if (window.scrollY !== beforeY) {
    updateDropTargetFromPointer(activeDrag.lastClientY);
  }
  if (typeof requestAnimationFrame === 'function') {
    dragAutoScrollRaf = requestAnimationFrame(stepDragAutoScroll);
  }
}

function startDragAutoScroll() {
  if (dragAutoScrollRaf || !activeDrag || typeof requestAnimationFrame !== 'function') return;
  if (!computeDragAutoScrollDelta(activeDrag.lastClientY)) return;
  dragAutoScrollRaf = requestAnimationFrame(stepDragAutoScroll);
}

function moveDragGhost(clientY) {
  if (!dragGhostEl) return;
  const rawTop = clientY - dragGhostOffsetY;
  const maxTop = typeof window !== 'undefined' ? Math.max(8, window.innerHeight - 48) : rawTop;
  dragGhostEl.style.top = `${Math.max(8, Math.min(maxTop, rawTop))}px`;
}

function releaseActiveDragCapture(dragState) {
  const handle = dragState?.handleEl;
  const pid = dragState?.pointerId;
  if (!handle || pid === undefined || pid === null) return;
  if (typeof handle.releasePointerCapture === 'function') {
    try {
      if (typeof handle.hasPointerCapture !== 'function' || handle.hasPointerCapture(pid)) {
        handle.releasePointerCapture(pid);
      }
    } catch {
      // ignore releasePointerCapture error
    }
  }
}

function cancelActiveDrag() {
  if (!activeDrag) return;
  const dragState = activeDrag;
  activeDrag = null;
  releaseActiveDragCapture(dragState);
  stopDragAutoScroll();
  setDragScrollLock(false);
  clearDragVisuals();
}

function clearDragVisuals() {
  stopDragAutoScroll();
  if (typeof document === 'undefined') return;
  removeDragGhost();
  for (const el of document.querySelectorAll('.timeline.is-reordering')) {
    el.classList.remove('is-reordering');
  }
  for (const el of document.querySelectorAll('.timeline-item.is-dragging, .timeline-item.is-drop-before, .timeline-item.is-drop-after')) {
    el.classList.remove('is-dragging', 'is-drop-before', 'is-drop-after');
  }
}

function updateDropTargetFromPointer(clientY) {
  if (!activeDrag) return;
  const timelineEl = document.querySelector(`.timeline[data-day-id="${escapeSelectorValue(activeDrag.dayId)}"]`);
  if (!timelineEl) return;
  const items = Array.from(timelineEl.querySelectorAll('.timeline-item[data-spot-id]'));
  for (const item of items) {
    item.classList.remove('is-drop-before', 'is-drop-after');
  }
  if (items.length === 0) return;

  let targetItem = items[items.length - 1];
  let position = 'after';
  for (const item of items) {
    const rect = item.getBoundingClientRect();
    const midY = rect.top + rect.height / 2;
    if (clientY < midY) {
      targetItem = item;
      position = 'before';
      break;
    }
  }
  const ids = items.map((item) => item.dataset.spotId);
  const fromIdx = ids.indexOf(activeDrag.spotId);
  const withoutDragged = ids.filter((id) => id !== activeDrag.spotId);
  const targetSpotId = targetItem.dataset.spotId;
  const targetWithoutIdx = withoutDragged.indexOf(targetSpotId);
  let wouldMove = false;
  if (fromIdx !== -1 && targetWithoutIdx !== -1 && targetSpotId !== activeDrag.spotId) {
    const insertIdx = position === 'after' ? targetWithoutIdx + 1 : targetWithoutIdx;
    wouldMove = insertIdx !== fromIdx;
  }
  if (!wouldMove) {
    activeDrag.targetSpotId = activeDrag.spotId;
    activeDrag.position = 'before';
    return;
  }
  activeDrag.targetSpotId = targetSpotId;
  activeDrag.position = position;
  targetItem.classList.add(position === 'before' ? 'is-drop-before' : 'is-drop-after');
}

const ROW_PRESS_MS = 550;
let suppressClickAfterPress = false;

// 길게 누른 줄에서 할 수 있는 일. 실제 동작은 기존 버튼의 data-action을 그대로 쓴다.
function buildRowMenuItems(rowEl) {
  const d = rowEl.dataset;
  if (rowEl.matches('.timeline-item')) {
    const spot = `data-spot-id="${escapeHtml(d.spotId)}"`;
    const items = [`<button type="button" class="btn btn-soft" data-action="open-planb" ${spot}>✏️ 수정</button>`];
    items.push(
      d.rowCustom
        ? `<button type="button" class="btn btn-danger" data-action="delete-custom-spot" data-day-id="${escapeHtml(d.dayId)}" ${spot}>🗑️ 삭제</button>`
        : `<button type="button" class="btn ${d.rowSkipped ? 'btn-matcha' : 'btn-danger'}" data-action="toggle-skip" ${spot}>${d.rowSkipped ? '↺ 일정 복구' : '🗑️ 일정에서 빼기'}</button>`,
    );
    return items;
  }
  if (rowEl.matches('.expense-item-card')) {
    const id = `data-expense-id="${escapeHtml(d.expenseId)}"`;
    return [
      `<button type="button" class="btn btn-soft" data-action="edit-extra-expense" ${id}>✏️ 수정</button>`,
      `<button type="button" class="btn btn-danger" data-action="remove-extra-expense" ${id}>🗑️ 삭제</button>`,
    ];
  }
  return rowEl.matches('.shopping-item-row')
    ? [`<button type="button" class="btn btn-danger" data-action="remove-shopping-item" data-shopping-id="${escapeHtml(d.shoppingId)}">🗑️ 삭제</button>`]
    : [`<button type="button" class="btn btn-danger" data-action="remove-locker-memo" data-locker-id="${escapeHtml(d.lockerId)}">🗑️ 삭제</button>`];
}

function openRowMenu(rowEl) {
  if (!rowMenuEl) {
    rowMenuEl = document.createElement('dialog');
    rowMenuEl.className = 'row-menu';
    // 버튼의 동작은 document의 클릭 처리로 넘어가므로 여기서는 닫기만 한다
    rowMenuEl.addEventListener('click', (event) => {
      const clickedBtn = event.target.closest('button');
      if (clickedBtn?.dataset?.action) rowMenuClosingForAction = true;
      if (event.target === rowMenuEl || clickedBtn) rowMenuEl.close();
    });
    rowMenuEl.addEventListener('close', () => {
      syncOverlayScrollLock();
      const closingForAction = rowMenuClosingForAction;
      rowMenuClosingForAction = false;
      if (closingForAction) {
        overlayOpenerMap.delete('row-menu');
        return;
      }
      restoreOverlayFocus('row-menu');
    });
    document.body.appendChild(rowMenuEl);
  }
  rowMenuOpenerRowEl = rowEl;
  rowMenuClosingForAction = false;
  const triggerEl =
    document.activeElement &&
    document.activeElement !== document.body &&
    document.activeElement !== document.documentElement &&
    rowEl.contains(document.activeElement)
      ? document.activeElement
      : rowEl.querySelector('button, a[href], summary, [tabindex]:not([tabindex="-1"])') || rowEl;
  captureOverlayOpener('row-menu', triggerEl);
  rowMenuEl.setAttribute('aria-label', `${rowEl.dataset.rowName} 수정·삭제`);
  rowMenuEl.innerHTML = `<div class="row-menu-body"><strong>${escapeHtml(rowEl.dataset.rowName)}</strong>${buildRowMenuItems(rowEl).join('')}<button type="button" class="btn btn-ghost">취소</button></div>`;
  if (!rowMenuEl.open) rowMenuEl.showModal();
  syncOverlayScrollLock();
}

function cancelRowPress() {
  if (!rowPress) return;
  clearTimeout(rowPress.timer);
  rowPress = null;
}

if (typeof document !== 'undefined') {
  // 입력칸(붙여넣기)과 SOS 주소(직접 복사)만 기본 메뉴를 남긴다
  document.addEventListener('contextmenu', (event) => {
    if (!event.target.closest?.('input, textarea, .sos-jp-addr')) event.preventDefault();
  });

  document.addEventListener('pointerdown', (event) => {
    suppressClickAfterPress = false;
    cancelRowPress();
    if (!event.isPrimary || event.button !== 0) return;
    if (event.target.closest('input, textarea, select, .spot-drag-handle')) return;
    const rowEl = event.target.closest('.timeline-item, .expense-item-card, .shopping-item-row, .locker-item');
    if (!rowEl) return;
    rowPress = {
      x: event.clientX,
      y: event.clientY,
      timer: setTimeout(() => {
        rowPress = null;
        suppressClickAfterPress = true;
        openRowMenu(rowEl);
      }, ROW_PRESS_MS),
    };
  });
  document.addEventListener('pointermove', (event) => {
    if (rowPress && Math.hypot(event.clientX - rowPress.x, event.clientY - rowPress.y) > 10) cancelRowPress();
  });
  document.addEventListener('pointerup', cancelRowPress);
  document.addEventListener('pointercancel', cancelRowPress);
  // 길게 누른 손가락을 뗄 때 생기는 클릭이 카드나 메뉴를 누르지 않게 한다 (키보드 클릭은 detail이 0)
  document.addEventListener(
    'click',
    (event) => {
      if (suppressClickAfterSwipeUntilMs > Date.now() && event.detail !== 0) {
        suppressClickAfterSwipeUntilMs = 0;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (!suppressClickAfterPress || event.detail === 0) return;
      suppressClickAfterPress = false;
      event.preventDefault();
      event.stopPropagation();
    },
    true,
  );

  document.addEventListener('pointerdown', (event) => {
    const handle = event.target.closest('.spot-drag-handle[data-drag-handle="true"]');
    if (!handle) return;
    if (event.isPrimary === false || activeDrag) return;
    if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') return;
    const spotId = handle.dataset.spotId;
    const dayId = handle.dataset.dayId;
    const itemEl = handle.closest('.timeline-item');
    const timelineEl = handle.closest('.timeline');
    if (!spotId || !dayId || !itemEl || !timelineEl) return;

    event.preventDefault();
    cancelRowPress();
    clearDragVisuals();
    setDragScrollLock(true);
    activeDrag = {
      pointerId: event.pointerId,
      handleEl: handle,
      spotId,
      dayId,
      targetSpotId: spotId,
      position: 'before',
      startY: event.clientY,
      lastClientY: event.clientY,
    };
    timelineEl.classList.add('is-reordering');
    itemEl.classList.add('is-dragging');
    createDragGhost(itemEl, event.clientY);
    if (typeof handle.setPointerCapture === 'function') {
      try {
        handle.setPointerCapture(event.pointerId);
      } catch {
        // ignore capture error
      }
    }
  });

  document.addEventListener(
    'touchmove',
    (event) => {
      if (activeDrag) {
        event.preventDefault();
        return;
      }
      if (
        overlayScrollLocked &&
        event.target?.closest?.('.sheet-backdrop, .modal-backdrop, .phrase-overlay-backdrop, .image-viewer-backdrop')
      ) {
        event.preventDefault();
      }
    },
    { passive: false },
  );

  document.addEventListener('pointermove', (event) => {
    if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;
    event.preventDefault();
    activeDrag.lastClientY = event.clientY;
    moveDragGhost(event.clientY);
    updateDropTargetFromPointer(event.clientY);
    if (computeDragAutoScrollDelta(event.clientY)) {
      startDragAutoScroll();
    } else {
      stopDragAutoScroll();
    }
  });

  const finishPointerDrag = (event, cancelled = false) => {
    if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;
    const dragState = activeDrag;
    activeDrag = null;
    releaseActiveDragCapture(dragState);
    stopDragAutoScroll();
    setDragScrollLock(false);
    clearDragVisuals();
    if (cancelled || !dragState.targetSpotId || dragState.targetSpotId === dragState.spotId) {
      return;
    }
    const activeData = getActiveTripData();
    const day = activeData.days.find((d) => d.id === dragState.dayId);
    if (!day) return;
    const currentOrder = getOrderedDaySpots(day, state).map((s) => s.id);
    const withoutDragged = currentOrder.filter((id) => id !== dragState.spotId);
    const targetIdx = withoutDragged.indexOf(dragState.targetSpotId);
    if (targetIdx === -1) return;
    const insertIdx = dragState.position === 'after' ? targetIdx + 1 : targetIdx;
    const nextOrder = [
      ...withoutDragged.slice(0, insertIdx),
      dragState.spotId,
      ...withoutDragged.slice(insertIdx),
    ];
    if (nextOrder.every((id, idx) => id === currentOrder[idx])) return;

    const savedScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    const nextState = reorderDaySpots(state, dragState.dayId, nextOrder, getDayAllSpots(day, state), {
      movedSpotId: dragState.spotId,
      day,
      tripData: activeData,
    });
    trackPromotedNowSpot(activeData, state, nextState);
    skipNextScrollRestore = true;
    commitScheduleChangeWithDiff(
      dragState.spotId,
      nextState,
      '일정 순서를 변경하고 시각·이동 경로를 자동 재계산했습니다!',
      { undoable: true },
    );
    if (typeof window !== 'undefined') {
      window.scrollTo(0, savedScrollY);
    }
  };

  document.addEventListener('pointerup', (event) => finishPointerDrag(event, false));
  document.addEventListener('pointercancel', (event) => finishPointerDrag(event, true));
  document.addEventListener('lostpointercapture', (event) => finishPointerDrag(event, true));
}

const RESUME_VIEW_STATE_KEY = 'osaka-resume-view-state-v1';
const RESUME_VIEW_MAX_AGE_MS = 15000;

function saveResumeViewState() {
  try {
    if (typeof sessionStorage === 'undefined' || typeof window === 'undefined') return;
    sessionStorage.setItem(
      RESUME_VIEW_STATE_KEY,
      JSON.stringify({
        ts: Date.now(),
        tab: state.activeTab,
        dayId: state.activeDayId,
        scrollY: getEffectiveWindowScrollY(),
        openSpotIds: Array.from(openSpotDetails),
        forceRain: Boolean(weatherUiState.forceRain),
      }),
    );
  } catch {
    // ignore sessionStorage restriction
  }
}

function consumeResumeViewState() {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(RESUME_VIEW_STATE_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(RESUME_VIEW_STATE_KEY);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if (Date.now() - Number(parsed.ts || 0) > RESUME_VIEW_MAX_AGE_MS) return null;
    if (parsed.tab !== state.activeTab || parsed.dayId !== state.activeDayId) return null;
    return parsed;
  } catch {
    return null;
  }
}

function hasResumeBlockingOverlayOrForm() {
  if (isUserActivelyEditingForm()) return true;
  return Boolean(
    activePhraseId ||
      activeCustomOverlay ||
      vjwModalOpen ||
      planBSheetSpotId ||
      imageViewerSlot ||
      pendingArrivalSpot ||
      pendingResetScope ||
      editingExpenseId ||
      rowMenuEl?.open,
  );
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPwaInstallPrompt = event;
    pwaInstalledNow = false;
    renderInBackground();
  });

  window.addEventListener('appinstalled', () => {
    deferredPwaInstallPrompt = null;
    pwaInstalledNow = true;
    showToast('📲 홈 화면에 앱이 설치되었습니다!');
    renderInBackground();
  });

  window.addEventListener('hashchange', () => {
    const nextTab = getTabFromHash();
    if (nextTab && nextTab !== state.activeTab) {
      switchTab(nextTab, { syncHash: false });
    }
  });

  window.addEventListener('online', () => {
    isOffline = false;
    renderInBackground();
    showToast('네트워크가 다시 연결되었습니다.');
    if (activeSyncRoomCode && offlineSyncQueue.getPendingCount(activeSyncRoomCode) > 0) {
      flushOfflineQueueToSyncRoom({ showFeedback: true, manual: true });
    } else if (tripSyncClient) {
      tripSyncClient.flushPending(TRIP_DATA, { manual: true });
    }
  });

  window.addEventListener('offline', () => {
    isOffline = true;
    renderInBackground();
    showToast('오프라인 상태입니다. 저장된 일정은 계속 사용하며 지도 클릭 시 주소가 자동 복사됩니다.');
  });

  let lastVisibilitySyncAt = 0;
  let hiddenAtMs = 0;
  let lastResumeJstDate = getJstTimeParts(Date.now()).isoDate;
  let lastResumeRefreshAt = 0;

  function syncAutoActiveDayOnResume(nowMs = Date.now()) {
    const activeData = getActiveTripData();
    const jstDate = getJstTimeParts(nowMs).isoDate;
    if (jstDate === lastResumeJstDate) return;
    lastResumeJstDate = jstDate;
    const isDuringTrip = (activeData?.days || []).some((d) => d?.isoDate === jstDate);
    if (!isDuringTrip) return;
    const autoDayId = resolveAutoActiveDayId(activeData, state, nowMs);
    if (autoDayId && autoDayId !== state.activeDayId) {
      state = setActiveDay(state, autoDayId);
    }
  }

  function refreshLiveNowCountdownInDom(nowMs = Date.now()) {
    if (hasFatalRenderError || state.activeTab !== 'schedule' || !mainEl) return;
    const stripEl = mainEl.querySelector('.now-departure-strip');
    if (!stripEl) return;
    const activeData = getActiveTripData();
    const nowJstDate = getJstTimeParts(nowMs).isoDate;
    const isDuringTripNow = (activeData?.days || []).some((d) => d?.isoDate === nowJstDate);
    const nowInfo = getNowSpot(activeData, state, isDuringTripNow ? { nowMs } : null);
    if (!nowInfo?.resolved) return;

    const nowDay = activeData?.days?.find((d) => d.id === nowInfo.dayId) || null;
    const tripEndDate =
      typeof state?.tripPeriod?.endDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(state.tripPeriod.endDate.trim())
        ? state.tripPeriod.endDate.trim()
        : '';
    if (tripEndDate && nowJstDate > tripEndDate) {
      stripEl.className = 'now-departure-strip is-upcoming';
      stripEl.dataset.countdownStatus = 'post-trip';
      stripEl.innerHTML = `
        <div class="now-departure-main">
          <span class="now-departure-icon" aria-hidden="true">🏁</span>
          <strong>여행 기간(${escapeHtml(formatHeaderPeriodLabel(state.tripPeriod))})이 지났습니다</strong>
        </div>
        <div class="now-departure-sub small muted">남은 일정이 있다면 완료 처리하거나 예산·정산과 요약 리포트를 확인해 보세요.</div>
      `;
      return;
    }

    const departureCountdown = getNextSpotDepartureCountdown(nowDay, nowInfo.resolved, nowMs);
    if (departureCountdown.status === 'inactive') return;
    const toneClass = departureCountdown.isOverdue
      ? 'is-overdue'
      : departureCountdown.isUrgent
        ? 'is-urgent'
        : 'is-upcoming';
    stripEl.className = `now-departure-strip ${toneClass}`;
    stripEl.dataset.countdownStatus = departureCountdown.status;
    stripEl.innerHTML = `
      <div class="now-departure-main">
        <span class="now-departure-icon" aria-hidden="true">${departureCountdown.isOverdue ? '🚨' : departureCountdown.isUrgent ? '⚡' : '⏱️'}</span>
        <strong>${escapeHtml(departureCountdown.countdownLabel)}</strong>
      </div>
      ${departureCountdown.suggestedDepartTime ? `<div class="now-departure-sub small muted">권장 출발 ${escapeHtml(departureCountdown.suggestedDepartTime)}</div>` : ''}
    `;
  }

  function restartCountdownInterval() {
    if (countdownIntervalId !== null) {
      window.clearInterval(countdownIntervalId);
      countdownIntervalId = null;
    }
    countdownIntervalId = window.setInterval(() => {
      if (
        hasFatalRenderError ||
        activeDrag ||
        rowPress ||
        imageViewerSlot ||
        vjwModalOpen ||
        pendingArrivalSpot ||
        pendingResetScope ||
        basicInfoSheetOpen ||
        activePhraseId ||
        activeCustomOverlay ||
        editingExpenseId ||
        state.activeTab !== 'schedule' ||
        planBSheetSpotId
      ) {
        refreshLiveNowCountdownInDom(Date.now());
        return;
      }
      const activeEl = document.activeElement;
      const activeTag = activeEl?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
        refreshLiveNowCountdownInDom(Date.now());
        return;
      }
      if (activeEl && typeof activeEl.closest === 'function' && activeEl.closest('.custom-spot-add-card')) {
        refreshLiveNowCountdownInDom(Date.now());
        return;
      }
      const nowMs = Date.now();
      const activeData = getActiveTripData();
      const nowJstDate = getJstTimeParts(nowMs).isoDate;
      const isDuringTripNow = (activeData?.days || []).some((d) => d?.isoDate === nowJstDate);
      const nowInfo = getNowSpot(activeData, state, isDuringTripNow ? { nowMs } : null);
      const nextSpotKey = `${nowJstDate}|${nowInfo?.dayId || ''}|${nowInfo?.resolved?.id || ''}|${state.activeDayId || ''}`;
      if (!lastCountdownSpotKey || nextSpotKey === lastCountdownSpotKey) {
        lastCountdownSpotKey = nextSpotKey;
        refreshLiveNowCountdownInDom(nowMs);
        return;
      }
      lastCountdownSpotKey = nextSpotKey;
      render();
    }, 30000);
  }

  function refreshNowAndCountdownOnResume({ nowMs = Date.now(), force = false } = {}) {
    if (!force && nowMs - lastResumeRefreshAt < 1000) return;
    lastResumeRefreshAt = nowMs;
    syncAutoActiveDayOnResume(nowMs);
    restartCountdownInterval();
    syncFieldTimerTick();
    refreshFieldTimerInDom(nowMs);
    const typing =
      typeof document !== 'undefined' &&
      /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
    const hasBlockingUi = hasResumeBlockingOverlayOrForm();
    if (state.activeTab === 'schedule' && !hasBlockingUi && !activeDrag && !typing) {
      render();
    } else if (state.activeTab === 'schedule') {
      refreshLiveNowCountdownInDom(nowMs);
    }
  }

  const BACKGROUND_RELOAD_MIN_MS = 5000;
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        hiddenAtMs = Date.now();
        stopAllSpeech();
        flushVisibleBookingFormDrafts();
        return;
      }
      if (document.visibilityState === 'visible') {
        // 백그라운드에 5초 이상 있다가 돌아오면 새로고침한다 (새 배포와 동행자 변경을 받기 위해).
        // 입력 중이거나 모달·카드 열람 중이거나 오프라인이면 건너뛴다. 탭·일차·스크롤은 복원한다.
        if (vjwFilePickerActiveUntilMs > Date.now()) {
          vjwFilePickerActiveUntilMs = Math.min(vjwFilePickerActiveUntilMs, Date.now() + 3000);
        }
        const nowMs = Date.now();
        const awayMs = hiddenAtMs ? nowMs - hiddenAtMs : 0;
        hiddenAtMs = 0;
        const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
        const hasBlockingUi = hasResumeBlockingOverlayOrForm();
        if (awayMs >= BACKGROUND_RELOAD_MIN_MS && !activeDrag && !typing && !hasBlockingUi && navigator.onLine !== false) {
          saveResumeViewState();
          window.location.reload();
          return;
        }
        if (navigator.onLine !== false) {
          swRegistration?.update?.().catch(() => {});
        }
        refreshNowAndCountdownOnResume({ nowMs, force: true });
        tryAutoStartGpsWatch({ fromVisibility: true });
        if (tripSyncClient && !isOffline && !syncUiState?.autoRetryPaused && !manualSyncInFlight) {
          const now = Date.now();
          if (now - lastVisibilitySyncAt >= 3000) {
            lastVisibilitySyncAt = now;
            if (activeSyncRoomCode && offlineSyncQueue.getPendingCount(activeSyncRoomCode) > 0) {
              if (offlineQueueFlushingSessionSeq !== syncSessionSeq) {
                flushOfflineQueueToSyncRoom({ showFeedback: true });
              }
            } else {
              tripSyncClient.flushPending(TRIP_DATA, { silent: true });
            }
          }
        }
      }
    });
  }

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      cancelRowPress();
      cancelActiveDrag();
      refreshNowAndCountdownOnResume({ nowMs: Date.now(), force: true });
    }
  });

  window.addEventListener('focus', () => {
    if (vjwFilePickerActiveUntilMs > Date.now()) {
      vjwFilePickerActiveUntilMs = Math.min(vjwFilePickerActiveUntilMs, Date.now() + 3000);
    }
    if (typeof document !== 'undefined' && document.visibilityState === 'visible' && !activeDrag) {
      refreshNowAndCountdownOnResume({ nowMs: Date.now(), force: false });
    }
  });

  window.addEventListener('blur', () => {
    cancelRowPress();
    cancelActiveDrag();
  });

  if (
    window.location.protocol !== 'file:' &&
    typeof navigator !== 'undefined' &&
    'serviceWorker' in navigator &&
    typeof navigator.serviceWorker.register === 'function'
  ) {
    const hadExistingController = Boolean(navigator.serviceWorker.controller);
    let swReloadedOnce = false;
    if (typeof navigator.serviceWorker.addEventListener === 'function') {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadExistingController || swReloadedOnce) return;
        flushVisibleBookingFormDrafts();
        if (isUserActivelyEditingForm()) {
          showToast('✨ 새 버전이 준비되었습니다. 입력을 저장한 뒤 새로고침하면 적용됩니다.');
          return;
        }
        swReloadedOnce = true;
        window.location.reload();
      });
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data?.type === 'ARRIVAL_NOTIFICATION_ACTION') {
          handleArrivalNotificationAction(event.data);
        } else if (event.data?.type === 'NEARBY_RECO_NOTIFICATION_ACTION') {
          handleNearbyRecoNotificationAction(event.data);
        }
      });
    }
    navigator.serviceWorker
      .register('./sw.js', { updateViaCache: 'none' })
      .then((reg) => {
        swRegistration = reg;
        isSwReady = true;
        renderInBackground();
        if (reg && typeof reg.update === 'function') {
          reg.update().catch(() => {});
        }
      })
      .catch(() => {
        // ignore SW registration failure in unsupported contexts
      });
  }

  restartCountdownInterval();
  syncFieldTimerTick();
}

if (mainEl && typeof mainEl.addEventListener === 'function') {
  mainEl.addEventListener(
    'toggle',
    (event) => {
      const detailsEl = event.target;
      if (!detailsEl || detailsEl.tagName !== 'DETAILS') return;
      const key = detailsEl.dataset?.detailsKey;
      if (!key) return;
      const expectedSync = detailsEl.dataset.syncingOpenTarget;
      if (expectedSync !== undefined) {
        delete detailsEl.dataset.syncingOpenTarget;
        if ((expectedSync === '1') === Boolean(detailsEl.open)) {
          return;
        }
      }
      if (detailsEl.open) {
        if (userCollapsedDetailsKeys.delete(key)) {
          saveUserCollapsedDetailsKeys();
        }
      } else {
        pendingOpenDetailsKeys.delete(key);
        if (!userCollapsedDetailsKeys.has(key)) {
          userCollapsedDetailsKeys.add(key);
          saveUserCollapsedDetailsKeys();
        }
      }
    },
    true,
  );

  const clearSpotSwipeVisuals = (swipe) => {
    if (!swipe) return;
    if (swipe.shellEl) {
      swipe.shellEl.classList.remove('is-swiping', 'is-swiping-right', 'is-swiping-left', 'is-swipe-armed');
      swipe.shellEl.style.removeProperty('--swipe-progress');
    }
    if (swipe.cardEl) {
      swipe.cardEl.style.transform = '';
    }
  };

  mainEl.addEventListener(
    'touchstart',
    (event) => {
      if (
        activeDrag ||
        hasBlockingOverlayOpen() ||
        state.activeTab !== 'schedule' ||
        event.touches.length !== 1
      ) {
        clearSpotSwipeVisuals(spotSwipeState);
        spotSwipeState = null;
        return;
      }
      const target = event.target;
      if (
        target &&
        target.closest(
          'input, textarea, select, .spot-drag-handle, .timeline.is-reordering, .transit-option-bar, .day-tabs, .profile-bar',
        )
      ) {
        clearSpotSwipeVisuals(spotSwipeState);
        spotSwipeState = null;
        return;
      }
      const shellEl = target?.closest?.('.spot-swipe-shell[data-spot-swipe-shell]');
      const cardEl = shellEl?.querySelector('.spot-card');
      const spotId = shellEl?.dataset?.spotSwipeShell || '';
      if (!shellEl || !cardEl || !spotId) {
        spotSwipeState = null;
        return;
      }
      const t = event.touches[0];
      spotSwipeState = {
        spotId,
        shellEl,
        cardEl,
        startX: t.clientX,
        startY: t.clientY,
        lastDx: 0,
        lastDy: 0,
        locked: false,
        wasArmed: false,
      };
    },
    { passive: true },
  );

  mainEl.addEventListener(
    'touchmove',
    (event) => {
      if (!spotSwipeState) return;
      if (activeDrag || hasBlockingOverlayOpen() || state.activeTab !== 'schedule' || event.touches.length !== 1) {
        clearSpotSwipeVisuals(spotSwipeState);
        spotSwipeState = null;
        return;
      }
      const t = event.touches[0];
      const dx = t.clientX - spotSwipeState.startX;
      const dy = t.clientY - spotSwipeState.startY;
      if (!spotSwipeState.locked && Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx)) {
        clearSpotSwipeVisuals(spotSwipeState);
        spotSwipeState = null;
        return;
      }
      const gesture = resolveSpotSwipeGesture({ dx, dy });
      if (!spotSwipeState.locked && gesture.locked) {
        spotSwipeState.locked = true;
        cancelRowPress();
      }
      if (!spotSwipeState.locked) return;

      if (event.cancelable) event.preventDefault();
      spotSwipeState.lastDx = dx;
      spotSwipeState.lastDy = dy;
      spotSwipeState.shellEl.classList.add('is-swiping');
      spotSwipeState.shellEl.classList.toggle('is-swiping-right', gesture.direction === 'right');
      spotSwipeState.shellEl.classList.toggle('is-swiping-left', gesture.direction === 'left');
      spotSwipeState.shellEl.classList.toggle('is-swipe-armed', gesture.isArmed);
      spotSwipeState.shellEl.style.setProperty('--swipe-progress', gesture.progress.toFixed(2));
      spotSwipeState.cardEl.style.transform = prefersReducedMotion()
        ? ''
        : `translate3d(${gesture.clampedX}px, 0, 0)`;

      if (gesture.isArmed && !spotSwipeState.wasArmed) {
        spotSwipeState.wasArmed = true;
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          try {
            navigator.vibrate(10);
          } catch {
            // ignore unsupported vibration
          }
        }
      } else if (!gesture.isArmed && spotSwipeState.wasArmed) {
        spotSwipeState.wasArmed = false;
      }
    },
    { passive: false },
  );

  mainEl.addEventListener(
    'touchend',
    (event) => {
      const s = spotSwipeState;
      spotSwipeState = null;
      if (!s) return;
      if (!s.locked || activeDrag || hasBlockingOverlayOpen() || state.activeTab !== 'schedule') {
        clearSpotSwipeVisuals(s);
        return;
      }
      const touch = event.changedTouches?.[0];
      const dx = touch ? touch.clientX - s.startX : s.lastDx;
      const dy = touch ? touch.clientY - s.startY : s.lastDy;
      const gesture = resolveSpotSwipeGesture({ dx, dy });
      suppressClickAfterSwipeUntilMs = Date.now() + 350;
      clearSpotSwipeVisuals(s);

      if (gesture.action === 'complete') {
        performToggleSpotComplete(s.spotId);
      } else if (gesture.action === 'planb') {
        const opener = s.cardEl.querySelector('.spot-summary-trigger') || s.cardEl;
        openPlanBSheetForSpot(s.spotId, opener);
      }
    },
    { passive: true },
  );

  mainEl.addEventListener(
    'touchcancel',
    () => {
      if (spotSwipeState) {
        clearSpotSwipeVisuals(spotSwipeState);
        spotSwipeState = null;
      }
    },
    { passive: true },
  );

  mainEl.addEventListener(
    'touchstart',
    (event) => {
      if (
        activeDrag ||
        planBSheetSpotId ||
        pendingResetScope ||
        state.activeTab !== 'schedule' ||
        event.touches.length !== 1
      ) {
        daySwipeState = null;
        return;
      }
      const target = event.target;
      if (
        target &&
        target.closest(
          'input, textarea, select, button, a, summary, details, .spot-swipe-shell, .spot-card, .spot-drag-handle, .timeline.is-reordering, .spot-actions, .spot-drawer, .spot-summary-trigger, .transit-option-bar, .custom-spot-add-card, .day-tabs, .profile-bar',
        )
      ) {
        daySwipeState = null;
        return;
      }
      const t = event.touches[0];
      daySwipeState = {
        startX: t.clientX,
        startY: t.clientY,
        startTime: Date.now(),
      };
    },
    { passive: true },
  );

  mainEl.addEventListener(
    'touchend',
    (event) => {
      if (!daySwipeState || activeDrag || planBSheetSpotId || pendingResetScope || state.activeTab !== 'schedule') {
        daySwipeState = null;
        return;
      }
      const touch = event.changedTouches?.[0];
      const start = daySwipeState;
      daySwipeState = null;
      if (!touch) return;
      const dx = touch.clientX - start.startX;
      const dy = touch.clientY - start.startY;
      if (Math.abs(dx) >= 60 && Math.abs(dx) > Math.abs(dy) * 1.6 && Date.now() - start.startTime < 700) {
        const dir = dx < 0 ? 'next' : 'prev';
        const nextDayId = getAdjacentDayId(getActiveTripData().days, state.activeDayId, dir);
        if (nextDayId) {
          clearRecentTimeShifts();
          commitState(setActiveDay(state, nextDayId), '', { skipSyncPush: true });
        }
      }
    },
    { passive: true },
  );

  mainEl.addEventListener(
    'touchcancel',
    () => {
      daySwipeState = null;
    },
    { passive: true },
  );

  mainEl.addEventListener(
    'error',
    (event) => {
      const img = event.target;
      if (!img || img.tagName !== 'IMG') return;
      if (img.classList?.contains('schedule-hero-slide')) {
        const failedUrl = String(img.getAttribute('src') || '').trim();
        if (failedUrl) failedHeroSlideUrls.add(failedUrl);
        img.dataset.heroFailed = '1';
        img.style.display = 'none';
        return;
      }
      if (img.classList?.contains('magazine-photo-img')) {
        applyMagazinePhotoFallback(img);
      }
    },
    true,
  );
}

if (planBSheetBodyEl) {
  planBSheetBodyEl.addEventListener(
    'error',
    (event) => {
      const img = event.target;
      if (img && img.tagName === 'IMG' && img.classList?.contains('magazine-photo-img')) {
        applyMagazinePhotoFallback(img);
      }
    },
    true,
  );
}

const BROWSER_THEME_COLORS = Object.freeze({
  light: '#f6f7fb',
  dark: '#0f121d',
});

function syncBrowserThemeColor(isDarkOverride = null) {
  if (typeof document === 'undefined' || !document.head) return null;
  const isDark =
    typeof isDarkOverride === 'boolean'
      ? isDarkOverride
      : typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? Boolean(window.matchMedia('(prefers-color-scheme: dark)')?.matches)
        : false;
  const nextColor = isDark ? BROWSER_THEME_COLORS.dark : BROWSER_THEME_COLORS.light;
  if (document.documentElement) {
    document.documentElement.dataset.colorScheme = isDark ? 'dark' : 'light';
  }
  let primaryMeta = document.getElementById('app-theme-color');
  if (!primaryMeta || primaryMeta.tagName !== 'META') {
    primaryMeta = document.createElement('meta');
    primaryMeta.id = 'app-theme-color';
    primaryMeta.setAttribute('name', 'theme-color');
    const firstThemeMeta = document.head.querySelector('meta[name="theme-color"]');
    if (firstThemeMeta) {
      document.head.insertBefore(primaryMeta, firstThemeMeta);
    } else {
      document.head.appendChild(primaryMeta);
    }
  }
  primaryMeta.setAttribute('content', nextColor);
  return nextColor;
}

function initBrowserThemeColorSync() {
  syncBrowserThemeColor();
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  if (!mediaQuery) return;
  const onSchemeChange = (ev) => syncBrowserThemeColor(Boolean(ev?.matches));
  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', onSchemeChange);
  } else if (typeof mediaQuery.addListener === 'function') {
    mediaQuery.addListener(onSchemeChange);
  }
}

try {
  initBrowserThemeColorSync();
  if (bootLoadError) {
    renderFatalErrorFallback(bootLoadError);
  } else {
    const resumeView = consumeResumeViewState();
    if (Array.isArray(resumeView?.openSpotIds)) {
      for (const spotId of resumeView.openSpotIds) {
        if (typeof spotId === 'string' && spotId) {
          openSpotDetails.add(spotId);
          collapsedSpotDetails.delete(spotId);
        }
      }
    }
    if (resumeView?.forceRain) {
      weatherUiState = { ...weatherUiState, forceRain: true };
    }
    render();
    if (typeof window !== 'undefined' && Number(resumeView?.scrollY) > 0 && !initialArrivalSpot && !initialNearbyItem) {
      const targetScrollY = Number(resumeView.scrollY);
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => window.scrollTo(0, targetScrollY));
      } else {
        window.scrollTo(0, targetScrollY);
      }
    }
    hydrateActiveProfileAttachments();
    if (initialArrivalSpot) {
      handleArrivalNotificationAction({
        action: initialArrivalAction || 'confirm',
        spotId: initialArrivalSpot,
        dayId: initialArrivalDay,
      });
    } else if (initialNearbyZone || initialNearbyItem) {
      handleNearbyRecoNotificationAction({
        zone: initialNearbyZone,
        itemId: initialNearbyItem,
        itemType: initialNearbyType,
      });
    }
    tryAutoStartGpsWatch();
    if (activeSyncRoomCode) {
      connectSyncRoom(activeSyncRoomCode, { pushInitialIfEmpty: false });
    }
  }
} catch (err) {
  renderFatalErrorFallback(err);
}
