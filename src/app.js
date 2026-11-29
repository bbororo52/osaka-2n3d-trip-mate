import { FOOD_CATEGORIES, TRIP_DATA, getTripDataForPreset } from './data/tripData.js';
import {
  DEFAULT_PROFILE_ID,
  OVERLAY_HISTORY_STATE_KEY,
  STORAGE_KEY,
  SYNC_ENDPOINT_STORAGE_KEY,
  SYNC_ROOM_STORAGE_KEY,
  addCustomAddedSpot,
  addExtraExpense,
  applyParsedAccommodationBooking,
  applyParsedClinicBooking,
  applyParsedFlightBooking,
  applyRecommendedAccommodation,
  applyRecommendedClinic,
  buildExternalTranslateLinks,
  buildGoogleMapsUrl,
  calculateDistanceMeters,
  calculateTaxFreeShopping,
  clearBookingAttachmentMeta,
  clearManualNowSpot,
  clearSpotCompletedAt,
  completeSpotAtTime,
  computeBudgetConversion,
  computeChecklistProgress,
  computeClinicChecklistProgress,
  computeFormattedNumericCursor,
  computeOverlayHistoryTransition,
  computePreservedScrollY,
  computeScheduleTimeDiffs,
  computeSettlementTransfers,
  computeSummary,
  computeTransitPassComparison,
  computeTripBalanceReport,
  convertBudgetInputOnScopeChange,
  copyTextWithFallback,
  createInitialState,
  createProfileStorageManager,
  createSpeechRecognizer,
  createStorageAdapter,
  createTripSyncClient,
  detectArrivedSpot,
  detectInAppBrowser,
  dismissQuickGuide,
  escapeHtml,
  evaluateDaySchedule,
  exportStateJson,
  extractSafeBackupJson,
  findNearestSpots,
  formatCountdownLabel,
  formatDiningPhrase,
  formatDistanceLabel,
  formatFatalErrorDetail,
  formatHeaderPeriodLabel,
  formatKakaoScheduleNotice,
  formatKakaoSettlementNotice,
  formatMinutesToTime,
  formatSpotExpenseWithCommas,
  generateSyncRoomCode,
  getAdjacentDayId,
  getDayAllSpots,
  getDayExecutionSummary,
  getEmergencySosContacts,
  getNearbyFoodCategories,
  getNearbyFoodOptions,
  getNextTrainDepartures,
  getNowSpot,
  getOpenOverlayLayerCount,
  getOrderedDaySpots,
  getResetImpactSummary,
  getSafeBrowserStorage,
  getSpotCoords,
  getSpotTimingStatus,
  getTrainTimetablesForSpot,
  getUpcomingKeyDeadlines,
  hasConfiguredAccommodation,
  hasConfiguredClinic,
  hasConfiguredTripPeriod,
  hasSharedSyncChanges,
  importStateJson,
  isIgnorableBrowserError,
  isSpeechRecognitionSupported,
  maskSensitiveValue,
  mergeRemoteSyncState,
  parseAccommodationBookingText,
  parseClinicBookingText,
  parseDayQueryParam,
  parseFlightBookingText,
  parseSyncEndpointQueryParam,
  parseSyncRoomQueryParam,
  parseTimeToMinutes,
  partitionChecklistItemsByStatus,
  partitionDaySpotsByStatus,
  prefersReducedMotion,
  removeCustomAddedSpot,
  removeExtraExpense,
  reorderDaySpots,
  resetDaySpotOrder,
  resetDayTimeOffset,
  resetExpensesOnly,
  resetTripState,
  resetVisitsOnly,
  resolveCustomSpotMapQuery,
  resolveEffectiveTripData,
  resolveNextOverlayToClose,
  resolveOfflineMapCopyPayload,
  resolveSpotView,
  resolveTranslateEndpoint,
  sanitizeSyncEndpointUrl,
  sanitizeSyncRoomCode,
  selectPlanB,
  selectSpotTransit,
  setActiveDay,
  setActiveTab,
  setBookingAttachmentMeta,
  setCustomSpot,
  setManualNowSpot,
  setSpotExpense,
  setSpotNote,
  shiftDayTimeOffset,
  shouldInterceptOfflineMapClick,
  speakText,
  stopSpeech,
  toggleChecklistItem,
  isPersonalChecklistItem,
  toggleExtraExpensePersonal,
  toggleShowSensitive,
  toggleSpotComplete,
  toggleSpotSkip,
  translateTextWithFallback,
  triggerActionFeedback,
  updateAccommodation,
  updateBookingSecrets,
  updateClinicBooking,
  updateExtraExpense,
  updateSettings,
  updateTripPeriod,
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
let lastUndoSnapshot = null;
const spotExpenseErrors = {};
const spotExpenseDrafts = {};
let recentCompletedSpotId = null;
let recentPromotedNowSpotId = null;
let basicInfoSheetOpen = false;
let planBSheetSpotId = null;
let imageViewerSlot = null;
let imageViewerZoomed = false;
const ATTACHMENT_SLOTS = ['flight', 'accommodation', 'clinic'];
const attachmentPreviewUrls = { flight: '', accommodation: '', clinic: '' };
const attachmentBlobs = { flight: null, accommodation: null, clinic: null };
let attachmentHydrateToken = 0;
let tesseractLoaderPromise = null;
const ocrUiState = {
  flight: { status: 'idle', progress: 0, message: '', parsed: null, rawText: '' },
  accommodation: { status: 'idle', progress: 0, message: '', parsed: null, rawText: '' },
  clinic: { status: 'idle', progress: 0, message: '', parsed: null, rawText: '' },
};
let activeFoodCategory = 'all';
const openSpotDrawers = new Set();
const openSpotDetails = new Set();
const collapsedSpotDetails = new Set();
const tabScrollPositions = {};
let showSecretEditForm = false;
let toastTimer = null;
let recentTimeShifts = {};
let recentTimeShiftDayId = null;
let recentTimeShiftTimer = null;
let taxFreeAmountInput = '5500';
let taxFreeRate = 10;
let activeDrag = null;
let pendingResetScope = null;
let daySwipeState = null;
let hasFatalRenderError = false;
let bootLoadError = null;
let countdownIntervalId = null;
let activePhraseId = null;
let activeCustomOverlay = null;
let activePhraseCategoryGroup = 'all';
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
const expandedPastDays = new Set();
const expandedCompletedChecklists = new Set();
const pendingOpenDetailsKeys = new Set();
let lastRenderedTab = null;
let pendingScrollAnchorSelector = null;
let pendingFocusSelector = null;
let skipNextScrollRestore = false;
let recentFeedbackSpotId = null;
let recentFeedbackType = null;
let recentPastBarPulsedDayId = null;
let actionCheckPopTimer = null;
let hasOverlayHistoryGuard = false;
let lastOverlayOpenCount = 0;
let ignoreNextOverlayPopstate = false;
let gpsState = { status: 'idle', coords: null, updatedAt: null, error: '' };
let isOffline = typeof navigator !== 'undefined' ? navigator.onLine === false : false;
let isSwReady = false;
let swRegistration = null;
let arrivalWatchEnabled = false;
let arrivalWatchId = null;
let arrivalWatchStatusText = '';
let pendingArrivalSpot = null;
const arrivalCooldownMap = new Map();
const ARRIVAL_COOLDOWN_MS = 15 * 60 * 1000;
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
let syncUiState = {
  roomCode: '',
  status: 'off',
  rev: 0,
  updatedAt: null,
  message: '',
  hasPending: false,
};

if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => {
    const candidate = event?.error || event?.message;
    if (isIgnorableBrowserError(candidate) || isIgnorableBrowserError(event?.filename || '')) {
      return;
    }
    renderFatalErrorFallback(candidate);
  });

  window.addEventListener('unhandledrejection', (event) => {
    if (isIgnorableBrowserError(event?.reason)) {
      return;
    }
    renderFatalErrorFallback(event?.reason);
  });
}

const profileStore = createProfileStorageManager(safeLocalStorage);
try {
  const initialLoadResult = profileStore.loadActiveState(TRIP_DATA);
  state = initialLoadResult.state;
  profileState = {
    activeProfileId: initialLoadResult.profileId,
    profiles: initialLoadResult.profiles,
  };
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

const mainEl = document.getElementById('app-main');
const headerEyebrowEl = document.getElementById('header-eyebrow');
const headerChipsEl = document.getElementById('header-chips');
const profileBarEl = document.getElementById('profile-bar');
const basicInfoSheetEl = document.getElementById('basic-info-sheet');
const basicInfoSheetBodyEl = document.getElementById('basic-info-sheet-body');
const planBSheetEl = document.getElementById('planb-sheet');
const planBSheetBodyEl = document.getElementById('planb-sheet-body');
const planBSheetEyebrowEl = document.getElementById('planb-sheet-eyebrow');
const planBSheetTitleEl = document.getElementById('planb-sheet-title');
const jumpNowFabEl = document.getElementById('jump-now-fab');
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

function syncOverlayHistoryGuard({ fromPopstate = false } = {}) {
  const nextCount = getOpenOverlayLayerCount({
    imageViewerSlot,
    pendingArrivalSpot,
    activePhraseId: activePhraseId || (activeCustomOverlay ? 'custom-translate' : null),
    pendingResetScope,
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
      const baseState =
        window.history.state && typeof window.history.state === 'object' ? window.history.state : {};
      const nextHistoryState = { ...baseState, [OVERLAY_HISTORY_STATE_KEY]: true };
      window.history.pushState(nextHistoryState, '', window.location.href);
    } catch {
      hasOverlayHistoryGuard = false;
    }
  } else if (transition.action === 'back' && typeof window.history.back === 'function') {
    try {
      ignoreNextOverlayPopstate = true;
      window.history.back();
    } catch {
      ignoreNextOverlayPopstate = false;
    }
  }
}

function showToast(message, { undoable = false } = {}) {
  if (!toastEl) return;
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
  if (undoable && lastUndoSnapshot) {
    toastEl.innerHTML = `<span>${escapeHtml(message)}</span><button type="button" class="toast-undo-btn" data-action="undo-last-action">되돌리기</button>`;
    toastEl.classList.add('has-action', 'visible');
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('visible', 'has-action');
    }, 4500);
    return;
  }
  toastEl.classList.remove('has-action');
  toastEl.textContent = message;
  toastEl.classList.add('visible');
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('visible', 'has-action');
  }, 2200);
}

function setDragScrollLock(locked) {
  if (typeof document === 'undefined' || !document.body) return;
  document.body.classList.toggle('is-drag-scroll-locked', Boolean(locked));
}

function saveRoomCodeToBrowser(roomCode) {
  if (!safeLocalStorage) return;
  try {
    if (roomCode) {
      safeLocalStorage.setItem(SYNC_ROOM_STORAGE_KEY, roomCode);
    } else {
      safeLocalStorage.removeItem(SYNC_ROOM_STORAGE_KEY);
    }
  } catch {
    // ignore storage quota/security failure
  }
}

function applyRemoteSyncedState(remote) {
  if (!remote || !remote.state) return;
  const prevAttachments = state?.bookingAttachments || {};
  const merged = mergeRemoteSyncState(state, remote.state, TRIP_DATA);
  if (!hasSharedSyncChanges(state, merged, TRIP_DATA)) {
    return;
  }
  state = merged;
  lastUndoSnapshot = null;
  const activeProfileId = profileState?.activeProfileId || DEFAULT_PROFILE_ID;
  for (const slot of ATTACHMENT_SLOTS) {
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
  render();
  showToast('🔄 동행자가 변경한 최신 일정·지출을 반영했습니다.');
}

function disconnectSyncRoom({ clearUrlAndStorage = true } = {}) {
  if (tripSyncClient) {
    tripSyncClient.destroy();
    tripSyncClient = null;
  }
  if (clearUrlAndStorage) {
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
  if (tripSyncClient) {
    tripSyncClient.destroy();
    tripSyncClient = null;
  }
  activeSyncRoomCode = cleanRoom;
  saveRoomCodeToBrowser(cleanRoom);
  if (typeof window !== 'undefined') {
    syncHashToTab(state.activeTab, state.activeDayId);
  }
  tripSyncClient = createTripSyncClient({
    roomCode: cleanRoom,
    endpoint: activeSyncEndpoint,
    onRemoteState(remote) {
      applyRemoteSyncedState(remote);
    },
    onStatusChange(snapshot) {
      syncUiState = snapshot;
      renderProfileBar();
    },
  });
  syncUiState = tripSyncClient.getStatusSnapshot();
  renderProfileBar();

  tripSyncClient.pull().then((pullRes) => {
    if (pullRes?.ok && pullRes.empty && pushInitialIfEmpty && tripSyncClient) {
      tripSyncClient.push(state, TRIP_DATA);
    }
  });
  tripSyncClient.startPolling(TRIP_DATA);
  return true;
}

function buildSyncShareUrl(roomCode = activeSyncRoomCode) {
  const dayNum = getDayQueryNumber(state.activeDayId);
  const endpointSuffix =
    activeSyncEndpoint && activeSyncEndpoint !== '/api/trip-sync'
      ? `&syncApi=${encodeURIComponent(activeSyncEndpoint)}`
      : '';
  if (typeof window === 'undefined' || window.location.protocol === 'file:') {
    const base = 'https://bbororo52.github.io/osaka-2n3d-trip-mate/';
    return roomCode ? `${base}?day=${dayNum}&room=${encodeURIComponent(roomCode)}${endpointSuffix}#${state.activeTab}` : `${base}?day=${dayNum}#${state.activeTab}`;
  }
  const params = new URLSearchParams(window.location.search);
  params.set('day', dayNum);
  if (roomCode) {
    params.set('room', roomCode);
  }
  if (activeSyncEndpoint && activeSyncEndpoint !== '/api/trip-sync') {
    params.set('syncApi', activeSyncEndpoint);
  }
  return `${window.location.origin}${window.location.pathname}?${params.toString()}#${state.activeTab}`;
}

function commitState(nextState, toastMsg = '', { undoable = false, skipSyncPush = false } = {}) {
  lastUndoSnapshot = undoable ? { prevState: state } : null;
  state = nextState;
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
  if (!skipSyncPush && tripSyncClient && activeSyncRoomCode) {
    tripSyncClient.schedulePush(state, TRIP_DATA);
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
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      } catch {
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
        try {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).get(key);
          req.onsuccess = () => resolve(req.result || memoryFallback.get(key) || null);
          req.onerror = () => resolve(memoryFallback.get(key) || null);
        } catch {
          resolve(memoryFallback.get(key) || null);
        }
      });
    },
    async set(profileId, slot, blob) {
      const key = makeKey(profileId, slot);
      memoryFallback.set(key, blob);
      const db = await openDb();
      if (!db) return { ok: true, usedMemoryFallback: true };
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put(blob, key);
          tx.oncomplete = () => resolve({ ok: true, usedMemoryFallback: false });
          tx.onerror = () => resolve({ ok: true, usedMemoryFallback: true });
        } catch {
          resolve({ ok: true, usedMemoryFallback: true });
        }
      });
    },
    async remove(profileId, slot) {
      const key = makeKey(profileId, slot);
      memoryFallback.delete(key);
      const db = await openDb();
      if (!db) return;
      await new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).delete(key);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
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
      await Promise.all(ATTACHMENT_SLOTS.map((slot) => this.remove(profileId, slot)));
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
        return !validSet.has(pid) || !ATTACHMENT_SLOTS.includes(slot);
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

function clearAttachmentPreviewMemory(targetSlot = null) {
  const slots = targetSlot ? [targetSlot] : ATTACHMENT_SLOTS;
  for (const slot of slots) {
    setAttachmentPreviewBlob(slot, null);
    ocrUiState[slot] = { status: 'idle', progress: 0, message: '', parsed: null, rawText: '' };
  }
}

