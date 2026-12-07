export const FOOD_CATEGORIES = [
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

const DEFAULT_CATEGORY_DURATION = {
  okonomi: 60,
  ramen: 45,
  meat: 75,
  sushi: 60,
  izakaya: 60,
  cafe: 45,
};

const KO_WEEKDAY_TO_INDEX = {
  일: 0,
  월: 1,
  화: 2,
  수: 3,
  목: 4,
  금: 5,
  토: 6,
};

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

function parseOpenHoursTextToBusinessHours(openHoursText = '', fallbackCloseTime = '') {
  const raw = typeof openHoursText === 'string' ? openHoursText.trim() : '';
  const closedDays = parseClosedDaysFromText(raw);
  const match = raw.match(/(\d{1,2}:\d{2})\s*[~-]\s*(?:익일\s*)?(\d{1,2}:\d{2})/);
  if (match) {
    return {
      is24Hours: false,
      isAlwaysOpen: false,
      open: match[1].padStart(5, '0'),
      close: match[2].padStart(5, '0'),
      breaks: [],
      closedDays,
    };
  }
  if (raw.includes('24시간') || raw.includes('상시')) {
    return {
      is24Hours: true,
      isAlwaysOpen: !raw.includes('24시간'),
      open: null,
      close: null,
      breaks: [],
      closedDays: [],
    };
  }
  if (typeof fallbackCloseTime === 'string' && /^\d{1,2}:\d{2}$/.test(fallbackCloseTime.trim())) {
    return {
      is24Hours: false,
      isAlwaysOpen: false,
      open: '10:00',
      close: fallbackCloseTime.trim().padStart(5, '0'),
      breaks: [],
      closedDays,
    };
  }
  return null;
}

const NEARBY_FOOD_HOURS_OVERRIDES = {
  'nf-dn-fukutaro': { open: '17:00', close: '23:00', breaks: [] },
  'nf-dn-kinryu': { is24Hours: true, isAlwaysOpen: false, open: null, close: null, breaks: [] },
  'nf-dn-sushizanmai': { open: '09:00', close: '24:00', breaks: [] },
  'nf-dn-marufuku': { open: '08:00', close: '23:00', breaks: [] },
  'nf-dn-tomita': { open: '11:00', close: '23:00', breaks: [] },
  'nf-dn-ichiran-doton': { is24Hours: true, isAlwaysOpen: false, open: null, close: null, breaks: [] },
  'nf-dn-mizuno': { open: '11:00', close: '22:00', breaks: [] },
  'nf-dn-chibo': { open: '11:00', close: '23:00', breaks: [] },
  'nf-dn-kukuru': { open: '11:00', close: '21:00', breaks: [] },
  'nf-dn-kanidoraku': { open: '11:00', close: '23:00', breaks: [] },
  'nf-sh-suzume': { open: '11:30', close: '22:00', breaks: [{ start: '15:00', end: '17:00' }] },
  'nf-sh-critters': { open: '11:00', close: '22:00', breaks: [] },
  'nf-sh-torikizoku': { open: '17:00', close: '25:00', breaks: [] },
  'nf-sh-streamer': { open: '09:00', close: '20:00', breaks: [] },
  'nf-ss-chitose': { open: '12:00', close: '20:30', breaks: [{ start: '15:00', end: '17:00' }], closedDays: [3] },
  'nf-ss-grillbon': { open: '11:00', close: '20:30', breaks: [{ start: '14:30', end: '17:00' }], closedDays: [2] },
  'nf-ss-daiko': { open: '11:30', close: '21:00', breaks: [{ start: '14:30', end: '17:00' }], closedDays: [4] },
  'nf-ss-sennariya': { open: '09:00', close: '20:00', breaks: [] },
  'nf-kn-fukutaro': { open: '12:00', close: '23:00', breaks: [{ start: '15:00', end: '17:00' }] },
  'nf-kn-maruzen': { open: '09:00', close: '17:00', breaks: [] },
  'nf-kn-kurogin': { open: '09:00', close: '16:30', breaks: [] },
  'nf-um-kiji': { open: '11:30', close: '21:30', breaks: [{ start: '15:00', end: '17:00' }], closedDays: [4] },
  'nf-um-kamesushi': { open: '12:00', close: '22:00', breaks: [{ start: '14:30', end: '17:00' }] },
  'nf-um-bluebottle': { open: '08:00', close: '21:00', breaks: [] },
  'nf-cs-okonomi-chigusa': { open: '11:00', close: '21:00', breaks: [{ start: '15:00', end: '17:00' }] },
  'nf-cs-starbucks-osakajo': { open: '08:00', close: '21:00', breaks: [] },
};

const NEARBY_ITEM_COORDS = {
  // 도톤보리·난바 맛집 (공식 주소·지도 대조 보정 완료)
  'nf-dn-fukutaro': { lat: 34.66558, lng: 135.50453 },
  'nf-dn-kinryu': { lat: 34.6686, lng: 135.5029 },
  'nf-dn-gyukatsu-namba': { lat: 34.66636, lng: 135.50106 },
  'nf-dn-daiki': { lat: 34.66857, lng: 135.50286 },
  'nf-dn-sushizanmai': { lat: 34.66836, lng: 135.50144 },
  'nf-dn-daruma-doton': { lat: 34.66887, lng: 135.50259 },
  'nf-dn-marufuku': { lat: 34.66757, lng: 135.50405 },
  // 아래 6곳 좌표·지점·영업시간 공식 대조 완료 (이치란 도톤보리 본관 영업 종료 → 별관 반영)
  'nf-dn-tomita': { lat: 34.66272, lng: 135.50396 },
  'nf-dn-ichiran-doton': { lat: 34.66844, lng: 135.50321 },
  'nf-dn-mizuno': { lat: 34.66837, lng: 135.50322 },
  'nf-dn-chibo': { lat: 34.66881, lng: 135.50388 },
  'nf-dn-kukuru': { lat: 34.66881, lng: 135.50094 },
  'nf-dn-kanidoraku': { lat: 34.66884, lng: 135.50149 },
  // 신사이바시·호리에 맛집 (공식 주소·지도 대조 보정 완료)
  'nf-sh-fugetsu': { lat: 34.67385, lng: 135.50095 },
  'nf-sh-ichiran': { lat: 34.67423, lng: 135.50190 },
  'nf-sh-suzume': { lat: 34.67119, lng: 135.49784 },
  'nf-sh-critters': { lat: 34.67420, lng: 135.49862 },
  'nf-sh-daiki': { lat: 34.67316, lng: 135.50092 },
  'nf-sh-torikizoku': { lat: 34.6731, lng: 135.5012 },
  'nf-sh-kogaryu': { lat: 34.67221, lng: 135.49773 },
  'nf-sh-streamer': { lat: 34.67360, lng: 135.49796 },
  // 신세카이·텐노지 맛집
  'nf-ss-chitose': { lat: 34.6501, lng: 135.5048 },
  'nf-ss-ohsho': { lat: 34.6520, lng: 135.5060 },
  'nf-ss-grillbon': { lat: 34.6531, lng: 135.5069 },
  'nf-ss-daiko': { lat: 34.6512, lng: 135.5064 },
  'nf-ss-sennariya': { lat: 34.6515, lng: 135.5062 },
  // 구로몬·니폰바시 맛집
  'nf-kn-fukutaro': { lat: 34.66558, lng: 135.50453 },
  'nf-kn-tenchijin': { lat: 34.6659, lng: 135.5059 },
  'nf-kn-maruzen': { lat: 34.6656, lng: 135.5067 },
  'nf-kn-kurogin': { lat: 34.6651, lng: 135.5064 },
  'nf-kn-daruma': { lat: 34.6641, lng: 135.5021 },
  // 우메다 맛집
  'nf-um-kiji': { lat: 34.7052, lng: 135.4898 },
  'nf-um-udonbo': { lat: 34.6997, lng: 135.4987 },
  'nf-um-motomura': { lat: 34.7016, lng: 135.4983 },
  'nf-um-kamesushi': { lat: 34.7007, lng: 135.5008 },
  'nf-um-daruma': { lat: 34.7031, lng: 135.4959 },
  'nf-um-bluebottle': { lat: 34.7073, lng: 135.4991 },
  // 오사카성 맛집
  'nf-cs-jo-terrace-ramen': { lat: 34.6889, lng: 135.5335 },
  'nf-cs-okonomi-chigusa': { lat: 34.6814, lng: 135.5338 },
  'nf-cs-starbucks-osakajo': { lat: 34.6822, lng: 135.5318 },
  'nf-cs-morinomiya-katsu': { lat: 34.6805, lng: 135.5356 },
  // 도톤보리·난바 구경
  'ns-dn-hozenji': { lat: 34.6679, lng: 135.5026 },
  'ns-dn-glico': { lat: 34.6691, lng: 135.5013 },
  'ns-dn-nambaparks': { lat: 34.6615, lng: 135.5018 },
  'ns-dn-ebisutower': { lat: 34.6692, lng: 135.5024 },
  'ns-dn-donki-doton': { lat: 34.66929, lng: 135.50273 },
  'ns-dn-donki-mega-west': { lat: 34.66927, lng: 135.49981 },
  'ns-dn-donki-mega-south': { lat: 34.66456, lng: 135.50318 },
  'ns-ss-donki-mega': { lat: 34.65005, lng: 135.50453 },
  'ns-um-donki': { lat: 34.70335, lng: 135.50101 },
  'ns-dn-yasaka': { lat: 34.6613, lng: 135.4967 },
  // 신사이바시·호리에 구경
  'ns-sh-amemura': { lat: 34.6720, lng: 135.4984 },
  'ns-sh-orangest': { lat: 34.6716, lng: 135.4946 },
  'ns-sh-parco': { lat: 34.6736, lng: 135.5005 },
  'ns-sh-pokemon': { lat: 34.6741, lng: 135.5004 },
  // 우메다 구경
  'ns-um-sky': { lat: 34.7053, lng: 135.4897 },
  'ns-um-hepfive': { lat: 34.7039, lng: 135.5002 },
  'ns-um-nakazaki': { lat: 34.7070, lng: 135.5054 },
  'ns-um-grandfront': { lat: 34.7056, lng: 135.4946 },
  // 구로몬·니폰바시 구경
  'ns-km-denden': { lat: 34.6619, lng: 135.5059 },
  'ns-km-doguyasuji': { lat: 34.6650, lng: 135.5033 },
  'ns-km-kuromon': { lat: 34.6655, lng: 135.5065 },
  'ns-km-ngk': { lat: 34.6649, lng: 135.5037 },
  // 신세카이·텐노지 구경
  'ns-ss-tsutenkaku': { lat: 34.6525, lng: 135.5063 },
  'ns-ss-harukas': { lat: 34.6463, lng: 135.5134 },
  'ns-ss-tenshiba': { lat: 34.6497, lng: 135.5105 },
  'ns-ss-janjan': { lat: 34.6509, lng: 135.5060 },
  // 오사카성 구경
  'ns-cs-tenshukaku': { lat: 34.6873, lng: 135.5262 },
  'ns-cs-museum': { lat: 34.6820, lng: 135.5207 },
  'ns-cs-joterrace': { lat: 34.6889, lng: 135.5334 },
  'ns-cs-nakanoshima': { lat: 34.6915, lng: 135.5058 },
  // 공항 구경
  'ns-ap-rinku': { lat: 34.4071, lng: 135.2943 },
  'ns-ap-marble': { lat: 34.4063, lng: 135.2918 },
  'ns-ap-skyview': { lat: 34.4426, lng: 135.2557 },
};

const RAW_NEARBY_FOOD_POOL = {
  'dotonbori-namba': [
    {
      id: 'nf-dn-fukutaro',
      name: '후쿠타로 난바 본점 (네기야키)',
      area: '난바 · 센니치마에',
      foodCategory: 'okonomi',
      walkHint: '도톤보리 도보 5분',
      signature: '돼지 네기야키 · 스지 야키소바 3인',
      estimatedJpy: 6600,
      closeTime: '23:00',
      peakNote: '저녁 19:00 대기 20~30분',
      holidayNote: '비정기 휴무',
      tip: '오코노미야키보다 파가 듬뿍 올라간 네기야키가 유명해 생맥주 안주로 최고.',
      mapQuery: 'Fukutaro Namba Honten Osaka',
    },
    {
      id: 'nf-dn-kinryu',
      name: '킨류 라멘 도톤보리점',
      area: '도톤보리 메인',
      foodCategory: 'ramen',
      walkHint: '도보 3분 · 24시간 영업',
      signature: '차슈 라멘 + 무료 김치·부추 3인',
      estimatedJpy: 3300,
      closeTime: '24:00',
      peakNote: '야간 회전 매우 빠름',
      tip: '다다미/서서 먹는 좌석과 김치·마늘 셀프 토핑으로 가볍게 한 그릇 비우기 좋음.',
      mapQuery: 'Kinryu Ramen Dotonbori Osaka',
    },
    {
      id: 'nf-dn-gyukatsu-namba',
      name: '규카츠 모토무라 난바점',
      area: '난바 · 도톤보리 남쪽',
      foodCategory: 'meat',
      walkHint: '도보 5분 거리',
      signature: '소고기 규카츠 정식 + 맥주 3인',
      estimatedJpy: 7800,
      closeTime: '22:00',
      peakNote: '저녁 피크 대기 25~40분',
      tip: '개인 화로에 직접 구워 먹는 겉바속촉 규카츠. 3인 식사 만족도가 높음.',
      mapQuery: 'Gyukatsu Motomura Namba Osaka',
    },
    {
      id: 'nf-dn-daiki',
      name: '다이키 수산 회전초밥 도톤보리점',
      area: '도톤보리 중심',
      foodCategory: 'sushi',
      walkHint: '도보 3분 · 대형 매장',
      signature: '참치·연어·방어 회전초밥 + 생맥주 3인',
      estimatedJpy: 8400,
      closeTime: '23:00',
      peakNote: '19:00~20:30 대기 15분 내외',
      tip: '접시별 가격이 명확하고 좌석이 넓어 일행과 눈치 보지 않고 배부르게 먹기 좋음.',
      mapQuery: 'Daiki Suisan Kaitenzushi Dotonbori Osaka',
    },
    {
      id: 'nf-dn-sushizanmai',
      name: '스시잔마이 도톤보리 에비스바시점',
      area: '도톤보리 · 에비스바시스지 입구',
      foodCategory: 'sushi',
      walkHint: '도보 4분 · 09:00~24:00 영업',
      signature: '혼마구로(참다랑어) 모둠 스시 3인',
      estimatedJpy: 9600,
      closeTime: '24:00',
      tip: '도톤보리 1-8-16 B1(구 도톤보리점 폐점, 에비스바시점 09:00~24:00·L.O. 23:30 영업). 참치 퀄리티가 안정적.',
      mapQuery: 'Sushizanmai Ebisubashi Dotonbori Osaka',
    },
    {
      id: 'nf-dn-daruma-doton',
      name: '쿠시카츠 다루마 도톤보리점',
      area: '도톤보리 강변',
      foodCategory: 'izakaya',
      walkHint: '도보 3분 거리',
      signature: '도톤보리 세트 꼬치 + 하이볼 3인',
      estimatedJpy: 7200,
      closeTime: '22:30',
      peakNote: '피크 19:00 대기 20~30분',
      tip: '오사카 대표 튀김 꼬치. 자리에서 태블릿으로 한국어 주문 가능.',
      mapQuery: 'Kushikatsu Daruma Dotonbori Osaka',
    },
    {
      id: 'nf-dn-marufuku',
      name: '마루후쿠 커피 센니치마에 본점',
      area: '센니치마에',
      foodCategory: 'cafe',
      walkHint: '도보 4분 · 클래식 킷사텐',
      signature: '진한 드립 커피 · 핫케이크 · 푸딩 3인',
      estimatedJpy: 3900,
      closeTime: '23:00',
      tip: '식사 후 커피와 달달한 디저트로 잠깐 쉬어가기 좋은 레트로 카페.',
      mapQuery: 'Marufuku Coffee Sennichimae Honten Osaka',
    },
    {
      id: 'nf-dn-tomita',
      name: '규카츠 토미타 (牛かつ冨田)',
      area: '난바나카 · 난바역 남쪽',
      foodCategory: 'meat',
      walkHint: '난바역 도보 약 5분',
      signature: '소고기 규카츠 정식 (개인 화로) 3인',
      estimatedJpy: 7200,
      closeTime: '23:00',
      peakNote: '점심 피크 대기 30~90분',
      tip: '난바나카 2-3-1 2층. 11:00~23:00 연중무휴(임시휴무 가능), 브레이크타임 없음.',
      mapQuery: '牛かつ冨田 難波中2-3-1 大阪',
    },
    {
      id: 'nf-dn-ichiran-doton',
      name: '이치란 도톤보리점 별관',
      area: '도톤보리 메인',
      foodCategory: 'ramen',
      walkHint: '도보 2분 · 카운터 24시간 영업',
      signature: '돈코츠 라멘 + 반숙계란 3인',
      estimatedJpy: 4200,
      closeTime: '24:00',
      peakNote: '식사 시간대 대기 10~20분',
      tip: '도톤보리 1-4-16(본관 영업 종료로 별관 이용). 1인 카운터 24시간·테이블석 08:00~23:00.',
      mapQuery: 'Ichiran Dotonbori Bekkan Osaka',
    },
    {
      id: 'nf-dn-mizuno',
      name: '미즈노 (오코노미야키) 도톤보리',
      area: '도톤보리 메인',
      foodCategory: 'okonomi',
      walkHint: '도보 3분',
      signature: '야마이모 오코노미야키 · 야키소바 3인',
      estimatedJpy: 6900,
      closeTime: '22:00',
      peakNote: '저녁 피크 대기 20~40분',
      holidayNote: '비정기 휴무',
      tip: '도톤보리 1-4-15 대표 오코노미야키 노포(L.O. 21:00). 마 반죽이라 폭신한 식감.',
      mapQuery: 'Mizuno Okonomiyaki Dotonbori Osaka',
    },
    {
      id: 'nf-dn-chibo',
      name: '치보 도톤보리 빌딩점 (본점)',
      area: '도톤보리 메인',
      foodCategory: 'okonomi',
      walkHint: '도보 3분',
      signature: '모던야키 · 네기야키 3인',
      estimatedJpy: 7500,
      closeTime: '23:00',
      peakNote: '저녁 피크 대기 15~30분',
      tip: '도톤보리 1-5-5 치보 도톤보리 빌딩(L.O. 22:00). 철판 앞 자리에서 굽는 모습을 보며 식사 가능.',
      mapQuery: 'Chibo Dotonbori Building Osaka',
    },
    {
      id: 'nf-dn-kukuru',
      name: '타코야키 쿠쿠루 도톤보리 본점',
      area: '도톤보리 메인',
      foodCategory: 'okonomi',
      walkHint: '도보 3분 · 길거리 간식',
      signature: '큼직한 문어 타코야키 3인 나눠 먹기',
      estimatedJpy: 2400,
      closeTime: '21:00',
      peakNote: '주말 줄이 길어도 회전 빠름',
      tip: '도톤보리 1-10-5 본점(주말 10:00 오픈, L.O. 20:30). 포장해서 강변에서 먹기 좋은 간식.',
      mapQuery: 'Takoyaki Kukuru Dotonbori Honten Osaka',
    },
    {
      id: 'nf-dn-kanidoraku',
      name: '카니도라쿠 도톤보리 본점',
      area: '도톤보리 메인',
      foodCategory: 'sushi',
      walkHint: '도보 3분 · 게 간판 앞',
      signature: '게 코스·게 초밥 3인',
      estimatedJpy: 21000,
      closeTime: '23:00',
      peakNote: '저녁 예약 권장',
      tip: '도톤보리 1-6-18 움직이는 게 간판 본점(L.O. 22:00). 코스 위주라 예산이 높은 편.',
      mapQuery: 'Kani Doraku Dotonbori Honten Osaka',
    },
  ],
  'shinsaibashi-horie': [
    {
      id: 'nf-sh-fugetsu',
      name: '츠루하시 후게츠 신사이바시점',
      area: '신사이바시 · 헨나 호텔 도보 5분',
      foodCategory: 'okonomi',
      walkHint: '도보 5분 거리',
      signature: '후게츠 야키 · 모던야키 + 생맥주 3인',
      estimatedJpy: 7200,
      closeTime: '22:30',
      tip: '직원이 테이블 철판에서 처음부터 끝까지 구워줘 편하게 3인 식사 가능.',
      mapQuery: 'Tsuruhashi Fugetsu Shinsaibashi Osaka',
    },
    {
      id: 'nf-sh-ichiran',
      name: '이치란 신사이바시점',
      area: '신사이바시 · 아메무라 인접',
      foodCategory: 'ramen',
      walkHint: '도보 4분 거리',
      signature: '돈코츠 라멘 + 반숙계란·차슈 추가 3인',
      estimatedJpy: 4200,
      closeTime: '23:00',
      peakNote: '점심 12:00~13:30 대기 15~25분',
      tip: '일정 전후 빠르게 한 끼 해결하기 좋은 깔끔한 돈코츠 라멘.',
      mapQuery: 'Ichiran Shinsaibashi Osaka',
    },
    {
      id: 'nf-sh-suzume',
      name: '츠케멘 스즈메 아메무라 본점',
      area: '아메리카무라 · 헨나 호텔 도보 2분',
      foodCategory: 'ramen',
      walkHint: '숙소에서 도보 2분',
      signature: '진한 어패류 돼지육수 츠케멘 3인',
      estimatedJpy: 3900,
      closeTime: '22:00',
      tip: '헨나 호텔 바로 근처 현지 인기 츠케멘. 면 굵기가 쫄깃하고 회전이 빠름.',
      mapQuery: 'Tsukemen Suzume Amemura Osaka',
    },
    {
      id: 'nf-sh-critters',
      name: '크리터스 버거 (아메리카무라)',
      area: '니시신사이바시 · 헨나 호텔 도보 3분',
      foodCategory: 'meat',
      walkHint: '숙소 도보 3분',
      signature: '아보카도 치즈버거 · 베이컨 버거 세트 3인',
      estimatedJpy: 6000,
      closeTime: '22:00',
      tip: '니시신사이바시 1-10-35 1층(L.O. 21:00). 수제 패티가 두툼한 오사카 유명 수제버거.',
      mapQuery: 'Critters Burger Nishishinsaibashi Osaka',
    },
    {
      id: 'nf-sh-daiki',
      name: '다이키 수산 신사이바시점',
      area: '신사이바시 · 미나미센바',
      foodCategory: 'sushi',
      walkHint: '도보 5분 거리',
      signature: '제철 모둠 스시 런치 · 회전초밥 3인',
      estimatedJpy: 7800,
      closeTime: '22:00',
      tip: '가볍고 신선하게 점심을 먹고 신사이바시·도톤보리로 이동하기 좋은 동선.',
      mapQuery: 'Daiki Suisan Shinsaibashi Osaka',
    },
    {
      id: 'nf-sh-torikizoku',
      name: '토리키조쿠 신사이바시점',
      area: '신사이바시역 도보 3분',
      foodCategory: 'izakaya',
      walkHint: '도보 4분 거리',
      signature: '닭꼬치 모둠 + 생맥주·하이볼 3인',
      estimatedJpy: 7200,
      closeTime: '25:00',
      tip: '도톤보리 본점보다 상대적으로 덜 붐비고 헨나 호텔에서 걸어가기 가까움.',
      mapQuery: 'Torikizoku Shinsaibashi Osaka',
    },
    {
      id: 'nf-sh-kogaryu',
      name: '코가류 타코야키 아메무라 본점',
      area: '아메리카무라 삼각공원 앞',
      foodCategory: 'cafe',
      walkHint: '헨나 호텔 도보 2분',
      signature: '파 마요네즈 타코야키 3인 간식',
      estimatedJpy: 2100,
      closeTime: '21:30',
      tip: '아메리카무라 명물 타코야키. 2층이나 삼각공원 앞에서 가볍게 간식으로 좋음.',
      mapQuery: 'Kogaryu Takoyaki Amerikamura Osaka',
    },
    {
      id: 'nf-sh-streamer',
      name: '스트리머 커피 컴퍼니 신사이바시',
      area: '니시신사이바시 · 아메무라',
      foodCategory: 'cafe',
      walkHint: '헨나 호텔 도보 2분',
      signature: '스트리머 라떼 · 밀리터리 라떼 3인',
      estimatedJpy: 2700,
      closeTime: '20:00',
      tip: '좌석이 넓고 힙한 분위기라 아침·오후 휴식 코스로 편함.',
      mapQuery: 'Streamer Coffee Company Shinsaibashi Osaka',
    },
  ],
  shinsekai: [
    {
      id: 'nf-ss-chitose',
      name: '오코노미야키 치토세 (신세카이)',
      area: '도부쓰엔마에 · 신세카이',
      foodCategory: 'okonomi',
      walkHint: '도보 5분 거리',
      signature: '치토세 스페셜 오코노미야키 · 야키소바 3인',
      estimatedJpy: 5700,
      closeTime: '20:30',
      holidayNote: '수요일 휴무 가능(영업 확인)',
      tip: '신세카이 골목의 정감 있는 철판 오코노미야키 노포.',
      mapQuery: 'Okonomiyaki Chitose Nishinari Osaka',
    },
    {
      id: 'nf-ss-ohsho',
      name: '오사카 오쇼 신세카이점',
      area: '신세카이 메인 거리',
      foodCategory: 'ramen',
      walkHint: '도보 2분 거리',
      signature: '쇼유 라멘 + 바삭 교자·볶음밥 3인',
      estimatedJpy: 3900,
      closeTime: '22:00',
      tip: '튀김 대신 가볍게 라멘과 교자, 생맥주 한 잔 곁들이기 좋음.',
      mapQuery: 'Osaka Ohsho Shinsekai',
    },
    {
      id: 'nf-ss-grillbon',
      name: '그릴 본 (신세카이 비프카츠 산도)',
      area: '신세카이 · 에비스초',
      foodCategory: 'meat',
      walkHint: '도보 3분 거리',
      signature: '비프 헤레카츠 정식 · 비프카츠 샌드위치 3인',
      estimatedJpy: 7500,
      closeTime: '20:30',
      holidayNote: '화요일 휴무',
      tip: '오래된 양식집 특제 데미글라스 소스가 일품인 비프카츠 명가.',
      mapQuery: 'Grill Bon Shinsekai Osaka',
    },
    {
      id: 'nf-ss-daiko',
      name: '다이코 스시 본점 (잔잔요코초)',
      area: '신세카이 잔잔요코초',
      foodCategory: 'sushi',
      walkHint: '도보 4분 거리 · 노포 스시',
      signature: '참치·장어·생새우 즉석 스시 3인',
      estimatedJpy: 7500,
      closeTime: '21:00',
      holidayNote: '목요일 휴무',
      tip: '가성비 좋고 두툼한 네타로 현지인 줄이 끊이지 않는 서민 스시집.',
      mapQuery: 'Daiko Sushi Shinsekai Osaka',
    },
    {
      id: 'nf-ss-sennariya',
      name: '센나리야 커피 (원조 믹스주스)',
      area: '신세카이 잔잔요코초',
      foodCategory: 'cafe',
      walkHint: '도보 4분 거리',
      signature: '오사카 원조 믹스주스 · 타마고 산도 3인',
      estimatedJpy: 3000,
      closeTime: '20:00',
      tip: '오사카 믹스주스 발상지. 쿠시카츠 후 느끼함을 싹 잡아주는 달달한 휴식.',
      mapQuery: 'Sennariya Coffee Shinsekai Osaka',
    },
  ],
  'kuromon-namba': [
    {
      id: 'nf-kn-fukutaro',
      name: '후쿠타로 난바 본점',
      area: '난바 · 구로몬 도보 4분',
      foodCategory: 'okonomi',
      walkHint: '도보 4분 거리',
      signature: '네기야키 & 믹스 오코노미야키 3인',
      estimatedJpy: 6600,
      closeTime: '23:00',
      tip: '이른 점심으로 갓 부친 네기야키와 철판 요리를 먹기 좋음.',
      mapQuery: 'Fukutaro Namba Honten Osaka',
    },
    {
      id: 'nf-kn-tenchijin',
      name: '텐치진 니혼바시점 (부타동·라멘)',
      area: '니혼바시 · 구로몬 옆',
      foodCategory: 'ramen',
      walkHint: '도보 3분 거리',
      signature: '숯불 부타동 + 라멘 세트 3인',
      estimatedJpy: 4200,
      closeTime: '23:00',
      tip: '숯불 돼지고기 덮밥과 라멘 세트가 든든해 출국 전 마지막 한 끼로 딱.',
      mapQuery: 'Tenchijin Nihonbashi Osaka',
    },
    {
      id: 'nf-kn-maruzen',
      name: '마루젠 정육점 (구로몬 고베규 스테이크)',
      area: '구로몬 시장 내부',
      foodCategory: 'meat',
      walkHint: '구로몬시장 내 도보 1분',
      signature: 'A5 고베규 철판구이 3인분',
      estimatedJpy: 12000,
      closeTime: '17:00',
      tip: '눈앞에서 구워주는 정육점 직영 고베규. 현금 준비 권장.',
      mapQuery: 'Maruzen Shokuniku Kuromon Market Osaka',
    },
    {
      id: 'nf-kn-kurogin',
      name: '마구로야 쿠로긴 (구로몬 참치 덮밥)',
      area: '구로몬 시장 중심',
      foodCategory: 'sushi',
      walkHint: '구로몬시장 내 도보 1분',
      signature: '생참치 오토로·주토로 3색 덮밥 3인',
      estimatedJpy: 9600,
      closeTime: '16:30',
      tip: '아침부터 신선한 생참치 해체 부위를 덮밥·회로 바로 맛볼 수 있음.',
      mapQuery: 'Maguroya Kurogin Kuromon Market Osaka',
    },
    {
      id: 'nf-kn-daruma',
      name: '쿠시카츠 다루마 난바 본점',
      area: '난카이 난바역 도보 3분',
      foodCategory: 'izakaya',
      walkHint: '난바역 도보 3분',
      signature: '모둠 쿠시카츠 + 하이볼 3인',
      estimatedJpy: 6900,
      closeTime: '22:00',
      tip: '11:00 오픈이라 공항 가기 전 마지막 간단한 1차로도 가능(11:15 마감 주의).',
      mapQuery: 'Kushikatsu Daruma Namba Honten Osaka',
    },
  ],
  umeda: [
    {
      id: 'nf-um-kiji',
      name: '키지 우메다 스카이빌딩점 (오코노미야키)',
      area: '우메다 스카이빌딩 B1',
      foodCategory: 'okonomi',
      walkHint: '우메다 스카이빌딩 내',
      signature: '모던야키 · 스지야키 3인',
      estimatedJpy: 5700,
      closeTime: '21:30',
      peakNote: '저녁 피크 대기 30~40분',
      holidayNote: '목요일 휴무',
      tip: '공중정원 관람 전후 지하 타키미코지 복고풍 식당가에서 먹기 좋은 1순위.',
      mapQuery: 'Kiji Umeda Sky Building Osaka',
    },
    {
      id: 'nf-um-udonbo',
      name: '우메다 오사카에키마에 제3빌딩 우동·돈카츠',
      area: '히가시우메다',
      foodCategory: 'ramen',
      walkHint: '우메다역 도보 6분',
      signature: '사누키 우동 · 가츠동 세트 3인',
      estimatedJpy: 4500,
      closeTime: '21:00',
      tip: '현지 직장인 성지 빌딩이라 가성비와 회전율이 뛰어남.',
      mapQuery: 'Osaka Ekimae Building 3 Umeda',
    },
    {
      id: 'nf-um-motomura',
      name: '규카츠 모토무라 우메다점',
      area: '우메다 중심',
      foodCategory: 'meat',
      walkHint: '우메다역 도보 5분',
      signature: '규카츠 정식 + 생맥주 3인',
      estimatedJpy: 7500,
      closeTime: '22:00',
      peakNote: '피크 11:30~13:30 대기 30~50분',
      tip: '개인 화로에 직접 구워 먹는 3인 인기 규카츠.',
      mapQuery: 'Gyukatsu Motomura Umeda Osaka',
    },
    {
      id: 'nf-um-kamesushi',
      name: '카메스시 총본점',
      area: '히가시우메다',
      foodCategory: 'sushi',
      walkHint: '히가시우메다역 도보 3분',
      signature: '두툼한 모둠 스시 + 생맥주 3인',
      estimatedJpy: 8400,
      closeTime: '22:00',
      tip: '2층 좌석이 있어 3명이 앉기 편하고 우메다 대표 가성비 노포 스시.',
      mapQuery: 'Kamesushi Sohonten Umeda Osaka',
    },
    {
      id: 'nf-um-daruma',
      name: '쿠시카츠 다루마 우메다점',
      area: '우메다 루쿠아/역세권',
      foodCategory: 'izakaya',
      walkHint: '우메다역 도보 4분',
      signature: '우메다 쿠시카츠 세트 + 생맥주 3인',
      estimatedJpy: 7200,
      closeTime: '22:30',
      tip: '이동 동선 중간에 간편하게 튀김 안주와 맥주 즐기기 좋음.',
      mapQuery: 'Kushikatsu Daruma Umeda Osaka',
    },
    {
      id: 'nf-um-bluebottle',
      name: '블루보틀 커피 우메다 차야마치 카페',
      area: '우메다 차야마치',
      foodCategory: 'cafe',
      walkHint: '한큐 우메다역 도보 3분',
      signature: '핸드드립 커피 · 지브롤터 라떼 3인',
      estimatedJpy: 2700,
      closeTime: '21:00',
      tip: '쇼핑과 산책 사이 잠깐 다리 쉬어가기 좋은 넓은 카페.',
      mapQuery: 'Blue Bottle Coffee Umeda Chayamachi Cafe',
    },
  ],
  castle: [
    {
      id: 'nf-cs-jo-terrace-ramen',
      name: '조 테라스 오사카 라멘·유자시오 (JO-TERRACE)',
      area: '오사카성 공원 · 오사카조코엔역',
      foodCategory: 'ramen',
      walkHint: '오사카성 동문 도보 5분',
      signature: '유자시오 라멘 · 교자 세트 3인',
      estimatedJpy: 4200,
      closeTime: '22:00',
      peakNote: '11:30~13:00 관광객 회전 빠름',
      tip: '오사카성 관람 후 바로 이어서 3인이 빠르게 한 끼 해결하기 좋은 역 인접 식당가.',
      mapQuery: 'JO-TERRACE OSAKA',
    },
    {
      id: 'nf-cs-okonomi-chigusa',
      name: '오코노미야키 치구사 (모리노미야 본점)',
      area: '모리노미야역 도보 3분',
      foodCategory: 'okonomi',
      walkHint: '오사카성 남측 도보 7분',
      signature: '치구사야키 · 부타타마 + 생맥주 3인',
      estimatedJpy: 6000,
      closeTime: '21:00',
      peakNote: '주말 점심 대기 15~25분',
      tip: '현지 단골이 많은 70년 전통 노포 오코노미야키. 신사이바시 이동 전 가볍게 먹기 좋음.',
      mapQuery: 'Okonomiyaki Chigusa Morinomiya Osaka',
    },
    {
      id: 'nf-cs-starbucks-osakajo',
      name: '스타벅스 오사카조 공원 모리노미야점',
      area: '오사카성 공원 남측 입구',
      foodCategory: 'cafe',
      walkHint: '모리노미야역 도보 2분',
      signature: '아이스 아메리카노 · 말차 라떼 & 샌드위치 3인',
      estimatedJpy: 2700,
      closeTime: '21:00',
      tip: '천수각 산책 후 잠깐 다리 쉬며 11:15 점심/13:00 클리닉 동선 정리하기 편함.',
      mapQuery: 'Starbucks Coffee Osaka Castle Park Morinomiya',
    },
    {
      id: 'nf-cs-morinomiya-katsu',
      name: '큐즈몰 모리노미야 푸드코트 · 돈카츠',
      area: '모리노미야역 큐즈몰 2층',
      foodCategory: 'meat',
      walkHint: '오사카성 공원 도보 6분',
      signature: '로스카츠 정식 & 우동 세트 3인',
      estimatedJpy: 5400,
      closeTime: '21:00',
      tip: '좌석이 넓고 웨이팅이 적어 오후 일정 전 시간 엄수가 필요할 때 안전함.',
      mapQuery: 'Morinomiya Qs Mall BASE Osaka',
    },
  ],
};

function buildFoodBusinessHours(item) {
  const override = NEARBY_FOOD_HOURS_OVERRIDES[item.id];
  const parsedClosedDays = parseClosedDaysFromText(item.holidayNote || '');
  if (override) {
    return {
      is24Hours: Boolean(override.is24Hours),
      isAlwaysOpen: Boolean(override.isAlwaysOpen),
      open: override.open || null,
      close: override.close || null,
      breaks: Array.isArray(override.breaks) ? override.breaks.map((b) => ({ ...b })) : [],
      closedDays: Array.isArray(override.closedDays) ? [...override.closedDays] : parsedClosedDays,
    };
  }
  const defaultOpen =
    item.foodCategory === 'cafe'
      ? '09:00'
      : item.foodCategory === 'izakaya'
        ? '17:00'
        : '11:00';
  return {
    is24Hours: false,
    isAlwaysOpen: false,
    open: defaultOpen,
    close: item.closeTime || '22:00',
    breaks: [],
    closedDays: parsedClosedDays,
  };
}

export const SCHEDULE_HERO_PHOTOS = [
  {
    id: 'hero-dotonbori',
    label: '오사카 도톤보리',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Osaka_Dotonbori_Ebisu_Bridge.jpg/500px-Osaka_Dotonbori_Ebisu_Bridge.jpg',
  },
  {
    id: 'hero-castle',
    label: '오사카성',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Osaka_Castle_03bs3200.jpg/500px-Osaka_Castle_03bs3200.jpg',
  },
  {
    id: 'hero-kyoto',
    label: '교토 후시미 이나리',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine%2C_Kyoto%2C_Japan.jpg/500px-Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine%2C_Kyoto%2C_Japan.jpg',
  },
  {
    id: 'hero-fuji',
    label: '후지산',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/View_of_Mount_Fuji_from_%C5%8Cwakudani_20211202.jpg/500px-View_of_Mount_Fuji_from_%C5%8Cwakudani_20211202.jpg',
  },
  {
    id: 'hero-sky',
    label: '우메다 스카이빌딩',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/2018_Umeda_Sky_Building.jpg/500px-2018_Umeda_Sky_Building.jpg',
  },
];

export const PLACE_MEDIA_CATALOG = {
  categoryPhotos: {
    airport: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/%E9%96%A2%E8%A5%BF%E5%9B%BD%E9%9A%9B%E7%A9%BA%E6%B8%AF%E5%85%A8%E4%BD%93%E5%86%99%E7%9C%9F20220811.jpg/330px-%E9%96%A2%E8%A5%BF%E5%9B%BD%E9%9A%9B%E7%A9%BA%E6%B8%AF%E5%85%A8%E4%BD%93%E5%86%99%E7%9C%9F20220811.jpg',
    train: 'https://commons.wikimedia.org/wiki/Special:FilePath/Nankai_50000_series_Rapit_cars_50703_50203_Imamiyaebisu_Station_Osaka_line_scan_dllu.jpg?width=640',
    dotonbori: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Osaka_Dotonbori_Ebisu_Bridge.jpg/330px-Osaka_Dotonbori_Ebisu_Bridge.jpg',
    castle: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Osaka_Castle_03bs3200.jpg/330px-Osaka_Castle_03bs3200.jpg',
    sky: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/2018_Umeda_Sky_Building.jpg/330px-2018_Umeda_Sky_Building.jpg',
    tsutenkaku: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/New_Tsutenkaku%2C_Osaka.jpg/330px-New_Tsutenkaku%2C_Osaka.jpg',
    harukas: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/%E3%81%82%E3%81%B9%E3%81%AE%E3%83%8F%E3%83%AB%E3%82%AB%E3%82%B9.jpg/330px-%E3%81%82%E3%81%B9%E3%81%AE%E3%83%8F%E3%83%AB%E3%82%AB%E3%82%B9.jpg',
    hepfive: 'https://commons.wikimedia.org/wiki/Special:FilePath/Umeda_HEP-Five_Pottwale.jpg?width=640',
    kuromon: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kuromon_Ichiba_Market_at_Lalaport_Kadoma2.jpg?width=640',
    shinsaibashi: 'https://commons.wikimedia.org/wiki/Special:FilePath/Shinsaibashi_Day_view_201406.jpg?width=640',
    hotel: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Livorno_-_Hotel_Palazzo_-_2025-09-29_20-09-38_001.jpg/330px-Livorno_-_Hotel_Palazzo_-_2025-09-29_20-09-38_001.jpg',
    okonomi: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Okonomiyaki_001.jpg/330px-Okonomiyaki_001.jpg',
    takoyaki: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/%E3%82%BD%E3%83%BC%E3%82%B9%E3%81%A8%E3%83%9D%E3%83%B3%E9%85%A2%E3%81%AE%E3%81%9F%E3%81%93%E7%84%BC%E3%81%8D.jpg/330px-%E3%82%BD%E3%83%BC%E3%82%B9%E3%81%A8%E3%83%9D%E3%83%B3%E9%85%A2%E3%81%AE%E3%81%9F%E3%81%93%E7%84%BC%E3%81%8D.jpg',
    meat: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/%22Amai-Yuwaku%22_Special_Loin_Pork_Cutlet1.jpg/330px-%22Amai-Yuwaku%22_Special_Loin_Pork_Cutlet1.jpg',
    yakiniku: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Yakiniku_002.jpg/330px-Yakiniku_002.jpg',
    ramen: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/Shoyu_Ramen%EF%BC%88Tokyo_Ramen%EF%BC%89_-_01.jpg/330px-Shoyu_Ramen%EF%BC%88Tokyo_Ramen%EF%BC%89_-_01.jpg',
    sushi: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Sushi_platter.jpg/330px-Sushi_platter.jpg',
    izakaya: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/KushikatsuDaruma01.jpg/330px-KushikatsuDaruma01.jpg',
    cafe: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Caffe_Latte_at_Pulse_Cafe.jpg/330px-Caffe_Latte_at_Pulse_Cafe.jpg',
  },
  officialFoodSites: {
    'd1-dinner': 'https://ajinoya-okonomiyaki.com/top/',
    'd1-dinner-chibo': 'https://www.chibo.com/',
    'd1-dinner-mizuno': 'https://www.mizuno-osaka.com/',
    'd1-snack': 'https://takoyaki-wanaka.com/',
    'd1-snack-kukuru': 'https://www.shirohato.com/kukuru/',
    'd1-snack-akaoni': 'https://www.doutonbori-akaoni.com/',
    'd2-lunch': 'https://www.gyukatsu-motomura.com/',
    'd2-lunch-daiki': 'https://www.daiki-suisan.co.jp/',
    'd2-lunch-ichiran': 'https://ichiran.com/',
    'd2-dinner-rikimaru': 'https://www.rikimaru-group.com/',
    'd3-shopping': 'https://www.rikuro.co.jp/',
    'd3-shopping-551': 'https://www.551horai.co.jp/',
    'd3-market-marufuku': 'https://www.marufukucoffeeten.com/',
    'nf-dn-fukutaro': 'https://29taro.com/',
    'nf-kn-fukutaro': 'https://29taro.com/',
    'nf-dn-kinryu': 'https://www.kinryuramen.com/',
    'nf-dn-gyukatsu-namba': 'https://www.gyukatsu-motomura.com/',
    'nf-um-motomura': 'https://www.gyukatsu-motomura.com/',
    'nf-dn-daiki': 'https://www.daiki-suisan.co.jp/',
    'nf-sh-daiki': 'https://www.daiki-suisan.co.jp/',
    'nf-dn-sushizanmai': 'https://www.kiyomura.co.jp/',
    'nf-dn-daruma-doton': 'https://www.kushikatu-daruma.com/',
    'nf-kn-daruma': 'https://www.kushikatu-daruma.com/',
    'nf-um-daruma': 'https://www.kushikatu-daruma.com/',
    'nf-dn-marufuku': 'https://www.marufukucoffeeten.com/',
    'nf-sh-fugetsu': 'https://fugetsu.jp/',
    'nf-sh-ichiran': 'https://ichiran.com/',
    'nf-sh-torikizoku': 'https://torikizoku.co.jp/',
    'nf-sh-kogaryu': 'https://www.kougaryu.jp/',
    'nf-sh-streamer': 'https://streamer.coffee/',
    'nf-um-kiji': 'https://www.o-kizi.jp/',
    'nf-um-bluebottle': 'https://store.bluebottlecoffee.jp/',
    'nf-cs-starbucks-osakajo': 'https://www.starbucks.co.jp/',
  },
};

export function resolvePlaceMedia(item = {}) {
  const cp = PLACE_MEDIA_CATALOG.categoryPhotos;
  const id = String(item.id || '');
  const nameText = `${item.name || ''} ${item.area || ''} ${item.mapQuery || ''}`;
  const officialSiteUrl = item.officialSiteUrl || PLACE_MEDIA_CATALOG.officialFoodSites[id] || '';
  if (item.media && item.media.photoUrl) {
    return {
      photoUrl: item.media.photoUrl,
      officialSiteUrl: item.media.officialSiteUrl || officialSiteUrl,
      kindLabel: item.media.kindLabel || item.category || '대표 사진',
    };
  }

  let photoUrl = cp.dotonbori;
  let kindLabel = item.category || '오사카 스팟';
  if (id.startsWith('acc-') || /호텔|숙소|hotel|mimaru|henn na|sotetsu/i.test(nameText)) {
    photoUrl = cp.hotel;
    kindLabel = '숙소 대표';
  } else if (id === 'd1-airport' || id === 'd3-departure' || id === 'ns-ap-skyview' || /공항|airport|kix|인천|출국|입국/i.test(nameText)) {
    photoUrl = cp.airport;
    kindLabel = '공항·터미널';
  } else if (id.includes('airport-move') || id.includes('airport-express') || id.includes('airport-bus') || /난바역|라피트|전철|역|station/i.test(nameText)) {
    photoUrl = cp.train;
    kindLabel = '역·열차';
  } else if (id.includes('castle') || id === 'ns-cs-tenshukaku' || id === 'ns-cs-museum' || /오사카성|천수각|역사박물관/i.test(nameText)) {
    photoUrl = cp.castle;
    kindLabel = '오사카성 명소';
  } else if (id.includes('sky') || id === 'ns-um-sky' || id === 'ns-um-grandfront' || /스카이빌딩|공중정원|우메다/i.test(nameText)) {
    photoUrl = cp.sky;
    kindLabel = '우메다 명소';
  } else if (id.includes('hepfive') || id === 'ns-um-hepfive' || /hep five|관람차/i.test(nameText)) {
    photoUrl = cp.hepfive;
    kindLabel = 'HEP FIVE';
  } else if (/신세카이|츠텐카쿠|tsutenkaku/i.test(nameText)) {
    photoUrl = cp.tsutenkaku;
    kindLabel = '신세카이';
  } else if (/하루카스|harukas|텐시바/i.test(nameText)) {
    photoUrl = cp.harukas;
    kindLabel = '텐노지 명소';
  } else if (/구로몬|kuromon|키즈/i.test(nameText)) {
    photoUrl = cp.kuromon;
    kindLabel = '구로몬 시장';
  } else if (/신사이바시|아메무라|호리에|파르코|포켓몬|병원|클리닉/i.test(nameText)) {
    photoUrl = cp.shinsaibashi;
    kindLabel = '신사이바시';
  } else if (item.foodCategory === 'okonomi' || /오코노미|네기야키|아지노야|치보|미즈노|후쿠타로|후게츠|키지/i.test(nameText)) {
    photoUrl = cp.okonomi;
    kindLabel = '오코노미야키';
  } else if (/타코야키|와나카|쿠쿠루|아카오니|코가류|리쿠로|호라이/i.test(nameText)) {
    photoUrl = cp.takoyaki;
    kindLabel = '오사카 명물';
  } else if (item.foodCategory === 'ramen' || /라멘|츠케멘|우동|이치란|킨류/i.test(nameText)) {
    photoUrl = cp.ramen;
    kindLabel = '라멘·우동';
  } else if (item.foodCategory === 'sushi' || /스시|초밥|다이키|참치|카이센/i.test(nameText)) {
    photoUrl = cp.sushi;
    kindLabel = '스시·해산물';
  } else if (/야키니쿠|와규|yakiniku|잇토|리키마루/i.test(nameText)) {
    photoUrl = cp.yakiniku;
    kindLabel = '와규 야키니쿠';
  } else if (item.foodCategory === 'meat' || /규카츠|돈카츠|비프카츠|버거|모토무라/i.test(nameText)) {
    photoUrl = cp.meat;
    kindLabel = '규카츠·미트';
  } else if (item.foodCategory === 'izakaya' || /쿠시카츠|다루마|이자카야|토리키조쿠/i.test(nameText)) {
    photoUrl = cp.izakaya;
    kindLabel = '꼬치·이자카야';
  } else if (item.foodCategory === 'cafe' || /커피|카페|스타벅스|블루보틀|주스/i.test(nameText)) {
    photoUrl = cp.cafe;
    kindLabel = '카페·디저트';
  }

  return {
    photoUrl,
    officialSiteUrl,
    kindLabel,
  };
}

// 타베로그 백명점 수상 가게 중 OpenStreetMap에서 이름과 역 위치가 모두 일치한 곳 (2026-12-01 대조)
// [권역, id, 이름, 메뉴, 가까운 역, 수상 목록, 위도, 경도, 지도 검색어, 영업시간#휴무요일번호, 휴무 요일]
const AWARD_FOOD_ROWS = [
  ['kuromon-namba', 'nf-kn-tb27040855', '오코노미야키 모미지 · お好み焼きもみじ', 'okonomi', '다니마치9초메', '오코노미야키 2025', 34.66650, 135.51396, 'お好み焼きもみじ 谷町九丁目 大阪', '17:00-25:00#2'],
  ['shinsaibashi-horie', 'nf-sh-tb27001084', '카도야 식당 총본점 · カドヤ食堂 総本店', 'ramen', '니시나가호리', '라멘 OSAKA 2026', 34.67613, 135.48375, 'カドヤ食堂 総本店 西長堀 大阪'],
  ['kuromon-namba', 'nf-kn-tb27125763', '다시토 코무기노 카노세이 · だしと小麦の可能性', 'ramen', '긴테쓰 니혼바시', '라멘 OSAKA 2026', 34.66471, 135.50578, 'だしと小麦の可能性 近鉄日本橋 大阪'],
  ['castle', 'nf-cs-tb27071670', '멘야 하나부사 · 麺屋 はなぶさ', 'ramen', '사카이스지혼마치', '라멘 OSAKA 2026', 34.68386, 135.50956, '麺屋 はなぶさ 堺筋本町 大阪'],
  ['castle', 'nf-cs-tb27092793', '라멘 츠지 · Ramen 辻', 'ramen', '다니마치4초메', '라멘 OSAKA 2026', 34.68283, 135.51590, 'Ramen 辻 谷町四丁目 大阪'],
  ['umeda', 'nf-um-tb27077402', '세카이이치 히마나 라멘야 · 世界一暇なラーメン屋', 'ramen', '와타나베바시', '라멘 OSAKA 2026', 34.69299, 135.49367, '世界一暇なラーメン屋 渡辺橋 大阪'],
  ['kuromon-namba', 'nf-kn-tb27084754', '멘야 조로쿠 난바점 · 麺屋 丈六 なんば店', 'ramen', '난바', '라멘 OSAKA 2026', 34.66375, 135.50487, '麺屋 丈六 なんば店 難波 大阪', '11:30-15:00,18:00-21:00#3'],
  ['umeda', 'nf-um-tb27003383', '소다이쇼 · 総大醤', 'ramen', '덴진바시스지6초메', '라멘 OSAKA 2026', 34.71024, 135.50762, '総大醤 天神橋筋六丁目 大阪'],
  ['umeda', 'nf-um-tb27104891', '무기토 멘스케 · 麦と麺助', 'ramen', '나카쓰', '라멘 OSAKA 2026', 34.71133, 135.49999, '麦と麺助 中津 大阪', '11:00-15:30#2'],
  ['kuromon-namba', 'nf-kn-tb27079226', '유아이테이 · 友愛亭', 'ramen', '에비스초', '라멘 OSAKA 2026', 34.65961, 135.50558, '友愛亭 恵美須町 大阪', '11:00-15:00,17:00-20:30#1'],
  ['umeda', 'nf-um-tb27003232', '라멘 야시치 · らーめん弥七', 'ramen', '나카쓰', '라멘 OSAKA 2026', 34.71129, 135.49970, 'らーめん弥七 中津 大阪', '', '토·일'],
  ['shinsaibashi-horie', 'nf-sh-tb27065090', '라멘 카스미 아와자 본점 · らーめん香澄 阿波座本店', 'ramen', '아와자', '라멘 OSAKA 2026', 34.68497, 135.48936, 'らーめん香澄 阿波座本店 阿波座 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27102601', '다나카노 추카소바 · 田中の中華そば', 'ramen', '혼마치', '라멘 OSAKA 2026', 34.68424, 135.49507, '田中の中華そば 本町 大阪'],
  ['umeda', 'nf-um-tb27124204', '젠 라보라토리 · ZEN LABORATORY', 'ramen', '오사카우메다', '라멘 OSAKA 2026', 34.70754, 135.49761, 'ZEN LABORATORY 大阪梅田 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27042868', '멘야 타쿠 · 麺や拓', 'ramen', '니시나가호리', '라멘 OSAKA 2026', 34.67301, 135.49024, '麺や拓 西長堀 大阪', '11:00-15:00#3'],
  ['umeda', 'nf-um-tb27015342', '우동야 키스케 · うどん屋 きすけ', 'ramen', '나카자키초', '우동 WEST 2024', 34.70927, 135.50149, 'うどん屋 きすけ 中崎町 大阪'],
  ['umeda', 'nf-um-tb27094721', '우동 이자카야 에도보리 · うどん居酒屋 江戸堀', 'ramen', '히고바시', '우동 WEST 2024', 34.68919, 135.49326, 'うどん居酒屋 江戸堀 肥後橋 大阪'],
  ['kuromon-namba', 'nf-kn-tb27002763', '치토세 본점 (니쿠스이) · 千とせ 本店', 'ramen', '난바', '우동 WEST 2024', 34.66408, 135.50398, '千とせ 本店 難波 大阪', '10:30-14:30#2'],
  ['umeda', 'nf-um-tb27066859', '우동 산쿠 · うどん 讃く', 'ramen', '신후쿠시마', '우동 WEST 2024', 34.69457, 135.48702, 'うどん 讃く 新福島 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27000931', '우사미테이 마쓰바야 · うさみ亭マツバヤ', 'ramen', '신사이바시', '우동 WEST 2024', 34.67796, 135.50232, 'うさみ亭マツバヤ 心斎橋 大阪'],
  ['kuromon-namba', 'nf-kn-tb27103359', '키다 타케 우동 · き田たけうどん', 'ramen', '난바', '우동 WEST 2024', 34.66272, 135.50435, 'き田たけうどん 難波 大阪'],
  ['dotonbori-namba', 'nf-dn-tb27024361', '덴마사 우동 · 天政', 'ramen', '오사카난바', '우동 WEST 2024', 34.66645, 135.50198, '天政 大阪難波 大阪', '07:00-24:00'],
  ['umeda', 'nf-um-tb27086760', '오사카 마쓰시타 소바 · 大阪 松下', 'ramen', '나카자키초', '소바 WEST 2025', 34.70908, 135.50172, '大阪 松下 中崎町 大阪', '11:00-20:00#1'],
  ['castle', 'nf-cs-tb27017751', '슈하리 다니마치욘초메점 (소바) · 守破離 谷町四丁目店', 'ramen', '다니마치4초메', '소바 WEST 2025', 34.68224, 135.51456, '守破離 谷町四丁目店 谷町四丁目 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27053444', '소바키리 마사 · 蕎麦切りmasa', 'ramen', '혼마치', '소바 WEST 2025', 34.68449, 135.49425, '蕎麦切りmasa 本町 大阪'],
  ['umeda', 'nf-um-tb27072441', '에페 돈카츠 · epais', 'meat', '기타신치', '돈카츠 2026', 34.69757, 135.49957, 'epais 北新地 大阪'],
  ['umeda', 'nf-um-tb27011398', '스테이크 이구치 · ステーキ いぐち', 'meat', '기타신치', '스테이크·철판 WEST 2025', 34.69721, 135.49736, 'ステーキ いぐち 北新地 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27001808', '지분도키 (스테이크·철판) · 時分時', 'meat', '혼마치', '스테이크·철판 WEST 2025', 34.67938, 135.49834, '時分時 本町 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27094910', '스파이스 카리 테 · スパイスカリーて', 'curry', '신사이바시', '카레 WEST 2026', 34.67796, 135.50250, 'スパイスカリーて 心斎橋 大阪'],
  ['castle', 'nf-cs-tb27095961', '코코페리 카레 · ココペリカレー', 'curry', '오사카텐만구', '카레 WEST 2026', 34.69784, 135.51463, 'ココペリカレー 大阪天満宮 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27066220', '가르 카레 · Ghar', 'curry', '히고바시', '카레 WEST 2026', 34.68723, 135.49545, 'Ghar 肥後橋 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27011492', '카라게키야 카레 · 辛激屋', 'curry', '나가호리바시', '카레 WEST 2026', 34.67590, 135.50448, '辛激屋 長堀橋 大阪', '11:00-17:00#0'],
  ['shinsaibashi-horie', 'nf-sh-tb27012545', '하쿠긴테이 카레 · 白銀亭', 'curry', '히고바시', '카레 WEST 2026', 34.68693, 135.49942, '白銀亭 肥後橋 大阪', '', '일'],
  ['umeda', 'nf-um-tb27017245', '오사마노 스푼 카레 · 王様のスプーン', 'curry', '미나미모리마치', '카레 WEST 2026', 34.69888, 135.50727, '王様のスプーン 南森町 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27004092', '매직 스파이스 나니와점 (수프카레) · マジックスパイス なにわ店', 'curry', 'JR난바', '카레 WEST 2026', 34.66471, 135.49111, 'マジックスパイス なにわ店 ＪＲ難波 大阪'],
  ['castle', 'nf-cs-tb27042046', '안나푸르나 카레 · アンナプルナ', 'curry', '오사카텐만구', '카레 WEST 2026', 34.69995, 135.51284, 'アンナプルナ 大阪天満宮 大阪'],
  ['castle', 'nf-cs-tb27003694', '카시미르 카레 · カシミール', 'curry', '기타하마', '카레 WEST 2026', 34.68949, 135.51001, 'カシミール 北浜 大阪'],
  ['umeda', 'nf-um-tb27129018', '드라마틱 카리 골든 나카자키 · ドラマチックカリー ゴールデン中崎', 'curry', '나카자키초', '카레 WEST 2026', 34.70736, 135.50655, 'ドラマチックカリー ゴールデン中崎 中崎町 大阪'],
  ['kuromon-namba', 'nf-kn-tb27060944', '큐야무테이 카라호리점 (카레) · 旧ヤム邸 空堀店', 'curry', '다니마치6초메', '카레 WEST 2026', 34.67363, 135.51522, '旧ヤム邸 空堀店 谷町六丁目 大阪'],
  ['umeda', 'nf-um-tb27002387', '모리야마야 카레 · もりやま屋', 'curry', '오에바시', '카레 WEST 2026', 34.69610, 135.50296, 'もりやま屋 大江橋 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27007862', '범블비 카레 · バンブルビー', 'curry', '혼마치', '카레 WEST 2026', 34.68277, 135.49408, 'バンブルビー 本町 大阪', '11:00-16:00#0#1'],
  ['umeda', 'nf-um-tb27073991', '큐야무테이 나카노시마 양관 (카레) · 旧ヤム邸 中之島洋館', 'curry', '와타나베바시', '카레 WEST 2026', 34.69327, 135.49278, '旧ヤム邸 中之島洋館 渡辺橋 大阪'],
  ['castle', 'nf-cs-tb27081491', '만넨 카레 · まんねんカレー', 'curry', '다니마치4초메', '카레 WEST 2026', 34.68425, 135.51298, 'まんねんカレー 谷町四丁目 大阪'],
  ['castle', 'nf-cs-tb27000068', '카라이한 카레 · 辛来飯', 'curry', '사카이스지혼마치', '카레 WEST 2026', 34.68447, 135.50839, '辛来飯 堺筋本町 大阪', '09:00-14:30#0'],
  ['umeda', 'nf-um-tb27080580', '사보텐 식당 (카레) · さぼてん食堂', 'curry', '히고바시', '카레 WEST 2026', 34.68946, 135.49399, 'さぼてん食堂 肥後橋 大阪'],
  ['castle', 'nf-cs-tb27106043', '니타카리반차 (카레) · ニタカリバンチャ', 'curry', '덴마바시', '카레 WEST 2026', 34.68639, 135.51326, 'ニタカリバンチャ 天満橋 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27117152', '햣쿤 코신 식당 (카레) · 百薫香辛食堂', 'curry', '혼마치', '카레 WEST 2026', 34.68282, 135.50138, '百薫香辛食堂 本町 大阪', '', '수'],
  ['umeda', 'nf-um-tb27085130', '사체즈 카리 · サッチェズカリー', 'curry', '나카자키초', '카레 WEST 2026', 34.70407, 135.50608, 'サッチェズカリー 中崎町 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27073555', '보타니카리 (카레) · ボタニカリー', 'curry', '혼마치', '카레 WEST 2026', 34.68637, 135.49893, 'ボタニカリー 本町 大阪'],
  ['umeda', 'nf-um-tb27090826', '스미다루마 (이자카야) · 炭達磨', 'izakaya', '나카쓰', '이자카야 WEST 2026', 34.71194, 135.49984, '炭達磨 中津 大阪'],
  ['castle', 'nf-cs-tb27100761', '와피티 (스탠딩 바) · wapiti', 'izakaya', '사카이스지혼마치', '스탠딩 바 2025', 34.68452, 135.50925, 'wapiti 堺筋本町 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27145398', '스탠드 아프로 (스탠딩 바) · STAND AFRO', 'izakaya', '사카이스지혼마치', '스탠딩 바 2025', 34.68429, 135.50636, 'STAND AFRO 堺筋本町 大阪'],
  ['kuromon-namba', 'nf-kn-tb27130878', '다테다치 (스탠딩 바) · ダテダチ', 'izakaya', '긴테쓰 니혼바시', '스탠딩 바 2025', 34.66630, 135.50494, 'ダテダチ 近鉄日本橋 大阪'],
  ['umeda', 'nf-um-tb27004965', '스시 노구치 · 鮨 のぐち', 'sushi', '기타신치', '스시 WEST 2025', 34.69709, 135.49792, '鮨 のぐち 北新地 大阪'],
  ['castle', 'nf-cs-tb27040987', '우나지로 (장어) · うな次郎', 'sushi', '오사카텐만구', '장어 2026', 34.69933, 135.51270, 'うな次郎 大阪天満宮 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27001834', '메이지켄 (오므라이스·양식) · 明治軒', 'curry', '신사이바시', '양식 WEST 2025', 34.67268, 135.50222, '明治軒 心斎橋 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27090972', '사루 식당 혼마치 본점 (양식) · サル食堂 本町本店', 'curry', '혼마치', '양식 WEST 2025', 34.68539, 135.49873, 'サル食堂 本町本店 本町 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27003946', '레스토랑 겐짱 (양식) · れすとらん 源ちゃん', 'curry', '나가호리바시', '양식 WEST 2025', 34.67610, 135.50548, 'れすとらん 源ちゃん 長堀橋 大阪'],
  ['umeda', 'nf-um-tb27127796', '토로미 양식당 · TOROMI洋食堂', 'curry', '나카자키초', '양식 WEST 2025', 34.70768, 135.50387, 'TOROMI洋食堂 中崎町 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27000886', '그릴 바라노키 (양식) · グリルばらの木', 'curry', '신사이바시', '양식 WEST 2025', 34.67207, 135.50265, 'グリルばらの木 心斎橋 大阪'],
  ['umeda', 'nf-um-tb27118018', '양식 이즈미 · 洋食 泉', 'curry', '오에바시', '양식 WEST 2025', 34.69714, 135.50377, '洋食 泉 大江橋 大阪'],
  ['dotonbori-namba', 'nf-dn-tb27001293', '다이코쿠 (일본 가정식) · 大黒', 'curry', '난바', '식당 2026', 34.66820, 135.49985, '大黒 なんば 大阪', '11:30-15:00,17:00-20:00#0#1'],
  ['castle', 'nf-cs-tb27031421', '이치후지 식당 · 一富士食堂', 'curry', '오사카텐만구', '식당 2026', 34.69576, 135.51766, '一富士食堂 大阪天満宮 大阪'],
  ['umeda', 'nf-um-tb27003684', '미와테이 (중식) · みわ亭', 'asian', '후쿠시마', '중식 WEST 2026', 34.70067, 135.48743, 'みわ亭 福島 大阪'],
  ['kuromon-namba', 'nf-kn-tb27065032', '세이란 (중식) · 青藍', 'asian', '마쓰야마치', '중식 WEST 2026', 34.67170, 135.51457, '青藍 松屋町 大阪', '11:00-13:50,17:30-22:00'],
  ['kuromon-namba', 'nf-kn-tb27001443', '산고쿠테이 (중식) · 三国亭', 'asian', '니혼바시', '중식 WEST 2026', 34.66921, 135.50678, '三国亭 日本橋 大阪', '17:00-22:30#3'],
  ['castle', 'nf-cs-tb27002221', '후쿠류엔 (중식) · 福龍園', 'asian', '오사카텐만구', '중식 WEST 2026', 34.69585, 135.51408, '福龍園 大阪天満宮 大阪'],
  ['kuromon-namba', 'nf-kn-tb27001213', '잇포테이 본점 (슈마이) · 一芳亭 本店', 'asian', '난바', '중식 WEST 2026', 34.66238, 135.50373, '一芳亭 本店 難波 大阪', '11:30-20:00#0'],
  ['shinsaibashi-horie', 'nf-sh-tb27099780', '네카모리 (중식) · 熱香森', 'asian', '히고바시', '중식 WEST 2026', 34.68674, 135.49621, '熱香森 肥後橋 大阪'],
  ['umeda', 'nf-um-tb27065615', '젠도 (중식) · 善道', 'asian', '기타신치', '중식 WEST 2026', 34.69650, 135.49709, '善道 北新地 大阪'],
  ['umeda', 'nf-um-tb27095755', '다이아몬드 비리야니 · DIAMOND BIRYANI', 'asian', '나카쓰', '아시안·에스닉 WEST 2026', 34.71104, 135.49359, 'DIAMOND BIRYANI 中津 大阪', '11:00-15:00,17:00-21:30'],
  ['castle', 'nf-cs-tb27043334', '엘머스 그린 카페 · エルマーズグリーンカフェ', 'cafe', '기타하마', '카페 WEST 2025', 34.68907, 135.50683, 'エルマーズグリーンカフェ 北浜 大阪'],
  ['umeda', 'nf-um-tb27088252', '몬디알 카페 328 골드러시 · MONDIAL KAFFEE 328 GOLD RUSH', 'cafe', '신후쿠시마', '카페 WEST 2025', 34.69526, 135.48690, 'MONDIAL KAFFEE 328 GOLD RUSH 新福島 大阪'],
  ['castle', 'nf-cs-tb27000121', '기타하마 레트로 · 北浜レトロ', 'cafe', '기타하마', '카페 WEST 2025', 34.69172, 135.50749, '北浜レトロ 北浜 大阪'],
  ['shinsaibashi-horie', 'nf-sh-tb27116441', '닷 카페 · .cafe', 'cafe', '혼마치', '카페 WEST 2025', 34.68420, 135.49510, '.cafe 本町 大阪', '11:00-19:00'],
  ['umeda', 'nf-um-tb27002171', '런던 티룸 도지마 본점 · ロンドンティールーム 堂島本店', 'cafe', '기타신치', '카페 WEST 2025', 34.69754, 135.49521, 'ロンドンティールーム 堂島本店 北新地 大阪'],
  ['castle', 'nf-cs-tb27049833', '모토 커피 · モトコーヒー', 'cafe', '기타하마', '카페 WEST 2025', 34.69207, 135.50648, 'モトコーヒー 北浜 大阪', '12:00-19:00'],
  ['dotonbori-namba', 'nf-dn-tb27005758', '준킷사 아메리칸 · 純喫茶 アメリカン', 'cafe', '난바', '킷사텐 2026', 34.66840, 135.50306, '純喫茶 アメリカン なんば 大阪'],
  ['castle', 'nf-cs-tb27001820', '제로쿠 혼마치점 (아이스 모나카) · ゼー六 本町店', 'cafe', '사카이스지혼마치', '킷사텐 2026', 34.68334, 135.50928, 'ゼー六 本町店 堺筋本町 大阪'],
  ['umeda', 'nf-um-tb27000271', '빅토리 (킷사텐) · ビクトリー', 'cafe', '히고바시', '킷사텐 2026', 34.68960, 135.49323, 'ビクトリー 肥後橋 大阪'],
  ['umeda', 'nf-um-tb27091193', '가루루 고오리 (빙수) · がるる氷', 'cafe', '나카자키초', '스위츠 WEST 2026', 34.70745, 135.50863, 'がるる氷 中崎町 大阪'],
  ['kuromon-namba', 'nf-kn-tb27004780', '야마구치 과일 (프루트 카페) · 山口果物', 'cafe', '다니마치6초메', '스위츠 WEST 2026', 34.67346, 135.52031, '山口果物 谷町六丁目 大阪'],
  ['umeda', 'nf-um-tb27144659', '파이브란 오사카 커피 베이스 (베이커리) · fiveran osaka Coffee BASE', 'cafe', '오사카', '빵 WEST 2026', 34.70181, 135.49548, 'fiveran osaka Coffee BASE 大阪 大阪'],
];

const AWARD_ZONE_PHOTO_KEYS = {
  'dotonbori-namba': 'dotonbori',
  'shinsaibashi-horie': 'shinsaibashi',
  'kuromon-namba': 'kuromon',
  castle: 'castle',
  umeda: 'sky',
  shinsekai: 'tsutenkaku',
};

const INDEX_TO_KO_WEEKDAY = ['일', '월', '화', '수', '목', '금', '토'];

function formatAwardHolidayNote(closedIndices = [], offDays = '') {
  const trimmedOff = typeof offDays === 'string' ? offDays.trim() : '';
  if (trimmedOff) {
    return trimmedOff.length === 1 ? `${trimmedOff}요일 휴무` : `${trimmedOff} 휴무`;
  }
  if (!Array.isArray(closedIndices) || closedIndices.length === 0) return '';
  const names = closedIndices.map((idx) => INDEX_TO_KO_WEEKDAY[idx]).filter(Boolean);
  if (names.length === 0) return '';
  return names.length === 1 ? `${names[0]}요일 휴무` : `${names.join('·')} 휴무`;
}

function buildAwardFoodItem([zone, id, name, foodCategory, station, award, lat, lng, mapQuery, hours = '', offDays = '']) {
  const [ranges, ...closed] = hours.split('#');
  const spans = ranges ? ranges.split(',').map((r) => r.split('-')) : [];
  const closedDays = closed.filter(Boolean).map(Number);
  const photos = PLACE_MEDIA_CATALOG.categoryPhotos;
  return {
    id,
    name,
    area: `${station} 부근`,
    foodCategory,
    walkHint: `${station}역 부근`,
    signature: `🏆 타베로그 백명점 ${award}`,
    estimatedJpy: 0,
    priceUnknown: true,
    hoursUnknown: spans.length === 0,
    closeTime: spans.length ? spans[spans.length - 1][1] : '',
    holidayNote: formatAwardHolidayNote(closedDays, offDays),
    tip: '가격은 미확인. 영업시간·휴무는 방문 전 지도 앱에서 확인.',
    mapQuery,
    coords: { lat, lng },
    businessHours: spans.length
      ? {
          is24Hours: false,
          isAlwaysOpen: false,
          open: spans[0][0],
          close: spans[spans.length - 1][1],
          breaks: spans.length > 1 ? [{ start: spans[0][1], end: spans[1][0] }] : [],
          closedDays,
        }
      : null,
    media: {
      photoUrl: photos[foodCategory] || photos[AWARD_ZONE_PHOTO_KEYS[zone]],
      kindLabel: photos[foodCategory] ? '메뉴 참고 사진' : '권역 참고 사진',
    },
  };
}

for (const row of AWARD_FOOD_ROWS) {
  RAW_NEARBY_FOOD_POOL[row[0]].push(buildAwardFoodItem(row));
}

export const NEARBY_FOOD_POOL = Object.fromEntries(
  Object.entries(RAW_NEARBY_FOOD_POOL).map(([zone, items]) => [
    zone,
    items.map((item) => ({
      ...item,
      zone,
      durationMin: item.durationMin || DEFAULT_CATEGORY_DURATION[item.foodCategory] || 60,
      coords: item.coords || NEARBY_ITEM_COORDS[item.id] || null,
      businessHours: item.businessHours || (item.hoursUnknown ? null : buildFoodBusinessHours(item)),
      media: resolvePlaceMedia(item),
    })),
  ]),
);

// 숙소·병원·역 주변 추가 맛집 (© OpenStreetMap contributors, ODbL · 수상 표시는 타베로그 백명점 · 2026-12-01 수집)
// 권역번호|메뉴|위도|경도|원문 이름|한글 음역|종류|가까운 역|역 원문|영업시간|수상|표시(d 같은 이름 있음, a 역 좌표로 대신함)
const EXTRA_FOOD_ZONES = ['shinsaibashi-horie', 'dotonbori-namba', 'kuromon-namba', 'castle', 'umeda', 'shinsekai'];
const EXTRA_FOOD_ROWS = `4|okonomi|10723|10562|どんたく|돈타쿠|오코노미야키|나카자키초|中崎町||오코노미야키 2025|a|dontaku
2|okonomi|6691|10570|粉もん處 光圀 裏なんば店||오코노미야키|닛폰바시|近鉄日本橋||오코노미야키 2025|a|mon nanba 코나몬미츠쿠니우라난바텐 konamonmitsukuniurananbaten
4|okonomi|10341|9759|お好み焼 きじ 本店|오코노미야키 키지 본점|오코노미야키|우메다|梅田||오코노미야키 2025|a|o mi kiji 오코노미쇼키지혼텐 okonomishoukijihonten okonomishokijihonten
4|okonomi|10221|9557|お好み焼 きじ 梅田スカイビル店|오코노미야키 키지 우메다스카이비루점|오코노미야키|오사카|大阪||오코노미야키 2025|a|o mi kiji sukaibiru 오코노미쇼키지우메다스카이비루텐 okonomishoukijiumedasukaibiruten okonomishokijiumedasukaibiruten
5|okonomi|4761|10466|お好み焼き ちとせ|오코노미야키 치토세|오코노미야키|도부쓰엔마에|動物園前||오코노미야키 2025||okonomiyaki chitose o mi ki chitose
1|okonomi|6808|10103|味乃家 本店|아지노야|오코노미야키|난바|なんば||오코노미야키 2025||아지카혼텐 ajikahonten
5|okonomi|4249|11199|お好み焼き はやし|오코노미야키 하야시|오코노미야키|아베노|阿倍野||오코노미야키 2025|a|o mi ki hayashi okonomiyakihayashi
5|okonomi|4777|12332|たぴおか食堂|타피오카식당|오코노미야키|데라다초|寺田町||오코노미야키 2025|a|tapioka 타피오카쇼쿠도우 tapiokashokudou tapiokashokudo
0|okonomi|7549|9447|お好み たまちゃん viva||오코노미야키|니시오하시|西大橋||오코노미야키 2025|a|o mi tamachan viva 오코노미타마찬viva okonomitamachanviva
1|okonomi|6633|9760|お好み焼だん|오코노미야키단|오코노미야키|난바|なんば||오코노미야키 2025|a|o mi dan 오코노미쇼단 okonomishoudan okonomishodan
4|okonomi|9839|9727|尾道 むらかみ||오코노미야키|기타신치|北新地||오코노미야키 2025|a|murakami 오노미치무라카미 onomichimurakami
2|ramen|7590|11710|麺ファクトリー ジョーズ||라멘|다니마치로쿠초메|谷町六丁目||라멘 OSAKA 2026|a|fakutori jozu 멘파쿠토리조즈 menfakutorijozu
4|ramen|10221|9557|銀座 篝 ルクア大阪店||라멘|오사카|大阪||라멘 OSAKA 2026|a|rukua 긴자카가리루쿠아오오사카텐 ginzakagarirukuaoosakaten ginzakagarirukuaosakaten
2|ramen|6672|10615|麺のようじ||라멘|닛폰바시|日本橋||라멘 OSAKA 2026|a|noyouji 멘노요지 mennoyouji mennoyoji
2|ramen|6366|10178|NEXT□||라멘|난바|難波||라멘 OSAKA 2026|a
5|ramen|5506|10157|無鉄砲 大阪店|무텟포 오사카점|라멘|이마미야에비스|今宮戎||라멘 OSAKA 2026|a|무텟포오오사카텐 muteppouoosakaten muteppoosakaten
4|ramen|10059|9982|大阪麺哲|오사카멘테츠|라멘|히가시우메다|東梅田||라멘 OSAKA 2026|a|오오사카멘아키라 oosakamenakira osakamenakira
1|ramen|6718|9778|なにわ 麺次郎|나니와 멘지로|라멘|난바|大阪難波||라멘 OSAKA 2026|a|naniwa 나니와멘지로우 naniwamenjirou naniwamenjiro
0|ramen|8354|10067|中華蕎麦 葛||라멘|혼마치|本町||라멘 OSAKA 2026|a|추카소바카즈라 chuukasobakazura chukasobakazura
0|ramen|7404|9675|麺匠至誠||라멘|요쓰바시|四ツ橋||라멘 OSAKA 2026|a|멘타쿠미시세이 mentakumishisei
0|ramen|7404|9675|Ramen KURUMU||라멘|요쓰바시|四ツ橋||라멘 OSAKA 2026|a|라멘 쿠루무
4|ramen|10542|9837|京都 麺屋たけ井 阪急梅田店||라멘|우메다|大阪梅田||라멘 OSAKA 2026|a|take 쿄토멘야타케이한큐메다텐 kyoutomenyatakeihankyuuumedaten kyotomenyatakeihankyuumedaten
0|ramen|8262|10646|らーめん久遠||라멘|사카이스지혼마치|堺筋本町||라멘 OSAKA 2026|a|ramen 라멘쿠온 ramenkuon
4|ramen|10542|9837|なにわ麺次郎 然||라멘|우메다|大阪梅田||라멘 OSAKA 2026|a|naniwa 나니와멘지로시카 naniwamenjiroushika naniwamenjiroshika
0|ramen|7549|9447|いかれたヌードル フィッシュトンズ|이카레타누도루 핏슈톤즈|라멘|니시오하시|西大橋||라멘 OSAKA 2026|a|ikaretanudoru fisshutonzu
3|ramen|7693|12104|中華そば うえまち|추카소바 우에마치|라멘|다니마치로쿠초메|谷町六丁目||라멘 OSAKA 2026||soba uemachi chuukasobauemachi chukasobauemachi
0|ramen|8262|10646|うどんdining KONA×MIZU×SHIO|우돈dining KONA×MIZU×SHIO|우동|사카이스지혼마치|堺筋本町||우동 WEST 2024|a|udondining kona mizu shio
5|ramen|5624|9787|手作りうどん 天粉盛||우동|다이코쿠초|大国町||우동 WEST 2024|a|riudon 테즈쿠리우돈텐코사카리 tezukuriudontenkosakari
0|ramen|7549|9447|山斗||우동|니시오하시|西大橋||우동 WEST 2024|a|야마토 yamato
0|ramen|8354|10067|Udon Kyutaro||우동|혼마치|本町||우동 WEST 2024|a|우동 큐타로
2|ramen|7590|11710|饂飩とお酒 からほり きぬ川||우동|다니마치로쿠초메|谷町六丁目||우동 WEST 2024|a|too karahori kinu 우돈토오사케카라호리키누가와 udontoosakekarahorikinugawa udontosakekarahorikinugawa
4|ramen|10341|9759|梅田 釜たけうどん||우동|우메다|梅田||우동 WEST 2024|a|takeudon 우메다카마타케우돈 umedakamatakeudon
0|ramen|8262|10646|本町製麺所 本店|혼마치 세멘조 본점|우동|사카이스지혼마치|堺筋本町||우동 WEST 2024|a|혼초세이멘쇼혼텐 honchouseimenshohonten honchoseimenshohonten
3|ramen|7794|13556|うどん居酒屋 麦笑||우동|모리노미야|森ノ宮||우동 WEST 2024||udon 우돈이자카야무기에미 udonizakayamugiemi
3|ramen|8236|11732|やたがらす UDON|야타가라스 UDON|우동|다니마치욘초메|谷町四丁目||우동 WEST 2024|a|yatagarasu udon yatagarasudon
4|ramen|10341|9759|きしめん あまの|키시멘 아마노|우동|우메다|梅田||우동 WEST 2024|a|kishimen amano
4|ramen|10059|9982|うどん棒 大阪本店||우동|히가시우메다|東梅田||우동 WEST 2024|a|udon 우돈보오오사카혼텐 udonbouoosakahonten udonboosakahonten
3|ramen|8236|11732|Udama 谷町base|Udama 다니마치base|우동|다니마치욘초메|谷町四丁目||우동 WEST 2024|a|Udama타니마치base udamatanimachibase
4|ramen|10542|9837|うどん 兎麦 阪急三番街店||우동|우메다|大阪梅田||우동 WEST 2024|a|udon 우돈우사기무기한큐산반가이텐 udonusagimugihankyuusanbangaiten udonusagimugihankyusanbangaiten
0|ramen|8354|10067|讃岐立食いうどん きりん屋 本町本店||우동|혼마치|本町||우동 WEST 2024|a|iudon kirin 사누키타치구이우돈키린야혼마치혼텐 sanukitachiguiudonkirinyahonmachihonten
4|ramen|10059|9982|踊るうどん 梅田店||우동|히가시우메다|東梅田||우동 WEST 2024|a|ruudon 오도루돈우메다텐 odoruudonumedaten odorudonumedaten
5|ramen|4777|12332|極楽うどん Ah-麺||우동|데라다초|寺田町||우동 WEST 2024|a|udon ah 고쿠라쿠돈Ah-멘 gokurakuudonah men gokurakudonah men
2|ramen|7590|11710|そば切り 岳空||소바|다니마치로쿠초메|谷町六丁目||소바 WEST 2025|a|soba ri 소바키리타케소라 sobakiritakesora
4|ramen|9839|9727|ろあん 大阪堂島店||소바|기타신치|北新地||소바 WEST 2025|a|roan 로안오오사카도지마텐 roanoosakadoujimaten roanosakadojimaten
4|ramen|9839|9727|そば処 とき||소바|기타신치|北新地||소바 WEST 2025|a|soba toki 소바쇼토키 sobashotoki
2|ramen|7590|11710|そば切り文目堂||소바|다니마치로쿠초메|谷町六丁目||소바 WEST 2025|a|soba ri 소바키리아야메도우 sobakiriayamedou sobakiriayamedo
0|ramen|8262|10646|独活庵||소바|사카이스지혼마치|堺筋本町||소바 WEST 2025|a|우도안 udoan
4|meat|10059|9982|涿屋||돈카츠|히가시우메다|東梅田||돈카츠 2026|a
0|meat|7535|9920|とんかつ 康四郎||돈카츠|신사이바시|心斎橋||돈카츠 2026|a|tonkatsu 톤카츠칸시로우 tonkatsukanshirou tonkatsukanshiro
3|meat|8236|11732|ニューベイブ|뉴베이부|돈카츠|다니마치욘초메|谷町四丁目||돈카츠 2026|a|nyubeibu
0|meat|7532|10630|深夜焼肉 じる||야키니쿠|나가호리바시|長堀橋||야키니쿠 WEST 2026|a|jiru 신야야키니쿠지루 shinyayakinikujiru
0|meat|7532|10630|焼肉ホルモン 万千||야키니쿠|나가호리바시|長堀橋||야키니쿠 WEST 2026|a|horumon 야키니쿠호루몬만센 yakinikuhorumonmansen
0|meat|7549|9447|半蔵||야키니쿠|니시오하시|西大橋||야키니쿠 WEST 2026|a|한조우 hanzou hanzo
4|meat|9433|9976|北新地焼肉 きらく|기타신치야키니쿠 키라쿠|야키니쿠|오에바시|大江橋||야키니쿠 WEST 2026|a|kiraku 키타신치야키니쿠키라쿠 kitashinchiyakinikukiraku
4|meat|9433|9976|飛牛||야키니쿠|오에바시|大江橋||야키니쿠 WEST 2026|a|히우시 hiushi
0|meat|7404|9675|배고파||야키니쿠|요쓰바시|四ツ橋||야키니쿠 WEST 2026|a
2|meat|6366|10178|多平||야키니쿠|난바|難波||야키니쿠 WEST 2026|a|타헤이 tahei
4|meat|9433|9976|さつま|사츠마|야키니쿠|오에바시|大江橋||야키니쿠 WEST 2026|a|satsuma
4|meat|9433|9976|南さつま||야키니쿠|오에바시|大江橋||야키니쿠 WEST 2026|a|satsuma 미나미사츠마 minamisatsuma
4|meat|10723|10562|焼肉たまき|야키니쿠타마키|야키니쿠|나카자키초|中崎町||야키니쿠 WEST 2026|a|tamaki yakinikutamaki
4|meat|9839|9727|北新地やまがた屋|기타신치야마가타야|야키니쿠|기타신치|北新地||야키니쿠 WEST 2026|a|yamagata 키타신치야마가타야 kitashinchiyamagataya
4|meat|9433|9976|焼肉 フトロ|야키니쿠 후토로|야키니쿠|오에바시|大江橋||야키니쿠 WEST 2026|a|futoro yakinikufutoro
1|meat|6649|9533|ソウル|소우루|야키니쿠|JR난바|JR難波||야키니쿠 WEST 2026|a|souru 소루 soru
1|meat|6633|9760|肉匠なか田 本店||야키니쿠|난바|なんば||야키니쿠 WEST 2026|a|naka 니쿠타쿠미나카타혼텐 nikutakuminakatahonten
4|meat|9433|9976|奈良きみや 別邸 柘榴||야키니쿠|오에바시|大江橋||야키니쿠 WEST 2026|a|kimiya 나라키미야벳테이자쿠로 narakimiyabetteizakuro
4|meat|9839|9727|和牛 まつした 上通り店||야키니쿠|기타신치|北新地||야키니쿠 WEST 2026|a|matsushita ri 와규마츠시타우에도오리텐 wagyuumatsushitauedooriten wagyumatsushitauedoriten
1|meat|6633|9760|きたん 韻||야키니쿠|난바|なんば||야키니쿠 WEST 2026|a|kitan 키탄인 kitanin
0|meat|7532|10630|京洛焼肉 ぽめ||야키니쿠|나가호리바시|長堀橋||야키니쿠 WEST 2026|a|pome 쿄라쿠야키니쿠포메 kyourakuyakinikupome kyorakuyakinikupome
0|meat|7549|9447|焼肉ぽむる|야키니쿠포무루|야키니쿠|니시오하시|西大橋||야키니쿠 WEST 2026|a|pomuru yakinikupomuru
4|meat|9839|9727|大番||야키니쿠|기타신치|北新地||야키니쿠 WEST 2026|a|오오반 ooban oban
4|meat|9433|9976|パイナップル|파이낫푸루|스테이크·철판|오에바시|大江橋||스테이크·철판 WEST 2025|a|painappuru
4|meat|10542|9837|カルネジーオ ウエスト|카루네지오 우에스토|스테이크·철판|우메다|大阪梅田||스테이크·철판 WEST 2025|a|karunejio uesuto 카루네지오에스토 karunejioesuto
2|meat|6366|10178|源兵衛 なんば店||스테이크·철판|난바|難波||스테이크·철판 WEST 2025|a|nanba 미나모토효에난바텐 minamotohyouenanbaten minamotohyoenanbaten
4|meat|9433|9976|黒毛和牛 ステーキハウス もり川||스테이크·철판|오에바시|大江橋||스테이크·철판 WEST 2025|a|sutekihausu mori 쿠로게와규스테키하우스모리카와 kurogewagyuusutekihausumorikawa kurogewagyusutekihausumorikawa
4|meat|9839|9727|ステーキ・つじ|스테키・츠지|스테이크·철판|기타신치|北新地||스테이크·철판 WEST 2025|a|suteki tsuji
4|meat|9948|9565|ロウリーズ・ザ・プライムリブ 大阪|로우리즈・자・푸라이무리부 오사카|스테이크·철판|니시우메다|西梅田||스테이크·철판 WEST 2025|a|rourizu za puraimuribu 로리즈・자・푸라이무리부오오사카 rourizu za puraimuribuoosaka rorizu za puraimuribuosaka
4|meat|9839|9727|北新地 福多亭 The Ukai||스테이크·철판|기타신치|北新地||스테이크·철판 WEST 2025|a|키타신치후쿠타친TheUkai kitashinchifukutachintheukai
4|meat|9839|9727|tanpopo 北新地本店|tanpopo 기타신치본점|스테이크·철판|기타신치|北新地||스테이크·철판 WEST 2025|a|tanpopo키타신치혼텐 tanpopokitashinchihonten
4|meat|10542|9837|CarneSio 158||스테이크·철판|우메다|大阪梅田||스테이크·철판 WEST 2025|a
4|meat|10059|9982|大阪鉄板焼き 神戸牛 TATARA||스테이크·철판|히가시우메다|東梅田||스테이크·철판 WEST 2025|a|오오사카텟판야키코베우시TATARA oosakateppanyakikoubeushitatara osakateppanyakikobeushitatara
4|meat|9380|9444|蔵 鉄板焼＆寿司||스테이크·철판|와타나베바시|渡辺橋||스테이크·철판 WEST 2025|a|쿠라텟판야키&스시 kurateppanyaki sushi
4|meat|10221|9557|ウルフギャング・ステーキハウス 大阪店|우루후갼구・스테키하우스 오사카점|스테이크·철판|오사카|大阪||스테이크·철판 WEST 2025|a|urufugyangu sutekihausu 우루후갼구・스테키하우스오오사카텐 urufugyangu sutekihausuoosakaten urufugyangu sutekihausuosakaten
0|meat|7404|9675|鉄板焼き Oribe|텟판야키키 Oribe|스테이크·철판|요쓰바시|四ツ橋||스테이크·철판 WEST 2025|a|텟판야키Oribe teppanyakioribe
4|meat|9839|9727|窯焼きステーキ 福田||스테이크·철판|기타신치|北新地||스테이크·철판 WEST 2025|a|kisuteki 카마야키스테키후쿠다 kamayakisutekifukuda
4|meat|9839|9727|ボビノ|보비노|스테이크·철판|기타신치|北新地||스테이크·철판 WEST 2025|a|bobino
0|curry|7532|10630|コイチカレー|코이치카레|카레|나가호리바시|長堀橋||카레 WEST 2026|a|koichikare
3|curry|8236|11732|ダール|다루|카레|다니마치욘초메|谷町四丁目||카레 WEST 2026|a|daru
0|curry|8262|10646|コロンビアエイト 堺筋本町店||카레|사카이스지혼마치|堺筋本町||카레 WEST 2026|a|koronbiaeito 코론비아에이토사카이스지혼초텐 koronbiaeitosakaisujihonchouten koronbiaeitosakaisujihonchoten
3|curry|8236|11732|スパイスカリー バビルの塔||카레|다니마치욘초메|谷町四丁目||카레 WEST 2026|a|supaisukari babiruno 스파이스카리바비루노토우 supaisukaribabirunotou supaisukaribabirunoto
4|curry|9839|9727|シナジー|시나지|카레|기타신치|北新地||카레 WEST 2026|a|shinaji
0|curry|7549|9447|らくしゅみ|라쿠슈미|카레|니시오하시|西大橋||카레 WEST 2026|a|rakushumi
4|curry|10341|9759|curry restaurant BRUNO HEP NAVIO店|curry restaurant BRUNO HEP NAVIO점|카레|우메다|梅田||카레 WEST 2026|a|curryrestaurantbrunohepnavioten 카레 레스토랑
4|curry|10341|9759|カレーショップMASARA|카레숏푸MASARA|카레|우메다|梅田||카레 WEST 2026|a|kareshoppumasara
4|curry|10542|9837|BOTANI：CURRY 梅田店|BOTANI:CURRY 우메다점|카레|우메다|大阪梅田||카레 WEST 2026|a|BOTANI:CURRY우메다텐 botani curryumedaten
0|curry|7549|9447|ヨバレヤ|요바레야|카레|니시오하시|西大橋||카레 WEST 2026|a|yobareya
0|curry|7549|9447|ラヴィリンス|라비린스|카레|니시오하시|西大橋||카레 WEST 2026|a|ravirinsu
2|curry|7542|11222|創作カレー ツキノワ|창작카레 츠키노와|카레|마쓰야마치|松屋町||카레 WEST 2026|a|kare tsukinowa 소사쿠카레츠키노와 sousakukaretsukinowa sosakukaretsukinowa
2|curry|7542|11222|和レー屋 南船場ゴヤクラ||카레|마쓰야마치|松屋町||카레 WEST 2026|a|re goyakura 카즈레야미나미센바고야쿠라 kazureyaminamisenbagoyakura
0|curry|7549|9447|ボナボナ|보나보나|카레|니시오하시|西大橋||카레 WEST 2026|a|bonabona
4|curry|9839|9727|渡邊カリー 梅田本店||카레|기타신치|北新地||카레 WEST 2026|a|kari 와타나베카리우메다혼텐 watanabekariumedahonten
4|curry|10341|9759|カンテグランデカレー サン広場店||카레|우메다|梅田||카레 WEST 2026|a|kantegurandekare san 칸테구란데카레산히로바텐 kantegurandekaresanhirobaten
0|curry|7571|8691|札幌スープカレーJACK 新町店||카레|니시나가호리|西長堀||카레 WEST 2026|a|supukarejack 삿포로스푸카레JACK신마치텐 sapporosupukarejackshinmachiten
0|curry|7532|10630|橋本屋||카레|나가호리바시|長堀橋||카레 WEST 2026|a|하시모토야 hashimotoya
0|curry|8262|10646|ハロガロ|하로가로|카레|사카이스지혼마치|堺筋本町||카레 WEST 2026|a|harogaro
0|curry|7532|10630|ボタ|보타|카레|나가호리바시|長堀橋||카레 WEST 2026|a|bota
0|curry|8354|10067|レベルカレー|레베루카레|카레|혼마치|本町||카레 WEST 2026|a|reberukare
0|curry|8354|10067|カレー専門店 白銀亭 イトゥビル店||카레|혼마치|本町||카레 WEST 2026|a|kare itoubiru 카레센몬텐하쿠긴테이이투비루텐 karesenmontenhakuginteiitoubiruten karesenmontenhakuginteiitobiruten
4|curry|10221|9557|旧ヤム鐵道||카레|오사카|大阪||카레 WEST 2026|a|yamu 큐야무테츠도우 kyuuyamutetsudou kyuyamutetsudo
5|curry|5560|10566|カレーや マドラス|카레야 마도라스|카레|에비스초|恵美須町||카레 WEST 2026|a|kareya madorasu
2|curry|7542|11222|定食堂 金剛石||카레|마쓰야마치|松屋町||카레 WEST 2026|a|테이쇼쿠도콘고세키 teishokudoukongouseki teishokudokongoseki
0|curry|7535|9920|渡邊カリー 心斎橋店||카레|신사이바시|心斎橋||카레 WEST 2026|a|kari 와타나베카리신사이바시텐 watanabekarishinsaibashiten
0|curry|7549|9447|カレー コンドル|카레 콘도루|카레|니시오하시|西大橋||카레 WEST 2026|a|kare kondoru
4|izakaya|9433|9976|酒肆 門||이자카야|오에바시|大江橋||이자카야 WEST 2026|a|사케몬 sakemon
4|izakaya|9433|9976|びんびや|빈비야|이자카야|오에바시|大江橋||이자카야 WEST 2026|a|binbiya
4|izakaya|9839|9727|馳走や純平||이자카야|기타신치|北新地||이자카야 WEST 2026|a|치소야준타이라 chisouyajuntaira chisoyajuntaira
2|izakaya|6691|10570|酒肴哲||이자카야|닛폰바시|近鉄日本橋||이자카야 WEST 2026|a|사케사카나아키라 sakesakanaakira
4|izakaya|9380|9444|野口次郎||이자카야|와타나베바시|渡辺橋||이자카야 WEST 2026|a|노구치지로우 noguchijirou noguchijiro
4|izakaya|9433|9976|居酒屋 浜村||이자카야|오에바시|大江橋||이자카야 WEST 2026|a|이자카야하마무라 izakayahamamura
0|izakaya|8354|10067|立ち飲みベーカリー うらパネ||스탠딩 바|혼마치|本町||스탠딩 바 2025|a|chi mibekari urapane 타치노미베카리우라파네 tachinomibekariurapane
4|izakaya|9948|9565|大旦那 KITTE大阪店||스탠딩 바|니시우메다|西梅田||스탠딩 바 2025|a|다이단나KITTE오오사카텐 daidannakitteoosakaten daidannakitteosakaten
4|izakaya|10341|9759|立呑や しらいし||스탠딩 바|우메다|梅田||스탠딩 바 2025|a|ya shiraishi 타츠야시라이시 tatsuyashiraishi
2|izakaya|6691|10570|高田揚揚||스탠딩 바|닛폰바시|近鉄日本橋||스탠딩 바 2025|a|타카다요요우 takadayouyou takadayoyo
1|izakaya|6633|9760|葉花||스탠딩 바|난바|なんば||스탠딩 바 2025|a|하하나 hahana
0|izakaya|8354|10067|KURODARUMA||스탠딩 바|혼마치|本町||스탠딩 바 2025|a|쿠로다루마
4|izakaya|9839|9727|幸せ立ち呑み 夢ごりら||스탠딩 바|기타신치|北新地||스탠딩 바 2025|a|se chi mi gorira 시아와세타치노미유메고리라 shiawasetachinomiyumegorira
4|izakaya|10542|9837|肉料理PINE||스탠딩 바|우메다|大阪梅田||스탠딩 바 2025|a|니쿠료리PINE nikuryouripine nikuryoripine
2|izakaya|6366|10178|丑寅||스탠딩 바|난바|難波||스탠딩 바 2025|a|우시토라 ushitora
1|izakaya|6633|9760|ハードロマンチッカー|하도로만칫카|스탠딩 바|난바|なんば||스탠딩 바 2025|a|hadoromanchikka
2|izakaya|6366|10178|スタンド ツマミグイ|스탄도 츠마미구이|스탠딩 바|난바|難波||스탠딩 바 2025|a|sutando tsumamigui
2|izakaya|6366|10178|立ち飲み テッケン||스탠딩 바|난바|難波||스탠딩 바 2025|a|chi mi tekken 타치노미텟켄 tachinomitekken
2|izakaya|6366|10178|ああああ|아아아아|스탠딩 바|난바|難波||스탠딩 바 2025|a|aaaa
0|izakaya|7532|10630|sake stand ぽん酒マニア||스탠딩 바|나가호리바시|長堀橋||스탠딩 바 2025|a|sake stand pon mania sakestand폰사케마니아 sakestandponsakemania
5|izakaya|4777|12332|まぐろ問屋||스탠딩 바|데라다초|寺田町||스탠딩 바 2025|a|maguro 마구로톤야 magurotonya
2|izakaya|6691|10570|アンケラソ|안케라소|스탠딩 바|닛폰바시|近鉄日本橋||스탠딩 바 2025|a|ankeraso
4|izakaya|10059|9982|スタンド タイガーリリー|스탄도 타이가리리|스탠딩 바|히가시우메다|東梅田||스탠딩 바 2025|a|sutando taigariri
2|izakaya|6366|10178|Oisi stand||스탠딩 바|난바|難波||스탠딩 바 2025|a|오이시
2|izakaya|6672|10615|utage dotonbori||스탠딩 바|닛폰바시|日本橋||스탠딩 바 2025|a|우타게 도톤보리
2|izakaya|6433|10396|魚屋ひでぞう 立ち呑み店||스탠딩 바|난바|難波||스탠딩 바 2025||hidezou chi mi 사카나야히데조타치노미텐 sakanayahidezoutachinomiten sakanayahidezotachinomiten
4|izakaya|10059|9982|立ち飲み居酒屋LIBERTY||스탠딩 바|히가시우메다|東梅田||스탠딩 바 2025|a|타치노미이자카야LIBERTY tachinomiizakayaliberty
2|izakaya|6691|10570|スタンド あいだ|스탄도 아이다|스탠딩 바|닛폰바시|近鉄日本橋||스탠딩 바 2025|a|sutando aida
0|izakaya|8262|10646|立呑酒場かけだし||스탠딩 바|사카이스지혼마치|堺筋本町||스탠딩 바 2025|a|kakedashi 타츠사카바카케다시 tatsusakabakakedashi
2|izakaya|6672|10615|ホルモン・ジビエ 明星||스탠딩 바|닛폰바시|日本橋||스탠딩 바 2025|a|horumon jibie 호루몬・지비에묘조우 horumon jibiemyoujou horumon jibiemyojo
4|izakaya|9839|9727|焼鳥 市松||야키토리|기타신치|北新地||야키토리 WEST 2026|a|야키토리이치마츠 yakitoriichimatsu
0|izakaya|8354|10067|炭火やきとり 森田||야키토리|혼마치|本町||야키토리 WEST 2026|a|yakitori 스미비야키토리모리타 sumibiyakitorimorita
4|izakaya|9839|9727|やきとり松里||야키토리|기타신치|北新地||야키토리 WEST 2026|a|yakitori 야키토리마츠자토 yakitorimatsuzato
0|izakaya|7535|9920|炭火焼鳥きびたき|스미비야키토리키비타키|야키토리|신사이바시|心斎橋||야키토리 WEST 2026|a|kibitaki sumibiyakitorikibitaki
4|izakaya|9433|9976|老松みやもと||야키토리|오에바시|大江橋||야키토리 WEST 2026|a|miyamoto 로마츠미야모토 roumatsumiyamoto romatsumiyamoto
4|izakaya|10723|10562|吾一||야키토리|나카자키초|中崎町||야키토리 WEST 2026|a|와레이치 wareichi
4|izakaya|10221|9557|象 SUGATA||야키토리|오사카|大阪||야키토리 WEST 2026|a|zousugata zosugata 스가타
4|izakaya|9433|9976|吾一 西天満店||야키토리|오에바시|大江橋||야키토리 WEST 2026|a|와레이치니시텐마텐 wareichinishitenmaten
4|izakaya|9839|9727|鳥旨 しだれ||야키토리|기타신치|北新地||야키토리 WEST 2026|a|shidare 토리무네시다레 torimuneshidare
0|izakaya|7404|9675|両忘||야키토리|요쓰바시|四ツ橋||야키토리 WEST 2026|a|료우 ryou ryo
4|izakaya|9839|9727|焼鳥YAMATO|야키토리YAMATO|야키토리|기타신치|北新地||야키토리 WEST 2026|a|yakitoriyamato
0|izakaya|8262|10646|炭火焼鳥 いこか|스미비야키토리 이코카|야키토리|사카이스지혼마치|堺筋本町||야키토리 WEST 2026|a|ikoka sumibiyakitoriikoka
0|izakaya|7535|9920|焼鳥 サイヒ|야키토리 사이히|야키토리|신사이바시|心斎橋||야키토리 WEST 2026|a|saihi yakitorisaihi
4|izakaya|10059|9982|心伯||야키토리|히가시우메다|東梅田||야키토리 WEST 2026|a|코코로하쿠 kokorohaku
2|izakaya|6672|10615|鳥一||닭 요리|닛폰바시|日本橋||닭 요리 2025|a|토리이치 toriichi
4|izakaya|9839|9727|とり焼き さじ||닭 요리|기타신치|北新地||닭 요리 2025|a|tori ki saji 토리야키사지 toriyakisaji
4|izakaya|9839|9727|市岡45||닭 요리|기타신치|北新地||닭 요리 2025|a|이치오카45 ichioka45
5|izakaya|4734|11524|にんにく鶏焼肉サン||닭 요리|텐노지|天王寺||닭 요리 2025|a|ninniku san 닌니쿠니와토리야키니쿠산 ninnikuniwatoriyakinikusan
3|izakaya|8236|11732|咲鶏や||닭 요리|다니마치욘초메|谷町四丁目||닭 요리 2025|a|사키니와토리야 sakiniwatoriya
4|izakaya|10059|9982|炭火焼き鳥 鴨尽 お初天神店||닭 요리|히가시우메다|東梅田||닭 요리 2025|a|스미비야키토리카모오하츠텐진텐 sumibiyakitorikamoohatsutenjinten sumibiyakitorikamohatsutenjinten
4|sushi|9839|9727|鮨 村上二郎||스시|기타신치|北新地||스시 WEST 2025|a|스시무라카미지로우 sushimurakamijirou sushimurakamijiro
4|sushi|9839|9727|鮨 実紀||스시|기타신치|北新地||스시 WEST 2025|a|스시미키 sushimiki
2|sushi|7590|11710|鮨 三心||스시|다니마치로쿠초메|谷町六丁目||스시 WEST 2025|a|스시산코코로 sushisankokoro
4|sushi|9839|9727|鮨処 多田||스시|기타신치|北新地||스시 WEST 2025|a|스시쇼타다 sushishotada
1|sushi|6718|9778|墨や||스시|난바|大阪難波||스시 WEST 2025|a|스미야 sumiya
4|sushi|9433|9976|寿し おおはた|스시 오오하타|스시|오에바시|大江橋||스시 WEST 2025|a|shi oohata sushioohata sushiohata
4|sushi|9839|9727|寿司 赤酢||스시|기타신치|北新地||스시 WEST 2025|a|스시아카스 sushiakasu
0|sushi|7532|10630|鮨 Shizuku|스시 Shizuku|스시|나가호리바시|長堀橋||스시 WEST 2025|a|sushishizuku
4|sushi|9433|9976|寿司 うち田||스시|오에바시|大江橋||스시 WEST 2025|a|uchi 스시우치타 sushiuchita
0|sushi|7535|9920|尽誠||스시|신사이바시|心斎橋||스시 WEST 2025|a|마코토 makoto
4|sushi|9433|9976|鮨shizuku 西天満||스시|오에바시|大江橋||스시 WEST 2025|a|스시shizuku니시텐마 sushishizukunishitenma
0|sushi|8354|10067|鮨 たく未||스시|혼마치|本町||스시 WEST 2025|a|taku 스시타쿠미 sushitakumi
4|sushi|9433|9976|黒杉||스시|오에바시|大江橋||스시 WEST 2025|a|쿠로스기 kurosugi
4|sushi|9839|9727|天麩羅 ひらいし||텐푸라|기타신치|北新地||텐푸라 2025|a|hiraishi 텐푸라히라이시 tenpurahiraishi
0|sushi|8262|10646|天風楽・ブランド松葉蟹 松屋町 青天||텐푸라|사카이스지혼마치|堺筋本町||텐푸라 2025|a|burando 텐푸라쿠・부란도마츠바카니마츠야마치세이텐 tenpuuraku burandomatsubakanimatsuyamachiseiten tenpuraku burandomatsubakanimatsuyamachiseiten
4|sushi|10723|10562|天麩羅 吉祥||텐푸라|나카자키초|中崎町||텐푸라 2025|a|텐푸라킷쇼우 tenpurakisshou tenpurakissho
2|sushi|6672|10615|天麩羅 安藤||텐푸라|닛폰바시|日本橋||텐푸라 2025|a|텐푸라안도우 tenpuraandou tenpuraando
4|sushi|9839|9727|北新地 天富||텐푸라|기타신치|北新地||텐푸라 2025|a|키타신치텐토미 kitashinchitentomi
4|sushi|9839|9727|ぬま田||텐푸라|기타신치|北新地||텐푸라 2025|a|numa 누마타 numata
3|sushi|8236|11732|鰻 にしはら||장어|다니마치욘초메|谷町四丁目||장어 2026|a|nishihara 우나기니시하라 unaginishihara
4|asian|9839|9727|天平 北新地本店||교자|기타신치|北新地||교자 2024|a|텐표키타신치혼텐 tenpyoukitashinchihonten tenpyokitashinchihonten
4|asian|9433|9976|北新地 ふか|기타신치 후카|교자|오에바시|大江橋||교자 2024|a|fuka 키타신치후카 kitashinchifuka
4|asian|10221|9557|立山 梅田店||교자|오사카|大阪||교자 2024|a|타테야마우메다텐 tateyamaumedaten
4|asian|9839|9727|北新地ぎょうざ家 本店||교자|기타신치|北新地||교자 2024|a|gyouza 키타신치교자카혼텐 kitashinchigyouzakahonten kitashinchigyozakahonten
0|asian|7532|10630|餃子のだんちゃん 三国亭 八幡筋店||교자|나가호리바시|長堀橋||교자 2024|a|nodanchan 교자노단찬산코쿠테이야하타스지텐 gyouzanodanchansankokuteiyahatasujiten gyozanodanchansankokuteiyahatasujiten
0|curry|7535|9920|御堂筋 ロッヂ||양식|신사이바시|心斎橋||양식 WEST 2025|a|rojji 미도스지롯지 midousujirojji midosujirojji
0|curry|7532|10630|洋食 Matsushita|양식 Matsushita|양식|나가호리바시|長堀橋||양식 WEST 2025|a|요쇼쿠Matsushita youshokumatsushita yoshokumatsushita
1|curry|6633|9760|重亭|주테이|양식|난바|なんば||양식 WEST 2025|a|주친 juuchin juchin
0|curry|8262|10646|ワインちゃん 瓦・町・路・地||양식|사카이스지혼마치|堺筋本町||양식 WEST 2025|a|wainchan 와인찬카와라・마치・미치・치 wainchankawara machi michi chi
0|curry|7549|9447|四ツ橋カフェ||양식|니시오하시|西大橋||양식 WEST 2025|a|tsu kafe 욘츠쿄카페 yontsukyoukafe yontsukyokafe
0|curry|8262|10646|洋食ビストロ Awano|양식비스토로 Awano|양식|사카이스지혼마치|堺筋本町||양식 WEST 2025|a|bisutoro awano 요쇼쿠비스토로Awano youshokubisutoroawano yoshokubisutoroawano
0|curry|7532|10630|乃呂||양식|나가호리바시|長堀橋||양식 WEST 2025|a|ryo
0|curry|7549|9447|洋食 手嶋||양식|니시오하시|西大橋||양식 WEST 2025|a|요쇼쿠테지마 youshokutejima yoshokutejima
1|curry|6718|9778|ムグニ|무구니|양식|난바|大阪難波||양식 WEST 2025|a|muguni
3|curry|8236|11732|洋食屋 ふじ家||양식|다니마치욘초메|谷町四丁目||양식 WEST 2025|a|fuji 요쇼쿠야후지카 youshokuyafujika yoshokuyafujika
2|meat|6366|10178|ザ ブッチャー|자 붓차|햄버거|난바|難波||햄버거 2026|a|za butcha
0|meat|7404|9675|クリッターズバーガー|쿠릿타즈바가|햄버거|요쓰바시|四ツ橋||햄버거 2026|a|kurittazubaga
0|curry|8354|10067|ポルタ・ヌォーヴァ|포루타・누오바|피자|혼마치|本町||피자 2025|a|poruta nuova
4|curry|10723|10562|ピッツェリア・アッソ・ダ・ヤマグチ 中崎町店||피자|나카자키초|中崎町||피자 2025|a|pittseria asso da yamaguchi 핏츠에리아・앗소・다・야마구치나카사키마치텐 pittseria asso da yamaguchinakasakimachiten
4|curry|10723|10562|ラ・ピッツァ ドォーロ|라・핏츠아 도오로|피자|나카자키초|中崎町||피자 2025|a|ra pittsa dooro ra pittsadoro
4|asian|9839|9727|空心 伽藍堂||중식|기타신치|北新地||중식 WEST 2026|a|소라신가란도우 sorashingarandou sorashingarando
2|asian|6691|10570|オーパス ワン|오파스 완|중식|닛폰바시|近鉄日本橋||중식 WEST 2026|a|opasu wan
4|asian|10723|10562|上方中華 新瓊||중식|나카자키초|中崎町||중식 WEST 2026|a|카미가타추카신 kamigatachuukashin kamigatachukashin
4|asian|9433|9976|幸菜福耳||중식|오에바시|大江橋||중식 WEST 2026|a|유키나후쿠미미 yukinafukumimi
4|asian|9948|9565|香桃||중식|니시우메다|西梅田||중식 WEST 2026|a|코모모 koumomo komomo
4|asian|9839|9727|TOMONO||중식|기타신치|北新地||중식 WEST 2026|a|토모노
4|asian|9380|9444|和牛中國菜 熊ノ花レ||중식|와타나베바시|渡辺橋||중식 WEST 2026|a|와규추쿠니사이쿠마노하나레 wagyuuchuukunisaikumanohanare wagyuchukunisaikumanohanare
4|asian|9948|9565|廣東料理 民生 ヒルトンプラザウエスト店||중식|니시우메다|西梅田||중식 WEST 2026|a|hirutonpurazauesuto 히로시히가시료리민세이히루톤푸라자우에스토텐 hiroshihigashiryouriminseihirutonpurazauesutoten hiroshihigashiryoriminseihirutonpurazauesutoten
4|asian|10542|9837|老虎菜 阪神梅田店||중식|우메다|大阪梅田||중식 WEST 2026|a|로토라사이한신우메다텐 routorasaihanshinumedaten rotorasaihanshinumedaten
0|asian|7404|9675|花宴||중식|요쓰바시|四ツ橋||중식 WEST 2026|a|하나엔 hanaen
4|asian|10221|9557|故宮||중식|오사카|大阪||중식 WEST 2026|a|코미야 komiya
4|asian|9839|9727|新中国料理HARAKAWA 北新地店||중식|기타신치|北新地||중식 WEST 2026|a|신추고쿠료리HARAKAWA키타신치텐 shinchuugokuryouriharakawakitashinchiten shinchugokuryoriharakawakitashinchiten
4|asian|9250|10129|atelier HANADA||중식|요도야바시|淀屋橋||중식 WEST 2026|a|하나다
0|asian|7549|9447|ミセス ユン|미세스 윤|아시안·에스닉|니시오하시|西大橋||아시안·에스닉 WEST 2026|a|misesu yun
4|asian|9250|10129|チェディルアン 淀屋橋||아시안·에스닉|요도야바시|淀屋橋||아시안·에스닉 WEST 2026|a|chediruan 체디루안요도야바시 chediruanyodoyabashi
0|asian|7532|10630|セイロンカリー|세이론카리|아시안·에스닉|나가호리바시|長堀橋||아시안·에스닉 WEST 2026|a|seironkari
0|asian|7549|9447|チェディルアン 北堀江本店||아시안·에스닉|니시오하시|西大橋||아시안·에스닉 WEST 2026|a|chediruan 체디루안키타호리에혼텐 chediruankitahoriehonten
0|asian|7571|8691|カレー&スパイス ワルン|카레&스파이스 와룬|아시안·에스닉|니시나가호리|西長堀||아시안·에스닉 WEST 2026|a|kare supaisu warun
3|asian|8236|11732|韓国料理 DANJI|한국요리 DANJI|아시안·에스닉|다니마치욘초메|谷町四丁目||아시안·에스닉 WEST 2026|a|칸코쿠료리DANJI kankokuryouridanji kankokuryoridanji
2|asian|6691|10570|シンズキッチン|신즈킷친|아시안·에스닉|닛폰바시|近鉄日本橋||아시안·에스닉 WEST 2026|a|shinzukitchin
0|asian|7549|9447|ソウル・ケー|소우루・케|아시안·에스닉|니시오하시|西大橋||아시안·에스닉 WEST 2026|a|souru ke 소루・케 soru ke
0|asian|7532|10630|情||아시안·에스닉|나가호리바시|長堀橋||아시안·에스닉 WEST 2026|a|조우 jou
4|asian|9839|9727|喰海||아시안·에스닉|기타신치|北新地||아시안·에스닉 WEST 2026|a|우미 umi
0|asian|8354|10067|韓味一 朴邸||아시안·에스닉|혼마치|本町||아시안·에스닉 WEST 2026|a|칸미이치호테이 kanmiichihoutei kanmiichihotei
0|asian|7404|9675|CARNE asaeda||아시안·에스닉|요쓰바시|四ツ橋||아시안·에스닉 WEST 2026|a|아사에다
0|asian|8262|10646|スパイス料理ナッラマナム|스파이스요리낫라마나무|아시안·에스닉|사카이스지혼마치|堺筋本町||아시안·에스닉 WEST 2026|a|supaisu narramanamu 스파이스료리낫라마나무 supaisuryourinarramanamu supaisuryorinarramanamu
0|asian|7404|9675|シンサコッケダン|신사콧케단|아시안·에스닉|요쓰바시|四ツ橋||아시안·에스닉 WEST 2026|da|shinsakokkedan
0|asian|7535|9920|カレーや デッカオ|카레야 뎃카오|아시안·에스닉|신사이바시|心斎橋||아시안·에스닉 WEST 2026|a|kareya dekkao
1|asian|6718|9778|Blue Entrance Kitchen 大阪心斎橋店|Blue Entrance Kitchen 오사카신사이바시점|아시안·에스닉|난바|大阪難波||아시안·에스닉 WEST 2026|a|BlueEntranceKitchen오오사카신사이바시텐 blueentrancekitchenoosakashinsaibashiten blueentrancekitchenosakashinsaibashiten
4|asian|10723|10562|シンサコッケダン|신사콧케단|아시안·에스닉|나카자키초|中崎町||아시안·에스닉 WEST 2026|da|shinsakokkedan
0|cafe|7549|9447|Cafe 婆沙羅 かえる堂||카페|니시오하시|西大橋||카페 WEST 2025|a|cafe kaeru Cafe바바사라카에루도우 cafebabasarakaerudou cafebabasarakaerudo
2|cafe|6366|10178|ダマン リュミエール 高島屋大阪店||카페|난바|難波||카페 WEST 2025|a|daman ryumieru 다만류미에루타카시마야오오사카텐 damanryumierutakashimayaoosakaten damanryumierutakashimayaosakaten
0|cafe|7535|9920|wad omotenashi cafe||카페|신사이바시|心斎橋||카페 WEST 2025|a|오모테나시 카페
0|cafe|7404|9675|モンディアルカフェ328|몬디아루카페328|카페|요쓰바시|四ツ橋||카페 WEST 2025|a|mondiarukafe328
4|cafe|9948|9565|グラン カフェ|구란 카페|카페|니시우메다|西梅田||카페 WEST 2025|a|guran kafe
4|cafe|9380|9444|Cafe AMADEUS STORY||카페|와타나베바시|渡辺橋||카페 WEST 2025|a|카페
3|cafe|8236|11732|森のらくだ||카페|다니마치욘초메|谷町四丁目||카페 WEST 2025|a|norakuda 모리노라쿠다 morinorakuda
4|cafe|10341|9759|ブルガリ イル・カフェ 阪急うめだ本店||카페|우메다|梅田||카페 WEST 2025|a|burugari iru kafe umeda 부루가리이루・카페한큐메다혼텐 burugariiru kafehankyuuumedahonten burugariiru kafehankyuumedahonten
4|cafe|9948|9565|MLESNATEA OSAKA||카페|니시우메다|西梅田||카페 WEST 2025|a|오사카
0|cafe|8354|10067|cocoo cafe||카페|혼마치|本町||카페 WEST 2025|a|카페
4|cafe|9948|9565|ザ ロビーラウンジ|자 로비라운지|카페|니시우메다|西梅田||카페 WEST 2025|a|za robiraunji
4|cafe|10723|10562|hannoc||카페|나카자키초|中崎町||카페 WEST 2025|a
2|cafe|7590|11710|トリントン ティールーム|토린톤 티루무|카페|다니마치로쿠초메|谷町六丁目||카페 WEST 2025|a|torinton tirumu
4|cafe|10059|9982|ホワイトバード コーヒー スタンド|호와이토바도 코히 스탄도|카페|히가시우메다|東梅田||카페 WEST 2025|a|howaitobado kohi sutando
0|cafe|7535|9920|Le Premier Cafe 心斎橋本店|Le Premier Cafe 신사이바시본점|킷사텐|신사이바시|心斎橋||킷사텐 2026|a|LePremierCafe신사이바시혼텐 lepremiercafeshinsaibashihonten
1|cafe|6633|9760|アラビヤコーヒー|아라비야코히|킷사텐|난바|なんば||킷사텐 2026|a|arabiyakohi
4|cafe|10542|9837|自家焙煎珈琲工房 カフェ バーンホーフ 三番街店||킷사텐|우메다|大阪梅田||킷사텐 2026|a|kafe banhofu 지카아부이코히코보카페반호후산반가이텐 jikaabuikohikouboukafebanhofusanbangaiten jikaabuikohikobokafebanhofusanbangaiten
4|cafe|9250|10129|モール&ホソイコーヒーズ|모루&호소이코히즈|킷사텐|요도야바시|淀屋橋||킷사텐 2026|a|moru hosoikohizu
0|cafe|7535|9920|ダンケ 心斎橋|단케 신사이바시|킷사텐|신사이바시|心斎橋||킷사텐 2026|a|danke dankeshinsaibashi
0|cafe|7549|9447|パティスリー アクイユ|파티스리 아쿠이유|스위츠|니시오하시|西大橋||스위츠 WEST 2026|a|patisuri akuiyu
4|cafe|9250|10129|ジョエル|조에루|스위츠|요도야바시|淀屋橋||스위츠 WEST 2026|a|joeru
0|cafe|7549|9447|ル・ピノー 北堀江本店||스위츠|니시오하시|西大橋||스위츠 WEST 2026|a|ru pino 루・피노키타호리에혼텐 ru pinokitahoriehonten
1|cafe|6633|9760|サロン・ド・テ・アルション 法善寺本店|사론・도・테・아루숀 호젠지본점|스위츠|난바|なんば||스위츠 WEST 2026|a|saron do te arushon 사론・도・테・아루숀호젠지혼텐 saron do te arushonhouzenjihonten saron do te arushonhozenjihonten
3|cafe|8236|11732|パティスリー・ラ プラージュ|파티스리・라 푸라주|스위츠|다니마치욘초메|谷町四丁目||스위츠 WEST 2026|a|patisuri ra puraju
4|cafe|9948|9565|ショコラティエ パレ ド オール 大阪|쇼코라티에 파레 도 오루 오사카|스위츠|니시우메다|西梅田||스위츠 WEST 2026|a|shokoratie pare do oru 쇼코라티에파레도오루오오사카 shokoratieparedooruoosaka shokoratieparedoruosaka
4|cafe|10542|9837|梅田 ミックスジュース 本店|우메다 밋쿠스주스 본점|스위츠|우메다|大阪梅田||스위츠 WEST 2026|a|mikkusujusu 우메다밋쿠스주스혼텐 umedamikkusujusuhonten
4|cafe|10341|9759|ブルトンヌ 阪急うめだ本店||스위츠|우메다|梅田||스위츠 WEST 2026|a|burutonnu umeda 부루톤누한큐메다혼텐 burutonnuhankyuuumedahonten burutonnuhankyuumedahonten
4|cafe|9250|10129|ティカール バイ カカオマス|티카루 바이 카카오마스|스위츠|요도야바시|淀屋橋||스위츠 WEST 2026|a|tikaru bai kakaomasu
2|cafe|7542|11222|エクチュア からほり「蔵」本店||스위츠|마쓰야마치|松屋町||스위츠 WEST 2026|a|ekuchua karahori 에쿠추아카라호리「쿠라」혼텐 ekuchuakarahori kura honten
4|cafe|10723|10562|Patisserie Ravi,e relier||스위츠|나카자키초|中崎町||스위츠 WEST 2026|a|파칫세리에
4|cafe|10221|9557|ダニエル ルクア店|다니에루 루쿠아점|스위츠|오사카|大阪||스위츠 WEST 2026|a|danieru rukua 다니에루루쿠아텐 danierurukuaten
4|cafe|10341|9759|エシレ・マルシェ オ ブール|에시레・마루셰 오 부루|스위츠|우메다|梅田||스위츠 WEST 2026|a|eshire marushe o buru
4|cafe|10221|9557|ツマガリ 大丸梅田店||스위츠|오사카|大阪||스위츠 WEST 2026|a|tsumagari 츠마가리다이마루메다텐 tsumagaridaimaruumedaten tsumagaridaimarumedaten
0|cafe|7549|9447|ちひろ菓子店||스위츠|니시오하시|西大橋||스위츠 WEST 2026|a|chihiro 치히로카시텐 chihirokashiten
1|cafe|6633|9760|クレープリー・アルション|쿠레푸리・아루숀|스위츠|난바|なんば||스위츠 WEST 2026|a|kurepuri arushon
0|cafe|7571|8691|パティスリー ルシェルシェ|파티스리 루셰루셰|스위츠|니시나가호리|西長堀||스위츠 WEST 2026|a|patisuri rusherushe
4|cafe|10221|9557|パスティチュリア・デリチュース 大阪店|파스티추리아・데리추스 오사카점|스위츠|오사카|大阪||스위츠 WEST 2026|a|pasutichuria derichusu 파스티추리아・데리추스오오사카텐 pasutichuria derichusuoosakaten pasutichuria derichusuosakaten
0|cafe|7549|9447|プーサン|푸산|스위츠|니시오하시|西大橋||스위츠 WEST 2026|a|pusan
4|cafe|10542|9837|クレープリー・スタンド シャンデレール 梅田店|쿠레푸리・스탄도 샨데레루 우메다점|스위츠|우메다|大阪梅田||스위츠 WEST 2026|a|kurepuri sutando shandereru 쿠레푸리・스탄도샨데레루메다텐 kurepuri sutandoshandereruumedaten kurepuri sutandoshandererumedaten
4|cafe|9948|9565|ザ・リッツ・カールトン・グルメショップ|자・릿츠・카루톤・구루메숏푸|스위츠|니시우메다|西梅田||스위츠 WEST 2026|a|za rittsu karuton gurumeshoppu
0|cafe|7549|9447|やまもと菓子店||스위츠|니시오하시|西大橋||스위츠 WEST 2026|a|yamamoto 야마모토카시텐 yamamotokashiten
4|cafe|10221|9557|カカオサンパカ 大丸梅田店||스위츠|오사카|大阪||스위츠 WEST 2026|a|kakaosanpaka 카카오산파카다이마루메다텐 kakaosanpakadaimaruumedaten kakaosanpakadaimarumedaten
4|cafe|9433|9976|森乃お菓子||화과자|오에바시|大江橋||화과자 WEST 2026|a|모리오카시 moriokashi
2|cafe|6672|10615|玉製家||화과자|닛폰바시|日本橋||화과자 WEST 2026|a|타마세이카 tamaseika
0|cafe|7535|9920|庵月||화과자|신사이바시|心斎橋||화과자 WEST 2026|a|안츠키 antsuki
0|cafe|8262|10646|本煉果子 炊蓮 isshin||화과자|사카이스지혼마치|堺筋本町||화과자 WEST 2026|a|혼네리하테코하치스isshin honnerihatekohachisuisshin
4|cafe|10723|10562|大阪浪花家||화과자|나카자키초|中崎町||화과자 WEST 2026|a|오오사카나니와카 oosakananiwaka osakananiwaka
0|cafe|7549|9447|餅匠しづく 新町店||화과자|니시오하시|西大橋||화과자 WEST 2026|a|shizuku 모치타쿠미시즈쿠신마치텐 mochitakumishizukushinmachiten
5|cafe|4249|11199|嶋屋 本店||화과자|아베노|阿倍野||화과자 WEST 2026|a|시마야혼텐 shimayahonten
2|cafe|6366|10178|ルッジェーリ|룻제리|아이스·젤라토|난바|難波||아이스·젤라토 2026|a|rujjeri
2|cafe|7590|11710|ジェラテリア チルコドーロ|제라테리아 치루코도로|아이스·젤라토|다니마치로쿠초메|谷町六丁目||아이스·젤라토 2026|a|jerateria chirukodoro
0|cafe|7404|9675|GUFO||아이스·젤라토|요쓰바시|四ツ橋||아이스·젤라토 2026|a
1|cafe|6633|9760|北極 難波本店|홋쿄쿠 난바본점|아이스·젤라토|난바|なんば||아이스·젤라토 2026|a|홋쿄쿠난바혼텐 hokkyokunanbahonten
4|cafe|10341|9759|à le Loïc 阪急うめだ本店||아이스·젤라토|우메다|梅田||아이스·젤라토 2026|a|le lo c umeda àleLoïc한큐메다혼텐 lelo chankyuuumedahonten lelo chankyuumedahonten
0|cafe|7571|8691|キルシュブリューテ|키루슈부류테|빵|니시나가호리|西長堀||빵 WEST 2026|a|kirushuburyute
5|cafe|4249|11199|ビアン シュール|비안 슈루|빵|아베노|阿倍野||빵 WEST 2026|a|bian shuru
0|cafe|8354|10067|UTSUBO BAKERY PANENA||빵|혼마치|本町||빵 WEST 2026|a|우츠보 파네나
2|cafe|7590|11710|TANI ROKU BAKERY PANENA||빵|다니마치로쿠초메|谷町六丁目||빵 WEST 2026|a|타니 로쿠 파네나
4|cafe|10341|9759|こころにあまい あんぱんや 梅田店|코코로니아마이 안판야 우메다점|빵|우메다|梅田||빵 WEST 2026|a|kokoroniamai anpanya 코코로니아마이안판야우메다텐 kokoroniamaianpanyaumedaten
0|cafe|7549|9447|ブランジュリ P&B|부란주리 P&B|빵|니시오하시|西大橋||빵 WEST 2026|a|buranjuri p b
2|cafe|7590|11710|ブーランジュリー グウ|부란주리 구우|빵|다니마치로쿠초메|谷町六丁目||빵 WEST 2026|a|buranjuri guu
3|cafe|8236|11732|ゴジュウニチョウメベーカリー|고주우니초우메베카리|빵|다니마치욘초메|谷町四丁目||빵 WEST 2026|a|gojuunichoumebekari 고주니초메베카리 gojunichomebekari
4|cafe|9948|9565|ブーランジェリー ブルディガラ 大阪店|부란제리 부루디가라 오사카점|빵|니시우메다|西梅田||빵 WEST 2026|a|buranjeri burudigara 부란제리부루디가라오오사카텐 buranjeriburudigaraoosakaten buranjeriburudigaraosakaten
3|cafe|8236|11732|ブーランジュリー&カフェ グウ|부란주리&카페 구우|빵|다니마치욘초메|谷町四丁目||빵 WEST 2026|a|buranjuri kafe guu
0|cafe|8354|10067|パンデュース|판듀스|빵|혼마치|本町||빵 WEST 2026|a|pande su
4|cafe|10341|9759|ル・ブーランジェ・ドゥ・モンジュ うめだ阪急店||빵|우메다|梅田||빵 WEST 2026|a|ru buranje dou monju umeda 루・부란제・두・몬주메다한큐텐 ru buranje dou monjuumedahankyuuten ru buranje do monjumedahankyuten
4|cafe|9380|9444|パリアッシュ|파리앗슈|빵|와타나베바시|渡辺橋||빵 WEST 2026|a|pariasshu
0|cafe|6938|9742|Umiya Cafe||카페·간식|난바|大阪難波||||우미야 카페
0|cafe|6933|9667|珈琲艇 CABIN||카페·간식|난바|大阪難波||||home cafecabin 코히테이CABIN kohiteicabin
2|ramen|6417|10398|釜たけうどん|카마타케 우동|우동|난바|難波|||d|kamatake udon takeudon 카마타케우돈
2|izakaya|6573|10427|虎式居酒屋とらやんけ||이자카야|닛폰바시|近鉄日本橋||||torayanke 토라시키이자카야토라얀케 torashikiizakayatorayanke
0|cafe|7090|8850|DOG CAFE SERGE||카페·간식|사쿠라가와|桜川||||카페
0|curry|6879|9461|LOGIC||양식|JR난바|JR難波
0|curry|8285|9867|馳走庵 本町店||일식·식당|혼마치|本町||||chisouan 치소안혼초텐 chisouanhonchouten chisoanhonchoten
4|ramen|9804|9886|天下一品|텐카잇핀|라멘|기타신치|北新地|||d|tenkaippin tenka ippin
0|curry|6831|8705|がばちょ|가바초|음식점|시오미바시|汐見橋||||gabacho
0|izakaya|6828|8768|八剣伝|핫켄덴|이자카야|시오미바시|汐見橋|||d|hakkenden 야츠루기츠타에 yatsurugitsutae
0|asian|6829|8759|北京||중식|시오미바시|汐見橋||||페킨 pekin
0|curry|6831|8721|桜堂||카레|시오미바시|汐見橋||||사쿠라도우 sakuradou sakurado
0|curry|6827|8777|紀州屋||음식점|시오미바시|汐見橋||||키슈야 kishuuya kishuya
0|izakaya|6830|8745|鳥貴族 桜川店|토리키조쿠|야키토리|시오미바시|汐見橋||||토리키조쿠사쿠라가와텐 torikizokusakuragawaten
4|curry|10872|9653|阪急そば||음식점|나카쓰|中津|||d|soba 한큐소바 hankyuusoba hankyusoba
1|ramen|6201|9817|つるまる|츠루마루|라멘|난바|難波|||d|tsurumaru
1|ramen|6157|9814|のりお|노리오|면 요리|난바|難波||||norio
1|izakaya|6212|9817|難波酒場|난바사카바|이자카야|난바|難波||||nanbasakaba
1|sushi|6859|10195|がんこ寿司 道頓堀店|간코스시|스시|난바|なんば||||gankozushi gankofood ganko 간코스시도톤보리텐 gankosushidoutonboriten gankosushidotonboriten
4|sushi|10654|9760|がんこ梅田本店|간코우메다본점|스시|우메다|大阪梅田||||gankofood ganko 간코메다혼텐 gankoumedahonten gankomedahonten
4|izakaya|10265|10115|鶏えん 阪急東通り店||이자카야|히가시우메다|東梅田||||en ri 니와토리엔한큐히가시도오리텐 niwatorienhankyuuhigashidooriten niwatorienhankyuhigashidoriten
4|curry|10266|10074|がんこ 阪急東通り店|간코|일식·식당|히가시우메다|東梅田||||gankofood ganko ri 간코한큐히가시도오리텐 gankohankyuuhigashidooriten gankohankyuhigashidoriten
2|ramen|6640|10567|尾道ラーメン 月光仮面||라멘|닛폰바시|近鉄日本橋||||ramen 오노미치라멘겟코카멘 onomichiramengekkoukamen onomichiramengekkokamen
2|izakaya|6615|10314|正宗屋||이자카야|닛폰바시|近鉄日本橋|||d|마사무네야 masamuneya
2|ramen|6619|10314|三田製麺所||면 요리|닛폰바시|近鉄日本橋|||d|미타세이멘쇼 mitaseimensho
1|izakaya|6526|10205|楽ぼく||이자카야|난바|難波||||boku 라쿠보쿠 rakuboku
2|ramen|6526|10339|金龍ラーメン|킨류라멘|라멘|난바|難波|||d|kinryu ramen ramen 키무류라멘 kimuryuuramen kimuryuramen
4|izakaya|10074|10081|居酒屋本陣||이자카야|히가시우메다|東梅田||||이자카야혼진 izakayahonjin
4|curry|9977|10067|がんこ 曽根崎本店|간코|일식·식당|히가시우메다|東梅田|11:30-23:00|||ganko gankofood 간코소네자키혼텐 gankosonezakihonten
4|curry|10038|10063|たよし 曾根崎店|타요시|일식·식당|히가시우메다|東梅田||||tayoshi y tayoshi 타요시소네자키텐 tayoshisonezakiten
4|sushi|9761|9941|すし処音羽||스시|기타신치|北新地||||sushidokoro otowa sushi 스시쇼온와 sushishoonwa sushishonwa
4|curry|9730|9891|食道園||일식·식당|기타신치|北新地|||d|쇼쿠도엔 shokudouen shokudoen
5|ramen|5225|11339|うどんの前田||우동|텐노지|天王寺||||udonno 우돈노마에다 udonnomaeda
3|cafe|8708|11182|フジオ珈琲|후지오커피|카페·간식|덴마바시|天満橋|||d|fujio coffee fujio 후지오코히 fujiokohi
4|curry|10003|10965|てんま|텐마|일식·식당|미나미모리마치|南森町|||d|osaka udon soba tenma tenma
3|cafe|8321|11704|タイガー珈琲|타이가커피|카페·간식|다니마치욘초메|谷町四丁目||||taiga 타이가코히 taigakohi
4|izakaya|9990|11021|倉庫酒場なんもり||이자카야|미나미모리마치|南森町||||nanmori 소코사카바난모리 soukosakabananmori sokosakabananmori
4|izakaya|9999|11057|吉屋||이자카야|미나미모리마치|南森町||||요시야 yoshiya
1|okonomi|6829|10061|たこ焼き赤鬼||타코야키|난바|なんば||||tako ki 타코야키아카오니 takoyakiakaoni
1|asian|6838|10062|大阪王将|오사카 오쇼|중식|난바|なんば|||d|osaka ohsho 오오사카오쇼우 oosakaoushou osakaosho
1|cafe|7084|10123|Green bar||카페·간식|신사이바시|心斎橋||||바
0|ramen|7131|10123|はなまるうどん|하나마루돈|우동|신사이바시|心斎橋|||d|hanamarudon hanamaru udon hanamaruudon
0|asian|7345|10172|餃子の王将|교자노 오쇼|교자|신사이바시|心斎橋|||d|gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
0|ramen|7484|10449|希望軒||면 요리|나가호리바시|長堀橋||||키보노키 kibounoki kibonoki
3|izakaya|8393|11764|さかなや道場||이자카야|다니마치욘초메|谷町四丁目||||sakanaya 사카나야도조우 sakanayadoujou sakanayadojo
3|izakaya|8591|11764|かっぽうぎ|캇포기|이자카야|다니마치욘초메|谷町四丁目|||d|kappougi kappogi
3|izakaya|8509|11760|居心伝|이신덴|이자카야|다니마치욘초메|谷町四丁目|||d|ishinden 쿄신덴 kyoshinden
3|curry|8495|11760|カレーハウス Coco 壱番屋||카레|다니마치욘초메|谷町四丁目||||karehausu coco 카레하우스Coco이치반야 karehausucocoichibanya
3|meat|8606|11758|焼肉ライク|야키니쿠라이쿠|야키니쿠|덴마바시|天満橋|||d|yakiniku like raiku yakinikuraiku
3|curry|8653|11757|ル・クロ・ド・マリアージュ|루・쿠로・도・마리아주|프렌치|덴마바시|天満橋||||ru kuro do mariaju
3|ramen|8764|11704|鶴丸饂飩本舗||면 요리|덴마바시|天満橋||||츠루마루돈혼포 tsurumaruudonhonpo tsurumarudonhonpo
3|ramen|8598|11703|ラーメン 四天王|라멘 시텐노|라멘|다니마치욘초메|谷町四丁目|||d|ramen 라멘시텐노우 ramenshitennou ramenshitenno
3|izakaya|8529|11703|鯛めしや はなび||이자카야|다니마치욘초메|谷町四丁目||||meshiya hanabi 타이메시야하나비 taimeshiyahanabi
3|curry|8469|11710|狸狸亭||음식점|다니마치욘초메|谷町四丁目|||d|ponpocotei 타누키타누키테이 tanukitanukitei
3|izakaya|8475|11709|吾作どん||이자카야|다니마치욘초메|谷町四丁目|||d|don 와레사쿠돈 waresakudon
3|curry|8609|11707|上等カレー||카레|덴마바시|天満橋|||d|kare 조토카레 joutoukare jotokare
3|cafe|8880|11757|RED RIVER||카페·간식|덴마바시|天満橋
3|ramen|8839|11816|得正||면 요리|덴마바시|天満橋|||d|토쿠타다시 tokutadashi
2|curry|6289|10620|東京チカラめし||일식·식당|난바|難波|||d|chikarameshi 토쿄치카라메시 toukyouchikarameshi tokyochikarameshi
1|asian|6742|10325|鶴橋アジヨシ||한식|닛폰바시|近鉄日本橋||||ajiyoshi 츠루하시아지요시 tsuruhashiajiyoshi
2|curry|6500|10214|白木屋|시로키야|일식·식당|난바|難波|||d|shirokiya 시라키야 shirakiya
1|asian|6535|10224|餃子の王将|교자노 오쇼|교자|난바|難波|||d|gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
2|sushi|6539|10269|がんこ寿司|간코스시|스시|난바|難波|||d|ganko gankosushi
1|curry|6512|10208|和民|와타미|일식·식당|난바|難波|||d|watami 카즈타미 kazutami
2|sushi|6591|10630|フグ料理大政||해산물|닛폰바시|日本橋||||fugu 후구료리타이세이 fuguryouritaisei fuguryoritaisei
0|ramen|8491|9901|美々卯|미미우|면 요리|혼마치|本町|||d|mimiu 요시々우 yoshi u
4|sushi|10737|10644|海鮮屋台おくまん||해산물|나카자키초|中崎町||||okuman 카이센야타이오쿠만 kaisenyataiokuman
4|curry|10734|10665|三晴||일식·식당|나카자키초|中崎町||||산하레 sanhare
4|cafe|10746|10701|MOKU||카페·간식|나카자키초|中崎町||||모쿠
4|cafe|9896|10630|モナミ|모나미|카페·간식|미나미모리마치|南森町||||monami
3|ramen|8220|11165|ラーメン魂||라멘|사카이스지혼마치|堺筋本町||||ramen 라멘타마시이 ramentamashii
3|izakaya|7913|11270|吉成||이자카야|마쓰야마치|松屋町||||요시나리 yoshinari
4|ramen|10219|10603|天下一品 東梅田店|텐카잇핀|라멘|오기마치|扇町||||tenkaippin tenka ippin 텐카잇핀히가시우메다텐 tenkaippinhigashiumedaten
4|curry|10252|10616|福島上等カレー||카레|오기마치|扇町|||d|kare 후쿠시마조토카레 fukushimajoutoukare fukushimajotokare
4|izakaya|10935|10191|西屋|니시야|이자카야|나카자키초|中崎町||||nishiya
4|cafe|10822|10081|実身美||카페·간식|우메다|大阪梅田||||지츠미비 jitsumibi
4|cafe|10676|10093|クレープ|쿠레푸|카페·간식|우메다|大阪梅田||||kurepu
4|asian|10665|10031|かん菜||한식|우메다|大阪梅田||||kan 칸사이 kansai
4|cafe|10651|10034|椿珈琲||카페·간식|우메다|大阪梅田||||츠바키코히 tsubakikohi
4|curry|10578|10066|天丼ASAHI|텐동ASAHI|음식점|우메다|大阪梅田||||텐돈ASAHI tendonasahi
4|cafe|10583|10062|PALM Cafe & Creperie||카페·간식|우메다|大阪梅田||||카페
4|sushi|10621|9898|白木屋|시로키야|해산물|우메다|大阪梅田|||d|shirokiya 시라키야 shirakiya
4|asian|10602|9750|チャオチャオ 餃子 梅田本店|차오차오 교자|교자|우메다|大阪梅田||||chaochao 차오차오교자우메다혼텐 chaochaogyouzaumedahonten chaochaogyozaumedahonten
4|meat|10535|9693|ウェンディーズ・ファーストキッチン 梅田芝田町店|웬디즈・파스토킷친|버거|우메다|大阪梅田||||wendy's first kitchen wendizu fasutokitchin 웬디즈・파스토킷친우메다시바타마치텐 wendizu fasutokitchinumedashibatamachiten
4|sushi|10547|9590|五天五||스시|우메다|大阪梅田||||고텐고 gotengo
4|okonomi|10182|10052|鶴橋風月 梅田お初天神通り店|츠루하시 후게츠|오코노미·철판|히가시우메다|東梅田|11:00-23:15|||fugetsu tsuruhashi fugetsu 츠루하시카즈키우메다오하츠텐진도오리텐 tsuruhashikazukiumedaohatsutenjindooriten tsuruhashikazukiumedaohatsutenjindoriten
4|sushi|10171|10080|かに道楽||해산물|히가시우메다|東梅田|11:00-23:00||d|kani 카니도라쿠 kanidouraku kanidoraku
4|ramen|10113|10035|らーめん2国 お初天神店||라멘|히가시우메다|東梅田||||ramen2 o 라멘2코쿠오하츠텐진텐 ramen2kokuohatsutenjinten
4|asian|10088|10038|餃子のかっちゃん|교자노캇찬|교자|히가시우메다|東梅田|||d|gyozanokacchan nokatchan gyouzanokatchan gyozanokatchan
4|okonomi|10092|10049|ゆかり 曾根崎本店|유카리|오코노미·철판|히가시우메다|東梅田|11:00-25:00|||yukari yukarichan 유카리소네자키혼텐 yukarisonezakihonten
4|ramen|10089|10055|らーめん四天王|라멘시텐노|라멘|히가시우메다|東梅田||||ramen 라멘시텐노우 ramenshitennou ramenshitenno
4|meat|10091|10105|情熱ホルモン||야키니쿠|히가시우메다|東梅田|||d|horumon 조네츠호루몬 jounetsuhorumon jonetsuhorumon
4|sushi|10087|10126|丸まん寿司||스시|히가시우메다|東梅田||||man 마루만스시 marumansushi
4|meat|10092|10115|牛角|규카쿠|야키니쿠|히가시우메다|東梅田|||d|gyu-kaku gyukaku 우시카쿠 ushikaku
4|sushi|10085|10035|寿司と天ぷら おやじ|스시토텐푸라 오야지|스시|히가시우메다|東梅田||||to pura oyaji sushitotenpuraoyaji
2|cafe|6144|10480|KARAKUŞ||카페·간식|난바|難波
2|curry|5938|10448|一真道|잇신 도|음식점|에비스초|恵美須町||||isshin-do 잇신도우 isshindou
5|ramen|5767|10593|つるまるうどん|츠루마루돈|우동|에비스초|恵美須町|||d|tsurumaru tsurumaruudon tsurumarudon
5|ramen|5825|10555|らーめん喜六||라멘|에비스초|恵美須町||||ramen 라멘키로쿠 ramenkiroku
2|cafe|6143|10576|BLUE BEANS CAFE||카페·간식|난바|難波||||카페
2|cafe|6011|10478|めいどりーみん 日本橋オタロード店|메이도리민|카페·간식|난바|難波||||maidreamin meidorimin otarodo 메이도리민니혼바시오타로도텐 meidoriminnihonbashiotarodoten
2|ramen|6053|10572|極厚焼豚らーめん||라멘|난바|難波||||ramen 고쿠아츠시야키부타라멘 gokuatsushiyakibutaramen
2|ramen|6324|10483|麺ノ國＋ 味噌物語 難波千日前店||면 요리|난바|難波||||kunimaru 멘노쿠니+미소모노가타리난바센니치마에텐 mennokuni misomonogatarinanbasennichimaeten
2|curry|6156|10501|海老丸本舗|에비마루 혼포|음식점|난바|難波||||ebimaru honpo
2|curry|6013|10604|福島上等カレー|후쿠시마 조토 카레|카레|에비스초|恵美須町|||d|fukushima joto curry kare fukushimajoutoukare fukushimajotokare
2|curry|6397|10586|福来亭|후 라이 테이|음식점|닛폰바시|日本橋||||fu-rai tei 후쿠라이테이 fukuraitei
2|curry|6495|10590|萬牛||음식점|닛폰바시|日本橋||||요로즈시 yorozuushi yorozushi
2|curry|6246|10489|魂心家||음식점|난바|難波||||타마시이신카 tamashiishinka
4|sushi|10041|10046|鮨割烹のの||스시|히가시우메다|東梅田||||sushi kappo’s nono 스시캇포노노 sushikappounono sushikapponono
4|izakaya|9992|10051|ひだまり|히다마리|이자카야|히가시우메다|東梅田||||hidamari
4|curry|9978|10050|勝男||일식·식당|히가시우메다|東梅田|||d|k768792 카츠오 katsuo
4|izakaya|9976|10036|居酒屋やんちゃ|이자카야얀차|이자카야|히가시우메다|東梅田||||yancha izakayayancha
4|ramen|9982|10026|なにわ家||면 요리|히가시우메다|東梅田||||naniwa 나니와카 naniwaka
2|izakaya|7493|11675|すん家|슨치|이자카야|다니마치로쿠초메|谷町六丁目||||sunchi sun 슨이에 sunie
3|curry|7754|11690|とん八||음식점|다니마치로쿠초메|谷町六丁目||||ton 톤하치 tonhachi
3|curry|7813|11692|バール エノテカ|바루 에노테카|음식점|다니마치로쿠초메|谷町六丁目||||baru enoteka
2|izakaya|6698|11466|匠||이자카야|다니마치큐초메|谷町九丁目|||d|타쿠미 takumi
2|ramen|6710|11051|有八らーめん||라멘|닛폰바시|日本橋||||ramen 유하치라멘 yuuhachiramen yuhachiramen
3|curry|7735|11685|福島上等カレー||카레|다니마치로쿠초메|谷町六丁目|||d|kare 후쿠시마조토카레 fukushimajoutoukare fukushimajotokare
2|ramen|6712|11024|麺や 天啓||면 요리|닛폰바시|日本橋||||멘야텐케이 menyatenkei
2|asian|6543|10403|大阪王将|오사카 오쇼|중식|닛폰바시|近鉄日本橋|||d|osaka ohsho 오오사카오쇼우 oosakaoushou osakaosho
2|okonomi|6519|10322|たこ焼き座||타코야키|난바|難波||||tako ki 타코야키자 takoyakiza
2|ramen|6290|10260|麦まる||면 요리|난바|難波||||maru 무기마루 mugimaru
2|sushi|6325|10213|大起水産|다이키 수산|해산물|난바|難波||||다이키스이산 daikisuisan
2|izakaya|6267|10097|難波のしんちゃん|난바노신찬|이자카야|난바|難波||||noshinchan nanbanoshinchan
2|ramen|6273|10095|天下一品|텐카잇핀|라멘|난바|難波|||d|tenkaippin
2|curry|6311|10079|キャベツ焼 たこ之介||음식점|난바|難波||||kyabetsu tako 캬베츠쇼타코노카이 kyabetsushoutakonokai kyabetsushotakonokai
2|curry|6226|10076|お食事処おくむら||음식점|난바|難波||||o okumura 오쇼쿠지쇼오쿠무라 oshokujishookumura oshokujishokumura
2|asian|6248|9977|中華料理大福||중식|난바|難波||||추카료리다이후쿠 chuukaryouridaifuku chukaryoridaifuku
2|izakaya|6174|9978|酒楽恒や||이자카야|난바|難波||||사케라쿠츠네야 sakerakutsuneya
2|ramen|6173|10010|笑心||면 요리|난바|難波||||에미신 emishin
2|izakaya|6174|10017|まんまや|만마야|이자카야|난바|難波||||manmaya
1|asian|6176|9865|宮||한식|난바|難波||||미야 miya
1|sushi|6144|9871|たちばな|타치바나|스시|난바|難波|||d|tachibana
1|curry|6076|9754|お食事処どうも||음식점|다이코쿠초|大国町||||o doumo 오쇼쿠지쇼도모 oshokujishodoumo oshokujishodomo
1|ramen|6130|9758|つけ鴨うどん||우동|난바|難波|||d|tsuke udon 츠케카모돈 tsukekamoudon tsukekamodon
1|curry|6293|9762|元町食堂||일식·식당|난바|なんば||||모토마치쇼쿠도우 motomachishokudou motomachishokudo
1|izakaya|6298|9921|とり神||이자카야|난바|難波||||tori 토리신 torishin
1|curry|6296|9912|福島上等カレー||카레|난바|難波|||d|kare 후쿠시마조토카레 fukushimajoutoukare fukushimajotokare
1|ramen|6300|9949|龍旗神||라멘|난바|難波||||류하타신 ryuuhatashin ryuhatashin
1|cafe|6274|9967|Mamerunrun||카페·간식|난바|難波||||마메룬룬
2|ramen|6282|10050|一風堂|잇푸도|라멘|난바|難波|||d|ippudo 잇푸도우 ippuudou
2|ramen|6336|10062|大阪スタ味噌ラーメンわだ|요시노야|라멘|난바|難波||||yoshinoya ramen wada oishii suta ramenwada 오오사카스타미소라멘와다 oosakasutamisoramenwada osakasutamisoramenwada
2|izakaya|6416|10309|とんぼ|톤보|이자카야|난바|難波||||tonbo
2|izakaya|6411|10335|阿鳥||이자카야|난바|難波||||오모네토리 omonetori
2|ramen|6458|10362|Kyushu Ramen Kio Namba-NGKmae||라멘|난바|難波|11:00-23:30|||큐슈 라멘 키오
2|curry|6537|10407|Chuoken||음식점|닛폰바시|近鉄日本橋||||추오켄
2|meat|6542|10408|焼肉ホルモン宝|야키니쿠 호르몬 타카라|야키니쿠|닛폰바시|近鉄日本橋||||horumon 야키니쿠호루몬타카라 yakinikuhorumontakara
2|curry|6558|10411|信濃そば||음식점|닛폰바시|近鉄日本橋||||soba 시나노소바 shinanosoba
2|izakaya|6560|10625|鳥貴族|토리키조쿠|야키토리|닛폰바시|日本橋|||d|torikizoku
2|sushi|6580|10628|ふぐ青柳|후구 아오야나기|해산물|닛폰바시|日本橋||||fugu aoyanagi fugu 후구아오야기 fuguaoyagi
2|izakaya|6655|10573|和民|와타미|이자카야|닛폰바시|近鉄日本橋|||d|watami 카즈타미 kazutami
2|izakaya|6727|10654|わたみん家||이자카야|닛폰바시|日本橋||||watamin 와타민이에 wataminie
2|sushi|6609|10314|廻る元禄寿司||스시|닛폰바시|近鉄日本橋|||d|메구루겐로쿠스시 megurugenrokusushi
4|izakaya|9884|9498|東方見聞録|토호 켄분로쿠|이자카야|니시우메다|西梅田||||toho-kenbun-roku toho kenbunroku touhoukenbunroku
4|sushi|10109|10035|えびすちゃん|에비스찬|해산물|히가시우메다|東梅田||||ebisuchan
4|sushi|9964|10066|磯丸水産 梅田お初天神前店||해산물|히가시우메다|東梅田||||isomaru 이소마루스이산우메다오하츠텐진마에텐 isomarusuisanumedaohatsutenjinmaeten
4|izakaya|9970|10052|晴屋||이자카야|히가시우메다|東梅田|||d|하레야 hareya
4|izakaya|9965|10082|藤もと||이자카야|히가시우메다|東梅田||||moto 후지모토 fujimoto
4|curry|9951|10114|牛次郎||음식점|히가시우메다|東梅田||||규지로우 gyuujirou gyujiro
4|meat|9947|10130|ぼん蔵||야키니쿠|히가시우메다|東梅田||||bon 본조우 bonzou bonzo
4|meat|9965|10093|てけてけ|테케테케|야키니쿠|히가시우메다|東梅田||||teketeke
2|curry|6429|10296|しゃぶ亭|샤부테이|음식점|난바|難波|||d|shabutei shabu 샤부친 shabuchin
2|curry|6290|10319|ポポラマーマ|포포라마마|이탈리안|난바|難波|||d|popo la mama poporamama
2|curry|6430|10411|あじと|아지토|음식점|난바|難波|||d|ajito
2|curry|6462|10393|洋食屋カトリーナ|카트리나|양식|난바|難波||||katrina katorina 요쇼쿠야카토리나 youshokuyakatorina yoshokuyakatorina
2|izakaya|6528|10403|full chicken||이자카야|닛폰바시|近鉄日本橋
2|curry|6610|10431|鳥よし本店||음식점|닛폰바시|近鉄日本橋||||yoshi 토리요시혼텐 toriyoshihonten
2|curry|6618|10433|大政||음식점|닛폰바시|近鉄日本橋||||타이세이 taisei
2|meat|6660|10429|焼肉櫻||야키니쿠|닛폰바시|近鉄日本橋||||야키니쿠사쿠라 yakinikusakura
2|curry|6674|10431|焼とん||음식점|닛폰바시|近鉄日本橋||||ton 야키톤 yakiton
2|meat|6680|10441|昭和ホルモン||야키니쿠|닛폰바시|近鉄日本橋||||horumon 쇼와호루몬 shouwahorumon showahorumon
1|izakaya|6746|10417|えびす屋|에비스야|이자카야|닛폰바시|近鉄日本橋||||ebisu ebisuya
1|cafe|6762|10415|丸福||카페·간식|닛폰바시|近鉄日本橋||||마루후쿠 marufuku
1|meat|6770|10437|炭火焼肉肉八||야키니쿠|닛폰바시|近鉄日本橋||||스미비야키니쿠니쿠하치 sumibiyakinikunikuhachi
1|sushi|6790|10463|ふぐくじら|후구쿠지라|해산물|닛폰바시|近鉄日本橋||||fugukujira
2|curry|6790|10489|味宝楼||음식점|닛폰바시|近鉄日本橋||||아지타카라로우 ajitakararou ajitakararo
2|cafe|6792|10596|PELTO||카페·간식|닛폰바시|日本橋
2|curry|6752|10631|しんぱち食堂|신파치식당|일식·식당|닛폰바시|日本橋|||d|shinpachi 신파치쇼쿠도우 shinpachishokudou shinpachishokudo
2|curry|6134|10211|うおまん|우오만|음식점|난바|難波||||uoman
2|curry|6366|10522|縁||음식점|난바|難波|||d
2|curry|6377|10521|おり|오리|음식점|난바|難波||||ori
2|izakaya|6405|10527|lara||이자카야|닛폰바시|日本橋
2|curry|6441|10555|ピンツォクワルト|핀츠오쿠와루토|음식점|닛폰바시|日本橋||||pintsokuwaruto
2|izakaya|6611|10544|なかよし|나카요시|이자카야|닛폰바시|近鉄日本橋|||d|nakayoshi
2|curry|6608|10527|caffurio||이탈리안|닛폰바시|近鉄日本橋
2|curry|6664|10550|壺心||음식점|닛폰바시|近鉄日本橋||||츠보신 tsuboshin
4|okonomi|9676|9102|蛸亭||타코야키|후쿠시마|福島||||타코테이 takotei
4|curry|9765|9208|得正||음식점|니시우메다|西梅田|11:00-16:00||d|토쿠타다시 tokutadashi
4|izakaya|9919|9531|荒磯水産||이자카야|니시우메다|西梅田||||아리소스이산 arisosuisan
2|izakaya|6495|10321|八銭|핫센|이자카야|난바|難波|||d|hassen 하치센 hachisen
2|izakaya|6627|10342|北の家族||이자카야|닛폰바시|近鉄日本橋||||키타노카조쿠 kitanokazoku
1|curry|6637|10291|ザめしや24 千日前店|자메시야24|일식·식당|난바|なんば||||the meshiya 24 zameshiya24 자메시야24센니치마에텐 zameshiya24sennichimaeten
2|meat|6629|10486|焼肉五苑||야키니쿠|닛폰바시|近鉄日本橋||||야키니쿠고엔 yakinikugoen
2|izakaya|6653|10382|ジャンボ釣船 つり吉||이자카야|닛폰바시|近鉄日本橋|||d|janbo tsuri 잔보츠리부네츠리키치 janbotsuribunetsurikichi
1|sushi|6631|10231|回転すし日本一||스시|난바|なんば||||sushi 카이텐스시닛폰이치 kaitensushinipponichi
1|izakaya|6630|10219|赤垣屋||이자카야|난바|なんば||||아카가키야 akagakiya
1|ramen|6629|10153|どうとんぼり神座 戎橋店|도톤보리카무쿠라|라멘|난바|なんば||||doutonbori 도톤보리칸자에비스바시텐 doutonborikanzaebisubashiten dotonborikanzaebisubashiten
1|curry|6545|10226|治兵衛||음식점|난바|なんば||||치효에 chihyoue chihyoe
1|meat|6589|10224|焼肉一丁||야키니쿠|난바|なんば|||d|야키니쿠이치초우 yakinikuichichou yakinikuichicho
1|curry|6600|10223|岩崎塾||음식점|난바|なんば||||이와사키주쿠 iwasakijuku
1|curry|6606|10222|三間堂||일식·식당|난바|なんば||||미츠마도우 mitsumadou mitsumado
1|ramen|6645|10179|金龍ラーメン 戎橋筋店|킨류라멘|라멘|난바|なんば||||ramen 키무류라멘에비스바시스지텐 kimuryuuramenebisubashisujiten kimuryuramenebisubashisujiten
4|ramen|10554|10336|麺屋 國丸||면 요리|나카자키초|中崎町||||멘야쿠니마루 menyakunimaru
4|curry|10481|10241|六角鶏||일식·식당|우메다|大阪梅田||||롯카쿠니와토리 rokkakuniwatori
4|meat|10430|10243|炭火焼肉かんて|스미비야키니쿠칸테|야키니쿠|우메다|大阪梅田||||kante sumibiyakinikukante
4|izakaya|10427|10245|薩摩八郎|사츠마 하치로우|이자카야|우메다|大阪梅田||||satsuma hachirou
4|izakaya|10427|10261|だいぶつごろごろ|다이부츠고로고로|이자카야|우메다|大阪梅田||||daibutsugorogoro
4|curry|10393|10249|とり友||음식점|우메다|大阪梅田||||tori 토리토모 toritomo
4|izakaya|10389|10263|じゅうろく堂||이자카야|우메다|大阪梅田||||juuroku 주로쿠도우 juurokudou jurokudo
4|sushi|10370|10249|かどや|카도야|해산물|우메다|大阪梅田||||kadoya
4|asian|10326|10270|ケジョン82|케존82|한식|히가시우메다|東梅田||||kejon82
4|izakaya|10316|10279|Cassiwa||이자카야|히가시우메다|東梅田
4|izakaya|10301|10260|えこ贔屓|에코히이키|이자카야|히가시우메다|東梅田||||ekohiiki eko
4|curry|10296|10277|弁天別館|Bemten 벳칸|음식점|히가시우메다|東梅田||||benten annex bemten bekkan 벤텐벳칸 bentenbekkan
4|curry|10285|10281|にぎりののぶちゃん|니기리노노부찬|음식점|히가시우메다|東梅田||||nigirinonobuchan
4|asian|10281|10244|餃子の王将 阪急東通り店|교자노 오쇼|교자|히가시우메다|東梅田|11:00-22:30|||gyoza no ohsho ohsho 교자노오쇼한큐히가시도오리텐 gyouzanooushouhankyuuhigashidooriten gyozanoushohankyuhigashidoriten
4|curry|10279|10238|中村屋||음식점|히가시우메다|東梅田||||나카무라야 nakamuraya
4|curry|10267|10242|弁天本店||음식점|히가시우메다|東梅田||||벤텐혼텐 bentenhonten
4|izakaya|10283|10231|なごみ家||이자카야|히가시우메다|東梅田||||nagomi 나고미카 nagomika
4|sushi|10261|10212|市場すし|시장스시|스시|히가시우메다|東梅田||||sushi 시조스시 shijousushi shijosushi
4|meat|10287|10208|焼肉でっせ|야키니쿠뎃세|야키니쿠|히가시우메다|東梅田||||desse yakinikudesse
4|ramen|10301|10204|まんねん|만넨|면 요리|히가시우메다|東梅田||||mannen
4|izakaya|10298|10208|鳥貴族|토리키조쿠|야키토리|히가시우메다|東梅田|||d|torikizoku
4|curry|10358|10141|横綱 堂山店||음식점|우메다|大阪梅田||||요코즈나도야마텐 yokozunadouyamaten yokozunadoyamaten
4|curry|10429|10233|もんじゃ焼き 西屋||음식점|우메다|大阪梅田||||monja ki 몬자야키니시야 monjayakinishiya
4|curry|10448|10260|お魚くわえたどら猫||음식점|우메다|大阪梅田||||o kuwaetadora 오사카나쿠와에타도라네코 osakanakuwaetadoraneko
4|cafe|10700|10251|マリンカ|마린카|카페·간식|나카자키초|中崎町||||marinka
4|asian|10725|10257|龍華楼||중식|나카자키초|中崎町||||류하나로우 ryuuhanarou ryuhanaro
4|cafe|10822|10097|santa cafe||카페·간식|우메다|大阪梅田||||산타 카페
3|curry|9530|10725|井上||음식점|나니와바시|なにわ橋||||이노에 inoue inoe
4|curry|9871|10593|梅が枝食堂||일식·식당|미나미모리마치|南森町||||우메가에쇼쿠도우 umegaeshokudou umegaeshokudo
4|cafe|10001|10636|欅||카페·간식|미나미모리마치|南森町||||케야키 keyaki
4|curry|10100|10568|CielBleu||음식점|히가시우메다|東梅田
4|curry|10239|11051|てぃーあんだ|티안다|음식점|오기마치|扇町||||tianda
1|curry|6654|10108|おざわ|오자와|음식점|난바|なんば||||ozawa
1|cafe|6656|10098|ケニアの王様||카페·간식|난바|なんば||||keniano 케니아노오사마 kenianoousama kenianousama
1|izakaya|6686|10083|若葉||이자카야|난바|なんば||||와카바 wakaba
1|curry|6687|10115|ひゃくばん|햐쿠반|음식점|난바|なんば||||hyakuban
1|curry|6686|10148|コッテジ|콧테지|음식점|난바|なんば||||kotteji
1|asian|6751|10114|餃子の王将 戎橋店|교자노 오쇼|교자|난바|なんば||||gyoza no ohsho 교자노오쇼에비스바시텐 gyouzanooushouebisubashiten gyozanoushoebisubashiten
1|cafe|6761|10143|シナモロールカフェ|시나모로루카페|카페·간식|난바|なんば||||shinamororukafe
1|izakaya|6794|10088|甘太郎|아마타로|이자카야|난바|なんば|||d|amataro 아마타로우 amatarou
1|izakaya|6777|10098|saki||이자카야|난바|なんば||||사키
1|izakaya|6770|10091|さかい|사카이|이자카야|난바|なんば||||sakai
1|curry|6792|10070|ぼてじゅう|보테주우|음식점|난바|なんば|||d|botejuu
1|curry|6794|10156|友の||일식·식당|난바|なんば||||토모노 tomono
1|ramen|6775|10176|かすうどん|카스돈|우동|난바|なんば||||kasuudon kasudon
1|curry|6771|10183|フェローズ|페로즈|음식점|난바|なんば||||ferozu
1|curry|6775|10200|ひろの一本釣り||음식점|난바|なんば||||hirono ri 히로노잇폰즈리 hironoipponzuri
1|curry|6793|10214|新世界いっとく|신세카이잇토쿠|음식점|난바|なんば|||d|ittoku shinsekaiittoku
1|izakaya|6780|10216|だるま|다루마|이자카야|난바|なんば||||daruma
1|curry|6779|10240|夫婦善哉|메오토젠자이|음식점|난바|なんば|10:00-22:00|||meoto zenzai sato res 후후젠자이 fuufuzenzai fufuzenzai
1|ramen|6784|10309|無限ラーメン||라멘|닛폰바시|近鉄日本橋||||ramen 무겐라멘 mugenramen
1|curry|6778|10324|市場ずし|시장즈시|음식점|닛폰바시|近鉄日本橋|||d|zushi 시조즈시 shijouzushi shijozushi
1|curry|6772|10347|パステリア バンブ|파스테리아 반부|이탈리안|닛폰바시|近鉄日本橋||||pasuteria banbu
2|izakaya|6729|10449|あじどの|아지도노|이자카야|닛폰바시|近鉄日本橋||||ajidono
4|curry|9799|9870|たらふく|타라후쿠|음식점|기타신치|北新地|||d|tarafuku
4|curry|9788|9826|AMANTE||음식점|기타신치|北新地||||아만테
4|curry|9759|9788|ぬのや|누노야|음식점|기타신치|北新地||||nunoya
4|sushi|9736|9785|音羽別館||스시|기타신치|北新地||||오토와벳칸 otowabekkan
4|sushi|9760|9763|おらんく家||스시|기타신치|北新地||||oranku 오란쿠카 orankuka
4|curry|9773|9707|こてっぱん|코텟판|음식점|기타신치|北新地||||koteppan
4|curry|9761|9675|逢坂||음식점|기타신치|北新地||||오사카 ousaka osaka
4|curry|9768|9644|木曽路|키소지|일식·식당|기타신치|北新地||||kisoji 키소로 kisoro
4|curry|9784|9658|割烹松本||음식점|기타신치|北新地||||캇포마츠모토 kappoumatsumoto kappomatsumoto
4|meat|9789|9679|焼肉鶴兆||야키니쿠|기타신치|北新地||||야키니쿠츠루초우 yakinikutsuruchou yakinikutsurucho
1|curry|6523|9907|山賊||음식점|난바|なんば||||산조쿠 sanzoku
1|ramen|6532|9902|丸一屋||면 요리|난바|なんば||||마루이치야 maruichiya
1|asian|6521|9892|ぴたり|피타리|교자|난바|なんば||||pitari
1|izakaya|6532|9876|昭和ロマンス酒場||이자카야|난바|なんば||||romance sakaba romansu 쇼와로만스사카바 shouwaromansusakaba showaromansusakaba
1|curry|6531|9862|とり一番本舗||음식점|난바|なんば||||tori 토리이치반혼포 toriichibanhonpo
1|izakaya|6534|9839|八剣伝|핫켄덴|이자카야|난바|なんば|||d|hakkenden 야츠루기츠타에 yatsurugitsutae
1|izakaya|6614|9851|手羽だるま||이자카야|난바|なんば||||daruma 테바다루마 tebadaruma
1|curry|6619|9895|楽楽座||음식점|난바|なんば||||라쿠라쿠자 rakurakuza
1|curry|6623|9893|たかせ|타카세|음식점|난바|なんば||||takase
1|curry|6620|9911|たまき|타마키|음식점|난바|なんば||||tamaki
1|curry|6607|9930|ニ楽||음식점|난바|なんば||||니라쿠 niraku
1|asian|6634|9952|中央軒||중식|난바|なんば|||d|추오노키 chuuounoki chuonoki
1|curry|6627|9935|えんや|엔야|음식점|난바|なんば||||enya
1|izakaya|6623|9950|一富士||이자카야|난바|なんば||||이치후지 ichifuji
1|izakaya|6611|9958|はし清||이자카야|난바|なんば||||hashi 하시키요시 hashikiyoshi
1|izakaya|6622|9965|大丸屋||이자카야|난바|なんば||||다이마루야 daimaruya
1|curry|6612|9964|kyonkyon||음식점|난바|なんば||||쿈쿈
1|curry|6623|9970|七福||음식점|난바|なんば||||나나후쿠 nanafuku
1|ramen|6623|9974|つけ麺球児||라멘|난바|なんば||||tsuke 츠케멘큐지 tsukemenkyuuji tsukemenkyuji
1|curry|6626|9982|ささき|사사키|음식점|난바|なんば||||sasaki
1|curry|6622|10103|串皇||음식점|난바|なんば||||쿠시스메라기 kushisumeragi
1|curry|6643|10162|まこ家||음식점|난바|なんば||||mako 마코카 makoka
1|izakaya|6626|10186|DON||이자카야|난바|なんば||||돈
1|sushi|6627|10181|市場ずし|시장즈시|스시|난바|なんば|||d|zushi 시조즈시 shijouzushi shijozushi
1|curry|6645|10204|南一園||음식점|난바|なんば||||미나미이치엔 minamiichien
1|izakaya|6654|10202|赤から||이자카야|난바|なんば||||kara 아카카라 akakara
1|curry|6679|10200|イタリアントマト|이타리안토마토|이탈리안|난바|なんば||||itariantomato
4|curry|10246|9895|シャンデリアテーブル|샨데리아테부루|음식점|우메다|梅田||||shanderiateburu
0|cafe|8246|10094|Hard Rock Cafe||카페·간식|혼마치|本町||||카페
0|curry|8023|10354|digmeout ART&DINER||양식|사카이스지혼마치|堺筋本町
2|curry|6530|10535|利八|리하치|일식·식당|닛폰바시|日本橋|||d|rihachi
2|meat|6537|10460|新鮮ホルモン こいろり|코이로리|야키니쿠|닛폰바시|近鉄日本橋||||koirori horumon koirori 신센호루몬코이로리 shinsenhorumonkoirori
2|curry|6543|10429|天秤棒|텐빈보|음식점|닛폰바시|近鉄日本橋||||tenbinbo 텐빈보우 tenbinbou
2|asian|6540|10441|純ちゃん家の手作り餃子|준찬치노 테즈쿠리 교자|교자|닛폰바시|近鉄日本橋||||junchanchino tezukuri gyoza chan no ri 준찬카노테즈쿠리교자 junchankanotezukurigyouza junchankanotezukurigyoza
2|izakaya|6524|10439|蟻|아리|이자카야|닛폰바시|近鉄日本橋||||ari
2|cafe|6518|10442|マイウェイ|마이웨이|카페·간식|닛폰바시|近鉄日本橋||||my way maiwei
2|izakaya|6502|10452|笑和|쇼와|이자카야|닛폰바시|近鉄日本橋||||showa 에미와 emiwa
2|izakaya|6483|10452|楽がき|라쿠가키|이자카야|닛폰바시|近鉄日本橋||||rakugaki gaki
2|ramen|6436|10377|三佳屋||면 요리|난바|難波||||미카야 mikaya
2|curry|6390|10323|MARIO|카레우동|음식점|난바|難波
2|curry|6427|10351|いわま|이와마|음식점|난바|難波||||iwama
2|asian|6415|10300|梁亜楼||아시안|난바|難波||||야나아로우 yanaarou yanaaro
2|curry|6343|10327|海援隊沖縄 肝どん 難波店|카이엔타이 오키나와 치무돈|일식·식당|난바|難波||||kaientai okinawa chimudon don 우미타이오키나와칸돈난바텐 umitaiokinawakandonnanbaten
2|curry|6348|10336|くしよし本舗|쿠시요시 Hompo|음식점|난바|難波||||kushiyoshi hompo kushiyoshi 쿠시요시혼포 kushiyoshihonpo
2|curry|6345|10474|アーリオオージオ|아리오오지오|카레|난바|難波||||medicinal curry, aglio olio arioojio ariojio
2|asian|6337|10483|けむり屋|케무리야|중식|난바|難波|||d|kemuriya kemuri
2|cafe|6278|10703|バビロン|바비론|카페·간식|닛폰바시|日本橋||||babiron
2|curry|6318|10673|サロックながた|사롯쿠나가타|음식점|닛폰바시|日本橋||||sarokkunagata
2|ramen|6341|10683|極厚焼豚らーめん 天翔||라멘|닛폰바시|日本橋||||ramen 고쿠아츠시야키부타라멘아마가케 gokuatsushiyakibutaramenamagake
2|curry|6373|10686|浪速屋||음식점|닛폰바시|日本橋||||나니와야 naniwaya
2|curry|6383|10702|ニューダルニー|뉴다루니|카레|닛폰바시|日本橋||||nyudaruni
2|cafe|6399|10703|サンバード|산바도|카페·간식|닛폰바시|日本橋||||sanbado
2|curry|6404|10690|黒門豚美人||음식점|닛폰바시|日本橋||||쿠로몬부타비진 kuromonbutabijin
2|curry|6427|10688|さくら|사쿠라|음식점|닛폰바시|日本橋||||sakura
2|sushi|6431|10688|やまと屋|야마토야|스시|닛폰바시|日本橋|||d|yamato yamatoya
2|meat|6479|10717|焼肉神戸屋|야키니쿠고베야|야키니쿠|닛폰바시|日本橋||||야키니쿠코베야 yakinikukoubeya yakinikukobeya
2|ramen|6455|10687|煮干しらーめん玉五郎||라멘|닛폰바시|日本橋|||d|shiramen 니보시시라멘다마고로우 niboshishiramendamagorou niboshishiramendamagoro
2|cafe|6467|10690|カサブランカ|카사부란카|카페·간식|닛폰바시|日本橋||||kasaburanka
2|curry|6486|10709|黒門さぬき市場|구로몬사누키시장|음식점|닛폰바시|日本橋||||sanuki 쿠로몬사누키시조우 kuromonsanukishijou kuromonsanukishijo
2|curry|6495|10710|吉村||음식점|닛폰바시|日本橋||||요시무라 yoshimura
2|sushi|6551|10688|浜藤||해산물|닛폰바시|日本橋||||하마후지 hamafuji
2|sushi|6579|10693|玄品ふぐ||해산물|닛폰바시|日本橋|12:00-22:30||d|fugu 겐힌후구 genhinfugu
2|cafe|6617|10749|IBUKI||카페·간식|닛폰바시|日本橋||||이부키
2|sushi|6616|10742|黒門寿司|구로몬 시장|스시|닛폰바시|日本橋||||쿠로몬스시 kuromonsushi
1|izakaya|6507|9967|鳥貴族|토리키조쿠|야키토리|난바|なんば|||d|torikizoku
1|curry|6545|9941|吉鳥||음식점|난바|なんば||||요시토리 yoshitori
1|curry|6628|10123|わなか|와나카|일식·식당|난바|なんば|||d|takoyaki doraku wanaka namba wanaka
1|izakaya|6688|10170|のりを|노리오|이자카야|난바|なんば|||d|norio
1|izakaya|6684|10181|土間土間|도마도마|이자카야|난바|なんば|||d|doma-doma domadoma
4|curry|9848|9436|寺尾 大阪店||음식점|니시우메다|西梅田|11:30-23:00|||테라오오오사카텐 teraooosakaten teraoosakaten
4|izakaya|9839|9353|甘太郎|아마타로|이자카야|니시우메다|西梅田|||d|amataro amatarou 아마타로우
4|curry|9764|9202|和牛の郷||음식점|니시우메다|西梅田||||와규노사토 wagyuunosato wagyunosato
2|cafe|6107|10027|ホークス|호쿠스|카페·간식|난바|難波||||hokusu
1|curry|6751|10107|晴屋||음식점|난바|なんば|||d|하레야 hareya
1|curry|6804|10175|割烹かわせ||음식점|난바|なんば||||kawase 캇포카와세 kappoukawase kappokawase
1|izakaya|6808|10196|牧水||이자카야|난바|なんば||||보쿠스이 bokusui
1|curry|6823|10211|たこ八||음식점|난바|なんば|||d|tako 타코하치 takohachi
1|curry|6808|10207|割烹錦水||음식점|난바|なんば||||캇포니시키스이 kappounishikisui kapponishikisui
1|curry|6809|10219|横綱||음식점|난바|なんば|||d|요코즈나 yokozuna
1|izakaya|6830|10221|たこ政||이자카야|난바|なんば||||tako 타코세이 takosei
1|izakaya|6839|10216|蒼の風||이자카야|난바|なんば||||아오노카제 aonokaze
1|curry|6861|10212|薩摩っ子||음식점|난바|なんば||||사츠맛코 satsumakko
1|curry|6882|10217|コナモン ミュージアム|코나몬 뮤지아무|음식점|난바|なんば||||dotombori konamon museum konamon myujiamu
1|curry|6885|10226|づぼらや|즈보라야|음식점|난바|なんば||||kibouken ramen zuboraya
1|curry|6862|10263|十八番||음식점|난바|なんば||||주하치반 juuhachiban juhachiban
1|curry|6879|10263|たよし|타요시|음식점|난바|なんば|||d|tayoshi
1|meat|6878|10269|焼肉いろりや|야키니쿠이로리야|야키니쿠|난바|なんば||||iroriya yakinikuiroriya
1|sushi|6883|10255|廻る元禄寿司||스시|난바|なんば|||d|廻る元禄寿司 genroku sushi 메구루겐로쿠스시 megurugenrokusushi
1|curry|6880|10298|くれおーる|쿠레오루|일식·식당|닛폰바시|近鉄日本橋||||creo-ru takoyaki kureoru
1|sushi|6878|10315|かに道楽|카니 도라쿠|해산물|닛폰바시|近鉄日本橋|||d|kani douraku kani doraku kanidouraku kani
1|curry|6861|10307|四天王|시텐노|음식점|닛폰바시|近鉄日本橋||||시텐노우 shitennou shitenno
1|ramen|6856|10321|金久右衛門|킨구에몬 라면|라멘|닛폰바시|近鉄日本橋||||kingemon dotombori 키무큐에몬 kimukyuuemon kimukyuemon
1|curry|6853|10305|ぎふや|기후야|음식점|닛폰바시|近鉄日本橋|||d|gifuya
1|izakaya|6851|10321|たよし|타요시|이자카야|닛폰바시|近鉄日本橋|||d|tayoshi
1|curry|6834|10324|きりん寺 千日前店|아부라 소바 키린지 센니치마에|음식점|닛폰바시|近鉄日本橋||||abura soba kirinji sennichimae kirin 키린테라센니치마에텐 kirinterasennichimaeten
1|curry|6840|10322|たこ昌||음식점|닛폰바시|近鉄日本橋||||tako 타코아키라 takoakira
1|curry|6826|10308|就章魚燒整隻的!!500日||음식점|닛폰바시|近鉄日本橋||||타코세이세키테키!!500니치 takoseisekiteki 500nichi
1|curry|6795|10307|花丸軒|하나마루켄|음식점|닛폰바시|近鉄日本橋||||하나마루노키 hanamarunoki
1|meat|6789|10331|大阪ステーキ|오사카스테키|스테이크|닛폰바시|近鉄日本橋||||suteki 오오사카스테키 oosakasuteki osakasuteki
1|curry|6803|10349|水魚の喜||음식점|닛폰바시|近鉄日本橋||||스이교노키 suigyonoki
1|curry|6788|10338|八苑||음식점|닛폰바시|近鉄日本橋||||하치엔 hachien
1|curry|6804|10363|花心||음식점|닛폰바시|近鉄日本橋||||카신 kashin
1|curry|6806|10372|食道園||음식점|닛폰바시|近鉄日本橋|||d|쇼쿠도엔 shokudouen shokudoen
1|curry|6803|10381|Rucola||음식점|닛폰바시|近鉄日本橋
2|curry|6733|10546|常の山||음식점|닛폰바시|近鉄日本橋||||츠네노야마 tsunenoyama
4|cafe|10679|9941|WIRED CAFE||카페·간식|우메다|大阪梅田||||카페
4|curry|10674|9920|田舎そば|이나카소바|음식점|우메다|大阪梅田||||inakasoba soba
4|meat|10670|9902|旅籠|하타고|야키니쿠|우메다|大阪梅田|17:00-23:15|||hatago rikimaru group
4|cafe|10780|9993|UMEDA BOX CAFE＆SPACE||카페·간식|우메다|大阪梅田||||우메다
4|curry|10773|9938|Doors||음식점|우메다|大阪梅田
4|curry|10761|9868|炉端長屋一一|이치이치|음식점|우메다|大阪梅田||||ichiichi 로바타나가야이치이치 robatanagayaichiichi
4|curry|10762|9853|ヤマハチ商店|야마하치 쇼텐|음식점|우메다|大阪梅田||||yamahachi shoten yamahachi yamahachishouten
4|curry|10760|9847|口八丁|쿠치핫초|음식점|우메다|大阪梅田||||kuchihatcho 쿠치핫초우 kuchihatchou
4|curry|10875|10490|より道||음식점|나카자키초|中崎町||||yori 요리미치 yorimichi
4|curry|10241|10009|Buzz||음식점|히가시우메다|東梅田
4|ramen|10242|10025|うどん しのぶ庵 梅田店|우동 시노부안 우메다|우동|히가시우메다|東梅田||||udon shinobuan umeda udon shinobu 우돈시노부안우메다텐 udonshinobuanumedaten
4|curry|10250|10068|カンパーニュ|칸파뉴|음식점|히가시우메다|東梅田||||kanpanyu
4|izakaya|10237|10077|アレグレ|아레구레|이자카야|히가시우메다|東梅田|11:30-23:30|||aregle aregure
4|izakaya|10238|10065|赤とんぼ|아카톤보|이자카야|히가시우메다|東梅田||||akatonbo tonbo
4|okonomi|10225|10045|ゆかり 富国ビル店|유카리|오코노미·철판|히가시우메다|東梅田||||yukari yukarichan yukari biru 유카리후코쿠비루텐 yukarifukokubiruten
4|okonomi|10253|10088|美舟|미후네|오코노미·철판|히가시우메다|東梅田||||mifune 요시후네 yoshifune
4|curry|10266|10099|珍竹林||일식·식당|히가시우메다|東梅田|||d|친치쿠린 chinchikurin
4|meat|10254|10113|牛角 梅田阪急東通り店|규카쿠|야키니쿠|히가시우메다|東梅田||||gyu-kaku gyukaku 우시카쿠메다한큐히가시도오리텐 ushikakuumedahankyuuhigashidooriten ushikakumedahankyuhigashidoriten
4|curry|10278|10144|BeeRUSH||음식점|히가시우메다|東梅田
4|meat|10279|10126|焼肉一丁||야키니쿠|히가시우메다|東梅田|||d|야키니쿠이치초우 yakinikuichichou yakinikuichicho
4|ramen|10295|10157|白寿 梅田店|하쿠주|라멘|히가시우메다|東梅田||||hakuju 하쿠주메다텐 hakujuumedaten hakujumedaten
4|curry|10311|10139|横綱ガーデン||음식점|히가시우메다|東梅田||||gaden 요코즈나가덴 yokozunagaden
4|izakaya|10332|10149|口福ノ美味イ鶏|코후쿠노마이토리|이자카야|히가시우메다|東梅田||||koufukunoumaitori 쿠치후쿠노비미이니와토리 kuchifukunobimiiniwatori
4|izakaya|10342|10145|八銭||이자카야|히가시우메다|東梅田|||d|하치센 hachisen
2|izakaya|6539|10267|風雅||이자카야|난바|難波||||후가 fuuga fuga
2|okonomi|6548|10305|ゆかり 千日前店|유카리|오코노미·철판|난바|難波||||yukari 유카리센니치마에텐 yukarisennichimaeten
1|curry|6738|10202|中納言||음식점|난바|なんば||||추나곤 chuunagon chunagon
1|cafe|6740|10224|Alcyon||카페·간식|난바|なんば
1|curry|6753|10210|串の坊||음식점|난바|なんば||||쿠시노보우 kushinobou kushinobo
1|ramen|6760|10237|ふじい|후지이|면 요리|난바|なんば||||fujii
1|curry|6773|10218|銀◯||일식·식당|난바|なんば||||gin
1|curry|6782|10247|割烹浅草||음식점|난바|なんば||||캇포아사쿠사 kappouasakusa kappoasakusa
1|izakaya|6826|10215|酔焼家||이자카야|난바|なんば||||요이쇼카 yoishouka yoishoka
1|curry|6814|10239|えび家||음식점|난바|なんば||||ebi 에비카 ebika
1|meat|6812|10255|松坂牛焼肉|Matsuzakagyu, 야키니쿠 M, 혼젠지 요코초|야키니쿠|난바|なんば||||matsuzakagyu, yakiniku m, honzenji yokocho 마츠사카우시야키니쿠 matsusakaushiyakiniku
1|curry|6812|10261|然ちゃん||음식점|난바|なんば||||chan 시카찬 shikachan
1|curry|6812|10270|銀家||음식점|난바|なんば||||긴카 ginka
1|okonomi|6823|10269|お好み焼三平||오코노미·철판|난바|なんば||||오코노미쇼산페이 okonomishousanpei okonomishosanpei
1|curry|6812|10278|コスコス|코스코스|음식점|난바|なんば||||kosukosu
1|curry|6822|10282|吟音||음식점|닛폰바시|近鉄日本橋||||긴오토 ginoto
1|curry|6813|10292|水かけ茶屋||음식점|닛폰바시|近鉄日本橋||||kake 미즈카케차야 mizukakechaya
1|curry|6812|10298|ほてい|호테이|음식점|닛폰바시|近鉄日本橋||||hotei
1|curry|6823|10296|二和鳥||음식점|닛폰바시|近鉄日本橋||||니와토리 niwatori
1|curry|6806|10301|美加佐||음식점|닛폰바시|近鉄日本橋||||미카사 mikasa
1|curry|6888|10319|たこ将軍||음식점|닛폰바시|近鉄日本橋|||d|tako 타코쇼군 takoshougun takoshogun
1|curry|6923|10320|あっちち本舗||음식점|닛폰바시|近鉄日本橋|||d|atchichi 앗치치혼포 atchichihonpo
1|curry|6885|10337|ぼんくら家||음식점|닛폰바시|近鉄日本橋|11:00-23:55|||bonkura 본쿠라카 bonkuraka
1|curry|6888|10352|みつる|미츠루|음식점|닛폰바시|近鉄日本橋||||mitsuru
1|curry|6883|10359|一休||음식점|닛폰바시|近鉄日本橋||||잇큐우 ikkyuu ikkyu
1|curry|6883|10367|昌慶苑||음식점|닛폰바시|近鉄日本橋||||아키라케이엔 akirakeien
1|curry|6883|10376|わらい|와라이|음식점|닛폰바시|近鉄日本橋|||d|warai
1|ramen|6886|10436|金龍ラーメン|킨류라멘|라멘|닛폰바시|近鉄日本橋|||d|kinryu ramen ramen 키무류라멘 kimuryuuramen kimuryuramen
1|curry|6883|10466|けー坊||음식점|닛폰바시|近鉄日本橋||||케보우 kebou kebo
1|curry|6862|10507|カレーハウス T&A|카레하우스 T&A|카레|닛폰바시|近鉄日本橋||||karehausu t a
1|curry|6886|10514|奴茶屋||음식점|닛폰바시|近鉄日本橋|||d|야츠차야 yatsuchaya
1|sushi|6886|10508|すし翔||스시|닛폰바시|近鉄日本橋||||sushi 스시쇼우 sushishou sushisho
1|meat|6863|10514|焼肉福家||야키니쿠|닛폰바시|近鉄日本橋||||야키니쿠후케 yakinikufuke
1|ramen|6884|10535|刀削麺||면 요리|닛폰바시|日本橋||||카타나케즈멘 katanakezumen
1|curry|6884|10542|年年歳歳||음식점|닛폰바시|日本橋||||넨넨사이사이 nennensaisai
2|cafe|6866|10630|TONI ONE||카페·간식|닛폰바시|日本橋||||토니 오네
2|asian|6732|10579|香港楼||중식|닛폰바시|近鉄日本橋||||혼콘로우 honkonrou honkonro
2|curry|6809|10631|ふく伝||음식점|닛폰바시|日本橋||||fuku 후쿠덴 fukuden
2|curry|6673|10691|日本橋食堂|닛폰바시식당|일식·식당|닛폰바시|日本橋||||니혼바시쇼쿠도우 nihonbashishokudou nihonbashishokudo
2|meat|6721|10731|情熱ホルモン||야키니쿠|닛폰바시|日本橋|||d|horumon 조네츠호루몬 jounetsuhorumon jonetsuhorumon
2|okonomi|6723|10820|たこ焼きえびす|타코야키에비스|타코야키|닛폰바시|日本橋||||takoyaki ebisu tako kiebisu
2|curry|6732|10798|いずみカリー|이즈미카리|카레|닛폰바시|日本橋||||izumikari
2|izakaya|6730|10769|新世界いっとく|신세카이잇토쿠|이자카야|닛폰바시|日本橋|||d|ittoku shinsekaiittoku
2|izakaya|6761|10751|森商店||이자카야|닛폰바시|日本橋||||모리쇼텐 morishouten morishoten
2|curry|6767|10697|古里庵||음식점|닛폰바시|日本橋||||후루사토안 furusatoan
1|curry|6807|10070|ぷちローザ|푸치로자|프렌치|난바|なんば||||puchiroza
1|izakaya|6807|10088|贔屓屋|히이키야|이자카야|난바|なんば|||d|hiikiya
1|cafe|6806|10096|ajinoya||카페·간식|난바|なんば||||아지노야
1|curry|6807|10113|月光仮面||음식점|난바|なんば||||겟코카멘 gekkoukamen gekkokamen
1|curry|6862|10112|鶴橋風月|츠루하시 후게츠|음식점|난바|なんば|||d|tsuruhashi fugetsu ideaosaka 츠루하시카즈키 tsuruhashikazuki
1|meat|6881|10070|情熱 ホルモン||야키니쿠|난바|なんば|||d|horumon 조네츠호루몬 jounetsuhorumon jonetsuhorumon
1|ramen|6859|10068|はり重うどん||우동|난바|なんば||||harijyu hari udon 하리주돈 harijuuudon harijuudon
1|izakaya|6926|10102|えこひいき|에코히이키|이자카야|난바|なんば|||d|ekohiiki
1|cafe|6975|10142|心斎橋ミツヤ|신사이바시미츠야|카페·간식|난바|なんば|||d|mitsuya shinsaibashimitsuya
1|izakaya|7042|10159|とり焼き処誠平鳥||이자카야|난바|なんば||||tori ki 토리야키쇼마코토히라토리 toriyakishomakotohiratori
1|curry|7048|10094|燒肉一丁||음식점|난바|なんば|17:00-23:00|||니쿠이치초우 nikuichichou nikuichicho
1|ramen|7044|10104|わら屋|와라야|면 요리|난바|なんば||||wara waraya
1|curry|7044|10100|えびす|에비스|음식점|난바|なんば|||d|ebisu
1|ramen|7029|10082|ラーメンまこと屋|라멘마코토야|라멘|난바|なんば||||ramenmakoto ramenmakotoya
1|meat|7030|10065|本陣||야키니쿠|난바|なんば||||혼진 honjin
1|cafe|7030|10086|珈琲カミン|커피카민|카페·간식|난바|なんば||||kamin 코히카민 kohikamin
1|meat|7103|10159|大山||스테이크|신사이바시|心斎橋||||오오야마 ooyama oyama
0|curry|7131|10110|パスタリアーノ|파스타리아노|음식점|신사이바시|心斎橋||||pasutariano
0|asian|7180|10106|紅虎軒||중식|신사이바시|心斎橋||||베니토라노키 benitoranoki
0|curry|7201|10092|Pranzo||음식점|신사이바시|心斎橋
0|izakaya|7206|10144|串カツだるま|쿠시카츠다루마|쿠시카츠|신사이바시|心斎橋||||katsudaruma kushikatsudaruma
0|curry|7202|10198|ずんどう屋|즌도야|음식점|신사이바시|心斎橋||||zundou zundouya zundoya
0|cafe|7181|10203|英国屋||카페·간식|신사이바시|心斎橋||||에이코쿠야 eikokuya
0|curry|7210|10118|colors||음식점|신사이바시|心斎橋
0|ramen|7477|10119|神座|카무쿠라|면 요리|신사이바시|心斎橋|||d|kamukura 칸자 kanza
0|asian|7539|10131|中華九||중식|신사이바시|心斎橋||||추카큐우 chuukakyuu chukakyu
0|izakaya|7565|10127|和民|와타미|이자카야|신사이바시|心斎橋|||d|watami 카즈타미 kazutami
0|izakaya|7571|10126|天狗|텐구|이자카야|신사이바시|心斎橋||||tengu
0|curry|7575|10156|和楽||음식점|신사이바시|心斎橋|||d|와라쿠 waraku
0|curry|7648|10124|ポポラマーマ|포포라마마|음식점|신사이바시|心斎橋|||d|poporamama
0|meat|7667|10128|とんかつがんこ|돈카츠간코|돈카츠|신사이바시|心斎橋||||tonkatsuganko 톤카츠간코
0|sushi|7660|10132|元禄寿司 心斎橋店|겐로쿠 스시|스시|신사이바시|心斎橋||||genrokuzushi 겐로쿠스시신사이바시텐 genrokusushishinsaibashiten
0|ramen|7766|10134|つけ麺 つじ田||라멘|신사이바시|心斎橋||||tsuke tsuji 츠케멘츠지타 tsukementsujita
0|curry|7766|10156|そばよし|소바요시|음식점|신사이바시|心斎橋|||d|sobayoshi
0|ramen|7801|10127|ラーメン宝製麺||라멘|신사이바시|心斎橋||||ramen 라멘타카라세이멘 ramentakaraseimen
0|curry|7804|10121|せんば食堂|센바식당|일식·식당|신사이바시|心斎橋||||senba 센바쇼쿠도우 senbashokudou senbashokudo
0|izakaya|7800|10139|居酒屋豆助||이자카야|신사이바시|心斎橋||||이자카야마메스케 izakayamamesuke
0|curry|7836|10135|La Pausa||음식점|신사이바시|心斎橋||||파우사
0|curry|7862|10119|梅の花||음식점|신사이바시|心斎橋||||우메노하나 umenohana
0|cafe|7910|10133|GENMAI Cafe||카페·간식|혼마치|本町||||겐마이 카페
0|curry|8058|10160|鉄なべ||음식점|혼마치|本町||||nabe 테츠나베 tetsunabe
1|izakaya|6739|10238|できる屋|데키루야|이자카야|난바|なんば||||dekiru dekiruya
1|curry|6755|10325|ゆかり|유카리|음식점|닛폰바시|近鉄日本橋|||d|yukari
1|curry|6935|10319|びん蛸||음식점|닛폰바시|近鉄日本橋||||bin 빈타코 bintako
1|curry|6932|10345|明陽軒||음식점|닛폰바시|近鉄日本橋||||아키라히노키 akirahinoki
1|curry|6962|10400|すたんど割烹にほん||음식점|닛폰바시|近鉄日本橋||||sutando nihon 스탄도캇포니혼 sutandokappounihon sutandokapponihon
1|curry|6951|10414|しゃぶ舞||음식점|닛폰바시|近鉄日本橋||||shabu 샤부마이 shabumai
1|sushi|6932|10460|車鮨||스시|닛폰바시|近鉄日本橋||||쿠루마스시 kurumasushi
1|curry|6933|10498|いそふく|이소후쿠|음식점|닛폰바시|近鉄日本橋||||isofuku
1|curry|6951|10534|まんぷく市場|만푸쿠시장|음식점|닛폰바시|日本橋||||manpuku 만푸쿠시조우 manpukushijou manpukushijo
1|ramen|6926|10516|四川牛肉麺||면 요리|닛폰바시|日本橋||||시센규니쿠멘 shisengyuunikumen shisengyunikumen
1|curry|6949|10544|えびす|에비스|음식점|닛폰바시|日本橋|||d|ebisu
2|curry|6927|10596|つるとんたん|츠루톤탄|음식점|닛폰바시|日本橋|11:00-32:00||d|tsurutontan
1|curry|6967|10594|東京チカラめし|토쿄 치카라메시|음식점|닛폰바시|日本橋|||d|tokyo chikarameshi chikarameshi toukyouchikarameshi
1|curry|6980|10600|きぶんや|키분야|음식점|닛폰바시|日本橋||||kibunya
1|curry|7225|10644|山内農場||음식점|나가호리바시|長堀橋||||야마우치노조우 yamauchinoujou yamauchinojo
1|curry|7295|10611|船場カリー||카레|나가호리바시|長堀橋|||d|kari 후나바카리 funabakari
1|sushi|7041|10240|夜あけ寿司||스시|난바|なんば||||daiki planning ake 요루아케스시 yoruakesushi
1|curry|7042|10305|jyujyu||음식점|닛폰바시|近鉄日本橋
1|curry|7039|10322|からから|카라카라|음식점|닛폰바시|近鉄日本橋||||karakara
1|sushi|7024|10438|さかえすし|사카에스시|스시|닛폰바시|近鉄日本橋||||sakaesushi
1|curry|7037|10448|カルビ家||음식점|닛폰바시|近鉄日本橋||||karubi 카루비카 karubika
1|curry|7021|10474|炭火家神楽||음식점|닛폰바시|日本橋||||스미비카카구라 sumibikakagura
1|sushi|7037|10531|すしはな|스시하나|스시|닛폰바시|日本橋||||sushihana
1|curry|7019|10555|龍鳳||음식점|닛폰바시|日本橋||||류호우 ryuuhou ryuho
1|curry|7034|10583|長黎徳||음식점|닛폰바시|日本橋||||초하지무토쿠 chouhajimutoku chohajimutoku
1|curry|6962|10589|一雅|야키니쿠 이치마사|음식점|닛폰바시|日本橋||||yakiniku ichimasa 카즈마사 kazumasa
1|curry|6790|10412|MADEYA||이탈리안|닛폰바시|近鉄日本橋||||마데야
4|curry|9442|10565|志津可||음식점|나니와바시|なにわ橋||||시즈카 shizuka
1|ramen|6797|10176|ラー麺ずんどう屋 難波えびす橋店||면 요리|난바|なんば||||ra zundou ebisu 라멘즌도야난바에비스쿄텐 ramenzundouyananbaebisukyouten ramenzundoyananbaebisukyoten
1|meat|6777|10207|松阪牛焼肉M||야키니쿠|난바|なんば||||마츠사카우시야키니쿠M matsusakaushiyakinikum
2|curry|6838|10531|道頓堀つぼみ|도톤보리츠보미|음식점|닛폰바시|近鉄日本橋||||tsubomi doutonboritsubomi dotonboritsubomi
2|izakaya|6794|10527|鉄くん|테츠 쿤|이자카야|닛폰바시|近鉄日本橋||||tetsu-kun kun
0|ramen|7664|10115|一風堂|잇푸도|라멘|신사이바시|心斎橋|11:00-25:00||d|ippudo 잇푸도우 ippuudou
0|asian|7478|10096|アリーズキッチン|아리즈킷친|아시안|신사이바시|心斎橋||||ali's kitchen arizukitchin
0|curry|7482|10099|イルキャンティ|이루캰티|음식점|신사이바시|心斎橋||||irukyanti
1|izakaya|7030|10172|いこや|이코야|이자카야|난바|なんば||||ikoya
1|curry|7029|10207|しゃぶKAZZ|샤부KAZZ|음식점|난바|なんば||||shabukazz
1|curry|7048|10176|牛吾||음식점|난바|なんば||||우시와레 ushiware
1|curry|7054|10223|串処最上||음식점|난바|なんば||||mogami shinsaibashi 쿠시쇼사이조우 kushishosaijou kushishosaijo
1|sushi|7080|10243|神代||스시|신사이바시|心斎橋||||kamiyo 카미요
1|curry|7094|10267|田門|야키니쿠 롯코|음식점|신사이바시|心斎橋||||yakiniku rokko 타몬 tamon
1|curry|7120|10260|たこ丸||음식점|신사이바시|心斎橋||||tako 타코마루 takomaru
1|cafe|7118|10321|沙羅||카페·간식|신사이바시|心斎橋||||사라 sara
1|curry|7136|10425|吉しや||음식점|나가호리바시|長堀橋||||shiya 키치시야 kichishiya
1|izakaya|7184|10461|さかえ|사카에|이자카야|나가호리바시|長堀橋|||d|sakae
1|curry|7204|10502|デジカルビ|데지카루비|음식점|나가호리바시|長堀橋||||dejikarubi
1|curry|7183|10552|NAGAO||음식점|나가호리바시|長堀橋||||나가오
1|meat|7183|10587|焼肉マル|마루 와규|야키니쿠|나가호리바시|長堀橋||||yakiniku maru maru 야키니쿠마루
1|cafe|7201|10651|珈人||카페·간식|나가호리바시|長堀橋||||jin
1|curry|7266|10523|利八||음식점|나가호리바시|長堀橋|||d|리하치 rihachi
1|curry|7280|10537|ひょうたん|효탄|음식점|나가호리바시|長堀橋||||hyoutan hyotan
1|curry|7324|10544|かむろ|카무로|음식점|나가호리바시|長堀橋||||kamuro
0|curry|7360|10540|ベジテジヤ|베지테지야|음식점|나가호리바시|長堀橋||||bejitejiya
1|izakaya|7360|10588|七ふく神||이자카야|나가호리바시|長堀橋||||fuku 나나후쿠신 nanafukushin
4|cafe|10939|9900|mus||카페·간식|나카쓰|中津
4|ramen|10949|9873|源龍ラーメン|겐류 라멘|라멘|나카쓰|中津||||genryu ramen ramen 미나모토류라멘 minamotoryuuramen minamotoryuramen
4|ramen|10972|9918|麺や輝 中津店||면 요리|나카쓰|中津||||멘야테루나카츠텐 menyaterunakatsuten
4|izakaya|10910|9595|えこひいき|에코히이키|이자카야|나카쓰|中津|||d|ecohiiki ekohiiki
4|ramen|10995|9592|麺屋 メンヤ ニュークラシック|멘야 멘야 뉴쿠라싯쿠|면 요리|나카쓰|中津||||menya menya nyukurashikku
4|asian|10997|9583|シャリマール|샤리마루|아시안|나카쓰|中津||||shalimar sharimaru
4|curry|10981|9571|串まん|쿠시만|음식점|나카쓰|中津||||kushiman man
4|curry|10994|9567|ビストロ・ド・ヨシモト|비스토로・도・요시모토|프렌치|나카쓰|中津||||bistro de yoshimoto bd yoshimoto bisutoro do yoshimoto
4|curry|10970|10090|いろは|이로하|일식·식당|나카쓰|中津|||d|iroha
0|cafe|8381|10610|Holly's Cafe||카페·간식|사카이스지혼마치|堺筋本町|||d|hollys corp 카페
0|cafe|8335|10482|ベローチェ|베로체|카페·간식|사카이스지혼마치|堺筋本町||||beroche
4|ramen|9886|9162|饂飩四国||면 요리|니시우메다|西梅田||||우돈시코쿠 udonshikoku
3|curry|8454|11183|上等カレー||카레|사카이스지혼마치|堺筋本町|||d|kare 조토카레 joutoukare jotokare
3|ramen|8486|11184|晴|하루|소바|사카이스지혼마치|堺筋本町||||haru 하레 hare
3|curry|8336|11121|えい吉||음식점|사카이스지혼마치|堺筋本町||||에이키치 eikichi
3|sushi|8336|11143|ふぐとら|후구토라|해산물|사카이스지혼마치|堺筋本町||||fugutora
3|curry|8361|11239|馳走庵||음식점|다니마치욘초메|谷町四丁目|||d|치소안 chisouan chisoan
3|cafe|8358|11290|ボップイン|봇푸인|카페·간식|다니마치욘초메|谷町四丁目||||boppuin
3|curry|8328|11433|絶||카레|다니마치욘초메|谷町四丁目
3|curry|8321|11671|つるまる饂飩||음식점|다니마치욘초메|谷町四丁目|||d|tsurumaru 츠루마루돈 tsurumaruudon tsurumarudon
3|curry|8318|11707|MONACO||음식점|다니마치욘초메|谷町四丁目
3|izakaya|8291|11700|和民|와타미|이자카야|다니마치욘초메|谷町四丁目|||d|watami 카즈타미 kazutami
3|curry|8287|11758|わい家||음식점|다니마치욘초메|谷町四丁目||||wai 와이카 waika
3|izakaya|8275|11755|どやどや|도야도야|이자카야|다니마치욘초메|谷町四丁目|||d|doyadoya
4|izakaya|9256|10176|ミオバル|미오바루|이자카야|요도야바시|淀屋橋||||miobaru
2|cafe|6197|10130|TOWER’S CAFE||카페·간식|난바|難波||||카페
1|curry|7147|10253|光月||음식점|신사이바시|心斎橋||||코즈키 kouzuki kozuki
1|curry|7152|10247|たこ将軍||음식점|신사이바시|心斎橋|||d|tako 타코쇼군 takoshougun takoshogun
1|sushi|7160|10245|美家古|미야코|스시|신사이바시|心斎橋||||miyako 비카이니시에 bikainishie
0|asian|7170|10227|たか鳥||중식|신사이바시|心斎橋|||d|takatorishinsaibashi taka 타카토리
0|izakaya|7178|10195|冗談酒場||이자카야|신사이바시|心斎橋||||조단사카바 joudansakaba jodansakaba
0|curry|7205|10278|オステリアルーチェ|오스테리아루체|음식점|신사이바시|心斎橋||||osuteriaruche
0|curry|7206|10289|ナザール|나자루|음식점|신사이바시|心斎橋||||nazar turkish restaurant nazaru
1|curry|7181|10269|タコタコキング|타코타코킨구|음식점|신사이바시|心斎橋||||takotakokingu
1|asian|7204|10308|三笠||중식|신사이바시|心斎橋||||미카사 mikasa
1|curry|7204|10326|魚はん||음식점|신사이바시|心斎橋||||han 사카나한 sakanahan
1|curry|7230|10347|北の漁場||음식점|신사이바시|心斎橋||||키타노교조우 kitanogyojou kitanogyojo
0|curry|7266|10324|SONAMU||음식점|신사이바시|心斎橋||||소나무
0|curry|7264|10340|てんま|텐마|음식점|신사이바시|心斎橋|||d|tenma
0|izakaya|7281|10328|かき小屋||이자카야|신사이바시|心斎橋||||kaki 카키코야 kakikoya
0|curry|7303|10341|いろは|이로하|음식점|신사이바시|心斎橋|||d|iroha
0|curry|7323|10343|ファンタジスタ|판타지스타|음식점|신사이바시|心斎橋||||fantajisuta
0|curry|7328|10345|徳川||음식점|신사이바시|心斎橋||||토쿠가와 tokugawa
0|asian|7340|10329|はてな|하테나|아시안|신사이바시|心斎橋|05:30-26:00|||hatena thai restaurant hatena
0|curry|7344|10328|Ola Tacos||양식|신사이바시|心斎橋
0|curry|7371|10285|大成閣||음식점|신사이바시|心斎橋||||타이세이 taisei
0|ramen|7349|10344|大阪麦風|바쿠후우|라멘|신사이바시|心斎橋||||bakufuu 오오사카무기후우 oosakamugifuu osakamugifu
0|curry|7363|10359|牛のひげ||음식점|나가호리바시|長堀橋||||nohige 우시노히게 ushinohige
0|meat|7362|10428|焼肉味希||야키니쿠|나가호리바시|長堀橋||||야키니쿠미마레 yakinikumimare
0|curry|7399|10449|雷音||음식점|나가호리바시|長堀橋||||카미나리온 kaminarion
0|curry|7439|10426|近江屋||음식점|나가호리바시|長堀橋||||오미야 oumiya omiya
0|curry|7440|10455|吉次||음식점|나가호리바시|長堀橋|||d|요시지 yoshiji
0|curry|7423|10459|じねん|지넨|음식점|나가호리바시|長堀橋|||d|jinen
0|curry|7452|10648|インディ|인디|음식점|나가호리바시|長堀橋||||indi
1|curry|6303|9954|チャンダニー|찬다니|카레|난바|難波||||chandani
4|curry|9798|9594|寺田屋||음식점|기타신치|北新地||||테라다야 teradaya
0|ramen|7586|10206|麺家 よし川||면 요리|신사이바시|心斎橋||||menya yoshikawa yoshi 멘카요시카와 menkayoshikawa
0|izakaya|7624|10229|ひさ家||이자카야|신사이바시|心斎橋||||hisa 히사카 hisaka
0|izakaya|7666|10226|あわい家||이자카야|신사이바시|心斎橋||||awai 아와이이에 awaiie
0|curry|7658|10279|だいみょう|다이묘우|음식점|신사이바시|心斎橋||||daimyou
0|curry|7683|10319|COLOSSEO||이탈리안|나가호리바시|長堀橋
0|curry|7692|10328|山のしずく 旬菜家||일식·식당|나가호리바시|長堀橋||||noshizuku 야마노시즈쿠슌사이카 yamanoshizukushunsaika
0|asian|7650|10455|TAWAN THAI||아시안|나가호리바시|長堀橋||||타완
0|izakaya|7590|10444|とつぼ|토츠보|이자카야|나가호리바시|長堀橋||||totsubo
0|sushi|7555|10429|三河すし||스시|나가호리바시|長堀橋||||sushi 미카와스시 mikawasushi
0|curry|7605|10512|えなっく|에낫쿠|음식점|나가호리바시|長堀橋||||enakku
0|izakaya|7584|10589|しん|신|이자카야|나가호리바시|長堀橋||||shin
0|curry|7602|10652|自由軒|지유켄|음식점|나가호리바시|長堀橋|||d|지유노키 jiyuunoki jiyunoki
0|ramen|7746|10525|天日塩ラーメン||라멘|나가호리바시|長堀橋||||ramen 텐지츠엔라멘 tenjitsuenramen
0|curry|7762|10549|吉祥庵||음식점|나가호리바시|長堀橋||||킷쇼안 kisshouan kisshoan
0|izakaya|7768|10549|よろい|요로이|이자카야|나가호리바시|長堀橋||||yoroi
0|izakaya|7771|10576|六丈銭||이자카야|나가호리바시|長堀橋||||로쿠타케제니 rokutakezeni
0|curry|7746|10593|ポムド カタヤマ|포무도 카타야마|음식점|나가호리바시|長堀橋||||pomudo katayama
0|curry|7765|10656|パンとエスプレッソと堺筋倶楽部||음식점|나가호리바시|長堀橋||||pantoesupuressoto 판토에스푸렛소토사카이스지쿠라부 pantoesupuressotosakaisujikurabu
0|curry|7864|10658|街かど屋 堺筋本町店|마치카도야|일식·식당|사카이스지혼마치|堺筋本町||||machikadoya kado 마치카도야사카이스지혼초텐 machikadoyasakaisujihonchouten machikadoyasakaisujihonchoten
0|curry|7827|10548|鶏家||음식점|나가호리바시|長堀橋||||니와토리카 niwatorika
0|curry|7824|10528|うな茂||음식점|나가호리바시|長堀橋||||una 우나시게루 unashigeru
0|curry|7810|10485|ほなな|호나나|음식점|나가호리바시|長堀橋||||honana
0|curry|7925|10549|讃岐屋|사누키야|음식점|사카이스지혼마치|堺筋本町||||sanukiya
0|curry|7932|10601|力牛||음식점|사카이스지혼마치|堺筋本町||||치카라우시 chikaraushi
0|cafe|7929|10622|R Baker inspired by court rosarian||카페·간식|사카이스지혼마치|堺筋本町||||aru beka insupaiado bai rozarian 로사리안
0|curry|7945|10614|しゃぶ陣||음식점|사카이스지혼마치|堺筋本町||||shabu 샤부진 shabujin
0|curry|7980|10626|北久宝寺食堂|키타 큐호지 쇼쿠도|일식·식당|사카이스지혼마치|堺筋本町||||kita kyuhoji shokudo 키타큐호지쇼쿠도우 kitakyuuhoujishokudou
0|asian|8059|10505|ヒマールチェリ|히마루체리|아시안|사카이스지혼마치|堺筋本町||||himarucheri
0|curry|8090|10523|無門||음식점|사카이스지혼마치|堺筋本町||||무몬 mumon
0|cafe|8088|10459|10番||카페·간식|사카이스지혼마치|堺筋本町||||10ban
0|ramen|8060|10389|山中製麺所||면 요리|사카이스지혼마치|堺筋本町||||산추세이멘쇼 sanchuuseimensho sanchuseimensho
0|curry|8044|10337|あぶりや|아부리야|음식점|사카이스지혼마치|堺筋本町||||aburiya
0|curry|8151|10242|偶 船場丼池店|구 오코노미야키|음식점|혼마치|本町||||gu okonomiyaki 후나바돈부리치텐 funabadonburichiten
0|curry|8144|10304|コンブリオ ダイニング|콘부리오 다이닌구|음식점|혼마치|本町||||konburio dainingu
0|curry|8229|10439|湖陽樹||음식점|사카이스지혼마치|堺筋本町||||코요주 koyouju koyoju
0|asian|8251|10461|餃子の王将|교자노 오쇼|교자|사카이스지혼마치|堺筋本町|||d|gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
0|curry|8259|10464|スルタン|스루탄|음식점|사카이스지혼마치|堺筋本町||||surutan
0|curry|8226|10482|河童2号||음식점|사카이스지혼마치|堺筋本町||||캇파2고우 kappa2gou kappa2go
4|curry|9854|9007|ポポラマーマ|포포라마마|이탈리안|후쿠시마|福島|||d|poporamama
4|curry|9837|9011|さしみや|사시미야|음식점|후쿠시마|福島||||sashimiya
0|curry|8304|10097|味吉兆||음식점|혼마치|本町||||아지킷초우 ajikitchou ajikitcho
0|curry|8238|10163|釣天狗||음식점|혼마치|本町||||츠리텐구 tsuritengu
0|curry|8261|10166|つるまる|츠루마루|음식점|혼마치|本町|||d|tsurumaru
0|ramen|8264|10165|ラーメン四天王|라멘시텐노|라멘|혼마치|本町|||d|ramen 라멘시텐노우 ramenshitennou ramenshitenno
0|ramen|8287|10167|にぼしらーめん玉五郎||라멘|혼마치|本町||||niboshiramen 니보시라멘다마고로우 niboshiramendamagorou niboshiramendamagoro
0|izakaya|8374|10146|和民|와타미|이자카야|혼마치|本町|||d|watami 카즈타미 kazutami
0|curry|8342|10180|accueil||프렌치|혼마치|本町
0|sushi|8300|10242|海鮮屋十兵衛||해산물|혼마치|本町||||카이센야주베에 kaisenyajuubee kaisenyajubee
0|curry|8264|10261|赤瓦||음식점|혼마치|本町||||아카카와라 akakawara
0|sushi|8256|10263|玄品ふぐ||해산물|혼마치|本町|||d|fugu 겐힌후구 genhinfugu
0|curry|8286|10342|山根屋||이탈리안|혼마치|本町|||d|야마네야 yamaneya
0|izakaya|8399|10343|まいこ|마이코|이자카야|혼마치|本町||||maiko
0|curry|8425|10340|なかよし|나카요시|음식점|혼마치|本町|||d|nakayoshi
0|izakaya|8507|10345|かっぽうぎ|캇포기|이자카야|혼마치|本町|||d|kappougi kappogi
0|cafe|8451|10443|ノンノン|논논|카페·간식|사카이스지혼마치|堺筋本町||||nonnon
0|izakaya|8330|10499|世界の山ちゃん||이자카야|사카이스지혼마치|堺筋本町||||no chan 세카이노야마찬 sekainoyamachan
0|curry|8425|10313|響や||음식점|혼마치|本町||||히비키야 hibikiya
0|izakaya|8471|10238|千年の宴||이자카야|혼마치|本町|||d|센넨노타게 sennennoutage sennennotage
0|okonomi|7663|10176|お好み焼き萬両||오코노미·철판|신사이바시|心斎橋||||오코노미야키요로즈료우 okonomiyakiyorozuryou okonomiyakiyorozuryo
0|curry|7776|10176|モジャカレー|모자카레|카레|신사이바시|心斎橋||||mojakare
0|curry|7746|10192|SENBA道場||음식점|신사이바시|心斎橋||||SENBA도조우 senbadoujou senbadojo
0|okonomi|7748|10532|お好み亭 楽々||오코노미·철판|나가호리바시|長堀橋||||오코노미테이라쿠라쿠 okonomiteirakuraku
3|ramen|8206|11754|麺屋封||면 요리|다니마치욘초메|谷町四丁目||||멘야후우 menyafuu menyafu
3|izakaya|8213|11753|鳥貴族|토리키조쿠|야키토리|다니마치욘초메|谷町四丁目|||d|torikizoku
3|izakaya|8260|11687|千年の宴||이자카야|다니마치욘초메|谷町四丁目|||d|센넨노타게 sennennoutage sennennotage
3|izakaya|8254|11702|さくら水産|사쿠라 스이산|이자카야|다니마치욘초메|谷町四丁目||||sakura suisan sakura
3|cafe|8268|11703|珈琲館ジャクソン||카페·간식|다니마치욘초메|谷町四丁目||||jakuson 코히칸자쿠손 kohikanjakuson
3|curry|8259|11657|鎗や||음식점|다니마치욘초메|谷町四丁目
3|curry|8421|11702|柘榴||이탈리안|다니마치욘초메|谷町四丁目||||자쿠로 zakuro
3|izakaya|8477|11761|松のや||쿠시카츠|다니마치욘초메|谷町四丁目|||d|noya 마츠노야 matsunoya
3|izakaya|8672|11702|たろちゃん|타로찬|이자카야|덴마바시|天満橋||||tarochan
3|izakaya|8831|11701|フレンチバル メリメロ|후렌치바루 메리메로|이자카야|덴마바시|天満橋||||furenchibaru merimero
3|izakaya|8841|11756|和民|와타미|이자카야|덴마바시|天満橋|||d|watami 카즈타미 kazutami
3|izakaya|8894|11764|笑笑|와라와라|이자카야|덴마바시|天満橋||||warawara 에미에미 emiemi
2|izakaya|6541|10364|竜田屋|타츠타야|이자카야|닛폰바시|近鉄日本橋||||tatsutaya
3|ramen|8449|11183|虎の王||라멘|사카이스지혼마치|堺筋本町||||토라노오우 toranoou toranou
2|curry|6201|10045|一風雷蔵||음식점|난바|難波||||잇푸라이조우 ippuuraizou ippuraizo
4|curry|10049|9856|花椿|하나츠바키|음식점|히가시우메다|東梅田||||hanatsubaki
0|curry|7281|10164|イルソーレ ロッソ|이루소레 롯소|이탈리안|신사이바시|心斎橋||||ilsole irusore rosso
2|cafe|6111|10382|Reicho L||카페·간식|난바|難波||||레이초
2|cafe|6084|10413|せぴあ|세피아|카페·간식|난바|難波||||sepia
2|curry|6080|10333|狸狸亭||음식점|난바|難波|||d|pompokote 타누키타누키테이 tanukitanukitei
2|curry|6120|10761|きらく|키라쿠|음식점|난바|難波|||d|kiraku
1|curry|6795|10075|珍竹林||음식점|난바|なんば|||d|친치쿠린 chinchikurin
1|curry|6960|10495|五苑||음식점|닛폰바시|日本橋|||d|고엔 goen
4|cafe|9817|10501|VITA DOLCE||카페·간식|히가시우메다|東梅田
4|izakaya|9764|10592|いきる亭||이자카야|미나미모리마치|南森町||||ikiru 이키루친 ikiruchin
4|curry|9752|10808|つぼや|츠보야|음식점|미나미모리마치|南森町|||d|tsuboya
4|izakaya|9830|10240|わいわい|와이와이|이자카야|히가시우메다|東梅田||||waiwai
4|curry|9758|10726|一休さん||음식점|미나미모리마치|南森町||||san 잇큐산 ikkyuusan ikkyusan
4|curry|9751|10818|仲福食堂||일식·식당|미나미모리마치|南森町||||나카후쿠쇼쿠도우 nakafukushokudou nakafukushokudo
4|asian|9792|10892|敲敲|차오 차오|중식|미나미모리마치|南森町||||chao chao
4|curry|9822|10435|福島上等カレー||카레|히가시우메다|東梅田|||d|kare 후쿠시마조토카레 fukushimajoutoukare fukushimajotokare
4|curry|9765|10587|船場カリー||카레|미나미모리마치|南森町|||d|kari 후나바카리 funabakari
2|sushi|6505|10264|磯野漁太郎 難波店|磯野漁太郎 100엔 스시|스시|난바|難波|11:00-23:00|||sushi circle restaurant 1f 이소노료타로난바텐 isonoryoutarounanbaten isonoryotaronanbaten
1|izakaya|6757|9930|飛騨路||이자카야|난바|なんば||||히다로 hidaro
1|curry|6789|9952|とみ多||음식점|난바|なんば||||tomi 토미오오 tomioo tomio
1|curry|6805|9930|チャコール|차코루|음식점|난바|なんば||||chakoru
1|ramen|6860|9945|らーめん亀王||라멘|난바|なんば|||d|ramen 라멘카메오우 ramenkameou ramenkameo
1|curry|6877|9895|おぼらだれん|오보라다렌|음식점|난바|なんば||||oboradaren
1|curry|6879|9871|旬平||음식점|난바|なんば||||슌타이라 shuntaira
0|curry|6945|9871|もつ彦||음식점|난바|なんば||||motsu 모츠
1|curry|6947|9976|家族亭|카조쿠 테이|음식점|난바|なんば||||kazokutei kazoku-tei
1|curry|6968|9987|佐賀昇||음식점|난바|なんば||||사가노보루 saganoboru
1|curry|6968|9965|マリブ食堂|마리부식당|일식·식당|난바|なんば||||maribu 마리부쇼쿠도우 maribushokudou maribushokudo
0|curry|6999|9947|アメ村社員食堂||일식·식당|난바|なんば||||ame 아메손샤인쇼쿠도우 amesonshainshokudou amesonshainshokudo
0|izakaya|7014|9949|三寺バル||이자카야|난바|なんば||||baru 미츠데라바루 mitsuderabaru
0|curry|7043|9923|にしかわや|니시카와야|음식점|난바|なんば||||nishikawaya
0|sushi|7045|9848|かに道楽 網元別館|카노 도라쿠 아미모토 벳켄|해산물|난바|大阪難波||||kano doraku - amimoto bekken kani 카니도라쿠아미모토벳칸 kanidourakuamimotobekkan kanidorakuamimotobekkan
0|curry|7023|9964|五苑||음식점|난바|なんば|||d|고엔 goen
0|curry|7363|9929|小粋||음식점|신사이바시|心斎橋||||쇼이키 shouiki shoiki
0|curry|7336|9881|ミンミン|민민|음식점|신사이바시|心斎橋||||minmin
0|curry|7357|9834|どやどや|도야도야|음식점|요쓰바시|四ツ橋|||d|doyadoya
0|curry|7619|9932|とん平||음식점|신사이바시|心斎橋||||ton 톤페이 tonpei
0|curry|7811|10013|高田屋||음식점|신사이바시|心斎橋||||타카다야 takadaya
5|asian|5733|10556|玉華園|교쿠 카 엔|중식|에비스초|恵美須町||||gyoku ka en 타마하나조노 tamahanazono
5|curry|4594|11159|鷄魚キッチンゆう||음식점|텐노지|天王寺||||kitchinyuu 교킷친유우 gyokitchinyuu gyokitchinyu
5|cafe|4523|11295|スワン|스완|카페·간식|아베노바시|大阪阿部野橋||||swan suwan
5|curry|4183|10974|風作||음식점|아베노|阿倍野||||카제사쿠 kazesaku
5|curry|5539|9746|のんき亭||음식점|다이코쿠초|大国町||||nonki 논키테이 nonkitei
2|cafe|6167|10206|Cafe Costa Mesa||카페·간식|난바|難波||||카페 메사
5|cafe|5140|11503|ココ|코코|카페·간식|텐노지|天王寺||||koko
2|asian|6558|10632|サイズキッチン|사이즈킷친|아시안|닛폰바시|日本橋||||size kitchen saizukitchin
2|cafe|6264|10449|癒ロイド||카페·간식|난바|難波|10:00-22:00|||roid ni moe roido 로이도
0|sushi|8516|10226|さくら (ふぐ家)||해산물|혼마치|本町||||sakura fugu 사쿠라(후구카) sakura fuguka
5|cafe|5887|10479|POP iD Cafe||카페·간식|에비스초|恵美須町||||카페
5|ramen|5209|10483|つけ鴨うどん|츠케가모 우동|우동|신이마미야|新今宮駅前|||d|tsukegamo udon tsuke udon 츠케카모돈 tsukekamoudon tsukekamodon
5|ramen|5438|10509|らーめん亀王|라멘 키오우|라멘|에비스초|恵美須町|||d|ramen kiou ramen 라멘카메오우 ramenkameou ramenkameo
5|ramen|5491|10536|甲州麺|코슈 멘|면 요리|에비스초|恵美須町||||koshu men koushuumen
4|cafe|10695|9897|DRUNK BEARS||카페·간식|우메다|大阪梅田
2|cafe|6129|10612|Anna Colors Coffee||카페·간식|난바|難波||||안나 커피
2|cafe|6003|10527|カフェ・ド・ポルテ|카페・도・포루테|카페·간식|에비스초|恵美須町||||cafe de porte kafe do porute
2|curry|6228|10580|一味禅|이치미젠|음식점|난바|難波|||d|ichimizen 히토아지젠 hitoajizen
2|cafe|5995|10472|クラムカフェ|쿠라무카페|카페·간식|에비스초|恵美須町||||clam cafe kuramukafe
4|meat|10353|10072|松のや||돈카츠|우메다|梅田|||d|matsuyafoods noya 마츠노야 matsunoya
5|asian|4793|11462|餃子の王将|교자노 오쇼|교자|텐노지|天王寺|||d|gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
5|asian|4865|10364|餃子の王将|교자노 오쇼|교자|도부쓰엔마에|動物園前|||d|gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
0|curry|8030|10227|レコッコレ|레콧코레|음식점|혼마치|本町||||le coccole rekokkore
2|meat|6178|10210|Kua'aina||버거|난바|難波||||쿠아 아이나
2|curry|6139|10216|To The Herbs||이탈리안|난바|難波
4|izakaya|9817|9054|柚庵||이자카야|후쿠시마|福島||||유즈안 yuzuan
4|ramen|10599|9814|阪急そば||면 요리|우메다|大阪梅田|07:00-21:30||d|soba 한큐소바 hankyuusoba hankyusoba
2|cafe|6424|10308|ラグドール|라구도루|카페·간식|난바|難波||||ragudoru
0|cafe|7344|10157|カフェ ラ･サール|카페 라・사루|카페·간식|신사이바시|心斎橋|11:00-19:30|||cafe la-salle ginso kafe ra saru
4|ramen|10347|10058|一風堂 SHIROMARU BASE 梅田店|잇푸도|라멘|우메다|梅田|08:30-23:30|||ippudo 잇푸도SHIROMARUBASE우메다텐 ippuudoushiromarubaseumedaten ippudoshiromarubaseumedaten
4|curry|10370|10054|コスコクレープ|코스코쿠레푸|음식점|우메다|梅田||||cosco crape cosco crepe kosukokurepu
4|asian|10367|10065|肉汁餃子のダンダダン 大阪梅田店||교자|우메다|梅田||||dandadan nodandadan 니쿠주교자노단다단오오사카우메다텐 nikujuugyouzanodandadanoosakaumedaten nikujugyozanodandadanosakaumedaten
4|curry|10365|10056|大栄食堂||일식·식당|우메다|梅田||||오오에쇼쿠도우 ooeshokudou oeshokudo
4|curry|10358|10059|車 梅田店|쿠루마|음식점|우메다|梅田||||kuruma 쿠루마우메다텐 kurumaumedaten
5|ramen|5612|9813|天下一品|텐카잇핀|라멘|다이코쿠초|大国町|||d|tenkaippin
5|ramen|5584|9759|冷麺館||면 요리|다이코쿠초|大国町||||히야멘칸 hiyamenkan
5|curry|5770|10058|あっちち本舗||음식점|다이코쿠초|大国町|||d|atchichi 앗치치혼포 atchichihonpo
5|curry|5724|9819|かごの屋|카고노야|음식점|다이코쿠초|大国町||||gagoya osaka branch kagono kagonoya
5|curry|5639|9753|つるしんたん|츠루신탄|음식점|다이코쿠초|大国町||||tsurutontan daikokucho tsurushintan
2|curry|5979|9811|食いしん坊||음식점|다이코쿠초|大国町||||ishin 쿠이신보우 kuishinbou kuishinbo
1|izakaya|6620|9735|ふじひこ|후지히코|이자카야|난바|なんば||||fujihiko
1|cafe|6389|9770|珈琲ひまわり|커피히마와리|카페·간식|난바|なんば||||himawari 코히히마와리 kohihimawari
1|curry|6403|9773|551 HORAI 蓬莱パンチャン|551 HORAI 호라이판찬|음식점|난바|なんば||||551 horai panchan 551horaihouraipanchan 551horaihoraipanchan
1|curry|6602|9737|アシャナ|아샤나|음식점|난바|なんば||||ashana
0|ramen|7195|9673|一風堂|잇푸도|라멘|요쓰바시|四ツ橋|||d|ippudo 잇푸도우 ippuudou
3|curry|8271|11509|辛口料理 スズメバチカレー||카레|다니마치욘초메|谷町四丁目|11:30-17:00|||suzumebachikare 카라쿠치료리스즈메바치카레 karakuchiryourisuzumebachikare karakuchiryorisuzumebachikare
0|curry|6955|9729|L&L restaurant bar||음식점|난바|大阪難波||||landl bar 레스토랑 바
4|sushi|10278|10232|魚心本店 (Uoshin Honten)|우오신 본점|스시|히가시우메다|東梅田||||uoshin honton 우오고코로혼텐(UoshinHonten) uogokorohonten uoshinhonten
4|sushi|10092|10164|縄寿司 (Nawazushi)|나와즈시|스시|히가시우메다|東梅田||||나와스시(Nawazushi) nawasushi nawazushi
4|ramen|10080|10159|揚子江ラーメン林記|요스코라멘|라멘|히가시우메다|東梅田|||d|yousukouramen ramen 요스코라멘린키 yousukouramenrinki yosukoramenrinki
2|curry|6546|10641|六覺燈 (Rokukakutei)|로쿠카쿠테이|음식점|닛폰바시|日本橋||||로쿠사토루(Rokukakutei) rokusatoru rokukakutei
1|ramen|6845|10301|神座 千日前店 (Kamukura)|카무쿠라 도톤보리점|면 요리|닛폰바시|近鉄日本橋||||칸자센니치마에텐(Kamukura) kanzasennichimaeten kamukura
5|curry|4959|10759|シロクマレストラン|시로쿠마레스토란|음식점|도부쓰엔마에|動物園前||||shirokuma restaurant shirokumaresutoran
5|izakaya|5106|10564|串カツ横綱||쿠시카츠|도부쓰엔마에|動物園前||||katsu 쿠시카츠요코즈나 kushikatsuyokozuna
5|curry|5141|10577|鶴亀家||음식점|도부쓰엔마에|動物園前||||츠루히사시카 tsuruhisashika
5|curry|5131|10574|エビス|에비스|음식점|도부쓰엔마에|動物園前|||d|ebisu
5|curry|5365|10596|桜苑|사쿠라엔|음식점|에비스초|恵美須町||||sakuraen
5|sushi|5278|10625|ROKU鮮||스시|에비스초|恵美須町
5|curry|5289|10591|車屋|쿠루마야|음식점|에비스초|恵美須町||||kurumaya
5|izakaya|5309|10612|白木屋|시로키야|이자카야|에비스초|恵美須町|||d|shirokiya 시라키야 shirakiya
5|asian|5427|10577|大阪王将|오사카 오쇼|중식|에비스초|恵美須町|||d|osaka ohsho 오오사카오쇼우 oosakaoushou osakaosho
5|curry|5414|10582|富よし|토미요시|음식점|에비스초|恵美須町||||tomiyoshi yoshi
4|curry|10048|9867|ニョッキ|뇻키|이탈리안|히가시우메다|東梅田||||gnocchi nyokki
4|asian|10552|9785|青冥 梅田三番街店|친민|중식|우메다|大阪梅田||||ching ming chinmin 아오메이우메다산반가이텐 aomeiumedasanbangaiten
4|izakaya|10233|10224|だまれトリ|다마레토리|이자카야|히가시우메다|東梅田||||damaretori
4|cafe|10698|10493|common cafe||카페·간식|나카자키초|中崎町||||카페
4|curry|10734|10628|スパゲッティ専門 倶蘇酡麗||이탈리안|나카자키초|中崎町||||supagetti 스파겟티센몬소라라 supagettisenmonsourara supagettisenmonsorara
4|cafe|10727|10601|喫茶ミキヤ|킷사미키야|카페·간식|나카자키초|中崎町||||mikiya kissamikiya
4|izakaya|10736|10722|串かつ ひろ|쿠시카츠 히로|쿠시카츠|나카자키초|中崎町||||katsu hiro kushikatsuhiro
4|cafe|10797|10359|うてな喫茶店|우테나킷사점|카페·간식|나카자키초|中崎町||||utena 우테나킷사텐 utenakissaten
4|asian|10748|10366|PLUG||중식|나카자키초|中崎町
4|curry|10851|10259|ITALLIA||음식점|나카자키초|中崎町
4|ramen|10845|10346|らぁ麺きくはん||면 요리|나카자키초|中崎町||||raa kikuhan 라아멘키쿠한 raamenkikuhan
4|cafe|10889|10415|黄色い家||카페·간식|나카자키초|中崎町||||키이로이이에 kiiroiie
4|cafe|10733|10387|お花とカフェ mi-mu||카페·간식|나카자키초|中崎町||||o tokafe mi mu 오하나토카페mi-mu ohanatokafemi mu
4|cafe|10763|10513|昭和カフェ 彩珈楼||카페·간식|나카자키초|中崎町||||kafe 쇼와카페아야로우 shouwakafeayarou showakafeayaro
4|cafe|10786|10454|モノカフェワヲン|모노카페와온|카페·간식|나카자키초|中崎町||||monokafewaon
4|cafe|10780|10433|サロンカフェ零||카페·간식|나카자키초|中崎町||||saronkafe 사론카페레이 saronkaferei
4|cafe|10815|10495|ごはんやカフェ kitchen|고한야카페 kitchen|카페·간식|나카자키초|中崎町||||gohanyakafe kitchen
4|cafe|10797|10526|カヌトン|카누톤|카페·간식|나카자키초|中崎町||||kanuton
4|cafe|10787|10539|cafe clicquot!||카페·간식|나카자키초|中崎町||||카페
4|curry|10771|10530|フランス食堂セルクル|후란스식당세루쿠루|일식·식당|나카자키초|中崎町||||furansu serukuru 후란스쇼쿠도세루쿠루 furansushokudouserukuru furansushokudoserukuru
4|cafe|10747|10569|Cafe Queen||카페·간식|나카자키초|中崎町||||카페
4|cafe|10806|10437|Salon de AmanTo天人|Salon 데 아만토|카페·간식|나카자키초|中崎町|12:00-22:00|||SalondeAmanTo텐닌 salondeamantotennin
4|cafe|10813|10462|Tina Lente||카페·간식|나카자키초|中崎町||||치나
4|cafe|10841|10479|珈琲舎・書肆アラビク||카페·간식|나카자키초|中崎町||||arabiku 코히샤・쇼시아라비쿠 kohisha shoshiarabiku
2|cafe|6284|10479|オランダ|오란다|카페·간식|난바|難波||||oranda
1|asian|6635|9503|中国酒家 朝陽閣 難波店||중식|JR난바|JR難波|11:00-22:00|||추고쿠슈카아사히난바텐 chuugokushukaasahinanbaten chugokushukaasahinanbaten
3|ramen|9784|10971|ラーメン店|라멘점|라멘|미나미모리마치|南森町||||ramen 라멘텐 ramenten
3|cafe|7857|11438|cafe||카페·간식|다니마치로쿠초메|谷町六丁目||||카페
0|cafe|7986|9916|アズアン|아즈안|카페·간식|혼마치|本町||||asann azuan
0|asian|7669|9813|アンゴン|안곤|아시안|신사이바시|心斎橋||||anngon angon
0|curry|7976|9922|グリーンアース|구린아스|이탈리안|혼마치|本町||||greenearth gurinasu
4|okonomi|10580|9539|げん気|겐키|오코노미·철판|우메다|大阪梅田||||genki gen
0|ramen|7287|10343|川福||면 요리|신사이바시|心斎橋||||카와후쿠 kawafuku
4|curry|10730|10665|かき小屋フィーバー||음식점|나카자키초|中崎町||||kaki fiba 카키코야피바 kakikoyafiba
4|izakaya|10543|9550|鶏っく|토릿쿠|이자카야|우메다|大阪梅田|17:00-24:00|||torikku kku 니와토릿쿠 niwatorikku
4|cafe|10185|10143|メディアカフェ ポパイ|메디아카페 포파이|카페·간식|히가시우메다|東梅田||||mediakafe popai
1|ramen|6865|10271|道頓堀 今井 本店|도톤보리 이마이|면 요리|난바|なんば|11:00-21:00|||doutonbori imai d imai 도톤보리이마이혼텐 doutonboriimaihonten dotonboriimaihonten
4|cafe|10246|9010|ベーグルベーグル|베구루베구루|카페·간식|오사카|大阪||||begurubeguru
0|cafe|7647|9941|APPLEJAM||카페·간식|신사이바시|心斎橋||||appurujamu
4|asian|10099|10031|珉珉 曽根崎店|민민|중식|히가시우메다|東梅田||||minmin 소네자키텐 sonezakiten
0|izakaya|8258|9596|小平衛||이자카야|혼마치|本町||||코다이라마모루 kodairamamoru
4|cafe|9914|9705|ホリーズカフェ 大阪駅前第一ビル店|호리즈카페|카페·간식|기타신치|北新地||||holly's cafe horizukafe biru 호리즈카페오오사카에키마에다이이치비루텐 horizukafeoosakaekimaedaiichibiruten horizukafeosakaekimaedaiichibiruten
4|curry|10129|9648|カレー Shop MINGUS|카레 Shop MINGUS|카레|우메다|大阪梅田||||kare shop mingus
4|curry|10728|9768|Curry House||카레|우메다|大阪梅田||||카레 하우스
4|asian|10229|10227|珉珉||교자|히가시우메다|東梅田
4|asian|9878|9819|餃子の王将 大阪駅前第2ビルB2F店|교자노 오쇼|교자|기타신치|北新地||||gyoza no ohsho ohsho no 2birub2f 교자노오쇼오오사카에키마에다이2비루B2F텐 gyouzanooushouoosakaekimaedai2birub2ften gyozanoushoosakaekimaedai2birub2ften
4|asian|9907|9947|餃子の王将 大阪駅前第３ビル店|교자노 오쇼|교자|히가시우메다|東梅田||||gyoza no ohsho no 3biru 교자노오쇼오오사카에키마에다이3비루텐 gyouzanooushouoosakaekimaedai3biruten gyozanoushoosakaekimaedai3biruten
4|asian|9866|9887|餃子の一品居 梅田ビル3||교자|기타신치|北新地||||no biru3 교자노잇핀쿄메다비루3 gyouzanoippinkyoumedabiru3 gyozanoippinkyomedabiru3
5|curry|4668|11164|ゼッテリア あべのアポロビル店|젯테리아|음식점|텐노지|天王寺||||zetteria abenoaporobiru 젯테리아아베노아포로비루텐 zetteriaabenoaporobiruten
3|curry|8727|11660|LEON||이탈리안|덴마바시|天満橋
4|curry|9632|10157|宇奈とと 梅田店|우나토토|장어|오에바시|大江橋|11:00-22:00|||unatoto toto 토토메다텐 totoumedaten totomedaten
0|sushi|8467|10253|宇奈とと新橋（鰻丼）||장어|혼마치|本町||||toto 토토신바시(우나기돈부리) totoshinbashi unagidonburi
4|izakaya|9647|9526|沖縄居酒屋ハイサイ|오키나와이자카야하이사이|이자카야|기타신치|北新地|17:30-24:00|||haisai okinawaizakayahaisai
3|meat|8352|11632|焼肉 しお屋|야키니쿠 시오야|야키니쿠|다니마치욘초메|谷町四丁目||||shio yakinikushioya
3|cafe|8526|11561|カフェ メルカード|카페 메루카도|카페·간식|다니마치욘초메|谷町四丁目||||kafe merukado
3|curry|8489|11624|ダイニング Sorali|다이닌구 Sorali|음식점|다니마치욘초메|谷町四丁目||||dainingu sorali
3|izakaya|8485|11654|和っふる||이자카야|다니마치욘초메|谷町四丁目||||ffuru 왓후루 waffuru
3|izakaya|8439|11558|孫七||이자카야|다니마치욘초메|谷町四丁目||||마고시치 magoshichi
3|curry|8354|11555|得得||일식·식당|다니마치욘초메|谷町四丁目||||토쿠토쿠 tokutoku
3|ramen|8498|11466|手打ち蕎麦 夢屋||소바|다니마치욘초메|谷町四丁目||||테우치소바유메야 teuchisobayumeya
3|izakaya|8398|11557|若狭||이자카야|다니마치욘초메|谷町四丁目||||와카사 wakasa
4|cafe|10461|10206|ウィン|윈|카페·간식|우메다|大阪梅田||||win
3|izakaya|9781|11000|さくら水産（地下）||이자카야|미나미모리마치|南森町||||sakura 사쿠라스이산(치카) sakurasuisan chika
5|izakaya|5887|10517|ポミエ|포미에|쿠시카츠|에비스초|恵美須町||||pommier pomie
5|cafe|5031|10293|ミンナカフェ|민나카페|카페·간식|신이마미야|新今宮||||minna cafe minnakafe
4|curry|9807|9760|然屋||음식점|기타신치|北新地||||시카야 shikaya
4|curry|9728|9716|あらえびーす|아라에비스|음식점|기타신치|北新地||||araebisu
4|curry|9696|9723|シャンパン食堂|샨판식당|일식·식당|기타신치|北新地||||shanpan 샨판쇼쿠도우 shanpanshokudou shanpanshokudo
4|curry|9666|9717|凡||음식점|기타신치|北新地|||d
4|curry|9615|9707|湯木||일식·식당|기타신치|北新地||||kc1j400 유기 yugi
4|curry|9731|9522|堂島グラッチェ||음식점|기타신치|北新地||||guratche 도지마구랏체 doujimaguratche dojimaguratche
4|cafe|9500|9557|PRONT||카페·간식|와타나베바시|渡辺橋
4|curry|9802|9765|割烹むつごろう||일식·식당|기타신치|北新地|11:30-14:00,17:30-23:00|||mutsugorou 캇포무츠고로우 kappoumutsugorou kappomutsugoro
4|meat|9507|9555|The Aging House||스테이크|와타나베바시|渡辺橋||||하우스
4|curry|9795|9615|甚五郎||일식·식당|기타신치|北新地||||진고로우 jingorou jingoro
4|ramen|9781|9671|白寿 8910|하쿠주 8910|라멘|기타신치|北新地|11:00-15:00|||hakuju 8910
4|meat|9791|9673|Pound||야키니쿠|기타신치|北新地|11:30-13:30
4|curry|9686|9910|つるとんたん 北新地店|츠루톤탄|일식·식당|기타신치|北新地||||tsurutontan 츠루톤탄키타신치텐 tsurutontankitashinchiten
4|meat|9684|10063|TEPPAN AKIRA||스테이크|오에바시|大江橋||||텟판 아키라
4|ramen|9805|9747|高岡然屋らーめん||라멘|기타신치|北新地||||ramen 타카오카시카야라멘 takaokashikayaramen
4|sushi|9775|9597|Volta||해산물|기타신치|北新地
4|ramen|9778|9688|玉五郎||라멘|기타신치|北新地|00:00-05:00,11:00-24:00||d|타마고로우 tamagorou tamagoro
4|ramen|9798|9643|つるとんたん|츠루톤탄|우동|기타신치|北新地|||d|tsurutontan
4|okonomi|9799|9724|鉄板焼きとワイン AG 北新地店|텟판야키키토와인 AG|오코노미·철판|기타신치|北新地||||kitowain ag 텟판야키토와인AG키타신치텐 teppanyakitowainagkitashinchiten
4|curry|9775|9701|おくとさん小紫||음식점|기타신치|北新地|11:30-14:00|||okutosan 오쿠토산쇼무라사키 okutosanshoumurasaki okutosanshomurasaki
4|curry|9789|9773|だるま きわ味||음식점|기타신치|北新地|17:00-23:30|||daruma kiwa 다루마키와미 darumakiwami
4|curry|9795|9749|個室和食 ほたる||일식·식당|기타신치|北新地||||hotaru 코시츠와쇼쿠호타루 koshitsuwashokuhotaru
4|asian|9791|9757|プロカンジャンケジャン 大阪店|푸로칸잔케잔|아시안|기타신치|北新地||||purokanjankejan 푸로칸잔케잔오오사카텐 purokanjankejanoosakaten purokanjankejanosakaten
4|curry|9660|9876|The party||음식점|기타신치|北新地
4|curry|9785|9745|雪月花||일식·식당|기타신치|北新地||||세츠겟카 setsugekka
4|curry|9777|9579|Party Park||양식|기타신치|北新地|11:00-14:30
4|curry|9792|9742|もぐら|모구라|일식·식당|기타신치|北新地||||mogura
4|cafe|9785|9672|ばんざい亭 北新地店||카페·간식|기타신치|北新地||||banzai 반자이테이키타신치텐 banzaiteikitashinchiten
4|curry|9745|9996|旬喰 桔梗||일식·식당|기타신치|北新地||||슌키쿄우 shunkikyou shunkikyo
4|asian|9745|10002|ISTANBUL NazaR 北新地店|ISTANBUL NazaR 기타신치점|아시안|기타신치|北新地||||ISTANBULNazaR키타신치텐 istanbulnazarkitashinchiten
4|asian|9587|9727|青冥 堂島本店||중식|기타신치|北新地||||아오메이도지마혼텐 aomeidoujimahonten aomeidojimahonten
4|curry|9582|10001|Sheryl||양식|오에바시|大江橋
4|cafe|9585|10008|Coffee Tea dining bar||카페·간식|오에바시|大江橋||||커피 테아 다이닝 바
0|curry|7024|9928|味穂||음식점|난바|なんば||||아지호 ajiho
0|curry|7251|9756|大たこ|오타코|음식점|요쓰바시|四ツ橋||||tako 다이타코 daitako
0|izakaya|7059|9932|串カツの松阪||쿠시카츠|난바|なんば||||katsuno 쿠시카츠노마츠사카 kushikatsunomatsusaka
0|ramen|7411|9699|つるまるうどん|츠루마루돈|우동|요쓰바시|四ツ橋|||d|tsurumaruudon tsurumarudon
0|ramen|7652|9681|つるまるうどん|츠루마루돈|우동|니시오하시|西大橋|||d|tsurumaruudon tsurumarudon
0|curry|7507|9400|街かど屋||음식점|니시오하시|西大橋||||kado 마치카도야 machikadoya
0|izakaya|7527|8926|中洲亭||이자카야|니시나가호리|西長堀||||나카스테이 nakasutei
0|ramen|7509|8750|天下一品|텐카잇핀|라멘|니시나가호리|西長堀|||d|tenkaippin
0|cafe|8421|9717|ディ エスプレッソ|디 에스푸렛소|카페·간식|혼마치|本町||||di esupuresso
0|asian|8355|9654|餃子の王将 信濃橋本町通り店|교자노 오쇼|교자|혼마치|本町||||gyoza no ohsho 교자노오쇼시나노하시모토마치도오리텐 gyouzanooushoushinanohashimotomachidooriten gyozanoushoshinanohashimotomachidoriten
0|curry|8345|9903|蘭亭||음식점|혼마치|本町||||란테이 rantei
4|izakaya|10719|10256|大甚||이자카야|나카자키초|中崎町||||다이 dai
4|cafe|10823|10412|NAKAZAKI CAFE||카페·간식|나카자키초|中崎町||||나카자키 카페
4|cafe|10844|10406|ホワレカフェ|호와레카페|카페·간식|나카자키초|中崎町||||howarekafe
4|cafe|10798|10387|89cafe||카페·간식|나카자키초|中崎町||||eitokyukafe
4|cafe|10861|10386|Silent Flow||카페·간식|나카자키초|中崎町
3|cafe|8273|11754|eve||카페·간식|다니마치욘초메|谷町四丁目
3|sushi|8287|11755|ほてい寿司|호테이스시|스시|다니마치욘초메|谷町四丁目||||hotei hoteisushi
3|cafe|8188|11752|サイド|사이도|카페·간식|다니마치욘초메|谷町四丁目||||saido
3|curry|8298|11755|Cochon Rose||음식점|다니마치욘초메|谷町四丁目||||로세
3|asian|8498|11772|味鮮閣||중식|다니마치욘초메|谷町四丁目||||아지 aji
3|izakaya|8217|11753|HARENOHI.||이자카야|다니마치욘초메|谷町四丁目||||하레노히
3|cafe|8780|11818|Dreamカフェ|Dream카페|카페·간식|덴마바시|天満橋||||dreamkafe
3|ramen|8838|11805|雀||라멘|덴마바시|天満橋||||스즈메 suzume
3|asian|8264|11755|陳麻屋||중식|다니마치욘초메|谷町四丁目||||친아사야 chinasaya
3|curry|8270|11754|炭旬||음식점|다니마치욘초메|谷町四丁目||||스미슌 sumishun
0|curry|8419|10299|たじま|타지마|음식점|혼마치|本町||||tajima
4|ramen|9629|9407|セルフうどん ひろひろ|세루후돈 히로히로|우동|와타나베바시|渡辺橋||||polaris serufuudon hirohiro serufudonhirohiro
0|cafe|7027|9839|LAMP Coffee PLAZA||카페·간식|난바|大阪難波||||커피
0|izakaya|7023|9834|Rock Club||이자카야|난바|大阪難波
0|curry|7582|10354|ローザ・ロッチェ|로자・롯체|이탈리안|나가호리바시|長堀橋||||rosarocce roza rotche
4|curry|10750|9771|味門 燒肉||일식·식당|우메다|大阪梅田||||아지몬니쿠 ajimonniku
0|cafe|7050|9525|Westwood Bakers||카페·간식|요쓰바시|四ツ橋
0|cafe|7183|9870|gram cafe & pancakes||카페·간식|요쓰바시|四ツ橋||||카페
0|ramen|8342|9597|ふく流らーめん轍||라멘|혼마치|本町|11:00-15:15,17:00-21:00|||fuku ramen 후쿠류라멘와다치 fukuryuuramenwadachi fukuryuramenwadachi
0|cafe|8302|10622|TheDECK||카페·간식|사카이스지혼마치|堺筋本町
2|sushi|6436|10411|Toki Sushi||스시|난바|難波||||토키 스시
2|curry|5952|10662|こけし|코케시|일식·식당|에비스초|恵美須町||||kokeshi
1|curry|6797|10332|Hozenji yokocho (alley w trad restaurants, shops, bars)||음식점|닛폰바시|近鉄日本橋||||hozenji yokocho (alley w traditional restaurants, shops, bars) 호젠지 요코초
0|curry|7397|9804|elk||음식점|요쓰바시|四ツ橋
0|cafe|7406|9822|LiLo Coffee Roasters||카페·간식|요쓰바시|四ツ橋|11:00-23:00|||커피
5|curry|4599|9667|松のや|마츠노야|음식점|신이마미야|新今宮|||d|matsunoya noya
5|ramen|4815|12295|幸||면 요리|데라다초|寺田町||||koh 코우 kou
5|sushi|4717|12261|相川寿司||스시|데라다초|寺田町||||아이카와스시 aikawasushi
1|curry|7024|10275|ぷれじでんと千房|치보(오꼬노미야끼전문점)|일식·식당|난바|なんば|||d|purejidento 푸레지덴토센보우 purejidentosenbou purejidentosenbo
4|curry|10241|9866|グリルキャピタル東洋亭|동양정(함박스테이크)|양식|우메다|梅田||||toyotei gurirukyapitaru 구리루캬피타루토요테이 gurirukyapitarutouyoutei gurirukyapitarutoyotei
4|asian|10213|9987|かんじん堂||중식|히가시우메다|東梅田||||kanjin 칸진도우 kanjindou kanjindo
4|ramen|10021|8866|天下一品|텐카잇핀|라멘|후쿠시마|福島|||d|tenkaippin
1|curry|6954|10199|Masuda||음식점|난바|なんば||||마스다
5|curry|4704|11380|BACHI||음식점|텐노지|天王寺||||바치
1|curry|6766|10321|中座くいだおれビル||음식점|닛폰바시|近鉄日本橋||||kuidaorebiru 추자쿠이다오레비루 chuuzakuidaorebiru chuzakuidaorebiru
3|cafe|8372|10957|濱田屋珈琲||카페·간식|사카이스지혼마치|堺筋本町||||하마다야코히 hamadayakohi
2|curry|6938|10942|to go to||음식점|닛폰바시|日本橋
4|sushi|10190|9468|回転寿司がんこ|회전스시간코|스시|오사카|大阪|11:00-23:00|||ganko eki marche sushi ganko 카이텐스시간코 kaitensushiganko
4|curry|10439|9645|鶴橋風月|츠루하시 후게츠|일식·식당|우메다|梅田|11:00-23:00||d|fugetsu okonomeniyaki 츠루하시카즈키 tsuruhashikazuki
0|curry|7422|9587|El Zocalo.Burrito||양식|요쓰바시|四ツ橋
5|izakaya|5273|10647|串かつだるま 通天閣店|쿠시카츠 다루마|쿠시카츠|에비스초|恵美須町||||kushikatsu daruma katsudaruma 쿠시카츠다루마츠텐카쿠텐 kushikatsudarumatsuutenkakuten kushikatsudarumatsutenkakuten
5|ramen|5730|10028|大和うどん|야마토 우동|우동|다이코쿠초|大国町||||udon 야마토돈 yamatoudon yamatodon
2|curry|6669|10449|ぼんくら屋|본쿠라야|음식점|닛폰바시|近鉄日本橋||||bonkura-ya bonkura
0|meat|7298|9795|いきなり！ステーキ|이키나리!스테키|스테이크|요쓰바시|四ツ橋|||d|ikinari steak ikinari suteki
1|curry|7031|10070|Makotoya||음식점|난바|なんば|11:00-30:00|||마코토야
0|curry|7275|9637|和風亭||음식점|요쓰바시|四ツ橋|11:00-20:00|||와후테이 wafuutei wafutei
1|curry|6945|9931|그릴 남풍||음식점|난바|なんば
4|cafe|10445|9493|Qu'il fait bon||카페·간식|오사카|大阪|10:00-21:00|||본
2|curry|6617|10624|伊蘭香||음식점|닛폰바시|日本橋||||이란코우 irankou iranko
5|ramen|5461|10021|ラーメン 無鉄砲 大阪本店|라멘 무텟포 오사카본점|라멘|이마미야에비스|今宮戎||||muteppo ramen muteppou ramen 라멘무텟포오오사카혼텐 ramenmuteppouoosakahonten ramenmuteppoosakahonten
4|ramen|10437|9912|どうとんぼり神座|도톤보리카무쿠라|라멘|우메다|大阪梅田||||kamukura doutonbori 도톤보리칸자 doutonborikanza dotonborikanza
0|curry|7168|9931|Eggs ’n Things 心斎橋店||음식점|신사이바시|心斎橋|09:00-22:00|||eggsnthingsjapan Eggs’nThings신사이바시텐 eggs nthingsshinsaibashiten
1|asian|6612|10292|珉珉 南千日前本店||중식|난바|なんば||||미나미센니치마에혼텐 minamisennichimaehonten
3|ramen|8209|11736|ราเมงน้ำข้น คืนแรก เท่วปราสาทโอ||면 요리|다니마치욘초메|谷町四丁目
4|meat|10419|9907|とんかつKYK 阪急三番街店|KYK 돈가스 UMEDA점|돈카츠|우메다|大阪梅田||||tonkatsukyk 톤카츠KYK한큐산반가이텐 tonkatsukykhankyuusanbangaiten tonkatsukykhankyusanbangaiten
0|ramen|7265|9825|麺一献||면 요리|요쓰바시|四ツ橋||||멘잇콘 menikkon
4|izakaya|10561|9757|塚田農場|츠카다노조|이자카야|우메다|大阪梅田|17:00-24:00|||츠카다노조우 tsukadanoujou tsukadanojo
4|sushi|10018|10786|海鮮居酒屋みいつ|카이센이자카야미이츠|해산물|미나미모리마치|南森町||||meets miitsu kaisenizakayamiitsu
5|cafe|4583|11532|gram||카페·간식|텐노지|天王寺|11:00-21:00||d
1|curry|6865|10319|磯丸水產道頓崛店||음식점|닛폰바시|近鉄日本橋||||이소마루스이도토미텐 isomarusuidoutomiten isomarusuidotomiten
1|curry|6866|10330|本家日本一大たこ||음식점|닛폰바시|近鉄日本橋|09:00-23:00|||tako 혼케닛폰이치다이타코 honkenipponichidaitako
0|cafe|7403|10068|Harbs||카페·간식|신사이바시|心斎橋|||d
0|curry|7226|10145|Luke's lobster 心齋橋店||음식점|신사이바시|心斎橋||||Luke'slobster코코로쿄텐 luke slobsterkokorokyouten luke slobsterkokorokyoten
1|sushi|6853|10291|大起水産回転寿司 道頓崛店|다이키 수산회전스시|스시|닛폰바시|近鉄日本橋|11:00-23:00|||daiki-suisan kaitenzushi dotombori 다이키스이산카이텐스시미치토미텐 daikisuisankaitensushimichitomiten
2|cafe|6162|10180|HARBS|하브스|카페·간식|난바|難波|10:00-21:00||d
2|ramen|6754|10595|はなまるうどん|하나마루돈|우동|닛폰바시|日本橋|||d|hanamarudon hanamaruudon
1|curry|6809|10309|作ノ作||음식점|닛폰바시|近鉄日本橋|11:00-21:00|||사쿠노사쿠 sakunosaku
1|ramen|6845|10321|一蘭 道頓堀店別館|이치란 도톤보리 샵|라멘|닛폰바시|近鉄日本橋||||ichiran dotonbori shop 이치란도톤보리텐벳칸 ichirandoutonboritenbekkan ichirandotonboritenbekkan
1|curry|6807|10294|本家大たこ|혼케오타코|음식점|닛폰바시|近鉄日本橋||||ganso kushikatsu tako 혼케다이타코 honkedaitako
4|cafe|10465|9842|ハーブス|하부스|카페·간식|우메다|大阪梅田|||d|harbs habusu
4|izakaya|10703|10601|居酒屋バイアス|이자카야바이아스|이자카야|나카자키초|中崎町||||baiasu izakayabaiasu
4|ramen|10717|10625|龍麺房||면 요리|나카자키초|中崎町||||류멘보우 ryuumenbou ryumenbo
4|cafe|10699|10423|癒やし空間亭||카페·간식|나카자키초|中崎町||||yashi 야시쿠칸테이 yashikuukantei yashikukantei
4|izakaya|9951|10224|じゃんぼ総本舗||이자카야|히가시우메다|東梅田||||janbo 잔보소혼포 janbosouhonpo janbosohonpo
4|curry|10272|9942|花柳||음식점|우메다|梅田|11:00-22:00|||카류우 karyuu karyu
4|meat|10426|9496|鶴橋 焼肉 白雲台|하쿤다이|야키니쿠|오사카|大阪|11:00-23:00|||hakuundai 츠루하시야키니쿠시라쿠모다이 tsuruhashiyakinikushirakumodai
4|curry|10455|9064|滝見小路|타키미 코지 Alley|음식점|오사카|大阪||||takimi-koji alley takimikouji
4|cafe|10308|10239|雪ノ下 梅田||카페·간식|히가시우메다|東梅田||||유키노시타우메다 yukinoshitaumeda
0|curry|7478|9623|contact||음식점|요쓰바시|四ツ橋
3|curry|8543|11302|ほり江|호리에|음식점|다니마치욘초메|谷町四丁目||||horie hori 호리코우 horikou horiko
3|curry|8329|11390|彩カレ|아야 카레|카레|다니마치욘초메|谷町四丁目|11:00-15:00|||aya curry kare ayakare
4|cafe|9900|9663|マヅラ|마즈라|카페·간식|기타신치|北新地||||madura mazura
4|cafe|9947|9425|Antico Caffe Al Avis ハービスプラザエント店||카페·간식|니시우메다|西梅田||||antikokafe aruabisu antico caffe al avis habisupurazaento AnticoCaffeAlAvis하비스푸라자엔토텐 anticocaffealavishabisupurazaentoten
4|okonomi|10351|9791|きじ本店|키지본점|오코노미·철판|우메다|梅田||||kiji okonomiyaki kiji 키지혼텐 kijihonten
4|cafe|10320|9903|空庭ダイ二ング|소라니와 다이닝|카페·간식|우메다|梅田|11:00-23:00|||soraniwa dining hankyu32 hankyu dai ngu 소라니와다이닌구 soraniwadainingu
4|curry|9859|9276|ザ クリームティーズ スプーンファームハウス|자 쿠리무티즈 스푼파무하우스|음식점|니시우메다|西梅田||||the cream teas spoon fram house za kurimutizu supunfamuhausu
5|curry|4516|11504|ロジック|로짓쿠|음식점|아베노바시|大阪阿部野橋||||rojikku
5|izakaya|4390|11300|ニハチ|니하치|이자카야|아베노|阿倍野||||nihachi
5|curry|4453|11333|たちばな|타치바나|음식점|아베노바시|大阪阿部野橋|||d|tachibana
5|izakaya|4470|11436|九州魂||이자카야|아베노바시|大阪阿部野橋||||큐슈타마시이 kyuushuutamashii kyushutamashii
5|curry|4466|11320|ベリーノ|베리노|음식점|아베노바시|大阪阿部野橋||||berino
5|curry|4537|11409|やまちゃん|야마찬|일식·식당|아베노바시|大阪阿部野橋||||yamachan main yamachan
5|izakaya|4480|11337|かめちゃん|카메찬|이자카야|아베노바시|大阪阿部野橋||||kamechan
5|sushi|4495|11327|玄品ふぐ||해산물|아베노바시|大阪阿部野橋|||d|fugu 겐힌후구 genhinfugu
5|curry|4518|11489|うおはる|우오하루|음식점|아베노바시|大阪阿部野橋||||uoharu
5|curry|4494|11466|はちまる|하치마루|음식점|아베노바시|大阪阿部野橋||||hachimaru
5|izakaya|4513|11495|なる|나루|이자카야|아베노바시|大阪阿部野橋||||naru
5|cafe|4908|11454|エッセン|엣센|카페·간식|텐노지|天王寺||||essen
5|sushi|4820|11365|がんこ寿司|간코스시|스시|텐노지|天王寺|||d|ganko gankosushi
5|izakaya|4487|11465|粋||이자카야|아베노바시|大阪阿部野橋||||이키 iki
5|izakaya|4470|11425|勝男||이자카야|아베노바시|大阪阿部野橋|||d|카츠오 katsuo
5|curry|4506|11330|北野八番亭||음식점|아베노바시|大阪阿部野橋||||키타노하치반테이 kitanohachibantei
5|curry|5237|11335|凡||음식점|텐노지|天王寺|||d
5|ramen|5380|11398|かすや|카스야|면 요리|텐노지|天王寺||||kasuya
5|curry|5640|11411|zon||음식점|시텐노지마에|四天王寺前夕陽ヶ丘||||존
5|ramen|5193|11400|中華そばトライ|추카소바토라이|라멘|텐노지|天王寺||||sobatorai chuukasobatorai chukasobatorai
2|cafe|5899|11337|サンセット|산셋토|카페·간식|시텐노지마에|四天王寺前夕陽ヶ丘||||sansetto
4|ramen|10342|10060|一風堂 梅田店|잇푸도|라멘|우메다|梅田||||ippudo 잇푸도메다텐 ippuudouumedaten ippudoumedaten
4|curry|10463|9811|インデアンカレー|인데안카레|카레|우메다|大阪梅田|||d|indeiankare indeankare
4|ramen|10472|10125|三田製麺所|미타세이멘조|면 요리|우메다|大阪梅田|||d|mitaseimenjo 미타세이멘쇼 mitaseimensho
4|okonomi|10469|10117|たこ焼きやまもと|타코야키야마모토|타코야키|우메다|大阪梅田||||tako kiyamamoto takoyakiyamamoto
4|curry|10465|10109|ねぎ焼やまもと||일식·식당|우메다|大阪梅田||||negi yamamoto 네기쇼야마모토 negishouyamamoto negishoyamamoto
4|curry|10475|10133|Kyo-komachi||음식점|우메다|大阪梅田||||쿄 코마치
3|curry|8473|11143|ミチ|미치|음식점|사카이스지혼마치|堺筋本町||||michi
4|curry|10606|9740|とり銀||음식점|우메다|大阪梅田||||tori 토리긴 torigin
4|curry|10671|10422|花谷山中||음식점|나카자키초|中崎町||||하나타니산추우 hanatanisanchuu hanatanisanchu
3|curry|8332|11058|ダ・フロンテ|다・후론테|이탈리안|사카이스지혼마치|堺筋本町||||da furonte
3|curry|8320|11108|楽酒楽肴 越冬||음식점|사카이스지혼마치|堺筋本町||||라쿠슈라쿠사카나엣토우 rakushurakusakanaettou rakushurakusakanaetto
3|curry|8334|11083|le日本食堂||일식·식당|사카이스지혼마치|堺筋本町||||le닛폰쇼쿠도우 lenipponshokudou lenipponshokudo
3|curry|8332|11109|大和||음식점|사카이스지혼마치|堺筋本町||||야마토 yamato
3|curry|8362|11105|タイ食堂RAK|타이식당RAK|일식·식당|사카이스지혼마치|堺筋本町||||tai rak 타이쇼쿠도RAK taishokudourak taishokudorak
3|ramen|8328|11153|家系ラーメン 頂㐂家||라멘|사카이스지혼마치|堺筋本町||||ramen 카케이라멘이타다키카 kakeiramenitadakika
3|cafe|8453|11186|ZiZi Bake||카페·간식|사카이스지혼마치|堺筋本町||||지지 바케
3|asian|8284|11159|珉龍 本町橋店||중식|사카이스지혼마치|堺筋本町||||류혼마치바시텐 ryuuhonmachibashiten ryuhonmachibashiten
3|curry|8298|11022|べにくらげ|베니쿠라게|일식·식당|사카이스지혼마치|堺筋本町||||benikurage
3|curry|8309|11022|キャーブ・ド・ポワロー|캬부・도・포와로|음식점|사카이스지혼마치|堺筋本町||||kyabu do powaro
3|curry|8213|11118|天乃江||일식·식당|사카이스지혼마치|堺筋本町||||텐코우 tenkou tenko
5|curry|5764|10060|グリル屋台 桜錦||음식점|다이코쿠초|大国町||||guriru 구리루야타이사쿠라니시키 guriruyataisakuranishiki
2|cafe|6255|10381|e-maid||카페·간식|난바|難波
3|curry|8462|11202|カレーハウスインディ|카레하우스인디|카레|다니마치욘초메|谷町四丁目||||karehausuindi
4|ramen|9740|9527|九州らーめん亀王 堂島店||라멘|기타신치|北新地|11:00-25:00|||ramen 큐슈라멘카메오도지마텐 kyuushuuramenkameoudoujimaten kyushuramenkameodojimaten
4|curry|9934|9542|TGI Fridays||양식|니시우메다|西梅田
4|curry|9907|9965|大阪トンテキ|오사카톤테키|음식점|히가시우메다|東梅田||||tonteki 오오사카톤테키 oosakatonteki osakatonteki
4|ramen|9848|9956|煮干しらーめん玉五郎|타마고로|라멘|기타신치|北新地|||d|tamagoro shiramen 니보시시라멘다마고로우 niboshishiramendamagorou niboshishiramendamagoro
4|cafe|9913|9880|ホリーズカフェ|호리즈카페|카페·간식|기타신치|北新地|||d|holly's cafe horizukafe
4|ramen|9742|10057|三田製麺所 北新地店||면 요리|기타신치|北新地||||미타세이멘쇼키타신치텐 mitaseimenshokitashinchiten
3|curry|8361|11246|俺たちの漁師小屋||음식점|다니마치욘초메|谷町四丁目||||tachino 오레타치노료시코야 oretachinoryoushikoya oretachinoryoshikoya
3|ramen|8361|11229|内本町麺道部||면 요리|다니마치욘초메|谷町四丁目||||우치혼마치멘미치부 uchihonmachimenmichibu
3|curry|8421|11275|バビルの塔||카레|다니마치욘초메|谷町四丁目||||babiruno 바비루노토우 babirunotou babirunoto
0|cafe|7659|10233|Mill Pour||카페·간식|신사이바시|心斎橋|09:00-18:00
4|izakaya|9654|9375|囲炉裏と釜飯 しずる||이자카야|와타나베바시|渡辺橋||||to shizuru 이로리토카마메시시즈루 iroritokamameshishizuru
4|curry|10526|9805|だし藏 だし茶漬け|다시 구라 칸사이 오다시|음식점|우메다|大阪梅田|11:00-22:00|||dashi gura kansai odashi dashi dashi ke 다시쿠라다시차즈케 dashikuradashichazuke
0|cafe|7975|10090|TRAJA coffee||카페·간식|혼마치|本町||||커피
0|curry|7814|10134|ポムの樹||음식점|신사이바시|心斎橋|||d|pomuno 포무노키 pomunoki
1|okonomi|6757|10343|お好み焼 おかる|오코노미야키 오카루|오코노미·철판|닛폰바시|近鉄日本橋||||okaru okonomiyaki o mi okaru 오코노미쇼오카루 okonomishouokaru okonomishookaru
1|curry|7118|10297|トラットリア ズッパ|토랏토리아 즛파|이탈리안|신사이바시|心斎橋|17:30-24:00|||torattoria zuppa
4|cafe|10594|10183|Holly's café||카페·간식|우메다|大阪梅田|||d
4|cafe|10572|10251|RICH GARDEN||카페·간식|나카자키초|中崎町|||d
4|curry|10855|10093|J'adore||음식점|우메다|大阪梅田||||아도레
4|meat|10810|9757|ステーキ＆イタリアン ファクトリーカフェ梅田・茶屋町||스테이크|우메다|大阪梅田||||steak&italian factory cafe suteki itarian fakutorikafe 스테키&이타리안파쿠토리카페우메다・차야마치 suteki itarianfakutorikafeumeda chayamachi
4|cafe|10748|9718|cafeゆう|cafe유우|카페·간식|우메다|大阪梅田||||cafeyuu
2|cafe|6208|10265|太陽ノ塔||카페·간식|난바|難波||||타이요노토우 taiyounotou taiyonoto
4|curry|10743|9975|WOCCA ROCCA curry and…||카레|우메다|大阪梅田||||카레
3|curry|8422|11315|ジーカリー|지카리|카레|다니마치욘초메|谷町四丁目||||g curry jikari
0|izakaya|7745|10721|串かつ やん！|쿠시카츠 얀!|쿠시카츠|나가호리바시|長堀橋||||katsu yan kushikatsuyan
5|curry|4607|11403|あべのハルカスダイニング|아베노하루카스다이닌구|음식점|텐노지|天王寺||||abenoharukas d kintetsu abenoharukasudainingu
5|cafe|4682|11382|J.S. パンケーキ カフェ|J.S. 판케키 카페|카페·간식|텐노지|天王寺||||j. s. pancake cafe j s pankeki kafe
5|asian|5322|11313|チャイナ・ダイニングα|차이나・다이닌구α|중식|텐노지|天王寺||||chaina dainingu 차이나・다이닌구아루파 chaina daininguarufa
0|curry|8256|10665|Sangendou||음식점|사카이스지혼마치|堺筋本町||||산겐도우
0|cafe|7705|10617|Da Ciucate||카페·간식|나가호리바시|長堀橋
0|ramen|7850|10655|三豊麺 ～斬～ 堺筋店|산포멘|면 요리|나가호리바시|長堀橋||||sanpomen 미토요멘~키~사카이스지텐 mitoyomen ki sakaisujiten
1|curry|7376|10613|Nagan||이탈리안|나가호리바시|長堀橋||||나간
0|cafe|7641|10620|DAY'S COFFEE||카페·간식|나가호리바시|長堀橋||||커피
2|cafe|6261|10492|Carol||카페·간식|난바|難波
0|cafe|6830|9440|ミカサデコ&カフェ|미카사데코&카페|카페·간식|JR난바|JR難波||||micasadeco & cafe mikasadeko kafe
2|sushi|6637|10644|鮮魚魚新||해산물|닛폰바시|日本橋|10:00-16:00|||센교교신 sengyogyoshin
2|asian|6529|10226|二見の豚まん|후타미 meat 분|중식|난바|難波||||futami meat bun no man 후타미노부타만 futaminobutaman
1|cafe|6950|10159|PABLO||카페·간식|난바|なんば|11:00-22:00|||pablo3
4|cafe|9924|9822|HARBS||카페·간식|기타신치|北新地|11:00-21:00||d
5|cafe|4614|11418|HARBS||카페·간식|텐노지|天王寺|||d
5|cafe|5791|10226|Orquesta||카페·간식|이마미야에비스|今宮戎
5|sushi|4832|12341|おやじすし|오야지스시|스시|데라다초|寺田町||||oyajisushi
5|curry|4257|11544|qmico l||음식점|아베노바시|大阪阿部野橋
0|curry|6941|9605|ムーラン|무란|이탈리안|난바|大阪難波|09:00-15:00,17:00-23:00|||moulin muran
5|cafe|4872|11960|憩||카페·간식|데라다초|寺田町||||이코이 ikoi
4|cafe|10691|10416|ニューMASA|뉴MASA|카페·간식|나카자키초|中崎町||||nyumasa
4|curry|10725|10358|串揚げ 小庵||음식점|나카자키초|中崎町||||쿠시아게쇼안 kushiageshouan kushiageshoan
4|cafe|10724|10355|いちご|이치고|카페·간식|나카자키초|中崎町||||ichigo
0|meat|7415|9627|Craft Burger co.||버거|요쓰바시|四ツ橋|||d|버거
0|cafe|7853|9959|ダイニング ドアーズ｜DINING DOORS|다이닌구 도아즈 DINING DOORS|카페·간식|신사이바시|心斎橋|11:00-20:00|||d o o r s dining urdoors dainingu doazu dining doors dainingudoazu diningdors
5|izakaya|5162|10624|串かつだるま 新世界総本店|쿠시카츠다루마|쿠시카츠|도부쓰엔마에|動物園前|11:00-22:30|||katsudaruma 쿠시카츠다루마신세카이소혼텐 kushikatsudarumashinsekaisouhonten kushikatsudarumashinsekaisohonten
5|izakaya|4968|10600|Yaekatsu||쿠시카츠|도부쓰엔마에|動物園前||||야에카츠
5|curry|5125|10630|夕コ天閣 新世界本店||음식점|도부쓰엔마에|動物園前||||유코텐신세카이혼텐 yuukotenshinsekaihonten yukotenshinsekaihonten
4|curry|10179|9470|牛たん炭焼 利久|Ox 톤구에 Specialty Store|음식점|오사카|大阪|11:00-23:00|||ox tongue specialty store tan 우시탄스미야키토시히사 ushitansumiyakitoshihisa
0|curry|7183|10219|炭火燒肉カ丸||음식점|신사이바시|心斎橋||||스미비니쿠카마루 sumibinikukamaru
2|curry|6055|10282|龍旗信ライズ|류키신 리제 Osakanamba|음식점|난바|難波|11:30-16:00|||ryukishin rize osakanamba raizu 류하타신라이즈 ryuuhatashinraizu ryuhatashinraizu
5|curry|4834|11325|古潭 アベ地下店|코탄|음식점|텐노지|天王寺|11:00-22:00|||abe 코탄아베치카텐 kotanabechikaten
2|curry|6455|10690|まぐろや黑銀|쿠로긴 츠나 Store|음식점|닛폰바시|日本橋||||kurogin tuna store kurogin maguroya 마구로야긴 maguroyagin
4|curry|10077|10056|千房|치보|음식점|히가시우메다|東梅田|11:30-23:00||d|thousand rooms 센보우 senbou senbo
4|izakaya|10315|9625|大阪新世界元祖串かつ だるま|오사카신세카이간소쿠시카츠 다루마|쿠시카츠|오사카|大阪||||kushikatsu daruma lucua osaka store katsu daruma 오오사카신세카이간소쿠시카츠다루마 oosakashinsekaigansokushikatsudaruma osakashinsekaigansokushikatsudaruma
1|curry|6675|10335|鳥吾郎||음식점|닛폰바시|近鉄日本橋||||토리고로우 torigorou torigoro
4|ramen|10329|9647|博多新風 ラーメン食堂||라멘|우메다|梅田|11:00-24:00|||ramen 하카타신푸라멘쇼쿠도우 hakatashinpuuramenshokudou hakatashinpuramenshokudo
4|curry|9756|9970|カハラ|카하라|음식점|기타신치|北新地||||kahala kahara
4|ramen|10547|9759|一蘭|이치란|면 요리|우메다|大阪梅田|10:00-23:00|||ichiran
2|curry|6472|10559|A pizza||이탈리안|닛폰바시|日本橋||||피자
2|izakaya|6462|10541|Uranamba||이자카야|닛폰바시|日本橋
2|curry|6512|10400|Baracca||이탈리안|닛폰바시|近鉄日本橋
4|curry|10356|9422|ガーブ モナーク|가부 모나쿠|음식점|오사카|大阪||||garb monaque gabu monaku
2|cafe|6114|10390|Rock Star||카페·간식|난바|難波
2|sushi|6065|10409|カフェ キスショット|카페 키스숏토|스시|난바|難波||||cafe kissshot kafe kisushotto
2|cafe|6006|10669|Cafe Andante||카페·간식|에비스초|恵美須町||||카페 안단테
5|cafe|5624|10635|カフェドール|카페도루|카페·간식|에비스초|恵美須町||||cafe doll cafedoll kafedoru
5|cafe|5698|10725|猫音 ～にゃおん〜||카페·간식|에비스초|恵美須町||||nyaon 네코온~냐온〜 nekoon nyaon nekon nyaon
5|cafe|5783|10531|Sweet Tease||카페·간식|에비스초|恵美須町||||테아세
5|cafe|5893|10472|べるふぃーゆ|베루피유|카페·간식|에비스초|恵美須町||||berufiyu
2|cafe|6260|10462|CCOちゃ|CCO차|카페·간식|난바|難波||||ccocha
2|cafe|6224|10805|フロンティア|후론티아|카페·간식|닛폰바시|日本橋||||frontier furontia
4|curry|10574|9569|庵|이오리|일식·식당|우메다|大阪梅田||||iori
4|asian|10542|9426|テムジン|테무진|중식|우메다|大阪梅田||||hakata gyouza temjin temujin
4|curry|10538|9575|勝男 梅田応援団|카츠오|일식·식당|우메다|大阪梅田||||katsuo 카츠오메다오엔단 katsuoumedaouendan katsuomedaoendan
4|curry|10764|9842|天下茶屋カメちゃん|텐가차야 카메찬|일식·식당|우메다|大阪梅田||||tengachaya kamechan kamechan
4|ramen|10542|9591|芝田タイガー|시바타 Tiger|라멘|우메다|大阪梅田||||shibata tiger taiga 시바타타이가 shibatataiga
4|asian|10508|9430|Regina||중식|오사카|大阪||||레기나
4|curry|9845|9823|祭太鼓|마츠리다이코|일식·식당|기타신치|北新地|11:00-21:00|||matsuridaiko 마츠리타이코 matsuritaiko
5|curry|4853|12119|じんの庵||음식점|데라다초|寺田町||||jinno 진노안 jinnoan
5|izakaya|4897|12331|野武士||이자카야|데라다초|寺田町||||노부시 nobushi
4|izakaya|9891|9756|鯨おでん くじらや||이자카야|기타신치|北新地||||oden kujiraya 쿠지라오덴쿠지라야 kujiraodenkujiraya
4|curry|9602|9768|北新地たゆたゆ|기타신치타유타유|음식점|기타신치|北新地||||tayutayu 키타신치타유타유 kitashinchitayutayu
1|curry|6818|10260|わさび|와사비|음식점|난바|なんば||||wasabi
1|sushi|6837|10389|すし処 錦||스시|닛폰바시|近鉄日本橋||||sushi 스시쇼니시키 sushishonishiki
0|asian|7269|9643|菜食インドレストランShama||아시안|요쓰바시|四ツ橋|11:00-15:00,17:00-22:00|||indoresutoranshama 사이쇼쿠인도레스토란Shama saishokuindoresutoranshama
4|izakaya|9803|10851|遊た～ん||이자카야|미나미모리마치|南森町||||ta n
4|cafe|9998|8973|森のくじら|모리 노 쿠지라|카페·간식|후쿠시마|福島|09:30-20:00|||mori no kujira nokujira
2|curry|6554|10510|味園||음식점|닛폰바시|近鉄日本橋||||아지엔 ajien
1|curry|6751|10373|月ふたつ||음식점|닛폰바시|近鉄日本橋||||futatsu 츠키후타츠 tsukifutatsu
4|ramen|10301|9739|麺家大阪みどう|메냐 오사카 미도우|면 요리|우메다|梅田||||menya osaka midou midou 멘카오오사카미도우 menkaoosakamidou menkaosakamido
4|curry|10532|9476|世界のワイン博物館||이탈리안|우메다|大阪梅田|11:00-23:00|||world wine museum nowain 세카이노와인하쿠부츠칸 sekainowainhakubutsukan
4|cafe|10624|9580|グリル喫茶Ｋ|구리루킷사K|카페·간식|우메다|大阪梅田||||grill k guriru k gurirukissak
4|curry|10253|9781|名代 串揚が 松葉||음식점|우메다|梅田||||나다이쿠시아게가마츠바 nadaikushiagegamatsuba
4|asian|10544|9600|EVEREST TANDOORI||아시안|우메다|大阪梅田||||탄도오리
4|curry|10363|9830|マルシン|마루신|음식점|우메다|梅田||||marushin
4|curry|10540|9446|ひょうたんや|효탄야|일식·식당|우메다|大阪梅田||||hyoutanya hyotanya
4|asian|9914|9747|豪華|후 바|중식|기타신치|北新地||||hu-ba- fuba 고카 gouka goka
4|cafe|9885|9327|丸福珈琲店|마루후쿠 커피점|카페·간식|니시우메다|西梅田||||마루후쿠코히텐 marufukukohiten
4|curry|9929|9356|Enchante||음식점|니시우메다|西梅田||||엔찬테
4|curry|9345|10398|アウェイク|아웨이쿠|음식점|나니와바시|なにわ橋||||awake nakanoshima social eat awake aweiku
4|curry|9337|10308|スモーブロー キッチン ナカノシマ|스모부로 킷친 나카노시마|음식점|요도야바시|淀屋橋||||smorrebrod kitchen nakanoshima smorrebrod kitchen sumoburo kitchin nakanoshima
4|curry|9639|9487|CORONA||음식점|와타나베바시|渡辺橋
4|meat|10517|9477|BBQ33||야키니쿠|우메다|梅田||||bibikyu sanjuusan potomak
4|curry|10585|9770|むさし乃|무사시노|일식·식당|우메다|大阪梅田||||musashino musashi
0|curry|7725|9646|パプリカ食堂 Vegan|파푸리카식당 Vegan|일식·식당|니시오하시|西大橋|11:30-15:00,17:30-22:00|||shizen bar paprika shokudou vegan papurika shokudo vegan papurikashokudou vegan papurika vegan 파푸리카쇼쿠도Vegan
4|curry|10536|9415|さわら|사와라|일식·식당|오사카|大阪||||uoman group sawara
4|curry|10527|9476|bar-ya Riblin||음식점|우메다|大阪梅田||||baru ya riburin 바
4|ramen|9887|9784|楼蘭||면 요리|기타신치|北新地||||로란 rouran roran
4|izakaya|9790|9890|酒肆 花はな||이자카야|기타신치|北新地||||hana 사케하나하나 sakehanahana
0|izakaya|7427|10343|肉バルMUU||이자카야|신사이바시|心斎橋||||nikubarmuu barumuu 니쿠바루MUU nikubarumuu nikubarumu
4|curry|10537|9433|LaCazuelo -rojo-||이탈리안|오사카|大阪||||로조
4|cafe|9907|9910|ロイヤルエイト|로이야루에이토|카페·간식|히가시우메다|東梅田||||roiyarueito
4|izakaya|10563|9776|赤白|코하쿠|이자카야|우메다|大阪梅田||||kohaku kouhaku 아카시로 akashiro
4|cafe|9358|9824|ホリーズカフェ|호리즈카페|카페·간식|오에바시|大江橋|||d|holly's cafe horizukafe
4|izakaya|10526|9488|世界のビール博物館||이자카야|우메다|大阪梅田||||world beer museum nobiru 세카이노비루하쿠부츠칸 sekainobiruhakubutsukan
4|meat|10457|9461|bib baR||스테이크|오사카|大阪||||바
4|cafe|10583|9568|モンシェリー|몬셰리|카페·간식|우메다|大阪梅田||||monsheri
2|curry|6353|10242|ラケル|라케루|음식점|난바|難波|11:00-22:00|||rakeru
4|curry|10185|9653|つるとんたん|츠루톤탄|음식점|우메다|大阪梅田|10:00-20:00||d|tsurutontan
4|cafe|10319|9880|たねや茶屋|타네야자야|카페·간식|우메다|梅田|10:00-21:00|||taneyajaya taneya 타네야차야 taneyachaya
4|curry|10298|9566|サラベス|사라베스|음식점|오사카|大阪|09:00-21:00|||sarabesu
4|izakaya|10499|9799|Tendon Tenkushi Kushikatsu Ishinoya||쿠시카츠|우메다|大阪梅田|||d|h sanbangai 텐돈 텐쿠시 쿠시카츠 이시노야
0|cafe|7267|10127|カルビープラス|카루비푸라스|카페·간식|신사이바시|心斎橋||||calbee+ karubipurasu
0|curry|6963|9874|北極星 心斎橋本店|훗쿄쿠세이|음식점|난바|なんば||||hokkyokusei - shinsaibashi hokkyokusei online 홋쿄쿠세이신사이바시혼텐 hokkyokuseishinsaibashihonten
1|cafe|6649|9999|カフェ・ド・ラ・ペ|카페・도・라・페|카페·간식|난바|なんば||||kafe do ra pe
4|cafe|10560|9791|ビクター|비쿠타|카페·간식|우메다|大阪梅田||||victor bikuta
4|curry|10476|9742|京都勝牛||음식점|우메다|大阪梅田|||d|쿄토카치우시 kyoutokachiushi kyotokachiushi
4|cafe|10567|9446|Mercedes me DOWNSTAIRS COFFEE||카페·간식|우메다|大阪梅田||||커피
4|asian|10573|9564|あつむら|아츠무라|한식|우메다|大阪梅田||||atsumura
4|cafe|10258|9588|バール・デルソーレ|바루・데루소레|카페·간식|오사카|大阪||||bar del sole baru derusore
4|curry|10597|9743|サカトケ乃カミ||일식·식당|우메다|大阪梅田||||sakatoke kami 사카토케카미
4|izakaya|10613|9740|口八町||이자카야|우메다|大阪梅田|||d|쿠치하치마치 kuchihachimachi
0|izakaya|7561|10128|鳥貴族|토리키조쿠|야키토리|신사이바시|心斎橋|17:00-29:00||d|torikizoku
2|cafe|6108|10751|ufotable Cafe × マチ★アソビ CAFE|ufotable Cafe × 마치★아소비 CAFE|카페·간식|난바|難波||||ufotable cafe machi asobi cafe ufotableCafe카케루마치★아소비CAFE ufotablecafekakerumachi asobicafe
2|curry|5960|10568|上等カレーBR||카레|에비스초|恵美須町||||karebr 조토카레BR joutoukarebr jotokarebr
4|cafe|10453|9437|AUX BACCHANALES||카페·간식|오사카|大阪
4|sushi|10558|9475|しらすくじら|시라스쿠지라|해산물|우메다|大阪梅田||||shirasukujira
3|ramen|8801|11684|中華そば 辻󠄀|야마멘|라멘|덴마바시|天満橋||||yamamen soba 추카소바츠지󠄀 chuukasobatsuji chukasobatsuji
2|curry|7640|11612|Ayamedo||음식점|다니마치로쿠초메|谷町六丁目||||아야메도
2|okonomi|6542|10395|千房|치보|오코노미·철판|닛폰바시|近鉄日本橋|||d|chibo 센보우 senbou senbo
3|curry|8715|11761|岡本商店||음식점|덴마바시|天満橋||||오카모토쇼텐 okamotoshouten okamotoshoten
0|cafe|7156|8547|ダイヤメゾン|다이야메존|카페·간식|니시나가호리|西長堀||||daiya maison daiyamezon
5|curry|4618|9671|じゃんぼ總本店 鶴見橋店|Jumbo 소혼텐|음식점|신이마미야|新今宮||||jumbo sohonten janbo 잔보사토시혼텐츠루미바시텐 janbosatoshihontentsurumibashiten
5|okonomi|4573|9743|一丁お好み焼き||오코노미·철판|신이마미야|新今宮||||이치초오코노미야키 ichichouokonomiyaki ichichookonomiyaki
5|curry|4597|9707|マルタ洋食店|마루타양식점|양식|신이마미야|新今宮||||maruta 마루타요쇼쿠텐 marutayoushokuten marutayoshokuten
5|cafe|4605|9740|こおず|코오즈|카페·간식|신이마미야|新今宮||||koozu kozu
5|curry|4603|9773|むらさき|무라사키|음식점|신이마미야|新今宮||||murasaki
5|curry|4531|9754|一力||음식점|신이마미야|新今宮||||이치료쿠 ichiryoku
5|cafe|4586|9758|喫茶ジョルジオ|킷사조루지오|카페·간식|신이마미야|新今宮||||jorujio kissajorujio
5|asian|4581|9784|中華料理 盛||중식|신이마미야|新今宮||||추카료리모리 chuukaryourimori chukaryorimori
5|curry|4679|9720|奴茶屋||음식점|신이마미야|新今宮|||d|야츠차야 yatsuchaya
5|okonomi|4833|9788|お好み焼 司|츠카사|오코노미·철판|신이마미야|新今宮||||tsukasa 오코노미쇼츠카사 okonomishoutsukasa okonomishotsukasa
1|meat|7043|10176|Shogun Burger||버거|난바|なんば||||쇼군 버거
5|curry|4512|11312|一蘭拉麵||음식점|아베노바시|大阪阿部野橋||||이치란 ichiran
5|curry|4730|11374|点天||음식점|텐노지|天王寺||||텐텐 tenten
0|curry|7438|10343|Viento||음식점|나가호리바시|長堀橋
0|cafe|7338|9717|Cafe ABSINTHE||카페·간식|요쓰바시|四ツ橋||||absinthe jp 카페
3|curry|8278|11229|美祥||음식점|다니마치욘초메|谷町四丁目||||요시사치 yoshisachi
3|asian|8359|11595|天天酒家||중식|다니마치욘초메|谷町四丁目||||텐텐슈카 tentenshuka
2|curry|6611|10697|タコバーン / 大阪バーン|타코반 / 오사카반|음식점|닛폰바시|日本橋||||octopus burn / osaka burn takoban ban 타코반/오오사카반 takoban oosakaban takoban osakaban
4|cafe|9687|10385|TeeTa||카페·간식|오에바시|大江橋||||테에타
2|cafe|6752|11379|パカラ堂||카페·간식|다니마치큐초메|谷町九丁目||||pakara 파카라도우 pakaradou pakarado
4|curry|10561|9569|まいどおおきに食堂 芝田食堂|마이도오오키니식당|일식·식당|우메다|大阪梅田||||maido ookini shokudo maidoookini 마이도오오키니쇼쿠도시바타쇼쿠도우 maidoookinishokudoushibatashokudou maidookinishokudoshibatashokudo
4|cafe|10604|9410|Cafe&Meal MUJI||카페·간식|우메다|大阪梅田||||카페 무지
0|cafe|7157|8553|ことり|코토리|카페·간식|니시나가호리|西長堀||||kotori
4|cafe|10828|10102|幸せのパンケーキ 梅田店|아 Happy Pancake|카페·간식|우메다|大阪梅田||||a happy pancake senopankeki 시아와세노판케키우메다텐 shiawasenopankekiumedaten
4|izakaya|10711|9829|カッシーワ|캇시와|이자카야|우메다|大阪梅田||||cassiwa kasshiwa
0|curry|7291|8586|招き猫餡舗||음식점|니시나가호리|西長堀||||마네키네코안 manekinekoan
0|curry|7260|8553|たこ1ぴん|타코1핀|음식점|니시나가호리|西長堀||||tako1pin
5|cafe|4607|10426|ココルーム|코코루무|카페·간식|도부쓰엔마에|動物園前|10:00-19:00|||cocoroom kokorumu
1|curry|7754|11278|和える|아에루|일식·식당|마쓰야마치|松屋町||||aeru eru
5|ramen|5503|10577|なにわ新風||라멘|에비스초|恵美須町|18:00-26:00|||naniwa 나니와신푸우 naniwashinpuu naniwashinpu
4|curry|10550|9448|Mamma Parma||이탈리안|우메다|大阪梅田
0|curry|8356|9773|味蕾||음식점|혼마치|本町||||아지츠보미 ajitsubomi
0|cafe|8332|9773|狐狸庵||카페·간식|혼마치|本町||||코리안 korian
0|cafe|6986|9796|エミュリボン|에뮤리본|카페·간식|난바|大阪難波||||aimyou ribbon aimyouribbon emyuribon
2|cafe|7483|11672|ロシア料理 カフェ・ボーチカ|로시아요리 카페・보치카|카페·간식|다니마치로쿠초메|谷町六丁目||||roshia kafe bochika 로시아료리카페・보치카 roshiaryourikafe bochika roshiaryorikafe bochika
4|cafe|9970|9420|cafe boo||카페·간식|니시우메다|西梅田||||카페 보오
0|ramen|8350|9597|WHAT'S A SOBAR||소바|혼마치|本町
0|curry|8320|9635|さか蔵||음식점|혼마치|本町||||saka 사카조우 sakazou sakazo
0|meat|8280|9616|焼肉まるしま 西本町店|야키니쿠마루시마|야키니쿠|혼마치|本町||||marushima 야키니쿠마루시마니시모토마치텐 yakinikumarushimanishimotomachiten
0|izakaya|8275|9616|道楽庵||이자카야|혼마치|本町||||도라쿠안 dourakuan dorakuan
3|curry|8724|11444|ササラ|사사라|음식점|덴마바시|天満橋||||sasara
0|curry|8374|9882|上等カレー||카레|혼마치|本町|||d|kare 조토카레 joutoukare jotokare
0|curry|6773|9388|天祥||음식점|JR난바|JR難波||||텐사치 tensachi
0|curry|6773|9381|八百屋とごはん||음식점|JR난바|JR難波||||togohan 야오야토고한 yaoyatogohan
0|cafe|6779|9324|THe RITA COFFEE||카페·간식|JR난바|JR難波||||리타 커피
4|curry|10348|9830|洋食&ビール 自由亭||양식|우메다|梅田||||요쇼쿠&비루지유테이 youshoku birujiyuutei yoshoku birujiyutei
3|curry|8428|11469|dhall||카레|다니마치욘초메|谷町四丁目
4|izakaya|9884|9744|居酒屋 北野||이자카야|기타신치|北新地||||이자카야키타노 izakayakitano
5|sushi|4750|12251|一貫||스시|데라다초|寺田町||||잇칸 ikkan
4|cafe|10719|10278|カフェ kinmokusei|카페 kinmokusei|카페·간식|나카자키초|中崎町||||cafe kinmokusei kafe kinmokusei
4|curry|10544|9469|アズーロ・ヴェルドゥーラ|아즈로・베루두라|이탈리안|우메다|大阪梅田||||azuro verudoura azuro verudora
1|curry|6824|10406|Kennyasia||음식점|닛폰바시|近鉄日本橋||||켄냐시아
0|cafe|7188|10151|GRAM Shinsaibashi||카페·간식|신사이바시|心斎橋||||신사이바시
2|curry|6834|11353|GROVE||음식점|다니마치큐초메|谷町九丁目
1|cafe|6594|9669|元町一丁目カフェ||카페·간식|난바|なんば||||kafe 모토마치이치초메카페 motomachiichichoumekafe motomachiichichomekafe
3|curry|8253|11221|よそみ|요소미|카레|다니마치욘초메|谷町四丁目||||yosomi
2|ramen|6055|10510|薫|쿤|라멘|난바|難波||||kun 카오루 kaoru
0|curry|6676|9402|OKI DOKI||음식점|JR난바|JR難波||||오키 도키
1|curry|6631|9394|にしかわ|니시카와|음식점|JR난바|JR難波||||nishikawa
1|izakaya|6546|9368|絆||이자카야|JR난바|JR難波||||키즈나 kizuna
1|izakaya|6553|9367|K-story||이자카야|JR난바|JR難波|||d
1|izakaya|6554|9361|津和野||이자카야|JR난바|JR難波||||츠와노 tsuwano
1|izakaya|6556|9355|こばや|코바야|이자카야|JR난바|JR難波||||kobaya
0|curry|6575|9260|ふら〜っと。カレー家||카레|JR난바|JR難波||||fura tto kare 후라〜토。카레카 fura tto kareka
0|ramen|6569|9250|らーめん製作所 奏||라멘|JR난바|JR難波||||ramen 라멘세이사쿠쇼소우 ramenseisakushosou ramenseisakushoso
0|cafe|6585|9205|花邑||카페·간식|JR난바|JR難波||||하나 hana
1|cafe|6520|9543|カフェ三番館||카페·간식|JR난바|JR難波||||cafe sambankan kafe 카페산반칸 kafesanbankan
0|curry|7078|9275|good spoon||음식점|사쿠라가와|桜川|||d
5|curry|5803|10430|こておちゃん|코테오찬|일식·식당|에비스초|恵美須町||||koteochan
5|curry|5797|10430|ちきちゃん|치키찬|일식·식당|에비스초|恵美須町||||chikichan
5|cafe|5785|10429|喫茶憩||카페·간식|에비스초|恵美須町||||킷사이코이 kissaikoi
5|curry|5773|10428|華||일식·식당|에비스초|恵美須町||||하나 hana
5|curry|5766|10427|智||일식·식당|에비스초|恵美須町||||사토시 satoshi
4|curry|10323|9807|マサラ|마사라|카레|우메다|梅田||||masara
4|curry|9906|9838|豚々亭||음식점|기타신치|北新地||||부타々친 buta chin
4|izakaya|9863|9842|居酒屋 平田||이자카야|기타신치|北新地||||이자카야히라타 izakayahirata
4|curry|10592|9767|赤のれん|아카노렌|일식·식당|우메다|大阪梅田||||akanoren noren
4|sushi|10432|9694|うなぎの中庄|우나기 노 나카쇼|장어|우메다|梅田||||unagi no nakasho unagino 우나기노나카쇼우
1|cafe|6590|10085|Cafe The Plant Room||카페·간식|난바|なんば||||카페
1|cafe|6590|10094|英國屋||카페·간식|난바|なんば|||d|에이쿠니야 eikuniya
1|meat|6664|10337|力丸 千日前店||야키니쿠|닛폰바시|近鉄日本橋||||kabs800 리키마루센니치마에텐 rikimarusennichimaeten
1|curry|6882|10332|たこ八|타코하치 타코야키|음식점|닛폰바시|近鉄日本橋|10:00-23:00||d|takohachi takoyaki takohachi tako
1|sushi|6878|10254|元禄寿司 道頓堀店|겐로쿠 스시 도톤보리점|스시|난바|なんば|11:00-22:30|||genrokuzusi 겐로쿠스시도톤보리텐 genrokusushidoutonboriten genrokusushidotonboriten
2|meat|6461|10349|Brooklyn Mashed Beef & Burger||버거|난바|難波||||버거
1|curry|6788|10321|甘蘭||음식점|닛폰바시|近鉄日本橋||||아마란 amaran
1|cafe|6733|10244|Willchá||카페·간식|난바|なんば|||d
4|cafe|10666|10668|賽翁||카페·간식|나카자키초|中崎町|13:00-23:00|||사이오키나 saiokina
1|curry|6408|9837|プコ家||음식점|난바|なんば||||puko 푸코카 pukoka
2|asian|6270|10414|Khao man gai kitchen||아시안|난바|難波||||만 가이 키친
1|ramen|6935|10251|神戸牛拉麺 ９１５|코베 라멘|라멘|난바|なんば||||kobe ramen 코베우시멘915 koubeushimen915 kobeushimen915
1|curry|6881|10337|Octopus Balls 道頓堀店||음식점|닛폰바시|近鉄日本橋|11:30-25:00|||OctopusBalls도톤보리텐 octopusballsdoutonboriten octopusballsdotonboriten
2|meat|6243|10488|難波肉劇場|Namba 니쿠 게키조우|스테이크|난바|難波||||namba niku gekijou 난바니쿠게키조우 nanbanikugekijou nanbanikugekijo
4|izakaya|10264|10106|大衆酒場ぎふや||이자카야|히가시우메다|東梅田||||gifuya 타이슈사카바기후야 taishuusakabagifuya taishusakabagifuya
4|izakaya|10254|10107|横綱 東通り店||이자카야|히가시우메다|東梅田||||4527 요코즈나히가시도오리텐 yokozunahigashidooriten yokozunahigashidoriten
4|izakaya|10305|10204|いっとく|잇토쿠|이자카야|히가시우메다|東梅田|||d|ittoku
4|curry|10467|9500|Søsh The Market Bar||음식점|우메다|梅田||||바
2|sushi|6679|10513|大阪うなぎぐみ|오사카우나기구미|장어|닛폰바시|近鉄日本橋||||osaka unagi gumi unagigumi 오오사카우나기구미 oosakaunagigumi
0|curry|7230|9804|アイスドッグ|아이스돗구|음식점|요쓰바시|四ツ橋||||ice dog aisudoggu
4|ramen|10348|9840|しんきょう Part 1|신쿄 Part 1|면 요리|우메다|梅田||||shinkyou part 1 shinkyopart1
4|curry|10528|9419|Motta Porteno||양식|오사카|大阪||||caminoco 못타
4|ramen|9848|9857|虎ノ王 大阪駅前第二ビル店||면 요리|기타신치|北新地|11:00-22:30|||no biru 토라노오오오사카에키마에다이니비루텐 toranoouoosakaekimaedainibiruten toranouosakaekimaedainibiruten
4|curry|10489|9041|新三浦|신 미우라|일식·식당|오사카|大阪||||shin-miura
5|okonomi|5431|11413|okonomiyaki takara||오코노미·철판|시텐노지마에|四天王寺前夕陽ヶ丘||||오코노미야키 타카라
5|ramen|5058|10658|あぶらや|아부라야|면 요리|도부쓰엔마에|動物園前|07:00-19:30|||aburaya
5|curry|5177|10612|ジャンボ釣船 つり吉||음식점|도부쓰엔마에|動物園前|||d|janbo tsuri 잔보츠리부네츠리키치 janbotsuribunetsurikichi
2|curry|6479|10590|大源味噌||음식점|닛폰바시|日本橋||||daigen miso 다이미나모토미소 daiminamotomiso
2|cafe|6887|10555|フクロウカフェ|후쿠로우카페|카페·간식|닛폰바시|日本橋||||cafe lucky owl fukuroukafe 후쿠로카페 fukurokafe
4|sushi|10061|10042|すし渡|스시 와타리|스시|히가시우메다|東梅田||||sushi watari sushi 스시와타시 sushiwatashi
1|curry|6930|10188|しゃぶしゃぶ温野菜||일식·식당|난바|なんば|||d|shabushabu 샤부샤부아츠시야사이 shabushabuatsushiyasai
4|izakaya|10055|10045|さしすせそ|사시스세소|이자카야|히가시우메다|東梅田||||sa shi su se so sashisuseso
4|sushi|10268|10250|魚心||스시|히가시우메다|東梅田|||d|uoshin うおしん 우오고코로 uogokoro
4|curry|9907|9957|ダイヤモンドカリー|다이야몬도카리|카레|히가시우메다|東梅田|11:00-20:30|||diamond curry daiyamondokari
4|izakaya|9907|9936|マキシ亭||이자카야|히가시우메다|東梅田||||makishi 마키시테이 makishitei
4|izakaya|9907|9941|徳田酒店||이자카야|히가시우메다|東梅田|||d|토쿠타사케텐 tokutasaketen
4|curry|9900|9814|コロンボ|코론보|음식점|기타신치|北新地||||colombo koronbo
4|ramen|9869|9842|麺屋7.5Hz 梅田店|멘야7.5Hz|면 요리|기타신치|北新地||||멘야7.5Hz우메다텐 menya7 5hzumedaten
0|izakaya|8230|9639|蛸のつぼ||이자카야|혼마치|本町||||notsubo 타코노츠보 takonotsubo
0|izakaya|8233|9596|ごん田||이자카야|혼마치|本町||||gon 곤타 gonta
0|izakaya|8263|9670|餃子酒場マル餃||이자카야|혼마치|本町||||maru 교자사카바마루 gyouzasakabamaru gyozasakabamaru
0|curry|8233|9641|つるまる饂飩||음식점|혼마치|本町|||d|tsurumaru 츠루마루돈 tsurumaruudon tsurumarudon
0|ramen|8263|9664|横浜家系ラーメン幸来家||라멘|혼마치|本町||||ramen 요코하마카케이라멘유키카 yokohamakakeiramenyukika
0|izakaya|8230|9657|串ばか||이자카야|혼마치|本町||||baka 쿠시바카 kushibaka
0|izakaya|8305|9653|いっぱい|잇파이|이자카야|혼마치|本町||||ippai
0|meat|8304|9630|炭火焼肉 HOんMACHI|스미비야키니쿠 HO은MACHI|야키니쿠|혼마치|本町||||sumibiyakinikuhonmachi
0|curry|8275|9526|RICH GARDEN||음식점|혼마치|本町|||d
0|cafe|8260|9625|TONTON||카페·간식|혼마치|本町||||톤톤
0|curry|8278|9650|大阪ハラルムガル|오사카하라루무가루|음식점|혼마치|本町||||osaka halal mughal hararumugaru 오오사카하라루무가루 oosakahararumugaru osakahararumugaru
0|izakaya|8305|9644|のりを|노리오|이자카야|혼마치|本町|||d|norio
0|izakaya|8305|9636|ひびき屋|히비키야|이자카야|혼마치|本町||||hibiki hibikiya
0|izakaya|8300|9535|はれるや|하레루야|이자카야|혼마치|本町||||hareruya
0|cafe|8298|9562|Daily REPUBLIC||카페·간식|혼마치|本町
0|izakaya|8304|9661|おくまん|오쿠만|이자카야|혼마치|本町|||d|okuman
4|cafe|9901|9217|Holly's Café||카페·간식|니시우메다|西梅田|||d
4|curry|9957|9204|隨緑亭||음식점|니시우메다|西梅田||||미도리테이 midoritei
4|curry|9939|9200|エスカーレ|에스카레|음식점|니시우메다|西梅田||||escale esukare
4|izakaya|9690|9163|炉とマタギ||이자카야|후쿠시마|福島||||tomatagi 로토마타기 rotomatagi
4|sushi|9693|9161|井津長||스시|후쿠시마|福島||||이츠초우 itsuchou itsucho
0|curry|7105|9923|Mago San -Okinomiyaki et tamago||음식점|신사이바시|心斎橋||||마고 산 오키노미야키 타마고
0|cafe|7994|9983|public||카페·간식|혼마치|本町
0|curry|7977|9964|Kitchen HARU||음식점|혼마치|本町||||키친 하루
0|izakaya|7963|9965|Go37||이자카야|혼마치|本町
0|izakaya|7965|9961|洋風酒場 STANDARD OSAKA||이자카야|혼마치|本町||||요후사카바STANDARDOSAKA youfuusakabastandardosaka yofusakabastandardosaka
0|cafe|7913|9913|HARZ||카페·간식|혼마치|本町
0|curry|7853|9911|GARB||음식점|신사이바시|心斎橋
0|curry|7796|9913|空色COLOR||음식점|신사이바시|心斎橋||||소라이로COLOR sorairocolor
0|izakaya|7711|9627|とびた|토비타|이자카야|니시오하시|西大橋||||tobita
0|izakaya|7721|9606|もだん|모단|이자카야|니시오하시|西大橋||||modan
0|curry|7683|9413|yobareya||음식점|니시오하시|西大橋||||요바레야
0|curry|8443|9767|ETXOLA||음식점|혼마치|本町
0|curry|8410|9769|CALENDAR||음식점|혼마치|本町
0|curry|8445|9726|元|겐|음식점|혼마치|本町||||gen 모토 moto
0|izakaya|8445|9740|優||이자카야|혼마치|本町||||유우 yuu
0|izakaya|8445|9746|リラ|리라|이자카야|혼마치|本町||||rira
0|izakaya|8445|9753|鬼酔||이자카야|혼마치|本町||||오니요이 oniyoi
0|curry|8458|9761|gastroteka bimendi||음식점|혼마치|本町||||비멘지
4|cafe|9748|9355|あまでお|아마데오|카페·간식|니시우메다|西梅田||||amadeo
4|cafe|9695|9384|NITO||카페·간식|니시우메다|西梅田||||니토
4|cafe|10381|9518|Komin Cafe||카페·간식|오사카|大阪||||코민 카페
2|cafe|6878|11368|富亭カフェ||카페·간식|다니마치큐초메|谷町九丁目||||kafe 토미테이카페 tomiteikafe
0|curry|8341|9773|LE CoMPTOIR du goût||음식점|혼마치|本町
0|izakaya|6920|9237|花木肉店||이자카야|사쿠라가와|桜川||||하나키니쿠텐 hanakinikuten
0|cafe|7027|9375|吉招||카페·간식|사쿠라가와|桜川||||kictshow 요시 yoshi
0|izakaya|7024|9384|このむ|코노무|이자카야|사쿠라가와|桜川||||konomu
0|cafe|7048|9360|café de Pal||카페·간식|사쿠라가와|桜川
0|cafe|7293|9407|ローストン|로스톤|카페·간식|요쓰바시|四ツ橋||||rosuton
0|curry|7356|9230|MOUTON||음식점|니시오하시|西大橋||||모톤
0|cafe|7353|8992|ワルン|와룬|카페·간식|니시나가호리|西長堀||||warung warun
4|asian|9355|9611|妻家房||한식|와타나베바시|渡辺橋||||츠마카보우 tsumakabou tsumakabo
4|curry|9344|9593|インデアンカレー|인데안카레|카레|와타나베바시|渡辺橋|||d|indian curry indeankare
4|izakaya|9333|9594|麒麟のまち||이자카야|와타나베바시|渡辺橋||||nomachi 키린노마치 kirinnomachi
4|izakaya|9365|9610|遊遊||이자카야|와타나베바시|渡辺橋|11:00-15:00,17:00-23:00
4|ramen|9363|9590|千万喜||우동|와타나베바시|渡辺橋||||센반키 senbanki
4|sushi|9353|9591|魚がし日本一||스시|와타나베바시|渡辺橋||||gashi 사카나가시닛폰이치 sakanagashinipponichi
4|curry|9335|9616|PRONT IL BAR||음식점|와타나베바시|渡辺橋||||바
4|cafe|9334|9625|REGALO||카페·간식|와타나베바시|渡辺橋
4|izakaya|9345|9636|HUB 中之島フェスティバルプラザ店||이자카야|와타나베바시|渡辺橋||||pub hub hub fesutibarupuraza HUB나카노시마페스티바루푸라자텐 hubnakanoshimafesutibarupurazaten
4|curry|9344|9622|SALAD FIGHT||음식점|와타나베바시|渡辺橋
4|cafe|9366|9618|靖一郎豆乳&cafe||카페·간식|와타나베바시|渡辺橋||||야스시이치로토뉴&cafe yasushiichiroutounyuu cafe yasushiichirotonyu cafe
4|izakaya|9325|9566|藤よし||이자카야|와타나베바시|渡辺橋||||yoshi 후지요시 fujiyoshi
4|curry|9339|9576|福知山ちゃった||음식점|와타나베바시|渡辺橋||||chatta 후쿠치야마찻타 fukuchiyamachatta
4|ramen|9343|9575|ストライク軒 中之島フェスティバルプラザ店|Strike 켄|라멘|와타나베바시|渡辺橋||||strike ken sutoraiku fesutibarupuraza 스토라이쿠노키나카노시마페스티바루푸라자텐 sutoraikunokinakanoshimafesutibarupurazaten
4|meat|9353|9574|シーガルダイナー 中之島店|시가루다이나|버거|와타나베바시|渡辺橋||||seagull diner shigarudaina 시가루다이나나카노시마텐 shigarudainanakanoshimaten
4|ramen|10050|10043|しぇからしか|셰카라시카|라멘|히가시우메다|東梅田||||shekara sheka shekarashika
4|izakaya|9905|9827|新・酒場なじみ野||이자카야|기타신치|北新地|14:00-23:00||d|friendly co najimi 신・사카바나지미노 shin sakabanajimino
4|curry|9914|9813|グリル北斗星|구리루 호쿠토세이|일식·식당|기타신치|北新地||||grill hokutosei guriru hokutosei guriru
4|izakaya|10144|10009|Andre||이자카야|히가시우메다|東梅田
4|sushi|9988|10051|立ち食い鮨 謹賀 お初天神店||스시|히가시우메다|東梅田||||타치구이스시킨가오하츠텐진텐 tachiguisushikingaohatsutenjinten
4|izakaya|9897|9936|新・酒場なじみ野||이자카야|히가시우메다|東梅田|14:00-23:00||d|friendly co najimi 신・사카바나지미노 shin sakabanajimino
4|meat|9935|9882|ゼッテリア ディアモール大阪店|젯테리아|버거|히가시우메다|東梅田||||zetteria zetteria diamoru 젯테리아디아모루오오사카텐 zetteriadiamoruoosakaten zetteriadiamoruosakaten
4|izakaya|10209|10126|直福|나오후쿠|이자카야|히가시우메다|東梅田|11:00-23:00|||naofuku 초쿠후쿠 chokufuku
4|cafe|10388|9838|ニューYC|뉴YC|카페·간식|우메다|梅田||||nyuyc
2|izakaya|6657|10549|てじや|테지야|이자카야|닛폰바시|近鉄日本橋||||tejiya
4|izakaya|10824|10446|惣菜バル たべり||이자카야|나카자키초|中崎町||||baru taberi 소자이바루타베리 souzaibarutaberi sozaibarutaberi
0|curry|8409|9904|QUATTRO||음식점|혼마치|本町
0|curry|8387|9846|Q.T.8||음식점|혼마치|本町
0|izakaya|8404|9826|うちわや|우치와야|이자카야|혼마치|本町||||uchiwaya
0|ramen|8409|9825|蕎麦や||소바|혼마치|本町||||소바야 sobaya
0|curry|8417|9826|初中後||음식점|혼마치|本町||||하츠나카고 hatsunakago
4|asian|10484|9903|東春閣|토슌카쿠|중식|우메다|大阪梅田|11:00-22:00|||toushunkaku 히가시하루 higashiharu
4|ramen|10015|8972|西梅田らんぷ||라멘|후쿠시마|福島||||ranpu 니시우메다란푸 nishiumedaranpu
0|curry|8329|9514|そばよし|소바요시|음식점|혼마치|本町|||d|sobayoshi
0|cafe|8358|9578|FLOU CAFE||카페·간식|혼마치|本町||||카페
0|izakaya|8360|9649|酒場とらず|사카바토라즈|이자카야|혼마치|本町||||torazu sakabatorazu
0|izakaya|8346|9617|鳥貴族|토리키조쿠|야키토리|혼마치|本町|||d|torikizoku
0|izakaya|8354|9535|鳥ちょうちん||이자카야|혼마치|本町||||chouchin 토리초친 torichouchin torichochin
0|curry|8332|9829|てんぐ屋|텐구야|음식점|혼마치|本町||||honmachi tengu tenguya
0|asian|8326|9828|Siddartha||아시안|혼마치|本町
0|curry|8318|9829|味べい||음식점|혼마치|本町||||bei 아지베이 ajibei
0|izakaya|8306|9829|凡座||이자카야|혼마치|本町
0|meat|8296|9829|炭火焼肉あぐら|스미비야키니쿠아구라|야키니쿠|혼마치|本町||||tran's kitchen agura sumibiyakinikuagura
0|izakaya|8286|9897|木温||이자카야|혼마치|本町||||키아츠시 kiatsushi
0|curry|8315|9895|志可||음식점|혼마치|本町||||코코로자시카 kokorozashika
0|curry|8313|9904|MANUKA||음식점|혼마치|本町||||마누카
0|izakaya|8285|9872|西海||이자카야|혼마치|本町||||니시우미 nishiumi
4|curry|9883|10825|ウオマチ|우오마치|일식·식당|미나미모리마치|南森町||||uomachi
4|curry|9894|10741|ソラマメ食堂|소라마메식당|일식·식당|미나미모리마치|南森町||||soramame 소라마메쇼쿠도우 soramameshokudou soramameshokudo
4|izakaya|9887|10739|どん呑||이자카야|미나미모리마치|南森町||||don
0|curry|8112|9612|DECO||음식점|혼마치|本町
0|izakaya|8217|9497|吾作どん||이자카야|혼마치|本町|||d|don 와레사쿠돈 waresakudon
0|asian|8211|9374|中華料理 華||중식|혼마치|本町||||추카료리하나 chuukaryourihana chukaryorihana
4|curry|10320|9799|はなだこ|하나다코|음식점|우메다|梅田||||hanadako
0|asian|8246|9447|ベトナム屋ヨー!|베토나무야요!|아시안|혼마치|本町||||dzo! betonamu yo betonamuyayo
0|sushi|8256|9426|海鮮グリル遊食・喝||해산물|혼마치|本町||||yusyoku・katu guriru 카이센구리루쇼쿠・카츠 kaisengurirushoku katsu
0|curry|8234|9369|ポップ・ア・ココ|폿푸・아・코코|음식점|혼마치|本町||||pop a coco poppu a koko
0|ramen|8238|9368|ラーメンつけ麺 笑福||라멘|혼마치|本町||||shoufuku fu koku ramentsuke 라멘츠케멘에미후쿠 ramentsukemenemifuku
0|izakaya|8307|9453|中も津屋||이자카야|혼마치|本町||||나카모츠야 nakamotsuya
0|curry|8288|9408|まろ亭||음식점|혼마치|本町||||maro 마로테이 marotei
0|izakaya|8274|9408|立呑みキッチンスタジアム|타치노미킷친스타지아무|이자카야|혼마치|本町||||mikitchinsutajiamu 타츠노미킷친스타지아무 tatsunomikitchinsutajiamu
4|cafe|10095|9882|タシロ コーヒー ロースターズ|타시로 코히 로스타즈|카페·간식|히가시우메다|東梅田||||tashiro kohi rosutazu
4|meat|10071|9917|シェイクシャック|셰이쿠샷쿠|버거|히가시우메다|東梅田|10:00-22:00|||shake shack sheikushakku
4|cafe|10145|9806|コスメキッチンアダプテーション|코스메킷친아다푸테숀|카페·간식|우메다|大阪梅田||||cosme kitchen adaptation kosumekitchinadaputeshon
4|cafe|10134|9831|喫茶館 英國屋倶楽部||카페·간식|우메다|大阪梅田||||킷사칸에이쿠니야쿠라부 kissakaneikuniyakurabu
4|cafe|10138|9814|カフェ モロゾフ|카페 모로조후|카페·간식|우메다|大阪梅田||||cafe morozoff kafe morozofu
4|curry|9709|10390|衣笠||음식점|오에바시|大江橋||||키누가사 kinugasa
0|curry|7997|9925|大衆食堂 Hiza-Koshi||일식·식당|혼마치|本町||||타이슈쇼쿠도Hiza-Koshi taishuushokudouhiza koshi taishushokudohiza koshi
0|cafe|7997|9917|ann||카페·간식|혼마치|本町||||안
4|curry|9707|10199|地鶏 専門店 マルエ||음식점|오에바시|大江橋||||marue 치니와토리센몬텐마루에 chiniwatorisenmontenmarue
4|cafe|10938|10343|うさぎカフェ|우사기카페|카페·간식|나카자키초|中崎町|13:00-17:00|||usagikafe
4|cafe|10934|10343|KAYA cafe||카페·간식|나카자키초|中崎町||||카야 카페
4|cafe|10922|10345|ma-jo cafe||카페·간식|나카자키초|中崎町||||카페
4|cafe|10770|10390|ててりあ|테테리아|카페·간식|나카자키초|中崎町|11:30-24:00|||teteria
4|izakaya|9853|9818|居酒屋 きんやま|이자카야 킨야마|이자카야|기타신치|北新地|11:00-23:30|||kinyama izakayakinyama
4|curry|9630|9418|地鶏旬菜 心水||음식점|와타나베바시|渡辺橋||||치니와토리슌사이코코로스이 chiniwatorishunsaikokorosui
4|curry|9628|9399|ファミーユ|파미유|음식점|와타나베바시|渡辺橋||||famiyu
4|curry|9626|9411|堂島かつの||음식점|와타나베바시|渡辺橋||||katsuno 도지마카츠노 doujimakatsuno dojimakatsuno
4|curry|9626|9406|ラ・クレール|라・쿠레루|음식점|와타나베바시|渡辺橋||||ra kureru
4|curry|9621|9410|Osteria da Paolo||이탈리안|와타나베바시|渡辺橋|11:30-14:30,17:30-22:30
4|okonomi|9598|9400|鉄板料理堂島||오코노미·철판|와타나베바시|渡辺橋||||텟판료리도지마 teppanryouridoujima teppanryoridojima
4|curry|9602|9399|花様|카 요우|음식점|와타나베바시|渡辺橋|11:30-24:00|||ka-you 하나사마 hanasama
4|izakaya|9637|9470|有酒魚ぐあん|구안|이자카야|와타나베바시|渡辺橋||||guan 유사케교구안 yuusakegyoguan yusakegyoguan
4|curry|9626|9453|和しん||음식점|와타나베바시|渡辺橋||||shin 카즈신 kazushin
4|curry|9570|9426|AMA-LUR||음식점|와타나베바시|渡辺橋||||아마
4|curry|9573|9439|磯一||음식점|와타나베바시|渡辺橋||||이소이치 isoichi
4|cafe|9569|9419|コバヤシ|코바야시|카페·간식|와타나베바시|渡辺橋||||kobayashi
0|izakaya|8263|9509|酒場かん家||이자카야|혼마치|本町||||kan 사카바칸카 sakabakanka
0|izakaya|8278|9510|おばんざい ゆかや|오반자이 유카야|이자카야|혼마치|本町||||obanzai yukaya
0|izakaya|8267|9510|市松庵||이자카야|혼마치|本町||||이치마츠안 ichimatsuan
0|izakaya|8266|9505|いちりん|이치린|이자카야|혼마치|本町||||ichirin
0|curry|8282|9524|ビストロ ポップ ア ココ|비스토로 폿푸 아 코코|프렌치|혼마치|本町||||bistro pop a coco bisutoro poppu a koko
4|izakaya|9852|9860|肴屋 あしか|아시카|이자카야|기타신치|北新地||||ashika 사카나야아시카 sakanayaashika
0|curry|7141|8847|南堀江食堂||일식·식당|니시나가호리|西長堀||||미나미호리에쇼쿠도우 minamihorieshokudou minamihorieshokudo
0|izakaya|7141|8585|たっちゃん|탓찬|이자카야|니시나가호리|西長堀||||tatchan
4|ramen|9631|9453|麻辣担々麺 堂島||면 요리|와타나베바시|渡辺橋||||아사々멘도지마 asa mendoujima asa mendojima
3|asian|8624|11562|シダラタ|시다라타|아시안|덴마바시|天満橋|||d|siddartha shidarata
3|ramen|8622|11562|あげは|아게하|라멘|덴마바시|天満橋||||ageha
4|izakaya|9683|9369|くすの木||이자카야|와타나베바시|渡辺橋||||kusuno 쿠스노키 kusunoki
4|curry|9722|9426|Orobianco OSTERIA||음식점|니시우메다|西梅田|11:30-23:00
4|curry|9730|9451|T&C WineSalon||음식점|니시우메다|西梅田
4|cafe|9922|9462|梅田コーヒー院|우메다 커피 인|카페·간식|니시우메다|西梅田||||umeda coffee in 우메다코히인 umedakohiin
4|cafe|10630|9952|Butter 茶屋町店||카페·간식|우메다|大阪梅田||||Butter차야마치텐 butterchayamachiten
4|meat|10435|10140|いきなり！ステーキ|이키나리!스테키|스테이크|우메다|大阪梅田|||d|ikinari steak ikinari suteki
4|izakaya|10078|10068|杉玉|스기타마|이자카야|히가시우메다|東梅田|||d|sugitama
4|izakaya|10344|9788|立呑み うめや|타치노미 우메야|이자카야|우메다|梅田||||umeya mi umeya 타츠노미우메야 tatsunomiumeya
4|ramen|10019|9915|煮干しらーめん 玉五郎||라멘|히가시우메다|東梅田|11:00-23:00||d|shiramen 니보시시라멘타마고로우 niboshishiramentamagorou niboshishiramentamagoro
4|cafe|10103|10564|natural kitchen めだか 2号店|natural kitchen 메다카|카페·간식|히가시우메다|東梅田||||shin medaka natural kitchen medaka 2 naturalkitchen메다카2고텐 naturalkitchenmedaka2gouten naturalkitchenmedaka2goten
4|curry|10154|10522|瓦そば すずめ||일식·식당|히가시우메다|東梅田||||k suzume soba suzume 카와라소바스즈메 kawarasobasuzume
4|cafe|9637|9635|Nuts Day||카페·간식|기타신치|北新地
4|cafe|10550|9998|Eggs ‘n Things 梅田茶屋町店||카페·간식|우메다|大阪梅田||||Eggs‘nThings우메다차야마치텐 eggs nthingsumedachayamachiten
4|izakaya|9651|9528|UMEDA CHU-HI 35||이자카야|기타신치|北新地||||우메다 추
4|curry|10377|9833|新喜楽||일식·식당|우메다|梅田||||신키라쿠 shinkiraku
4|curry|10371|9835|えき亭|에키테이|음식점|우메다|梅田||||ekitei eki 에키친 ekichin
4|meat|10015|9908|グリル欧風軒||스테이크|히가시우메다|東梅田||||guriru 구리루오후노키 guriruoufuunoki guriruofunoki
4|izakaya|10315|9587|Craft Beer Market||이자카야|오사카|大阪|11:00-24:00
4|izakaya|9722|9378|中華バル堂島||이자카야|니시우메다|西梅田|17:30-22:30|||baru 추카바루도지마 chuukabarudoujima chukabarudojima
4|asian|10646|9785|鶏の諺 阪急梅田店||중식|우메다|大阪梅田||||saba6 니와토리노코토와자한큐메다텐 niwatorinokotowazahankyuuumedaten niwatorinokotowazahankyuumedaten
4|ramen|10381|10249|揚子江ラーメン名門||라멘|우메다|大阪梅田||||ramen 요스코라멘메이몬 yousukouramenmeimon yosukoramenmeimon
4|cafe|10379|9783|Mior||카페·간식|우메다|梅田
0|ramen|7664|10789|牛骨王||면 요리|나가호리바시|長堀橋||||우시보네오우 ushiboneou ushiboneo
4|curry|10315|10270|堂山食堂||일식·식당|히가시우메다|東梅田|||d|도야마쇼쿠도우 douyamashokudou doyamashokudo
4|cafe|10383|9785|Bell||카페·간식|우메다|梅田
4|curry|10841|9891|SOLVIVA||음식점|우메다|大阪梅田
4|curry|10553|10040|リストランテ 翔21||이탈리안|우메다|大阪梅田||||risutorante 21 리스토란테쇼21 risutoranteshou21 risutorantesho21
4|curry|10533|9997|WHARF||이탈리안|우메다|大阪梅田
2|cafe|7639|11577|Le Havre||카페·간식|다니마치로쿠초메|谷町六丁目
0|cafe|7741|9155|珈琲苑||카페·간식|니시오하시|西大橋||||코히엔 kohien
0|cafe|7741|9150|べつばら|베츠바라|카페·간식|니시오하시|西大橋||||betsubara
1|izakaya|6558|10224|バルバレスコ 難波店|바루바레스코|이자카야|난바|なんば||||barubaresuko 바루바레스코난바텐 barubaresukonanbaten
4|cafe|10453|10307|豆吉||카페·간식|나카자키초|中崎町||||마메키치 mamekichi
0|ramen|8261|9660|やまなからーめん|야마나카라멘|라멘|혼마치|本町||||yamanakaramen
0|izakaya|8264|9659|お燗やまなか||이자카야|혼마치|本町||||o yamanaka 오칸야마나카 okanyamanaka
3|cafe|8718|11443|MUC||카페·간식|덴마바시|天満橋
4|curry|10261|9990|ピヨ|피요|카레|히가시우메다|東梅田||||piyo
4|izakaya|9357|9573|WINEHALL GLAMOUR 中之島店||이자카야|와타나베바시|渡辺橋||||WINEHALLGLAMOUR나카노시마텐 winehallglamournakanoshimaten winehallglamornakanoshimaten
4|izakaya|10459|10296|創菜酒房おん Umeda店||이자카야|나카자키초|中崎町||||on umeda 소사이슈보온Umeda텐 sousaishubouonumedaten sosaishuboonumedaten
4|ramen|10426|10141|揚子江ラーメン|요스코라멘|라멘|우메다|大阪梅田|||d|ramen yousukouramen yosukoramen
4|izakaya|9915|9935|マルリキ|마루리키|이자카야|히가시우메다|東梅田||||maruriki
4|curry|10472|10318|京風 青山||일식·식당|나카자키초|中崎町||||쿄후아오야마 kyoufuuaoyama kyofuaoyama
4|okonomi|10374|10003|Yama Chan||타코야키|우메다|梅田||||야마 찬
4|ramen|9915|9931|めん次郎||면 요리|히가시우메다|東梅田||||men 멘지로우 menjirou menjiro
4|curry|10385|10114|九州うまか||일식·식당|우메다|大阪梅田||||kyushu umaka cosmicdiner umaka 큐슈마카 kyuushuuumaka
5|curry|5890|10496|日本橋五丁目食堂||일식·식당|에비스초|恵美須町||||니혼바시고초메쇼쿠도우 nihonbashigochoumeshokudou nihonbashigochomeshokudo
5|curry|5883|10535|やまぐち|야마구치|음식점|에비스초|恵美須町|||d|yamaguchi
5|curry|5901|10540|ミニッツ デリ|미닛츠 데리|음식점|에비스초|恵美須町||||minittsu deri
4|izakaya|10465|10136|Three Field||이자카야|우메다|大阪梅田
4|cafe|10455|10326|Jazz On Top||카페·간식|나카자키초|中崎町||||jazuontoppu
5|cafe|4155|11244|パルファン|파루판|카페·간식|아베노|阿倍野|11:30-21:00|||parufan
4|curry|9883|10833|舵||음식점|미나미모리마치|南森町||||카지 kaji
4|curry|9596|9694|雅しゅとうとう||음식점|기타신치|北新地||||shutoutou 미야비슈토토우 miyabishutoutou miyabishutoto
5|ramen|5782|11037|龍麺坊||면 요리|시텐노지마에|四天王寺前夕陽ヶ丘||||ryumembou 류멘보우 ryuumenbou ryumenbo
2|cafe|6181|11120|こころひかる|코코로히카루|카페·간식|시텐노지마에|四天王寺前夕陽ヶ丘||||kokorohikaru
2|ramen|6228|11071|天下一品|텐카잇핀|라멘|시텐노지마에|四天王寺前夕陽ヶ丘|||d|tenkaippin
5|izakaya|4914|12313|藤平|토베|이자카야|데라다초|寺田町||||tobe 후지히라 fujihira
4|curry|10352|9817|おおさかぐりる|오오사카구리루|음식점|우메다|梅田|11:00-23:00|||osaka grill osaka guriru oosakaguriru
4|sushi|10386|9807|梅田 吉野||스시|우메다|梅田||||우메다요시노 umedayoshino
4|curry|9951|9397|リストランテ ル・ミディ ひらまつ|리스토란테 루・미디 히라마츠|이탈리안|니시우메다|西梅田||||ristorante le midi hiramatsu risutorante ru midi hiramatsu
4|cafe|10493|9887|フレッズカフェ|후렛즈카페|카페·간식|우메다|大阪梅田||||fred's cafe furezzukafe
4|izakaya|10061|10057|オハツ商店|오하츠 쇼텐|이자카야|히가시우메다|東梅田||||ohatsu shoten ohatsu ohatsushouten
5|cafe|5452|11390|Hyakka||카페·간식|시텐노지마에|四天王寺前夕陽ヶ丘||||햣카
2|ramen|6666|10920|麺屋 青空||면 요리|닛폰바시|日本橋||||멘야아오조라 menyaaozora
4|sushi|10385|9801|しおや本店|시오야본점|해산물|우메다|梅田|11:00-23:00|||shioyahonten kk shioya shioya 시오야혼텐
5|ramen|4980|12287|麺屋 茜||면 요리|데라다초|寺田町||||멘야아카네 menyaakane
1|curry|6317|9815|JUNGLE Namba||음식점|난바|難波
5|cafe|4571|9898|甘党・喫茶ハマヤ||카페·간식|신이마미야|新今宮||||hamaya 아마토・킷사하마야 amatou kissahamaya amato kissahamaya
5|curry|4656|10189|ごはん屋ほまれ|고한야호마레|일식·식당|도부쓰엔마에|動物園前||||gohan homare gohanyahomare
5|curry|4913|10201|大寅食堂||일식·식당|신이마미야|新今宮||||다이토라쇼쿠도우 daitorashokudou daitorashokudo
5|ramen|4819|10172|きらく|키라쿠|면 요리|도부쓰엔마에|動物園前|||d|kiraku
5|curry|4873|10254|キッチンはぎちゃ|킷친하기차|일식·식당|도부쓰엔마에|動物園前||||kitchinhagicha
5|ramen|4936|11830|和匠||면 요리|텐노지|天王寺||||카즈타쿠미 kazutakumi
0|curry|8158|9911|ヨツバカリー|요츠바카리|카레|혼마치|本町||||yotsubakari
1|meat|6704|9701|焼肉 力丸 なんば湊町店||야키니쿠|난바|大阪難波||||nanba 야키니쿠리키마루난바미나토마치텐 yakinikurikimarunanbaminatomachiten
4|izakaya|9848|9950|新世界串カツ からさき|신세카이쿠시카츠 카라사키|쿠시카츠|기타신치|北新地||||katsu karasaki shinsekaikushikatsukarasaki
2|cafe|6435|10301|しらたま|시라타마|카페·간식|난바|難波||||shiratama
4|meat|10708|9810|甘太郎|아마타로|야키니쿠|우메다|大阪梅田|||d|amataro amatarou 아마타로우
4|cafe|10372|9830|ドリヤード|도리야도|카페·간식|우메다|梅田||||dryad doriyado
1|izakaya|6610|10226|甘太郎||이자카야|난바|なんば|||d|아마타로우 amatarou amataro
2|curry|7502|11534|橋の湯食堂|하시노유 SYOKUDO|일식·식당|다니마치로쿠초메|谷町六丁目||||hashinoyu syokudo 하시노유쇼쿠도우 hashinoyushokudou hashinoyushokudo
0|asian|7277|9647|餃子の王将|교자노 오쇼|교자|요쓰바시|四ツ橋|||d|gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
0|curry|7402|9431|BINDU 北堀江店||카레|니시오하시|西大橋||||BINDU키타호리에텐 bindukitahorieten
4|curry|10812|9734|勝男|카츠오|일식·식당|우메다|大阪梅田|||d|katsuo
0|cafe|7419|9699|Hapje||카페·간식|요쓰바시|四ツ橋
0|curry|6982|9192|BEARS TABLE||음식점|사쿠라가와|桜川
4|curry|10164|9627|四六時中||일식·식당|우메다|大阪梅田||||시로쿠지추우 shirokujichuu shirokujichu
4|curry|10391|10481|ビノシュ|비노슈|이탈리안|나카자키초|中崎町||||binoche binoshu
4|meat|9700|9599|OUTBACK STEAKHOUSE||스테이크|기타신치|北新地
0|curry|7350|10526|文蔵||음식점|나가호리바시|長堀橋||||부조우 buzou buzo
1|sushi|7349|10537|とらふぐ城||해산물|나가호리바시|長堀橋||||torafugu 토라후구조우 torafugujou torafugujo
0|curry|7377|10538|SHANI*MUNI||음식점|나가호리바시|長堀橋
1|curry|7326|10545|OTTO LEGNO||음식점|나가호리바시|長堀橋||||옷토
1|cafe|7324|10524|カナール|카나루|카페·간식|나가호리바시|長堀橋||||kanaru
0|curry|7369|10538|PESCE ROSSO||음식점|나가호리바시|長堀橋||||롯소
0|curry|7397|10538|天平||음식점|나가호리바시|長堀橋||||텐표우 tenpyou tenpyo
1|curry|7345|10614|肉ya!||음식점|나가호리바시|長堀橋||||니쿠ya! nikuya
4|cafe|10407|9913|カフェ・ド・ココリコ|카페・도・코코리코|카페·간식|우메다|梅田||||kafe do kokoriko
5|meat|4534|10219|やまき 今池店 (ホルモン串)||야키니쿠|도부쓰엔마에|動物園前||||yamaki horumon 야마키이마이케텐(호루몬쿠시) yamakiimaiketen horumonkushi
5|meat|4871|10595|たつ屋（ホルモン鍋）||야키니쿠|도부쓰엔마에|動物園前||||tatsu horumon 타츠야(호루몬나베) tatsuya horumonnabe
5|meat|4959|10339|権兵衛（ホルモン焼きそば）||야키니쿠|신이마미야|新今宮駅前||||horumon kisoba 곤베에(호루몬야키소바) gonbee horumonyakisoba
5|curry|4548|10292|おでん深川 (おでん)||음식점|도부쓰엔마에|動物園前||||oden oden 오덴후카와(오덴) odenfukawa oden
5|meat|4712|10402|マルフク (ホルモン・豚足)||야키니쿠|도부쓰엔마에|動物園前||||marufuku horumon 마루후쿠(호루몬・부타아시) marufuku horumon butaashi
5|curry|4562|10141|霧島の豚鳥店（網焼き）||음식점|도부쓰엔마에|動物園前||||키리시마노부타토리텐(아미야키) kirishimanobutatoriten amiyaki
5|curry|4543|10171|薬味堂（カレー）|카레 야쿠미도|카레|도부쓰엔마에|動物園前||||curry yakumido yakumido kare 야쿠미도(카레) yakumidou kare
5|curry|4556|10046|花の山||음식점|도부쓰엔마에|動物園前||||하나노야마 hananoyama
5|izakaya|5150|10613|近江屋 本店(ふわふわ串カツ)||쿠시카츠|도부쓰엔마에|動物園前||||fuwafuwa katsu 오미야혼텐(후와후와쿠시카츠) oumiyahonten fuwafuwakushikatsu omiyahonten fuwafuwakushikatsu
5|curry|5125|10561|大衆食堂あづま||일식·식당|도부쓰엔마에|動物園前||||azuma 타이슈쇼쿠도아즈마 taishuushokudouazuma taishushokudoazuma
5|meat|4774|10332|マルフク 本店(ホルモン焼き)||야키니쿠|도부쓰엔마에|動物園前||||marufuku horumon ki 마루후쿠혼텐(호루몬야키) marufukuhonten horumonyaki
5|cafe|4693|11355|ツリーカフェ|츠리카페|카페·간식|텐노지|天王寺||||tsurikafe
0|cafe|8281|10460|TRIBECA||카페·간식|사카이스지혼마치|堺筋本町
3|curry|8445|10930|明治亭||음식점|사카이스지혼마치|堺筋本町||||메이지테이 meijitei
4|asian|9865|9968|金明飯店||중식|히가시우메다|東梅田|||d|키무아키라한텐 kimuakirahanten
1|asian|6869|9810|Gyozaoh!||교자|난바|大阪難波
4|cafe|10682|10206|cafe太陽ノ塔 GREEN WEST|타이요 노 토우 Green West|카페·간식|나카자키초|中崎町||||taiyo no tou green west cafe타이요노토GREENWEST cafetaiyounotougreenwest cafetaiyonotogreenwest
0|curry|7506|10460|さち福や クリスタ長堀店||음식점|나가호리바시|長堀橋||||sachi ya kurisuta 사치후쿠야쿠리스타나가호리텐 sachifukuyakurisutanagahoriten
0|cafe|7266|9555|CAFE FLORIAN||카페·간식|요쓰바시|四ツ橋||||카페
4|curry|9871|9676|spice32||카레|기타신치|北新地
4|curry|9871|9655|カレーショップ ミクロ|카레숏푸 미쿠로|카레|기타신치|北新地||||micro kareshoppu mikuro
4|asian|9855|9751|金明飯店||중식|기타신치|北新地|||d|키무아키라한텐 kimuakirahanten
2|curry|6050|10553|海賊や||음식점|난바|難波||||카이조쿠야 kaizokuya
3|curry|8520|11761|ごはんや 谷町2丁目 食堂||일식·식당|다니마치욘초메|谷町四丁目||||gohanya 2 고한야타니마치2초메쇼쿠도우 gohanyatanimachi2choumeshokudou gohanyatanimachi2chomeshokudo
0|curry|8289|10442|憩家||음식점|사카이스지혼마치|堺筋本町||||이코이카 ikoika
3|curry|8749|11302|かがり火||음식점|덴마바시|天満橋||||kagari 카가리비 kagaribi
3|curry|8526|11466|にしはら|니시하라|음식점|다니마치욘초메|谷町四丁目||||nishihara
3|cafe|8473|11482|ルビー|루비|카페·간식|다니마치욘초메|谷町四丁目||||rubi
3|cafe|8449|11556|クレヨン|쿠레욘|카페·간식|다니마치욘초메|谷町四丁目||||kureyon
3|cafe|8357|11614|goût||카페·간식|다니마치욘초메|谷町四丁目
0|curry|8279|10481|MEGUCA||음식점|사카이스지혼마치|堺筋本町
2|curry|6309|10185|カプリチョーザ|카푸리초자|이탈리안|난바|難波|||d|capricciosa kapurichoza
2|cafe|6288|10367|& jam||카페·간식|난바|難波
2|cafe|6307|10190|カンテ・グランデ|칸테・구란데|카페·간식|난바|難波||||cante grande kante gurande
3|curry|8292|11225|ゼロワンカレー|제로완카레|카레|다니마치욘초메|谷町四丁目||||zerowankare
3|curry|8300|11189|Fujiya1935||양식|사카이스지혼마치|堺筋本町
0|ramen|8279|10538|麺匠 桂邸||면 요리|사카이스지혼마치|堺筋本町||||멘타쿠미카츠라테이 mentakumikatsuratei
0|curry|7866|10182|CALAYER||음식점|신사이바시|心斎橋
0|izakaya|7846|10252|宮崎郷土料理 どぎゃん 心斎橋店|미야자키 Regional Cuisine 도갼|이자카야|신사이바시|心斎橋||||miyazaki regional cuisine dogyan dogyan 미야자키쿄도료리도갼신사이바시텐 miyazakikyoudoryouridogyanshinsaibashiten miyazakikyodoryoridogyanshinsaibashiten
0|curry|7847|10164|お手軽天ぷら処 天神|오테가루 Tempura Place 텐진|일식·식당|신사이바시|心斎橋||||otegaru tempura place tenjin o pura 오테가루텐푸라쇼텐진 otegarutenpurashotenjin
0|meat|7850|10248|とん平 丼池店|톤페이|돈카츠|신사이바시|心斎橋||||tonpei ton 톤페이돈부리치텐 tonpeidonburichiten
0|curry|7852|10248|鶏motto 心斎橋店|토리못토 신사이바시텐|일식·식당|신사이바시|心斎橋||||torimotto shinsaibashiten 니와토리motto신사이바시텐 niwatorimottoshinsaibashiten
0|curry|7835|10233|スタイリッシュグリル Tyu|스타이릿슈구리루 Tyu|음식점|신사이바시|心斎橋||||stylish grill tyu sutairisshuguriru tyu
0|curry|7830|10237|ひもの野郎 南船場店|히모노야로|일식·식당|신사이바시|心斎橋||||himonoyaro himono 히모노야로미나미센바텐 himonoyarouminamisenbaten himonoyarominamisenbaten
0|izakaya|7826|10234|和座わざ|와자와자|야키토리|신사이바시|心斎橋||||wazawaza waza
0|curry|7794|10250|そらねいろ|소라네이로|일식·식당|신사이바시|心斎橋||||soraneiro
0|ramen|7790|10250|本町製麺所 天|혼마치 Seimenjyo 텐|면 요리|신사이바시|心斎橋||||honmachi seimenjyo ten 혼초세이멘쇼텐 honchouseimenshoten honchoseimenshoten
0|cafe|7822|10233|Monde Cafe||카페·간식|신사이바시|心斎橋||||몬데 카페
0|cafe|7809|10229|和風カフェ はらいそ|자파네세 Style 카페 파라이소|카페·간식|신사이바시|心斎橋||||japanese style cafe paraiso kafe haraiso 와후카페하라이소 wafuukafeharaiso wafukafeharaiso
0|asian|7812|10229|中華料理 華門||중식|신사이바시|心斎橋||||추카료리하나몬 chuukaryourihanamon chukaryorihanamon
0|izakaya|7791|10228|居酒屋 十兵衛||이자카야|신사이바시|心斎橋||||izakaya jyube 이자카야주베에 izakayajuubee izakayajubee
0|ramen|7787|10228|せんば幸梅|센바 코바이|우동|신사이바시|心斎橋||||senba koubai senba 센바코메 senbakouume senbakoume
0|curry|7765|10249|船場虎島|센바 토라시마|일식·식당|신사이바시|心斎橋||||senba torashima 후나바토라지마 funabatorajima
0|ramen|7896|10251|新幸梅|신코바이|우동|혼마치|本町||||shinkoubai 신코메 shinkouume shinkoume
3|ramen|7895|11688|麺とかき氷 ドキャン 谷四店|Noodle and Shaved Ice 도갼|면 요리|다니마치욘초메|谷町四丁目||||noodle and shaved ice dogyan tokaki dokyan 멘토카키고오리도캰타니욘텐 mentokakigooridokyantaniyonten mentokakigoridokyantaniyonten
0|ramen|7864|10664|カレーうどん 得正 博労町店|카레 우동 토쿠마사|우동|사카이스지혼마치|堺筋本町||||curry udon tokumasa kareudon 카레우돈토쿠타다시바쿠로초텐 kareudontokutadashibakurouchouten kareudontokutadashibakurochoten
0|sushi|7868|10251|いっちょう 北心斎橋店|잇초우|스시|신사이바시|心斎橋||||iccho itchou 잇초키타신사이바시텐 itchoukitashinsaibashiten itchokitashinsaibashiten
0|meat|7989|10613|KATSU 華|카츠 하나|돈카츠|사카이스지혼마치|堺筋本町||||katsu hana KATSU하나
0|curry|7537|10150|Beer & Wine ニューミュンヘン|Beer & Wine 뉴뮨헨|음식점|신사이바시|心斎橋||||beer & wine new munchen beer wine nyumyunhen
0|curry|7485|10119|エル・パンチョ|에루・판초|양식|신사이바시|心斎橋||||el pancho eru pancho
0|izakaya|7418|10181|串カツ専門店 カラっと|쿠시카츠 카랏토|쿠시카츠|신사이바시|心斎橋||||kushikatsu karatto katsu karatto 쿠시카츠센몬텐카랏토 kushikatsusenmontenkaratto
0|izakaya|6956|9743|ニューライト|뉴라이토|쿠시카츠|난바|大阪難波||||new light nyuraito
2|meat|6417|10621|とんかつ 吉兆|킷초우|돈카츠|닛폰바시|日本橋||||kicchou tonkatsu 톤카츠킷초우 tonkatsukitchou tonkatsukitcho
1|ramen|6756|10235|中華そば ふじい 難波千日前店|추카소바 후지이 난바센니치마에점|라멘|난바|なんば||||fujii ra men soba fujii 추카소바후지이난바센니치마에텐 chuukasobafujiinanbasennichimaeten chukasobafujiinanbasennichimaeten
1|sushi|6792|10326|坂町の天丼||해산물|닛폰바시|近鉄日本橋||||sakamachiーnoーtendon (shop of tendon) 자카마치노텐돈 zakamachinotendon
2|ramen|6290|10415|大阪大勝軒 日本橋店|오사카 타이쇼켄|라멘|난바|難波|11:30-22:00|||osaka taishouken 오오사카타이쇼노키니혼바시텐 oosakataishounokinihonbashiten osakataishonokinihonbashiten
1|ramen|6524|10196|なんばうどん|난바우돈|우동|난바|難波|07:00-24:00|||namba udon nanbaudon
2|ramen|6353|10476|なみ一|나미이치|소바|난바|難波||||namiichi nami
1|asian|6511|9983|ぎょうざ専門店2号店||중식|난바|なんば|17:00-24:00|||gyouza 2 교자센몬텐2고텐 gyouzasenmonten2gouten gyozasenmonten2goten
2|curry|6303|10391|カレー堂 難波店||카레|난바|難波||||currydou kare 카레도난바텐 karedounanbaten karedonanbaten
2|ramen|6656|10778|御食事処 あさひ|아사히|면 요리|닛폰바시|日本橋||||asahi 고쇼쿠지쇼아사히 goshokujishoasahi
1|ramen|6733|10388|千日前 やすだや 本店|센니치마에 야스다야 본점|라멘|닛폰바시|近鉄日本橋||||yasudaーya yasudaya 센니치마에야스다야혼텐 sennichimaeyasudayahonten
5|ramen|5729|10552|きりん寺 大阪総本店|키린지|라멘|에비스초|恵美須町|11:30-16:30,18:00-22:00|||kirinji suzume group kirin 키린테라오오사카소혼텐 kirinteraoosakasouhonten kirinteraosakasohonten
2|curry|6210|10540|カレー食堂マッハ|카레식당맛하|카레|난바|難波||||kare mahha 카레쇼쿠도맛하 kareshokudoumahha kareshokudomahha
1|meat|6215|9506|元祖とんかつカレー カツヤ|간소돈카츠카레 카츠야|돈카츠|JR난바|JR難波||||tonkatsukare katsuya 간소톤카츠카레카츠야 gansotonkatsukarekatsuya
1|ramen|6983|10600|四川食房 福龍|후쿠류|라멘|닛폰바시|日本橋||||fukuryu tantanmen 시센쇼쿠보후쿠류우 shisenshokuboufukuryuu shisenshokubofukuryu
1|ramen|6790|10307|花丸軒 難波・法善寺店|하나마루켄 난바・호젠지점|라멘|닛폰바시|近鉄日本橋||||hanamaruken arakawapork 하나마루노키난바・호젠지텐 hanamarunokinanba houzenjiten hanamarunokinanba hozenjiten
2|curry|6612|10396|マドラスカレー 千日前店|마도라스카레 센니치마에점|카레|닛폰바시|近鉄日本橋|11:00-23:00|||madras curry madorasukare 마도라스카레센니치마에텐 madorasukaresennichimaeten
4|meat|10380|9795|スエヒロ|스에히로|스테이크|우메다|梅田||||suehiro
4|curry|9675|10507|森元||카레|나니와바시|なにわ橋||||모리모토 morimoto
5|izakaya|5010|10614|Ohsho Club||이자카야|도부쓰엔마에|動物園前
0|asian|7683|10841|ミルチマサラ|미루치마사라|아시안|나가호리바시|長堀橋||||mirchmasala miruchimasara
0|izakaya|7667|10843|まゆのあな|마유노아나|이자카야|나가호리바시|長堀橋||||mayunoana
2|cafe|7385|11197|Lappland||카페·간식|마쓰야마치|松屋町
1|ramen|6735|10344|河童ラーメン本舗 千日前店||라멘|닛폰바시|近鉄日本橋||||ramen 캇파라멘혼포센니치마에텐 kapparamenhonposennichimaeten
0|asian|7922|11184|永楽橋筋||중식|마쓰야마치|松屋町||||에이라쿠쿄스지 eirakukyousuji eirakukyosuji
0|ramen|7919|11164|好ハオ||면 요리|마쓰야마치|松屋町||||hao 코하오 kouhao kohao
4|curry|10497|9902|Soup Stock Tokyo 阪急三番街店||음식점|우메다|大阪梅田|08:00-22:00|||SoupStockTokyo한큐산반가이텐 soupstocktokyohankyuusanbangaiten sopstocktokyohankyusanbangaiten
3|curry|8697|11469|やまさき|야마사키|일식·식당|덴마바시|天満橋||||yamasaki
3|curry|8694|11467|もんじゃ屋|몬자야|음식점|덴마바시|天満橋||||monja monjaya
3|curry|8427|11441|味和||음식점|다니마치욘초메|谷町四丁目||||아지와 ajiwa
3|izakaya|8542|11486|串揚ZEN||이자카야|다니마치욘초메|谷町四丁目||||쿠시아게ZEN kushiagezen
3|ramen|8405|11439|徳麺||면 요리|다니마치욘초메|谷町四丁目||||토쿠멘 tokumen
3|asian|8405|11435|中華ビストロ福満屋||중식|다니마치욘초메|谷町四丁目||||bisutoro 추카비스토로후쿠미츠야 chuukabisutorofukumitsuya chukabisutorofukumitsuya
3|curry|8405|11433|タケリア ラ フォンダ|타케리아 라 폰다|음식점|다니마치욘초메|谷町四丁目||||taqueria la fonda takeria ra fonda
3|asian|8403|11442|マハル|마하루|아시안|다니마치욘초메|谷町四丁目||||maharu
3|izakaya|8404|11442|わんしょっと|완숏토|이자카야|다니마치욘초메|谷町四丁目||||wanshotto
2|ramen|6276|10395|伊吹商店||라멘|난바|難波||||이부키쇼텐 ibukishouten ibukishoten
2|ramen|6069|10410|無限||라멘|난바|難波||||무겐 mugen
1|cafe|7604|11032|sandwiches||카페·간식|마쓰야마치|松屋町
5|curry|5370|10575|スワロー|스와로|일식·식당|에비스초|恵美須町||||teppanyaki restaurant suwaro
4|ramen|9888|9808|つるつる庵||면 요리|기타신치|北新地||||tsurutsuru 츠루츠루안 tsurutsuruan
5|izakaya|4964|10279|有田屋酒店||이자카야|신이마미야|新今宮駅前||||아리다야슈텐 aridayashuten
5|izakaya|4460|9849|こころ|코코로|이자카야|신이마미야|新今宮||||kokoro
2|ramen|6101|10774|巽屋||라멘|난바|難波||||타츠미야 tatsumiya
0|cafe|7625|10768|MAX CAFE||카페·간식|나가호리바시|長堀橋||||카페
2|cafe|5950|10518|tidy cafe||카페·간식|에비스초|恵美須町||||카페
2|curry|5949|10525|ちょいめしあさチャン|초이메시아사찬|일식·식당|에비스초|恵美須町||||choimeshiasachan
2|cafe|5947|10487|coffee553||카페·간식|에비스초|恵美須町
2|cafe|5945|10491|made in HAND||카페·간식|에비스초|恵美須町||||kopimal coffee madeinhandosaka 마데
0|cafe|8129|10738|5 penny||카페·간식|사카이스지혼마치|堺筋本町
0|izakaya|8238|10852|馬王||이자카야|사카이스지혼마치|堺筋本町||||우마오우 umaou umao
0|curry|7935|10724|Columbia8||카레|사카이스지혼마치|堺筋本町
4|curry|9855|9905|グリル異人館||음식점|기타신치|北新地||||guriru 구리루이진칸 guriruijinkan
3|cafe|8563|11416|ロン|론|카페·간식|다니마치욘초메|谷町四丁目||||ron
4|izakaya|9771|9439|丘||이자카야|니시우메다|西梅田||||hills 오카 oka
4|izakaya|9769|9434|まん馬||이자카야|니시우메다|西梅田||||man 만우마 manuma
4|curry|9715|9344|Vin de Kitchen||음식점|니시우메다|西梅田||||키친
1|ramen|6820|10433|Ten-ti-jin||면 요리|닛폰바시|近鉄日本橋||||텐 진
4|cafe|9718|10381|Cafe R||카페·간식|오에바시|大江橋||||cafe r coffee 카페
5|asian|5762|10669|中華飯店 太平||중식|에비스초|恵美須町||||추카한텐타이헤이 chuukahantentaihei chukahantentaihei
0|curry|8319|10264|カレー屋本舗 カサ デューク|카레 야 혼포 Casa Duque|카레|혼마치|本町||||curry-ya honpo casa duque kare kasa de ku 카레야혼포카사듀쿠 kareyahonpokasade ku
0|curry|8265|10290|テンカラＪＡＰＡＮ|텐카라JAPAN|음식점|혼마치|本町||||tenkarajapan
1|cafe|5979|9505|rion cafe||카페·간식|다이코쿠초|大国町||||리온 카페
1|meat|5941|9567|焼肉 笑成|야키니쿠 에나리|야키니쿠|다이코쿠초|大国町||||yakiniku enari 야키니쿠에미시게루 yakinikuemishigeru
1|cafe|6071|9567|Vitti Syubhah Cafe & Restaurant||카페·간식|다이코쿠초|大国町||||카페 레스토랑
0|curry|8018|10439|スパイスバー俺たちのカレー家||카레|사카이스지혼마치|堺筋本町|11:00-15:30|||supaisuba tachinokare 스파이스바오레타치노카레카 supaisubaoretachinokareka
0|curry|7607|10501|御肉||음식점|나가호리바시|長堀橋||||고니쿠 goniku
4|curry|9896|9486|Di PUNTO||음식점|니시우메다|西梅田||||푼토
4|curry|10659|9843|ザ シティ ベーカリー|자 시티 베카리|카레|우메다|大阪梅田|08:00-20:00|||the city bakery thecitybakery za shiti bekari
4|asian|9609|9827|海皇||중식|오에바시|大江橋||||우미스메라기 umisumeragi
3|curry|8426|11627|Kiitos||음식점|다니마치욘초메|谷町四丁目
0|cafe|7289|9121|LIFE's||카페·간식|니시나가호리|西長堀
0|curry|7550|10820|かぐら|카구라|음식점|나가호리바시|長堀橋||||kagura
4|asian|9916|10758|ディップ ラスナ|딧푸 라스나|아시안|미나미모리마치|南森町||||dippu rasuna
4|curry|9908|10756|MATSUNAMI マツナミ|MATSUNAMI 마츠나미|음식점|미나미모리마치|南森町||||matsunami matsunami
4|izakaya|9924|10778|一寸一杯||이자카야|미나미모리마치|南森町||||잇슨이치하이 issunichihai
4|asian|9884|10815|中國菜 心香||중식|미나미모리마치|南森町||||추쿠니사이코코로코우 chuukunisaikokorokou chukunisaikokoroko
4|cafe|9887|10756|喫茶苑||카페·간식|미나미모리마치|南森町||||킷사엔 kissaen
4|curry|9888|10746|CotoCoto||음식점|미나미모리마치|南森町
4|ramen|9877|10674|うどん一||우동|미나미모리마치|南森町||||udon 우돈이치 udonichi
4|curry|9894|10643|カーサディオーロ|카사디오로|이탈리안|미나미모리마치|南森町||||kasadioro
4|meat|9879|10632|グリル光陽||스테이크|미나미모리마치|南森町||||guriru 구리루코요우 gurirukouyou gurirukoyo
4|izakaya|9864|10596|バルキング|바루킨구|이자카야|미나미모리마치|南森町||||barukingu
4|curry|9835|10662|味楽房||일식·식당|미나미모리마치|南森町||||아지라쿠보우 ajirakubou ajirakubo
4|curry|9833|10686|ブルスケッタ ブルスカーレ ブルシェッタ|부루스켓타 부루스카레 부루솃타|일식·식당|미나미모리마치|南森町||||burusuketta burusukare burushetta
4|sushi|9832|10703|鮨うろこ|스시우로코|스시|미나미모리마치|南森町||||uroko sushiuroko
4|meat|9843|10728|焼肉 どて|야키니쿠 도테|야키니쿠|미나미모리마치|南森町||||dote yakinikudote
4|cafe|9831|10730|喫茶BC|킷사BC|카페·간식|미나미모리마치|南森町||||kissabc
4|curry|9829|10773|ベジマンマ ヴァードリズム|베지만마 바도리즈무|일식·식당|미나미모리마치|南森町||||bejimanma vadorizumu
4|curry|9824|10686|鮪人||일식·식당|미나미모리마치|南森町||||마구로진 magurojin
4|ramen|9847|10688|十勝そば つざわ|츠자와|소바|미나미모리마치|南森町||||tsuzawa soba tsuzawa 토카치소바츠자와 tokachisobatsuzawa
4|curry|9918|10707|堀川 やまがそば||일식·식당|미나미모리마치|南森町||||yamagasoba 호리카와야마가소바 horikawayamagasoba
4|curry|9963|10028|鳴門鯛焼本舗||음식점|히가시우메다|東梅田|10:00-23:00|||나루토타이야키혼포 narutotaiyakihonpo
4|curry|9714|10380|老松||음식점|오에바시|大江橋||||오이마츠 oimatsu
0|curry|7281|9684|カオス スパイスダイナー|카오스 스파이스다이나|카레|요쓰바시|四ツ橋||||kaosu supaisudaina
0|curry|7277|9684|USAGI SHOKUDO||음식점|요쓰바시|四ツ橋||||우사기 쇼쿠도
4|sushi|9632|9982|大喜 北新地店||스시|오에바시|大江橋||||다이기키타신치텐 daigikitashinchiten
1|curry|6851|10229|JUZA||일식·식당|난바|なんば|11:30-24:00|||주자
4|curry|9638|9628|銀平はなれ||일식·식당|기타신치|北新地||||hanare 긴타이라하나레 gintairahanare
0|meat|7670|9621|ヤキニクヒーロー|야키니쿠히로|야키니쿠|니시오하시|西大橋||||yakinikuhiro
0|curry|7709|9651|さくら vita|사쿠라 vita|음식점|니시오하시|西大橋||||sakura vita
1|meat|6933|10051|Aburiya, Dotonbori Midosuji AUCE Yakiniku||야키니쿠|난바|なんば||||도톤보리 미도스지 야키니쿠
1|meat|6934|9990|Aburiya Dotonbori Midosuji, Namba Yakiniku||야키니쿠|난바|なんば||||아부리야 도톤보리 야키니쿠
1|meat|6931|9995|Aburiya Dotonbori Midosuji yakiniku||야키니쿠|난바|なんば||||아부리야 도톤보리 미도스지 야키니쿠
0|curry|6940|9817|Hakata motsunabe oyama Shinsaibashi||음식점|난바|大阪難波||||하카타 모츠나베 오야마 신사이바시
4|curry|10253|9436|博多もつ鍋 おおやま|하카타 모츠나베 오오야마 오사카|음식점|오사카|大阪||||hakata motsunabe ooyama osaka motsu ooyama hakatamotsunabeoyama
5|curry|5613|9736|とりとりこ|토리토리코|음식점|다이코쿠초|大国町|17:00-24:00|||toritoriko
4|cafe|10312|9735|デリカフェ・キッチン 大阪ｍｉｄｏ|데리카페・킷친|카페·간식|우메다|梅田|07:00-22:00|||deli cafe kitchen derikafe kitchin mido 데리카페・킷친오오사카mido derikafe kitchinoosakamido derikafe kitchinosakamido
4|sushi|10369|10228|丸万寿司||스시|우메다|大阪梅田||||마루만스시 marumansushi
0|curry|7935|10730|Midnight Sun||카레|사카이스지혼마치|堺筋本町||||슨
4|curry|9737|10326|心たけ|코코로 타케|음식점|오에바시|大江橋||||kokoro take take
0|cafe|8015|9380|DELI||카페·간식|혼마치|本町
3|curry|8308|11092|ラルーナ|라루나|카레|사카이스지혼마치|堺筋本町||||raruna
3|cafe|8545|11766|Greenberry's COFFEE CO.||카페·간식|다니마치욘초메|谷町四丁目||||커피
5|cafe|5182|11314|YARD||카페·간식|텐노지|天王寺
0|curry|7488|9269|婆沙羅||음식점|니시오하시|西大橋||||바바사라 babasara
0|curry|7092|9080|TABLES||음식점|사쿠라가와|桜川
1|cafe|6574|10104|ナナズ・グリーンティー|나나즈・구린티|카페·간식|난바|なんば||||nana's green tea nanazu gurinti
4|ramen|10545|10181|そば打ち 松林||소바|우메다|大阪梅田||||soba chi 소바우치마츠바야시 sobauchimatsubayashi
4|cafe|10545|10193|VIDYA CAFE||카페·간식|우메다|大阪梅田||||카페
1|okonomi|7042|10215|おこのみやき三平|오코노미야키 산페이|오코노미·철판|난바|なんば||||okonomiyaki sanpei okonomiyaki
2|cafe|6425|10412|Cafe Annon||카페·간식|난바|難波|08:00-22:45|||카페 안논
0|cafe|7104|9423|ティーシーカフェ|티시카페|카페·간식|요쓰바시|四ツ橋|11:00-20:00|||t.c cafe timelesscomfort tishikafe
0|curry|7097|9999|Brooklin Parlor Osaka||양식|신사이바시|心斎橋||||brooklynparlor 오사카
4|cafe|10384|10060|Sweets Paradise||카페·간식|우메다|大阪梅田||||파라지세
3|cafe|8574|11579|crepe aimer||카페·간식|다니마치욘초메|谷町四丁目
3|cafe|8580|11579|クルマル|쿠루마루|카페·간식|다니마치욘초메|谷町四丁目||||culmal kurumaru
3|cafe|8588|11501|SÖT COFFEE 大阪天満橋店||카페·간식|다니마치욘초메|谷町四丁目|08:00-19:00|||SÖTCOFFEE오오사카텐마바시텐 s tcoffeeoosakatenmabashiten s tcoffeeosakatenmabashiten
3|curry|8869|11492|PASTA FUL CAFFE MARIAN||이탈리안|덴마바시|天満橋||||마리안
3|cafe|8678|11305|The Bottle Oven||카페·간식|덴마바시|天満橋
0|izakaya|7780|9356|かちとんぼ|카치톤보|이자카야|니시오하시|西大橋||||kachitonbo
3|ramen|8706|11615|そばけん|소바켄|면 요리|덴마바시|天満橋||||sobaken
3|cafe|8646|11622|WING||카페·간식|덴마바시|天満橋
0|cafe|7470|9229|和 cafe なが岡||카페·간식|니시오하시|西大橋||||cafe naga 와cafe나가오카 wacafenagaoka
0|cafe|7458|9205|猫庵|냔|카페·간식|니시오하시|西大橋||||nyan 네코안 nekoan
3|cafe|8855|11595|CAFE DE Popeye||카페·간식|덴마바시|天満橋||||카페
3|curry|8792|11303|MayWinds||음식점|덴마바시|天満橋
3|cafe|8759|11355|カフェテントウムシ|카페텐토우무시|카페·간식|덴마바시|天満橋||||kafetentoumushi 카페텐토무시 kafetentomushi
4|curry|10388|9908|くま食堂|쿠마식당|일식·식당|우메다|梅田||||kuma 쿠마쇼쿠도우 kumashokudou kumashokudo
4|ramen|10391|9924|あらうま堂||면 요리|우메다|梅田||||arauma 아라우마도우 araumadou araumado
4|curry|10395|9916|ざんまい屋|잔마이야|일식·식당|우메다|梅田||||zanmai zanmaiya
4|ramen|10401|9910|あらうま道||면 요리|우메다|梅田||||arauma 아라우마미치 araumamichi
0|cafe|7313|10076|ポケモンカフェ オーサカDX|포케몬카페|카페·간식|신사이바시|心斎橋|10:00-20:00|||pokemon cafe pokemonkafe osakadx 포케몬카페오사카DX
3|curry|8616|11392|Copito||음식점|덴마바시|天満橋
4|curry|10491|10217|きゅうろく|큐로쿠|음식점|우메다|大阪梅田||||kyuuroku kyuroku
2|meat|6100|10247|Block, Steak rice||스테이크|난바|難波
2|curry|6242|10082|Nikutareya nambabal||음식점|난바|難波||||multilingual nikutareya namba 니쿠타레야
2|cafe|6026|10605|＠ほぉ～むカフェ 大阪本店|@호오~무카페|카페·간식|에비스초|恵美須町||||at-home cafe cafe athome hoo mukafe @호오~무카페오오사카혼텐 hoo mukafeoosakahonten ho mukafeosakahonten
2|ramen|6509|10367|千とせ べっかん||면 요리|난바|難波|11:00-20:00|||chitose nikusui tose bekkan 센토세벳칸 sentosebekkan
4|ramen|9910|9627|三起||소바|니시우메다|西梅田||||산오코시 sanokoshi
4|izakaya|9219|10190|ミライザカ|미라이자카|이자카야|요도야바시|淀屋橋|||d|miraizaka
0|curry|8084|9590|The Calendar||이탈리안|혼마치|本町
5|ramen|4611|11205|一風堂 あべのnini店|잇푸도|라멘|텐노지|天王寺||||ippudo abenonini 잇푸도아베노nini텐 ippuudouabenoniniten ippudoabenoniniten
4|cafe|10302|9581|ワイヤードカフェ|와이야도카페|카페·간식|오사카|大阪||||waiyadokafe
0|ramen|7903|9915|ぎょぎょぎょ|교교교|면 요리|혼마치|本町||||gyogyogyo
5|curry|5828|10534|Singh's Kitchen mini||음식점|에비스초|恵美須町||||키친 미니
1|curry|7718|11292|靖一郎 豆乳 本店||음식점|마쓰야마치|松屋町||||야스시이치로토뉴혼텐 yasushiichiroutounyuuhonten yasushiichirotonyuhonten
4|curry|9847|10429|ちゅらり|추라리|음식점|히가시우메다|東梅田||||churari
5|curry|4834|11224|肉 炉端 ROBERT||음식점|텐노지|天王寺||||니쿠로바타ROBERT nikurobatarobert
3|izakaya|8602|11674|Brewpub||이자카야|다니마치욘초메|谷町四丁目
5|curry|4887|10951|CRISP&LUCE||음식점|텐노지|天王寺
5|cafe|4884|10934|天王寺 MOONdSON|텐노지 MOONdSON|카페·간식|텐노지|天王寺||||tennoujimoondson tennojimondson
5|meat|4883|10963|軽井沢フラットブレッズ||버거|텐노지|天王寺||||furattoburezzu 카루이자와후랏토부렛즈 karuizawafurattoburezzu
5|meat|4850|10965|THE BBQ GARDEN||야키니쿠|텐노지|天王寺
5|cafe|4858|10981|ガーデナーズ テンノウジ|가데나즈 텐노우지|카페·간식|텐노지|天王寺||||gardener's tennouji gadenazu tennouji 가데나즈텐노지 gadenazutennoji
4|izakaya|10501|10120|ベトナム酒場 ビアホイ|베토나무사카바 비아호이|이자카야|우메다|大阪梅田||||bia hoi betonamu biahoi betonamusakababiahoi
4|curry|10376|8992|Malaysia boleh||음식점|오사카|大阪
4|meat|10072|10056|焼肉 河童|야키니쿠 캇파|야키니쿠|히가시우메다|東梅田||||yakiniku kappa
0|cafe|7398|9910|The Pie Shop||카페·간식|신사이바시|心斎橋||||피에
4|curry|10380|9810|潮屋||음식점|우메다|梅田||||시오야 shioya
4|curry|10363|9793|たこランラン|타코란란|음식점|우메다|梅田||||takoranran
4|curry|10331|9821|笑卵||음식점|우메다|梅田||||에미타마고 emitamago
4|meat|10327|9814|ザ・ステーキ・バー|자・스테키・바|스테이크|우메다|梅田||||the steak bar za suteki ba
2|cafe|6299|10385|めいどりーみん|메이드림밍|카페·간식|난바|難波||||maidreamin meidorimin 메이도리민
4|curry|10652|9579|BEIGNET||음식점|우메다|大阪梅田
1|sushi|7046|10373|地魚と天ぷら うろこ屋||해산물|닛폰바시|近鉄日本橋||||u65yasan blog to pura uroko 치교토텐푸라우로코야 chigyototenpuraurokoya
0|sushi|7465|10363|まえだ家||해산물|나가호리바시|長堀橋||||maeda 마에다이에 maedaie
1|asian|7044|10283|ホンルーサンテン(紅爐餐廳）||중식|난바|なんば||||honru honrusanten 혼루산텐(베니) honrusanten beni
1|asian|7204|10679|艶家||중식|나가호리바시|長堀橋||||츠야카 tsuyaka
1|curry|7178|10380|なにわフレンチ びぎん|나니와후렌치 비긴|프렌치|신사이바시|心斎橋||||naniwafurenchi bigin
0|asian|7688|10523|圓子|마루코|중식|나가호리바시|長堀橋||||maruko
4|curry|9279|10133|かき広||일식·식당|요도야바시|淀屋橋|17:00-22:00|||kaki 카키히로 kakihiro
2|cafe|6263|10455|sis mae pars||카페·간식|난바|難波||||마에
2|cafe|6258|10454|IDOL meets||카페·간식|난바|難波||||idolmeets jpn
2|cafe|6249|10461|Kleinpalast||카페·간식|난바|難波
2|cafe|6244|10455|mine||카페·간식|난바|難波||||미네
2|cafe|6205|10507|&Doll||카페·간식|난바|難波|12:00-22:00
5|curry|5891|10498|りきゅう|리큐우|일식·식당|에비스초|恵美須町|13:00-22:00|||rikyuu
4|curry|9796|9484|渡邊咖喱|와타나베 카레|카레|니시우메다|西梅田||||watanabe curry watanabecurry
4|curry|9705|9984|HIYOMORi||이탈리안|기타신치|北新地||||히요모리
0|izakaya|7940|10726|ビアホップ|비아홋푸|이자카야|사카이스지혼마치|堺筋本町||||beer hop biahoppu
0|curry|6915|9013|ALBERO||음식점|사쿠라가와|桜川
4|curry|9623|10292|伊々||음식점|오에바시|大江橋
4|curry|10695|9774|達屋 TAZ－YA 阪急梅田店|TAZ 야|일식·식당|우메다|大阪梅田||||이타루야TAZ-YA한큐메다텐 itaruyataz yahankyuuumedaten itaruyataz yahankyuumedaten
4|curry|10958|9602|札幌スープカレー Jack|삿포로스푸카레 Jack|카레|나카쓰|中津||||supukare jack sapporosupukarejack
0|curry|7781|9430|コンヴィヴィアリテ|콘비비아리테|음식점|니시오하시|西大橋||||convivialite konviviarite
4|cafe|10689|9861|ゴンチャ 梅田茶屋町店||카페·간식|우메다|大阪梅田|10:00-22:00|||gongcha goncha 곤차우메다차야마치텐 gonchaumedachayamachiten
4|izakaya|10760|10391|フルーツチューハイ専門店Berry||이자카야|나카자키초|中崎町||||furutsuchuhai berry 후루츠추하이센몬텐Berry furutsuchuhaisenmontenberry
4|cafe|10786|10449|めがね製作所 カフェ 藍丸||카페·간식|나카자키초|中崎町|11:00-19:00|||aimaru megane cafe megane kafe 메가네세이사쿠쇼카페아이마루 meganeseisakushokafeaimaru
4|cafe|10702|10414|La Granda Familio||카페·간식|나카자키초|中崎町
4|cafe|10739|10518|WHY KNOT||카페·간식|나카자키초|中崎町||||whyknotosaka
4|curry|10828|10585|山根屋||이탈리안|나카자키초|中崎町|||d|야마네야 yamaneya
4|ramen|10855|9657|中華ラーメン平和||라멘|나카쓰|中津||||ramen 추카라멘헤이와 chuukaramenheiwa chukaramenheiwa
4|izakaya|10829|9708|茶屋町 まぐろや||이자카야|나카쓰|中津||||maguroya 차야마치마구로야 chayamachimaguroya
3|okonomi|8802|11701|鉄板食房 かぶんす||오코노미·철판|덴마바시|天満橋||||kabunsu 텟판쇼쿠보카분스 teppanshokuboukabunsu teppanshokubokabunsu
3|sushi|8896|11706|うなぎ 伊賀喜||장어|덴마바시|天満橋||||unagi 우나기이가키 unagiigaki
0|meat|7682|9641|富久重ホルモン||야키니쿠|니시오하시|西大橋||||horumon 후쿠주호루몬 fukujuuhorumon fukujuhorumon
0|curry|7846|9655|One's House||일식·식당|니시오하시|西大橋||||오네 하우스
4|curry|9741|10824|ミスターパピー|미스타파피|음식점|미나미모리마치|南森町||||misutapapi
4|cafe|10261|10715|ボダイジュカフェ|보다이주카페|카페·간식|오기마치|扇町||||bodaiju cafe bodaijukafe
4|asian|10230|10726|錦厨||중식|오기마치|扇町||||니시키쿠리야 nishikikuriya
4|curry|10839|10349|和楽||음식점|나카자키초|中崎町|||d|dining waraku asia 와라쿠
4|cafe|9636|10253|ミツバチ堂||카페·간식|오에바시|大江橋||||mitsubachi 미츠바치도우 mitsubachidou mitsubachido
5|curry|4826|11438|信濃||음식점|텐노지|天王寺||||시나노 shinano
0|cafe|8130|9351|Holly's Café||카페·간식|혼마치|本町|||d
1|curry|6104|9657|そばよし|소바요시|음식점|다이코쿠초|大国町|||d|sobayoshi
2|curry|7556|11528|abbacchío||음식점|다니마치로쿠초메|谷町六丁目
4|izakaya|10875|9670|茜||이자카야|나카쓰|中津||||아카네 akane
5|ramen|4596|11188|天下一品|텐카잇핀|라멘|텐노지|天王寺|||d|tenkaippin
2|ramen|6251|10640|NEXT黒豆蕎麦 hanako||소바|난바|難波||||NEXT쿠로마메소바hanako nextkuromamesobahanako
5|izakaya|4501|11285|袋屋||이자카야|아베노바시|大阪阿部野橋|17:00-23:00|||후쿠로야 fukuroya
5|izakaya|4505|11286|炉ばた焼 櫓屋||이자카야|아베노바시|大阪阿部野橋|16:00-23:15|||bata 로바타야키로야 robatayakiroya
5|izakaya|4509|11287|串かつ 横綱||쿠시카츠|아베노바시|大阪阿部野橋||||katsu 쿠시카츠요코즈나 kushikatsuyokozuna
4|izakaya|10759|9796|がたろ|가타로|이자카야|우메다|大阪梅田||||gataro
4|izakaya|10831|9736|わらい|와라이|이자카야|나카쓰|中津|||d|warai
2|curry|6836|11167|甘蘭牛肉麵|칸란 beef noodle|음식점|다니마치큐초메|谷町九丁目||||kanran beef noodle 아마아라라기규니쿠 amaararagigyuuniku amaararagigyuniku
4|cafe|10847|10378|DIY Cafe||카페·간식|나카자키초|中崎町||||카페
0|cafe|7467|10482|幸せのフクロウカフェ Chouette|Happy Owl 카페 초엣테|카페·간식|나가호리바시|長堀橋||||happy owl cafe chouette shiawasenofukuroukafe shuetto senofukuroukafe chouette 시아와세노후쿠로카페Chouette shiawasenofukuroukafechouette shiawasenofukurokafechoette
4|curry|10203|9904|ピッコロカリー|핏코로카리|카레|히가시우메다|東梅田||||pikkorokari
4|curry|9904|9640|Mockba||음식점|니시우메다|西梅田
4|curry|10406|10261|Sinasos||음식점|우메다|大阪梅田
4|cafe|10210|10136|騒豆花||카페·간식|히가시우메다|東梅田||||마메하나 mamehana
1|izakaya|6991|10353|BARKT||이자카야|닛폰바시|近鉄日本橋
0|curry|7251|10224|天ぷら 心斎橋 一哲||음식점|신사이바시|心斎橋||||pura 텐푸라신사이바시이치아키라 tenpurashinsaibashiichiakira
4|okonomi|9982|10720|鉄板焼き KAMADA kitchen|텟판야키키 KAMADA kitchen|오코노미·철판|미나미모리마치|南森町||||텟판야키KAMADAkitchen teppanyakikamadakitchen
2|izakaya|6596|10463|櫛羅||이자카야|닛폰바시|近鉄日本橋||||쿠지라 kujira
2|izakaya|6383|10310|スタンドあじと|스탄도아지토|이자카야|난바|難波||||sutandoajito
2|izakaya|7611|11432|ジョニーのからあげ|조니노카라아게|이자카야|마쓰야마치|松屋町|||d|joninokaraage
2|ramen|7610|11425|みくりや|미쿠리야|소바|마쓰야마치|松屋町||||mikuriya
2|izakaya|7610|11422|ポゴジロー|포고지로|이자카야|마쓰야마치|松屋町||||pogojiro
4|cafe|9729|9358|SHIMANAMI COFFEE LAB||카페·간식|니시우메다|西梅田||||시마나미 커피
4|izakaya|9741|9357|わたる|와타루|이자카야|니시우메다|西梅田||||wataru
4|izakaya|9746|9353|BAK||이자카야|니시우메다|西梅田
4|curry|10316|10204|ゆずの小町||음식점|히가시우메다|東梅田||||yuzuno 유즈노코마치 yuzunokomachi
4|cafe|10923|10171|Bee’s||카페·간식|나카자키초|中崎町||||베에
0|izakaya|7169|10205|吉次||이자카야|신사이바시|心斎橋|||d|요시지 yoshiji
0|ramen|7765|10726|ラーメン革命||라멘|나가호리바시|長堀橋||||ramen 라멘카쿠메이 ramenkakumei
3|asian|8726|11759|大阪王将|오사카 오쇼|중식|덴마바시|天満橋|||d|osaka ohsho 오오사카오쇼우 oosakaoushou osakaosho
4|sushi|10456|9819|おさかなキッチン|오사카나킷친|해산물|우메다|大阪梅田||||osakanakitchin
3|cafe|7823|11826|maiyan.coco||카페·간식|다니마치로쿠초메|谷町六丁目||||마이얀
3|curry|8660|11657|ヤドカリー|야도카리|카레|덴마바시|天満橋||||yadokari
3|curry|8376|11313|しまんちゅ食堂|시만추식당|일식·식당|다니마치욘초메|谷町四丁目||||shimanchu 시만추쇼쿠도우 shimanchushokudou shimanchushokudo
0|cafe|8126|10260|AKASH CAFE||카페·간식|혼마치|本町||||카페
1|sushi|6991|10207|魚串bar（さかなくしばる）||해산물|난바|なんば||||bar sakanakushibaru 사카나쿠시bar(사카나쿠시바루) sakanakushibar sakanakushibaru
3|curry|8706|11342|ワイン食堂 アレコレ|와인식당 아레코레|일식·식당|덴마바시|天満橋||||arecore wain arekore 와인쇼쿠도아레코레 wainshokudouarekore wainshokudoarekore
3|curry|8727|11362|五條家||음식점|덴마바시|天満橋||||94katu 5joya 고조카 gojouka gojoka
3|cafe|8703|11416|FUN||카페·간식|덴마바시|天満橋||||훈
3|curry|8651|11303|花||음식점|덴마바시|天満橋||||하나 hana
3|izakaya|8656|11303|stand begin||이자카야|덴마바시|天満橋||||베긴
4|cafe|10901|10377|cafe muni||카페·간식|나카자키초|中崎町||||카페 무니
4|cafe|10898|10412|Cafe URIEL||카페·간식|나카자키초|中崎町||||카페
1|curry|7173|10255|ひろせ|히로세|일식·식당|신사이바시|心斎橋||||hirose
1|cafe|7043|10605|ギャムドカフェ|갸무도카페|카페·간식|닛폰바시|日本橋||||gammed cafe gyamudokafe
2|cafe|6327|10509|よつばの秘密基地||카페·간식|난바|難波||||yotsubano 요츠바노히미츠키치 yotsubanohimitsukichi
0|ramen|7913|10152|ラーメン大戦争 せんば心斎橋店||라멘|혼마치|本町||||ramen senba 라멘다이센소센바신사이바시텐 ramendaisensousenbashinsaibashiten ramendaisensosenbashinsaibashiten
2|cafe|6080|10568|このは|코노하|카페·간식|난바|難波||||konoha
2|cafe|6217|10527|Ring||카페·간식|난바|難波
2|izakaya|6352|10518|串ボーノ||쿠시카츠|난바|難波||||쿠시보노 kushibono
2|izakaya|6544|10561|串カツ彩華||쿠시카츠|닛폰바시|日本橋||||katsu 쿠시카츠아야카 kushikatsuayaka
0|curry|7827|10655|天麩羅 えびのや 堺筋博労町店||일식·식당|나가호리바시|長堀橋||||ebinoya 텐푸라에비노야사카이스지바쿠로초텐 tenpuraebinoyasakaisujibakurouchouten tenpuraebinoyasakaisujibakurochoten
0|curry|7831|10418|カレーライス専門店 Tokumasa 博労町店||카레|나가호리바시|長堀橋||||kareraisu tokumasa 카레라이스센몬텐Tokumasa바쿠로초텐 kareraisusenmontentokumasabakurouchouten kareraisusenmontentokumasabakurochoten
0|cafe|8113|10258|和レ和レ和|와레와레와|카페·간식|혼마치|本町||||warewarewa 카즈레와레와 kazurewarewa
0|curry|7745|10533|元祖豚丼屋||음식점|나가호리바시|長堀橋||||간소부타돈부리야 gansobutadonburiya
0|cafe|7803|9229|ICHIBULU||카페·간식|니시오하시|西大橋
0|curry|7779|9252|和けい||음식점|니시오하시|西大橋||||kei 카즈케이 kazukei
4|izakaya|10298|9018|ちゃぶ台バルAggi||이자카야|오사카|大阪||||chabu baruaggi 차부다이바루Aggi chabudaibaruaggi
4|cafe|10380|9006|フルリール|후루리루|카페·간식|오사카|大阪||||fleurir fururiru
4|cafe|10498|10468|アカリマチ|아카리마치|카페·간식|나카자키초|中崎町||||akarimachi
4|izakaya|10218|10523|浅野日本酒店||이자카야|히가시우메다|東梅田||||아사노닛폰슈텐 asanonipponshuten
3|curry|7886|11436|BULLS||음식점|다니마치욘초메|谷町四丁目
4|izakaya|10094|10094|立ち飲み じんべえ||이자카야|히가시우메다|東梅田||||chi mi jinbee 타치노미진베에 tachinomijinbee
4|curry|10040|10115|天麩ら そば切り なか川||음식점|히가시우메다|東梅田||||ra soba ri naka 텐후스마라소바키리나카가와 tenfusumarasobakirinakagawa
5|ramen|4613|11181|そばよし あべの店|소바요시|소바|텐노지|天王寺||||sobayoshi abeno 소바요시아베노텐 sobayoshiabenoten
3|curry|8390|11466|Kitchen market Uka||음식점|다니마치욘초메|谷町四丁目||||키친 우카
3|curry|8401|11466|CHELSEA||이탈리안|다니마치욘초메|谷町四丁目
4|curry|10421|9633|BAQUET||음식점|우메다|梅田||||baqet saint marc hd
4|sushi|9735|9875|かに道楽||해산물|기타신치|北新地|||d|kani 카니도라쿠 kanidouraku kanidoraku
4|izakaya|9867|10164|鳥よし茶屋||이자카야|히가시우메다|東梅田||||yoshi 토리요시차야 toriyoshichaya
4|izakaya|9882|10152|けむり屋|케무리야|이자카야|히가시우메다|東梅田|||d|kemuri kemuriya
0|cafe|7518|10053|ディーン＆デルーカ カフェ|딘&데루카 카페|카페·간식|신사이바시|心斎橋||||din deruka kafe
0|cafe|7505|10578|キーフェルコーヒー|키페루코히|카페·간식|나가호리바시|長堀橋||||kiferukohi
4|cafe|10737|10702|蜜香屋||카페·간식|나카자키초|中崎町||||미츠코야 mitsukouya mitsukoya
0|curry|7636|9406|青地|아오치|일식·식당|니시오하시|西大橋||||aochi 아오지 aoji
1|curry|6883|10527|たこ梅本店|타코메 the Oldest and Most Traditional 오사카 오덴 specialist|음식점|닛폰바시|日本橋|17:00-22:50|||takoume -the oldest and most traditional osaka-oden specialist- takoume tako 타코메혼텐 takoumehonten takomehonten
5|cafe|4567|11197|蜜家珈琲店||카페·간식|텐노지|天王寺|10:00-21:00|||qs mall 미츠카코히텐 mitsukakohiten
5|cafe|5269|10521|DRAGON COFFEE||카페·간식|에비스초|恵美須町||||커피
5|cafe|5264|10544|僕のバインミーと芥川珈琲|보쿠 노 Banh 미 & 아쿠타가와 커피|카페·간식|에비스초|恵美須町||||boku no banh mi & akutagawa coffee nobainmito 보쿠노바인미토아쿠타가와코히 bokunobainmitoakutagawakohi
5|cafe|5257|10568|フーケ|후케|카페·간식|에비스초|恵美須町||||fuke
5|cafe|5250|10550|マーサー|마사|카페·간식|에비스초|恵美須町||||masa
5|cafe|5386|10587|喫茶ブラザー|킷사부라자|카페·간식|에비스초|恵美須町||||buraza kissaburaza
5|cafe|5405|10581|いづみ|이즈미|카페·간식|에비스초|恵美須町||||izumi
0|curry|8448|10541|嘉哩庵||카레|사카이스지혼마치|堺筋本町||||요시미마이루안 yoshimimairuan
0|cafe|8453|10545|ブルグ|부루구|카페·간식|사카이스지혼마치|堺筋本町||||burugu
0|asian|8477|10445|北京飯店||중식|사카이스지혼마치|堺筋本町|||d|페킨한텐 pekinhanten
0|curry|8451|10146|WOOL HOMMACHI BEER ARCADE||음식점|혼마치|本町
4|cafe|10141|9826|フルーツ|후루츠|카페·간식|우메다|大阪梅田||||furutsu
4|cafe|10136|9841|マザームーンカフェ|마자문카페|카페·간식|우메다|大阪梅田||||mazamunkafe
4|cafe|10113|9734|アフタヌーンティー・ティールーム|아후타눈티・티루무|카페·간식|우메다|大阪梅田||||afutanunti tirumu
5|curry|4546|11324|KYKかつ&カリー 岸本ビル店|KYK카츠&카리|카레|텐노지|天王寺||||kyk katsu & curry kykkatsu kari biru KYK카츠&카리키시모토비루텐 kykkatsu karikishimotobiruten
0|cafe|6932|8896|TSUMIKI COFFEE||카페·간식|사쿠라가와|桜川||||츠미키 커피
0|cafe|6954|8853|KROOME COFFEE||카페·간식|사쿠라가와|桜川||||커피
4|cafe|9611|10489|画廊喫茶イーゼル||카페·간식|나니와바시|なにわ橋||||izeru 가로킷사이제루 garoukissaizeru garokissaizeru
4|cafe|9638|10096|Holly's Cafe||카페·간식|오에바시|大江橋|||d|카페
4|curry|10241|10369|リトルモンスター|리토루몬스타|음식점|히가시우메다|東梅田||||ritorumonsuta
4|cafe|10368|10319|アンティーク|안티쿠|카페·간식|나카자키초|中崎町||||antiku
4|izakaya|10771|10173|てつたろう 梅田中崎町店|테츠타로우|이자카야|나카자키초|中崎町||||tetsutarou 테츠타로메다나카사키마치텐 tetsutarouumedanakasakimachiten tetsutaroumedanakasakimachiten
3|curry|8604|11148|scoop||음식점|사카이스지혼마치|堺筋本町
1|curry|6889|10166|ぼてぢゅう|보테주우|음식점|난바|なんば||||botejuu
4|curry|9633|10530|老松喜多川||일식·식당|나니와바시|なにわ橋||||오이마츠키타가와 oimatsukitagawa
4|ramen|9637|10532|荒凡夫||면 요리|나니와바시|なにわ橋||||아라본푸 arabonpu
4|ramen|9672|10507|和豊||면 요리|나니와바시|なにわ橋||||카즈유타카 kazuyutaka
4|cafe|9703|10366|珈琲専門店 MAC||카페·간식|오에바시|大江橋||||코히센몬텐MAC kohisenmontenmac
0|curry|6950|9518|堀江 燈花||일식·식당|JR난바|JR難波||||호리에하나 horiehana
2|cafe|6218|10555|松竹|카페 마츠 타케|카페·간식|난바|難波||||cafe matsu take matsutake cafe 쇼치쿠 shouchiku shochiku
4|asian|10998|9594|Himalaya spice||아시안|나카쓰|中津
0|curry|7333|10328|よねざわ|요네자와|일식·식당|신사이바시|心斎橋||||yonezawa
3|curry|8824|11431|アシャール|아샤루|음식점|덴마바시|天満橋||||asharu
4|cafe|10882|9669|COCODOCO||카페·간식|나카쓰|中津||||cocodoco boo
3|curry|8395|10956|La Oliva||양식|사카이스지혼마치|堺筋本町
5|cafe|5250|10609|ドレミ|도레미|카페·간식|에비스초|恵美須町|||d|doremi
2|meat|6324|10490|焼肉ライク|야키니쿠라이쿠|야키니쿠|난바|難波|||d|yakiniku like raiku yakinikuraiku
5|asian|5485|10535|福星楼||중식|에비스초|恵美須町||||후쿠보시로우 fukuboshirou fukuboshiro
5|ramen|5239|10657|三吉うどん||우동|에비스초|恵美須町||||udon 미요시우돈 miyoshiudon
3|asian|8605|11183|食生々||중식|사카이스지혼마치|堺筋本町||||쇼쿠세이々 shokusei
3|cafe|8693|11501|馬車の扉||카페·간식|덴마바시|天満橋||||바샤노토비라 bashanotobira
3|cafe|8718|11699|ピノキオ hara cafe|피노키오 hara cafe|카페·간식|덴마바시|天満橋||||pinokio hara cafe
2|cafe|7124|11150|Cafe Miel||카페·간식|마쓰야마치|松屋町||||카페
0|curry|7826|10728|VINOTECA||이탈리안|나가호리바시|長堀橋
3|curry|8873|11679|出雲そば マルト||음식점|덴마바시|天満橋||||soba maruto 이즈모소바마루토 izumosobamaruto
4|cafe|10740|10385|マローネ|마로네|카페·간식|나카자키초|中崎町||||marrone marone
4|cafe|10736|10382|タビノネ|타비노네|카페·간식|나카자키초|中崎町||||tabinone
4|cafe|10870|10331|ハライソ|하라이소|카페·간식|나카자키초|中崎町||||haraiso4345 haraiso
4|cafe|10776|10595|果テ||카페·간식|나카자키초|中崎町||||하테테 hatete
0|ramen|7769|10119|ラーメン豚山 南船場店||라멘|신사이바시|心斎橋||||gift group ramen 라멘부타산미나미센바텐 ramenbutasanminamisenbaten
2|cafe|7649|11481|にじゆら|니지유라|카페·간식|다니마치로쿠초메|谷町六丁目||||nijiyura
2|sushi|7487|11657|まどい鮨 優||스시|다니마치로쿠초메|谷町六丁目||||madoi 마도이스시유우 madoisushiyuu madoisushiyu
4|cafe|10649|9811|アリサ|아리사|카페·간식|우메다|大阪梅田||||arisa
4|cafe|10648|9802|北||카페·간식|우메다|大阪梅田||||키타 kita
4|cafe|10582|9866|ミオール|미오루|카페·간식|우메다|大阪梅田||||mior mioru
4|cafe|10472|9892|キーフェル|키페루|카페·간식|우메다|大阪梅田||||kiefel kiferu
4|cafe|10676|9611|cafenne||카페·간식|우메다|大阪梅田
1|ramen|6523|10183|どうとんぼり神座 なんば店|도톤보리카무쿠라|면 요리|난바|難波||||kamukura doutonbori nanba 도톤보리칸자난바텐 doutonborikanzananbaten dotonborikanzananbaten
1|curry|6645|10192|まきの 難波千日前店|마키노|일식·식당|난바|なんば|11:00-21:00|||toridoll makino 마키노난바센니치마에텐 makinonanbasennichimaeten
0|cafe|7105|10105|リロコーヒー喫茶|리로코히킷사|카페·간식|신사이바시|心斎橋||||coffee liloinveve rirokohi rirokohikissa
0|cafe|7381|10098|Brooklyn Roasting Company ex-presso Shinsaibashi||카페·간식|신사이바시|心斎橋||||신사이바시
2|cafe|5916|10260|Brooklyn Roasting Company Namba||카페·간식|이마미야에비스|今宮戎
4|cafe|9366|9553|グリッチコーヒー&ロースターズ|구릿치코히&로스타즈|카페·간식|와타나베바시|渡辺橋||||glitch coffee & roasters glitchcoffee guritchikohi rosutazu
5|meat|4514|11287|焼肉ライク|야키니쿠라이쿠|야키니쿠|아베노바시|大阪阿部野橋|10:00-23:00||d|yakiniku like raiku yakinikuraiku
2|curry|7580|11530|Pizzeria Morita||음식점|다니마치로쿠초메|谷町六丁目||||핏제리아 모리타
4|cafe|10388|9468|GARB MONAQUE||카페·간식|오사카|大阪|07:30-24:30
2|curry|6628|10536|本せきぐち||일식·식당|닛폰바시|近鉄日本橋||||sekiguchi 혼세키구치 honsekiguchi
2|curry|6367|10314|ヒルマンレストラン|히루만레스토란|음식점|난바|難波||||hillman restaurant hirumanresutoran
0|curry|6767|8972|ジョニーのからあげ|조니노카라아게|음식점|사쿠라가와|桜川|||d|joninokaraage
1|asian|7540|10844|珉龍||중식|나가호리바시|長堀橋||||류우 ryuu ryu
1|curry|7540|10838|TRATTORIA Pont-I'Abbè||이탈리안|나가호리바시|長堀橋||||pont labbe
0|cafe|7759|9213|Chai&Tea Stand mani||카페·간식|니시오하시|西大橋|11:30-19:00|||차이 테아 마니
4|curry|9468|9423|Le progrès||음식점|와타나베바시|渡辺橋|12:00-15:00,18:00-22:30
0|cafe|7177|9454|茶庭||카페·간식|요쓰바시|四ツ橋||||차테이 chatei
3|izakaya|8801|11441|だんだん|단단|이자카야|덴마바시|天満橋||||dandan
3|izakaya|8416|11467|月盗||이자카야|다니마치욘초메|谷町四丁目||||츠키토우 tsukitou tsukito
3|cafe|8034|11807|Hue Coffee Roaster||카페·간식|다니마치욘초메|谷町四丁目||||후에 커피
3|curry|7732|12074|i4hara||프렌치|다니마치로쿠초메|谷町六丁目||||ishihara
3|cafe|7778|12078|仏蘭西||카페·간식|다니마치로쿠초메|谷町六丁目||||후란스 furansu
3|curry|7619|12099|割烹とんぼ||일식·식당|다니마치로쿠초메|谷町六丁目||||tonbo 캇포톤보 kappoutonbo kappotonbo
3|ramen|7600|12107|うどん道場 谷六店||우동|다니마치로쿠초메|谷町六丁目||||udon 우돈도조타니로쿠텐 udondoujoutanirokuten udondojotanirokuten
3|asian|8492|11467|デジゴリラ|데지고리라|한식|다니마치욘초메|谷町四丁目||||dejigorira
3|izakaya|7585|11836|ぢどり亭||이자카야|다니마치로쿠초메|谷町六丁目||||jidori 지도리친 jidorichin
3|curry|8424|11186|谷町このむ|다니마치코노무|음식점|사카이스지혼마치|堺筋本町||||konomu 타니마치코노무 tanimachikonomu
2|curry|6405|10556|依屋||음식점|닛폰바시|日本橋||||요야 yoya
3|ramen|8816|11593|田なか（仮）||라멘|덴마바시|天満橋||||naka 타나카(카리) tanaka kari
3|ramen|8792|11592|らーめんまる|라멘마루|라멘|덴마바시|天満橋||||ramenmaru
2|curry|6998|11336|MERCY Vegan Factory||음식점|다니마치큐초메|谷町九丁目
0|curry|7407|8738|いちふく|이치후쿠|음식점|니시나가호리|西長堀||||ichifuku
0|curry|7309|8651|北堀江 宝堂||음식점|니시나가호리|西長堀|10:30-18:00|||키타호리에타카라도우 kitahorietakaradou kitahorietakarado
0|curry|7673|8791|trattoria 810||음식점|니시나가호리|西長堀
0|curry|7383|8705|あびあんと|아비안토|음식점|니시나가호리|西長堀||||abianto
0|curry|7237|8820|黒門 小雀弥(こがらや)||음식점|니시나가호리|西長堀|11:00-30:00|||kogaraya 쿠로몬코가라와타루(코가라야) kuromonkogarawataru kogaraya
0|curry|7659|10108|浪花オムライス||양식|신사이바시|心斎橋||||omuraisu 나니와오무라이스 naniwaomuraisu
0|curry|7770|9206|Bubble Net||음식점|니시오하시|西大橋|18:00-28:00|||bubblenetjp amebaownd
1|curry|7030|10160|Momo's||음식점|난바|なんば||||모모
4|izakaya|9870|9791|サカグラ|사카구라|이자카야|기타신치|北新地||||sakagura
1|curry|6478|9920|グランドゥーカ なんば店|구란두카|이탈리안|난바|なんば|11:30-15:00,17:00-22:00|||gd74506 gurandouka nanba 구란두카난바텐 gurandoukananbaten gurandokananbaten
3|ramen|8810|11703|まんかい|만카이|라멘|덴마바시|天満橋||||mankai
3|izakaya|8810|11574|ぐりこ|구리코|이자카야|덴마바시|天満橋||||guriko
3|cafe|8531|11579|Sway||카페·간식|다니마치욘초메|谷町四丁目
3|sushi|8593|11432|鮨はなふさ|스시하나후사|스시|다니마치욘초메|谷町四丁目||||hanafusa sushihanafusa
1|curry|6879|10210|道頓堀 一明|도톤부리 이치아키|일식·식당|난바|なんば|11:30-21:30|||dotonburi ichiaki ichiaki 도톤보리이치메이 doutonboriichimei dotonboriichimei
5|curry|5206|10580|あっちち本舗 通天閣店||일식·식당|도부쓰엔마에|動物園前||||atchichi 앗치치혼포츠텐카쿠텐 atchichihonpotsuutenkakuten atchichihonpotsutenkakuten
5|curry|4819|10773|咲璽季～素食|사이지키 VEGAN|음식점|도부쓰엔마에|動物園前||||saijiki vegan saijiki syojin 사키키~모토쇼쿠 sakiki motoshoku
2|izakaya|6543|10371|串かつ ひょうたん 本店|쿠시카츠 효탄 본점|쿠시카츠|닛폰바시|近鉄日本橋||||kushikatsu hyotan kushi hyoutan katsu hyoutan 쿠시카츠효탄혼텐 kushikatsuhyoutanhonten kushikatsuhyotanhonten
2|sushi|6564|10693|まぐろのエン時||해산물|닛폰바시|日本橋||||grocery store 901 maguronoen 마구로노엔토키 maguronoentoki
2|sushi|6527|10672|うなぎ高木水産||장어|닛폰바시|日本橋||||unagi 우나기타카기스이산 unagitakagisuisan
2|okonomi|6670|10818|まるたこ|마루타코|타코야키|닛폰바시|日本橋||||takoyaki stand 781 marutako
0|curry|8065|10919|めん房 ごえ門|Membo 고에몬|일식·식당|사카이스지혼마치|堺筋本町||||membo goemon men goe 멘보고에몬 menbougoemon menbogoemon
2|cafe|6732|10590|日本橋珈琲店|닛폰바시커피점|카페·간식|닛폰바시|近鉄日本橋|07:00-19:00|||nipponbashi cafe 니혼바시코히텐 nihonbashikohiten
4|cafe|10603|9529|Drip-X-Cafe||카페·간식|우메다|大阪梅田||||카페
0|cafe|7174|9882|mipig cafe||카페·간식|요쓰바시|四ツ橋||||카페
4|curry|10271|9519|bills||음식점|오사카|大阪
3|curry|8862|11536|イル ピアット|이루 피앗토|이탈리안|덴마바시|天満橋||||iru piatto
2|curry|6553|10473|裏なんば 虎目横丁|Uranamba 토라메 요코초|음식점|닛폰바시|近鉄日本橋||||uranamba torame yokocho nanba 우라난바토라메요코초우 urananbatorameyokochou urananbatorameyokocho
4|asian|10419|9595|香港茶龍||중식|우메다|梅田||||혼콘차류우 honkoncharyuu honkoncharyu
4|cafe|10735|10250|Cafe Blue NYC||카페·간식|나카자키초|中崎町||||카페
4|sushi|10879|10344|neel中崎町|neel 나카자키초|해산물|나카자키초|中崎町|10:00-20:30|||neel nakazakicho neel나카사키마치 neelnakasakimachi
4|meat|10914|10171|焼肉こじま離れ||야키니쿠|나카자키초|中崎町|11:30-14:30,17:00-23:00|||kojima re 야키니쿠코지마하나레 yakinikukojimahanare
4|cafe|10831|10560|The Gut's Coffee||카페·간식|나카자키초|中崎町||||커피
4|cafe|10836|10559|Dolce & Espresso Crema||카페·간식|나카자키초|中崎町
4|cafe|10863|10495|cou cou amand||카페·간식|나카자키초|中崎町
4|cafe|10874|10457|べーかりーかふぇ伊勢屋||카페·간식|나카자키초|中崎町||||bekarikafe 베카리카페이세야 bekarikafeiseya
4|cafe|10874|10453|Cafe Fu plus||카페·간식|나카자키초|中崎町||||카페
4|cafe|10872|10405|cafe färben||카페·간식|나카자키초|中崎町||||카페
4|cafe|10925|10344|MeiZ store:||카페·간식|나카자키초|中崎町
4|asian|10765|10524|中華料理 八番||중식|나카자키초|中崎町||||추카료리하치반 chuukaryourihachiban chukaryorihachiban
4|meat|10779|10567|薔薇園||스테이크|나카자키초|中崎町||||바라엔 baraen
4|curry|10837|10335|結び堂||일식·식당|나카자키초|中崎町||||무스비도우 musubidou musubido
4|cafe|10833|10418|SPOT||카페·간식|나카자키초|中崎町
4|curry|10736|10677|グリル ポテト|구리루 포테토|음식점|나카자키초|中崎町||||guriru poteto
4|izakaya|10748|10701|Soul Wood||이자카야|나카자키초|中崎町
4|izakaya|10668|10616|ざべちゃん|자베찬|이자카야|나카자키초|中崎町||||zabechan
4|asian|10696|10599|せー坊||중식|나카자키초|中崎町||||세보우 sebou sebo
2|curry|6623|10645|TOTTO CROWN||음식점|닛폰바시|日本橋|08:30-15:00|||톳토
5|meat|4817|11445|焼肉 平和||야키니쿠|텐노지|天王寺||||야키니쿠헤이와 yakinikuheiwa
5|ramen|4816|11438|天下一品 天王寺駅北口店|텐카잇핀|라멘|텐노지|天王寺||||tenkaippin 텐카잇핀텐노지에키키타구치텐 tenkaippintennoujiekikitaguchiten tenkaippintennojiekikitaguchiten
5|ramen|4838|11352|都そば||면 요리|텐노지|天王寺|||d|soba 토소바 tosoba
5|curry|4845|11378|ハラペコ食堂|하라페코식당|일식·식당|텐노지|天王寺||||harapeko 하라페코쇼쿠도우 harapekoshokudou harapekoshokudo
5|izakaya|4842|11402|酔虎伝|스이코덴|이자카야|텐노지|天王寺||||suikoden 요이토라덴 yoitoraden
5|izakaya|4835|11384|種よし||이자카야|텐노지|天王寺||||yoshi 타네요시 taneyoshi
5|izakaya|4832|11407|たか鳥 天王寺店||이자카야|텐노지|天王寺||||taka 타카토리텐노지텐 takatoritennoujiten takatoritennojiten
5|izakaya|4831|11418|シ酉角刀牛||이자카야|텐노지|天王寺||||시토리카쿠가타나우시 shitorikakugatanaushi
5|izakaya|4830|11423|酒解能登也||이자카야|텐노지|天王寺||||사케카이노토 sakekainoto
5|izakaya|4839|11423|わすれ茶屋||이자카야|텐노지|天王寺||||wasure 와스레차야 wasurechaya
5|izakaya|4852|11442|秋吉||이자카야|텐노지|天王寺|||d|아키요시 akiyoshi
5|sushi|4866|11419|すしセンター 裏天王寺||스시|텐노지|天王寺||||sushisenta 스시센타우라텐노지 sushisentauratennouji sushisentauratennoji
5|meat|4871|11396|焼肉 安兵衛||야키니쿠|텐노지|天王寺||||야키니쿠야스베에 yakinikuyasubee
5|okonomi|4873|11380|お好み焼 きくや|오코노미야키 키쿠야|오코노미·철판|텐노지|天王寺||||o mi kikuya 오코노미쇼키쿠야 okonomishoukikuya okonomishokikuya
5|izakaya|4887|11361|こんび|콘비|이자카야|텐노지|天王寺||||konbi
4|izakaya|9673|9103|はま田||이자카야|후쿠시마|福島||||hama 하마타 hamata
0|curry|7480|10162|しゃぶ葉||음식점|신사이바시|心斎橋||||syabuyo shabu 샤부하 shabuha
0|asian|7218|9619|DEVI||아시안|요쓰바시|四ツ橋|11:00-15:00,17:00-23:00||d
5|izakaya|5206|10575|立ち飲み小春||이자카야|신이마미야|新今宮駅前||||타치노미코하루 tachinomikoharu
5|cafe|5226|10605|Tobari no tonari||카페·간식|에비스초|恵美須町||||토바리 토나리
5|curry|5193|10626|いっとく|잇토쿠|음식점|도부쓰엔마에|動物園前|||d|ittoku
5|curry|5191|10630|近江屋本店||음식점|도부쓰엔마에|動物園前||||오미야혼텐 oumiyahonten omiyahonten
5|curry|5296|10618|更科||음식점|에비스초|恵美須町||||사라시나 sarashina
5|izakaya|5317|10612|目利きの銀次||이자카야|에비스초|恵美須町||||kino 메키키노긴지 mekikinoginji
5|asian|5343|10602|恵美須4専門店||아시안|에비스초|恵美須町||||에비스4센몬텐 ebisu4senmonten
5|meat|5194|10529|焼肉屋かつら|야키니쿠야카츠라|야키니쿠|신이마미야|新今宮駅前||||katsura yakinikuyakatsura
5|izakaya|5131|10535|串カツ将軍||쿠시카츠|도부쓰엔마에|動物園前||||katsu 쿠시카츠쇼군 kushikatsushougun kushikatsushogun
5|curry|5103|10591|いっとく総本店|잇토쿠 혼텐|음식점|도부쓰엔마에|動物園前||||ittoku honten ittoku 잇토쿠소혼텐 ittokusouhonten ittokusohonten
5|okonomi|5100|10596|たこ焼き|타코야키|타코야키|도부쓰엔마에|動物園前||||tako ki takoyaki
5|okonomi|5089|10647|たこ焼き一番||타코야키|도부쓰엔마에|動物園前||||tako ki 타코야키이치반 takoyakiichiban
5|cafe|4615|11350|丸福喫茶店||카페·간식|텐노지|天王寺||||마루후쿠킷사텐 marufukukissaten
5|izakaya|5105|10648|串かつだるま|쿠시카츠다루마|쿠시카츠|도부쓰엔마에|動物園前|||d|katsudaruma kushikatsudaruma
5|curry|5086|10661|味の大丸|아지 노 다이마루|일식·식당|도부쓰엔마에|動物園前|11:00-20:30|||aji no daimaru ajinodaimaru
5|curry|5114|10651|漁師小屋||일식·식당|도부쓰엔마에|動物園前||||료시코야 ryoushikoya ryoshikoya
5|curry|5120|10652|やまと屋|야마토야|일식·식당|도부쓰엔마에|動物園前|||d|yamato yamatoya
5|meat|5088|10653|焼肉ホルモン昭和||야키니쿠|도부쓰엔마에|動物園前||||horumon 야키니쿠호루몬쇼와 yakinikuhorumonshouwa yakinikuhorumonshowa
5|izakaya|5108|10632|串カツどて焼き いるり||쿠시카츠|도부쓰엔마에|動物園前||||katsudote ki iruri 쿠시카츠도테야키이루리 kushikatsudoteyakiiruri
5|meat|5110|10621|串カツホルモン専門店 朝日||야키니쿠|도부쓰엔마에|動物園前||||katsuhorumon 쿠시카츠호루몬센몬텐아사히 kushikatsuhorumonsenmontenasahi
5|izakaya|5098|10607|串カツ新世界|쿠시카츠신세카이|쿠시카츠|도부쓰엔마에|動物園前||||katsu kushikatsushinsekai
5|curry|5118|10597|横綱||일식·식당|도부쓰엔마에|動物園前|||d|요코즈나 yokozuna
4|sushi|9946|10060|肉のあさつ||스시|히가시우메다|東梅田||||noasatsu 니쿠노아사츠 nikunoasatsu
4|izakaya|9943|10060|赤から muse||이자카야|히가시우메다|東梅田||||kara muse 아카카라muse akakaramuse
4|izakaya|9940|10060|びんとくし 高はし||이자카야|히가시우메다|東梅田||||bintokushi hashi 빈토쿠시코하시 bintokushikouhashi bintokushikohashi
4|asian|9949|10062|豚まに||한식|히가시우메다|東梅田||||mani 부타마니 butamani
4|curry|9946|10062|榮華亭||음식점|히가시우메다|東梅田|||d|사카에하나테이 sakaehanatei
4|izakaya|9941|10062|お酒の美術館||이자카야|히가시우메다|東梅田||||오사케노비주츠칸 osakenobijutsukan
4|cafe|9949|10069|SOi||카페·간식|히가시우메다|東梅田||||소이
2|curry|6731|10431|鳴門鯛焼本舗 千日前相合橋|나루토 타이야키 Hompo|일식·식당|닛폰바시|近鉄日本橋|11:00-26:00|||naruto taiyaki hompo taiyaki 나루토타이야키혼포센니치마에아이아이바시 narutotaiyakihonposennichimaeaiaibashi
3|curry|8665|11636|こめとやさい|코메토야사이|음식점|덴마바시|天満橋||||kometoyasai
4|izakaya|9952|10255|丸山武蔵||이자카야|히가시우메다|東梅田||||마루야마무사시 maruyamamusashi
4|izakaya|9953|10262|たけまる|타케마루|이자카야|히가시우메다|東梅田||||takemaru
4|curry|9942|10256|といとい|토이토이|음식점|히가시우메다|東梅田||||toitoi
4|curry|9969|10252|壱庵||음식점|히가시우메다|東梅田||||이치안 ichian
4|curry|9965|10087|八華||음식점|히가시우메다|東梅田||||하치하나 hachihana
4|meat|9965|10101|焼肉 力丸||야키니쿠|히가시우메다|東梅田||||야키니쿠리키마루 yakinikurikimaru
0|cafe|8103|10364|Cafe Tales||카페·간식|사카이스지혼마치|堺筋本町||||카페
2|ramen|6137|10506|ラーメン男塾！！||라멘|난바|難波||||ramen 라멘오토코주쿠!! ramenotokojuku
2|meat|6296|10556|Yakiniku Taru||야키니쿠|난바|難波||||야키니쿠 타루
4|meat|10981|9576|生ホルモン いただき||야키니쿠|나카쓰|中津||||horumon itadaki 나마호루몬이타다키 namahorumonitadaki
4|meat|10305|10431|榮華亭||야키니쿠|나카자키초|中崎町|||d|사카에하나테이 sakaehanatei
4|izakaya|10305|10426|串イッカ||이자카야|나카자키초|中崎町||||ikka 쿠시잇카 kushiikka
0|okonomi|7358|9775|梅生地たこやき||타코야키|요쓰바시|四ツ橋||||takoyaki 우메키지타코야키 umekijitakoyaki
0|cafe|7350|9600|M&N COFFEE||카페·간식|요쓰바시|四ツ橋||||커피
0|curry|7349|9625|おおくら|오오쿠라|일식·식당|요쓰바시|四ツ橋|11:00-23:00|||ookura
4|izakaya|10658|9782|うめ八||이자카야|우메다|大阪梅田||||ume 우메하치 umehachi
1|curry|7029|10060|骨付鳥 一鶴 心斎橋店|잇카쿠 신사이바시|일식·식당|난바|なんば||||ikkaku shinsaibashi 호네즈케토리이치츠루신사이바시텐 honezuketoriichitsurushinsaibashiten
0|curry|7944|10731|あしべ|아시베|일식·식당|사카이스지혼마치|堺筋本町||||ashibe
4|curry|10307|9690|旅弁当 御堂筋口店|타비 벤토|일식·식당|우메다|梅田||||tabi bento 타비벤토미도스지구치텐 tabibentoumidousujiguchiten tabibentomidosujiguchiten
0|meat|7375|10228|道頓堀みつる|도톤보리미츠루|야키니쿠|신사이바시|心斎橋||||mitsuru doutonborimitsuru dotonborimitsuru
0|curry|7348|10226|浪花そば||일식·식당|신사이바시|心斎橋||||naniwasoba nishiya soba 나니와소바
0|izakaya|7322|10243|おでん千々石|치지와|이자카야|신사이바시|心斎橋||||chijiwa oden 오덴치지와 odenchijiwa
0|izakaya|7291|10242|小皿kitchen cocoro||이자카야|신사이바시|心斎橋||||코자라kitchencocoro kozarakitchencocoro
0|sushi|7258|10228|海鮮食堂まる新||해산물|신사이바시|心斎橋||||maru 카이센쇼쿠도마루신 kaisenshokudoumarushin kaisenshokudomarushin
1|sushi|7170|10246|五郎寿し||스시|신사이바시|心斎橋||||고로스시 gorousushi gorosushi
0|asian|7448|10343|ソウルカンジャンケジャン 心斎橋店|소우루칸잔케잔|한식|나가호리바시|長堀橋||||seoul kanjang gejang sourukanjankejan 소루칸잔케잔신사이바시텐 sourukanjankejanshinsaibashiten sorukanjankejanshinsaibashiten
0|curry|7466|10320|パーチ|파치|이탈리안|신사이바시|心斎橋||||perch pachi
0|izakaya|7481|10269|鳥八珍||이자카야|신사이바시|心斎橋||||토리하치친 torihachichin
0|izakaya|7465|10259|奇跡の手羽先 心斎橋店||이자카야|신사이바시|心斎橋||||키세키노테바사키신사이바시텐 kisekinotebasakishinsaibashiten
0|meat|7466|10231|新潟カツ丼 タレカツ 心斎橋店||돈카츠|신사이바시|心斎橋||||tarekatsu katsu tarekatsu 니이가타카츠돈부리타레카츠신사이바시텐 niigatakatsudonburitarekatsushinsaibashiten
0|curry|7443|10244|俺のフレンチイタリアン||이탈리안|신사이바시|心斎橋||||oreno nofurenchiitarian 오레노후렌치이타리안 orenofurenchiitarian
0|izakaya|7439|10245|俺の天ぷらバル 心斎橋||이자카야|신사이바시|心斎橋||||oreno no purabaru 오레노텐푸라바루신사이바시 orenotenpurabarushinsaibashi
0|curry|7397|10229|みずどり。|미즈도리。|음식점|신사이바시|心斎橋||||mizu dori mizudori
0|curry|7392|10246|とり匠||음식점|신사이바시|心斎橋||||tori 토리타쿠미 toritakumi
0|sushi|7392|10243|魚心||스시|신사이바시|心斎橋|||d|우오고코로 uogokoro
0|meat|7390|10229|大阪焼肉・ホルモン ふたご 心斎橋店|오사카야키니쿠・호루몬 후타고|야키니쿠|신사이바시|心斎橋||||yakiniku futago horumon futago 오오사카야키니쿠・호루몬후타고신사이바시텐 oosakayakiniku horumonfutagoshinsaibashiten osakayakiniku horumonfutagoshinsaibashiten
0|izakaya|7380|10328|Chicken×Spice||이자카야|신사이바시|心斎橋
0|izakaya|7412|10344|そば居酒屋るちん|소바이자카야루친|이자카야|신사이바시|心斎橋||||soba ruchin sobaizakayaruchin
4|meat|10350|10064|情熱ホルモン||야키니쿠|우메다|梅田|||d|j horumon horumon 조네츠호루몬 jounetsuhorumon jonetsuhorumon
4|ramen|10382|10092|油そば きりん寺 梅田店||라멘|우메다|大阪梅田||||suzume group soba kirin 아부라소바키린테라우메다텐 aburasobakirinteraumedaten
4|asian|10381|10082|Hide Away||한식|우메다|大阪梅田||||히데
4|meat|10381|10076|とんかつ 小ばやし||돈카츠|우메다|大阪梅田||||tonkatsu bayashi 톤카츠쇼바야시 tonkatsushoubayashi tonkatsushobayashi
4|curry|10381|10071|博多もつ鍋 やまや 梅田店||일식·식당|우메다|大阪梅田||||restaurant yamaya motsu yamaya 하카타모츠나베야마야우메다텐 hakatamotsunabeyamayaumedaten
4|okonomi|10381|10064|粉もん太郎 大阪梅田店||오코노미·철판|우메다|大阪梅田||||okonomiyakisakabakonamonntarou mon 코나몬타로오오사카우메다텐 konamontarouoosakaumedaten konamontaroosakaumedaten
4|cafe|10380|10054|かふぇ ぷりんす|카페 푸린스|카페·간식|우메다|大阪梅田||||kafe purinsu
4|izakaya|10121|10055|テング酒場 曽根崎 お初天神通り店|텐구사카바|이자카야|히가시우메다|東梅田||||teng tengu o ri 텐구사카바소네자키오하츠텐진도오리텐 tengusakabasonezakiohatsutenjindooriten tengusakabasonezakiohatsutenjindoriten
4|izakaya|10253|10117|喰人|Eat 만|이자카야|히가시우메다|東梅田||||eat man jin
4|izakaya|10269|10093|うまみ屋 梅田店|우마미야|이자카야|히가시우메다|東梅田||||japanese izakaya restaurant 18550 umami 우마미야우메다텐 umamiyaumedaten
4|okonomi|10267|10093|つる家||오코노미·철판|히가시우메다|東梅田||||tsuruya tsuru 츠루카 tsuruka
4|izakaya|10253|10094|ちゃーちゃん|차찬|이자카야|히가시우메다|東梅田||||chachan
4|ramen|10264|10093|らーめん 亀王 阪急東通り店|라멘 키오우|라멘|히가시우메다|東梅田||||ramen kiou kiou ramen ri 라멘카메오한큐히가시도오리텐 ramenkameouhankyuuhigashidooriten ramenkameohankyuhigashidoriten
4|meat|10234|10155|牛角 はなれ阪急東通り店|규카쿠|야키니쿠|히가시우메다|東梅田||||gyu-kaku gyukaku hanare ri 우시카쿠하나레한큐히가시도오리텐 ushikakuhanarehankyuuhigashidooriten ushikakuhanarehankyuhigashidoriten
4|okonomi|10280|10159|たこ焼き 鍛次郎||타코야키|히가시우메다|東梅田||||tako ki 타코야키지로우 takoyakijirou takoyakijiro
4|izakaya|10316|10138|炉ばた焼き 網場|얀바|이자카야|히가시우메다|東梅田||||yanba yanba rikimaru bata ki 로바타야키아바 robatayakiaba
4|sushi|10313|10153|大衆寿し酒場 すさび湯||스시|히가시우메다|東梅田||||shi susabi 타이슈스시사카바스사비유 taishuusushisakabasusabiyu taishusushisakabasusabiyu
4|cafe|10184|10080|にしむら珈琲店|니시무라커피점|카페·간식|히가시우메다|東梅田||||nishimura’s coffee shop nishimura 니시무라코히텐 nishimurakohiten
4|curry|10216|10083|俺のフレンチ 梅田店||프렌치|히가시우메다|東梅田||||oreno nofurenchi 오레노후렌치우메다텐 orenofurenchiumedaten
4|izakaya|10218|10088|HUB 東梅田店||이자카야|히가시우메다|東梅田||||habu pub hub HUB히가시우메다텐 hubhigashiumedaten
4|izakaya|10219|10130|口八丁 梅田東店||이자카야|히가시우메다|東梅田||||k768773 쿠치핫초메다히가시텐 kuchihatchouumedahigashiten kuchihatchoumedahigashiten
4|izakaya|10222|10148|ジャポニカセカンド|자포니카세칸도|이자카야|히가시우메다|東梅田||||japonikasekando
4|izakaya|10036|10048|マサムネ|마사무네|이자카야|히가시우메다|東梅田|09:00-25:00|||masamune sendai masamune
4|izakaya|10067|10055|たぬきや|타누키야|이자카야|히가시우메다|東梅田||||tanukiya
4|izakaya|10103|10050|天和|아마토|이자카야|히가시우메다|東梅田||||amato 텐와 tenwa
4|izakaya|10099|10049|秋吉||야키토리|히가시우메다|東梅田|||d|아키요시 akiyoshi
4|izakaya|10110|10047|ポポンペット|포폰펫토|이자카야|히가시우메다|東梅田||||popompette poponpetto
4|okonomi|10104|10035|本とん平||오코노미·철판|히가시우메다|東梅田||||ton 모토톤페이 mototonpei
4|izakaya|9974|10050|乾杯屋||이자카야|히가시우메다|東梅田|||d|칸파이야 kanpaiya
4|meat|9974|10063|昭和大衆ホルモン お初天神店||야키니쿠|히가시우메다|東梅田||||horumon o 쇼와타이슈호루몬오하츠텐진텐 shouwataishuuhorumonohatsutenjinten showataishuhorumonohatsutenjinten
4|izakaya|9988|10049|立呑み たに お初天神店|타치노미 타니|이자카야|히가시우메다|東梅田||||yuufood mi tani o 타츠노미타니오하츠텐진텐 tatsunomitaniohatsutenjinten
4|izakaya|9991|10068|天神ホール||이자카야|히가시우메다|東梅田||||텐진호루 tenjinhoru
4|izakaya|9999|10050|五福||이자카야|히가시우메다|東梅田||||goen 고후쿠 gofuku
4|izakaya|10003|10068|あまつ|아마츠|이자카야|히가시우메다|東梅田||||taishu amatsu amatsu
4|meat|10010|10068|大松||야키니쿠|히가시우메다|東梅田|||d|kbng806 오오마츠 oomatsu omatsu
4|curry|9602|9710|菊池||음식점|기타신치|北新地||||키쿠치 kikuchi
4|meat|9611|9707|ステーキ屋根裏||스테이크|기타신치|北新地||||suteki 스테키야네우라 sutekiyaneura
4|meat|9630|9709|仔牛||스테이크|기타신치|北新地||||우시 ushi
4|izakaya|9630|9708|もっこすprimo|못코스primo|이자카야|기타신치|北新地||||mokkosuprimo
2|ramen|6219|10539|春日亭||라멘|난바|難波||||슌지츠테이 shunjitsutei
2|asian|5936|10567|HEY||아시안|에비스초|恵美須町
2|curry|5939|10563|こいろり|코이로리|음식점|에비스초|恵美須町||||koirori
0|ramen|8120|10144|麺スタイル谷本家|Menstyle 타니모토케|면 요리|혼마치|本町|11:00-22:00|||menstyle tanimotoke tanimotoke menstyle sutairu 멘스타이루야모토카 mensutairuyamotoka
0|ramen|8026|10138|中華そば フラン軒||라멘|혼마치|本町||||soba furan 추카소바후란노키 chuukasobafurannoki chukasobafurannoki
0|cafe|8006|10179|喫茶ラヴ|킷사라부|카페·간식|혼마치|本町||||ravu kissaravu
0|curry|8011|10239|味べい 丼池店||음식점|혼마치|本町||||bei 아지베이돈부리치텐 ajibeidonburichiten
0|ramen|7971|10136|味万||우동|혼마치|本町||||아지만 ajiman
0|ramen|7962|10137|功夫蘭州ラーメン||라멘|혼마치|本町||||ramen 이사오아라라기슈라멘 isaoararagishuuramen isaoararagishuramen
4|cafe|10516|9883|果汁屋||카페·간식|우메다|大阪梅田||||카주야 kajuuya kajuya
5|okonomi|4576|10038|お好み焼き屋|오코노미야키포장마차|오코노미·철판|도부쓰엔마에|動物園前||||okonomiyaki stand 오코노미야키야 okonomiyakiya
4|ramen|10032|10221|とがの屋|토가노야|라멘|히가시우메다|東梅田||||togano toganoya
4|asian|10198|10274|大阪王将|오사카 오쇼|중식|히가시우메다|東梅田|||d|osaka ohsho 오오사카오쇼우 oosakaoushou osakaosho
4|sushi|10273|10284|さかえ|사카에|스시|히가시우메다|東梅田|||d|sakae
4|asian|10081|10311|鉄鍋餃子||교자|히가시우메다|東梅田||||테츠나베교자 tetsunabegyouza tetsunabegyoza
2|sushi|5942|10947|まさる|마사루|스시|시텐노지마에|四天王寺前夕陽ヶ丘||||masaru biz option masaru
2|curry|5923|10983|グリル ムビー八戸||음식점|시텐노지마에|四天王寺前夕陽ヶ丘||||guriru mubi 구리루무비하치노헤 gurirumubihachinohe
4|sushi|9611|9667|マグシェ|마구셰|해산물|기타신치|北新地||||magche savor japanese restaurant magushe
4|curry|10934|10183|サント★ロペ|산토★로페|카레|나카자키초|中崎町||||saint tropez tropez diner santo rope
4|ramen|10931|10222|季節の鍋 縁|에니시|면 요리|나카자키초|中崎町||||enishi 키세츠노나베엔 kisetsunonabeen
4|sushi|9965|10063|鰻の成瀬 お初天神店||장어|히가시우메다|東梅田|11:00-14:00,17:00-20:00|||unagi naruse 우나기노나루세오하츠텐진텐 unaginonaruseohatsutenjinten
4|izakaya|9910|9620|今井きしょう||이자카야|니시우메다|西梅田||||kishou 이마이키쇼우 imaikishou imaikisho
4|izakaya|9905|9673|Sherlock Holmes||이자카야|기타신치|北新地
4|ramen|10551|9800|若菜そば||소바|우메다|大阪梅田||||soba 와카나소바 wakanasoba
4|ramen|10521|9792|獅子林||면 요리|우메다|大阪梅田||||시시린 shishirin
4|ramen|10496|9797|煮干しらーめん玉五郎|타마고로|라멘|우메다|大阪梅田|||d|tamagoro tamagorou genki factory shiramen 니보시시라멘다마고로우 niboshishiramendamagorou niboshishiramendamagoro
0|ramen|7867|11039|チカッパ|치캇파|라멘|마쓰야마치|松屋町||||chikappa
0|asian|7720|11062|エウレカ|에우레카|아시안|마쓰야마치|松屋町||||eureka
5|izakaya|5565|10583|おにぎり屋 おなかすいた|오니기리야 오나카스이타|이자카야|에비스초|恵美須町|10:30-22:00|||onigiri onakasuita onigiriyaonakasuita
0|cafe|7080|9195|Butter Museum Osaka||카페·간식|사쿠라가와|桜川||||오사카
0|asian|7430|9304|禄樹園||중식|니시오하시|西大橋||||rokujyuen 로쿠주엔 rokujuen
0|meat|7440|9304|ニューベイブ 北堀江店|뉴베이부|돈카츠|니시오하시|西大橋||||new babe nyubeibu 뉴베이부키타호리에텐 nyubeibukitahorieten
5|izakaya|5627|10614|ぶちかまし|부치카마시|이자카야|에비스초|恵美須町||||buchikamashi
0|curry|7254|9040|That's Pizza 南堀江店||이탈리안|니시나가호리|西長堀||||That'sPizza미나미호리에텐 that spizzaminamihorieten
0|cafe|7248|9040|cafe Weg||카페·간식|니시나가호리|西長堀||||카페
0|asian|7228|9038|DEVI||아시안|니시나가호리|西長堀|||d
0|izakaya|7224|9038|直島||야키토리|니시나가호리|西長堀||||나오시마 naoshima
0|sushi|7160|9015|蔵ます||스시|사쿠라가와|桜川||||the maguro masu 쿠라마스 kuramasu
0|asian|7146|9013|桜||한식|사쿠라가와|桜川||||사쿠라 sakura
0|cafe|7001|8999|ローカルストア|로카루스토아|카페·간식|사쿠라가와|桜川||||local store rokarusutoa
5|curry|5693|10751|旬菜ゆらり||일식·식당|에비스초|恵美須町||||yurari 슌사이유라리 shunsaiyurari
5|izakaya|5618|10680|TAISEI||이자카야|에비스초|恵美須町||||타이세이
5|cafe|5626|10635|Arcadia||카페·간식|에비스초|恵美須町
4|asian|9848|9943|遙華||중식|기타신치|北新地||||하나 hana
5|asian|5874|10598|老派酒肆||중식|에비스초|恵美須町||||로하슈 rouhashu rohashu
5|izakaya|5881|10642|うおいち|우오이치|이자카야|에비스초|恵美須町||||uoichi
5|ramen|5876|10666|蕎麦とラー油で幸なった。||소바|에비스초|恵美須町||||tora de natta 소바토라유데코낫타。 sobatorayudekounatta sobatorayudekonatta
0|asian|7487|10661|芙蓉苑||중식|나가호리바시|長堀橋||||후요엔 fuyouen fuyoen
0|curry|7487|10701|上等カレー||카레|나가호리바시|長堀橋|||d|kare 조토카레 joutoukare jotokare
0|curry|7256|9235|むろや 堀江本店|무로야|음식점|니시오하시|西大橋||||muroya inari muroya 무로야호리에혼텐 muroyahoriehonten
2|izakaya|6535|10420|大阪焼トンセンター||이자카야|닛폰바시|近鉄日本橋||||tonsenta 오오사카쇼톤센타 oosakashoutonsenta osakashotonsenta
2|izakaya|6805|10479|利き酒家||이자카야|닛폰바시|近鉄日本橋||||키키슈카 kikishuka
1|sushi|6930|10421|銀座鮨|긴자스시|스시|닛폰바시|近鉄日本橋||||ginzasushi
1|curry|7538|11033|Toyoさんの台所||음식점|마쓰야마치|松屋町||||toyosanno Toyo산노다이도코로 toyosannodaidokoro
1|cafe|7537|10948|CRAFT CAFE||카페·간식|마쓰야마치|松屋町||||카페
1|okonomi|7537|10942|粉味屋||오코노미·철판|마쓰야마치|松屋町||||코나미야 konamiya
0|curry|8248|10932|あじと|아지토|카레|사카이스지혼마치|堺筋本町|||d|ajito
5|ramen|5625|10498|歴史を刻め日本橋||라멘|에비스초|恵美須町||||레키시오키자메니혼바시 rekishiokizamenihonbashi
5|curry|5623|10417|一釜食堂||일식·식당|에비스초|恵美須町||||이치카마쇼쿠도우 ichikamashokudou ichikamashokudo
0|asian|7939|11057|ツキノワ|츠키노와|아시안|사카이스지혼마치|堺筋本町|11:30-16:00|||tsukinowa
0|izakaya|7939|11053|うぬぼれ酒場|우누보레사카바|이자카야|사카이스지혼마치|堺筋本町||||unubore unuboresakaba
0|asian|7934|11055|AKASH||아시안|사카이스지혼마치|堺筋本町|11:00-15:30,17:00-23:00
0|curry|7959|11051|グラスゴウ食堂|구라스고우식당|일식·식당|사카이스지혼마치|堺筋本町||||gurasugou 구라스고쇼쿠도우 gurasugoushokudou gurasugoshokudo
0|asian|7964|11051|マドラス|마도라스|아시안|사카이스지혼마치|堺筋本町||||madorasu
0|cafe|7826|10942|VIP||카페·간식|마쓰야마치|松屋町
0|izakaya|7865|10943|プンカー|푼카|이자카야|사카이스지혼마치|堺筋本町||||punka
0|curry|7923|10833|L'orma||이탈리안|사카이스지혼마치|堺筋本町
0|curry|7955|10828|NINNA MANNA||이탈리안|사카이스지혼마치|堺筋本町||||닌나 만나
0|izakaya|7999|10854|馳走庵||이자카야|사카이스지혼마치|堺筋本町|||d|치소안 chisouan chisoan
0|cafe|7983|10851|alto||카페·간식|사카이스지혼마치|堺筋本町
0|curry|8101|10760|RISTRANTE SPELLO||음식점|사카이스지혼마치|堺筋本町
0|izakaya|8095|10754|さかな家||이자카야|사카이스지혼마치|堺筋本町||||sakana 사카나카 sakanaka
0|curry|7902|11181|Sukhasana Pozzuoli||이탈리안|마쓰야마치|松屋町
0|curry|8003|11048|Kitakyuuoji Tsugaya||음식점|사카이스지혼마치|堺筋本町||||키타큐오지 츠가야
1|asian|7604|11043|一風亭||중식|마쓰야마치|松屋町||||잇푸테이 ippuutei ipputei
1|curry|7547|11061|Bistro MOUSQUETON||프렌치|마쓰야마치|松屋町
4|asian|10315|10484|裕華樓|유카로우|중식|나카자키초|中崎町||||yukarou 히로시하나 hiroshihana
0|izakaya|7683|11035|風||이자카야|마쓰야마치|松屋町||||카제 kaze
0|cafe|7684|11043|ETOILE||카페·간식|마쓰야마치|松屋町
0|curry|7720|10921|食彩と縁 小森||일식·식당|나가호리바시|長堀橋||||쇼쿠이로도리토엔코모리 shokuirodoritoenkomori
0|cafe|7764|10940|cafe Again||카페·간식|마쓰야마치|松屋町||||카페 아가인
0|izakaya|7768|10939|おばんざい酒場 DAN DAN ～暖々～||이자카야|마쓰야마치|松屋町||||obanzai dan dan 오반자이사카바DANDAN~단 obanzaisakabadandan dan
1|curry|7576|10917|YUZAN||음식점|나가호리바시|長堀橋||||유잔
0|curry|7633|10935|ココカラ|코코카라|음식점|마쓰야마치|松屋町||||kokokara
0|izakaya|7590|10706|くるみ|쿠루미|이자카야|나가호리바시|長堀橋||||kurumi
0|meat|7589|10702|船場亭||야키니쿠|나가호리바시|長堀橋||||후나바테이 funabatei
0|izakaya|7589|10704|やまぐち|야마구치|이자카야|나가호리바시|長堀橋|||d|yamaguchi
0|cafe|7604|10716|BooBoo･Pink||카페·간식|나가호리바시|長堀橋
0|curry|7581|10724|塩町 おばこそば||일식·식당|나가호리바시|長堀橋||||obakosoba 시오마치오바코소바 shiomachiobakosoba
5|meat|5463|9932|串やき処 軒先||야키니쿠|이마미야에비스|今宮戎||||yaki 쿠시야키쇼노키사키 kushiyakishonokisaki
0|curry|8299|10633|にくまるや|니쿠마루야|음식점|사카이스지혼마치|堺筋本町|11:00-23:00|||nikumaruya
0|izakaya|8333|10532|じぶんどき|지분도키|이자카야|사카이스지혼마치|堺筋本町|||d|jibundoki
0|asian|6941|9598|Bleu||중식|난바|大阪難波
0|cafe|7774|10208|Melbourne Coffee||카페·간식|신사이바시|心斎橋|09:00-14:00|||커피
0|curry|8282|10769|The Lively Kitchen||프렌치|사카이스지혼마치|堺筋本町||||키친
4|curry|10696|10082|Kohaku||카레|우메다|大阪梅田||||코하쿠
4|asian|10267|9996|屋台餃子 あらき||교자|히가시우메다|東梅田|11:00-23:00|||araki 야타이교자아라키 yataigyouzaaraki yataigyozaaraki
4|curry|10251|9978|丼丼亭||일식·식당|히가시우메다|東梅田||||돈부리돈부리테이 donburidonburitei
4|izakaya|10268|9978|魚 de バール ウオチカ。||이자카야|우메다|梅田||||de baru uochika 사카나de바루오치카。 sakanadebaruuochika sakanadebaruochika
4|sushi|10264|9972|すし酒場 さしす|스시사카바 사시스|스시|우메다|梅田||||sushi sashisu sushisakabasashisu
4|izakaya|10259|9987|串かつだるま|쿠시카츠다루마|쿠시카츠|히가시우메다|東梅田|||d|katsudaruma kushikatsudaruma
4|curry|10264|9992|牛たん焼き 仙台 辺見||일식·식당|히가시우메다|東梅田|||d|tan ki 우시탄야키센다이헨미 ushitanyakisendaihenmi
2|izakaya|7114|10815|居酒屋新|이자카야 신|이자카야|닛폰바시|日本橋||||izakaya shin izakayashin
4|meat|9657|10172|焼肉心たけ||야키니쿠|오에바시|大江橋||||take 야키니쿠신타케 yakinikushintake
1|cafe|6357|9548|OSARU COFFEE||카페·간식|JR난바|JR難波||||오사루 커피
4|curry|9731|9961|Ohana||음식점|기타신치|北新地||||오하나
4|asian|9728|9960|華風 一軒目||중식|기타신치|北新地||||하나후이치켄메 hanafuuichikenme hanafuichikenme
4|curry|10953|9900|おでん 八重福||일식·식당|나카쓰|中津||||oden 오덴야에후쿠 odenyaefuku
0|ramen|6970|9888|ガテン|가텐|면 요리|난바|なんば||||gaten
0|curry|6970|9884|藍の青||음식점|난바|なんば||||아이노아오 ainoao
4|ramen|9211|10183|京屋||우동|요도야바시|淀屋橋||||쿄야 kyouya kyoya
1|curry|6970|9949|十方||일식·식당|난바|なんば||||짓포우 jippou jippo
1|ramen|6974|9954|一蓮家|이치레냐|면 요리|난바|なんば||||ichirenya 이치하치스카 ichihachisuka
1|izakaya|6973|9944|大希||이자카야|난바|なんば||||다이마레 daimare
4|izakaya|9661|10173|鳥貴族|토리키조쿠|야키토리|오에바시|大江橋|||d|torikizoku
4|curry|9624|10069|博多女||일식·식당|오에바시|大江橋||||하카타온나 hakataonna
4|meat|9713|10060|NISHIDERIA 堀||야키니쿠|오에바시|大江橋||||NISHIDERIA호리 nishideriahori
4|curry|9716|10061|彩り鍋 さかい||일식·식당|오에바시|大江橋||||ri sakai 이로도리나베사카이 irodorinabesakai
4|izakaya|9716|10069|PUB TAMAMITSU||이자카야|오에바시|大江橋||||타마미츠
4|ramen|9734|10060|はなまるうどん|하나마루돈|우동|기타신치|北新地|10:00-23:00||d|hanamarudon hanamaruudon
4|curry|9683|9165|串揚厨房 Kanta||일식·식당|후쿠시마|福島||||쿠시아게추보Kanta kushiagechuuboukanta kushiagechubokanta
2|curry|6529|10417|あずまママ の できたてキッチン|아즈마마마 노 데키타테킷친|음식점|닛폰바시|近鉄日本橋||||azuma mom's fresh off the kitchen azumamama no dekitatekitchin
5|cafe|4868|10369|喫茶キャメル|킷사캬메루|카페·간식|도부쓰엔마에|動物園前||||kissa camel kyameru kissakyameru
4|curry|9831|10236|Fuku||음식점|히가시우메다|東梅田||||후쿠
1|okonomi|7114|10744|お好み焼き 好きやねん|스키야넨|오코노미·철판|닛폰바시|日本橋||||sukiyanen o mi ki kiyanen 오코노미야키스키야넨 okonomiyakisukiyanen
4|sushi|10366|9826|立ち寿し しおや||스시|우메다|梅田||||chi shi shioya 타치스시시오야 tachisushishioya
4|asian|10366|9834|弐ノ弐||중식|우메다|梅田
4|curry|10353|9838|Sakura||음식점|우메다|梅田||||사쿠라
4|asian|9571|9433|堂島＋Dining||아시안|와타나베바시|渡辺橋||||도지마+Dining doujima dining dojima dining
5|curry|5385|10593|うさぎや|우사기야|일식·식당|에비스초|恵美須町||||okonomiyaki usagiya usagiya
2|curry|6543|10383|豚とん拍子 難波千日前店|톤톤뵤시|음식점|닛폰바시|近鉄日本橋||||tontonbyoshi tontonnamba ton 부타톤효시난바센니치마에텐 butatonhyoushinanbasennichimaeten butatonhyoshinanbasennichimaeten
4|ramen|10045|10386|揚子江ラーメン 林記|린키|라멘|히가시우메다|東梅田|||d|rinki ramen 요스코라멘하야시키 yousukouramenhayashiki yosukoramenhayashiki
4|ramen|10074|10380|西松屋|니시마츠야|라멘|히가시우메다|東梅田||||nishimatsuya
3|sushi|8805|11591|すし処 ひでまる||스시|덴마바시|天満橋||||sushi hidemaru 스시쇼히데마루 sushishohidemaru
4|curry|9631|10784|Pizza Cinq||이탈리안|미나미모리마치|南森町||||피자
2|ramen|6529|10656|煮干しらーめん 玉五郎 黒門店|니보시 라멘 타마고로 쿠로몬|라멘|닛폰바시|日本橋||||niboshi-ramen tamagoro kuromon shiramen 니보시시라멘타마고로쿠로몬텐 niboshishiramentamagoroukuromonten niboshishiramentamagorokuromonten
4|izakaya|10293|10332|ニュー曙||이자카야|히가시우메다|東梅田||||nyu 뉴아케보노 nyuakebono
4|sushi|10280|10335|元禄寿司|겐로쿠 스시|스시|히가시우메다|東梅田||||genroku sushi
4|asian|10290|10318|ペゴパヨ|페고파요|한식|히가시우메다|東梅田||||pegopayo
1|curry|6371|9080|Naniwaku-inari Maru||일식·식당|사쿠라가와|桜川||||나니와쿠 이나리 마루
4|curry|10287|10380|きりんホール食堂|키린호루식당|일식·식당|히가시우메다|東梅田||||kirinhoru 키린호루쇼쿠도우 kirinhorushokudou kirinhorushokudo
4|curry|10768|10175|もんじゃ焼き しるく|몬자야키 시루쿠|일식·식당|나카자키초|中崎町||||monjayaki siruku monja ki shiruku monjayakishiruku
5|curry|4423|10642|ナイス|나이스|카레|도부쓰엔마에|動物園前||||naisu
2|izakaya|6290|10580|ときわ亭||이자카야|난바|難波||||tokiwa 토키와테이 tokiwatei
5|izakaya|5854|10599|BISTRO KALIMOTXO||이자카야|에비스초|恵美須町
1|sushi|6770|10356|中津川||스시|닛폰바시|近鉄日本橋||||나카츠가와 nakatsugawa
1|curry|6770|10353|串料理 いづも||일식·식당|닛폰바시|近鉄日本橋|17:00-24:00|||izumo 쿠시료리이즈모 kushiryouriizumo kushiryoriizumo
4|cafe|9706|9599|Holly's Café 堂島アバンザ店||카페·간식|기타신치|北新地||||holly s caf abanza Holly'sCafé도지마아반자텐 holly scaf doujimaabanzaten holly scaf dojimaabanzaten
5|izakaya|4403|10604|HOGHAUS||이자카야|도부쓰엔마에|動物園前
5|izakaya|4399|10605|飛田酒場||이자카야|도부쓰엔마에|動物園前||||히다사카바 hidasakaba
2|ramen|7109|10940|ビャンビャン麺 朋友||면 요리|닛폰바시|日本橋|11:00-24:00|||byanbyan 뱐뱐멘호유우 byanbyanmenhouyuu byanbyanmenhoyu
4|izakaya|9951|10158|たか鳥||이자카야|히가시우메다|東梅田|||d|taka 타카토리 takatori
4|sushi|9950|10152|きた寿司|키타스시|스시|히가시우메다|東梅田||||kita kitasushi
4|izakaya|9980|10021|フジイロック|후지이롯쿠|이자카야|히가시우메다|東梅田||||fujiirokku
4|izakaya|9950|10139|じねん|지넨|이자카야|히가시우메다|東梅田|||d|jinen
4|izakaya|9952|10145|KOHT||이자카야|히가시우메다|東梅田
4|sushi|9940|10176|よこ田||스시|히가시우메다|東梅田||||yoko 요코타 yokota
4|sushi|9952|10266|ふぐ天神||해산물|히가시우메다|東梅田||||fugu 후구텐진 fugutenjin
4|cafe|10855|10430|清浄カフェ|쇼조 카페|카페·간식|나카자키초|中崎町|11:00-18:00|||shojo cafe kafe 세이조카페 seijoukafe seijokafe
0|meat|8252|10261|昭和大衆ホルモン||야키니쿠|혼마치|本町||||horumon 쇼와타이슈호루몬 shouwataishuuhorumon showataishuhorumon
0|cafe|7488|10515|Cafe Morning Box||카페·간식|나가호리바시|長堀橋|08:00-18:00|||카페
1|curry|6863|10242|Pivot BASE||음식점|난바|なんば||||바세
4|curry|9481|10393|sumile OSAKA||이탈리안|나니와바시|なにわ橋||||오사카
2|cafe|6793|10798|スパーク女学園||카페·간식|닛폰바시|日本橋||||spark school supaku 스파쿠온나가쿠엔 supakuonnagakuen
2|meat|6640|10576|YAKINIKUEN 忍鬨 日本橋店||야키니쿠|닛폰바시|日本橋||||YAKINIKUEN시노부카치도키니혼바시텐 yakinikuenshinobukachidokinihonbashiten
2|izakaya|6624|10626|大鍋や||이자카야|닛폰바시|日本橋||||다이나베야 dainabeya
1|sushi|6680|10345|杉玉||스시|닛폰바시|近鉄日本橋|||d|스기타마 sugitama
2|curry|6648|10448|ALLEGRO||이탈리안|닛폰바시|近鉄日本橋
2|izakaya|6648|10414|ジャンボ酒場|잔보사카바|이자카야|닛폰바시|近鉄日本橋||||janbo janbosakaba
2|izakaya|6644|10505|天坪屋||이자카야|닛폰바시|近鉄日本橋||||텐츠보야 tentsuboya
1|curry|6864|10502|八丸||음식점|닛폰바시|近鉄日本橋||||하치마루 hachimaru
4|curry|10587|9924|真菜也||일식·식당|우메다|大阪梅田||||마나 mana
4|izakaya|10799|9902|串かつだるま|쿠시카츠다루마|쿠시카츠|우메다|大阪梅田|||d|katsudaruma kushikatsudaruma
4|izakaya|10582|9910|ミライザカ|미라이자카|이자카야|우메다|大阪梅田|||d|miraizaka
4|izakaya|10584|9926|三代目鳥メロ||이자카야|우메다|大阪梅田||||mero 산다이메토리메로 sandaimetorimero
4|izakaya|10588|9929|KI.CHI.RI||이자카야|우메다|大阪梅田||||치
4|izakaya|10621|9891|HUB||이자카야|우메다|大阪梅田|||d
4|izakaya|10617|9896|とりば|토리바|이자카야|우메다|大阪梅田||||toriba
4|meat|10620|9901|焼肉ふうふう亭||야키니쿠|우메다|大阪梅田||||fuufuu 야키니쿠후후친 yakinikufuufuuchin yakinikufufuchin
4|cafe|10796|9915|Nable Cafe||카페·간식|우메다|大阪梅田||||카페
4|meat|10799|9912|焼肉六甲||야키니쿠|우메다|大阪梅田||||야키니쿠로쿠카부토 yakinikurokukabuto
4|izakaya|10652|9957|勝男||이자카야|우메다|大阪梅田|||d|카츠오 katsuo
4|sushi|10598|9745|Nobu||스시|우메다|大阪梅田|17:00-24:00|||노부
4|asian|10672|9779|ひげ|히게|중식|우메다|大阪梅田||||hige
4|curry|10665|9782|タコハウス|타코하우스|일식·식당|우메다|大阪梅田||||takohausu
4|meat|10662|9782|和牛亭||야키니쿠|우메다|大阪梅田||||와규테이 wagyuutei wagyutei
4|izakaya|10678|9778|木ばやし||이자카야|우메다|大阪梅田||||bayashi 키바야시 kibayashi
4|izakaya|10699|9783|BARMICHE||이자카야|우메다|大阪梅田
4|izakaya|10600|9765|新世界 いっとく|신세카이 잇토쿠|이자카야|우메다|大阪梅田|||d|ittoku shinsekaiittoku
4|meat|10578|9753|大松||야키니쿠|우메다|大阪梅田|||d|오오마츠 oomatsu omatsu
4|sushi|10701|9830|鮨とSAKE|스시토SAKE|스시|우메다|大阪梅田||||sushitosake
4|asian|10709|9827|蝋燭屋||중식|우메다|大阪梅田||||로소쿠야 rousokuya rosokuya
4|izakaya|10590|9744|乾杯屋||이자카야|우메다|大阪梅田|||d|칸파이야 kanpaiya
4|sushi|10602|9741|仙酢||스시|우메다|大阪梅田||||센스 sensu
4|izakaya|10615|9742|牡蠣小屋キヨリト||이자카야|우메다|大阪梅田||||kiyorito 카키코야키요리토 kakikoyakiyorito
4|meat|10613|9744|鬼に金棒||야키니쿠|우메다|大阪梅田||||오니니카나보우 oninikanabou oninikanabo
4|izakaya|10615|9746|濱屋||이자카야|우메다|大阪梅田||||하마야 hamaya
4|izakaya|10615|9749|九州||이자카야|우메다|大阪梅田||||큐슈우 kyuushuu kyushu
4|okonomi|10625|9761|お好み焼きメロディ|오코노미야키메로디|오코노미·철판|우메다|大阪梅田||||o mi kimerodi okonomiyakimerodi
4|izakaya|10631|9763|イタフレ酒場シェアシェア|이타후레사카바셰아셰아|이자카야|우메다|大阪梅田||||itafure sheashea itafuresakabasheashea
4|izakaya|10599|9751|地鶏網焼Shu||이자카야|우메다|大阪梅田||||치니와토리모쇼Shu chiniwatorimoushoushu chiniwatorimoshoshu
4|curry|10616|9752|たこ伊焼||일식·식당|우메다|大阪梅田||||tako 타코이쇼우 takoishou takoisho
4|curry|10634|9760|しんぱち食堂|신파치식당|일식·식당|우메다|大阪梅田|||d|shinpachi 신파치쇼쿠도우 shinpachishokudou shinpachishokudo
4|izakaya|10640|9756|漁火||이자카야|우메다|大阪梅田||||교카 gyoka
4|cafe|10733|9943|HOTEL Chocolat||카페·간식|우메다|大阪梅田
4|curry|10609|9942|農絆卓恵||일식·식당|우메다|大阪梅田||||노키즈나타쿠메구미 noukizunatakumegumi nokizunatakumegumi
4|izakaya|10843|9715|おくまん|오쿠만|이자카야|나카쓰|中津|||d|okuman
4|meat|10856|9695|瑞炎||야키니쿠|나카쓰|中津||||미즈엔 mizuen
4|curry|10357|10069|しゃぶしゃぶ温野菜||일식·식당|우메다|梅田|||d|shabushabu 샤부샤부아츠시야사이 shabushabuatsushiyasai
4|izakaya|10359|10067|3.6.5酒場|3.6.5사카바|이자카야|우메다|梅田||||3 6 5sakaba
4|curry|10552|9757|Griante||음식점|우메다|大阪梅田
4|izakaya|10556|9755|和菜美×いろり屋||이자카야|우메다|大阪梅田||||irori 카즈나미카케루이로리야 kazunamikakeruiroriya
4|izakaya|10559|9754|梅田ごだいご|우메다고다이고|이자카야|우메다|大阪梅田||||godaigo umedagodaigo
4|curry|10554|9759|土佐清水ワールド||일식·식당|우메다|大阪梅田|17:00-23:00||d|warudo 토사시미즈와루도 tosashimizuwarudo
4|cafe|10371|9163|Chillpple||카페·간식|오사카|大阪
4|curry|10395|9172|THE JACKSON GARDEN||음식점|오사카|大阪
2|cafe|6649|10373|きみといちご|키미토이치고|카페·간식|닛폰바시|近鉄日本橋||||guesthousejp kimitoichigo
4|cafe|10387|9325|Nakanoshima Qross Cafe||카페·간식|오사카|大阪|10:00-17:00|||나카노시마 카페
4|izakaya|10353|9149|SIK eatery||이자카야|오사카|大阪
4|cafe|10093|9420|@JP Cafe||카페·간식|오사카|大阪||||카페
4|cafe|10081|9468|あのん CAFE|아논 CAFE|카페·간식|니시우메다|西梅田||||anon cafe
4|izakaya|10581|9546|蛍屋||이자카야|우메다|大阪梅田||||호타루야 hotaruya
4|izakaya|10620|9580|お酒処 ひら井||이자카야|우메다|大阪梅田||||hirai umekita o hira 오사케쇼히라이 osakeshohirai
4|cafe|10228|9990|トラジャコーヒー 富国生命ビル店|토라자 커피|카페·간식|히가시우메다|東梅田||||toraja coffee torajakohi biru 토라자코히후코쿠세이메이비루텐 torajakohifukokuseimeibiruten
4|cafe|10438|10076|NICO AND ... COFFEE||카페·간식|우메다|大阪梅田||||커피
4|curry|10403|10197|MAGIC SOLEIL 太陽と魔法のレストラン||음식점|우메다|大阪梅田||||magic soleil to noresutoran MAGICSOLEIL타이요토마호노레스토란 magicsoleiltaiyoutomahounoresutoran magicsoleiltaiyotomahonoresutoran
4|curry|10343|9957|ゆかり|유카리|일식·식당|우메다|梅田|||d|yukari
4|curry|9927|10333|はなたれ|하나타레|음식점|히가시우메다|東梅田||||hanatare
4|meat|9936|10337|いわさき|이와사키|야키니쿠|히가시우메다|東梅田||||iwasaki
4|sushi|9944|10338|ふぐ乃介||해산물|히가시우메다|東梅田||||fugu 후구카이 fugukai
4|sushi|9951|10295|天すし||스시|히가시우메다|東梅田||||sushi 텐스시 tensushi
4|izakaya|9953|10338|満マル||이자카야|히가시우메다|東梅田||||maru 만마루 manmaru
5|izakaya|4622|12249|ひとひと|히토히토|이자카야|데라다초|寺田町||||hitohito
5|curry|4846|12387|KASUTEIRA TAIYAKI IKKI||음식점|데라다초|寺田町||||카스테이라 타이야키 잇키
5|ramen|4776|11459|麺屋|멘야|면 요리|텐노지|天王寺|07:00-21:30|||menya
5|sushi|5695|9960|まるよし|마루요시|스시|다이코쿠초|大国町|||d|maruyoshi
5|curry|5758|10061|hanakin||이탈리안|다이코쿠초|大国町||||하나킨
5|izakaya|5758|10056|上方||이자카야|다이코쿠초|大国町||||카미가타 kamigata
5|curry|5768|10557|LUU's BAO vegan bao speciality shop||음식점|에비스초|恵美須町||||바오 바오
1|curry|7043|10107|心斎橋肉劇場|니쿠 게키조우|양식|난바|なんば||||niku gekijou 신사이바시니쿠게키조우 shinsaibashinikugekijou shinsaibashinikugekijo
3|ramen|8284|11529|麺や 恵||면 요리|다니마치욘초메|谷町四丁目||||멘야메구미 menyamegumi
0|ramen|8036|9619|麺鶏 宮崎郷土料理 DOGYAN どぎゃん||면 요리|혼마치|本町||||dogyan dogyan 멘니와토리미야자키쿄도료리DOGYAN도갼 menniwatorimiyazakikyoudoryouridogyandogyan menniwatorimiyazakikyodoryoridogyandogyan
3|izakaya|8291|11529|居酒屋 大心||이자카야|다니마치욘초메|谷町四丁目||||이자카야다이코코로 izakayadaikokoro
3|curry|8298|11529|まるふ食堂|마루후식당|일식·식당|다니마치욘초메|谷町四丁目||||marufu 마루후쇼쿠도우 marufushokudou marufushokudo
0|izakaya|7899|9580|マルショウ酒店||이자카야|니시오하시|西大橋||||marushou 마루쇼사케텐 marushousaketen marushosaketen
0|izakaya|7910|9533|ルーツサカバ|루츠사카바|이자카야|니시오하시|西大橋||||rutsusakaba
3|izakaya|8287|11529|おでんとお酒 裕音||이자카야|다니마치욘초메|谷町四丁目||||odentoo 오덴토오사케히로시오토 odentoosakehiroshioto odentosakehiroshioto
0|cafe|7898|9580|Tibet Restaurant and Cafe gallery SNOW LION||카페·간식|니시오하시|西大橋||||레스토랑 카페
4|ramen|10014|9923|玉五郎||라멘|히가시우메다|東梅田|||d|타마고로우 tamagorou tamagoro
3|ramen|7818|11692|麺工房||면 요리|다니마치로쿠초메|谷町六丁目||||멘코보우 menkoubou menkobo
1|izakaya|6659|10202|新世界串カツいっとく 難波千日前店|신세카이쿠시카츠잇토쿠|쿠시카츠|난바|なんば||||katsuittoku 신세카이쿠시카츠잇토쿠난바센니치마에텐 shinsekaikushikatsuittokunanbasennichimaeten
2|izakaya|6514|10232|勝男 なんば南海通り応援団||이자카야|난바|難波||||nanba ri 카츠오난바난카이도오리오엔단 katsuonanbanankaidooriouendan katsuonanbanankaidorioendan
5|cafe|5701|10705|カフェ・ド・ココ|카페・도・코코|카페·간식|에비스초|恵美須町||||kafe do koko
4|izakaya|10573|9336|Craft Beer Base leaf||이자카야|오사카|大阪|11:00-23:00|||umekita 바세
0|asian|7379|10351|蜀味天下|쇼쿠미 텐카|중식|신사이바시|心斎橋||||shokumi tenka
1|sushi|6924|10062|Sakasushi||스시|난바|なんば|11:30-23:00|||사카스시
2|asian|6632|10481|Minh Anh||아시안|닛폰바시|近鉄日本橋
2|curry|6417|10410|Olympic||이탈리안|난바|難波
1|curry|6781|10093|K-story||음식점|난바|なんば|12:00-24:00||d
1|asian|6672|10192|Fantasy Food Garden||아시안|난바|なんば|12:00-24:00
4|asian|9898|10357|Ngon巻|논마키|아시안|히가시우메다|東梅田||||nonmaki Ngon마키 ngonmaki
4|izakaya|9884|10342|焼き鳥 ばもら|야키토리 바모라|야키토리|히가시우메다|東梅田||||ki bamora yakitoribamora
0|cafe|7511|8676|GREEN CAB||카페·간식|니시나가호리|西長堀
4|izakaya|9906|9960|大衆居酒屋第３ビルタイガー||이자카야|히가시우메다|東梅田||||3birutaiga 타이슈이자카야다이3비루타이가 taishuuizakayadai3birutaiga taishuizakayadai3birutaiga
4|ramen|9914|9952|ラーメンステーション大阪駅前第３ビル||라멘|히가시우메다|東梅田||||ramensuteshon 3biru 라멘스테숀오오사카에키마에다이3비루 ramensuteshonoosakaekimaedai3biru ramensuteshonosakaekimaedai3biru
4|meat|9907|9950|ぶどう亭||스테이크|히가시우메다|東梅田||||budou 부도테이 budoutei budotei
4|cafe|9897|9981|Holly's Cafe||카페·간식|히가시우메다|東梅田|||d|카페
4|cafe|9894|9983|フジオ珈琲|후지오커피|카페·간식|히가시우메다|東梅田|||d|fujio 후지오코히 fujiokohi
2|curry|6476|10440|kurogeWague||음식점|닛폰바시|近鉄日本橋||||쿠로게와구에
5|curry|4585|11209|グリル マルヨシ|구리루 마루요시|음식점|텐노지|天王寺||||grill maruyoshi guriru maruyoshi
4|ramen|10085|10171|麺哲|멘테츠|면 요리|히가시우메다|東梅田||||mentetsu 멘아키라 menakira
4|ramen|10529|9790|田毎そば||소바|우메다|大阪梅田||||soba 타고토소바 tagotosoba
5|curry|5857|10931|カラアゲヤ カミヤ|카라아게야 카미야|음식점|시텐노지마에|四天王寺前夕陽ヶ丘||||karaageya kamiya
4|curry|9947|10137|404 Not Found Osaka||음식점|히가시우메다|東梅田||||yonmaruyon nottofaundooosaka 오사카
5|izakaya|5545|9752|鳥貴族 大国町店|토리키조쿠|야키토리|다이코쿠초|大国町||||torikizoku map torikizoku 토리키조쿠타이코쿠마치텐 torikizokutaikokumachiten
5|cafe|5512|9730|Conner Coffee||카페·간식|다이코쿠초|大国町||||커피
5|ramen|5487|9758|山西刀削麺||면 요리|다이코쿠초|大国町||||산세이카타나케즈멘 sanseikatanakezumen
5|asian|5437|9805|餃子558|교자558|교자|다이코쿠초|大国町||||gyouza558 gyoza558
5|cafe|5228|9743|キジムナー|키지무나|카페·간식|신이마미야|新今宮||||kyodoweb sakura kijimuna
5|izakaya|5216|9743|エノキ屋酒店||이자카야|신이마미야|新今宮||||plaza rakuten enoki 에노키야사케텐 enokiyasaketen
0|izakaya|8429|10634|居酒屋まんまん|이자카야만만|이자카야|사카이스지혼마치|堺筋本町||||manman izakayamanman
4|asian|10023|10072|町中華パンダ厨房||중식|히가시우메다|東梅田||||panda 마치나카하나판다추보우 machinakahanapandachuubou machinakahanapandachubo
4|curry|10023|10067|天神 蛸八|텐진 타코하치|일식·식당|히가시우메다|東梅田||||tenjin takohachi
2|curry|6491|10454|あばらや|아바라야|일식·식당|닛폰바시|近鉄日本橋||||abaraya abaraya namba
5|cafe|4316|11314|友安製作所||카페·간식|아베노|阿倍野||||토모야스세이사쿠쇼 tomoyasuseisakusho
4|cafe|9881|10893|Bread, Espresso & Roastery||카페·간식|미나미모리마치|南森町
4|meat|10370|9100|キヨミズホール|키요미즈호루|야키니쿠|오사카|大阪||||kiyomizuhoru
4|curry|10583|9247|boo boo boo||일식·식당|나카쓰|中津||||보오 보오 보오
4|cafe|9694|9869|グリーンピース|구린피스|카페·간식|기타신치|北新地||||gurinpisu
3|ramen|8289|11692|やたがらす|야타가라스|면 요리|다니마치욘초메|谷町四丁目||||yatagarasu
3|asian|8268|11693|喜楽園||중식|다니마치욘초메|谷町四丁目||||키라쿠엔 kirakuen
3|cafe|8283|11592|トルファン|토루판|카페·간식|다니마치욘초메|谷町四丁目||||torufan
4|izakaya|10087|10050|かど升||이자카야|히가시우메다|東梅田||||kado 카도마스 kadomasu
4|izakaya|10687|9754|鳥貴族 梅田D.D.ハウス店|토리키조쿠|야키토리|우메다|大阪梅田||||torikizoku d d hausu 토리키조쿠메다D.D.하우스텐 torikizokuumedad d hausuten torikizokumedad d hausuten
4|izakaya|10715|9746|おくまん 梅田D.D.ハウス店|오쿠만|이자카야|우메다|大阪梅田||||okuman d d hausu 오쿠만우메다D.D.하우스텐 okumanumedad d hausuten
4|izakaya|10225|10063|楽蔵||이자카야|히가시우메다|東梅田||||라쿠조우 rakuzou rakuzo
4|cafe|10034|10013|サンシャイン|산샤인|카페·간식|히가시우메다|東梅田||||sanshain
4|izakaya|9971|10125|寅八商店||이자카야|히가시우메다|東梅田||||토라하치쇼텐 torahachishouten torahachishoten
4|izakaya|9970|10111|土佐清水ワールド||이자카야|히가시우메다|東梅田|||d|warudo 토사시미즈와루도 tosashimizuwarudo
4|cafe|10338|9916|チャンアン|찬안|카페·간식|우메다|梅田||||chanan
4|curry|10358|10015|甲賀流||음식점|우메다|梅田||||코가류우 kougaryuu kogaryu
4|curry|10359|10028|会津屋|아이즈야|음식점|우메다|梅田||||aizuya
4|curry|10365|10035|十八麦||음식점|우메다|梅田||||주하치무기 juuhachimugi juhachimugi
4|curry|10375|10016|道頓堀くくる|도톤보리쿠쿠루|음식점|우메다|梅田|||d|kukuru doutonborikukuru dotonborikukuru
1|cafe|6941|9924|Dart Coffee||카페·간식|난바|なんば|06:30-18:00|||커피
1|meat|6521|9872|焼肉 はぐれ雲|야키니쿠 하구레구모|야키니쿠|난바|なんば||||haguregumo nanba hagure 야키니쿠하구레쿠모 yakinikuhagurekumo
4|cafe|9974|9897|The Second Room Cafe / Vegan & Glutenfree Osaka||카페·간식|히가시우메다|東梅田|11:00-22:00|||veganandglutenfree osaka 카페 오사카
0|izakaya|7119|9749|Music & Sound ‪Live Bar BK||이자카야|요쓰바시|四ツ橋|18:00-28:00|||바
4|cafe|10712|10601|レインボー|레인보|카페·간식|나카자키초|中崎町||||rainbow reinbo
4|izakaya|10686|10599|厨 Shuhari||이자카야|나카자키초|中崎町||||쿠리야Shuhari kuriyashuhari
4|curry|10596|10054|Reny bagel||음식점|우메다|大阪梅田
4|curry|10433|10101|蛸之徹||음식점|우메다|大阪梅田||||타코노텟 takonote
4|izakaya|10253|10100|まぐろセンター|마구로센타|이자카야|히가시우메다|東梅田||||magurosenta
4|izakaya|10085|10017|十忠八九||이자카야|히가시우메다|東梅田||||주추하치큐우 juuchuuhachikyuu juchuhachikyu
4|izakaya|10676|9746|大衆酒場 はち 梅田DDハウス店||이자카야|우메다|大阪梅田||||hachi ddhausu 타이슈사카바하치우메다DD하우스텐 taishuusakabahachiumedaddhausuten taishusakabahachiumedaddhausuten
4|cafe|10521|10106|The Alley||카페·간식|우메다|大阪梅田
1|ramen|6509|10001|おらが蕎麦||소바|난바|なんば|||d|gourmet kineya oraga 오라가소바 oragasoba
2|asian|6919|10689|中華料理 刀郎餐厅||중식|닛폰바시|日本橋||||추카료리카타나로우 chuukaryourikatanarou chukaryorikatanaro
4|meat|10166|9418|北新地さつま|기타신치사츠마|야키니쿠|오사카|大阪||||satsuma 키타신치사츠마 kitashinchisatsuma
4|okonomi|10158|9424|道頓堀くくる|도톤보리쿠쿠루|타코야키|오사카|大阪|||d|kukuru doutonborikukuru dotonborikukuru
4|izakaya|10150|9429|HUB||이자카야|오사카|大阪|||d
4|izakaya|10142|9435|串かつ松葉||쿠시카츠|오사카|大阪|11:00-23:00|||katsu 쿠시카츠마츠바 kushikatsumatsuba
4|cafe|10094|9423|観音屋 KITTE大阪店||카페·간식|오사카|大阪||||kannonya 칸논야KITTE오오사카텐 kannonyakitteoosakaten kannonyakitteosakaten
0|meat|7526|10558|とんかつ和幸||돈카츠|나가호리바시|長堀橋|||d|tonkatsu 톤카츠카즈유키 tonkatsukazuyuki
2|cafe|6724|10801|Barista Map||카페·간식|닛폰바시|日本橋
4|cafe|10578|9306|KOKO HEAD CAFE||카페·간식|오사카|大阪||||코코 카페
4|okonomi|10188|9338|お好み焼き いまり|오코노미야키 이마리|오코노미·철판|오사카|大阪||||o mi ki imari okonomiyakiimari
4|ramen|10333|9805|釜たけうどん||우동|우메다|梅田|||d|takeudon 카마타케우돈 kamatakeudon
3|cafe|8279|12169|OSA Coffee Parks||카페·간식|다니마치욘초메|谷町四丁目||||오사 커피
4|izakaya|9789|9455|たか鳥||이자카야|니시우메다|西梅田|||d|taka 타카토리 takatori
0|cafe|6957|9759|OK Coffee||카페·간식|난바|大阪難波|11:00-20:00|||커피
4|cafe|9893|9340|The tea SUPPORTED BY MLESNA||카페·간식|니시우메다|西梅田||||테아
4|meat|10333|10465|結局たれ||야키니쿠|나카자키초|中崎町||||tare 켓쿄쿠타레 kekkyokutare
4|curry|10071|9443|ディップガーデンテラス KITTE大版店||음식점|니시우메다|西梅田||||dippugadenterasu kitte 딧푸가덴테라스KITTE다이반텐 dippugadenterasukittedaibanten
1|sushi|6613|9822|海鮮もんじゃ海老蔵|카이센 Monjya 에비조|해산물|난바|なんば||||kaisen monjya ebizo genjisoba monja 카이센몬자에비조우 kaisenmonjaebizou kaisenmonjaebizo
0|cafe|8229|9968|Tip Toe Cafe and Bar||카페·간식|혼마치|本町||||tiptoe honmachi 토에 카페 바
0|cafe|8264|9854|Party & Buffet Garden||카페·간식|혼마치|本町||||marriott
0|cafe|7667|10792|クノップ|쿠놋푸|카페·간식|나가호리바시|長堀橋||||kunoppu
4|izakaya|10710|9719|権之介||이자카야|우메다|大阪梅田||||켄노카이 kennokai
0|cafe|7415|9576|For You||카페·간식|요쓰바시|四ツ橋||||요우
0|curry|8234|9973|La Verandah||음식점|혼마치|本町
4|curry|9950|10175|常夜燈||일식·식당|히가시우메다|東梅田||||츠네요루 tsuneyoru
4|meat|9951|10269|はなわ|하나와|야키니쿠|히가시우메다|東梅田||||hanawa
4|curry|10087|10136|Classico||이탈리안|히가시우메다|東梅田
4|curry|10086|10142|一国一城||일식·식당|히가시우메다|東梅田||||잇코쿠이치조우 ikkokuichijou ikkokuichijo
4|curry|10088|10144|串あれ||일식·식당|히가시우메다|東梅田||||are 쿠시아레 kushiare
4|meat|10090|10131|どうらく|도라쿠|야키니쿠|히가시우메다|東梅田||||douraku doraku
4|izakaya|10076|10122|旬彩家 山治||이자카야|히가시우메다|東梅田||||슌이로도리카야마지 shunirodorikayamaji
4|izakaya|10087|10027|名代なかの食鶏||이자카야|히가시우메다|東梅田||||nakano 나다이나카노쇼쿠니와토리 nadainakanoshokuniwatori
4|meat|10368|10264|焼肉 タンとハラミ|야키니쿠 탄토하라미|야키니쿠|히가시우메다|東梅田||||tantoharami yakinikutantoharami
4|meat|9612|9537|クラフトバーガー 堂島|Craft 버거 도지마|버거|와타나베바시|渡辺橋|11:00-22:30|||craft burger dojima craftburger kurafutobaga 쿠라후토바가도지마 kurafutobagadoujima kurafutobagadojima
3|izakaya|8224|12195|Beer & Play Station ちるちる|Beer & Play Station 치루치루|이자카야|다니마치욘초메|谷町四丁目||||beer play station chiruchiru
3|meat|8211|12191|Craft Burger Co.||버거|다니마치욘초메|谷町四丁目|||d|버거
3|cafe|8206|12197|Micasadeco the Park||카페·간식|다니마치욘초메|谷町四丁目
3|curry|8192|12190|Parfait de Merrily||음식점|다니마치욘초메|谷町四丁目
4|ramen|9899|10141|Hyoutei Soba||소바|히가시우메다|東梅田|11:00-23:00|||효테이 소바
1|izakaya|6806|10445|Music Bar DIG||이자카야|닛폰바시|近鉄日本橋||||바
1|asian|7348|10706|本宮的茶 大阪｜タピオカミルクティー専門店｜BEN GONG’S TEA Osaka｜Boba & Chinese Style Tea｜ベンゴンズティー 大阪||중식|나가호리바시|長堀橋|11:00-22:30|||bengongstea osaka app tapiokamirukuti ben gong s tea osaka boba chinese style tea bengonzuti 혼구테키차오오사카 타피오카미루쿠티센몬텐 BENGONG’STEAOsaka Boba&ChineseStyleTea 벤곤즈티오오사카 honguutekichaoosaka tapiokamirukutisenmonten bengong steaosaka boba chinesestyletea bengonzutioosaka hongutekichaosaka tapiokamirukutisenmonten bengong steaosaka boba chinesestyletea bengonzutiosaka
1|curry|6859|9968|ゆめ八難波店|유메 하치 Namba|음식점|난바|なんば||||yume hachi namba yume 유메하치난바텐 yumehachinanbaten
1|meat|6793|10207|とりすけ|토리스케|야키니쿠|난바|なんば||||torisuke
1|meat|6609|9934|ステーキ&カツレツ Nanba 4029|스테키&카츠레츠 Nanba 4029|스테이크|난바|なんば||||steak & cutlets nanba 4029 suteki katsuretsu nanba 4029
2|asian|6098|10775|Oishi Việt Food||아시안|난바|難波|11:00-21:00|||오이시
5|cafe|5702|10585|茶庭 仁 Chatei Jin||카페·간식|에비스초|恵美須町||||차테이히토시ChateiJin chateihitoshichateijin
4|ramen|10538|9790|Soba to Tempura Ishiraku MARK IS Minatomirai||소바|우메다|大阪梅田||||mec markis 소바 이시라쿠 미나토미라이
4|curry|10450|9475|手打ちそば 石月|테우치 소바 이시즈키 Grand Front 오사카|일식·식당|오사카|大阪||||teuchi soba ishizuki grand front osaka chisoba 테우치소바이시츠키 teuchisobaishitsuki
4|cafe|10956|9735|PIAS Gallery Art Cafe||카페·간식|나카쓰|中津||||카페
4|ramen|10062|9476|Ishi-usubiki Nihachi Soba Sobashiki LUCUA Osaka||소바|니시우메다|西梅田||||이시 우스비키 니하치 소바 소바시키 오사카
0|curry|7258|9930|Pizza TOKIO STUDIAM||이탈리안|신사이바시|心斎橋|11:30-23:00|||피자 토키오
4|izakaya|9524|9369|贔屓屋||이자카야|와타나베바시|渡辺橋|||d|히이키야 hiikiya
4|curry|10217|9534|からふね屋カレー店|카라후네야카레점|카레|오사카|大阪||||karafune kare 카라후네야카레텐 karafuneyakareten
4|izakaya|10255|9201|Timeout||이자카야|오사카|大阪
4|curry|10189|9482|北極星|홋쿄쿠세이|음식점|오사카|大阪||||hokkyokusei
4|asian|10403|10464|チカチキン|치카치킨|한식|나카자키초|中崎町||||chikachikin
5|izakaya|5200|10602|串かつ じゃんじゃん|쿠시카츠 잔잔|쿠시카츠|도부쓰엔마에|動物園前||||katsu janjan kushikatsujanjan
2|cafe|6356|10700|らてめいと|라테메이토|카페·간식|닛폰바시|日本橋||||ratemeito
5|izakaya|5656|9811|貴鶏屋||이자카야|다이코쿠초|大国町||||키니와토리야 kiniwatoriya
5|cafe|5661|9814|LR GRAND BLEU||카페·간식|다이코쿠초|大国町
5|sushi|5638|9811|元祖343鮨|간소343스시|스시|다이코쿠초|大国町||||ganso343sushi
0|asian|7767|10158|白鳳||중식|신사이바시|心斎橋||||하쿠호우 hakuhou hakuho
5|ramen|5043|10626|うどんそば松屋||우동|도부쓰엔마에|動物園前||||udonsoba 우돈소바마츠야 udonsobamatsuya
1|curry|7184|10716|Bhatti||음식점|나가호리바시|長堀橋
5|asian|5407|10675|Third Eye Indian & Nepalese Restaurant & Spice Mart||아시안|에비스초|恵美須町|11:00-24:00|||인지안 레스토랑
4|meat|10013|9601|CENTRUM||야키니쿠|니시우메다|西梅田|11:30-14:00,17:30-21:00|||sentoramu hiltonjapan
4|cafe|9976|9601|MYPLACE Cafe & Bar||카페·간식|니시우메다|西梅田||||maipureisu kafeandoba hiltonjapan 카페 바
4|izakaya|9886|10425|大安||이자카야|히가시우메다|東梅田||||타이안 taian
4|ramen|9863|10177|つぼや|츠보야|면 요리|히가시우메다|東梅田|||d|tsuboya
4|curry|10358|10268|サーモンLabo|사몬Labo|음식점|히가시우메다|東梅田||||samonlabo
4|sushi|10349|9961|すし金||스시|우메다|梅田||||sushi 스시킨 sushikin
4|cafe|9924|9815|Antico Caffè||카페·간식|기타신치|北新地
4|ramen|9890|9819|つけ麺 紋次郎||라멘|기타신치|北新地||||tsuke 츠케멘몬지로우 tsukemenmonjirou tsukemenmonjiro
4|izakaya|9899|10471|maggy||이자카야|히가시우메다|東梅田
4|izakaya|9886|10405|のぐち|노구치|이자카야|히가시우메다|東梅田||||sasaya company noguchi
4|asian|9898|10397|タイヤタイ|타이야타이|아시안|히가시우메다|東梅田||||taiyatai
0|curry|7918|9037|Pizzeria Taniguchi||음식점|아와자|阿波座||||핏제리아 타니구치
4|ramen|10466|10269|ラーメン大戦争||라멘|나카자키초|中崎町||||ramen 라멘다이센소우 ramendaisensou ramendaisenso
4|ramen|9855|9768|至極の麺 華||면 요리|기타신치|北新地||||시고쿠노멘하나 shigokunomenhana
4|asian|9855|9779|北京飯店||중식|기타신치|北新地|||d|페킨한텐 pekinhanten
1|cafe|6594|10123|レコード喫茶 グラフィティ|레코도킷사 구라피티|카페·간식|난바|なんば||||rekodo gurafiti rekodokissagurafiti
1|curry|6578|10122|京都力山||일식·식당|난바|なんば||||쿄토치카라야마 kyoutochikarayama kyotochikarayama
1|curry|6577|10128|みずき|미즈키|일식·식당|난바|なんば||||mizuki
1|curry|6577|10131|のどか|노도카|일식·식당|난바|なんば||||nodoka
1|cafe|6588|10106|mog||카페·간식|난바|なんば
2|sushi|6347|10272|大興寿司||스시|난바|難波||||다이쿄스시 daikyousushi daikyosushi
2|meat|6355|10267|焼肉ここから|야키니쿠코코카라|야키니쿠|난바|難波||||kokokara yakinikukokokara
2|ramen|6398|10273|はなまるうどん 難波なんさん通り店|하나마루돈|우동|난바|難波|10:00-23:00|||hanamarudon hanamaru udon hanamaruudon nansan ri 하나마루돈난바난산도오리텐 hanamaruudonnanbanansandooriten hanamarudonnanbanansandoriten
1|izakaya|6590|10082|矗々家||이자카야|난바|なんば||||노부々이에 nobu ie
1|sushi|6793|10450|寿司と天ぷら明||스시|닛폰바시|近鉄日本橋||||to pura 스시토텐푸라아키라 sushitotenpuraakira
0|cafe|8051|10139|珈琲館 亜羅毘加（アラビカ）||카페·간식|혼마치|本町||||arabika 코히칸아라카(아라비카) kohikanaraka arabika
2|izakaya|6953|11187|焼鳥 祐||야키토리|다니마치큐초메|谷町九丁目||||야키토리유우 yakitoriyuu yakitoriyu
4|cafe|10517|9335|LOHE||카페·간식|오사카|大阪
0|curry|6926|9838|Casablanca Namba Riverside||음식점|난바|大阪難波|11:00-24:00
1|curry|7510|10849|さち福や||음식점|나가호리바시|長堀橋|||d|fujiofood sachi ya 사치후쿠야 sachifukuya
0|curry|8072|9660|Pasta+||이탈리안|혼마치|本町
1|ramen|6933|10294|ラー麺ずんどう屋 宗右衛門町||면 요리|닛폰바시|近鉄日本橋||||zundouya ra zundou 라멘즌도야소에몬마치 ramenzundouyasouemonmachi ramenzundoyasoemonmachi
1|meat|6934|10300|肉八||야키니쿠|닛폰바시|近鉄日本橋||||니쿠하치 nikuhachi
1|curry|6933|10320|一味禅||음식점|닛폰바시|近鉄日本橋|||d|ichimizen 히토아지젠 hitoajizen
1|meat|6886|10415|神戸牛和ノ宮 道頓堀本店||야키니쿠|닛폰바시|近鉄日本橋||||koubegyuu 코베규카즈노미야도톤보리혼텐 koubegyuukazunomiyadoutonborihonten kobegyukazunomiyadotonborihonten
1|izakaya|6398|9885|まさちゃん|마사찬|이자카야|난바|難波||||masachan
4|curry|10509|9068|オカシパワーバイバウンドハウス|오카시파와바이바운도하우스|음식점|오사카|大阪||||okashi power by pound house okashipawabaibaundohausu
0|curry|7967|9345|IN and OUT||음식점|혼마치|本町
0|izakaya|7966|9341|たわら家||이자카야|혼마치|本町||||tawara 타와라카 tawaraka
0|ramen|7976|9341|蕎喜||소바|혼마치|本町||||소바키 sobaki
0|ramen|8031|9338|麺飯天国||면 요리|혼마치|本町||||멘메시텐고쿠 menmeshitengoku
0|ramen|8040|9338|いろは|이로하|우동|혼마치|本町|||d|kokoroikiudoniroha iroha
0|sushi|8043|9337|やねん寿司|야넨스시|스시|혼마치|本町||||yamaki osaka yanen yanensushi
0|cafe|8061|9336|CABIN||카페·간식|혼마치|本町
0|curry|7611|9364|Fielder's Choice the Bullpen||음식점|니시오하시|西大橋
0|izakaya|7616|9363|喜心|키고코로|야키토리|니시오하시|西大橋||||kigokoro 키신 kishin
0|ramen|7785|9354|鶏白湯・芳醇醤油らーめん||라멘|니시오하시|西大橋||||ramen 니와토리사유・호준쇼유라멘 niwatorisayu houjunshouyuramen niwatorisayu hojunshoyuramen
0|curry|7788|9358|まごころ料理 鷲見||일식·식당|니시오하시|西大橋||||sumi magokoro magokoro 마고코로료리스미 magokororyourisumi magokororyorisumi
0|ramen|7788|9353|うどん山斗||우동|니시오하시|西大橋||||udon 우돈야마토 udonyamato
0|asian|7871|9349|シダラタ|시다라타|아시안|니시오하시|西大橋|||d|siddartha c950819 shidarata
2|ramen|6207|10069|Kinmugi||라멘|난바|難波||||킨무기
0|sushi|7157|10006|Kaiten Sushi Ginza Onodera||스시|신사이바시|心斎橋||||카이텐 스시 긴자 오노데라
1|okonomi|6810|10098|Namba Okonomiyaki Ajinoya Honten||오코노미·철판|난바|なんば||||오코노미야키 아지노야 혼텐
4|cafe|10875|10473|MARK COFFEE ROASTERS||카페·간식|나카자키초|中崎町|11:00-18:00|||커피
3|sushi|8316|10955|本町ぼんてん|혼마치본텐|해산물|사카이스지혼마치|堺筋本町|17:00-24:00|||bonten honmachibonten
4|cafe|9913|9915|スパニョラ|스파뇨라|카페·간식|히가시우메다|東梅田||||supanyora
4|curry|9850|9837|いわむら|이와무라|프렌치|기타신치|北新地||||iwamura
4|cafe|10748|9863|Patisserie à la campagne||카페·간식|우메다|大阪梅田||||파칫세리에
0|curry|7080|9750|El Taco Del Mar||양식|요쓰바시|四ツ橋
0|cafe|7132|9762|Bontemps||카페·간식|요쓰바시|四ツ橋
0|curry|7600|10152|せいらく|세이라쿠|음식점|신사이바시|心斎橋||||seiraku
0|cafe|7587|10182|Period||카페·간식|신사이바시|心斎橋
0|meat|7583|10274|肉匠 牛虎||야키니쿠|신사이바시|心斎橋||||shinsaibashi gyuko 니쿠타쿠미규토라 nikutakumigyuutora nikutakumigyutora
0|sushi|7590|10452|刀寿司||스시|나가호리바시|長堀橋||||katanasushi love 카타나스시
2|asian|6479|10407|オオサカチャオメン 難波千日前店|오오사카차오멘 난바센니치마에점|중식|난바|難波||||oosakachaomen 오오사카차오멘난바센니치마에텐 oosakachaomennanbasennichimaeten osakachaomennanbasennichimaeten
0|izakaya|7124|9776|146 State||이자카야|요쓰바시|四ツ橋
5|izakaya|5030|10632|串かつおうじ|쿠시카츠오지|쿠시카츠|도부쓰엔마에|動物園前|||d|takoyakioji katsuouji kushikatsuouji kushikatsuoji
0|cafe|7244|9886|Basement Coffee & Sandwiches||카페·간식|요쓰바시|四ツ橋||||커피
4|cafe|10652|10787|main Night&Day||카페·간식|나카자키초|中崎町|11:30-18:00|||마인
0|sushi|8286|10599|Otarueiroku Sushi||스시|사카이스지혼마치|堺筋本町||||오타루에이로쿠 스시
2|asian|6326|10333|王氏麻麻辣辣烫||중식|난바|難波|12:30-23:30|||wang's spicy hot pot 오시아사아사 oushiasaasa oshiasaasa
1|okonomi|7105|10195|大分からあげと鉄板焼 勝男||오코노미·철판|신사이바시|心斎橋||||karaageto 오오이타카라아게토텟판야키카츠오 ooitakaraagetoteppanyakikatsuo oitakaraagetoteppanyakikatsuo
1|sushi|7048|10334|創作料理 鮨 たかひろ|창작요리 스시 타카히로|스시|닛폰바시|近鉄日本橋||||sousakuryouri-sushi takahiro takahiro 소사쿠료리스시타카히로 sosakuryorisushitakahiro
5|curry|5416|10386|Kita Liquid Port||음식점|에비스초|恵美須町||||키타
4|cafe|10237|9166|Café Kitsuné Osaka||카페·간식|오사카|大阪|10:00-21:00|||오사카
4|ramen|9902|9338|そじ坊||면 요리|니시우메다|西梅田||||soji 소지보우 sojibou sojibo
4|curry|9900|9328|牛たん焼き仙台辺見||일식·식당|니시우메다|西梅田|||d|tan ki 우시탄야키센다이헨미 ushitanyakisendaihenmi
0|izakaya|8268|10261|昭和酒場 白鳥||이자카야|혼마치|本町||||쇼와사카바시라토리 shouwasakabashiratori showasakabashiratori
4|izakaya|9847|10680|地鶏屋 逢喜|아키|이자카야|미나미모리마치|南森町||||aki 치니와토리야키 chiniwatoriyaki
4|curry|10710|10194|うおまつ|우오마츠|음식점|나카자키초|中崎町||||uomatsu
4|curry|10712|10464|濱鮓||음식점|나카자키초|中崎町||||하마스시 hamasushi
4|cafe|10815|10380|Pulse||카페·간식|나카자키초|中崎町
4|cafe|10708|10170|MOON+CAFE||카페·간식|우메다|大阪梅田
2|curry|6841|11353|すきやきしゃぶしゃぶ大牧場||음식점|다니마치큐초메|谷町九丁目||||sukiyakishabushabu 스키야키샤부샤부다이보쿠조우 sukiyakishabushabudaibokujou sukiyakishabushabudaibokujo
3|cafe|8664|11495|WILLOW COFFEE STAND||카페·간식|덴마바시|天満橋||||커피
4|curry|10474|10232|かつ丼吉兵衛||일식·식당|우메다|大阪梅田||||katsu 카츠돈부리키치베에 katsudonburikichibee
4|izakaya|9867|9742|ボクのスタンド|보쿠노스탄도|이자카야|기타신치|北新地||||bokunosutando
3|ramen|8660|11698|縁||소바|덴마바시|天満橋|||d
3|curry|8660|11693|天幕||음식점|덴마바시|天満橋||||tent 텐마쿠 tenmaku
0|curry|7791|10004|Oh.lala||프렌치|신사이바시|心斎橋
0|curry|8060|10493|八百屋とごはん むかい||일식·식당|사카이스지혼마치|堺筋本町|08:00-23:00|||togohan mukai 야오야토고한무카이 yaoyatogohanmukai
0|meat|8121|10260|NewBang Burger||버거|혼마치|本町||||버거
4|cafe|10720|9743|Alice in Fantasy Land||카페·간식|우메다|大阪梅田
0|izakaya|7481|10195|車||이자카야|신사이바시|心斎橋||||쿠루마 kuruma
5|ramen|4923|10606|今里焼きそば||면 요리|도부쓰엔마에|動物園前||||kisoba 이마사토야키소바 imasatoyakisoba
5|izakaya|5095|10702|昭和酒屋||이자카야|도부쓰엔마에|動物園前||||쇼와사카야 shouwasakaya showasakaya
5|izakaya|5093|10694|味の大砲||이자카야|도부쓰엔마에|動物園前||||아지노타이호우 ajinotaihou ajinotaiho
5|curry|4965|10656|Ai Bánh Mì||음식점|도부쓰엔마에|動物園前
5|curry|4993|10666|ひとあじ|히토아지|음식점|도부쓰엔마에|動物園前||||hitoaji
5|asian|5164|10332|Mary Spice||아시안|신이마미야|新今宮
5|cafe|5003|11071|ENFUSE||카페·간식|텐노지|天王寺||||엔후세
5|sushi|5129|10239|阿斗||스시|신이마미야|新今宮||||오모네토 omoneto
5|izakaya|5122|10574|だるま商店||이자카야|도부쓰엔마에|動物園前||||daruma 다루마쇼텐 darumashouten darumashoten
5|curry|5094|10562|太陽軒||음식점|도부쓰엔마에|動物園前||||타이요노키 taiyounoki taiyonoki
5|curry|5120|10507|大坪商店||음식점|신이마미야|新今宮駅前||||오오츠보쇼텐 ootsuboshouten otsuboshoten
0|curry|7741|9804|WCB DARK LAB (West Coast Brewing)||양식|신사이바시|心斎橋
4|curry|9957|10659|Menya Char Siu Dream (Jinrui Mina Menrui)||음식점|미나미모리마치|南森町||||메냐 시우 미나
1|curry|7217|10317|Taiyo||음식점|신사이바시|心斎橋||||타이요
5|curry|5454|10416|Andryu||음식점|에비스초|恵美須町
2|asian|5971|9909|タージマハルエベレスト 難波中店||아시안|다이코쿠초|大国町||||taj mahal everest nambanaka tajimaharueberesuto 타지마하루에베레스토난바나카텐 tajimaharueberesutonanbanakaten
2|ramen|5976|9824|周記蘭州牛肉面||면 요리|다이코쿠초|大国町||||치카노리아라라기슈규니쿠멘 chikanoriararagishuugyuunikumen chikanoriararagishugyunikumen
4|ramen|10379|10453|めん屋こがね|멘야코가네|라멘|나카자키초|中崎町|11:30-16:00|||men kogane menyakogane
0|meat|7239|10118|燒肉麓の宫|야키니쿠 로쿠노미야|야키니쿠|신사이바시|心斎橋||||yakiniku rokunomiya 니쿠후모토노 nikufumotono
0|cafe|8016|10158|KAMAKURA||카페·간식|혼마치|本町||||카마쿠라
0|ramen|8067|10138|はなまるうどん|하나마루돈|우동|혼마치|本町|||d|hanamaruudon hanamarudon
0|curry|8246|10161|花まる亭||음식점|혼마치|本町||||maru 하나마루친 hanamaruchin
0|izakaya|8255|10146|肉屋の肉バル||이자카야|혼마치|本町||||no baru 니쿠야노니쿠바루 nikuyanonikubaru
0|ramen|8261|10162|ラーメン町田商店||라멘|혼마치|本町||||ramen 라멘마치다쇼텐 ramenmachidashouten ramenmachidashoten
0|curry|8259|10145|杉玉||음식점|혼마치|本町|||d|스기타마 sugitama
0|curry|8265|10145|和牛と豚||음식점|혼마치|本町||||와규토부타 wagyuutobuta wagyutobuta
0|asian|8286|10145|rho||아시안|혼마치|本町
0|ramen|8284|10167|KO-SOBAN||소바|혼마치|本町||||소반
0|ramen|7934|10137|きりん寺||라멘|혼마치|本町||||kirin 키린테라 kirintera
2|sushi|6632|10741|Kuromon sushi||스시|닛폰바시|日本橋||||쿠로몬 스시
0|ramen|7117|9783|つけ麺 雀 アメ村本店|츠케멘 스즈메|라멘|요쓰바시|四ツ橋||||tsukemen suzume tsuke ame 츠케멘스즈메아메무라혼텐 tsukemensuzumeamemurahonten
1|meat|7104|10204|神戸ビーフwagyuハウス 和牛王国 心斎橋 焼肉|와규 Kingdom|야키니쿠|신사이바시|心斎橋||||wagyu kingdom bifuwagyuhausu 코베비후wagyu하우스와규오코쿠신사이바시야키니쿠 koubebifuwagyuhausuwagyuuoukokushinsaibashiyakiniku kobebifuwagyuhausuwagyuokokushinsaibashiyakiniku
4|curry|10033|9624|四季自然喰処 たちばな ヒルトンプラザイースト店||일식·식당|니시우메다|西梅田||||tachibana hirutonpurazaisuto 시키시젠쇼타치바나히루톤푸라자이스토텐 shikishizenshotachibanahirutonpurazaisutoten
1|ramen|6515|9824|うどん・そば 丸一屋||우동|난바|なんば||||udon soba 우돈・소바마루이치야 udon sobamaruichiya
1|curry|6506|9824|蛸焼とおでん 友の||음식점|난바|なんば||||tooden no 타코쇼토오덴토모노 takoshoutoodentomono takoshotodentomono
2|curry|5962|9738|志|신|일식·식당|다이코쿠초|大国町||||sin 코코로자시 kokorozashi
4|sushi|10321|10203|ニューすしセンター 堂山店|뉴스시센타|스시|히가시우메다|東梅田||||nyusushisenta 뉴스시센타도야마텐 nyusushisentadouyamaten nyusushisentadoyamaten
1|izakaya|6383|9826|まるや精肉店||이자카야|난바|なんば||||maruya 마루야세이니쿠텐 maruyaseinikuten
1|izakaya|6391|9827|炭火焼き 煙||이자카야|난바|なんば||||스미비야키케무리 sumibiyakikemuri
2|asian|5995|9808|餃子の王将|교자노 오쇼|교자|다이코쿠초|大国町|||d|gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
2|izakaya|5981|9805|からから苑||이자카야|다이코쿠초|大国町||||karakara 카라카라엔 karakaraen
1|asian|6223|9724|ナジミキンパ|나지미킨파|한식|난바|難波||||najimikinpa
1|ramen|6205|9713|好屋麺||면 요리|난바|難波||||코야멘 kouyamen koyamen
1|ramen|6207|9708|にーぼ|니보|라멘|난바|難波||||nibo
1|izakaya|6199|9712|まいまい|마이마이|이자카야|난바|難波||||maimai
1|izakaya|6165|9703|山勇||이자카야|난바|難波||||야마이사무 yamaisamu
1|curry|6104|9596|Junction namba||음식점|다이코쿠초|大国町
1|cafe|6111|9624|AUN COFFEE||카페·간식|다이코쿠초|大国町||||아운 커피
2|izakaya|5911|9806|串かつ 元かつ||쿠시카츠|다이코쿠초|大国町||||katsu katsu 쿠시카츠모토카츠 kushikatsumotokatsu
2|curry|6416|10332|ネクストシカク|네쿠스토시카쿠|음식점|난바|難波||||next shikaku nekusutoshikaku
1|sushi|6743|10323|Salmon Kat Namba||해산물|닛폰바시|近鉄日本橋
0|cafe|7374|9979|belle-ville||카페·간식|신사이바시|心斎橋|07:30-20:50
0|curry|7389|10001|美々卯||일식·식당|신사이바시|心斎橋|||d|요시々우 yoshi u
0|curry|7406|9999|心斎橋 禅園||일식·식당|신사이바시|心斎橋||||신사이바시젠엔 shinsaibashizenen
0|curry|7388|9977|博多 華味鳥||일식·식당|신사이바시|心斎橋||||하카타하나미토리 hakatahanamitori
0|curry|7399|9978|本串家物語||일식·식당|신사이바시|心斎橋||||혼쿠시카모노가타리 honkushikamonogatari
0|okonomi|7409|9972|ぷれじでんと千房|푸레지덴토치보|오코노미·철판|신사이바시|心斎橋|||d|purejidento 푸레지덴토센보우 purejidentosenbou purejidentosenbo
0|izakaya|7409|9960|すみ吉||이자카야|신사이바시|心斎橋||||sumi 스미키치 sumikichi
0|curry|7391|9958|きんのぶた|킨노부타|일식·식당|신사이바시|心斎橋||||kinnobuta
0|meat|7372|9958|但馬屋||야키니쿠|신사이바시|心斎橋|||d|타다시우마야 tadashiumaya
2|cafe|6383|10351|HAVA A GOOD DAY COFFEE||카페·간식|난바|難波||||커피
4|izakaya|10741|9765|佐勘||이자카야|우메다|大阪梅田||||사칸 sakan
0|cafe|7719|9206|OSARU COFFEE tumugi||카페·간식|니시오하시|西大橋||||오사루 커피 츠무기
1|sushi|6676|10348|Sushiro Namba Amza store スシロー 難波アムザ店|Sushiro Namba Amza store 스시로 난바아무자점|스시|닛폰바시|近鉄日本橋||||sushiro namba amza store sushiro amuza SushiroNambaAmzastore스시로난바아무자텐 sushironambaamzastoresushironanbaamuzaten
3|asian|8442|10923|SAGAR||아시안|사카이스지혼마치|堺筋本町
4|meat|9803|9792|STEAK RON||스테이크|기타신치|北新地||||론
4|asian|10379|10480|食膳軒||중식|나카자키초|中崎町||||쇼쿠젠노키 shokuzennoki
4|izakaya|10532|9537|ギョーザの勝男||이자카야|우메다|大阪梅田||||gyozano 교자노카츠오 gyozanokatsuo
4|izakaya|10545|9543|はなれ|하나레|이자카야|우메다|大阪梅田||||hanare
4|izakaya|10541|9544|四季彩||이자카야|우메다|大阪梅田||||시키아야 shikiaya
4|izakaya|10544|9555|藁蔵||이자카야|우메다|大阪梅田|17:00-24:00|||와라조우 warazou warazo
4|meat|10541|9532|焼肉左近||야키니쿠|우메다|大阪梅田|11:00-23:00|||야키니쿠사콘 yakinikusakon
4|curry|10381|10059|こなれ梅田店|코나레우메다점|음식점|우메다|大阪梅田||||konare 코나레우메다텐 konareumedaten
4|izakaya|9732|9820|播鳥 北新地本店||이자카야|기타신치|北新地||||토리키타신치혼텐 torikitashinchihonten
4|izakaya|9797|9575|PREMIUM 播鳥||이자카야|기타신치|北新地||||PREMIUM토리 premiumtori
4|cafe|9233|10157|猿田彦珈琲||카페·간식|요도야바시|淀屋橋||||사루타비코코히 sarutabikokohi
4|cafe|10864|10427|Yatt||카페·간식|나카자키초|中崎町
1|curry|6594|9666|洋食堂 ホソカワ|요쇼쿠도 호소카와|양식|난바|なんば|18:00-29:00|||yoshokudo hosokawa hosokawa youshokudouhosokawa
5|izakaya|4598|11170|天王寺 焼鳥 祐||야키토리|텐노지|天王寺||||텐노지야키토리유우 tennoujiyakitoriyuu tennojiyakitoriyu
0|cafe|7369|10302|Shinsaibashi Mocha Cat Cafe||카페·간식|신사이바시|心斎橋||||신사이바시 모차 카페
4|meat|9907|9872|まきの|마키노|야키니쿠|기타신치|北新地||||makino
4|asian|9903|9880|金の華||중식|기타신치|北新地||||킨노하나 kinnohana
4|ramen|9873|9841|らーめん やまちゃん|라멘 야마찬|라멘|기타신치|北新地|||d|ramen yamachan
5|cafe|5175|10609|Fruits Candy Shop||카페·간식|도부쓰엔마에|動物園前
5|meat|5278|10524|ホルモンうどん権兵衛|호루몬 우동 곤베이|야키니쿠|에비스초|恵美須町||||horumon udon gombe horumon udon gonbei horumonudongonbei horumonudon 호루몬우돈곤베에 horumonudongonbee
5|izakaya|4738|10509|よかばい|요카바이|이자카야|도부쓰엔마에|動物園前||||yokabai
5|izakaya|4800|10524|能登屋||이자카야|도부쓰엔마에|動物園前||||노토야 notoya
1|curry|6618|9734|Naji hatsu||음식점|난바|なんば|11:00-24:00|||나지 하츠
2|curry|6422|10398|Saporo||음식점|난바|難波||||사포로
1|ramen|6229|9560|Halal Ramen Honolu||라멘|JR난바|JR難波|11:30-14:30,17:00-21:30|||라멘
2|ramen|6740|10590|Chicken One Noodles||면 요리|닛폰바시|日本橋||||오네
4|izakaya|10025|10107|七つ家||이자카야|히가시우메다|東梅田||||나나츠카 nanatsuka
4|izakaya|10200|9355|夕霧そば瓢亭 バルチカ03店||이자카야|오사카|大阪||||hyoutei soba soba baruchika03 유키리소바히사고테이바루치카03텐 yuukirisobahisagoteibaruchika03ten yukirisobahisagoteibaruchika03ten
0|cafe|8090|10360|NOTEQUAL COFFEE||카페·간식|사카이스지혼마치|堺筋本町||||커피
5|cafe|4614|11338|英國屋||카페·간식|텐노지|天王寺|||d|에이쿠니야 eikuniya
4|izakaya|10180|10051|焼鳥 裕 一番弟子||야키토리|히가시우메다|東梅田||||야키토리히로시이치반데시 yakitorihiroshiichibandeshi
4|izakaya|10179|10051|雲隠れ||이자카야|히가시우메다|東梅田||||쿠모가쿠레 kumogakure
4|izakaya|10179|10049|まつ井||이자카야|히가시우메다|東梅田||||matsu 마츠이 matsui
4|izakaya|10181|10048|串カツ専門店 縁日||쿠시카츠|히가시우메다|東梅田||||katsu 쿠시카츠센몬텐엔니치 kushikatsusenmontenennichi
4|meat|10183|10049|焼肉忍鬨||야키니쿠|히가시우메다|東梅田||||야키니쿠닌카치도키 yakinikuninkachidoki
4|izakaya|10095|10018|匠||이자카야|히가시우메다|東梅田|||d|타쿠미 takumi
4|izakaya|10096|10013|FUJI||이자카야|히가시우메다|東梅田||||후지
4|curry|10104|10019|笠松||음식점|히가시우메다|東梅田||||카사마츠 kasamatsu
4|meat|10104|10022|飛鳥座||야키니쿠|히가시우메다|東梅田||||아스카자 asukaza
4|izakaya|10097|10023|誉||이자카야|히가시우메다|東梅田||||호마레 homare
4|izakaya|10097|10027|なかの食鶏||이자카야|히가시우메다|東梅田||||nakano 나카노쇼쿠니와토리 nakanoshokuniwatori
4|izakaya|10104|10028|アレグロペッシェ|아레구로펫셰|이자카야|히가시우메다|東梅田||||areguropesshe
4|meat|10144|10006|ヤキニク キナシ|야키니쿠 키나시|야키니쿠|히가시우메다|東梅田||||yakiniku kinashi
4|asian|10144|10008|HUONG SEN||아시안|히가시우메다|東梅田||||센
4|curry|10089|10016|雅||일식·식당|히가시우메다|東梅田||||미야비 miyabi
4|curry|10124|10036|ニューミュンヘン|뉴뮨헨|음식점|히가시우메다|東梅田|||d|nyumyunhen
2|curry|6225|10271|有機茶寮bySOLVIVA なんば||일식·식당|난바|難波|10:00-22:00|||bysolviva nanba 유키사료bySOLVIVA난바 yuukisaryoubysolvivananba yukisaryobysolvivananba
2|curry|6250|10493|スパゲティのパンチョ|스파게티노판초|음식점|난바|難波||||supagetinopancho
5|ramen|4917|10178|天龍ラーメン||라멘|신이마미야|新今宮||||ramen 텐류라멘 tenryuuramen tenryuramen
5|izakaya|4973|9950|明光||이자카야|신이마미야|新今宮||||메이코우 meikou meiko
5|curry|4939|10269|てこや|테코야|음식점|신이마미야|新今宮駅前||||tekoya
5|curry|5060|10034|新今宮 屋台村ステーション||음식점|신이마미야|新今宮||||suteshon 신이마미야야타이무라스테숀 shinimamiyayataimurasuteshon
5|meat|4938|10274|ホルモン倶楽部||야키니쿠|신이마미야|新今宮駅前||||horumon 호루몬쿠라부 horumonkurabu
5|ramen|4997|10004|まぜそば 寿寿寿||라멘|신이마미야|新今宮||||mazesoba 마제소바코토부키히사시코토부키 mazesobakotobukihisashikotobuki
5|izakaya|4911|10205|かわちん亭||이자카야|신이마미야|新今宮||||kawachin 카와친테이 kawachintei
5|sushi|4938|10271|親子寿し||스시|신이마미야|新今宮駅前||||오야코스시 oyakosushi
5|izakaya|4884|10544|大よし||이자카야|도부쓰엔마에|動物園前||||yoshi 다이요시 daiyoshi
2|curry|6642|10533|広島焼きよ||음식점|닛폰바시|近鉄日本橋||||kiyo 히로시마야키요 hiroshimayakiyo
2|sushi|6630|10498|海鮮屋台 花道||해산물|닛폰바시|近鉄日本橋||||카이센야타이카도우 kaisenyataikadou kaisenyataikado
2|cafe|6629|10504|ワナカ|와나카|카페·간식|닛폰바시|近鉄日本橋||||wanaka
2|izakaya|6642|10523|わけわけ|와케와케|이자카야|닛폰바시|近鉄日本橋||||wakewake
2|curry|6630|10521|牛めし 前田 優||음식점|닛폰바시|近鉄日本橋||||meshi 우시메시마에다유우 ushimeshimaedayuu ushimeshimaedayu
2|sushi|6629|10528|鮨バル enishi|스시바루 enishi|스시|닛폰바시|近鉄日本橋||||baru enishi sushibaruenishi
2|asian|6641|10529|点心储||중식|닛폰바시|近鉄日本橋||||텐신 tenshin
1|meat|6738|10360|Namba Wagyu Yakiniku Sukiyaki Kasumi||야키니쿠|닛폰바시|近鉄日本橋||||와규 야키니쿠 스키야키 카스미
4|meat|9953|10175|グリル ロア|구리루 로아|스테이크|히가시우메다|東梅田||||guriru roa
4|curry|9945|10176|Tsucusi||음식점|히가시우메다|東梅田
4|ramen|9733|9528|天下一品 西梅田店|텐카잇핀|라멘|기타신치|北新地||||tenkaippin 텐카잇핀니시우메다텐 tenkaippinnishiumedaten
5|curry|5032|10303|創作串揚げ 圓治郎||음식점|신이마미야|新今宮||||소사쿠쿠시아게엔지로우 sousakukushiageenjirou sosakukushiageenjiro
2|curry|6602|10709|わなか|와나카|음식점|닛폰바시|日本橋|||d|wanaka
1|asian|6654|10132|豚まんの蓬莱 本館||중식|난바|なんば||||manno 부타만노호라이혼칸 butamannohouraihonkan butamannohoraihonkan
1|meat|6851|10357|左近焼肉|사콘 야키니쿠 Buffet|야키니쿠|닛폰바시|近鉄日本橋||||sakon yakiniku buffet
1|okonomi|6924|10314|くくるたこ焼き|쿠쿠루타코야키|타코야키|닛폰바시|近鉄日本橋||||kukuru takoyaki kukurutako ki
3|curry|8551|12664|The Konamon Bar Rikyu||음식점|모리노미야|森ノ宮||||코나몬 바 리큐
4|curry|9774|9485|ZEN||음식점|니시우메다|西梅田||||젠
4|ramen|9782|9512|豚そば月や||라멘|니시우메다|西梅田||||soba ya 부타소바츠키야 butasobatsukiya
4|izakaya|9783|9521|ごかもん|고카몬|이자카야|니시우메다|西梅田||||gokamon
4|cafe|10841|9869|珈琲館||카페·간식|우메다|大阪梅田||||코히칸 kohikan
4|ramen|9651|9554|都由 堂島店||우동|기타신치|北新地||||미야코유카리도지마텐 miyakoyukaridoujimaten miyakoyukaridojimaten
4|curry|9604|9545|みつぼしや|미츠보시야|일식·식당|와타나베바시|渡辺橋||||mitsuboshiya
4|ramen|9612|9544|三田製麺所 ドーチカ店||면 요리|와타나베바시|渡辺橋||||dochika 미타세이멘쇼도치카텐 mitaseimenshodochikaten
4|ramen|9588|9563|杵屋||우동|와타나베바시|渡辺橋||||키네야 kineya
4|asian|9601|9562|中央軒||중식|와타나베바시|渡辺橋|||d|추오노키 chuuounoki chuonoki
4|cafe|9799|9543|KIEFEL COFFEE||카페·간식|니시우메다|西梅田||||커피
4|curry|9787|9560|インデアンカレー|인데안카레|카레|기타신치|北新地|||d|indeankare
4|curry|9782|9559|new KOBE||일식·식당|기타신치|北新地||||코베
4|izakaya|9781|9541|福井県の酒蔵||이자카야|기타신치|北新地||||후쿠이켄노사카구라 fukuikennosakagura
4|curry|9775|9540|Daru食堂|Daru식당|일식·식당|기타신치|北新地||||Daru쇼쿠도우 darushokudou darushokudo
4|cafe|9599|9546|CAFÉ ONthe||카페·간식|와타나베바시|渡辺橋
4|curry|9678|9550|クックデリ御膳|cook deli 고젠|일식·식당|기타신치|北新地||||cook deli gozen kukkuderi 쿳쿠데리고젠 kukkuderigozen
4|ramen|9787|9542|東京油組総本店 ドーチカ組||라멘|기타신치|北新地||||dochika 토쿄아부라구미소혼텐도치카구미 toukyouaburagumisouhontendochikagumi tokyoaburagumisohontendochikagumi
4|izakaya|9619|9543|あいち|아이치|이자카야|와타나베바시|渡辺橋||||aichi
4|ramen|9627|9541|おらが蕎麦||소바|와타나베바시|渡辺橋|||d|oraga 오라가소바 oragasoba
4|izakaya|9636|9540|浪花串カツ||쿠시카츠|기타신치|北新地||||katsu 나니와쿠시카츠 naniwakushikatsu
4|izakaya|9643|9539|かっぽうぎ|캇포기|이자카야|기타신치|北新地|||d|kappougi kappogi
4|izakaya|9986|9925|あかマル|아카마루|이자카야|히가시우메다|東梅田||||akamaru
4|ramen|9974|9929|ラーメンステーション大阪駅前第4ビル||라멘|히가시우메다|東梅田||||ramensuteshon 4biru 라멘스테숀오오사카에키마에다이4비루 ramensuteshonoosakaekimaedai4biru ramensuteshonosakaekimaedai4biru
4|cafe|10173|9898|BREAK||카페·간식|히가시우메다|東梅田
4|curry|10433|9820|おにぎり家一粒||음식점|우메다|梅田||||onigiri 오니기리카이치츠부 onigirikaichitsubu
4|curry|9589|9621|米福|코메후쿠|일식·식당|와타나베바시|渡辺橋||||komefuku 베이후쿠 beifuku
4|okonomi|9592|9634|鉄板焼鳥ニワ||오코노미·철판|기타신치|北新地||||niwa 텟판야키토리니와 teppanyakitoriniwa
4|ramen|9592|9635|野口次郎ラーメン||라멘|기타신치|北新地||||ramen 노구치지로라멘 noguchijirouramen noguchijiroramen
4|cafe|10331|9442|2417 Cafè apartment||카페·간식|오사카|大阪
4|izakaya|9620|9532|新時代||이자카야|와타나베바시|渡辺橋||||신지다이 shinjidai
4|asian|10182|9472|上海バール||중식|오사카|大阪|11:00-23:00|||shanghai bar 샨하이바루 shanhaibaru
4|ramen|10192|9476|氷見うどん麺つるり||우동|오사카|大阪||||udon tsururi 히미우돈멘츠루리 himiudonmentsururi
4|izakaya|10201|9471|漁師酒場あらき||이자카야|오사카|大阪|||d|araki 료시사카바아라키 ryoushisakabaaraki ryoshisakabaaraki
4|curry|10187|9449|博多もつ鍋 やまや エキマルシェ大阪店|하카타 모츠 나베 야마야|일식·식당|오사카|大阪|11:00-15:00,17:00-23:00|||hakata motsu nabe yamaya hakatamotsunabe yamaya restaurant yamaya motsu yamaya ekimarushe 하카타모츠나베야마야에키마루셰오오사카텐 hakatamotsunabeyamayaekimarusheoosakaten hakatamotsunabeyamayaekimarusheosakaten
4|ramen|10171|9463|二代目一幸舎||라멘|오사카|大阪|10:30-23:00|||니다이메이치코샤 nidaimeichikousha nidaimeichikosha
4|izakaya|10159|9472|昼酒場こみち||이자카야|오사카|大阪|11:00-23:00|||komichi 히루사카바코미치 hirusakabakomichi
0|curry|7746|10132|極||일식·식당|신사이바시|心斎橋||||고쿠 goku
0|cafe|7772|10010|MIXup||카페·간식|신사이바시|心斎橋
0|curry|7747|10155|ニューペイブ心斎橋|뉴페이부신사이바시|음식점|신사이바시|心斎橋||||nyupeibu nyupeibushinsaibashi
0|curry|7685|10152|心斎橋食堂|신사이바시식당|일식·식당|신사이바시|心斎橋||||신사이바시쇼쿠도우 shinsaibashishokudou shinsaibashishokudo
2|curry|6699|10515|上等カレー|조토 Karē|카레|닛폰바시|近鉄日本橋|||d|joto curry joto kare joutoukare kare 조토카레
4|izakaya|9803|9861|大衆酒場北新地タイガー||이자카야|기타신치|北新地||||taiga 타이슈사카바키타신치타이가 taishuusakabakitashinchitaiga taishusakabakitashinchitaiga
4|izakaya|9805|9779|最上||이자카야|기타신치|北新地||||사이조우 saijou saijo
4|curry|9800|9929|小松屋||음식점|기타신치|北新地||||쇼마츠야 shoumatsuya shomatsuya
4|curry|9519|9997|OTTONOVE||이탈리안|오에바시|大江橋
4|meat|9519|10020|よど屋|요도야|야키니쿠|오에바시|大江橋||||yodo yodoya
4|meat|9800|9922|北新地牛の善||야키니쿠|기타신치|北新地||||키타신치우시노젠 kitashinchiushinozen
4|ramen|9803|9871|谷本家||라멘|기타신치|北新地||||타니모토카 tanimotoka
4|curry|9716|9588|がんこ魚美酒進||일식·식당|기타신치|北新地||||ganko 간코교비슈스스무 gankogyobishususumu
4|izakaya|9707|9579|釣宿酒場マヅメ||이자카야|기타신치|北新地||||mazume 츠리야도사카바마즈메 tsuriyadosakabamazume
4|curry|9704|9592|日本料理しゃぶ禅||일식·식당|기타신치|北新地||||shabu 닛폰료리샤부젠 nipponryourishabuzen nipponryorishabuzen
5|ramen|4682|11346|南海そば|난카이 소바|우동|텐노지|天王寺||||nankai soba soba
1|curry|7293|10819|Șașlık Kebap & Samsa||음식점|나가호리바시|長堀橋
4|izakaya|10459|9684|漁師酒場あらき||이자카야|우메다|梅田|||d|araki 료시사카바아라키 ryoushisakabaaraki ryoshisakabaaraki
4|sushi|10454|9685|函館函太郎||스시|우메다|梅田||||하코다테하코타로우 hakodatehakotarou hakodatehakotaro
4|izakaya|10455|9690|ビストロ酒場ウオスケ|비스토로사카바우오스케|이자카야|우메다|梅田||||bisutoro uosuke bisutorosakabauosuke
4|ramen|10455|9696|らーめん桐麺||라멘|우메다|梅田||||ramen 라멘키리멘 ramenkirimen
4|izakaya|10460|9696|中華酒場ワカバヤシ|추카사카바와카바야시|이자카야|우메다|梅田||||wakabayashi chuukasakabawakabayashi chukasakabawakabayashi
4|izakaya|10463|9688|しんちゃん|신찬|이자카야|우메다|梅田||||shinchan
4|izakaya|10470|9695|おっど|옷도|이자카야|우메다|大阪梅田||||odd oddo
4|izakaya|10468|9688|たこ酒場くれおーる|타코사카바쿠레오루|이자카야|우메다|梅田||||tako kureoru takosakabakureoru
4|izakaya|10477|9694|大阪串カツどて焼金の粉||쿠시카츠|우메다|大阪梅田||||katsudote no 오오사카쿠시카츠도테야키가네노코나 oosakakushikatsudoteyakiganenokona osakakushikatsudoteyakiganenokona
4|izakaya|10472|9687|肉処大阪ブラウン||이자카야|우메다|大阪梅田||||buraun 니쿠토코로오오사카부라운 nikutokorooosakaburaun nikutokoroosakaburaun
4|meat|10427|9685|タケル|타케루|스테이크|우메다|梅田||||takeru
4|curry|10433|9671|神戸元町ドリア|코베 모토마치 도리아|이탈리안|우메다|梅田||||kobe motomachi doria doria koubemotomachidoria
4|meat|10418|9677|とんかつ和幸|돈카츠 와코|돈카츠|우메다|梅田|||d|tonkatsu wako tonkatsu 톤카츠카즈유키 tonkatsukazuyuki
4|asian|10432|9629|紅虎餃子房||교자|우메다|梅田||||베니토라교자보우 benitoragyouzabou benitoragyozabo
4|curry|10417|9624|豚と炭火。こぶた家||일식·식당|우메다|梅田||||to kobuta 부타토스미비。코부타카 butatosumibi kobutaka
4|curry|10426|9619|博多おおやま|하카타오오야마|일식·식당|우메다|梅田||||ooyama hakataooyama hakataoyama
4|izakaya|10413|9617|酒場食堂ニューワクラ|사카바식당뉴와쿠라|이자카야|우메다|梅田||||nwe wakura nyuwakura 사카바쇼쿠도뉴와쿠라 sakabashokudounyuwakura sakabashokudonyuwakura
4|ramen|10408|9608|難波千日前釜たけうどん||우동|우메다|梅田||||takeudon 난바센니치마에카마타케우돈 nanbasennichimaekamatakeudon
4|ramen|10404|9599|舎鈴||라멘|우메다|梅田||||샤스즈 shasuzu
4|curry|10395|9603|カプリチョーザ|카푸리초자|이탈리안|우메다|梅田|||d|capricciosa kapurichoza
4|curry|10384|9608|ねぎし|네기시|일식·식당|우메다|梅田||||negishi
4|ramen|10398|9614|麺屋優光||면 요리|우메다|梅田||||멘야유코우 menyayuukou menyayuko
4|curry|10387|9618|月島もんじゃくうや||일식·식당|우메다|梅田|||d|monjakuuya 츠키시마몬자쿠야 tsukishimamonjakuuya tsukishimamonjakuya
4|curry|10400|9623|barefoot Curry LINKS梅田店||카레|우메다|梅田||||beafuttokari barefootCurryLINKS우메다텐 barefootcurrylinksumedaten barefotcurrylinksumedaten
4|curry|10391|9629|但馬屋||일식·식당|우메다|梅田|||d|타다시우마야 tadashiumaya
4|okonomi|10403|9631|鉄板肉食堂TEPPACHI||오코노미·철판|우메다|梅田||||텟판니쿠쇼쿠도TEPPACHI teppannikushokudouteppachi teppannikushokudoteppachi
4|sushi|10407|9642|天ぷら寿し米福||스시|우메다|梅田||||pura shi 텐푸라스시마이후쿠 tenpurasushimaifuku
4|curry|10411|9652|PORCHETTA LINKS UMEDA店||이탈리안|우메다|梅田|11:00-23:00|||poruketta giraud porchettalinksumedaten
4|curry|10424|9646|ポムの樹||음식점|우메다|梅田|||d|pomuno 포무노키 pomunoki
4|curry|10445|9608|鳥料理藤よし||일식·식당|우메다|梅田||||yoshi 토리료리후지요시 toriryourifujiyoshi toriryorifujiyoshi
4|curry|10406|9583|炭炉まん|스미 로만|일식·식당|우메다|梅田||||sumi roman man
4|curry|10395|9585|虎鶏屋||일식·식당|우메다|梅田||||토라니와토리야 toraniwatoriya
4|meat|10383|9590|焼肉の牛太本陣|야키니쿠 노 규타 혼진|야키니쿠|우메다|梅田||||yakiniku no gyuta honjin 야키니쿠노규후토시혼진 yakinikunogyuufutoshihonjin yakinikunogyufutoshihonjin
4|cafe|10454|9581|Wonder Fruits||카페·간식|우메다|梅田
4|cafe|10477|9630|さち福や CAFE||카페·간식|우메다|梅田||||sachi ya cafe 사치후쿠야CAFE sachifukuyacafe
4|izakaya|10479|9657|鈴音||이자카야|우메다|大阪梅田||||스즈온 suzuon
4|izakaya|10482|9673|うまいもん酒場|우마이몬사카바|이자카야|우메다|大阪梅田||||umaimon umaimonsakaba
4|sushi|10477|9682|ニューすしセンター|뉴스시센타|스시|우메다|大阪梅田||||nyusushisenta
4|meat|10485|9678|焼肉ジャパン|야키니쿠자판|야키니쿠|우메다|大阪梅田||||japan yakinikujapan
4|izakaya|10482|9693|もつ焼もつ福||이자카야|우메다|大阪梅田||||motsu motsu 모츠쇼모츠후쿠 motsushoumotsufuku motsushomotsufuku
4|izakaya|10476|9687|竹乃屋||이자카야|우메다|大阪梅田||||타케야 takeya
4|curry|10467|9683|堂山食堂|도야마 Syokudo|일식·식당|우메다|梅田|||d|doyama syokudo 도야마쇼쿠도우 douyamashokudou doyamashokudo
4|izakaya|10471|9682|ボトルバード|보토루바도|이자카야|우메다|梅田||||botorubado
0|curry|7722|10448|La Golosetta||이탈리안|나가호리바시|長堀橋
4|izakaya|9777|9576|兵蔵||이자카야|기타신치|北新地|15:00-24:00|||효조우 hyouzou hyozo
4|ramen|9779|9577|元祖油堂||라멘|기타신치|北新地||||간소아부라도우 gansoaburadou gansoaburado
4|ramen|9781|9677|麺は鎹||면 요리|기타신치|北新地||||멘하 menha
4|ramen|9756|9707|素麺かけふ||면 요리|기타신치|北新地||||kakefu 소멘카케후 soumenkakefu somenkakefu
4|meat|9755|9712|匠の焼肉せきぐち||야키니쿠|기타신치|北新地||||no sekiguchi 타쿠미노야키니쿠세키구치 takuminoyakinikusekiguchi
4|meat|9559|9734|板前焼肉一牛 北新地店||야키니쿠|오에바시|大江橋||||이타마에야키니쿠이치우시키타신치텐 itamaeyakinikuichiushikitashinchiten
4|cafe|9740|9724|The Coffee Party||카페·간식|기타신치|北新地||||커피
4|izakaya|9620|9701|五條||이자카야|기타신치|北新地||||고조우 gojou gojo
4|izakaya|9621|9701|しょうち|쇼치|이자카야|기타신치|北新地||||shouchi shochi
4|izakaya|9668|9722|五鉄||이자카야|기타신치|北新地||||고테츠 gotetsu
4|ramen|9688|9724|maren||라멘|기타신치|北新地||||마렌
4|izakaya|9706|9728|明石屋||이자카야|기타신치|北新地||||아카시야 akashiya
4|ramen|9814|9611|町田商店 北新地店|마치다 쇼텐|면 요리|기타신치|北新地|11:00-27:00|||machida shouten 마치다쇼텐키타신치텐 machidashoutenkitashinchiten machidashotenkitashinchiten
1|okonomi|6866|10219|たこ焼 十八番 道頓堀店|타코야키 주하치반|타코야키|난바|なんば||||takoyaki juhachiban takoyaki juuhachiban tako 타코쇼주하치반도톤보리텐 takoshoujuuhachibandoutonboriten takoshojuhachibandotonboriten
0|cafe|7487|9935|Fuku Lemon||카페·간식|신사이바시|心斎橋||||fuku remon fukuremon 후쿠
4|meat|9953|10269|もっくん|못쿤|야키니쿠|히가시우메다|東梅田||||mokkun
4|okonomi|9647|9524|お好み焼三代目てんぐ||오코노미·철판|기타신치|北新地||||o mi tengu 오코노미쇼산다이메텐구 okonomishousandaimetengu okonomishosandaimetengu
4|curry|9765|9526|しんぱち食堂|신파치식당|일식·식당|기타신치|北新地|07:00-23:00||d|shinpachi 신파치쇼쿠도우 shinpachishokudou shinpachishokudo
1|curry|6714|10079|カレーハウスサンマルコ|카레하우스산마루코|카레|난바|なんば||||karehaususanmaruko
1|ramen|6696|10091|古潭|코탄|라멘|난바|なんば||||kotan
1|cafe|6697|10120|CAFE BREAK||카페·간식|난바|なんば||||카페
1|izakaya|6793|10152|串かつにしき|쿠시카츠니시키|쿠시카츠|난바|なんば||||katsunishiki kushikatsunishiki
1|meat|7251|10523|Tonkatsu daiki||돈카츠|나가호리바시|長堀橋||||돈카츠 다이키
1|curry|6830|10499|Senzu||음식점|닛폰바시|近鉄日本橋||||센즈
4|cafe|9924|9829|TEA18||카페·간식|기타신치|北新地|11:00-22:00
4|curry|9913|9654|スパイスカレーRoche|스파이스카레Roche|카레|니시우메다|西梅田||||supaisukareroche
4|cafe|9937|9854|TO THE HERBS ディアモール大阪店||카페·간식|기타신치|北新地||||to the herbs diamoru TOTHEHERBS디아모루오오사카텐 totheherbsdiamoruoosakaten totheherbsdiamoruosakaten
4|ramen|9952|9884|信州そば処そじ坊||소바|히가시우메다|東梅田||||soba soji 신슈소바쇼소지보우 shinshuusobashosojibou shinshusobashosojibo
4|izakaya|9914|9659|サカバ第一||이자카야|니시우메다|西梅田||||sakaba 사카바다이이치 sakabadaiichi
4|curry|9947|9747|With Green||음식점|기타신치|北新地
4|cafe|9952|9842|musi-vege+cafe||카페·간식|기타신치|北新地||||무시
1|izakaya|6929|9888|うっとり酒場 アメ村店||이자카야|난바|なんば|15:00-29:00|||uttori ame 웃토리사카바아메무라텐 uttorisakabaamemuraten
1|cafe|7005|10081|LIREGALO Cafe Dining||카페·간식|난바|なんば||||카페 다이닝
1|sushi|7003|10079|海鮮レアカツ|카이센레아카츠|해산물|난바|なんば||||reakatsu kaisenreakatsu
4|izakaya|9328|9536|うお吟||이자카야|와타나베바시|渡辺橋||||우오긴 uogin
0|izakaya|7494|9645|鳥貴族|토리키조쿠|야키토리|요쓰바시|四ツ橋|||d|torikizoku
4|izakaya|9865|9607|旨いもん酒場章||이자카야|니시우메다|西梅田||||imon 우마이몬사카바아키라 umaimonsakabaakira
4|curry|9865|9600|お弁当物語||음식점|니시우메다|西梅田||||오벤토모노가타리 obentoumonogatari obentomonogatari
5|curry|4793|10224|たちばな食堂|타치바나식당|일식·식당|도부쓰엔마에|動物園前||||tachibana 타치바나쇼쿠도우 tachibanashokudou tachibanashokudo
5|izakaya|4681|10036|釜晴れ||이자카야|도부쓰엔마에|動物園前||||카마하레 kamahare
4|cafe|10263|9652|からふね屋CAFE|카라후네야CAFE|카페·간식|오사카|大阪||||karafune cafe karafuneyacafe
4|curry|9544|9540|THE WAREHOUSE||음식점|와타나베바시|渡辺橋||||와레호세
4|asian|10276|9731|551蓬莱|551호라이|중식|우메다|梅田|||d|551 horai 551hourai
4|cafe|10257|9641|デリカフェ・キッチン 大阪|데리카페・킷친|카페·간식|오사카|大阪||||deli cafe kitchen derikafe kitchin 데리카페・킷친오오사카 derikafe kitchinoosaka derikafe kitchinosaka
0|ramen|7184|9889|麺や人類||면 요리|요쓰바시|四ツ橋||||멘야진루이 menyajinrui
0|cafe|7176|9883|A Happy Pancake||카페·간식|요쓰바시|四ツ橋
0|ramen|7202|9841|油そばきりん寺||라멘|요쓰바시|四ツ橋||||sobakirin 아부라소바키린테라 aburasobakirintera
0|cafe|7232|9764|favecoffee||카페·간식|요쓰바시|四ツ橋
1|curry|6864|10118|zetteria||음식점|난바|なんば||||젯테리아
4|cafe|10876|10461|a.nap cafe.:zzz||카페·간식|나카자키초|中崎町||||카페
4|cafe|10875|10486|hibinomame||카페·간식|나카자키초|中崎町|09:00-17:00|||히비노마메
4|meat|10820|10449|ヘッド|헷도|야키니쿠|나카자키초|中崎町||||heddo
4|cafe|10884|10470|cafe mizuiro||카페·간식|나카자키초|中崎町||||카페 미즈이로
4|cafe|10854|10427|cafe Libre||카페·간식|나카자키초|中崎町||||카페
4|curry|10866|10499|サカバダアレグロ|사카바다아레구로|음식점|나카자키초|中崎町||||sakabadaareguro
4|cafe|10868|10519|PAUHANA COFFE||카페·간식|나카자키초|中崎町||||파우하나
0|okonomi|7250|9763|大阪名物たこ焼き しばいたろか！！||타코야키|요쓰바시|四ツ橋||||tako ki shibaitaroka 오오사카메이부츠타코야키시바이타로카!! oosakameibutsutakoyakishibaitaroka osakameibutsutakoyakishibaitaroka
0|curry|7250|9767|元祖 どないや|간소 도나이야|음식점|요쓰바시|四ツ橋||||donaiya gansodonaiya
1|izakaya|6888|10169|串かつおうじ|쿠시카츠오지|쿠시카츠|난바|なんば|||d|katsuouji kushikatsuouji kushikatsuoji
1|meat|6890|10176|焼肉屋大牧場||야키니쿠|난바|なんば||||야키니쿠야다이보쿠조우 yakinikuyadaibokujou yakinikuyadaibokujo
1|meat|6890|10181|室内烹煮||야키니쿠|난바|なんば||||시츠나이니 shitsunaini
1|curry|6890|10184|和和鍋||음식점|난바|なんば||||카즈카즈나베 kazukazunabe
1|curry|6753|10183|吐魯蕃 なんば本店||음식점|난바|なんば||||nanba 시게루난바혼텐 shigerunanbahonten
0|curry|7256|9696|味ニューほり江||양식|요쓰바시|四ツ橋||||nyuhori 아지뉴호리코우 ajinyuhorikou ajinyuhoriko
4|cafe|10715|10529|Charming||카페·간식|나카자키초|中崎町
4|cafe|10774|10666|nichinichibake||카페·간식|나카자키초|中崎町||||니치니치바케
4|curry|10827|10517|AManTo 2||음식점|나카자키초|中崎町||||아만토
4|cafe|10214|9667|cafe de Clever||카페·간식|우메다|大阪梅田|07:00-22:00|||카페
4|curry|10249|9665|piccoro||카레|오사카|大阪|11:00-21:30
4|asian|10236|9601|551蓬莱|551호라이|중식|오사카|大阪|||d|551 horai 551hourai
4|curry|9621|9529|碧||음식점|와타나베바시|渡辺橋||||헤키 heki
4|curry|10341|9346|THE PUBLIC PLUM UMEDA||음식점|오사카|大阪||||우메다
4|cafe|9882|9705|喫茶モクバ|킷사모쿠바|카페·간식|기타신치|北新地||||mokuba kissamokuba
4|izakaya|9883|9636|まぐろ一徹||이자카야|기타신치|北新地||||maguro 마구로이치텟 maguroichite
4|izakaya|9880|9606|呑み処りんご屋||이자카야|니시우메다|西梅田||||mi ringo 노미쇼린고야 nomishoringoya
4|izakaya|9875|9608|徳田酒店||이자카야|니시우메다|西梅田|||d|토쿠타사케텐 tokutasaketen
4|izakaya|9902|9587|屯舎 喜酔||이자카야|니시우메다|西梅田||||타무로샤키요이 tamuroshakiyoi
4|izakaya|9912|9598|ふくじゃ|후쿠자|이자카야|니시우메다|西梅田||||fukuja
4|izakaya|9911|9606|呑み処九州もん||이자카야|니시우메다|西梅田||||mi mon 노미토코로큐슈몬 nomitokorokyuushuumon nomitokorokyushumon
4|izakaya|9911|9612|アイボリー|아이보리|이자카야|니시우메다|西梅田||||aibori
4|asian|9911|9623|NIRVANA||아시안|니시우메다|西梅田
4|ramen|9894|9627|らーめんやまちゃん|라멘야마찬|라멘|니시우메다|西梅田|11:00-15:30,18:00-20:30||d|ramenyamachan
4|izakaya|9860|9607|立呑パーラー||이자카야|니시우메다|西梅田||||타츠파라 tatsupara
4|izakaya|9877|9636|銀座屋|긴자야|이자카야|기타신치|北新地||||ginzaya
4|izakaya|9893|9687|ぶたのくち|부타노쿠치|이자카야|기타신치|北新地||||butanokuchi
4|izakaya|9880|9687|シスターブラウン|시스타부라운|이자카야|기타신치|北新地||||shisutaburaun
4|izakaya|9881|9679|ひもの野郎||이자카야|기타신치|北新地||||himono 히모노야로우 himonoyarou himonoyaro
4|izakaya|9894|9681|BUD||이자카야|기타신치|北新地
4|izakaya|9863|9704|さかなのくち|사카나노쿠치|이자카야|기타신치|北新地||||sakananokuchi
4|asian|9854|9702|インド料理ミラ|인도요리미라|아시안|기타신치|北新地|11:15-14:45,17:00-21:30|||indo mira 인도료리미라 indoryourimira indoryorimira
4|izakaya|9857|9678|串揚げたぬき||이자카야|기타신치|北新地||||getanuki 쿠시아게타누키 kushiagetanuki
4|izakaya|9857|9666|la sow||이자카야|기타신치|北新地
4|izakaya|9858|9658|酒菜やいしもん||이자카야|기타신치|北新地||||yaishimon 사케사이야이시몬 sakesaiyaishimon
4|izakaya|9858|9651|愉快酒場||이자카야|기타신치|北新地||||유카이사카바 yukaisakaba
4|izakaya|9871|9654|つかさ屋|츠카사야|이자카야|기타신치|北新地||||tsukasa tsukasaya
4|izakaya|9870|9663|梅田スタンプ|우메다스탄푸|이자카야|기타신치|北新地||||sutanpu umedasutanpu
4|curry|9876|9643|ふらん|후란|일식·식당|기타신치|北新地||||furan
4|sushi|9876|9652|彦寿司||스시|기타신치|北新地||||스시 sushi
4|izakaya|9883|9665|呑処大阪梅田ブラウン||이자카야|기타신치|北新地||||buraun 토코로오오사카우메다부라운 tokorooosakaumedaburaun tokoroosakaumedaburaun
4|izakaya|9885|9661|立呑み処和||이자카야|기타신치|北新地||||타츠노미쇼와 tatsunomishowa
4|izakaya|9875|9662|大富豪||이자카야|기타신치|北新地|12:00-22:00|||다이후고우 daifugou daifugo
4|izakaya|9859|9632|新世界串カツいっとく|신세카이쿠시카츠잇토쿠|쿠시카츠|기타신치|北新地||||katsuittoku shinsekaikushikatsuittoku
4|sushi|9874|9615|すし処いしもん||스시|니시우메다|西梅田||||sushi ishimon 스시쇼이시몬 sushishoishimon
4|izakaya|9884|9631|中華居酒屋|추카이자카야|이자카야|니시우메다|西梅田|11:00-23:30|||chuukaizakaya chukaizakaya
4|izakaya|9878|9628|どろ焼酒場||이자카야|니시우메다|西梅田||||doro 도로쇼사카바 doroshousakaba doroshosakaba
4|izakaya|9877|9632|吉豊||이자카야|기타신치|北新地||||요시유타카 yoshiyutaka
4|curry|10911|10379|HUGHES PIZZA||이탈리안|나카자키초|中崎町||||피자
4|ramen|10726|10515|Abura Soba||소바|나카자키초|中崎町||||아부라 소바
4|curry|9782|9685|Monsieur & Madam 1997||음식점|기타신치|北新地
4|curry|9692|9725|うえはら|우에하라|음식점|기타신치|北新地||||uehara
4|cafe|10832|10469|CHANA Cafe||카페·간식|나카자키초|中崎町||||차나 카페
4|cafe|10659|10592|太陽の塔||카페·간식|나카자키초|中崎町||||타이요노토우 taiyounotou taiyonoto
4|asian|10324|10202|餃子と煮込||교자|히가시우메다|東梅田||||교자토니코미 gyouzatonikomi gyozatonikomi
4|ramen|10671|10403|まれん|마렌|라멘|나카자키초|中崎町||||maren
4|ramen|10421|10205|ロマン|로만|라멘|우메다|大阪梅田|11:00-29:00|||roman
5|curry|5841|10927|PANDA MADE||음식점|에비스초|恵美須町||||판다 마데
4|ramen|9623|9868|信州そば御岳さん||소바|오에바시|大江橋||||soba san 신슈소바미타케산 shinshuusobamitakesan shinshusobamitakesan
4|izakaya|9627|9869|北新地鳥屋||이자카야|오에바시|大江橋||||키타신치토리야 kitashinchitoriya
4|izakaya|9632|9873|あみ焼きみよし||이자카야|오에바시|大江橋||||ami kimiyoshi 아미야키미요시 amiyakimiyoshi
4|sushi|9632|9870|磯寿司 北新地店||스시|오에바시|大江橋||||이소스시키타신치텐 isosushikitashinchiten
4|ramen|10753|9643|都そば||소바|우메다|大阪梅田|||d|soba 토소바 tosoba
0|asian|8218|10973|サファル|사파루|아시안|사카이스지혼마치|堺筋本町||||safal safaru
4|curry|9920|10045|ディオスマーラータン|디오스마라탄|음식점|히가시우메다|東梅田||||diosumaratan
4|cafe|9894|10064|ACCEA CAFÉ 梅田店||카페·간식|히가시우메다|東梅田||||ACCEACAFÉ우메다텐 acceacaf umedaten
4|izakaya|9600|9706|まんぷく|만푸쿠|이자카야|기타신치|北新地||||manpuku
4|curry|9597|9997|UN treize||음식점|오에바시|大江橋|11:30-14:00,17:30-21:00
4|curry|9639|9760|めはり屋文左ヱ門||음식점|기타신치|北新地||||mehari 메하리야분히다리ゑ몬 mehariyabunhidari mon
4|asian|9637|9777|CHINESE BISTRO 明翔||중식|기타신치|北新地|11:30-14:00,17:30-23:00|||CHINESEBISTRO아카쇼우 chinesebistroakashou chinesebistroakasho
4|curry|9614|9955|圓石本店||일식·식당|오에바시|大江橋||||엔세키혼텐 ensekihonten
4|ramen|9604|9971|蕎の屋|쿄노야|소바|오에바시|大江橋|17:00-28:30|||kyonoya 소바노야 sobanoya
4|cafe|9600|9979|tea room MOMO||카페·간식|오에바시|大江橋||||테아 모모
4|izakaya|10519|9580|炭火焼権兵衛||이자카야|우메다|大阪梅田|17:00-25:00|||스미비쇼곤베에 sumibishougonbee sumibishogonbee
4|cafe|10253|9503|ACCEA CAFÉ エキマルシェ大阪店||카페·간식|오사카|大阪||||accea caf ekimarushe ACCEACAFÉ에키마루셰오오사카텐 acceacaf ekimarusheoosakaten acceacaf ekimarusheosakaten
4|curry|10529|9616|ジャガシ屋|자가시야|음식점|우메다|大阪梅田||||jagashi jagashiya
4|izakaya|10548|9599|すゑひろ||이자카야|우메다|大阪梅田||||su hiro 스ゑ히로
1|cafe|6265|9960|南大阪ビル|타이완 Soymilk 카페|카페·간식|난바|難波||||taiwan soymilk cafe biru 미나미오오사카비루 minamioosakabiru minamiosakabiru
4|asian|9697|9784|生姜餃子||교자|기타신치|北新地||||쇼가교자 shougagyouza shogagyoza
4|cafe|9847|10174|whitebird||카페·간식|히가시우메다|東梅田
4|izakaya|9762|10222|Maison de flamingo||이자카야|히가시우메다|東梅田||||마이손
4|curry|9747|9602|COCCIA||이탈리안|기타신치|北新地|18:00-27:00
4|izakaya|9749|9617|串揚げシンバ||이자카야|기타신치|北新地||||geshinba 쿠시아게신바 kushiageshinba
4|meat|9746|9631|焼肉 冷麺 ユッチャン。||야키니쿠|기타신치|北新地||||yutchan 야키니쿠히야멘윳찬。 yakinikuhiyamenyutchan
4|curry|9748|9628|玄品||일식·식당|기타신치|北新地||||겐힌 genhin
4|curry|9745|9639|Italian Dining PESCA||이탈리안|기타신치|北新地||||다이닝
4|sushi|9743|9649|ふぐ好||해산물|기타신치|北新地||||fugu 후구요시미 fuguyoshimi
4|okonomi|9747|9647|鉄板神社||오코노미·철판|기타신치|北新地||||텟판진자 teppanjinja
4|curry|9737|9684|和牛割烹穐山||일식·식당|기타신치|北新地||||와규캇포아키야마 wagyuukappouakiyama wagyukappoakiyama
4|curry|9704|9730|あぐー総本店小野||일식·식당|기타신치|北新地||||agu 아구소혼텐오노 agusouhontenono agusohontenono
4|cafe|9716|9755|北新地サンド|기타신치산도|카페·간식|기타신치|北新地||||sando 키타신치산도 kitashinchisando
4|izakaya|9717|9771|JA/ANY||이자카야|기타신치|北新地
4|izakaya|9688|9900|田なか||이자카야|기타신치|北新地||||naka 타나카 tanaka
4|ramen|9700|9838|山地||우동|기타신치|北新地||||산치 sanchi
4|meat|9681|9851|馬春楼||야키니쿠|기타신치|北新地||||우마하루로우 umaharurou umaharuro
4|izakaya|9842|10167|ビールと羊||이자카야|히가시우메다|東梅田||||biruto 비루토히츠지 birutohitsuji
4|meat|9663|10016|もじもじ|모지모지|야키니쿠|오에바시|大江橋||||mojimoji
4|sushi|9657|10029|たま田||스시|오에바시|大江橋||||tama 타마타 tamata
4|izakaya|9656|10033|北新地磯乃家||이자카야|오에바시|大江橋||||키타신치이소카 kitashinchiisoka
4|okonomi|10204|10023|たこ八||타코야키|히가시우메다|東梅田|||d|tako 타코하치 takohachi
4|izakaya|9819|9514|めし処はま栄||이자카야|니시우메다|西梅田||||meshi hama 메시쇼하마사카에 meshishohamasakae
4|izakaya|9581|9534|炉端焼き酒場中々||이자카야|와타나베바시|渡辺橋||||로바타야키사카바추々 robatayakisakabachuu robatayakisakabachu
4|izakaya|9612|9530|和ダイニングゆめ咲小町||이자카야|와타나베바시|渡辺橋||||daininguyume 카즈다이닌구유메사키코마치 kazudaininguyumesakikomachi
4|curry|9819|9361|brasserie boo||음식점|니시우메다|西梅田||||보오
4|izakaya|9787|9262|さかなやいぬい|사카나야이누이|이자카야|니시우메다|西梅田||||sakanayainui
4|curry|10267|9169|うな富士||장어|오사카|大阪||||una 우나후지 unafuji
1|curry|6024|9727|Adlon French Tacos||프렌치|다이코쿠초|大国町
4|izakaya|9795|9474|立ち食い酒場金八っつぁん||이자카야|니시우메다|西梅田||||chi i ttsan 타치구이사카바킨핫츠안 tachiguisakabakinhattsan
4|cafe|10106|10557|#grid.||카페·간식|히가시우메다|東梅田|12:00-21:00
4|curry|10713|10583|おにぎりごりちゃん|오니기리고리찬|일식·식당|나카자키초|中崎町||||onigiri gorichan onigirigorichan
3|cafe|8358|11442|MOTO COFFEE||카페·간식|다니마치욘초메|谷町四丁目||||shelf keybridge 모토 커피
4|asian|9939|9530|焼賣太樓 桜橋店||중식|니시우메다|西梅田||||야키우후토사쿠라쿄텐 yakiufutosakurakyouten yakiufutosakurakyoten
4|curry|9933|9522|しゃぶ亭||일식·식당|니시우메다|西梅田|||d|shabu 샤부친 shabuchin
4|curry|9927|9516|Build||음식점|니시우메다|西梅田
4|izakaya|9733|9356|串揚げ酒場かわの屋 西梅田本店||이자카야|니시우메다|西梅田||||ge kawano 쿠시아게사카바카와노야니시우메다혼텐 kushiagesakabakawanoyanishiumedahonten
4|meat|9927|9513|焼肉ホルモンいしい 西梅田本店|야키니쿠호루몬이시이|야키니쿠|니시우메다|西梅田||||horumonishii 야키니쿠호루몬이시이니시우메다혼텐 yakinikuhorumonishiinishiumedahonten
4|izakaya|9931|9515|居酒屋末広||이자카야|니시우메다|西梅田||||이자카야스에히로 izakayasuehiro
4|izakaya|9932|9515|BAR MAR||이자카야|니시우메다|西梅田||||바
4|curry|9921|9471|KENZO ESTATE||음식점|니시우메다|西梅田||||켄조
4|izakaya|9917|9458|手羽トロや||이자카야|니시우메다|西梅田||||toroya 테바토로야 tebatoroya
4|meat|9468|9433|堂島||야키니쿠|와타나베바시|渡辺橋||||도지마 doujima dojima
4|izakaya|9926|9511|炭火焼鳥えんや|스미비야키토리엔야|야키토리|니시우메다|西梅田||||enya sumibiyakitorienya
3|asian|8352|11595|Punjabi Spice||아시안|다니마치욘초메|谷町四丁目|11:00-22:30|||푼자비
4|cafe|10388|9455|堀内果実園|호리우치 Fruit Farm|카페·간식|오사카|大阪||||horiuchi fruit farm 호리우치카지츠엔 horiuchikajitsuen
0|meat|7658|10327|焼肉萬野 心斎橋|야키니쿠 만노|야키니쿠|나가호리바시|長堀橋||||yakiniku manno 야키니쿠요로즈노신사이바시 yakinikuyorozunoshinsaibashi
2|curry|6902|10611|Haya Dotonbori-Souemoncho||음식점|닛폰바시|日本橋||||하야 도톤보리 소에몬초
5|okonomi|5395|11409|okonomiyaki takami||오코노미·철판|텐노지|天王寺||||오코노미야키 타카미
4|cafe|10285|9530|伊右衛門カフェ||카페·간식|오사카|大阪||||iyemon cafe kafe 이미기에몬카페 imigiemonkafe
4|asian|9734|9506|アジアン王国||아시안|기타신치|北新地||||ajian 아지안오코쿠 ajianoukoku ajianokoku
4|cafe|10449|9460|TEA ROOM KIKI||카페·간식|오사카|大阪||||테아 키키
4|izakaya|9657|9721|こぶた|코부타|이자카야|기타신치|北新地||||kobuta
4|curry|9660|9721|ぼん次||일식·식당|기타신치|北新地||||bon 본지 bonji
4|meat|9668|9728|輝||야키니쿠|기타신치|北新地||||테루 teru
4|cafe|9686|9723|Casa la PAVONI||카페·간식|기타신치|北新地
4|curry|9724|9731|割烹ふじ久||일식·식당|기타신치|北新地||||fuji 캇포후지히사 kappoufujihisa kappofujihisa
4|izakaya|9730|9735|◯とく|◯토쿠|이자카야|기타신치|北新地||||toku
4|izakaya|9730|9736|蕪家||이자카야|기타신치|北新地||||카부라카 kaburaka
4|meat|9733|9736|小野肉商店||야키니쿠|기타신치|北新地||||오노니쿠쇼텐 ononikushouten ononikushoten
4|curry|9736|9737|ええやん|에에얀|음식점|기타신치|北新地||||eeyan
4|curry|9738|9738|鳥と旬菜はなや||음식점|기타신치|北新地||||to hanaya 토리토슌사이하나야 toritoshunsaihanaya
4|sushi|9755|9790|鮨仙酢||스시|기타신치|北新地||||스시센스 sushisensu
4|izakaya|9773|9826|丹波地鶏うの屋||이자카야|기타신치|北新地||||uno 탄바치니와토리우노야 tanbachiniwatoriunoya
0|curry|7629|10617|GOTTI||이탈리안|나가호리바시|長堀橋||||곳치
4|ramen|10912|9655|ラーメン荒畑||라멘|나카쓰|中津||||ramen 라멘아라하타 ramenarahata
0|izakaya|7666|10496|炭焼き 火垂る||이자카야|나가호리바시|長堀橋||||스미야키호타루 sumiyakihotaru
0|cafe|7667|10517|gelamu.||카페·간식|나가호리바시|長堀橋
0|izakaya|7694|10449|鶏屋 梅星||이자카야|나가호리바시|長堀橋||||니와토리야우메보시 niwatoriyaumeboshi
0|cafe|7662|10484|Ampere Coffee & Kitchen||카페·간식|나가호리바시|長堀橋||||커피 키친
0|curry|7683|10355|STAY HUNGRY||양식|나가호리바시|長堀橋
0|izakaya|7683|10359|奢酌楽||이자카야|나가호리바시|長堀橋||||juggler 오고샤쿠라쿠 ogoshakuraku
0|asian|7686|10351|ヒマラヤン|히마라얀|아시안|나가호리바시|長堀橋||||himarayan
4|curry|10052|8904|PLUS e CLOSS||음식점|후쿠시마|福島
5|curry|4552|10085|西成わくわく酒倶楽部（萩之茶屋本通商店街(wakuwaku)||일식·식당|도부쓰엔마에|動物園前||||wakuwaku wakuwaku 니시나리와쿠와쿠사케쿠라부(하기노차야혼도오리쇼텐가이(wakuwaku) nishinariwakuwakusakekurabu haginochayahondoorishoutengai wakuwaku nishinariwakuwakusakekurabu haginochayahondorishotengai wakuwaku
0|curry|7747|10352|poco a poco||이탈리안|나가호리바시|長堀橋
0|okonomi|7737|10329|桃太郎||오코노미·철판|나가호리바시|長堀橋||||모모타로우 momotarou momotaro
0|okonomi|7719|10351|ひよこ|히요코|타코야키|나가호리바시|長堀橋||||hiyoko
0|cafe|7721|10351|甑||카페·간식|나가호리바시|長堀橋||||코시키 koshiki
0|meat|7884|10332|和牛かつ 万歳||규카츠|사카이스지혼마치|堺筋本町||||katsu 와규카츠반자이 wagyuukatsubanzai wagyukatsubanzai
0|izakaya|7881|10316|焼鳥千吉||야키토리|나가호리바시|長堀橋||||야키토리센키치 yakitorisenkichi
0|curry|7883|10310|和流歳彩 多を||일식·식당|나가호리바시|長堀橋||||와류토시이로도리타오 waryuutoshiirodoritao waryutoshiirodoritao
0|curry|7886|10312|Lisian||음식점|사카이스지혼마치|堺筋本町
0|curry|7689|8898|Sapporo Soupcurry Jack||카레|니시나가호리|西長堀||||삿포로
4|ramen|10777|9158|いっせーのーで 大阪露店|잇세노데|라멘|나카쓰|中津||||issenode 잇세노데오오사카로텐 issenodeoosakaroten issenodeosakaroten
1|okonomi|6873|9816|OKO - Fun Okonomiyaki Bar||오코노미·철판|난바|大阪難波||||오코 훈 오코노미야키 바
3|cafe|7963|11450|Mola cafe||카페·간식|다니마치욘초메|谷町四丁目||||카페
2|ramen|5979|10185|河童ラーメン本舗||라멘|난바|難波||||ramen 캇파라멘혼포 kapparamenhonpo
2|cafe|6113|10177|SCHOOL BUS COFFEE STOP||카페·간식|난바|難波||||커피
2|curry|6217|10287|船場カリー||카레|난바|難波|||d|kari 후나바카리 funabakari
2|meat|6194|10278|焼肉1129|야키니쿠1129|야키니쿠|난바|難波||||yakiniku1129
2|ramen|6174|10287|三田製麺所||면 요리|난바|難波|||d|미타세이멘쇼 mitaseimensho
2|sushi|6175|10296|大起水産 回転寿司|다이키 수산 회전스시|스시|난바|難波||||다이키스이산카이텐스시 daikisuisankaitensushi
2|curry|6179|10285|昔洋食 みつけ亭||양식|난바|難波||||mitsuke 무카시요쇼쿠미츠케테이 mukashiyoushokumitsuketei mukashiyoshokumitsuketei
2|curry|6165|10292|SUKIYAKI フジオ|SUKIYAKI 후지오|일식·식당|난바|難波||||sukiyaki fujio
2|ramen|6164|10298|白狐||우동|난바|難波||||뱟코 byakko
2|asian|6149|10304|STORM||중식|난바|難波
2|asian|6150|10295|KollaBo||한식|난바|難波
2|curry|6141|10297|good spoon||음식점|난바|難波|||d
2|curry|6128|10306|Sant-AnGeLo||이탈리안|난바|難波
2|meat|6612|10341|牛角|규 카쿠|야키니쿠|닛폰바시|近鉄日本橋|||d|gyu-kaku 우시카쿠 ushikaku
2|izakaya|6601|10316|日本一の串かつ 横綱||쿠시카츠|닛폰바시|近鉄日本橋||||no katsu 닛폰이치노쿠시카츠요코즈나 nipponichinokushikatsuyokozuna
2|izakaya|6566|10314|串かつおうじ なんば千日前店|쿠시카츠오지|쿠시카츠|난바|難波||||katsuouji nanba 쿠시카츠오지난바센니치마에텐 kushikatsuoujinanbasennichimaeten kushikatsuojinanbasennichimaeten
2|izakaya|6538|10338|磯丸水産||이자카야|난바|難波||||이소마루스이산 isomarusuisan
4|curry|10217|10535|くにき|쿠니키|음식점|히가시우메다|東梅田||||kuniki
2|cafe|6553|10317|LUCKY||카페·간식|난바|難波
2|izakaya|6612|10315|口八町 千日前店||이자카야|닛폰바시|近鉄日本橋||||쿠치하치마치센니치마에텐 kuchihachimachisennichimaeten
2|meat|6565|10380|つなぐ|츠나구|야키니쿠|닛폰바시|近鉄日本橋||||tsunagu
2|curry|6580|10348|Bloom Field DINING||음식점|닛폰바시|近鉄日本橋|07:00-10:00|||다이닝
2|sushi|6596|10376|うなぎ四代目菊川||장어|닛폰바시|近鉄日本橋|11:00-15:00,17:00-22:00|||unagi 우나기욘다이메키쿠카와 unagiyondaimekikukawa
2|curry|6585|10382|ALEGRIA||음식점|닛폰바시|近鉄日本橋
2|curry|6578|10382|しゃぶ輝||음식점|닛폰바시|近鉄日本橋||||shabu 샤부테루 shabuteru
2|curry|6567|10380|ひらやま|히라야마|일식·식당|닛폰바시|近鉄日本橋|17:00-22:30|||hirayama
2|curry|6566|10351|じぶんどき|지분도키|일식·식당|닛폰바시|近鉄日本橋|||d|jibundoki
2|okonomi|6596|10367|四代目 味乃家||오코노미·철판|닛폰바시|近鉄日本橋||||욘다이메아지카 yondaimeajika
2|sushi|6576|10377|香住蟹一番||해산물|닛폰바시|近鉄日本橋||||카스미카니이치반 kasumikaniichiban
2|sushi|6562|10381|明神丸||해산물|닛폰바시|近鉄日本橋|11:00-15:00,17:00-23:00|||묘진마루 myoujinmaru myojinmaru
2|sushi|6565|10371|鮨 銀座おのでら むすこ|스시 긴자오노데라 무스코|스시|닛폰바시|近鉄日本橋|11:30-22:30|||onodera musuko sushiginzaonoderamusuko
2|curry|6565|10359|月島もんじゃ くうや||음식점|닛폰바시|近鉄日本橋|11:30-22:30||d|monja kuuya 츠키시마몬자쿠야 tsukishimamonjakuuya tsukishimamonjakuya
2|curry|6582|10347|和ノ宮||음식점|닛폰바시|近鉄日本橋|11:30-22:30|||와노미야 wanomiya
2|izakaya|6556|10411|スタンドおがわ|스탄도오가와|이자카야|닛폰바시|近鉄日本橋||||sutandoogawa sutandogawa
2|okonomi|6539|10373|はつせ|하츠세|오코노미·철판|닛폰바시|近鉄日本橋||||hatsuse
2|izakaya|6542|10388|口八町||이자카야|닛폰바시|近鉄日本橋|||d|쿠치하치마치 kuchihachimachi
2|asian|6539|10359|餃子のかっちゃん|교자노캇찬|교자|난바|難波|||d|nokatchan gyouzanokatchan gyozanokatchan
2|okonomi|6541|10359|難波 粉もん太郎||오코노미·철판|난바|難波||||mon 난바코나몬타로우 nanbakonamontarou nanbakonamontaro
2|sushi|6541|10354|豪快立ち寿司||스시|난바|難波||||고카이타치스시 goukaitachisushi gokaitachisushi
2|okonomi|6541|10349|たこやき 八〇八||타코야키|난바|難波||||takoyaki 타코야키하치레이하치 takoyakihachireihachi
2|izakaya|6535|10313|ぎふや|기후야|이자카야|난바|難波|||d|gifuya
4|meat|10586|9840|1ポンドのステーキハンバーグタケル 阪急三番街店|1폰도노스테키한바구타케루|스테이크|우메다|大阪梅田||||1pondonosutekihanbagutakeru 1폰도노스테키한바구타케루한큐산반가이텐 1pondonosutekihanbagutakeruhankyuusanbangaiten 1pondonosutekihanbagutakeruhankyusanbangaiten
4|cafe|10474|9253|AOI NAPOLI OMBRA||카페·간식|오사카|大阪||||아오이
4|curry|10492|9060|出汁家浪庵||음식점|오사카|大阪||||다시카나미안 dashikanamian
4|curry|10450|9065|にいたか|니이타카|일식·식당|오사카|大阪|11:30-14:30,17:30-21:30|||niitaka
4|cafe|10432|9068|CAFFE PIAZZA DEL POPOLO||카페·간식|오사카|大阪||||피앗자
4|curry|10469|9071|新和食 みやけ||일식·식당|오사카|大阪||||miyake 신와쇼쿠미야케 shinwashokumiyake
4|cafe|10402|9430|陸カフェfika||카페·간식|오사카|大阪|10:00-21:00|||kafefika 리쿠카페fika rikukafefika
4|asian|10381|8983|餃子 立山||교자|오사카|大阪||||교자타테야마 gyouzatateyama gyozatateyama
4|sushi|10391|9063|ひろすし|히로스시|스시|오사카|大阪||||hirosushi
4|curry|10390|9073|Calm||음식점|오사카|大阪
4|izakaya|10384|9072|かがやきダイナー|카가야키다이나|이자카야|오사카|大阪||||kagayakidaina
4|ramen|10388|9074|麺酒場 零||면 요리|오사카|大阪||||멘사카바레이 mensakabarei
4|curry|10385|9037|浪速割烹 昇||일식·식당|오사카|大阪||||나니와캇포노보리 naniwakappounobori naniwakapponobori
4|curry|10382|8989|Alto Tritone||이탈리안|오사카|大阪
4|curry|10391|9467|ERICK SOUTH||카레|오사카|大阪
4|sushi|10394|9445|大阪泉佐野港 活鮨||스시|오사카|大阪||||오오사카이즈미사노코카츠스시 oosakaizumisanokoukatsusushi osakaizumisanokokatsusushi
3|curry|8291|11705|大衆食堂 てんぐ大ホール 谷町四丁目店||일식·식당|다니마치욘초메|谷町四丁目||||tengu horu 타이슈쇼쿠도텐구다이호루타니마치욘초메텐 taishuushokudoutengudaihorutanimachiyonchoumeten taishushokudotengudaihorutanimachiyonchometen
4|curry|10319|9542|キュッフェニューミュンヘン|큣페뉴뮨헨|음식점|오사카|大阪||||kyuffenyumyunhen
1|ramen|6110|9762|ラーメン|라멘|라멘|난바|難波||||ramen
1|meat|6103|9762|焼肉ごりら|야키니쿠고리라|야키니쿠|난바|難波||||gorira yakinikugorira
1|meat|6508|9994|栄洛亭||야키니쿠|난바|なんば||||사카에라쿠테이 sakaerakutei
1|curry|6504|9988|正起屋||음식점|난바|なんば||||세이오코시야 seiokoshiya
4|ramen|10974|10078|担々つけ麺ごまゴマ||라멘|나카쓰|中津||||tsuke gomagoma 々츠케멘고마고마 tsukemengomagoma
4|ramen|10961|10093|らー麺藤平||면 요리|나카쓰|中津||||라멘후지히라 ramenfujihira
4|curry|10774|10373|オリビエ・ル・フランソワ|오리비에・루・후란소와|음식점|나카자키초|中崎町||||oribie ru furansowa
4|cafe|10822|10458|Anifa||카페·간식|나카자키초|中崎町
4|cafe|10838|10486|カフェギャラリーきのね|카페갸라리키노네|카페·간식|나카자키초|中崎町||||kafegyararikinone
4|curry|10748|10714|力餅食堂 中崎店||일식·식당|나카자키초|中崎町||||치카라모치쇼쿠도나카사키텐 chikaramochishokudounakasakiten chikaramochishokudonakasakiten
4|curry|10732|10686|でん 中崎店||카레|나카자키초|中崎町||||den 덴나카사키텐 dennakasakiten
4|asian|10732|10681|佳集||중식|나카자키초|中崎町||||케이슈우 keishuu keishu
2|sushi|6645|10553|鮨八三郎||스시|닛폰바시|近鉄日本橋||||스시하치산로우 sushihachisanrou sushihachisanro
4|ramen|10570|9753|げんこつ|겐코츠|라멘|우메다|大阪梅田|11:00-24:30|||genkotsu
4|izakaya|9784|9771|串かつだるま|쿠시카츠다루마|쿠시카츠|기타신치|北新地|||d|katsudaruma kushikatsudaruma
4|sushi|10453|10261|すし一心||스시|우메다|大阪梅田||||sushi 스시잇신 sushiisshin
2|okonomi|6521|10340|たこ焼道楽わなか 千日前本店|타코야키 와나카|타코야키|난바|難波||||takoyaki wanaka tako wanaka 타코쇼도라쿠와나카센니치마에혼텐 takoshoudourakuwanakasennichimaehonten takoshodorakuwanakasennichimaehonten
2|curry|6435|10324|そば松屋||음식점|난바|難波||||soba 소바마츠야 sobamatsuya
2|izakaya|6425|10349|串カツさくら本店|쿠시카츠사쿠라본점|쿠시카츠|난바|難波||||katsusakura 쿠시카츠사쿠라혼텐 kushikatsusakurahonten
1|curry|6632|10239|自由軒|지유켄|카레|난바|なんば|||d|jiyuken 지유노키 jiyuunoki jiyunoki
4|curry|10309|10357|たらふく|타라후쿠|일식·식당|히가시우메다|東梅田|||d|tarafuku
4|sushi|10358|10266|虎寿司||스시|히가시우메다|東梅田||||토라스시 torasushi
4|izakaya|10289|10263|豚の晴れぶたい||이자카야|히가시우메다|東梅田||||no rebutai 부타노하레부타이 butanoharebutai
4|curry|10342|10250|やえがき|야에가키|음식점|히가시우메다|東梅田||||yaegaki
4|meat|10305|10255|梅田明月館 堂山店||야키니쿠|히가시우메다|東梅田|11:30-23:00|||우메다메이게츠칸도야마텐 umedameigetsukandouyamaten umedameigetsukandoyamaten
4|curry|10143|10262|知慕里||일식·식당|히가시우메다|東梅田||||치사토 chisato
4|sushi|9967|10066|桃栄ビル||해산물|히가시우메다|東梅田|11:00-14:00,17:00-20:00|||unagi naruse biru 토에이비루 toueibiru toeibiru
4|curry|10022|10330|民芸茶屋 豆狸||일식·식당|히가시우메다|東梅田||||민게이차야마메타누키 mingeichayamametanuki
2|curry|6626|10450|フグ料理専門店 勇吉||음식점|닛폰바시|近鉄日本橋||||fugu 후구료리센몬텐유키치 fuguryourisenmontenyuukichi fuguryorisenmontenyukichi
2|izakaya|6615|10414|八番||이자카야|닛폰바시|近鉄日本橋||||하치반 hachiban
2|meat|6546|10567|楽洛亭||야키니쿠|닛폰바시|日本橋||||라쿠라쿠테이 rakurakutei
2|meat|6567|10426|月島屋||야키니쿠|닛폰바시|近鉄日本橋||||츠키시마야 tsukishimaya
2|curry|6559|10453|福太郎本店|후쿠타로본점|음식점|닛폰바시|近鉄日本橋|17:00-24:30|||fukutaro honten 후쿠타로혼텐 fukutarouhonten
1|curry|6641|10089|蓬莱瑞翠||음식점|난바|なんば||||호라이미즈미도리 houraimizumidori horaimizumidori
1|curry|6647|10170|磯丸水産 なんばセンター街店||일식·식당|난바|なんば||||isomaru nanbasenta 이소마루스이산난바센타가이텐 isomarusuisannanbasentagaiten
1|asian|6647|10126|551蓬莱 本店|551호라이|중식|난바|なんば||||551 horai 551horai 551호라이혼텐 551houraihonten 551horaihonten
2|curry|6518|10422|一米||음식점|닛폰바시|近鉄日本橋||||이치메토루 ichimetoru
2|curry|6442|10392|たか鳥||음식점|난바|難波|||d|taka 타카토리 takatori
2|ramen|6372|10400|麺屋のスた|멘야노스타|면 요리|난바|難波||||nosta nosuta menyanosuta
2|ramen|6471|10624|らーめん天地人||라멘|닛폰바시|日本橋||||ramen 라멘텐치진 ramentenchijin
2|curry|6343|10421|かうぼーい|카우보이|음식점|난바|難波||||kauboi
1|asian|6313|10027|蓬莱|호라이|중식|난바|難波||||hourai horai
2|ramen|6302|10504|三豊麺 なんば日本橋店||면 요리|난바|難波||||nanba 미토요멘난바니혼바시텐 mitoyomennanbanihonbashiten
2|curry|6363|10487|なみ一７||음식점|난바|難波||||nami 7 나미이치7 namiichi7
2|curry|6371|10544|マッチョ 難波千日前店|맛초|음식점|난바|難波||||matcho 맛초난바센니치마에텐 matchonanbasennichimaeten
1|sushi|6567|9967|寿司処高雄||스시|난바|なんば||||스시쇼타카오 sushishotakao
1|curry|6774|10192|栄華亭||음식점|난바|なんば||||에이가테이 eigatei
1|curry|6779|10298|赤鬼|도톤보리 아코니 (Takoyaki)|일식·식당|닛폰바시|近鉄日本橋|10:00-22:00|||dotonbori akoni (takoyaki) 아카오니 akaoni
1|curry|6824|10232|とらちゃん|토라찬|음식점|난바|なんば||||torachan
2|sushi|6844|10635|ふぐ鍋屋||해산물|닛폰바시|日本橋||||fugu 후구나베야 fugunabeya
1|izakaya|6802|10167|新世界日本一の串かつ横綱||쿠시카츠|난바|なんば||||no katsu 신세카이닛폰이치노쿠시카츠요코즈나 shinsekainipponichinokushikatsuyokozuna
1|sushi|6814|10247|法善寺山かづ|호젠지 야마카즈|장어|난바|なんば||||hozenji yamakazu hozenjiyamakazu kazu 호젠지산카즈 houzenjisankazu hozenjisankazu
1|izakaya|6808|10214|さかな屋さんの 居酒屋さん|사카나야산노 이자카야산|이자카야|난바|なんば||||sakana sanno san sakanayasannoizakayasan
1|cafe|6856|10289|TokiToki 道頓堀店|TokiToki 도톤보리점|카페·간식|닛폰바시|近鉄日本橋|12:00-20:00|||tokitokiescape TokiToki도톤보리텐 tokitokidoutonboriten tokitokidotonboriten
1|izakaya|6885|10307|新世界串カツだるま|신세카이쿠시카츠다루마|쿠시카츠|닛폰바시|近鉄日本橋|11:30-22:30|||kushikatsu daruma katsudaruma shinsekaikushikatsudaruma
1|curry|6886|10527|たこ梅|타코메 the Oldest and Most Traditional 오사카 오덴 specialist|음식점|닛폰바시|日本橋|17:00-22:50|||takoume -the oldest and most traditional osaka-oden specialist- takoume tako takome
0|ramen|7375|10247|うどんちり にし家本店||우동|신사이바시|心斎橋||||udonchiri nishiya udonchiri nishi 우돈치리니시카혼텐 udonchirinishikahonten
0|curry|7364|10228|中央軒||음식점|신사이바시|心斎橋|||d|chuoken 추오노키 chuuounoki chuonoki
3|curry|8303|11042|てんぷら廣長||음식점|사카이스지혼마치|堺筋本町||||tenpura 텐푸라히로시초우 tenpurahiroshichou tenpurahiroshicho
0|curry|7896|11273|A la Maison||음식점|마쓰야마치|松屋町||||마이손
0|curry|7330|9858|はり重||음식점|요쓰바시|四ツ橋||||hari 하리오모 hariomo
0|sushi|6809|8966|寿し寅||스시|사쿠라가와|桜川||||스시토라 sushitora
5|curry|4522|11835|いせや食堂|이세야식당|일식·식당|아베노바시|大阪阿部野橋||||iseya 이세야쇼쿠도우 iseyashokudou iseyashokudo
5|izakaya|5148|10600|新世界かわち屋本店|신세카이카와치야본점|쿠시카츠|도부쓰엔마에|動物園前|11:00-24:00|||kawachi 신세카이카와치야혼텐 shinsekaikawachiyahonten
5|curry|5052|10602|新世界パプリカ食堂|신세카이파푸리카식당|일식·식당|도부쓰엔마에|動物園前||||shinsekai paprika papurika 신세카이파푸리카쇼쿠도우 shinsekaipapurikashokudou shinsekaipapurikashokudo
5|curry|5384|11305|マルミヤ食堂|마루미야식당|일식·식당|텐노지|天王寺||||marumiya 마루미야쇼쿠도우 marumiyashokudou marumiyashokudo
5|curry|5309|11674|御参詣者休憩所||음식점|텐노지|天王寺||||고산케이샤큐케이쇼 gosankeishakyuukeisho gosankeishakyukeisho
0|curry|8131|9745|WINE PLANET||음식점|혼마치|本町|00:00-01:00,17:00-24:00
0|meat|7063|9499|5 Minamori||야키니쿠|요쓰바시|四ツ橋||||미나모리
0|asian|7171|9554|Chao Lua||아시안|요쓰바시|四ツ橋||||차오
0|curry|7374|9429|カレー屋さん|카레야산|카레|니시오하시|西大橋|||d|kare san kareyasan
0|ramen|7402|9352|かすうどん屋さん|카스돈야산|우동|니시오하시|西大橋||||kasuudon san kasuudonyasan kasudonyasan
5|meat|4227|10227|板前焼肉一斗||야키니쿠|도부쓰엔마에|動物園前||||이타마에야키니쿠이치토 itamaeyakinikuichito
4|meat|9520|9990|ELTRO KOBE||스테이크|오에바시|大江橋||||코베
5|curry|4883|11108|ソライロキッチン|소라이로킷친|음식점|텐노지|天王寺||||sorairokitchin
5|curry|4801|11209|青いナポリ イン・ザ・パーク||이탈리안|텐노지|天王寺||||inapori in za paku 아오이나포리인・자・파쿠 aoinaporiin za paku
0|cafe|8006|10664|ラ・ヴィド・クロワッサン|라・비도・쿠로왓산|카페·간식|사카이스지혼마치|堺筋本町||||la vie de croissant ra vido kurowassan
0|cafe|7337|8825|SALOO||카페·간식|니시나가호리|西長堀
5|curry|5343|10998|天王殿||일식·식당|에비스초|恵美須町||||텐노도노 tennoudono tennodono
4|curry|10874|10198|ハライッパイ|하라잇파이|음식점|나카자키초|中崎町||||hara ippai haraippai
4|curry|10859|10196|イタメシヤ エイト|이타메시야 에이토|이탈리안|나카자키초|中崎町||||itameshiya eito
5|curry|4243|10132|割烹・仕出し料理 大宗||일식·식당|도부쓰엔마에|動物園前||||캇포・시다시료리타이소우 kappou shidashiryouritaisou kappo shidashiryoritaiso
5|curry|4258|10568|鯛よし百番|타이요시햐쿠반|일식·식당|아베노|阿倍野||||taiyoshihyakuban k069800 yoshi
5|curry|4311|10583|あっちち本舗 飛田新地本店|앗치치 혼포|음식점|아베노|阿倍野||||acchichi honpo acchichi atchichi 앗치치혼포히다신치혼텐 atchichihonpohidashinchihonten
3|curry|8120|13232|さかみちのワイン食堂|사카미치노와인식당|일식·식당|모리노미야|森ノ宮||||sakamichinowain 사카미치노와인쇼쿠도우 sakamichinowainshokudou sakamichinowainshokudo
3|asian|8102|13418|餃子の王将|교자노 오쇼|교자|모리노미야|森ノ宮|||d|gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
3|ramen|8132|14155|揚子江ラーメン|요스코라멘|라멘|모리노미야|森ノ宮|||d|ramen yousukouramen yosukoramen
3|izakaya|8084|13422|居心伝||이자카야|모리노미야|森ノ宮|||d|쿄신덴 kyoshinden
3|curry|8113|13969|海力||음식점|모리노미야|森ノ宮||||우미료쿠 umiryoku
3|curry|8143|14147|木の芽||음식점|모리노미야|森ノ宮||||키노메 kinome
3|ramen|7786|13593|三谷製麺所||면 요리|모리노미야|森ノ宮||||미타니세이멘쇼 mitaniseimensho
3|sushi|8116|13109|アスショク|아스쇼쿠|스시|모리노미야|森ノ宮||||asushoku
3|ramen|8157|13913|究極ラーメン||라멘|모리노미야|森ノ宮||||ramen 큐쿄쿠라멘 kyuukyokuramen kyukyokuramen
3|curry|8122|13840|ふうふう|후후우|음식점|모리노미야|森ノ宮||||fuufuu fufu
3|asian|9215|13709|ジャイ|자이|아시안|교바시|京橋||||jay jai
3|asian|9227|13726|山藤飯店||중식|교바시|京橋||||야마후지한텐 yamafujihanten
3|curry|8132|14163|大ちゃん||음식점|모리노미야|森ノ宮||||chan 다이찬 daichan
3|sushi|8138|14146|長兵衛寿司||스시|모리노미야|森ノ宮||||초베에스시 choubeesushi chobeesushi
3|ramen|8127|13243|得正 森ノ宮店||면 요리|모리노미야|森ノ宮||||토쿠타다시모리노미야텐 tokutadashimorinomiyaten
3|curry|9014|13073|SAKURA DINING||음식점|오사카비즈니스파크|大阪ビジネスパーク||||사쿠라 다이닝
3|izakaya|7790|13577|笑|왓하|이자카야|모리노미야|森ノ宮||||wahha 에미 emi
3|ramen|8071|13374|亀王||라멘|모리노미야|森ノ宮||||카메오우 kameou kameo
3|curry|8127|13243|得正||일식·식당|모리노미야|森ノ宮|||d|토쿠타다시 tokutadashi
3|curry|8017|13321|札幌スープカレーJACK FC森ノ宮店|삿포로스푸카레JACK FC모리노미야점|카레|모리노미야|森ノ宮||||soupcurry jack supukarejack fc no 삿포로스푸카레JACKFC모리노미야텐 sapporosupukarejackfcmorinomiyaten
3|ramen|9176|13121|麺匠 慶次||면 요리|오사카비즈니스파크|大阪ビジネスパーク||||멘타쿠미케이지 mentakumikeiji
3|izakaya|9287|13798|竹しま||이자카야|교바시|京橋||||shima 타케시마 takeshima
3|izakaya|7685|13453|ぱぴぷぺぽ|파피푸페포|이자카야|모리노미야|森ノ宮||||papipupepo
3|cafe|8919|13234|gram||카페·간식|오사카조코엔|大阪城公園|||d
3|curry|8876|13238|アロハフードホール ショーギ|아로하후도호루 쇼기|음식점|오사카조코엔|大阪城公園||||aloha food hall sho-gi arohafudohoru shogi
3|curry|8906|13263|Italian Dining NATURA||이탈리안|오사카조코엔|大阪城公園||||다이닝 나츠라
3|curry|8896|13233|名代 千房|나다이 치보|일식·식당|오사카조코엔|大阪城公園||||nadai chibo 나다이센보우 nadaisenbou nadaisenbo
3|curry|9176|13090|櫻家咖喱本舗|사쿠라야 카레|음식점|오사카비즈니스파크|大阪ビジネスパーク||||sakuraya curry 사쿠라카혼포 sakurakahonpo
3|cafe|8862|13337|テイスト オブ ザ ランドマークスクエア オオサカ|테이스토 오부 자 란도마쿠스쿠에아 오오사카|카페·간식|오사카조코엔|大阪城公園||||taste of the landmark square osaka teisuto obu za randomakusukuea oosaka teisutobuzarandomakusukueaosaka
3|okonomi|8870|13307|たこ焼道楽わなか|타코야키 도라쿠 와나카|타코야키|오사카조코엔|大阪城公園||||takoyaki doraku wanaka tako wanaka 타코쇼도라쿠와나카 takoshoudourakuwanaka takoshodorakuwanaka
3|cafe|8913|13248|駅前パーラー|에키마에 parlor|카페·간식|오사카조코엔|大阪城公園||||ekimae parlor 에키마에파라 ekimaepara
3|curry|8895|13323|さち福や|사치후쿠야|일식·식당|오사카조코엔|大阪城公園|||d|sachifukuya sachi ya
3|izakaya|8900|13307|かつ満|카츠마|쿠시카츠|오사카조코엔|大阪城公園||||katsuma katsu 카츠미츠루 katsumitsuru
3|ramen|8001|13357|しあわせのらーめんミゥ|시아와세노라멘미우|라멘|모리노미야|森ノ宮||||shiawasenoramenmiu
3|cafe|8105|13041|Sa Salu||카페·간식|모리노미야|森ノ宮|10:00-20:00
3|cafe|8108|13205|Cafe195||카페·간식|모리노미야|森ノ宮
3|asian|7778|13642|瑛月||중식|모리노미야|森ノ宮||||아키라츠키 akiratsuki
3|okonomi|7772|13573|たっくん|탓쿤|오코노미·철판|모리노미야|森ノ宮||||takkun
3|curry|7791|13571|酒とごはん キキ||일식·식당|모리노미야|森ノ宮||||togohan kiki 사케토고한키키 saketogohankiki
3|izakaya|8001|13430|旬菜台所ほのか||이자카야|모리노미야|森ノ宮||||honoka 슌사이다이도코로호노카 shunsaidaidokorohonoka
3|izakaya|7996|13430|酒房 まえだ||이자카야|모리노미야|森ノ宮||||maeda 사케보마에다 sakeboumaeda sakebomaeda
3|meat|7993|13430|なにわホルモン 宋||야키니쿠|모리노미야|森ノ宮||||naniwahorumon 나니와호루몬소우 naniwahorumonsou naniwahorumonso
3|izakaya|7989|13430|串カツ おいでおいで|쿠시카츠 오이데오이데|쿠시카츠|모리노미야|森ノ宮||||katsu oideoide kushikatsuoideoide
3|izakaya|7985|13430|とり平||이자카야|모리노미야|森ノ宮||||tori 토리타이라 toritaira
3|meat|7956|13432|キョロちゃん|쿄로찬|야키니쿠|모리노미야|森ノ宮||||kyorochan
3|asian|8088|13421|餃子食堂 マルケン|교자식당 마루켄|교자|모리노미야|森ノ宮||||maruken 교자쇼쿠도마루켄 gyouzashokudoumaruken gyozashokudomaruken
3|izakaya|8034|13427|鳥貴族 森ノ宮店|토리키조쿠|야키토리|모리노미야|森ノ宮||||torikizoku 토리키조쿠모리노미야텐 torikizokumorinomiyaten
3|ramen|8094|13420|麺屋 三喜||면 요리|모리노미야|森ノ宮||||멘야산키 menyasanki
3|curry|7737|13827|長崎 雲仙屋||일식·식당|모리노미야|森ノ宮||||나가사키운젠야 nagasakiunzenya
3|cafe|8088|13075|食堂カフェpotto × タニタカフェ|식당카페potto × 타니타카페|카페·간식|모리노미야|森ノ宮||||kafepotto tanitakafe 쇼쿠도카페potto카케루타니타카페 shokudoukafepottokakerutanitakafe shokudokafepottokakerutanitakafe
3|curry|7780|13630|Buddha||음식점|모리노미야|森ノ宮||||buddha online
3|curry|8882|13244|大阪城下町|오사카 조카마치|음식점|오사카조코엔|大阪城公園||||osaka jokamachi 오오사카조카마치 oosakajoukamachi
3|asian|7665|13244|純華桜||중식|다마쓰쿠리|玉造||||준하나사쿠라 junhanasakura
3|cafe|7633|13273|Kitty Sweets||카페·간식|다마쓰쿠리|玉造
3|ramen|8154|13981|ぺこぺこ|페코페코|면 요리|모리노미야|森ノ宮||||pekopeko
3|cafe|8155|13956|ドレミ|도레미|카페·간식|모리노미야|森ノ宮|||d|doremi
3|curry|8155|13947|三拍子||일식·식당|모리노미야|森ノ宮||||산뵤시 sanbyoushi sanbyoshi
3|curry|7991|13424|風街TACOS||양식|모리노미야|森ノ宮||||카제가이TACOS kazegaitacos
3|curry|8885|13260|Miyabi An||음식점|오사카조코엔|大阪城公園||||미야비
3|curry|8114|13985|トラットリア・ロクダイ|토랏토리아・로쿠다이|이탈리안|모리노미야|森ノ宮||||torattoria rokudai
3|curry|9293|13124|Dynamic Kitchen & Bar 燦 －SUN－ OBPツインタワー店|Dynamic 키친 & 바 슨 OBP Twin Tower|일식·식당|오사카비즈니스파크|大阪ビジネスパーク||||dynamic kitchen & bar sun obp twin tower dynacjapan dynamic kitchen bar sun obptsuintawa DynamicKitchen&Bar-SUN-OBP츠인타와텐 dynamickitchen bar sun obptsuintawaten
3|izakaya|8049|13416|酔楽||이자카야|모리노미야|森ノ宮||||요이라쿠 yoiraku
3|izakaya|8045|13416|翁庵||이자카야|모리노미야|森ノ宮||||오안 ouan oan
3|izakaya|8042|13417|むらかみ|무라카미|이자카야|모리노미야|森ノ宮||||murakami
3|izakaya|8074|13408|大御所||이자카야|모리노미야|森ノ宮||||오오고쇼 oogosho ogosho
3|izakaya|8090|13405|串満|쿠시만|이자카야|모리노미야|森ノ宮||||kushiman 쿠시미츠루 kushimitsuru
3|izakaya|8097|13411|酒ノ宮||이자카야|모리노미야|森ノ宮||||사케노미야 sakenomiya
3|ramen|8114|13411|油そば・まぜそば ロマン|아부라소바・마제소바 로만|라멘|모리노미야|森ノ宮||||soba mazesoba roman aburasoba mazesobaroman
3|curry|8121|13408|ほっこり瓢箪島||일식·식당|모리노미야|森ノ宮||||hokkori 홋코리효탄지마 hokkorihyoutanjima hokkorihyotanjima
3|meat|8125|13204|まるよし|마루요시|야키니쿠|모리노미야|森ノ宮|||d|maruyoshi
3|izakaya|8124|13217|力虎||이자카야|모리노미야|森ノ宮||||치카라토라 chikaratora
3|curry|8124|13222|美味美||일식·식당|모리노미야|森ノ宮||||비미비 bimibi
3|cafe|8122|13227|motto||카페·간식|모리노미야|森ノ宮||||못토
3|izakaya|8125|13228|一揚一杯||이자카야|모리노미야|森ノ宮||||이치아게이치하이 ichiageichihai
3|curry|8125|13166|洋食とビール フレンドシップ|양식토비루 후렌도싯푸|양식|모리노미야|森ノ宮||||tobiru furendoshippu 요쇼쿠토비루후렌도싯푸 youshokutobirufurendoshippu yoshokutobirufurendoshippu
3|cafe|7962|13824|PLANT-BASED CAFE ANDPON||카페·간식|모리노미야|森ノ宮||||카페
3|ramen|8085|13374|らーめん亀王||라멘|모리노미야|森ノ宮|||d|ramen 라멘카메오우 ramenkameou ramenkameo
3|ramen|8055|13439|ペペロンチーノ専門店ぺろん||라멘|모리노미야|森ノ宮||||peperonchino peron 페페론치노센몬텐페론 peperonchinosenmontenperon
3|asian|8114|13410|あかまつ|아카마츠|중식|모리노미야|森ノ宮||||akamatsu
3|curry|7911|13438|BAOBAB||음식점|모리노미야|森ノ宮
3|meat|7916|13452|国産黒毛和牛牛とろ亭森ノ宮店||야키니쿠|모리노미야|森ノ宮||||toro no 코쿠산쿠로게와규시토로테이모리노미야텐 kokusankurogewagyuuushitoroteimorinomiyaten kokusankurogewagyuushitoroteimorinomiyaten
3|asian|7856|13504|福々亭||한식|모리노미야|森ノ宮||||후쿠々친 fuku chin
3|cafe|7800|13467|かえるスタンド|카에루스탄도|카페·간식|모리노미야|森ノ宮||||kaerusutando
3|cafe|7778|13653|THE BLUE DONUT 森ノ宮の青いドーナツカフェ||카페·간식|모리노미야|森ノ宮||||the blue donut no no idonatsukafe THEBLUEDONUT모리노미야노아오이도나츠카페 thebluedonutmorinomiyanoaoidonatsukafe
3|curry|7429|13330|五苑|야키니쿠 고엔|음식점|다마쓰쿠리|玉造|||d|yakiniku goen
3|cafe|8319|13230|アールベイカー|아루베이카|카페·간식|모리노미야|森ノ宮||||r baker arubeika
3|curry|8828|13288|キャッスルガーデンOSAKA|캿스루가덴OSAKA|프렌치|오사카조코엔|大阪城公園||||castle garden osaka kyassurugadenosaka
1|curry|6678|10350|サイゼリヤ 千日前アムザ|사이제리아|이탈리안|닛폰바시|近鉄日本橋|11:00-23:00|||saizeriya 사이제리야 이탈리안 사이제리야센니치마에아무자 saizeriyasennichimaeamuza
2|curry|6733|10630|サイゼリヤ 大阪日本橋駅前|사이제리아|이탈리안|닛폰바시|日本橋|11:00-26:00|||saizeriya 사이제리야 이탈리안 사이제리야오오사카니혼바시에키마에 saizeriyaoosakanihonbashiekimae saizeriyaosakanihonbashiekimae
1|curry|6956|10120|サイゼリヤ 心斎橋GATE|사이제리아|이탈리안|난바|なんば|11:00-26:00|||saizeriya 사이제리야 이탈리안 사이제리야신사이바시GATE saizeriyashinsaibashigate
0|curry|7700|10124|サイゼリヤ 北心斎橋|사이제리아|이탈리안|신사이바시|心斎橋|10:00-23:00|||saizeriya 사이제리야 이탈리안 사이제리야키타신사이바시 saizeriyakitashinsaibashi
0|curry|8228|10511|サイゼリヤ 堺筋本町|사이제리아|이탈리안|사카이스지혼마치|堺筋本町|11:00-24:00|||saizeriya 사이제리야 이탈리안 사이제리야사카이스지혼초우 saizeriyasakaisujihonchou saizeriyasakaisujihoncho
4|curry|10391|10063|サイゼリヤ 梅田楽天地ビル|사이제리아|이탈리안|우메다|大阪梅田|10:00-29:00|||saizeriya 사이제리야 이탈리안 사이제리야우메다라쿠텐치비루 saizeriyaumedarakutenchibiru
5|curry|4443|11421|サイゼリヤ 阿倍野橋|사이제리아|이탈리안|아베노바시|大阪阿部野橋|10:00-24:00|||saizeriya 사이제리야 이탈리안 사이제리야아베노바시 saizeriyaabenobashi
4|curry|9876|9171|サイゼリヤ 大阪ガーデンシティ店|사이제리아|이탈리안|니시우메다|西梅田|10:00-23:00|||saizeriya 사이제리야 이탈리안 사이제리야오오사카가덴시티텐 saizeriyaoosakagadenshititen saizeriyaosakagadenshititen
5|curry|5512|10542|サイゼリヤ 堺筋浪速警察署前|사이제리아|이탈리안|에비스초|恵美須町|11:00-23:00|||saizeriya 사이제리야 이탈리안 사이제리야사카이스지나니와케이사츠쇼마에 saizeriyasakaisujinaniwakeisatsushomae
5|curry|4592|11178|サイゼリヤ あべのキューズタウン|사이제리아|이탈리안|텐노지|天王寺|10:00-24:00|||saizeriya 사이제리야 이탈리안 사이제리야아베노큐즈타운 saizeriyaabenokyuzutaun
1|curry|6644|9518|サイゼリヤ なんばOCAT|사이제리아|이탈리안|JR난바|JR難波|10:00-23:00|||saizeriya 사이제리야 이탈리안 사이제리야난바OCAT saizeriyananbaocat
0|curry|7255|9880|サイゼリヤ BIG STEP|사이제리아|이탈리안|요쓰바시|四ツ橋|11:00-23:00|||saizeriya 사이제리야 이탈리안 사이제리야BIGSTEP saizeriyabigstep
4|curry|9860|9904|サイゼリヤ 大阪駅前第3ﾋﾞﾙ|사이제리아|이탈리안|기타신치|北新地|10:00-23:00|||saizeriya 사이제리야 이탈리안 사이제리야오오사카에키마에다이3비루 saizeriyaoosakaekimaedai3biru saizeriyaosakaekimaedai3biru
4|curry|10262|10414|サイゼリヤ 梅田東|사이제리아|이탈리안|히가시우메다|東梅田|11:00-24:00|||saizeriya 사이제리야 이탈리안 사이제리야우메다히가시 saizeriyaumedahigashi
4|curry|10557|10220|サイゼリヤ|사이제리아|이탈리안|우메다|大阪梅田|||d|saizeriya 사이제리야 이탈리안
3|curry|9264|13163|サイゼリヤ OBPツイン21|사이제리아|이탈리안|오사카비즈니스파크|大阪ビジネスパーク|10:00-23:00|||saizeriya 사이제리야 이탈리안 사이제리야OBP츠인21 saizeriyaobptsuin21
2|meat|6109|10573|マクドナルド 日本橋三丁目店‎|맥도날드|버거|난바|難波||||mcdonalds mcdonald's makudonarudo 마쿠도나루도니혼바시산초메텐‎ makudonarudonihonbashisanchoumeten makudonarudonihonbashisanchometen
0|cafe|8074|8599|珈琲館茶考||카페·간식|아와자|阿波座||||코히칸차코우 kohikanchakou kohikanchako
0|meat|8560|9712|モスバーガー 靱本町店|모스버거|버거|혼마치|本町|07:00-22:00|||mos burger mos burger mosu bahga 모스바가우츠보혼마치텐 mosubagautsubohonmachiten
4|cafe|9088|9855|Seattle's Best Coffee 淀屋橋住友ビル店||카페·간식|히고바시|肥後橋||||seattle's best coffee Seattle'sBestCoffee요도야바시스미토모비루텐 seattle sbestcoffeeyodoyabashisumitomobiruten
1|cafe|6511|10194|スターバックス|스타벅스|카페·간식|난바|難波|||d|starbucks coffee starbucks sutabakkusu 스타밧쿠스
4|meat|11058|11115|マクドナルド 天神橋筋六丁目店|맥도날드|버거|나카자키초|中崎町||||mcdonalds mcdonald's makudonarudo 마쿠도나루도텐진바시스지로쿠초메텐 makudonarudotenjinbashisujirokuchoumeten makudonarudotenjinbashisujirokuchometen
4|curry|11113|11095|やよい軒天六店|야요이켄|음식점|나카자키초|中崎町||||yayoiken 야요이노키텐로쿠텐 yayoinokitenrokuten
2|meat|6287|10097|マクドナルド なんばパークス駅前店|맥도날드|버거|난바|難波||||mcdonalds mcdonald's makudonarudo 마쿠도나루도난바파쿠스에키마에텐 makudonarudonanbapakusuekimaeten
0|meat|7064|8626|マクドナルド|맥도날드|버거|시오미바시|汐見橋|||d|mcdonalds mcdonald's makudonarudo 마쿠도나루도
0|curry|7051|9279|ほっかほっか亭 南堀江店|홋카홋카 테이|일식·식당|사쿠라가와|桜川||||hokka-hokka tei hokkahokka-tei 홋카홋카친미나미호리에텐 hokkahokkachinminamihorieten
0|curry|6419|7805|吉野家 大正店|요시노야|음식점|시오미바시|汐見橋||||yoshinoya yoshinoya yoshinoya 요시노야타이쇼텐 yoshinoyataishouten yoshinoyataishoten
4|curry|11056|10944|更科||일식·식당|나카자키초|中崎町|||d|사라시나 sarashina
4|curry|10937|11098|吉野家 天神橋六丁目店|요시노야|음식점|덴마|天満||||yoshinoya yoshinoya yoshinoya 요시노야텐진바시로쿠초메텐 yoshinoyatenjinbashirokuchoumeten yoshinoyatenjinbashirokuchometen
4|asian|11167|11110|餃子の王将|교자노오쇼|교자|나카자키초|中崎町|11:00-22:30||d|gyoza no ohsho osho 오쇼 gyoza no ohsho gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
0|curry|7367|7864|ご馳走屋惣兵衛 大阪西店||음식점|니시나가호리|西長堀||||고치소야소효에오오사카니시텐 gochisouyasouhyoueoosakanishiten gochisoyasohyoeosakanishiten
0|cafe|7469|7820|サンドイッチ 九条店|산도잇치|카페·간식|니시나가호리|西長堀||||산도잇치쿠조텐 sandoitchikujouten sandoitchikujoten
0|curry|7439|7802|君と米||일식·식당|니시나가호리|西長堀|18:00-27:00|||키미토베이 kimitobei
0|meat|7477|7829|九条アジヨシ||야키니쿠|니시나가호리|西長堀||||쿠조아지요시 kujouajiyoshi kujoajiyoshi
0|ramen|7455|7816|九条亭||라멘|니시나가호리|西長堀||||쿠조친 kujouchin kujochin
0|curry|7416|7819|吉林菜館||음식점|니시나가호리|西長堀||||키츠린사이칸 kitsurinsaikan
0|cafe|7588|7909|喫茶・軽食 スリム||카페·간식|니시나가호리|西長堀||||킷사・케이쇼쿠스리무 kissa keishokusurimu
0|curry|7442|7805|大入屋||일식·식당|니시나가호리|西長堀||||오오이리야 ooiriya oiriya
0|ramen|7450|7813|麺富天洋 九条本店||면 요리|니시나가호리|西長堀||||멘토미텐요쿠조혼텐 mentomitenyoukujouhonten mentomitenyokujohonten
4|curry|10525|11128|ケンタッキーフライドチキン|KFC|음식점|오기마치|扇町|||d|kfc kentucky 켄터키 kfc kentakki furaidochikin 켄탓키후라이도치킨
3|meat|9038|11674|マクドナルド|맥도날드|버거|덴마바시|天満橋|||d|mcdonalds mcdonald's makudonarudo 마쿠도나루도
0|curry|7300|8361|ほっかほっか亭 南堀江4丁目店|홋카홋카 테이|음식점|니시나가호리|西長堀||||hokka-hokka tei hokkahokka-tei 홋카홋카친미나미호리에4초메텐 hokkahokkachinminamihorie4choumeten hokkahokkachinminamihorie4chometen
0|curry|7313|8154|まぐろの鉄人||일식·식당|니시나가호리|西長堀||||마구로노테츠진 maguronotetsujin
0|curry|6536|8040|いちゃりば|이차리바|일식·식당|시오미바시|汐見橋||||ichariba
0|curry|6549|8020|だるまや酒蔵||일식·식당|시오미바시|汐見橋||||다루마야사카구라 darumayasakagura
0|curry|6692|7928|吉鳥 大正駅前店||일식·식당|시오미바시|汐見橋||||요시토리타이쇼에키마에텐 yoshitoritaishouekimaeten yoshitoritaishoekimaeten
0|cafe|6706|7935|来夢||카페·간식|시오미바시|汐見橋||||라이유메 raiyume
0|izakaya|6550|8037|王道居酒屋のりを 大正店||이자카야|시오미바시|汐見橋||||오도이자카야노리오타이쇼텐 oudouizakayanoriotaishouten odoizakayanoriotaishoten
4|curry|10736|10621|松屋|마츠야|음식점|나카자키초|中崎町|||d|matsuya 마쓰야 matsuya
0|curry|6596|7832|宮本むなし JR大正駅前店|미야모토 무나시|일식·식당|시오미바시|汐見橋||||miyamoto munashi miyamoto munashi 미야모토무나시JR타이쇼에키마에텐 miyamotomunashijrtaishouekimaeten miyamotomunashijrtaishoekimaeten
1|curry|6185|9816|すき家|스키야|음식점|난바|難波|||d|sukiya sukiya sukiya 스키카 sukika
0|meat|7831|10130|マクドナルド|맥도날드|버거|신사이바시|心斎橋|||d|mcdonalds mcdonald's makudonarudo 마쿠도나루도
0|curry|7481|10119|松屋 心斎橋店|마츠야|음식점|신사이바시|心斎橋||||matsuya 마쓰야 matsuya matsuya 마츠야신사이바시텐 matsuyashinsaibashiten
1|meat|6967|10109|マクドナルド|맥도날드|버거|난바|なんば|||d|mcdonalds mcdonald's makudonarudo 마쿠도나루도
1|cafe|6854|10141|スターバックス|스타벅스|카페·간식|난바|なんば|||d2|starbucks coffee starbucks sutah-bakkusu 스타밧쿠스 sutabakkusu
1|meat|6888|10115|ゼッテリア|롯데리아|버거|난바|なんば|||d|lotteria zetteria zetteria 젯테리아
1|curry|6880|10006|吉野家|요시노야|음식점|난바|なんば|||d|yoshinoya yoshinoya yoshinoya
2|curry|6327|10345|松屋 難波千日前店|마츠야|음식점|난바|難波||||matsuya 마쓰야 matsuya matsuya 마츠야난바센니치마에텐 matsuyananbasennichimaeten
4|cafe|10915|11109|ドトールコーヒーショップ 天六店|도토루|카페·간식|덴마|天満||||doutor doutor coffee shop dotoru kohi shoppu 도토루코히숏푸텐로쿠텐 dotorukohishopputenrokuten
4|meat|10540|11186|マクドナルド|맥도날드|버거|덴마|天満|||d|mcdonalds mcdonald's makudonarudo 마쿠도나루도
4|cafe|10457|11129|サンマルクカフェ|산마르크 카페|카페·간식|오기마치|扇町|07:00-22:00||d|saint marc saint marc cafe sanmaruku kafe 산마루쿠카페
4|curry|10461|11151|クックデリ御膳|cook deli 고젠|음식점|오기마치|扇町|||d|cook deli gozen 쿳쿠데리고젠 kukkuderigozen
4|sushi|10945|9961|くら寿司|쿠라스시|스시|나카쓰|中津|||d|kura sushi kura sushi kura-zushi
4|izakaya|11085|10913|勝男||이자카야|나카자키초|中崎町|||d|카츠오 katsuo
4|asian|11115|11112|中華食堂十八番||중식|나카자키초|中崎町||||추카쇼쿠도주하치반 chuukashokudoujuuhachiban chukashokudojuhachiban
0|meat|7212|9967|マクドナルド|맥도날드|버거|신사이바시|心斎橋|||d2|mcdonalds mcdonald's makudonarudo 마쿠도나루도
0|cafe|7666|10067|ドトールコーヒーショップ 御堂筋店|도토루|카페·간식|신사이바시|心斎橋||||doutor doutor coffee shop 도토루코히숏푸미도스지텐 dotorukohishoppumidousujiten dotorukohishoppumidosujiten
5|ramen|4829|11518|なか卯 天王寺駅北店|나카우|우동|텐노지|天王寺||||nakau nakau nakau 나카우텐노지에키키타텐 nakautennoujiekikitaten nakautennojiekikitaten
5|curry|5270|11329|ドミノ・ピザ|도미노피자|이탈리안|텐노지|天王寺|||d|dominos domino's pizza roson domino piza
4|curry|11194|11043|松屋 天神橋六丁目店|마츠야|음식점|나카자키초|中崎町||||matsuya 마쓰야 matsuya matsuya 마츠야텐진바시로쿠초메텐 matsuyatenjinbashirokuchoumeten matsuyatenjinbashirokuchometen
4|asian|11172|10353|豊崎飯店||중식|나카자키초|中崎町||||토요사키한텐 toyosakihanten
4|meat|10749|9918|マクドナルド 梅田茶屋町店|맥도날드|버거|우메다|大阪梅田||||mcdonalds mcdonald's makudonarudo 마쿠도나루도메다차야마치텐 makudonarudoumedachayamachiten makudonarudomedachayamachiten
4|curry|10347|10067|松屋 梅田角田町店|마츠야|음식점|우메다|梅田||||matsuya 마쓰야 matsuya matsuya 마츠야우메다츠노다마치텐 matsuyaumedatsunodamachiten
4|sushi|11205|10501|浪花寿司||스시|나카자키초|中崎町||||나니와스시 naniwasushi
4|curry|10821|10946|琥珀||일식·식당|나카자키초|中崎町||||코하쿠 kohaku
4|curry|10807|10081|ほっかほっか亭|홋카 홋카 테이|일식·식당|우메다|大阪梅田|09:00-22:00||d|hokka hokka tei 홋카홋카친 hokkahokkachin
5|cafe|4855|11357|ドトールコーヒーショップ 天王寺北口店|도토루|카페·간식|텐노지|天王寺|07:30-22:00|||doutor doutor coffee shop 도토루코히숏푸텐노지키타구치텐 dotorukohishopputennoujikitaguchiten dotorukohishopputennojikitaguchiten
2|cafe|6641|10593|上島珈琲店|우에시마 커피 하우스|카페·간식|닛폰바시|日本橋|||d|ueshima coffee house 우에시마코히텐 ueshimakohiten
4|curry|10963|11098|スエヒロ|스에히로|양식|덴마|天満|||d|suehiro
4|cafe|10850|11122|喫茶鳳||카페·간식|덴마|天満||||킷사오오토리 kissaootori kissaotori
2|curry|6342|10272|やよい軒|야요이켄|일식·식당|난바|難波|||d|yayoiken yayoiken yayoiken 야요이노키 yayoinoki
1|meat|6539|10161|ウェンディーズ 難波戎橋店|웬디즈|버거|난바|なんば||||wendy's 웬디즈난바에비스바시텐 wendizunanbaebisubashiten
2|curry|6530|10308|吉野家|요시노야|음식점|난바|難波|||d2|yoshinoya yoshinoya yoshinoya
3|meat|10866|12494|モスバーガー 都島店|모스버거|버거|덴마|天満|08:00-23:00|||mos burger mos burger mosu bahga 모스바가미야코지마텐 mosubagamiyakojimaten
4|curry|9810|9471|松屋 桜橋店|마츠야|음식점|니시우메다|西梅田||||matsuya 마쓰야 matsuya matsuya 마츠야사쿠라쿄텐 matsuyasakurakyouten matsuyasakurakyoten
5|curry|5622|10547|すき家|스키야|음식점|에비스초|恵美須町|||d|sukiya sukiya sukiya 스키카 sukika
4|curry|10493|11103|すき家|스키야|음식점|오기마치|扇町|||d|sukiya sukiya sukiya 스키카 sukika
5|curry|5558|10542|吉野家|요시노야|음식점|에비스초|恵美須町|||d|yoshinoya yoshinoya yoshinoya
4|curry|11132|11092|あほや|아호야|음식점|나카자키초|中崎町|||d|ahoya
2|curry|6739|10629|やよい軒|야요이켄|일식·식당|닛폰바시|日本橋|||d|yayoiken yayoiken yayoiken 야요이노키 yayoinoki
3|izakaya|9801|11161|かっぽうぎ|캇포기|이자카야|미나미모리마치|南森町|||d|kappougi kappogi
3|curry|9820|11184|パーティェ(2F)|파티에(2F)|이탈리안|미나미모리마치|南森町||||patie 2f
3|cafe|9770|11180|円山珈琲倶楽部||카페·간식|미나미모리마치|南森町||||마루야마코히쿠라부 maruyamakohikurabu
3|sushi|9854|11144|主税寿司||스시|미나미모리마치|南森町||||슈제이스시 shuzeisushi
3|ramen|9853|11159|大和路||면 요리|미나미모리마치|南森町||||야마토로 yamatoro
3|cafe|9900|11114|三丁目の珈琲||카페·간식|미나미모리마치|南森町||||산초메노코히 sanchoumenokohi sanchomenokohi
3|curry|9854|11080|Trattria nico||이탈리안|미나미모리마치|南森町
3|meat|9982|11110|Buｆｆ||버거|미나미모리마치|南森町
3|okonomi|9857|11080|お好み・鉄板焼 南森このむ||오코노미·철판|미나미모리마치|南森町||||오코노미・텟판야키미나미모리코노무 okonomi teppanyakiminamimorikonomu
3|curry|9766|11212|松屋 南森町駅前店|마츠야|음식점|오사카텐만구|大阪天満宮||||matsuya 마쓰야 matsuya matsuya 마츠야미나미모리마치에키마에텐 matsuyaminamimorimachiekimaeten
3|meat|9846|11174|ステーキファイブ 南森町店|스테키파이부|스테이크|미나미모리마치|南森町||||steak five 스테키파이부미나미모리마치텐 sutekifaibuminamimorimachiten
3|curry|9933|11171|千里しゃぶ亭||일식·식당|미나미모리마치|南森町||||센리샤부친 senrishabuchin
3|izakaya|9844|11160|播鳥||이자카야|미나미모리마치|南森町|||d|토리 tori
3|meat|9831|11080|焼肉泰山||야키니쿠|미나미모리마치|南森町||||야키니쿠타이잔 yakinikutaizan
3|curry|9844|11082|野菜屋||일식·식당|미나미모리마치|南森町||||야사이야 yasaiya
3|cafe|9856|11294|クラッシック|쿠랏싯쿠|카페·간식|오사카텐만구|大阪天満宮||||kurasshikku
3|curry|9837|11318|堂島グラッチェ||이탈리안|오사카텐만구|大阪天満宮|||d|도지마구랏체 doujimaguratche dojimaguratche
4|cafe|9330|8666|カフェ・ド・クリエ ふくしま|카페・도・쿠리에|카페·간식|신후쿠시마|新福島||||cafe de crie kafe do kurie 카페・도・쿠리에후쿠시마 kafe do kuriefukushima
4|sushi|9119|8497|彩月||스시|나카노시마|中之島||||아야츠키 ayatsuki
3|curry|9959|11156|クリームキッチン|쿠리무킷친|이탈리안|미나미모리마치|南森町|||d|kurimukitchin
3|izakaya|9948|11156|かんだ|칸다|이자카야|미나미모리마치|南森町||||kanda
3|ramen|10039|11151|はなまるうどん|하나마루돈|우동|미나미모리마치|南森町||||hanamarudon hanamaru udon
3|izakaya|9813|11185|鐘鳥||이자카야|미나미모리마치|南森町||||카네토리 kanetori
3|asian|10002|11152|錦華園||중식|미나미모리마치|南森町||||니시키하나조노 nishikihanazono
3|ramen|9953|11156|塩ラーメン||라멘|미나미모리마치|南森町||||시오라멘 shioramen
3|curry|9722|11180|すきや|스키야|음식점|미나미모리마치|南森町||||sukiya
3|ramen|9729|11151|つるまる 南森町店|츠루마루|면 요리|미나미모리마치|南森町||||츠루마루미나미모리마치텐 tsurumaruminamimorimachiten
3|sushi|9656|11169|天神寿司||스시|미나미모리마치|南森町||||텐진스시 tenjinsushi
3|curry|9644|11124|まいどおおきに食堂|마이도오오키니식당|일식·식당|미나미모리마치|南森町||||마이도오오키니쇼쿠도우 maidoookinishokudou maidookinishokudo
3|curry|9711|11167|中村屋||음식점|미나미모리마치|南森町|||d|나카무라야 nakamuraya
3|asian|9718|11181|王将||중식|미나미모리마치|南森町||||오쇼우 oushou osho
3|okonomi|9722|11265|お好み焼き朝日||오코노미·철판|오사카텐만구|大阪天満宮||||오코노미야키아사히 okonomiyakiasahi
3|izakaya|9723|11231|しょくすい|쇼쿠스이|이자카야|오사카텐만구|大阪天満宮||||shokusui
3|curry|9714|11246|そばよし|소바요시|일식·식당|오사카텐만구|大阪天満宮||||sobayoshi
3|izakaya|9995|11275|房||이자카야|오사카텐만구|大阪天満宮||||보우 bou
3|curry|9983|11250|ロマンチック食堂|로만칫쿠식당|일식·식당|오사카텐만구|大阪天満宮||||로만칫쿠쇼쿠도우 romanchikkushokudou romanchikkushokudo
3|cafe|9725|11219|ルフラン|루후란|카페·간식|오사카텐만구|大阪天満宮||||rufuran
3|cafe|9716|11247|ワールドカフェ|와루도카페|카페·간식|오사카텐만구|大阪天満宮||||warudokafe
3|ramen|9721|11236|大龍ラーメン||라멘|오사카텐만구|大阪天満宮||||오오타츠라멘 ootatsuramen otatsuramen
3|izakaya|9638|11184|tenjinprop||이자카야|오사카텐만구|大阪天満宮
3|curry|9687|11184|フジオ軒||음식점|오사카텐만구|大阪天満宮||||후지오노키 fujionoki
3|cafe|9863|11159|はなコーヒー|하나코히|카페·간식|미나미모리마치|南森町||||hanakohi
3|curry|9899|11171|ゆかり 天三店|유카리|일식·식당|미나미모리마치|南森町||||유카리텐산텐 yukaritensanten
3|asian|9715|11181|チャオチャオ餃子|차오차오교자|교자|미나미모리마치|南森町||||chaochaogyouza chaochaogyoza
3|cafe|9615|11186|ドトールコーヒーショップ|도토루|카페·간식|오사카텐만구|大阪天満宮|07:30-21:00||d|doutor doutor coffee shop dotoru kohi shoppu 도토루코히숏푸
3|cafe|9826|11157|ドトールコーヒーショップ|도토루|카페·간식|미나미모리마치|南森町|07:30-21:00||d|doutor doutor coffee shop dotoru kohi shoppu 도토루코히숏푸
3|cafe|9849|11197|ハニーミツバチ|하니미츠바치|카페·간식|미나미모리마치|南森町||||hanimitsubachi
3|cafe|9999|11166|友茶||카페·간식|미나미모리마치|南森町||||토모차 tomocha
3|cafe|9808|11178|モンブラン|몬부란|카페·간식|미나미모리마치|南森町||||monburan
3|curry|9713|11183|一銭屋||음식점|미나미모리마치|南森町||||이치센야 ichisenya
3|meat|9878|11172|万両 天神橋店||야키니쿠|미나미모리마치|南森町||||만료텐진바시텐 manryoutenjinbashiten manryotenjinbashiten
3|cafe|9938|11171|坂井珈琲||카페·간식|미나미모리마치|南森町||||사카이코히 sakaikohi
3|asian|9788|11177|大陸風||중식|미나미모리마치|南森町||||타이리쿠후우 tairikufuu tairikufu
3|izakaya|9904|11155|浜焼ドラゴン 南森町店||이자카야|미나미모리마치|南森町||||하마야키도라곤미나미모리마치텐 hamayakidoragonminamimorimachiten
3|curry|10055|11166|ひろ川||일식·식당|미나미모리마치|南森町||||히로가와 hirogawa
3|izakaya|10049|11165|べろべろばあ|베로베로바아|이자카야|미나미모리마치|南森町||||beroberobaa
2|curry|6327|10365|リンガーハット|링거하트|일식·식당|난바|難波|||d|ringer hut ringer hut 린가핫토 ringahatto
3|curry|9946|11376|ALLOLO||이탈리안|오사카텐만구|大阪天満宮
4|curry|10136|11105|DELICAPIZZA||이탈리안|오기마치|扇町
3|izakaya|9831|11431|かいこう|카이코우|이자카야|오사카텐만구|大阪天満宮||||kaikou kaiko
3|curry|10054|11136|ウェルデュール|웨루듀루|이탈리안|미나미모리마치|南森町||||werude ru
3|izakaya|10054|11151|へそ|헤소|이자카야|미나미모리마치|南森町||||heso
3|cafe|9751|11463|Cafe Di Espresso||카페·간식|오사카텐만구|大阪天満宮|07:00-20:00|||카페
4|curry|10182|11102|本家かまどや|혼케카마도야|일식·식당|오기마치|扇町||||honke kamadoya
3|ramen|10054|11130|ラーメン一歩||라멘|미나미모리마치|南森町||||라멘이치호 ramenichiho
3|curry|9970|11466|大阪めん坊||음식점|오사카텐만구|大阪天満宮||||오오사카멘보우 oosakamenbou osakamenbo
3|izakaya|10006|11272|てんてん|텐텐|이자카야|오사카텐만구|大阪天満宮|||d|tenten
3|izakaya|9831|11438|川原崎||이자카야|오사카텐만구|大阪天満宮||||카와라자키 kawarazaki
3|curry|10064|11163|お弁当や 市||일식·식당|미나미모리마치|南森町||||오벤토야시 obentouyashi obentoyashi
3|meat|10070|11190|焼肉櫂||야키니쿠|미나미모리마치|南森町||||야키니쿠카이 yakinikukai
3|curry|9928|11375|復刻西洋食堂 紅梅ダイナー||양식|오사카텐만구|大阪天満宮||||훗코쿠세이요쇼쿠도코바이다이나 fukkokuseiyoushokudoukoubaidaina fukkokuseiyoshokudokobaidaina
3|izakaya|9831|11445|鵜の木||이자카야|오사카텐만구|大阪天満宮||||우노키 unoki
3|meat|8306|11706|マクドナルド|맥도날드|버거|다니마치욘초메|谷町四丁目|||d|mcdonalds mcdonald's makudonarudo 마쿠도나루도
3|cafe|9669|11229|ケルン|케룬|카페·간식|오사카텐만구|大阪天満宮||||kerun
3|curry|9673|11220|ビビンバ亭||음식점|오사카텐만구|大阪天満宮||||비빈바테이 bibinbatei
3|curry|9671|11235|樹林亭||음식점|오사카텐만구|大阪天満宮||||주린테이 jurintei
3|curry|9951|11076|カレー|카레|카레|미나미모리마치|南森町|||d|kare
3|curry|9860|11229|おむらいす|오무라이스|음식점|오사카텐만구|大阪天満宮||||omuraisu
3|meat|9987|11076|焼肉米牛||야키니쿠|미나미모리마치|南森町||||야키니쿠마이우시 yakinikumaiushi
3|cafe|9974|11076|馬酔木||카페·간식|미나미모리마치|南森町||||아시비 ashibi
3|curry|9799|11477|梅香||음식점|오사카텐만구|大阪天満宮||||우메카오리 umekaori
1|ramen|6807|10059|金龍ラーメン|킨류라멘|라멘|난바|なんば||||키무류라멘 kimuryuuramen kimuryuramen
1|cafe|6984|10143|エクセルシオール カフェ|에쿠세루시오루 카페|카페·간식|난바|なんば|||d|excelsior cafe ekuserushiorukafe
0|cafe|7483|10208|タリーズコーヒー|탈리스|카페·간식|신사이바시|心斎橋|||d|tullys tully's coffee 타리즈코히 tarizukohi
3|curry|8371|11709|ほっかほっか亭|홋카 홋카 테이|일식·식당|다니마치욘초메|谷町四丁目|||d|hokka hokka tei 홋카홋카친 hokkahokkachin
3|curry|8312|11706|すき家|스키야|음식점|다니마치욘초메|谷町四丁目|||d|sukiya sukiya sukiya 스키카 sukika
4|izakaya|10744|11265|ままや|마마야|이자카야|덴마|天満||||mamaya
4|izakaya|10527|11201|和民|와타미|이자카야|덴마|天満||||watami watami 카즈타미 kazutami
4|cafe|9890|9145|スターバックス|스타벅스|카페·간식|니시우메다|西梅田|||d|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
4|izakaya|10393|11237|かしわ屋将軍||이자카야|덴마|天満||||카시와야쇼군 kashiwayashougun kashiwayashogun
3|curry|8504|11759|宮本むなし|미야모토 무나시|일식·식당|다니마치욘초메|谷町四丁目|||d|miyamoto munashi miyamoto munashi
3|cafe|8454|11759|カフェ・ベローチェ 谷町二丁目店|카페・베로체|카페·간식|다니마치욘초메|谷町四丁目||||cafee veloce 카페・베로체타니마치니초메텐 kafe berochetanimachinichoumeten kafe berochetanimachinichometen
3|cafe|8619|11758|ドトールコーヒーショップ|도토루|카페·간식|덴마바시|天満橋|||d|doutor doutor coffee shop 도토루코히숏푸 dotorukohishoppu
3|cafe|8643|11759|スターバックス|스타벅스|카페·간식|덴마바시|天満橋|||d|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
3|cafe|8841|11701|ドトールコーヒーショップ|도토루|카페·간식|덴마바시|天満橋|||d2|doutor doutor coffee shop 도토루코히숏푸 dotorukohishoppu
3|curry|8626|11706|吉野家|요시노야|음식점|덴마바시|天満橋|||d|yoshinoya yoshinoya yoshinoya
3|cafe|8993|11698|スターバックス|스타벅스|카페·간식|덴마바시|天満橋|||d2|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
3|curry|8834|11817|上等カレー||카레|덴마바시|天満橋|||d2|조토카레 joutoukare jotokare
1|meat|6650|10131|マクドナルド|맥도날드|버거|난바|なんば|||d2|mcdonalds mcdonald's makudonarudo 마쿠도나루도
3|asian|8506|10826|一隆||중식|사카이스지혼마치|堺筋本町||||카즈타카 kazutaka
4|okonomi|11099|10989|鉄板鍋づくし||오코노미·철판|나카자키초|中崎町||||텟판나베즈쿠시 teppannabezukushi
4|curry|10988|11200|カジュアル割烹 春夏冬||일식·식당|덴마|天満||||카주아루캇포하루나츠후유 kajuarukappouharunatsufuyu kajuarukappoharunatsufuyu
4|cafe|10872|11100|コメダ珈琲店 天神橋筋六丁目店|코메다 커피|카페·간식|덴마|天満||||komeda komeda's coffee komeda kohiten 코메다코히텐텐진바시스지로쿠초메텐 komedakohitentenjinbashisujirokuchoumeten komedakohitentenjinbashisujirokuchometen
4|asian|10965|11059|大阪王将|오사카 오쇼|중식|나카자키초|中崎町|||d|osaka ohsho osaka ohsho 오오사카오쇼우 oosakaoushou osakaosho
4|ramen|11044|10962|ニンニクラーメン天六店||라멘|나카자키초|中崎町||||닌니쿠라멘텐로쿠텐 ninnikuramentenrokuten
4|curry|10886|11148|カルダモン|카루다몬|카레|덴마|天満||||karudamon
4|sushi|11096|11193|丸八寿司||스시|덴마|天満||||마루하치스시 maruhachisushi
4|curry|11136|11190|阿鳥||음식점|덴마|天満|||d|오모네토리 omonetori
4|okonomi|11127|11198|鉄板や かんろ||오코노미·철판|덴마|天満||||텟판야칸로 teppanyakanro
4|izakaya|11123|11112|世界の山ちゃん 天六店||이자카야|나카자키초|中崎町||||세카이노야마찬텐로쿠텐 sekainoyamachantenrokuten
4|curry|11180|11108|炭火焼ダイニング口八町||음식점|나카자키초|中崎町||||스미비쇼다이닌구구치하치마치 sumibishoudaininguguchihachimachi sumibishodaininguguchihachimachi
4|sushi|11203|11111|地魚屋台 とっつぁん||해산물|나카자키초|中崎町|||d|치교야타이톳츠안 chigyoyataitottsan
4|izakaya|11207|11113|居心伝|이신덴|이자카야|나카자키초|中崎町||||ishinden ishinden 쿄신덴 kyoshinden
4|meat|10996|11294|ホルモンれんがや|호루몬렌가야|야키니쿠|덴마|天満||||horumonrengaya
4|meat|10969|11281|炭火焼ダイニングどうも||야키니쿠|덴마|天満||||스미비쇼다이닌구도모 sumibishoudainingudoumo sumibishodainingudomo
4|okonomi|10896|11253|鉄板焼 韓国料理 コキリ|텟판야키 한국요리 코키리|오코노미·철판|덴마|天満||||텟판야키칸코쿠료리코키리 teppanyakikankokuryourikokiri teppanyakikankokuryorikokiri
4|sushi|10828|11227|七与すし||스시|덴마|天満||||나나쿠미스시 nanakumisushi
4|meat|10813|11240|ひしめき屋|히시메키야|야키니쿠|덴마|天満||||hishimekiya
4|asian|10754|11195|大萊軒||중식|덴마|天満|||d|다이노키 dainoki
4|sushi|10742|11352|鮪の脇口||해산물|덴마|天満||||마구로노와키구치 maguronowakiguchi
4|curry|10756|11342|マドラス5|마도라스5|카레|덴마|天満||||madorasu5
4|sushi|10768|11188|すし政||스시|덴마|天満|||d|스시세이 sushisei
4|asian|10828|11194|大萊軒||중식|덴마|天満|||d2|다이노키 dainoki
4|sushi|11019|11370|海鮮イタリアンバルBARMAN|카이센이타리안바루BARMAN|해산물|덴마|天満||||kaisenitarianbarubarman
2|curry|6277|10292|吉野家|요시노야|음식점|난바|難波|||d3|yoshinoya yoshinoya yoshinoya
4|okonomi|11257|11178|お好み焼あべちゃん|오코노미야키아베찬|오코노미·철판|나카자키초|中崎町||||오코노미쇼아베찬 okonomishouabechan okonomishoabechan
4|curry|11251|11209|ほっかほっか亭|홋카 홋카 테이|일식·식당|나카자키초|中崎町|||d|hokka hokka tei 홋카홋카친 hokkahokkachin
4|curry|11142|11388|火の国料理でこぽん||음식점|덴마|天満||||히노쿠니료리데코폰 hinokuniryouridekopon hinokuniryoridekopon
4|asian|11145|11349|大萊軒 国分寺店||중식|덴마|天満||||다이노키코쿠분지텐 dainokikokubunjiten
4|meat|11272|11218|楽喜||야키니쿠|나카자키초|中崎町||||라쿠키 rakuki
4|ramen|10850|10712|らーめん座談会 台風ギャング||라멘|나카자키초|中崎町||||라멘자단카이타이후갼구 ramenzadankaitaifuugyangu ramenzadankaitaifugyangu
4|curry|10843|10701|中崎とり天||음식점|나카자키초|中崎町||||나카자키토리텐 nakazakitoriten
4|cafe|10734|10752|まりも|마리모|카페·간식|나카자키초|中崎町||||marimo
4|meat|10734|10770|けなり|케나리|야키니쿠|나카자키초|中崎町||||kenari
4|cafe|11019|10745|Haiku Coffee Roasters||카페·간식|나카자키초|中崎町||||haiku coffee roasters 하이쿠 커피
4|cafe|10744|10869|猫の時間||카페·간식|나카자키초|中崎町||||네코노지칸 nekonojikan
4|ramen|10750|10929|信州そば 中崎店||면 요리|나카자키초|中崎町||||신슈소바나카사키텐 shinshuusobanakasakiten shinshusobanakasakiten
4|curry|10765|10939|SCARPINO||이탈리안|나카자키초|中崎町
4|izakaya|10755|10968|いっちゃん|잇찬|이자카야|오기마치|扇町||||itchan
4|sushi|10764|10951|すし政 西店||스시|나카자키초|中崎町||||스시세이니시텐 sushiseinishiten
4|izakaya|10727|10972|ジャガーバー|자가바|이자카야|오기마치|扇町||||jagaba
4|ramen|10753|10983|いぶき|이부키|면 요리|오기마치|扇町||||ibuki
4|curry|10756|10991|花れんこん||일식·식당|오기마치|扇町||||하나렌콘 hanarenkon
4|izakaya|10755|11010|スタンド やおぱち|스탄도 야오파치|이자카야|오기마치|扇町||||sutandoyaopachi
4|cafe|10878|10922|IMADOMA||카페·간식|나카자키초|中崎町||||이마도마
4|curry|11209|10572|dankichi||음식점|나카자키초|中崎町||||단키치
4|okonomi|11211|10589|たこやき風美||타코야키|나카자키초|中崎町||||타코야키후비 takoyakifuubi takoyakifubi
4|curry|11210|10582|みや|미야|음식점|나카자키초|中崎町||||miya
4|cafe|10238|10317|ドトールコーヒーショップ|도토루|카페·간식|히가시우메다|東梅田|||d|doutor doutor coffee shop dotoru kohi shoppu 도토루코히숏푸
4|curry|10250|10528|松屋 梅田神山町店|마츠야|음식점|나카자키초|中崎町||||matsuya 마쓰야 matsuya matsuya 마츠야우메다카미야마마치텐 matsuyaumedakamiyamamachiten
4|ramen|10963|10418|そばうどん今日亭||우동|나카자키초|中崎町||||소바우돈쿄친 sobaudonkyouchin sobaudonkyochin
2|curry|7285|11707|CoCo壱番屋|코코이치방야|카레|다니마치로쿠초메|谷町六丁目|||d|coco ichibanya coco ichibanya CoCo이치반야
2|curry|6734|11618|宮本むなし|미야모토 무나시|음식점|다니마치큐초메|谷町九丁目|||d|miyamoto munashi miyamoto munashi
4|ramen|10600|10109|なか卯 梅田東店|나카우|우동|우메다|大阪梅田||||nakau nakau nakau 나카우메다히가시텐 nakauumedahigashiten nakaumedahigashiten
4|curry|10565|10070|すき家 茶屋町店|스키야|음식점|우메다|大阪梅田||||sukiya sukiya sukiya 스키카차야마치텐 sukikachayamachiten
4|cafe|10491|9939|サンマルクカフェ|산마르크 카페|카페·간식|우메다|大阪梅田|||d|saint marc saint marc cafe sanmaruku kafe 산마루쿠카페
4|curry|10574|9752|CoCo壱番屋 北芝田一丁目店|코코이치방야|카레|우메다|大阪梅田|11:00-25:00|||coco ichibanya coco ichibanya koko ichiban-ya CoCo이치반야키타시바타이치초메텐 cocoichibanyakitashibataichichoumeten cocoichibanyakitashibataichichometen
4|curry|10542|9691|吉野家|요시노야|음식점|우메다|大阪梅田|||d|yoshinoya yoshinoya yoshinoya
4|sushi|10176|10079|スシロー|스시로|스시|히가시우메다|東梅田|||d|sushiro sushiro
4|ramen|10074|10040|都そば|미야코 소바|면 요리|히가시우메다|東梅田|||d|miyakosoba miyako-soba 토소바 tosoba
2|cafe|6304|10452|カフェ・ベローチェ|카페・베로체|카페·간식|난바|難波|07:00-21:00||d|cafe veloce kafe beroche
5|curry|5702|10587|CoCo壱番屋|코코이치방야|카레|에비스초|恵美須町|||d|coco ichibanya coco ichibanya koko ichiban-ya CoCo이치반야
2|cafe|6324|10517|ドトールコーヒーショップ なんさん通り店|도토루|카페·간식|난바|難波||||doutor doutor coffee shop dotoru kohi shoppu 도토루코히숏푸난산도오리텐 dotorukohishoppunansandooriten dotorukohishoppunansandoriten
2|curry|6325|10396|松のや なんさん通り店|마츠노야|일식·식당|난바|難波||||matsunoya matsunoya 마츠노야난산도오리텐 matsunoyanansandooriten matsunoyanansandoriten
2|ramen|6295|10571|なか卯|나카우|우동|난바|難波|||d|nakau nakau nakau
2|cafe|5998|10603|サンマルクカフェ|산마르크 카페|카페·간식|에비스초|恵美須町|||d|saint marc saint marc cafe sanmaruku kafe 산마루쿠카페
2|asian|6046|10605|餃子の王将|교자노오쇼|교자|난바|難波|||d2|gyoza no ohsho osho 오쇼 gyoza no ohsho gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
3|curry|9445|11748|CoCo壱番屋|코코이치방야|카레|덴마바시|天満橋|||d|coco ichibanya coco ichibanya koko ichiban-ya CoCo이치반야
2|asian|7133|11637|ケサリ|케사리|아시안|다니마치큐초메|谷町九丁目||||kesari
2|curry|7211|11642|チルコドーロ|치루코도로|음식점|다니마치로쿠초메|谷町六丁目||||chirukodoro
2|curry|6830|11582|ハンブルグ|한부루구|음식점|다니마치큐초메|谷町九丁目||||hanburugu
2|curry|7469|11671|愛宕屋|아타고야|음식점|다니마치로쿠초메|谷町六丁目||||atagoya
3|curry|8679|11705|松屋|마츠야|음식점|덴마바시|天満橋|||d|matsuya 마쓰야 matsuya matsuya
2|asian|6221|10054|餃子の王将|교자노오쇼|교자|난바|難波|||d3|gyoza no ohsho osho 오쇼 gyoza no ohsho gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
1|curry|6084|9756|やよい軒|야요이켄|일식·식당|난바|難波|||d2|yayoiken yayoiken yayoiken 야요이노키 yayoinoki
2|izakaya|6306|10249|たちばな|타치바나|이자카야|난바|難波|||d2|tachibana
2|curry|6460|10371|CoCo壱番屋|코코이치방야|카레|난바|難波|||d|coco ichibanya coco ichibanya koko ichiban-ya CoCo이치반야
2|curry|6784|10597|松屋 日本橋店|마츠야|음식점|닛폰바시|日本橋||||matsuya 마쓰야 matsuya matsuya 마츠야니혼바시텐 matsuyanihonbashiten
4|meat|9660|8686|マクドナルド|맥도날드|버거|후쿠시마|福島|||d|mcdonalds mcdonald's makudonarudo 마쿠도나루도
4|izakaya|9748|8774|はーばーど|하바도|이자카야|후쿠시마|福島||||habado
4|curry|9705|8688|吉野家|요시노야|음식점|후쿠시마|福島|||d|yoshinoya yoshinoya yoshinoya
4|asian|9711|8733|大阪王将|오사카 오쇼|중식|후쿠시마|福島|11:30-22:15||d|osaka ohsho osaka ohsho 오오사카오쇼우 oosakaoushou osakaosho
4|cafe|9753|8687|ミスタードーナツ 福島ショップ|미스터도넛|카페·간식|후쿠시마|福島||||mister donut mister donut misuta donatsu misuta donatsu 미스타도나츠후쿠시마숏푸 misutadonatsufukushimashoppu
4|curry|9648|8692|街かど屋||음식점|후쿠시마|福島|07:00-23:00||d|마치카도야 machikadoya
4|curry|9640|8736|タケル|타케루|음식점|후쿠시마|福島|||d|takeru
4|curry|9635|8692|都そば|미야코 소바|음식점|후쿠시마|福島|||d|miyakosoba miyako-soba 토소바 tosoba
4|asian|9684|8653|餃子の王将|교자노오쇼|교자|후쿠시마|福島|||d|gyoza no ohsho osho 오쇼 gyoza no ohsho gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
4|izakaya|9755|8666|海心丸||이자카야|후쿠시마|福島||||우미신마루 umishinmaru
4|izakaya|9740|8646|口八丁||이자카야|후쿠시마|福島||||쿠치핫초우 kuchihatchou kuchihatcho
4|izakaya|9744|8584|YAGO||이자카야|후쿠시마|福島||||야고
4|izakaya|9730|8578|串カツBANZAI|쿠시카츠BANZAI|쿠시카츠|후쿠시마|福島||||kushikatsubanzai
4|okonomi|9730|8555|お福ちゃん（お好み焼き）||오코노미·철판|후쿠시마|福島||||오후쿠찬(오코노미야키) ofukuchan okonomiyaki
4|okonomi|9747|8553|わら焼 鉄板焼 いやさか||오코노미·철판|후쿠시마|福島||||와라쇼텟판야키이야사카 warashouteppanyakiiyasaka warashoteppanyakiiyasaka
4|curry|9750|8514|福島 あじ平|후쿠시마 아지헤이|일식·식당|후쿠시마|福島||||fukushima ajihei fukushima ajihei 후쿠시마아지타이라 fukushimaajitaira
4|izakaya|9751|8510|九州かしのや||이자카야|후쿠시마|福島||||큐슈카시노야 kyuushuukashinoya kyushukashinoya
4|izakaya|9753|8482|八万||이자카야|후쿠시마|福島||||하치만 hachiman
4|izakaya|9757|8454|六源||이자카야|후쿠시마|福島||||로쿠겐 rokugen
4|izakaya|9750|8412|鳥まる||이자카야|후쿠시마|福島||||토리마루 torimaru
4|okonomi|9765|8375|お好み焼はっちゃん|오코노미야키핫찬|오코노미·철판|후쿠시마|福島||||오코노미쇼핫찬 okonomishouhatchan okonomishohatchan
4|izakaya|9766|8347|炭火焼鳥はれるや|스미비야키토리하레루야|야키토리|후쿠시마|福島||||sumibiyakitorihareruya
4|curry|9755|8346|手料理右近||음식점|후쿠시마|福島||||테료리우콘 teryouriukon teryoriukon
4|izakaya|9771|8327|串カツ揚げ聖天堂||쿠시카츠|후쿠시마|福島||||쿠시카츠아게키요시텐도우 kushikatsuagekiyoshitendou kushikatsuagekiyoshitendo
4|cafe|9772|8298|タマイチ|타마이치|카페·간식|후쿠시마|福島||||tamaichi
4|curry|9762|8292|ふくみ屋|후쿠미야|음식점|후쿠시마|福島|||d|fukumiya
4|curry|9777|8277|旨味食堂||일식·식당|후쿠시마|福島||||우마미쇼쿠도우 umamishokudou umamishokudo
4|curry|9794|8209|洋食屋IWANAGA|양식야IWANAGA|양식|후쿠시마|福島||||요쇼쿠야IWANAGA youshokuyaiwanaga yoshokuyaiwanaga
4|okonomi|9804|8166|お好み焼なかの|오코노미야키나카노|오코노미·철판|후쿠시마|福島||||오코노미쇼나카노 okonomishounakano okonomishonakano
4|curry|9807|8141|MIO||이탈리안|후쿠시마|福島||||미오
4|asian|9809|8107|マルイチ|마루이치|중식|신후쿠시마|新福島||||maruichi
4|asian|9801|8066|おかめ|오카메|한식|신후쿠시마|新福島||||okame
4|meat|9691|8011|焼肉新羅||야키니쿠|신후쿠시마|新福島||||야키니쿠신라 yakinikushinra
4|okonomi|9463|8045|鉄板焼大福||오코노미·철판|신후쿠시마|新福島||||텟판야키다이후쿠 teppanyakidaifuku
4|meat|9540|8585|七つ星||야키니쿠|신후쿠시마|新福島||||나나츠보시 nanatsuboshi
4|cafe|9497|8605|ラテーム|라테무|카페·간식|신후쿠시마|新福島||||ratemu
4|izakaya|9506|8665|べんてんさん|벤텐산|이자카야|신후쿠시마|新福島||||bentensan
4|ramen|9561|8785|屋台ラーメン丸徳||라멘|후쿠시마|福島||||야타이라멘마루이사오 yatairamenmaruisao
4|curry|10460|11165|梨花食堂||일식·식당|덴마|天満||||리카쇼쿠도우 rikashokudou rikashokudo
4|cafe|10479|11178|天満プランタン||카페·간식|덴마|天満||||텐마푸란탄 tenmapurantan
4|curry|10460|11171|輔||음식점|덴마|天満
4|sushi|10477|11126|がんこ寿司|간코스시|스시|오기마치|扇町|||d|gankosushi
4|meat|10490|11130|焼肉どうらく|야키니쿠도라쿠|야키니쿠|오기마치|扇町||||yakinikudouraku yakinikudoraku
4|curry|10497|11147|ふくすけ亭||음식점|덴마|天満||||후쿠스케친 fukusukechin
4|cafe|10517|11147|bb.qオリーブチキンcafe JR天満駅前店|bb.q오리부치킨cafe|카페·간식|덴마|天満||||bb.q오리부치킨cafeJR텐만에키마에텐 bb qoribuchikincafejrtenmanekimaeten
4|izakaya|10522|11147|天満 御旅所 天四店||이자카야|덴마|天満||||텐마오타비쇼텐욘텐 tenmaotabishotenyonten
4|curry|10576|11147|大そば一||음식점|덴마|天満||||다이소바이치 daisobaichi
4|sushi|10672|11139|春駒||스시|덴마|天満||||하루코마 harukoma
4|curry|10768|11124|ベジ焼本舗||음식점|덴마|天満||||베지쇼혼포 bejishouhonpo bejishohonpo
4|asian|10769|11148|精養軒||중식|덴마|天満||||세이요켄 seiyouken seiyoken
4|sushi|10772|11153|春駒|하루코마|스시|덴마|天満||||harukoma
4|izakaya|10832|11142|鳥貴族|토리키조쿠|야키토리|덴마|天満|||d|torikizoku torikizoku torikizoku
4|izakaya|10886|11189|紀州弁慶||이자카야|덴마|天満||||키슈벤케이 kishuubenkei kishubenkei
4|curry|10905|11187|てっちり福好||음식점|덴마|天満||||텟치리후쿠요시미 tetchirifukuyoshimi
4|curry|10982|11207|らく笑||음식점|덴마|天満||||라쿠에미 rakuemi
4|curry|11295|10670|淋蘭||음식점|나카자키초|中崎町||||ran
4|meat|11359|10664|とんかつ割烹||돈카츠|나카자키초|中崎町||||톤카츠캇포우 tonkatsukappou tonkatsukappo
4|asian|10988|11523|韓国家庭料理 水原||한식|덴마|天満||||칸코쿠카테이료리미즈하라 kankokukateiryourimizuhara kankokukateiryorimizuhara
4|izakaya|10942|11498|岩崎塾||이자카야|덴마|天満|||d|이와사키주쿠 iwasakijuku
4|okonomi|10979|11500|たこ焼 玉屋||타코야키|덴마|天満||||타코쇼타마야 takoshoutamaya takoshotamaya
1|curry|6644|10185|松屋 千日前店|마츠야|음식점|난바|なんば||||matsuya 마쓰야 matsuya matsuya 마츠야센니치마에텐 matsuyasennichimaeten
4|curry|10466|10278|すき家|스키야|음식점|나카자키초|中崎町|04:00-27:00||d|sukiya sukiya sukiya 스키카 sukika
4|curry|10447|10239|やよい軒|야요이켄|일식·식당|우메다|大阪梅田|||d|yayoiken yayoiken yayoiken 야요이노키 yayoinoki
4|curry|10433|10260|宮本むなし|미야모토 무나시|음식점|우메다|大阪梅田|||d|miyamoto munashi miyamoto munashi
4|curry|10282|10262|都そば|미야코 소바|음식점|히가시우메다|東梅田|||d2|miyakosoba miyako-soba 토소바 tosoba
4|curry|10429|10141|CoCo壱番屋|코코이치방야|카레|우메다|大阪梅田|||d|coco ichibanya coco ichibanya koko ichiban-ya CoCo이치반야
4|ramen|11093|10057|うどん得正||우동|나카쓰|中津||||우돈토쿠타다시 udontokutadashi
4|curry|11161|10108|はな福||음식점|나카쓰|中津||||하나후쿠 hanafuku
4|okonomi|11045|10203|お好み焼つや|오코노미야키츠야|오코노미·철판|나카쓰|中津||||tsuya 오코노미쇼츠야 okonomishoutsuya okonomishotsuya
4|curry|11174|10379|GARDEN||음식점|나카자키초|中崎町
4|cafe|11302|10373|くるる|쿠루루|카페·간식|나카자키초|中崎町||||kururu
4|cafe|11390|10408|オーシャーン|오샨|카페·간식|나카쓰|中津||||oshan
4|asian|11378|10760|韓国いざかや家新||한식|나카자키초|中崎町||||칸코쿠이자카야카신 kankokuizakayakashin
4|ramen|10982|11117|麻拉麺 揚揚||라멘|덴마|天満||||아사멘요요우 asamenyouyou asamenyoyo
4|curry|11101|11116|いか焼きじゃば||음식점|나카자키초|中崎町||||이카야키자바 ikayakijaba
4|curry|10855|10779|新天閣||음식점|나카자키초|中崎町||||신텐 shinten
4|izakaya|10898|10879|いっせい|잇세이|이자카야|나카자키초|中崎町||||issei
4|izakaya|10890|11040|大峰||이자카야|나카자키초|中崎町||||오오미네 oomine omine
4|ramen|10799|11102|いの一番||라멘|덴마|天満||||이노이치반 inoichiban
4|meat|10795|11104|情熱ホルモン||야키니쿠|덴마|天満|||d|조네츠호루몬 jounetsuhorumon jonetsuhorumon
4|curry|10697|11065|厳島||음식점|덴마|天満|||d|이츠쿠시마 itsukushima
4|curry|10688|11104|家庭料理だっぴ||음식점|덴마|天満||||카테이료리닷피 kateiryouridappi kateiryoridappi
4|curry|10683|11108|天満のとらやん||음식점|덴마|天満||||텐마노토라얀 tenmanotorayan
4|cafe|10667|11106|JUN||카페·간식|덴마|天満||||준
4|izakaya|10635|11108|えこひいき|에코히이키|이자카야|덴마|天満||||ekohiiki
4|meat|10638|11060|炭火焼肉精龍||야키니쿠|오기마치|扇町||||스미비야키니쿠세이류우 sumibiyakinikuseiryuu sumibiyakinikuseiryu
4|izakaya|10634|11061|なかなか|나카나카|이자카야|오기마치|扇町||||nakanaka
4|curry|10627|11062|叉焼屋||음식점|오기마치|扇町||||마타쇼야 matashouya matashoya
4|asian|10615|11062|双龍居||중식|오기마치|扇町||||소류쿄 souryuukyo soryukyo
4|izakaya|10598|11105|楽々家||이자카야|덴마|天満||||라쿠라쿠이에 rakurakuie
4|izakaya|10569|11107|ぎふや|기후야|이자카야|오기마치|扇町||||gifuya
4|curry|10527|11103|梨花食堂 天満本店||일식·식당|오기마치|扇町|10:30-15:00|||리카쇼쿠도텐마혼텐 rikashokudoutenmahonten rikashokudotenmahonten
4|curry|10556|11101|とり坊||음식점|오기마치|扇町||||토리보우 toribou toribo
4|izakaya|10472|11105|ニューブドウヤ 天満本店|뉴부도우야|이자카야|오기마치|扇町||||뉴부도야텐마혼텐 nyubudouyatenmahonten nyubudoyatenmahonten
4|curry|10582|11030|北の洞窟||음식점|오기마치|扇町||||키타노도쿠츠 kitanodoukutsu kitanodokutsu
4|curry|10579|10956|HANAAKARI||음식점|오기마치|扇町||||하나아카리
4|izakaya|10580|10939|あきば|아키바|이자카야|오기마치|扇町||||akiba
4|curry|10591|10964|ペシェドーロ|페셰도로|이탈리안|오기마치|扇町||||peshedoro
4|izakaya|10608|10974|オルイン|오루인|이자카야|오기마치|扇町||||oruin
4|izakaya|10627|10976|526||이자카야|오기마치|扇町
4|izakaya|10635|10988|魚庭||이자카야|오기마치|扇町||||사카나니와 sakananiwa
4|izakaya|10646|11019|若つき||이자카야|오기마치|扇町||||와카츠키 wakatsuki
4|curry|10877|10941|コアラ食堂|코아라식당|일식·식당|나카자키초|中崎町||||코아라쇼쿠도우 koarashokudou koarashokudo
4|cafe|10943|10960|SORA||카페·간식|나카자키초|中崎町||||소라
4|curry|10963|11003|馬力||음식점|나카자키초|中崎町||||바리키 bariki
4|meat|10959|11051|焼肉みかく屋|야키니쿠미카쿠야|야키니쿠|나카자키초|中崎町||||yakinikumikakuya
3|meat|9020|10677|モスバーガー|모스버거|버거|기타하마|北浜|||d|mos burger mos burger mosu bahga 모스바가 mosubaga
3|izakaya|9015|10678|魚’S男||이자카야|기타하마|北浜||||사카나’S오토코 sakana sotoko
3|cafe|8976|10641|サンマルクカフェ|산마르크 카페|카페·간식|기타하마|北浜|||d|saint marc saint marc cafe sanmaruku kafe 산마루쿠카페
3|izakaya|8919|10622|鳥貴族|토리키조쿠|야키토리|기타하마|北浜|||d|torikizoku torikizoku torikizoku
3|asian|8894|10643|香港飲茶 柏林苑|하쿠리엔|중식|기타하마|北浜||||hakurien 혼콘야무차카시와린엔 honkonyamuchakashiwarinen
3|asian|8827|10734|餃子の王将|교자노오쇼|교자|기타하마|北浜|||d|gyoza no ohsho osho 오쇼 gyoza no ohsho gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
3|curry|8826|10798|ラ グリシーヌ|라 구리시누|음식점|기타하마|北浜||||ragurishinu
3|asian|8978|10809|北京飯店||중식|기타하마|北浜||||페킨한텐 pekinhanten
3|curry|8984|10773|あらか|아라카|일식·식당|기타하마|北浜|||d|araka
3|curry|9014|10704|軍鶏十番||음식점|기타하마|北浜||||샤모주반 shamojuuban shamojuban
3|curry|9146|10708|ポンテベッキオ|폰테벳키오|이탈리안|기타하마|北浜||||pontebekkio
3|izakaya|9189|10692|ゑびす屋||이자카야|기타하마|北浜||||ゑ비스야 bisuya
3|asian|9255|11220|中華料理 杏||중식|기타하마|北浜||||추카료리안즈 chuukaryourianzu chukaryorianzu
3|izakaya|9285|11201|まことや|마코토야|이자카야|기타하마|北浜||||makotoya
4|ramen|10214|10553|なか卯 太融寺店|나카우|우동|히가시우메다|東梅田||||nakau nakau nakau 나카우타이유지텐 nakautaiyuujiten nakautaiyujiten
4|izakaya|10247|11159|呑助||이자카야|오기마치|扇町||||노미스케 nomisuke
4|ramen|10178|11143|繁昌そば||소바|오기마치|扇町||||한조소바 hanjousoba hanjosoba
4|izakaya|10197|11142|ちんどん|친돈|이자카야|오기마치|扇町||||chindon
4|cafe|10317|11159|西洋茶館||카페·간식|오기마치|扇町||||세이요차칸 seiyouchakan seiyochakan
4|curry|10328|11155|らんぷ亭||음식점|오기마치|扇町||||란푸테이 ranputei
4|cafe|10349|11138|ブレッドファクトリー|부렛도파쿠토리|카페·간식|오기마치|扇町||||bread factory bureddofakutori
4|meat|10351|11154|ビフテキのHibio|비후테키노Hibio|스테이크|오기마치|扇町||||bifutekinohibio
4|okonomi|10415|11133|わなか|와나카|타코야키|오기마치|扇町|||d|wanaka
4|curry|10426|11121|喜陽亭||음식점|오기마치|扇町||||키요친 kiyouchin kiyochin
4|curry|10411|11155|串泰||음식점|오기마치|扇町||||쿠시야스시 kushiyasushi
4|cafe|10432|11134|ビクター|비쿠타|카페·간식|오기마치|扇町|||d|bikuta
4|asian|10563|11158|餃子の王将|교자노오쇼|교자|덴마|天満|||d|gyoza no ohsho osho 오쇼 gyoza no ohsho gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
4|curry|10542|11183|都そば|미야코 소바|음식점|덴마|天満|||d|miyakosoba miyako-soba 토소바 tosoba
4|curry|10518|11217|さち|사치|음식점|덴마|天満||||sachi
4|ramen|10504|11243|金久衛門||라멘|덴마|天満||||키무히사에몬 kimuhisaemon
4|curry|10548|11192|七福神 天満駅前店||음식점|덴마|天満||||시치후쿠진텐마에키마에텐 shichifukujintenmaekimaeten
4|asian|10556|11195|新随園||중식|덴마|天満||||신즈이엔 shinzuien
4|izakaya|10623|11202|じげん|지겐|이자카야|덴마|天満||||jigen
4|izakaya|10631|11204|たか鳥||이자카야|덴마|天満||||타카토리 takatori
4|curry|10641|11203|ジョニーのからあげ|조니노카라아게|음식점|덴마|天満||||joninokaraage
4|curry|10647|11230|ひろや|히로야|이탈리안|덴마|天満||||hiroya
4|curry|10645|11197|とりいし|토리이시|음식점|덴마|天満||||toriishi
4|curry|10650|11176|バッテンよかとお|밧텐요카토오|음식점|덴마|天満||||battenyokatoo battenyokato
4|curry|10651|11193|壺天||음식점|덴마|天満||||츠보텐 tsuboten
4|izakaya|10652|11167|虎之助||이자카야|덴마|天満||||토라노스케 toranosuke
4|meat|10635|11181|マッスルホルモン|맛스루호루몬|야키니쿠|덴마|天満||||massuruhorumon
4|izakaya|10635|11170|みちくさ|미치쿠사|이자카야|덴마|天満||||michikusa
4|curry|10629|11179|ふくみ屋|후쿠미야|음식점|덴마|天満|||d|fukumiya
4|curry|10630|11171|つる家||일식·식당|덴마|天満|||d|츠루카 tsuruka
4|izakaya|10605|11166|満ぞく屋||이자카야|덴마|天満||||만조쿠야 manzokuya
4|curry|10607|11180|武福||음식점|덴마|天満||||타케후쿠 takefuku
4|ramen|10659|11176|煮干しらーめん玉五郎||라멘|덴마|天満||||니보시시라멘다마고로우 niboshishiramendamagorou niboshishiramendamagoro
4|meat|10663|11188|焼肉五六八||야키니쿠|덴마|天満||||야키니쿠고로쿠하치 yakinikugorokuhachi
4|curry|10673|11191|RICCO||이탈리안|덴마|天満
4|izakaya|10712|11183|炭火焼鳥 わっちょい|스미비야키토리 왓초이|야키토리|덴마|天満||||sumibiyakitoriwatchoi
4|izakaya|10740|11185|まんまる|만마루|이자카야|덴마|天満||||manmaru
4|meat|10750|11174|ホルモンすすむ|호루몬스스무|야키니쿠|덴마|天満||||horumonsusumu
4|izakaya|10791|11168|気さく屋||이자카야|덴마|天満||||키사쿠야 kisakuya
4|sushi|10811|11171|鮮||해산물|덴마|天満
4|izakaya|10826|11222|あん|안|이자카야|덴마|天満
4|izakaya|10844|11170|南イタリア居酒屋||이자카야|덴마|天満||||미나미이타리아이자카야 minamiitariaizakaya
4|okonomi|10843|11188|お好み焼なごみ|오코노미야키나고미|오코노미·철판|덴마|天満||||오코노미쇼나고미 okonomishounagomi okonomishonagomi
4|izakaya|10854|11187|かぶら|카부라|이자카야|덴마|天満||||kabura
4|curry|10891|11175|specialist||음식점|덴마|天満
4|izakaya|10557|11182|若どり屋||이자카야|덴마|天満||||와카도리야 wakadoriya
4|curry|10821|11173|恵すけ||일식·식당|덴마|天満||||메구미스케 megumisuke
1|curry|6676|10127|ガスト|가스토|양식|난바|なんば|06:00-29:00||d|gusto gusto gasuto
1|cafe|6680|10001|タリーズコーヒー|탈리스|카페·간식|난바|なんば|||d|tullys tully's coffee 타리즈코히 tarizukohi
4|curry|9782|9529|吉野家|요시노야|음식점|니시우메다|西梅田|||d|yoshinoya yoshinoya yoshinoya
1|izakaya|6515|9868|新世界いっとく|신세카이잇토쿠|이자카야|난바|なんば|||d2|shinsekaiittoku
1|curry|6607|9918|すき家|스키야|음식점|난바|なんば|||d2|sukiya sukiya sukiya 스키카 sukika
1|curry|6608|9947|ぼてじゅう|보테주우|음식점|난바|なんば|||d2|botejuu boteju
1|curry|6619|10080|ぼてじゅう|보테주우|음식점|난바|なんば|||d3|botejuu boteju
1|curry|6348|10055|Pepper Lunch||음식점|난바|難波||||pepper lunch
1|curry|6377|10035|CoCo壱番屋|코코이치방야|카레|난바|難波|||d2|coco ichibanya coco ichibanya CoCo이치반야
1|izakaya|6393|10024|八剣伝|핫켄덴|이자카야|난바|難波|||d2|hakkenden hakkenden 야츠루기츠타에 yatsurugitsutae
1|ramen|6810|10151|天下一品|텐카잇핀|라멘|난바|なんば|||d2|tenkaippin tenka ippin
1|asian|6884|10200|大阪王将|오사카 오쇼|중식|난바|なんば|||d2|osaka ohsho osaka ohsho 오오사카오쇼우 oosakaoushou osakaosho
4|ramen|10870|10549|まんしゅう|만슈우|라멘|나카자키초|中崎町||||manshuu manshu
4|curry|10888|10547|とり達||음식점|나카자키초|中崎町||||토리타치 toritachi
4|cafe|10927|10563|bliss||카페·간식|나카자키초|中崎町
4|cafe|10219|10009|サブウェイ|서브웨이|카페·간식|히가시우메다|東梅田|||d|subway subway sabuwei 사부웨이
4|ramen|10270|10160|都そば|미야코 소바|우동|히가시우메다|東梅田|||d3|miyakosoba miyako-soba 토소바 tosoba
1|curry|6864|10436|吉野家|요시노야|음식점|닛폰바시|近鉄日本橋|||d|yoshinoya yoshinoya yoshinoya
1|curry|6885|10500|すき家|스키야|음식점|닛폰바시|近鉄日本橋|||d|sukiya sukiya sukiya 스키카 sukika
2|curry|6885|10566|すき家|스키야|음식점|닛폰바시|日本橋|||d2|sukiya sukiya 스키카 sukika
1|cafe|7001|10149|星乃珈琲店|호시노 Kōhī 텐|카페·간식|난바|なんば||||hoshino coffee hoshino kohi ten 호시노코히텐
0|curry|7132|10119|吉野家|요시노야|음식점|신사이바시|心斎橋|||d|yoshinoya yoshinoya yoshinoya
0|cafe|7456|10146|ドトールコーヒーショップ 心斎橋1丁目店|도토루|카페·간식|신사이바시|心斎橋|07:15-22:30|||doutor doutor coffee shop 도토루코히숏푸신사이바시1초메텐 dotorukohishoppushinsaibashi1choumeten dotorukohishoppushinsaibashi1chometen
0|cafe|7554|10149|サンマルクカフェ|산마르크 카페|카페·간식|신사이바시|心斎橋|||d|saint marc saint marc cafe sanmaruku kafe 산마루쿠카페
0|cafe|7602|10132|クリスピー・クリーム・ドーナツ 北心斎橋店|쿠리스피・쿠리무・도나츠|카페·간식|신사이바시|心斎橋||||krispy kreme doughnuts 쿠리스피・쿠리무・도나츠키타신사이바시텐 kurisupi kurimu donatsukitashinsaibashiten
0|cafe|7619|10129|サブウェイ|서브웨이|카페·간식|신사이바시|心斎橋|||d|subway subway sabuwei 사부웨이
0|cafe|7652|10132|ドトールコーヒーショップ 北心斎橋店|도토루|카페·간식|신사이바시|心斎橋||||doutor doutor coffee shop 도토루코히숏푸키타신사이바시텐 dotorukohishoppukitashinsaibashiten
0|curry|7707|10121|ガスト|가스토|양식|신사이바시|心斎橋|||d|gusto gusto gasuto
0|cafe|7771|10156|上島珈琲店|우에시마커피(신사이바시점)|카페·간식|신사이바시|心斎橋|||d|ueshima coffee house 우에시마코히텐 ueshimakohiten
0|meat|7824|10131|バーガーキング|버거킹|버거|신사이바시|心斎橋|||d|burger king burger king 바가킨구 bagakingu
0|meat|8228|10162|フレッシュネスバーガー|후렛슈네스바가|버거|혼마치|本町|||d|freshness burger furesshunesubaga
3|curry|9710|11460|イルカミネット|이루카미넷토|이탈리안|오사카텐만구|大阪天満宮||||irukaminetto
3|ramen|9707|11476|得得うどん||우동|오사카텐만구|大阪天満宮|11:00-22:00|||토쿠토쿠돈 tokutokuudon tokutokudon
3|curry|9737|11658|華食堂||일식·식당|오사카텐만구|大阪天満宮||||하나쇼쿠도우 hanashokudou hanashokudo
3|ramen|9641|11500|うどんの極心||우동|오사카텐만구|大阪天満宮||||우돈노쿄쿠신 udonnokyokushin
1|curry|6964|10389|食道園||음식점|닛폰바시|近鉄日本橋|||d2|쇼쿠도엔 shokudouen shokudoen
1|ramen|7183|10645|なか卯|나카우|우동|나가호리바시|長堀橋|||d|nakau nakau nakau
1|curry|7288|10644|すき家|스키야|음식점|나가호리바시|長堀橋|||d|sukiya sukiya sukiya 스키카 sukika
1|izakaya|6934|10201|土間土間|도마도마|이자카야|난바|なんば||||doma-doma domadoma
4|curry|9223|10414|ISLAND||양식|나니와바시|なにわ橋
3|curry|9487|11087|カレーハウス|카레하우스|카레|미나미모리마치|南森町||||karehausu
3|curry|9472|11177|じゃんぼ総本舗||음식점|오사카텐만구|大阪天満宮|||d|잔보소혼포 janbosouhonpo janbosohonpo
3|curry|9437|11178|からみつ屋|카라미츠야|카레|오사카텐만구|大阪天満宮||||karamitsuya
3|meat|9452|11177|くろうど|쿠로도|야키니쿠|오사카텐만구|大阪天満宮||||kuroudo kurodo
3|ramen|9485|11191|Tonkotsu Gyokai Ramen Kozou Mata Omaeka 南森町店||라멘|오사카텐만구|大阪天満宮||||TonkotsuGyokaiRamenKozouMataOmaeka미나미모리마치텐 tonkotsugyokairamenkozoumataomaekaminamimorimachiten tonkotsugyokairamenkozomataomaekaminamimorimachiten
3|izakaya|9483|11177|一天||이자카야|오사카텐만구|大阪天満宮||||잇텐 itten
3|cafe|9505|11175|麗門||카페·간식|오사카텐만구|大阪天満宮||||우라라몬 uraramon
3|ramen|9510|11176|天一更科||면 요리|오사카텐만구|大阪天満宮||||텐이치사라시나 tenichisarashina
3|izakaya|9523|11191|鶏屋じぞう||이자카야|오사카텐만구|大阪天満宮||||니와토리야지조우 niwatoriyajizou niwatoriyajizo
3|cafe|9538|11189|豆香||카페·간식|오사카텐만구|大阪天満宮||||마메코우 mamekou mameko
3|curry|9547|11188|たから|타카라|일식·식당|오사카텐만구|大阪天満宮||||takara
3|cafe|9547|11171|伊吹珈琲||카페·간식|오사카텐만구|大阪天満宮||||이부키코히 ibukikohi
3|sushi|9574|11172|鮨処利久||스시|오사카텐만구|大阪天満宮||||스시토코로토시히사 sushitokorotoshihisa
3|curry|9590|11170|一富士||음식점|오사카텐만구|大阪天満宮|||d|이치후지 ichifuji
3|sushi|9617|11170|とっつぁん|톳츠안|해산물|오사카텐만구|大阪天満宮|||d|tottsan
3|sushi|9686|11166|宇奈とと 南森町店||장어|미나미모리마치|南森町|11:00-22:30|||토토미나미모리마치텐 totominamimorimachiten
3|izakaya|9730|11154|バルセロナ|바루세로나|이자카야|미나미모리마치|南森町||||baruserona
2|curry|6648|11959|ケンタッキーフライドチキン|KFC|음식점|오사카우에혼마치|大阪上本町|10:00-22:00||d|kfc kentucky 켄터키 kfc kentakki furaidochikin 켄탓키후라이도치킨
2|ramen|6582|11893|なか卯|나카우|우동|오사카우에혼마치|大阪上本町|||d|nakau nakau nakau
2|meat|6572|11886|フレッシュネスバーガー|후렛슈네스바가|버거|오사카우에혼마치|大阪上本町|||d|freshness burger furesshunesubaga
2|curry|6511|11823|鳥造||음식점|오사카우에혼마치|大阪上本町||||토리미야츠코 torimiyatsuko
2|curry|6515|11804|味むそう||음식점|다니마치큐초메|谷町九丁目||||아지무소우 ajimusou ajimuso
2|curry|6520|11758|CoCo壱番屋|코코이치방야|카레|다니마치큐초메|谷町九丁目|||d|coco ichibanya coco ichibanya koko ichiban-ya CoCo이치반야
2|asian|6666|11784|大阪王将|오사카 오쇼|중식|다니마치큐초메|谷町九丁目|||d|osaka ohsho osaka ohsho 오오사카오쇼우 oosakaoushou osakaosho
2|curry|6664|11776|上六食堂||일식·식당|다니마치큐초메|谷町九丁目||||우에로쿠쇼쿠도우 uerokushokudou uerokushokudo
2|curry|6623|11684|韓八亭||음식점|다니마치큐초메|谷町九丁目||||칸하치친 kanhachichin
2|curry|6624|11651|蘭亭||음식점|다니마치큐초메|谷町九丁目|||d|란테이 rantei
2|ramen|6695|11531|らーめん亀王||라멘|다니마치큐초메|谷町九丁目||||라멘카메오우 ramenkameou ramenkameo
2|curry|6607|11586|松屋 谷町九丁目店|마츠야|음식점|다니마치큐초메|谷町九丁目||||matsuya 마쓰야 matsuya matsuya 마츠야타니마치큐초메텐 matsuyatanimachikyuuchoumeten matsuyatanimachikyuchometen
0|curry|7661|10099|CoCo壱番屋|코코이치방야|카레|신사이바시|心斎橋|||d|coco ichibanya coco ichibanya CoCo이치반야
4|curry|9068|8645|SAINT-LOUIS AMUSE||음식점|나카노시마|中之島||||아무세
4|cafe|9091|8667|de sign de > cafe||카페·간식|나카노시마|中之島||||카페
4|izakaya|9311|8428|しゃかりき 432゛|샤카리키 432 ゙|이자카야|신후쿠시마|新福島||||shakariki432
3|izakaya|9718|11308|桜坂||이자카야|오사카텐만구|大阪天満宮||||사쿠라자카 sakurazaka
3|izakaya|9712|11372|日本酒専門店||이자카야|오사카텐만구|大阪天満宮||||닛폰슈센몬텐 nipponshusenmonten
3|asian|9708|11436|弄堂|론탄|중식|오사카텐만구|大阪天満宮||||rontan 로도우 roudou rodo
3|curry|9707|11467|きち屋|키치야|음식점|오사카텐만구|大阪天満宮||||kichiya
3|asian|9677|11765|天府一品||중식|오사카텐만구|大阪天満宮||||텐후이치힌 tenfuichihin
3|curry|9658|11773|やよい軒|야요이켄|일식·식당|오사카텐만구|大阪天満宮|||d|yayoiken yayoiken yayoiken 야요이노키 yayoinoki
3|ramen|9679|11839|薩摩っ子||라멘|오사카텐만구|大阪天満宮|||d|사츠맛코 satsumakko
3|izakaya|9732|11823|吉鳥||이자카야|오사카텐만구|大阪天満宮|||d|요시토리 yoshitori
3|curry|9759|11826|中央軒||음식점|오사카텐만구|大阪天満宮||||추오노키 chuuounoki chuonoki
3|curry|9803|11828|中房||음식점|오사카텐만구|大阪天満宮||||추보우 chuubou chubo
3|curry|9830|11793|どんどん|돈돈|음식점|오사카텐만구|大阪天満宮||||dondon
3|ramen|9871|11830|らーめん 魔法堂||라멘|오사카텐만구|大阪天満宮||||라멘마호도우 ramenmahoudou ramenmahodo
3|okonomi|9936|11798|鉄板ステーキ ピュール||오코노미·철판|오사카텐만구|大阪天満宮||||텟판스테키퓨루 teppansutekipyuru
3|izakaya|9963|11837|ぬくぬく|누쿠누쿠|이자카야|오사카텐만구|大阪天満宮||||nukunuku
3|izakaya|9948|11799|タバーン松が枝||이자카야|오사카텐만구|大阪天満宮||||타반마츠가에 tabanmatsugae
3|curry|9987|11804|カレー|카레|카레|오사카텐만구|大阪天満宮|||d|kare
3|curry|9997|11804|うっちー|웃치|음식점|오사카텐만구|大阪天満宮||||utchi
3|curry|10145|11783|とり庵||음식점|덴마|天満||||토리안 torian
3|asian|10162|11741|漫奈無||한식|덴마|天満
3|curry|10272|11785|門||음식점|덴마|天満|||d|mon
3|cafe|10240|11707|ハンプトンコート|한푸톤코토|카페·간식|덴마|天満||||hanputonkoto
3|izakaya|10235|11611|まん月||이자카야|덴마|天満||||만게츠 mangetsu
3|izakaya|10245|11605|一期一会||이자카야|덴마|天満||||이치고이치에 ichigoichie
3|izakaya|10267|11591|源兵衛||이자카야|덴마|天満||||미나모토효에 minamotohyoue minamotohyoe
3|izakaya|10276|11543|心水||이자카야|덴마|天満||||코코로스이 kokorosui
3|asian|10273|11512|インドタイガー|인도타이가|아시안|덴마|天満||||indotaiga
3|curry|10248|11491|sfida||음식점|덴마|天満
3|curry|10256|11412|たけ家||음식점|덴마|天満||||타케카 takeka
3|curry|10254|11385|アレグロ|아레구로|이탈리안|덴마|天満|11:00-15:30,17:30-23:00|||areguro
3|cafe|10280|11361|珈琲館|코히 칸|카페·간식|덴마|天満|||d|kohikan kohi-kan
3|curry|10284|11345|ワイン食堂|와인식당|일식·식당|덴마|天満||||와인쇼쿠도우 wainshokudou wainshokudo
3|cafe|10278|11341|ティダフルーツ|티다후루츠|카페·간식|덴마|天満||||tidafurutsu
3|curry|10278|11330|USHINABE||음식점|덴마|天満||||우시나베
4|curry|10277|11233|たちばな|타치바나|음식점|오기마치|扇町|||d|tachibana
4|curry|10276|11223|はなれ|하나레|음식점|오기마치|扇町|||d|hanare
4|curry|10254|11169|おんわ|온와|음식점|오기마치|扇町||||onwa
4|cafe|11163|10113|ＭＢＡ||카페·간식|나카쓰|中津
4|cafe|11049|9808|OOZ||카페·간식|나카쓰|中津
4|izakaya|11082|9812|いせや|이세야|이자카야|나카쓰|中津||||iseya
4|curry|11018|9701|中津食堂||일식·식당|나카쓰|中津||||나카츠쇼쿠도우 nakatsushokudou nakatsushokudo
4|meat|11039|9468|焼肉マルヤマ|야키니쿠마루야마|야키니쿠|나카쓰|中津||||yakinikumaruyama
4|curry|11073|9522|たかちゃん|타카찬|음식점|나카쓰|中津||||takachan
4|curry|11073|9533|一歩|잇포|음식점|나카쓰|中津||||ippo 이치호 ichiho
4|ramen|11195|9745|天下一品|텐카잇핀|라멘|나카쓰|中津|||d|tenkaippin tenka ippin
4|curry|11181|9775|中も津や|나카모츠야|음식점|나카쓰|中津||||nakamotsuya
4|izakaya|11208|9756|夢佐志|무사시|이자카야|나카쓰|中津||||musashi 유메사시 yumesashi
4|curry|11220|9805|御徳屋|고토쿠야|음식점|나카쓰|中津||||gotokuya
4|izakaya|11209|9796|満留満|마루만|이자카야|나카쓰|中津||||maruman 만토메미츠루 mantomemitsuru
4|curry|11254|9796|やよい軒|야요이켄|일식·식당|나카쓰|中津|||d|yayoiken yayoiken yayoiken 야요이노키 yayoinoki
4|curry|11246|9756|黒門小産弥||음식점|나카쓰|中津||||쿠로몬오산와타루 kuromonosanwataru
4|cafe|11318|9498|カンテグランデ|칸테구란데|카페·간식|나카쓰|中津||||kantegurande
2|cafe|6321|10263|コメダ珈琲|코메다 커피|카페·간식|난바|難波|||d|komeda 코메다코히 komedakohi
0|curry|8331|10679|すき家|스키야|음식점|사카이스지혼마치|堺筋本町|||d|sukiya sukiya sukiya 스키카 sukika
0|curry|8403|10629|ガスト|가스토|양식|사카이스지혼마치|堺筋本町|||d|gusto gusto gasuto
0|curry|8379|10331|やよい軒|야요이켄|일식·식당|혼마치|本町|||d|yayoiken yayoiken yayoiken 야요이노키 yayoinoki
0|cafe|8427|10270|ドトールコーヒーショップ 安土町店|도토루|카페·간식|혼마치|本町||||doutor doutor coffee shop dotoru kohi shoppu 도토루코히숏푸아즈치마치텐 dotorukohishoppuazuchimachiten
3|ramen|8611|11182|なか卯|나카우|우동|사카이스지혼마치|堺筋本町|||d|nakau nakau nakau
3|curry|8321|11532|やよい軒|야요이켄|일식·식당|다니마치욘초메|谷町四丁目|||d|yayoiken yayoiken yayoiken 야요이노키 yayoinoki
3|curry|8315|11551|かっぽうぎ|캇포기|음식점|다니마치욘초메|谷町四丁目|||d2|kappougi kappogi
4|cafe|9265|10137|カフェ・ベローチェ 淀屋橋店|카페・베로체|카페·간식|요도야바시|淀屋橋||||cafe veloce kafe beroche 카페・베로체요도야바시텐 kafe berocheyodoyabashiten
4|curry|9203|10320|松屋 淀屋橋店|마츠야|음식점|요도야바시|淀屋橋|05:00-23:00|||matsuya 마쓰야 matsuya matsuya 마츠야요도야바시텐 matsuyayodoyabashiten
4|cafe|9163|10387|KEN WEST||카페·간식|나니와바시|なにわ橋||||켄
4|izakaya|9155|10302|ぢどっこ|지돗코|이자카야|요도야바시|淀屋橋|||d|jidokko
4|izakaya|9154|10279|味浪漫||이자카야|요도야바시|淀屋橋||||아지로만 ajirouman ajiroman
4|curry|9157|10191|淀屋橋じゅうじゅう||음식점|요도야바시|淀屋橋||||요도야바시주주우 yodoyabashijuujuu yodoyabashijuju
4|curry|9030|10280|HANA||음식점|요도야바시|淀屋橋||||하나
4|curry|9057|10285|やなぎ|야나기|음식점|요도야바시|淀屋橋||||yanagi
3|izakaya|9069|10492|YELLOW APE CRAFT||이자카야|기타하마|北浜||||아페
3|curry|9063|10573|ぢどっこ|지돗코|음식점|기타하마|北浜|||d|jidokko
3|curry|9057|10591|ラペティ ロアラブッシュ|라페티 로아라붓슈|프렌치|기타하마|北浜||||rapetiroarabusshu
3|cafe|9073|10644|GOKAN||카페·간식|기타하마|北浜||||고칸
4|izakaya|10721|11344|くいしんぼう|쿠이신보우|이자카야|덴마|天満||||kuishinbou kuishinbo
4|sushi|10714|11339|玄品ふぐ||해산물|덴마|天満|||d|겐힌후구 genhinfugu
4|curry|10713|11342|済州||음식점|덴마|天満||||사이슈우 saishuu saishu
4|curry|10708|11340|やまね|야마네|음식점|덴마|天満||||yamane
4|curry|10696|11322|墨国回転豚料理||양식|덴마|天満||||보쿠코쿠카이텐부타료리 bokukokukaitenbutaryouri bokukokukaitenbutaryori
4|sushi|10717|11300|奴寿司||스시|덴마|天満|||d|야츠스시 yatsusushi
4|curry|10721|11319|orb天満||음식점|덴마|天満||||orb텐만 orbtenman
4|curry|10769|11327|上海食苑||음식점|덴마|天満||||샨하이쇼쿠엔 shanhaishokuen
4|curry|10744|11322|とりぼうず|토리보즈|음식점|덴마|天満||||toribouzu toribozu
4|curry|10796|11222|ダイワ食堂|다이와식당|일식·식당|덴마|天満||||다이와쇼쿠도우 daiwashokudou daiwashokudo
4|curry|10802|11245|玉一||음식점|덴마|天満||||타마이치 tamaichi
4|curry|10812|11225|でんえん|덴엔|음식점|덴마|天満||||denen
4|cafe|9333|9413|スターバックス|스타벅스|카페·간식|와타나베바시|渡辺橋|||d|starbucks coffee starbucks sutah-bakkusu 스타밧쿠스 sutabakkusu
4|curry|9206|9599|庄や||음식점|히고바시|肥後橋||||쇼야 shouya shoya
4|izakaya|11091|9564|あっちゃんのからあげ屋 中津店|앗찬노카라아게야|쿠시카츠|나카쓰|中津||||앗찬노카라아게야나카츠텐 atchannokaraageyanakatsuten
1|ramen|6303|9995|丸亀製麺|마루가메 제면|면 요리|난바|難波|||d|marugame seimen marugame seimen 마루가메세이멘
4|okonomi|11081|9325|お好み焼き 鉄板 さくら||오코노미·철판|나카쓰|中津||||오코노미야키텟판사쿠라 okonomiyakiteppansakura
4|izakaya|11093|9328|立呑 中津3-17-5（SO-KEN 2号店）||이자카야|나카쓰|中津||||타츠나카츠3-17-5(SO-KEN2고텐) tatsunakatsu3 17 5 so ken2gouten tatsunakatsu3 17 5 so ken2goten
4|izakaya|11225|9241|ANDY||이자카야|나카쓰|中津
4|cafe|11216|9138|01 ZERO ONE||카페·간식|나카쓰|中津||||제로 오네
4|curry|11390|9851|たつみ|타츠미|음식점|나카쓰|中津||||tatsumi
4|ramen|11086|9249|洋麺酒場 BenNu||면 요리|나카쓰|中津||||요멘사카바BenNu youmensakababennu yomensakababennu
4|izakaya|11022|9395|ふるさと|후루사토|이자카야|나카쓰|中津||||furusato
4|cafe|11011|9392|きゅうり喫茶店|큐리킷사점|카페·간식|나카쓰|中津||||큐리킷사텐 kyuurikissaten kyurikissaten
0|cafe|7586|10232|珈琲館|코히 칸|카페·간식|신사이바시|心斎橋|||d|kohikan kohi-kan
0|curry|7684|10618|すき家|스키야|음식점|나가호리바시|長堀橋|||d2|sukiya sukiya sukiya 스키카 sukika
0|ramen|7800|10653|なか卯|나카우|우동|나가호리바시|長堀橋|||d2|nakau nakau nakau
0|cafe|7825|10616|珈琲館|코히 칸|카페·간식|나가호리바시|長堀橋|||d|kohikan kohi-kan
0|curry|7842|10659|やよい軒|야요이켄|일식·식당|나가호리바시|長堀橋|||d|yayoiken yayoiken yayoiken 야요이노키 yayoinoki
0|curry|7925|10558|ほっともっと|홋토못토|일식·식당|사카이스지혼마치|堺筋本町|||d|hotto motto
0|meat|7891|10661|マクドナルド|맥도날드|버거|사카이스지혼마치|堺筋本町|||d|mcdonalds mcdonald's makudonarudo 마쿠도나루도
0|curry|7967|10624|CoCo壱番屋|코코이치방야|카레|사카이스지혼마치|堺筋本町|||d|coco ichibanya coco ichibanya koko ichiban-ya CoCo이치반야
0|curry|8230|10339|すき家|스키야|음식점|사카이스지혼마치|堺筋本町|||d2|sukiya sukiya sukiya 스키카 sukika
0|cafe|8240|10371|Holly's Cafe||카페·간식|사카이스지혼마치|堺筋本町|||d2|카페
0|curry|8225|10412|吉野家|요시노야|음식점|사카이스지혼마치|堺筋本町|||d|yoshinoya yoshinoya yoshinoya
0|cafe|8248|10665|タリーズコーヒー|탈리스|카페·간식|사카이스지혼마치|堺筋本町|||d|tullys tully's coffee 타리즈코히 tarizukohi
0|cafe|8548|10670|ドトールコーヒーショップ 備後町1丁目店|도토루|카페·간식|사카이스지혼마치|堺筋本町||||doutor doutor coffee shop dotoru kohi shoppu 도토루코히숏푸빈고마치1초메텐 dotorukohishoppubingomachi1choumeten dotorukohishoppubingomachi1chometen
0|izakaya|8596|10630|楽の助||이자카야|사카이스지혼마치|堺筋本町||||라쿠노스케 rakunosuke
0|asian|8611|10582|味宝楼||중식|사카이스지혼마치|堺筋本町|||d|아지타카라로우 ajitakararou ajitakararo
0|curry|8620|10567|つるしんたん|츠루신탄|음식점|사카이스지혼마치|堺筋本町|||d|tsurushintan
0|curry|8638|10571|ほっともっと|홋토못토|일식·식당|사카이스지혼마치|堺筋本町|||d2|hotto motto
0|curry|8590|10447|ほっかほっか亭|홋카 홋카 테이|일식·식당|사카이스지혼마치|堺筋本町|||d|hokka hokka tei 홋카홋카친 hokkahokkachin
0|curry|8614|10469|江戸菊||음식점|사카이스지혼마치|堺筋本町||||에도키쿠 edokiku
0|asian|8632|10449|タージ|타지|아시안|사카이스지혼마치|堺筋本町||||taji
0|izakaya|8695|10532|大喜||이자카야|기타하마|北浜||||다이기 daigi
0|izakaya|8691|10550|温酒場||이자카야|기타하마|北浜||||유타카사카바 yutakasakaba
3|cafe|8717|10637|コメダ珈琲店 北浜南店|코메다 커피|카페·간식|기타하마|北浜||||komeda komeda's coffee komeda kohiten 코메다코히텐키타하마미나미텐 komedakohitenkitahamaminamiten
3|ramen|8752|10674|うどん王 北浜店||우동|기타하마|北浜||||우돈오키타하마텐 udonoukitahamaten udonokitahamaten
3|curry|8776|10676|すき家|스키야|음식점|기타하마|北浜|||d|sukiya sukiya sukiya 스키카 sukika
3|ramen|8793|10671|鶴丸饂飩本舗||우동|기타하마|北浜|||d|츠루마루돈혼포 tsurumaruudonhonpo tsurumarudonhonpo
3|okonomi|8813|10638|風月||오코노미·철판|기타하마|北浜|||d|후게츠 fuugetsu fugetsu
4|curry|10980|9230|ピエロハーバー|피에로하바|음식점|나카쓰|中津||||pierohaba
0|cafe|8342|10023|スターバックス|스타벅스|카페·간식|혼마치|本町|||d|starbucks coffee starbucks sutah-bakkusu 스타밧쿠스 sutabakkusu
0|curry|8230|10217|松屋 大阪本町店|마츠야|음식점|혼마치|本町||||matsuya 마쓰야 matsuya matsuya 마츠야오오사카혼초텐 matsuyaoosakahonchouten matsuyaosakahonchoten
0|cafe|8486|10348|サンマルクカフェ 大阪安土町店|산마르크 카페|카페·간식|혼마치|本町||||saint marc saint marc cafe sanmaruku kafe 산마루쿠카페오오사카아즈치마치텐 sanmarukukafeoosakaazuchimachiten sanmarukukafeosakaazuchimachiten
0|izakaya|8537|10348|新世界いっとく|신세카이잇토쿠|이자카야|혼마치|本町|||d|shinsekaiittoku
0|curry|8529|10467|とりなん|토리난|음식점|사카이스지혼마치|堺筋本町||||torinan
0|ramen|8545|10467|つるまるうどん|츠루마루돈|우동|사카이스지혼마치|堺筋本町|||d|tsurumaruudon tsurumarudon
0|cafe|8431|10178|PRONTO||카페·간식|혼마치|本町|||d|pronto puronto
0|ramen|8865|9948|美々卯|미미우|면 요리|요도야바시|淀屋橋||||mimiu 요시々우 yoshi u
0|cafe|8934|10042|エクセシオールカフェ|에쿠세시오루카페|카페·간식|요도야바시|淀屋橋||||ekuseshiorukafe
4|cafe|8967|10045|タリーズコーヒー|탈리스|카페·간식|요도야바시|淀屋橋|||d|tullys tully's coffee 타리즈코히 tarizukohi
3|izakaya|8957|11701|鳥貴族|토리키조쿠|야키토리|덴마바시|天満橋|||d|torikizoku torikizoku torikizoku
3|curry|9291|11728|一休||이탈리안|덴마바시|天満橋|||d|잇큐우 ikkyuu ikkyu
3|izakaya|9378|11740|万両||이자카야|덴마바시|天満橋|||d|만료우 manryou manryo
3|asian|9519|11757|ラクシュミー|라쿠슈미|아시안|오사카텐만구|大阪天満宮||||rakushumi
3|asian|9735|11682|ディップ ラスナ|딧푸 라스나|아시안|오사카텐만구|大阪天満宮|||d|dip rasna dippurasuna
3|curry|8934|11852|マーブル|마부루|음식점|덴마바시|天満橋||||maburu
3|izakaya|9774|12911|りょう馬||이자카야|교바시|京橋||||료바 ryouba ryoba
3|curry|9788|12981|ビストロ ド リマージュ|비스토로 도 리마주|프렌치|교바시|京橋||||bisutorodorimaju
3|izakaya|9790|12865|いち五||이자카야|교바시|京橋||||이치고 ichigo
3|izakaya|9688|11754|えにし|에니시|이자카야|오사카텐만구|大阪天満宮||||enishi
3|curry|9768|12728|かごの屋|카고노야|일식·식당|교바시|京橋|||d|kagonoya
4|cafe|9754|10739|ミスタードーナツ|미스터도넛|카페·간식|미나미모리마치|南森町|||d|mister donut mister donut misuta dohnatsu 미스타도나츠 misutadonatsu
4|meat|9791|10881|モスバーガー|모스버거|버거|미나미모리마치|南森町|10:00-20:00||d|mos burger mos burger mosu bahga 모스바가 mosubaga
3|izakaya|9786|12841|一将丸||이자카야|교바시|京橋||||이치쇼마루 ichishoumaru ichishomaru
3|curry|9714|11366|船場カリー||카레|오사카텐만구|大阪天満宮||||후나바카리 funabakari
3|curry|9725|11225|花水木||음식점|오사카텐만구|大阪天満宮||||하나미즈키 hanamizuki
4|cafe|10052|9783|タリーズコーヒー|탈리스|카페·간식|우메다|大阪梅田|||d|tullys tully's coffee 타리즈코히 tarizukohi
4|curry|11014|11144|ガスト|가스토|양식|덴마|天満|||d|gusto gusto gasuto
3|curry|8969|11845|炭火焼料理 和元||음식점|덴마바시|天満橋||||스미비쇼료리카즈하지메 sumibishouryourikazuhajime sumibishoryorikazuhajime
3|cafe|9304|12537|片町カフェ||카페·간식|오사카조키타즈메|大阪城北詰||||카타마치카페 katamachikafe
3|ramen|9324|12596|らぁ麺CLIFF||면 요리|오사카조키타즈메|大阪城北詰||||라아멘CLIFF raamencliff
3|curry|9352|12649|とん太||음식점|오사카조키타즈메|大阪城北詰|||d|톤후토 tonfuto
0|meat|7338|9868|モスバーガー|모스버거|버거|요쓰바시|四ツ橋|||d|mos burger mos burger mosu bahga 모스바가 mosubaga
0|meat|7397|9776|フレッシュネスバーガー|후렛슈네스바가|버거|요쓰바시|四ツ橋|||d|freshness burger furesshunesubaga
4|sushi|11251|11096|くら寿司|쿠라스시|스시|나카자키초|中崎町|||d|kura sushi kura sushi kura-zushi
4|curry|11239|11088|CoCo壱番屋|코코이치방야|카레|나카자키초|中崎町|||d|coco ichibanya coco ichibanya koko ichiban-ya CoCo이치반야
4|izakaya|11231|11091|一軒め酒場||이자카야|나카자키초|中崎町|||d|이치켄메사카바 ichikenmesakaba
3|asian|9409|11194|wanna manna||중식|오사카텐만구|大阪天満宮||||완나 만나
4|curry|11025|11248|ごま屋ちゅうべえ|고마야추베에|음식점|덴마|天満||||gomayachuubee gomayachubee
5|curry|4592|11210|吉野家|요시노야|음식점|텐노지|天王寺|||d|yoshinoya yoshinoya yoshinoya
5|ramen|5454|10402|なか卯|나카우|우동|에비스초|恵美須町|||d|nakau nakau nakau
5|curry|5438|10501|松屋|마츠야|음식점|에비스초|恵美須町|||d|matsuya 마쓰야 matsuya matsuya
3|cafe|10840|12595|Cafe De Finesse||카페·간식|교바시|京橋||||카페
3|meat|10876|12824|和牛焼肉 うのう 都島本通店|와규야키니쿠 우노우|야키니쿠|교바시|京橋|17:00-24:00|||와규야키니쿠노미야코지마혼도오리텐 wagyuuyakinikuunoumiyakojimahondooriten wagyuyakinikunomiyakojimahondoriten
3|izakaya|10890|12456|凡僧|본조|이자카야|덴마|天満||||bonzo 소우 sou
3|izakaya|10879|12782|吉鳥 都島本通店||이자카야|교바시|京橋||||요시토리미야코지마혼도오리텐 yoshitorimiyakojimahondooriten yoshitorimiyakojimahondoriten
3|izakaya|10890|12460|和和|니코니코|이자카야|덴마|天満||||nikoniko 카즈카즈 kazukazu
3|izakaya|10908|12790|魚頭|우오가시|이자카야|교바시|京橋||||uogashi 사카나아타마 sakanaatama
3|cafe|9948|11168|コーヒー館潤||카페·간식|미나미모리마치|南森町||||코히칸준 kohikanjun
3|ramen|9945|11168|篠山ラーメン||라멘|미나미모리마치|南森町||||시노야마라멘 shinoyamaramen
3|izakaya|9950|11168|槻||이자카야|미나미모리마치|南森町||||케야키 keyaki
3|curry|9955|11167|いなば和幸 天神橋商店街店||음식점|미나미모리마치|南森町||||이나바카즈미유키텐진바시쇼텐가이텐 inabakazumiyukitenjinbashishoutengaiten inabakazumiyukitenjinbashishotengaiten
4|curry|10022|10904|ほっともっと|홋토못토|일식·식당|미나미모리마치|南森町|||d|hotto motto hottomotto
4|curry|10932|11676|ココス|코코스|양식|덴마|天満||||coco's kokosu
0|curry|8573|9971|ゆげしま|유게시마|음식점|혼마치|本町||||yugeshima
0|curry|8556|9819|ほっともっと|홋토못토|일식·식당|혼마치|本町|||d|hotto motto
0|curry|8517|9677|信州そば||음식점|혼마치|本町|||d|신슈소바 shinshuusoba shinshusoba
0|curry|8521|9821|いち|이치|음식점|혼마치|本町||||ichi
0|curry|8514|9857|deak||음식점|혼마치|本町
0|curry|8542|9966|ベジブルキッチン|베지부루킷친|음식점|혼마치|本町||||bejiburukitchin
0|curry|8547|10153|いっしん|잇신|음식점|혼마치|本町||||isshin
0|cafe|8508|10175|カフェ・ベローチェ|카페・베로체|카페·간식|혼마치|本町|||d|cafe veloce kafe beroche
0|izakaya|8552|10149|鳥貴族|토리키조쿠|야키토리|혼마치|本町|||d2|torikizoku torikizoku torikizoku
3|curry|9698|12672|FORTISSIMO||이탈리안|오사카조키타즈메|大阪城北詰
3|ramen|9794|12669|一生懸麺 京橋南店||면 요리|교바시|京橋||||잇쇼카카멘쿄바시미나미텐 isshoukakamenkyoubashiminamiten isshokakamenkyobashiminamiten
3|asian|9875|12729|隨心亭||중식|교바시|京橋||||신테이 shintei
1|meat|6705|9527|マクドナルド|맥도날드|버거|JR난바|JR難波|||d|mcdonalds mcdonald's makudonarudo 마쿠도나루도
0|curry|7446|9786|やよい軒|야요이켄|일식·식당|요쓰바시|四ツ橋|||d|yayoiken yayoiken yayoiken 야요이노키 yayoinoki
0|cafe|8370|10190|サンマルクカフェ|산마르크 카페|카페·간식|혼마치|本町|||d|saint marc saint marc cafe sanmaruku kafe 산마루쿠카페
0|curry|7259|9679|松屋 四ツ橋店|마츠야|음식점|요쓰바시|四ツ橋||||matsuya 마쓰야 matsuya matsuya 마츠야욘츠쿄텐 matsuyayontsukyouten matsuyayontsukyoten
0|ramen|7182|9671|なか卯|나카우|우동|요쓰바시|四ツ橋|||d|nakau nakau nakau
4|curry|10231|10240|吉野家|요시노야|음식점|히가시우메다|東梅田|||d|yoshinoya yoshinoya yoshinoya
0|curry|8779|9665|吉野家|요시노야|음식점|히고바시|肥後橋|||d|yoshinoya yoshinoya yoshinoya
4|cafe|9180|9652|スターバックス|스타벅스|카페·간식|히고바시|肥後橋|||d|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
4|curry|9157|9651|松屋 肥後橋店|마츠야|음식점|히고바시|肥後橋|05:00-25:00|||matsuya 마쓰야 matsuya matsuya 마츠야히고바시텐 matsuyahigobashiten
4|curry|10333|9794|吉野家 新梅田食道街店|요시노야|음식점|우메다|梅田|06:00-23:15|||yoshinoya yoshinoya yoshinoya 요시노야신우메다쇼쿠도가이텐 yoshinoyashinumedashokudougaiten yoshinoyashinumedashokudogaiten
4|meat|10382|9822|マクドナルド 新梅田店|맥도날드|버거|우메다|梅田|06:00-23:30|||mcdonalds mcdonald's makudonarudo 마쿠도나루도신우메다텐 makudonarudoshinumedaten
4|curry|9068|9853|ANTICA OSTERIA Dal POMPIETE||이탈리안|히고바시|肥後橋
4|cafe|9243|9563|里山カフェ||카페·간식|히고바시|肥後橋||||사토야마카페 satoyamakafe
3|cafe|8901|10593|丸福珈琲店|마루후쿠 커피점|카페·간식|기타하마|北浜|||d|마루후쿠코히텐 marufukukohiten
4|ramen|11289|11042|つけ麺 つぼや||라멘|나카자키초|中崎町||||츠케멘츠보야 tsukementsuboya
4|curry|11118|10910|いろり|이로리|음식점|나카자키초|中崎町||||irori
5|asian|5032|11385|餃子の王将|교자노오쇼|교자|텐노지|天王寺|||d2|gyoza no ohsho osho 오쇼 gyoza no ohsho gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
2|asian|6552|11869|餃子の王将|교자노오쇼|교자|오사카우에혼마치|大阪上本町|||d|gyoza no ohsho osho 오쇼 gyoza no ohsho gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
4|ramen|11012|9606|なか卯|나카우|우동|나카쓰|中津|||d|nakau nakau
4|cafe|10852|9990|タリーズコーヒー 梅田店茶屋町MBS店|탈리스|카페·간식|우메다|大阪梅田||||tullys tully's coffee tarizu kohi 타리즈코히우메다텐차야마치MBS텐 tarizukohiumedatenchayamachimbsten
3|izakaya|10828|12761|喰道||이자카야|교바시|京橋||||도우 dou
3|izakaya|10833|12776|酒の大丸||이자카야|교바시|京橋|15:00-23:00|||사케노다이마루 sakenodaimaru
3|okonomi|10873|12683|お好み焼き太郎||오코노미·철판|교바시|京橋||||오코노미야키타로우 okonomiyakitarou okonomiyakitaro
3|asian|10862|12622|大阪王将 都島店|오사카 오쇼|중식|교바시|京橋||||osaka ohsho osaka ohsho 오오사카오쇼미야코지마텐 oosakaoushoumiyakojimaten osakaoshomiyakojimaten
3|ramen|10851|12641|麺やきょうすけ|멘야쿄스케|면 요리|교바시|京橋||||menyakyousuke menyakyosuke
3|ramen|10867|12557|なか卯 都島本通店|나카우|우동|덴마|天満||||nakau nakau nakau 나카우미야코지마혼도오리텐 nakaumiyakojimahondooriten nakaumiyakojimahondoriten
3|curry|10935|12609|吉野家 都島駅前店|요시노야|음식점|덴마|天満||||yoshinoya yoshinoya yoshinoya 요시노야미야코지마에키마에텐 yoshinoyamiyakojimaekimaeten
3|cafe|10951|12623|ミスタードーナツ 都島ショップ|미스터도넛|카페·간식|덴마|天満||||mister donut mister donut 미스타도나츠미야코지마숏푸 misutadonatsumiyakojimashoppu
4|sushi|10977|10298|玄品ふぐ||해산물|나카자키초|中崎町|||d|겐힌후구 genhinfugu
5|cafe|5321|9460|Coffee Shop||카페·간식|이마미야|今宮||||커피
4|curry|9353|8774|天喜||음식점|후쿠시마|福島||||텐키 tenki
3|izakaya|9987|11153|ゴウガシャ|고우가샤|이자카야|미나미모리마치|南森町||||gogasha53 고가샤 gougasha
3|izakaya|9016|11464|志な乃亭||이자카야|덴마바시|天満橋||||코코로자시나테이 kokorozashinatei
3|izakaya|9839|11263|七福神（カレー、居酒屋）||이자카야|오사카텐만구|大阪天満宮||||시치후쿠진(카레、이자카야) shichifukujin kare izakaya
3|asian|8444|10878|中華料理上海園||중식|사카이스지혼마치|堺筋本町||||추카료리샨하이엔 chuukaryourishanhaien chukaryorishanhaien
4|curry|10985|11373|はなさく|하나사쿠|음식점|덴마|天満||||hanasaku
3|curry|11030|12682|キッチンオリジン キッチンオリジン 都島店|킷친오리진|일식·식당|덴마|天満||||kitchen origin 킷친오리진킷친오리진미야코지마텐 kitchinorijinkitchinorijinmiyakojimaten
3|curry|10836|12098|ほっともっと 都島本通一丁目店|홋토못토|일식·식당|덴마|天満|09:00-21:00|||hotto motto 홋토못토미야코지마혼도오리이치초메텐 hottomottomiyakojimahondooriichichoumeten hottomottomiyakojimahondoriichichometen
3|okonomi|10940|12613|たこやき風風 都島店||타코야키|덴마|天満||||타코야키후후미야코지마텐 takoyakifuufuumiyakojimaten takoyakifufumiyakojimaten
3|asian|10976|12643|中華×酒家 天頂||중식|덴마|天満||||추카카케루슈카텐초우 chuukakakerushukatenchou chukakakerushukatencho
3|okonomi|11055|12701|お好み奉行||오코노미·철판|교바시|京橋||||오코노미부교우 okonomibugyou okonomibugyo
3|sushi|11270|12852|三陸寿司||스시|교바시|京橋||||산리쿠스시 sanrikusushi
3|curry|11321|12891|モンテプリモ|몬테푸리모|음식점|교바시|京橋||||montepurimo
3|curry|11233|12887|今日亭||음식점|교바시|京橋||||쿄친 kyouchin kyochin
3|curry|11037|12812|ぶん吉||음식점|교바시|京橋||||분키치 bunkichi
3|ramen|11343|12955|昇龍軒||라멘|교바시|京橋||||노보리류노키 noboriryuunoki noboriryunoki
3|curry|11200|12912|わりばし|와리바시|음식점|교바시|京橋||||waribashi
3|curry|10937|12730|ダウーゴ|다우고|이탈리안|교바시|京橋||||daugo
3|curry|10958|12746|八宝亭||음식점|교바시|京橋||||하치타카라테이 hachitakaratei
0|curry|8278|8832|Sagano||이탈리안|아와자|阿波座||||사가노
5|curry|5630|9813|吉野家|요시노야|음식점|다이코쿠초|大国町|||d|yoshinoya yoshinoya
5|curry|5644|9755|ほっともっと|홋토못토|일식·식당|다이코쿠초|大国町|||d|hotto motto
5|curry|5533|9816|すき家|스키야|음식점|다이코쿠초|大国町|||d|sukiya sukiya 스키카 sukika
5|curry|5875|9814|松屋 大国町店|마츠야|음식점|다이코쿠초|大国町||||matsuya 마쓰야 matsuya matsuya 마츠야타이코쿠마치텐 matsuyataikokumachiten
0|curry|7267|9679|CoCo壱番屋|코코이치방야|카레|요쓰바시|四ツ橋|||d|coco ichibanya coco ichibanya CoCo이치반야
0|curry|8696|8752|Fukushima Joto Curry||카레|나카노시마|中之島||||후쿠시마 조토 카레
0|asian|8721|8911|香港楼||중식|나카노시마|中之島|||d|혼콘로우 honkonrou honkonro
4|curry|9038|9271|菜食ごはんRocca||음식점|히고바시|肥後橋||||사이쇼쿠고한Rocca saishokugohanrocca
4|curry|9048|9049|本南鉄火||일식·식당|나카노시마|中之島||||혼미나미텟카 honminamitekka
4|curry|9133|9029|ルミエール|루미에루|음식점|나카노시마|中之島||||rumieru
4|curry|9379|8735|Sabar||음식점|신후쿠시마|新福島
2|curry|6578|12897|松屋 鶴橋店|마츠야|음식점|오사카우에혼마치|大阪上本町||||matsuya 마쓰야 matsuya matsuya 마츠야츠루하시텐 matsuyatsuruhashiten
5|asian|5098|10600|餃子の王将|교자노오쇼|교자|도부쓰엔마에|動物園前|||d2|gyoza no ohsho osho 오쇼 gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
4|ramen|10953|10347|らーめん Ciel|라멘 Ciel|라멘|나카자키초|中崎町||||ramenciel
4|cafe|10719|9649|ドトールコーヒーショップ 梅田芝田店|도토루|카페·간식|우메다|大阪梅田||||doutor doutor coffee shop 도토루코히숏푸메다시바타텐 dotorukohishoppuumedashibataten dotorukohishoppumedashibataten
4|curry|9653|9526|松のや 堂島店|마츠노야|일식·식당|기타신치|北新地|05:00-26:00|||matsunoya matsunoya 마츠노야도지마텐 matsunoyadoujimaten matsunoyadojimaten
4|cafe|10746|9950|スターバックス|스타벅스|카페·간식|우메다|大阪梅田|||d|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
4|curry|8873|8984|La Cuvée||음식점|나카노시마|中之島
3|meat|9941|11377|味楽（焼肉）||야키니쿠|오사카텐만구|大阪天満宮||||아지라쿠(야키니쿠) ajiraku yakiniku
3|curry|9974|11423|ダイナロッソ|다이나롯소|이탈리안|오사카텐만구|大阪天満宮||||dainarosso
3|asian|9560|11391|紅茶||중식|오사카텐만구|大阪天満宮||||코차 koucha kocha
3|curry|9555|11388|信州そば||일식·식당|오사카텐만구|大阪天満宮|||d|신슈소바 shinshuusoba shinshusoba
3|curry|9583|11345|箸の音||일식·식당|오사카텐만구|大阪天満宮||||하시노오토 hashinooto hashinoto
4|cafe|9546|10150|珈琲館 堂島ビルヂング店|코히칸|카페·간식|오에바시|大江橋|08:00-20:00|||kohikan 코히칸도지마비루진구텐 kohikandoujimabirujinguten kohikandojimabirujinguten
1|cafe|6648|10190|コメダ珈琲店 なんば千日前店|코메다 커피|카페·간식|난바|なんば|08:00-22:00|||komeda komeda's coffee komeda kohi-ten 코메다코히텐난바센니치마에텐 komedakohitennanbasennichimaeten
5|curry|5862|9815|CoCo壱番屋 浪速区大国町店|코코이치방야|카레|다이코쿠초|大国町|10:00-25:00|||coco ichibanya coco ichibanya koko ichiban-ya CoCo이치반야나니와쿠오오구니마치텐 cocoichibanyananiwakuoogunimachiten cocoichibanyananiwakuogunimachiten
5|curry|4577|9662|松屋 花園町店|마츠야|음식점|신이마미야|新今宮||||matsuya 마쓰야 matsuya matsuya 마츠야하나조노마치텐 matsuyahanazonomachiten
0|izakaya|8908|10351|にいやま|니이야마|이자카야|기타하마|北浜||||niiyama
3|cafe|10747|12879|喫茶水戸屋||카페·간식|교바시|京橋||||킷사미토야 kissamitoya
3|curry|10955|12664|CoCo壱番屋 都島区都島北通り店|코코이치방야|카레|교바시|京橋||||coco ichibanya coco ichibanya CoCo이치반야미야코지마쿠미야코지마키타도오리텐 cocoichibanyamiyakojimakumiyakojimakitadooriten cocoichibanyamiyakojimakumiyakojimakitadoriten
4|curry|10528|9892|阪急そば||일식·식당|우메다|大阪梅田|07:00-21:30|||한큐소바 hankyuusoba hankyusoba
4|ramen|10999|11275|群青||면 요리|덴마|天満||||군조우 gunjou gunjo
0|curry|6827|8745|松屋 桜川店|마츠야|음식점|시오미바시|汐見橋||||matsuya 마쓰야 matsuya matsuya 마츠야사쿠라가와텐 matsuyasakuragawaten
4|cafe|10852|10580|太陽ノ塔 中崎町本店|타이요 노 토우|카페·간식|나카자키초|中崎町|09:00-22:00|||taiyo no tou 타이요노토나카사키마치혼텐 taiyounotounakasakimachihonten taiyonotonakasakimachihonten
4|asian|10860|10551|SAGUN||아시안|나카자키초|中崎町||||사군
4|cafe|9815|9593|スターバックス|스타벅스|카페·간식|기타신치|北新地|||d|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
4|izakaya|10621|11184|た藁や||이자카야|덴마|天満||||타와라야 tawaraya
2|curry|6619|12608|一龍|이치류우|음식점|오사카우에혼마치|大阪上本町||||ichiryuu
4|curry|10812|9066|ドミノ・ピザ 新梅田店|도미노피자|이탈리안|나카쓰|中津|11:00-25:00|||dominos domino pizza domino piza domino piza 도미노・피자신우메다텐 domino pizashinumedaten
4|curry|10730|11231|岩崎塾||음식점|덴마|天満|||d2|이와사키주쿠 iwasakijuku
3|cafe|9871|11473|寒灯舎||카페·간식|오사카텐만구|大阪天満宮||||칸토샤 kantousha kantosha
4|curry|11201|9203|34 Kitchen||양식|나카쓰|中津|11:00-23:00|||키친
4|asian|11093|9287|SOMA||아시안|나카쓰|中津||||소마
4|meat|9915|9769|モスバーガー 大阪駅前第２ビル店|모스버거|버거|기타신치|北新地|07:30-22:00|||mos burger mos burger 모스바가오오사카에키마에다이2비루텐 mosubagaoosakaekimaedai2biruten mosubagaosakaekimaedai2biruten
3|cafe|9544|11255|カフェミカサ|카페미카사|카페·간식|오사카텐만구|大阪天満宮||||kafemikasa
3|cafe|9471|11272|こまどり|코마도리|카페·간식|오사카텐만구|大阪天満宮||||komadori
3|curry|9456|11271|梅乃助||일식·식당|오사카텐만구|大阪天満宮||||우메노스케 umenosuke
3|izakaya|9431|11252|天神大吉||이자카야|오사카텐만구|大阪天満宮||||텐진다이키치 tenjindaikichi
3|cafe|9447|11272|ボナヌー|보나누|카페·간식|오사카텐만구|大阪天満宮||||bonanu
3|izakaya|9542|11282|みずぐち|미즈구치|이자카야|오사카텐만구|大阪天満宮||||mizuguchi
3|curry|9695|11505|バッファロー|밧파로|음식점|오사카텐만구|大阪天満宮||||baffaro
3|cafe|11281|12865|potto||카페·간식|교바시|京橋||||폿토
2|ramen|6565|11819|うどんの勝ち組||우동|다니마치큐초메|谷町九丁目||||우돈노카치구미 udonnokachigumi
2|ramen|6541|11835|とまこ|토마코|라멘|오사카우에혼마치|大阪上本町||||tomako
2|ramen|6552|11820|れんげラーメン|렌게라멘|라멘|다니마치큐초메|谷町九丁目||||rengeramen
2|cafe|6546|11877|ミスタードーナツ 上本町店|미스터도넛|카페·간식|오사카우에혼마치|大阪上本町||||mister donut mister donut 미스타도나츠에혼마치텐 misutadonatsuuehonmachiten misutadonatsuehonmachiten
3|cafe|10135|11304|フジオ珈琲|후지오커피|카페·간식|오기마치|扇町|||d|후지오코히 fujiokohi
3|curry|10175|11218|BFO||이탈리안|오기마치|扇町
3|curry|10186|11219|かえる食堂|카에루식당|일식·식당|오기마치|扇町||||카에루쇼쿠도우 kaerushokudou kaerushokudo
3|curry|10197|11235|月の日||음식점|오기마치|扇町||||츠키노히 tsukinohi
4|cafe|10165|11160|菊水||카페·간식|오기마치|扇町||||키쿠스이 kikusui
4|curry|9198|8934|オステリア レーブ|오스테리아 레부|이탈리안|나카노시마|中之島||||osteria leb osuteriarebu
4|asian|9134|9553|徐園||중식|히고바시|肥後橋||||조엔 joen
4|ramen|9120|9430|なか卯|나카우|우동|히고바시|肥後橋|||d|nakau nakau
4|ramen|9201|9591|つるまる饂飩||우동|히고바시|肥後橋|||d|츠루마루돈 tsurumaruudon tsurumarudon
4|cafe|10302|9957|ドトールコーヒーショップ ホワイティウメダ店|도토루|카페·간식|우메다|梅田||||doutor doutor coffee shop 도토루코히숏푸호와이티우메다텐 dotorukohishoppuhowaitiumedaten
4|cafe|10199|9856|ドトールコーヒーショップ ホワイティうめだセンターモール店|도토루|카페·간식|우메다|大阪梅田||||doutor doutor coffee shop 도토루코히숏푸호와이티우메다센타모루텐 dotorukohishoppuhowaitiumedasentamoruten
4|cafe|9872|9584|ドトールコーヒーショップ 大阪駅前第一ビル店|도토루|카페·간식|니시우메다|西梅田||||doutor doutor coffee shop 도토루코히숏푸오오사카에키마에다이이치비루텐 dotorukohishoppuoosakaekimaedaiichibiruten dotorukohishoppuosakaekimaedaiichibiruten
4|curry|10756|11048|うまい屋|우마이야|음식점|덴마|天満|11:30-19:00|||umaiya
4|curry|10799|11107|スピリッツ|스피릿츠|음식점|덴마|天満||||supirittsu
0|cafe|8112|10083|ドトールコーヒーショップ 本町店|도토루|카페·간식|혼마치|本町||||doutor doutor coffee shop 도토루코히숏푸혼초텐 dotorukohishoppuhonchouten dotorukohishoppuhonchoten
0|cafe|8144|10436|ドトールコーヒーショップ 本町中央大通り店|도토루|카페·간식|사카이스지혼마치|堺筋本町||||doutor doutor coffee shop 도토루코히숏푸혼마치추오오오도오리텐 dotorukohishoppuhonmachichuuouoodooriten dotorukohishoppuhonmachichuoodoriten
0|cafe|7822|10079|（株）ドトールコーヒー ＤＣＳ西日本本部|도토루|카페·간식|신사이바시|心斎橋||||doutor doutor cafe (카부)도토루코히DCS니시니혼혼부 kabu dotorukohidcsnishinihonhonbu
0|cafe|8759|10540|ドトールコーヒーショップ 平野町店|도토루|카페·간식|기타하마|北浜||||doutor doutor coffee shop 도토루코히숏푸히라노마치텐 dotorukohishoppuhiranomachiten
4|cafe|9009|9941|ドトールコーヒーショップ 淀屋橋南店|도토루|카페·간식|요도야바시|淀屋橋||||doutor doutor coffee shop 도토루코히숏푸요도야바시미나미텐 dotorukohishoppuyodoyabashiminamiten
0|cafe|8870|10186|ドトールコーヒーショップ道修町店 (新芝川ビル1F)|도토루|카페·간식|요도야바시|淀屋橋||||doutor doutor cafe 도토루코히숏푸도쇼마치텐(신시바카와비루1F) dotorukohishoppudoshoumachiten shinshibakawabiru1f dotorukohishoppudoshomachiten shinshibakawabiru1f
3|cafe|8994|10505|ドトールコーヒーショップ 高麗橋店|도토루|카페·간식|기타하마|北浜||||doutor doutor coffee shop 도토루코히숏푸코라이바시텐 dotorukohishoppukouraibashiten dotorukohishoppukoraibashiten
4|cafe|9166|10185|ドトールコーヒーショップ 淀屋橋店|도토루|카페·간식|요도야바시|淀屋橋||||doutor doutor coffee shop 도토루코히숏푸요도야바시텐 dotorukohishoppuyodoyabashiten
4|cafe|9751|10446|ドトールコーヒーショップ 西天満宇治電ビル店|도토루|카페·간식|나니와바시|なにわ橋||||doutor doutor coffee shop 도토루코히숏푸니시텐마우지덴비루텐 dotorukohishoppunishitenmaujidenbiruten
4|cafe|10081|9808|ドトールコーヒーショップ ディアモール店|도토루|카페·간식|우메다|大阪梅田||||doutor doutor coffee shop 도토루코히숏푸디아모루텐 dotorukohishoppudiamoruten
3|cafe|9027|11787|ドトールコーヒーショップ 天満橋OMMビル店|도토루|카페·간식|덴마바시|天満橋||||doutor doutor coffee shop 도토루코히숏푸텐마바시OMM비루텐 dotorukohishopputenmabashiommbiruten
3|ramen|9001|11815|味千拉麺 OMM店||라멘|덴마바시|天満橋||||아지센멘OMM텐 ajisenmenommten
3|cafe|9892|11473|cafe lunch Classe||카페·간식|오사카텐만구|大阪天満宮||||카페
3|izakaya|9896|11474|季節料理 ぜん||이자카야|오사카텐만구|大阪天満宮||||키세츠료리젠 kisetsuryourizen kisetsuryorizen
3|ramen|9889|11478|ラーメン 赤鬼||라멘|오사카텐만구|大阪天満宮||||라멘아카오니 ramenakaoni
0|asian|8476|8535|シダラタ|시다라타|아시안|아와자|阿波座|||d|shidarata
0|cafe|8434|8567|珈琲家||카페·간식|아와자|阿波座||||코히카 kohika
0|cafe|8450|8556|martha||카페·간식|아와자|阿波座
5|cafe|4615|11249|サンマルクカフェ|산마르크 카페|카페·간식|텐노지|天王寺|||d|saint marc saint marc cafe 산마루쿠카페 sanmarukukafe
5|cafe|4768|11385|スターバックス MIO プラザ店|스타벅스|카페·간식|텐노지|天王寺||||starbucks coffee starbucks 스타밧쿠스MIO푸라자텐 sutabakkusumiopurazaten
5|cafe|4698|11367|サンマルクカフェ|산마르크 카페|카페·간식|텐노지|天王寺|||d2|saint marc saint marc cafe 산마루쿠카페 sanmarukukafe
4|meat|10686|11123|とんかつ かつ満||돈카츠|덴마|天満||||톤카츠카츠미츠루 tonkatsukatsumitsuru
4|curry|10807|11547|ピザーラ 天満店|피자라|이탈리안|덴마|天満||||pizza-la 피자라텐만텐 pizaratenmanten
4|meat|10767|11114|タケル 天満店|타케루|스테이크|덴마|天満||||takeru 타케루텐만텐 takerutenmanten
4|curry|10652|11123|天満七福神||음식점|덴마|天満||||텐마시치후쿠진 tenmashichifukujin
4|curry|10607|11144|勝男 -KATSUO-||음식점|덴마|天満||||카츠오-KATSUO- katsuo katsuo
4|curry|10630|11122|播鳥||음식점|덴마|天満|||d|토리 tori
4|curry|10653|11161|壷天||음식점|덴마|天満|||d|츠보텐 tsuboten
4|curry|10607|11122|天ぷら まきの|텐푸라 마키노|음식점|덴마|天満|11:00-22:00|||makino tempura restaurant tenpuramakino
4|cafe|10897|11636|ホリーズカフェ デイリーカナートイズミヤ天六樋之口店|호리즈카페|카페·간식|덴마|天満||||호리즈카페데이리카나토이즈미야텐로쿠테노쿠치텐 horizukafedeirikanatoizumiyatenrokutenokuchiten
3|curry|9811|11081|街かど屋 南森町店||음식점|미나미모리마치|南森町||||마치카도야미나미모리마치텐 machikadoyaminamimorimachiten
2|cafe|6583|12901|クロッカス|쿠롯카스|카페·간식|오사카우에혼마치|大阪上本町||||crocus kurokkasu
2|curry|6438|12858|三玄||음식점|오사카우에혼마치|大阪上本町||||산겐 sangen
2|ramen|6584|12987|麺やむらた|멘야무라타|면 요리|다마쓰쿠리|玉造||||menyamurata
2|asian|6586|12942|餃子の王将 鶴橋駅前店|교자노오쇼|교자|오사카우에혼마치|大阪上本町||||gyoza no ohsho osho 오쇼 gyoza no ohsho 교자노오쇼츠루하시에키마에텐 gyouzanooushoutsuruhashiekimaeten gyozanoushotsuruhashiekimaeten
2|curry|6614|12952|上等カレー||카레|다마쓰쿠리|玉造|||d|조토카레 joutoukare jotokare
2|asian|6580|12909|アジヨシ 別館|아지요시|한식|오사카우에혼마치|大阪上本町||||아지요시벳칸 ajiyoshibekkan
2|curry|6268|12703|ガスト|가스토|양식|오사카우에혼마치|大阪上本町|||d|gusto gusto gasuto
5|curry|5736|12960|力餅||음식점|데라다초|寺田町|||d|치카라모치 chikaramochi
5|curry|5761|12817|キッチンオリジン 桃谷店|킷친오리진|일식·식당|오사카우에혼마치|大阪上本町||||kitchen origin 킷친오리진모모다니텐 kitchinorijinmomodaniten
5|asian|5775|12830|餃子の王将 桃谷店|교자노오쇼|교자|오사카우에혼마치|大阪上本町||||gyoza no ohsho osho 오쇼 gyoza no ohsho 교자노오쇼모모다니텐 gyouzanooushoumomodaniten gyozanoushomomodaniten
5|curry|5758|12789|鳴門屋||음식점|오사카우에혼마치|大阪上本町||||나루토야 narutoya
5|meat|5781|12733|マクドナルド|맥도날드|버거|오사카우에혼마치|大阪上本町|||d|mcdonalds mcdonald's 마쿠도나루도 makudonarudo
5|izakaya|5875|12760|桃谷温酒場||이자카야|오사카우에혼마치|大阪上本町||||모모다니아츠시사카바 momodaniatsushisakaba
5|curry|5744|12995|ポキナ３６９|포키나369|프렌치|데라다초|寺田町||||pokina369
5|curry|5795|12729|宮本むなし||음식점|오사카우에혼마치|大阪上本町||||미야모토무나시 miyamotomunashi
2|curry|6301|12926|lagoon||음식점|오사카우에혼마치|大阪上本町
2|curry|6479|12988|狸狸亭||음식점|오사카우에혼마치|大阪上本町|||d|타누키타누키테이 tanukitanukitei
2|curry|6487|12985|隆||음식점|오사카우에혼마치|大阪上本町||||타카시 takashi
5|curry|5754|12720|がんこ|간코|음식점|오사카우에혼마치|大阪上本町||||ganko
2|curry|5915|12772|月||음식점|오사카우에혼마치|大阪上本町||||츠키 tsuki
4|izakaya|11009|11238|天六マッシュアップ||이자카야|덴마|天満||||텐로쿠맛슈앗푸 tenrokumasshuappu
3|sushi|9868|11157|Sabar 南森町店||해산물|미나미모리마치|南森町||||sabar Sabar미나미모리마치텐 sabarminamimorimachiten
3|cafe|9681|11367|カステイリョ|카스테이료|카페·간식|오사카텐만구|大阪天満宮||||kasuteiryo
3|izakaya|9650|11364|一直||이자카야|오사카텐만구|大阪天満宮||||이치지카 ichijika
3|curry|9685|11347|RISONI||이탈리안|오사카텐만구|大阪天満宮||||리소니
3|izakaya|9688|11341|まさ美||이자카야|오사카텐만구|大阪天満宮||||마사미 masami
3|izakaya|9672|11279|大迫酒店（立ち飲み）||이자카야|오사카텐만구|大阪天満宮||||오오사코사케텐(타치노미) oosakosaketen tachinomi osakosaketen tachinomi
3|meat|9723|11248|松のや|마츠노야|돈카츠|오사카텐만구|大阪天満宮||||matsunoya
3|curry|9721|11249|ビアレストラン キーストーン|비아레스토란 키스톤|양식|오사카텐만구|大阪天満宮||||biaresutorankisuton
3|curry|9482|11191|SEKAI||일식·식당|오사카텐만구|大阪天満宮||||세카이
3|izakaya|9494|11177|番番||이자카야|오사카텐만구|大阪天満宮||||반반 banban
3|izakaya|9495|11191|ヤマホル|야마호루|이자카야|오사카텐만구|大阪天満宮||||yamahoru
3|izakaya|9499|11175|はま乃や||이자카야|오사카텐만구|大阪天満宮||||하마야 hamaya
3|cafe|9547|11204|浪漫屋||카페·간식|오사카텐만구|大阪天満宮||||로만야 roumanya romanya
3|curry|9543|11296|パクレモカレー|파쿠레모카레|카레|오사카텐만구|大阪天満宮||||pakuremokare
3|curry|9555|11404|YOSHIMOTO||프렌치|오사카텐만구|大阪天満宮||||요시모토
3|izakaya|9533|11390|藤よし||이자카야|오사카텐만구|大阪天満宮|||d|후지요시 fujiyoshi
3|izakaya|9538|11391|焼酎バーこころ||이자카야|오사카텐만구|大阪天満宮||||쇼추바코코로 shouchuubakokoro shochubakokoro
3|izakaya|9542|11388|鮮々||이자카야|오사카텐만구|大阪天満宮
3|izakaya|9611|11378|暖炉||이자카야|오사카텐만구|大阪天満宮||||단로 danro
3|curry|9983|11153|かさ家||음식점|미나미모리마치|南森町||||카사카 kasaka
3|izakaya|9997|11154|とっつぁん|톳츠안|이자카야|미나미모리마치|南森町|||d|tottsan
3|ramen|9791|11039|麺屋|멘야|면 요리|미나미모리마치|南森町|||d|menya
3|cafe|9767|11640|TOPAZ||카페·간식|오사카텐만구|大阪天満宮
3|cafe|10075|11149|クリームキッチン|쿠리무킷친|카페·간식|미나미모리마치|南森町|||d2|kurimukitchin
3|curry|10093|11162|ピッツェリア イルソーレ Ten-3|핏츠에리아 이루소레 Ten-3|이탈리안|미나미모리마치|南森町||||il sole ten-3 pittseriairusoreten 3
3|izakaya|10101|11163|串カツ旭||쿠시카츠|미나미모리마치|南森町||||쿠시카츠아사히 kushikatsuasahi
4|cafe|10158|11160|ひまわり|히마와리|카페·간식|오기마치|扇町|||d|himawari
4|curry|10158|11146|てんぷら田丸||음식점|오기마치|扇町||||텐푸라타마루 tenpuratamaru
4|curry|10175|11167|どい亭（カレー）||카레|오기마치|扇町||||도이친(카레) doichin kare
4|curry|10192|11158|穂々恵み||일식·식당|오기마치|扇町||||호々메구미 ho megumi
4|curry|10196|11158|双月||음식점|오기마치|扇町||||소츠키 soutsuki sotsuki
4|izakaya|10210|11157|てんてん|텐텐|이자카야|오기마치|扇町|||d|tenten
4|cafe|10225|11143|ファインコーヒー|파인코히|카페·간식|오기마치|扇町||||fainkohi
4|meat|10242|11142|焼肉どうらく 天神橋三丁目店|야키니쿠도라쿠|야키니쿠|오기마치|扇町||||야키니쿠도라쿠텐진바시산초메텐 yakinikudourakutenjinbashisanchoumeten yakinikudorakutenjinbashisanchometen
4|cafe|10252|11143|SOLALA||카페·간식|오기마치|扇町
4|asian|10255|11157|一品居||중식|오기마치|扇町||||잇핀쿄 ippinkyo
4|curry|10213|11066|AQUA||음식점|오기마치|扇町
4|cafe|10201|11066|やま|야마|카페·간식|오기마치|扇町||||yama
4|izakaya|10207|11066|香園||이자카야|오기마치|扇町||||코조노 kouzono kozono
4|asian|10185|11066|真心||중식|오기마치|扇町||||마고코로 magokoro
4|curry|10192|11066|なにわの平茸||음식점|오기마치|扇町||||나니와노히라타케 naniwanohiratake
3|cafe|10042|11766|アスコット|아스콧토|카페·간식|오사카텐만구|大阪天満宮||||asukotto
3|cafe|10069|11806|.kitchen||카페·간식|오사카텐만구|大阪天満宮||||키친
3|curry|9598|11524|和（なごみ）||일식·식당|오사카텐만구|大阪天満宮||||와(나고미) wa nagomi
3|curry|9594|11580|etPatatiadPatata||음식점|오사카텐만구|大阪天満宮
3|cafe|9373|11741|なかむらコーヒー|나카무라코히|카페·간식|덴마바시|天満橋||||nakamurakohi
0|curry|8616|8586|Chiocciola||이탈리안|아와자|阿波座
3|cafe|9469|11518|卍（よろづ）屋||카페·간식|오사카텐만구|大阪天満宮||||만지(요로즈)야 manji yorozu ya
3|okonomi|9469|11511|道草（お好み焼）||오코노미·철판|오사카텐만구|大阪天満宮||||미치쿠사(오코노미쇼) michikusa okonomishou michikusa okonomisho
3|curry|9440|11535|キッチンTableFactory|킷친TableFactory|음식점|오사카텐만구|大阪天満宮||||kitchintablefactory
0|meat|7186|9806|びっくりドンキー|빗쿠리동키|버거|요쓰바시|四ツ橋|08:00-23:00||d|bikkuri donkey bikkuri donkey 빗쿠리돈키 bikkuridonki
0|ramen|7626|9677|なか卯|나카우|우동|니시오하시|西大橋|||d|nakau nakau
0|cafe|7367|9696|Starbucks 四ツ橋店|스타벅스|카페·간식|요쓰바시|四ツ橋||||starbucks coffee starbucks Starbucks욘츠쿄텐 starbucksyontsukyouten starbucksyontsukyoten
0|cafe|7216|9863|スターバックス|스타벅스|카페·간식|요쓰바시|四ツ橋|||d|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
0|ramen|7508|9426|つるまるうどん|츠루마루돈|우동|니시오하시|西大橋|||d2|tsurumaruudon tsurumarudon
0|izakaya|7555|7820|吉法師||이자카야|니시나가호리|西長堀|18:00-27:00|||요시호시 yoshihoushi yoshihoshi
0|curry|8348|9827|CoCo壱番屋|코코이치방야|카레|혼마치|本町|||d|coco ichibanya coco ichibanya CoCo이치반야
0|cafe|8358|9665|カフェ・ド・クリエ 本町信濃橋店|카페・도・쿠리에|카페·간식|혼마치|本町||||cafe de crie 카페・도・쿠리에혼초시나노쿄텐 kafe do kuriehonchoushinanokyouten kafe do kuriehonchoshinanokyoten
0|cafe|8345|9888|コメダ珈琲店|코메다 커피|카페·간식|혼마치|本町|||d|komeda komeda's coffee 코메다코히텐 komedakohiten
4|okonomi|9339|9359|パセミヤ|파세미야|오코노미·철판|와타나베바시|渡辺橋||||pasemiya
4|curry|9732|8640|魚タリアン||이탈리안|후쿠시마|福島||||사카나타리안 sakanatarian
4|izakaya|9741|8636|こうじや|코지야|이자카야|후쿠시마|福島||||koujiya kojiya
4|izakaya|9742|8618|肝どん||이자카야|후쿠시마|福島||||칸돈 kandon
4|cafe|9743|8595|ロメオ|로메오|카페·간식|후쿠시마|福島||||romeo
4|izakaya|9733|8586|泉||이자카야|후쿠시마|福島||||이즈미 izumi
4|izakaya|9743|8571|もぐら|모구라|이자카야|후쿠시마|福島|||d|mogura
4|izakaya|9743|8574|かっちゃん|캇찬|이자카야|후쿠시마|福島||||katchan
4|izakaya|9735|8555|かどや|카도야|이자카야|후쿠시마|福島|||d|kadoya
4|izakaya|9750|8518|のん処||이자카야|후쿠시마|福島||||논쇼 nonsho
4|sushi|9752|8505|ねた市（寿司）||스시|후쿠시마|福島||||네타시(스시) netashi sushi
4|izakaya|9750|8492|ぬくり|누쿠리|이자카야|후쿠시마|福島||||nukuri
4|izakaya|9753|8487|NUNOGAMI２||이자카야|후쿠시마|福島
4|okonomi|9754|8479|鉄板神社||오코노미·철판|후쿠시마|福島|||d|텟판진자 teppanjinja
4|cafe|9759|8410|WESTCOAST||카페·간식|후쿠시마|福島
4|cafe|9803|8037|バイパス|바이파스|카페·간식|신후쿠시마|新福島||||baipasu
4|cafe|9802|8070|リベラ|리베라|카페·간식|신후쿠시마|新福島||||ribera
4|curry|9800|8118|みずほ食堂|미즈호식당|일식·식당|신후쿠시마|新福島||||미즈호쇼쿠도우 mizuhoshokudou mizuhoshokudo
4|curry|9799|8127|あかとんぼ|아카톤보|음식점|신후쿠시마|新福島||||akatonbo
4|curry|9789|8184|Y'ｓ||프렌치|후쿠시마|福島
4|curry|9787|8191|グリルニュートモヒロ|구리루뉴토모히로|양식|후쿠시마|福島||||gurirunyutomohiro
4|izakaya|9787|8233|しづき|시즈키|이자카야|후쿠시마|福島||||shizuki
4|izakaya|9763|8390|一十||이자카야|후쿠시마|福島||||이치주우 ichijuu ichiju
4|curry|10712|11202|デルタ|데루타|이탈리안|덴마|天満||||deruta
3|izakaya|9404|11193|立ち呑み くにし|타치노미 쿠니시|이자카야|오사카텐만구|大阪天満宮||||tachinomikunishi
3|curry|9396|11193|ビストロやまごや|비스토로야마고야|프렌치|오사카텐만구|大阪天満宮||||bisutoroyamagoya
3|sushi|9408|11180|魚と日本のお酒 むく||해산물|오사카텐만구|大阪天満宮||||사카나토닛폰노오사케무쿠 sakanatonipponnoosakemuku sakanatonipponnosakemuku
3|curry|9385|11178|上等カレー||카레|오사카텐만구|大阪天満宮|||d|조토카레 joutoukare jotokare
3|izakaya|9392|11195|やきとり正や||야키토리|오사카텐만구|大阪天満宮||||야키토리세이야 yakitoriseiya
3|curry|9387|11194|トラットリアGUS亭||음식점|오사카텐만구|大阪天満宮||||토랏토리아GUS테이 torattoriagustei
3|asian|9382|11194|餃子食堂 大阪亭 天神橋店||교자|오사카텐만구|大阪天満宮||||교자쇼쿠도오오사카테이텐진바시텐 gyouzashokudouoosakateitenjinbashiten gyozashokudoosakateitenjinbashiten
3|curry|9278|11200|つるまる饂飩＋かつかつカレー||카레|기타하마|北浜||||츠루마루돈+카츠카츠카레 tsurumaruudon katsukatsukare tsurumarudon katsukatsukare
3|cafe|9266|11163|デリス タルト&カフェ|데리스 타루토&카페|카페·간식|기타하마|北浜||||derisutaruto kafe
3|izakaya|9557|11173|もあい|모아이|이자카야|오사카텐만구|大阪天満宮||||moai
3|curry|9556|11167|ハチ|하치|음식점|오사카텐만구|大阪天満宮||||hachi
3|cafe|9558|11158|自習室||카페·간식|오사카텐만구|大阪天満宮||||지슈시츠 jishuushitsu jishushitsu
3|curry|9558|11148|スペースリンク|스페스린쿠|음식점|미나미모리마치|南森町||||supesurinku
3|curry|9542|11125|ピーターパン|피타판|이탈리안|미나미모리마치|南森町||||pitapan
4|cafe|10342|11101|響珈琲|히비키코히|카페·간식|오기마치|扇町||||hibikikohi
4|cafe|10450|11007|タリーズコーヒー|탈리스|카페·간식|오기마치|扇町|08:00-19:00||d|tullys tully's coffee 타리즈코히 tarizukohi
3|meat|8914|11759|情熱ホルモン||야키니쿠|덴마바시|天満橋|||d|조네츠호루몬 jounetsuhorumon jonetsuhorumon
3|cafe|9834|11628|CAFE LAS PALMAS||카페·간식|오사카텐만구|大阪天満宮||||카페
3|meat|9992|11994|マクドナルド|맥도날드|버거|오사카텐만구|大阪天満宮|||d|mcdonalds mcdonald's 마쿠도나루도 makudonarudo
4|izakaya|10751|11277|とりよしふぅず|토리요시후우즈|이자카야|덴마|天満||||toriyoshifuzu
4|cafe|10567|11130|ドトールコーヒーショップ天満駅前店|도토루|카페·간식|덴마|天満||||doutor doutor cafe 도토루코히숏푸텐만에키마에텐 dotorukohishopputenmanekimaeten
4|curry|11227|10904|大波小波||음식점|나카자키초|中崎町||||오오나미사자나미 oonamisazanami onamisazanami
0|curry|8669|10110|MEAT DINING Rever:Ve||음식점|혼마치|本町||||다이닝
4|curry|9675|8575|かく庄||음식점|후쿠시마|福島||||카쿠쇼우 kakushou kakusho
0|curry|8352|9619|すき家 西本町店|스키야|음식점|혼마치|本町|04:00-27:00|||sukiya sukiya 스키카니시모토마치텐 sukikanishimotomachiten
0|curry|8582|10447|いちごいちえ|이치고이치에|이탈리안|사카이스지혼마치|堺筋本町||||ichigoichie
4|sushi|10776|11141|Harukoma Sushi||스시|덴마|天満||||하루코마 스시
4|cafe|9044|9134|graf studio||카페·간식|나카노시마|中之島
5|ramen|4470|9643|一悶屋|이치모냐 라멘|라멘|신이마미야|新今宮||||ichimonya ramen 이치야 ichiya
4|cafe|10542|9847|上島珈琲店|우에시마커피(한큐3번가 남관 지하1층)|카페·간식|우메다|大阪梅田|||d|ueshima coffee house 우에시마코히텐 ueshimakohiten
0|ramen|6810|8990|なか卯|나카우|우동|사쿠라가와|桜川|||d|nakau nakau
2|curry|6558|11624|マネリパヤン|마네리파얀|카레|다니마치큐초메|谷町九丁目||||maneripayan
2|meat|6489|12001|マクドナルド|맥도날드|버거|오사카우에혼마치|大阪上本町|||d2|mcdonalds mcdonald's 마쿠도나루도 makudonarudo
2|cafe|6076|10520|グッドスマイル×アニメイトカフェ 大阪日本橋|굿도스마이루×아니메이토카페|카페·간식|난바|難波|11:00-21:30|||good smile × animate cafe 굿도스마이루카케루아니메이토카페오오사카니혼바시 guddosumairukakeruanimeitokafeoosakanihonbashi guddosumairukakeruanimeitokafeosakanihonbashi
0|cafe|8862|10402|Zeroku icecream parlor||카페·간식|기타하마|北浜||||제로쿠
5|izakaya|4627|8987|みの家||이자카야|이마미야|今宮||||미노카 minoka
4|curry|10705|11239|雞魂鳥福||음식점|덴마|天満||||타마시이토리후쿠 tamashiitorifuku
5|ramen|5150|9088|釜揚うどん一紀||우동|이마미야|今宮||||카마아게우돈카즈노리 kamaageudonkazunori
3|curry|9350|12661|Tonta||일식·식당|오사카조키타즈메|大阪城北詰||||톤타
3|curry|9424|12975|Papare||음식점|오사카비즈니스파크|大阪ビジネスパーク||||파파레
3|ramen|9288|12510|Tembashi Nikosoba||소바|오사카조키타즈메|大阪城北詰||||니코소바
4|curry|11218|9283|ンケリコ|은케리코|음식점|나카쓰|中津||||mmm que rico nkeriko
3|curry|8823|10860|columbia8||카레|기타하마|北浜|||d
0|sushi|8427|7950|中央市場 ゑんどう寿司|엔도 스시|스시|아와자|阿波座||||endo sushi 추오시조ゑ은도스시 chuuoushijou ndousushi chuoshijo ndosushi
3|meat|9656|10970|やきにく万両||야키니쿠|미나미모리마치|南森町||||야키니쿠만료우 yakinikumanryou yakinikumanryo
4|curry|9378|8401|ボルケーノプレート 福島店|보루케노푸레토|일식·식당|신후쿠시마|新福島||||보루케노푸레토후쿠시마텐 borukenopuretofukushimaten
4|sushi|9396|8403|すし処 つま美||스시|신후쿠시마|新福島||||스시쇼츠마비 sushishotsumabi
3|sushi|9035|11821|がんこ寿司|간코스시|스시|덴마바시|天満橋|||d|gankosushi
4|sushi|9636|8620|すしバル! !藤屋2 (セカンズ)||스시|후쿠시마|福島||||스시바루!!후지야2(세칸즈) sushibaru fujiya2 sekanzu
0|sushi|8712|10181|吉野寿司|요시바 스시|스시|혼마치|本町||||yoshiba sushi 요시노스시 yoshinosushi
5|curry|5763|12858|SABOTEN||음식점|오사카우에혼마치|大阪上本町||||사보텐
0|cafe|7623|10130|スターバックス|스타벅스|카페·간식|신사이바시|心斎橋|||d|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
3|cafe|9128|10694|上島珈琲店|우에시마 커피 하우스|카페·간식|기타하마|北浜|||d|ueshima coffee house 우에시마코히텐 ueshimakohiten
3|izakaya|9596|11457|立ち飲みちひろ||이자카야|오사카텐만구|大阪天満宮||||타치노미치히로 tachinomichihiro
3|izakaya|10037|11171|大阪満マル||이자카야|미나미모리마치|南森町||||오오사카만마루 oosakamanmaru osakamanmaru
3|asian|9818|11151|おばちゃんとこ（奥）||중식|미나미모리마치|南森町||||오바찬토코(오쿠) obachantoko oku
3|curry|9707|11167|えびのや|에비노야|음식점|미나미모리마치|南森町|||d|ebinoya
3|izakaya|9671|11159|串カツ居酒屋manimani|쿠시카츠이자카야manimani|쿠시카츠|미나미모리마치|南森町||||kushikatsuizakayamanimani
3|sushi|9667|11204|寿司常||스시|오사카텐만구|大阪天満宮||||스시츠네 sushitsune
3|sushi|9665|11166|魚や市 本店||해산물|미나미모리마치|南森町||||사카나야시혼텐 sakanayashihonten
3|curry|9663|11167|MIRA||이탈리안|미나미모리마치|南森町||||미라
3|cafe|9647|11185|大阪茶会||카페·간식|오사카텐만구|大阪天満宮||||오오사카차카이 oosakachakai osakachakai
3|cafe|9645|11156|cafetrill（無添加ごパン）||카페·간식|미나미모리마치|南森町||||cafetrill(무텐카고판) cafetrill mutenkagopan
3|izakaya|9596|11171|あじくら|아지쿠라|이자카야|오사카텐만구|大阪天満宮||||ajikura
3|cafe|9572|11173|天神橋||카페·간식|오사카텐만구|大阪天満宮||||텐진바시 tenjinbashi
0|curry|7497|9644|すき家|스키야|음식점|요쓰바시|四ツ橋|04:00-27:00||d|sukiya sukiya 스키카 sukika
5|cafe|5627|12756|るーぷ１５６|루푸156|카페·간식|데라다초|寺田町||||rupu156
5|izakaya|5797|12879|たか志||이자카야|오사카우에혼마치|大阪上本町||||타카시 takashi
5|cafe|5742|12950|コーヒーショップBC|코히숏푸BC|카페·간식|데라다초|寺田町||||kohishoppubc
2|curry|6388|11615|オルガンジー|오루간지|음식점|다니마치큐초메|谷町九丁目||||oruganji
5|curry|5715|11440|すえひろ|스에히로|음식점|시텐노지마에|四天王寺前夕陽ヶ丘||||suehiro
5|curry|5715|11426|松のや|맥도날드|음식점|시텐노지마에|四天王寺前夕陽ヶ丘||||mcdonalds mcdonald's 마츠노야 matsunoya
2|curry|6713|11630|そあら|소아라|음식점|다니마치큐초메|谷町九丁目||||soara
2|izakaya|6735|11648|八剣伝|핫켄덴|이자카야|다니마치큐초메|谷町九丁目|||d|hakkenden 야츠루기츠타에 yatsurugitsutae
2|sushi|6806|11636|や台すし||스시|다니마치큐초메|谷町九丁目||||야타이스시 yataisushi
5|asian|5845|11484|蓬莱飯店||중식|시텐노지마에|四天王寺前夕陽ヶ丘||||호라이한텐 houraihanten horaihanten
2|ramen|6114|11437|つけ麺雀||라멘|시텐노지마에|四天王寺前夕陽ヶ丘|11:30-16:30,18:00-22:00|||츠케멘스즈메 tsukemensuzume
2|ramen|7274|11706|冷麺館||면 요리|다니마치로쿠초메|谷町六丁目|||d|히야멘칸 hiyamenkan
2|ramen|6318|11471|うどん|우돈|우동|다니마치큐초메|谷町九丁目||||furusato udon
2|curry|6309|11529|COLAVOLTA||음식점|다니마치큐초메|谷町九丁目
2|izakaya|6566|11580|珠||이자카야|다니마치큐초메|谷町九丁目||||타마 tama
2|ramen|6709|11613|つる製麺||면 요리|다니마치큐초메|谷町九丁目||||츠루세이멘 tsuruseimen
2|curry|6768|11633|がじゅまる|가주마루|음식점|다니마치큐초메|谷町九丁目||||gajumaru
2|izakaya|6812|11645|なだ市||이자카야|다니마치큐초메|谷町九丁目||||나다시 nadashi
2|curry|7204|11701|香炭||음식점|다니마치로쿠초메|谷町六丁目||||코스미 kousumi kosumi
2|izakaya|6711|11552|吉鳥||이자카야|다니마치큐초메|谷町九丁目|||d|요시토리 yoshitori
2|curry|7348|11716|もなみ|모나미|음식점|다니마치로쿠초메|谷町六丁目||||monami
2|curry|7383|11382|富紗家||음식점|마쓰야마치|松屋町||||토미샤카 tomishaka
2|curry|7365|11354|アキ|아키|음식점|마쓰야마치|松屋町||||aki
2|cafe|6507|11571|タレトメッサ|타레토멧사|카페·간식|다니마치큐초메|谷町九丁目||||taretomessa
2|curry|6705|11659|あほや|아호야|음식점|다니마치큐초메|谷町九丁目|||d|ahoya
2|cafe|7147|11694|薔薇屋||카페·간식|다니마치로쿠초메|谷町六丁目||||바라야 baraya
2|curry|7363|11394|天ぷら飯||음식점|마쓰야마치|松屋町||||텐푸라메시 tenpurameshi
2|curry|6732|11665|うなばら|우나바라|음식점|다니마치큐초메|谷町九丁目||||unabara
2|curry|7388|11719|おくまん|오쿠만|음식점|다니마치로쿠초메|谷町六丁目|||d|okuman
2|curry|7353|11504|雅||음식점|다니마치로쿠초메|谷町六丁目|||d|미야비 miyabi
2|asian|7140|11635|餃子の王将|교자노오쇼|교자|다니마치큐초메|谷町九丁目|||d|gyoza no ohsho osho 오쇼 gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
2|meat|7297|11707|ANY'S BURGER||버거|다니마치로쿠초메|谷町六丁目||||버거
2|cafe|7371|11718|サンマリノ|산마리노|카페·간식|다니마치로쿠초메|谷町六丁目||||sanmarino
2|curry|7349|11525|きぬ川||음식점|다니마치로쿠초메|谷町六丁目||||키누가와 kinugawa
2|cafe|7367|11378|柊||카페·간식|마쓰야마치|松屋町||||히이라기 hiiragi
2|curry|7308|11709|伽麗伊屋||음식점|다니마치로쿠초메|谷町六丁目||||토기우라라이야 togiuraraiya
2|curry|7354|11658|たこ家||음식점|다니마치로쿠초메|谷町六丁目||||타코카 takoka
2|curry|7374|11482|菜||음식점|마쓰야마치|松屋町||||사이 sai
2|ramen|7322|11643|麺どころ泰輔||면 요리|다니마치로쿠초메|谷町六丁目||||멘도코로타이 mendokorotai
5|curry|4798|11479|やよい軒|야요이켄|일식·식당|텐노지|天王寺|||d|yayoiken yayoiken 야요이노키 yayoinoki
2|curry|6951|11524|ハンバーグ|한바구|음식점|다니마치큐초메|谷町九丁目||||hanbagu
2|curry|6705|11623|栄華亭||음식점|다니마치큐초메|谷町九丁目|||d|에이가테이 eigatei
2|cafe|7320|11654|Beans||카페·간식|다니마치로쿠초메|谷町六丁目
2|curry|7402|11774|きんぐ|킨구|음식점|다니마치로쿠초메|谷町六丁目||||kingu
2|curry|7440|11658|門||음식점|다니마치로쿠초메|谷町六丁目|||d|mon
3|curry|9783|12788|萬てん||음식점|교바시|京橋||||요로즈텐 yorozuten
3|ramen|9827|12634|らーめん たかし|라멘 타카시|라멘|교바시|京橋||||ramentakashi
3|curry|9788|12846|よし春||음식점|교바시|京橋||||요시하루 yoshiharu
3|curry|10715|12623|炉端焼き 桃太郎||음식점|교바시|京橋||||로바타야키모모타로우 robatayakimomotarou robatayakimomotaro
3|curry|9770|12898|真道||음식점|교바시|京橋||||마미치 mamichi
3|curry|10876|12845|いごっそー|이곳소|일식·식당|교바시|京橋|17:00-25:00|||igosso
3|curry|9812|12963|やよい軒|야요이켄|일식·식당|교바시|京橋|||d|yayoiken yayoiken 야요이노키 yayoinoki
0|okonomi|7225|9770|大阪アメリカ村 甲賀流本店|오사카 America 무라 코가류 타코야키 혼텐|타코야키|요쓰바시|四ツ橋||||osaka america-mura kogaryu takoyaki honten 오오사카아메리카무라코가류혼텐 oosakaamerikamurakougaryuuhonten osakaamerikamurakogaryuhonten
4|curry|9036|10278|春夏秋冬||음식점|요도야바시|淀屋橋||||슌카슈토우 shunkashuutou shunkashuto
0|curry|8995|10280|甚八||음식점|요도야바시|淀屋橋||||진파치 jinpachi
4|curry|9043|10278|今橋||음식점|요도야바시|淀屋橋||||이마하시 imahashi
3|curry|9018|10355|そば山一||음식점|요도야바시|淀屋橋||||소바야마이치 sobayamaichi
4|curry|9019|10334|日本料理はなき||음식점|요도야바시|淀屋橋||||닛폰료리하나키 nipponryourihanaki nipponryorihanaki
4|curry|9046|10286|ATORI||음식점|요도야바시|淀屋橋||||아토리
4|curry|9004|10279|遊楽||음식점|요도야바시|淀屋橋||||유라쿠 yuuraku yuraku
3|curry|9619|12997|新福菜館||음식점|교바시|京橋||||신푸쿠사이칸 shinpukusaikan
4|curry|9089|10019|インデアンカレー|인데안카레|카레|요도야바시|淀屋橋||||indian curry indeankare
4|cafe|9094|10035|スターバックス 淀屋橋odona店|스타벅스|카페·간식|요도야바시|淀屋橋||||starbucks coffee starbucks 스타밧쿠스요도야바시odona텐 sutabakkusuyodoyabashiodonaten
4|cafe|10820|9887|スターバックス|스타벅스|카페·간식|우메다|大阪梅田|||d2|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
4|ramen|9616|8552|ジャクソンズ|자쿠손즈|면 요리|신후쿠시마|新福島||||jakusonzu
4|cafe|9750|9575|サンマルクカフェ|산마르크 카페|카페·간식|기타신치|北新地|07:00-22:30||d|saint marc saint marc cafe 산마루쿠카페 sanmarukukafe
4|cafe|9054|10353|コホロ|코호로|카페·간식|요도야바시|淀屋橋||||kohoro
4|ramen|9900|8564|まんかい|만카이|라멘|후쿠시마|福島|11:00-23:00||d|mankai
0|izakaya|8909|10374|てんぷら米蔵酒場||이자카야|기타하마|北浜||||텐푸라요네조사카바 tenpurayonezousakaba tenpurayonezosakaba
3|curry|9003|10376|柴|혼케 시바토 우나기|장어|기타하마|北浜||||honke shibato unagi
0|curry|8909|10324|よし田||음식점|요도야바시|淀屋橋||||요시타 yoshita
3|asian|8969|10473|クワンチャイ|쿠완차이|아시안|기타하마|北浜||||kuwanchai
4|ramen|9632|8776|ムタヒロ|무타히로|라멘|후쿠시마|福島||||mutahiro
4|curry|9136|10345|福仙楼||음식점|요도야바시|淀屋橋||||후쿠센로우 fukusenrou fukusenro
4|izakaya|9103|10352|銀心||이자카야|요도야바시|淀屋橋||||긴신 ginshin
4|curry|9108|10360|福えびす||음식점|요도야바시|淀屋橋||||후쿠에비스 fukuebisu
4|curry|9113|10354|むら雲||음식점|요도야바시|淀屋橋||||무라쿠모 murakumo
4|curry|10103|8743|上等カレー|조토 카레|카레|후쿠시마|福島||||joto curry joutoukare jotokare
0|curry|8801|10274|いとはん|이토한|음식점|요도야바시|淀屋橋||||itohan
0|curry|8764|10274|スエヒロ|스에히로|음식점|요도야바시|淀屋橋|||d|suehiro
0|curry|7797|10072|やよい軒|야요이켄|일식·식당|신사이바시|心斎橋|||d|yayoiken yayoiken 야요이노키 yayoinoki
0|cafe|8754|10274|OWL||카페·간식|혼마치|本町
0|curry|8553|10272|手羽一郎||음식점|혼마치|本町||||테바이치로우 tebaichirou tebaichiro
0|cafe|8790|10181|PRONT||카페·간식|요도야바시|淀屋橋|||d
0|curry|8782|10193|福島上等カレー||카레|요도야바시|淀屋橋|||d|후쿠시마조토카레 fukushimajoutoukare fukushimajotokare
0|cafe|7692|10117|星乃珈琲店 北心斎橋店|호시노 커피|카페·간식|신사이바시|心斎橋||||hoshino coffee 호시노코히텐키타신사이바시텐 hoshinokohitenkitashinsaibashiten
0|cafe|7892|10136|サンマルクカフェ|산마르크 카페|카페·간식|혼마치|本町|||d2|saint marc saint marc cafe 산마루쿠카페 sanmarukukafe
0|curry|8719|10160|つるまる饂飩||음식점|혼마치|本町|||d2|츠루마루돈 tsurumaruudon tsurumarudon
0|cafe|8597|10160|るふらん|루후란|카페·간식|혼마치|本町||||rufuran
2|meat|6501|12910|あんにょん|안뇬|스테이크|오사카우에혼마치|大阪上本町||||annyon
3|asian|9835|11261|味道||중식|오사카텐만구|大阪天満宮||||아지도우 ajidou ajido
5|curry|4856|12448|串焼き しん||음식점|데라다초|寺田町||||쿠시야키신 kushiyakishin
5|cafe|4685|12897|喫茶 山王||카페·간식|데라다초|寺田町||||킷사산노우 kissasannou kissasanno
4|ramen|8962|9504|座銀||라멘|히고바시|肥後橋||||자긴 zagin
4|ramen|10680|11200|麺屋 鶏魂||면 요리|덴마|天満||||멘야니와토리타마시이 menyaniwatoritamashii
4|curry|10628|11202|鶏魂 鶏魂鳥福３号店||음식점|덴마|天満||||니와토리타마시이니와토리타마시이토리후쿠3고텐 niwatoritamashiiniwatoritamashiitorifuku3gouten niwatoritamashiiniwatoritamashiitorifuku3goten
4|curry|10625|11202|鶏魂 別館||음식점|덴마|天満||||니와토리타마시이벳칸 niwatoritamashiibekkan
0|izakaya|8847|9826|豊夢||이자카야|히고바시|肥後橋||||유타카유메 yutakayume
4|cafe|10596|9470|タリーズコーヒー|탈리스|카페·간식|우메다|大阪梅田|||d2|tullys tully's coffee 타리즈코히 tarizukohi
0|asian|8754|10550|上海厨房||중식|기타하마|北浜||||샨하이추보우 shanhaichuubou shanhaichubo
3|asian|8812|10567|金華酒家||중식|기타하마|北浜||||킨카슈카 kinkashuka
3|izakaya|8776|10588|ダイナー|다이나|이자카야|기타하마|北浜||||daina
3|curry|8780|10588|ふく壱||일식·식당|기타하마|北浜||||후쿠이치 fukuichi
0|ramen|8781|10372|兆||면 요리|기타하마|北浜||||초우 chou cho
0|curry|8790|10309|羅漢|라칸|음식점|요도야바시|淀屋橋||||rakan
3|curry|9205|12306|鶏びいき||음식점|오사카조키타즈메|大阪城北詰||||니와토리비이키 niwatoribiiki
2|curry|6533|11656|MITSUBA||음식점|다니마치큐초메|谷町九丁目||||미츠바
3|curry|9138|10848|花外楼||음식점|기타하마|北浜||||하나가이로우 hanagairou hanagairo
3|cafe|9109|10643|Robinson||카페·간식|기타하마|北浜||||로빈손
4|ramen|9661|8680|太陽のトマト麺||면 요리|후쿠시마|福島||||타이요노토마토멘 taiyounotomatomen taiyonotomatomen
5|curry|4807|12486|ジョニーのからあげ TERADACHO|조니노카라아게|음식점|데라다초|寺田町||||조니노카라아게TERADACHO joninokaraageteradacho
5|cafe|4851|12417|ドトールコーヒーショップ JR寺田町駅北口店|도토루|카페·간식|데라다초|寺田町||||doutor doutor coffee shop dotoru kohi shoppu dotoru kohi shoppu 도토루코히숏푸JR테라다초에키키타구치텐 dotorukohishoppujrteradachouekikitaguchiten dotorukohishoppujrteradachoekikitaguchiten
5|ramen|4812|12479|三豊麺||면 요리|데라다초|寺田町|||d|미토요멘 mitoyomen
5|sushi|4809|12483|海鮮居酒屋 丸勝||해산물|데라다초|寺田町||||카이센이자카야마루마사루 kaisenizakayamarumasaru
5|ramen|4832|12451|麺屋わっしょい|멘야왓쇼이|면 요리|데라다초|寺田町||||menyawasshoi
5|izakaya|4765|12535|鳥貴族|토리키조쿠|야키토리|데라다초|寺田町|||d|torikizoku torikizoku
5|izakaya|4665|12956|テッパンツバル|텟판츠바루|이자카야|데라다초|寺田町||||teppantsubaru
4|cafe|10129|9607|ハーブス|하부스|카페·간식|우메다|大阪梅田||||harbs habusu
4|cafe|10979|11134|星乃珈琲店 天神橋六丁目店|호시노 커피|카페·간식|덴마|天満||||hoshino coffee 호시노코히텐텐진바시로쿠초메텐 hoshinokohitentenjinbashirokuchoumeten hoshinokohitentenjinbashirokuchometen
4|sushi|10778|11135|炭焼きうなぎの魚伊 天五店|스미야키 우나기|장어|덴마|天満||||sumiyaki-unagi 스미야키우나기노사카나이텐고텐 sumiyakiunaginosakanaitengoten
3|curry|10886|12383|石窯和ピザ&お酒 covo||이탈리안|덴마|天満||||이시가마와피자&오사케covo ishigamawapiza osakecovo
4|asian|11094|9332|チッチョ|칫초|아시안|나카쓰|中津||||chitcho
4|curry|10961|9361|いこい食堂|이코이식당|일식·식당|나카쓰|中津||||이코이쇼쿠도우 ikoishokudou ikoishokudo
4|curry|11112|9415|think食堂|think식당|일식·식당|나카쓰|中津||||think쇼쿠도우 thinkshokudou thinkshokudo
4|meat|9855|8736|Mの焼肉 福島本店|마츠자카 야키니쿠 M|야키니쿠|후쿠시마|福島||||matsuzaka yakiniku m M노야키니쿠후쿠시마혼텐 mnoyakinikufukushimahonten
2|curry|6283|10809|ほっかほっか亭|홋카홋카 테이|일식·식당|닛폰바시|日本橋|||d|hokka hokka tei hokkahokka-tei 홋카홋카친 hokkahokkachin
5|izakaya|5752|12916|MANMARU 大阪桃谷店||이자카야|데라다초|寺田町||||MANMARU오오사카모모다니텐 manmaruoosakamomodaniten manmaruosakamomodaniten
4|curry|9646|8682|大洋軒||음식점|후쿠시마|福島||||타이요노키 taiyounoki taiyonoki
4|cafe|10512|9476|タリーズコーヒー|탈리스|카페·간식|우메다|梅田|||d3|tullys tully's coffee 타리즈코히 tarizukohi
3|asian|8978|10926|華味亭||중식|기타하마|北浜||||하나미테이 hanamitei
5|izakaya|4697|12678|厩戸||이자카야|데라다초|寺田町||||우마야토 umayato
5|curry|5612|10547|キッチンオリジン|킷친오리진|일식·식당|에비스초|恵美須町||||kitchen origin kitchinorijin
4|curry|9637|8689|燃えよ 麵助||음식점|후쿠시마|福島||||모에요스케 moeyosuke
4|cafe|10615|9865|星乃珈琲店 阪急三番街店|호시노 커피|카페·간식|우메다|大阪梅田||||hoshino coffee 호시노코히텐한큐산반가이텐 hoshinokohitenhankyuusanbangaiten hoshinokohitenhankyusanbangaiten
0|cafe|7301|9691|星乃珈琲店 四ツ橋店|호시노 커피|카페·간식|요쓰바시|四ツ橋||||hoshino coffee 호시노코히텐욘츠쿄텐 hoshinokohitenyontsukyouten hoshinokohitenyontsukyoten
4|cafe|10253|10191|星乃珈琲店 ホワイティ梅田店|호시노 커피|카페·간식|히가시우메다|東梅田||||hoshino coffee 호시노코히텐호와이티우메다텐 hoshinokohitenhowaitiumedaten
3|curry|9392|11091|NOSTRA||이탈리안|미나미모리마치|南森町
5|cafe|5022|12797|無限大||카페·간식|데라다초|寺田町||||무겐다이 mugendai
5|ramen|4858|12434|釜くら製麺||면 요리|데라다초|寺田町||||카마쿠라세이멘 kamakuraseimen
5|cafe|4893|12419|珈琲館|코히칸|카페·간식|데라다초|寺田町|||d|kohikan kohikan kohikan
5|izakaya|4683|12776|酒処 さつま||이자카야|데라다초|寺田町||||사케쇼사츠마 sakeshosatsuma
1|meat|6842|10005|マクドナルド|맥도날드|버거|난바|なんば|||d3|mcdonalds mcdonald's makudonarudo 마쿠도나루도
4|cafe|10066|9593|タリーズコーヒー|탈리스|카페·간식|니시우메다|西梅田|07:00-22:30||d|tullys tully's coffee 타리즈코히 tarizukohi
4|meat|10162|9516|マクドナルド JR大阪駅桜橋口店|맥도날드|버거|오사카|大阪|06:00-23:00|||mcdonalds mcdonald's 마쿠도나루도JR오오사카에키사쿠라하시구치텐 makudonarudojroosakaekisakurahashiguchiten makudonarudojrosakaekisakurahashiguchiten
4|cafe|10294|9547|クリスピー・クリーム・ドーナツ|쿠리스피・쿠리무・도나츠|카페·간식|오사카|大阪|||d|krispy kreme doughnuts kurisupi kurimu donatsu
4|meat|10586|9776|ロッテリア 阪急梅田茶屋町口店|롯데리아|버거|우메다|大阪梅田|06:30-22:30|||lotteria lotteria 롯테리아한큐메다차야마치구치텐 rotteriahankyuuumedachayamachiguchiten rotteriahankyuumedachayamachiguchiten
0|curry|8866|10117|CHEESE CRAFT WORKERS||음식점|요도야바시|淀屋橋
5|meat|4382|9627|マクドナルド|맥도날드|버거|신이마미야|新今宮|||d|mcdonalds mcdonald's 마쿠도나루도 makudonarudo
4|cafe|10587|9784|Seattle's Best Coffee||카페·간식|우메다|大阪梅田||||seattle's best coffee 커피
3|curry|9064|10572|鳥一||음식점|기타하마|北浜|||d|토리이치 toriichi
4|cafe|10974|10287|喫茶Y|킷사Y|카페·간식|나카자키초|中崎町||||kissa y
3|asian|8812|10571|恒徳居||중식|기타하마|北浜||||츠네토쿠이 tsunetokui
5|curry|5496|9758|キッチンオリジン 大国町店|킷친오리진|일식·식당|다이코쿠초|大国町||||kitchen origin 킷친오리진타이코쿠마치텐 kitchinorijintaikokumachiten
2|curry|6717|11761|大悟|GRILL 다이고|음식점|다니마치큐초메|谷町九丁目||||grill daigo 타이고 taigo
4|cafe|10143|9605|スターバックス|스타벅스|카페·간식|오사카|大阪|||d|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
4|cafe|10322|9644|スターバックス|스타벅스|카페·간식|우메다|梅田|||d3|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
4|cafe|8799|9136|Biz Comfort Coworking + Cafe 肥後橋センタービル店||카페·간식|나카노시마|中之島||||BizComfortCoworking+Cafe히고바시센타비루텐 bizcomfortcoworking cafehigobashisentabiruten
5|sushi|4505|9604|栄すし||스시|신이마미야|新今宮||||사카에스시 sakaesushi
5|curry|4494|9522|ひげ勝|히게카츠|음식점|신이마미야|新今宮||||higekatsu 히게쇼우 higeshou higesho
5|okonomi|4539|9524|お好み焼でん|오코노미야키덴|오코노미·철판|신이마미야|新今宮||||오코노미쇼덴 okonomishouden okonomishoden
5|cafe|4608|9559|マック|맛쿠|카페·간식|신이마미야|新今宮||||makku
5|cafe|4620|9522|ステップス|스텟푸스|카페·간식|신이마미야|新今宮||||suteppusu
5|cafe|4736|9408|エデン|에덴|카페·간식|신이마미야|新今宮||||eden
5|curry|4619|9474|こんぴらさん|콘피라산|음식점|신이마미야|新今宮||||konpirasan
5|curry|4523|9522|味家・鶴見橋店||음식점|신이마미야|新今宮||||아지카・츠루미바시텐 ajika tsurumibashiten
5|curry|4622|9273|万味屋|마미야|음식점|신이마미야|新今宮||||mamiya 만아지야 manajiya
5|cafe|4623|9293|バラード|바라도|카페·간식|신이마미야|新今宮||||barado
5|curry|4624|9168|光州園||음식점|이마미야|今宮||||코슈엔 koushuuen koshuen
5|cafe|4638|9122|アトリエ|아토리에|카페·간식|이마미야|今宮||||atorie
5|cafe|4459|9642|ラブ|라부|카페·간식|신이마미야|新今宮||||rabu
5|curry|4625|9079|だるま|다루마|음식점|이마미야|今宮|||d|daruma
5|curry|4705|9139|つばき園||음식점|이마미야|今宮||||츠바키엔 tsubakien
5|curry|4468|9621|鳥久 本店||음식점|신이마미야|新今宮||||토리히사혼텐 torihisahonten
5|curry|4443|9590|まるい|마루이|음식점|신이마미야|新今宮||||marui
5|curry|4645|9297|みやこ|미야코|음식점|신이마미야|新今宮||||miyako
5|curry|4697|9154|肥後そば||음식점|이마미야|今宮||||히고소바 higosoba
5|curry|4612|9085|お食事処 つる食||음식점|이마미야|今宮||||오쇼쿠지쇼츠루쇼쿠 oshokujishotsurushoku
5|cafe|4635|9170|エスプレッソ|에스푸렛소|카페·간식|이마미야|今宮||||esupuresso
5|curry|4633|9042|カレーショップ8|카레숏푸8|카레|이마미야|今宮||||kareshoppu8
4|curry|8873|9385|Edobori Dashi Kitchen 102||음식점|히고바시|肥後橋||||에도보리 다시 키친
5|cafe|4206|9444|喫茶ケニア|킷사케니아|카페·간식|신이마미야|新今宮||||kissakenia
5|asian|4293|9272|中華料理 福緑||중식|신이마미야|新今宮||||추카료리후쿠미도리 chuukaryourifukumidori chukaryorifukumidori
5|curry|4381|8995|四季の味 幸||음식점|이마미야|今宮||||시키노아지코우 shikinoajikou shikinoajiko
5|sushi|4332|9251|すし半||스시|신이마미야|新今宮||||스시한 sushihan
5|curry|4631|9381|味よし||음식점|신이마미야|新今宮||||아지요시 ajiyoshi
5|curry|4106|9146|ごんべゑ||음식점|신이마미야|新今宮||||곤베ゑ gonbe
5|cafe|4377|9573|珈琲 ブラウン|커피 부라운|카페·간식|신이마미야|新今宮||||코히부라운 kohiburaun
5|curry|4295|9506|一心||음식점|신이마미야|新今宮||||잇신 isshin
5|cafe|4256|9505|喫茶壱番館||카페·간식|신이마미야|新今宮||||킷사이치반다테 kissaichibandate
5|sushi|4205|9270|すし市||스시|신이마미야|新今宮||||스시시 sushishi
5|cafe|4085|9106|純喫茶白||카페·간식|신이마미야|新今宮||||준킷사시로 junkissashiro
5|okonomi|4193|9068|お好み焼 興市||오코노미·철판|신이마미야|新今宮||||오코노미쇼오키시 okonomishouokishi okonomishookishi
5|curry|4473|9296|琉Ken||음식점|신이마미야|新今宮
5|curry|4601|9309|登美屋||음식점|신이마미야|新今宮||||토미야 tomiya
5|cafe|4608|9416|喫茶雅路||카페·간식|신이마미야|新今宮||||킷사미야비로 kissamiyabiro
5|sushi|4321|9530|だるま寿司|다루마스시|스시|신이마미야|新今宮||||darumasushi
5|curry|4345|9099|菜の花食堂||일식·식당|신이마미야|新今宮||||나노하나쇼쿠도우 nanohanashokudou nanohanashokudo
5|cafe|4434|9396|こもれびカフェ|코모레비카페|카페·간식|신이마미야|新今宮||||komorebikafe
5|curry|4351|9447|ほっかほっか亭 花園西店||음식점|신이마미야|新今宮||||홋카홋카친하나조노니시텐 hokkahokkachinhanazononishiten
5|cafe|4312|9394|トレンディー|토렌디|카페·간식|신이마미야|新今宮||||torendi
5|cafe|4193|9282|喫茶ブルックス|킷사부룻쿠스|카페·간식|신이마미야|新今宮||||kissaburukkusu
5|izakaya|4195|9322|焼き鳥とり膳||야키토리|신이마미야|新今宮||||야키토리토리젠 yakitoritorizen
5|curry|4528|9303|お食事処 末広||음식점|신이마미야|新今宮||||오쇼쿠지쇼스에히로 oshokujishosuehiro
3|curry|8939|11424|Le Argent||음식점|덴마바시|天満橋
5|curry|4631|9711|なか卯 萩ノ茶屋店|나카우|음식점|신이마미야|新今宮||||nakau nakau 나카우하기노차야텐 nakauhaginochayaten
4|curry|8974|9175|Safire||음식점|히고바시|肥後橋
5|curry|4342|9622|めしや 宮本むなし 地下鉄花園町駅前||음식점|신이마미야|新今宮||||메시야미야모토무나시치카테츠하나조노마치에키마에 meshiyamiyamotomunashichikatetsuhanazonomachiekimae
5|curry|4260|9746|甘泉堂|칸센도|음식점|도부쓰엔마에|動物園前||||kansendo 아마이즈미도우 amaizumidou amaizumido
5|curry|4349|9623|蛸べえ 花園町店||음식점|신이마미야|新今宮||||타코베에하나조노마치텐 takobeehanazonomachiten
5|curry|4204|9531|勇ずし||음식점|신이마미야|新今宮||||이사무즈시 isamuzushi
5|curry|4207|9573|とみ重||음식점|신이마미야|新今宮||||토미오모 tomiomo
5|cafe|4211|9587|喫茶パール|킷사파루|카페·간식|신이마미야|新今宮||||kissaparu
5|cafe|4264|9643|カフェ 木||카페·간식|신이마미야|新今宮||||카페키 kafeki
2|curry|7234|11639|希望新風|키보우 신푸|음식점|다니마치로쿠초메|谷町六丁目||||kibou shinpu 키보신푸우 kiboushinpuu kiboshinpu
2|cafe|7202|11294|杏||카페·간식|마쓰야마치|松屋町||||안즈 anzu
0|cafe|8726|9415|ソビノワ|소비노와|카페·간식|히고바시|肥後橋||||sobinowa
3|cafe|9276|11333|dieci||카페·간식|덴마바시|天満橋
4|curry|8910|9298|花錦戸||음식점|히고바시|肥後橋|||d|하나니시키도 hananishikido
4|cafe|8850|9097|コメダ珈琲店 大阪土佐堀店|코메다 커피|카페·간식|나카노시마|中之島||||komeda komeda's coffee 코메다코히텐오오사카토사보리텐 komedakohitenoosakatosaboriten komedakohitenosakatosaboriten
4|ramen|8846|9087|つるまる饂飩 ダイビル土佐堀店||면 요리|나카노시마|中之島||||츠루마루돈다이비루토사보리텐 tsurumaruudondaibirutosaboriten tsurumarudondaibirutosaboriten
4|curry|8842|9075|CoCo壱番屋 西区土佐堀店|코코이치방야|카레|나카노시마|中之島||||coco ichibanya coco ichibanya CoCo이치반야니시쿠토사보리텐 cocoichibanyanishikutosaboriten
4|curry|8893|9028|文世食堂||일식·식당|나카노시마|中之島||||분요쇼쿠도우 bunyoshokudou bunyoshokudo
4|curry|8826|9004|アルソード|아루소도|이탈리안|나카노시마|中之島||||arusodo
0|curry|8766|9060|ラ・ロッチャ|라・롯차|이탈리안|나카노시마|中之島||||ra rotcha
0|cafe|7291|8548|珈厘||카페·간식|니시나가호리|西長堀||||rin
0|cafe|8679|9128|タニ|타니|카페·간식|나카노시마|中之島|||d|tani
1|meat|6717|10285|モスバーガー なんばウォーク店|모스버거|버거|난바|なんば||||mos burger mos burger 모스바가난바워쿠텐 mosubagananbawokuten
4|cafe|8864|9231|カフェルーム・マダム|카페루무・마다무|카페·간식|히고바시|肥後橋||||kaferumu madamu
0|izakaya|8756|9491|CRAFT BEER & OUTDOOR garden||이자카야|히고바시|肥後橋
4|cafe|9057|9893|オフィシナデルカフェ|오피시나데루카페|카페·간식|요도야바시|淀屋橋||||oficinadel cafe ofishinaderukafe
4|izakaya|9050|9891|ロイヤルハット|로이야루핫토|이자카야|요도야바시|淀屋橋||||royal hat roiyaruhatto
4|cafe|9054|9890|オールドローズガーデン|오루도로즈가덴|카페·간식|요도야바시|淀屋橋||||old rose garden orudorozugaden
4|curry|8904|9473|ましか|마시카|카레|히고바시|肥後橋||||mashika
4|cafe|8908|9455|コーヒーマイスターの食卓||카페·간식|히고바시|肥後橋||||코히마이스타노쇼쿠타쿠 kohimaisutanoshokutaku
4|sushi|8926|9443|すし藤田||스시|히고바시|肥後橋||||스시후지타 sushifujita
4|curry|8934|9438|asse||이탈리안|히고바시|肥後橋|||d|앗세
4|izakaya|8937|9437|こほり|코호리|이자카야|히고바시|肥後橋||||kohori
4|sushi|8938|9436|すし米||스시|히고바시|肥後橋||||스시마이 sushimai
4|izakaya|8942|9433|樽 江戸堀店||이자카야|히고바시|肥後橋||||타루에도보리텐 taruedoboriten
4|curry|8945|9429|大衆ビストロ 原田屋||프렌치|히고바시|肥後橋||||타이슈비스토로하라다야 taishuubisutoroharadaya taishubisutoroharadaya
4|izakaya|8931|9401|一石五鳥||이자카야|히고바시|肥後橋||||이치세키고토리 ichisekigotori
4|izakaya|8934|9408|とも彩||이자카야|히고바시|肥後橋||||토모이로도리 tomoirodori
4|curry|8933|9405|江戸堀ビーフ|에도보리 Beef|음식점|히고바시|肥後橋||||edobori beef 에도보리비후 edoboribifu
4|izakaya|8958|9399|かくれんぼ|카쿠렌보|이자카야|히고바시|肥後橋||||kakurenbo
4|izakaya|8950|9410|七福庵||이자카야|히고바시|肥後橋||||나나후쿠안 nanafukuan
4|izakaya|8947|9383|大衆魚場 波平||이자카야|히고바시|肥後橋||||타이슈교조나미히라 taishuugyojounamihira taishugyojonamihira
4|curry|8942|9386|しゃぶしゃぶ西谷||음식점|히고바시|肥後橋||||샤부샤부니시타니 shabushabunishitani
4|cafe|8925|9285|cafe andre||카페·간식|히고바시|肥後橋||||카페
4|curry|8886|9231|すき家 江戸堀店|스키야|음식점|히고바시|肥後橋|04:00-27:00|||sukiya sukiya 스키카에도보리텐 sukikaedoboriten
4|izakaya|8927|9226|てりやき屋|테리야키야|이자카야|히고바시|肥後橋||||teriyakiya
0|ramen|8676|9145|武蔵野||면 요리|나카노시마|中之島||||무사시노 musashino
2|ramen|6624|12498|天下一品|텐카잇핀|라멘|오사카우에혼마치|大阪上本町|||d|tenkaippin
4|cafe|10628|10099|スターバックス|스타벅스|카페·간식|우메다|大阪梅田|||d4|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
4|cafe|9603|8566|パルク|파루쿠|카페·간식|신후쿠시마|新福島||||parc paruku
4|curry|9691|8613|LUCE||이탈리안|후쿠시마|福島||||luce
2|curry|6705|11883|À volonté||프렌치|다니마치큐초메|谷町九丁目
2|ramen|6706|11876|麺ふたり||면 요리|다니마치큐초메|谷町九丁目||||멘후타리 menfutari
1|cafe|6716|10319|スターバックス|스타벅스|카페·간식|닛폰바시|近鉄日本橋|||d|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
0|curry|8721|9266|VERDE||이탈리안|히고바시|肥後橋
0|curry|8720|9263|Piatto J||음식점|히고바시|肥後橋||||피앗토
0|curry|8716|9266|カレーハウス T&A 京町堀店|카레하우스 T&A|카레|히고바시|肥後橋||||카레하우스T&A쿄마치보리텐 karehausut akyoumachiboriten karehausut akyomachiboriten
0|curry|8715|9380|チーナ邸||이탈리안|히고바시|肥後橋||||치나테이 chinatei
0|curry|8696|9313|CARBONE||음식점|혼마치|本町
0|curry|8717|9357|ア ヴケッラ|아 부켓라|음식점|히고바시|肥後橋||||avukerra
0|curry|8718|9393|RiVi||음식점|히고바시|肥後橋
0|curry|8730|9383|GLAMPING BBQ||음식점|히고바시|肥後橋
0|curry|8732|9388|O-hana||음식점|히고바시|肥後橋|||d|하나
0|izakaya|8737|9386|ciucatè||이자카야|히고바시|肥後橋
0|izakaya|8676|9298|旭||이자카야|혼마치|本町||||아사히 asahi
0|ramen|8680|9231|つるまる饂飩||면 요리|혼마치|本町|||d3|츠루마루돈 tsurumaruudon tsurumarudon
0|ramen|8662|9236|なか卯|나카우|우동|혼마치|本町|||d|nakau nakau
4|cafe|9091|10398|LISCIO||카페·간식|기타하마|北浜
0|cafe|8339|10561|コメダ珈琲店|코메다 커피|카페·간식|사카이스지혼마치|堺筋本町|||d|komeda komeda's coffee 코메다코히텐 komedakohiten
0|curry|8409|9528|ノートルマンマ|노토루만마|음식점|혼마치|本町||||notorumanma
0|curry|8412|9585|Soupteria!||음식점|혼마치|本町
2|cafe|7524|11259|Ek Chuah||카페·간식|마쓰야마치|松屋町
0|cafe|8380|9512|Prana||카페·간식|혼마치|本町
2|asian|6709|11641|アンクール|안쿠루|아시안|다니마치큐초메|谷町九丁目||||ankuru
3|curry|11323|12996|2ビーンズ|2빈즈|음식점|교바시|京橋||||2binzu
3|curry|11247|12943|三笠屋食堂||일식·식당|교바시|京橋||||미카사야쇼쿠도우 mikasayashokudou mikasayashokudo
3|meat|11273|12863|但馬屋 都島店||야키니쿠|교바시|京橋||||타다시우마야미야코지마텐 tadashiumayamiyakojimaten
3|curry|11128|12921|はちどり|하치도리|음식점|교바시|京橋||||hachidori
3|ramen|10901|12523|麺スタイル林||면 요리|덴마|天満||||멘스타이루린 mensutairurin
3|curry|10934|12484|季節料理 東大美||음식점|덴마|天満||||키세츠료리토다이비 kisetsuryouritoudaibi kisetsuryoritodaibi
3|izakaya|10950|12402|串カツ 赤と黒||쿠시카츠|덴마|天満||||쿠시카츠아카토쿠로 kushikatsuakatokuro
3|curry|10890|12281|UMEGAE食堂|UMEGAE식당|일식·식당|덴마|天満||||UMEGAE쇼쿠도우 umegaeshokudou umegaeshokudo
3|sushi|10869|12667|喜楽寿し||스시|교바시|京橋||||키라쿠스시 kirakusushi
3|sushi|10853|12679|紀の国屋くっすー||해산물|교바시|京橋||||키노노쿠야쿳스 kinonokuyakussu
3|izakaya|10843|12753|牛タン＆やきとり KITETSU||야키토리|교바시|京橋||||규탄&야키토리KITETSU gyuutan yakitorikitetsu gyutan yakitorikitetsu
3|curry|10845|12775|ごはん屋さん Smile|고한야산 Smile|음식점|교바시|京橋||||gohanyasansmile
3|izakaya|10861|12612|立ち呑み酒場 ケンビヤ|타치노미사카바 켄비야|이자카야|교바시|京橋||||tachinomisakabakenbiya
3|curry|10855|12535|ギルガメ食堂|기루가메식당|일식·식당|덴마|天満||||기루가메쇼쿠도우 girugameshokudou girugameshokudo
3|curry|10756|12521|天麩羅天||음식점|교바시|京橋||||텐푸라텐 tenpuraten
3|asian|10698|12604|夢をかなえるゾウ||아시안|교바시|京橋||||유메오카나에루조우 yumeokanaeruzou yumeokanaeruzo
3|ramen|10928|12725|うどん 隠家||우동|교바시|京橋||||우돈코모이에 udonkomoie
3|izakaya|10949|12708|飯時マム||이자카야|교바시|京橋||||메시지마무 meshijimamu
3|sushi|10956|12434|銀のさら 都島店||스시|덴마|天満||||긴노사라미야코지마텐 ginnosaramiyakojimaten
3|cafe|10849|12663|Delicafe Myce||카페·간식|교바시|京橋
3|okonomi|10816|12506|たこ焼き まっちゃん|타코야키 맛찬|타코야키|덴마|天満||||takoyakimatchan
3|cafe|10629|12789|サンカフェ 都島店||카페·간식|교바시|京橋||||산카페미야코지마텐 sankafemiyakojimaten
3|curry|10950|12738|和風バール 鳥羽屋||음식점|교바시|京橋||||와후바루톳파야 wafuubarutoppaya wafubarutoppaya
3|izakaya|10720|12598|旬魚菜 天||이자카야|교바시|京橋||||슌교사이텐 shungyosaiten
0|izakaya|8771|9491|くいしんぼう三姉妹 さりま||이자카야|히고바시|肥後橋||||쿠이신보산시마이사리마 kuishinbousanshimaisarima kuishinbosanshimaisarima
3|curry|10515|12299|おふくろの味大番||음식점|덴마|天満||||오후쿠로노아지오오반 ofukuronoajiooban ofukuronoajioban
3|meat|10376|12072|三福園||야키니쿠|덴마|天満||||미후쿠엔 mifukuen
3|curry|10386|12305|でん|덴|음식점|교바시|京橋||||den
0|curry|8438|9528|エフ・キッチン|에후・킷친|카레|혼마치|本町||||f-kitchen efu kitchin
0|meat|8437|9580|YES! BURGER||버거|혼마치|本町||||버거
0|curry|8439|9597|一笑 靭本町本店||음식점|혼마치|本町||||잇쇼츠보혼마치혼텐 isshouutsubohonmachihonten isshoutsubohonmachihonten
3|ramen|10561|12307|とんぴととりの光龍益||라멘|덴마|天満||||톤피토토리노코류에키 tonpitotorinokouryuueki tonpitotorinokoryueki
3|asian|10375|12181|華中苑|카추엔|중식|덴마|天満||||kachuuen kachuen
3|sushi|10532|12193|繁鮨||스시|덴마|天満||||시게루스시 shigerusushi
3|cafe|10533|12312|グルメ＆ティー みやび|구루메&티 미야비|카페·간식|덴마|天満||||gurume timiyabi
3|asian|10472|12302|大王||중식|덴마|天満||||다이오우 daiou daio
2|asian|6713|11801|hoisam china TAKE||중식|다니마치큐초메|谷町九丁目||||치나 타케
3|izakaya|10903|12866|居酒屋ふう|이자카야후우|이자카야|교바시|京橋||||izakayafuu izakayafu
3|ramen|10898|12955|らーめん日出屋||라멘|교바시|京橋||||라멘닛슈츠야 ramennisshutsuya
3|curry|10930|12893|m.Smile||음식점|교바시|京橋
0|ramen|7181|10090|神座|카무쿠라|라멘|신사이바시|心斎橋|10:00-31:00|||kamukura 칸자 kanza
4|izakaya|9694|8665|とり焼一本松||이자카야|후쿠시마|福島||||토리쇼잇폰마츠 torishouipponmatsu torishoipponmatsu
3|curry|8895|10640|Re:Pazza||이탈리안|기타하마|北浜
4|cafe|10464|9496|スターバックス グランフロント大阪南館6階店|스타벅스|카페·간식|오사카|大阪|11:00-21:00|||starbucks coffee starbucks 스타밧쿠스구란후론토오오사카미나미타테6카이텐 sutabakkusuguranfurontooosakaminamitate6kaiten sutabakkusuguranfurontoosakaminamitate6kaiten
4|curry|8968|9413|サンロクゴ食堂|산로쿠고식당|일식·식당|히고바시|肥後橋||||산로쿠고쇼쿠도우 sanrokugoshokudou sanrokugoshokudo
2|curry|7344|11781|そのだ|소노다|음식점|다니마치로쿠초메|谷町六丁目||||stand sonoda izakaya
4|curry|9895|8740|サーレ & ペペ|사레 & 페페|음식점|후쿠시마|福島|17:30-22:30|||sale & pepe sare pepe
4|curry|10007|8737|うま うま|우마 우마|음식점|후쿠시마|福島||||uma-uma
4|curry|9892|8728|イレブン|이레분|음식점|후쿠시마|福島|11:30-14:30,17:00-21:00|||eleven irebun
3|curry|9252|12424|Dans le Ciel||프렌치|오사카조키타즈메|大阪城北詰
3|curry|9249|12414|やきいも本舗||음식점|오사카조키타즈메|大阪城北詰||||야키이모혼포 yakiimohonpo
4|ramen|8995|9643|つじ田||라멘|히고바시|肥後橋||||츠지타 tsujita
4|curry|8986|9604|喜作||음식점|히고바시|肥後橋||||키사쿠 kisaku
4|izakaya|8998|9593|トライ|토라이|이자카야|히고바시|肥後橋||||try torai
4|izakaya|8987|9608|うまいもんや心||이자카야|히고바시|肥後橋||||우마이몬야코코로 umaimonyakokoro
3|cafe|6914|12967|グランドコーヒー 花田屋||카페·간식|다마쓰쿠리|玉造||||구란도코히하나타야 gurandokohihanataya
4|izakaya|9092|9334|菜な実||이자카야|히고바시|肥後橋||||사이나미 sainami
4|izakaya|9098|9337|BEERBELLY||이자카야|히고바시|肥後橋
4|curry|9085|9326|BUNdaBUN!!||음식점|히고바시|肥後橋
4|izakaya|11228|9678|中津の小路||이자카야|나카쓰|中津||||나카츠노코지 nakatsunokouji nakatsunokoji
0|curry|6656|8001|ひろ|히로|음식점|시오미바시|汐見橋|||d|hiro
0|sushi|6654|7988|寿司文||스시|시오미바시|汐見橋||||스시분 sushibun
0|curry|6609|7944|ときわ|토키와|음식점|시오미바시|汐見橋||||tokiwa
0|curry|6598|7975|ちゃんこ鍋 寿美恵||음식점|시오미바시|汐見橋||||찬코나베코토부키미에 chankonabekotobukimie
0|ramen|6662|7982|Antaga大正 ラーメン||라멘|시오미바시|汐見橋||||Antaga타이쇼라멘 antagataishouramen antagataishoramen
0|meat|6665|7962|焼肉・ホルモン たろちゃん 大正橋店|야키니쿠・호루몬 타로찬|야키니쿠|시오미바시|汐見橋||||야키니쿠・호루몬타로찬타이쇼바시텐 yakiniku horumontarochantaishoubashiten yakiniku horumontarochantaishobashiten
0|okonomi|6645|7950|たこやき風風||타코야키|시오미바시|汐見橋||||타코야키후후우 takoyakifuufuu takoyakifufu
0|ramen|6633|7944|横浜家系ラーメン天来家||라멘|시오미바시|汐見橋||||요코하마카케이라멘텐라이카 yokohamakakeiramentenraika
0|izakaya|6644|7966|大正バル 誠||이자카야|시오미바시|汐見橋||||타이쇼바루마코토 taishoubarumakoto taishobarumakoto
0|asian|6620|7997|和み中華 威||중식|시오미바시|汐見橋||||나고미추카타케시 nagomichuukatakeshi nagomichukatakeshi
0|cafe|6616|7942|井尻珈琲焙煎所||카페·간식|시오미바시|汐見橋||||이지리코히아부이토코로 ijirikohiabuitokoro
0|curry|6613|7953|DOn ポチャ|DOn 포차|음식점|시오미바시|汐見橋||||donpocha
2|asian|6682|11727|一凛|이치린|중식|다니마치큐초메|谷町九丁目||||ichirin
3|cafe|8574|12655|タリーズコーヒー|탈리스|카페·간식|모리노미야|森ノ宮|09:00-18:00||d|tullys tully's coffee 타리즈코히 tarizukohi
4|curry|9091|9506|北八方||음식점|히고바시|肥後橋||||키타핫포우 kitahappou kitahappo
5|cafe|4684|11493|スターバックス|스타벅스|카페·간식|텐노지|天王寺|||d|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
4|cafe|8884|9008|ACE OMNIBUS||카페·간식|나카노시마|中之島
4|cafe|8730|8696|mikuri||카페·간식|나카노시마|中之島||||미쿠리
5|curry|4858|10316|宮本むなし|미야모토 무나시|일식·식당|도부쓰엔마에|動物園前|||d|miyamoto munashi
4|curry|8803|8880|じょーじぃず|조지이즈|음식점|나카노시마|中之島||||jojizu
4|curry|8807|8883|ラーマ|라마|음식점|나카노시마|中之島||||rama
0|curry|8783|9870|かのや篠原||음식점|히고바시|肥後橋||||카노야시노하라 kanoyashinohara
0|curry|8849|9857|道修町なか堀||일식·식당|히고바시|肥後橋||||도쇼마치나카호리 doshoumachinakahori doshomachinakahori
2|cafe|6623|12838|K with cafe bar||카페·간식|오사카우에혼마치|大阪上本町||||카페 바
4|curry|8951|9512|やく蔵||음식점|히고바시|肥後橋||||야쿠쿠라 yakukura
2|asian|6559|11614|クアンコム11|쿠안코무11|아시안|다니마치큐초메|谷町九丁目||||kuankomu11
3|curry|8968|11383|KUMINSOUL CURRY||카레|덴마바시|天満橋||||카레
3|cafe|9217|12882|タリーズコーヒー OBPクリスタルタワー店|탈리스|카페·간식|오사카비즈니스파크|大阪ビジネスパーク||||tullys tully's coffee tarizu kohi tarizu kohi 타리즈코히OBP쿠리스타루타와텐 tarizukohiobpkurisutarutawaten
0|cafe|8513|9574|CAFE CHALLENGER88||카페·간식|혼마치|本町||||cafe cante 카페
0|cafe|8625|9354|CAFE SIK||카페·간식|혼마치|本町||||카페
0|izakaya|8740|9613|京栄||이자카야|히고바시|肥後橋||||쿄사카에 kyousakae kyosakae
0|curry|8738|9602|莉玖||음식점|히고바시|肥後橋
0|cafe|8743|9621|珈琲館|코히칸|카페·간식|히고바시|肥後橋|||d|kohikan
0|curry|8714|9589|Too,Re!Do,Re!||음식점|히고바시|肥後橋
3|meat|9864|11145|京松蘭||야키니쿠|미나미모리마치|南森町||||쿄마츠란 kyoumatsuran kyomatsuran
3|curry|9865|11138|HIROFUJIMURA||이탈리안|미나미모리마치|南森町||||히로후지무라
2|curry|5918|10292|松屋食堂|마츠야|일식·식당|에비스초|恵美須町||||matsuya 마쓰야 마츠야쇼쿠도우 matsuyashokudou matsuyashokudo
0|curry|8480|9580|カイピリーニャ|카이피리냐|음식점|혼마치|本町||||caipirinha kaipirinya
0|curry|8473|9545|UTUBO-YA||음식점|혼마치|本町||||우츠보
0|curry|8463|9498|caloroso||음식점|혼마치|本町
0|curry|8462|9543|靭本町がく||음식점|혼마치|本町||||우츠보혼마치가쿠 utsubohonmachigaku
0|curry|8484|9505|VALENCIA||음식점|혼마치|本町
0|curry|8666|9452|シダラタ|시다라타|음식점|혼마치|本町|||d|shidarata
0|izakaya|8669|9458|白羽鳥||이자카야|혼마치|本町||||시라하토리 shirahatori
0|curry|8680|9488|パークサイドグリル|파쿠사이도구리루|음식점|혼마치|本町||||pakusaidoguriru
0|izakaya|8689|9509|炭焼きジョニー||이자카야|혼마치|本町||||스미야키조니 sumiyakijoni
0|cafe|8697|9528|セゾン・デリカフェ|세존・데리카페|카페·간식|혼마치|本町||||sezon derikafe
0|sushi|8688|9560|鮨 chef む田||스시|혼마치|本町||||스시chef무타 sushichefmuta
0|cafe|8699|9536|RITZ||카페·간식|혼마치|本町
4|izakaya|8957|9510|跳ね馬||이자카야|히고바시|肥後橋||||하네바 haneba
4|curry|8941|9514|紅紅||음식점|히고바시|肥後橋||||베니베니 benibeni
4|curry|8940|9509|ribing||음식점|히고바시|肥後橋
4|curry|8953|9467|得正||음식점|히고바시|肥後橋|||d|토쿠타다시 tokutadashi
4|cafe|8975|9502|CAFÉ MADONNA||카페·간식|히고바시|肥後橋||||cafe madonna 마돈나
4|izakaya|8961|9500|FRYER FLYER||이자카야|히고바시|肥後橋
4|curry|8955|9475|和がく||음식점|히고바시|肥後橋||||카즈가쿠 kazugaku
0|izakaya|8852|9622|遊食家 AS★BIRD||이자카야|히고바시|肥後橋||||쇼쿠카AS★BIRD shokukaas bird
0|cafe|8860|9588|アドニス|아도니스|카페·간식|히고바시|肥後橋||||adonisu
0|izakaya|8838|9521|海だより||이자카야|히고바시|肥後橋||||우미다요리 umidayori
0|curry|8835|9515|水晶||음식점|히고바시|肥後橋||||스이쇼우 suishou suisho
0|curry|8828|9487|マルシマ|마루시마|음식점|히고바시|肥後橋||||marushima
0|curry|8835|9479|Godaille||음식점|히고바시|肥後橋
4|curry|8856|9473|心||음식점|히고바시|肥後橋||||코코로 kokoro
0|curry|8874|9595|江戸堀いちごはん||음식점|히고바시|肥後橋||||에도보리이치고한 edoboriichigohan
0|izakaya|8869|9591|卯||이자카야|히고바시|肥後橋
0|izakaya|8852|9572|さかなや久||이자카야|히고바시|肥後橋||||사카나야히사 sakanayahisa
0|curry|8837|9485|とんとん|톤톤|음식점|히고바시|肥後橋||||tonton
4|curry|8879|9467|金時屋||음식점|히고바시|肥後橋||||킨토키야 kintokiya
0|curry|8481|9491|真怡記||음식점|혼마치|本町||||마키 maki
4|izakaya|11104|9560|ブドウヤ|부도우야|이자카야|나카쓰|中津||||부도야 budouya budoya
4|izakaya|11137|9549|さんちゃんや|산찬야|이자카야|나카쓰|中津||||sanchanya
4|asian|11144|9548|BAGUS||아시안|나카쓰|中津
0|ramen|8491|8890|うどん家あぶく||우동|아와자|阿波座||||우돈카아부쿠 udonkaabuku
0|cafe|8323|8991|ダブルドルチェアンドカフェ|다부루도루체안도카페|카페·간식|아와자|阿波座||||dbl dolce & cafe / goods for dogs daburudorucheandokafe
4|izakaya|9075|9569|なごみ家||이자카야|히고바시|肥後橋|||d|나고미카 nagomika
4|curry|9073|9529|陳麻家||음식점|히고바시|肥後橋||||친아사카 chinasaka
4|cafe|9067|9573|ジョリー・コアン|조리・코안|카페·간식|히고바시|肥後橋||||joli coin jori koan
4|curry|9084|9567|KALITARA||음식점|히고바시|肥後橋
4|curry|9065|9559|若水||음식점|히고바시|肥後橋||||와카미즈 wakamizu
4|izakaya|9064|9531|歩々||이자카야|히고바시|肥後橋||||아유미々 ayumi
4|curry|9061|9497|グリル ピエロ|구리루 피에로|음식점|히고바시|肥後橋||||gurirupiero
4|cafe|9061|9491|ちろりん村||카페·간식|히고바시|肥後橋||||치로린무라 chirorinmura
4|curry|9062|9511|むすび庵||음식점|히고바시|肥後橋||||무스비안 musubian
4|izakaya|9072|9488|だしまに酒場|다시마니사카바|이자카야|히고바시|肥後橋||||dashimanisakaba
4|sushi|9066|9473|寿し元 Dining||스시|히고바시|肥後橋||||스시모토Dining sushimotodining
0|curry|8453|9423|Différence||음식점|혼마치|本町|12:00-15:00,17:30-22:00
0|ramen|8423|9680|丸亀製麺|마루가메 제면|면 요리|혼마치|本町|||d|marugame seimen marugame seimen 마루가메세이멘
0|curry|8699|9480|みとん|미톤|음식점|혼마치|本町||||miton
0|curry|8718|9510|ビストロ ヒュッゲ|비스토로 흇게|프렌치|히고바시|肥後橋||||bisutorohyugge
0|cafe|8459|9419|CHASHITSU||카페·간식|혼마치|本町||||차시츠
0|curry|8478|9476|Porta Nuova||음식점|혼마치|本町
0|curry|8723|9545|カレー屋 Ghar|카레야 Ghar|카레|히고바시|肥後橋|11:30-14:30|||curry restaurant ghar kareyaghar
0|curry|8729|9266|最上無二||음식점|히고바시|肥後橋||||모가미무니 mogamimuni
0|curry|8726|9262|みずほ|미즈호|음식점|히고바시|肥後橋||||mizuho
0|curry|8843|9500|かわだ家||음식점|히고바시|肥後橋||||카와다이에 kawadaie
0|curry|8770|9526|SANTA-LUCIA||음식점|히고바시|肥後橋||||산타
0|curry|8839|9501|都来||음식점|히고바시|肥後橋||||토라이 torai
0|curry|8818|9508|ベルガマイス|베루가마이스|음식점|히고바시|肥後橋||||bergamais berugamaisu
0|izakaya|8833|9502|わだち|와다치|이자카야|히고바시|肥後橋||||wadachi
0|izakaya|8797|9498|サワキチ|사와키치|이자카야|히고바시|肥後橋||||sawakichi
4|cafe|10389|9987|スターバックス|스타벅스|카페·간식|우메다|梅田|||d5|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
0|izakaya|8779|9586|People's||이자카야|히고바시|肥後橋
0|izakaya|8776|9590|一石||이자카야|히고바시|肥後橋||||이치세키 ichiseki
0|curry|8791|9607|Ventuno||음식점|히고바시|肥後橋
0|izakaya|8773|9587|ぢどり亭||이자카야|히고바시|肥後橋|||d|지도리친 jidorichin
0|curry|8766|9591|Kitchen Geek||음식점|히고바시|肥後橋||||키친
0|izakaya|8761|9593|華家||이자카야|히고바시|肥後橋||||하나카 hanaka
0|curry|8780|9573|なか川||음식점|히고바시|肥後橋||||나카가와 nakagawa
0|curry|8729|9414|一轍||음식점|히고바시|肥後橋||||이치와다치 ichiwadachi
0|curry|8727|8907|みいとすぱ310|미이토스파310|음식점|나카노시마|中之島||||miitosupa310
0|curry|8460|9480|La Cantinetta||음식점|혼마치|本町
0|curry|8729|9541|イル・クアドリフォーリオ|이루・쿠아도리포리오|음식점|히고바시|肥後橋||||iru kuadoriforio
0|curry|8724|9526|伊吹||음식점|히고바시|肥後橋||||이부키 ibuki
0|meat|8736|9538|ステーキ倶楽部 BECO||스테이크|히고바시|肥後橋||||스테키쿠라부BECO sutekikurabubeco
0|curry|8762|9529|一郎||음식점|히고바시|肥後橋||||이치로우 ichirou ichiro
0|okonomi|8745|9520|鉄板KUROUDO||오코노미·철판|히고바시|肥後橋||||텟판KUROUDO teppankuroudo teppankurodo
0|ramen|8779|9523|らーめん砦|라멘 토리데|라멘|히고바시|肥後橋||||ramen toride
4|curry|8953|9511|ルールブルー|루루부루|음식점|히고바시|肥後橋||||l'heure bleue ruruburu
0|cafe|8537|10272|Three Chimneys Co.||카페·간식|혼마치|本町
4|curry|8981|9339|ら〜めん わんや|라〜멘 완야|음식점|히고바시|肥後橋||||ra menwanya
4|cafe|8989|9412|COFFEE STAND||카페·간식|히고바시|肥後橋||||커피
4|cafe|8898|9143|58 COFFEE ROASTER||카페·간식|나카노시마|中之島||||커피
4|cafe|9084|9546|ARK CAFE DINING||카페·간식|히고바시|肥後橋||||카페 다이닝
4|curry|8975|9422|田はた||음식점|히고바시|肥後橋||||타하타 tahata
4|izakaya|9018|9383|中々||이자카야|히고바시|肥後橋||||나카々 naka
4|ramen|8959|9333|讃岐うどん 木田||우동|히고바시|肥後橋||||사누키우돈키다 sanukiudonkida
4|cafe|8920|9075|カルチェラタン|카루체라탄|카페·간식|나카노시마|中之島||||karucheratan
0|curry|8787|9520|みえはる|미에하루|음식점|히고바시|肥後橋||||mieharu
0|curry|8656|9465|ひまわり|히마와리|음식점|혼마치|本町|||d|himawari
0|curry|8647|9306|CMOONE||음식점|혼마치|本町
4|cafe|8982|9367|80♪s エイティーズ|80♪s 에이티즈|카페·간식|히고바시|肥後橋||||80 seitizu
4|curry|8977|9360|安土||음식점|히고바시|肥後橋||||아즈치 azuchi
0|curry|8743|9515|みつや|미츠야|음식점|히고바시|肥後橋||||mitsuya
0|curry|8714|9526|bulerias||음식점|히고바시|肥後橋
0|curry|8735|9521|蓮家||음식점|히고바시|肥後橋||||하치스카 hachisuka
0|curry|8779|9567|にしの|니시노|음식점|히고바시|肥後橋||||nishino
0|izakaya|8775|9568|sabor a mi||이자카야|히고바시|肥後橋
0|curry|8820|9571|御そば處 つなぎ||음식점|히고바시|肥後橋||||고소바츠나기 gosobatsunagi
0|cafe|8817|9558|サミヂ|사미지|카페·간식|히고바시|肥後橋||||samiji
4|izakaya|8870|9538|UTOGARIA||이자카야|히고바시|肥後橋||||우토가리아
0|cafe|8831|9541|KAMON GARDENER||카페·간식|히고바시|肥後橋||||카몬
2|cafe|6831|11790|PENNY LANE||카페·간식|다니마치큐초메|谷町九丁目
0|curry|8718|9532|あきらカレー|아키라카레|카레|히고바시|肥後橋||||akirakare
2|curry|7341|11639|NATURA||음식점|다니마치로쿠초메|谷町六丁目||||나츠라
2|curry|7180|11728|asse||음식점|다니마치로쿠초메|谷町六丁目|||d|앗세
4|izakaya|9178|9564|蛸焼とおでんシュウ||이자카야|히고바시|肥後橋|17:00-28:00|||타코쇼토오덴슈우 takoshoutoodenshuu takoshotodenshu
4|curry|9176|9566|ラーめん亭||음식점|히고바시|肥後橋||||라멘테이 ramentei
4|izakaya|9163|9570|串まる||이자카야|히고바시|肥後橋||||쿠시마루 kushimaru
4|izakaya|9155|9558|秀吉||이자카야|히고바시|肥後橋||||히데요시 hideyoshi
4|meat|9156|9570|一笑||야키니쿠|히고바시|肥後橋||||잇쇼우 isshou issho
4|izakaya|9159|9561|魚蔵||이자카야|히고바시|肥後橋||||사카나조우 sakanazou sakanazo
4|cafe|9141|9557|VOXX||카페·간식|히고바시|肥後橋
4|cafe|9103|9624|トゥエニィ/トゥエニィ|투에니이/투에니이|카페·간식|히고바시|肥後橋||||20/20 touenii touenii toenii toenii
4|izakaya|9047|9571|おうちごはん六花||이자카야|히고바시|肥後橋||||오치고한로쿠하나 ouchigohanrokuhana ochigohanrokuhana
4|izakaya|9065|9573|あづまや|아즈마야|이자카야|히고바시|肥後橋||||azumaya
4|izakaya|9038|9574|向日葵||이자카야|히고바시|肥後橋||||히마와리 himawari
4|izakaya|9049|9575|酒将群||이자카야|히고바시|肥後橋||||사케쇼군 sakeshougun sakeshogun
4|curry|9028|9489|上等カレー||카레|히고바시|肥後橋|||d|조토카레 joutoukare jotokare
4|izakaya|9104|9571|火菜屋||이자카야|히고바시|肥後橋||||히사이야 hisaiya
4|izakaya|9049|9417|まるじゅ|마루주|이자카야|히고바시|肥後橋||||maruju
4|curry|9032|9512|いっと|잇토|음식점|히고바시|肥後橋||||itto
4|izakaya|9054|9493|江里花||이자카야|히고바시|肥後橋||||코리카 kourika korika
4|cafe|9057|9426|GRAN PAPA||카페·간식|히고바시|肥後橋||||파파
4|izakaya|9096|9555|きよし|키요시|이자카야|히고바시|肥後橋||||kiyoshi
4|izakaya|9104|9511|むらさき|무라사키|이자카야|히고바시|肥後橋|||d|murasaki
4|izakaya|8970|9529|肥後橋南蛮亭||이자카야|히고바시|肥後橋||||히고바시난반테이 higobashinanbantei
2|ramen|6429|12058|友福||라멘|오사카우에혼마치|大阪上本町||||토모후쿠 tomofuku
4|sushi|9209|9457|鶴すし||스시|히고바시|肥後橋||||츠루스시 tsurusushi
4|izakaya|9152|9390|炭火焼鳥 矮鶏||야키토리|히고바시|肥後橋||||스미비야키토리차보 sumibiyakitorichabo
4|izakaya|9245|9588|とまり木||이자카야|히고바시|肥後橋||||토마리기 tomarigi
4|izakaya|9205|9451|粉もん居酒屋||이자카야|히고바시|肥後橋||||코나몬이자카야 konamonizakaya
4|curry|9239|9546|BUONA FORCHETTA||음식점|히고바시|肥後橋||||부오나
4|curry|9162|9399|Remon||음식점|히고바시|肥後橋||||레몬
4|izakaya|9235|9527|鳥舞台||이자카야|히고바시|肥後橋||||토리부타이 toributai
4|izakaya|9212|9465|えん魔家||이자카야|히고바시|肥後橋||||엔마카 enmaka
2|curry|6342|10583|宮本むなし|미야모토 무나시|음식점|닛폰바시|日本橋|||d|miyamoto munashi miyamoto munashi
0|cafe|8735|9591|GROVE piccola||카페·간식|히고바시|肥後橋
0|izakaya|8722|9552|くうたろう|쿠타로우|이자카야|히고바시|肥後橋||||kuutarou kutaro
0|curry|8706|9555|プレ|푸레|음식점|혼마치|本町||||pure
0|curry|8508|9039|天ぷら うえの|텐푸라 우에노|음식점|아와자|阿波座||||tenpuraueno
0|cafe|8498|9012|喫茶去||카페·간식|아와자|阿波座||||킷사사 kissasa
0|curry|8490|9060|CHENAPANS||음식점|아와자|阿波座
0|izakaya|8510|9043|たま|타마|이자카야|아와자|阿波座||||tama
0|cafe|8507|9034|Cafe Pechika||카페·간식|아와자|阿波座||||카페 페치카
0|cafe|8493|9058|MONDIAL KAFFEE 328||카페·간식|아와자|阿波座
3|cafe|9212|11636|マイ・サニー|마이・사니|카페·간식|덴마바시|天満橋||||mai sani
3|curry|9213|11654|藤かわ||음식점|덴마바시|天満橋||||후지카와 fujikawa
1|izakaya|6971|9976|鳥貴族|토리키조쿠|야키토리|난바|なんば|||d2|torikizoku torikizoku
0|curry|8698|9030|ANALOGICA||음식점|나카노시마|中之島
0|cafe|8692|8931|チャンキー|찬키|카페·간식|나카노시마|中之島||||chunky chanki
0|cafe|8699|9587|パークサイドグリル atrio CAFE|파쿠사이도구리루 atrio CAFE|카페·간식|혼마치|本町||||pakusaidoguriruatriocafe
0|curry|8632|9154|Punto eLinea||음식점|혼마치|本町||||푼토
0|izakaya|8679|9515|TORAMARU||이자카야|혼마치|本町||||토라마루
0|curry|8565|9253|懐石 宇津房||음식점|혼마치|本町||||카이세키우츠보우 kaisekiutsubou kaisekiutsubo
0|curry|8630|9222|クッカーニャ|쿳카냐|음식점|혼마치|本町||||kukkanya
0|izakaya|8636|9218|やきやき晴の花||이자카야|혼마치|本町||||야키야키하레노하나 yakiyakiharenohana
0|curry|8635|9210|ぱいまー|파이마|카레|혼마치|本町||||pimer paima
2|asian|6395|12805|タッカンマリ コッキオ|탓칸마리 콧키오|한식|오사카우에혼마치|大阪上本町||||takkanmarikokkio
2|cafe|6226|12923|マツバ|마츠바|카페·간식|오사카우에혼마치|大阪上本町||||matsuba
2|izakaya|7291|11401|ねぼけ堂||이자카야|마쓰야마치|松屋町||||네보케도우 nebokedou nebokedo
4|cafe|9178|9512|Café MAXIM||카페·간식|히고바시|肥後橋
4|curry|9026|9331|porco||음식점|히고바시|肥後橋
4|izakaya|9030|9333|上燗や||이자카야|히고바시|肥後橋||||우에칸야 uekanya
4|curry|9052|9318|Bistro de Ramekin||음식점|히고바시|肥後橋||||라메킨
4|izakaya|9056|9315|げんてん|겐텐|이자카야|히고바시|肥後橋||||genten
4|curry|9180|9517|ゆきや|유키야|음식점|히고바시|肥後橋||||yukiya
4|curry|9050|9288|カレー専門||카레|히고바시|肥後橋||||카레센몬 karesenmon
4|cafe|9054|9315|香||카페·간식|히고바시|肥後橋||||코우 kou
4|izakaya|9053|9309|ちいやん|치이얀|이자카야|히고바시|肥後橋||||chiiyan
0|izakaya|8513|9046|しらさわ|시라사와|이자카야|아와자|阿波座||||shirasawa
4|curry|8962|9317|Natul まるごとキッチン|Natul 마루고토킷친|음식점|히고바시|肥後橋||||natulmarugotokitchin
4|okonomi|8945|9296|たこ焼あきない|타코야키아키나이|타코야키|히고바시|肥後橋||||타코쇼아키나이 takoshouakinai takoshoakinai
4|izakaya|8958|9637|坐・和民||이자카야|히고바시|肥後橋||||스와・카즈타미 suwa kazutami
0|izakaya|8907|9801|さわ村||이자카야|히고바시|肥後橋||||사와무라 sawamura
0|curry|8662|8766|ほっかほっか亭|홋카 홋카 테이|일식·식당|나카노시마|中之島|||d|hokka hokka tei 홋카홋카친 hokkahokkachin
0|curry|8725|8901|滋味ごはん||음식점|나카노시마|中之島||||지미고한 jimigohan
4|cafe|9953|9851|サンマルクカフェ|산마르크 카페|카페·간식|히가시우메다|東梅田|07:00-22:00||d|saint marc saint marc cafe 산마루쿠카페 sanmarukukafe
0|cafe|8300|9509|珈琲館|코히칸|카페·간식|혼마치|本町|||d|kohikan
0|izakaya|8716|8915|さんなすび|산나스비|이자카야|나카노시마|中之島||||sannasubi
2|cafe|6338|10197|スターバックス|스타벅스|카페·간식|난바|難波|||d3|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
0|cafe|7772|9691|上島珈琲店|우에시마 커피 하우스|카페·간식|니시오하시|西大橋|||d|ueshima coffee house 우에시마코히텐 ueshimakohiten
0|cafe|8371|9141|HACHI||카페·간식|아와자|阿波座||||하치
0|curry|8500|9711|ヨツバカリー|요츠바카리|카레|혼마치|本町|||d|yotsubakari
0|curry|8535|9677|天伸||음식점|혼마치|本町||||텐신 tenshin
5|meat|4536|11359|マクドナルド|맥도날드|버거|아베노바시|大阪阿部野橋|||d|mcdonalds mcdonald's 마쿠도나루도 makudonarudo
0|izakaya|8498|9719|北六||이자카야|혼마치|本町||||키타로쿠 kitaroku
0|izakaya|8501|9725|福||이자카야|혼마치|本町||||후쿠 fuku
0|ramen|8538|9713|或丸||라멘|혼마치|本町||||아루마루 arumaru
4|curry|9618|9046|田の家||음식점|후쿠시마|福島||||타노이에 tanoie
4|cafe|9394|8910|BOGARTS||카페·간식|후쿠시마|福島
4|ramen|8968|9678|つるまる饂飩||우동|히고바시|肥後橋|||d2|츠루마루돈 tsurumaruudon tsurumarudon
5|cafe|5762|10218|タリーズコーヒー|탈리스|카페·간식|이마미야에비스|今宮戎|08:00-20:00||d|tullys tully's coffee 타리즈코히 tarizukohi
2|cafe|6131|10242|タリーズコーヒー|탈리스|카페·간식|난바|難波|||d2|tullys tully's coffee 타리즈코히 tarizukohi
4|izakaya|9086|9683|目利きの銀次|메키키 노 긴지|이자카야|히고바시|肥後橋||||mekiki-no-ginji
4|curry|9038|9736|さらんちぇ|사란체|음식점|히고바시|肥後橋||||saranche
4|izakaya|8987|9739|一友||이자카야|히고바시|肥後橋||||이치토모 ichitomo
4|izakaya|8982|9739|徳次郎||이자카야|히고바시|肥後橋||||토쿠지로우 tokujirou tokujiro
4|curry|8973|9743|くすの木||음식점|히고바시|肥後橋|||d|쿠스노키 kusunoki
4|izakaya|8947|9722|若木||이자카야|히고바시|肥後橋||||와카기 wakagi
4|izakaya|9025|9738|おかにわ|오카니와|이자카야|히고바시|肥後橋||||okaniwa
4|curry|9019|9737|ナワシャンティ|나와샨티|음식점|히고바시|肥後橋||||nawashanti
4|izakaya|8994|9738|美味||이자카야|히고바시|肥後橋||||비미 bimi
4|izakaya|8990|9739|ゆきこ|유키코|이자카야|히고바시|肥後橋||||yukiko
4|curry|8979|9740|ちくせき|치쿠세키|음식점|히고바시|肥後橋||||chikuseki
4|curry|8935|9686|dào fú||음식점|히고바시|肥後橋
0|cafe|8786|9311|POMAIKAI||카페·간식|히고바시|肥後橋||||포마이카이
0|izakaya|8764|9312|たちかわ|타치카와|이자카야|히고바시|肥後橋||||tachikawa
4|cafe|9147|9701|RUTSUBO KITCHEN||카페·간식|히고바시|肥後橋||||루츠보 키친
4|curry|9164|9716|広島焼ながい||음식점|히고바시|肥後橋||||히로시마쇼나가이 hiroshimashounagai hiroshimashonagai
4|izakaya|9161|9719|農家厨房||이자카야|히고바시|肥後橋||||노카추보우 noukachuubou nokachubo
4|curry|9170|9651|銀や||음식점|히고바시|肥後橋|||d|긴야 ginya
4|izakaya|9064|9547|CICCIO||이자카야|히고바시|肥後橋
4|curry|9076|9554|TRECCE||음식점|히고바시|肥後橋
4|izakaya|8921|9733|えびす|에비스|이자카야|히고바시|肥後橋||||ebisu
4|izakaya|8941|9728|はりまや|하리마야|이자카야|히고바시|肥後橋|||d|harimaya
0|curry|8820|9742|ピアノ ピアーノ|피아노 피아노|음식점|히고바시|肥後橋||||piano piano
0|curry|8775|9752|花錦戸||음식점|히고바시|肥後橋|||d2|하나니시키도 hananishikido
0|izakaya|8772|9731|あんず亭||이자카야|히고바시|肥後橋||||안즈테이 anzutei
0|curry|8777|9719|讃岐路||음식점|히고바시|肥後橋||||산키로 sankiro
0|cafe|7623|9721|コメダ珈琲|코메다 커피|카페·간식|신사이바시|心斎橋|||d|komeda 코메다코히 komedakohi
0|izakaya|8553|9712|味豊||이자카야|혼마치|本町||||아지유타카 ajiyutaka
0|curry|8615|9718|OPIUM||음식점|혼마치|本町
0|cafe|8616|9726|JTRRD cafe & Season0||카페·간식|혼마치|本町||||카페
0|izakaya|8608|9756|ジョウ燗ヤ||이자카야|혼마치|本町||||조칸야 joukanya jokanya
0|izakaya|8608|9765|バルタザール|바루타자루|이자카야|혼마치|本町||||balthazar barutazaru
4|izakaya|9006|9853|小ぼけ||이자카야|히고바시|肥後橋|17:00-22:00||d|쇼보케 shouboke shoboke
4|cafe|9003|9883|クローネ|쿠로네|카페·간식|요도야바시|淀屋橋||||kurone
4|izakaya|8988|9836|いちばん|이치반|이자카야|히고바시|肥後橋||||ichiban
4|izakaya|8987|9827|yashima||이자카야|히고바시|肥後橋||||야시마
4|izakaya|8987|9816|CANAL||이자카야|히고바시|肥後橋
4|izakaya|9004|9829|もりおか|모리오카|이자카야|히고바시|肥後橋||||morioka
4|izakaya|9001|9810|あらか|아라카|이자카야|히고바시|肥後橋|||d|araka
4|izakaya|8920|9724|燕酒家|츠바메 슈카|이자카야|히고바시|肥後橋||||tsubame shuka
0|curry|8822|9713|チャンプ|찬푸|음식점|히고바시|肥後橋||||chanpu
0|cafe|8814|9695|BOOKWORM CAFE||카페·간식|히고바시|肥後橋||||카페
0|izakaya|8784|9809|磯銀||이자카야|히고바시|肥後橋||||이소긴 isogin
0|curry|8904|9866|ちゃちゅ|차추|음식점|히고바시|肥後橋||||chachu
0|izakaya|8883|9870|志可 道修町店||이자카야|히고바시|肥後橋||||코코로자시카도쇼마치텐 kokorozashikadoshoumachiten kokorozashikadoshomachiten
0|cafe|8905|9870|ANNY||카페·간식|히고바시|肥後橋
0|curry|8901|9871|ハマヤ|하마야|음식점|히고바시|肥後橋||||hamaya
0|izakaya|8872|9900|小ぼけ||이자카야|요도야바시|淀屋橋|||d|쇼보케 shouboke shoboke
0|curry|8678|9777|LE PRIEURĒ||음식점|혼마치|本町
0|curry|8681|9776|SHIN-PEI||음식점|혼마치|本町||||신 페이
0|curry|8686|9776|Imparfait||음식점|혼마치|本町
0|izakaya|8673|9777|和音||이자카야|혼마치|本町||||와온 waon
0|izakaya|8698|9759|壱||이자카야|혼마치|本町||||이치 ichi
0|izakaya|8806|9744|山海倶楽部||이자카야|히고바시|肥後橋||||산카이쿠라부 sankaikurabu
0|curry|8686|9759|Hungry Tiger||음식점|혼마치|本町
0|curry|8744|9756|進化驀進||음식점|히고바시|肥後橋||||신카바쿠신 shinkabakushin
0|cafe|8747|9755|ティールーム アート スペース|티루무 아토 스페스|카페·간식|히고바시|肥後橋||||tirumuatosupesu
4|izakaya|9102|9482|19 20||이자카야|히고바시|肥後橋
4|izakaya|9015|9242|万両||이자카야|히고바시|肥後橋|||d|만료우 manryou manryo
0|curry|8539|9730|キッチンシュガー|킷친슈가|음식점|혼마치|本町||||kitchinshuga
2|meat|6569|12910|鶴一||야키니쿠|오사카우에혼마치|大阪上本町||||츠루이치 tsuruichi
2|izakaya|6576|12922|酒豪||이자카야|오사카우에혼마치|大阪上本町||||슈고우 shugou shugo
2|izakaya|6244|10336|鳥貴族|토리키조쿠|야키토리|난바|難波|||d3|torikizoku torikizoku
0|ramen|8626|9708|元祖ラーメン吉田商店||라멘|혼마치|本町|11:00-22:00|||간소라멘요시다쇼텐 gansoramenyoshidashouten gansoramenyoshidashoten
4|izakaya|9019|9786|上海亭||이자카야|히고바시|肥後橋||||샨하이테이 shanhaitei
4|curry|9022|9810|桜花||음식점|히고바시|肥後橋||||오카 ouka oka
4|curry|9023|9787|LE CANON||프렌치|히고바시|肥後橋
4|curry|9013|9805|入福||음식점|히고바시|肥後橋||||뉴후쿠 nyuufuku nyufuku
0|curry|8875|9827|上海樓||음식점|히고바시|肥後橋||||샨하이 shanhai
0|curry|8873|9820|一豊||음식점|히고바시|肥後橋||||카즈토요 kazutoyo
0|izakaya|8866|9803|大阪 藩||이자카야|히고바시|肥後橋||||오오사카한 oosakahan osakahan
0|cafe|8840|9808|Peak Roast Coffee||카페·간식|히고바시|肥後橋|||d|커피
4|curry|9022|9781|nonna||이탈리안|히고바시|肥後橋||||논나
0|curry|8821|9804|COLMATA||음식점|히고바시|肥後橋
0|curry|8816|9812|CABALLITO DE MAR||음식점|히고바시|肥後橋
0|curry|8869|9823|日日是耕日||음식점|히고바시|肥後橋||||히비제코비 hibizekoubi hibizekobi
0|izakaya|8822|9812|いなくら|이나쿠라|이자카야|히고바시|肥後橋||||inakura
0|izakaya|8833|9810|幸福粥店||이자카야|히고바시|肥後橋||||코후쿠카유텐 koufukukayuten kofukukayuten
0|cafe|8722|9557|yaë||카페·간식|히고바시|肥後橋
1|meat|6678|10361|びっくりドンキー|빗쿠리동키|버거|닛폰바시|近鉄日本橋|||d|bikkuri donkey bikkuri donkey 빗쿠리돈키 bikkuridonki
4|izakaya|9108|9772|とり神楽|토리 카구라|이자카야|히고바시|肥後橋||||tori kagura
4|izakaya|9101|9773|炭ずみ||이자카야|히고바시|肥後橋||||스미즈미 sumizumi
1|cafe|6660|9589|スターバックス|스타벅스|카페·간식|JR난바|JR難波|||d|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
4|cafe|11213|9656|OrganicRaw8Cafe||카페·간식|나카쓰|中津
4|cafe|10771|11059|Babel Cafe||카페·간식|덴마|天満||||카페
0|izakaya|8799|9815|たこ八||이자카야|히고바시|肥後橋||||타코하치 takohachi
0|curry|8765|9835|炭火TOKI|스미비TOKI|음식점|히고바시|肥後橋||||sumibitoki
0|izakaya|8796|9816|Dan家しぇんR||이자카야|히고바시|肥後橋||||Dan카셴R dankashenr
0|curry|8785|9858|SION||음식점|히고바시|肥後橋||||시온
0|cafe|8796|9833|CoCo Fresh Tea & Juice||카페·간식|히고바시|肥後橋||||테아
0|curry|8782|9836|青空||음식점|히고바시|肥後橋||||아오조라 aozora
0|izakaya|8767|9849|岡村||이자카야|히고바시|肥後橋||||오카무라 okamura
0|izakaya|8755|9836|魚日和||이자카야|히고바시|肥後橋||||사카나히요리 sakanahiyori
0|izakaya|8747|9838|一休||이자카야|혼마치|本町|||d|잇큐우 ikkyuu ikkyu
0|cafe|8731|9437|rest||카페·간식|히고바시|肥後橋
0|curry|8767|9866|グリル小松屋||음식점|히고바시|肥後橋||||구리루쇼마츠야 gurirushoumatsuya gurirushomatsuya
0|curry|8742|9820|イル・チェント|이루・첸토|음식점|히고바시|肥後橋||||il cento iru chento
0|curry|8410|9566|香山||음식점|혼마치|本町||||카야마 kayama
0|curry|8730|9818|口福||음식점|혼마치|本町||||쿠치후쿠 kuchifuku
0|curry|8722|9840|得正||음식점|혼마치|本町|||d|토쿠타다시 tokutadashi
0|curry|8694|9923|う玄武||음식점|혼마치|本町||||우겐부 ugenbu
0|curry|8642|9877|Giro||음식점|혼마치|本町||||기로
0|curry|8716|9841|楽山||음식점|혼마치|本町||||라쿠잔 rakuzan
0|izakaya|8695|9917|TONO||이자카야|혼마치|本町||||토노
0|izakaya|8753|9880|ひろ喜||이자카야|혼마치|本町||||히로키 hiroki
0|curry|8710|9823|新た||음식점|혼마치|本町||||아라타 arata
0|izakaya|8635|9918|つむぎ|츠무기|이자카야|혼마치|本町||||tsumugi
0|curry|8694|9932|牛兆|규초|음식점|혼마치|本町||||gyucho 우시초우 ushichou ushicho
0|izakaya|8640|9923|武者||이자카야|혼마치|本町||||무샤 musha
0|curry|8628|9896|ROSANERA||음식점|혼마치|本町||||로사네라
0|izakaya|8624|9896|nacha||이자카야|혼마치|本町||||나차
0|izakaya|8621|9897|ニュー サンカク|뉴 산카쿠|이자카야|혼마치|本町||||nyusankaku
0|curry|8565|9896|月山||음식점|혼마치|本町||||갓산 gassan
0|izakaya|8558|9893|あみ源||이자카야|혼마치|本町||||아미겐 amigen
0|izakaya|8540|9861|庵菜||이자카야|혼마치|本町||||안사이 ansai
0|izakaya|8538|9881|立ち猿||이자카야|혼마치|本町||||타치사루 tachisaru
0|izakaya|8537|9866|GOTTO||이자카야|혼마치|本町||||곳토
0|curry|8521|9877|4 QUATRE||음식점|혼마치|本町
0|izakaya|8508|9840|熱心||이자카야|혼마치|本町||||넷신 nesshin
0|cafe|8597|9822|W.Boléro||카페·간식|혼마치|本町
0|izakaya|8748|9997|うおじ|우오지|이자카야|혼마치|本町||||uoji
0|izakaya|8570|9823|酒蔵鍋||이자카야|혼마치|本町||||사카구라나베 sakaguranabe
0|curry|8586|9822|勘助||음식점|혼마치|本町||||칸스케 kansuke
0|curry|8645|9841|アリスロード|아리스로도|음식점|혼마치|本町||||alice road arisurodo
0|izakaya|8749|10000|海の幸りき||이자카야|혼마치|本町||||우미노코리키 uminokouriki uminokoriki
0|izakaya|8754|9981|ぢどっこ|지돗코|이자카야|혼마치|本町|||d|jidokko
0|izakaya|8751|9987|わが家||이자카야|혼마치|本町||||와가야 wagaya
0|curry|8767|9918|やきうし は|야키우시 하|음식점|요도야바시|淀屋橋||||hanjuku yakiushiha
0|curry|8852|9823|Baccaiun||음식점|히고바시|肥後橋
0|curry|8775|9508|Navin||음식점|히고바시|肥後橋
4|ramen|10096|8743|まこと屋 福島店|마코토야|라멘|후쿠시마|福島|11:00-26:00|||마코토야후쿠시마텐 makotoyafukushimaten
4|curry|9940|8695|CoCo壱番屋|코코이치방야|카레|후쿠시마|福島|||d|coco ichibanya coco ichibanya CoCo이치반야
4|meat|9814|8688|モスバーガー|모스버거|버거|후쿠시마|福島|||d|mos burger mos burger 모스바가 mosubaga
0|curry|8460|8916|たこぴん|타코핀|음식점|아와자|阿波座||||takopin
0|cafe|8478|8913|駱駝屋||카페·간식|아와자|阿波座||||라쿠다야 rakudaya
0|meat|8531|8917|炭火焼肉 華苑||야키니쿠|아와자|阿波座||||스미비야키니쿠하나엔 sumibiyakinikuhanaen
0|izakaya|8533|8914|なごみ亭||이자카야|아와자|阿波座||||나고미테이 nagomitei
0|curry|8433|8947|炭焼和牛 七福||음식점|아와자|阿波座||||스미야키와규나나후쿠 sumiyakiwagyuunanafuku sumiyakiwagyunanafuku
2|cafe|7052|11615|Table Top||카페·간식|다니마치큐초메|谷町九丁目
0|cafe|8404|9315|MUC COFFEE ROASTERS||카페·간식|혼마치|本町||||커피
0|curry|8343|9371|HELLO! NEW DAY||음식점|혼마치|本町
0|cafe|8305|9269|South Swell||카페·간식|혼마치|本町
0|asian|8340|9350|韓国料理 香||한식|혼마치|本町||||칸코쿠료리코우 kankokuryourikou kankokuryoriko
0|curry|8321|9263|八百屋とごはん||음식점|혼마치|本町|||d|야오야토고한 yaoyatogohan
0|curry|8407|9252|AB'S食堂|AB'S식당|일식·식당|혼마치|本町||||AB'S쇼쿠도우 ab sshokudou ab sshokudo
0|cafe|8409|9260|Kaigen cafe||카페·간식|혼마치|本町||||카이겐 카페
2|curry|6434|11909|吉野家|요시노야|음식점|오사카우에혼마치|大阪上本町|||d|yoshinoya yoshinoya
0|curry|8365|9154|SPICE★CURRY 43||카레|아와자|阿波座
0|curry|8765|9314|九絵家||음식점|히고바시|肥後橋||||큐에카 kyuueka kyueka
0|curry|8283|9368|ガンガジ|간가지|음식점|혼마치|本町||||gangaji
0|izakaya|8331|9014|ガラシャ|가라샤|이자카야|아와자|阿波座||||garasya garasha
0|curry|8346|9241|太閤||음식점|혼마치|本町||||타이코우 taikou taiko
0|cafe|8281|9114|ROOMS CAFE||카페·간식|아와자|阿波座||||카페
0|curry|8267|9053|お弁当物語||음식점|아와자|阿波座|||d|오벤토모노가타리 obentoumonogatari obentomonogatari
0|curry|8266|9046|上等カレー||카레|아와자|阿波座|||d|조토카레 joutoukare jotokare
0|curry|8265|9038|Plancha||음식점|아와자|阿波座
0|izakaya|8263|9031|てんやわん家|텐 야 완 야|이자카야|아와자|阿波座||||ten-ya wan-ya 텐야완카 tenyawanka
2|cafe|6801|12259|talo coffee||카페·간식|오사카우에혼마치|大阪上本町||||커피
4|izakaya|9189|10182|九郎兵衛||이자카야|요도야바시|淀屋橋||||쿠로베에 kurobee
0|cafe|8149|9629|カフェ・ド・クリエ|카페・도・쿠리에|카페·간식|혼마치|本町|||d|cafe de crie kafe do kurie
4|curry|8938|9289|かつかつカレー|카츠카츠카레|카레|히고바시|肥後橋||||katsukatsukare
4|curry|8920|9290|抱きしめ鯛||음식점|히고바시|肥後橋||||다키시메타이 dakishimetai
4|izakaya|9087|9329|赤恋灯||이자카야|히고바시|肥後橋||||아카코이토우 akakoitou akakoito
4|izakaya|9103|9336|かざま|카자마|이자카야|히고바시|肥後橋||||kazama
4|izakaya|9089|9332|げんや|겐야|이자카야|히고바시|肥後橋||||genya
2|curry|6770|11641|そば 月山||음식점|다니마치큐초메|谷町九丁目||||소바갓산 sobagassan
2|cafe|7356|11497|FAT DOG STAND||카페·간식|다니마치로쿠초메|谷町六丁目
0|curry|8699|9038|おばんざい処 菜々||음식점|나카노시마|中之島||||오반자이쇼사이々 obanzaishosai
4|izakaya|9103|9566|炊い処ぽんたん||이자카야|히고바시|肥後橋||||카시이쇼폰탄 kashiishopontan
4|izakaya|9032|9575|福助||이자카야|히고바시|肥後橋||||후쿠스케 fukusuke
4|cafe|9049|9556|sourire||카페·간식|히고바시|肥後橋||||소리레
0|curry|8473|9464|昇六||음식점|혼마치|本町||||노보리로쿠 noboriroku
0|curry|8224|9137|味宝楼||음식점|아와자|阿波座|||d|아지타카라로우 ajitakararou ajitakararo
0|izakaya|8233|9104|桃屋||이자카야|아와자|阿波座||||모모야 momoya
0|curry|8339|9164|お食事処ひろ||음식점|아와자|阿波座||||오쇼쿠지토코로히로 oshokujitokorohiro
0|cafe|8341|9100|ワッテ|왓테|카페·간식|아와자|阿波座||||watte
3|curry|10014|11745|和和和||음식점|오사카텐만구|大阪天満宮||||카즈카즈카즈 kazukazukazu
4|cafe|9577|9539|アクセア 堂島店|아쿠세아|카페·간식|와타나베바시|渡辺橋||||accea 아쿠세아도지마텐 akuseadoujimaten akuseadojimaten
4|cafe|9714|9397|珈琲館|코히칸|카페·간식|니시우메다|西梅田|08:00-20:00||d|kohikan
0|curry|8318|8979|和おんHANARE||음식점|아와자|阿波座||||카즈온HANARE kazuonhanare
3|cafe|9035|10933|spectacle||카페·간식|기타하마|北浜
2|asian|6623|12533|明月館||한식|오사카우에혼마치|大阪上本町||||메이게츠칸 meigetsukan
4|curry|9088|9319|うず潮||음식점|히고바시|肥後橋||||우즈시오 uzushio
4|cafe|9592|9274|タリーズコーヒー|탈리스|카페·간식|와타나베바시|渡辺橋|||d|tullys tully's coffee 타리즈코히 tarizukohi
5|cafe|4698|11260|アニメイトカフェ 天王寺|아니메이토카페|카페·간식|텐노지|天王寺|11:00-21:30|||animate cafe 아니메이토카페텐노지 animeitokafetennouji animeitokafetennoji
4|sushi|8962|9321|すしの助||스시|히고바시|肥後橋|18:00-28:00|||스시노스케 sushinosuke
4|curry|9421|8571|エスパス|에스파스|음식점|신후쿠시마|新福島||||esupasu
3|meat|9518|11824|とんかつカフェ コスモス|돈카츠카페 코스모스|돈카츠|덴마바시|天満橋||||톤카츠카페코스모스 tonkatsukafekosumosu
0|cafe|8491|8996|ミモザ|미모자|카페·간식|아와자|阿波座||||mimoza
2|cafe|6233|12132|カフェテリア|카페테리아|카페·간식|오사카우에혼마치|大阪上本町|00:00-01:10,12:30-24:00|||kafeteria
3|curry|8932|11450|ラ テッパーニャ|라 텟파냐|음식점|덴마바시|天満橋||||rateppanya
0|curry|8909|10009|笑てん||음식점|요도야바시|淀屋橋||||에미텐 emiten
0|curry|8856|9967|天寅||음식점|요도야바시|淀屋橋||||텐토라 tentora
4|cafe|10569|9805|タリーズコーヒー|탈리스|카페·간식|우메다|大阪梅田|||d4|tullys tully's coffee 타리즈코히 tarizukohi
3|asian|9734|10984|韓国料理店|한국요리점|한식|미나미모리마치|南森町||||칸코쿠료리텐 kankokuryouriten kankokuryoriten
2|curry|6576|12828|あじむどり|아지무도리|음식점|오사카우에혼마치|大阪上本町||||ajimudori
1|cafe|6407|10053|PRONTO||카페·간식|난바|難波|||d|pronto
2|cafe|6370|10107|スターバックス|스타벅스|카페·간식|난바|難波|||d4|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
0|cafe|8721|9444|チュロカアーラ|추로카아라|카페·간식|히고바시|肥後橋||||churokaara
0|curry|8315|9143|PIZZERIA Due Sette||음식점|아와자|阿波座||||핏제리아 즈에 셋테
0|izakaya|8182|8920|おくまん|오쿠만|이자카야|아와자|阿波座|||d|okuman
5|curry|4705|12554|かんたろう|칸타로우|음식점|데라다초|寺田町||||kantarou kantaro
4|izakaya|10071|10065|鳥貴族|토리키조쿠|야키토리|히가시우메다|東梅田|||d2|torikizoku bird aristocrat
4|curry|10122|8703|しみず|시미즈|음식점|후쿠시마|福島|||d|shimizu
4|sushi|10010|8671|かにふぐ家||해산물|후쿠시마|福島||||카니후구카 kanifuguka
4|izakaya|10806|10748|まめ福||이자카야|나카자키초|中崎町||||마메후쿠 mamefuku
4|curry|10788|10733|TORIMO||음식점|나카자키초|中崎町||||토리모
4|curry|10102|8550|壷天||음식점|후쿠시마|福島|||d|츠보텐 tsuboten
4|cafe|10125|8554|アントレ|안토레|카페·간식|후쿠시마|福島||||antore
4|cafe|10254|8564|フレンド|후렌도|카페·간식|후쿠시마|福島||||furendo
4|cafe|10868|10539|WARARA||카페·간식|나카자키초|中崎町||||와라라
2|curry|6559|11684|かわくち|카와쿠치|음식점|다니마치큐초메|谷町九丁目||||kawakuchi
2|curry|6555|11683|味平||일식·식당|다니마치큐초메|谷町九丁目||||아지타이라 ajitaira
4|meat|9762|8688|焼肉ライク|야키니쿠라이쿠|야키니쿠|후쿠시마|福島|||d|yakiniku like yakinikuraiku
4|izakaya|9921|8693|漁祭|교사이|이자카야|후쿠시마|福島||||gyosai 료사이 ryousai ryosai
4|izakaya|10203|10297|鳥貴族|토리키조쿠|야키토리|히가시우메다|東梅田|||d3|torikizoku torikizoku
4|curry|10202|10290|すき家|스키야|음식점|히가시우메다|東梅田|||d|sukiya sukiya 스키카 sukika
4|izakaya|9838|8631|もりを|모리오|이자카야|후쿠시마|福島|||d|morio
4|izakaya|9840|8621|くりや|쿠리야|이자카야|후쿠시마|福島||||kuriya
4|izakaya|9853|8607|ひろせ|히로세|이자카야|후쿠시마|福島|||d|hirose
4|sushi|9847|8637|げん家|게냐|스시|후쿠시마|福島||||genya 겐카 genka
4|izakaya|9843|8654|バリバール|바리바루|이자카야|후쿠시마|福島||||baribaru
4|curry|9842|8663|ENZO||음식점|후쿠시마|福島||||엔조
4|izakaya|9840|8681|龍馬亭||이자카야|후쿠시마|福島||||류바테이 ryuubatei ryubatei
2|cafe|6564|12889|Cafe Click & Clack||카페·간식|오사카우에혼마치|大阪上本町||||카페
4|cafe|10149|9487|スターバックス|스타벅스|카페·간식|오사카|大阪|07:00-23:00||d2|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
5|curry|4925|12407|ジオラマ食堂てつどうかん|지오라마식당테츠도칸|일식·식당|데라다초|寺田町||||diorama shokudo tetsudokan jiorama shokudo tetsudokan 지오라마쇼쿠도테츠도칸 jioramashokudoutetsudoukan
4|curry|9836|8640|あさ川||음식점|후쿠시마|福島||||아사가와 asagawa
0|curry|8599|9973|ニューハマヤ|뉴하마야|음식점|혼마치|本町||||nyuhamaya
0|cafe|8598|9960|PETIT VERRE||카페·간식|혼마치|本町
4|curry|9874|8614|ほっかほっか亭 福島店|홋카홋카 테이|일식·식당|후쿠시마|福島||||hokka hokka tei hokkahokka-tei hokkahokka-tei 홋카홋카친후쿠시마텐 hokkahokkachinfukushimaten
4|curry|9830|8427|彩花||음식점|후쿠시마|福島||||아야카 ayaka
3|cafe|7144|12579|baila||카페·간식|다마쓰쿠리|玉造
2|curry|6900|12075|やまがそば|야마가소바|음식점|오사카우에혼마치|大阪上本町|||d|yamagasoba
2|curry|6892|11998|グリル エール|구리루 에루|음식점|오사카우에혼마치|大阪上本町||||grill ale gurirueru
2|ramen|6818|11986|サイカラーメン|사이카라멘|라멘|오사카우에혼마치|大阪上本町||||ramen house saika saikaramen
2|asian|7150|12045|センムル|샘물|한식|다니마치로쿠초메|谷町六丁目||||senmuru 센무루
4|asian|9950|8692|珉珉||중식|후쿠시마|福島|||d
4|curry|9535|8571|うめきち|우메키치|음식점|신후쿠시마|新福島||||umekichi
4|curry|9539|8572|天ぷらチャンピオン|텐푸라찬피온|음식점|신후쿠시마|新福島||||tenpurachanpion
4|curry|9580|8567|まいど|마이도|음식점|신후쿠시마|新福島||||maido
4|curry|9633|8573|銀や||음식점|후쿠시마|福島|||d|긴야 ginya
4|curry|9709|8601|和央||음식점|후쿠시마|福島||||waoh 카즈히사시 kazuhisashi
5|curry|4619|12708|荒鮮景||음식점|데라다초|寺田町||||아라케이 arakei
5|sushi|4793|12502|東寿司||스시|데라다초|寺田町||||히가시스시 higashisushi
4|curry|10014|8671|とっつあん|톳츠안|음식점|후쿠시마|福島||||tottuan tottsuan
5|cafe|4533|11354|スターバックス|스타벅스|카페·간식|아베노바시|大阪阿部野橋|||d|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
5|cafe|4527|11387|星乃珈琲店|호시노 커피|카페·간식|아베노바시|大阪阿部野橋|||d|hoshino coffee 호시노코히텐 hoshinokohiten
2|curry|7357|11488|とろとろ食堂|토로토로식당|일식·식당|마쓰야마치|松屋町||||토로토로쇼쿠도우 torotoroshokudou torotoroshokudo
2|curry|7457|11519|SPICE-DO||음식점|다니마치로쿠초메|谷町六丁目
2|curry|6446|11866|サイゼリヤ 上本町|사이제리아|이탈리안|오사카우에혼마치|大阪上本町|11:00-24:00|||saizeriya 사이제리야 saizeriya 사이제리야우에혼마치 saizeriyauehonmachi
5|cafe|4551|11441|スターバックス|스타벅스|카페·간식|아베노바시|大阪阿部野橋|||d2|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
4|curry|9860|9970|吉野家 大阪駅前第３ビル|요시노야|음식점|히가시우메다|東梅田|07:30-23:00|||yoshinoya yoshinoya yoshinoya 요시노야오오사카에키마에다이3비루 yoshinoyaoosakaekimaedai3biru yoshinoyaosakaekimaedai3biru
4|curry|10176|9634|サンマルク|산마르크 카페|프렌치|우메다|大阪梅田||||saint marc 산마루쿠 sanmaruku
0|cafe|8652|9217|リリー・オブ・ザ・バレー|리리・오부・자・바레|카페·간식|혼마치|本町||||lily of the valley cafe riri obu za bare
4|izakaya|11075|9547|とりあん|토리안|쿠시카츠|나카쓰|中津||||torian
4|asian|9142|9810|CHEDI LUANG||아시안|히고바시|肥後橋
4|izakaya|9143|9828|Belgian Brasserie Court BARREL||이자카야|히고바시|肥後橋|11:30-14:30,17:00-22:00
5|cafe|5803|12768|スターバックス|스타벅스|카페·간식|오사카우에혼마치|大阪上本町|07:00-22:00||d|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
2|curry|7393|11366|お多福||음식점|마쓰야마치|松屋町|||d|오타후쿠 otafuku
4|cafe|11101|9306|中津ぱぶり家||카페·간식|나카쓰|中津||||나카츠파부리카 nakatsupaburika
3|cafe|9279|11536|JTRRD Cafe||카페·간식|덴마바시|天満橋||||카페
0|curry|8411|9589|※710||음식점|혼마치|本町||||kome nana ichi zero
0|curry|8772|9537|たまちゃんbravo!|타마찬bravo!|음식점|히고바시|肥後橋||||tamachanbravo
4|cafe|8939|9481|ROUGH LABO CAFE||카페·간식|히고바시|肥後橋||||카페
4|cafe|9146|9282|NORTH SHORE||카페·간식|와타나베바시|渡辺橋|07:00-21:00|||쇼레
1|izakaya|5977|8865|じゅん平||이자카야|이마미야|今宮||||준타이라 juntaira
1|curry|5943|8981|ケンタッキーフライドチキン 芦原橋店|KFC|음식점|이마미야|今宮|10:00-22:00|||kfc kentucky 켄터키 kfc 켄탓키후라이도치킨아시하라바시텐 kentakkifuraidochikinashiharabashiten
1|curry|5937|8871|てこや|테코야|음식점|이마미야|今宮|||d|tekoya
0|curry|8707|9269|上方||음식점|히고바시|肥後橋|||d|카미가타 kamigata
0|ramen|8745|9630|まごころうどん|마고코로돈|우동|히고바시|肥後橋||||magokoroudon magokorodon
0|curry|8642|9710|ATRIO||음식점|혼마치|本町
0|curry|8760|9514|HOT FACTORY||음식점|히고바시|肥後橋
2|curry|6186|12769|たかおか|타카오카|음식점|오사카우에혼마치|大阪上本町||||takaoka
2|izakaya|6360|12824|JINANBO||이자카야|오사카우에혼마치|大阪上本町||||지난보
5|cafe|5846|12663|ROOT COFFEE||카페·간식|오사카우에혼마치|大阪上本町||||커피
0|curry|8614|8581|むさし|무사시|음식점|아와자|阿波座||||musashi
0|curry|8608|8490|にちにち|니치니치|음식점|아와자|阿波座||||nichinichi
0|cafe|8140|10563|エクセルシオール カフェ|에쿠세루시오루 카페|카페·간식|사카이스지혼마치|堺筋本町|||d|excelsior cafe ekuserushiorukafe
0|cafe|8908|10184|Mole & Hosoi coffee||카페·간식|요도야바시|淀屋橋||||호소이 커피
4|asian|9805|8162|本場インド・ネパール料理店 RARA||아시안|후쿠시마|福島||||혼바인도・네파루료리텐RARA honbaindo neparuryouritenrara honbaindo neparuryoritenrara
3|meat|9007|11533|まるよし精肉店||야키니쿠|덴마바시|天満橋||||마루요시세이니쿠텐 maruyoshiseinikuten
2|curry|6722|11966|福笑門|후쿠에몬|음식점|오사카우에혼마치|大阪上本町||||fukuemon 후쿠에미몬 fukuemimon
0|cafe|8701|9170|Bobbin||카페·간식|나카노시마|中之島||||봇빈
3|cafe|8673|10675|丸福珈琲店|마루후쿠 커피점|카페·간식|사카이스지혼마치|堺筋本町|||d|마루후쿠코히텐 marufukukohiten
3|izakaya|8788|10670|炭イッカ||이자카야|기타하마|北浜||||스미잇카 sumiikka
2|cafe|6489|11972|サブウェイ 上本町YUFURA店|서브웨이|카페·간식|오사카우에혼마치|大阪上本町||||subway subway 사부웨이우에혼마치YUFURA텐 sabuweiuehonmachiyufuraten
5|curry|5761|11444|Wassy's Dining Souple||프렌치|시텐노지마에|四天王寺前夕陽ヶ丘||||wassy's dining souple 다이닝
3|izakaya|8778|10740|BB BAR||이자카야|기타하마|北浜||||바
3|curry|8442|10879|AB-Kithen||음식점|사카이스지혼마치|堺筋本町
0|cafe|8374|10690|スターバックス 堺筋本町店|스타벅스|카페·간식|사카이스지혼마치|堺筋本町||||starbucks coffee starbucks 스타밧쿠스사카이스지혼초텐 sutabakkususakaisujihonchouten sutabakkususakaisujihonchoten
4|asian|9680|8842|ALISA||아시안|후쿠시마|福島
4|curry|9660|8838|菱東||음식점|후쿠시마|福島||||히시히가시 hishihigashi
3|ramen|8934|10567|喜界島担々麺 香 北の浜部屋|키카이지마 탄탄멘 카오리 키타노하마 베야|면 요리|기타하마|北浜||||kikaijima tantanmen kaori kitanohama-beya 키카이지마々멘코키타노하마헤야 kikaijima menkoukitanohamaheya kikaijima menkokitanohamaheya
4|cafe|10428|9836|タリーズコーヒー 阪急三番街南館店|탈리스|카페·간식|우메다|梅田||||tullys tully's coffee 타리즈코히한큐산반가이미나미타테텐 tarizukohihankyuusanbangaiminamitateten tarizukohihankyusanbangaiminamitateten
3|asian|8906|10927|Peggy Sue 高麗橋店||중식|기타하마|北浜||||PeggySue코라이바시텐 peggysuekouraibashiten peggysuekoraibashiten
2|curry|6442|10325|松屋|마츠야|음식점|난바|難波|06:30-23:00||d|matsuya 마쓰야 matsuya
0|meat|8427|9714|マクドナルド|맥도날드|버거|혼마치|本町|07:00-24:00||d|mcdonalds mcdonald's 마쿠도나루도 makudonarudo
0|curry|8897|10172|Prima cena a osaka. Pollo sulle braci. Ottimo||음식점|요도야바시|淀屋橋||||오사카 옷치모
3|cafe|8977|11410|SATITO'S TABLEWORKS||카페·간식|덴마바시|天満橋||||사치토
2|curry|7437|11806|Omelette||음식점|다니마치로쿠초메|谷町六丁目
3|curry|8917|11329|衣笠||음식점|덴마바시|天満橋|||d|키누가사 kinugasa
3|asian|8913|11305|朱峰||중식|덴마바시|天満橋||||슈호우 shuhou shuho
3|curry|8921|11390|あづま|아즈마|음식점|덴마바시|天満橋||||azuma
3|cafe|8881|11325|Comeconoco Laboratory & Cafe||카페·간식|덴마바시|天満橋||||카페
5|ramen|5266|8771|洋麺屋五右衛門||면 요리|이마미야|今宮||||요멘야고에몬 youmenyagoemon yomenyagoemon
0|izakaya|8901|9819|YUKIUSAGI||이자카야|히고바시|肥後橋||||유키우사기
0|curry|8616|9823|ドミノ・ピザ|도미노피자|이탈리안|혼마치|本町|||d|dominos domino's pizza domino piza
0|curry|8632|9712|韓味||음식점|혼마치|本町|08:30-15:00|||칸미 kanmi
2|curry|7517|11369|TAPIOKA FACTORY 「KOHAKU」ー琥珀ー||음식점|마쓰야마치|松屋町|10:00-20:00|||TAPIOKAFACTORY「KOHAKU」코하쿠 tapiokafactory kohaku kohaku
5|meat|4204|9535|SHIN||야키니쿠|신이마미야|新今宮||||신
4|curry|9754|8583|やまもと|야마모토|음식점|후쿠시마|福島||||yamamoto
2|curry|6759|12152|Cam & On||음식점|오사카우에혼마치|大阪上本町
4|sushi|8912|9609|ふぐ一郎 肥後橋店||해산물|히고바시|肥後橋||||후구이치로히고바시텐 fuguichirouhigobashiten fuguichirohigobashiten
4|izakaya|8915|9623|四国SAKABA||이자카야|히고바시|肥後橋||||시코쿠SAKABA shikokusakaba
4|curry|8917|9631|ピッツェリア・ラポルタ|핏츠에리아・라포루타|음식점|히고바시|肥後橋||||pittseria raporuta
4|curry|8900|9634|會賓楼||음식점|히고바시|肥後橋||||로우 rou
4|curry|8910|9635|カレー家 DEN||카레|히고바시|肥後橋||||카레카DEN karekaden
2|cafe|7478|11363|保護ねこカフェneu。||카페·간식|마쓰야마치|松屋町||||cat & vegan neu。 호고네코카페neu。 hogonekokafeneu
4|curry|9069|9478|徳ます||음식점|히고바시|肥後橋||||토쿠마스 tokumasu
4|curry|9032|9525|讃州||음식점|히고바시|肥後橋||||산슈우 sanshuu sanshu
3|izakaya|10465|12140|ちどり 小皿店||이자카야|덴마|天満||||치도리코자라텐 chidorikozaraten
0|curry|8451|9584|和魂洋彩||음식점|혼마치|本町||||카즈타마시이요이로도리 kazutamashiiyouirodori kazutamashiiyoirodori
4|meat|9773|8630|チャンピオン|찬피온|야키니쿠|후쿠시마|福島||||chanpion
4|curry|9765|8646|お多福||음식점|후쿠시마|福島|||d|오타후쿠 otafuku
0|cafe|8882|9650|Holly's Cafe||카페·간식|히고바시|肥後橋|||d|카페
3|curry|8824|10857|ABITACOLO||음식점|기타하마|北浜
3|curry|8820|10857|Natural Queen||음식점|기타하마|北浜
3|cafe|8490|10840|ノンシャラマンカフェ|논샤라만카페|카페·간식|사카이스지혼마치|堺筋本町||||nonchalamment nonsharamankafe
4|izakaya|9780|8573|けとばし屋チャンピオン|케토바시야찬피온|이자카야|후쿠시마|福島||||ketobashiyachanpion
4|curry|9781|8569|千陽|치하루|음식점|후쿠시마|福島||||chiharu
0|cafe|8502|9682|chai-ya||카페·간식|혼마치|本町||||차이
4|curry|9045|9495|のざき|노자키|음식점|히고바시|肥後橋||||nozaki
3|curry|9841|11537|百歳||음식점|오사카텐만구|大阪天満宮||||햐쿠사이 hyakusai
0|cafe|8184|8963|すみれカフェ|스미레카페|카페·간식|아와자|阿波座||||sumirekafe
0|sushi|8217|9026|多み寿し||스시|아와자|阿波座||||오오미스시 oomisushi omisushi
0|curry|7889|9292|すき家|스키야|음식점|니시오하시|西大橋|||d|sukiya sukiya 스키카 sukika
3|izakaya|8771|10858|鳥いってつ||야키토리|기타하마|北浜||||토리잇테츠 toriittetsu
3|curry|9037|10864|Italian Bar NICCOLI||이탈리안|기타하마|北浜||||바
4|curry|9767|8585|輝寿家||음식점|후쿠시마|福島||||kijyuya 테루코토부키카 terukotobukika
4|izakaya|9746|8585|さかな|사카나|이자카야|후쿠시마|福島||||sakana
4|cafe|9056|10249|CIAO PRESSO||카페·간식|요도야바시|淀屋橋
3|cafe|9622|11417|閑花||카페·간식|오사카텐만구|大阪天満宮||||하나 hana
4|curry|9194|9242|浪花小町||음식점|와타나베바시|渡辺橋||||나니와코마치 naniwakomachi
4|curry|9776|8491|奏煖|카논|음식점|후쿠시마|福島||||kanon 소우 sou
4|izakaya|9773|8503|はん蔵|한 쿠라|이자카야|후쿠시마|福島||||han kura 한조우 hanzou hanzo
4|izakaya|9183|7904|ととめし|토토메시|이자카야|신후쿠시마|新福島||||totomeshi
5|curry|4024|11347|モンターニャ|몬타냐|음식점|아베노|阿倍野||||montagna montanya
4|curry|10754|10860|スパイスサロン バビルの塔||음식점|나카자키초|中崎町||||스파이스사론바비루노토우 supaisusaronbabirunotou supaisusaronbabirunoto
3|curry|9411|11829|アトム 食堂|아토무 식당|일식·식당|덴마바시|天満橋||||아토무쇼쿠도우 atomushokudou atomushokudo
5|ramen|4720|12545|つけ麺 中華そば||라멘|데라다초|寺田町||||츠케멘추카소바 tsukemenchuukasoba tsukemenchukasoba
4|cafe|10467|9897|タリーズコーヒー 阪急大阪梅田駅3F店|탈리스|카페·간식|우메다|大阪梅田||||tullys tully's coffee 타리즈코히한큐오오사카우메다에키3F텐 tarizukohihankyuuoosakaumedaeki3ften tarizukohihankyuosakaumedaeki3ften
0|curry|8709|10107|FRENCH BAGUETTE CAFÉ||프렌치|혼마치|本町||||바구엣테
5|cafe|5688|8804|アン|안|카페·간식|이마미야|今宮
3|curry|9110|10553|浪花そば||음식점|기타하마|北浜|||d|나니와소바 naniwasoba
4|curry|10852|10957|デンスケ|덴스케|음식점|나카자키초|中崎町||||densuke
0|curry|7258|9258|すき家 南堀江店|스키야|음식점|니시오하시|西大橋||||sukiya sukiya 스키카미나미호리에텐 sukikaminamihorieten
4|sushi|9637|8639|ふな定 福島庵||해산물|후쿠시마|福島||||후나조후쿠시마안 funajoufukushimaan funajofukushimaan
5|sushi|4845|12439|舟屋|후나야|해산물|데라다초|寺田町||||funaya
4|ramen|10718|11211|麺元素||면 요리|덴마|天満||||멘겐소 mengenso
0|izakaya|8860|9594|たけのぶ|타케노부|이자카야|히고바시|肥後橋||||takenobu
0|cafe|8720|9965|CP's CAFE||카페·간식|혼마치|本町||||카페
2|curry|7284|11236|金剛石||음식점|마쓰야마치|松屋町||||콘고세키 kongouseki kongoseki
5|cafe|5507|9545|カフェナイン|카페나인|카페·간식|이마미야|今宮||||cafe nine kafenain
5|curry|5457|9494|大井食堂|오이 쇼쿠도|일식·식당|이마미야|今宮||||oi shokudo 오오이쇼쿠도우 ooishokudou
5|asian|5382|9477|ぽんちゃん餃子|폰찬교자|교자|이마미야|今宮||||ponchan gyoza ponchangyouza
1|ramen|6071|8833|中華そば ふじい 芦原橋本店||라멘|시오미바시|汐見橋||||추카소바후지이아시하라바시혼텐 chuukasobafujiiashiharabashihonten chukasobafujiiashiharabashihonten
1|izakaya|5954|8752|不思議|후시기|이자카야|이마미야|今宮||||fushigi
0|meat|6376|8408|ホルモン29号||야키니쿠|시오미바시|汐見橋||||호루몬29고우 horumon29gou horumon29go
0|cafe|6320|8008|べティービィ|베티비이|카페·간식|시오미바시|汐見橋||||betibii
0|curry|6350|7840|バー バラカ|바 바라카|음식점|시오미바시|汐見橋||||babaraka
1|ramen|6069|8744|うどん大川||우동|시오미바시|汐見橋||||우돈오오카와 udonookawa udonokawa
1|curry|6028|9040|洋食専門 三久食堂||양식|이마미야|今宮||||요쇼쿠센몬산히사쇼쿠도우 youshokusenmonsanhisashokudou yoshokusenmonsanhisashokudo
1|meat|6082|8831|焼肉三昧 玄||야키니쿠|시오미바시|汐見橋||||야키니쿠산마이겐 yakinikusanmaigen
1|curry|6149|8793|美よしの|미요시노|음식점|시오미바시|汐見橋||||miyoshino 비요시노 biyoshino
0|curry|6349|7911|島添食堂||일식·식당|시오미바시|汐見橋||||시마쇼쿠도우 shimashokudou shimashokudo
5|meat|5388|9482|焼肉 松|야키니쿠 마츠|야키니쿠|이마미야|今宮||||yakiniku matsu
1|cafe|6051|9059|喫茶 軽食 定食 チャオ||카페·간식|이마미야|今宮||||킷사케이쇼쿠테이쇼쿠차오 kissakeishokuteishokuchao
1|sushi|6035|8874|五郎寿し 浪速店|고로 스시|스시|이마미야|今宮||||goro sushi 고로스시나니와텐 gorousushinaniwaten gorosushinaniwaten
1|curry|6020|8798|大西||음식점|이마미야|今宮||||오오니시 oonishi onishi
2|cafe|6444|12205|錢屋カフヱー|제니야 카페|카페·간식|오사카우에혼마치|大阪上本町||||zeniya cafe 야카후ゑ yakafu
2|meat|6318|11860|萬野ホルモン舗||야키니쿠|오사카우에혼마치|大阪上本町||||요로즈노호루몬 yorozunohorumon
0|izakaya|8229|9023|酔い夜||이자카야|아와자|阿波座||||요이요루 yoiyoru
2|ramen|7330|12026|麺FACTORY JAWS||면 요리|다니마치로쿠초메|谷町六丁目||||menfactoryjaws
1|cafe|6595|10172|スターバックス エディオンなんば店|스타벅스|카페·간식|난바|なんば|07:00-22:30|||starbucks coffee starbucks 스타밧쿠스에디온난바텐 sutabakkusuedionnanbaten
4|curry|8891|9238|低糖ダイニングブラン||음식점|히고바시|肥後橋|11:30-14:30,17:00-20:30|||dining blanc 테이토다이닌구부란 teitoudaininguburan teitodaininguburan
4|cafe|10379|10036|PRONTO||카페·간식|우메다|大阪梅田|||d|pronto
0|izakaya|8447|9574|ウツボーノ|우츠보노|이자카야|혼마치|本町||||utsubono
3|cafe|8982|11338|エフワン|에후완|카페·간식|덴마바시|天満橋||||efuwan
3|cafe|9220|10519|OPTIMUS cafe||카페·간식|나니와바시|なにわ橋|07:30-19:00|||optimus cafe 카페
2|cafe|7356|11645|Tiffany||카페·간식|다니마치로쿠초메|谷町六丁目
2|cafe|7356|11633|AKAI TORI||카페·간식|다니마치로쿠초메|谷町六丁目||||아카이 토리
5|cafe|5791|11433|十六夜珈琲|이자요이 커피|카페·간식|시텐노지마에|四天王寺前夕陽ヶ丘||||izayoi coffee 주로쿠야코히 juurokuyakohi jurokuyakohi
3|curry|9869|11370|やま川|야마카와|음식점|오사카텐만구|大阪天満宮||||yamakawa
0|ramen|8257|8813|とまとの里 信濃路||라멘|아와자|阿波座||||토마토노사토시나노로 tomatonosatoshinanoro
0|ramen|8251|8833|ちー坊のタンタン麺|치 bo's 단 단 Noodle|면 요리|아와자|阿波座||||chi-bo's dan dan noodle 치보노탄탄멘 chibounotantanmen chibonotantanmen
0|curry|8248|8796|得正||음식점|아와자|阿波座|||d|토쿠타다시 tokutadashi
0|curry|7944|8743|武士道||음식점|아와자|阿波座||||부시도우 bushidou bushido
0|meat|8378|8590|BURGERLION||버거|아와자|阿波座
0|curry|8122|9335|吉野家|요시노야|음식점|혼마치|本町|||d|yoshinoya yoshinoya
0|curry|8172|8767|やよい軒|야요이켄|일식·식당|아와자|阿波座|||d|yayoiken yayoiken 야요이노키 yayoinoki
4|cafe|10442|9700|スターバックス|스타벅스|카페·간식|우메다|梅田|||d6|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
5|curry|4306|12386|堀内チキンライス||음식점|데라다초|寺田町||||호리우치치킨라이스 horiuchichikinraisu
3|curry|10494|11982|grupetto||음식점|덴마|天満
4|izakaya|9858|8733|せんべろゆうじ|센베로유지|이자카야|후쿠시마|福島||||senberoyuuji senberoyuji
0|curry|8512|9025|soratobu kaori||카레|아와자|阿波座||||소라토부 카오리
2|meat|6347|10213|マクドナルド|맥도날드|버거|난바|難波|||d4|mcdonalds mcdonald's 마쿠도나루도 makudonarudo
4|sushi|9602|8639|寿しよし|스시요시|스시|후쿠시마|福島||||sushiyoshi
2|curry|7182|10929|ほっかほっか亭|홋카 홋카 테이|일식·식당|나가호리바시|長堀橋|||d|hokka hokka tei 홋카홋카친 hokkahokkachin
2|curry|6623|12477|restaurant bucheide||음식점|오사카우에혼마치|大阪上本町||||restaurant bucheide 레스토랑
2|asian|7435|11850|中国食堂261||중식|다니마치로쿠초메|谷町六丁目||||추고쿠쇼쿠도261 chuugokushokudou261 chugokushokudo261
2|curry|6494|11660|ブーニーズ|부니즈|음식점|다니마치큐초메|谷町九丁目||||bunizu
5|curry|4189|9577|更科||음식점|신이마미야|新今宮|||d|사라시나 sarashina
0|meat|7345|10107|Shake Shack||버거|신사이바시|心斎橋|10:00-22:00|||shake shack 샤케
5|meat|4530|11191|モスバーガー|모스버거|버거|아베노|阿倍野|||d|mos burger mos burger 모스바가 mosubaga
2|curry|6532|11669|もとや|모토야|음식점|다니마치큐초메|谷町九丁目||||motoya
2|sushi|6472|11719|ほてい寿司 本店|호테이스시|스시|다니마치큐초메|谷町九丁目||||호테이스시혼텐 hoteisushihonten
3|curry|9144|10640|福島上等カレー||카레|기타하마|北浜|||d|후쿠시마조토카레 fukushimajoutoukare fukushimajotokare
0|cafe|8420|9510|ドット カフェ|돗토 카페|카페·간식|혼마치|本町|11:00-19:00|||.cafe dottokafe
4|cafe|9257|10109|ドトールコーヒーショップ|도토루|카페·간식|요도야바시|淀屋橋|||d|doutor doutor coffee shop 도토루코히숏푸 dotorukohishoppu
2|curry|6670|10848|CoCo壱番屋|코코이치방야|카레|닛폰바시|日本橋|||d|coco ichibanya coco ichibanya CoCo이치반야
3|curry|10851|12698|ラ・マンミーナ（La mammina）|라・만미나(La mammina)|이탈리안|교바시|京橋||||ra manmina lamammina
3|meat|9746|12979|ステーキ食堂 BECO|스테키식당 BECO|스테이크|교바시|京橋||||스테키쇼쿠도BECO sutekishokudoubeco sutekishokudobeco
3|izakaya|9672|12964|わらじや 京橋店||이자카야|교바시|京橋||||와라지야쿄바시텐 warajiyakyoubashiten warajiyakyobashiten
3|curry|9678|12954|レプレ|레푸레|이탈리안|교바시|京橋||||repure
3|curry|9735|12986|CHRONO||이탈리안|교바시|京橋
3|meat|9723|12992|焼肉福福 京橋店||야키니쿠|교바시|京橋||||야키니쿠후쿠후쿠쿄바시텐 yakinikufukufukukyoubashiten yakinikufukufukukyobashiten
4|curry|8788|8890|桜原精肉店||음식점|나카노시마|中之島||||oh!hara 사쿠라겐세이니쿠텐 sakuragenseinikuten
0|cafe|8122|9706|スターバックス|스타벅스|카페·간식|혼마치|本町|||d2|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
4|cafe|9105|9343|フツウニフルウツ|후츠우니후루우츠|카페·간식|히고바시|肥後橋||||후츠니후루츠 futsuunifuruutsu futsunifurutsu
0|curry|8752|9068|haD||음식점|나카노시마|中之島
4|curry|10889|11185|旅人シェフのタイ食堂 KHAO||일식·식당|덴마|天満||||타비비토셰후노타이쇼쿠도KHAO tabibitoshefunotaishokudoukhao tabibitoshefunotaishokudokhao
2|cafe|7402|11488|書肆喫茶 mori||카페·간식|마쓰야마치|松屋町||||쇼시킷사mori shoshikissamori
4|meat|11203|9626|quatre lapin||스테이크|나카쓰|中津
4|izakaya|10951|10716|ブリューパブ センターポイント|부류파부 센타포인토|이자카야|나카자키초|中崎町||||buryupabusentapointo
2|meat|6425|11909|モスバーガー|모스버거|버거|오사카우에혼마치|大阪上本町|||d|mos burger mos burger 모스바가 mosubaga
4|ramen|10875|9071|古潭|코탄|라멘|나카쓰|中津|||d|sutella kotan
4|cafe|10877|10867|おやこカフェ Babyleaf|오야코카페 Babyleaf|카페·간식|나카자키초|中崎町||||oyakokafebabyleaf
4|curry|10831|10890|MON CHARME||프렌치|나카자키초|中崎町||||몬
4|izakaya|10754|10850|やまもと屋 中崎町||이자카야|나카자키초|中崎町|12:00-22:00|||야마모토야나카사키마치 yamamotoyanakasakimachi
4|izakaya|10757|11059|炭火やきとり炎座||야키토리|덴마|天満||||스미비야키토리호노오자 sumibiyakitorihonooza sumibiyakitorihonoza
4|ramen|10758|11064|傾奇御麺 天神橋・本店||면 요리|덴마|天満|11:30-26:00|||키고멘텐진바시・혼텐 kigomentenjinbashi honten
4|izakaya|10768|10967|かどっこ|카돗코|이자카야|오기마치|扇町||||kadokko
4|izakaya|10764|10947|チキングリル専門店 GROVE||이자카야|나카자키초|中崎町||||치킨구리루센몬텐GROVE chikingurirusenmontengrove
4|ramen|11090|9504|丸中商店 MAZESOBA||소바|나카쓰|中津||||마루나카쇼텐MAZESOBA marunakashoutenmazesoba marunakashotenmazesoba
4|izakaya|10660|11102|テンマ スタンド コバチ|텐마 스탄도 코바치|이자카야|덴마|天満||||tenmasutandokobachi
4|curry|10684|11103|スエヒロ天五店||음식점|덴마|天満||||스에히로텐고텐 suehirotengoten
4|izakaya|10563|11104|千歳屋||이자카야|오기마치|扇町||||치토세야 chitoseya
4|asian|10454|11246|黒龍天神樓||중식|덴마|天満||||쿠로류텐진 kuroryuutenjin kuroryutenjin
4|asian|10392|11256|膳途洋々||중식|덴마|天満||||젠토요요우 zentoyouyou zentoyoyo
4|ramen|11113|9541|らいよはうす|라이요하우스|라멘|나카쓰|中津||||raiyohausu
4|izakaya|11104|9515|うずまき伸介||이자카야|나카쓰|中津||||우즈마키신스케 uzumakishinsuke
4|curry|11033|9401|板前割烹 市橋||일식·식당|나카쓰|中津||||이타마에캇포이치하시 itamaekappouichihashi itamaekappoichihashi
4|meat|11111|9947|板前焼肉 一笑 中津店|이타마에 야키니쿠 잇쇼|야키니쿠|나카쓰|中津||||itamae yakiniku issho 이타마에야키니쿠잇쇼나카츠텐 itamaeyakinikuisshounakatsuten itamaeyakinikuisshonakatsuten
4|izakaya|11114|9946|ラ・バルカッチャ|라・바루캇차|이자카야|나카쓰|中津||||ra barukatcha
3|curry|9909|11570|ハンバーグ専門店 ハッサク||음식점|오사카텐만구|大阪天満宮||||한바구센몬텐핫사쿠 hanbagusenmontenhassaku
3|izakaya|9869|11522|酒魚鶏家 ニカク||이자카야|오사카텐만구|大阪天満宮||||사케교니와토리카니카쿠 sakegyoniwatorikanikaku
3|izakaya|9870|11517|伊庵||이자카야|오사카텐만구|大阪天満宮||||이안 ian
4|meat|11162|9710|松心|마츠 신|야키니쿠|나카쓰|中津||||matsu shin
4|izakaya|11175|9703|おでん松原||이자카야|나카쓰|中津||||오덴마츠바라 odenmatsubara
3|okonomi|9345|11688|鉄板焼 丸虎フラワ－||오코노미·철판|덴마바시|天満橋||||텟판야키마루토라후라와- teppanyakimarutorafurawa
3|izakaya|9348|11688|立呑み 満天屋||이자카야|덴마바시|天満橋||||타츠노미만텐야 tatsunomimantenya
3|curry|9735|11676|Tantara西野||일식·식당|오사카텐만구|大阪天満宮||||Tantara니시노 tantaranishino
3|izakaya|9769|11640|saka saka||이자카야|오사카텐만구|大阪天満宮||||사카 사카
3|curry|9838|11566|洋食 心勇軒||양식|오사카텐만구|大阪天満宮||||요쇼쿠코코로이사무노키 youshokukokoroisamunoki yoshokukokoroisamunoki
3|curry|9845|11548|Curry&Dinnings garam||카레|오사카텐만구|大阪天満宮||||카레
3|curry|9859|11293|山口カリー||카레|오사카텐만구|大阪天満宮||||야마구치카리 yamaguchikari
3|ramen|9952|11377|めん処 福籠庵||면 요리|오사카텐만구|大阪天満宮||||멘쇼후쿠카고안 menshofukukagoan
3|izakaya|9869|11173|炭火焼鳥 権兵衛 南森町店||야키토리|미나미모리마치|南森町||||스미비야키토리곤베에미나미모리마치텐 sumibiyakitorigonbeeminamimorimachiten
4|ramen|10522|8195|ラーメン つけ麺 大吾郎商店||라멘|후쿠시마|福島||||라멘츠케멘다이고로쇼텐 ramentsukemendaigoroushouten ramentsukemendaigoroshoten
4|asian|9841|8673|大徘襠|다 파이 dang|중식|후쿠시마|福島||||da pai dang 다이마치 daimachi
4|okonomi|11194|10558|鉄板×日本酒 てっぺん||오코노미·철판|나카자키초|中崎町||||텟판카케루닛폰슈텟펜 teppankakerunipponshuteppen
2|cafe|6133|11602|CAFE CYANT||카페·간식|시텐노지마에|四天王寺前夕陽ヶ丘||||카페
4|cafe|10310|9840|タリーズコーヒー|탈리스|카페·간식|우메다|梅田|||d5|tullys tully's coffee 타리즈코히 tarizukohi
4|curry|11151|9752|おちば屋|오치바야|음식점|나카쓰|中津||||ochibaya
4|meat|11219|9710|焼肉中津 寿寿|주주|야키니쿠|나카쓰|中津||||juju 야키니쿠나카츠코토부키히사시 yakinikunakatsukotobukihisashi
4|meat|9751|8495|和牛焼肉 布上 2nd.||야키니쿠|후쿠시마|福島||||와규야키니쿠누노조2nd. wagyuuyakinikununojou2nd wagyuyakinikununojo2nd
4|asian|9292|8395|メゾン・チャイナ・ウメモト|메존・차이나・우메모토|중식|신후쿠시마|新福島||||mezon chaina umemoto
4|okonomi|10952|10447|IL Terra（イルテラ）|IL Terra(이루테라)|오코노미·철판|나카자키초|中崎町||||ilterra irutera
4|curry|9301|8427|Dal Brigante||이탈리안|신후쿠시마|新福島
4|curry|11034|9375|日本酒食堂SO-KEN||일식·식당|나카쓰|中津||||닛폰슈쇼쿠도SO-KEN nipponshushokudouso ken nipponshushokudoso ken
4|izakaya|11035|9378|炭焼モータープールSO-SIN||야키토리|나카쓰|中津||||스미야키모타푸루SO-SIN sumiyakimotapuruso sin
4|asian|10971|10487|アンバラマ|안바라마|아시안|나카자키초|中崎町||||ambalama anbarama
4|asian|9271|8429|551蓬莱 福島店||중식|신후쿠시마|新福島||||551호라이후쿠시마텐 551houraifukushimaten 551horaifukushimaten
4|curry|10753|11195|カニとサカナの場 カサバ （Casava）||음식점|덴마|天満||||카니토사카나노바카사바(Casava) kanitosakananobakasaba casava
0|curry|8476|10543|佐之家||일식·식당|사카이스지혼마치|堺筋本町||||사노이에 sanoie
4|curry|11087|9838|ミストラル|미스토라루|프렌치|나카쓰|中津||||misutoraru
4|curry|11069|9490|ちょい呑み食堂 tutini||일식·식당|나카쓰|中津||||초이노미쇼쿠도tutini choinomishokudoututini choinomishokudotutini
1|curry|6094|9568|Domino's||이탈리안|다이코쿠초|大国町||||도미노
5|meat|4847|11315|モスバーガー あべちか店|모스버거|버거|텐노지|天王寺||||mos burger mos burger 모스바가아베치카텐 mosubagaabechikaten
4|curry|11139|9398|池田||음식점|나카쓰|中津||||이케다 ikeda
4|asian|11140|9295|月と太陽||아시안|나카쓰|中津||||츠키토타이요우 tsukitotaiyou tsukitotaiyo
2|cafe|6274|10620|タリーズコーヒー|탈리스|카페·간식|난바|難波|||d3|tullys tully's coffee 타리즈코히 tarizukohi
3|cafe|8967|11649|珈琲館|코히칸|카페·간식|덴마바시|天満橋|||d|kohikan
5|ramen|5725|11794|やまがそば|야마가소바|면 요리|시텐노지마에|四天王寺前夕陽ヶ丘|||d|yamagasoba
4|izakaya|11116|9555|串かつ場ぁ 聖天堂||쿠시카츠|나카쓰|中津||||쿠시카츠조아키요시텐도우 kushikatsujowakiyoshitendou kushikatsujowakiyoshitendo
3|ramen|9073|10905|喜界島担々麺 香||면 요리|기타하마|北浜||||키카이지마々멘코우 kikaijima menkou kikaijima menko
4|curry|11084|9913|IRISH CURRY||카레|나카쓰|中津||||카레
0|curry|8593|10466|吉次||음식점|사카이스지혼마치|堺筋本町||||요시지 yoshiji
2|curry|6665|11790|バズる|바즈루|이탈리안|다니마치큐초메|谷町九丁目||||bazuru
4|curry|9795|10786|CoCo壱番屋|코코이치방야|카레|미나미모리마치|南森町|||d|coco ichibanya coco ichibanya CoCo이치반야
4|curry|9983|10731|ピザハット 梅田店|피자헛|이탈리안|미나미모리마치|南森町||||pizza hut pizza hut 피자핫토메다텐 pizahattoumedaten pizahattomedaten
3|curry|8996|11363|Bistro fil||음식점|덴마바시|天満橋
3|curry|8994|11413|Sunao食堂|Sunao식당|일식·식당|덴마바시|天満橋||||Sunao쇼쿠도우 sunaoshokudou sunaoshokudo
3|curry|8794|11148|ドミノ・ピザ|도미노피자|이탈리안|덴마바시|天満橋|||d|dominos domino's pizza domino piza
2|cafe|7417|11372|風味堂|후미도우|카페·간식|마쓰야마치|松屋町||||fumidou fuumidou
4|meat|10459|9576|マクドナルド|맥도날드|버거|우메다|梅田|||d|mcdonalds mcdonald's 마쿠도나루도 makudonarudo
2|cafe|6687|12668|珈琲亭吉田||카페·간식|오사카우에혼마치|大阪上本町||||코히테이요시다 kohiteiyoshida
2|curry|6577|12800|あほや|아호야|일식·식당|오사카우에혼마치|大阪上本町|||d|ahoya
1|cafe|6764|10125|ドトールコーヒーショップ 難波店|도토루|카페·간식|난바|なんば|07:30-22:30|||doutor doutor coffee shop 도토루코히숏푸난바텐 dotorukohishoppunanbaten
4|cafe|10444|9065|ドトールコーヒーショップ 梅田シティ店|도토루|카페·간식|오사카|大阪||||doutor doutor coffee shop 도토루코히숏푸메다시티텐 dotorukohishoppuumedashititen dotorukohishoppumedashititen
4|cafe|9668|9551|ドトールコーヒーショップ ドーチカ店|도토루|카페·간식|기타신치|北新地||||doutor doutor coffee shop 도토루코히숏푸도치카텐 dotorukohishoppudochikaten
0|cafe|7403|10105|Starbucks|스타벅스|카페·간식|신사이바시|心斎橋|||d|starbucks coffee starbucks
2|asian|6445|11926|大阪飯店||중식|오사카우에혼마치|大阪上本町||||오오사카한텐 oosakahanten osakahanten
2|cafe|6394|11772|FIELD COFFEE||카페·간식|오사카우에혼마치|大阪上本町||||커피
2|curry|6330|11803|亀の子||음식점|오사카우에혼마치|大阪上本町||||카메노코 kamenoko
2|sushi|6453|11869|くら寿司|쿠라스시|스시|오사카우에혼마치|大阪上本町|||d|kura sushi kura sushi
4|asian|11210|9732|焼餃子専門店 餃子のぱくぱく||교자|나카쓰|中津||||쇼교자센몬텐교자노파쿠파쿠 shougyouzasenmontengyouzanopakupaku shogyozasenmontengyozanopakupaku
3|curry|8709|11325|ほっともっと|홋토못토|일식·식당|덴마바시|天満橋|||d|hotto motto
3|meat|9025|11988|HONMIYAKE||버거|덴마바시|天満橋||||혼미야케
2|ramen|6421|11908|丸亀製麺|마루가메 제면|면 요리|오사카우에혼마치|大阪上本町|||d|marugame seimen marugame seimen 마루가메세이멘
2|curry|6385|11904|すき家|스키야|음식점|오사카우에혼마치|大阪上本町|||d|sukiya sukiya 스키카 sukika
4|sushi|9044|9530|鮨すばる|스시스바루|스시|히고바시|肥後橋||||sushisubaru
2|izakaya|7356|11484|Galitenwood||이자카야|마쓰야마치|松屋町
2|curry|6619|12965|はな天||음식점|다마쓰쿠리|玉造||||하나텐 hanaten
3|curry|7844|12517|アサカラグッドストア|아사카라굿도스토아|양식|다마쓰쿠리|玉造||||asakara good store asakaraguddosutoa
2|cafe|7367|11358|十五番||카페·간식|마쓰야마치|松屋町||||주고반 juugoban jugoban
4|curry|10913|8995|restaurant kiji||일식·식당|나카쓰|中津||||레스토랑 키지
0|curry|8526|9037|わをん|와온|음식점|아와자|阿波座||||waon
0|curry|8522|9039|串庵||음식점|아와자|阿波座||||쿠시안 kushian
3|cafe|9337|10886|いちりん|이치린|카페·간식|기타하마|北浜|||d|ichirin
4|curry|10407|8761|ごふぁん|고판|음식점|오사카|大阪||||5fun gofan
4|curry|9457|8845|スパイス32|스파이스32|카레|후쿠시마|福島||||spice32 supaisu32
4|curry|9475|8865|うらかみ|우라카미|음식점|후쿠시마|福島||||urakami
4|cafe|11022|9700|フジオ珈琲|후지오커피|카페·간식|나카쓰|中津|||d|fujio coffee 후지오코히 fujiokohi
4|sushi|10267|10027|くら寿司|쿠라스시|스시|히가시우메다|東梅田|||d|kura sushi kura sushi
4|curry|10240|10044|リンガーハット プレミアム|링거하트|일식·식당|히가시우메다|東梅田||||ringer hut ringer hut 린가핫토푸레미아무 ringahattopuremiamu
5|curry|5824|12700|シュレスタ|슈레스타|음식점|오사카우에혼마치|大阪上本町||||shuresuta
5|ramen|5782|12721|なか卯|나카우|우동|오사카우에혼마치|大阪上本町|||d2|nakau nakau
2|curry|6398|11912|甘辛や||음식점|오사카우에혼마치|大阪上本町||||아마카라야 amakaraya
4|curry|9506|8830|すきやきダイニングひろ|스키야키다이닌구히로|음식점|후쿠시마|福島||||sukiyakidaininguhiro
4|izakaya|9508|8835|ん|은|이자카야|후쿠시마|福島||||un
4|cafe|8948|8632|OIC CAFE||카페·간식|나카노시마|中之島||||카페
3|curry|10268|11598|CHEESE HOLIC BAR||음식점|덴마|天満||||바
2|izakaya|6242|12426|たわら|타와라|쿠시카츠|오사카우에혼마치|大阪上本町||||tawara
0|meat|7487|10550|モスバーガー|모스버거|버거|나가호리바시|長堀橋|08:00-21:00||d|mos burger mos burger 모스바가 mosubaga
4|cafe|10482|10083|スターバックス|스타벅스|카페·간식|우메다|大阪梅田|07:00-22:00||d7|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
4|cafe|11298|11111|ASSEMBLE||카페·간식|나카자키초|中崎町
5|cafe|5853|11771|アプリコット|아푸리콧토|카페·간식|시텐노지마에|四天王寺前夕陽ヶ丘||||apurikotto
4|izakaya|9407|8675|ポゴハウス|포고하우스|이자카야|신후쿠시마|新福島||||pogohaus pogohausu
0|cafe|7315|10121|タリーズコーヒー KAIYODO 大丸心斎橋店|탈리스|카페·간식|신사이바시|心斎橋||||tullys tully's coffee 타리즈코히KAIYODO다이마루신사이바시텐 tarizukohikaiyododaimarushinsaibashiten
4|cafe|11105|9285|自家焙煎珈琲人||카페·간식|나카쓰|中津||||지카아부이코히진 jikaabuikohijin
4|cafe|10672|10837|ねこ田さん家||카페·간식|나카자키초|中崎町||||네코타산카 nekotasanka
3|curry|9039|11102|LE PONT DE CIEL||프렌치|기타하마|北浜
4|ramen|11119|11116|天六うどん||우동|나카자키초|中崎町||||텐로쿠돈 tenrokuudon tenrokudon
4|curry|10599|9870|Taco Bell||음식점|우메다|大阪梅田||||taco bell
5|cafe|4567|11209|スターバックス|스타벅스|카페·간식|텐노지|天王寺|10:00-22:00||d2|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
5|meat|4415|11176|マクドナルド|맥도날드|버거|아베노|阿倍野|10:00-22:00||d|mcdonalds mcdonald's 마쿠도나루도 makudonarudo
5|cafe|4414|11157|ミスタードーナツ|미스터도넛|카페·간식|아베노|阿倍野|10:00-22:00||d|mister donut mister donut 미스타도나츠 misutadonatsu
5|ramen|4522|11186|丸亀製麺|마루가메 제면|면 요리|아베노|阿倍野|10:00-22:00||d|marugame seimen marugame seimen 마루가메세이멘
0|cafe|8743|9535|Peak Roast Coffee||카페·간식|히고바시|肥後橋|||d2|커피
0|curry|8734|10375|福梅||음식점|기타하마|北浜||||후쿠메 fukuume fukume
0|curry|8695|10592|カレー専門店B||카레|기타하마|北浜||||카레센몬텐B karesenmontenb
0|curry|8335|10466|かつや|카쯔야|음식점|사카이스지혼마치|堺筋本町||||katsuya 카츠야
0|curry|8474|10445|上等カレー||카레|사카이스지혼마치|堺筋本町|||d2|조토카레 joutoukare jotokare
4|cafe|10110|9866|スターバックス|스타벅스|카페·간식|히가시우메다|東梅田|||d|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
0|ramen|8053|8688|麺屋あわざ|멘야아와자|면 요리|아와자|阿波座||||menyaawaza
4|curry|9734|8861|an39||음식점|후쿠시마|福島
4|curry|9420|8725|すもぉーきー|스모오키|음식점|후쿠시마|福島||||sumooki sumoki
4|curry|9425|8724|CASSEROLE CLUB||음식점|후쿠시마|福島
4|curry|9426|8706|Hanaco+||음식점|신후쿠시마|新福島
4|curry|9422|8694|うのう|우노우|음식점|신후쿠시마|新福島||||unou uno
4|curry|9420|8690|こなつ|코나츠|음식점|신후쿠시마|新福島||||konatsu
4|curry|9436|8730|ダルバート|다루바토|음식점|후쿠시마|福島||||dalbhat darubato
4|curry|9434|8684|ラムストゥーリィは突然に||음식점|신후쿠시마|新福島||||라무스투리이하토츠젠니 ramusutouriihatotsuzenni ramusutoriihatotsuzenni
3|curry|8904|11289|とん太||음식점|덴마바시|天満橋|||d|톤후토 tonfuto
4|cafe|9455|8933|Mamezo&Cafe中之島店||카페·간식|후쿠시마|福島||||Mamezo&Cafe나카노시마텐 mamezo cafenakanoshimaten
4|curry|9429|8900|土山人||일식·식당|후쿠시마|福島||||츠치야마진 tsuchiyamajin
4|izakaya|9476|8847|イカ屋|이카야|이자카야|후쿠시마|福島||||ikaya
4|meat|9417|8789|焼肉獅子楼||야키니쿠|후쿠시마|福島||||야키니쿠시시로우 yakinikushishirou yakinikushishiro
4|cafe|9453|8961|good siphon coffee||카페·간식|후쿠시마|福島||||커피
4|curry|9573|8971|魚のすすめ||음식점|후쿠시마|福島||||사카나노스스메 sakananosusume
4|curry|9386|8958|ウォーターフロント堂島||일식·식당|후쿠시마|福島||||워타후론토도지마 wotafurontodoujima wotafurontodojima
4|curry|10502|11164|あいだ|아이다|음식점|덴마|天満||||aida
4|sushi|10488|11182|Deel||해산물|덴마|天満
1|cafe|6888|10162|星乃珈琲店|호시노 커피|카페·간식|난바|なんば|||d|hoshino coffee 호시노코히텐 hoshinokohiten
1|meat|6889|10162|びっくりドンキー|빗쿠리동키|버거|난바|なんば|||d|bikkuri donkey bikkuri donkey 빗쿠리돈키 bikkuridonki
2|cafe|6495|11665|Grand tour||카페·간식|다니마치큐초메|谷町九丁目
2|curry|6753|11934|紋次郎||음식점|오사카우에혼마치|大阪上本町||||몬지로우 monjirou monjiro
5|ramen|4000|9523|タマユラーメン|타마유라멘|라멘|신이마미야|新今宮||||tamayuramen
4|cafe|11009|9772|アサクラコーヒー|아사쿠라코히|카페·간식|나카쓰|中津||||asakurakohi
2|curry|6483|12313|浜||음식점|오사카우에혼마치|大阪上本町||||하마 hama
2|curry|6629|11627|Kitchen Bar Shiki||음식점|다니마치큐초메|谷町九丁目||||키친 바 시키
3|asian|8954|11775|餃子と唐揚げ ゆうじが行く||교자|덴마바시|天満橋||||교자토토아게유지가이쿠 gyouzatotouageyuujigaiku gyozatotoageyujigaiku
4|sushi|9373|8690|イカれた鮨屋|이카레타스시야|스시|신후쿠시마|新福島||||ikaretasushiya
4|sushi|9375|8687|鮨永吉||스시|신후쿠시마|新福島||||스시에이키치 sushieikichi
4|cafe|10671|9839|サンマルクカフェ|산마르크 카페|카페·간식|우메다|大阪梅田|||d2|saint marc saint marc cafe 산마루쿠카페 sanmarukukafe
4|cafe|10493|9856|カフェ・ド・クリエ|카페・도・쿠리에|카페·간식|우메다|大阪梅田|||d|cafe de crie kafe do kurie
2|asian|6431|12075|tonton||한식|오사카우에혼마치|大阪上本町|||d|톤톤
3|cafe|9101|10919|Brooklyn Roasting Company Kitahama||카페·간식|기타하마|北浜||||키타하마
0|meat|6996|7829|マクドナルド|맥도날드|버거|시오미바시|汐見橋|||d2|mcdonalds mcdonald's 마쿠도나루도 makudonarudo
0|cafe|7032|7847|スターバックス|스타벅스|카페·간식|시오미바시|汐見橋|||d|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
3|curry|8918|11151|DAN||음식점|기타하마|北浜||||단
3|curry|8885|11150|インディ|인디|카레|기타하마|北浜|||d|indi
3|curry|8904|11148|カトゥール|카투루|카레|기타하마|北浜||||katouru katoru
3|curry|8903|11150|つるまる饂飩||음식점|기타하마|北浜|||d|츠루마루돈 tsurumaruudon tsurumarudon
3|asian|8811|11148|林泉||중식|덴마바시|天満橋||||린센 rinsen
3|izakaya|8773|11146|まいこ|마이코|이자카야|덴마바시|天満橋|||d|maiko
3|curry|8725|11146|ABC||음식점|덴마바시|天満橋
4|izakaya|9033|9525|ろじ|로지|이자카야|히고바시|肥後橋||||roji
2|cafe|6419|11865|カフェテラス ロイ|카페테라스 로이|카페·간식|오사카우에혼마치|大阪上本町||||kafeterasuroi
3|sushi|9582|11698|栄||스시|오사카텐만구|大阪天満宮||||사카에 sakae
3|izakaya|9569|11757|蒼い月1969||이자카야|오사카텐만구|大阪天満宮||||아오이츠키1969 aoitsuki1969
2|curry|6587|11788|道頓堀みつる|도톤보리미츠루|음식점|다니마치큐초메|谷町九丁目|||d|doutonborimitsuru dotonborimitsuru
2|curry|7396|11845|らきせぶ|라키세부|음식점|다니마치로쿠초메|谷町六丁目||||rakisebu
3|cafe|9011|11804|シアトルズベストコーヒー SBC天満橋OMM店|시아토루즈베스토코히|카페·간식|덴마바시|天満橋||||seattle's best coffee 시아토루즈베스토코히SBC텐마바시OMM텐 shiatoruzubesutokohisbctenmabashiommten
3|cafe|9009|11793|サンマルクカフェ|산마르크 카페|카페·간식|덴마바시|天満橋|||d|saint marc saint marc cafe 산마루쿠카페 sanmarukukafe
3|asian|9028|11844|餃子の王将|교자노오쇼|교자|덴마바시|天満橋|||d|gyoza no ohsho osho 오쇼 gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
0|meat|7560|9673|マクドナルド|맥도날드|버거|요쓰바시|四ツ橋|||d|mcdonalds mcdonald's 마쿠도나루도 makudonarudo
3|izakaya|9005|11555|しみず|시미즈|이자카야|덴마바시|天満橋|||d|shimizu
4|ramen|10494|11147|三田製麺所||면 요리|오기마치|扇町|11:00-22:30|||미타세이멘쇼 mitaseimensho
2|ramen|6445|12163|麺処ふな井||면 요리|오사카우에혼마치|大阪上本町||||멘쇼후나이 menshofunai
4|meat|9541|8599|いきなり！ステーキ|이키나리!스테키|스테이크|신후쿠시마|新福島||||ikinari steak ikinari suteki
3|curry|7737|12074|本家かまどや 上町店|혼케카마도야|일식·식당|다니마치로쿠초메|谷町六丁目||||honke kamadoya 혼케카마도야우에마치텐 honkekamadoyauemachiten
2|izakaya|7409|11802|釜戸ダイニング縁||이자카야|다니마치로쿠초메|谷町六丁目||||카마도다이닌구엔 kamadodaininguen
2|curry|7405|11802|ル・カネトン|루・카네톤|프렌치|다니마치로쿠초메|谷町六丁目||||ru kaneton
2|izakaya|6476|11668|やす|야스|이자카야|다니마치큐초메|谷町九丁目||||yasu
2|curry|6429|11780|牛と野菜 そうや||일식·식당|오사카우에혼마치|大阪上本町||||우시토야사이소야 ushitoyasaisouya ushitoyasaisoya
2|cafe|6618|12807|ガニメデ|가니메데|카페·간식|오사카우에혼마치|大阪上本町||||ganimede
2|cafe|6787|12926|ポケット|포켓토|카페·간식|다마쓰쿠리|玉造||||poketto
2|cafe|7348|11759|café 婆沙羅 うさぎ堂||카페·간식|다니마치로쿠초메|谷町六丁目||||café바바사라우사기도우 caf babasarausagidou caf babasarausagido
3|ramen|8767|10915|ラー麺マン||면 요리|기타하마|北浜||||라멘만 ramenman
3|izakaya|8966|11838|おくまん|오쿠만|이자카야|덴마바시|天満橋|||d|okuman
3|izakaya|8959|11818|ぼん繁||이자카야|덴마바시|天満橋||||본시게루 bonshigeru
3|izakaya|9000|11361|酒蔵 多氣||이자카야|덴마바시|天満橋||||사카구라타 sakagurata
3|meat|8989|11414|焼肉 けむたい家||야키니쿠|덴마바시|天満橋||||야키니쿠케무타이이에 yakinikukemutaiie
3|okonomi|8958|10553|みふ|미후|오코노미·철판|기타하마|北浜||||mifu
3|cafe|8985|10483|ピノキオ|피노키오|카페·간식|기타하마|北浜|||d|pinokio
3|ramen|8933|10900|煮干し中華そば 高麗乃 飛翔||라멘|기타하마|北浜||||니호시추카소바코레이노히쇼우 nihoshichuukasobakoureinohishou nihoshichukasobakoreinohisho
3|izakaya|8930|10907|アチャコ|아차코|이자카야|기타하마|北浜||||achako
3|curry|8953|10596|ビタミンパラダイス|비타민파라다이스|음식점|기타하마|北浜||||bitaminparadaisu
3|izakaya|8957|10597|かわはち屋|카와하치야|이자카야|기타하마|北浜||||kawahachiya
4|cafe|8983|10123|CAFE LEXCEL||카페·간식|요도야바시|淀屋橋||||카페
0|curry|8928|10386|L'orma attiva||이탈리안|기타하마|北浜
3|ramen|8921|10472|土山人 北浜||면 요리|기타하마|北浜||||츠치야마진키타하마 tsuchiyamajinkitahama
2|cafe|6553|12939|KANARIYA||카페·간식|오사카우에혼마치|大阪上本町|11:00-21:00|||카나리야
4|izakaya|10766|10992|スミス|스미스|이자카야|오기마치|扇町||||yakitori sumisu
2|cafe|7315|11335|上海ロンタン||카페·간식|마쓰야마치|松屋町||||샨하이론탄 shanhairontan
2|cafe|7214|11332|ロダン|로단|카페·간식|마쓰야마치|松屋町||||rodan
0|curry|7106|7962|chamois||음식점|시오미바시|汐見橋
0|cafe|7330|8344|hinata coffee||카페·간식|니시나가호리|西長堀||||히나타 커피
4|izakaya|10753|10856|ぽっと|폿토|이자카야|나카자키초|中崎町||||potto
4|meat|10754|10865|おきなわステーキ酒場さぎり|오키나와스테키사카바사기리|스테이크|나카자키초|中崎町||||okinawasutekisakabasagiri
4|izakaya|10753|10844|花門||이자카야|나카자키초|中崎町||||하나몬 hanamon
4|curry|10751|10837|NEW Rajasthan||음식점|나카자키초|中崎町
4|asian|10744|10848|馬六甲||아시안|나카자키초|中崎町||||우마로쿠카부토 umarokukabuto
4|cafe|10744|10874|HOLY LAND||카페·간식|나카자키초|中崎町
4|izakaya|10755|10870|波里||이자카야|나카자키초|中崎町||||나미사토 namisato
4|izakaya|10755|10874|そうそう|소소우|이자카야|나카자키초|中崎町||||sousou soso
4|izakaya|10756|10880|あまの家||이자카야|나카자키초|中崎町||||아마노이에 amanoie
4|curry|10757|10885|定園||일식·식당|나카자키초|中崎町||||조엔 jouen joen
4|ramen|10748|10887|宮田麺児 天五中崎通り店||면 요리|나카자키초|中崎町||||미야타멘지텐고나카자키도오리텐 miyatamenjitengonakazakidooriten miyatamenjitengonakazakidoriten
4|izakaya|10747|10880|悌梧家||이자카야|나카자키초|中崎町
4|ramen|10748|10884|長崎五島うどんの店 510||우동|나카자키초|中崎町||||나가사키고시마우돈노미세510 nagasakigoshimaudonnomise510
0|curry|7298|8329|SHIM'S||음식점|니시나가호리|西長堀
0|curry|7481|8396|this one||음식점|니시나가호리|西長堀||||오네
0|curry|7299|8354|成金屋食堂||일식·식당|니시나가호리|西長堀||||나리킨야쇼쿠도우 narikinyashokudou narikinyashokudo
4|cafe|10500|9430|スターバックス グランフロント大阪北館1階店|스타벅스|카페·간식|오사카|大阪||||starbucks coffee starbucks 스타밧쿠스구란후론토오오사카키타칸1카이텐 sutabakkusuguranfurontooosakakitakan1kaiten sutabakkusuguranfurontoosakakitakan1kaiten
4|curry|9455|8563|kenny.row.||음식점|신후쿠시마|新福島
2|curry|6496|12992|ラ グリュ|라 구류|음식점|오사카우에혼마치|大阪上本町||||raguryu
4|asian|11157|9302|多忙飯店||중식|나카쓰|中津||||타보한텐 tabouhanten tabohanten
4|curry|10758|11161|オムちゃん食堂|오무찬식당|일식·식당|덴마|天満||||오무찬쇼쿠도우 omuchanshokudou omuchanshokudo
4|cafe|10759|11165|Garden Cafe||카페·간식|덴마|天満||||카페
4|sushi|10760|11170|奴寿司||스시|덴마|天満|||d2|야츠스시 yatsusushi
4|curry|10768|11137|厳島||일식·식당|덴마|天満|||d2|이츠쿠시마 itsukushima
4|sushi|10997|11133|街のみなと 大起水産||스시|덴마|天満||||마치노미나토다이키스이산 machinominatodaikisuisan
4|cafe|11027|11111|珈琲倶楽部 かるがも||카페·간식|나카자키초|中崎町||||코히쿠라부카루가모 kohikurabukarugamo
4|cafe|10779|11123|アングル|안구루|카페·간식|덴마|天満||||anguru
4|ramen|10845|11122|石田一龍||라멘|덴마|天満||||이시다이치류우 ishidaichiryuu ishidaichiryu
4|cafe|10508|11153|喫茶オリオン|킷사오리온|카페·간식|덴마|天満||||kissaorion
4|ramen|10501|11130|おらが蕎麦||소바|오기마치|扇町||||오라가소바 oragasoba
4|ramen|10508|11147|光来家|코라이야|라멘|덴마|天満||||코라이카 kouraika koraika
4|meat|10512|11147|大阪トンテキ|오사카톤테키|스테이크|덴마|天満|||d|오오사카톤테키 oosakatonteki osakatonteki
4|curry|10530|11122|じゃんぼ総本店||음식점|오기마치|扇町|||d|잔보소혼텐 janbosouhonten janbosohonten
4|izakaya|10629|11184|あずき色のマーカス||이자카야|덴마|天満||||아즈키쇼쿠노마카스 azukishokunomakasu
4|meat|10621|11170|天満食肉センター||야키니쿠|덴마|天満||||텐마쇼쿠니쿠센타 tenmashokunikusenta
4|izakaya|10621|11161|サカラバ|사카라바|이자카야|덴마|天満||||sakaraba
4|asian|10614|11182|第二アイヤー本店||중식|덴마|天満||||다이니아이야혼텐 dainiaiyahonten
4|izakaya|10612|11170|肴や||이자카야|덴마|天満||||사카나야 sakanaya
4|izakaya|10579|11183|但馬屋||이자카야|덴마|天満||||타다시우마야 tadashiumaya
4|izakaya|10568|11184|一軒め酒場||이자카야|덴마|天満|||d|이치켄메사카바 ichikenmesakaba
4|curry|10736|11126|鶏玉||음식점|덴마|天満||||니와토리다마 niwatoridama
4|sushi|10739|11136|スシロー|스시로|스시|덴마|天満|||d|sushiro sushiro
4|izakaya|10301|11158|串カツ七福神||쿠시카츠|오기마치|扇町||||쿠시카츠시치후쿠진 kushikatsushichifukujin
4|ramen|10331|11134|つくもうどん|츠쿠모돈|우동|오기마치|扇町||||tsukumoudon tsukumodon
4|asian|10343|11154|東海園||중식|오기마치|扇町||||토카이엔 toukaien tokaien
4|izakaya|10362|11136|煮穴子と白ぎも||이자카야|오기마치|扇町||||니아나고토시로기모 nianagotoshirogimo
4|izakaya|10356|11138|松崎屋||이자카야|오기마치|扇町|||d|마츠자키야 matsuzakiya
4|curry|10373|11154|風月||음식점|오기마치|扇町|||d|후게츠 fuugetsu fugetsu
4|izakaya|10381|11135|勝男||이자카야|오기마치|扇町|||d|카츠오 katsuo
4|ramen|10392|11154|くそオヤジ最後のひとふり 天満店||라멘|오기마치|扇町||||쿠소오야지사이고노히토후리텐만텐 kusooyajisaigonohitofuritenmanten kusoyajisaigonohitofuritenmanten
4|sushi|10397|11155|すし半 天神橋店||스시|오기마치|扇町||||스시한텐진바시텐 sushihantenjinbashiten
4|curry|10444|11134|天四食堂||일식·식당|오기마치|扇町||||텐욘쇼쿠도우 tenyonshokudou tenyonshokudo
4|izakaya|10445|11151|丸万酒蔵||이자카야|오기마치|扇町||||마루만사카구라 marumansakagura
3|izakaya|10038|11144|鳥貴族|토리키조쿠|야키토리|미나미모리마치|南森町|||d|torikizoku torikizoku torikizoku
4|curry|10117|11147|市||일식·식당|오기마치|扇町||||shi
4|asian|10204|11158|歩らり||중식|오기마치|扇町||||후라리 furari
4|cafe|10216|11159|横浜珈琲 天神橋3丁目店||카페·간식|오기마치|扇町||||요코하마코히텐진바시3초메텐 yokohamakohitenjinbashi3choumeten yokohamakohitenjinbashi3chometen
4|ramen|10224|11178|兎||라멘|오기마치|扇町||||우사기 usagi
4|izakaya|10241|11159|結び。||이자카야|오기마치|扇町||||무스비。 musubi
3|curry|9981|11154|豚小家 天神橋店|부타고야|음식점|미나미모리마치|南森町||||부타오이에텐진바시텐 butaoietenjinbashiten
3|cafe|9909|11155|喫茶グリル ピノキオ 天三店|킷사구리루 피노키오|카페·간식|미나미모리마치|南森町||||킷사구리루피노키오텐산텐 kissagurirupinokiotensanten
3|curry|9925|11171|中も津屋 天神橋店||일식·식당|미나미모리마치|南森町||||나카모츠야텐진바시텐 nakamotsuyatenjinbashiten
3|curry|9931|11182|サルディーナ|사루디나|이탈리안|미나미모리마치|南森町||||sarudina
3|izakaya|9706|11165|龍ノ蔵||이자카야|미나미모리마치|南森町||||류노조우 ryuunozou ryunozo
3|curry|9529|11190|ポルポ|포루포|이탈리안|오사카텐만구|大阪天満宮||||porupo
3|cafe|9459|11200|楽園食堂パラカフェ||카페·간식|오사카텐만구|大阪天満宮||||라쿠엔쇼쿠도파라카페 rakuenshokudouparakafe rakuenshokudoparakafe
3|curry|9439|11176|フレンチ食堂パ|후렌치식당파|프렌치|오사카텐만구|大阪天満宮||||후렌치쇼쿠도파 furenchishokudoupa furenchishokudopa
3|izakaya|9526|11191|稲田屋||이자카야|오사카텐만구|大阪天満宮||||이나다야 inadaya
3|izakaya|9533|11190|ぶらんにゅう亭||이자카야|오사카텐만구|大阪天満宮||||부란뉴테이 burannyuutei burannyutei
3|izakaya|9542|11173|コロッケのころっ家 天神橋店||쿠시카츠|오사카텐만구|大阪天満宮||||코롯케노코롯이에텐진바시텐 korokkenokoroiietenjinbashiten
3|izakaya|9620|11186|炭火串焼らいず 南森町店||이자카야|오사카텐만구|大阪天満宮||||스미비쿠시야키라이즈미나미모리마치텐 sumibikushiyakiraizuminamimorimachiten
3|ramen|9627|11169|天鳳||라멘|오사카텐만구|大阪天満宮||||텐오오토리 tenootori tenotori
3|izakaya|9635|11170|まだらや|마다라야|이자카야|미나미모리마치|南森町||||madaraya
3|curry|9652|11169|結び屋||음식점|미나미모리마치|南森町||||무스비야 musubiya
3|izakaya|9671|11165|南森酒場 三六五||이자카야|미나미모리마치|南森町||||미나미모리사카바산로쿠고 minamimorisakabasanrokugo
0|cafe|8365|10781|珈琲館|코히칸|카페·간식|사카이스지혼마치|堺筋本町|||d|kohikan
4|curry|11048|9473|COVOJEAN||음식점|나카쓰|中津
4|ramen|11149|9304|ススス|스스스|라멘|나카쓰|中津||||sususu
4|curry|10204|10303|CoCo壱番屋|코코이치방야|카레|히가시우메다|東梅田|||d|coco ichibanya coco ichibanya CoCo이치반야
2|curry|6137|11773|raffinato||음식점|시텐노지마에|四天王寺前夕陽ヶ丘
1|meat|6788|10009|焼肉ライク|야키니쿠라이쿠|야키니쿠|난바|なんば|||d2|yakiniku like yakinikuraiku
4|asian|9656|8881|龍徳翅||중식|후쿠시마|福島||||류토쿠 ryuutoku ryutoku
4|asian|10988|10369|らくらく亭||중식|나카자키초|中崎町||||라쿠라쿠친 rakurakuchin
4|cafe|10867|10942|C.cafe||카페·간식|나카자키초|中崎町||||카페
4|curry|10874|10795|とり軍||음식점|나카자키초|中崎町|17:00-23:00|||토리군 torigun
4|curry|11025|10582|ふじわっか|후지왓카|일식·식당|나카자키초|中崎町||||fujiwakka
4|izakaya|10642|10958|いつみ|이츠미|이자카야|오기마치|扇町||||itsumi
4|cafe|10693|10955|Cat Space||카페·간식|오기마치|扇町
4|curry|10716|10956|WHY BOWL||음식점|오기마치|扇町
4|curry|10730|10955|TAB||음식점|오기마치|扇町
4|asian|10737|10956|センムル|센무루|한식|오기마치|扇町||||senmuru
4|izakaya|10756|10957|スタンド しょう|스탄도 쇼우|이자카야|오기마치|扇町||||sutandoshou sutandosho
4|cafe|10769|10987|Tea House 茶摩||카페·간식|오기마치|扇町||||TeaHouse차마 teahousechama teahosechama
4|ramen|10767|10987|こまいち|코마이치|면 요리|오기마치|扇町||||komaichi
4|curry|10768|11018|もんじゃ屋|몬자야|음식점|오기마치|扇町|||d|monjaya
4|sushi|10768|11033|奴寿司 中崎店||스시|덴마|天満||||야츠스시나카사키텐 yatsusushinakasakiten
4|izakaya|10768|11039|めん坊||이자카야|덴마|天満||||멘보우 menbou menbo
4|ramen|10795|11066|時屋レスポワール||라멘|덴마|天満||||토키야레스포와루 tokiyaresupowaru
4|asian|10802|11063|餃子の勝 天満店||교자|덴마|天満||||교자노카치텐만텐 gyouzanokachitenmanten gyozanokachitenmanten
4|asian|10746|10759|東紅園||중식|나카자키초|中崎町||||히가시베니엔 higashibenien
4|curry|10745|10780|Asso da yamaguchi||이탈리안|나카자키초|中崎町||||앗소 야마구치
4|curry|10748|10797|竹乃膳||음식점|나카자키초|中崎町||||타케젠 takezen
4|meat|10736|10801|焼肉 万福||야키니쿠|나카자키초|中崎町||||야키니쿠반푸쿠 yakinikubanpuku
3|izakaya|10928|12454|ぷくぷく|푸쿠푸쿠|이자카야|덴마|天満||||pukupuku
3|izakaya|10822|12599|七輪焼鳥 一鳥 都島店||야키토리|교바시|京橋||||나나린야키토리이치토리미야코지마텐 nanarinyakitoriichitorimiyakojimaten
3|curry|10714|12634|六星||일식·식당|교바시|京橋||||로쿠호시 rokuhoshi
3|curry|10209|12822|お出汁とスパイス 元祖エレクトロニカレー||카레|교바시|京橋||||오다시토스파이스간소에레쿠토로니카레 odashitosupaisugansoerekutoronikare
4|izakaya|10756|11030|兆か繁||이자카야|덴마|天満||||초카시게루 choukashigeru chokashigeru
4|asian|10808|10964|春陽||중식|나카자키초|中崎町||||슌요우 shunyou shunyo
4|curry|10782|10952|ベジタブルキッチン オニオン|베지타부루킷친 오니온|음식점|나카자키초|中崎町||||bejitaburukitchinonion
4|izakaya|10554|11128|磯丸水産|이소마루 수산|이자카야|덴마|天満||||isomaru 이소마루스이산 isomarusuisan
4|izakaya|10562|11124|戸田||이자카야|덴마|天満||||토다 toda
4|izakaya|10566|11115|だるま焼売||이자카야|덴마|天満||||다루마슈마이 darumashuumai darumashumai
3|sushi|10516|12348|穴場 桜ノ宮店||스시|덴마|天満||||아나바사쿠라노미야텐 anabasakuranomiyaten
3|meat|10516|12336|玄風館 桜||야키니쿠|덴마|天満||||겐후칸사쿠라 genfuukansakura genfukansakura
3|izakaya|10526|12293|焼き鳥 長一 桜ノ宮店||야키토리|덴마|天満||||야키토리초이치사쿠라노미야텐 yakitorichouichisakuranomiyaten yakitorichoichisakuranomiyaten
3|ramen|10663|12610|ら～めん はまやま|라~멘 하마야마|라멘|교바시|京橋||||ra menhamayama
3|ramen|10705|12630|ニク×ト×ソバ|니쿠×토×소바|라멘|교바시|京橋||||니쿠카케루토카케루소바 nikukakerutokakerusoba
3|izakaya|10721|12658|直行||이자카야|교바시|京橋||||촛코우 chokkou chokko
3|meat|10747|12660|ファイヤープレート|파이야푸레토|야키니쿠|교바시|京橋||||faiyapureto
3|okonomi|10840|12569|和菜鉄板 cocoro 心||오코노미·철판|덴마|天満||||카즈사이텟판cocoro코코로 kazusaiteppancocorokokoro
3|curry|10724|12598|ヒマラヤ|히마라야|카레|교바시|京橋||||himaraya
3|asian|10708|12547|AMARA BALI||아시안|교바시|京橋||||아마라
3|asian|10583|12322|花甜茶房|호와텐사보우|중식|덴마|天満||||하나사보우 hanasabou hanasabo
3|cafe|10475|12212|バインミーウィン|바인미윈|카페·간식|덴마|天満||||bainmiwin
3|curry|10231|12653|かどや食堂|카도야식당|일식·식당|교바시|京橋||||카도야쇼쿠도우 kadoyashokudou kadoyashokudo
3|izakaya|10171|12650|居酒屋 クエ|이자카야 쿠에|이자카야|교바시|京橋||||izakayakue
3|ramen|10150|12611|麺屋 もりき都島||면 요리|교바시|京橋||||멘야모리키미야코지마 menyamorikimiyakojima
3|meat|10151|12685|カウハウス|카우하우스|야키니쿠|교바시|京橋||||kauhausu
3|cafe|10414|12150|たんぽぽ|탄포포|카페·간식|덴마|天満||||tanpopo
3|asian|9764|12573|百里香||중식|오사카조키타즈메|大阪城北詰||||햐쿠리카 hyakurika
3|izakaya|10977|12290|倉かず||이자카야|덴마|天満||||쿠라카즈 kurakazu
4|cafe|10271|11171|はらドーナッツ|하라도낫츠|카페·간식|오기마치|扇町||||haradonattsu
4|meat|9590|9591|マクドナルド 梅田堂島店|맥도날드|버거|와타나베바시|渡辺橋|06:30-22:30|||mcdonalds mcdonald's 마쿠도나루도메다도지마텐 makudonarudoumedadoujimaten makudonarudomedadojimaten
3|cafe|10750|12661|REJU||카페·간식|교바시|京橋||||레주
3|izakaya|10870|12591|みんなのやきとり 都島店|민나노야키토리|야키토리|교바시|京橋||||민나노야키토리미야코지마텐 minnanoyakitorimiyakojimaten
3|sushi|9458|11344|鮓直|스시나오|스시|오사카텐만구|大阪天満宮||||스시타다시 sushitadashi
3|asian|9569|11673|中華料理 會元楼||중식|오사카텐만구|大阪天満宮||||추카료리모토로우 chuukaryourimotorou chukaryorimotoro
3|cafe|9607|11659|Cha Cha Mountain||카페·간식|오사카텐만구|大阪天満宮||||차 차 몬타인
4|asian|11247|11208|美味屋|미미야|중식|나카자키초|中崎町||||비미야 bimiya
4|izakaya|11243|11193|立ち呑み居酒屋 彩花菜|사카나|이자카야|나카자키초|中崎町||||타치노미이자카야아야카사이 tachinomiizakayaayakasai
4|izakaya|11236|11184|オラ！の居酒屋|오라!노이자카야|이자카야|나카자키초|中崎町||||ora noizakaya
0|cafe|8708|9565|neji||카페·간식|혼마치|本町||||네지
0|izakaya|8721|9547|おじさんと日本酒||이자카야|히고바시|肥後橋||||오지산토닛폰슈 ojisantonipponshu
2|asian|6535|11859|天山閣||중식|오사카우에혼마치|大阪上本町||||아마야마 amayama
2|meat|6526|11947|食道園||야키니쿠|오사카우에혼마치|大阪上本町|||d|쇼쿠도엔 shokudouen shokudoen
3|curry|10673|12609|Da ENO||음식점|교바시|京橋||||에노
3|curry|10700|12603|和菜 むすび||일식·식당|교바시|京橋||||카즈사이무스비 kazusaimusubi
4|cafe|10961|10446|ブラックカットメープルカフェ|부랏쿠캇토메푸루카페|카페·간식|나카자키초|中崎町||||black cat maple cafe burakkukattomepurukafe
4|sushi|11107|9947|菱や||해산물|나카쓰|中津||||히시야 hishiya
2|sushi|6560|11875|うの花||스시|오사카우에혼마치|大阪上本町||||우노하나 unohana
3|izakaya|10847|12567|炭焼 博多どんたく 都島店||이자카야|덴마|天満||||스미야키하카타돈타쿠미야코지마텐 sumiyakihakatadontakumiyakojimaten
3|cafe|10871|12341|みきや|미키야|카페·간식|덴마|天満||||mikiya
3|curry|10857|12247|ドミノ・ピザ 都島本通り店|도미노피자|이탈리안|덴마|天満||||dominos domino's pizza domino piza 도미노・피자미야코지마혼도오리텐 domino pizamiyakojimahondooriten domino pizamiyakojimahondoriten
4|izakaya|9949|10060|鳥貴族|토리키조쿠|야키토리|히가시우메다|東梅田|||d4|torikizoku torikizoku
4|curry|9951|10078|吉野家|요시노야|음식점|히가시우메다|東梅田|||d2|yoshinoya yoshinoya
2|izakaya|6451|12136|やきとり こけこっこ|야키토리 코케콧코|야키토리|오사카우에혼마치|大阪上本町||||yakitorikokekokko
2|cafe|6451|12146|Billie Jean||카페·간식|오사카우에혼마치|大阪上本町
2|curry|7355|11628|らんらんルー|란란루|카레|다니마치로쿠초메|谷町六丁目||||ranranru
0|curry|8497|9558|NOOM||음식점|혼마치|本町
4|ramen|11183|10120|迦羅求羅|카라구라|면 요리|나카쓰|中津||||karagura 라모토무라 ramotomura
4|izakaya|11173|10137|中星亭||이자카야|나카쓰|中津||||추호시테이 chuuhoshitei chuhoshitei
4|izakaya|11180|10136|La Concha||이자카야|나카쓰|中津
4|izakaya|10521|11219|山小屋||이자카야|덴마|天満||||야마고야 yamagoya
3|asian|10836|12571|中華菜房 瓢ノ木||중식|교바시|京橋||||나카카나보히사고노키 nakakanabouhisagonoki nakakanabohisagonoki
3|meat|10832|12572|和牛焼肉 一歩||야키니쿠|교바시|京橋||||와규야키니쿠이치호 wagyuuyakinikuichiho wagyuyakinikuichiho
3|curry|10815|12523|エンキドウ|엔키도우|카레|덴마|天満||||enkidou enkido
3|asian|10508|12639|台灣味料理 福゜||중식|교바시|京橋||||타이미료리후쿠゚ taimiryourifuku taimiryorifuku
3|izakaya|10562|12431|はす-HASU-|하스-HASU-|이자카야|교바시|京橋||||hasu hasu
4|curry|11031|9955|That's Pizza||이탈리안|나카쓰|中津||||피자
4|ramen|10395|8546|大淀信州そば||소바|후쿠시마|福島|||d|오오요도신슈소바 ooyodoshinshuusoba oyodoshinshusoba
0|cafe|8326|9170|Maison Sel||카페·간식|아와자|阿波座||||마이손
2|curry|6700|12272|うばら|우바라|일식·식당|오사카우에혼마치|大阪上本町||||ubara
2|asian|6693|12272|菜都||중식|오사카우에혼마치|大阪上本町||||사이토 saito
2|cafe|6684|12272|カモン|카몬|카페·간식|오사카우에혼마치|大阪上本町||||comeon kamon
3|cafe|8409|11056|タリーズコーヒー シティプラザ大阪店|탈리스|카페·간식|사카이스지혼마치|堺筋本町|08:00-21:00|||tullys tully's coffee tarizu kohi 타리즈코히시티푸라자오오사카텐 tarizukohishitipurazaoosakaten tarizukohishitipurazaosakaten
2|cafe|7377|11521|たまごのたまこ|타마고노타마코|카페·간식|다니마치로쿠초메|谷町六丁目||||tamagonotamako
4|asian|9817|9524|敦煌||중식|니시우메다|西梅田||||톤코우 tonkou tonko
3|ramen|10857|12628|天八うどん どんでん||우동|교바시|京橋||||텐하치우돈돈덴 tenhachiudondonden
3|izakaya|10713|12644|醇||이자카야|교바시|京橋||||아츠시 atsushi
3|izakaya|10714|12638|ひさと|히사토|이자카야|교바시|京橋||||hisato
3|cafe|10812|12694|CAFE REST ABC||카페·간식|교바시|京橋||||카페
3|curry|10820|12679|パンク食堂|판쿠식당|일식·식당|교바시|京橋||||판쿠쇼쿠도우 pankushokudou pankushokudo
3|cafe|10772|12664|Bakery&CafeGallery HARU||카페·간식|교바시|京橋||||하루
3|curry|10716|12668|campe-chano||양식|교바시|京橋||||차노
3|okonomi|10880|12618|鉄板居酒屋 こてこて 都島店||오코노미·철판|교바시|京橋||||텟판이자카야코테코테미야코지마텐 teppanizakayakotekotemiyakojimaten
3|curry|10880|12613|Quanta||음식점|교바시|京橋
4|ramen|11094|9509|花舎||라멘|나카쓰|中津||||하나샤 hanasha
3|izakaya|10375|12121|漁り火|이사리비|이자카야|덴마|天満||||isaribi
3|okonomi|10375|12080|たこ焼き め組||타코야키|덴마|天満||||타코야키메구미 takoyakimegumi
3|izakaya|10376|12081|居酒屋 め組||이자카야|덴마|天満||||이자카야메구미 izakayamegumi
3|curry|10375|12065|富久佳||일식·식당|덴마|天満||||토미히사케이 tomihisakei
4|asian|9865|9893|麟家厨房|린카 추보우|중식|기타신치|北新地||||rinka chubou kachuubou
3|izakaya|10626|12655|桃虎|모모코|이자카야|교바시|京橋||||모모토라 momotora
3|cafe|10636|12641|斧屋|오노야|카페·간식|교바시|京橋||||onoya
4|cafe|10447|9697|星乃珈琲店|호시노 커피|카페·간식|우메다|梅田|||d|hoshino coffee 호시노코히텐 hoshinokohiten
4|ramen|10356|10078|丸亀製麺 梅田|마루가메 제면|면 요리|우메다|梅田||||marugame seimen marugame seimen 마루가메세이멘우메다 marugameseimenumeda
4|cafe|10370|10080|コメダ珈琲店 梅田HEP通店|코메다 커피|카페·간식|우메다|大阪梅田|07:00-23:00|||komeda komeda's coffee komeda kohiten 코메다코히텐우메다HEP도오리텐 komedakohitenumedahepdooriten komedakohitenumedahepdoriten
4|izakaya|10096|10037|松屋|마츠야|이자카야|히가시우메다|東梅田|||d|matsuya 마쓰야
5|izakaya|5422|12532|たけ八||이자카야|데라다초|寺田町||||타케하치 takehachi
2|curry|6465|12146|ゆいの|유이노|음식점|오사카우에혼마치|大阪上本町||||yuino
2|curry|6455|12164|さかな食堂 とらまる|사카나식당 토라마루|일식·식당|오사카우에혼마치|大阪上本町||||사카나쇼쿠도토라마루 sakanashokudoutoramaru sakanashokudotoramaru
2|izakaya|6581|12957|魚民 鶴橋中央口駅前店|우오타미|이자카야|오사카우에혼마치|大阪上本町|17:00-27:00|||uotami uotami 사카나민츠루하시추오구치에키마에텐 sakanamintsuruhashichuuouguchiekimaeten sakanamintsuruhashichuoguchiekimaeten
2|meat|6565|12926|空||야키니쿠|오사카우에혼마치|大阪上本町||||소라 sora
2|izakaya|6566|12951|暴飲暴食 鶴橋酒場||이자카야|오사카우에혼마치|大阪上本町||||보인보쇼쿠츠루하시사카바 bouinboushokutsuruhashisakaba boinboshokutsuruhashisakaba
2|izakaya|6567|12969|炉ばた焼 柳屋||이자카야|오사카우에혼마치|大阪上本町||||로바타야키야나기야 robatayakiyanagiya
2|okonomi|6561|12976|鶴橋風月 本店|츠루하시 후게츠|오코노미·철판|오사카우에혼마치|大阪上本町||||츠루하시카즈키혼텐 tsuruhashikazukihonten
2|meat|6566|12977|焼肉金ちゃん 鶴橋スタイル||야키니쿠|오사카우에혼마치|大阪上本町||||야키니쿠킨찬츠루하시스타이루 yakinikukinchantsuruhashisutairu
2|meat|6566|12991|肉の鶴々亭||야키니쿠|다마쓰쿠리|玉造||||니쿠노츠루々친 nikunotsuru chin
2|meat|6554|12992|鶴橋ホルモン本舗 駅前店||야키니쿠|다마쓰쿠리|玉造||||츠루하시호루몬혼포에키마에텐 tsuruhashihorumonhonpoekimaeten
2|meat|6554|12976|焼肉鶴橋||야키니쿠|오사카우에혼마치|大阪上本町||||야키니쿠츠루하시 yakinikutsuruhashi
2|meat|6547|12960|三松||야키니쿠|오사카우에혼마치|大阪上本町||||미마츠 mimatsu
2|meat|6554|12957|牛一 本店||야키니쿠|오사카우에혼마치|大阪上本町||||고이치혼텐 goichihonten
2|meat|6555|12950|喜楽園||야키니쿠|오사카우에혼마치|大阪上本町|||d|키라쿠엔 kirakuen
2|izakaya|6553|12944|聚楽||이자카야|오사카우에혼마치|大阪上本町||||주라쿠 juraku
2|meat|6546|12936|牛一 新館||야키니쿠|오사카우에혼마치|大阪上本町||||고이치신칸 goichishinkan
2|asian|6553|12921|龍家|룐가|한식|오사카우에혼마치|大阪上本町||||ryonga 류카 ryuuka ryuka
2|meat|6547|12920|大吉||야키니쿠|오사카우에혼마치|大阪上本町||||다이키치 daikichi
2|curry|6543|12897|鳥幸||음식점|오사카우에혼마치|大阪上本町||||토리코우 torikou toriko
2|meat|6543|12891|吉田||야키니쿠|오사카우에혼마치|大阪上本町||||요시다 yoshida
2|curry|6550|12911|てんてん|텐텐|음식점|오사카우에혼마치|大阪上本町|||d|tenten
2|asian|6547|12994|白雲台||한식|오사카우에혼마치|大阪上本町||||시라쿠모다이 shirakumodai
4|asian|11103|9875|上海厨房|샨하이추보우|중식|나카쓰|中津||||shanhaichuubou shanhaichubo
4|sushi|11125|9927|海鮮まちゃど|카이센마차도|해산물|나카쓰|中津||||kaisenmachado
4|curry|11119|9901|家庭料理 穂光||음식점|나카쓰|中津||||카테이료리호코우 kateiryourihokou kateiryorihoko
4|ramen|11200|9988|聚香園|슈우코우엔|라멘|나카쓰|中津||||코조노 kouzono kozono
4|curry|11089|9864|グリル アイ|구리루 아이|카레|나카쓰|中津||||guriruai
2|curry|6620|12669|小川亭とらちゃん||음식점|오사카우에혼마치|大阪上本町||||오가와친토라찬 ogawachintorachan
5|meat|5699|9440|焼肉ソウル|야키니쿠 서울|야키니쿠|다이코쿠초|大国町||||야키니쿠소루 yakinikusouru yakinikusoru
0|asian|7610|8371|李香|리샨|중식|니시나가호리|西長堀||||lixiang 리카오리 rikaori
0|izakaya|7608|8411|ちゃ味鶏||야키토리|니시나가호리|西長堀||||차미니와토리 chaminiwatori
0|sushi|7655|8468|鮓 あさ吉|스시 아사키치|스시|니시나가호리|西長堀||||sushi asakichi 스시아사요시 sushiasayoshi
0|ramen|7607|8354|呑ん処 富士屋||라멘|니시나가호리|西長堀||||논쇼후지야 nonshofujiya
0|meat|7613|8293|焼肉 らくはち|야키니쿠 라쿠하치|야키니쿠|니시나가호리|西長堀||||yakiniku rakuhachi
4|izakaya|9616|8452|福島応援団 勝男||이자카야|신후쿠시마|新福島||||후쿠시마오엔단카츠오 fukushimaouendankatsuo fukushimaoendankatsuo
0|ramen|6517|8043|にーぼ|니보|라멘|시오미바시|汐見橋|||d|nibo
0|izakaya|6513|8041|琉希||이자카야|시오미바시|汐見橋||||마레 mare
0|izakaya|6511|8041|あんど|안도|이자카야|시오미바시|汐見橋||||ando
0|meat|6507|8039|ハンバーガー・ママ|한바가・마마|버거|시오미바시|汐見橋||||hanbaga mama
0|cafe|6513|8021|フジコ珈琲|후지코커피|카페·간식|시오미바시|汐見橋||||후지코코히 fujikokohi
0|izakaya|6550|7939|三代目鳥メロ||이자카야|시오미바시|汐見橋|||d|산다이메토리메로 sandaimetorimero
0|asian|6371|7973|七里香||중식|시오미바시|汐見橋||||시치리카오리 shichirikaori
0|meat|6625|7858|かど家||야키니쿠|시오미바시|汐見橋||||카도이에 kadoie
4|cafe|10413|10069|スターバックス 梅田HEP FIVE3階店|스타벅스|카페·간식|우메다|大阪梅田|07:00-22:00|||starbucks coffee starbucks 스타밧쿠스메다HEPFIVE3카이텐 sutabakkusuumedahepfive3kaiten sutabakkusumedahepfive3kaiten
2|izakaya|6455|11842|いちから|이치카라|이자카야|오사카우에혼마치|大阪上本町||||ichikara
3|curry|10927|12458|お食事処 てる||음식점|덴마|天満||||오쇼쿠지쇼테루 oshokujishoteru
3|izakaya|10816|12832|信州の酒と肴 Sumi||이자카야|교바시|京橋||||신슈노사케토사카나Sumi shinshuunosaketosakanasumi shinshunosaketosakanasumi
3|izakaya|10808|12787|驫||이자카야|교바시|京橋
4|izakaya|11079|9872|ちょっとバル ブウ|촛토바루 부우|이자카야|나카쓰|中津||||chottobarubuu chottobarubu
4|curry|11096|9877|串樽||음식점|나카쓰|中津||||쿠시타루 kushitaru
4|ramen|11087|9852|大淀 信州そば||소바|나카쓰|中津|||d|오오요도신슈소바 ooyodoshinshuusoba oyodoshinshusoba
4|curry|11099|9876|てんぐ|텐구|음식점|나카쓰|中津||||tengu
4|izakaya|11091|9877|奢酌楽||이자카야|나카쓰|中津|||d|오고샤쿠라쿠 ogoshakuraku
3|cafe|7515|12128|和果||카페·간식|다니마치로쿠초메|谷町六丁目||||카즈하테 kazuhate
3|cafe|9180|10719|NORTHSHORE 北浜店||카페·간식|기타하마|北浜||||NORTHSHORE키타하마텐 northshorekitahamaten
2|meat|6510|11813|そがん|소간|야키니쿠|오사카우에혼마치|大阪上本町||||sogan
3|asian|10595|12983|さらんさらん|사란사란|한식|교바시|京橋||||saransaran
4|curry|9106|10062|goodspoon 淀屋橋 odona店||음식점|요도야바시|淀屋橋||||goodspoon요도야바시odona텐 goodspoonyodoyabashiodonaten godsponyodoyabashiodonaten
5|meat|5167|12881|龍園||야키니쿠|데라다초|寺田町||||류엔 ryuuen ryuen
3|curry|9844|12596|都だこ||음식점|교바시|京橋||||토다코 todako
4|curry|11223|10786|ニューナンバーワン|뉴난바완|음식점|나카자키초|中崎町||||nyunanbawan
4|curry|11229|10809|カルクオーレ|카루쿠오레|음식점|나카자키초|中崎町||||karukuore
3|cafe|8774|10744|リヴォリ|리보리|카페·간식|기타하마|北浜||||rivori
3|curry|9982|11999|Re:Dinner||음식점|오사카텐만구|大阪天満宮
3|sushi|9990|12000|丸万寿司 OAP店||스시|오사카텐만구|大阪天満宮||||마루만스시OAP텐 marumansushioapten
3|curry|9997|11995|いろはにほへと|이로하니호헤토|음식점|오사카텐만구|大阪天満宮||||irohanihoheto
3|curry|9997|12004|ざく|자쿠|음식점|오사카텐만구|大阪天満宮||||zaku
3|curry|10008|12005|肉匠六感 はなれ||음식점|오사카텐만구|大阪天満宮||||니쿠타쿠미로쿠칸하나레 nikutakumirokukanhanare
3|curry|10021|11996|掌||음식점|오사카텐만구|大阪天満宮||||테노히라 tenohira
3|cafe|10012|11994|アショカCafe&Bar|아쇼카Cafe&Bar|카페·간식|오사카텐만구|大阪天満宮||||ashokacafe bar
3|cafe|9989|11992|上島珈琲店 OAPタワー店|우에시마 Kohī 텐|카페·간식|오사카텐만구|大阪天満宮||||ueshima coffee house ueshima kohi ten 우에시마코히텐OAP타와텐 ueshimakohitenoaptawaten
3|ramen|9986|11993|麺匠慶次 OAP店||면 요리|오사카텐만구|大阪天満宮||||멘타쿠미케이지OAP텐 mentakumikeijioapten
5|cafe|5804|12038|ねことカフェ大阪天王寺店|네코토카페오사카텐노지점|카페·간식|시텐노지마에|四天王寺前夕陽ヶ丘||||네코토카페오오사카텐노지텐 nekotokafeoosakatennoujiten nekotokafeosakatennojiten
2|asian|6629|12489|ROYAL EVEREST||아시안|오사카우에혼마치|大阪上本町
2|cafe|5893|11401|MARBLE||카페·간식|시텐노지마에|四天王寺前夕陽ヶ丘
4|curry|9200|10313|小ぼけ||일식·식당|요도야바시|淀屋橋|||d2|쇼보케 shouboke shoboke
3|curry|10690|12605|トタン|토탄|카레|교바시|京橋||||totan
3|izakaya|10714|12641|uoyaki都島||이자카야|교바시|京橋||||uoyaki미야코지마 uoyakimiyakojima
3|curry|10721|12669|forare||이탈리안|교바시|京橋
3|izakaya|10862|12627|スタンド「カッコ」|스탄도「캇코」|이자카야|교바시|京橋||||sutando kakko
3|meat|10851|12629|beef 羽柴家||야키니쿠|교바시|京橋||||beef하시바카 beefhashibaka
3|izakaya|10863|12607|路地裏酒場 Salute||이자카야|교바시|京橋||||로지우라사카바Salute rojiurasakabasalute
3|cafe|10824|12371|カフェ・ド・クリエ ホピタル 大阪市立総合医療センター店|카페・도・쿠리에|카페·간식|덴마|天満||||cafe de crie kafe do kurie 카페・도・쿠리에호피타루오오사카시리츠소고이료센타텐 kafe do kuriehopitaruoosakashiritsusougouiryousentaten kafe do kuriehopitaruosakashiritsusogoiryosentaten
5|meat|5183|10595|マクドナルド 通天閣前店|맥도날드|버거|도부쓰엔마에|動物園前|08:00-23:00|||mcdonalds mcdonald's 마쿠도나루도츠텐카쿠마에텐 makudonarudotsuutenkakumaeten makudonarudotsutenkakumaeten
3|izakaya|10409|12781|こはる|코하루|이자카야|교바시|京橋||||koharu
2|cafe|6675|11686|Sub Jazz Cafe||카페·간식|다니마치큐초메|谷町九丁目||||sub jazz cafe 카페
3|sushi|10831|12544|都島 上邑||스시|덴마|天満||||미야코지마우에 miyakojimaue
3|izakaya|10827|12545|圭||이자카야|덴마|天満||||케이 kei
3|sushi|10865|12482|海鮮炉端いろりや 魚八 都島店||해산물|덴마|天満||||카이센로바타이로리야사카나하치미야코지마텐 kaisenrobatairoriyasakanahachimiyakojimaten
3|izakaya|10731|12595|鶏焼専門店マルエ 都島店||이자카야|교바시|京橋||||니와토리쇼센몬텐마루에미야코지마텐 niwatorishousenmontenmaruemiyakojimaten niwatorishosenmontenmaruemiyakojimaten
3|curry|10716|12598|ピッツァ フォルトゥーナ|핏츠아 포루투나|음식점|교바시|京橋||||pittsaforutouna pittsaforutona
3|asian|9868|12721|ナマステ ガンダギ|나마스테 간다기|아시안|교바시|京橋||||namasutegandagi
3|izakaya|9820|12686|炭火焼鳥 まー坊||야키토리|교바시|京橋||||스미비야키토리마보우 sumibiyakitorimabou sumibiyakitorimabo
0|asian|6753|7919|バインミーちゃん|바인미찬|아시안|시오미바시|汐見橋||||bainmichan
2|curry|6445|11918|てっちり 福力||음식점|오사카우에혼마치|大阪上本町||||텟치리후쿠리키 tetchirifukuriki
2|izakaya|6490|11773|中井酒店||이자카야|다니마치큐초메|谷町九丁目||||나카이사케텐 nakaisaketen
2|izakaya|6432|11758|溶岩屋||이자카야|다니마치큐초메|谷町九丁目||||요간야 youganya yoganya
3|curry|10322|12394|菜|사이|일식·식당|교바시|京橋||||sai
3|izakaya|9798|12832|京橋 二刀流||이자카야|교바시|京橋||||쿄바시니토류우 kyoubashinitouryuu kyobashinitoryu
3|curry|9736|12728|ほっかほっか亭|홋카 홋카 테이|일식·식당|교바시|京橋|||d|hokka hokka tei 홋카홋카친 hokkahokkachin
3|curry|9304|11119|IRUAERU||음식점|기타하마|北浜||||이루아에루
4|cafe|10228|9829|ミスタードーナツ|미스터도넛|카페·간식|우메다|梅田|||d|mister donut mister donut 미스타도나츠 misutadonatsu
2|curry|6618|12333|かごみ|카고미|음식점|오사카우에혼마치|大阪上本町||||kagomi
4|izakaya|11205|9711|魚と炭火 炉ばたのぎんすけ 中津||이자카야|나카쓰|中津||||사카나토스미비로바타노긴스케나카츠 sakanatosumibirobatanoginsukenakatsu
2|cafe|6490|11945|Morozoff||카페·간식|오사카우에혼마치|大阪上本町
4|ramen|10817|11100|ストライク軒||라멘|덴마|天満||||스토라이쿠노키 sutoraikunoki
4|okonomi|10830|11101|ひろ|히로|오코노미·철판|덴마|天満|||d|hiro
4|ramen|10851|11098|麦と鶏 天満店||라멘|덴마|天満||||무기토니와토리텐만텐 mugitoniwatoritenmanten
4|meat|10744|11103|焼肉ここから 天神橋店|야키니쿠코코카라|야키니쿠|덴마|天満||||야키니쿠코코카라텐진바시텐 yakinikukokokaratenjinbashiten
4|curry|10733|11103|松乃井食堂||일식·식당|덴마|天満||||마츠노이쇼쿠도우 matsunoishokudou matsunoishokudo
2|cafe|6420|11649|ちょっと|촛토|카페·간식|다니마치큐초메|谷町九丁目||||chotto
2|meat|6345|11689|喜楽亭、||야키니쿠|다니마치큐초메|谷町九丁目||||키라쿠테이、 kirakutei
3|curry|8426|10837|U/||음식점|사카이스지혼마치|堺筋本町
2|cafe|6405|11785|CAPRA||카페·간식|오사카우에혼마치|大阪上本町
2|curry|6666|11770|しゃぶしゃぶ温野菜||일식·식당|다니마치큐초메|谷町九丁目||||샤부샤부아츠시야사이 shabushabuatsushiyasai
4|sushi|10590|9923|スシロー|스시로|스시|우메다|大阪梅田|||d|sushiro sushiro
4|izakaya|11120|9869|スタンド正ちゃん||이자카야|나카쓰|中津||||스탄도타다시찬 sutandotadashichan
4|curry|11116|9854|マクドナルド|맥도날드|음식점|나카쓰|中津|||d|mcdonalds mcdonald's makudonarudo 마쿠도나루도
4|curry|11024|9614|un demi||프렌치|나카쓰|中津||||데미
4|asian|11110|9810|密教||아시안|나카쓰|中津||||밋쿄우 mikkyou mikkyo
4|izakaya|10627|9759|勝男||이자카야|우메다|大阪梅田|||d2|카츠오 katsuo
3|cafe|8841|11758|コメダ珈琲|코메다 커피|카페·간식|덴마바시|天満橋|||d|komeda 코메다코히 komedakohi
2|ramen|6343|11970|らーめん 3729|라멘 3729|라멘|오사카우에혼마치|大阪上本町||||ramen3729
2|izakaya|6541|11882|うめぇ〜処 てげ||이자카야|오사카우에혼마치|大阪上本町||||우메에〜토코로테게 umee tokorotege
2|izakaya|6589|11834|きらくや五十鈴||이자카야|다니마치큐초메|谷町九丁目||||키라쿠야이스즈 kirakuyaisuzu
4|cafe|10356|9904|スターバックス|스타벅스|카페·간식|우메다|梅田|||d8|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
0|ramen|8535|10351|手打ちうどん がんちゃん||우동|혼마치|本町||||테우치우돈간찬 teuchiudonganchan
2|curry|6540|11886|てげ|테게|음식점|오사카우에혼마치|大阪上本町||||tege
5|cafe|4523|12601|Snitch food||카페·간식|데라다초|寺田町
5|asian|4595|12625|YAN CHAN||아시안|데라다초|寺田町||||얀 찬
5|curry|4589|12621|みん味||음식점|데라다초|寺田町||||민아지 minaji
5|cafe|4628|12853|ニュー・タミー|뉴・타미|카페·간식|데라다초|寺田町||||nyu tami
5|curry|4650|12669|八ぽん||음식점|데라다초|寺田町||||하치폰 hachipon
5|curry|4673|12657|力餅||음식점|데라다초|寺田町|||d2|치카라모치 chikaramochi
5|izakaya|4653|12665|KUSIO||이자카야|데라다초|寺田町||||쿠시오
5|asian|4652|12667|紅龍||중식|데라다초|寺田町||||베니류우 beniryuu beniryu
5|meat|4721|12543|まるじゅう|마루주우|야키니쿠|데라다초|寺田町||||marujuu maruju
5|curry|4737|12565|剣吉||음식점|데라다초|寺田町||||켄요시 kenyoshi
5|izakaya|4733|12529|大阪MANMARU|오사카MANMARU|이자카야|데라다초|寺田町||||오오사카MANMARU oosakamanmaru osakamanmaru
5|meat|4753|12503|マクドナルド|맥도날드|버거|데라다초|寺田町|||d|mcdonalds mcdonald's 마쿠도나루도 makudonarudo
5|okonomi|4776|12522|お好み焼き 千代||오코노미·철판|데라다초|寺田町||||오코노미야키치요 okonomiyakichiyo
5|cafe|4660|12690|珈琲の館 イゲタ||카페·간식|데라다초|寺田町||||코히노칸이게타 kohinokanigeta
5|izakaya|4643|12761|KURA||이자카야|데라다초|寺田町||||쿠라
5|curry|4784|12513|熊どん||음식점|데라다초|寺田町||||쿠마돈 kumadon
5|ramen|4798|12494|トミオ|토미오|라멘|데라다초|寺田町||||tomio
5|cafe|4638|12779|紙ふうせん||카페·간식|데라다초|寺田町||||카미후센 kamifuusen kamifusen
5|ramen|4847|12435|横浜家系ラーメン 独覚家||라멘|데라다초|寺田町||||요코하마카케이라멘도쿠사토시카 yokohamakakeiramendokusatoshika
5|meat|4794|12457|焼肉どら|야키니쿠도라|야키니쿠|데라다초|寺田町||||yakinikudora
5|curry|4850|12431|じゃんぼ総本店||음식점|데라다초|寺田町|||d|잔보소혼텐 janbosouhonten janbosohonten
4|cafe|9697|8792|タリーズコーヒー|탈리스|카페·간식|후쿠시마|福島|||d|tullys tully's coffee tully's coffee 타리즈코히 tarizukohi
3|meat|8313|11690|バーガーキング 谷町四丁目駅前店|버거킹|버거|다니마치욘초메|谷町四丁目||||burger king burger king 바가킨구타니마치욘초메에키마에텐 bagakingutanimachiyonchoumeekimaeten bagakingutanimachiyonchomeekimaeten
4|cafe|10575|9328|タリーズコーヒー グラングリーン大阪店|탈리스|카페·간식|오사카|大阪||||tullys tully's coffee tarizu kohi 타리즈코히구란구린오오사카텐 tarizukohigurangurinoosakaten tarizukohigurangurinosakaten
0|meat|7535|8837|モスバーガー|모스버거|버거|니시나가호리|西長堀|||d|mos burger mos burger 모스바가 mosubaga
2|sushi|6428|12161|たま寿司|타마스시|스시|오사카우에혼마치|大阪上本町||||tamasushi
3|asian|10708|12542|台湾夜市名物ジーパイ都島||중식|교바시|京橋||||타이완야지메이부츠지파이미야코지마 taiwanyajimeibutsujipaimiyakojima
3|curry|10767|12675|HANBAGU HOUSE GRAVY||음식점|교바시|京橋||||한바구 하우스
1|cafe|6863|10116|コメダ珈琲|코메다 커피|카페·간식|난바|なんば|07:00-23:00||d2|komeda 코메다코히 komedakohi
5|ramen|4583|11214|松屋うどん|마츠야|우동|텐노지|天王寺||||matsuya 마쓰야 matsuya udon 마츠야우돈
4|cafe|9522|8818|Folk茶菓||카페·간식|후쿠시마|福島||||folksaka Folk차카 folkchaka
2|izakaya|6428|12155|百福||이자카야|오사카우에혼마치|大阪上本町||||햐쿠후쿠 hyakufuku
2|okonomi|6769|12341|お好み焼き みのる|오코노미야키 미노루|오코노미·철판|오사카우에혼마치|大阪上本町||||okonomiyakiminoru
2|curry|6555|11860|博多もつ鍋 いっぱち||음식점|오사카우에혼마치|大阪上本町||||하카타모츠나베잇파치 hakatamotsunabeippachi
0|meat|7713|10135|マクドナルド|맥도날드|버거|신사이바시|心斎橋|06:00-23:00||d3|mcdonalds mcdonald's 마쿠도나루도 makudonarudo
5|izakaya|5475|9809|まるよし|마루요시|이자카야|다이코쿠초|大国町||||maruyoshi
3|curry|8744|10576|菜々人||음식점|기타하마|北浜||||나나진 nanajin
3|asian|8893|10640|Diwali||아시안|기타하마|北浜
3|izakaya|8962|10768|笑太郎|쇼타로|이자카야|기타하마|北浜||||shotaro 에미타로우 emitarou emitaro
3|izakaya|8959|10925|MUGEN Brewing||이자카야|기타하마|北浜||||무겐
3|izakaya|8972|10926|とく兵衛||이자카야|기타하마|北浜||||토쿠효에 tokuhyoue tokuhyoe
3|izakaya|8908|10927|田八|덴파치|이자카야|기타하마|北浜||||타하치 tahachi
3|asian|8874|10862|タラキッチン 北浜店||아시안|기타하마|北浜||||타라킷친키타하마텐 tarakitchinkitahamaten
3|cafe|8752|10892|Serica||카페·간식|기타하마|北浜
3|izakaya|8673|10860|居酒屋ろっく|이자카야롯쿠|이자카야|사카이스지혼마치|堺筋本町||||izakayarokku
3|cafe|8673|10856|Clifford||카페·간식|사카이스지혼마치|堺筋本町
3|ramen|8672|10835|そば 丸平||소바|사카이스지혼마치|堺筋本町||||소바마루타이라 sobamarutaira
3|asian|8691|10781|聚香園|슈코엔|중식|기타하마|北浜||||코조노 kouzono kozono
5|sushi|5190|10597|くら寿司 新世界通天閣店|쿠라스시|스시|도부쓰엔마에|動物園前|11:00-23:00|||kura sushi kura sushi kurazushi 쿠라스시신세카이츠텐카쿠텐 kurasushishinsekaitsuutenkakuten kurasushishinsekaitsutenkakuten
5|curry|5101|10675|エビス|에비스|음식점|도부쓰엔마에|動物園前||||ebisu
4|cafe|11174|10850|Shandian||카페·간식|나카자키초|中崎町||||샨지안
4|izakaya|10223|10064|鳥貴族|토리키조쿠|야키토리|히가시우메다|東梅田|||d5|torikizoku torikizoku
2|curry|6459|12325|ひまわり亭||음식점|오사카우에혼마치|大阪上本町||||히마와리테이 himawaritei
2|sushi|6444|12325|スシ政||스시|오사카우에혼마치|大阪上本町||||스시세이 sushisei
3|sushi|9356|11407|栄楽鮓||스시|덴마바시|天満橋||||사카에라쿠스시 sakaerakusushi
4|curry|9854|8051|ほっかほっか亭 鷺洲店|홋카 홋카 테이|일식·식당|후쿠시마|福島||||hokka hokka tei 홋카홋카친사기스텐 hokkahokkachinsagisuten
4|curry|10011|8354|蘭閣||일식·식당|후쿠시마|福島||||ran
3|izakaya|10966|12406|和砂美||이자카야|덴마|天満||||와스나미 wasunami
3|cafe|10375|12147|凪||카페·간식|덴마|天満||||나기 nagi
3|cafe|10895|12499|Mauruuru piti||카페·간식|덴마|天満||||마우루루 피치
3|asian|10234|11800|火鍋 成都||중식|덴마|天満||||히나베세이토 hinabeseito
3|izakaya|10964|12412|ジパング|지판구|이자카야|덴마|天満||||jipangu
2|meat|6610|10334|バーガーキング|버거킹|버거|닛폰바시|近鉄日本橋|||d|burger king burger king 바가킨구 bagakingu
3|izakaya|10518|12327|れんげ|렌게|이자카야|덴마|天満||||renge
3|izakaya|10517|12332|洋風居酒屋 RUSH||이자카야|덴마|天満||||요후이자카야RUSH youfuuizakayarush yofuizakayarush
4|izakaya|10931|11409|チキチト|치키치토|이자카야|덴마|天満||||chikichito
2|asian|6554|11626|レスンガ|레슨가|아시안|다니마치큐초메|谷町九丁目||||resunga
4|asian|10745|10734|ちゃびー|차비|중식|나카자키초|中崎町||||chabi
4|curry|10815|10730|La Pizza Doro||이탈리안|나카자키초|中崎町||||피자 도로
3|izakaya|10541|12194|御好焼 味好||이자카야|덴마|天満||||고코야키아지요시미 gokouyakiajiyoshimi gokoyakiajiyoshimi
1|cafe|6852|10410|ファイナルファンタジー エオルゼアカフェ in OSAKA|파이나루판타지 에오루제아카페 in OSAKA|카페·간식|닛폰바시|近鉄日本橋||||final fantasy eorzea cafe in osaka fainaru fantaji eoruzea kafe in osaka
3|curry|10702|12543|イタリア食堂 ギャルソン|이타리아식당 갸루손|이탈리안|교바시|京橋||||이타리아쇼쿠도갸루손 itariashokudougyaruson itariashokudogyaruson
3|izakaya|10735|12595|焼き鳥 鳥たん 都島店||야키토리|교바시|京橋||||야키토리토리탄미야코지마텐 yakitoritoritanmiyakojimaten
3|izakaya|10749|12591|GOKIGEN||이자카야|교바시|京橋||||고키겐
4|curry|11206|9755|旬菜食房 静||음식점|나카쓰|中津||||슌사이쇼쿠보세이 shunsaishokubousei shunsaishokubosei
4|asian|9773|8611|EeeK-A Souk||아시안|후쿠시마|福島
4|asian|9732|8626|Lee||중식|후쿠시마|福島|17:30-24:00
4|cafe|9465|8648|芥川珈琲 新福島店|아쿠타가와 커피|카페·간식|신후쿠시마|新福島||||akutagawa coffee 아쿠타가와코히신후쿠시마텐 akutagawakohishinfukushimaten
4|curry|9944|8813|Mealthy||일식·식당|후쿠시마|福島
4|cafe|8747|7805|とれぽ珈琲|토레포커피|카페·간식|나카노시마|中之島||||torepo coffee 토레포코히 torepokohi
3|meat|11027|12679|焼肉こじま 離れ 大阪都島||야키니쿠|덴마|天満||||야키니쿠코지마하나레오오사카미야코지마 yakinikukojimahanareoosakamiyakojima yakinikukojimahanareosakamiyakojima
2|curry|6571|11709|金沢インデアンカレー||카레|다니마치큐초메|谷町九丁目||||카나자와인데안카레 kanazawaindeankare
4|curry|9186|7904|canary curry||카레|신후쿠시마|新福島||||카레
0|cafe|7498|10604|ドトールコーヒーショップ|도토루|카페·간식|나가호리바시|長堀橋|||d|doutor doutor coffee shop 도토루코히숏푸 dotorukohishoppu
4|izakaya|9627|8490|やきとり家 すみれ 福島店||야키토리|신후쿠시마|新福島||||야키토리이에스미레후쿠시마텐 yakitoriiesumirefukushimaten
3|sushi|9054|11467|天下の台所 大起水産 八軒家浜まぐろスタジアム||스시|덴마바시|天満橋|11:00-22:00|||텐카노다이도코로다이키스이산하치켄카하마마구로스타지아무 tenkanodaidokorodaikisuisanhachikenkahamamagurosutajiamu
4|cafe|10285|9320|ミスタードーナツ|미스터도넛|카페·간식|오사카|大阪|||d|mister donut mister donut 미스타도나츠 misutadonatsu
4|cafe|10326|9805|PRONTO||카페·간식|우메다|梅田|||d2|pronto
3|cafe|7499|12895|Hirofumi Fujita Coffee||카페·간식|다마쓰쿠리|玉造||||히로후미 후지타 커피
3|asian|9840|11547|bee9||한식|오사카텐만구|大阪天満宮||||bee9 vegan cafe & studio
4|curry|10837|10948|タコスと肴と酒 タコフィニ||양식|나카자키초|中崎町||||타코스토사카나토사케타코피니 takosutosakanatosaketakofini
4|curry|10190|11139|唐黍堂||양식|오기마치|扇町||||토키비도우 toukibidou tokibido
4|curry|10584|10978|オウギマチ ラブ ブリトー|오우기마치 라부 부리토|양식|오기마치|扇町||||오기마치라부부리토 ougimachirabuburito ogimachirabuburito
0|cafe|8789|9838|周||카페·간식|히고바시|肥後橋||||슈우 shuu shu
3|izakaya|9908|12472|La gatta nera||이자카야|교바시|京橋||||갓타 네라
3|cafe|10700|12630|HOTARUBUKURO||카페·간식|교바시|京橋||||호타루부쿠로
3|curry|10247|12753|元祖豚丼屋TONTON 都島店||음식점|교바시|京橋||||간소부타돈부리야TONTON미야코지마텐 gansobutadonburiyatontonmiyakojimaten
3|ramen|10866|12591|にんにくらーめん 麺叶||라멘|교바시|京橋||||닌니쿠라멘멘카노우 ninnikuramenmenkanou ninnikuramenmenkano
4|curry|10821|11107|雨と猫||카레|덴마|天満||||아메토네코 ametoneko
4|meat|10810|11105|焼肉 うしすき|야키니쿠 우시스키|야키니쿠|덴마|天満||||야키니쿠시스키 yakinikuushisuki yakinikushisuki
4|izakaya|10821|11099|アネロ スタンド|아네로 스탄도|이자카야|덴마|天満||||anerosutando
4|asian|10968|10493|ミラ チキン&キンパ|미라 치킨&킨파|한식|나카자키초|中崎町||||mira chicken&kimpa mirachikin kinpa
3|curry|10970|12673|大阪ミャンマー|오사카먄마|음식점|교바시|京橋||||오오사카먄마 oosakamyanma osakamyanma
3|curry|11004|12663|点心茶房 柏三葉 都島店||음식점|덴마|天満||||텐신사보카시와산요미야코지마텐 tenshinsaboukashiwasanyoumiyakojimaten tenshinsabokashiwasanyomiyakojimaten
3|izakaya|11079|12719|ハイボール倶楽部THE ONE||이자카야|교바시|京橋||||하이보루쿠라부THEONE haiborukurabutheone
3|izakaya|11073|12715|中日居酒屋 福吉||이자카야|교바시|京橋||||추니치이자카야후쿠요시 chuunichiizakayafukuyoshi chunichiizakayafukuyoshi
3|asian|11061|12706|餃子専門店チャンピオン 都島店||교자|교바시|京橋||||교자센몬텐찬피온미야코지마텐 gyouzasenmontenchanpionmiyakojimaten gyozasenmontenchanpionmiyakojimaten
3|cafe|10871|12345|ASUKA CAFE･BAR||카페·간식|덴마|天満||||아스카
4|meat|10463|9691|バーガーキング リンクス梅田|버거킹|버거|우메다|梅田||||burger king burger king 바가킨구린쿠스메다 bagakingurinkusuumeda bagakingurinkusumeda
4|izakaya|10595|9837|Tendon Tenkushi Kushikatsu Ishinoya||쿠시카츠|우메다|大阪梅田||||텐돈 텐쿠시 쿠시카츠 이시노야
3|curry|10462|12142|竹園||일식·식당|덴마|天満||||타케조노 takezono
4|cafe|10170|9354|クリスピー・クリーム・ドーナツ|쿠리스피・쿠리무・도나츠|카페·간식|오사카|大阪|||d2|krispy kreme doughnuts kurisupi kurimu donatsu
2|meat|6499|11878|バーガーキング|버거킹|버거|오사카우에혼마치|大阪上本町|||d|burger king burger king 바가킨구 bagakingu
4|curry|10993|9810|北野ガーデン||음식점|나카쓰|中津||||키타노가덴 kitanogaden
2|cafe|6610|11637|喫茶 〜帆〜||카페·간식|다니마치큐초메|谷町九丁目||||킷사〜호〜 kissa ho
4|cafe|9275|9043|CAFETERIA AGORA||카페·간식|와타나베바시|渡辺橋|11:00-17:00|||cafeteria agora 아고라
3|curry|10706|12639|アムール|아무루|카레|교바시|京橋||||amuru
4|asian|11144|10080|The Baan Suki Thai||아시안|나카쓰|中津||||바안 스키
4|ramen|11212|10597|かすうどん 燕び||우동|나카자키초|中崎町||||카스돈츠바메비 kasuudontsubamebi kasudontsubamebi
3|cafe|10058|12798|ラタン|라탄|카페·간식|교바시|京橋||||ratan
3|cafe|10150|12608|喫茶＆軽食 まりん||카페·간식|교바시|京橋||||킷사&케이쇼쿠마린 kissa keishokumarin
4|cafe|10173|9310|スターバックス TSUTAYA BOOKSTORE イノゲート大阪店|스타벅스|카페·간식|오사카|大阪||||starbucks coffee starbucks 스타밧쿠스TSUTAYABOOKSTORE이노게토오오사카텐 sutabakkusutsutayabookstoreinogetooosakaten sutabakkusutsutayabokstoreinogetoosakaten
3|curry|9383|11272|Trattoria Curvetta （トラットリア・クルヴェッタ）|Trattoria Curvetta (토랏토리아・쿠루벳타)|이탈리안|오사카텐만구|大阪天満宮||||trattoriacurvetta torattoria kuruvetta
2|curry|6467|11869|グリルやまたけ|구리루야마타케|음식점|오사카우에혼마치|大阪上本町||||guriruyamatake
4|izakaya|10794|11175|ドンナルチアーナ天満|돈나 Luciana|이자카야|덴마|天満||||donna luciana 돈나루치아나텐만 donnaruchianatenman
2|meat|6352|10269|情熱ホルモン||야키니쿠|난바|難波|||d2|조네츠호루몬 jounetsuhorumon jonetsuhorumon
2|izakaya|6404|10270|鳥貴族|토리키조쿠|야키토리|난바|難波|||d4|torikizoku torikizoku torikizoku
2|izakaya|6558|11833|はなきん|하나킨|이자카야|다니마치큐초메|谷町九丁目||||hanakin
2|izakaya|6719|11558|酒処一心||이자카야|다니마치큐초메|谷町九丁目||||사케쇼잇신 sakeshoisshin
0|curry|8004|8910|麦言|무기 요시|음식점|아와자|阿波座||||mugi yoshi 무기겐 mugigen
1|izakaya|6889|10173|白木屋|시로키야|이자카야|난바|なんば||||shirokiya 시라키야 shirakiya
5|cafe|4565|11208|タリーズコーヒー＆TEA あべのキューズモール店|탈리스|카페·간식|텐노지|天王寺||||tullys tully's coffee & tea 타리즈코히&TEA아베노큐즈모루텐 tarizukohi teaabenokyuzumoruten
1|cafe|6435|9907|カフェ・ベローチェ|카페・베로체|카페·간식|난바|なんば|||d2|cafe veloce kafe beroche
5|cafe|4515|11220|コメダ珈琲|코메다 커피|카페·간식|아베노바시|大阪阿部野橋|||d|komeda 코메다코히 komedakohi
2|cafe|6545|11870|於巣路|오스로|카페·간식|오사카우에혼마치|大阪上本町|08:30-20:30|||oslo osuro
0|curry|8036|9337|CoCo壱番屋|코코이치방야|카레|혼마치|本町|||d2|coco ichibanya coco ichibanya koko ichiban-ya CoCo이치반야
3|izakaya|10849|12677|粉もん居酒屋 玉chan||이자카야|교바시|京橋||||코나몬이자카야타마chan konamonizakayatamachan
0|curry|7874|9349|やよい軒|야요이켄|일식·식당|니시오하시|西大橋|||d|yayoiken yayoi-ken yayoi-ken yayoiken 야요이노키 yayoinoki
4|cafe|10825|11242|Sanwa Coffee Works TENMA Main Shop||카페·간식|덴마|天満|09:00-18:00|||산와 커피 텐마 마인
4|izakaya|9698|8672|とり藤||이자카야|후쿠시마|福島||||토리후지 torifuji
4|meat|9695|8674|牛次郎||야키니쿠|후쿠시마|福島|||d|규지로우 gyuujirou gyujiro
4|izakaya|9692|8674|ちょいちょい|초이초이|이자카야|후쿠시마|福島||||choichoi
4|cafe|9754|8675|コメダ珈琲店|코메다 커피|카페·간식|후쿠시마|福島|||d|komeda komeda's coffee 코메다코히텐 komedakohiten
4|izakaya|9597|8592|とん彩や||이자카야|신후쿠시마|新福島||||톤이로도리야 tonirodoriya
4|izakaya|11039|9374|和膳和酒 油屋||이자카야|나카쓰|中津||||카즈젠와슈아부라야 kazuzenwashuaburaya
4|sushi|10820|11248|天六ぼんてん||해산물|덴마|天満|17:00-24:00|||텐로쿠본텐 tenrokubonten
4|curry|9433|8718|花くじら||음식점|후쿠시마|福島||||하나쿠지라 hanakujira
0|ramen|8761|10296|麺屋ガテン|멘야가텐|면 요리|요도야바시|淀屋橋||||manya gaten menyagaten
0|curry|8290|8800|ピザハット|피자헛|이탈리안|아와자|阿波座|||d|pizza hut pizza hut piza hatto 피자핫토
0|izakaya|8267|8661|串カツ田中||쿠시카츠|아와자|阿波座||||쿠시카츠타나카 kushikatsutanaka
0|okonomi|8294|8618|阿波座テッパン||오코노미·철판|아와자|阿波座||||아와자텟판 awazateppan
0|cafe|8312|9230|PREFAM もふもふのひととき|PREFAM 모후모후노히토토키|카페·간식|혼마치|本町||||prefammofumofunohitotoki
5|cafe|5473|11859|Aun Coffee||카페·간식|시텐노지마에|四天王寺前夕陽ヶ丘|||d|아운 커피
5|sushi|4555|11558|スシロー|스시로|스시|아베노바시|大阪阿部野橋|||d|sushiro sushiro
4|cafe|10367|9718|スターバックス|스타벅스|카페·간식|우메다|梅田|||d9|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
4|izakaya|9594|8632|晴屋||이자카야|후쿠시마|福島||||하레야 hareya
4|izakaya|9674|8675|弍ノ弐||이자카야|후쿠시마|福島
2|ramen|6559|11890|三豊麺||면 요리|오사카우에혼마치|大阪上本町|||d|미토요멘 mitoyomen
2|meat|6573|11893|FRESHNESS BURGER||버거|오사카우에혼마치|大阪上本町||||버거
2|curry|7465|11408|HI-RI-N Soup Curry||카레|마쓰야마치|松屋町||||카레
2|cafe|6750|12171|四葉カフェ||카페·간식|오사카우에혼마치|大阪上本町||||요츠바카페 yotsubakafe
0|meat|7704|10115|びっくりドンキー|빗쿠리동키|버거|신사이바시|心斎橋|||d|bikkuri donkey bikkuri donkey 빗쿠리돈키 bikkuridonki
3|cafe|10245|12208|uneカフェ|une카페|카페·간식|덴마|天満||||unekafe
2|curry|6545|11806|狸狸亭||일식·식당|다니마치큐초메|谷町九丁目|||d|타누키타누키테이 tanukitanukitei
2|izakaya|6540|11803|やちゃぼう|야차보우|이자카야|다니마치큐초메|谷町九丁目||||yachabou yachabo
4|cafe|9146|9279|GURFA||카페·간식|와타나베바시|渡辺橋
2|curry|6620|12383|狸狸亭||음식점|오사카우에혼마치|大阪上本町|||d2|타누키타누키테이 tanukitanukitei
2|sushi|5956|10181|くら寿司|쿠라스시|스시|난바|難波|11:00-24:00||d|kura sushi kura sushi
4|curry|11153|9303|FOTAN||음식점|나카쓰|中津
3|cafe|8778|10933|Cafe Age||카페·간식|기타하마|北浜|11:30-14:00|||카페 아게
3|curry|9133|10746|ヒシミツ醤油 大阪証券取引所ビル出張所||음식점|기타하마|北浜||||히시미츠쇼유오오사카쇼켄토리히키쇼비루슛초쇼 hishimitsushouyuoosakashoukentorihikishobirushutchousho hishimitsushoyuosakashokentorihikishobirushutchosho
0|meat|7931|10164|BURGER KING|버거킹|버거|혼마치|本町||||burger king
3|curry|11238|12914|DINING HONOCA||음식점|교바시|京橋||||다이닝
3|izakaya|10842|12739|酒希|슈키|이자카야|교바시|京橋||||사케노조미 sakenozomi
3|curry|9819|12812|ごはんやアッシュ|고한야앗슈|음식점|교바시|京橋||||gohanyaasshu
3|curry|9816|12811|ビストロ グルトン|비스토로 구루톤|프렌치|교바시|京橋||||bisutoroguruton
3|okonomi|9793|12819|お好み焼き 花||오코노미·철판|교바시|京橋||||오코노미야키하나 okonomiyakihana
3|meat|9781|12822|焼肉十八番||야키니쿠|교바시|京橋||||야키니쿠주하치반 yakinikujuuhachiban yakinikujuhachiban
3|izakaya|9752|12829|青富士酒造||이자카야|교바시|京橋||||아오후지슈조우 aofujishuzou aofujishuzo
4|izakaya|11104|11340|博多焼鳥たとり|하카타야키토리타토리|야키토리|덴마|天満||||hakatayakitoritatori
4|sushi|11102|11339|鮨 かわ上||스시|덴마|天満||||스시카와우에 sushikawaue
3|ramen|10129|11807|中華そば ひよこ|추카소바 히요코|라멘|덴마|天満||||chuukasobahiyoko chukasobahiyoko
3|cafe|9406|12806|㐂楽|키라쿠|카페·간식|오사카조키타즈메|大阪城北詰||||raku
3|izakaya|9411|12809|おくまん 京橋西店|오쿠만|이자카야|오사카조키타즈메|大阪城北詰||||오쿠만쿄바시니시텐 okumankyoubashinishiten okumankyobashinishiten
3|izakaya|9759|12827|立ち飲み処 肴・きらく||이자카야|교바시|京橋||||타치노미쇼사카나・키라쿠 tachinomishosakana kiraku
2|curry|6530|10338|すき家|스키야|음식점|난바|難波|||d3|sukiya sukiya 스키카 sukika
3|izakaya|9695|11666|焼き鳥居酒屋 千成||야키토리|오사카텐만구|大阪天満宮||||야키토리이자카야센나리 yakitoriizakayasennari
3|asian|10862|12508|中華ダイニング .10|추카다이닌구 .10|중식|덴마|天満||||chuukadainingu 10 chukadainingu 10
3|curry|11308|12991|あじむどり 都島店|아지무도리|음식점|교바시|京橋||||아지무도리미야코지마텐 ajimudorimiyakojimaten
2|asian|6544|11883|絆||중식|오사카우에혼마치|大阪上本町|||d|키즈나 kizuna
4|curry|10751|9750|やよい軒|야요이켄|일식·식당|우메다|大阪梅田|||d2|yayoiken yayoiken 야요이노키 yayoinoki
4|ramen|9192|9244|萬庵||면 요리|와타나베바시|渡辺橋||||요로즈안 yorozuan
4|cafe|10531|9599|コメダ珈琲店 北梅田店|코메다 커피|카페·간식|우메다|大阪梅田|07:00-23:00|||komeda komeda's coffee 코메다코히텐키타우메다텐 komedakohitenkitaumedaten
0|ramen|8655|9987|うどん魂 侍||우동|혼마치|本町||||우돈타마시이사무라이 udontamashiisamurai
0|curry|8618|9966|ちゃんぽん亭||음식점|혼마치|本町||||찬폰테이 chanpontei
0|ramen|8674|10033|一風堂|잇푸도|라멘|혼마치|本町||||ippudo 잇푸도우 ippuudou
0|cafe|8373|10290|スターバックス|스타벅스|카페·간식|혼마치|本町|||d3|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
3|izakaya|8450|10840|角力古市||이자카야|사카이스지혼마치|堺筋本町||||스모후루이치 sumoufuruichi sumofuruichi
4|asian|10531|11109|浪花ひとくち餃子 チャオチャオ天満店|차오차오 교자|교자|오기마치|扇町||||chaochao gyoza 나니와히토쿠치교자차오차오텐만텐 naniwahitokuchigyouzachaochaotenmanten naniwahitokuchigyozachaochaotenmanten
4|izakaya|10532|9534|口八町||이자카야|우메다|大阪梅田||||쿠치하치마치 kuchihachimachi
4|curry|10818|10719|鯨料理・割烹 柴田||일식·식당|나카자키초|中崎町||||쿠지라료리・캇포시바타 kujiraryouri kappoushibata kujiraryori kapposhibata
3|meat|10880|12738|ホルモン肉問屋 小川商店 都島店||야키니쿠|교바시|京橋||||호루몬니쿠톤야오가와쇼텐미야코지마텐 horumonnikutonyaogawashoutenmiyakojimaten horumonnikutonyaogawashotenmiyakojimaten
4|curry|10660|8779|食堂はま|식당하마|일식·식당|나카쓰|中津||||쇼쿠도하마 shokudouhama shokudohama
4|ramen|10654|8779|らーめん 伊藝||라멘|나카쓰|中津||||라멘이게이 ramenigei
4|curry|10666|8779|ル・マケランシュ|루・마케란슈|음식점|나카쓰|中津||||ru makeranshu
0|curry|7899|8899|Hansや食堂|Hans야식당|일식·식당|아와자|阿波座||||Hans야쇼쿠도우 hansyashokudou hansyashokudo
5|izakaya|4594|9398|あき酒場|아키사카바|이자카야|신이마미야|新今宮||||akisakaba
4|izakaya|11236|11190|焼き鳥 歩||야키토리|나카자키초|中崎町||||야키토리후 yakitorifu
4|curry|9212|9546|八百屋とごはん たかはし||일식·식당|히고바시|肥後橋|11:00-23:00|||야오야토고한타카하시 yaoyatogohantakahashi
3|cafe|10728|12596|SWEETS STREET 都島店||카페·간식|교바시|京橋||||SWEETSSTREET미야코지마텐 sweetsstreetmiyakojimaten
5|curry|4459|9617|やまかわ|야마카와|음식점|신이마미야|新今宮||||yamakawa
4|cafe|11082|9248|あぼがどや|아보가도야|카페·간식|나카쓰|中津||||abogadoya
4|cafe|11035|9226|囲茶菓家 MAR|이사카야 마루|카페·간식|나카쓰|中津||||isakaya maru 차카카MAR chakakamar
4|izakaya|11217|9671|焼鳥と焼野菜ぎんすけ 中津店||야키토리|나카쓰|中津||||야키토리토야키야사이긴스케나카츠텐 yakitoritoyakiyasaiginsukenakatsuten
2|cafe|6137|10038|WILLchá||카페·간식|난바|難波|11:00-23:00
5|curry|4193|9515|梅南茶屋||음식점|신이마미야|新今宮||||바이난차야 bainanchaya
3|curry|10705|12684|サニン食堂|사닌식당|일식·식당|교바시|京橋||||사닌쇼쿠도우 saninshokudou saninshokudo
3|curry|10878|12790|ひだまり食堂|히다마리식당|일식·식당|교바시|京橋||||히다마리쇼쿠도우 hidamarishokudou hidamarishokudo
2|cafe|7346|12031|FRUIT GARDEN 山口果物||카페·간식|다니마치로쿠초메|谷町六丁目||||FRUITGARDEN야마구치쿠다모노 fruitgardenyamaguchikudamono
4|izakaya|11041|9407|みちくさ処 ぬか||이자카야|나카쓰|中津||||미치쿠사쇼누카 michikusashonuka
4|curry|11026|9397|林家とん平||음식점|나카쓰|中津||||하야시야톤페이 hayashiyatonpei
4|curry|11026|9397|トラットリア あるふぁ|토랏토리아 아루파|이탈리안|나카쓰|中津||||torattoriaarufa
4|cafe|9183|7872|niCafe||카페·간식|신후쿠시마|新福島
0|cafe|8103|8351|ティールーム コンパス|티루무 콘파스|카페·간식|아와자|阿波座||||tirumukonpasu
4|cafe|11222|11021|Cafe Fate||카페·간식|나카자키초|中崎町||||카페
4|curry|11254|10870|ノワ・ド・ココ|노와・도・코코|프렌치|나카자키초|中崎町||||nowa do koko
0|asian|8398|8513|金福源||중식|아와자|阿波座||||키무후쿠겐 kimufukugen
0|sushi|8441|8443|鮨ざこば亭 まっちゃん||스시|아와자|阿波座||||스시자코바친맛찬 sushizakobachinmatchan
0|cafe|6977|7810|コメダ珈琲店 イオンモール大阪ドームシティ店|코메다 커피|카페·간식|시오미바시|汐見橋||||komeda komeda's coffee 코메다코히텐이온모루오오사카도무시티텐 komedakohitenionmoruoosakadomushititen komedakohitenionmoruosakadomushititen
0|ramen|7001|7824|ラーメン魁力屋 イオンモール大阪ドームシティ店|라멘 카이리키야|라멘|시오미바시|汐見橋||||ramen kairikiya 라멘사키가케료쿠야이온모루오오사카도무시티텐 ramensakigakeryokuyaionmoruoosakadomushititen ramensakigakeryokuyaionmoruosakadomushititen
0|curry|7016|7859|リンガーハット|링거하트|일식·식당|시오미바시|汐見橋|||d|ringer hut ringer hut 린가핫토 ringahatto
0|ramen|7038|7848|1968古潭|1968코탄|라멘|시오미바시|汐見橋||||1968kotan
0|meat|7049|7842|テキサスキングステーキ|테키사스킨구스테키|스테이크|시오미바시|汐見橋||||tekisasukingusuteki
0|meat|7025|7855|牛角 焼肉食堂||야키니쿠|시오미바시|汐見橋||||우시카쿠야키니쿠쇼쿠도우 ushikakuyakinikushokudou ushikakuyakinikushokudo
0|ramen|7033|7852|かな泉||우동|시오미바시|汐見橋||||카나이즈미 kanaizumi
0|cafe|8219|8253|喫茶水鯨||카페·간식|아와자|阿波座||||킷사스이쿠지라 kissasuikujira
3|asian|8740|11010|Rasa Bojun||아시안|기타하마|北浜||||라사 보준
4|ramen|11083|9271|寅虎軒||라멘|나카쓰|中津||||토라토라노키 toratoranoki
2|cafe|6560|11579|青鳥ノ間|아오토리 STUDIO|카페·간식|다니마치큐초메|谷町九丁目||||aotori studio 아오토리노칸 aotorinokan
4|curry|9164|9651|やよい軒 肥後橋店|야요이켄|일식·식당|히고바시|肥後橋|10:00-23:00|||yayoiken yayoiken 야요이노키히고바시텐 yayoinokihigobashiten
0|cafe|7543|10092|スターバックス|스타벅스|카페·간식|신사이바시|心斎橋|||d2|starbucks coffee starbucks sutabakkusu 스타밧쿠스
0|cafe|7540|10101|タリーズコーヒー|탈리스|카페·간식|신사이바시|心斎橋|||d2|tullys tully's coffee tarizu kohi 타리즈코히
3|ramen|10193|11219|土鍋うどん なかい山||우동|오기마치|扇町||||도나베우돈나카이야마 donabeudonnakaiyama
0|ramen|8645|10048|KAMUKURA||라멘|혼마치|本町||||카무쿠라
1|sushi|6849|10348|くら寿司|쿠라스시|스시|닛폰바시|近鉄日本橋|||d|kura sushi kura sushi
2|izakaya|6097|11825|すいすい|스이스이|이자카야|시텐노지마에|四天王寺前夕陽ヶ丘||||suisui
2|curry|6103|11826|鶏笑||음식점|시텐노지마에|四天王寺前夕陽ヶ丘||||니와토리에미 niwatoriemi
4|curry|9653|9537|吉野家 ドーチカ店|요시노야|음식점|기타신치|北新地|08:00-22:00|||yoshinoya yoshinoya 요시노야도치카텐 yoshinoyadochikaten
2|sushi|6438|11954|ほてい鮨|호테이스시|스시|오사카우에혼마치|大阪上本町||||hoteisushi
4|curry|11163|9423|てっぺん とさか|텟펜 토사카|음식점|나카쓰|中津||||teppentosaka
4|curry|9622|8730|吾作亭||일식·식당|후쿠시마|福島||||와레사쿠테이 waresakutei
4|meat|10093|8700|一獲||야키니쿠|후쿠시마|福島||||이치에 ichie
4|ramen|9983|9934|丸亀製麺 大阪駅前第4ビル|마루가메 제면|면 요리|히가시우메다|東梅田||||marugame seimen marugame seimen 마루가메세이멘오오사카에키마에다이4비루 marugameseimenoosakaekimaedai4biru marugameseimenosakaekimaedai4biru
3|izakaya|9551|12938|ニューツルマツ|뉴츠루마츠|이자카야|교바시|京橋||||nyutsurumatsu
3|sushi|9557|12951|う頂天||장어|교바시|京橋||||우이타다키텐 uitadakiten
3|izakaya|9568|12970|杉玉||이자카야|교바시|京橋||||스기타마 sugitama
3|izakaya|9574|12982|エビスバー|에비스바|이자카야|교바시|京橋||||ebisuba
4|cafe|10079|9603|ミスタードーナツ|미스터도넛|카페·간식|우메다|大阪梅田|||d2|mister donut mister donut 미스타도나츠 misutadonatsu
0|sushi|7687|10118|スシロー|스시로|스시|신사이바시|心斎橋|||d|sushiro sushiro
4|cafe|10435|9809|ミスタードーナツ 梅田阪急三番街ショップ|미스터도넛|카페·간식|우메다|梅田||||mister donut mister donut 미스타도나츠메다한큐산반가이숏푸 misutadonatsuumedahankyuusanbangaishoppu misutadonatsumedahankyusanbangaishoppu
0|izakaya|6642|7806|おばんざい|오반자이|이자카야|시오미바시|汐見橋|15:00-23:00|||obanzai
0|izakaya|6588|7850|よあけ|요아케|이자카야|시오미바시|汐見橋||||yoake
5|ramen|5058|9064|河童ラーメン本舗 工場店||라멘|이마미야|今宮|10:30-27:00|||캇파라멘혼포코조텐 kapparamenhonpokoujouten kapparamenhonpokojoten
0|curry|7485|10499|吉野家 東心斎橋|요시노야|음식점|나가호리바시|長堀橋||||yoshinoya yoshinoya 요시노야히가시신사이바시 yoshinoyahigashishinsaibashi
0|cafe|8674|10040|フルーツカフェ ひかり|후루츠카페 히카리|카페·간식|혼마치|本町|08:00-22:00|||furutsukafehikari
4|curry|9129|9989|LABOおPIZZA|LABO오PIZZA|이탈리안|요도야바시|淀屋橋||||laboopizza labopizza
4|ramen|9547|7829|Gobu ラーメン|Gobu 라멘|라멘|신후쿠시마|新福島||||goburamen
4|cafe|10447|9692|サブウェイ|서브웨이|카페·간식|우메다|梅田|||d|subway subway 사부웨이 sabuwei
4|cafe|10446|9683|貢茶|Gong 차|카페·간식|우메다|梅田|||d|gong cha 미츠기차 mitsugicha
4|curry|10439|9624|京都勝牛||일식·식당|우메다|梅田||||쿄토카치우시 kyoutokachiushi kyotokachiushi
4|cafe|10462|9610|スターバックス|스타벅스|카페·간식|우메다|梅田|||d10|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
4|cafe|10458|9583|貢茶|Gong 차|카페·간식|우메다|梅田|||d2|gong cha 미츠기차 mitsugicha
4|izakaya|10488|9686|HUB||이자카야|우메다|大阪梅田|||d2
4|meat|9413|8638|焼肉ホルモンまるよし精肉店 新福島店||야키니쿠|신후쿠시마|新福島||||야키니쿠호루몬마루요시세이니쿠텐신후쿠시마텐 yakinikuhorumonmaruyoshiseinikutenshinfukushimaten
4|curry|10711|11260|Gobu+||양식|덴마|天満
0|curry|7047|7807|天ぷら定食まきの||일식·식당|시오미바시|汐見橋||||텐푸라테이쇼쿠마키노 tenpurateishokumakino
0|curry|7034|7813|築地銀だこ||음식점|시오미바시|汐見橋||||치쿠치긴다코 chikuchigindako
4|curry|9423|8697|TonTonカンナム|TonTon칸나무|음식점|신후쿠시마|新福島||||tontonkannamu
4|izakaya|9429|8684|もりを|모리오|이자카야|신후쿠시마|新福島|||d|morio
4|izakaya|9606|8627|福島スイッチ||이자카야|후쿠시마|福島||||후쿠시마스잇치 fukushimasuitchi
4|izakaya|9393|8649|かたの|카타노|이자카야|신후쿠시마|新福島||||katano
4|izakaya|10955|11145|アイランドフィールド|아이란도피루도|이자카야|덴마|天満||||airandofirudo
4|curry|10953|11143|隠れ家ごはん おはな||일식·식당|덴마|天満||||카쿠레가고한오하나 kakuregagohanohana
4|meat|11054|11113|和牛焼肉 日高商店||야키니쿠|나카자키초|中崎町||||와규야키니쿠히다카쇼텐 wagyuuyakinikuhidakashouten wagyuyakinikuhidakashoten
4|curry|11054|11114|炭火焼干物定食 しんぱち食堂||일식·식당|나카자키초|中崎町||||스미비쇼호시모노테이쇼쿠신파치쇼쿠도우 sumibishouhoshimonoteishokushinpachishokudou sumibishohoshimonoteishokushinpachishokudo
4|ramen|10511|11107|ラー麺ずんどう屋||면 요리|오기마치|扇町|07:00-30:00|||라멘즌도야 ramenzundouya ramenzundoya
4|izakaya|10340|11278|大衆酒場大旦那||이자카야|덴마|天満||||타이슈사카바다이단나 taishuusakabadaidanna taishusakabadaidanna
3|izakaya|10249|11523|とりうま|토리우마|이자카야|덴마|天満||||toriuma
3|izakaya|10254|11380|とり悠||이자카야|덴마|天満||||토리유우 toriyuu toriyu
4|curry|10885|11132|hyperion||음식점|덴마|天満
4|izakaya|10887|11135|炭吟醸 天神||이자카야|덴마|天満||||스미긴조텐진 sumiginjoutenjin sumiginjotenjin
4|izakaya|10931|11119|UOZU stand||이자카야|덴마|天満||||우오즈
4|cafe|10945|11134|コロンボ|코론보|카페·간식|덴마|天満|||d|koronbo
4|izakaya|10939|11118|えびのや|에비노야|쿠시카츠|덴마|天満|||d|ebinoya
4|asian|10951|11133|老媽麻辣湯 上海生煎包||중식|덴마|天満||||로아사유샨하이세이이츠츠미 rouasayushanhaiseiitsutsumi roasayushanhaiseiitsutsumi
4|sushi|10985|11117|廻る元禄寿司||스시|덴마|天満||||메구루겐로쿠스시 megurugenrokusushi
4|asian|10953|11106|プリック 天満||아시안|덴마|天満||||푸릿쿠텐마 purikkutenma
4|cafe|10953|11105|STUDIO Jin||카페·간식|덴마|天満||||진
4|cafe|9880|9529|コメダ珈琲店 西梅田店|코메다 커피|카페·간식|니시우메다|西梅田||||komeda komeda's coffee 코메다코히텐니시우메다텐 komedakohitennishiumedaten
1|cafe|6707|10082|貢茶|Gong 차|카페·간식|난바|なんば|||d|gong cha 미츠기차 mitsugicha
1|cafe|6717|10094|ミスタードーナツ|미스터도넛|카페·간식|난바|なんば|||d|mister donut mister donut 미스타도나츠 misutadonatsu
1|curry|6696|10109|心斎橋ミツヤ|신사이바시미츠야|음식점|난바|なんば||||shinsaibashimitsuya
0|curry|8394|9746|松屋 靱本町店|마츠야|음식점|혼마치|本町||||matsuya 마쓰야 matsuya 마츠야우츠보혼마치텐 matsuyautsubohonmachiten
0|curry|8344|9368|My neighbor||음식점|혼마치|本町
0|curry|8581|10667|Koen||음식점|사카이스지혼마치|堺筋本町||||코엔
4|cafe|9919|9838|サブウェイ|서브웨이|카페·간식|기타신치|北新地|||d|subway subway 사부웨이 sabuwei
4|ramen|8881|9228|小僧までおまえか||라멘|히고바시|肥後橋||||코조마데오마에카 kozoumadeomaeka kozomadeomaeka
4|ramen|9171|9558|神虎||라멘|히고바시|肥後橋|10:00-22:30|||카미토라 kamitora
0|ramen|8570|8483|麺屋TAKA|멘야TAKA|면 요리|아와자|阿波座||||menyataka
0|izakaya|6606|7927|餃子酒場ぴたり|교자사카바피타리|이자카야|시오미바시|汐見橋|15:00-23:00|||gyouzasakabapitari gyozasakabapitari
0|izakaya|6617|7935|焼鳥きなり|야키토리키나리|야키토리|시오미바시|汐見橋||||yakitorikinari
0|okonomi|6622|7936|鉄板串焼赤羽家||오코노미·철판|시오미바시|汐見橋||||텟판쿠시야키아카하네카 teppankushiyakiakahaneka
0|ramen|6630|7941|大正庵||우동|시오미바시|汐見橋||||타이쇼안 taishouan taishoan
0|izakaya|6654|7957|大阪串カツアイワカツ|오사카쿠시카츠아이와카츠|쿠시카츠|시오미바시|汐見橋||||오오사카쿠시카츠아이와카츠 oosakakushikatsuaiwakatsu osakakushikatsuaiwakatsu
0|okonomi|6666|7965|たこやき 鉄板焼 や〜まん|타코야키 텟판야키 야〜만|오코노미·철판|시오미바시|汐見橋||||takoyakiteppanyakiya man
3|curry|7818|12558|Avocados||양식|다마쓰쿠리|玉造
4|curry|10879|10541|エタンセルクレープ|에탄세루쿠레푸|음식점|나카자키초|中崎町||||etanserukurepu
4|cafe|10877|10530|CREPe&ESPRESSO||카페·간식|나카자키초|中崎町
1|izakaya|6889|10169|鳥貴族|토리키조쿠|야키토리|난바|なんば|||d5|torikizoku torikizoku
4|izakaya|9552|8757|魚旨||이자카야|후쿠시마|福島||||사카나무네 sakanamune
2|cafe|7409|11470|日本茶バー 結音茶舗|유이온 자파네세 테아 바 & 레스토랑|카페·간식|마쓰야마치|松屋町||||yuion japanese tea bar & restaurant 닛폰차바유이온차호 nipponchabayuionchaho
4|asian|9518|8756|痺れ屋||중식|후쿠시마|福島||||시비레야 shibireya
0|izakaya|6624|7816|ハイエナハイツ|하이에나하이츠|이자카야|시오미바시|汐見橋||||haienahaitsu
0|meat|6596|7823|くじら|쿠지라|야키니쿠|시오미바시|汐見橋||||kujira
0|curry|6597|7821|大衆食堂よしのや||일식·식당|시오미바시|汐見橋||||타이슈쇼쿠도요시노야 taishuushokudouyoshinoya taishushokudoyoshinoya
0|izakaya|6608|7858|松栄||이자카야|시오미바시|汐見橋||||마츠에 matsue
4|okonomi|10477|11109|鉄板焼肉定食ホルモン食堂||오코노미·철판|오기마치|扇町||||텟판야키니쿠테이쇼쿠호루몬쇼쿠도우 teppanyakinikuteishokuhorumonshokudou teppanyakinikuteishokuhorumonshokudo
4|meat|10444|11103|しじみ焼き肉くにき|시지미야키니쿠쿠니키|야키니쿠|오기마치|扇町||||shijimiyakinikukuniki
3|curry|7369|12667|Bistro LIBERTÉ||음식점|다마쓰쿠리|玉造
4|cafe|9717|9597|サブウェイ|서브웨이|카페·간식|기타신치|北新地|||d2|subway subway 사부웨이 sabuwei
4|ramen|11282|11044|家系ラーメン口伝家||라멘|나카자키초|中崎町||||카케이라멘쿠덴카 kakeiramenkudenka
4|izakaya|11237|11109|炭火のでん|스미비노덴|이자카야|나카자키초|中崎町||||sumibinoden
4|izakaya|9633|8740|ジャックとマチルダ|잣쿠토마치루다|이자카야|후쿠시마|福島||||jakkutomachiruda
4|meat|9869|8686|藤もと||야키니쿠|후쿠시마|福島|||d|후지모토 fujimoto
4|asian|10011|8698|珉珉||중식|후쿠시마|福島|||d2
4|curry|9629|8810|Bonne Chere||프렌치|후쿠시마|福島||||본네
4|meat|10698|11167|ジャンオク 焼肉&BBQ|잔오쿠 야키니쿠&BBQ|야키니쿠|덴마|天満||||janokuyakiniku bbq
4|cafe|10098|9456|コメダ珈琲店 KITTE大阪店|코메다 커피|카페·간식|오사카|大阪||||komeda komeda's coffee 코메다코히텐KITTE오오사카텐 komedakohitenkitteoosakaten komedakohitenkitteosakaten
4|curry|9715|8732|Il Alberta||이탈리안|후쿠시마|福島
4|sushi|9682|8753|スシロー 福島ラグザ阪神店|스시로|스시|후쿠시마|福島||||sushiro sushiro 스시로후쿠시마라구자한신텐 sushirofukushimaraguzahanshinten
4|curry|9637|8731|CURRY ATELIER HIPPO||카레|후쿠시마|福島||||카레 힛포
4|asian|9622|8732|Korea DAK HANMARI 福島駅前店||한식|후쿠시마|福島||||KoreaDAKHANMARI후쿠시마에키마에텐 koreadakhanmarifukushimaekimaeten
4|sushi|9612|8734|丸市寿司||스시|후쿠시마|福島||||마루이치스시 maruichisushi
4|curry|9601|8730|炭味旬菜収穫||음식점|후쿠시마|福島||||스미미슌사이슈카쿠 sumimishunsaishuukaku sumimishunsaishukaku
4|asian|9591|8738|多幸屋4組||중식|후쿠시마|福島||||타코야4쿠미 takouya4kumi takoya4kumi
4|ramen|9675|8965|かんさい|칸사이|우동|후쿠시마|福島||||kansai
4|curry|9652|8908|魚丼 福島店|우오돈|음식점|후쿠시마|福島||||uodon 사카나돈부리후쿠시마텐 sakanadonburifukushimaten
4|meat|9623|8737|焼肉ごっちゃん|야키니쿠곳찬|야키니쿠|후쿠시마|福島||||yakinikugotchan
4|izakaya|9173|9565|一休||이자카야|히고바시|肥後橋|||d|잇큐우 ikkyuu ikkyu
4|izakaya|9178|9569|焼鳥と釜めしくちふね||야키토리|히고바시|肥後橋|17:00-28:00|||야키토리토카마메시쿠치후네 yakitoritokamameshikuchifune
4|meat|9174|9570|焼肉まる八||야키니쿠|히고바시|肥後橋||||야키니쿠마루하치 yakinikumaruhachi
4|izakaya|9199|9594|鶴乃物語||이자카야|히고바시|肥後橋||||츠루모노가타리 tsurumonogatari
4|asian|9617|9017|Neo Thai||아시안|후쿠시마|福島||||네오
4|meat|9600|9014|焼肉丑乃匠||야키니쿠|후쿠시마|福島||||야키니쿠시타쿠미 yakinikuushitakumi yakinikushitakumi
4|meat|9582|8981|焼肉たんぺい|야키니쿠탄페이|야키니쿠|후쿠시마|福島||||tanoei yakinikutanpei
4|asian|9553|8927|KOREAN DINING SOOT||한식|후쿠시마|福島||||코레안 다이닝
4|izakaya|9463|8668|鳥焼き処誠平鳥||이자카야|신후쿠시마|新福島||||토리야키쇼마코토히라토리 toriyakishomakotohiratori
4|sushi|9518|8900|海鮮創作くり木||해산물|후쿠시마|福島||||카이센소사쿠쿠리키 kaisensousakukuriki kaisensosakukuriki
4|cafe|9570|8867|studio coote cafe||카페·간식|후쿠시마|福島||||카페
4|curry|9573|8854|Bistro café eS||음식점|후쿠시마|福島
4|asian|9563|8818|韓国料理チヂミ 福島店|한국요리치지미|한식|후쿠시마|福島||||칸코쿠료리치지미후쿠시마텐 kankokuryourichijimifukushimaten kankokuryorichijimifukushimaten
4|meat|9544|8785|牛語||야키니쿠|후쿠시마|福島||||우시고 ushigo
4|curry|9538|8771|おお㐂||일식·식당|후쿠시마|福島||||오오
4|curry|9534|8771|たいよう弐||음식점|후쿠시마|福島||||타이요우 taiyou taiyo
4|meat|9526|8773|炭火焼肉ここから屋|스미비야키니쿠코코카라야|야키니쿠|후쿠시마|福島||||sumibiyakinikukokokaraya
4|curry|9428|8677|ビストロKAI|비스토로KAI|프렌치|신후쿠시마|新福島||||bisutorokai
4|ramen|9419|8665|油そばA|아부라소바A|라멘|신후쿠시마|新福島||||aburasobaa
4|izakaya|9419|8660|炭焼と釜めしながしま||이자카야|신후쿠시마|新福島||||스미야키토카마메시나가시마 sumiyakitokamameshinagashima
4|curry|9466|8668|ブドウヤ 福島店|부도우야|이탈리안|신후쿠시마|新福島|17:00-23:00|||부도야후쿠시마텐 budouyafukushimaten budoyafukushimaten
4|izakaya|9471|8669|天ぷら番長||이자카야|신후쿠시마|新福島||||텐푸라반초우 tenpurabanchou tenpurabancho
4|izakaya|9473|8656|立呑ぽっぽ亭||이자카야|신후쿠시마|新福島|17:00-24:00|||타츠폿포테이 tatsupoppotei
4|izakaya|9497|8672|大衆酒場うおまるスタンド||이자카야|신후쿠시마|新福島|17:00-29:00|||타이슈사카바우오마루스탄도 taishuusakabauomarusutando taishusakabauomarusutando
4|izakaya|9495|8654|多幸屋 本店||이자카야|신후쿠시마|新福島||||타코야혼텐 takouyahonten takoyahonten
4|ramen|9517|8664|豚骨RAMEN||라멘|후쿠시마|福島|12:00-14:30,18:00-25:00|||부타보네RAMEN butaboneramen
4|izakaya|9518|8669|ハイボール酒場Vintage|하이보루사카바Vintage|이자카야|후쿠시마|福島||||haiborusakabavintage
4|sushi|9520|8673|鮮魚寿司双葉||스시|후쿠시마|福島||||센교스시후타바 sengyosushifutaba
4|curry|9533|8753|新世界もつ鍋屋 福島店||일식·식당|후쿠시마|福島|17:00-26:00|||신세카이모츠나베야후쿠시마텐 shinsekaimotsunabeyafukushimaten
4|ramen|9498|8811|大ちゃんラーメン||라멘|후쿠시마|福島|11:30-16:00,18:00-22:00|||다이찬라멘 daichanramen
4|ramen|9504|8866|豚骨まぜそばKOZOU+||라멘|후쿠시마|福島|11:00-14:30,18:00-21:30|||부타보네마제소바KOZOU+ butabonemazesobakozou butabonemazesobakozo
4|curry|9523|8869|REGALO||이탈리안|후쿠시마|福島|||d
4|izakaya|9521|8862|炭火焼き鳥鶏と畑||야키토리|후쿠시마|福島||||스미비야키토리니와토리토하타케 sumibiyakitoriniwatoritohatake
4|meat|9511|8848|そこに肉はあるんか 福島店||야키니쿠|후쿠시마|福島||||소코니니쿠하아룬카후쿠시마텐 sokoninikuhaarunkafukushimaten
4|curry|9481|8798|和Bistroくり木||음식점|후쿠시마|福島||||카즈Bistro쿠리키 kazubistrokuriki
4|meat|9447|8772|牛べえ|규베|야키니쿠|후쿠시마|福島||||gyube 우시베에 ushibee
4|sushi|9439|8776|寿司福島|스시 후쿠시마|스시|후쿠시마|福島||||sushi fukushima
4|okonomi|9423|8782|たこやきえいちゃん|타코야키에이찬|타코야키|후쿠시마|福島||||takoyakieichan
4|izakaya|9434|8736|闘鶏 福島店||이자카야|후쿠시마|福島|16:00-24:00|||토케이후쿠시마텐 toukeifukushimaten tokeifukushimaten
4|cafe|9455|8729|GRACE MAN CAFE||카페·간식|후쿠시마|福島|10:00-20:00|||만 카페
3|cafe|9218|11510|RJ Cafe||카페·간식|덴마바시|天満橋||||카페
4|curry|9088|9331|Raja & Cafe Curry & Nan||카레|히고바시|肥後橋||||라자 카페 카레 난
3|curry|10411|12273|Sakuranomiya Mart And Khaja Ghar||음식점|덴마|天満||||사쿠라노미야
3|curry|9009|11562|Trattoria orbita||이탈리안|덴마바시|天満橋
3|curry|9485|11486|ほっかほっか亭|홋카 홋카 테이|일식·식당|오사카텐만구|大阪天満宮|||d|hokka hokka tei 홋카홋카친 hokkahokkachin
3|curry|9271|11542|ル|루|음식점|덴마바시|天満橋
4|cafe|9237|10053|タリーズコーヒー|탈리스|카페·간식|요도야바시|淀屋橋|07:00-21:00||d2|tullys tully's coffee 타리즈코히 tarizukohi
4|curry|9093|9996|和食うおまん|와쇼쿠우오만|일식·식당|요도야바시|淀屋橋||||와쇼쿠오만 washokuuoman washokuoman
4|curry|9088|10006|串あげもの旬s||일식·식당|요도야바시|淀屋橋||||쿠시아게모노슌s kushiagemonoshuns
4|cafe|9107|10043|玄三庵||카페·간식|요도야바시|淀屋橋||||겐산안 gensanan
4|asian|9122|10059|ベトナム料理インドシナ|베토나무요리인도시나|아시안|요도야바시|淀屋橋||||베토나무료리인도시나 betonamuryouriindoshina betonamuryoriindoshina
4|izakaya|9168|10281|わが蔵||이자카야|요도야바시|淀屋橋||||와가조우 wagazou wagazo
4|okonomi|9154|10283|たこ焼き酒場たこ太||타코야키|요도야바시|淀屋橋||||타코야키사카바타코후토시 takoyakisakabatakofutoshi
4|curry|9131|10358|清楽亭||카레|요도야바시|淀屋橋||||키요라쿠테이 kiyorakutei
4|curry|9127|10359|うめちゃん弁当||음식점|요도야바시|淀屋橋||||우메찬벤토우 umechanbentou umechanbento
3|ramen|9162|10777|EMBERAMENT Coffee||라멘|기타하마|北浜|09:00-18:00|||커피
3|curry|9185|10712|yu-ma||이탈리안|기타하마|北浜
3|curry|9113|10650|たことたい|타코토타이|음식점|기타하마|北浜||||takototai
3|izakaya|9110|10591|南禅||이자카야|기타하마|北浜||||미나미젠 minamizen
3|curry|9206|10623|ARIA||이탈리안|나니와바시|なにわ橋||||아리아
4|cafe|9222|10481|MOUNT||카페·간식|나니와바시|なにわ橋
4|curry|9178|10357|和らぎ処一||음식점|요도야바시|淀屋橋||||야와라기쇼이치 yawaragishoichi
3|curry|9219|11556|THE 9X Osaka||음식점|덴마바시|天満橋||||오사카
4|izakaya|9161|10357|しゃかりきコロンブス|샤카리키코론부스|이자카야|요도야바시|淀屋橋||||shakarikikoronbusu
3|curry|9160|10782|OXYMORON||카레|기타하마|北浜
3|asian|9007|11566|イチサン|이치산|한식|덴마바시|天満橋|17:00-24:00|||ichisan
3|curry|9010|11525|円満食堂||일식·식당|덴마바시|天満橋|16:00-26:00|||엔만쇼쿠도우 enmanshokudou enmanshokudo
3|izakaya|9022|11425|ぼんくら酒場|본쿠라사카바|이자카야|덴마바시|天満橋||||bonkurasakaba
3|asian|9026|11391|Shreepech||아시안|덴마바시|天満橋
3|izakaya|9107|10912|PARKING||이자카야|기타하마|北浜
4|curry|10870|11134|いずみヌードル＆カリー 天神橋店|이즈미 Noodle & 카레 텐진바시 텐|카레|덴마|天満||||izumi noodle & curry tenjinbashi ten 이즈미누도루&카리텐진바시텐 izuminudoru karitenjinbashiten
4|cafe|10267|9426|スターバックス|스타벅스|카페·간식|오사카|大阪|||d3|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
4|cafe|10312|9507|スターバックス|스타벅스|카페·간식|오사카|大阪|||d4|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
3|curry|8880|10549|南イタリア料理|Piccolo 몬도|이탈리안|기타하마|北浜||||piccolo mondo 미나미이타리아료리 minamiitariaryouri minamiitariaryori
4|cafe|10101|9671|ドトールコーヒーショップ 阪神大阪梅田駅店|도토루|카페·간식|우메다|大阪梅田||||doutor doutor coffee shop 도토루코히숏푸한신오오사카우메다에키텐 dotorukohishoppuhanshinoosakaumedaekiten dotorukohishoppuhanshinosakaumedaekiten
4|cafe|10041|9713|Godiva café||카페·간식|우메다|大阪梅田
0|curry|7501|7846|FRIED DINER FUKUDA||음식점|니시나가호리|西長堀||||후쿠다
0|ramen|7681|7922|豚骨ラーメン南北東礼西||라멘|니시나가호리|西長堀||||부타보네라멘미나미호쿠토레이니시 butaboneramenminamihokutoureinishi butaboneramenminamihokutoreinishi
0|izakaya|7437|7801|九条トリコ||이자카야|니시나가호리|西長堀||||큐조토리코 kyuujoutoriko kyujotoriko
0|ramen|7748|7950|ラーメンきらく|라멘키라쿠|라멘|니시나가호리|西長堀||||ramenkiraku
0|ramen|7671|7919|麺処天川||면 요리|니시나가호리|西長堀||||멘쇼아마카와 menshoamakawa
0|cafe|7622|7856|日本一喫茶||카페·간식|니시나가호리|西長堀||||닛폰이치킷사 nipponichikissa
0|curry|7686|10449|キッチンオリジン 南船場店|킷친오리진|일식·식당|나가호리바시|長堀橋||||kitchen origin 킷친오리진미나미센바텐 kitchinorijinminamisenbaten
4|izakaya|9655|8635|やきとりまさや 福島店|야키토리마사야|야키토리|후쿠시마|福島||||야키토리마사야후쿠시마텐 yakitorimasayafukushimaten
4|meat|9668|8576|若葉屋 福島店||야키니쿠|후쿠시마|福島||||와카바야후쿠시마텐 wakabayafukushimaten
4|izakaya|9679|8592|地魚屋台とっつぁん||이자카야|후쿠시마|福島|||d|치교야타이톳츠안 chigyoyataitottsan
4|cafe|9732|8848|OHANABATAKE||카페·간식|후쿠시마|福島||||오하나바타케
4|asian|9688|8662|餃子のかっちゃん|교자노캇찬|교자|후쿠시마|福島||||gyouzanokatchan gyozanokatchan
4|meat|9682|8648|銘家焼肉豚美 福島店||야키니쿠|후쿠시마|福島||||메이카야키니쿠부타비후쿠시마텐 meikayakinikubutabifukushimaten
4|curry|9693|8621|もんじゃ加とう||음식점|후쿠시마|福島||||몬자카토우 monjakatou monjakato
4|curry|9677|8636|あたりや食堂|아타리야식당|일식·식당|후쿠시마|福島||||아타리야쇼쿠도우 atariyashokudou atariyashokudo
4|izakaya|9698|8631|新時代||이자카야|후쿠시마|福島|||d|신지다이 shinjidai
4|izakaya|9702|8638|ヒンジ|힌지|이자카야|후쿠시마|福島||||hinji
4|curry|9686|8657|HANDS||음식점|후쿠시마|福島
4|curry|10885|9043|縁日和||음식점|나카쓰|中津||||엔히요리 enhiyori
2|cafe|6657|11866|クマの手カフェ||카페·간식|다니마치큐초메|谷町九丁目||||쿠마노테카페 kumanotekafe
2|cafe|6682|11871|AMARELO COFFEE||카페·간식|다니마치큐초메|谷町九丁目||||커피
2|sushi|6646|11964|はな|하나|스시|오사카우에혼마치|大阪上本町||||hana
4|asian|9693|8757|福の虎||중식|후쿠시마|福島||||후쿠노토라 fukunotora
2|cafe|5990|10153|タリーズコーヒー|탈리스|카페·간식|난바|難波|||d4|tullys tully's coffee 타리즈코히 tarizukohi
2|meat|6352|10096|バーガーキング|버거킹|버거|난바|難波|||d|burger king burger king 바가킨구 bagakingu
1|meat|6554|10130|モスバーガー|모스버거|버거|난바|なんば|||d|mos burger mos burger 모스바가 mosubaga
1|curry|6706|10241|英國屋||음식점|난바|なんば||||에이쿠니야 eikuniya
2|cafe|6511|10349|タリーズコーヒー|탈리스|카페·간식|난바|難波|||d5|tullys tully's coffee 타리즈코히 tarizukohi
2|asian|6501|10363|餃子の王将|교자노오쇼|교자|난바|難波|||d4|gyoza no ohsho osho 오쇼 gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
2|izakaya|6534|10320|たよし|타요시|이자카야|난바|難波||||tayoshi
4|izakaya|11082|9898|焼鳥 えんや|야키토리 엔야|야키토리|나카쓰|中津||||yakitorienya
2|curry|7331|11707|Panena||음식점|다니마치로쿠초메|谷町六丁目||||파네나
2|asian|6544|11839|豊満園||중식|오사카우에혼마치|大阪上本町||||호만엔 houmanen homanen
2|cafe|6556|11854|珈琲館 於巣路||카페·간식|오사카우에혼마치|大阪上本町||||코히칸스로 kohikansuro
4|curry|10440|9065|CoCo壱番屋|코코이치방야|카레|오사카|大阪|||d|coco ichibanya coco ichibanya CoCo이치반야
4|meat|10316|8757|肉割烹 とらいち||야키니쿠|후쿠시마|福島||||니쿠캇포토라이치 nikukappoutoraichi nikukappotoraichi
4|curry|10388|9055|ほっかほっか亭 大淀南店|홋카 홋카 테이|일식·식당|오사카|大阪|09:00-21:00|||hokka hokka tei 홋카홋카친오오요도미나미텐 hokkahokkachinooyodominamiten hokkahokkachinoyodominamiten
4|cafe|10230|9513|貢茶|Gong 차|카페·간식|오사카|大阪|||d|gong cha 미츠기차 mitsugicha
4|cafe|10231|9500|サブウェイ|서브웨이|카페·간식|오사카|大阪|||d|subway subway 사부웨이 sabuwei
4|meat|10290|9559|マクドナルド ルクア大阪店|맥도날드|버거|오사카|大阪|07:00-23:00|||mcdonalds mcdonald's 마쿠도나루도루쿠아오오사카텐 makudonarudorukuaoosakaten makudonarudorukuaosakaten
4|cafe|10303|9550|貢茶|Gong 차|카페·간식|오사카|大阪|||d2|gong cha 미츠기차 mitsugicha
0|asian|6469|7837|餃子の王将 大正店|교자노오쇼|교자|시오미바시|汐見橋||||gyoza no ohsho osho 오쇼 ohsho gyoza no ohsho 교자노오쇼타이쇼텐 gyouzanooushoutaishouten gyozanoushotaishoten
5|meat|4885|11280|びっくりドンキー|빗쿠리동키|버거|텐노지|天王寺|10:00-26:00||d|bikkuri donkey bikkuri donkey bikkuri donki 빗쿠리돈키
5|curry|4857|11915|デニーズ|데니즈|양식|텐노지|天王寺||||denny's denizu
4|curry|11214|10722|お食事処 きよみ||일식·식당|나카자키초|中崎町||||오쇼쿠지쇼키요미 oshokujishokiyomi
4|ramen|11206|10667|ひろ富||면 요리|나카자키초|中崎町||||히로토미 hirotomi
4|asian|11109|10509|一品香||중식|나카자키초|中崎町||||잇핀코우 ippinkou ippinko
4|curry|10993|10391|狸狸亭||음식점|나카자키초|中崎町|||d|ponpocotei 타누키타누키테이 tanukitanukitei
4|curry|10372|10097|ケンタッキーフライドチキン|KFC|음식점|우메다|大阪梅田|||d|kfc kentucky 켄터키 kfc kentakki furaidochikin 켄탓키후라이도치킨
4|asian|11261|10903|幸太楼||중식|나카자키초|中崎町||||사이와이후토시로우 saiwaifutoshirou saiwaifutoshiro
4|izakaya|11347|10723|Pao福 天神橋筋六丁目店||이자카야|나카자키초|中崎町|17:00-23:00|||Pao후쿠텐진바시스지로쿠초메텐 paofukutenjinbashisujirokuchoumeten paofukutenjinbashisujirokuchometen
4|curry|11166|10110|北京料理酒家 菊華||음식점|나카쓰|中津||||페킨료리슈카키쿠하나 pekinryourishukakikuhana pekinryorishukakikuhana
4|asian|10776|10951|カンティプール|칸티푸루|아시안|나카자키초|中崎町||||kantipuru
4|izakaya|10738|10829|くすのき|쿠스노키|이자카야|나카자키초|中崎町||||kusunoki
3|curry|9401|12405|ザ・ガーデンオリエンタル・大阪|자・가덴오리엔타루・오사카|음식점|오사카조키타즈메|大阪城北詰||||자・가덴오리엔타루・오오사카 za gadenorientaru oosaka za gadenorientaru osaka
4|cafe|10644|11148|MORDEN||카페·간식|덴마|天満
4|asian|10620|11146|餃子の王将|교자노오쇼|교자|덴마|天満|||d2|gyoza no ohsho osho 오쇼 gyoza no ohsho gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
4|ramen|10624|11107|麺や天四郎||면 요리|덴마|天満||||멘야텐욘로우 menyatenyonrou menyatenyonro
4|sushi|10870|11163|すし政||스시|덴마|天満|||d2|스시세이 sushisei
4|meat|10601|10956|炭火焼肉吟味屋||야키니쿠|오기마치|扇町||||스미비야키니쿠긴미야 sumibiyakinikuginmiya
1|sushi|6528|10214|市場ずし|시장즈시|스시|난바|難波||||시조즈시 shijouzushi shijozushi
4|izakaya|10027|10069|ニュー ミュンヘン|뉴 뮨헨|이자카야|히가시우메다|東梅田||||new munich nyumyunhen
4|cafe|11137|11113|タイムリー|타이무리|카페·간식|나카자키초|中崎町||||taimuri
4|curry|11297|11124|レストラン利樹||음식점|나카자키초|中崎町||||레스토란토시키 resutorantoshiki
4|izakaya|11030|11348|居酒屋あいうえお|이자카야아이우에오|이자카야|덴마|天満||||izakayaaiueo
3|meat|10865|11729|焼肉きんぐ 大阪都島通り店|야키니쿠킨구|야키니쿠|덴마|天満||||yakiniku king 야키니쿠킨구오오사카미야코지마도오리텐 yakinikukinguoosakamiyakojimadooriten yakinikukinguosakamiyakojimadoriten
4|ramen|11000|11597|げん家ラーメン 天六国分寺店||라멘|덴마|天満||||겐카라멘텐로쿠코쿠분지텐 genkaramentenrokukokubunjiten
3|meat|10873|12602|マクドナルド 都島駅前店|맥도날드|버거|교바시|京橋|06:30-23:00|||mcdonalds mcdonald's makudonarudo 마쿠도나루도미야코지마에키마에텐 makudonarudomiyakojimaekimaeten
3|asian|9952|11174|マシ亭||한식|미나미모리마치|南森町||||마시테이 mashitei
3|sushi|9985|11174|丸万寿司||스시|미나미모리마치|南森町|||d|마루만스시 marumansushi
3|ramen|9911|11354|長浜らーめん||라멘|오사카텐만구|大阪天満宮||||나가하마라멘 nagahamaramen
4|ramen|10984|11388|笑麺亭||면 요리|덴마|天満||||에미멘테이 emimentei
2|meat|6464|10409|五苑||야키니쿠|난바|難波||||고엔 goen
4|ramen|10967|11537|天下一品|텐카잇핀|라멘|덴마|天満|||d|tenkaippin tenka ippin
4|izakaya|10546|11184|ごっつ|곳츠|이자카야|덴마|天満||||gottsu
2|izakaya|6740|10438|正宗屋||이자카야|닛폰바시|近鉄日本橋||||마사무네야 masamuneya
4|curry|10700|11314|墨国回転鶏料理||음식점|덴마|天満||||보쿠코쿠카이텐니와토리료리 bokukokukaitenniwatoriryouri bokukokukaitenniwatoriryori
1|curry|6513|10001|松屋 南海難波店|마츠야|음식점|난바|なんば||||matsuya 마쓰야 matsuya matsuya 마츠야난카이난바텐 matsuyanankainanbaten
4|izakaya|9743|8630|居酒屋大黒||이자카야|후쿠시마|福島||||이자카야다이코쿠 izakayadaikoku
2|sushi|6886|10588|かに道楽|카니 도라쿠|해산물|닛폰바시|日本橋||||kani douraku kanidoraku
4|cafe|11237|9376|42195 COFFEE||카페·간식|나카쓰|中津||||커피
3|curry|9848|12152|旧桜宮公会堂||음식점|오사카조키타즈메|大阪城北詰||||큐사쿠라미야코카이도우 kyuusakuramiyakoukaidou kyusakuramiyakokaido
4|cafe|11214|9214|珈琲人||카페·간식|나카쓰|中津||||코히진 kohijin
4|izakaya|11241|9249|ドラキチ|도라키치|이자카야|나카쓰|中津||||dorakichi
4|cafe|11189|9069|タニ|타니|카페·간식|나카쓰|中津|||d|tani
4|cafe|9960|8689|ピノキオ|피노키오|카페·간식|후쿠시마|福島|||d|ponokio pinokio
3|curry|9254|10818|Reverside Grill & BEER GARDEN||양식|기타하마|北浜||||reverside grill & beer garden
3|curry|9022|10728|やよい軒|야요이켄|일식·식당|기타하마|北浜|||d|yayoiken yayoiken 야요이노키 yayoinoki
3|curry|8964|10416|高麗橋 吉兆 本店||일식·식당|기타하마|北浜||||코라이바시킷초혼텐 kouraibashikitchouhonten koraibashikitchohonten
3|izakaya|9007|11545|松崎屋||이자카야|덴마바시|天満橋|||d|마츠자키야 matsuzakiya
4|izakaya|8907|9754|ペッシェ nitro|펫셰 nitro|이자카야|히고바시|肥後橋||||pesshenitro
0|ramen|8712|9873|美々卯本店||우동|혼마치|本町||||요시々우혼텐 yoshi uhonten
0|okonomi|7044|9801|わなか|와나카|타코야키|난바|大阪難波|||d2|wanaka
2|curry|7368|11280|えび亭||음식점|마쓰야마치|松屋町|11:30-14:00,18:00-22:00|||에비테이 ebitei
4|izakaya|9636|8771|立ち飲み居酒屋 「うおずみさん」||이자카야|후쿠시마|福島||||타치노미이자카야「우오즈미산」 tachinomiizakaya uozumisan
2|curry|7377|11657|興隆園||음식점|다니마치로쿠초메|谷町六丁目||||코류엔 kouryuuen koryuen
4|curry|9572|8807|CRAZY TACOS||음식점|후쿠시마|福島
4|curry|9228|9499|播鳥||음식점|히고바시|肥後橋|||d|토리 tori
5|sushi|5816|9814|くら寿司 なんば元町店|쿠라스시|스시|다이코쿠초|大国町||||kura sushi kura sushi 쿠라스시난바모토마치텐 kurasushinanbamotomachiten
3|curry|10379|12106|Mike's Slice of Detroit||음식점|덴마|天満||||미케
3|meat|10915|12685|焼肉ホルモンまるよし精肉店 都島店||야키니쿠|교바시|京橋||||야키니쿠호루몬마루요시세이니쿠텐미야코지마텐 yakinikuhorumonmaruyoshiseinikutenmiyakojimaten
3|sushi|10798|12616|はま寿司 都島本通店|하마스시|스시|교바시|京橋||||hama sushi hamasushi 하마스시미야코지마혼도오리텐 hamasushimiyakojimahondooriten hamasushimiyakojimahondoriten
3|ramen|10774|12618|じげもんちゃんぽん 都島店|지게몬찬폰|라멘|교바시|京橋||||지게몬찬폰미야코지마텐 jigemonchanponmiyakojimaten
3|asian|10866|12902|YOGI KITCHEN||아시안|교바시|京橋||||요기 키친
3|sushi|10869|12833|すし中||스시|교바시|京橋||||스시추우 sushichuu sushichu
3|izakaya|10618|12923|美ら島真心||이자카야|교바시|京橋||||비라토마고코로 biratoumagokoro biratomagokoro
3|ramen|7294|12479|らーめん風ちゃん|라멘후찬|라멘|다마쓰쿠리|玉造||||ramenfuuchan ramenfuchan
3|cafe|7297|12485|こちかぜ|코치카제|카페·간식|다마쓰쿠리|玉造||||kotikaze kochikaze
5|ramen|4893|12410|ふく流らーめん轍 総本家||라멘|데라다초|寺田町|11:30-15:00,18:00-22:30|||후쿠류라멘와다치소혼케 fukuryuuramenwadachisouhonke fukuryuramenwadachisohonke
5|cafe|5403|12529|コーヒーマーケット|코히마켓토|카페·간식|데라다초|寺田町||||kohimaketto
2|ramen|5908|11707|夕陽ケ丘 更科||면 요리|시텐노지마에|四天王寺前夕陽ヶ丘||||유히가오카사라시나 yuuhigaokasarashina yuhigaokasarashina
2|curry|6738|11985|木曽路|키소지|일식·식당|오사카우에혼마치|大阪上本町|||d|kisoji 키소로 kisoro
3|curry|9280|10590|GARB weeks||이탈리안|나니와바시|なにわ橋|11:30-15:00,17:30-22:30
2|meat|6624|12575|海南亭||스테이크|오사카우에혼마치|大阪上本町||||카이난테이 kainantei
0|curry|7216|8489|LAMPE||음식점|니시나가호리|西長堀
0|curry|7411|9351|カレー屋さん|카레야산|카레|니시오하시|西大橋||||kareyasan
4|cafe|8691|7991|あとりえ カフェ ...With me|아토리에 카페 ...With me|카페·간식|나카노시마|中之島||||atoriekafe withme
5|cafe|5864|12885|葉菜茶||카페·간식|오사카우에혼마치|大阪上本町||||하사이차 hasaicha
0|asian|6662|7970|Yatara Spice||아시안|시오미바시|汐見橋||||야타라
5|sushi|5023|8491|くら寿司|쿠라스시|스시|이마미야|今宮|||d|kura sushi kurazushi
5|curry|4857|12995|すっぽん料理 豊水||음식점|데라다초|寺田町||||슷폰료리호스이 supponryourihousui supponryorihosui
5|curry|4802|12448|すき家 寺田町駅前店|스키야|음식점|데라다초|寺田町||||sukiya sukiya sukiya sukiya 스키카테라다마치에키마에텐 sukikateradamachiekimaeten
5|curry|4676|12659|まるてん|마루텐|음식점|데라다초|寺田町||||maruten
5|cafe|4795|11243|タリーズコーヒー 天王寺公園店|탈리스|카페·간식|텐노지|天王寺||||tullys tully's coffee 타리즈코히텐노지코엔텐 tarizukohitennoujikouenten tarizukohitennojikoenten
2|curry|6567|12891|はりまや|하리마야|일식·식당|오사카우에혼마치|大阪上本町|||d|harimaya
5|meat|4813|11403|ゼッテリア|롯데리아|버거|텐노지|天王寺|07:00-23:00||d|lotteria zetteria 젯테리아
5|meat|4812|11386|マクドナルド|맥도날드|버거|텐노지|天王寺|||d|mcdonalds mcdonald's makudonarudo 마쿠도나루도
4|curry|11166|9640|TXAGORVA||양식|나카쓰|中津
4|meat|10873|10883|ろうす亭||야키니쿠|나카자키초|中崎町||||로스친 rousuchin rosuchin
4|curry|10875|10862|可真人|카마도|음식점|나카자키초|中崎町||||카신진 kashinjin
3|curry|10823|12570|Spain Bar LIBERTAD||양식|교바시|京橋||||바
3|izakaya|10828|12568|彩鳥亭||이자카야|교바시|京橋||||아야토리테이 ayatoritei
3|curry|10768|12634|すき家 都島本通店|스키야|음식점|교바시|京橋||||sukiya sukiya sukiya 스키카미야코지마혼도오리텐 sukikamiyakojimahondooriten sukikamiyakojimahondoriten
3|cafe|10766|12650|チンしてごちそう♪なまけものカフェ|친시테고치소♪나마케모노카페|카페·간식|교바시|京橋||||chinshitegochisou namakemonokafe chinshitegochiso namakemonokafe
0|curry|6755|7893|PIZZERIA DA DOTS||음식점|시오미바시|汐見橋||||핏제리아
3|okonomi|10446|12646|KOTE||오코노미·철판|교바시|京橋||||코테
3|curry|10443|12646|TAMOR||음식점|교바시|京橋
3|curry|10761|12513|スパイスカレーミルズ 大阪店|스파이스카레미루즈|카레|덴마|天満||||스파이스카레미루즈오오사카텐 supaisukaremiruzuoosakaten supaisukaremiruzuosakaten
3|curry|10248|12752|弁当屋||일식·식당|교바시|京橋||||벤토야 bentouya bentoya
4|meat|10466|8159|マクドナルド 大阪大淀店|맥도날드|버거|후쿠시마|福島||||mcdonalds mcdonald's 마쿠도나루도오오사카오오요도텐 makudonarudooosakaooyodoten makudonarudoosakaoyodoten
3|meat|9191|13085|マクドナルド|맥도날드|버거|오사카비즈니스파크|大阪ビジネスパーク|||d|mcdonalds mcdonald's makudonarudo 마쿠도나루도
3|meat|9269|13141|マクドナルド|맥도날드|버거|오사카비즈니스파크|大阪ビジネスパーク|||d2|mcdonalds mcdonald's makudonarudo 마쿠도나루도
3|cafe|9254|13169|Pronto ＯＢＰ店||카페·간식|오사카비즈니스파크|大阪ビジネスパーク|07:00-18:00|||pronto puronto prontoobpten prontobpten
3|cafe|9271|13170|サブウェイ|서브웨이|카페·간식|오사카비즈니스파크|大阪ビジネスパーク|||d|subway subway sabuwei 사부웨이
3|asian|9651|13187|リトルバンコク|리토루반코쿠|아시안|교바시|京橋||||ritorubankoku
3|cafe|8101|14442|Sancafe||카페·간식|모리노미야|森ノ宮
3|izakaya|8145|14449|こころ|코코로|이자카야|모리노미야|森ノ宮|||d|kokoro
3|cafe|7887|14411|ちゃちゃ|차차|카페·간식|모리노미야|森ノ宮||||cha-cha-maru
3|izakaya|8014|14429|焼とり吉鳥||이자카야|모리노미야|森ノ宮||||야키토리키치토리 yakitorikichitori
3|asian|7883|14410|餃子の王将|교자노오쇼|교자|모리노미야|森ノ宮|11:00-15:00,17:00-22:00||d2|gyoza no ohsho osho 오쇼 gyoza no ohsho 교자노오쇼우 gyouzanooushou gyozanousho
3|meat|8123|13248|モスバーガー|모스버거|버거|모리노미야|森ノ宮|||d|mos burger mos burger 모스바가 mosubaga
3|curry|8029|13366|松屋 森ノ宮店|마츠야|음식점|모리노미야|森ノ宮||||matsuya 마쓰야 matsuya matsuya 마츠야모리노미야텐 matsuyamorinomiyaten
3|meat|8116|14302|八剣伝|핫켄덴|야키니쿠|모리노미야|森ノ宮|||d|hakkenden 야츠루기츠타에 yatsurugitsutae
3|curry|8119|14249|ど鍋や||음식점|모리노미야|森ノ宮||||도나베야 donabeya
3|curry|8052|14429|じゃんぼ総本店||음식점|모리노미야|森ノ宮|||d|잔보소혼텐 janbosouhonten janbosohonten
3|curry|9682|13291|松屋 京橋南店|마츠야|음식점|교바시|京橋||||matsuya 마쓰야 matsuya matsuya 마츠야쿄바시미나미텐 matsuyakyoubashiminamiten matsuyakyobashiminamiten
3|izakaya|9695|13352|勝男||이자카야|교바시|京橋|||d|카츠오 katsuo
3|cafe|8109|13133|コメダ珈琲店|코메다 커피|카페·간식|모리노미야|森ノ宮|||d|komeda komeda's coffee 코메다코히텐 komedakohiten
3|cafe|9171|13106|スターバックス ＯＢＰ松下ＩＭＰビル店|스타벅스|카페·간식|오사카비즈니스파크|大阪ビジネスパーク||||starbucks coffee starbucks 스타밧쿠스OBP마츠시타IMP비루텐 sutabakkusuobpmatsushitaimpbiruten
3|cafe|9197|13353|シアトルズベストコーヒー OBP店|시아토루즈베스토코히|카페·간식|오사카비즈니스파크|大阪ビジネスパーク||||seattle's best coffee 시아토루즈베스토코히OBP텐 shiatoruzubesutokohiobpten
3|cafe|9176|13054|Gloria Jean's 大阪IMP店||카페·간식|오사카비즈니스파크|大阪ビジネスパーク||||gloria jean's coffees GloriaJean's오오사카IMP텐 gloriajean soosakaimpten gloriajean sosakaimpten
3|cafe|9368|13239|CAFE DI ESPRESSO 珈琲館 OBP店||카페·간식|오사카비즈니스파크|大阪ビジネスパーク||||CAFEDIESPRESSO코히칸OBP텐 cafediespressokohikanobpten
3|cafe|9239|14421|てらだ珈琲店|테라다커피점|카페·간식|교바시|京橋||||테라다코히텐 teradakohiten
3|cafe|9191|14445|カボシャール|카보샤루|카페·간식|오사카조코엔|大阪城公園||||kabosharu
3|izakaya|8109|14422|きらく|키라쿠|이자카야|모리노미야|森ノ宮||||kiraku
3|izakaya|8104|14372|どたんば|도탄바|이자카야|모리노미야|森ノ宮||||dotanba
3|curry|8103|14381|蘭||음식점|모리노미야|森ノ宮||||ran
3|cafe|8102|14386|十八番||카페·간식|모리노미야|森ノ宮|||d|주하치반 juuhachiban juhachiban
3|cafe|8209|14244|Tisley||카페·간식|모리노미야|森ノ宮
3|ramen|7402|13644|ひらの|히라노|라멘|다마쓰쿠리|玉造||||hirano
3|ramen|9634|13577|サバ6製麺所|사바로쿠 세이넨쇼|면 요리|교바시|京橋||||sabaroku seinensho 사바6세이멘쇼 saba6seimensho
3|cafe|7308|13401|レア|레아|카페·간식|다마쓰쿠리|玉造||||rhea rea
3|sushi|9585|13493|美津和鮨||스시|교바시|京橋||||요시츠와스시 yoshitsuwasushi
3|cafe|9170|13078|カフェ・ベローチェ 大阪ビジネスパーク駅前店|카페・베로체|카페·간식|오사카비즈니스파크|大阪ビジネスパーク||||caffe veloce kafe beroche kafe beroche 카페・베로체오오사카비지네스파쿠에키마에텐 kafe berocheoosakabijinesupakuekimaeten kafe berocheosakabijinesupakuekimaeten
3|cafe|9306|13141|上島珈琲店 OBP店|우에시마 커피 하우스|카페·간식|오사카비즈니스파크|大阪ビジネスパーク||||ueshima coffee house 우에시마코히텐OBP텐 ueshimakohitenobpten
3|cafe|9192|13131|ミスタードーナツ|미스터도넛|카페·간식|오사카비즈니스파크|大阪ビジネスパーク|||d|mister donut mister donut 미스타도나츠 misutadonatsu
3|ramen|7423|13441|JET600||라멘|다마쓰쿠리|玉造
3|ramen|7428|13365|TKU||면 요리|다마쓰쿠리|玉造
3|curry|7417|13325|馳走庵 玉造店||음식점|다마쓰쿠리|玉造||||치소안타마츠쿠리텐 chisouantamatsukuriten chisoantamatsukuriten
3|curry|7285|13068|狸狸亭 玉造店||음식점|다마쓰쿠리|玉造||||ponpocotei 타누키타누키테이타마츠쿠리텐 tanukitanukiteitamatsukuriten
3|asian|9698|13361|印度屋||아시안|교바시|京橋||||인도야 indoya
3|ramen|7252|13221|くろちゃん|쿠로찬|라멘|다마쓰쿠리|玉造||||kurochan
3|ramen|9573|13083|片町 弥ひろ||소바|교바시|京橋||||카타마치와타루히로 katamachiwataruhiro
3|ramen|7364|13093|麺喰いメン太ジスタ||면 요리|다마쓰쿠리|玉造||||멘쿠이멘후토지스타 menkuimenfutojisuta
3|curry|7359|13240|活旬 大枡|다이마스|일식·식당|다마쓰쿠리|玉造||||daimasu 카츠슌다이마스 katsushundaimasu
3|curry|9596|13484|SASUKE||이탈리안|교바시|京橋||||사스케
3|ramen|9635|13581|埜邑||라멘|교바시|京橋
3|izakaya|9584|13489|花菱||이자카야|교바시|京橋||||하나비시 hanabishi
3|cafe|9591|13554|Peter Pan||카페·간식|교바시|京橋||||판
3|izakaya|9589|13488|博多まるか屋|하카타마루카야|이자카야|교바시|京橋||||hakatamarukaya
3|curry|7623|13275|ピザハット|피자헛|이탈리안|다마쓰쿠리|玉造|||d|pizza hut pizza hut 피자핫토 pizahatto
3|cafe|9173|13094|ドトールコーヒーショップ|도토루|카페·간식|오사카비즈니스파크|大阪ビジネスパーク|||d|doutor doutor coffee shop 도토루코히숏푸 dotorukohishoppu
3|asian|9648|13179|大阪王京橋総本店|오사카 Oh, the King of 오사카 치네세 Restaurants|중식|교바시|京橋||||osaka-oh, the king of osaka chinese restaurants 오오사카오쿄바시소혼텐 oosakaoukyoubashisouhonten osakaokyobashisohonten
3|cafe|9670|13084|珈琲亭||카페·간식|교바시|京橋||||코히테이 kohitei
3|cafe|9678|13099|ヴァンガード|반가도|카페·간식|교바시|京橋||||vangado
3|curry|9544|13363|美味くらぶ||음식점|교바시|京橋||||비미쿠라부 bimikurabu
3|meat|9638|13634|富鶴||야키니쿠|교바시|京橋||||토미츠루 tomitsuru
3|curry|7773|13558|ほっかほっか亭 森之宮中道店|홋카홋카 테이|일식·식당|모리노미야|森ノ宮||||hokka hokka tei hokkahokka-tei 홋카홋카친모리노미야추도텐 hokkahokkachinmorinomiyachuudouten hokkahokkachinmorinomiyachudoten
3|okonomi|7455|14246|やぐら亭||오코노미·철판|다마쓰쿠리|玉造||||야구라테이 yaguratei
3|ramen|9635|13006|極み鶏そば 鶏と麦ときどき豚||라멘|교바시|京橋|11:00-15:00|||키와미니와토리소바니와토리토무기토키도키부타 kiwaminiwatorisobaniwatoritomugitokidokibuta
3|cafe|9639|13130|タリーズコーヒー|탈리스|카페·간식|교바시|京橋|07:30-20:30||d|tullys tully's coffee 타리즈코히 tarizukohi
3|curry|9638|13128|おにぎり家 一粒||음식점|교바시|京橋|07:30-20:30||d|오니기리카이치츠부 onigirikaichitsubu
3|meat|7426|13301|マクドナルドJR玉造駅店|맥도날드|버거|다마쓰쿠리|玉造||||mcdonalds 마쿠도나루도JR타마츠쿠리에키텐 makudonarudojrtamatsukuriekiten
3|ramen|8038|14435|ツケメンラッキー|츠케멘랏키|라멘|모리노미야|森ノ宮||||tsukemenrakki
3|cafe|8123|13413|珈琲館|코히칸|카페·간식|모리노미야|森ノ宮|||d|kohikan kohikan
3|cafe|8857|13339|タリーズコーヒー|탈리스|카페·간식|오사카조코엔|大阪城公園|||d|tullys 타리즈코히 tarizukohi
3|curry|7450|13586|まついのま|마츠이노마|일식·식당|다마쓰쿠리|玉造||||matsuinoma
3|cafe|9613|13045|玄米カフェ実身美||카페·간식|교바시|京橋||||겐마이카페지츠미비 genmaikafejitsumibi
3|cafe|9617|13053|Starbucks|스타벅스|카페·간식|교바시|京橋|||d|starbucks coffee
3|izakaya|9672|13251|鶏っく||이자카야|교바시|京橋||||니와토릿쿠 niwatorikku
3|izakaya|9680|13269|鳥貴族|토리키조쿠|야키토리|교바시|京橋|||d|torikizoku torikizoku
3|izakaya|9680|13274|どんがめ|돈가메|이자카야|교바시|京橋||||dongame
3|izakaya|9620|13059|HUB||이자카야|교바시|京橋|||d
3|izakaya|9596|13020|徳田酒店||이자카야|교바시|京橋||||토쿠타사케텐 tokutasaketen
3|meat|9610|13008|バーガーキング|버거킹|버거|교바시|京橋|||d|burger king burger king baga kingu 바가킨구
3|meat|7450|13600|toto BURGER||버거|다마쓰쿠리|玉造||||토토 버거
3|izakaya|9698|13129|ミライザカ|미라이자카|이자카야|교바시|京橋|00:00-03:00,17:00-24:00|||miraizaka
3|curry|9592|13530|○儲家||음식점|교바시|京橋
3|curry|9593|13534|喜六||음식점|교바시|京橋||||키로쿠 kiroku
3|izakaya|7307|14372|天竺||이자카야|다마쓰쿠리|玉造||||텐지쿠 tenjiku
3|cafe|8965|13208|スターバックス 大阪城公園店|스타벅스|카페·간식|오사카조코엔|大阪城公園||||starbucks coffee starbucks 스타밧쿠스오오사카조코엔텐 sutabakkusuoosakajoukouenten sutabakkusuosakajokoenten
3|cafe|8321|13177|スターバックス|스타벅스|카페·간식|모리노미야|森ノ宮|||d|starbucks coffee starbucks 스타밧쿠스 sutabakkusu
0|sushi|7672|9664|鰻の成瀬 四ツ橋店|우나기노 나루세 요쓰바시점|장어|니시오하시|西大橋|11:00-15:00,17:00-20:00|||unagi naruse
1|sushi|6941|10180|江戸焼うなぎ 菱富|에도야키 우나기 히시토미|장어|난바|なんば||||hishitomi
1|sushi|6582|10117|うなぎの蒲の穂焼 いづも 難波|우나기 이즈모 난바|장어|난바|なんば|11:00-15:00,17:00-23:00|||izumo idumo
0|sushi|7278|10256|鰻のなかしょう 心斎橋店|우나기노 나카쇼 신사이바시점|장어|신사이바시|心斎橋||||nakasho 나카쇼우
1|sushi|6616|10027|江戸川 なんばウォーク店|에도가와 난바워크점|장어|난바|なんば|||a|edogawa
4|sushi|10366|9471|ひつまぶし名古屋備長 グランフロント大阪店|히츠마부시 나고야 빈초 그랑프론트 오사카점|장어|오사카|大阪||||hitsumabushi bincho 비쵸
4|sushi|10188|9634|出雲 ルクア大阪|이즈모 루쿠아 오사카|장어|오사카|大阪||||izumo lucua
5|sushi|4645|11327|江戸川 あべのハルカスダイニング店|에도가와 아베노하루카스 다이닝점|장어|텐노지|天王寺||||edogawa harukas
2|sushi|6587|11949|江戸川 近鉄上本町店|에도가와 긴테쓰 우에혼마치점|장어|오사카우에혼마치|大阪上本町||||edogawa uehommachi`;

// 추가 맛집을 영어로도 찾게 하는 메뉴·역 이름 (화면에는 나오지 않음)
const EXTRA_FOOD_KIND_EN = {
  이자카야: 'izakaya', '카페·간식': 'cafe', '일식·식당': 'japanese', 라멘: 'ramen', 야키니쿠: 'yakiniku bbq', 스시: 'sushi',
  '면 요리': 'noodle', 중식: 'chinese', 카레: 'curry', 이탈리안: 'italian', 우동: 'udon', 해산물: 'seafood', 쿠시카츠: 'kushikatsu',
  '오코노미·철판': 'okonomiyaki teppanyaki', 야키토리: 'yakitori', 양식: 'western', 교자: 'gyoza', 소바: 'soba', 스테이크: 'steak',
  스위츠: 'sweets', 타코야키: 'takoyaki', 돈카츠: 'tonkatsu', 한식: 'korean', '스테이크·철판': 'steak teppanyaki', 카페: 'cafe',
  프렌치: 'french', 빵: 'bakery', 버거: 'burger', 햄버거: 'burger', 오코노미야키: 'okonomiyaki', 텐푸라: 'tempura', 킷사텐: 'kissaten cafe',
  피자: 'pizza', 장어: 'unagi eel 장어덮밥 우나기 우나동 うなぎ 鰻', 규카츠: 'gyukatsu',
};
const EXTRA_FOOD_STATION_EN = {
  난바: 'namba nanba', 'JR난바': 'namba nanba', 닛폰바시: 'nippombashi nipponbashi', 우메다: 'umeda', 오사카: 'osaka', 히가시우메다: 'higashi-umeda umeda',
  니시우메다: 'nishi-umeda umeda', 신사이바시: 'shinsaibashi', 나가호리바시: 'nagahoribashi', 요쓰바시: 'yotsubashi', 니시오하시: 'nishi-ohashi',
  혼마치: 'hommachi honmachi', 사카이스지혼마치: 'sakaisuji-hommachi', 기타신치: 'kitashinchi', 텐노지: 'tennoji', 아베노: 'abeno', 아베노바시: 'abenobashi',
  신이마미야: 'shin-imamiya', 도부쓰엔마에: 'dobutsuen-mae', 에비스초: 'ebisucho', 나카자키초: 'nakazakicho', 후쿠시마: 'fukushima', 나카쓰: 'nakatsu',
  모리노미야: 'morinomiya', 다마쓰쿠리: 'tamatsukuri', 덴마바시: 'temmabashi tenmabashi', 요도야바시: 'yodoyabashi', 다이코쿠초: 'daikokucho', 사쿠라가와: 'sakuragawa',
};

function buildExtraFoodItem(line) {
  const [zoneNo, foodCategory, lat, lng, jaName, koName = '', kindName = '', station = '', stationJa = '', hours = '', award = '', flags = '', alias = ''] =
    line.split('|');
  const zone = EXTRA_FOOD_ZONES[Number(zoneNo)];
  const coordsApprox = flags.includes('a');
  const branchNo = (flags.match(/\d+/) || [''])[0]; // 같은 역에 같은 이름 지점이 여럿이면 번호로 나눈다
  const spans = hours ? hours.split(',').map((r) => r.split('-')) : [];
  const photos = PLACE_MEDIA_CATALOG.categoryPhotos;
  // 순서가 바뀌어도 같은 가게는 같은 id를 갖도록 이름·역·좌표로 만든다 (같은 역에 같은 체인 지점이 둘일 수 있음)
  let hash = 5381;
  for (const ch of `${jaName}@${station}@${lat},${lng}`) hash = ((hash * 33) ^ ch.codePointAt(0)) >>> 0;
  return {
    id: `nx-${hash.toString(36)}`,
    zone,
    name: [koName, jaName, flags.includes('d') ? station + (branchNo && ` ${branchNo}`) : ''].filter(Boolean).join(' · '),
    area: `${station}역 부근`,
    foodCategory,
    walkHint: `${station}역 부근`,
    signature: award ? `🏆 타베로그 백명점 ${award}` : kindName,
    isMapListing: !award,
    estimatedJpy: 0,
    priceUnknown: true,
    hoursUnknown: spans.length === 0,
    durationMin: DEFAULT_CATEGORY_DURATION[foodCategory] || 60,
    tip: coordsApprox
      ? '정확한 위치 미확인(거리는 가까운 역 기준). 지도 버튼으로 위치·영업 여부를 확인.'
      : award
        ? '가격은 미확인. 영업시간·휴무는 방문 전 지도 앱에서 확인.'
        : '지도 등록 정보만 있음. 평점·가격·폐업 여부 미확인. 방문 전 지도 앱에서 확인.',
    mapQuery: branchNo ? `${jaName} ${Math.round(3460000 + Number(lat)) / 1e5},${Math.round(13540000 + Number(lng)) / 1e5}` : `${jaName} ${stationJa} 大阪`,
    searchText: [alias, EXTRA_FOOD_KIND_EN[kindName], EXTRA_FOOD_STATION_EN[station]].filter(Boolean).join(' '),
    coords: { lat: Math.round(3460000 + Number(lat)) / 1e5, lng: Math.round(13540000 + Number(lng)) / 1e5 },
    coordsApprox,
    businessHours: spans.length
      ? {
          is24Hours: false,
          isAlwaysOpen: false,
          open: spans[0][0],
          close: spans[spans.length - 1][1],
          breaks: spans.length > 1 ? [{ start: spans[0][1], end: spans[1][0] }] : [],
          closedDays: [],
        }
      : null,
    media: {
      photoUrl: photos[foodCategory] || photos[AWARD_ZONE_PHOTO_KEYS[zone]],
      kindLabel: photos[foodCategory] ? '메뉴 참고 사진' : '권역 참고 사진',
    },
  };
}

export const NEARBY_EXTRA_FOOD_POOL = Object.fromEntries(EXTRA_FOOD_ZONES.map((zone) => [zone, []]));
for (const line of EXTRA_FOOD_ROWS.split('\n')) {
  const item = buildExtraFoodItem(line);
  NEARBY_EXTRA_FOOD_POOL[item.zone].push(item);
}

// 맛집 기준점으로 고를 수 있는 병원·역 (병원은 국토지리원 주소 좌표, 역은 OpenStreetMap)
export const NEARBY_POINTS = {
  'clinic-shinsaibashi': { label: '🏥 병원 · 슬림클리닉 신사이바시점', zone: 'shinsaibashi-horie', lat: 34.67626, lng: 135.50143 },
  'clinic-umeda': { label: '🏥 병원 · 슬림클리닉 우메다점', zone: 'umeda', lat: 34.70091, lng: 135.49977 },
  'st-shinsaibashi': { label: '🚉 신사이바시역', zone: 'shinsaibashi-horie', lat: 34.67494, lng: 135.49978 },
  'st-namba': { label: '🚉 난바역 (지하철)', zone: 'dotonbori-namba', lat: 34.66616, lng: 135.50027 },
  'st-nankai-namba': { label: '🚉 난카이 난바역', zone: 'dotonbori-namba', lat: 34.66366, lng: 135.50178 },
  'st-nipponbashi': { label: '🚉 닛폰바시역', zone: 'kuromon-namba', lat: 34.66693, lng: 135.50628 },
  'st-umeda': { label: '🚉 오사카·우메다역', zone: 'umeda', lat: 34.70281, lng: 135.49658 },
  'st-higashi-umeda': { label: '🚉 히가시우메다역', zone: 'umeda', lat: 34.70059, lng: 135.49982 },
  'st-tanimachi4': { label: '🚉 다니마치욘초메역', zone: 'castle', lat: 34.6819, lng: 135.51739 },
  'st-morinomiya': { label: '🚉 모리노미야역', zone: 'castle', lat: 34.68148, lng: 135.5335 },
  'st-osakajokoen': { label: '🚉 오사카조코엔역', zone: 'castle', lat: 34.68776, lng: 135.5344 },
  'st-dobutsuenmae': { label: '🚉 도부쓰엔마에역', zone: 'shinsekai', lat: 34.6487, lng: 135.50405 },
  'st-ebisucho': { label: '🚉 에비스초역', zone: 'shinsekai', lat: 34.6556, lng: 135.50566 },
  'st-tennoji': { label: '🚉 텐노지역', zone: 'shinsekai', lat: 34.64734, lng: 135.51524 },
};

export const ZONE_LABELS = {
  'dotonbori-namba': '도톤보리·난바',
  'shinsaibashi-horie': '신사이바시·호리에',
  umeda: '우메다',
  'kuromon-namba': '구로몬·니폰바시',
  shinsekai: '신세카이·텐노지',
  castle: '오사카성·모리노미야',
  airport: '간사이공항·린쿠',
};

export const SIGHTSEEING_CATEGORIES = [
  { id: 'all', label: '전체', icon: '👀' },
  { id: 'landmark', label: '명소·야경', icon: '🏯' },
  { id: 'walk', label: '골목·산책', icon: '🚶' },
  { id: 'shopping', label: '쇼핑·구경', icon: '🛍️' },
  { id: 'experience', label: '체험·전망', icon: '🎡' },
];

const RAW_NEARBY_SIGHTSEEING_POOL = {
  'dotonbori-namba': [
    {
      id: 'ns-dn-donki-mega-south',
      name: 'MEGA 돈키호테 (난바 남쪽)',
      area: '난바 남쪽 · 센니치마에 방면',
      sightCategory: 'shopping',
      walkHint: '난바 남쪽 방면',
      highlight: '의약품·화장품·과자·잡화를 한 번에 사는 면세 쇼핑',
      bestTime: '저녁 이후',
      estimatedJpy: 0,
      openHours: '09:00~28:00',
      tip: '새벽 4시까지 영업합니다. 위치는 지도 앱에서 한 번 더 확인하세요.',
      mapQuery: 'MEGAドン・キホーテ 難波 大阪',
      durationMin: 45,
    },
    {
      id: 'ns-dn-donki-mega-west',
      name: 'MEGA 돈키호테 (신사이바시·도톤보리 사이)',
      area: '신사이바시와 도톤보리 사이',
      sightCategory: 'shopping',
      walkHint: '숙소·도톤보리 사이',
      highlight: '의약품·화장품·과자·잡화를 한 번에 사는 면세 쇼핑',
      bestTime: '저녁 이후',
      estimatedJpy: 0,
      openHours: '24시간 영업',
      tip: '도톤보리점보다 덜 붐빌 수 있습니다. 위치는 지도 앱에서 한 번 더 확인하세요.',
      mapQuery: 'MEGAドン・キホーテ 心斎橋 大阪',
      durationMin: 45,
    },
    {
      id: 'ns-dn-donki-doton',
      name: '돈키호테 도톤보리점',
      area: '도톤보리 강변 · 에비스바시 인근',
      sightCategory: 'shopping',
      walkHint: '에비스바시 인근',
      highlight: '의약품·화장품·과자·잡화를 한 번에 사는 면세 쇼핑',
      bestTime: '저녁 이후',
      estimatedJpy: 0,
      openHours: '24시간 영업',
      tip: '면세 카운터가 있어 여권을 챙기세요. 관람차와 같은 건물이라 함께 묶기 좋습니다.',
      mapQuery: 'ドン・キホーテ 道頓堀店 大阪',
      durationMin: 45,
    },
    {
      id: 'ns-dn-hozenji',
      name: '호젠지 & 호젠지 요코초 돌길',
      area: '도톤보리 바로 옆',
      sightCategory: 'walk',
      walkHint: '도톤보리 도보 2분',
      highlight: '이끼 낀 부동명왕상(미즈카케 후도) & 에도 시대풍 돌바닥 골목',
      bestTime: '저녁 야경·식후 산책',
      estimatedJpy: 0,
      openHours: '24시간 개방 (무료)',
      tip: '도톤보리의 번잡함에서 한 블록만 들어가면 고즈넉한 일본 전통 골목 분위기를 느낄 수 있습니다.',
      mapQuery: 'Hozenji Yokocho Osaka',
      durationMin: 35,
    },
    {
      id: 'ns-dn-glico',
      name: '글리코상 & 에비스바시 운하 산책로',
      area: '도톤보리 중심',
      sightCategory: 'landmark',
      walkHint: '도톤보리 한가운데',
      highlight: '리버사이드 톰보리 리버워크 야경 & 네온사인 포토스팟',
      bestTime: '일몰 후 18:30~22:00',
      estimatedJpy: 0,
      openHours: '상시 개방 (무료)',
      tip: '다리 위는 붐비므로 강변 아래 산책로(톰보리 리버워크)로 내려가면 사진 찍기 좋습니다.',
      mapQuery: 'Dotonbori Glico Sign Ebisubashi Osaka',
      durationMin: 40,
    },
    {
      id: 'ns-dn-nambaparks',
      name: '난바 파크스 옥상 계단정원',
      area: '난카이 난바역 직결',
      sightCategory: 'walk',
      walkHint: '난바역 도보 2분',
      highlight: '도심 협곡 형태의 옥상 숲 정원 & 쇼핑몰 산책',
      bestTime: '오후 14:00~20:00 (야간 조명)',
      estimatedJpy: 0,
      openHours: '10:00~23:00 (정원 무료)',
      tip: '체크아웃 후 난카이 라피트 타기 전이나 비 오는 날 실내 쇼핑 겸 들르기 좋습니다.',
      mapQuery: 'Namba Parks Garden Osaka',
      durationMin: 50,
    },
    {
      id: 'ns-dn-ebisutower',
      name: '돈키호테 도톤보리점 에비스타워 관람차',
      area: '도톤보리 강변',
      sightCategory: 'experience',
      walkHint: '에비스바시 도보 3분',
      highlight: '세계 최초 타원형 회전 대관람차 & 24시간 면세 쇼핑',
      bestTime: '야간 19:00~22:00',
      estimatedJpy: 3000,
      openHours: '14:00~21:30 (관람차)',
      tip: '강변 쪽으로 회전하는 타원형 관람차라 야간에 도톤보리 야경이 한눈에 보입니다(1인 ¥1,000).',
      mapQuery: 'Don Quijote Dotonbori Ferris Wheel Osaka',
      durationMin: 45,
    },
    {
      id: 'ns-dn-yasaka',
      name: '난바 야사카 신사 (사자머리 본당)',
      area: '난바 남서쪽',
      sightCategory: 'landmark',
      walkHint: '난바역 도보 7분',
      highlight: '높이 12m 거대 사자머리 모양 무대 · 액운 삼키는 명소',
      bestTime: '오전 09:00~11:00 (한산)',
      estimatedJpy: 0,
      openHours: '06:30~17:00 (무료)',
      tip: '오전에 가볍게 산책 겸 인증샷 찍기 좋은 임팩트 있는 신사입니다.',
      mapQuery: 'Namba Yasaka Shrine Osaka',
      durationMin: 35,
    },
  ],
  'shinsaibashi-horie': [
    {
      id: 'ns-sh-amemura',
      name: '아메리카무라 삼각공원 · 빈티지 거리',
      area: '신사이바시 서쪽 · 헨나 호텔 인접',
      sightCategory: 'walk',
      walkHint: '숙소 도보 2~3분',
      highlight: '오사카 스트릿 패션·빈티지 의류숍·레코드 매장 밀집 구역',
      bestTime: '오후 13:00~18:00',
      estimatedJpy: 0,
      openHours: '상점 11:00~20:00 (거리 상시)',
      tip: '숙소에서 가장 가까운 트렌디 골목으로 저녁 식사 전 가볍게 구경하기 좋습니다.',
      mapQuery: 'Amerikamura Sankaku Park Osaka',
      durationMin: 50,
    },
    {
      id: 'ns-sh-orangest',
      name: '미나미호리에 오렌지스트리트',
      area: '아메무라 남쪽 · 호리에',
      sightCategory: 'shopping',
      walkHint: '숙소 도보 7분',
      highlight: '슈프림·베이프·스투시·편집숍과 감성 카페가 모인 거리',
      bestTime: '오후 12:00~18:00',
      estimatedJpy: 0,
      openHours: '매장 11:00~20:00',
      tip: '도톤보리보다 훨씬 한적하고 세련된 분위기라 쇼핑·커피 산책 코스로 최고입니다.',
      mapQuery: 'Orange Street Minamihorie Osaka',
      durationMin: 60,
    },
    {
      id: 'ns-sh-parco',
      name: '신사이바시 파르코 & 스지 아케이드',
      area: '신사이바시역 직결',
      sightCategory: 'shopping',
      walkHint: '숙소 도보 4분',
      highlight: '비 오는 날도 쾌적한 지붕형 아케이드 + 지브리·치이카와·팝업스토어',
      bestTime: '언제든 (우천 최적)',
      estimatedJpy: 0,
      openHours: '10:00~20:00',
      tip: '파르코 지하 네온 상점가와 6층 캐릭터 매장 구경만으로도 시간 가는 줄 모릅니다.',
      mapQuery: 'Shinsaibashi PARCO Osaka',
      durationMin: 60,
    },
    {
      id: 'ns-sh-pokemon',
      name: '다이마루 신사이바시 · 포켓몬센터 DX',
      area: '신사이바시 중심',
      sightCategory: 'shopping',
      walkHint: '숙소 도보 5분',
      highlight: '백화점 본관 9층 포켓몬센터·점프샵 + 지하 식품관 디저트',
      bestTime: '오전·오후 (폐점 전)',
      estimatedJpy: 0,
      openHours: '10:00~20:00',
      tip: '파르코와 연결 통로가 있어 한 번에 묶어 구경하기 편합니다.',
      mapQuery: 'Daimaru Shinsaibashi Pokemon Center DX Osaka',
      durationMin: 50,
    },
  ],
  umeda: [
    {
      id: 'ns-um-donki',
      name: '돈키호테 우메다 방면',
      area: '우메다 · 기타구 가쿠다초',
      sightCategory: 'shopping',
      walkHint: '우메다 방면',
      highlight: '의약품·화장품·과자·잡화를 한 번에 사는 면세 쇼핑',
      bestTime: '저녁 이후',
      estimatedJpy: 0,
      openHours: '영업시간은 지도 앱에서 확인',
      hoursUnknown: true,
      tip: '영업시간 자료가 없어 방문 전 지도 앱에서 확인하세요.',
      mapQuery: 'ドン・キホーテ 梅田 角田町 大阪',
      durationMin: 45,
    },
    {
      id: 'ns-um-sky',
      name: '우메다 스카이빌딩 공중정원 전망대',
      area: '오사카역 북쪽',
      sightCategory: 'experience',
      walkHint: '오사카역 도보 9분',
      highlight: '지상 173m 오픈에어 360도 루프탑 오사카 야경',
      bestTime: '일몰 직전 16:40~18:30',
      estimatedJpy: 6000,
      openHours: '09:30~22:30',
      tip: '해 질 녘에 올라가면 노을과 야경을 동시에 볼 수 있습니다(성인 1인 ¥2,000).',
      mapQuery: 'Umeda Sky Building Kuchu Teien Observatory Osaka',
      durationMin: 70,
    },
    {
      id: 'ns-um-hepfive',
      name: 'HEP FIVE 대관람차 & 쇼핑몰',
      area: '우메다 중심',
      sightCategory: 'experience',
      walkHint: '우메다역 도보 3분',
      highlight: '건물 옥상 붉은 대관람차 야경 · 블루투스 스피커 탑재 곤돌라',
      bestTime: '저녁 19:00~22:00',
      estimatedJpy: 1800,
      openHours: '11:00~22:45',
      tip: '주유패스 없이도 1인 ¥600으로 부담 없이 우메다 도심 뷰를 즐기기 좋습니다.',
      mapQuery: 'HEP FIVE Ferris Wheel Umeda Osaka',
      durationMin: 40,
    },
    {
      id: 'ns-um-nakazaki',
      name: '나카자키초 레트로 골목',
      area: '우메다 동쪽',
      sightCategory: 'walk',
      walkHint: '우메다 도보 10분',
      highlight: '전통 목조 주택을 개조한 빈티지 숍과 로스터리 카페 거리',
      bestTime: '오후 13:00~17:30',
      estimatedJpy: 0,
      openHours: '상점 12:00~19:00',
      tip: '대형 빌딩 숲 우메다 바로 옆인데 전혀 다른 조용한 로컬 감성을 즐길 수 있습니다.',
      mapQuery: 'Nakazakicho Osaka',
      durationMin: 55,
    },
    {
      id: 'ns-um-grandfront',
      name: '그랜드 프론트 오사카 & 우메키타 공원',
      area: '오사카역 북쪽 직결',
      sightCategory: 'shopping',
      walkHint: '오사카역 도보 2분',
      highlight: '새로 조성된 도심 공원과 파나소닉·무인양품·아크테릭스 플래그십',
      bestTime: '오전~저녁',
      estimatedJpy: 0,
      openHours: '11:00~21:00 (공원 상시)',
      tip: '비 오면 실내 몰, 날씨 좋으면 공원 잔디 광장 산책으로 유연하게 쓰기 좋습니다.',
      mapQuery: 'Grand Front Osaka Umekita Park',
      durationMin: 50,
    },
  ],
  'kuromon-namba': [
    {
      id: 'ns-km-denden',
      name: '니폰바시 덴덴타운 (피규어·전자상가)',
      area: '니폰바시 · 난바 남쪽',
      sightCategory: 'shopping',
      walkHint: '구로몬시장 도보 4분',
      highlight: '애니메이션 굿즈·피규어·레트로 게임·가전 대형 상점가',
      bestTime: '낮 11:30~18:30',
      estimatedJpy: 0,
      openHours: '매장 11:00~20:00',
      tip: '정글·만다라케·애니메이트 등이 모여 있어 구경만 해도 볼거리가 풍성합니다.',
      mapQuery: 'Nipponbashi Den Den Town Osaka',
      durationMin: 60,
    },
    {
      id: 'ns-km-doguyasuji',
      name: '센니치마에 도구야스지 주방거리',
      area: '난바 그랜드 카게츠 옆',
      sightCategory: 'walk',
      walkHint: '난바역 도보 3분',
      highlight: '타코야키 팬·일본 주방칼·음식 모형(샘플) 전문 아케이드',
      bestTime: '오전 10:30~17:30',
      estimatedJpy: 0,
      openHours: '10:00~18:00 (지붕 있음)',
      tip: '독특한 일본 음식 모형 열쇠고리나 그릇·주방 소품 기념품을 사기 좋습니다.',
      mapQuery: 'Sennichimae Doguyasuji Shopping Street Osaka',
      durationMin: 40,
    },
    {
      id: 'ns-km-kuromon',
      name: '구로몬시장 아케이드 먹거리 구경',
      area: '닛폰바시역 바로 옆',
      sightCategory: 'landmark',
      walkHint: '닛폰바시역 도보 2분',
      highlight: '150여 개 점포가 이어진 오사카 대표 실내 재래시장',
      bestTime: '오전 10:00~15:00',
      estimatedJpy: 0,
      openHours: '09:00~18:00 (점포별 상이)',
      tip: '전 구간 아케이드 지붕이 있어 비가 와도 편하게 걸으며 시장 분위기를 볼 수 있습니다.',
      mapQuery: 'Kuromon Ichiba Market Osaka',
      durationMin: 50,
    },
    {
      id: 'ns-km-ngk',
      name: '난바 그랜드 카게츠 & 센니치마에 상점가',
      area: '난바 동쪽',
      sightCategory: 'walk',
      walkHint: '난바역 도보 3분',
      highlight: '요시모토 코미디 극장 외관 & 전통 오사카 상점가 활기',
      bestTime: '낮~저녁',
      estimatedJpy: 0,
      openHours: '상점가 상시 개방',
      tip: '바로 앞 타코야키 와나카·리쿠로 오지상 간식 코스와 동선이 자연스럽게 이어집니다.',
      mapQuery: 'Namba Grand Kagetsu Osaka',
      durationMin: 35,
    },
  ],
  shinsekai: [
    {
      id: 'ns-ss-donki-mega',
      name: 'MEGA 돈키호테 (신세카이·에비스초 방면)',
      area: '에비스초 · 신세카이 인근',
      sightCategory: 'shopping',
      walkHint: '신세카이 방면',
      highlight: '의약품·화장품·과자·잡화를 한 번에 사는 면세 쇼핑',
      bestTime: '저녁 이후',
      estimatedJpy: 0,
      openHours: '09:00~29:00',
      tip: '새벽 5시까지 영업합니다. 위치는 지도 앱에서 한 번 더 확인하세요.',
      mapQuery: 'MEGAドン・キホーテ 新世界 恵美須町 大阪',
      durationMin: 45,
    },
    {
      id: 'ns-ss-tsutenkaku',
      name: '츠텐카쿠 전망대 & 신세카이 네온 거리',
      area: '신세카이 중심',
      sightCategory: 'landmark',
      walkHint: '에비스초역 도보 3분',
      highlight: '레트로 간판 골목·빌리켄상 & 타워 슬라이더 전망체험',
      bestTime: '해 질 녘 17:00~20:30',
      estimatedJpy: 3000,
      openHours: '10:00~20:00 (거리 상시)',
      tip: '해가 지고 네온사인이 켜진 신세카이 메인 거리는 오사카 최고의 레트로 포토스팟입니다.',
      mapQuery: 'Tsutenkaku Shinsekai Osaka',
      durationMin: 60,
    },
    {
      id: 'ns-ss-harukas',
      name: '아베노 하루카스 300 전망대',
      area: '텐노지역 직결',
      sightCategory: 'experience',
      walkHint: '신세카이 도보 12분',
      highlight: '일본 초고층 60층 유리회랑 파노라마 야경',
      bestTime: '일몰~야간 17:00~21:30',
      estimatedJpy: 6000,
      openHours: '09:00~22:00',
      tip: '날씨가 맑으면 오사카성부터 간사이만까지 한눈에 보입니다(1인 ¥2,000).',
      mapQuery: 'Abeno Harukas 300 Observatory Osaka',
      durationMin: 65,
    },
    {
      id: 'ns-ss-tenshiba',
      name: '텐노지 공원 텐시바(Tenshiba) 잔디광장',
      area: '텐노지역 바로 앞',
      sightCategory: 'walk',
      walkHint: '신세카이 도보 6분',
      highlight: '탁 트인 공원 잔디밭과 하루카스 빌딩 뷰 야외 테라스',
      bestTime: '오전~저녁 산책',
      estimatedJpy: 0,
      openHours: '07:00~22:00 (무료)',
      tip: '쿠시카츠 식사 전후 바람 쐬며 쉬어가기 딱 좋은 개방감 있는 공원입니다.',
      mapQuery: 'Tenshiba Tennoji Park Osaka',
      durationMin: 40,
    },
    {
      id: 'ns-ss-janjan',
      name: '잔잔요코초 골목 & 장기클럽 거리',
      area: '신세카이 남쪽',
      sightCategory: 'walk',
      walkHint: '도부쓰엔마에역 도보 2분',
      highlight: '1920년대 분위기를 간직한 좁은 아케이드 골목과 쇼기·바둑장',
      bestTime: '오후~저녁',
      estimatedJpy: 0,
      openHours: '상시 개방 (지붕 있음)',
      tip: '츠텐카쿠 본거리와 달리 서민적이고 고전적인 오사카 골목 정취를 구경할 수 있습니다.',
      mapQuery: 'Jan Jan Yokocho Shinsekai Osaka',
      durationMin: 35,
    },
  ],
  castle: [
    {
      id: 'ns-cs-tenshukaku',
      name: '오사카성 천수각 · 니시노마루 정원',
      area: '오사카성 공원 중심',
      sightCategory: 'landmark',
      walkHint: '공원 중심부',
      highlight: '황금 장식 천수각 외관·전망대 & 웅장한 돌담 해자 산책',
      bestTime: '오전 09:00~11:30',
      estimatedJpy: 1800,
      openHours: '09:00~17:00 (공원은 24시간)',
      tip: '외관 공원·돌담 산책은 무료이며, 천수각 내부 입장은 1인 ¥600(현장·모바일 구매)입니다.',
      mapQuery: 'Osaka Castle Main Tower Tenshukaku',
      durationMin: 75,
    },
    {
      id: 'ns-cs-museum',
      name: '오사카 역사박물관 (성 전망 창가)',
      area: '다니마치 4초메역 앞',
      sightCategory: 'experience',
      walkHint: '오사카성 서문 도보 5분',
      highlight: '10층 유리창에서 내려다보는 오사카성 파노라마 뷰',
      bestTime: '오전·우천 실내 대안',
      estimatedJpy: 1800,
      openHours: '09:30~17:00 (화요일 휴관)',
      tip: '비가 오거나 너무 추울 때 실내에서 쾌적하게 오사카성 뷰와 역사를 구경하기 좋습니다.',
      mapQuery: 'Osaka Museum of History',
      durationMin: 60,
    },
    {
      id: 'ns-cs-joterrace',
      name: '오사카성 공원 조테라스(JO-TERRACE) 산책로',
      area: '오사카조코엔역 앞',
      sightCategory: 'walk',
      walkHint: '천수각 동쪽 도보 7분',
      highlight: '성 숲길과 이어진 야외 테라스 카페·로컬 산책 구역',
      bestTime: '오전 10:00~15:00',
      estimatedJpy: 0,
      openHours: '상시 개방 (매장 08:00~22:00)',
      tip: '오사카성 관람 후 가볍게 커피를 마시며 쉬어가기 가장 깔끔한 코스입니다.',
      mapQuery: 'JO-TERRACE OSAKA',
      durationMin: 40,
    },
    {
      id: 'ns-cs-nakanoshima',
      name: '나카노시마 공원 & 중앙공회당',
      area: '오사카성 북서쪽 강변',
      sightCategory: 'walk',
      walkHint: '텐마바시 도보 8분',
      highlight: '강 위 섬 공원, 붉은 벽돌 근대 건축물 & 야간 라이트업',
      bestTime: '오후~일몰',
      estimatedJpy: 0,
      openHours: '24시간 개방 (무료)',
      tip: '복잡한 도심에서 벗어나 도지마강 강변을 따라 걷기 좋은 숨은 산책 명소입니다.',
      mapQuery: 'Osaka City Central Public Hall Nakanoshima Park',
      durationMin: 50,
    },
  ],
  airport: [
    {
      id: 'ns-ap-rinku',
      name: '린쿠 프리미엄 아울렛',
      area: '간사이공항 바로 전 정거장',
      sightCategory: 'shopping',
      walkHint: '공항 전철 1정거장 (6분)',
      highlight: '바다를 마주한 250여 개 브랜드 아울렛 & 면세 쇼핑',
      bestTime: '출국 전 여유 2~3시간 확보 시',
      estimatedJpy: 0,
      openHours: '10:00~20:00',
      tip: '코인라커와 캐리어 보관소가 잘 되어 있어 귀국 전 마지막 쇼핑 들르기로 인기입니다.',
      mapQuery: 'Rinku Premium Outlets Osaka',
      durationMin: 90,
    },
    {
      id: 'ns-ap-marble',
      name: '린쿠 마블 비치 석양 해변공원',
      area: '린쿠타운 해변',
      sightCategory: 'walk',
      walkHint: '린쿠타운역 도보 8분',
      highlight: '하얀 자갈 해변과 간사이공항 활주로 비행기 이착륙 뷰',
      bestTime: '오후·일몰 시간대',
      estimatedJpy: 0,
      openHours: '상시 개방 (무료)',
      tip: '아울렛 바로 뒤편에 연결되어 있어 비행기 뜨는 모습을 보며 잠깐 산책하기 좋습니다.',
      mapQuery: 'Rinku Marble Beach Osaka',
      durationMin: 35,
    },
    {
      id: 'ns-ap-skyview',
      name: '간사이공항 전망홀 스카이뷰',
      area: '간사이공항 북쪽 전망대',
      sightCategory: 'experience',
      walkHint: 'T1 무료 셔틀 5분',
      highlight: '활주로를 가장 가까이에서 보는 무료 야외 전망 덱',
      bestTime: '체크인 전 여유 시간',
      estimatedJpy: 0,
      openHours: '10:00~17:00 (무료)',
      tip: '시간이 남을 때 무료 셔틀로 다녀오기 좋은 항공기 관람 스팟입니다.',
      mapQuery: 'Kansai Airport Observation Hall Sky View',
      durationMin: 40,
    },
  ],
};

export const NEARBY_SIGHTSEEING_POOL = Object.fromEntries(
  Object.entries(RAW_NEARBY_SIGHTSEEING_POOL).map(([zone, items]) => [
    zone,
    items.map((item) => ({
      ...item,
      zone,
      durationMin: item.durationMin || 50,
      coords: item.coords || NEARBY_ITEM_COORDS[item.id] || null,
      businessHours:
        item.businessHours || parseOpenHoursTextToBusinessHours(item.openHours || '', item.closeTime || ''),
      media: resolvePlaceMedia(item),
    })),
  ]),
);

export const ZONE_COORDS = {
  airport: { lat: 34.4320, lng: 135.2304 },
  'shinsaibashi-horie': { lat: 34.6716, lng: 135.4986 },
  'dotonbori-namba': { lat: 34.6687, lng: 135.5013 },
  'kuromon-namba': { lat: 34.6655, lng: 135.5065 },
  castle: { lat: 34.6873, lng: 135.5262 },
  umeda: { lat: 34.7053, lng: 135.4897 },
  shinsekai: { lat: 34.6525, lng: 135.5063 },
};

// 공식 시간표("출발-도착" 목록)를 요일별 출발 목록과 열차별 소요 시간으로 바꾼다.
function officialTimetable({ weekday, holiday = weekday, ...rest }) {
  const toMin = (t) => Number(t.split(':')[0]) * 60 + Number(t.split(':')[1]);
  const parse = (text) => {
    const pairs = text.trim().split(/\s+/).map((x) => x.split('-'));
    return {
      departures: pairs.map(([d]) => d.padStart(5, '0')),
      rideMins: pairs.map(([d, a]) => toMin(a) - toMin(d)),
    };
  };
  const wd = parse(weekday);
  return {
    ...rest,
    firstTrain: wd.departures[0],
    lastTrain: wd.departures[wd.departures.length - 1],
    ...wd,
    holiday: parse(holiday),
  };
}

export const TRAIN_TIMETABLES = [
  officialTimetable({
    id: 'nankai-rapit-to-namba',
    lineName: '난카이 라피트 α/β',
    direction: '간사이공항 T1 → 난카이 난바',
    durationMin: 38,
    weekday: `6:53-7:39 7:30-8:19 7:58-8:47 8:35-9:17 9:03-9:44 9:34-10:16 10:05-10:46 10:36-11:14 11:05-11:43 11:35-12:14
      12:05-12:45 12:35-13:14 13:05-13:43 13:35-14:14 14:05-14:43 14:35-15:14 15:05-15:45 15:35-16:14 16:05-16:43 16:35-17:15
      17:05-17:47 17:35-18:18 18:05-18:45 18:36-19:16 19:05-19:46 19:36-20:14 20:05-20:40 20:36-21:12 21:06-21:43 21:35-22:12
      22:01-22:41 22:35-23:13 23:00-23:34`,
    holiday: `7:06-7:47 7:31-8:09 8:04-8:44 8:36-9:16 9:05-9:44 9:35-10:13 10:05-10:43 10:35-11:12 11:05-11:43 11:35-12:14
      12:05-12:45 12:35-13:14 13:05-13:43 13:35-14:14 14:05-14:43 14:35-15:14 15:05-15:45 15:35-16:14 16:05-16:43 16:35-17:14
      17:05-17:43 17:35-18:14 18:05-18:45 18:34-19:14 19:05-19:43 19:35-20:14 20:05-20:45 20:35-21:15 21:05-21:45 21:34-22:13
      22:05-22:45 22:33-23:09 22:55-23:30`,
    liveUrl: 'https://www.nankai.co.jp/en_railway/access-timetable',
    note: '전 좌석 지정석 · 난카이 공식 시간표(2026-12-01 확인)',
  }),
  officialTimetable({
    id: 'nankai-express-to-namba',
    lineName: '난카이 공항급행',
    direction: '간사이공항 T1 → 난카이 난바',
    durationMin: 45,
    weekday: `5:45-6:29 6:14-7:02 6:37-7:21 6:58-7:47 7:11-7:59 7:24-8:16 7:47-8:34 8:02-8:50 8:20-9:04 8:27-9:15
      8:43-9:29 8:54-9:41 9:15-10:03 9:27-10:13 9:44-10:28 9:56-10:43 10:12-10:57 10:26-11:11 10:39-11:25 10:56-11:41
      11:10-11:55 11:26-12:11 11:39-12:25 11:56-12:41 12:09-12:55 12:26-13:11 12:39-13:25 12:56-13:41 13:09-13:55 13:26-14:11
      13:39-14:25 13:56-14:41 14:09-14:55 14:26-15:11 14:39-15:25 14:56-15:41 15:09-15:55 15:26-16:11 15:39-16:25 15:56-16:41
      16:09-16:54 16:26-17:11 16:39-17:24 16:56-17:44 17:13-18:05 17:27-18:13 17:39-18:26 17:54-18:49 18:14-19:06 18:44-19:35
      18:55-19:39 19:22-20:07 19:43-20:28 19:54-20:38 20:14-21:05 20:26-21:15 20:43-21:26 21:15-22:06 21:28-22:18 21:44-22:28
      21:54-22:38 22:13-22:57 22:26-23:10 22:48-23:32 23:06-23:53 23:20-24:05 23:55-24:39`,
    holiday: `5:47-6:32 6:14-7:05 6:44-7:29 7:15-8:05 7:38-8:27 7:53-8:41 8:22-9:07 8:41-9:29 8:54-9:42 9:13-10:04
      9:43-10:34 10:11-10:58 10:24-11:10 10:39-11:25 10:53-11:40 11:10-11:55 11:26-12:11 11:39-12:25 11:56-12:41 12:09-12:55
      12:26-13:11 12:39-13:25 12:56-13:41 13:09-13:55 13:26-14:11 13:39-14:25 13:56-14:41 14:09-14:55 14:26-15:11 14:39-15:25
      14:56-15:41 15:09-15:55 15:26-16:11 15:39-16:33 15:56-16:41 16:09-16:54 16:26-17:11 16:39-17:25 16:56-17:41 17:09-17:55
      17:26-18:20 17:39-18:24 17:56-18:41 18:09-18:55 18:26-19:11 18:39-19:25 18:56-19:41 19:09-19:55 19:26-20:11 19:39-20:25
      19:56-20:41 20:09-20:55 20:26-21:11 20:39-21:25 20:56-21:41 21:09-21:53 21:27-22:11 21:39-22:24 21:56-22:41 22:09-22:54
      22:23-23:07 22:36-23:20 23:00-23:44 23:18-24:02 23:55-24:39`,
    liveUrl: 'https://www.nankai.co.jp/en_railway/access-timetable',
    note: 'ICOCA 태그 바로 탑승 · 난카이 공식 시간표(2026-12-01 확인)',
  }),
  officialTimetable({
    id: 'kate-bus-to-ocat',
    lineName: '리무진 버스',
    direction: '간사이공항 T1 → 난바 OCAT',
    durationMin: 50,
    weekday: `6:10-7:00 8:55-9:45 9:25-10:15 9:55-10:45 10:25-11:15 10:45-11:35 11:05-11:55 11:25-12:15 11:40-12:30 11:55-12:45
      12:10-13:00 12:25-13:15 12:55-13:45 13:15-14:05 13:35-14:25 13:55-14:45 14:25-15:15 14:40-15:30 14:55-15:45 15:25-16:15
      15:45-16:35 16:05-16:55 16:25-17:15 16:55-17:45 17:25-18:15 17:55-18:45 18:10-19:00 18:25-19:15 18:55-19:45 19:25-20:15
      19:55-20:45 20:25-21:15 20:55-21:45 21:25-22:15`,
    liveUrl: 'https://www.kate.co.jp/en/timetable/detail/OC',
    note: '도로 정체 시 지연 · 공식 시간표(2026-12-01 확인)',
  }),
  officialTimetable({
    id: 'nankai-rapit-to-kix',
    lineName: '난카이 라피트 β/α',
    direction: '난카이 난바 → 간사이공항 T1',
    durationMin: 38,
    weekday: `6:00-6:35 6:30-7:08 7:00-7:34 7:30-8:10 8:00-8:39 8:30-9:09 9:00-9:38 9:30-10:10 10:05-10:41 10:35-11:15
      11:05-11:41 11:35-12:12 12:05-12:41 12:35-13:12 13:05-13:41 13:35-14:12 14:05-14:41 14:35-15:12 15:05-15:41 15:35-16:12
      16:00-16:41 16:30-17:07 17:00-17:37 17:30-18:07 18:00-18:39 18:30-19:12 19:00-19:40 19:30-20:10 20:00-20:40 20:30-21:09
      21:00-21:39 21:30-22:09 22:00-22:37`,
    holiday: `6:00-6:37 6:30-7:08 7:00-7:37 7:30-8:08 8:00-8:38 8:30-9:07 9:00-9:38 9:30-10:08 10:00-10:38 10:30-11:08
      11:05-11:43 11:35-12:12 12:05-12:41 12:35-13:12 13:05-13:41 13:35-14:12 14:05-14:41 14:35-15:12 15:05-15:41 15:35-16:12
      16:05-16:41 16:35-17:12 17:05-17:42 17:35-18:12 18:05-18:42 18:35-19:12 19:05-19:42 19:35-20:12 20:05-20:42 20:35-21:12
      21:05-21:42 21:35-22:12 22:00-22:38`,
    liveUrl: 'https://www.nankai.co.jp/en_railway/access-timetable',
    note: '전 좌석 지정석 · 난카이 공식 시간표(2026-12-01 확인)',
  }),
  officialTimetable({
    id: 'nankai-express-to-kix',
    lineName: '난카이 공항급행',
    direction: '난카이 난바 → 간사이공항 T1',
    durationMin: 45,
    weekday: `5:15-5:58 5:28-6:16 5:45-6:28 6:02-6:49 6:26-7:14 6:49-7:39 7:10-7:56 7:27-8:15 7:38-8:22 7:51-8:36
      8:02-8:49 8:17-9:05 8:32-9:20 8:48-9:33 9:02-9:47 9:13-9:59 9:27-10:14 9:39-10:28 9:55-10:38 10:08-10:52
      10:23-11:08 10:38-11:22 10:53-11:38 11:08-11:52 11:23-12:08 11:38-12:22 11:53-12:38 12:08-12:52 12:23-13:08 12:38-13:22
      12:53-13:38 13:08-13:52 13:23-14:08 13:38-14:22 13:53-14:38 14:08-14:52 14:23-15:08 14:38-15:22 14:53-15:38 15:08-15:52
      15:23-16:08 15:38-16:22 15:53-16:38 16:05-16:48 16:22-17:15 16:37-17:21 16:52-17:43 17:06-17:54 17:34-18:24 18:12-18:57
      18:42-19:30 19:03-19:49 19:12-19:57 19:32-20:16 19:42-20:29 20:13-20:57 20:33-21:17 20:43-21:30 21:02-21:47 21:13-21:57
      21:34-22:17 22:13-22:58 22:23-23:08 23:02-23:45`,
    holiday: `5:15-5:59 5:30-6:13 5:43-6:27 6:10-6:57 6:40-7:26 6:54-7:40 7:14-7:57 7:40-8:27 7:55-8:44 8:10-8:57
      8:39-9:27 9:15-10:00 9:39-10:28 9:54-10:42 10:10-10:58 10:25-11:12 10:40-11:28 10:55-11:39 11:08-11:53 11:23-12:08
      11:38-12:22 11:53-12:38 12:08-12:52 12:23-13:08 12:38-13:22 12:53-13:38 13:08-13:52 13:23-14:08 13:38-14:22 13:53-14:38
      14:08-14:52 14:23-15:08 14:38-15:22 14:53-15:38 15:08-15:52 15:23-16:08 15:38-16:22 15:53-16:38 16:08-16:52 16:23-17:08
      16:38-17:22 16:53-17:38 17:08-17:52 17:23-18:08 17:38-18:22 17:53-18:37 18:08-18:52 18:25-19:08 18:38-19:22 18:53-19:38
      19:08-19:52 19:23-20:08 19:38-20:22 19:53-20:38 20:08-20:55 20:23-21:08 20:38-21:21 20:53-21:37 21:08-21:52 21:23-22:08
      21:38-22:22 22:02-22:47 22:20-23:05 22:55-23:47`,
    liveUrl: 'https://www.nankai.co.jp/en_railway/access-timetable',
    note: 'ICOCA 태그 바로 탑승 · 난카이 공식 시간표(2026-12-01 확인)',
  }),
  officialTimetable({
    id: 'kate-bus-to-kix',
    lineName: '리무진 버스',
    direction: '난바 OCAT → 간사이공항 T1',
    durationMin: 48,
    weekday: `6:10-6:58 6:25-7:13 6:40-7:28 7:10-7:58 7:40-8:28 8:00-8:48 8:20-9:08 8:40-9:28 9:10-9:58 9:40-10:28
      10:10-10:58 10:40-11:28 11:10-11:58 11:40-12:28 12:00-12:48 12:20-13:08 12:40-13:28 12:55-13:43 13:10-13:58 13:25-14:13
      13:40-14:28 14:00-14:48 14:20-15:08 14:40-15:28 15:10-15:58 15:40-16:28 15:55-16:43 16:10-16:58 16:40-17:28 17:10-17:58
      17:40-18:28 18:10-18:58 18:40-19:28 19:20-20:08 22:40-23:28`,
    liveUrl: 'https://www.kate.co.jp/en/timetable/detail/OC',
    note: '도로 정체 시 지연 · 공식 시간표(2026-12-01 확인)',
  }),
  {
    id: 'metro-midosuji',
    lineName: '오사카 메트로 미도스지선',
    direction: '난바 · 신사이바시 ↔ 우메다',
    durationMin: 7,
    firstTrain: '05:05',
    lastTrain: '23:50',
    intervalSchedule: [
      { startMin: 5 * 60 + 5, endMin: 7 * 60 + 30, intervalMin: 6, offsetMin: 5 },
      { startMin: 7 * 60 + 33, endMin: 9 * 60 + 30, intervalMin: 3, offsetMin: 0 },
      { startMin: 9 * 60 + 34, endMin: 17 * 60, intervalMin: 4, offsetMin: 2 },
      { startMin: 17 * 60 + 3, endMin: 20 * 60, intervalMin: 3, offsetMin: 0 },
      { startMin: 20 * 60 + 5, endMin: 23 * 60 + 50, intervalMin: 7, offsetMin: 0 },
    ],
    liveUrl: 'https://subway.osakametro.co.jp/guide/page/subway_guide.php',
    note: '출퇴근 3분 · 평시 4분 · 야간 7분 간격 운행',
  },
  {
    id: 'metro-castle',
    lineName: '오사카 메트로 (나가호리쓰루미료쿠치·다니마치선)',
    direction: '신사이바시·나가호리바시 ↔ 오사카성(모리노미야/다니마치4)',
    durationMin: 10,
    firstTrain: '05:15',
    lastTrain: '23:45',
    intervalSchedule: [
      { startMin: 5 * 60 + 15, endMin: 20 * 60, intervalMin: 5, offsetMin: 0 },
      { startMin: 20 * 60 + 7, endMin: 23 * 60 + 45, intervalMin: 7, offsetMin: 0 },
    ],
    liveUrl: 'https://subway.osakametro.co.jp/guide/page/subway_guide.php',
    note: '평시 5분 · 야간 7분 간격 (오사카성 방면 직결)',
  },
];

const RAW_TRIP_DATA = {
  meta: {
    title: '오사카 2박 3일 · 첫 방문 관광+먹방 (12.8~12.10)',
    subtitle: '날짜·숙소·인원에 맞춘 2박 3일 오사카 관광+먹방 가이드',
    dateRange: '12.8(화) ~ 12.10(목)',
    travelerCount: 3,
    defaultExchangeRate: 9.2,
    defaultBudgetJpy: 225000,
  },
  foodCategories: FOOD_CATEGORIES,
  nearbyFoodPool: NEARBY_FOOD_POOL,
  nearbyExtraFoodPool: NEARBY_EXTRA_FOOD_POOL,
  nearbyPoints: NEARBY_POINTS,
  zoneLabels: ZONE_LABELS,
  sightseeingCategories: SIGHTSEEING_CATEGORIES,
  nearbySightseeingPool: NEARBY_SIGHTSEEING_POOL,
  zoneCoords: ZONE_COORDS,
  trainTimetables: TRAIN_TIMETABLES,
  budgetGuide: {
    lodging2NightsJpy: 72000,
    foodDrinkJpy: 90000,
    transitTicketJpy: 18000,
    clinicReserveJpy: 45000,
  },
  flights: {
    agency: '마이리얼트립',
    baggage: '무료 위탁수하물 15kg · 일반석',
    sensitiveHints: {
      passengerName: 'Y**/B******* MR',
      agencyRef: 'AIR****113',
      ticketNo: '7183******380',
      airlineRef: 'Q2**VF',
    },
    outbound: {
      label: '가는 편 (직항)',
      date: '12월 8일(화)',
      depCode: 'ICN',
      depAirport: '인천국제공항 T2',
      depTime: '14:50',
      arrCode: 'KIX',
      arrAirport: '간사이 국제공항 T1',
      arrTime: '16:35',
      duration: '1시간 45분',
      airline: '진에어',
      flightNo: 'LJ 0367',
      baggage: '무료 위탁 15kg',
      seatClass: '일반석',
    },
    inbound: {
      label: '오는 편 (직항)',
      date: '12월 10일(목)',
      depCode: 'KIX',
      depAirport: '간사이 국제공항 T1',
      depTime: '14:50',
      arrCode: 'ICN',
      arrAirport: '인천국제공항 T2',
      arrTime: '16:50',
      duration: '2시간',
      airline: '진에어',
      flightNo: 'LJ 0330',
      baggage: '무료 위탁 15kg',
      seatClass: '일반석',
      airportDeadline: '출국 2시간 30분 전 공항 도착 권장 (난카이 난바역 출발 기준 · 여권·수하물 점검)',
    },
  },
  defaultAccommodation: {
    name: '헨나 호텔 오사카 난바 (Henn na Hotel Osaka Namba)',
    area: '니시신사이바시 · 아메리카무라 (신사이바시역·난바역 도보 6~7분)',
    address: '2 Chome-10-16 Nishishinsaibashi, Chuo Ward, Osaka, 542-0086, Japan',
    checkIn: '12/8(화) 18:00 예정 (공식 체크인 15:00~)',
    checkOut: '12/10(목) 09:00 예정 (공식 체크아웃 11:00)',
    memo: '공룡 로봇·무인 키오스크 체크인 · 입실 직후 객실 냉장고 전원 스위치 ON(2~8°C) 확인 · 로비 셀프 수하물 보관 가능',
  },
  recommendedAccommodations: [
    {
      id: 'acc-hennna-namba',
      name: '헨나 호텔 오사카 난바 (확정 숙소 · 2박)',
      area: '니시신사이바시 · 아메리카무라',
      bedConfig: '2박 확정 숙소 (체크인 15:00 / 체크아웃 11:00 · 무인 키오스크)',
      fridgeSpec: '객실 소형 냉장고 구비 (입실 직후 전원 스위치 ON 확인 필수)',
      estimated2NightsJpy: 72000,
      highlight: '도톤보리 도보 5분 · 신사이바시역 도보 6분 · Day 2 신사이바시 병원 도보권 최단 동선',
      mapQuery: 'Henn na Hotel Osaka Namba, 2-10-16 Nishishinsaibashi, Chuo-ku, Osaka',
    },
    {
      id: 'acc-mimaru-namba',
      name: '미마루 오사카 난바 스테이션',
      area: '난바 · 닛폰바시',
      bedConfig: '성인 3~4인 레지던스형(싱글 분리 가능)',
      fridgeSpec: '주방형 대형 냉장·냉동고 구비 (보냉팩 동결 최적)',
      estimated2NightsJpy: 78000,
      highlight: '난카이 난바역 도보 5분 · 넓은 테이블로 야식/정산 편함',
      mapQuery: 'MIMARU Osaka Namba Station',
    },
    {
      id: 'acc-sotetsu-namba',
      name: '소테츠 그랜드 프레사 오사카 난바 (트리플룸)',
      area: '닛폰바시 · 도톤보리',
      bedConfig: '싱글 3베드 트리플룸',
      fridgeSpec: '객실 미니 냉장고 구비 (프런트 아이스팩 냉동 문의 가능)',
      estimated2NightsJpy: 62000,
      highlight: '도톤보리·구로몬시장 도보 3~5분 · 가성비 3인 숙소',
      mapQuery: 'Sotetsu Grand Fresa Osaka-Namba',
    },
  ],
  clinicNotice: [
    '특정 병원의 당일 처방·재고·가격은 시점에 따라 달라질 수 있으므로, 방문 전 외국인 진료 가능 여부·당일 재고·용량별 가격을 반드시 사전 예약으로 확인하세요.',
    '처방 직후 마운자로는 숙소 냉장고(2~8°C, 동결 금지)에 보관하고, 귀국 날에는 보냉백에 넣어 기내 수하물로 휴대하세요(위탁수하물 화물칸 동결/분실 금지).',
    '한국 입국 시 전문의약품 자가사용 반입 규정(처방전·진료영수증 지참 및 허용 수량)을 출국 전에 반드시 확인하세요.',
  ],
  defaultClinicBooking: {
    name: '슬림클리닉 신사이바시점 (AND미용외과 · 3명 예약 확정)',
    area: '신사이바시 · 미나미센바 (신사이바시역 도보 3분 · 헨나 호텔 도보 10분)',
    visitTime: '12/9(수) 13:00 확정 (3명 전원 · 12:50 도착 권장)',
    address: "3-6-18 Minamisenba, Chuo-ku, Osaka, 542-0081 (K's Building 10F / AND美容外科)",
    estimatedJpy: 45000,
    memo: '지도에 AND美容外科(케이즈 빌딩 10층)로 표시됨 · 3인 여권 원본·보냉백·예약확인서 지참 · 우메다점 예약 시 아래에서 1탭 전환',
  },
  recommendedClinics: [
    {
      id: 'clinic-slim-shinsaibashi',
      name: '슬림클리닉 신사이바시점 (AND미용외과 · 케이즈 빌딩 10F)',
      area: '신사이바시역 도보 3분 · 헨나 호텔 도보 10분',
      recommendedTime: '12/9(수) 13:00 확정 · 3명',
      estimated3PersonJpy: 45000,
      priceHint: '사전 예약 용량·펜 수량별 변동 (여권 원본 필수)',
      tip: '건물 간판은 제휴 병원인 AND美容外科(10층)로 표시됩니다. 헨나 호텔까지 도보 10분이라 바로 냉장고(2~8°C) 보관 가능.',
      mapQuery: 'AND美容外科 心斎橋院, 3-6-18 Minamisenba, Chuo-ku, Osaka',
    },
    {
      id: 'clinic-slim-umeda',
      name: '슬림클리닉 우메다점 (AND미용외과 · 코프레 우메다 B2F)',
      area: '히가시우메다역 도보 1분 · JR오사카역 도보 7분',
      recommendedTime: '12/9(수) 13:00 · 우메다점 예약 시',
      estimated3PersonJpy: 45000,
      priceHint: '우메다점 예약 확인서일 경우 1탭 전환',
      tip: '코프레 우메다 빌딩 지하 2층 AND美容外科로 입장하세요. 처방 후 미도스지선으로 헨나 호텔 냉장 복귀(약 18분).',
      mapQuery: 'AND美容外科 梅田院, 2-12-4 Sonezaki, Kita-ku, Osaka',
    },
    {
      id: 'clinic-namba',
      name: '난바·도톤보리 기타 자유진료 클리닉 (예비 대안)',
      area: '난바역 도보 3~5분',
      recommendedTime: '12/9(수) 오후 예비',
      estimated3PersonJpy: 45000,
      priceHint: '예약 변경·비상 시에만 사전 문의 후 방문',
      tip: '슬림클리닉 예약 변경이 필요할 때만 확인하는 난바역 인근 예비 후보입니다.',
      mapQuery: 'Namba Medical Diet Clinic Osaka',
    },
  ],
  days: [
    {
      id: 'day1',
      shortLabel: 'Day 1',
      dateLabel: '12/8 (화)',
      isoDate: '2026-12-08',
      title: '도착 & 헨나 호텔 · 도톤보리 크루즈 · 오코노미야키',
      areaSummary: '간사이공항 T1 → 헨나 호텔(니시신사이바시) · 도톤보리 리버 크루즈 · 먹방',
      theme: '입국 후 헨나 호텔 체크인·냉장고 확인 뒤 도톤보리 야경 크루즈와 대표 먹방을 여유롭게 즐기기',
      spots: [
        {
          id: 'd1-airport',
          time: '16:35',
          durationMin: 75,
          zone: 'airport',
          coords: { lat: 34.4320, lng: 135.2304 },
          isFixedTime: true,
          transitCostIncludedInSpot: true,
          category: '이동',
          costCategory: 'transit',
          isFoodSpot: false,
          name: '간사이공항 T1 도착 → 난카이 난바역 (3인)',
          area: '간사이공항 → 난바',
          transitFromPrev: '진에어 LJ0367 도착 (16:35) · 라피트 38분 / 공항급행 45분',
          signature: '난카이 라피트 3인 편도 (1인 ¥1,490)',
          estimatedJpy: 4470,
          tip: '3인 위탁수하물(인당 15kg) 수령 후 Visit Japan Web QR 통과. 라피트 대기 길면 공항급행 바로 탑승.',
          mapQuery: 'Nankai Namba Station Osaka',
          details: {
            address: 'Kansai International Airport Terminal 1 → Nankai Namba Station',
            hours: '진에어 LJ0367 16:35 T1 도착 예정',
            priceBreakdown: '라피트 1인 ¥1,490(3인 ¥4,470) / 공항급행 1인 ¥970(3인 ¥2,910) / 리무진 1인 ¥1,300',
            highlights: [
              '입국심사 후 2층 연결통로 건너 간사이공항역(난카이선) 매표소·게이트 이동',
              '라피트는 지정석이라 3명 캐리어 적재 및 착석이 편리',
              '바로 탈 수 있는 열차가 공항급행이면 15분 기다리지 않고 바로 탑승 추천',
            ],
            notice: 'Visit Japan Web QR을 오프라인 스크린샷으로 미리 저장해 두면 입국 줄이 빨라집니다.',
          },
          transitOptions: [
            {
              id: 'tr-d1-airport-rapit',
              mode: 'train',
              icon: '🚄',
              label: '라피트 특급',
              durationMin: 38,
              costJpy: 4470,
              perPersonJpy: 1490,
              costType: 'per-person',
              detail: '전 좌석 지정석 · 짐칸 넓음',
              timetableNote: '난카이 공식 시간표로 다음 열차 계산 (약 30분 간격)',
            },
            {
              id: 'tr-d1-airport-express',
              mode: 'train',
              icon: '🚃',
              label: '난카이 공항급행',
              durationMin: 45,
              costJpy: 2910,
              perPersonJpy: 970,
              costType: 'per-person',
              detail: 'ICOCA 태그 바로 탑승',
              timetableNote: '난카이 공식 시간표로 다음 열차 계산 · 3인 ¥1,560 절약',
            },
            {
              id: 'tr-d1-airport-bus',
              mode: 'bus',
              icon: '🚌',
              label: '리무진 버스 (OCAT)',
              durationMin: 50,
              costJpy: 3900,
              perPersonJpy: 1300,
              costType: 'per-person',
              detail: '1층 승강장 · 트렁크 위탁',
              timetableNote: '공식 시간표로 다음 버스 계산 · 난바 OCAT 하차(숙소 도보 약 17분)',
            },
            {
              id: 'tr-d1-airport-taxi',
              mode: 'taxi',
              icon: '🚕',
              label: '공항 정액 택시 1대',
              durationMin: 45,
              costJpy: 17000,
              perPersonJpy: 5667,
              costType: 'flat',
              detail: '간사이공항 → 헨나 호텔 직행',
              timetableNote: '상시 승차 · 캐리어 많을 때 문앞 직행 (약 45분)',
            },
          ],
          planBs: [
            {
              id: 'd1-airport-express',
              name: '난카이 공항급행 3인 탑승 (자유석)',
              area: '간사이공항 → 난바',
              zone: 'airport',
              durationMin: 80,
              walkHint: '라피트 대기 20분 이상 시',
              signature: 'ICOCA 태그 탑승 3인 합계 (1인 ¥970, 약 45분)',
              estimatedJpy: 2910,
              tip: '교통카드만 찍고 바로 타는 급행이라 3명이 나란히 앉아 편하게 이동하기 좋음.',
              coords: { lat: 34.4347, lng: 135.244 },
              mapQuery: 'Kansai Airport Station Nankai Osaka',
            },
          ],
        },
        {
          id: 'd1-checkin',
          requiresBooking: 'accommodation',
          time: '18:00',
          durationMin: 25,
          zone: 'shinsaibashi-horie',
          coords: { lat: 34.6725, lng: 135.4979 },
          isFixedTime: false,
          category: '숙소',
          costCategory: 'lodging',
          isFoodSpot: false,
          name: '헨나 호텔 오사카 난바 체크인 & 객실 냉장고 ON 점검 (2박)',
          area: '니시신사이바시 · 아메리카무라 (도톤보리 도보 5분)',
          transitFromPrev: '난카이 난바역 → 도보 약 13분 (캐리어 3개면 택시 5분 추천 · 신사이바시역 도보 6분)',
          signature: '공룡 로봇·무인 키오스크 체크인 · 객실 냉장고 전원 ON(2~8°C) 확인',
          estimatedJpy: 0,
          tip: '객실 냉장고 전원이 꺼져 있는 경우가 많으니 입실 직후 스위치부터 켜두세요. 짐 풀고 도톤보리 선착장(도보 6분)으로 18:25까지 이동하면 18:30 크루즈가 딱 맞습니다.',
          mapQuery: 'Henn na Hotel Osaka Namba, 2-10-16 Nishishinsaibashi, Chuo-ku, Osaka',
          details: {
            address: '2-10-16 Nishishinsaibashi, Chuo-ku, Osaka 542-0086',
            hours: '체크인 15:00~ / 체크아웃 ~11:00 (키오스크 24시간)',
            priceBreakdown: '숙박비 별도 결제 · 체크인 수속 추가 비용 ¥0',
            highlights: [
              '체크인 즉시 객실 냉장고 다이얼/스위치 ON(2~8°C) 여부 확인',
              '도톤보리·아메리카무라·신사이바시 도보 5분권 위치',
              '캐리어 3개 이동이 버거우면 난카이 난바역 북쪽 택시 승강장 이용',
            ],
            notice: '여권 전원 원본이 체크인 키오스크 스캔에 필요합니다.',
          },
          transitOptions: [
            {
              id: 'tr-d1-checkin-walk',
              mode: 'walk',
              icon: '🚶',
              label: '도보 이동',
              durationMin: 15,
              costJpy: 0,
              perPersonJpy: 0,
              costType: 'free',
              detail: '난카이 난바역 북출구 → 니시신사이바시 971m',
              timetableNote: '캐리어 기준 시속 4km · 지도 보행 경로 971m',
            },
            {
              id: 'tr-d1-checkin-taxi',
              mode: 'taxi',
              icon: '🚕',
              label: '택시 1대',
              durationMin: 10,
              costJpy: 1000,
              perPersonJpy: 333,
              costType: 'flat',
              detail: '캐리어 3개 적재 · 호텔 정문 하차',
              timetableNote: '승차 대기 포함 예상 약 10분 · 도로 약 1.8km',
            },
            {
              id: 'tr-d1-checkin-subway',
              mode: 'subway',
              icon: '🚇',
              label: '미도스지선 (1정거장)',
              durationMin: 19,
              costJpy: 570,
              perPersonJpy: 190,
              costType: 'per-person',
              detail: '승강장 이동 5 + 대기 3 + 승차 2 + 신사이바시역 도보 9분',
              timetableNote: '환승 이동까지 더하면 도보보다 오래 걸림',
            },
          ],
          planBs: [],
        },
        {
          id: 'd1-sf-cruise',
          time: '18:30',
          durationMin: 30,
          closeTime: '21:00',
          businessHours: { open: '11:00', close: '21:00', breaks: [] },
          zone: 'dotonbori-namba',
          coords: { lat: 34.6691, lng: 135.5023 },
          isFixedTime: false,
          peakNote: '18:30~20:00 표 조기 매진 주의',
          holidayNote: '우천·증수 시 운휴 가능',
          category: '관광',
          costCategory: 'activity',
          isFoodSpot: false,
          name: '돈보리 리버 크루즈 & 글리코상 야경 (3인)',
          area: '도톤보리 선착장 (돈키호테 앞)',
          transitFromPrev: '헨나 호텔에서 도톤보리 선착장 도보 약 6분',
          signature: '20분 야경 유람선 탑승 3인 (1인 ¥1,500)',
          estimatedJpy: 4500,
          tip: '18:30 회차 매진 시 바로 19:00 회차를 발권하거나 아래 대안(호젠지/난바파크스)으로 전환한 뒤 도보 4분 거리 아지노야(19:10)로 이어가세요.',
          mapQuery: 'Tombori River Cruise Osaka',
          details: {
            address: '도톤보리 돈키호테 앞 선착장 (7-13 Soemoncho, Chuo-ku)',
            hours: '평일 11:00~21:00 (매시 00·30분 출항)',
            priceBreakdown: '성인 1인 ¥1,500 × 3명 = ¥4,500 (당일 선착장 발권)',
            highlights: [
              '도톤보리 강 9개 다리와 글리코상 정면 포토 스팟 통과',
              '체크인 직후 선착장 매표소에서 18:30 또는 19:00 회차 티켓 먼저 교환 권장',
            ],
            notice: '저녁 피크(18:30~20:00) 매진이 빠르므로 호텔 짐 두고 바로 들르세요.',
          },
          transitOptions: [
            {
              id: 'tr-d1-cruise-walk',
              mode: 'walk',
              icon: '🚶',
              label: '도보 이동',
              durationMin: 6,
              costJpy: 0,
              perPersonJpy: 0,
              costType: 'free',
              detail: '헨나 호텔 → 도톤보리 강변 산책로 450m',
              timetableNote: '상시 도보 · 길 건너 도톤보리 진입 약 6분',
            },
            {
              id: 'tr-d1-cruise-taxi',
              mode: 'taxi',
              icon: '🚕',
              label: '택시 1대',
              durationMin: 4,
              costJpy: 700,
              perPersonJpy: 233,
              costType: 'flat',
              detail: '도톤보리 북쪽 입구 하차',
              timetableNote: '상시 승차 · 기본요금 거리(도보가 오히려 빠를 수 있음)',
            },
          ],
          planBs: [
            {
              id: 'd1-sf-namba-parks',
              name: '난바 파크스 루프탑 가든 산책',
              area: '난카이 난바역 직결',
              zone: 'dotonbori-namba',
              coords: { lat: 34.6615, lng: 135.5018 },
              durationMin: 35,
              walkHint: '유람선 매진·우천 시',
              signature: '무료 옥상 야경 정원 산책',
              estimatedJpy: 0,
              closeTime: '23:00',
              businessHours: { open: '10:00', close: '23:00', breaks: [] },
              tip: '줄 설 필요 없이 시원한 야경 산책 후 도톤보리로 이동.',
              mapQuery: 'Namba Parks Garden Osaka',
            },
            {
              id: 'd1-sf-hozenji',
              name: '호젠지 골목 · 에비스바시 야경 산책',
              area: '도톤보리 호젠지',
              zone: 'dotonbori-namba',
              coords: { lat: 34.6679, lng: 135.5026 },
              durationMin: 30,
              walkHint: '대기 없이 가볍게 산책할 때',
              signature: '이끼 부처·전통 골목 산책 & 글리코상 인증샷',
              estimatedJpy: 0,
              closeTime: '23:30',
              businessHours: { is24Hours: true, isAlwaysOpen: true, open: null, close: null, breaks: [] },
              tip: '크루즈 대신 도톤보리 골목과 글리코상 야경을 여유롭게 둘러보기 좋음.',
              mapQuery: 'Hozenji Temple Osaka',
            },
          ],
        },
        {
          id: 'd1-dinner',
          time: '19:10',
          durationMin: 60,
          closeTime: '22:00',
          businessHours: { open: '11:00', close: '22:00', breaks: [{ start: '15:00', end: '17:00' }], closedDays: [1] },
          peakNote: '피크 18:30~20:00 대기 30~50분',
          holidayNote: '월요일 휴무 · 라스트오더 21:30',
          category: '먹방',
          costCategory: 'food',
          isFoodSpot: true,
          isFixedTime: false,
          zone: 'dotonbori-namba',
          coords: { lat: 34.6669, lng: 135.5008 },
          foodCategory: 'okonomi',
          name: '아지노야 본점 (3인 오코노미야키·생맥주)',
          area: '도톤보리 · 난바',
          transitFromPrev: '리버 크루즈 선착장에서 도보 약 4분',
          signature: '믹스 오코노미야키 2 + 야키소바 대 + 생맥주 3잔',
          estimatedJpy: 7500,
          tip: '19:10 피크 대기(20~40분) 시 카드를 눌러 치보/근처 맛집으로 즉시 전환하세요. 20:15 와나카(21:00 마감) 방문을 위해 식사 속도를 조절하면 좋습니다.',
          mapQuery: 'Ajinoya Honten Namba Osaka',
          details: {
            address: '1-7-16 Namba, Chuo-ku, Osaka (도톤보리 남쪽 골목)',
            hours: '화~일 11:00~22:00 (월요일 휴무 · 라스트오더 21:30)',
            priceBreakdown: '믹스 오코노미야키 2 + 야키소바 대 + 생맥주 3잔 약 ¥7,500 (1인 ¥2,500)',
            highlights: [
              '미슐랭 빕구르망 선정 오사카 대표 오코노미야키 노포',
              '철판에 직원이 구워줘 3인 식사가 깔끔하고 실패 없음',
            ],
            notice: '18:30~20:00 대기 30~50분 발생 가능. 줄이 길면 카드를 눌러 치보/근처 맛집으로 즉시 전환하세요.',
          },
          transitOptions: [
            {
              id: 'tr-d1-dinner-walk',
              mode: 'walk',
              icon: '🚶',
              label: '도보 이동',
              durationMin: 4,
              costJpy: 0,
              perPersonJpy: 0,
              costType: 'free',
              detail: '선착장 → 에비스바시 통과 도보 300m',
              timetableNote: '상시 도보 약 4분',
            },
            {
              id: 'tr-d1-dinner-taxi',
              mode: 'taxi',
              icon: '🚕',
              label: '택시 1대',
              durationMin: 3,
              costJpy: 700,
              perPersonJpy: 233,
              costType: 'flat',
              detail: '난바 대로변 하차',
              timetableNote: '상시 승차 · 보행자 전용구역 외곽 하차',
            },
          ],
          nearbyOptions: NEARBY_FOOD_POOL['dotonbori-namba'],
          planBs: [
            {
              id: 'd1-dinner-chibo',
              name: '치보 도톤보리 본점 (대형 좌석)',
              area: '도톤보리 중심',
              zone: 'dotonbori-namba',
              coords: { lat: 34.6688, lng: 135.5039 },
              durationMin: 60,
              foodCategory: 'okonomi',
              walkHint: '도보 4분 거리 · 3인석 회전 빠름',
              signature: '도톤보리 야키 · 돈페이야키 · 생맥주 3인',
              estimatedJpy: 7800,
              closeTime: '22:30',
              businessHours: { open: '11:00', close: '22:30', breaks: [] },
              peakNote: '피크 19:00 대기 15~25분',
              tip: '층수가 넓어 일행 좌석 배정이 가장 수월한 편.',
              mapQuery: 'Chibo Dotonbori Osaka',
            },
            {
              id: 'd1-dinner-mizuno',
              name: '미즈노 (美津の)',
              area: '도톤보리 메인',
              zone: 'dotonbori-namba',
              coords: { lat: 34.6684, lng: 135.5032 },
              durationMin: 60,
              foodCategory: 'okonomi',
              walkHint: '도보 3분 거리',
              signature: '야마이모(마) 야키 · 모던야키 3인',
              estimatedJpy: 6900,
              closeTime: '21:30',
              businessHours: { open: '11:00', close: '21:30', breaks: [], closedDays: [4] },
              peakNote: '피크 18:30~20:00 대기 30분+',
              holidayNote: '목요일 휴무',
              tip: '2층 철판 테이블이 있어 3인 식사가 편함.',
              mapQuery: 'Mizuno Okonomiyaki Dotonbori Osaka',
            },
          ],
        },
        {
          id: 'd1-snack',
          time: '20:15',
          durationMin: 40,
          closeTime: '21:00',
          businessHours: { open: '10:30', close: '21:00', breaks: [] },
          peakNote: '20:00 전후 줄 10~15분',
          holidayNote: '21:00 마감 · 재료 소진 주의',
          category: '간식',
          costCategory: 'food',
          isFoodSpot: true,
          isFixedTime: false,
          zone: 'dotonbori-namba',
          coords: { lat: 34.6656, lng: 135.5037 },
          foodCategory: 'cafe',
          name: '와나카 센니치마에 본점 (타코야키 & 돈키호테 보냉백)',
          area: '센니치마에 · 도톤보리',
          transitFromPrev: '아지노야에서 도보 약 4분 (식사 후 숙소 도보 6분)',
          signature: '타코야키 12알 × 2판 + 하이볼/음료 + 돈키호테 보냉백 점검',
          estimatedJpy: 2400,
          tip: '와나카는 21:00 마감(재료 소진 시 조기 마감)입니다. 저녁 식사가 길어지면 22:00까지 여는 쿠쿠루로 전환하고, 돈키호테에서 보냉백 챙겨 호텔 도보 6분 귀가.',
          mapQuery: 'Takoyaki Wanaka Sennichimae Honten Osaka',
          details: {
            address: '11-19 Nanbasennichimae, Chuo-ku, Osaka',
            hours: '10:30~21:00 (재료 소진 시 조기 마감)',
            priceBreakdown: '타코야키 12알 × 2판 + 음료/하이볼 + 돈키호테 보냉백 약 ¥2,400',
            highlights: [
              '겉바속촉 반죽과 가쓰오부시·시오(소금) 맛이 인기 메뉴',
              '귀가 전 도톤보리 돈키호테에서 내일 클리닉용 작은 보냉백·물 사전 구매',
            ],
            notice: '21:00 마감이라 저녁 식사가 길어지면 쿠쿠루(22:00 마감)로 교체하세요.',
          },
          transitOptions: [
            {
              id: 'tr-d1-snack-walk',
              mode: 'walk',
              icon: '🚶',
              label: '도보 이동',
              durationMin: 4,
              costJpy: 0,
              perPersonJpy: 0,
              costType: 'free',
              detail: '아지노야 → 센니치마에 상점가 도보 320m',
              timetableNote: '상시 도보 약 4분 (식사 후 숙소 도보 6분)',
            },
            {
              id: 'tr-d1-snack-taxi',
              mode: 'taxi',
              icon: '🚕',
              label: '택시 1대',
              durationMin: 3,
              costJpy: 700,
              perPersonJpy: 233,
              costType: 'flat',
              detail: '센니치마에 입구 하차',
              timetableNote: '상시 승차 · 기본요금 거리',
            },
          ],
          nearbyOptions: NEARBY_FOOD_POOL['dotonbori-namba'],
          planBs: [
            {
              id: 'd1-snack-kukuru',
              name: '쿠쿠루 도톤보리 본점',
              area: '도톤보리 강변',
              zone: 'dotonbori-namba',
              coords: { lat: 34.6688, lng: 135.5009 },
              durationMin: 35,
              foodCategory: 'cafe',
              walkHint: '도보 5분 거리',
              signature: '대왕 문어 타코야키 3인 세트',
              estimatedJpy: 2700,
              closeTime: '22:00',
              businessHours: { open: '11:00', close: '22:00', breaks: [] },
              tip: '실내 좌석이 있어 서서 먹기 싫을 때 좋음.',
              mapQuery: 'Kukuru Dotonbori Honten Osaka',
            },
            {
              id: 'd1-snack-akaoni',
              name: '아카오니 도톤보리 본점',
              area: '도톤보리 남쪽',
              zone: 'dotonbori-namba',
              coords: { lat: 34.6682, lng: 135.5025 },
              durationMin: 35,
              foodCategory: 'cafe',
              walkHint: '도보 4분 거리',
              signature: '육수 타코야키(차푸차푸) & 파 토핑 3인',
              estimatedJpy: 2400,
              closeTime: '22:00',
              businessHours: { open: '11:00', close: '22:00', breaks: [] },
              tip: '줄이 상대적으로 짧고 바로 먹을 공간이 있음.',
              mapQuery: 'Akaoni Takoyaki Dotonbori Osaka',
            },
          ],
        },
      ],
    },
    {
      id: 'day2',
      shortLabel: 'Day 2',
      dateLabel: '12/9 (수)',
      isoDate: '2026-12-09',
      title: '오사카성 천수각 · 이른 점심 → 13:00 슬림클리닉 · 우메다 야경 · 와규',
      areaSummary: '헨나 호텔 → 오사카성 → 신사이바시(점심·13:00 슬림클리닉) → 헨나 호텔(냉장) → 우메다 공중정원 → 난바',
      theme: '오전 오사카성 관광과 이른 점심 후 13:00 3명 슬림클리닉·숙소 냉장 보관을 마치고 우메다 공중정원·야키니쿠까지',
      spots: [
        {
          id: 'd2-sf-castle',
          time: '09:45',
          durationMin: 75,
          closeTime: '17:00',
          businessHours: { open: '09:00', close: '17:00', breaks: [] },
          zone: 'castle',
          coords: { lat: 34.6873, lng: 135.5262 },
          isFixedTime: false,
          category: '관광',
          costCategory: 'activity',
          isFoodSpot: false,
          name: '오사카성 공원 산책 & 천수각 관람 (3인)',
          area: '오사카조코엔',
          transitFromPrev: '헨나 호텔 → 신사이바시/모리노미야역 (지하철 약 20분)',
          signature: '천수각 전망대 입장 3인 (1인 ¥600) + 성곽 여유 산책',
          estimatedJpy: 1800,
          tip: '아침 햇빛 아래 한산한 오사카성을 둘러보고 11:15 신사이바시로 이동해 점심 식사. 일정이 무거우면 눌러서 교체/빼기 가능.',
          mapQuery: 'Osaka Castle Tenshukaku',
          details: {
            address: '1-1 Osakajo, Chuo-ku, Osaka',
            hours: '천수각 09:00~17:00 (입장 마감 16:30)',
            priceBreakdown: '천수각 입장권 1인 ¥600 × 3명 = ¥1,800 (공원 산책 무료)',
            highlights: [
              '8층 전망대에서 오사카 시내 파노라마 뷰 관람',
              '사전 온라인 QR 티켓을 예매해두면 매표소 줄 없이 바로 입장 가능',
            ],
            notice: '11:15 점심과 13:00 병원 예약을 맞추려면 11:00 이전 공원에서 출발하세요.',
          },
          transitOptions: [
            {
              id: 'tr-d2-castle-subway',
              mode: 'subway',
              icon: '🚇',
              label: '지하철 (나가호리츠루미료쿠치선)',
              durationMin: 20,
              costJpy: 720,
              perPersonJpy: 240,
              costType: 'per-person',
              detail: '신사이바시역 → 모리노미야역 하차 (도보 10분)',
              timetableNote: '배차 5~7분 간격 · 09:25경 호텔 출발 권장',
            },
            {
              id: 'tr-d2-castle-taxi',
              mode: 'taxi',
              icon: '🚕',
              label: '택시 1대',
              durationMin: 14,
              costJpy: 2200,
              perPersonJpy: 733,
              costType: 'flat',
              detail: '헨나 호텔 → 오테몬 입구 정문 하차 (도보 시간 절약)',
              timetableNote: '상시 승차 · 추운 아침 걷기 줄이기 좋음 (3인 1인당 ¥733)',
            },
          ],
          planBs: [
            {
              id: 'd2-sf-history',
              name: '오사카 역사박물관 (실내 관람)',
              area: '다니마치욘초메역 바로 앞',
              zone: 'castle',
              coords: { lat: 34.682, lng: 135.5207 },
              durationMin: 60,
              walkHint: '우천·추위 피할 때',
              signature: '10층 오사카성 파노라마 뷰 + 역사 전시 3인',
              estimatedJpy: 1800,
              closeTime: '17:00',
              businessHours: { open: '09:30', close: '17:00', breaks: [], closedDays: [2] },
              holidayNote: '화요일 휴관',
              tip: '실내가 따뜻하고 오사카성 전경 사진 스팟이 뛰어남.',
              mapQuery: 'Osaka Museum of History',
            },
            {
              id: 'd2-sf-amemura',
              name: '아메무라 · 호리에 모닝 커피 산책 (숙소 주변)',
              area: '니시신사이바시 · 아메무라',
              zone: 'shinsaibashi-horie',
              coords: { lat: 34.6741, lng: 135.4982 },
              durationMin: 60,
              walkHint: '오전 여유롭게 쉬고 싶을 때',
              signature: '릴로 커피 로스터스 드립커피 + 동네 산책 3인',
              estimatedJpy: 3000,
              closeTime: '22:00',
              businessHours: { open: '09:00', close: '22:00', breaks: [] },
              tip: '지하철 이동 없이 헨나 호텔 주변에서 천천히 오전 시간을 보내기 좋음.',
              mapQuery: 'LiLo Coffee Roasters Osaka',
            },
          ],
        },
        {
          id: 'd2-lunch',
          time: '11:15',
          durationMin: 75,
          closeTime: '15:00',
          businessHours: { open: '11:00', close: '22:00', breaks: [{ start: '15:00', end: '17:00' }] },
          peakNote: '12:00~13:30 피크(11:15 오픈런 여유)',
          holidayNote: '12:30까지 여유 식사 후 13:00 병원 이동',
          category: '먹방',
          costCategory: 'food',
          isFoodSpot: true,
          isFixedTime: false,
          zone: 'shinsaibashi-horie',
          coords: { lat: 34.6718, lng: 135.5004 },
          foodCategory: 'meat',
          name: '규카츠 모토무라 신사이바시점 (병원 전 이른 점심)',
          area: '신사이바시 · 슬림클리닉 도보 5분',
          transitFromPrev: '다니마치욘초메/모리노미야 → 신사이바시역 (지하철 약 15분)',
          signature: '규카츠 정식 3인 (13:00 진료 전 든든하게 식사)',
          estimatedJpy: 7500,
          tip: '11:15 이른 점심이라 줄이 짧고 12:30에 여유롭게 일어나 걸어서 12:50 슬림클리닉 도착 가능. 라멘·스시 등 다른 메뉴로도 교체 가능!',
          mapQuery: 'Gyukatsu Motomura Shinsaibashi Osaka',
          details: {
            address: '2-13-14 Shinsaibashisuji, Chuo-ku, Osaka (B1F)',
            hours: '11:00~22:00 (오전 11:15 오픈런 대기 최소)',
            priceBreakdown: '규카츠 정식 1인 약 ¥2,500 × 3명 = ¥7,500',
            highlights: [
              '개인 미니 화로에 원하는 굽기로 직접 구워 먹는 소고기 규카츠',
              '식사 후 13:00 슬림클리닉까지 도보 5분 동선이라 시간 관리에 유리',
            ],
            notice: '12:00 이후 줄이 길어지면 바로 이치란·츠케멘 스즈메로 교체해 13:00 병원 지각을 막으세요.',
          },
          transitOptions: [
            {
              id: 'tr-d2-lunch-subway',
              mode: 'subway',
              icon: '🚇',
              label: '지하철 (나가호리츠루미료쿠치선)',
              durationMin: 15,
              costJpy: 720,
              perPersonJpy: 240,
              costType: 'per-person',
              detail: '모리노미야/다니마치욘초메 → 신사이바시역',
              timetableNote: '배차 5~7분 간격 · 약 15분 소요',
            },
            {
              id: 'tr-d2-lunch-taxi',
              mode: 'taxi',
              icon: '🚕',
              label: '택시 1대',
              durationMin: 11,
              costJpy: 1800,
              perPersonJpy: 600,
              costType: 'flat',
              detail: '오사카성 정문 → 신사이바시 직행',
              timetableNote: '상시 승차 · 11:05 출발 시 11:16 매장 앞 도착',
            },
          ],
          nearbyOptions: NEARBY_FOOD_POOL['shinsaibashi-horie'],
          planBs: [
            {
              id: 'd2-lunch-daiki',
              name: '다이키 수산 신사이바시점 (회전초밥)',
              area: '신사이바시 · 미나미센바',
              zone: 'shinsaibashi-horie',
              coords: { lat: 34.6733, lng: 135.5014 },
              durationMin: 60,
              foodCategory: 'sushi',
              walkHint: '슬림클리닉 도보 4분 거리',
              signature: '모둠 회전초밥 3인 (부담 없는 점심)',
              estimatedJpy: 7800,
              closeTime: '22:00',
              businessHours: { open: '11:00', close: '22:00', breaks: [] },
              tip: '양 조절이 쉽고 속이 편해 병원 방문 전 점심으로 아주 좋음.',
              mapQuery: 'Daiki Suisan Shinsaibashi Osaka',
            },
            {
              id: 'd2-lunch-ichiran',
              name: '이치란 신사이바시점',
              area: '신사이바시역 도보 3분',
              zone: 'shinsaibashi-horie',
              coords: { lat: 34.6703, lng: 135.4998 },
              durationMin: 45,
              foodCategory: 'ramen',
              walkHint: '도보 4분 거리',
              signature: '돈코츠 라멘 3인 (빠른 식사)',
              estimatedJpy: 4200,
              closeTime: '23:00',
              businessHours: { open: '10:00', close: '23:00', breaks: [] },
              tip: '대기·식사 시간이 짧아 병원 시간 여유 확보에 유리함.',
              mapQuery: 'Ichiran Shinsaibashi Osaka',
            },
          ],
        },
        {
          id: 'd2-clinic',
          requiresBooking: 'clinic',
          time: '13:00',
          durationMin: 80,
          closeTime: '19:00',
          zone: 'shinsaibashi-horie',
          coords: { lat: 34.6746, lng: 135.5012 },
          isFixedTime: true,
          peakNote: '3명 동시 진료·수령 약 60~75분 소요 예상',
          holidayNote: '여권 원본 필수 · 지도명 AND美容外科(10F)',
          category: '병원',
          costCategory: 'clinic',
          isFoodSpot: false,
          name: '슬림클리닉 신사이바시점 — 3명 전원 마운자로 처방 [13:00 예약 확정]',
          area: '미나미센바 3-6-18 케이즈 빌딩 10F (AND미용외과)',
          transitFromPrev: '점심 식사 후 도보 약 5분 (12:50까지 10층 접수 도착 · 여권+보냉백 지참)',
          signature: '12/9(수) 13:00 3명 전원 대면 진료·처방 수령 (용량별 비용 상이)',
          estimatedJpy: 45000,
          tip: '중요: 지도·건물 간판에는 AND美容外科(케이즈 빌딩 10층)로 표시됩니다. 3인 모두 여권 원본, 영문/일문 처방전·영수증 발급, 보냉백 수령을 꼭 확인하세요.',
          mapQuery: 'AND美容外科 心斎橋院, 3-6-18 Minamisenba, Chuo-ku, Osaka',
          details: {
            address: '3-6-18 Minamisenba, Chuo-ku, Osaka (케이즈 빌딩 10F · AND美容外科)',
            hours: '12/9(수) 13:00 예약 확정 (12:50까지 10층 접수 도착 권장)',
            priceBreakdown: '3인 마운자로 진료·처방 예상 ¥45,000 (1인 약 ¥15,000, 용량별 상이)',
            highlights: [
              '건물 표기명이 AND美容外科(AND미용외과)이므로 입간판 확인 후 엘리베이터 10층 이동',
              '3인 전원 여권 원본 지참 + 영문/일문 처방전·진료영수증·보냉백 수령 확인',
            ],
            notice: '고정 예약 시각(13:00)입니다. 점심이 늦어지면 12:40 전에 식사를 마무리하고 출발하세요.',
          },
          transitOptions: [
            {
              id: 'tr-d2-clinic-walk',
              mode: 'walk',
              icon: '🚶',
              label: '도보 이동',
              durationMin: 5,
              costJpy: 0,
              perPersonJpy: 0,
              costType: 'free',
              detail: '신사이바시 식당 → 미나미센바 3-6-18 약 380m',
              timetableNote: '상시 도보 약 5분 · 12:45 출발 권장',
            },
            {
              id: 'tr-d2-clinic-taxi',
              mode: 'taxi',
              icon: '🚕',
              label: '택시 1대',
              durationMin: 3,
              costJpy: 700,
              perPersonJpy: 233,
              costType: 'flat',
              detail: '케이즈 빌딩 앞 하차 (지각 방지)',
              timetableNote: '상시 승차 · 시간 임박 시 3분 내 도착',
            },
          ],
          planBs: [
            {
              id: 'd2-clinic-umeda',
              name: '슬림클리닉 우메다점 (AND미용외과 · 코프레 우메다 B2F)',
              area: '히가시우메다역 도보 1분 (지하 2층)',
              zone: 'umeda',
              coords: { lat: 34.7009, lng: 135.5016 },
              durationMin: 80,
              walkHint: '우메다점 예약일 경우 1탭 전환',
              signature: '12/9(수) 13:00 3명 진료·처방 (코프레 우메다 B2F)',
              estimatedJpy: 45000,
              closeTime: '19:00',
              tip: '예약 확인서가 우메다점이라면 이 카드로 전환하세요. 처방 후 미도스지선으로 헨나 호텔 냉장 복귀(약 18분).',
              mapQuery: 'AND美容外科 梅田院, 2-12-4 Sonezaki, Kita-ku, Osaka',
            },
          ],
        },
        {
          id: 'd2-fridge-drop',
          requiresBooking: 'clinic-accommodation',
          time: '14:30',
          durationMin: 45,
          zone: 'shinsaibashi-horie',
          coords: { lat: 34.6725, lng: 135.4979 },
          isFixedTime: false,
          category: '준비',
          costCategory: 'transit',
          isFoodSpot: false,
          name: '헨나 호텔 복귀 · 마운자로 객실 냉장(2~8°C) 보관 & 30분 휴식',
          area: '헨나 호텔 오사카 난바 (니시신사이바시)',
          transitFromPrev: '슬림클리닉 신사이바시점 → 헨나 호텔 도보 약 10분',
          signature: '처방약 냉장실 보관(동결 금지!) · 아이스팩 냉동실 재동결 · 객실 휴식',
          estimatedJpy: 0,
          tip: '절대 냉동실에 넣지 말고 전원이 켜진 냉장실(2~8°C)에 보관하세요. 휴식 후 빈손으로 가볍게 우메다 야경 출발.',
          mapQuery: 'Henn na Hotel Osaka Namba, 2-10-16 Nishishinsaibashi, Chuo-ku, Osaka',
          details: {
            address: '2-10-16 Nishishinsaibashi, Chuo-ku, Osaka (헨나 호텔)',
            hours: '진료 완료 직후 복귀 (~15:15 휴식 후 우메다 출발)',
            priceBreakdown: '객실 냉장 보관 추가 비용 ¥0',
            highlights: [
              '처방약 본체는 냉장실(2~8°C) 보관 — 냉동실 투입 시 약물 변질 위험',
              '보냉제/아이스팩만 냉동실에 재동결해 내일 출국용으로 준비',
            ],
            notice: '보관 후 외투·보조배터리만 챙겨 우메다로 가볍게 이동하세요.',
          },
          transitOptions: [
            {
              id: 'tr-d2-fridge-walk',
              mode: 'walk',
              icon: '🚶',
              label: '도보 복귀',
              durationMin: 10,
              costJpy: 0,
              perPersonJpy: 0,
              costType: 'free',
              detail: '미나미센바 → 아메리카무라 약 750m',
              timetableNote: '상시 도보 약 10분 (아이스팩 쿨링 유지)',
            },
            {
              id: 'tr-d2-fridge-taxi',
              mode: 'taxi',
              icon: '🚕',
              label: '택시 1대',
              durationMin: 4,
              costJpy: 800,
              perPersonJpy: 267,
              costType: 'flat',
              detail: '호텔 정문 하차 · 처방약 빠르게 냉장 보관',
              timetableNote: '상시 승차 · 4분 내 객실 도착',
            },
          ],
          planBs: [],
        },
        {
          id: 'd2-sf-sky',
          time: '16:15',
          durationMin: 90,
          closeTime: '22:00',
          businessHours: { open: '09:30', close: '22:30', breaks: [] },
          zone: 'umeda',
          coords: { lat: 34.7053, lng: 135.4897 },
          isFixedTime: false,
          peakNote: '일몰 16:40~17:30 혼잡',
          holidayNote: '입장 마감 22:00',
          category: '관광',
          costCategory: 'activity',
          isFoodSpot: false,
          name: '우메다 스카이빌딩 공중정원 전망대 (3인)',
          area: '우메다 북쪽',
          transitFromPrev: '헨나 호텔 → 신사이바시역(도보 6분) → 우메다역(미도스지선 7분 + 도보 10분)',
          signature: '39~40층 360도 일몰·야경 전망대 3인 (1인 ¥2,000)',
          estimatedJpy: 6000,
          tip: '12월 일몰(16:50 전후)에 맞춰 올라가면 노을과 야경을 동시에 감상 가능. 다른 코스를 원하면 HEP FIVE·신세카이로 교체 가능.',
          mapQuery: 'Umeda Sky Building Kuchu Teien Observatory',
          details: {
            address: '1-1-88 Oyodonaka, Kita-ku, Osaka',
            hours: '09:30~22:30 (입장 마감 22:00 · 12월 일몰 16:50경)',
            priceBreakdown: '성인 1인 ¥2,000 × 3명 = ¥6,000',
            highlights: [
              '39~40층 야외 루프탑 회랑에서 360도 오사카 노을·야경 감상',
              '지하 1층 타키미코지(레트로 식당가) 구경 가능',
            ],
            notice: '16:40~17:30 일몰 시간대 승강기 대기 15~20분 발생 가능.',
          },
          transitOptions: [
            {
              id: 'tr-d2-sky-subway',
              mode: 'subway',
              icon: '🚇',
              label: '미도스지선 + 도보',
              durationMin: 23,
              costJpy: 720,
              perPersonJpy: 240,
              costType: 'per-person',
              detail: '신사이바시역 → 우메다역(7분) + 지하도 도보 10분',
              timetableNote: '배차 3~4분 간격 · 호텔에서 총 약 23분 소요',
            },
            {
              id: 'tr-d2-sky-taxi',
              mode: 'taxi',
              icon: '🚕',
              label: '택시 1대 (직행)',
              durationMin: 15,
              costJpy: 2400,
              perPersonJpy: 800,
              costType: 'flat',
              detail: '호텔 → 스카이빌딩 앞 직행 (걷기 대폭 단축)',
              timetableNote: '상시 승차 · 우메다역 지하도 도보 없이 정문 하차',
            },
          ],
          planBs: [
            {
              id: 'd2-sf-hepfive',
              name: 'HEP FIVE 관람차 (우메다)',
              area: '우메다역 도보 3분',
              zone: 'umeda',
              coords: { lat: 34.7039, lng: 135.5002 },
              durationMin: 45,
              walkHint: '걷기 피곤하거나 바람 강할 때',
              signature: '붉은 대관람차 3인 탑승 (1인 ¥600)',
              estimatedJpy: 1800,
              closeTime: '22:45',
              businessHours: { open: '11:00', close: '22:45', breaks: [] },
              tip: '이동 거리가 짧고 난바로 내려가기 전에 가볍게 즐기기 좋음.',
              mapQuery: 'HEP FIVE Ferris Wheel Osaka',
            },
            {
              id: 'd2-sf-shinsekai',
              name: '신세카이 츠텐카쿠 산책 & 다루마 쿠시카츠 (1차)',
              area: '신세카이 · 에비스초',
              zone: 'shinsekai',
              coords: { lat: 34.652, lng: 135.5063 },
              durationMin: 90,
              walkHint: '우메다 대신 레트로 먹자골목 원할 때',
              signature: '츠텐카쿠 거리 + 쿠시카츠·생맥주 3인',
              estimatedJpy: 8100,
              closeTime: '21:30',
              businessHours: { open: '11:00', close: '21:30', breaks: [] },
              tip: '우메다 대신 남쪽 신세카이에서 튀김과 맥주로 가볍게 1차 즐기기 좋음.',
              mapQuery: 'Kushikatsu Daruma Shinsekai Sohonten Osaka',
            },
          ],
        },
        {
          id: 'd2-dinner',
          time: '18:30',
          durationMin: 90,
          closeTime: '22:00',
          businessHours: { open: '17:00', close: '22:00', breaks: [], closedDays: [1] },
          peakNote: '18:30~20:30 만석 주의(예약 또는 대안 활용)',
          holidayNote: '월요일 휴무 · 라스트오더 21:30',
          category: '먹방',
          costCategory: 'food',
          isFoodSpot: true,
          isFixedTime: false,
          zone: 'dotonbori-namba',
          coords: { lat: 34.6683, lng: 135.5030 },
          foodCategory: 'meat',
          name: '이타마에 야키니쿠 잇토 (3인 와규 만찬)',
          area: '난바 · 신사이바시',
          transitFromPrev: '우메다 → 난바역 (미도스지선 약 9분 · 식사 후 숙소 도보 6분)',
          signature: '특선 와규 모둠 · 우설 · 갈비 + 하이볼/맥주 3인',
          estimatedJpy: 19500,
          tip: '18:30 조금 이른 저녁으로 여유 있게 와규 만찬. 만석이면 카드 눌러서 리키마루·호젠지 이자카야·스시잔마이 등으로 바로 바꿀 수 있습니다.',
          mapQuery: 'Itamae Yakiniku Itto Shinsaibashi Osaka',
          details: {
            address: '1-14-14 Higashishinsaibashi, Chuo-ku, Osaka (신사이바시·난바 인근)',
            hours: '17:00~22:00 (월요일 휴무 · 라스트오더 21:30)',
            priceBreakdown: '특선 와규 모둠·우설·갈비 + 주류 3인 약 ¥19,500 (1인 ¥6,500)',
            highlights: [
              '정육점 직영급 고품질 와규와 두툼한 우설이 대표 메뉴',
              '식사 후 헨나 호텔까지 도보 6~8분 거리로 2일차 마무리 최적',
            ],
            notice: '만석 시 바로 리키마루 야키니쿠 또는 호젠지 이자카야로 1탭 전환하세요.',
          },
          transitOptions: [
            {
              id: 'tr-d2-dinner-subway',
              mode: 'subway',
              icon: '🚇',
              label: '미도스지선 (우메다→난바/신사이바시)',
              durationMin: 15,
              costJpy: 720,
              perPersonJpy: 240,
              costType: 'per-person',
              detail: '우메다역 → 신사이바시역 7분 + 도보',
              timetableNote: '배차 3~4분 간격 · 약 15분 소요',
            },
            {
              id: 'tr-d2-dinner-taxi',
              mode: 'taxi',
              icon: '🚕',
              label: '택시 1대',
              durationMin: 12,
              costJpy: 2000,
              perPersonJpy: 667,
              costType: 'flat',
              detail: '우메다 → 신사이바시 식당 앞 하차',
              timetableNote: '상시 승차 · 다리 아플 때 추천 (3인 1인당 ¥667)',
            },
          ],
          nearbyOptions: NEARBY_FOOD_POOL['dotonbori-namba'],
          planBs: [
            {
              id: 'd2-dinner-rikimaru',
              name: '야키니쿠 리키마루 난바/도톤보리점',
              area: '난바 · 도톤보리',
              zone: 'dotonbori-namba',
              coords: { lat: 34.6686, lng: 135.5015 },
              durationMin: 90,
              foodCategory: 'meat',
              walkHint: '도보 4분 · 3인 배부르게 먹기 최적',
              signature: '프리미엄 야키니쿠 3인 세트/무한리필 + 음료',
              estimatedJpy: 16500,
              closeTime: '23:00',
              businessHours: { open: '16:00', close: '23:00', breaks: [] },
              tip: '좌석이 많아 3인 입장이 쉽고 양껏 먹기 좋음.',
              mapQuery: 'Yakiniku Rikimaru Dotonbori Osaka',
            },
            {
              id: 'd2-dinner-hozenji',
              name: '호젠지 요코초 숯불 이자카야',
              area: '도톤보리 호젠지',
              zone: 'dotonbori-namba',
              coords: { lat: 34.6679, lng: 135.5026 },
              durationMin: 75,
              foodCategory: 'izakaya',
              walkHint: '도보 5분 거리',
              signature: '숯불 꼬치·가라아게·안주 모둠 + 생맥주 3인',
              estimatedJpy: 12000,
              closeTime: '22:30',
              businessHours: { open: '17:00', close: '22:30', breaks: [] },
              tip: '전통 골목 감성과 가성비 좋은 3인 술자리.',
              mapQuery: 'Hozenji Yokocho Osaka',
            },
          ],
        },
      ],
    },
    {
      id: 'day3',
      shortLabel: 'Day 3',
      dateLabel: '12/10 (목)',
      isoDate: '2026-12-10',
      title: '여유 체크아웃 · 구로몬시장 아점 → 11:30 공항 출발',
      areaSummary: '헨나 호텔(니시신사이바시) → 난카이 난바역 · 구로몬시장 → 간사이공항 T1',
      theme: '아침 09:00 여유 체크아웃 후 보냉백은 기내 가방에 챙기고 11:30 난카이 난바역 출발 데드라인 사수',
      spots: [
        {
          id: 'd3-checkout',
          requiresBooking: 'accommodation',
          time: '09:00',
          durationMin: 20,
          zone: 'shinsaibashi-horie',
          coords: { lat: 34.6645, lng: 135.5019 },
          isFixedTime: false,
          category: '준비',
          costCategory: 'transit',
          isFoodSpot: false,
          name: '헨나 호텔 체크아웃 · 보냉백 기내 분리 & 난카이 난바역 코인라커 (3인)',
          area: '난카이 난바역',
          transitFromPrev: '헨나 호텔 → 난카이 난바역 (캐리어 3개 택시 5분 또는 도보 13분 · 로비 보관도 가능)',
          signature: '마운자로+보냉팩(기내 가방) · 3인 캐리어 라커 3개(¥2,100)',
          estimatedJpy: 2100,
          tip: '객실 냉장고에서 마운자로를 꺼내 보냉백(기내 손가방!)에 넣고 체크아웃. 100ml 초과 액체류만 위탁 캐리어(인당 15kg)에 분리.',
          mapQuery: 'Nankai Namba Station Coin Locker Osaka',
          details: {
            address: '난카이 난바역 2층 중앙개찰구 / 3층 북개찰구 코인라커',
            hours: '09:00 체크아웃 · 코인라커 당일 이용 (~24:00)',
            priceBreakdown: '대형 코인라커 ¥700 × 3개 = ¥2,100 (100엔 동전/ICOCA)',
            highlights: [
              '체크아웃 전 냉장고 안 마운자로를 꺼내 보냉백(기내 가방!)으로 이동',
              '100ml 초과 화장품·액체류는 위탁용 캐리어에 넣고 코인라커 보관',
            ],
            notice: '공항 이동 카드의 짐 회수 시작 시각까지 라커 앞으로 돌아오세요.',
          },
          transitOptions: [
            {
              id: 'tr-d3-checkout-walk',
              mode: 'walk',
              icon: '🚶',
              label: '도보 이동',
              durationMin: 15,
              costJpy: 0,
              perPersonJpy: 0,
              costType: 'free',
              detail: '헨나 호텔 → 난카이 난바역 약 1km',
              timetableNote: '캐리어 기준 시속 4km · 지도 보행 경로 971m',
            },
            {
              id: 'tr-d3-checkout-taxi',
              mode: 'taxi',
              icon: '🚕',
              label: '택시 1대',
              durationMin: 10,
              costJpy: 1000,
              perPersonJpy: 333,
              costType: 'flat',
              detail: '캐리어 3개 적재 · 난카이 난바역 정면 하차',
              timetableNote: '승차 대기 포함 예상 약 10분',
            },
            {
              id: 'tr-d3-checkout-subway',
              mode: 'subway',
              icon: '🚇',
              label: '미도스지선 (1정거장)',
              durationMin: 19,
              costJpy: 570,
              perPersonJpy: 190,
              costType: 'per-person',
              detail: '신사이바시역 → 난바역 (난카이 연결통로)',
              timetableNote: '환승 이동까지 더하면 도보보다 오래 걸림',
            },
          ],
          planBs: [],
        },
        {
          id: 'd3-market',
          time: '09:30',
          durationMin: 55,
          closeTime: '11:00',
          businessHours: { open: '09:00', close: '17:00', breaks: [] },
          peakNote: '10:30 이후 단체 관광객 혼잡',
          holidayNote: '점포별 휴무 상이 · 현금 1,000엔권 준비',
          category: '먹방',
          costCategory: 'food',
          isFoodSpot: true,
          isFixedTime: false,
          zone: 'kuromon-namba',
          coords: { lat: 34.6655, lng: 135.5065 },
          foodCategory: 'sushi',
          name: '구로몬 시장 3인 해산물·와규 꼬치 브런치',
          area: '구로몬시장 (닛폰바시)',
          transitFromPrev: '난카이 난바역에서 도보 약 8분',
          signature: '참치 오토로·가리비 버터구이·고베규 꼬치·성게 3인',
          estimatedJpy: 10500,
          tip: '여러 가게에서 1~2접시씩 여유 있게 나눠 먹기. 정식 식사가 좋으면 카드 눌러서 키즈시장 카이센동·후쿠타로·마루후쿠 커피로 변경.',
          mapQuery: 'Kuromon Ichiba Market Osaka',
          details: {
            address: '2-4-1 Nipponbashi, Chuo-ku, Osaka',
            hours: '대부분 점포 09:00~17:00 (09:30~10:30 방문 시 여유)',
            priceBreakdown: '참치·가리비·와규 꼬치·성게 등 3인 분담 약 ¥10,500',
            highlights: [
              '난바역에서 걸어가 아케이드 지붕 아래서 편하게 아침 겸 점심 해결',
              '현금만 받는 노점이 많아 1,000엔권 지폐 미리 준비',
            ],
            notice: '10:30 이후 단체 관광객이 급증하므로 시간 엄수(10:25 출발)가 좋습니다.',
          },
          transitOptions: [
            {
              id: 'tr-d3-market-walk',
              mode: 'walk',
              icon: '🚶',
              label: '도보 이동',
              durationMin: 8,
              costJpy: 0,
              perPersonJpy: 0,
              costType: 'free',
              detail: '난카이 난바역 → 구로몬시장 650m',
              timetableNote: '상시 도보 약 8분',
            },
            {
              id: 'tr-d3-market-taxi',
              mode: 'taxi',
              icon: '🚕',
              label: '택시 1대',
              durationMin: 4,
              costJpy: 700,
              perPersonJpy: 233,
              costType: 'flat',
              detail: '구로몬시장 서문 하차',
              timetableNote: '상시 승차 · 약 4분',
            },
            {
              id: 'tr-d3-market-subway',
              mode: 'subway',
              icon: '🚇',
              label: '센니치마에선 (1정거장)',
              durationMin: 6,
              costJpy: 570,
              perPersonJpy: 190,
              costType: 'per-person',
              detail: '난바역 → 닛폰바시역 10번 출구 도보 2분',
              timetableNote: '배차 4~6분 간격 · 구로몬시장 바로 앞 하차',
            },
          ],
          nearbyOptions: NEARBY_FOOD_POOL['kuromon-namba'],
          planBs: [
            {
              id: 'd3-market-kizu',
              name: '오사카 키즈 도매시장 (카이센동 3인)',
              area: '다이코쿠초 (난바 남쪽)',
              zone: 'kuromon-namba',
              coords: { lat: 34.6552, lng: 135.4979 },
              durationMin: 55,
              foodCategory: 'sushi',
              walkHint: '도보 12분 · 가성비 최고',
              signature: '특선 카이센동 3그릇 + 우니/연어 추가',
              estimatedJpy: 7500,
              closeTime: '11:00',
              businessHours: { open: '06:00', close: '14:00', breaks: [], closedDays: [0, 3] },
              holidayNote: '수·일 휴장(목 영업) · 오전 마감',
              tip: '구로몬보다 현지식이고 한 그릇으로 든든함.',
              mapQuery: 'Osaka Kizu Wholesale Market',
            },
            {
              id: 'd3-market-marufuku',
              name: '마루후쿠 커피 센니치마에 본점',
              area: '센니치마에',
              zone: 'kuromon-namba',
              coords: { lat: 34.6662, lng: 135.5039 },
              durationMin: 45,
              foodCategory: 'cafe',
              walkHint: '도보 6분 거리',
              signature: '핫케이크 · 토스트 · 커피 3인 모닝',
              estimatedJpy: 4500,
              closeTime: '11:00',
              businessHours: { open: '08:00', close: '23:00', breaks: [] },
              tip: '아침 해산물이 부담스러울 때 클래식 킷사텐 모닝.',
              mapQuery: 'Marufuku Coffee Sennichimae Honten Osaka',
            },
          ],
        },
        {
          id: 'd3-shopping',
          time: '10:35',
          durationMin: 35,
          closeTime: '11:15',
          businessHours: { open: '09:00', close: '20:00', breaks: [] },
          deadlineTime: '11:15',
          deadlineType: 'airport',
          peakNote: '갓 구운 줄 15~25분 소요',
          holidayNote: '11:15 마감(11:30 열차 데드라인)',
          category: '쇼핑',
          costCategory: 'food',
          isFoodSpot: true,
          isFixedTime: false,
          zone: 'kuromon-namba',
          coords: { lat: 34.6659, lng: 135.5015 },
          foodCategory: 'cafe',
          name: '리쿠로 오지상 치즈케이크 & 난바 마지막 쇼핑 (3인)',
          area: '난바 본점 · 난바 CITY',
          transitFromPrev: '구로몬시장에서 난바역 방향 도보 약 7분',
          signature: '갓 구운 치즈케이크 · 기념품 3인 (11:15 마감)',
          estimatedJpy: 9000,
          tip: '11:15 전에는 코인라커 앞으로 복귀해야 11:30 공항 열차를 여유롭게 탑승합니다.',
          mapQuery: 'Rikuro Ojisan Namba Main Store Osaka',
          details: {
            address: '3-2-28 Namba, Chuo-ku, Osaka (에비스바시스지)',
            hours: '09:00~20:00 (11:15 마감 — 공항 출발 시간 준수)',
            priceBreakdown: '리쿠로 치즈케이크 1판 ¥965 + 기념품·선물 3인 약 ¥9,000',
            highlights: [
              '즉석 구운 케이크 줄이 길면 식은 완성품(바로 구매 줄) 또는 551 호라이로 전환',
              '기내 반입 가능한 상온 과자/치즈케이크 위주로 가볍게 구매',
            ],
            notice: '11:15 알람에 맞춰 즉시 코인라커로 이동해야 11:30 열차 탑승이 안전합니다.',
          },
          transitOptions: [
            {
              id: 'tr-d3-shopping-walk',
              mode: 'walk',
              icon: '🚶',
              label: '도보 이동',
              durationMin: 7,
              costJpy: 0,
              perPersonJpy: 0,
              costType: 'free',
              detail: '구로몬시장 → 난바 본점 약 550m',
              timetableNote: '상시 도보 약 7분',
            },
            {
              id: 'tr-d3-shopping-taxi',
              mode: 'taxi',
              icon: '🚕',
              label: '택시 1대',
              durationMin: 4,
              costJpy: 700,
              perPersonJpy: 233,
              costType: 'flat',
              detail: '난바역 에비스바시 입구 하차',
              timetableNote: '상시 승차 · 약 4분',
            },
          ],
          nearbyOptions: NEARBY_FOOD_POOL['kuromon-namba'],
          planBs: [
            {
              id: 'd3-shopping-551',
              name: '551 호라이 난바 본점 (부타만)',
              area: '난바 에비스바시스지',
              zone: 'kuromon-namba',
              coords: { lat: 34.6656, lng: 135.5015 },
              durationMin: 20,
              foodCategory: 'meat',
              walkHint: '도보 3분 · 빠른 포장',
              signature: '부타만(고기만두) · 슈마이 3인',
              estimatedJpy: 3600,
              closeTime: '11:15',
              businessHours: { open: '10:00', close: '21:30', breaks: [] },
              tip: '리쿠로 줄이 길 때 빠르게 간식·선물로 사기 좋음.',
              mapQuery: '551 Horai Honten Namba Osaka',
            },
            {
              id: 'd3-shopping-nambacity',
              name: '난바 CITY · 다카시마야 지하 선물 쇼핑',
              area: '난카이 난바역 직결',
              zone: 'kuromon-namba',
              coords: { lat: 34.6639, lng: 135.5017 },
              durationMin: 30,
              foodCategory: 'cafe',
              walkHint: '역 직결 · 이동시간 최소화',
              signature: '일본 과자·사케·기념품 3인 빠른 쇼핑',
              estimatedJpy: 7500,
              closeTime: '11:15',
              businessHours: { open: '10:00', close: '21:00', breaks: [] },
              tip: '코인라커 바로 위라 11:30 열차 직전까지 안전하게 쇼핑 가능.',
              mapQuery: 'Namba CITY Osaka',
            },
          ],
        },
        {
          id: 'd3-airport-move',
          time: '11:30',
          durationMin: 50,
          deadlineTime: '11:30',
          deadlineType: 'airport',
          zone: 'kuromon-namba',
          coords: { lat: 34.6645, lng: 135.5019 },
          isFixedTime: true,
          transitCostIncludedInSpot: true,
          category: '이동',
          costCategory: 'transit',
          isFoodSpot: false,
          name: '난카이 난바역 → 간사이공항 T1 이동 3인 [출국 데드라인]',
          area: '난바 → 간사이공항 T1',
          transitFromPrev: '라피트 38분 / 공항급행 45분 (12:20 공항 도착 목표)',
          signature: '라피트 3인 편도 (1인 ¥1,490) · 짐 회수 후 탑승',
          estimatedJpy: 4470,
          tip: '진에어 LJ0330(14:50 출발) 3인 위탁수하물(인당 15kg) 수속 여유를 위해 11:30 열차 탑승 권장.',
          mapQuery: 'Kansai International Airport Terminal 1',
          details: {
            address: '난카이 난바역 3층 특급 플랫폼 → 간사이공항역',
            hours: '12:20 공항 도착 마감 (출국 2시간 30분 전)',
            priceBreakdown: '라피트 1인 ¥1,490(3인 ¥4,470) / 공항급행 1인 ¥970(3인 ¥2,910) / 리무진 1인 ¥1,300',
            highlights: [
              '코인라커에서 짐 회수 후 3층 난카이 특급 플랫폼으로 이동',
              '매시 00·30분 라피트(38분 소요) 기준 11:30 탑승 시 12:08 공항역 도착',
            ],
            notice: '11:30 이후 열차를 타면 국제선 수속·보안검색 줄이 빠듯해질 수 있습니다.',
          },
          transitOptions: [
            {
              id: 'tr-d3-airport-rapit',
              mode: 'train',
              icon: '🚄',
              label: '라피트 특급',
              durationMin: 38,
              costJpy: 4470,
              perPersonJpy: 1490,
              costType: 'per-person',
              detail: '지정석 · 3인 캐리어 넉넉히 보관',
              timetableNote: '난카이 공식 시간표로 탈 열차 계산 (약 30분 간격)',
            },
            {
              id: 'tr-d3-airport-express',
              mode: 'train',
              icon: '🚃',
              label: '난카이 공항급행',
              durationMin: 45,
              costJpy: 2910,
              perPersonJpy: 970,
              costType: 'per-person',
              detail: 'ICOCA 태그 탑승 · 자유석',
              timetableNote: '난카이 공식 시간표로 탈 열차 계산 · 3인 ¥1,560 절약',
            },
            {
              id: 'tr-d3-airport-bus',
              mode: 'bus',
              icon: '🚌',
              label: 'OCAT 공항 리무진',
              durationMin: 48,
              costJpy: 3900,
              perPersonJpy: 1300,
              costType: 'per-person',
              detail: 'JR 난바 OCAT 2층 출발 · T1 정문 하차',
              timetableNote: '공식 시간표로 탈 버스 계산 · 도로 정체 시 지연 위험 유의',
            },
            {
              id: 'tr-d3-airport-taxi',
              mode: 'taxi',
              icon: '🚕',
              label: '공항 정액 택시 1대',
              durationMin: 45,
              costJpy: 17000,
              perPersonJpy: 5667,
              costType: 'flat',
              detail: '난바 → 간사이공항 T1 출발층 직행',
              timetableNote: '약 45분 · 캐리어 많을 때 편리',
            },
          ],
          planBs: [
            {
              id: 'd3-airport-bus',
              name: 'OCAT(난바) 리무진 버스 3인 → 간사이공항 T1',
              area: 'JR 난바 OCAT',
              zone: 'kuromon-namba',
              coords: { lat: 34.6666, lng: 135.4955 },
              durationMin: 55,
              walkHint: '짐이 무거울 때',
              signature: '공항 리무진 3인 (1인 ¥1,300 · 약 50분)',
              estimatedJpy: 3900,
              tip: '트렁크에 3인 캐리어 싣고 앉아 가기 편함(11:15 버스 권장).',
              mapQuery: 'OCAT Osaka City Air Terminal Namba',
            },
          ],
        },
        {
          id: 'd3-departure',
          time: '12:30',
          durationMin: 120,
          deadlineTime: '12:50',
          deadlineType: 'airport',
          zone: 'airport',
          coords: { lat: 34.4320, lng: 135.2304 },
          isFixedTime: true,
          category: '출국',
          costCategory: 'food',
          isFoodSpot: false,
          name: '간사이공항 T1 진에어 LJ0330 수속·면세·식사 (3인)',
          area: '간사이 국제공항 T1',
          transitFromPrev: '공항역에서 T1 국제선 출발층 이동 (도보 5분)',
          signature: '14:50 KIX 출발 → 16:50 인천 T2 도착 · 공항 식사/면세 3인',
          estimatedJpy: 6000,
          tip: '처방약·보냉백·처방전은 기내 휴대! 젤타입 아이스팩이 보안검색 기준에 걸릴 수 있어 단단히 언 고체 상태 또는 기내 반입 허용량 확인. 한국 세관 자가사용 반입 규정 준수.',
          mapQuery: 'Kansai International Airport Terminal 1 International Departures',
          details: {
            address: 'Kansai International Airport Terminal 1, 4F International Departures',
            hours: '수속 12:30~13:50 / 진에어 LJ0330 14:50 출발 (인천 T2 16:50 도착)',
            priceBreakdown: '공항 식사·간식·면세 3인 예상 ¥6,000',
            highlights: [
              '마운자로 처방약·보냉백·영문/일문 처방전은 반드시 기내 손가방 휴대',
              '인당 무료 위탁수하물 15kg 무게 초과 여부 수속 전 체크',
            ],
            notice: '보조배터리 역시 위탁 금지(기내 휴대)입니다.',
          },
          transitOptions: [
            {
              id: 'tr-d3-dep-walk',
              mode: 'walk',
              icon: '🚶',
              label: '공항역 → T1 4층 도보',
              durationMin: 5,
              costJpy: 0,
              perPersonJpy: 0,
              costType: 'free',
              detail: '간사이공항역 개찰구 → T1 4층 국제선 카운터',
              timetableNote: '상시 연결 통로 도보 약 5분',
            },
          ],
          planBs: [],
        },
      ],
    },
  ],
  checklist: {
    personal: [
      { id: 'personal-passport', label: '내 여권 실물 (유효기간 확인 · 가방 내 보관)', hint: '공항 출발 직전 실물 재확인 · 여권 사본은 폰에 별도 저장' },
      { id: 'personal-charger-cable', label: '스마트폰·워치 충전 케이블(USB-C/라이트닝) & 충전기', hint: '돼지코 어댑터·보조배터리와 짝 맞는 케이블 수량 확인' },
      { id: 'personal-powerbank', label: '보조배터리 (반드시 기내 손가방 휴대)', hint: '위탁수하물 반입 금지 · 100Wh 이하 용량·단자 보호 확인' },
      { id: 'personal-adapter-110v', label: '일본 110V 돼지코 어댑터 (A타입 · 개인 1~2개)', hint: '숙소 침대 옆 콘센트용 · 멀티탭 쓰면 여분도 챙기기' },
      { id: 'personal-underwear-socks', label: '속옷 · 양말 (3~4세트 · 여분 1세트 포함)', hint: '2박 3일 기본 3세트 + 비·땀 대비 여분 1세트 챙기기' },
      { id: 'personal-outfits', label: '상의 · 하의 · 발열 내의(히트텍) 2박 3일 착장', hint: '낮 7~12°C·밤 4°C 대비 겹쳐 입을 니트/맨투맨·편한 바지' },
      { id: 'personal-outer-shoes', label: '겨울 외투(패딩/코트) · 목도리/장갑 · 편한 운동화', hint: '하루 1.5만~2만 보 도보 이동 대비 발 편한 신발 필수' },
      { id: 'personal-pajamas', label: '잠옷 · 실내복 (2박용)', hint: '호텔 난방으로 건조해 가벼운 면 긴팔 잠옷 추천' },
      { id: 'personal-toiletries', label: '세면도구 · 기초 화장품 · 립밤/핸드크림 & 1L 투명 지퍼백', hint: '칫솔·치약·클렌징·스킨/로션·선크림 · 기내 액체류(100ml 이하)는 투명 지퍼백' },
      { id: 'personal-glasses-lens', label: '안경 · 콘택트렌즈 · 렌즈액 · 머리끈/빗', hint: '렌즈 착용 시 여분 렌즈·인공눈물·안경 함께 지참' },
      { id: 'personal-meds', label: '개인 상비약 & 복용약 (소화제·두통약·감기약·물집 밴드)', hint: '오사카 먹방·도보 이동·겨울 감기 대비 (처방약은 영문/포장 유지)' },
      { id: 'personal-tissues-pouch', label: '물티슈 · 휴지 · 빨래 비닐봉투 · 접이식 우산/에코백', hint: '길거리 간식용 물티슈, 입은 옷 분리 비닐, 일본 매장 쇼핑용 에코백' },
    ],
    preTrip: [
      { id: 'pre-passport', label: '3인 여권 유효기간 확인 및 전원 소지 확인', hint: '병원 방문·면세 쇼핑·출입국 필수' },
      { id: 'pre-esim', label: '일본 eSIM / 유심 / 로밍 개통 & 활성화 확인', hint: '간사이공항 T1 도착 직후 QR·구글맵 바로 연결' },
      { id: 'pre-adapter', label: '공용 멀티탭 · 110V 어댑터(A타입) 여부 확인', hint: '각자 충전기 외 객실 공용 멀티탭·보조배터리 기내 규칙 안내' },
      { id: 'pre-vjw', label: 'Visit Japan Web 3인 각자 등록 및 QR 캡처', hint: '도착 직후 오프라인에서도 바로 띄우게 저장' },
      { id: 'pre-clinic-rsv', label: '오사카 마운자로 클리닉 사전 예약 & 재고·외국인 진료 확인', hint: '12/9(수) 평일 진료 여부·용량별 가격·영수증/처방전 발급 사전 문의' },
      { id: 'pre-customs', label: '한국 관세청 전문의약품 자가사용 반입 규정 확인', hint: '입국 시 처방전·진료확인서/영수증 지참 및 허용량 사전 확인' },
      { id: 'pre-cooler', label: '휴대용 보냉백 & 보냉제 준비 (기내용)', hint: '위탁 금지 · 귀국 시 처방약 2~8°C 유지용(액체/젤 규정은 고체 동결 확인)' },
      { id: 'pre-yen', label: '엔화 현금(1,000엔권 다수) + 트래블카드 + ICOCA', hint: '시장·노포·코인라커는 현금 필요' },
      { id: 'pre-baggage', label: '진에어 무료 위탁 15kg(인당) & 보조배터리 기내 분리', hint: '12/8(화) 14:50 ICN T2 · 12/10(목) 14:50 KIX T1' },
      { id: 'pre-insurance', label: '해외 여행자보험 가입 & 증권·긴급연락처 저장', hint: '현지 병원 진료·수하물 지연/분실 대비 (증권 PDF·캡처 오프라인 저장)' },
      { id: 'pre-checkin-voucher', label: '진에어 모바일 체크인(출발 24시간 전) & 예약 바우처 오프라인 캡처', hint: 'e-티켓·숙소·병원 예약확인서 스크린샷 저장 (공항 로밍 지연 대비)' },
      { id: 'pre-card-backup', label: '트래블카드 충전·해외결제 ON & 비상 신용카드·여권 사본 백업', hint: 'PIN 확인·원화결제(DCC) 차단 · 비상 카드는 지갑과 분리 보관' },
    ],
    inTrip: [
      { id: 'in-fridge', label: '체크인 직후 숙소 객실 냉장고(2~8°C) 정상 작동 확인', hint: '동결(냉동실 보관) 금지' },
      { id: 'in-clinic-docs', label: '병원에서 처방전·진료영수증·복약안내서 수령 확인', hint: '귀국 세관 확인 대비' },
      { id: 'in-warm', label: '12월 오사카 방한 소품(목도리·핫팩·편한 운동화)', hint: '저녁 도톤보리·오사카성 야외 산책 대비' },
      { id: 'in-carryon-meds', label: '귀국 날 마운자로 보냉백은 반드시 기내 손가방으로 휴대', hint: '위탁수하물 화물칸 동결/분실 방지' },
      { id: 'in-weight-15kg', label: '귀국 전 3인 위탁수하물 15kg 무게·100ml 액체류 분리 확인', hint: '진에어 LJ0330 인당 15kg 초과 방지 · 100ml 초과 액체는 위탁 캐리어' },
      { id: 'in-taxfree-check', label: '면세품 미개봉·영수증 보관 및 객실 여권·충전기 회수', hint: '체크아웃 직전 객실 냉장고·콘센트·금고 최종 점검' },
      { id: 'in-refreeze-pack', label: '귀국 전날 밤 보냉제 재냉동(숙소 냉동칸/얼음) 확인', hint: '체크아웃 당일 처방약 보냉백 2~8°C 유지 핵심 · 젤 팩은 완전 고체 동결' },
      { id: 'in-return-checkin', label: '귀국편 진에어 모바일 체크인(귀국 24시간 전) & KIX T1 2시간 30분 전 도착', hint: '귀국일 간사이공항 수속·보안검색 대기 시간 대비' },
    ],
  },
  diningPhrases: [
    {
      id: 'phrase-party',
      category: '입장',
      icon: '🙋',
      isPartyCount: true,
      ko: '{count}명입니다',
      jp: '{count}名です',
      pron: '산닌데스',
      note: '가게 입장 시 인원 수 안내 (설정 인원 자동 반영)',
    },
    {
      id: 'phrase-menu',
      category: '주문',
      icon: '📖',
      ko: '메뉴판 주세요',
      jp: 'メニューをください',
      pron: '메뉴오 쿠다사이',
      note: '메뉴판 및 한국어·사진 메뉴 요청',
    },
    {
      id: 'phrase-check',
      category: '결제',
      icon: '🧾',
      ko: '계산 부탁드립니다',
      jp: 'お会計お願いします',
      pron: '오카이케이 오네가이시마스',
      note: '식사 후 테이블 또는 카운터 계산 요청',
    },
    {
      id: 'phrase-card',
      category: '결제',
      icon: '💳',
      ko: '카드 결제 가능한가요?',
      jp: 'クレジットカードは\n使えますか？',
      pron: '쿠레짓토카도와 츠카에마스카?',
      note: '노포·시장 현금 전용 여부 확인',
    },
    {
      id: 'phrase-drinks',
      category: '주문',
      icon: '🍺',
      ko: '물·생맥주 주세요',
      jp: 'お水と生ビールを\nお願いします',
      pron: '오미즈토 나마비루오 오네가이시마스',
      note: '자리 착석 후 물과 생맥주 빠른 주문',
    },
    {
      id: 'phrase-takeout',
      category: '포장',
      icon: '🥡',
      ko: '포장해 주세요',
      jp: 'テイクアウトで\nお願いします',
      pron: '테이쿠아우토데 오네가이시마스',
      note: '타코야키·리쿠로·카페 포장 요청',
    },
    {
      id: 'phrase-taxfree',
      category: '쇼핑',
      icon: '🛍️',
      ko: '면세 되나요?',
      jp: '免税は\nできますか？',
      pron: '멘제이와 데키마스카?',
      note: '¥5,000 이상 쇼핑 시 면세 카운터 가능 여부 확인',
    },
    {
      id: 'phrase-clinic',
      category: '병원',
      icon: '🏥',
      ko: '13시 예약한 한국인 3명입니다',
      jp: '13時に予約した韓国人3名です',
      pron: '주산지니 요야쿠시타 칸코쿠진 산메이데스',
      note: '슬림클리닉 접수 및 귀국 세관 제출용 서류 발급 요청',
    },
    {
      id: 'phrase-luggage',
      category: '숙소',
      icon: '🧳',
      ko: '체크인 전에 짐을 맡길 수 있나요?',
      jp: 'チェックイン前に\n荷物を預けられますか？',
      pron: '쳇쿠인 마에니 니모츠오 아즈케라레마스카?',
      note: '헨나 호텔 로비·코인라커 짐 보관 문의',
    },
    {
      id: 'phrase-taxi',
      category: '택시',
      icon: '🚕',
      ko: '이 주소로 가주세요',
      jp: 'こちらの住所までお願いします',
      pron: '코치라노 주쇼마데 오네가이시마스',
      note: '구글맵 주소 화면을 함께 보여주며 택시 기사님께 요청',
    },
    {
      id: 'phrase-recommend',
      category: '주문',
      icon: '⭐',
      ko: '추천 메뉴가 뭐예요?',
      jp: 'おすすめのメニューは\n何ですか？',
      pron: '오스스메노 메뉴와 난데스카?',
      note: '인기·대표 메뉴 추천받을 때 사용',
    },
    {
      id: 'phrase-no-ingredient',
      category: '주문',
      icon: '🚫',
      ko: '고수/파 빼주세요',
      jp: 'パクチー・ネギ抜きでお願いします',
      pron: '파쿠치·네기누키데 오네가이시마스',
      note: '못 먹는 재료·알레르기 제외 요청',
    },
    {
      id: 'phrase-restroom',
      category: '편의',
      icon: '🚻',
      ko: '화장실은 어디에 있나요?',
      jp: 'トイレはどこですか？',
      pron: '토이레와 도코데스카?',
      note: '식당·쇼핑몰·역 내 화장실 위치 문의',
    },
    {
      id: 'phrase-bag-receipt',
      category: '결제',
      icon: '🛍️',
      ko: '봉투와 영수증 주세요',
      jp: '袋とレシートを\nお願いします',
      pron: '후쿠로토 레시토오 오네가이시마스',
      note: '편의점·쇼핑 결제 후 봉투와 영수증 함께 요청',
    },
    {
      id: 'phrase-photo',
      category: '관광',
      icon: '📸',
      ko: '사진 한 장만 찍어주실 수 있나요?',
      jp: '写真を一枚撮って\nいただけますか？',
      pron: '샤신오 이치마이 톳테 이타다케마스카?',
      note: '도톤보리·오사카성·공중정원에서 단체 사진 부탁',
    },
    {
      id: 'phrase-icepack',
      category: '병원',
      icon: '🧊',
      ko: '아이스팩 주실 수 있나요? 냉장 보관해야 해요',
      jp: '保冷剤をいただけますか？\n冷蔵保管が必要です',
      pron: '호레자이오 이타다케마스카? 레이조 호칸가 히츠요데스',
      note: '냉장 보관 의약품·식품용 보냉제 요청',
    },
    {
      id: 'phrase-split-pay',
      category: '결제',
      icon: '💴',
      ko: '따로 계산해도 될까요?',
      jp: '別々でお会計\nできますか？',
      pron: '베츠베츠데 오카이케이 데키마스카?',
      note: '각자 계산 필요 시 사전 확인',
    },
    {
      id: 'phrase-station-exit',
      category: '이동',
      icon: '🚇',
      ko: '이 역으로 가려면 어느 쪽인가요?',
      jp: 'この駅は\nどちらですか？',
      pron: '코노 에키와 도치라데스카?',
      note: '난바·우메다 복잡한 지하철 환승·출구 길 묻기',
    },
  ],
  clinicChecklist: [
    {
      id: 'clinic-pre-passport',
      stage: '1단계 · 예약·방문 준비물',
      label: '방문자 전원 여권 실물 + 예약 확인 화면 지참',
      hint: '예약 10분 전 도착 권장 · 외국인 진료 본인 확인 필수',
    },
    {
      id: 'clinic-pre-payment',
      stage: '1단계 · 예약·방문 준비물',
      label: '결제 수단(카드/엔화) 준비 & 처방전·진료영수증 발급 요청',
      hint: '결제 예상액 확인 · 영문/일문 처방전 및 영수증 발급 요청',
    },
    {
      id: 'clinic-hotel-fridge',
      stage: '2단계 · 진료 직후 숙소 냉장 보관',
      label: '진료 직후 숙소 복귀해 객실 냉장고(2~8°C) 즉시 보관',
      hint: '냉동실 동결 절대 금지 · 복귀 동선에 맞춰 직행',
    },
    {
      id: 'clinic-hotel-docs',
      stage: '2단계 · 진료 직후 숙소 냉장 보관',
      label: '처방전·진료확인서·영수증 여권과 분리 보관 및 사진 백업',
      hint: '귀국 세관 자가사용 확인 대비',
    },
    {
      id: 'clinic-return-cooler',
      stage: '3단계 · 귀국 시 보냉백 기내 반입 주의',
      label: '체크아웃 시 냉장고 약 회수 → 보냉백·고체 보냉제 기내 휴대',
      hint: '위탁수하물 화물칸 동결·분실 금지 · 젤타입 아이스팩 보안검색 주의',
    },
    {
      id: 'clinic-return-customs',
      stage: '3단계 · 귀국 시 보냉백 기내 반입 주의',
      label: '인천공항 입국 시 자가사용 처방전 제시 대비 & 귀가 후 즉시 냉장',
      hint: '전문의약품 본인 사용 목적 증빙 서류 손가방 보관',
    },
  ],
  emergencySosContacts: [
    {
      id: 'sos-police',
      category: '긴급 신고',
      icon: '🚔',
      name: '일본 경찰',
      phone: '110',
      phoneNote: '사건·사고·분실 긴급 신고',
      jpAddress: '',
      koAddress: '일본 전역 (무료 통화)',
      note: '일본어 불가 시 "Korean, please" 요청',
    },
    {
      id: 'sos-ambulance',
      category: '구급 · 화재',
      icon: '🚑',
      name: '일본 구급·화재',
      phone: '119',
      phoneNote: '응급 환자·화재 신고',
      jpAddress: '',
      koAddress: '일본 전역 (무료 통화)',
      note: '위치 설명이 어려우면 아래 숙소·병원 일본어 주소를 보여주세요',
    },
    {
      id: 'sos-consulate',
      category: '영사관',
      icon: '🇰🇷',
      name: '주오사카 대한민국 총영사관',
      phone: '+81-6-4256-2345',
      phoneNote: '여권 분실·긴급 영사 조력 (신사이바시 위치)',
      jpAddress: '〒542-0086 大阪府大阪市中央区西心斎橋2-3-4',
      koAddress: '오사카시 주오구 니시신사이바시 2-3-4 (신사이바시역 도보 약 5분)',
      note: '야간·휴일 긴급 시 외교부 영사콜센터 +82-2-3210-0404',
    },
    {
      id: 'sos-hotel',
      category: '숙소',
      icon: '🏨',
      name: '헨나 호텔 오사카 난바',
      phone: '+81-50-5576-8350',
      phoneNote: '택시 기사님께 아래 일본어 주소를 보여주세요',
      jpAddress: '〒542-0086 大阪府大阪市中央区西心斎橋2-10-16',
      koAddress: '2 Chome-10-16 Nishishinsaibashi, Chuo Ward, Osaka, 542-0086',
      note: '무인 체크인 · 객실 냉장고(2~8°C) 문의',
    },
    {
      id: 'sos-clinic',
      category: '예약 병원',
      icon: '🏥',
      name: '슬림클리닉 신사이바시점 (AND美容外科)',
      phone: '',
      phoneNote: '전화번호는 예약 확인서·카카오톡 안내에서 확인하세요',
      jpAddress: '〒542-0081 大阪府大阪市中央区南船場3-6-18 ケイズビル10F (AND美容外科 心斎橋院)',
      umedaJpAddress: '〒530-0057 大阪府大阪市北区曾根崎2-12-4 コフレ梅田B2F (AND美容外科 梅田院)',
      koAddress: "3-6-18 Minamisenba, Chuo-ku, Osaka (K's Building 10F)",
      note: '건물 간판은 제휴 병원 AND美容外科로 표시됩니다',
    },
  ],
  transitPassConfig: {
    rapitOneWayJpy: 1490,
    expressOneWayJpy: 970,
    metroWeekdayPassJpy: 820,
    metroWeekendPassJpy: 620,
    airportSpotIds: ['d1-airport', 'd3-airport-move'],
  },
  quickGuide: {
    transit: [
      '간사이 T1 ↔ 난카이 난바: 라피트 38분(¥1,490) · 공항급행 45분(¥970)',
      '헨나 호텔 ↔ 신사이바시역·도톤보리: 도보 5~7분 · 난카이 난바역: 도보 13분(택시 5분)',
      '난바 ↔ 신사이바시: 미도스지선 1정거장(2분) · 도보 12분',
      '난바 ↔ 우메다: 미도스지선 직결 9분(¥240)',
    ],
    emergency: [
      { label: '일본 경찰', number: '110' },
      { label: '구급 · 화재', number: '119' },
      { label: '주오사카 대한민국 총영사관', number: '+81-6-4256-2345' },
      { label: '외교부 영사콜센터(24시)', number: '+82-2-3210-0404' },
      { label: '일본 관광 핫라인(한국어)', number: '050-3816-2787' },
    ],
    essentials: [
      '면세(Tax-Free): 1회 ¥5,000 이상 · 여권 실물 필수 · 소모품 개봉 금지',
      '진에어 수하물: 무료 위탁 인당 15kg · 100ml 초과 액체는 위탁 캐리어',
      '마운자로 보관: 2~8°C 냉장(동결 금지) · 귀국 시 보냉백+처방전 기내 휴대',
    ],
  },
  decemberWeatherGuide: {
    coords: { lat: 34.6937, lng: 135.5023 },
    averageDecember: {
      tempMinC: 4,
      tempMaxC: 12,
      rainProb: 25,
      precipitationMm: 0,
      label: '12월 평년(맑음~구름)',
      isLive: false,
    },
    outfits: {
      mild: {
        label: '포근한 초겨울 (낮 13°C 이상)',
        summary: '니트·맨투맨 + 경량 패딩 또는 코트 조합이 알맞습니다.',
        items: ['경량 패딩 또는 울코트', '맨투맨/니트 + 얇은 긴팔 이너', '도보 이동이 많아 편한 운동화'],
      },
      typical: {
        label: '쌀쌀한 초겨울 (7~12°C · 12월 평년)',
        summary: '낮엔 걷기 좋고 해 지면 강바람이 차가워 보온 아우터가 필요합니다.',
        items: ['두꺼운 패딩 또는 숏다운/울코트', '기모 이너(히트텍) + 니트·후드', '공중정원·도톤보리 야간 강풍 대비 목도리·장갑'],
      },
      cold: {
        label: '강추위 (6°C 이하)',
        summary: '헤비 다운 + 방풍 레이어드 + 편의점 핫팩을 권장합니다.',
        items: ['헤비 다운/롱패딩', '발열 내의 + 플리스/니트 겹쳐 입기', '핫팩·방풍 장갑·목도리 필수'],
      },
      rain: {
        label: '비·눈 예보 (우천 대비)',
        summary: '방수 외투·우산을 챙기고 지붕 아케이드·지하상가 실내 코스로 전환하세요.',
        items: ['접이식 우산 (또는 편의점 비닐우산)', '방수·발수 아우터 + 여분 양말', '야외 크루즈/전망대 대신 아래 실내 코스 추천'],
      },
    },
    indoorAlternatives: [
      {
        id: 'ind-d1-kuromon',
        spotId: 'd1-sf-cruise',
        name: '구로몬시장 아케이드 & 난바 워크 지하상가',
        area: '난바·니혼바시',
        tip: '비 맞지 않는 지붕 아케이드 먹방 + 난바 지하상가 카페·쇼핑 동선으로 대체',
        mapQuery: 'Kuromon Ichiba Market Osaka',
      },
      {
        id: 'ind-d2-shinsaibashi',
        spotId: 'd2-sf-castle',
        name: '신사이바시스지 아케이드 & 파르코·다이마루 백화점',
        area: '신사이바시',
        tip: '오사카성 야외 산책 대신 지붕 아케이드와 백화점 지하 식품관 코스로 전환',
        mapQuery: 'Shinsaibashi-suji Shopping Street Osaka',
      },
      {
        id: 'ind-d2-whity',
        spotId: 'd2-sf-sky',
        name: '우메다 지하상가(화이티) & 루쿠아(LUCUA) 식당가',
        area: '우메다역 직결',
        tip: '공중정원 강풍·우천 시 우메다 지하상가·루쿠아 실내 야경/쇼핑으로 대체',
        mapQuery: 'Whity Umeda Osaka',
      },
    ],
  },
  shoppingPresets: [
    { id: 'sp-donki-coin', store: '돈키호테', name: '동전파스 (로이히 156매)', unitJpy: 798, qty: 1, taxRate: 10, memo: '인기 1순위' },
    { id: 'sp-donki-whip', store: '돈키호테', name: '센카 퍼펙트휩', unitJpy: 498, qty: 2, taxRate: 10, memo: '선물용' },
    { id: 'sp-donki-ichiran', store: '돈키호테', name: '이치란 라멘 밀키트 (5인분)', unitJpy: 2160, qty: 1, taxRate: 8, memo: '식품 8%' },
    { id: 'sp-drug-cabagin', store: '드럭스토어', name: '카베진 알파 300정', unitJpy: 1980, qty: 1, taxRate: 10, memo: '위장약' },
    { id: 'sp-drug-kyusoku', store: '드럭스토어', name: '휴족시간 (18매)', unitJpy: 698, qty: 1, taxRate: 10, memo: '발 피로 회복' },
    { id: 'sp-drug-jelly', store: '드럭스토어', name: '오리히로 곤약젤리·킷캣 묶음', unitJpy: 1200, qty: 2, taxRate: 8, memo: '위탁 캐리어 권장' },
  ],
};

export const TRIP_DATA = {
  ...RAW_TRIP_DATA,
  defaultAccommodation: {
    ...RAW_TRIP_DATA.defaultAccommodation,
    media: resolvePlaceMedia({ id: 'acc-default', ...RAW_TRIP_DATA.defaultAccommodation }),
  },
  recommendedAccommodations: (RAW_TRIP_DATA.recommendedAccommodations || []).map((acc) => ({
    ...acc,
    media: resolvePlaceMedia(acc),
  })),
  days: (RAW_TRIP_DATA.days || []).map((day) => ({
    ...day,
    spots: (day.spots || []).map((spot) => ({
      ...spot,
      media: resolvePlaceMedia(spot),
      planBs: Array.isArray(spot.planBs)
        ? spot.planBs.map((pb) => ({
            ...pb,
            media: resolvePlaceMedia(pb),
          }))
        : [],
    })),
  })),
  decemberWeatherGuide: {
    ...RAW_TRIP_DATA.decemberWeatherGuide,
    indoorAlternatives: (RAW_TRIP_DATA.decemberWeatherGuide?.indoorAlternatives || []).map((alt) => ({
      ...alt,
      media: resolvePlaceMedia(alt),
    })),
  },
};

export const COURSE_PRESETS = [
  {
    id: 'sightseeing-food',
    name: '첫 방문 관광+먹방',
    badge: '확정 코스',
    summary: '공항·숙소·병원만 잡힌 빈 일정 (나머지는 직접 추가)',
  },
];

// 사용자가 일정을 직접 채우도록 기본 일정은 공항·숙소·병원만 남긴다 (2026-12-01 사용자 지시)
const FIXED_SPOT_IDS = new Set([
  'd1-airport',
  'd1-checkin',
  'd2-clinic',
  'd2-fridge-drop',
  'd3-checkout',
  'd3-airport-move',
  'd3-departure',
]);
const FIXED_DAY_TEXT = {
  day1: { title: '도착 & 헨나 호텔 체크인', areaSummary: '간사이공항 T1 → 헨나 호텔(니시신사이바시)', theme: '입국 후 체크인하고 나머지는 직접 추가' },
  day2: { title: '13:00 슬림클리닉', areaSummary: '슬림클리닉 신사이바시점 → 헨나 호텔', theme: '병원과 약 냉장 보관 외에는 직접 추가' },
  day3: { title: '체크아웃 · 11:30 공항 출발', areaSummary: '헨나 호텔 → 난카이 난바역 → 간사이공항 T1', theme: '11:30 난카이 난바역 출발 외에는 직접 추가' },
};

export function getTripDataForPreset() {
  return {
    ...TRIP_DATA,
    activePresetId: 'sightseeing-food',
    days: TRIP_DATA.days.map((day) => ({
      ...day,
      ...FIXED_DAY_TEXT[day.id],
      spots: day.spots
        .filter((spot) => FIXED_SPOT_IDS.has(spot.id))
        .map((spot) =>
          spot.id === 'd2-clinic' ? { ...spot, transitFromPrev: '12:50까지 10층 접수 도착 (여권+보냉백 지참)' } : spot,
        ),
    })),
  };
}