async function hydrateActiveProfileAttachments() {
  const token = ++attachmentHydrateToken;
  const activeProfileId = profileState?.activeProfileId || DEFAULT_PROFILE_ID;
  const blobs = await Promise.all(
    ATTACHMENT_SLOTS.map((slot) => attachmentStore.get(activeProfileId, slot)),
  );
  if (token !== attachmentHydrateToken) return;
  for (let i = 0; i < ATTACHMENT_SLOTS.length; i += 1) {
    const slot = ATTACHMENT_SLOTS[i];
    const meta = state?.bookingAttachments?.[slot] || null;
    if (!meta && blobs[i]) {
      attachmentStore.remove(activeProfileId, slot).catch(() => {});
      setAttachmentPreviewBlob(slot, null);
    } else {
      setAttachmentPreviewBlob(slot, blobs[i]);
    }
  }
  if (!hasFatalRenderError) {
    if (state?.activeTab === 'flight' || imageViewerSlot) {
      render();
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
  const isSupportedImage = Boolean(mime && mime.startsWith('image/') && !isSvg);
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
    throw new Error('브라우저 이미지 처리 환경이 아닙니다.');
  }

  let source = null;
  let objectUrl = '';
  let srcWidth = 0;
  let srcHeight = 0;
  try {
    if (typeof createImageBitmap === 'function') {
      source = await createImageBitmap(file);
      srcWidth = source.width;
      srcHeight = source.height;
    } else {
      objectUrl = URL.createObjectURL(file);
      source = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('손상되었거나 지원하지 않는 이미지입니다.'));
        img.src = objectUrl;
      });
      srcWidth = source.naturalWidth || source.width;
      srcHeight = source.naturalHeight || source.height;
    }

    if (!srcWidth || !srcHeight) {
      throw new Error('이미지 크기를 확인할 수 없습니다.');
    }

    const scale = Math.min(1, maxEdge / Math.max(srcWidth, srcHeight));
    const width = Math.max(1, Math.round(srcWidth * scale));
    const height = Math.max(1, Math.round(srcHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('이미지 압축 컨텍스트를 초기화하지 못했습니다.');
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(source, 0, 0, width, height);

    const blob = await new Promise((resolve, reject) => {
      if (typeof canvas.toBlob === 'function') {
        canvas.toBlob(
          (result) => {
            if (result) resolve(result);
            else reject(new Error('이미지 JPEG 변환에 실패했습니다.'));
          },
          'image/jpeg',
          quality,
        );
      } else {
        reject(new Error('이 브라우저는 이미지 저장 변환을 지원하지 않습니다.'));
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

async function createSyncAttachmentDataUrl(blob) {
  if (!blob || typeof document === 'undefined' || typeof FileReader === 'undefined') return '';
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

  if (blob.size <= 240 * 1024) {
    const direct = await readAsDataUrl(blob);
    if (direct && direct.length <= 420000) return direct;
  }

  let source = null;
  try {
    if (typeof createImageBitmap === 'function') {
      source = await createImageBitmap(blob);
    }
    if (!source) {
      return await readAsDataUrl(blob);
    }
    const maxEdge = 860;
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
    for (const q of [0.68, 0.5, 0.36]) {
      const candidate = canvas.toDataURL('image/jpeg', q);
      if (candidate && candidate.length <= 420000) {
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
  const el = document.querySelector(`[data-ocr-status="${slot}"]`);
  if (!el) return;
  el.textContent = message;
  el.classList.toggle('is-error', Boolean(isError));
}

async function runBookingImageOcr(slot) {
  if (!ATTACHMENT_SLOTS.includes(slot)) return;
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
  if (!blob) {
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

  ocrUiState[slot] = {
    status: 'running',
    progress: 5,
    message: '🔍 이미지 자동 인식 엔진을 준비하는 중...',
    parsed: null,
    rawText: '',
  };
  render();

  let worker = null;
  try {
    const Tesseract = await loadTesseractGlobal();
    const logger = (info) => {
      if (!info || ocrUiState[slot].status !== 'running') return;
      const pct = Math.max(5, Math.min(99, Math.round((Number(info.progress) || 0) * 100)));
      const msg = `🔍 이미지 글자 인식 중... ${pct}%`;
      ocrUiState[slot].progress = pct;
      ocrUiState[slot].message = msg;
      updateOcrStatusDom(slot, msg, false);
    };

    const primaryLang = slot === 'flight' ? 'kor+eng' : 'kor+eng+jpn';
    try {
      worker = await Tesseract.createWorker(primaryLang, 1, { logger });
    } catch {
      if (slot !== 'flight') {
        worker = await Tesseract.createWorker('kor+eng', 1, { logger });
      } else {
        throw new Error('OCR 워커를 시작하지 못했습니다.');
      }
    }

    const result = await worker.recognize(blob);
    const rawText = String(result?.data?.text || '');
    const parsed =
      slot === 'flight'
        ? parseFlightBookingText(rawText)
        : slot === 'accommodation'
          ? parseAccommodationBookingText(rawText)
          : parseClinicBookingText(rawText);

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
  } catch (err) {
    ocrUiState[slot] = {
      status: 'error',
      progress: 0,
      message: `${err instanceof Error ? err.message : '이미지 인식에 실패했습니다.'} (아래 텍스트 붙여넣기 자동추출을 이용할 수 있습니다)`,
      parsed: null,
      rawText: '',
    };
    showToast('이미지 자동 인식에 실패했습니다. 아래 텍스트 붙여넣기를 이용해 주세요.');
  } finally {
    if (worker && typeof worker.terminate === 'function') {
      try {
        await worker.terminate();
      } catch {
        // ignore terminate failure
      }
    }
  }
  render();
}

function resetTransientUiForProfileSwitch() {
  lastUndoSnapshot = null;
  editingExpenseId = null;
  basicInfoSheetOpen = false;
  planBSheetSpotId = null;
  imageViewerSlot = null;
  imageViewerZoomed = false;
  pendingArrivalSpot = null;
  clearAttachmentPreviewMemory();
  activePhraseId = null;
  activeCustomOverlay = null;
  stopSpeech();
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
  showSecretEditForm = false;
  openSpotDrawers.clear();
  openSpotDetails.clear();
  collapsedSpotDetails.clear();
  expandedPastDays.clear();
  expandedCompletedChecklists.clear();
  for (const k of Object.keys(spotExpenseErrors)) delete spotExpenseErrors[k];
  for (const k of Object.keys(spotExpenseDrafts)) delete spotExpenseDrafts[k];
  for (const k of Object.keys(tabScrollPositions)) delete tabScrollPositions[k];
  pendingScrollAnchorSelector = null;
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
    if (!activeSyncRoomCode) {
      return `
        <div class="sync-bar" aria-label="동행자 3명 실시간 동기화">
          <div class="sync-status-wrap">
            <span class="sync-status-pill">👥 3명 동행 화면 공유</span>
            <span class="small muted">한 명이 바꾸면 나머지 2명도 똑같이 보입니다</span>
          </div>
          <div class="sync-bar-actions">
            <button type="button" class="btn btn-sm btn-primary" data-action="start-team-sync">🔗 3명 공동 동기화 시작</button>
          </div>
        </div>
      `;
    }
    const statusLabelMap = {
      synced: '🟢 3명 자동 동기화 중',
      syncing: '🔄 동기화 중...',
      offline: '📴 오프라인 대기 중',
      unsupported: 'ℹ️ Cloudflare Workers 주소에서 실시간 반영',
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
    return `
      <div class="sync-bar" aria-label="동행자 3명 실시간 동기화 상태">
        <div class="sync-status-wrap">
          <span class="sync-status-pill ${pillClass}">${escapeHtml(statusText)}</span>
          <span class="small muted">방 ${escapeHtml(roomShort)} · 개인 준비물 제외</span>
          ${syncUiState.message && syncUiState.status !== 'synced' ? `<span class="small muted">(${escapeHtml(syncUiState.message)})</span>` : ''}
        </div>
        <div class="sync-bar-actions">
          <button type="button" class="btn btn-sm btn-soft" data-action="copy-sync-link">🔗 공유 링크 복사</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="sync-now">↻ 지금 맞춤</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="leave-team-sync">해제</button>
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
    render();
  }
}

function findDayBySpotId(tripData, spotId) {
  if (!tripData || !Array.isArray(tripData.days) || !spotId) return null;
  return tripData.days.find((day) => getDayAllSpots(day, state).some((s) => s.id === spotId)) || null;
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

function switchTab(nextTab, { syncHash = true } = {}) {
  if (!nextTab) return;
  if (typeof window !== 'undefined' && state.activeTab) {
    tabScrollPositions[state.activeTab] = window.scrollY || window.pageYOffset || 0;
  }
  if (syncHash) {
    syncHashToTab(nextTab);
  }
  commitState(setActiveTab(state, nextTab), '', { skipSyncPush: true });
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
    const spot = getDayAllSpots(day, state).find((item) => item.id === spotId);
    if (spot) return { day, spot };
  }
  return null;
}

function renderHeaderChips(summary) {
  if (headerEyebrowEl) {
    const periodText = formatHeaderPeriodLabel(state.tripPeriod);
    headerEyebrowEl.textContent = `${periodText} · 진에어 왕복 · ${summary.travelerCount}명`;
  }
  const remainClass = summary.isOverBudget ? 'stat-chip warn' : 'stat-chip';
  const remainLabel = summary.hasExplicitBudgetKrw
    ? summary.isOverBudget
      ? `${summary.travelerCount}인 초과 ${formatKrw(Math.abs(summary.remainingBudgetKrw))}`
      : `${summary.travelerCount}인 잔액 ${formatKrw(summary.remainingBudgetKrw)} (1인 ${formatKrw(summary.perPerson.remainingKrw)})`
    : summary.isOverBudget
      ? `${summary.travelerCount}인 초과 ${formatJpy(Math.abs(summary.remainingBudgetJpy))}`
      : `${summary.travelerCount}인 잔액 ${formatJpy(summary.remainingBudgetJpy)} (1인 ${formatJpy(summary.perPerson.remainingJpy)})`;
  const networkChip = isOffline
    ? '<span class="stat-chip is-offline-badge" role="status">📴 오프라인 · 지도 클릭 시 주소 복사</span>'
    : isSwReady
      ? '<span class="stat-chip">📶 오프라인 준비됨</span>'
      : '';

  headerChipsEl.innerHTML = `
    <span class="stat-chip">진행 ${summary.completedCount}/${summary.totalSpots} (${summary.progressPercent}%)</span>
    <span class="${remainClass}">${escapeHtml(remainLabel)}</span>
    ${networkChip}
  `;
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
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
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

function renderInAppBrowserBanner() {
  if (!inAppBrowserInfo.isKakaoTalk || inAppBannerDismissed) {
    return '';
  }
  const externalBtnHtml = inAppBrowserInfo.externalOpenUrl
    ? `<a class="btn btn-sm btn-primary" href="${escapeHtml(inAppBrowserInfo.externalOpenUrl)}">🌐 외부 브라우저로 열기</a>`
    : '';
  return `
    <section class="inapp-browser-banner" role="region" aria-label="외부 브라우저 이용 안내">
      <div><strong>💬 카카오톡 인앱 브라우저 안내</strong></div>
      <div class="small">${escapeHtml(inAppBrowserInfo.guideMessage)}</div>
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

function renderProgressFillStyle(percent) {
  const num = Number(percent);
  const clamped = Number.isFinite(num) ? Math.max(0, Math.min(100, num)) : 0;
  return `transform:scaleX(${(clamped / 100).toFixed(4)});`;
}

function renderTrainTimetableDetailsHtml(timetables, detailsKey, summaryTitle = '🕒 열차 시간표 · 다음 출발편 보기') {
  if (!Array.isArray(timetables) || timetables.length === 0) return '';
  const rowsHtml = timetables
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

  return `
    <details class="inline-details train-timetable-details" data-details-key="${escapeHtml(detailsKey)}">
      <summary class="inline-details-summary">${escapeHtml(summaryTitle)}</summary>
      <div class="inline-details-body">
        <div class="train-timetable-list">${rowsHtml}</div>
      </div>
    </details>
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
    return `
      <section class="now-card" aria-label="여행 진행 완료">
        <div class="now-top">
          <span class="now-pill">🎉 ${travelerCount}명 오사카 일정 완주</span>
          <span class="badge badge-matcha">모든 스팟 완료</span>
        </div>
        ${nowProgressHtml}
        <h2 class="now-name">2박 3일 먹방 · 클리닉 동선 완료!</h2>
        <p class="small muted">예산·정산 탭에서 1인당 더치페이를 확인하고, 항공·숙소·병원 탭에서 귀국편 LJ0330(14:50 KIX)과 보냉백 기내 수하물을 확인하세요.</p>
      </section>
    `;
  }

  const { dayId, dayShortLabel, dayDateLabel, resolved } = nowInfo;
  const nowDay = activeData?.days?.find((d) => d.id === dayId) || null;
  const nowDayExec = getDayExecutionSummary(nowDay, state, activeData);
  const nowTiming = getSpotTimingStatus(nowDay, resolved, nowMs);
  const keyDeadlines = getUpcomingKeyDeadlines(activeData, state, nowMs, resolved.id);
  const countdownVariant = nowTiming.isOverdue ? 'is-overdue' : nowTiming.isUrgent ? 'is-urgent' : 'is-upcoming';
  const countdownMainText = nowTiming.countdownText
    ? `${nowTiming.isOverdue ? '예정 시각 초과 · ' : '다음 스팟까지 '}${nowTiming.countdownText} (목표 ${resolved.effectiveTime})`
    : `목표 시각 ${resolved.effectiveTime}`;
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

  return `
    <section class="now-card ${nowTiming.isOverdue ? 'is-overdue' : ''} ${isEnteringNow ? 'is-entering' : ''}" aria-label="지금 갈 다음 스팟">
      <div class="now-top">
        <span class="now-pill">지금 순서 · ${escapeHtml(dayShortLabel)} (${escapeHtml(dayDateLabel)})</span>
        <div class="input-row" style="gap:6px;">
          ${nowDayExec.currentSpotOrder ? `<span class="badge">${escapeHtml(dayShortLabel)} ${nowDayExec.currentSpotOrder}/${nowDayExec.activeTotal}</span>` : ''}
          ${nowInfo.isManualNow ? '<span class="badge badge-accent">수동 지정</span>' : ''}
          ${nowTiming.isOverdue ? '<span class="badge badge-danger now-overdue-badge">⏰ 지연</span>' : ''}
          <span class="badge ${resolved.conflictLevel === 'danger' ? 'badge-danger' : resolved.conflictLevel === 'warn' ? 'badge-amber' : ''}">${escapeHtml(timeText)}</span>
        </div>
      </div>
      ${nowProgressHtml}
      <h2 class="now-name">${escapeHtml(resolved.name)}</h2>
      <div class="now-countdown-box ${countdownVariant}" aria-live="polite">
        <div class="now-countdown-main">⏱️ ${escapeHtml(countdownMainText)}</div>
        ${milestonesHtml}
      </div>
      <p class="small muted" style="margin:6px 0 0;">🚇 ${escapeHtml(resolved.transitFromPrev)} · ${travelerCount}인 예상 ${formatJpy(resolved.estimatedJpy)}</p>
      ${nowTimetableHtml}
      ${
        resolved.warnings.length > 0
          ? `<div class="spot-conflict-box ${escapeHtml(resolved.conflictLevel)}">⚠️ ${escapeHtml(resolved.warnings.map((w) => `${w.label} (${w.detail})`).join(' · '))}</div>`
          : ''
      }
      <div class="now-actions">
        <button type="button" class="btn btn-matcha" data-action="toggle-complete" data-spot-id="${escapeHtml(resolved.id)}">✓ 방문 완료</button>
        <a class="btn btn-primary" href="${escapeHtml(resolved.mapUrl)}" ${renderMapLinkAttributes({ name: resolved.name, address: resolved.details?.address || '', mapQuery: resolved.mapQuery, area: resolved.area })} target="_blank" rel="noopener noreferrer">📍 지도</a>
        <button type="button" class="btn btn-soft" data-action="focus-day-spot" data-day-id="${escapeHtml(dayId)}" data-spot-id="${escapeHtml(resolved.id)}">자세히</button>
      </div>
      ${
        nowInfo.isManualNow
          ? '<button type="button" class="btn btn-sm btn-ghost now-auto-reset-btn" data-action="clear-now-spot">↺ 자동 순서로 복귀</button>'
          : ''
      }
    </section>
  `;
}

function renderScheduleTab(summary) {
  const nowMs = Date.now();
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
      ? `
        <section class="day3-deadline-hero" aria-label="출국 역산 데드라인 안내">
          <strong>⏰ Day 3 출국 데드라인 · 11:30 난카이 난바역 출발 필수</strong>
          <div class="small">14:50 간사이공항 T1 출발(진에어 LJ0330) 기준 12:20 공항 도착 목표입니다. 11:15까지 코인라커·보냉백(기내 휴대)을 정리하고 난카이 난바역으로 출발하세요.</div>
          ${airportTransitHtml}
          <div class="input-row">
            <a class="btn btn-sm btn-primary" href="${escapeHtml(buildGoogleMapsUrl('Nankai Namba Station Osaka'))}" ${renderMapLinkAttributes({ name: '난카이 난바역 (南海なんば駅)', address: '大阪府大阪市中央区難波5-1-60', mapQuery: 'Nankai Namba Station Osaka', area: '난바' })} target="_blank" rel="noopener noreferrer">📍 난카이 난바역 길찾기</a>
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
        ${
          dayEval.isCustomOrder
            ? `<button type="button" class="btn btn-sm btn-soft" data-action="reset-day-order" data-day-id="${escapeHtml(currentDay.id)}">↺ 순서 초기화</button>`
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

  const renderSpotCardItem = (r) => {
    const isNow = nowInfo && nowInfo.spot.id === r.id;
    const isDrawerOpen = openSpotDrawers.has(r.id);
    const showRichSections = isCompactView ? openSpotDetails.has(r.id) : !collapsedSpotDetails.has(r.id);
    const isClinic = r.costCategory === 'clinic';
    const timing = getSpotTimingStatus(currentDay, r, nowMs);
    const timeShift = recentTimeShiftDayId === currentDay.id ? recentTimeShifts[r.id] || null : null;
    const spotCoords = r.coords || getSpotCoords(r, activeData);
    const distMeters =
      gpsState.coords && spotCoords ? calculateDistanceMeters(gpsState.coords, spotCoords) : null;
    const distLabel = distMeters !== null ? formatDistanceLabel(distMeters) : '';
    const effectiveMapUrl = gpsState.coords ? buildGoogleMapsUrl(r.mapQuery, gpsState.coords) : r.mapUrl;

    const reducedMotion = prefersReducedMotion();
    const cardClass = [
      'spot-card',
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

    const conflictBadgesHtml = r.warnings
      .map((w) => `<span class="badge ${w.severity === 'danger' ? 'badge-danger' : 'badge-amber'}">${escapeHtml(w.label)}</span>`)
      .join('');

    const summaryLineParts = [
      r.area,
      `약 ${r.durationMin}분`,
      `예상 ${formatJpy(r.estimatedJpy)}`,
    ];
    if (r.actualJpy !== null) {
      summaryLineParts.push(`실제 ${formatJpy(r.actualJpy)}`);
    }
    if (r.note) {
      summaryLineParts.push('📝 메모');
    }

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
          <span class="badge ${isClinic ? 'badge-clinic' : ''}">${escapeHtml(r.category)}</span>
          ${r.isFixedTime ? '<span class="badge badge-clinic">고정</span>' : ''}
          ${isNow ? '<span class="badge badge-accent">NOW</span>' : ''}
          ${
            r.completed
              ? r.hasActualCompletedAt && r.completedAtTime
                ? `<span class="badge completed-time-badge">✓ ${escapeHtml(r.completedAtTime)} 완료</span>`
                : '<span class="badge badge-matcha">완료</span>'
              : ''
          }
          ${r.skipped ? '<span class="badge badge-amber">건너뜀</span>' : ''}
          ${distLabel ? `<span class="badge gps-dist-badge">📍 ${escapeHtml(distLabel)}</span>` : ''}
          ${timing.isOverdue ? '<span class="badge badge-danger spot-overdue-badge">⏰ 지연</span>' : ''}
          ${
            timeShift
              ? `<span class="badge time-delta-badge is-${escapeHtml(timeShift.direction)}" role="status" aria-live="polite">${escapeHtml(timeShift.label)}</span>`
              : r.isAutoAdjusted
                ? '<span class="badge badge-accent">자동 재조정</span>'
                : ''
          }
          ${conflictBadgesHtml}
        </div>
        <div class="spot-summary-top">
          <h3 class="spot-name">${escapeHtml(r.name)}</h3>
          <span class="spot-expand-hint">${showRichSections ? '접기 ▲' : '자세히 ▼'}</span>
        </div>
        <p class="spot-summary-line">${escapeHtml(summaryLineParts.join(' · '))}</p>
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
                />
                <button type="submit" class="btn btn-sm btn-primary">지출 저장</button>
              </form>
              ${expenseError ? `<div class="field-error-text" role="alert">⚠️ ${escapeHtml(expenseError)}</div>` : ''}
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
        <div class="spot-expanded-body">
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
                ? `<span class="badge badge-matcha">실제 ${formatJpy(r.actualJpy)} (1인 ${formatJpy(r.perPersonActualJpy)})</span>`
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

    return `
      <div class="timeline-item" data-spot-id="${escapeHtml(r.id)}" data-day-id="${escapeHtml(currentDay.id)}">
        <article class="${cardClass}" id="spot-card-${escapeHtml(r.id)}">
          <div class="spot-head">
            <div style="flex:1;min-width:0;">
              ${headerSummaryTriggerHtml}
            </div>
            ${
              !r.completed && !r.skipped
                ? `<button type="button" class="spot-drag-handle" data-drag-handle="true" data-spot-id="${escapeHtml(r.id)}" data-day-id="${escapeHtml(currentDay.id)}" aria-label="드래그해 일정 순서 변경" title="드래그해 순서 변경">⠿</button>`
                : ''
            }
          </div>
          ${
            r.warnings.length > 0
              ? `<div class="spot-conflict-box ${escapeHtml(r.conflictLevel)}">⚠️ ${escapeHtml(r.warnings.map((w) => `${w.label}: ${w.detail}`).join(' · '))}</div>`
              : ''
          }
          <div class="spot-actions is-simple">
            <button type="button" class="btn ${r.completed ? 'btn-matcha' : 'btn-ghost'}" data-action="toggle-complete" data-spot-id="${escapeHtml(r.id)}">
              ${r.completed ? '✓ 완료됨' : '✓ 완료'}
            </button>
            <a class="btn btn-primary" href="${escapeHtml(effectiveMapUrl)}" ${renderMapLinkAttributes({ name: r.name, address: r.details?.address || '', mapQuery: r.mapQuery, area: r.area })} target="_blank" rel="noopener noreferrer">📍 지도</a>
          </div>
          ${expandedBodyHtml}
        </article>
      </div>
    `;
  };

  const spotPartition = partitionDaySpotsByStatus(dayEval.spots);
  const pastExpanded = expandedPastDays.has(currentDay.id);
  const pastSpotsHtml =
    spotPartition.pastCount > 0 && pastExpanded
      ? `<div class="past-spots-list">${spotPartition.pastSpots.map(renderSpotCardItem).join('')}</div>`
      : '';
  const pastBarPulseClass =
    recentPastBarPulsedDayId === currentDay.id && !prefersReducedMotion() ? 'is-just-pulsed' : '';
  const pastSpotsSectionHtml =
    spotPartition.pastCount > 0
      ? `
        <section class="past-spots-bar ${pastBarPulseClass}" aria-label="지난 일정 접기 요약">
          <span class="small">✅ <strong>지난 일정 ${spotPartition.pastCount}건</strong> (완료 ${spotPartition.completedCount} · 건너뜀 ${spotPartition.skippedCount})</span>
          <button type="button" class="btn btn-sm btn-ghost" data-action="toggle-past-spots" data-day-id="${escapeHtml(currentDay.id)}" aria-expanded="${pastExpanded}">
            ${pastExpanded ? '▲ 접기' : '▼ 펼쳐보기'}
          </button>
        </section>
        ${pastSpotsHtml}
      `
      : '';

  const timelineHtml =
    spotPartition.activeCount > 0
      ? spotPartition.activeSpots.map(renderSpotCardItem).join('')
      : '<p class="small muted" style="margin:6px 0;">이 일차의 모든 일정이 완료 또는 건너뜀 처리되었습니다. 위 지난 일정에서 언제든 펼쳐 확인할 수 있습니다.</p>';

  const nearestSpots =
    gpsState.coords ? findNearestSpots(activeData, state, gpsState.coords, { limit: 1 }) : [];
  const nearest = nearestSpots[0] || null;
  const gpsToolbarHtml = `
    <section class="gps-toolbar" aria-label="내 위치 GPS 거리 안내">
      <div class="gps-toolbar-head">
        <span class="small"><strong>📍 내 위치 기반 거리 · 가까운 일정</strong>${
          gpsState.coords ? ' <span class="badge gps-dist-badge">위치 확인됨</span>' : ''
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
      ${gpsState.error ? `<div class="small" style="color:var(--danger);">⚠️ ${escapeHtml(gpsState.error)}</div>` : ''}
      ${
        nearest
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

  const scheduleViewBarHtml = `
    <section class="schedule-view-bar" aria-label="화면 보기 모드 전환">
      <span class="small muted">남은 일정 <strong>${spotPartition.activeCount}곳</strong>${
        spotPartition.pastCount > 0 ? ` · 지난 일정 ${spotPartition.pastCount}건 접힘` : ''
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
          <input type="text" name="companion1" class="input" placeholder="예: 병민" value="${escapeHtml(companions[0] || '')}" />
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

  const setupInnerHtml = `${renderSetupGuideBanner()}${renderQuickOnboardingCard(summary)}`;
  const setupSummaryStatus = [];
  if (!hasConfiguredTripPeriod(state)) setupSummaryStatus.push('기간');
  if (!hasConfiguredAccommodation(state)) setupSummaryStatus.push('숙소');
  if (!hasConfiguredClinic(state)) setupSummaryStatus.push('병원');
  const setupSummarySectionHtml = setupInnerHtml.trim()
    ? `
      <details class="card card-accordion" data-details-key="sched-setup-guide" aria-label="여행 시작 설정 및 빠른 입력">
        <summary class="card-accordion-summary">
          <span>🧭 여행 시작 설정 · 빠른 입력</span>
          <span class="badge ${setupSummaryStatus.length > 0 ? 'badge-amber' : 'badge-matcha'}">${
            setupSummaryStatus.length > 0 ? `${escapeHtml(setupSummaryStatus.join('·'))} 미입력 · 펼쳐서 입력` : '초기 설정 확인'
          }</span>
        </summary>
        <div class="card-accordion-body">${setupInnerHtml}</div>
      </details>
    `
    : '';

  const activeToolBadges = [];
  if (gpsState.coords) activeToolBadges.push('GPS 켜짐');
  if (dayEval.offsetMin !== 0) activeToolBadges.push(`시각 ${dayEval.offsetLabel}`);
  if (dayEval.isCustomOrder) activeToolBadges.push('순서 변경됨');

  return `
    ${renderNowBanner(nowInfo, summary, activeData, nowMs)}
    ${setupSummarySectionHtml}
    <details class="card card-accordion" data-details-key="sched-full-timeline" aria-label="전체 일정 및 시간대별 동선">
      <summary class="card-accordion-summary">
        <span>🗓️ 전체 일정 보기 (${escapeHtml(currentDay.shortLabel)} · ${escapeHtml(currentDay.dateLabel)})</span>
        <span class="badge badge-accent">${summary.completedCount}/${summary.totalSpots} 완료 · 펼쳐서 확인</span>
      </summary>
      <div class="card-accordion-body">
        <section class="day-tabs" aria-label="일자 선택">${dayTabsHtml}</section>
        ${day3DeadlineBanner}
        <section class="day-overview">
          <div class="input-row" style="justify-content:space-between;margin-bottom:4px;">
            <h2 style="margin:0;">${escapeHtml(currentDay.shortLabel)} (${escapeHtml(currentDay.dateLabel)}) · ${escapeHtml(currentDay.title)}</h2>
            <span class="badge badge-accent">관광+먹방</span>
          </div>
          <p>📍 ${escapeHtml(currentDay.areaSummary)} — ${escapeHtml(currentDay.theme)}</p>
        </section>
        ${dayCompleteBannerHtml}
        ${conflictBannerHtml}
        ${scheduleViewBarHtml}
        ${pastSpotsSectionHtml}
        <section class="timeline" data-day-id="${escapeHtml(currentDay.id)}" aria-label="시간대별 동선">${timelineHtml}</section>
        <section class="custom-spot-add-card" aria-label="이 일차에 새 스팟 추가">
          <details class="custom-spot-add-details" data-details-key="custom-spot-add-${escapeHtml(currentDay.id)}">
            <summary class="custom-spot-add-summary">➕ ${escapeHtml(currentDay.shortLabel)}에 카페·식당·쇼핑 직접 추가</summary>
            <form class="custom-spot-form-grid" data-form="add-custom-spot" data-day-id="${escapeHtml(currentDay.id)}">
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
      </div>
    </details>
    <details class="schedule-tools-accordion" data-details-key="schedule-tools">
      <summary class="schedule-tools-summary">
        <span>🛠️ 보조 도구 (GPS 거리 · 시각 조정 · 카톡 공지)</span>
        <span class="small muted">${activeToolBadges.length > 0 ? escapeHtml(activeToolBadges.join(' · ')) : '열어보기 ▼'}</span>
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
    '병원·마운자로',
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
                  <input type="number" name="amountJpy" class="input" min="1" step="10" value="${Number(item.amountJpy || 0)}" required />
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
          return `
            <div class="list-item expense-item-card">
              <div>
                <div class="input-row" style="gap:6px;">
                  <strong>${escapeHtml(item.label)}</strong>
                  ${isPersonal ? '<span class="badge badge-amber">개인(정산 제외)</span>' : ''}
                </div>
                <div class="small muted">${escapeHtml(item.dayId.toUpperCase())} · ${escapeHtml(item.category)}${item.payer ? ` · 👤 ${escapeHtml(item.payer)}` : ''}</div>
              </div>
              <div class="expense-item-actions">
                <span>
                  <strong>${formatJpy(item.amountJpy)}</strong>
                  ${
                    isPersonal
                      ? '<span class="small muted">(개인 · 정산 제외)</span>'
                      : `<span class="small muted">(1인 ${formatJpy(Math.round(item.amountJpy / count))})</span>`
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
    : '<p class="small muted">숙소 2박 결제비, 병원 처방 추가비, 편의점·ICOCA 충전 내역을 여기에 기록하세요.</p>';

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
  const transfers = computeSettlementTransfers(summary.byPayer, state.settings.exchangeRate);
  const transferRowsHtml = transfers.length
    ? transfers
        .map(
          (t) => `
            <div class="transfer-row">
              <strong>${escapeHtml(t.from)} → ${escapeHtml(t.to)}</strong>
              <span><strong>${formatJpy(t.amountJpy)}</strong> <span class="small muted">(약 ${formatKrw(t.amountKrw)})</span></span>
            </div>
          `,
        )
        .join('')
    : '<p class="small muted" style="margin:0;">결제자별 공용 지출이 쌓이면 최소 송금 경로가 자동 계산됩니다.</p>';
  const balanceReport = computeTripBalanceReport(getActiveTripData(), state);
  const balanceDaysHtml = balanceReport.days
    .map((d) => {
      const paceClass =
        d.paceLabel === '여유' ? 'is-relaxed' : d.paceLabel === '빡빡' ? 'is-tight' : 'is-balanced';
      const bufferText =
        d.minBufferMin !== null
          ? ` · 고정 일정 여유 ${d.minBufferMin >= 0 ? `+${d.minBufferMin}` : d.minBufferMin}분`
          : '';
      return `
        <div class="balance-day-row">
          <div>
            <div class="input-row" style="gap:6px;">
              <strong>${escapeHtml(d.shortLabel)} (${escapeHtml(d.dateLabel)})</strong>
              <span class="badge pace-badge ${paceClass}">${escapeHtml(d.paceLabel)}</span>
            </div>
            <div class="small muted">${d.spotCount}곳 · 체류 ${d.totalDurationMin}분 + 이동 ${d.totalTransitMin}분 (총 ${d.totalActiveMin}분)${escapeHtml(bufferText)}</div>
          </div>
          <div style="text-align:right;">
            <strong>${formatJpy(d.estimatedJpy)}</strong>
            <div class="small muted">전체 예산의 ${d.sharePercent}%</div>
          </div>
        </div>
      `;
    })
    .join('');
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
          <div class="metric-value">${summary.hasExplicitBudgetKrw ? formatKrw(summary.remainingEstimatedKrw) : formatJpy(summary.remainingEstimatedJpy)}</div>
          <div class="metric-sub">${
            summary.hasExplicitBudgetKrw
              ? `1인 ${formatKrw(summary.perPerson.remainingEstimatedKrw)} · ${formatJpy(summary.remainingEstimatedJpy)}`
              : `1인 ${formatJpy(summary.perPerson.remainingEstimatedJpy)} · ${formatKrw(summary.remainingEstimatedKrw)}`
          }</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">현재 남은 예산</div>
          <div class="metric-value">${summary.hasExplicitBudgetKrw ? formatKrw(summary.remainingBudgetKrw) : formatJpy(summary.remainingBudgetJpy)}</div>
          <div class="metric-sub">${
            summary.hasExplicitBudgetKrw
              ? `1인 ${formatKrw(summary.perPerson.remainingKrw)} · 환전 잔액 ${summary.remainingBudgetJpy < 0 ? '-' : ''}${formatJpy(Math.abs(summary.remainingBudgetJpy))}`
              : `1인 ${formatJpy(summary.perPerson.remainingJpy)} · ${formatKrw(summary.remainingBudgetKrw)}`
          }</div>
        </div>
      </div>
      <div class="diagnosis-banner ${summary.isProjectedShortfall ? 'is-shortfall' : 'is-ok'}">
        <div>
          <strong>${
            summary.hasExplicitBudgetKrw
              ? summary.isProjectedShortfall
                ? `⚠️ 예상보다 ${formatKrw(Math.abs(summary.projectedBalanceKrw))} 부족`
                : `✅ 예상비 제외 ${formatKrw(summary.projectedBalanceKrw)} 여유`
              : summary.isProjectedShortfall
                ? `⚠️ 예상보다 ${formatJpy(Math.abs(summary.projectedBalanceJpy))} 부족`
                : `✅ 예상비 제외 ${formatJpy(summary.projectedBalanceJpy)} 여유`
          }</strong>
          <div class="small">
            ${
              summary.hasExplicitBudgetKrw
                ? summary.isProjectedShortfall
                  ? `1인당 약 ${formatKrw(Math.abs(summary.perPerson.projectedBalanceKrw))} 초과 예상 · 식사/이동 조정 권장`
                  : `1인당 약 ${formatKrw(summary.perPerson.projectedBalanceKrw)} 여유 · 간식/쇼핑 활용 가능`
                : summary.isProjectedShortfall
                  ? `1인당 약 ${formatJpy(Math.abs(summary.perPerson.projectedBalanceJpy))} (${formatKrw(Math.abs(summary.perPerson.projectedBalanceKrw))}) 초과 예상 · 식사/이동 조정 권장`
                  : `1인당 약 ${formatJpy(summary.perPerson.projectedBalanceJpy)} (${formatKrw(summary.perPerson.projectedBalanceKrw)}) 여유 · 간식/쇼핑 활용 가능`
            }
          </div>
        </div>
      </div>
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
    </section>

    <section class="card taxfree-card" aria-label="돈키호테·드럭스토어 미니 면세 계산기">
      <div class="input-row" style="justify-content:space-between;">
        <h2 class="section-title" style="margin:0;">🧾 미니 면세 계산기 (돈키호테·쇼핑)</h2>
        <span class="badge badge-accent">100엔 ≈ ${ratePer100.toLocaleString('ko-KR')}원</span>
      </div>
      <p class="small muted" style="margin:0;">세금 포함 가격(표시 합계)을 입력하면 면세 가능 금액(세전 ¥5,000 · 세후 ¥5,500/¥5,400)과 원화 환산액을 즉시 계산합니다.</p>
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
    </section>

    <section class="card">
      <h2 class="section-title">${count}인 총액 & 1인당 정산 (100엔 ≈ ${ratePer100.toLocaleString('ko-KR')}원)</h2>
      <div class="summary-grid">
        <div class="metric-box">
          <div class="metric-label">${count}인 총 환전금액</div>
          <div class="metric-value">${formatJpy(summary.totalBudgetJpy)}</div>
          <div class="metric-sub">1인 ${formatJpy(summary.perPerson.budgetJpy)}</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">${count}인 총 원화 금액</div>
          <div class="metric-value">${summary.hasExplicitBudgetKrw ? formatKrw(summary.totalBudgetKrw) : '미입력'}</div>
          <div class="metric-sub">${
            summary.hasExplicitBudgetKrw
              ? `1인 ${formatKrw(summary.perPerson.budgetKrw)}`
              : '아래 설정에서 직접 입력'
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

      <div style="margin-top:12px;">
        <div class="input-row" style="justify-content:space-between;margin-bottom:6px;">
          <span class="small muted">${summary.hasExplicitBudgetKrw ? '전체 예산(원화) 사용률' : '환전 금액 사용률'}</span>
          <strong class="small">${summary.budgetUsagePercent}% (코스 예상 합계 ${formatJpy(summary.estimatedTotalJpy)})</strong>
        </div>
        <div class="progress-track">
          <div class="${barClass}" style="${renderProgressFillStyle(barWidth)}"></div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="input-row" style="justify-content:space-between;margin-bottom:10px;">
        <div>
          <h2 class="section-title" style="margin-bottom:2px;">사용자별 지출 입력 & 합산</h2>
          <p class="small muted" style="margin:0;">이름별 합계 ${formatJpy(summary.payerSummary.totalNamedJpy)} · ${count}명 평균 ${formatJpy(summary.payerSummary.avgShareJpy)} (${formatKrw(summary.payerSummary.avgShareKrw)})${
            summary.personalExpenseCount > 0
              ? ` · 개인(정산 제외) ${summary.personalExpenseCount}건 ${formatJpy(summary.personalSpentJpy)}`
              : ''
          }</p>
        </div>
      </div>
      <datalist id="payer-name-list">${payerListOptions}</datalist>
      <form class="form-grid" data-form="payer-expense">
        <label class="field-label">
          사용자 이름
          <input type="text" name="payer" list="payer-name-list" class="input" placeholder="예: 병민, 민수, 준호" required />
        </label>
        ${payerQuickChipsHtml ? `<div style="grid-column:1 / -1;">${payerQuickChipsHtml}</div>` : ''}
        <label class="field-label">
          사용 금액 (JPY)
          <input type="number" name="amountJpy" class="input" min="1" step="10" placeholder="예: 4500" required />
        </label>
        <label class="field-label">
          간단 메모 (선택)
          <input type="text" name="label" class="input" placeholder="예: 라멘·하이볼, 택시" />
        </label>
        <label class="checkbox-inline" style="grid-column:1 / -1;">
          <input type="checkbox" name="isPersonal" value="1" />
          1인 개인 지출 (더치페이 정산 제외)
        </label>
        <div style="display:flex;align-items:flex-end;">
          <button type="submit" class="btn btn-matcha" style="width:100%;">+ 합산 추가</button>
        </div>
      </form>
      <div class="list-stack" style="margin-top:12px;">${byPayerHtml}</div>
      <div class="settlement-transfer-box">
        <div class="input-row" style="justify-content:space-between;align-items:center;">
          <strong class="small">💸 최소 송금 더치페이 정산</strong>
          <button type="button" class="btn btn-sm btn-soft" data-action="copy-kakao-settlement">💬 카톡 정산 복사</button>
        </div>
        <div class="list-stack">${transferRowsHtml}</div>
      </div>
    </section>

    <section class="card">
      <h2 class="section-title">카테고리별 비용 (항공권 · 식비 · 숙소 · 병원 · 교통)</h2>
      <div class="list-stack">${categoryRows}</div>
    </section>

    <section class="card">
      <h2 class="section-title">일자별 지출 요약</h2>
      <div class="list-stack">${dayRows}</div>
    </section>

    <section class="card balance-report-card" aria-label="일차별 동선 및 예산 밸런스 요약">
      <div class="input-row" style="justify-content:space-between;margin-bottom:8px;">
        <div>
          <h2 class="section-title" style="margin:0;">⚖️ 일차별 동선 · 예산 밸런스</h2>
          <p class="small muted" style="margin:2px 0 0;">총 코스 예상 ${formatJpy(balanceReport.totalEstimatedJpy)} · 일평균 ${formatJpy(balanceReport.avgDailyEstimatedJpy)}</p>
        </div>
        <span class="badge ${balanceReport.isConflictFree ? 'badge-matcha' : 'badge-danger'}">
          ${balanceReport.isConflictFree ? '✓ 시간 충돌 0건' : `⚠️ 충돌 ${balanceReport.totalConflicts}건`}
        </span>
      </div>
      <div class="list-stack">${balanceDaysHtml}</div>
    </section>

    <section class="card">
      <h2 class="section-title">숙소·병원·자유 지출 추가</h2>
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
        ${payerQuickChipsHtml ? `<div style="grid-column:1 / -1;">${payerQuickChipsHtml}</div>` : ''}
        <label class="field-label">
          내역
          <input type="text" name="label" class="input" placeholder="예: 3인 숙소 2박 결제, 보냉백" required />
        </label>
        <label class="field-label">
          금액 (JPY)
          <input type="number" name="amountJpy" class="input" min="1" step="10" placeholder="예: 62000" required />
        </label>
        <label class="checkbox-inline" style="grid-column:1 / -1;">
          <input type="checkbox" name="isPersonal" value="1" />
          1인 개인 지출 (더치페이 정산 제외)
        </label>
        <div style="display:flex;align-items:flex-end;">
          <button type="submit" class="btn btn-primary" style="width:100%;">+ 지출 추가</button>
        </div>
      </form>
      <div class="list-stack" style="margin-top:12px;">${extraList}</div>
    </section>

    <section class="card">
      <h2 class="section-title">인원 · 환율 · 총 환전금액 · 총 원화 금액 · 항공권 설정</h2>
      <form class="form-grid" data-form="budget-settings">
        <label class="field-label">
          여행 인원 (명)
          <input type="number" name="travelerCount" class="input" min="1" max="12" step="1" value="${count}" required />
        </label>
        <label class="field-label">
          100엔당 원화 (KRW)
          <input type="number" name="krwPer100" class="input" min="100" step="1" value="${ratePer100}" required />
        </label>
        ${renderBudgetEditorSection('budget-settings', {
          travelerCount: count,
          krwPer100: ratePer100,
          totalBudgetJpy: state.settings.totalBudgetJpy,
          totalBudgetKrw: state.settings.totalBudgetKrw,
        })}
        ${renderFlightCostEditorSection('budget-settings', {
          travelerCount: count,
          krwPer100: ratePer100,
          flightCostKrw: state.settings.flightCostKrw,
        })}
        <div style="display:flex;align-items:flex-end;grid-column:1 / -1;">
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
    if (parsed.passengerName) rows.push({ label: '대표 탑승객 영문명', value: parsed.passengerName });
    if (parsed.agencyRef) rows.push({ label: '마이리얼트립 예약번호', value: parsed.agencyRef });
    if (parsed.ticketNo) rows.push({ label: '항공권 번호', value: parsed.ticketNo });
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
  const meta = state?.bookingAttachments?.[slot] || null;
  const previewUrl = attachmentPreviewUrls[slot] || meta?.dataUrl || '';
  const ocr = ocrUiState[slot] || { status: 'idle', progress: 0, message: '', parsed: null };
  const inputId = `attachment-input-${slot}`;
  const titleText = isFlight
    ? '📷 항공 예약 확인서 이미지'
    : isAccommodation
      ? '📷 숙소 예약 확인서 이미지'
      : '📷 병원 예약 확인서 이미지';
  const pastePlaceholder = isFlight
    ? '예: 출국 2026-12-08, 귀국 2026-12-10, 탑승객 HONG/GILDONG, 예약번호 MRT20261208, 항공권 번호 999-1234567890, 진에어 K9X4M2, 결제금액 920,000원'
    : isAccommodation
      ? '예: 숙소명 미마루 오사카 난바, 주소 3-6-15 Nambanaka Naniwa-ku Osaka, 체크인 2026-12-08 16:00, 체크아웃 2026-12-10 10:00'
      : '예: 신사이바시 슬림클리닉, 예약일시 2026-12-09 13:00, 예상비용 ¥45,000, 준비물 여권·보냉백';

  const metaDetails = meta
    ? [
        meta.width && meta.height ? `${meta.width}×${meta.height}` : '',
        formatAttachmentByteSize(meta.sizeBytes),
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

  const thumbHtml = meta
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
    : '<p class="small muted" style="margin:0;">e-티켓·예약 확인서 스크린샷을 첨부하면 크게 보거나 예약 항목을 자동 추출할 수 있습니다.</p>';

  const statusHtml =
    ocr.status !== 'idle' && ocr.message
      ? `<div class="attachment-ocr-status ${ocr.status === 'error' ? 'is-error' : ''}" data-ocr-status="${escapeHtml(slot)}" aria-live="polite">${escapeHtml(ocr.message)}</div>`
      : `<div class="attachment-ocr-status hidden" data-ocr-status="${escapeHtml(slot)}" aria-live="polite"></div>`;

  return `
    <div class="booking-attachment-panel" data-attachment-slot="${escapeHtml(slot)}">
      <div class="attachment-header-row">
        <div>
          <strong class="small">${escapeHtml(titleText)}</strong>
          <span class="badge badge-matcha" style="margin-left:4px;">동행자 공유 보관</span>
        </div>
        <div>
          <input type="file" id="${escapeHtml(inputId)}" class="sr-only-file" accept="image/*" data-attachment-input="${escapeHtml(slot)}" />
          <label for="${escapeHtml(inputId)}" class="btn btn-sm btn-soft">${meta ? '📷 이미지 변경' : '📷 이미지 첨부'}</label>
        </div>
      </div>
      ${thumbHtml}
      ${statusHtml}
      ${renderOcrParsedPreviewHtml(slot, ocr.parsed)}
      <details class="inline-details" data-details-key="paste-parse-${escapeHtml(slot)}">
        <summary class="inline-details-summary">📋 예약 문자·메일 붙여넣기 자동추출 (오프라인 가능)</summary>
        <div class="inline-details-body">
          <form class="list-stack" data-form="paste-booking-parse" data-slot="${escapeHtml(slot)}" style="margin-top:8px;">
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
  const { flights } = TRIP_DATA;
  const secrets = state.bookingSecrets;
  const hints = flights.sensitiveHints;
  const displaySecret = (raw, hint) => (state.showSensitive ? raw || `${hint} (미입력)` : maskSensitiveValue(raw, hint));

  const acc = state.accommodation || {};
  const accConfigured = hasConfiguredAccommodation(state);
  const accMapQuery = acc.address || acc.name;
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
  const clinicChecklistHtml = clinicProgress.total
    ? `
      <div class="clinic-checklist-box" data-section-key="clinic-checklist">
        <div class="input-row" style="justify-content:space-between;margin-bottom:6px;">
          <strong class="small">🩺 슬림클리닉 3단계 체크리스트 (준비·냉장·귀국)</strong>
          <span class="badge badge-clinic">${clinicProgress.completed}/${clinicProgress.total} (${clinicProgress.percent}%)</span>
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
    <section class="card transit-pass-card" aria-label="공항 및 시내 교통 패스 비교 계산기">
      <div class="input-row" style="justify-content:space-between;margin-bottom:10px;">
        <div>
          <h2 class="section-title" style="margin-bottom:2px;">🚆 공항·시내 교통 패스 비교 계산 (${travelerCount}인 기준)</h2>
          <p class="small muted" style="margin:0;">현재 일정(건너뛴 스팟·교통수단 선택)에 맞춰 라피트/급행과 ICOCA/메트로 1일권을 실시간 비교합니다.</p>
        </div>
        <span class="badge ${city.recommendationType === 'hybrid-pass' ? 'badge-matcha' : 'badge-accent'}">${escapeHtml(city.recommendationLabel)}</span>
      </div>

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

      ${renderTrainTimetableDetailsHtml(
        (Array.isArray(tripData?.trainTimetables) ? tripData.trainTimetables : []).map((t) =>
          getNextTrainDepartures(t, getCurrentLocalMinutes(), 3),
        ),
        'flight-train-timetables',
        '🕒 공항철도·지하철 전체 시간표 보기',
      )}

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
    </section>
  `;
}

  return `
    <section class="list-stack">
      ${renderFlightCard(flights.outbound)}
      ${renderFlightCard(flights.inbound)}
    </section>

    <section class="card flight-cost-card" aria-label="항공권 결제 금액 입력">
      <div class="input-row" style="justify-content:space-between;margin-bottom:8px;">
        <div>
          <h2 class="section-title" style="margin:0;">💳 항공권 결제 금액</h2>
          <p class="small muted" style="margin:2px 0 0;">총액 또는 1인당 원화로 입력하면 총 지출·더치페이 정산에 자동 반영됩니다.</p>
        </div>
        <span class="badge ${Number(state.settings.flightCostKrw || 0) > 0 ? 'badge-matcha' : ''}">
          ${Number(state.settings.flightCostKrw || 0) > 0 ? `${formatKrw(state.settings.flightCostKrw)} 반영됨` : '미입력'}
        </span>
      </div>
      <form class="form-grid" data-form="flight-cost">
        ${renderFlightCostEditorSection('flight-cost', {
          travelerCount: Number(state.settings.travelerCount || 3),
          krwPer100: Math.round(Number(state.settings.exchangeRate || 9.2) * 100),
          flightCostKrw: Number(state.settings.flightCostKrw || 0),
        })}
        <div class="input-row" style="grid-column:1 / -1;justify-content:flex-end;">
          ${
            Number(state.settings.flightCostKrw || 0) > 0
              ? '<button type="button" class="btn btn-sm btn-ghost" data-action="clear-flight-cost">0원으로 비우기</button>'
              : ''
          }
          <button type="submit" class="btn btn-primary">💾 항공권 금액 저장</button>
        </div>
      </form>
    </section>

    <section class="card">
      <div class="input-row" style="justify-content:space-between;">
        <div>
          <h2 class="section-title" style="margin-bottom:2px;">예약 정보 (동행자 공유 · 기본 마스킹)</h2>
          <p class="small muted" style="margin:0;">${escapeHtml(flights.agency)} · ${escapeHtml(flights.baggage)} · 누구나 입력하면 동행 방과 공유됩니다(보기 토글만 내 폰 전용).</p>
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
                <button type="submit" class="btn btn-primary" style="width:100%;">동행자와 저장·공유</button>
              </div>
            </form>
          `
          : ''
      }
      ${renderBookingAttachmentPanel('flight')}
    </section>

    ${renderTransitPassComparisonCard(getActiveTripData(), state)}

    <section class="card" data-section-key="accommodation-booking">
      <div class="input-row" style="justify-content:space-between;margin-bottom:8px;">
        <div>
          <h2 class="section-title" style="margin-bottom:2px;">🏨 ${escapeHtml(accConfigured ? acc.name || '숙소 예약' : '숙소 예약 (미입력)')}</h2>
          <p class="small muted" style="margin:0;">${
            accConfigured
              ? escapeHtml([acc.area, acc.checkIn && acc.checkOut ? `${acc.checkIn} ~ ${acc.checkOut}` : acc.checkIn || acc.checkOut].filter(Boolean).join(' · ') || '일정·동선에 자동 반영되었습니다.')
              : '아직 등록된 숙소가 없습니다. 숙소 정보를 입력하거나 예약 이미지를 첨부하면 Day 1 체크인·Day 3 체크아웃과 이동 동선이 자동으로 잡힙니다.'
          }</p>
        </div>
        ${
          accMapUrl
            ? `<a class="btn btn-sm btn-primary" href="${escapeHtml(accMapUrl)}" ${renderMapLinkAttributes({ name: acc.name || '숙소', address: acc.address || '', mapQuery: accMapQuery, area: acc.area || '' })} target="_blank" rel="noopener noreferrer">📍 숙소 구글맵</a>`
            : '<span class="badge badge-amber">숙소 입력 시 일정 연동</span>'
        }
      </div>
      ${acc.memo ? `<p class="small muted memo-multiline" style="margin:4px 0 8px;">💡 ${escapeHtml(acc.memo)}</p>` : ''}
      ${renderBookingAttachmentPanel('accommodation')}

      <details class="inline-details" data-details-key="flight-acc-edit" ${accConfigured ? '' : 'open'}>
        <summary class="inline-details-summary">✏️ 숙소 직접 입력 · 추천 숙소 선택</summary>
        <div class="inline-details-body">
          <div class="rec-grid">${recAccCards}</div>
          <form class="form-grid" data-form="accommodation">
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
              체크인 예정
              <input type="text" name="checkIn" class="input" placeholder="예: 2026-12-08 16:00" value="${escapeHtml(acc.checkIn || '')}" />
            </label>
            <label class="field-label">
              체크아웃 예정
              <input type="text" name="checkOut" class="input" placeholder="예: 2026-12-10 10:00" value="${escapeHtml(acc.checkOut || '')}" />
            </label>
            <label class="field-label">
              숙소 메모 (냉장고·보관·비밀번호)
              <textarea name="memo" class="input note-textarea" rows="2" placeholder="냉장고 전원·수하물 보관 등 (Enter 줄넘김 · Ctrl+Enter 저장)">${escapeHtml(acc.memo || '')}</textarea>
            </label>
            <div style="display:flex;align-items:flex-end;">
              <button type="submit" class="btn btn-matcha" style="width:100%;">숙소 저장 및 일정 연동</button>
            </div>
          </form>
        </div>
      </details>
    </section>

    <section class="card" data-section-key="clinic-booking">
      <div class="input-row" style="justify-content:space-between;margin-bottom:8px;">
        <div>
          <h2 class="section-title" style="margin-bottom:2px;">🏥 ${escapeHtml(clinicConfigured ? clinic.name || '병원 예약' : '병원·클리닉 예약 (미입력)')}</h2>
          <p class="small muted" style="margin:0;">${
            clinicConfigured
              ? escapeHtml([clinic.visitTime, clinic.area].filter(Boolean).join(' · ') || 'Day 2 고정 일정에 자동 반영되었습니다.')
              : '예약한 병원 정보가 없습니다. 병원 정보 입력 또는 확인서 첨부 시 Day 2 고정 일정·동선이 자동 활성화됩니다.'
          }</p>
        </div>
        ${
          clinicMapUrl
            ? `<a class="btn btn-sm btn-clinic" href="${escapeHtml(clinicMapUrl)}" ${renderMapLinkAttributes({ name: clinic.name || '클리닉', address: clinic.address || '', mapQuery: clinicMapQuery, area: clinic.area || '' })} target="_blank" rel="noopener noreferrer">📍 병원 구글맵</a>`
            : '<span class="badge badge-clinic">병원 입력 시 일정 연동</span>'
        }
      </div>

      ${clinicChecklistHtml}
      ${renderBookingAttachmentPanel('clinic')}

      <details class="inline-details" data-details-key="flight-clinic-edit" ${clinicConfigured ? '' : 'open'}>
        <summary class="inline-details-summary">✏️ 병원 예약 입력 · 후보 지점 선택</summary>
        <div class="inline-details-body">
          <div class="notice-banner" style="margin:10px 0 12px;">
            <strong>⚠️ 병원 방문 · 냉장 보관 · 국내 반입 필수 확인</strong>
            <ul>${noticeList}</ul>
          </div>

          <div class="rec-grid">${recClinicCards}</div>

          <form class="form-grid" data-form="clinic-booking">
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
      </details>
    </section>
  `;
}

function renderChecklistGroup(groupId, title, items, groupProgress) {
  const checkedSet = new Set(state.checkedItems);
  const part = partitionChecklistItemsByStatus(items, checkedSet);
  const doneCount = groupProgress ? groupProgress.completed : part.completedCount;
  const totalCount = groupProgress ? groupProgress.total : part.totalCount;
  const percent = groupProgress ? groupProgress.percent : part.percent;
  const isCompletedExpanded = expandedCompletedChecklists.has(groupId);

  const renderCheckItemBtn = (item) => {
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

  const activeItemsHtml =
    part.activeCount > 0
      ? part.activeItems.map(renderCheckItemBtn).join('')
      : '<p class="small muted" style="margin:4px 0;">✅ 이 그룹의 모든 준비물을 완료했습니다!</p>';

  const completedSectionHtml =
    part.completedCount > 0
      ? `
        <div class="completed-collapse-bar">
          <span class="small">✅ <strong>완료 ${part.completedCount}건</strong></span>
          <button type="button" class="btn btn-sm btn-ghost" data-action="toggle-completed-checklist" data-group-id="${escapeHtml(groupId)}" aria-expanded="${String(isCompletedExpanded)}">
            ${isCompletedExpanded ? '▲ 접기' : '▼ 펼쳐보기'}
          </button>
        </div>
        ${isCompletedExpanded ? `<div class="completed-collapse-list">${part.completedItems.map(renderCheckItemBtn).join('')}</div>` : ''}
      `
      : '';

  return `
    <section class="card" data-section-key="checklist-${escapeHtml(groupId)}">
      <div class="input-row" style="justify-content:space-between;margin-bottom:8px;">
        <h2 class="section-title" style="margin:0;">${escapeHtml(title)}</h2>
        <span class="badge badge-matcha">${doneCount}/${totalCount} (${percent}%)</span>
      </div>
      <div class="progress-track" style="margin-bottom:10px;">
        <div class="progress-fill matcha" style="${renderProgressFillStyle(percent)}"></div>
      </div>
      <div class="list-stack">
        ${activeItemsHtml}
      </div>
      ${completedSectionHtml}
    </section>
  `;
}

const PHRASE_CATEGORY_FILTERS = [
  { key: 'all', label: '전체' },
  { key: 'dining', label: '식당·주문', categories: ['입장', '주문', '포장'] },
  { key: 'pay', label: '결제·쇼핑', categories: ['결제', '쇼핑'] },
  { key: 'medical', label: '병원·숙소', categories: ['병원', '숙소'] },
  { key: 'transit', label: '이동·편의', categories: ['택시', '관광', '편의', '이동'] },
];

function playSpeechFeedback(text, { lang = 'ja-JP', rate = 1.0 } = {}) {
  const res = speakText(text, { lang, rate });
  if (!res.ok) {
    showToast(res.message || '음성 읽기가 지원되지 않는 브라우저입니다. 큰 글씨 카드를 보여주세요.');
    return false;
  }
  return true;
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
        <button type="button" class="phrase-tile-main" data-action="open-phrase-overlay" data-phrase-id="${escapeHtml(p.id)}">
          <div class="phrase-tile-head">
            <span class="badge badge-accent">${escapeHtml(p.category)}</span>
            <span aria-hidden="true">${escapeHtml(p.icon || '🗣️')}</span>
          </div>
          <strong class="phrase-tile-ko">${escapeHtml(p.ko)}</strong>
          <span class="phrase-tile-jp" lang="ja">${escapeHtml(p.jp.replaceAll('\n', ' '))}</span>
          <span class="small muted phrase-tile-pron">${escapeHtml(p.pron)}</span>
        </button>
        <div class="phrase-tile-actions">
          <button type="button" class="btn btn-sm btn-soft" data-action="speak-phrase" data-phrase-id="${escapeHtml(p.id)}" aria-label="${escapeHtml(p.ko)} 일본어 음성 읽기">🔊 읽기</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="open-phrase-overlay" data-phrase-id="${escapeHtml(p.id)}">🔍 크게 보기</button>
        </div>
      </div>
    `)
    .join('');

  const isJaToKo = translatorUiState.direction === 'ja-ko';
  const extLinks = buildExternalTranslateLinks(translatorUiState.sourceText, translatorUiState.direction);
  const providerBadgeText =
    translatorUiState.provider === 'deepl'
      ? 'DeepL 번역'
      : translatorUiState.provider === 'mymemory' || translatorUiState.provider === 'mymemory-direct'
        ? 'MyMemory 번역'
        : '실시간 번역';

  const translateResultHtml =
    translatorUiState.status === 'error'
      ? `
        <div class="translate-result-box is-error" role="status" aria-live="polite">
          <strong class="small" style="color:var(--danger);">⚠️ ${escapeHtml(translatorUiState.errorMessage)}</strong>
        </div>
      `
      : translatorUiState.translatedText
        ? `
          <div class="translate-result-box" aria-live="polite">
            <div class="input-row" style="justify-content:space-between;align-items:center;">
              <span class="badge badge-matcha">${escapeHtml(providerBadgeText)}</span>
              <span class="small muted">${isJaToKo ? '일본어 → 한국어' : '한국어 → 일본어'}</span>
            </div>
            <div class="translate-result-text" lang="${isJaToKo ? 'ko' : 'ja'}">${escapeHtml(translatorUiState.translatedText)}</div>
            <div class="translate-result-actions">
              <button type="button" class="btn btn-sm btn-soft" data-action="speak-translated" data-rate="1.0">🔊 보통</button>
              <button type="button" class="btn btn-sm btn-soft" data-action="speak-translated" data-rate="0.78">🐢 천천히</button>
              <button type="button" class="btn btn-sm btn-ghost" data-action="stop-speech">⏹ 중지</button>
              <button type="button" class="btn btn-sm btn-primary" data-action="open-translated-overlay">🔍 큰 글씨</button>
              <button type="button" class="btn btn-sm btn-ghost" data-action="copy-translated-text">📋 복사</button>
            </div>
          </div>
        `
        : '';

  const companions = Array.isArray(state.settings?.companionNames) ? state.settings.companionNames : [];
  const ratePer100 = Math.round(Number(state.settings?.exchangeRate || 9.2) * 100);
  const sosContacts = getEmergencySosContacts(TRIP_DATA, state);
  const sosItemsHtml = sosContacts
    .map(
      (c) => `
      <div class="sos-item" data-sos-id="${escapeHtml(c.id)}">
        <div class="sos-head">
          <div class="sos-title-wrap">
            <span class="badge badge-accent">${escapeHtml(c.category)}</span>
            <strong>${escapeHtml(c.icon)} ${escapeHtml(c.name)}</strong>
          </div>
          ${c.phoneNote ? `<span class="small muted">${escapeHtml(c.phoneNote)}</span>` : ''}
        </div>
        ${
          c.jpAddress
            ? `<div class="sos-jp-addr" lang="ja">${escapeHtml(c.jpAddress)}</div>`
            : c.koAddress
              ? `<div class="small muted">${escapeHtml(c.koAddress)}</div>`
              : ''
        }
        ${c.jpAddress && c.koAddress ? `<div class="small muted">${escapeHtml(c.koAddress)}</div>` : ''}
        ${c.note ? `<div class="small muted">💡 ${escapeHtml(c.note)}</div>` : ''}
        <div class="sos-actions">
          ${
            c.telHref
              ? `<a class="btn btn-sm btn-primary sos-call-btn" href="${escapeHtml(c.telHref)}">📞 ${escapeHtml(c.phone)}</a>`
              : `<span class="badge badge-clinic">📋 예약 확인서 내 번호 확인</span>`
          }
          <button
            type="button"
            class="btn btn-sm btn-soft"
            data-action="copy-sos-text"
            data-copy-text="${escapeHtml(c.copyText)}"
            data-sos-name="${escapeHtml(c.name)}"
          >📋 ${c.jpAddress ? '일본어 주소 복사' : '연락처 복사'}</button>
        </div>
      </div>
    `,
    )
    .join('');

  const activeProfileName =
    (profileState.profiles.find((p) => p.id === profileState.activeProfileId) || profileState.profiles[0])?.name ||
    '내 기록';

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
        <div class="progress-fill matcha" style="${renderProgressFillStyle(clProgress.percent)}"></div>
      </div>
      <p class="small muted" style="margin:8px 0 0;">${clProgress.remaining === 0 ? '모든 출국·귀국 필수 준비물을 완료했습니다!' : `남은 준비물 ${clProgress.remaining}개 (여권·eSIM·돼지코·위탁 15kg 확인)`}</p>
      <p class="small muted" style="margin:4px 0 0;">🔒 출국·귀국 준비물 체크는 내 폰 전용 보관(동행 비공유)이며, 예약·일정·지출·병원 체크는 동행과 함께 공유됩니다.</p>
    </section>

    <section class="card phrase-card-section" id="phrase-translator-section" data-section-key="phrase-translator" aria-label="자주 쓰는 일본어 회화 및 실시간 번역">
      <div class="input-row" style="justify-content:space-between;align-items:center;margin-bottom:8px;">
        <div>
          <h2 class="section-title" style="margin:0;">🗣️ 일본어 회화 (${allFormattedPhrases.length}종 · 눌러서 읽기) & 실시간 번역</h2>
          <p class="small muted" style="margin:2px 0 0;">🔊 읽기로 바로 발음하거나 카드를 눌러 직원에게 큰 글씨를 보여주세요.</p>
        </div>
        <span class="badge badge-accent">${travelerCount}명 기준</span>
      </div>
      <div class="phrase-filter-bar" role="group" aria-label="회화 상황 필터">${phraseFilterHtml}</div>
      <div class="phrase-grid">${phraseCardsHtml}</div>

      <div class="translator-box" aria-label="실시간 한↔일 번역기">
        <div class="translator-head">
          <div>
            <h3 class="section-title" style="margin:0;font-size:1rem;">🌐 실시간 한↔일 번역기</h3>
            <p class="small muted" style="margin:2px 0 0;">문장 입력·음성 인식으로 바로 번역해 읽어주고 큰 글씨로 띄울 수 있습니다.</p>
          </div>
          <button type="button" class="btn btn-sm btn-soft" data-action="swap-translate-dir">
            ${isJaToKo ? '일본어 → 한국어 ⇄' : '한국어 → 일본어 ⇄'}
          </button>
        </div>
        <textarea
          id="translate-source-input"
          name="translateSourceText"
          class="input translator-textarea"
          rows="2"
          maxlength="500"
          placeholder="${isJaToKo ? '예: 領収書と保冷剤をいただけますか？ (Enter 줄넘김 · Ctrl+Enter 번역)' : '예: 뜨거운 물 조금만 더 주실 수 있나요? (Enter 줄넘김 · Ctrl+Enter 번역)'}"
        >${escapeHtml(translatorUiState.sourceText)}</textarea>
        <div class="input-row" style="justify-content:space-between;align-items:center;">
          <div class="translator-actions">
            <button type="button" class="btn btn-sm btn-primary" data-action="run-translate" ${translatorUiState.status === 'loading' ? 'disabled' : ''}>
              ${translatorUiState.status === 'loading' ? '⏳ 번역 중...' : '🌐 번역하기'}
            </button>
            <button type="button" class="btn btn-sm ${translatorUiState.isListening ? 'btn-danger' : 'btn-soft'}" data-action="toggle-voice-input">
              ${translatorUiState.isListening ? '⏹ 듣기 중지' : '🎤 음성 입력'}
            </button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="clear-translate">지우기</button>
          </div>
          <span class="small muted" id="translate-char-count">${translatorUiState.sourceText.length}/500</span>
        </div>
        ${translateResultHtml}
        <div class="translate-external-row" aria-label="외부 실시간 통역 앱 바로가기">
          <a id="external-papago-link" class="btn btn-sm btn-soft" href="${escapeHtml(extLinks.papagoUrl)}" target="_blank" rel="noopener noreferrer">🦜 파파고에서 열기</a>
          <a id="external-google-link" class="btn btn-sm btn-soft" href="${escapeHtml(extLinks.googleUrl)}" target="_blank" rel="noopener noreferrer">🔤 구글 번역 열기</a>
        </div>
      </div>
    </section>

    ${renderChecklistGroup('preTrip', '출발 전 개인 준비물 (🔒 내 폰 전용 · 동행 비공유)', TRIP_DATA.checklist.preTrip, clProgress.groups.preTrip)}
    ${renderChecklistGroup('inTrip', '현지 · 냉장 · 귀국 개인 준비물 (🔒 내 폰 전용 · 동행 비공유)', TRIP_DATA.checklist.inTrip, clProgress.groups.inTrip)}

    <details class="card card-accordion sos-card" data-details-key="cl-sos" aria-label="현지 긴급 SOS 및 일본어 주소 카드">
      <summary class="card-accordion-summary">
        <span>🚨 현지 긴급 SOS · 일본어 주소</span>
        <span class="badge badge-accent">110 · 119 · 영사관 · 호텔 · 병원</span>
      </summary>
      <div class="card-accordion-body">
        <p class="small muted" style="margin:0 0 10px;">긴급 통화(110·119·영사관·호텔) 및 택시 기사님용 일본어 주소 1탭 복사</p>
        <div class="sos-list">${sosItemsHtml}</div>
      </div>
    </details>

    <details class="card card-accordion" data-details-key="cl-quickguide">
      <summary class="card-accordion-summary">
        <span>ℹ️ 오사카 현지 핵심 정보 (교통 · 긴급번호 · 면세 규칙)</span>
        <span class="small muted">펼쳐보기 ▼</span>
      </summary>
      <div class="card-accordion-body">
        <div class="list-stack" style="margin-bottom:10px;">${transitHtml}</div>
        <div class="tel-grid" style="margin-bottom:10px;">${emergencyHtml}</div>
        <div class="notice-banner">
          <strong>면세 · 수하물 · 냉장 핵심 규칙</strong>
          <ul>${essentialsHtml}</ul>
        </div>
      </div>
    </details>

    <details class="card card-accordion profile-manage-card" data-details-key="cl-profiles" aria-label="사람별 기록 관리">
      <summary class="card-accordion-summary">
        <span>👥 사람별 기록 관리</span>
        <span class="badge badge-accent">사용 중: ${escapeHtml(activeProfileName)}</span>
      </summary>
      <div class="card-accordion-body">
        <p class="small muted" style="margin:0 0 10px;">사람마다 마지막으로 수정한 일정·지출·체크리스트가 따로 저장되며, 다시 접속하면 마지막으로 쓰던 사람 화면이 그대로 복원됩니다.</p>
        <div class="profile-manage-list">
          ${profileState.profiles
            .map((p) => {
              const isActive = p.id === profileState.activeProfileId;
              const savedText = p.updatedAt ? formatProfileSavedTime(p.updatedAt) : '아직 저장 내역 없음';
              return `
                <div class="profile-manage-row ${isActive ? 'is-active' : ''}">
                  <form class="profile-rename-form" data-form="rename-profile" data-profile-id="${escapeHtml(p.id)}">
                    <input type="text" name="profileName" class="input" maxlength="20" value="${escapeHtml(p.name)}" aria-label="${escapeHtml(p.name)} 이름" required />
                    <button type="submit" class="btn btn-sm btn-soft">이름 변경</button>
                  </form>
                  <div class="profile-manage-actions">
                    <span class="small muted">${escapeHtml(savedText)}</span>
                    ${
                      isActive
                        ? '<span class="badge badge-matcha">선택됨</span>'
                        : `<button type="button" class="btn btn-sm btn-primary" data-action="switch-profile" data-profile-id="${escapeHtml(p.id)}">이 기록으로 전환</button>`
                    }
                    ${
                      profileState.profiles.length > 1
                        ? `<button type="button" class="btn btn-sm btn-ghost" data-action="delete-profile" data-profile-id="${escapeHtml(p.id)}">삭제</button>`
                        : ''
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
        <form class="profile-add-inline" data-form="add-profile">
          <input type="text" name="profileName" class="input" maxlength="20" placeholder="새 사람 이름 입력 (예: 민수)" required />
          <label class="profile-copy-check">
            <input type="checkbox" name="copyCurrent" />
            <span>현재 기록 복사해서 추가</span>
          </label>
          <button type="submit" class="btn btn-sm btn-primary">+ 사람 추가</button>
        </form>
      </div>
    </details>

    <details class="card card-accordion trip-settings-card" data-details-key="cl-settings" aria-label="여행 기본 설정 및 동행자 이름">
      <summary class="card-accordion-summary">
        <span>⚙️ 여행 설정 · 동행자 프리셋 (${travelerCount}명 · 100엔=${ratePer100}원${Number(state.settings.flightCostKrw || 0) > 0 ? ` · 항공 ${formatKrw(state.settings.flightCostKrw)}` : ''})</span>
        ${renderStorageBadge()}
      </summary>
      <div class="card-accordion-body">
        <p class="small muted" style="margin:0 0 10px;">동행자 이름을 저장하면 예산·정산 1탭 선택과 최소 송금 계산에 바로 반영됩니다.</p>
        <form class="form-grid" data-form="integrated-settings">
          <label class="field-label">
            출발일 (Day 1)
            <input type="date" name="startDate" class="input" value="${escapeHtml(state.tripPeriod?.startDate || '')}" />
          </label>
          <label class="field-label">
            귀국일 (Day 3)
            <input type="date" name="endDate" class="input" value="${escapeHtml(state.tripPeriod?.endDate || '')}" />
          </label>
          <label class="field-label">
            여행 인원 (명)
            <input type="number" name="travelerCount" class="input" min="1" max="12" step="1" value="${travelerCount}" required />
          </label>
          <label class="field-label">
            100엔당 원화 (KRW)
            <input type="number" name="krwPer100" class="input" min="100" step="1" value="${ratePer100}" required />
          </label>
          ${renderBudgetEditorSection('integrated-settings', {
            travelerCount,
            krwPer100: ratePer100,
            totalBudgetJpy: state.settings.totalBudgetJpy,
            totalBudgetKrw: state.settings.totalBudgetKrw,
          })}
          ${renderFlightCostEditorSection('integrated-settings', {
            travelerCount,
            krwPer100: ratePer100,
            flightCostKrw: state.settings.flightCostKrw,
          })}
          <label class="field-label">
            동행자 1
            <input type="text" name="companion1" class="input" placeholder="예: 병민" value="${escapeHtml(companions[0] || '')}" />
          </label>
          <label class="field-label">
            동행자 2
            <input type="text" name="companion2" class="input" placeholder="예: 민수" value="${escapeHtml(companions[1] || '')}" />
          </label>
          <label class="field-label">
            동행자 3
            <input type="text" name="companion3" class="input" placeholder="예: 준호" value="${escapeHtml(companions[2] || '')}" />
          </label>
          <div class="input-row" style="grid-column:1 / -1;justify-content:space-between;">
            <button type="button" class="btn btn-sm btn-ghost" data-action="reopen-quick-guide">👋 빠른 온보딩 다시 보기</button>
            <button type="submit" class="btn btn-primary">설정 저장</button>
          </div>
        </form>
      </div>
    </details>

    <details class="card card-accordion" data-details-key="cl-backup">
      <summary class="card-accordion-summary">
        <span>💾 데이터 백업 · 복원 · 초기화</span>
        <span class="small muted">JSON 내보내기 / 초기화 ▼</span>
      </summary>
      <div class="card-accordion-body">
        <p class="small muted" style="margin:0 0 10px;">모든 체크·지출·Plan B·숙소·병원 기록은 이 브라우저에 자동 저장됩니다. 일행 3명이 같은 일정/정산을 나눌 때 JSON으로 내보낼 수 있습니다.</p>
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
          <div class="input-row" style="justify-content:flex-start;">
            <button type="submit" class="btn btn-matcha">복원 적용</button>
          </div>
          <div class="reset-actions-grid" aria-label="기록 선택 초기화">
            <button type="button" class="btn btn-soft" data-action="open-reset-modal" data-reset-scope="visits">방문 기록만 초기화</button>
            <button type="button" class="btn btn-soft" data-action="open-reset-modal" data-reset-scope="expenses">지출 내역만 초기화</button>
            <button type="button" class="btn btn-danger" data-action="open-reset-modal" data-reset-scope="all">전체 초기화</button>
          </div>
        </form>
      </div>
    </details>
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
                <a class="btn btn-sm btn-ghost" href="${escapeHtml(buildGoogleMapsUrl(pb.mapQuery))}" ${renderMapLinkAttributes({ name: pb.name, address: pb.address || '', mapQuery: pb.mapQuery, area: pb.area || '' })} target="_blank" rel="noopener noreferrer">📍 지도</a>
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

function renderResetConfirmModal() {
  if (!resetModalEl || !resetModalTitleEl || !resetModalBodyEl) return;
  if (!pendingResetScope) {
    resetModalEl.classList.add('hidden');
    return;
  }
  const summary = getResetImpactSummary(state, pendingResetScope);
  resetModalTitleEl.textContent = summary.title;
  resetModalBodyEl.innerHTML = `
    <div class="modal-summary-box">
      <strong>⚠️ 삭제·초기화되는 항목</strong>
      <ul>${summary.deleteItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
    </div>
    <div class="modal-preserve-box">
      <strong>✓ 유지·안내</strong>
      <ul>${summary.preserveItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
    </div>
  `;
  resetModalEl.classList.remove('hidden');
}

function renderBasicInfoSheet() {
  if (!basicInfoSheetEl || !basicInfoSheetBodyEl) return;
  if (!basicInfoSheetOpen) {
    basicInfoSheetEl.classList.add('hidden');
    return;
  }

  const count = Number(state.settings.travelerCount || 3);
  const ratePer100 = Math.round(Number(state.settings.exchangeRate || 9.2) * 100);
  const companions = Array.isArray(state.settings.companionNames) ? state.settings.companionNames : [];
  const periodVal = state.tripPeriod || {};

  basicInfoSheetBodyEl.innerHTML = `
    <p class="small muted" style="margin:0;">여행 기간·인원·환율·예산·항공권 금액·동행자 이름을 변경하면 모든 탭에 즉시 반영됩니다.</p>
    <form class="form-grid" data-form="basic-info-sheet">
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
        동행자 1 (선택)
        <input type="text" name="companion1" class="input" placeholder="예: 병민" value="${escapeHtml(companions[0] || '')}" />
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
        <button type="button" class="btn btn-ghost" data-action="close-basic-info-sheet">닫기</button>
        <button type="submit" class="btn btn-primary">✓ 기본정보 저장</button>
      </div>
    </form>
  `;
  basicInfoSheetEl.classList.remove('hidden');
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
    overlayEl.setAttribute('aria-label', '큰 글씨 일본어 회화 카드');
    document.body.appendChild(overlayEl);
  }
  return overlayEl;
}

function renderPhraseOverlay() {
  const overlayEl = ensurePhraseOverlayEl();
  if (!overlayEl) return;
  if (!activePhraseId && !activeCustomOverlay) {
    overlayEl.classList.add('hidden');
    return;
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
        jp: activeCustomOverlay.targetText || '',
        pron: activeCustomOverlay.sourceLabel || '',
        note: activeCustomOverlay.note || '',
        lang: activeCustomOverlay.lang || 'ja-JP',
        isCustom: true,
      }
    : activePreset
      ? { ...activePreset, lang: 'ja-JP', isCustom: false }
      : null;

  if (!active) {
    overlayEl.classList.add('hidden');
    return;
  }

  const chipsHtml = active.isCustom
    ? ''
    : phrases
        .map((p) => {
          const isCurrent = p.id === active.id;
          return `<button type="button" class="btn btn-sm ${isCurrent ? 'btn-primary' : 'btn-ghost'}" data-action="open-phrase-overlay" data-phrase-id="${escapeHtml(p.id)}">${escapeHtml(p.icon || '')} ${escapeHtml(p.ko)}</button>`;
        })
        .join('');

  overlayEl.innerHTML = `
    <div class="phrase-overlay-backdrop" data-action="close-phrase-overlay"></div>
    <div class="phrase-overlay-panel">
      <div class="input-row" style="justify-content:space-between;align-items:center;">
        <div class="input-row" style="gap:6px;">
          <span class="badge badge-accent">${escapeHtml(active.category)}</span>
          <strong>${escapeHtml(active.ko)}</strong>
        </div>
        <button type="button" class="btn btn-sm btn-ghost" data-action="close-phrase-overlay">✕ 닫기</button>
      </div>
      <div class="phrase-overlay-jp" lang="${active.lang === 'ko-KR' ? 'ko' : 'ja'}">${escapeHtml(active.jp)}</div>
      <div class="phrase-overlay-audio-bar" role="group" aria-label="음성 읽기 속도 및 복사">
        <button type="button" class="btn btn-sm btn-primary" data-action="speak-overlay" data-rate="1.0">🔊 보통 (1.0x)</button>
        <button type="button" class="btn btn-sm btn-soft" data-action="speak-overlay" data-rate="0.78">🐢 천천히 (0.78x)</button>
        <button type="button" class="btn btn-sm btn-ghost" data-action="stop-speech">⏹ 중지</button>
        <button type="button" class="btn btn-sm btn-ghost" data-action="copy-overlay-text">📋 복사</button>
      </div>
      ${active.pron ? `<div class="phrase-overlay-pron">${active.isCustom ? '원문' : '발음'}: ${escapeHtml(active.pron)}</div>` : ''}
      ${active.note ? `<p class="small muted" style="margin:0;text-align:center;">💡 ${escapeHtml(active.note)}</p>` : ''}
      ${chipsHtml ? `<div class="phrase-overlay-chips" role="group" aria-label="다른 회화 바로 전환">${chipsHtml}</div>` : ''}
    </div>
  `;
  overlayEl.classList.remove('hidden');
}

function renderImageViewerModal() {
  if (!imageViewerModalEl || !imageViewerStageEl) return;
  if (!imageViewerSlot) {
    imageViewerModalEl.classList.add('hidden');
    return;
  }

  const slot = imageViewerSlot;
  const meta = state?.bookingAttachments?.[slot] || null;
  const previewUrl = attachmentPreviewUrls[slot] || meta?.dataUrl || '';
  const title =
    slot === 'flight'
      ? '✈️ 항공권 예약 확인서'
      : slot === 'accommodation'
        ? '🏨 숙소 예약 확인서'
        : '🏥 병원 예약 확인서';
  const metaText = meta
    ? [
        meta.fileName || '예약 확인서.jpg',
        meta.width && meta.height ? `${meta.width}×${meta.height}` : '',
        formatAttachmentByteSize(meta.sizeBytes),
      ]
        .filter(Boolean)
        .join(' · ')
    : '로컬 저장소에서 불러오는 중';

  if (imageViewerTitleEl) imageViewerTitleEl.textContent = title;
  if (imageViewerMetaEl) imageViewerMetaEl.textContent = metaText;
  if (imageViewerZoomBtnEl) {
    imageViewerZoomBtnEl.textContent = imageViewerZoomed ? '🔎 축소 맞춤' : '🔍 원본 확대';
  }

  if (previewUrl) {
    imageViewerStageEl.innerHTML = `<img class="image-viewer-img ${imageViewerZoomed ? 'is-zoomed' : ''}" src="${escapeHtml(previewUrl)}" alt="${escapeHtml(meta?.fileName || title)}" data-action="toggle-image-zoom" />`;
  } else {
    imageViewerStageEl.innerHTML = '<p class="small" style="color:#fff;padding:24px;text-align:center;">이 기기에 저장된 이미지 데이터를 찾지 못했습니다. 이미지를 다시 첨부해 주세요.</p>';
  }
  imageViewerModalEl.classList.remove('hidden');
}

function renderArrivalConfirmModal() {
  if (!arrivalModalEl || !arrivalModalBodyEl) return;
  if (!pendingArrivalSpot) {
    arrivalModalEl.classList.add('hidden');
    return;
  }
  const item = pendingArrivalSpot;
  const timeVal = formatMinutesForTimeInput(
    Number.isFinite(item.detectedAtMin) ? item.detectedAtMin : getCurrentLocalMinutes(),
  );
  if (arrivalModalTitleEl) {
    arrivalModalTitleEl.textContent = `📍 ${item.name} 도착`;
  }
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
}

function openArrivalConfirmModal(arrived) {
  if (!arrived || !arrived.spotId) return;
  pendingArrivalSpot = {
    ...arrived,
    detectedAtMin: getCurrentLocalMinutes(),
  };
  renderArrivalConfirmModal();
  updateJumpNowFab();
  syncOverlayHistoryGuard();
}

function snoozeArrivalModal(spotId = '') {
  const targetId = spotId || pendingArrivalSpot?.spotId || '';
  if (targetId) {
    arrivalCooldownMap.set(targetId, Date.now());
  }
  pendingArrivalSpot = null;
  renderArrivalConfirmModal();
  updateJumpNowFab();
  syncOverlayHistoryGuard();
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

  if (completedAtMin !== null && completedAtMin !== undefined) {
    commitScheduleChangeWithDiff(
      spotId,
      nextState,
      toastMessage || `✓ ${formatMinutesToTime(completedAtMin)} 완료 처리 · 이후 일정을 맞췄습니다.`,
      { undoable: true },
    );
  } else {
    commitState(nextState, toastMessage || '✓ 방문 완료 처리했습니다.', { undoable: true });
  }
}

function showArrivalNotification(arrived) {
  if (!arrived || typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  const title = `📍 ${arrived.name} 도착!`;
  const body = `현재 위치에서 ${arrived.distanceLabel} · 완료 처리하고 이후 일정을 맞출까요?`;
  const options = {
    body,
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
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
        const n = new Notification(title, { body, icon: './icons/icon-192.png', tag: options.tag });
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
    const n = new Notification(title, { body, icon: './icons/icon-192.png', tag: options.tag });
    n.onclick = () => {
      window.focus?.();
      openArrivalConfirmModal(arrived);
    };
  } catch {
    // ignore notification failure
  }
}

function handleGpsPositionUpdate(pos, { fromWatch = false } = {}) {
  if (!pos || !pos.coords) return;
  const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
  const accuracyMeters = Number.isFinite(Number(pos.coords.accuracy)) ? Number(pos.coords.accuracy) : null;
  gpsState = {
    status: 'ready',
    coords,
    updatedAt: Date.now(),
    error: '',
  };

  if (arrivalWatchEnabled || fromWatch) {
    const nowMs = Date.now();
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

    const arrived = detectArrivedSpot(getActiveTripData(), state, coords, {
      radiusMeters: 120,
      maxAccuracyMeters: 250,
      accuracyMeters,
      excludedSpotIds,
    });
    if (arrived) {
      arrivalCooldownMap.set(arrived.spotId, nowMs);
      arrivalWatchStatusText = `📍 ${arrived.name} (${arrived.distanceLabel}) 도착 감지됨`;
      showArrivalNotification(arrived);
      openArrivalConfirmModal(arrived);
      return;
    }
    if (accuracyMeters !== null && accuracyMeters > 250) {
      arrivalWatchStatusText = `GPS 오차(${Math.round(accuracyMeters)}m)가 커서 정확한 위치 수신을 기다리는 중입니다.`;
    } else {
      arrivalWatchStatusText = '🟢 도착 감지 중 (앱이 열려 있는 동안 반경 120m 자동 확인)';
    }
  }
  render();
}

function stopArrivalWatch({ silent = false } = {}) {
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
  if (!silent) {
    render();
  }
}

async function startArrivalWatch() {
  if (
    typeof navigator === 'undefined' ||
    !navigator.geolocation ||
    typeof navigator.geolocation.watchPosition !== 'function'
  ) {
    showToast('이 브라우저는 GPS 위치 감지를 지원하지 않습니다.');
    return;
  }

  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
    try {
      await Notification.requestPermission();
    } catch {
      // ignore permission prompt error
    }
  }

  stopArrivalWatch({ silent: true });
  arrivalWatchEnabled = true;
  arrivalWatchStatusText = '🟢 도착 감지 시작 중... (실외 GPS 신호 수신 대기)';
  render();

  arrivalWatchId = navigator.geolocation.watchPosition(
    (pos) => handleGpsPositionUpdate(pos, { fromWatch: true }),
    (err) => {
      const msg =
        err && err.code === 1
          ? '위치 권한이 거부되어 도착 자동 알림을 켰을 수 없습니다.'
          : 'GPS 신호를 받아오지 못해 도착 감지를 일시 중지했습니다.';
      stopArrivalWatch({ silent: true });
      gpsState = { ...gpsState, status: 'error', error: msg };
      render();
      showToast(msg);
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
  );

  const hasNotif = typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted';
  showToast(
    hasNotif
      ? '🔔 도착 자동 알림을 켰습니다. 앱이 열린 상태에서 반경 120m 도착 시 알려드립니다.'
      : '📍 도착 감지를 켰습니다. 알림 권한이 없으면 화면 확인 창으로 바로 안내합니다.',
  );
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

  if (action === 'complete') {
    pendingArrivalSpot = null;
    renderArrivalConfirmModal();
    if (dayId && state.activeDayId !== dayId) {
      state = setActiveDay(setActiveTab(state, 'schedule'), dayId);
    } else if (state.activeTab !== 'schedule') {
      state = setActiveTab(state, 'schedule');
    }
    applySpotCompletionWithOptionalTime(spotId, getCurrentLocalMinutes());
    return;
  }

  const targetDay =
    (dayId ? activeData.days.find((d) => d.id === dayId) : null) ||
    found.day ||
    findDayBySpotId(activeData, spotId);
  const view = resolveSpotView(found.spot, state, targetDay?.id || state.activeDayId, activeData);
  openArrivalConfirmModal({
    dayId: targetDay?.id || state.activeDayId,
    dayShortLabel: targetDay?.shortLabel || '',
    spotId,
    name: view.name,
    effectiveTime: view.effectiveTime || '',
    distanceLabel: '도착 알림',
  });
}

function updateJumpNowFab() {
  if (!jumpNowFabEl) return;
  if (state.activeTab !== 'schedule' || imageViewerSlot || pendingArrivalSpot || basicInfoSheetOpen || planBSheetSpotId || pendingResetScope || activePhraseId || activeCustomOverlay) {
    jumpNowFabEl.classList.add('hidden');
    return;
  }
  const activeData = getActiveTripData();
  const nowInfo = getNowSpot(activeData, state);
  const nowCardEl = document.querySelector('.now-card');
  if (!nowInfo || !nowCardEl) {
    jumpNowFabEl.classList.add('hidden');
    return;
  }
  const rect = nowCardEl.getBoundingClientRect();
  jumpNowFabEl.classList.toggle('hidden', rect.bottom >= 64);
}

function readFallbackBackupInfo() {
  return extractSafeBackupJson({
    state,
    storageLike: getSafeBrowserStorage(typeof window !== 'undefined' ? window : null),
    activeProfileId: profileState?.activeProfileId || DEFAULT_PROFILE_ID,
    baseStorageKey: STORAGE_KEY,
  });
}

function renderFatalErrorFallback(err) {
  if (hasFatalRenderError) return;
  hasFatalRenderError = true;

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
    imageViewerZoomed = false;
    pendingArrivalSpot = null;
    basicInfoSheetOpen = false;
    planBSheetSpotId = null;
    pendingResetScope = null;
    activePhraseId = null;
    activeCustomOverlay = null;
    stopSpeech();
    if (typeof document !== 'undefined') {
      for (const elId of ['image-viewer-modal', 'arrival-confirm-modal', 'basic-info-sheet', 'planb-sheet', 'reset-confirm-modal', 'phrase-overlay', 'jump-now-fab']) {
        const el = document.getElementById(elId);
        if (el) el.classList.add('hidden');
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
    if (actionCheckPopTimer) {
      clearTimeout(actionCheckPopTimer);
      actionCheckPopTimer = null;
    }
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

    host.innerHTML = `
      <section class="fatal-error-card" role="alert">
        <h2>⚠️ 화면 표시 중 오류가 발생했습니다</h2>
        <p class="small">입력한 여행 기록은 브라우저 저장소에 안전하게 남아 있습니다. 먼저 아래 버튼으로 현재 데이터 JSON을 백업·복사한 뒤 안전 새로고침을 실행해 주세요.</p>
        <pre class="fatal-error-detail">${escapeHtml(rawErrorText)}</pre>
        <div class="fatal-error-actions">
          <button type="button" id="fatal-download-json-btn" class="btn btn-matcha">⬇️ 현재 데이터 JSON 즉시 백업</button>
          <button type="button" id="fatal-copy-json-btn" class="btn btn-soft">📋 JSON 복사</button>
          <button type="button" id="fatal-reload-btn" class="btn btn-primary">🔄 안전 새로고침</button>
        </div>
        <p id="fatal-copy-status" class="small muted" role="status"></p>
        <div id="fatal-backup-textarea-wrap" class="fatal-backup-fallback hidden">
          <label class="small muted" for="fatal-backup-textarea">자동 다운로드·복사가 제한된 환경에서는 아래 백업 JSON을 길게 눌러 전체 복사해 보관하세요.</label>
          <textarea id="fatal-backup-textarea" class="fatal-backup-textarea" readonly></textarea>
        </div>
      </section>
    `;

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
            URL.revokeObjectURL(url);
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

function render() {
  if (hasFatalRenderError) return;
  try {
    syncHashToTab(state.activeTab, state.activeDayId);
    const activeData = getActiveTripData();
    const summary = computeSummary(activeData, state);
    renderHeaderChips(summary);
    renderProfileBar();
    renderNav();

    const hasSkeleton = Boolean(mainEl.querySelector('.boot-skeleton'));
    const isSameTab = !hasSkeleton && lastRenderedTab === state.activeTab;
    const shouldPreserveScroll = isSameTab && !skipNextScrollRestore && typeof window !== 'undefined';
    const openDetailsKeys = isSameTab
      ? new Set(
          Array.from(mainEl.querySelectorAll('details[data-details-key][open]')).map(
            (el) => el.dataset.detailsKey,
          ),
        )
      : new Set();

    const anchorSelector = pendingScrollAnchorSelector;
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
    if (state.activeTab === 'schedule') {
      mainEl.innerHTML = bannerHtml + renderScheduleTab(summary);
    } else if (state.activeTab === 'budget') {
      mainEl.innerHTML = bannerHtml + renderBudgetTab(summary);
    } else if (state.activeTab === 'flight') {
      mainEl.innerHTML = bannerHtml + renderFlightTab();
    } else {
      mainEl.innerHTML = bannerHtml + renderChecklistTab();
    }

    if ((isSameTab && openDetailsKeys.size > 0) || pendingOpenDetailsKeys.size > 0) {
      for (const el of mainEl.querySelectorAll('details[data-details-key]')) {
        const key = el.dataset.detailsKey;
        if ((isSameTab && openDetailsKeys.has(key)) || pendingOpenDetailsKeys.has(key)) {
          el.open = true;
        }
      }
      pendingOpenDetailsKeys.clear();
    }

    if (shouldPreserveScroll) {
      const nextAnchorEl = anchorSelector ? mainEl.querySelector(anchorSelector) : null;
      const nextAnchorTop = nextAnchorEl ? nextAnchorEl.getBoundingClientRect().top : null;
      mainEl.style.minHeight = '';
      const maxScrollY = Math.max(
        0,
        (document.documentElement?.scrollHeight || document.body?.scrollHeight || 0) - window.innerHeight,
      );
      const targetY = computePreservedScrollY({
        prevScrollY,
        prevAnchorTop,
        nextAnchorTop,
        maxScrollY,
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

    pendingScrollAnchorSelector = null;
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
    renderPlanBSheet();
    renderResetConfirmModal();
    renderPhraseOverlay();
    renderImageViewerModal();
    renderArrivalConfirmModal();
    updateJumpNowFab();
    recentCompletedSpotId = null;
    recentPromotedNowSpotId = null;
    recentFeedbackSpotId = null;
    recentFeedbackType = null;
    recentPastBarPulsedDayId = null;
  } catch (err) {
    if (mainEl) mainEl.style.minHeight = '';
    pendingScrollAnchorSelector = null;
    pendingFocusSelector = null;
    skipNextScrollRestore = false;
    renderFatalErrorFallback(err);
  }
}

function copyWithFeedback(text, successMsg, promptLabel) {
  return copyTextWithFallback(text).then((res) => {
    if (res.ok) {
      showToast(successMsg);
      return true;
    }
    if (typeof window !== 'undefined' && typeof window.prompt === 'function' && promptLabel) {
      window.prompt(promptLabel, text);
      showToast('복사 창에서 내용을 길게 눌러 복사해 주세요.');
    } else {
      showToast('클립보드 복사를 지원하지 않는 환경입니다. 화면에서 길게 눌러 복사해 주세요.');
    }
    return false;
  });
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
  }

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
    const roomCode = activeSyncRoomCode || generateSyncRoomCode('osaka');
    connectSyncRoom(roomCode, { pushInitialIfEmpty: true });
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

  if (action === 'sync-now') {
    if (!tripSyncClient) return;
    tripSyncClient.flushPending(TRIP_DATA).then((res) => {
      if (res?.ok) {
        showToast('🔄 최신 동행자 기록과 동기화를 완료했습니다.');
      } else if (res?.reason === 'unsupported') {
        showToast('ℹ️ Cloudflare Workers 주소에서 자동 동기화가 동작합니다.');
      } else if (res?.reason === 'offline') {
        showToast('📴 오프라인 상태입니다. 연결 시 자동 동기화됩니다.');
      }
    });
    return;
  }

  if (action === 'leave-team-sync') {
    disconnectSyncRoom({ clearUrlAndStorage: true });
    showToast('3명 공동 동기화를 해제했습니다. 이 기기에만 독립 저장됩니다.');
    return;
  }

  if (action === 'open-image-viewer') {
    const slot = actionEl.dataset.slot;
    if (!ATTACHMENT_SLOTS.includes(slot)) return;
    imageViewerSlot = slot;
    imageViewerZoomed = false;
    renderImageViewerModal();
    updateJumpNowFab();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'close-image-viewer') {
    imageViewerSlot = null;
    imageViewerZoomed = false;
    renderImageViewerModal();
    updateJumpNowFab();
    syncOverlayHistoryGuard();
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
    if (ATTACHMENT_SLOTS.includes(slot)) {
      runBookingImageOcr(slot);
    }
    return;
  }

  if (action === 'remove-booking-attachment') {
    const slot = actionEl.dataset.slot;
    if (!ATTACHMENT_SLOTS.includes(slot)) return;
    const activeProfileId = profileState?.activeProfileId || DEFAULT_PROFILE_ID;
    clearAttachmentPreviewMemory(slot);
    if (imageViewerSlot === slot) {
      imageViewerSlot = null;
      imageViewerZoomed = false;
    }
    attachmentStore.remove(activeProfileId, slot).catch(() => {});
    commitState(clearBookingAttachmentMeta(state, slot), '첨부한 예약 이미지를 삭제했습니다.');
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'apply-ocr-parsed') {
    const slot = actionEl.dataset.slot;
    if (!ATTACHMENT_SLOTS.includes(slot)) return;
    const parsed = ocrUiState[slot]?.parsed;
    if (!parsed || !Array.isArray(parsed.matchedFields) || parsed.matchedFields.length === 0) {
      showToast('적용할 추출 항목이 없습니다.');
      return;
    }
    if (slot === 'flight') {
      showSecretEditForm = true;
      const nextState = applyParsedFlightBooking(state, parsed);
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
      ocrUiState.accommodation = {
        status: 'done',
        progress: 100,
        message: '✓ 추출된 숙소 예약정보를 적용해 일정·동선에 반영했습니다.',
        parsed: null,
        rawText: '',
      };
      commitState(nextState, '숙소 정보를 자동 입력해 일정·동선에 연동했습니다.');
    } else {
      const nextState = applyParsedClinicBooking(state, parsed);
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
    basicInfoSheetOpen = true;
    renderBasicInfoSheet();
    updateJumpNowFab();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'close-basic-info-sheet') {
    basicInfoSheetOpen = false;
    renderBasicInfoSheet();
    updateJumpNowFab();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'clear-flight-cost') {
    commitState(updateSettings(state, { flightCostKrw: 0 }), '항공권 금액을 0원으로 초기화했습니다.');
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
    const noticeText = formatKakaoScheduleNotice(getActiveTripData(), state);
    copyWithFeedback(noticeText, '카톡 일정 공지를 복사했습니다!', '아래 일정을 복사해 카톡에 붙여넣으세요.');
    return;
  }

  if (action === 'dismiss-inapp-banner') {
    inAppBannerDismissed = true;
    render();
    return;
  }

  if (action === 'copy-external-url') {
    const targetUrl =
      typeof window !== 'undefined' && /^https?:\/\//i.test(window.location.href)
        ? window.location.href
        : 'https://bbororo52.github.io/osaka-2n3d-trip-mate/';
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

  if (action === 'go-flight-tab') {
    switchTab('flight');
    return;
  }

  if (action === 'go-budget-tab') {
    switchTab('budget');
    return;
  }

  if (action === 'dismiss-quick-guide') {
    commitState(
      dismissQuickGuide(state, true),
      '빠른 안내를 닫았습니다. 체크·설정 탭에서 언제든 다시 열 수 있습니다.',
    );
    return;
  }

  if (action === 'reopen-quick-guide') {
    commitState(
      setActiveTab(dismissQuickGuide(state, false), 'schedule'),
      '일정 탭 상단에 빠른 온보딩을 다시 표시했습니다.',
    );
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
    const noticeText = formatKakaoSettlementNotice(getActiveTripData(), state);
    copyWithFeedback(
      noticeText,
      '카톡 정산 요약을 복사했습니다!',
      '아래 정산 요약을 복사해 카톡에 붙여넣으세요.',
    );
    return;
  }

  if (action === 'copy-sos-text') {
    const copyText = actionEl.dataset.copyText || '';
    const sosName = actionEl.dataset.sosName || '긴급 정보';
    if (!copyText) {
      showToast('복사할 주소·연락처 정보가 없습니다.');
      return;
    }
    copyWithFeedback(copyText, `📋 ${sosName} 정보를 복사했습니다.`, `아래 ${sosName} 정보를 복사하세요.`);
    return;
  }

  if (action === 'toggle-arrival-watch') {
    if (arrivalWatchEnabled) {
      stopArrivalWatch();
      showToast('🔕 도착 자동 알림을 껐습니다.');
    } else {
      startArrivalWatch();
    }
    return;
  }

  if (action === 'arrival-complete-only') {
    const spotId = actionEl.dataset.spotId || pendingArrivalSpot?.spotId || '';
    pendingArrivalSpot = null;
    renderArrivalConfirmModal();
    if (spotId) {
      applySpotCompletionWithOptionalTime(spotId, null, '✓ 방문 완료 처리했습니다 (이후 일정 시각 유지).');
    } else {
      updateJumpNowFab();
      syncOverlayHistoryGuard();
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
          showToast('현재 위치 기준 거리와 가장 가까운 일정을 계산했습니다.');
        }
      },
      (err) => {
        const msg =
          err && err.code === 1
            ? '위치 권한이 거부되어 거리를 계산할 수 없습니다.'
            : err && err.code === 3
              ? '위치 확인 시간이 초과되었습니다. 실외에서 다시 시도해 주세요.'
              : '현재 위치를 가져올 수 없습니다.';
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
    commitState(setActiveDay(setActiveTab(state, 'schedule'), dayId), '', { skipSyncPush: true });
    const target = document.getElementById(`spot-card-${spotId}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return;
  }

  if (action === 'toggle-complete') {
    const { spotId } = actionEl.dataset;
    const wasDone = state.completedSpotIds.includes(spotId);
    const activeData = getActiveTripData();
    const prevNowId = getNowSpot(activeData, state)?.spot?.id || null;
    const completedAtMin = !wasDone ? getCurrentLocalMinutes() : null;
    const nextState = wasDone
      ? toggleSpotComplete(state, spotId)
      : toggleSpotComplete(state, spotId, { completedAtMin });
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
    commitScheduleChangeWithDiff(
      spotId,
      nextState,
      wasDone
        ? '완료 체크를 해제하고 예정 시각을 복원했습니다.'
        : `✓ ${formatMinutesToTime(completedAtMin)} 완료 처리 · 이후 일정을 자동 조정했습니다.`,
      { undoable: true },
    );
    return;
  }

  if (action === 'toggle-skip') {
    const { spotId } = actionEl.dataset;
    const wasSkipped = state.skippedSpotIds.includes(spotId);
    const activeData = getActiveTripData();
    const spotDay = findDayBySpotId(activeData, spotId);
    const nextState = toggleSpotSkip(state, spotId);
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
      wasSkipped ? '일정을 다시 활성화했습니다.' : '이 일정을 건너뛰기로 표시해 접었습니다.',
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
    const targetDay = getActiveTripData().days.find((d) => d.id === dayId);
    const anchorId = (targetDay ? getDayAllSpots(targetDay, state)[0]?.id : '') || '';
    commitScheduleChangeWithDiff(
      anchorId,
      resetDaySpotOrder(state, dayId),
      '일정 순서를 기본 추천 순서로 초기화했습니다.',
    );
    return;
  }

  if (action === 'open-planb') {
    activeFoodCategory = 'all';
    planBSheetSpotId = actionEl.dataset.spotId;
    renderPlanBSheet();
    syncOverlayHistoryGuard();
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
    syncOverlayHistoryGuard();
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
    return;
  }

  if (action === 'toggle-skip-from-sheet') {
    const { spotId } = actionEl.dataset;
    const wasSkipped = state.skippedSpotIds.includes(spotId);
    const activeData = getActiveTripData();
    const spotDay = findDayBySpotId(activeData, spotId);
    const nextState = toggleSpotSkip(state, spotId);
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
    if (state.activeTab !== 'checklist') {
      state = setActiveTab(state, 'checklist');
      profileStore.saveActiveState(state);
      render();
    }
    const section = document.getElementById('phrase-translator-section');
    if (section && typeof section.scrollIntoView === 'function') {
      section.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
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
      playSpeechFeedback(formatted.jp, { lang: 'ja-JP', rate: 1.0 });
    }
    return;
  }

  if (action === 'speak-overlay') {
    const rate = Number(actionEl.dataset.rate || 1.0);
    if (activeCustomOverlay) {
      playSpeechFeedback(activeCustomOverlay.targetText, {
        lang: activeCustomOverlay.lang || 'ja-JP',
        rate,
      });
      return;
    }
    if (activePhraseId) {
      const travelerCount = Number(state?.settings?.travelerCount || 3);
      const raw = (TRIP_DATA.diningPhrases || []).find((p) => p.id === activePhraseId);
      const formatted = formatDiningPhrase(raw, travelerCount);
      if (formatted) {
        playSpeechFeedback(formatted.jp, { lang: 'ja-JP', rate });
      }
    }
    return;
  }

  if (action === 'stop-speech') {
    stopSpeech();
    return;
  }

  if (action === 'copy-overlay-text') {
    let textToCopy = '';
    if (activeCustomOverlay) {
      textToCopy = activeCustomOverlay.targetText || '';
    } else if (activePhraseId) {
      const travelerCount = Number(state?.settings?.travelerCount || 3);
      const raw = (TRIP_DATA.diningPhrases || []).find((p) => p.id === activePhraseId);
      const formatted = formatDiningPhrase(raw, travelerCount);
      textToCopy = formatted?.jp || '';
    }
    if (textToCopy) {
      copyWithFeedback(textToCopy, '문장을 클립보드에 복사했습니다!', '아래 문장을 복사해 사용하세요.');
    }
    return;
  }

  if (action === 'swap-translate-dir') {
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
    stopSpeech();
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
      showToast('이 브라우저에서는 음성 인식을 지원하지 않습니다. 문장을 직접 입력하거나 파파고/구글 번역을 이용해 주세요.');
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
        showToast(
          errCode === 'not-allowed'
            ? '마이크 권한이 차단되었습니다. 브라우저 설정에서 허용하거나 직접 입력해 주세요.'
            : '음성 인식에 실패했습니다. 문장을 직접 입력해 주세요.',
        );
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
    updateJumpNowFab();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'open-phrase-overlay') {
    activeCustomOverlay = null;
    activePhraseId = actionEl.dataset.phraseId || null;
    renderPhraseOverlay();
    updateJumpNowFab();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'close-phrase-overlay') {
    activePhraseId = null;
    activeCustomOverlay = null;
    stopSpeech();
    renderPhraseOverlay();
    updateJumpNowFab();
    syncOverlayHistoryGuard();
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
    copyWithFeedback(json, '백업 JSON을 클립보드에 복사했습니다.', '아래 백업 JSON을 복사해 보관하세요.');
    return;
  }

  if (action === 'jump-to-now') {
    const activeData = getActiveTripData();
    const nowInfo = getNowSpot(activeData, state);
    if (!nowInfo) {
      updateJumpNowFab();
      return;
    }
    const scrollToTarget = () => {
      const target = document.getElementById(`spot-card-${nowInfo.spot.id}`) || document.querySelector('.now-card');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };
    if (state.activeDayId !== nowInfo.dayId) {
      clearRecentTimeShifts();
      commitState(setActiveDay(state, nowInfo.dayId), '', { skipSyncPush: true });
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(scrollToTarget);
      } else {
        scrollToTarget();
      }
    } else {
      scrollToTarget();
    }
    return;
  }

  if (action === 'open-reset-modal') {
    pendingResetScope = actionEl.dataset.resetScope || 'all';
    renderResetConfirmModal();
    updateJumpNowFab();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'close-reset-modal') {
    pendingResetScope = null;
    renderResetConfirmModal();
    updateJumpNowFab();
    syncOverlayHistoryGuard();
    return;
  }

  if (action === 'confirm-reset') {
    const scope = pendingResetScope || 'all';
    pendingResetScope = null;
    if (scope === 'visits') {
      clearRecentTimeShifts();
      syncOverlayHistoryGuard();
      commitState(resetVisitsOnly(state), '방문 완료·건너뜀·수동 Now 기록을 초기화했습니다.');
      return;
    }
    if (scope === 'expenses') {
      editingExpenseId = null;
      syncOverlayHistoryGuard();
      commitState(resetExpensesOnly(state), '스팟 및 추가 지출 내역을 초기화했습니다.');
      return;
    }
    activeDrag = null;
    setDragScrollLock(false);
    pendingFocusSelector = null;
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
    const activeProfileId = profileState?.activeProfileId || DEFAULT_PROFILE_ID;
    const validProfileIds = (profileState?.profiles || []).map((p) => p.id);
    clearAttachmentPreviewMemory();
    imageViewerSlot = null;
    imageViewerZoomed = false;
    renderImageViewerModal();
    attachmentStore
      .removeByProfile(activeProfileId)
      .then(() => attachmentStore.pruneOrphans(validProfileIds))
      .catch(() => {});
    showSecretEditForm = false;
    pendingScrollAnchorSelector = null;
    profileStore.clearActiveProfile();
    syncOverlayHistoryGuard();
    commitState(resetTripState(TRIP_DATA), '현재 사람 프로필의 모든 여행 기록과 첨부 이미지를 초기화했습니다.');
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
    const prevSaveRes = profileStore.saveActiveState(state);
    const res = profileStore.switchProfile(targetId, TRIP_DATA);
    if (!res.ok) {
      showToast('선택한 사람 기록으로 전환하지 못했습니다.');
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
    pendingResetScope = 'all';
    renderResetConfirmModal();
    updateJumpNowFab();
    syncOverlayHistoryGuard();
  }
});

document.addEventListener('submit', (event) => {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();

  const formType = form.dataset.form;
  const formData = new FormData(form);
  pendingScrollAnchorSelector = captureInteractionAnchor(form);

  if (formType === 'add-custom-spot') {
    const { dayId } = form.dataset;
    const name = String(formData.get('name') || '').trim();
    if (!name) {
      showToast('추가할 장소 이름을 입력해 주세요.');
      return;
    }
    const nextState = addCustomAddedSpot(state, dayId, {
      name,
      spotType: String(formData.get('spotType') || 'restaurant'),
      time: String(formData.get('time') || ''),
      durationMin: Number(formData.get('durationMin') || 45),
      estimatedJpy: Number(formData.get('estimatedJpy') || 0),
      mapQuery: String(formData.get('mapQuery') || ''),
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
    syncOverlayHistoryGuard();
    triggerUiFeedback('planb', { spotId, label: '✓ 수정됨!' });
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
    const isPersonal = Boolean(formData.get('isPersonal'));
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
    const nextState = addExtraExpense(state, {
      dayId: String(formData.get('dayId') || 'day1'),
      category: String(formData.get('category') || '기타'),
      payer: String(formData.get('payer') || ''),
      label: String(formData.get('label') || ''),
      amountJpy: formData.get('amountJpy'),
      isPersonal,
    });
    if (nextState !== state) {
      triggerUiFeedback('expense', { label: '💴 저장됨!' });
    }
    commitState(nextState, isPersonal ? '1인 개인 지출(정산 제외)을 추가했습니다.' : '지출 내역을 추가했습니다.');
    return;
  }

  if (formType === 'edit-extra-expense') {
    const { expenseId } = form.dataset;
    const parsedAmount = Number(formData.get('amountJpy'));
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      showToast('금액은 1엔 이상으로 입력해 주세요.');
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
    if (formType === 'quick-onboarding') {
      nextState = dismissQuickGuide(nextState, true);
      commitState(nextState, '여행 기본 설정을 저장하고 시작합니다!');
    } else if (formType === 'basic-info-sheet') {
      basicInfoSheetOpen = false;
      commitState(nextState, '여행 기본정보를 저장했습니다.');
      syncOverlayHistoryGuard();
    } else {
      commitState(nextState, '여행 설정 및 동행자 이름을 저장했습니다.');
    }
    return;
  }

  if (formType === 'arrival-confirm') {
    const spotId = form.dataset.spotId || pendingArrivalSpot?.spotId || '';
    const parsedTime = parseTimeToMinutes(String(formData.get('completedTime') || ''));
    const targetMin = parsedTime !== null ? parsedTime : getCurrentLocalMinutes();
    pendingArrivalSpot = null;
    renderArrivalConfirmModal();
    if (spotId) {
      applySpotCompletionWithOptionalTime(spotId, targetMin);
    } else {
      updateJumpNowFab();
      syncOverlayHistoryGuard();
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
      showToast('추출 가능한 예약 항목을 찾지 못했습니다.');
    }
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
    commitState(nextState, '숙소 정보를 저장해 일정·동선에 반영했습니다.');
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
    commitState(nextState, '병원 예약 정보를 저장해 일정·동선에 반영했습니다.');
    return;
  }

  if (formType === 'add-profile') {
    const name = String(formData.get('profileName') || '');
    const copyCurrent = Boolean(formData.get('copyCurrent'));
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
  const attachmentSlot = event.target?.dataset?.attachmentInput;
  if (ATTACHMENT_SLOTS.includes(attachmentSlot)) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const activeProfileId = profileState?.activeProfileId || DEFAULT_PROFILE_ID;
    compressImageFileToJpegBlob(file)
      .then(async ({ blob, width, height }) => {
        const saveRes = await attachmentStore.set(activeProfileId, attachmentSlot, blob);
        const sharedDataUrl = await createSyncAttachmentDataUrl(blob);
        setAttachmentPreviewBlob(attachmentSlot, blob);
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
        const errMsg = err instanceof Error ? err.message : '이미지 첨부에 실패했습니다.';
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

document.addEventListener('input', (event) => {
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
});

document.addEventListener('keydown', (event) => {
  if (
    event.key === 'Enter' &&
    (event.ctrlKey || event.metaKey) &&
    !event.isComposing &&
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

  if (event.key === 'Escape') {
    if (imageViewerSlot) {
      imageViewerSlot = null;
      imageViewerZoomed = false;
      renderImageViewerModal();
      updateJumpNowFab();
      syncOverlayHistoryGuard();
      return;
    }
    if (pendingArrivalSpot) {
      snoozeArrivalModal(pendingArrivalSpot.spotId);
      return;
    }
    if (activePhraseId || activeCustomOverlay) {
      activePhraseId = null;
      activeCustomOverlay = null;
      stopSpeech();
      renderPhraseOverlay();
      updateJumpNowFab();
      syncOverlayHistoryGuard();
      return;
    }
    if (pendingResetScope) {
      pendingResetScope = null;
      renderResetConfirmModal();
      updateJumpNowFab();
      syncOverlayHistoryGuard();
      return;
    }
    if (basicInfoSheetOpen) {
      basicInfoSheetOpen = false;
      renderBasicInfoSheet();
      updateJumpNowFab();
      syncOverlayHistoryGuard();
      return;
    }
    if (planBSheetSpotId) {
      planBSheetSpotId = null;
      renderPlanBSheet();
      updateJumpNowFab();
      syncOverlayHistoryGuard();
    }
  }
});

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    if (ignoreNextOverlayPopstate) {
      ignoreNextOverlayPopstate = false;
      return;
    }
    const target = resolveNextOverlayToClose({
      imageViewerSlot,
      pendingArrivalSpot,
      activePhraseId: activePhraseId || (activeCustomOverlay ? 'custom-translate' : null),
      pendingResetScope,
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
      imageViewerZoomed = false;
      renderImageViewerModal();
      updateJumpNowFab();
    } else if (target.layer === 'arrival-modal') {
      const targetId = pendingArrivalSpot?.spotId || '';
      if (targetId) arrivalCooldownMap.set(targetId, Date.now());
      pendingArrivalSpot = null;
      renderArrivalConfirmModal();
      updateJumpNowFab();
    } else if (target.layer === 'phrase') {
      activePhraseId = null;
      activeCustomOverlay = null;
      stopSpeech();
      renderPhraseOverlay();
      updateJumpNowFab();
    } else if (target.layer === 'reset-modal') {
      pendingResetScope = null;
      renderResetConfirmModal();
      updateJumpNowFab();
    } else if (target.layer === 'basic-info-sheet') {
      basicInfoSheetOpen = false;
      renderBasicInfoSheet();
      updateJumpNowFab();
    } else if (target.layer === 'planb-sheet') {
      planBSheetSpotId = null;
      renderPlanBSheet();
      updateJumpNowFab();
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
const initialQueryDay =
  typeof window !== 'undefined' ? parseDayQueryParam(window.location.search, getActiveTripData().days) : null;
const initialHashTab = getTabFromHash();
if (initialQueryDay) {
  state = setActiveDay(state, initialQueryDay);
  if (!initialHashTab) {
    state = setActiveTab(state, 'schedule');
  }
}
if (initialHashTab) {
  state = setActiveTab(state, initialHashTab);
}
syncHashToTab(state.activeTab, state.activeDayId);

function clearDragVisuals() {
  if (typeof document === 'undefined') return;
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
  activeDrag.targetSpotId = targetItem.dataset.spotId;
  activeDrag.position = position;
  if (activeDrag.targetSpotId !== activeDrag.spotId) {
    targetItem.classList.add(position === 'before' ? 'is-drop-before' : 'is-drop-after');
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', (event) => {
    const handle = event.target.closest('.spot-drag-handle[data-drag-handle="true"]');
    if (!handle) return;
    if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') return;
    const spotId = handle.dataset.spotId;
    const dayId = handle.dataset.dayId;
    const itemEl = handle.closest('.timeline-item');
    const timelineEl = handle.closest('.timeline');
    if (!spotId || !dayId || !itemEl || !timelineEl) return;

    event.preventDefault();
    clearDragVisuals();
    setDragScrollLock(true);
    activeDrag = {
      pointerId: event.pointerId,
      spotId,
      dayId,
      targetSpotId: spotId,
      position: 'before',
      startY: event.clientY,
    };
    timelineEl.classList.add('is-reordering');
    itemEl.classList.add('is-dragging');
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
      }
    },
    { passive: false },
  );

  document.addEventListener('pointermove', (event) => {
    if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;
    event.preventDefault();
    updateDropTargetFromPointer(event.clientY);
    if (typeof window !== 'undefined') {
      if (event.clientY < 80) {
        window.scrollBy(0, -10);
      } else if (event.clientY > window.innerHeight - 80) {
        window.scrollBy(0, 10);
      }
    }
  });

  const finishPointerDrag = (event, cancelled = false) => {
    if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;
    const dragState = activeDrag;
    activeDrag = null;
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

    commitScheduleChangeWithDiff(
      dragState.spotId,
      reorderDaySpots(state, dragState.dayId, nextOrder, getDayAllSpots(day, state)),
      '일정 순서를 변경하고 시각·이동 경로를 자동 재계산했습니다!',
      { undoable: true },
    );
  };

  document.addEventListener('pointerup', (event) => finishPointerDrag(event, false));
  document.addEventListener('pointercancel', (event) => finishPointerDrag(event, true));
}

if (typeof window !== 'undefined') {
  window.addEventListener('scroll', updateJumpNowFab, { passive: true });

  window.addEventListener('hashchange', () => {
    const nextTab = getTabFromHash();
    if (nextTab && nextTab !== state.activeTab) {
      switchTab(nextTab, { syncHash: false });
    }
  });

  window.addEventListener('online', () => {
    isOffline = false;
    render();
    showToast('네트워크가 다시 연결되었습니다.');
    if (tripSyncClient) {
      tripSyncClient.flushPending(TRIP_DATA);
    }
  });

  window.addEventListener('offline', () => {
    isOffline = true;
    render();
    showToast('오프라인 상태입니다. 저장된 일정은 계속 사용하며 지도 클릭 시 주소가 자동 복사됩니다.');
  });

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && tripSyncClient && !isOffline) {
        tripSyncClient.pull();
      }
    });
  }

  // 웹(브라우저) 전용: 앱 설치 안내를 띄우지 않는다.
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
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
        swReloadedOnce = true;
        window.location.reload();
      });
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data?.type === 'ARRIVAL_NOTIFICATION_ACTION') {
          handleArrivalNotificationAction(event.data);
        }
      });
    }
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        swRegistration = reg;
        isSwReady = true;
        render();
        if (reg && typeof reg.update === 'function') {
          reg.update().catch(() => {});
        }
      })
      .catch(() => {
        // ignore SW registration failure in unsupported contexts
      });
  }

  countdownIntervalId = window.setInterval(() => {
    if (
      hasFatalRenderError ||
      activeDrag ||
      imageViewerSlot ||
      pendingArrivalSpot ||
      pendingResetScope ||
      basicInfoSheetOpen ||
      activePhraseId ||
      activeCustomOverlay ||
      editingExpenseId ||
      state.activeTab !== 'schedule' ||
      planBSheetSpotId
    ) {
      return;
    }
    const activeEl = document.activeElement;
    const activeTag = activeEl?.tagName;
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;
    if (activeEl && typeof activeEl.closest === 'function' && activeEl.closest('.custom-spot-add-card')) return;
    render();
  }, 30000);
}

if (mainEl && typeof mainEl.addEventListener === 'function') {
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
          'input, textarea, select, button, a, summary, details, .spot-drag-handle, .timeline.is-reordering, .spot-actions, .spot-drawer, .spot-summary-trigger, .transit-option-bar, .custom-spot-add-card, .day-tabs, .profile-bar',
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
}

try {
  if (bootLoadError) {
    renderFatalErrorFallback(bootLoadError);
  } else {
    render();
    hydrateActiveProfileAttachments();
    if (initialArrivalSpot) {
      handleArrivalNotificationAction({
        action: 'confirm',
        spotId: initialArrivalSpot,
        dayId: initialArrivalDay,
      });
    }
    if (activeSyncRoomCode) {
      connectSyncRoom(activeSyncRoomCode, { pushInitialIfEmpty: false });
    }
  }
} catch (err) {
  renderFatalErrorFallback(err);
}
