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
  const regex = /([일월화수목금토](?:요일)?(?:\s*[·,/]\s*[일월화수목금토](?:요일)?)*)\s*(?:정기\s*)?(?:휴무|휴관|휴장)/g;
  let m;
  while ((m = regex.exec(raw)) !== null) {
    const tokens = m[1].match(/[일월화수목금토]/g) || [];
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
  const match = raw.match(/(\d{1,2}:\d{2})\s*[~-]\s*(\d{1,2}:\d{2})/);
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
  'nf-dn-marufuku': { open: '08:00', close: '23:00', breaks: [] },
  'nf-dn-tomita': { open: '11:00', close: '21:00', breaks: [] },
  'nf-dn-ichiran-doton': { is24Hours: true, isAlwaysOpen: false, open: null, close: null, breaks: [] },
  'nf-dn-kukuru': { open: '11:00', close: '21:00', breaks: [] },
  'nf-sh-suzume': { open: '11:30', close: '22:00', breaks: [{ start: '15:00', end: '17:00' }] },
  'nf-sh-critters': { open: '11:00', close: '21:30', breaks: [] },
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
  // 도톤보리·난바 맛집
  'nf-dn-fukutaro': { lat: 34.6664, lng: 135.5037 },
  'nf-dn-kinryu': { lat: 34.6686, lng: 135.5029 },
  'nf-dn-gyukatsu-namba': { lat: 34.6668, lng: 135.5011 },
  'nf-dn-daiki': { lat: 34.6689, lng: 135.5015 },
  'nf-dn-sushizanmai': { lat: 34.6691, lng: 135.5034 },
  'nf-dn-daruma-doton': { lat: 34.6692, lng: 135.5021 },
  'nf-dn-marufuku': { lat: 34.6662, lng: 135.5039 },
  // 아래 6곳 좌표는 OpenStreetMap 대조값 (쿠쿠루·치보는 같은 이름 지점이 여럿이라 지점 확인 필요)
  'nf-dn-tomita': { lat: 34.66272, lng: 135.50396 },
  'nf-dn-ichiran-doton': { lat: 34.66924, lng: 135.50307 },
  'nf-dn-mizuno': { lat: 34.66837, lng: 135.50322 },
  'nf-dn-chibo': { lat: 34.66884, lng: 135.5039 },
  'nf-dn-kukuru': { lat: 34.66881, lng: 135.50091 },
  'nf-dn-kanidoraku': { lat: 34.66886, lng: 135.5015 },
  // 신사이바시·호리에 맛집
  'nf-sh-fugetsu': { lat: 34.6712, lng: 135.5008 },
  'nf-sh-ichiran': { lat: 34.6703, lng: 135.4998 },
  'nf-sh-suzume': { lat: 34.6719, lng: 135.4988 },
  'nf-sh-critters': { lat: 34.6725, lng: 135.4981 },
  'nf-sh-daiki': { lat: 34.6738, lng: 135.5006 },
  'nf-sh-torikizoku': { lat: 34.6731, lng: 135.5012 },
  'nf-sh-kogaryu': { lat: 34.6720, lng: 135.4985 },
  'nf-sh-streamer': { lat: 34.6727, lng: 135.4979 },
  // 신세카이·텐노지 맛집
  'nf-ss-chitose': { lat: 34.6501, lng: 135.5048 },
  'nf-ss-ohsho': { lat: 34.6520, lng: 135.5060 },
  'nf-ss-grillbon': { lat: 34.6531, lng: 135.5069 },
  'nf-ss-daiko': { lat: 34.6512, lng: 135.5064 },
  'nf-ss-sennariya': { lat: 34.6515, lng: 135.5062 },
  // 구로몬·니폰바시 맛집
  'nf-kn-fukutaro': { lat: 34.6664, lng: 135.5037 },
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
      tip: '접시별 가격이 명확하고 좌석이 넓어 남자 3명이 눈치 보지 않고 배부르게 먹기 좋음.',
      mapQuery: 'Daiki Suisan Kaitenzushi Dotonbori Osaka',
    },
    {
      id: 'nf-dn-sushizanmai',
      name: '스시잔마이 도톤보리점',
      area: '도톤보리 강변',
      foodCategory: 'sushi',
      walkHint: '도보 4분 · 늦은 밤 영업',
      signature: '혼마구로(참다랑어) 모둠 스시 3인',
      estimatedJpy: 9600,
      closeTime: '24:00',
      tip: '참치 퀄리티가 안정적이고 늦은 시간에도 쾌적하게 스시와 사케를 즐길 수 있음.',
      mapQuery: 'Sushizanmai Dotonbori Osaka',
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
      closeTime: '21:00',
      peakNote: '점심 피크 대기 30~90분',
      tip: '난바나카 2-3-1 2층. 영업시간·휴무 정보가 사이트마다 달라 방문 전 지도 앱에서 확인.',
      mapQuery: '牛かつ冨田 難波中2-3-1 大阪',
    },
    {
      id: 'nf-dn-ichiran-doton',
      name: '이치란 도톤보리점 본관',
      area: '도톤보리 메인',
      foodCategory: 'ramen',
      walkHint: '도보 2분 · 24시간 영업',
      signature: '돈코츠 라멘 + 반숙계란 3인',
      estimatedJpy: 4200,
      closeTime: '24:00',
      peakNote: '식사 시간대 대기 10~20분',
      tip: '칸막이 1인 좌석이라 늦은 밤 혼자 먹기에도 편함.',
      mapQuery: 'Ichiran Dotonbori Honkan Osaka',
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
      tip: '도톤보리 대표 오코노미야키 노포. 마 반죽이라 폭신한 식감.',
      mapQuery: 'Mizuno Okonomiyaki Dotonbori Osaka',
    },
    {
      id: 'nf-dn-chibo',
      name: '치보 도톤보리 본점',
      area: '도톤보리 메인',
      foodCategory: 'okonomi',
      walkHint: '도보 3분',
      signature: '모단야키 · 네기야키 3인',
      estimatedJpy: 7500,
      closeTime: '22:00',
      peakNote: '저녁 피크 대기 15~30분',
      tip: '철판 앞 자리에서 굽는 모습을 보며 먹을 수 있는 오코노미야키 전문점.',
      mapQuery: 'Chibo Dotonbori Honten Osaka',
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
      tip: '포장해서 강변에서 먹기 좋은 간식. 소스·마요 종류를 고를 수 있음.',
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
      closeTime: '22:00',
      peakNote: '저녁 예약 권장',
      tip: '움직이는 게 간판으로 유명. 코스 위주라 예산이 높은 편.',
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
      tip: '병원 전후 빠르게 한 끼 해결하기 좋은 깔끔한 돈코츠 라멘.',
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
      closeTime: '21:30',
      tip: '수제 패티가 두툼한 오사카 유명 수제버거. 브런치 겸 이른 점심으로 추천.',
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
      tip: '가볍고 신선하게 점심을 먹고 슬림클리닉으로 이동하기 좋은 동선.',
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
      signature: '모단야키 · 스지야키 3인',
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
      name: '큐즈몰 모리노미야 푸드코드 · 돈카츠',
      area: '모리노미야역 큐즈몰 2층',
      foodCategory: 'meat',
      walkHint: '오사카성 공원 도보 6분',
      signature: '로스카츠 정식 & 우동 세트 3인',
      estimatedJpy: 5400,
      closeTime: '21:00',
      tip: '좌석이 넓고 웨이팅이 적어 13:00 슬림클리닉 전 시간 엄수가 필요할 때 안전함.',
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

function buildAwardFoodItem([zone, id, name, foodCategory, station, award, lat, lng, mapQuery, hours = '', offDays = '']) {
  const [ranges, ...closed] = hours.split('#');
  const spans = ranges ? ranges.split(',').map((r) => r.split('-')) : [];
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
    holidayNote: offDays ? `${offDays} 휴무` : '',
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
          closedDays: closed.map(Number),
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
2|okonomi|6691|10570|粉もん處 光圀 裏なんば店||오코노미야키|닛폰바시|近鉄日本橋||오코노미야키 2025|a|mon nanba
4|okonomi|10341|9759|お好み焼 きじ 本店|오코노미야키 키지 본점|오코노미야키|우메다|梅田||오코노미야키 2025|a|o mi kiji
4|okonomi|10221|9557|お好み焼 きじ 梅田スカイビル店|오코노미야키 키지 우메다스카이비루점|오코노미야키|오사카|大阪||오코노미야키 2025|a|o mi kiji sukaibiru
5|okonomi|4761|10466|お好み焼き ちとせ|오코노미야키 치토세|오코노미야키|도부쓰엔마에|動物園前||오코노미야키 2025||okonomiyaki chitose o mi ki chitose
1|okonomi|6808|10103|味乃家 本店|아지노야|오코노미야키|난바|なんば||오코노미야키 2025
5|okonomi|4249|11199|お好み焼き はやし|오코노미야키 하야시|오코노미야키|아베노|阿倍野||오코노미야키 2025|a|o mi ki hayashi
5|okonomi|4777|12332|たぴおか食堂|타피오카식당|오코노미야키|데라다초|寺田町||오코노미야키 2025|a|tapioka
0|okonomi|7549|9447|お好み たまちゃん viva||오코노미야키|니시오하시|西大橋||오코노미야키 2025|a|o mi tamachan viva
1|okonomi|6633|9760|お好み焼だん|오코노미야키단|오코노미야키|난바|なんば||오코노미야키 2025|a|o mi dan
4|okonomi|9839|9727|尾道 むらかみ||오코노미야키|기타신치|北新地||오코노미야키 2025|a|murakami
2|ramen|7590|11710|麺ファクトリー ジョーズ||라멘|다니마치로쿠초메|谷町六丁目||라멘 OSAKA 2026|a|fakutori jozu
4|ramen|10221|9557|銀座 篝 ルクア大阪店||라멘|오사카|大阪||라멘 OSAKA 2026|a|rukua
2|ramen|6672|10615|麺のようじ||라멘|닛폰바시|日本橋||라멘 OSAKA 2026|a|noyouji
2|ramen|6366|10178|NEXT□||라멘|난바|難波||라멘 OSAKA 2026|a
5|ramen|5506|10157|無鉄砲 大阪店|무텟포 오사카점|라멘|이마미야에비스|今宮戎||라멘 OSAKA 2026|a
4|ramen|10059|9982|大阪麺哲|오사카멘테츠|라멘|히가시우메다|東梅田||라멘 OSAKA 2026|a
1|ramen|6718|9778|なにわ 麺次郎|나니와 멘지로|라멘|난바|大阪難波||라멘 OSAKA 2026|a|naniwa
0|ramen|8354|10067|中華蕎麦 葛||라멘|혼마치|本町||라멘 OSAKA 2026|a
0|ramen|7404|9675|麺匠至誠||라멘|요쓰바시|四ツ橋||라멘 OSAKA 2026|a
0|ramen|7404|9675|Ramen KURUMU||라멘|요쓰바시|四ツ橋||라멘 OSAKA 2026|a
4|ramen|10542|9837|京都 麺屋たけ井 阪急梅田店||라멘|우메다|大阪梅田||라멘 OSAKA 2026|a|take
0|ramen|8262|10646|らーめん久遠||라멘|사카이스지혼마치|堺筋本町||라멘 OSAKA 2026|a|ramen
4|ramen|10542|9837|なにわ麺次郎 然||라멘|우메다|大阪梅田||라멘 OSAKA 2026|a|naniwa
0|ramen|7549|9447|いかれたヌードル フィッシュトンズ|이카레타누도루 핏슈톤즈|라멘|니시오하시|西大橋||라멘 OSAKA 2026|a|ikaretanudoru fisshutonzu
3|ramen|7693|12104|中華そば うえまち|추카소바 우에마치|라멘|다니마치로쿠초메|谷町六丁目||라멘 OSAKA 2026||soba uemachi
0|ramen|8262|10646|うどんdining KONA×MIZU×SHIO|우돈dining KONA×MIZU×SHIO|우동|사카이스지혼마치|堺筋本町||우동 WEST 2024|a|udondining kona mizu shio
5|ramen|5624|9787|手作りうどん 天粉盛||우동|다이코쿠초|大国町||우동 WEST 2024|a|riudon
0|ramen|7549|9447|山斗||우동|니시오하시|西大橋||우동 WEST 2024|a
0|ramen|8354|10067|Udon Kyutaro||우동|혼마치|本町||우동 WEST 2024|a
2|ramen|7590|11710|饂飩とお酒 からほり きぬ川||우동|다니마치로쿠초메|谷町六丁目||우동 WEST 2024|a|too karahori kinu
4|ramen|10341|9759|梅田 釜たけうどん||우동|우메다|梅田||우동 WEST 2024|a|takeudon
0|ramen|8262|10646|本町製麺所 本店|혼마치 세멘조 본점|우동|사카이스지혼마치|堺筋本町||우동 WEST 2024|a
3|ramen|7794|13556|うどん居酒屋 麦笑||우동|모리노미야|森ノ宮||우동 WEST 2024||udon
3|ramen|8236|11732|やたがらす UDON|야타가라스 UDON|우동|다니마치욘초메|谷町四丁目||우동 WEST 2024|a|yatagarasu udon
4|ramen|10341|9759|きしめん あまの|키시멘 아마노|우동|우메다|梅田||우동 WEST 2024|a|kishimen amano
4|ramen|10059|9982|うどん棒 大阪本店||우동|히가시우메다|東梅田||우동 WEST 2024|a|udon
3|ramen|8236|11732|Udama 谷町base|Udama 다니마치base|우동|다니마치욘초메|谷町四丁目||우동 WEST 2024|a
4|ramen|10542|9837|うどん 兎麦 阪急三番街店||우동|우메다|大阪梅田||우동 WEST 2024|a|udon
0|ramen|8354|10067|讃岐立食いうどん きりん屋 本町本店||우동|혼마치|本町||우동 WEST 2024|a|iudon kirin
4|ramen|10059|9982|踊るうどん 梅田店||우동|히가시우메다|東梅田||우동 WEST 2024|a|ruudon
5|ramen|4777|12332|極楽うどん Ah-麺||우동|데라다초|寺田町||우동 WEST 2024|a|udon ah
2|ramen|7590|11710|そば切り 岳空||소바|다니마치로쿠초메|谷町六丁目||소바 WEST 2025|a|soba ri
4|ramen|9839|9727|ろあん 大阪堂島店||소바|기타신치|北新地||소바 WEST 2025|a|roan
4|ramen|9839|9727|そば処 とき||소바|기타신치|北新地||소바 WEST 2025|a|soba toki
2|ramen|7590|11710|そば切り文目堂||소바|다니마치로쿠초메|谷町六丁目||소바 WEST 2025|a|soba ri
0|ramen|8262|10646|独活庵||소바|사카이스지혼마치|堺筋本町||소바 WEST 2025|a
4|meat|10059|9982|涿屋||돈카츠|히가시우메다|東梅田||돈카츠 2026|a
0|meat|7535|9920|とんかつ 康四郎||돈카츠|신사이바시|心斎橋||돈카츠 2026|a|tonkatsu
3|meat|8236|11732|ニューベイブ|뉴베이부|돈카츠|다니마치욘초메|谷町四丁目||돈카츠 2026|a|nyubeibu
0|meat|7532|10630|深夜焼肉 じる||야키니쿠|나가호리바시|長堀橋||야키니쿠 WEST 2026|a|jiru
0|meat|7532|10630|焼肉ホルモン 万千||야키니쿠|나가호리바시|長堀橋||야키니쿠 WEST 2026|a|horumon
0|meat|7549|9447|半蔵||야키니쿠|니시오하시|西大橋||야키니쿠 WEST 2026|a
4|meat|9433|9976|北新地焼肉 きらく|기타신치야키니쿠 키라쿠|야키니쿠|오에바시|大江橋||야키니쿠 WEST 2026|a|kiraku
4|meat|9433|9976|飛牛||야키니쿠|오에바시|大江橋||야키니쿠 WEST 2026|a
0|meat|7404|9675|배고파||야키니쿠|요쓰바시|四ツ橋||야키니쿠 WEST 2026|a
2|meat|6366|10178|多平||야키니쿠|난바|難波||야키니쿠 WEST 2026|a
4|meat|9433|9976|さつま|사츠마|야키니쿠|오에바시|大江橋||야키니쿠 WEST 2026|a|satsuma
4|meat|9433|9976|南さつま||야키니쿠|오에바시|大江橋||야키니쿠 WEST 2026|a|satsuma
4|meat|10723|10562|焼肉たまき|야키니쿠타마키|야키니쿠|나카자키초|中崎町||야키니쿠 WEST 2026|a|tamaki
4|meat|9839|9727|北新地やまがた屋|기타신치야마가타야|야키니쿠|기타신치|北新地||야키니쿠 WEST 2026|a|yamagata
4|meat|9433|9976|焼肉 フトロ|야키니쿠 후토로|야키니쿠|오에바시|大江橋||야키니쿠 WEST 2026|a|futoro
1|meat|6649|9533|ソウル|소우루|야키니쿠|JR난바|JR難波||야키니쿠 WEST 2026|a|souru
1|meat|6633|9760|肉匠なか田 本店||야키니쿠|난바|なんば||야키니쿠 WEST 2026|a|naka
4|meat|9433|9976|奈良きみや 別邸 柘榴||야키니쿠|오에바시|大江橋||야키니쿠 WEST 2026|a|kimiya
4|meat|9839|9727|和牛 まつした 上通り店||야키니쿠|기타신치|北新地||야키니쿠 WEST 2026|a|matsushita ri
1|meat|6633|9760|きたん 韻||야키니쿠|난바|なんば||야키니쿠 WEST 2026|a|kitan
0|meat|7532|10630|京洛焼肉 ぽめ||야키니쿠|나가호리바시|長堀橋||야키니쿠 WEST 2026|a|pome
0|meat|7549|9447|焼肉ぽむる|야키니쿠포무루|야키니쿠|니시오하시|西大橋||야키니쿠 WEST 2026|a|pomuru
4|meat|9839|9727|大番||야키니쿠|기타신치|北新地||야키니쿠 WEST 2026|a
4|meat|9433|9976|パイナップル|파이낫푸루|스테이크·철판|오에바시|大江橋||스테이크·철판 WEST 2025|a|painappuru
4|meat|10542|9837|カルネジーオ ウエスト|카루네지오 우에스토|스테이크·철판|우메다|大阪梅田||스테이크·철판 WEST 2025|a|karunejio uesuto
2|meat|6366|10178|源兵衛 なんば店||스테이크·철판|난바|難波||스테이크·철판 WEST 2025|a|nanba
4|meat|9433|9976|黒毛和牛 ステーキハウス もり川||스테이크·철판|오에바시|大江橋||스테이크·철판 WEST 2025|a|sutekihausu mori
4|meat|9839|9727|ステーキ・つじ|스테키・츠지|스테이크·철판|기타신치|北新地||스테이크·철판 WEST 2025|a|suteki tsuji
4|meat|9948|9565|ロウリーズ・ザ・プライムリブ 大阪|로우리즈・자・푸라이무리부 오사카|스테이크·철판|니시우메다|西梅田||스테이크·철판 WEST 2025|a|rourizu za puraimuribu
4|meat|9839|9727|北新地 福多亭 The Ukai||스테이크·철판|기타신치|北新地||스테이크·철판 WEST 2025|a
4|meat|9839|9727|tanpopo 北新地本店|tanpopo 기타신치본점|스테이크·철판|기타신치|北新地||스테이크·철판 WEST 2025|a
4|meat|10542|9837|CarneSio 158||스테이크·철판|우메다|大阪梅田||스테이크·철판 WEST 2025|a
4|meat|10059|9982|大阪鉄板焼き 神戸牛 TATARA||스테이크·철판|히가시우메다|東梅田||스테이크·철판 WEST 2025|a
4|meat|9380|9444|蔵 鉄板焼＆寿司||스테이크·철판|와타나베바시|渡辺橋||스테이크·철판 WEST 2025|a
4|meat|10221|9557|ウルフギャング・ステーキハウス 大阪店|우루후갼구・스테키하우스 오사카점|스테이크·철판|오사카|大阪||스테이크·철판 WEST 2025|a|urufugyangu sutekihausu
0|meat|7404|9675|鉄板焼き Oribe|텟판야키키 Oribe|스테이크·철판|요쓰바시|四ツ橋||스테이크·철판 WEST 2025|a
4|meat|9839|9727|窯焼きステーキ 福田||스테이크·철판|기타신치|北新地||스테이크·철판 WEST 2025|a|kisuteki
4|meat|9839|9727|ボビノ|보비노|스테이크·철판|기타신치|北新地||스테이크·철판 WEST 2025|a|bobino
0|curry|7532|10630|コイチカレー|코이치카레|카레|나가호리바시|長堀橋||카레 WEST 2026|a|koichikare
3|curry|8236|11732|ダール|다루|카레|다니마치욘초메|谷町四丁目||카레 WEST 2026|a
0|curry|8262|10646|コロンビアエイト 堺筋本町店||카레|사카이스지혼마치|堺筋本町||카레 WEST 2026|a|koronbiaeito
3|curry|8236|11732|スパイスカリー バビルの塔||카레|다니마치욘초메|谷町四丁目||카레 WEST 2026|a|supaisukari babiruno
4|curry|9839|9727|シナジー|시나지|카레|기타신치|北新地||카레 WEST 2026|a|shinaji
0|curry|7549|9447|らくしゅみ|라쿠슈미|카레|니시오하시|西大橋||카레 WEST 2026|a|rakushumi
4|curry|10341|9759|curry restaurant BRUNO HEP NAVIO店|curry restaurant BRUNO HEP NAVIO점|카레|우메다|梅田||카레 WEST 2026|a
4|curry|10341|9759|カレーショップMASARA|카레숏푸MASARA|카레|우메다|梅田||카레 WEST 2026|a|kareshoppumasara
4|curry|10542|9837|BOTANI：CURRY 梅田店|BOTANI:CURRY 우메다점|카레|우메다|大阪梅田||카레 WEST 2026|a
0|curry|7549|9447|ヨバレヤ|요바레야|카레|니시오하시|西大橋||카레 WEST 2026|a|yobareya
0|curry|7549|9447|ラヴィリンス|라비린스|카레|니시오하시|西大橋||카레 WEST 2026|a|ravirinsu
2|curry|7542|11222|創作カレー ツキノワ|창작카레 츠키노와|카레|마쓰야마치|松屋町||카레 WEST 2026|a|kare tsukinowa
2|curry|7542|11222|和レー屋 南船場ゴヤクラ||카레|마쓰야마치|松屋町||카레 WEST 2026|a|re goyakura
0|curry|7549|9447|ボナボナ|보나보나|카레|니시오하시|西大橋||카레 WEST 2026|a|bonabona
4|curry|9839|9727|渡邊カリー 梅田本店||카레|기타신치|北新地||카레 WEST 2026|a|kari
4|curry|10341|9759|カンテグランデカレー サン広場店||카레|우메다|梅田||카레 WEST 2026|a|kantegurandekare san
0|curry|7571|8691|札幌スープカレーJACK 新町店||카레|니시나가호리|西長堀||카레 WEST 2026|a|supukarejack
0|curry|7532|10630|橋本屋||카레|나가호리바시|長堀橋||카레 WEST 2026|a
0|curry|8262|10646|ハロガロ|하로가로|카레|사카이스지혼마치|堺筋本町||카레 WEST 2026|a|harogaro
0|curry|7532|10630|ボタ|보타|카레|나가호리바시|長堀橋||카레 WEST 2026|a|bota
0|curry|8354|10067|レベルカレー|레베루카레|카레|혼마치|本町||카레 WEST 2026|a|reberukare
0|curry|8354|10067|カレー専門店 白銀亭 イトゥビル店||카레|혼마치|本町||카레 WEST 2026|a|kare itoubiru
4|curry|10221|9557|旧ヤム鐵道||카레|오사카|大阪||카레 WEST 2026|a|yamu
5|curry|5560|10566|カレーや マドラス|카레야 마도라스|카레|에비스초|恵美須町||카레 WEST 2026|a|kareya madorasu
2|curry|7542|11222|定食堂 金剛石||카레|마쓰야마치|松屋町||카레 WEST 2026|a
0|curry|7535|9920|渡邊カリー 心斎橋店||카레|신사이바시|心斎橋||카레 WEST 2026|a|kari
0|curry|7549|9447|カレー コンドル|카레 콘도루|카레|니시오하시|西大橋||카레 WEST 2026|a|kare kondoru
4|izakaya|9433|9976|酒肆 門||이자카야|오에바시|大江橋||이자카야 WEST 2026|a
4|izakaya|9433|9976|びんびや|빈비야|이자카야|오에바시|大江橋||이자카야 WEST 2026|a|binbiya
4|izakaya|9839|9727|馳走や純平||이자카야|기타신치|北新地||이자카야 WEST 2026|a
2|izakaya|6691|10570|酒肴哲||이자카야|닛폰바시|近鉄日本橋||이자카야 WEST 2026|a
4|izakaya|9380|9444|野口次郎||이자카야|와타나베바시|渡辺橋||이자카야 WEST 2026|a
4|izakaya|9433|9976|居酒屋 浜村||이자카야|오에바시|大江橋||이자카야 WEST 2026|a
0|izakaya|8354|10067|立ち飲みベーカリー うらパネ||스탠딩 바|혼마치|本町||스탠딩 바 2025|a|chi mibekari urapane
4|izakaya|9948|9565|大旦那 KITTE大阪店||스탠딩 바|니시우메다|西梅田||스탠딩 바 2025|a
4|izakaya|10341|9759|立呑や しらいし||스탠딩 바|우메다|梅田||스탠딩 바 2025|a|ya shiraishi
2|izakaya|6691|10570|高田揚揚||스탠딩 바|닛폰바시|近鉄日本橋||스탠딩 바 2025|a
1|izakaya|6633|9760|葉花||스탠딩 바|난바|なんば||스탠딩 바 2025|a
0|izakaya|8354|10067|KURODARUMA||스탠딩 바|혼마치|本町||스탠딩 바 2025|a
4|izakaya|9839|9727|幸せ立ち呑み 夢ごりら||스탠딩 바|기타신치|北新地||스탠딩 바 2025|a|se chi mi gorira
4|izakaya|10542|9837|肉料理PINE||스탠딩 바|우메다|大阪梅田||스탠딩 바 2025|a
2|izakaya|6366|10178|丑寅||스탠딩 바|난바|難波||스탠딩 바 2025|a
1|izakaya|6633|9760|ハードロマンチッカー|하도로만칫카|스탠딩 바|난바|なんば||스탠딩 바 2025|a|hadoromanchikka
2|izakaya|6366|10178|スタンド ツマミグイ|스탄도 츠마미구이|스탠딩 바|난바|難波||스탠딩 바 2025|a|sutando tsumamigui
2|izakaya|6366|10178|立ち飲み テッケン||스탠딩 바|난바|難波||스탠딩 바 2025|a|chi mi tekken
2|izakaya|6366|10178|ああああ|아아아아|스탠딩 바|난바|難波||스탠딩 바 2025|a|aaaa
0|izakaya|7532|10630|sake stand ぽん酒マニア||스탠딩 바|나가호리바시|長堀橋||스탠딩 바 2025|a|sake stand pon mania
5|izakaya|4777|12332|まぐろ問屋||스탠딩 바|데라다초|寺田町||스탠딩 바 2025|a|maguro
2|izakaya|6691|10570|アンケラソ|안케라소|스탠딩 바|닛폰바시|近鉄日本橋||스탠딩 바 2025|a|ankeraso
4|izakaya|10059|9982|スタンド タイガーリリー|스탄도 타이가리리|스탠딩 바|히가시우메다|東梅田||스탠딩 바 2025|a|sutando taigariri
2|izakaya|6366|10178|Oisi stand||스탠딩 바|난바|難波||스탠딩 바 2025|a
2|izakaya|6672|10615|utage dotonbori||스탠딩 바|닛폰바시|日本橋||스탠딩 바 2025|a
2|izakaya|6433|10396|魚屋ひでぞう 立ち呑み店||스탠딩 바|난바|難波||스탠딩 바 2025||hidezou chi mi
4|izakaya|10059|9982|立ち飲み居酒屋LIBERTY||스탠딩 바|히가시우메다|東梅田||스탠딩 바 2025|a
2|izakaya|6691|10570|スタンド あいだ|스탄도 아이다|스탠딩 바|닛폰바시|近鉄日本橋||스탠딩 바 2025|a|sutando aida
0|izakaya|8262|10646|立呑酒場かけだし||스탠딩 바|사카이스지혼마치|堺筋本町||스탠딩 바 2025|a|kakedashi
2|izakaya|6672|10615|ホルモン・ジビエ 明星||스탠딩 바|닛폰바시|日本橋||스탠딩 바 2025|a|horumon jibie
4|izakaya|9839|9727|焼鳥 市松||야키토리|기타신치|北新地||야키토리 WEST 2026|a
0|izakaya|8354|10067|炭火やきとり 森田||야키토리|혼마치|本町||야키토리 WEST 2026|a|yakitori
4|izakaya|9839|9727|やきとり松里||야키토리|기타신치|北新地||야키토리 WEST 2026|a|yakitori
0|izakaya|7535|9920|炭火焼鳥きびたき|스미비야키토리키비타키|야키토리|신사이바시|心斎橋||야키토리 WEST 2026|a|kibitaki
4|izakaya|9433|9976|老松みやもと||야키토리|오에바시|大江橋||야키토리 WEST 2026|a|miyamoto
4|izakaya|10723|10562|吾一||야키토리|나카자키초|中崎町||야키토리 WEST 2026|a
4|izakaya|10221|9557|象 SUGATA||야키토리|오사카|大阪||야키토리 WEST 2026|a
4|izakaya|9433|9976|吾一 西天満店||야키토리|오에바시|大江橋||야키토리 WEST 2026|a
4|izakaya|9839|9727|鳥旨 しだれ||야키토리|기타신치|北新地||야키토리 WEST 2026|a|shidare
0|izakaya|7404|9675|両忘||야키토리|요쓰바시|四ツ橋||야키토리 WEST 2026|a
4|izakaya|9839|9727|焼鳥YAMATO|야키토리YAMATO|야키토리|기타신치|北新地||야키토리 WEST 2026|a
0|izakaya|8262|10646|炭火焼鳥 いこか|스미비야키토리 이코카|야키토리|사카이스지혼마치|堺筋本町||야키토리 WEST 2026|a|ikoka
0|izakaya|7535|9920|焼鳥 サイヒ|야키토리 사이히|야키토리|신사이바시|心斎橋||야키토리 WEST 2026|a|saihi
4|izakaya|10059|9982|心伯||야키토리|히가시우메다|東梅田||야키토리 WEST 2026|a
2|izakaya|6672|10615|鳥一||닭 요리|닛폰바시|日本橋||닭 요리 2025|a
4|izakaya|9839|9727|とり焼き さじ||닭 요리|기타신치|北新地||닭 요리 2025|a|tori ki saji
4|izakaya|9839|9727|市岡45||닭 요리|기타신치|北新地||닭 요리 2025|a
5|izakaya|4734|11524|にんにく鶏焼肉サン||닭 요리|텐노지|天王寺||닭 요리 2025|a|ninniku san
3|izakaya|8236|11732|咲鶏や||닭 요리|다니마치욘초메|谷町四丁目||닭 요리 2025|a
4|izakaya|10059|9982|炭火焼き鳥 鴨尽 お初天神店||닭 요리|히가시우메다|東梅田||닭 요리 2025|a
4|sushi|9839|9727|鮨 村上二郎||스시|기타신치|北新地||스시 WEST 2025|a
4|sushi|9839|9727|鮨 実紀||스시|기타신치|北新地||스시 WEST 2025|a
2|sushi|7590|11710|鮨 三心||스시|다니마치로쿠초메|谷町六丁目||스시 WEST 2025|a
4|sushi|9839|9727|鮨処 多田||스시|기타신치|北新地||스시 WEST 2025|a
1|sushi|6718|9778|墨や||스시|난바|大阪難波||스시 WEST 2025|a
4|sushi|9433|9976|寿し おおはた|스시 오오하타|스시|오에바시|大江橋||스시 WEST 2025|a|shi oohata
4|sushi|9839|9727|寿司 赤酢||스시|기타신치|北新地||스시 WEST 2025|a
0|sushi|7532|10630|鮨 Shizuku|스시 Shizuku|스시|나가호리바시|長堀橋||스시 WEST 2025|a
4|sushi|9433|9976|寿司 うち田||스시|오에바시|大江橋||스시 WEST 2025|a|uchi
0|sushi|7535|9920|尽誠||스시|신사이바시|心斎橋||스시 WEST 2025|a
4|sushi|9433|9976|鮨shizuku 西天満||스시|오에바시|大江橋||스시 WEST 2025|a
0|sushi|8354|10067|鮨 たく未||스시|혼마치|本町||스시 WEST 2025|a|taku
4|sushi|9433|9976|黒杉||스시|오에바시|大江橋||스시 WEST 2025|a
4|sushi|9839|9727|天麩羅 ひらいし||텐푸라|기타신치|北新地||텐푸라 2025|a|hiraishi
0|sushi|8262|10646|天風楽・ブランド松葉蟹 松屋町 青天||텐푸라|사카이스지혼마치|堺筋本町||텐푸라 2025|a|burando
4|sushi|10723|10562|天麩羅 吉祥||텐푸라|나카자키초|中崎町||텐푸라 2025|a
2|sushi|6672|10615|天麩羅 安藤||텐푸라|닛폰바시|日本橋||텐푸라 2025|a
4|sushi|9839|9727|北新地 天富||텐푸라|기타신치|北新地||텐푸라 2025|a
4|sushi|9839|9727|ぬま田||텐푸라|기타신치|北新地||텐푸라 2025|a|numa
3|sushi|8236|11732|鰻 にしはら||장어|다니마치욘초메|谷町四丁目||장어 2026|a|nishihara
4|asian|9839|9727|天平 北新地本店||교자|기타신치|北新地||교자 2024|a
4|asian|9433|9976|北新地 ふか|기타신치 후카|교자|오에바시|大江橋||교자 2024|a|fuka
4|asian|10221|9557|立山 梅田店||교자|오사카|大阪||교자 2024|a
4|asian|9839|9727|北新地ぎょうざ家 本店||교자|기타신치|北新地||교자 2024|a|gyouza
0|asian|7532|10630|餃子のだんちゃん 三国亭 八幡筋店||교자|나가호리바시|長堀橋||교자 2024|a|nodanchan
0|curry|7535|9920|御堂筋 ロッヂ||양식|신사이바시|心斎橋||양식 WEST 2025|a|rojji
0|curry|7532|10630|洋食 Matsushita|양식 Matsushita|양식|나가호리바시|長堀橋||양식 WEST 2025|a
1|curry|6633|9760|重亭|주테이|양식|난바|なんば||양식 WEST 2025|a
0|curry|8262|10646|ワインちゃん 瓦・町・路・地||양식|사카이스지혼마치|堺筋本町||양식 WEST 2025|a|wainchan
0|curry|7549|9447|四ツ橋カフェ||양식|니시오하시|西大橋||양식 WEST 2025|a|tsu kafe
0|curry|8262|10646|洋食ビストロ Awano|양식비스토로 Awano|양식|사카이스지혼마치|堺筋本町||양식 WEST 2025|a|bisutoro awano
0|curry|7532|10630|乃呂||양식|나가호리바시|長堀橋||양식 WEST 2025|a
0|curry|7549|9447|洋食 手嶋||양식|니시오하시|西大橋||양식 WEST 2025|a
1|curry|6718|9778|ムグニ|무구니|양식|난바|大阪難波||양식 WEST 2025|a|muguni
3|curry|8236|11732|洋食屋 ふじ家||양식|다니마치욘초메|谷町四丁目||양식 WEST 2025|a|fuji
2|meat|6366|10178|ザ ブッチャー|자 붓차|햄버거|난바|難波||햄버거 2026|a|za butcha
0|meat|7404|9675|クリッターズバーガー|쿠릿타즈바가|햄버거|요쓰바시|四ツ橋||햄버거 2026|a|kurittazubaga
0|curry|8354|10067|ポルタ・ヌォーヴァ|포루타・누오바|피자|혼마치|本町||피자 2025|a|poruta nuova
4|curry|10723|10562|ピッツェリア・アッソ・ダ・ヤマグチ 中崎町店||피자|나카자키초|中崎町||피자 2025|a|pittseria asso da yamaguchi
4|curry|10723|10562|ラ・ピッツァ ドォーロ|라・핏츠아 도오로|피자|나카자키초|中崎町||피자 2025|a|ra pittsa dooro
4|asian|9839|9727|空心 伽藍堂||중식|기타신치|北新地||중식 WEST 2026|a
2|asian|6691|10570|オーパス ワン|오파스 완|중식|닛폰바시|近鉄日本橋||중식 WEST 2026|a|opasu wan
4|asian|10723|10562|上方中華 新瓊||중식|나카자키초|中崎町||중식 WEST 2026|a
4|asian|9433|9976|幸菜福耳||중식|오에바시|大江橋||중식 WEST 2026|a
4|asian|9948|9565|香桃||중식|니시우메다|西梅田||중식 WEST 2026|a
4|asian|9839|9727|TOMONO||중식|기타신치|北新地||중식 WEST 2026|a
4|asian|9380|9444|和牛中國菜 熊ノ花レ||중식|와타나베바시|渡辺橋||중식 WEST 2026|a
4|asian|9948|9565|廣東料理 民生 ヒルトンプラザウエスト店||중식|니시우메다|西梅田||중식 WEST 2026|a|hirutonpurazauesuto
4|asian|10542|9837|老虎菜 阪神梅田店||중식|우메다|大阪梅田||중식 WEST 2026|a
0|asian|7404|9675|花宴||중식|요쓰바시|四ツ橋||중식 WEST 2026|a
4|asian|10221|9557|故宮||중식|오사카|大阪||중식 WEST 2026|a
4|asian|9839|9727|新中国料理HARAKAWA 北新地店||중식|기타신치|北新地||중식 WEST 2026|a
4|asian|9250|10129|atelier HANADA||중식|요도야바시|淀屋橋||중식 WEST 2026|a
0|asian|7549|9447|ミセス ユン|미세스 윤|아시안·에스닉|니시오하시|西大橋||아시안·에스닉 WEST 2026|a|misesu yun
4|asian|9250|10129|チェディルアン 淀屋橋||아시안·에스닉|요도야바시|淀屋橋||아시안·에스닉 WEST 2026|a|chediruan
0|asian|7532|10630|セイロンカリー|세이론카리|아시안·에스닉|나가호리바시|長堀橋||아시안·에스닉 WEST 2026|a|seironkari
0|asian|7549|9447|チェディルアン 北堀江本店||아시안·에스닉|니시오하시|西大橋||아시안·에스닉 WEST 2026|a|chediruan
0|asian|7571|8691|カレー&スパイス ワルン|카레&스파이스 와룬|아시안·에스닉|니시나가호리|西長堀||아시안·에스닉 WEST 2026|a|kare supaisu warun
3|asian|8236|11732|韓国料理 DANJI|한국요리 DANJI|아시안·에스닉|다니마치욘초메|谷町四丁目||아시안·에스닉 WEST 2026|a
2|asian|6691|10570|シンズキッチン|신즈킷친|아시안·에스닉|닛폰바시|近鉄日本橋||아시안·에스닉 WEST 2026|a|shinzukitchin
0|asian|7549|9447|ソウル・ケー|소우루・케|아시안·에스닉|니시오하시|西大橋||아시안·에스닉 WEST 2026|a|souru ke
0|asian|7532|10630|情||아시안·에스닉|나가호리바시|長堀橋||아시안·에스닉 WEST 2026|a
4|asian|9839|9727|喰海||아시안·에스닉|기타신치|北新地||아시안·에스닉 WEST 2026|a
0|asian|8354|10067|韓味一 朴邸||아시안·에스닉|혼마치|本町||아시안·에스닉 WEST 2026|a
0|asian|7404|9675|CARNE asaeda||아시안·에스닉|요쓰바시|四ツ橋||아시안·에스닉 WEST 2026|a
0|asian|8262|10646|スパイス料理ナッラマナム|스파이스요리낫라마나무|아시안·에스닉|사카이스지혼마치|堺筋本町||아시안·에스닉 WEST 2026|a|supaisu narramanamu
0|asian|7404|9675|シンサコッケダン|신사콧케단|아시안·에스닉|요쓰바시|四ツ橋||아시안·에스닉 WEST 2026|da|shinsakokkedan
0|asian|7535|9920|カレーや デッカオ|카레야 뎃카오|아시안·에스닉|신사이바시|心斎橋||아시안·에스닉 WEST 2026|a|kareya dekkao
1|asian|6718|9778|Blue Entrance Kitchen 大阪心斎橋店|Blue Entrance Kitchen 오사카신사이바시점|아시안·에스닉|난바|大阪難波||아시안·에스닉 WEST 2026|a
4|asian|10723|10562|シンサコッケダン|신사콧케단|아시안·에스닉|나카자키초|中崎町||아시안·에스닉 WEST 2026|da|shinsakokkedan
0|cafe|7549|9447|Cafe 婆沙羅 かえる堂||카페|니시오하시|西大橋||카페 WEST 2025|a|cafe kaeru
2|cafe|6366|10178|ダマン リュミエール 高島屋大阪店||카페|난바|難波||카페 WEST 2025|a|daman ryumieru
0|cafe|7535|9920|wad omotenashi cafe||카페|신사이바시|心斎橋||카페 WEST 2025|a
0|cafe|7404|9675|モンディアルカフェ328|몬디아루카페328|카페|요쓰바시|四ツ橋||카페 WEST 2025|a|mondiarukafe328
4|cafe|9948|9565|グラン カフェ|구란 카페|카페|니시우메다|西梅田||카페 WEST 2025|a|guran kafe
4|cafe|9380|9444|Cafe AMADEUS STORY||카페|와타나베바시|渡辺橋||카페 WEST 2025|a
3|cafe|8236|11732|森のらくだ||카페|다니마치욘초메|谷町四丁目||카페 WEST 2025|a|norakuda
4|cafe|10341|9759|ブルガリ イル・カフェ 阪急うめだ本店||카페|우메다|梅田||카페 WEST 2025|a|burugari iru kafe umeda
4|cafe|9948|9565|MLESNATEA OSAKA||카페|니시우메다|西梅田||카페 WEST 2025|a
0|cafe|8354|10067|cocoo cafe||카페|혼마치|本町||카페 WEST 2025|a
4|cafe|9948|9565|ザ ロビーラウンジ|자 로비라운지|카페|니시우메다|西梅田||카페 WEST 2025|a|za robiraunji
4|cafe|10723|10562|hannoc||카페|나카자키초|中崎町||카페 WEST 2025|a
2|cafe|7590|11710|トリントン ティールーム|토린톤 티루무|카페|다니마치로쿠초메|谷町六丁目||카페 WEST 2025|a|torinton tirumu
4|cafe|10059|9982|ホワイトバード コーヒー スタンド|호와이토바도 코히 스탄도|카페|히가시우메다|東梅田||카페 WEST 2025|a|howaitobado kohi sutando
0|cafe|7535|9920|Le Premier Cafe 心斎橋本店|Le Premier Cafe 신사이바시본점|킷사텐|신사이바시|心斎橋||킷사텐 2026|a
1|cafe|6633|9760|アラビヤコーヒー|아라비야코히|킷사텐|난바|なんば||킷사텐 2026|a|arabiyakohi
4|cafe|10542|9837|自家焙煎珈琲工房 カフェ バーンホーフ 三番街店||킷사텐|우메다|大阪梅田||킷사텐 2026|a|kafe banhofu
4|cafe|9250|10129|モール&ホソイコーヒーズ|모루&호소이코히즈|킷사텐|요도야바시|淀屋橋||킷사텐 2026|a|moru hosoikohizu
0|cafe|7535|9920|ダンケ 心斎橋|단케 신사이바시|킷사텐|신사이바시|心斎橋||킷사텐 2026|a|danke
0|cafe|7549|9447|パティスリー アクイユ|파티스리 아쿠이유|스위츠|니시오하시|西大橋||스위츠 WEST 2026|a|patisuri akuiyu
4|cafe|9250|10129|ジョエル|조에루|스위츠|요도야바시|淀屋橋||스위츠 WEST 2026|a|joeru
0|cafe|7549|9447|ル・ピノー 北堀江本店||스위츠|니시오하시|西大橋||스위츠 WEST 2026|a|ru pino
1|cafe|6633|9760|サロン・ド・テ・アルション 法善寺本店|사론・도・테・아루숀 호젠지본점|스위츠|난바|なんば||스위츠 WEST 2026|a|saron do te arushon
3|cafe|8236|11732|パティスリー・ラ プラージュ|파티스리・라 푸라주|스위츠|다니마치욘초메|谷町四丁目||스위츠 WEST 2026|a|patisuri ra puraju
4|cafe|9948|9565|ショコラティエ パレ ド オール 大阪|쇼코라티에 파레 도 오루 오사카|스위츠|니시우메다|西梅田||스위츠 WEST 2026|a|shokoratie pare do oru
4|cafe|10542|9837|梅田 ミックスジュース 本店|우메다 밋쿠스주스 본점|스위츠|우메다|大阪梅田||스위츠 WEST 2026|a|mikkusujusu
4|cafe|10341|9759|ブルトンヌ 阪急うめだ本店||스위츠|우메다|梅田||스위츠 WEST 2026|a|burutonnu umeda
4|cafe|9250|10129|ティカール バイ カカオマス|티카루 바이 카카오마스|스위츠|요도야바시|淀屋橋||스위츠 WEST 2026|a|tikaru bai kakaomasu
2|cafe|7542|11222|エクチュア からほり「蔵」本店||스위츠|마쓰야마치|松屋町||스위츠 WEST 2026|a|ekuchua karahori
4|cafe|10723|10562|Patisserie Ravi,e relier||스위츠|나카자키초|中崎町||스위츠 WEST 2026|a
4|cafe|10221|9557|ダニエル ルクア店|다니에루 루쿠아점|스위츠|오사카|大阪||스위츠 WEST 2026|a|danieru rukua
4|cafe|10341|9759|エシレ・マルシェ オ ブール|에시레・마루셰 오 부루|스위츠|우메다|梅田||스위츠 WEST 2026|a|eshire marushe o buru
4|cafe|10221|9557|ツマガリ 大丸梅田店||스위츠|오사카|大阪||스위츠 WEST 2026|a|tsumagari
0|cafe|7549|9447|ちひろ菓子店||스위츠|니시오하시|西大橋||스위츠 WEST 2026|a|chihiro
1|cafe|6633|9760|クレープリー・アルション|쿠레푸리・아루숀|스위츠|난바|なんば||스위츠 WEST 2026|a|kurepuri arushon
0|cafe|7571|8691|パティスリー ルシェルシェ|파티스리 루셰루셰|스위츠|니시나가호리|西長堀||스위츠 WEST 2026|a|patisuri rusherushe
4|cafe|10221|9557|パスティチュリア・デリチュース 大阪店|파스티추리아・데리추스 오사카점|스위츠|오사카|大阪||스위츠 WEST 2026|a|pasutichuria derichusu
0|cafe|7549|9447|プーサン|푸산|스위츠|니시오하시|西大橋||스위츠 WEST 2026|a|pusan
4|cafe|10542|9837|クレープリー・スタンド シャンデレール 梅田店|쿠레푸리・스탄도 샨데레루 우메다점|스위츠|우메다|大阪梅田||스위츠 WEST 2026|a|kurepuri sutando shandereru
4|cafe|9948|9565|ザ・リッツ・カールトン・グルメショップ|자・릿츠・카루톤・구루메숏푸|스위츠|니시우메다|西梅田||스위츠 WEST 2026|a|za rittsu karuton gurumeshoppu
0|cafe|7549|9447|やまもと菓子店||스위츠|니시오하시|西大橋||스위츠 WEST 2026|a|yamamoto
4|cafe|10221|9557|カカオサンパカ 大丸梅田店||스위츠|오사카|大阪||스위츠 WEST 2026|a|kakaosanpaka
4|cafe|9433|9976|森乃お菓子||화과자|오에바시|大江橋||화과자 WEST 2026|a
2|cafe|6672|10615|玉製家||화과자|닛폰바시|日本橋||화과자 WEST 2026|a
0|cafe|7535|9920|庵月||화과자|신사이바시|心斎橋||화과자 WEST 2026|a
0|cafe|8262|10646|本煉果子 炊蓮 isshin||화과자|사카이스지혼마치|堺筋本町||화과자 WEST 2026|a
4|cafe|10723|10562|大阪浪花家||화과자|나카자키초|中崎町||화과자 WEST 2026|a
0|cafe|7549|9447|餅匠しづく 新町店||화과자|니시오하시|西大橋||화과자 WEST 2026|a|shizuku
5|cafe|4249|11199|嶋屋 本店||화과자|아베노|阿倍野||화과자 WEST 2026|a
2|cafe|6366|10178|ルッジェーリ|룻제리|아이스·젤라토|난바|難波||아이스·젤라토 2026|a|rujjeri
2|cafe|7590|11710|ジェラテリア チルコドーロ|제라테리아 치루코도로|아이스·젤라토|다니마치로쿠초메|谷町六丁目||아이스·젤라토 2026|a|jerateria chirukodoro
0|cafe|7404|9675|GUFO||아이스·젤라토|요쓰바시|四ツ橋||아이스·젤라토 2026|a
1|cafe|6633|9760|北極 難波本店|홋쿄쿠 난바본점|아이스·젤라토|난바|なんば||아이스·젤라토 2026|a
4|cafe|10341|9759|à le Loïc 阪急うめだ本店||아이스·젤라토|우메다|梅田||아이스·젤라토 2026|a|le lo c umeda
0|cafe|7571|8691|キルシュブリューテ|키루슈부류테|빵|니시나가호리|西長堀||빵 WEST 2026|a|kirushuburyute
5|cafe|4249|11199|ビアン シュール|비안 슈루|빵|아베노|阿倍野||빵 WEST 2026|a|bian shuru
0|cafe|8354|10067|UTSUBO BAKERY PANENA||빵|혼마치|本町||빵 WEST 2026|a
2|cafe|7590|11710|TANI ROKU BAKERY PANENA||빵|다니마치로쿠초메|谷町六丁目||빵 WEST 2026|a
4|cafe|10341|9759|こころにあまい あんぱんや 梅田店|코코로니아마이 안판야 우메다점|빵|우메다|梅田||빵 WEST 2026|a|kokoroniamai anpanya
0|cafe|7549|9447|ブランジュリ P&B|부란주리 P&B|빵|니시오하시|西大橋||빵 WEST 2026|a|buranjuri p b
2|cafe|7590|11710|ブーランジュリー グウ|부란주리 구우|빵|다니마치로쿠초메|谷町六丁目||빵 WEST 2026|a|buranjuri guu
3|cafe|8236|11732|ゴジュウニチョウメベーカリー|고주우니초우메베카리|빵|다니마치욘초메|谷町四丁目||빵 WEST 2026|a|gojuunichoumebekari
4|cafe|9948|9565|ブーランジェリー ブルディガラ 大阪店|부란제리 부루디가라 오사카점|빵|니시우메다|西梅田||빵 WEST 2026|a|buranjeri burudigara
3|cafe|8236|11732|ブーランジュリー&カフェ グウ|부란주리&카페 구우|빵|다니마치욘초메|谷町四丁目||빵 WEST 2026|a|buranjuri kafe guu
0|cafe|8354|10067|パンデュース|판듀스|빵|혼마치|本町||빵 WEST 2026|a|pande su
4|cafe|10341|9759|ル・ブーランジェ・ドゥ・モンジュ うめだ阪急店||빵|우메다|梅田||빵 WEST 2026|a|ru buranje dou monju umeda
4|cafe|9380|9444|パリアッシュ|파리앗슈|빵|와타나베바시|渡辺橋||빵 WEST 2026|a|pariasshu
0|cafe|6938|9742|Umiya Cafe||카페·간식|난바|大阪難波
0|cafe|6933|9667|珈琲艇 CABIN||카페·간식|난바|大阪難波||||home cafecabin
2|ramen|6417|10398|釜たけうどん|카마타케 우동|우동|난바|難波|||d|kamatake udon takeudon
2|izakaya|6573|10427|虎式居酒屋とらやんけ||이자카야|닛폰바시|近鉄日本橋||||torayanke
0|cafe|7090|8850|DOG CAFE SERGE||카페·간식|사쿠라가와|桜川
0|curry|6879|9461|LOGIC||양식|JR난바|JR難波
0|curry|8285|9867|馳走庵 本町店||일식·식당|혼마치|本町||||chisouan
4|ramen|9804|9886|天下一品|텐카잇핀|라멘|기타신치|北新地|||d|tenkaippin tenka ippin
0|curry|6831|8705|がばちょ|가바초|음식점|시오미바시|汐見橋||||gabacho
0|izakaya|6828|8768|八剣伝|핫켄덴|이자카야|시오미바시|汐見橋|||d|hakkenden
0|asian|6829|8759|北京||중식|시오미바시|汐見橋
0|curry|6831|8721|桜堂||카레|시오미바시|汐見橋
0|curry|6827|8777|紀州屋||음식점|시오미바시|汐見橋
0|izakaya|6830|8745|鳥貴族 桜川店|토리키조쿠|야키토리|시오미바시|汐見橋
4|curry|10872|9653|阪急そば||음식점|나카쓰|中津|||d|soba
1|ramen|6201|9817|つるまる|츠루마루|라멘|난바|難波|||d|tsurumaru
1|ramen|6157|9814|のりお|노리오|면 요리|난바|難波||||norio
1|izakaya|6212|9817|難波酒場|난바사카바|이자카야|난바|難波
1|sushi|6859|10195|がんこ寿司 道頓堀店|간코스시|스시|난바|なんば||||gankozushi gankofood ganko
4|sushi|10654|9760|がんこ梅田本店|간코우메다본점|스시|우메다|大阪梅田||||gankofood ganko
4|izakaya|10265|10115|鶏えん 阪急東通り店||이자카야|히가시우메다|東梅田||||en ri
4|curry|10266|10074|がんこ 阪急東通り店|간코|일식·식당|히가시우메다|東梅田||||gankofood ganko ri
2|ramen|6640|10567|尾道ラーメン 月光仮面||라멘|닛폰바시|近鉄日本橋||||ramen
2|izakaya|6615|10314|正宗屋||이자카야|닛폰바시|近鉄日本橋|||d
2|ramen|6619|10314|三田製麺所||면 요리|닛폰바시|近鉄日本橋|||d
1|izakaya|6526|10205|楽ぼく||이자카야|난바|難波||||boku
2|ramen|6526|10339|金龍ラーメン|킨류라멘|라멘|난바|難波|||d|kinryu ramen ramen
4|izakaya|10074|10081|居酒屋本陣||이자카야|히가시우메다|東梅田
4|curry|9977|10067|がんこ 曽根崎本店|간코|일식·식당|히가시우메다|東梅田|11:30-23:00|||ganko gankofood
4|curry|10038|10063|たよし 曾根崎店|타요시|일식·식당|히가시우메다|東梅田||||tayoshi y tayoshi
4|sushi|9761|9941|すし処音羽||스시|기타신치|北新地||||sushidokoro otowa sushi
4|curry|9730|9891|食道園||일식·식당|기타신치|北新地|||d
5|ramen|5225|11339|うどんの前田||우동|텐노지|天王寺||||udonno
3|cafe|8708|11182|フジオ珈琲|후지오커피|카페·간식|덴마바시|天満橋|||d|fujio coffee fujio
4|curry|10003|10965|てんま|텐마|일식·식당|미나미모리마치|南森町|||d|osaka udon soba tenma tenma
3|cafe|8321|11704|タイガー珈琲|타이가커피|카페·간식|다니마치욘초메|谷町四丁目||||taiga
4|izakaya|9990|11021|倉庫酒場なんもり||이자카야|미나미모리마치|南森町||||nanmori
4|izakaya|9999|11057|吉屋||이자카야|미나미모리마치|南森町
1|okonomi|6829|10061|たこ焼き赤鬼||타코야키|난바|なんば||||tako ki
1|asian|6838|10062|大阪王将|오사카 오쇼|중식|난바|なんば|||d|osaka ohsho
1|cafe|7084|10123|Green bar||카페·간식|신사이바시|心斎橋
0|ramen|7131|10123|はなまるうどん|하나마루돈|우동|신사이바시|心斎橋|||d|hanamarudon hanamaru udon hanamaruudon
0|asian|7345|10172|餃子の王将|교자노 오쇼|교자|신사이바시|心斎橋|||d|gyoza no ohsho
0|ramen|7484|10449|希望軒||면 요리|나가호리바시|長堀橋
3|izakaya|8393|11764|さかなや道場||이자카야|다니마치욘초메|谷町四丁目||||sakanaya
3|izakaya|8591|11764|かっぽうぎ|캇포기|이자카야|다니마치욘초메|谷町四丁目|||d|kappougi
3|izakaya|8509|11760|居心伝|이신덴|이자카야|다니마치욘초메|谷町四丁目|||d|ishinden
3|curry|8495|11760|カレーハウス Coco 壱番屋||카레|다니마치욘초메|谷町四丁目||||karehausu coco
3|meat|8606|11758|焼肉ライク|야키니쿠라이쿠|야키니쿠|덴마바시|天満橋|||d|yakiniku like raiku
3|curry|8653|11757|ル・クロ・ド・マリアージュ|루・쿠로・도・마리아주|프렌치|덴마바시|天満橋||||ru kuro do mariaju
3|ramen|8764|11704|鶴丸饂飩本舗||면 요리|덴마바시|天満橋
3|ramen|8598|11703|ラーメン 四天王|라멘 시텐노|라멘|다니마치욘초메|谷町四丁目|||d|ramen
3|izakaya|8529|11703|鯛めしや はなび||이자카야|다니마치욘초메|谷町四丁目||||meshiya hanabi
3|curry|8469|11710|狸狸亭||음식점|다니마치욘초메|谷町四丁目|||d|ponpocotei
3|izakaya|8475|11709|吾作どん||이자카야|다니마치욘초메|谷町四丁目|||d|don
3|curry|8609|11707|上等カレー||카레|덴마바시|天満橋|||d|kare
3|cafe|8880|11757|RED RIVER||카페·간식|덴마바시|天満橋
3|ramen|8839|11816|得正||면 요리|덴마바시|天満橋|||d
2|curry|6289|10620|東京チカラめし||일식·식당|난바|難波|||d|chikarameshi
1|asian|6742|10325|鶴橋アジヨシ||한식|닛폰바시|近鉄日本橋||||ajiyoshi
2|curry|6500|10214|白木屋|시로키야|일식·식당|난바|難波|||d|shirokiya
1|asian|6535|10224|餃子の王将|교자노 오쇼|교자|난바|難波|||d|gyoza no ohsho
2|sushi|6539|10269|がんこ寿司|간코스시|스시|난바|難波|||d|ganko
1|curry|6512|10208|和民|와타미|일식·식당|난바|難波|||d|watami
2|sushi|6591|10630|フグ料理大政||해산물|닛폰바시|日本橋||||fugu
0|ramen|8491|9901|美々卯|미미우|면 요리|혼마치|本町|||d|mimiu
4|sushi|10737|10644|海鮮屋台おくまん||해산물|나카자키초|中崎町||||okuman
4|curry|10734|10665|三晴||일식·식당|나카자키초|中崎町
4|cafe|10746|10701|MOKU||카페·간식|나카자키초|中崎町
4|cafe|9896|10630|モナミ|모나미|카페·간식|미나미모리마치|南森町||||monami
3|ramen|8220|11165|ラーメン魂||라멘|사카이스지혼마치|堺筋本町||||ramen
3|izakaya|7913|11270|吉成||이자카야|마쓰야마치|松屋町
4|ramen|10219|10603|天下一品 東梅田店|텐카잇핀|라멘|오기마치|扇町||||tenkaippin tenka ippin
4|curry|10252|10616|福島上等カレー||카레|오기마치|扇町|||d|kare
4|izakaya|10935|10191|西屋|니시야|이자카야|나카자키초|中崎町||||nishiya
4|cafe|10822|10081|実身美||카페·간식|우메다|大阪梅田
4|cafe|10676|10093|クレープ|쿠레푸|카페·간식|우메다|大阪梅田||||kurepu
4|asian|10665|10031|かん菜||한식|우메다|大阪梅田||||kan
4|cafe|10651|10034|椿珈琲||카페·간식|우메다|大阪梅田
4|curry|10578|10066|天丼ASAHI|텐동ASAHI|음식점|우메다|大阪梅田
4|cafe|10583|10062|PALM Cafe & Creperie||카페·간식|우메다|大阪梅田
4|sushi|10621|9898|白木屋|시로키야|해산물|우메다|大阪梅田|||d|shirokiya
4|asian|10602|9750|チャオチャオ 餃子 梅田本店|차오차오 교자|교자|우메다|大阪梅田||||chaochao
4|meat|10535|9693|ウェンディーズ・ファーストキッチン 梅田芝田町店|웬디즈・파스토킷친|버거|우메다|大阪梅田||||wendy's first kitchen wendizu fasutokitchin
4|sushi|10547|9590|五天五||스시|우메다|大阪梅田
4|okonomi|10182|10052|鶴橋風月 梅田お初天神通り店|츠루하시 후게츠|오코노미·철판|히가시우메다|東梅田|11:00-23:15|||fugetsu tsuruhashi fugetsu
4|sushi|10171|10080|かに道楽||해산물|히가시우메다|東梅田|11:00-23:00||d|kani
4|ramen|10113|10035|らーめん2国 お初天神店||라멘|히가시우메다|東梅田||||ramen2 o
4|asian|10088|10038|餃子のかっちゃん|교자노캇찬|교자|히가시우메다|東梅田|||d|gyozanokacchan nokatchan
4|okonomi|10092|10049|ゆかり 曾根崎本店|유카리|오코노미·철판|히가시우메다|東梅田|11:00-25:00|||yukari yukarichan
4|ramen|10089|10055|らーめん四天王|라멘시텐노|라멘|히가시우메다|東梅田||||ramen
4|meat|10091|10105|情熱ホルモン||야키니쿠|히가시우메다|東梅田|||d|horumon
4|sushi|10087|10126|丸まん寿司||스시|히가시우메다|東梅田||||man
4|meat|10092|10115|牛角|규카쿠|야키니쿠|히가시우메다|東梅田|||d|gyu-kaku gyukaku
4|sushi|10085|10035|寿司と天ぷら おやじ|스시토텐푸라 오야지|스시|히가시우메다|東梅田||||to pura oyaji
2|cafe|6144|10480|KARAKUŞ||카페·간식|난바|難波
2|curry|5938|10448|一真道|잇신 도|음식점|에비스초|恵美須町||||isshin-do
5|ramen|5767|10593|つるまるうどん|츠루마루돈|우동|에비스초|恵美須町|||d|tsurumaru tsurumaruudon
5|ramen|5825|10555|らーめん喜六||라멘|에비스초|恵美須町||||ramen
2|cafe|6143|10576|BLUE BEANS CAFE||카페·간식|난바|難波
2|cafe|6011|10478|めいどりーみん 日本橋オタロード店|메이도리민|카페·간식|난바|難波||||maidreamin meidorimin otarodo
2|ramen|6053|10572|極厚焼豚らーめん||라멘|난바|難波||||ramen
2|ramen|6324|10483|麺ノ國＋ 味噌物語 難波千日前店||면 요리|난바|難波||||kunimaru
2|curry|6156|10501|海老丸本舗|에비마루 혼포|음식점|난바|難波||||ebimaru honpo
2|curry|6013|10604|福島上等カレー|후쿠시마 조토 카레|카레|에비스초|恵美須町|||d|fukushima joto curry kare
2|curry|6397|10586|福来亭|후 라이 테이|음식점|닛폰바시|日本橋||||fu-rai tei
2|curry|6495|10590|萬牛||음식점|닛폰바시|日本橋
2|curry|6246|10489|魂心家||음식점|난바|難波
4|sushi|10041|10046|鮨割烹のの||스시|히가시우메다|東梅田||||sushi kappo’s nono
4|izakaya|9992|10051|ひだまり|히다마리|이자카야|히가시우메다|東梅田||||hidamari
4|curry|9978|10050|勝男||일식·식당|히가시우메다|東梅田|||d|k768792
4|izakaya|9976|10036|居酒屋やんちゃ|이자카야얀차|이자카야|히가시우메다|東梅田||||yancha
4|ramen|9982|10026|なにわ家||면 요리|히가시우메다|東梅田||||naniwa
2|izakaya|7493|11675|すん家|슨치|이자카야|다니마치로쿠초메|谷町六丁目||||sunchi sun
3|curry|7754|11690|とん八||음식점|다니마치로쿠초메|谷町六丁目||||ton
3|curry|7813|11692|バール エノテカ|바루 에노테카|음식점|다니마치로쿠초메|谷町六丁目||||baru enoteka
2|izakaya|6698|11466|匠||이자카야|다니마치큐초메|谷町九丁目|||d
2|ramen|6710|11051|有八らーめん||라멘|닛폰바시|日本橋||||ramen
3|curry|7735|11685|福島上等カレー||카레|다니마치로쿠초메|谷町六丁目|||d|kare
2|ramen|6712|11024|麺や 天啓||면 요리|닛폰바시|日本橋
2|asian|6543|10403|大阪王将|오사카 오쇼|중식|닛폰바시|近鉄日本橋|||d|osaka ohsho
2|okonomi|6519|10322|たこ焼き座||타코야키|난바|難波||||tako ki
2|ramen|6290|10260|麦まる||면 요리|난바|難波||||maru
2|sushi|6325|10213|大起水産|다이키 수산|해산물|난바|難波
2|izakaya|6267|10097|難波のしんちゃん|난바노신찬|이자카야|난바|難波||||noshinchan
2|ramen|6273|10095|天下一品|텐카잇핀|라멘|난바|難波|||d|tenkaippin
2|curry|6311|10079|キャベツ焼 たこ之介||음식점|난바|難波||||kyabetsu tako
2|curry|6226|10076|お食事処おくむら||음식점|난바|難波||||o okumura
2|asian|6248|9977|中華料理大福||중식|난바|難波
2|izakaya|6174|9978|酒楽恒や||이자카야|난바|難波
2|ramen|6173|10010|笑心||면 요리|난바|難波
2|izakaya|6174|10017|まんまや|만마야|이자카야|난바|難波||||manmaya
1|asian|6176|9865|宮||한식|난바|難波
1|sushi|6144|9871|たちばな|타치바나|스시|난바|難波|||d|tachibana
1|curry|6076|9754|お食事処どうも||음식점|다이코쿠초|大国町||||o doumo
1|ramen|6130|9758|つけ鴨うどん||우동|난바|難波|||d|tsuke udon
1|curry|6293|9762|元町食堂||일식·식당|난바|なんば
1|izakaya|6298|9921|とり神||이자카야|난바|難波||||tori
1|curry|6296|9912|福島上等カレー||카레|난바|難波|||d|kare
1|ramen|6300|9949|龍旗神||라멘|난바|難波
1|cafe|6274|9967|Mamerunrun||카페·간식|난바|難波
2|ramen|6282|10050|一風堂|잇푸도|라멘|난바|難波|||d|ippudo
2|ramen|6336|10062|大阪スタ味噌ラーメンわだ|요시노야|라멘|난바|難波||||yoshinoya ramen wada oishii suta ramenwada
2|izakaya|6416|10309|とんぼ|톤보|이자카야|난바|難波||||tonbo
2|izakaya|6411|10335|阿鳥||이자카야|난바|難波
2|ramen|6458|10362|Kyushu Ramen Kio Namba-NGKmae||라멘|난바|難波|11:00-23:30
2|curry|6537|10407|Chuoken||음식점|닛폰바시|近鉄日本橋
2|meat|6542|10408|焼肉ホルモン宝|야키니쿠 호르몬 타카라|야키니쿠|닛폰바시|近鉄日本橋||||horumon
2|curry|6558|10411|信濃そば||음식점|닛폰바시|近鉄日本橋||||soba
2|izakaya|6560|10625|鳥貴族|토리키조쿠|야키토리|닛폰바시|日本橋|||d|torikizoku
2|sushi|6580|10628|ふぐ青柳|후구 아오야나기|해산물|닛폰바시|日本橋||||fugu aoyanagi fugu
2|izakaya|6655|10573|和民|와타미|이자카야|닛폰바시|近鉄日本橋|||d|watami
2|izakaya|6727|10654|わたみん家||이자카야|닛폰바시|日本橋||||watamin
2|sushi|6609|10314|廻る元禄寿司||스시|닛폰바시|近鉄日本橋|||d
4|izakaya|9884|9498|東方見聞録|토호 켄분로쿠|이자카야|니시우메다|西梅田||||toho-kenbun-roku toho kenbunroku
4|sushi|10109|10035|えびすちゃん|에비스찬|해산물|히가시우메다|東梅田||||ebisuchan
4|sushi|9964|10066|磯丸水産 梅田お初天神前店||해산물|히가시우메다|東梅田||||isomaru
4|izakaya|9970|10052|晴屋||이자카야|히가시우메다|東梅田|||d
4|izakaya|9965|10082|藤もと||이자카야|히가시우메다|東梅田||||moto
4|curry|9951|10114|牛次郎||음식점|히가시우메다|東梅田
4|meat|9947|10130|ぼん蔵||야키니쿠|히가시우메다|東梅田||||bon
4|meat|9965|10093|てけてけ|테케테케|야키니쿠|히가시우메다|東梅田||||teketeke
2|curry|6429|10296|しゃぶ亭|샤부테이|음식점|난바|難波|||d|shabutei shabu
2|curry|6290|10319|ポポラマーマ|포포라마마|이탈리안|난바|難波|||d|popo la mama poporamama
2|curry|6430|10411|あじと|아지토|음식점|난바|難波|||d|ajito
2|curry|6462|10393|洋食屋カトリーナ|카트리나|양식|난바|難波||||katrina katorina
2|izakaya|6528|10403|full chicken||이자카야|닛폰바시|近鉄日本橋
2|curry|6610|10431|鳥よし本店||음식점|닛폰바시|近鉄日本橋||||yoshi
2|curry|6618|10433|大政||음식점|닛폰바시|近鉄日本橋
2|meat|6660|10429|焼肉櫻||야키니쿠|닛폰바시|近鉄日本橋
2|curry|6674|10431|焼とん||음식점|닛폰바시|近鉄日本橋||||ton
2|meat|6680|10441|昭和ホルモン||야키니쿠|닛폰바시|近鉄日本橋||||horumon
1|izakaya|6746|10417|えびす屋|에비스야|이자카야|닛폰바시|近鉄日本橋||||ebisu
1|cafe|6762|10415|丸福||카페·간식|닛폰바시|近鉄日本橋
1|meat|6770|10437|炭火焼肉肉八||야키니쿠|닛폰바시|近鉄日本橋
1|sushi|6790|10463|ふぐくじら|후구쿠지라|해산물|닛폰바시|近鉄日本橋||||fugukujira
2|curry|6790|10489|味宝楼||음식점|닛폰바시|近鉄日本橋
2|cafe|6792|10596|PELTO||카페·간식|닛폰바시|日本橋
2|curry|6752|10631|しんぱち食堂|신파치식당|일식·식당|닛폰바시|日本橋|||d|shinpachi
2|curry|6134|10211|うおまん|우오만|음식점|난바|難波||||uoman
2|curry|6366|10522|縁||음식점|난바|難波|||d
2|curry|6377|10521|おり|오리|음식점|난바|難波||||ori
2|izakaya|6405|10527|lara||이자카야|닛폰바시|日本橋
2|curry|6441|10555|ピンツォクワルト|핀츠오쿠와루토|음식점|닛폰바시|日本橋||||pintsokuwaruto
2|izakaya|6611|10544|なかよし|나카요시|이자카야|닛폰바시|近鉄日本橋|||d|nakayoshi
2|curry|6608|10527|caffurio||이탈리안|닛폰바시|近鉄日本橋
2|curry|6664|10550|壺心||음식점|닛폰바시|近鉄日本橋
4|okonomi|9676|9102|蛸亭||타코야키|후쿠시마|福島
4|curry|9765|9208|得正||음식점|니시우메다|西梅田|11:00-16:00||d
4|izakaya|9919|9531|荒磯水産||이자카야|니시우메다|西梅田
2|izakaya|6495|10321|八銭|핫센|이자카야|난바|難波|||d|hassen
2|izakaya|6627|10342|北の家族||이자카야|닛폰바시|近鉄日本橋
1|curry|6637|10291|ザめしや24 千日前店|자메시야24|일식·식당|난바|なんば||||the meshiya 24 zameshiya24
2|meat|6629|10486|焼肉五苑||야키니쿠|닛폰바시|近鉄日本橋
2|izakaya|6653|10382|ジャンボ釣船 つり吉||이자카야|닛폰바시|近鉄日本橋|||d|janbo tsuri
1|sushi|6631|10231|回転すし日本一||스시|난바|なんば||||sushi
1|izakaya|6630|10219|赤垣屋||이자카야|난바|なんば
1|ramen|6629|10153|どうとんぼり神座 戎橋店|도톤보리카무쿠라|라멘|난바|なんば||||doutonbori
1|curry|6545|10226|治兵衛||음식점|난바|なんば
1|meat|6589|10224|焼肉一丁||야키니쿠|난바|なんば|||d
1|curry|6600|10223|岩崎塾||음식점|난바|なんば
1|curry|6606|10222|三間堂||일식·식당|난바|なんば
1|ramen|6645|10179|金龍ラーメン 戎橋筋店|킨류라멘|라멘|난바|なんば||||ramen
4|ramen|10554|10336|麺屋 國丸||면 요리|나카자키초|中崎町
4|curry|10481|10241|六角鶏||일식·식당|우메다|大阪梅田
4|meat|10430|10243|炭火焼肉かんて|스미비야키니쿠칸테|야키니쿠|우메다|大阪梅田||||kante
4|izakaya|10427|10245|薩摩八郎|사츠마 하치로우|이자카야|우메다|大阪梅田||||satsuma hachirou
4|izakaya|10427|10261|だいぶつごろごろ|다이부츠고로고로|이자카야|우메다|大阪梅田||||daibutsugorogoro
4|curry|10393|10249|とり友||음식점|우메다|大阪梅田||||tori
4|izakaya|10389|10263|じゅうろく堂||이자카야|우메다|大阪梅田||||juuroku
4|sushi|10370|10249|かどや|카도야|해산물|우메다|大阪梅田||||kadoya
4|asian|10326|10270|ケジョン82|케존82|한식|히가시우메다|東梅田||||kejon82
4|izakaya|10316|10279|Cassiwa||이자카야|히가시우메다|東梅田
4|izakaya|10301|10260|えこ贔屓|에코히이키|이자카야|히가시우메다|東梅田||||ekohiiki eko
4|curry|10296|10277|弁天別館|Bemten 벳칸|음식점|히가시우메다|東梅田||||benten annex bemten bekkan
4|curry|10285|10281|にぎりののぶちゃん|니기리노노부찬|음식점|히가시우메다|東梅田||||nigirinonobuchan
4|asian|10281|10244|餃子の王将 阪急東通り店|교자노 오쇼|교자|히가시우메다|東梅田|11:00-22:30|||gyoza no ohsho ohsho
4|curry|10279|10238|中村屋||음식점|히가시우메다|東梅田
4|curry|10267|10242|弁天本店||음식점|히가시우메다|東梅田
4|izakaya|10283|10231|なごみ家||이자카야|히가시우메다|東梅田||||nagomi
4|sushi|10261|10212|市場すし|시장스시|스시|히가시우메다|東梅田||||sushi
4|meat|10287|10208|焼肉でっせ|야키니쿠뎃세|야키니쿠|히가시우메다|東梅田||||desse
4|ramen|10301|10204|まんねん|만넨|면 요리|히가시우메다|東梅田||||mannen
4|izakaya|10298|10208|鳥貴族|토리키조쿠|야키토리|히가시우메다|東梅田|||d|torikizoku
4|curry|10358|10141|横綱 堂山店||음식점|우메다|大阪梅田
4|curry|10429|10233|もんじゃ焼き 西屋||음식점|우메다|大阪梅田||||monja ki
4|curry|10448|10260|お魚くわえたどら猫||음식점|우메다|大阪梅田||||o kuwaetadora
4|cafe|10700|10251|マリンカ|마린카|카페·간식|나카자키초|中崎町||||marinka
4|asian|10725|10257|龍華楼||중식|나카자키초|中崎町
4|cafe|10822|10097|santa cafe||카페·간식|우메다|大阪梅田
3|curry|9530|10725|井上||음식점|나니와바시|なにわ橋
4|curry|9871|10593|梅が枝食堂||일식·식당|미나미모리마치|南森町
4|cafe|10001|10636|欅||카페·간식|미나미모리마치|南森町
4|curry|10100|10568|CielBleu||음식점|히가시우메다|東梅田
4|curry|10239|11051|てぃーあんだ|티안다|음식점|오기마치|扇町||||tianda
1|curry|6654|10108|おざわ|오자와|음식점|난바|なんば||||ozawa
1|cafe|6656|10098|ケニアの王様||카페·간식|난바|なんば||||keniano
1|izakaya|6686|10083|若葉||이자카야|난바|なんば
1|curry|6687|10115|ひゃくばん|햐쿠반|음식점|난바|なんば||||hyakuban
1|curry|6686|10148|コッテジ|콧테지|음식점|난바|なんば||||kotteji
1|asian|6751|10114|餃子の王将 戎橋店|교자노 오쇼|교자|난바|なんば||||gyoza no ohsho
1|cafe|6761|10143|シナモロールカフェ|시나모로루카페|카페·간식|난바|なんば||||shinamororukafe
1|izakaya|6794|10088|甘太郎|아마타로|이자카야|난바|なんば|||d|amataro
1|izakaya|6777|10098|saki||이자카야|난바|なんば
1|izakaya|6770|10091|さかい|사카이|이자카야|난바|なんば||||sakai
1|curry|6792|10070|ぼてじゅう|보테주우|음식점|난바|なんば|||d|botejuu
1|curry|6794|10156|友の||일식·식당|난바|なんば
1|ramen|6775|10176|かすうどん|카스돈|우동|난바|なんば||||kasuudon
1|curry|6771|10183|フェローズ|페로즈|음식점|난바|なんば||||ferozu
1|curry|6775|10200|ひろの一本釣り||음식점|난바|なんば||||hirono ri
1|curry|6793|10214|新世界いっとく|신세카이잇토쿠|음식점|난바|なんば|||d|ittoku
1|izakaya|6780|10216|だるま|다루마|이자카야|난바|なんば||||daruma
1|curry|6779|10240|夫婦善哉|메오토젠자이|음식점|난바|なんば|10:00-22:00|||meoto zenzai sato res
1|ramen|6784|10309|無限ラーメン||라멘|닛폰바시|近鉄日本橋||||ramen
1|curry|6778|10324|市場ずし|시장즈시|음식점|닛폰바시|近鉄日本橋|||d|zushi
1|curry|6772|10347|パステリア バンブ|파스테리아 반부|이탈리안|닛폰바시|近鉄日本橋||||pasuteria banbu
2|izakaya|6729|10449|あじどの|아지도노|이자카야|닛폰바시|近鉄日本橋||||ajidono
4|curry|9799|9870|たらふく|타라후쿠|음식점|기타신치|北新地|||d|tarafuku
4|curry|9788|9826|AMANTE||음식점|기타신치|北新地
4|curry|9759|9788|ぬのや|누노야|음식점|기타신치|北新地||||nunoya
4|sushi|9736|9785|音羽別館||스시|기타신치|北新地
4|sushi|9760|9763|おらんく家||스시|기타신치|北新地||||oranku
4|curry|9773|9707|こてっぱん|코텟판|음식점|기타신치|北新地||||koteppan
4|curry|9761|9675|逢坂||음식점|기타신치|北新地
4|curry|9768|9644|木曽路|키소지|일식·식당|기타신치|北新地||||kisoji
4|curry|9784|9658|割烹松本||음식점|기타신치|北新地
4|meat|9789|9679|焼肉鶴兆||야키니쿠|기타신치|北新地
1|curry|6523|9907|山賊||음식점|난바|なんば
1|ramen|6532|9902|丸一屋||면 요리|난바|なんば
1|asian|6521|9892|ぴたり|피타리|교자|난바|なんば||||pitari
1|izakaya|6532|9876|昭和ロマンス酒場||이자카야|난바|なんば||||romance sakaba romansu
1|curry|6531|9862|とり一番本舗||음식점|난바|なんば||||tori
1|izakaya|6534|9839|八剣伝|핫켄덴|이자카야|난바|なんば|||d|hakkenden
1|izakaya|6614|9851|手羽だるま||이자카야|난바|なんば||||daruma
1|curry|6619|9895|楽楽座||음식점|난바|なんば
1|curry|6623|9893|たかせ|타카세|음식점|난바|なんば||||takase
1|curry|6620|9911|たまき|타마키|음식점|난바|なんば||||tamaki
1|curry|6607|9930|ニ楽||음식점|난바|なんば
1|asian|6634|9952|中央軒||중식|난바|なんば|||d
1|curry|6627|9935|えんや|엔야|음식점|난바|なんば||||enya
1|izakaya|6623|9950|一富士||이자카야|난바|なんば
1|izakaya|6611|9958|はし清||이자카야|난바|なんば||||hashi
1|izakaya|6622|9965|大丸屋||이자카야|난바|なんば
1|curry|6612|9964|kyonkyon||음식점|난바|なんば
1|curry|6623|9970|七福||음식점|난바|なんば
1|ramen|6623|9974|つけ麺球児||라멘|난바|なんば||||tsuke
1|curry|6626|9982|ささき|사사키|음식점|난바|なんば||||sasaki
1|curry|6622|10103|串皇||음식점|난바|なんば
1|curry|6643|10162|まこ家||음식점|난바|なんば||||mako
1|izakaya|6626|10186|DON||이자카야|난바|なんば
1|sushi|6627|10181|市場ずし|시장즈시|스시|난바|なんば|||d|zushi
1|curry|6645|10204|南一園||음식점|난바|なんば
1|izakaya|6654|10202|赤から||이자카야|난바|なんば||||kara
1|curry|6679|10200|イタリアントマト|이타리안토마토|이탈리안|난바|なんば||||itariantomato
4|curry|10246|9895|シャンデリアテーブル|샨데리아테부루|음식점|우메다|梅田||||shanderiateburu
0|cafe|8246|10094|Hard Rock Cafe||카페·간식|혼마치|本町
0|curry|8023|10354|digmeout ART&DINER||양식|사카이스지혼마치|堺筋本町
2|curry|6530|10535|利八|리하치|일식·식당|닛폰바시|日本橋|||d|rihachi
2|meat|6537|10460|新鮮ホルモン こいろり|코이로리|야키니쿠|닛폰바시|近鉄日本橋||||koirori horumon koirori
2|curry|6543|10429|天秤棒|텐빈보|음식점|닛폰바시|近鉄日本橋||||tenbinbo
2|asian|6540|10441|純ちゃん家の手作り餃子|준찬치노 테즈쿠리 교자|교자|닛폰바시|近鉄日本橋||||junchanchino tezukuri gyoza chan no ri
2|izakaya|6524|10439|蟻|아리|이자카야|닛폰바시|近鉄日本橋||||ari
2|cafe|6518|10442|マイウェイ|마이웨이|카페·간식|닛폰바시|近鉄日本橋||||my way maiwei
2|izakaya|6502|10452|笑和|쇼와|이자카야|닛폰바시|近鉄日本橋||||showa
2|izakaya|6483|10452|楽がき|라쿠가키|이자카야|닛폰바시|近鉄日本橋||||rakugaki gaki
2|ramen|6436|10377|三佳屋||면 요리|난바|難波
2|curry|6390|10323|MARIO|카레우동|음식점|난바|難波
2|curry|6427|10351|いわま|이와마|음식점|난바|難波||||iwama
2|asian|6415|10300|梁亜楼||아시안|난바|難波
2|curry|6343|10327|海援隊沖縄 肝どん 難波店|카이엔타이 오키나와 치무돈|일식·식당|난바|難波||||kaientai okinawa chimudon don
2|curry|6348|10336|くしよし本舗|쿠시요시 Hompo|음식점|난바|難波||||kushiyoshi hompo kushiyoshi
2|curry|6345|10474|アーリオオージオ|아리오오지오|카레|난바|難波||||medicinal curry, aglio olio arioojio
2|asian|6337|10483|けむり屋|케무리야|중식|난바|難波|||d|kemuriya kemuri
2|cafe|6278|10703|バビロン|바비론|카페·간식|닛폰바시|日本橋||||babiron
2|curry|6318|10673|サロックながた|사롯쿠나가타|음식점|닛폰바시|日本橋||||sarokkunagata
2|ramen|6341|10683|極厚焼豚らーめん 天翔||라멘|닛폰바시|日本橋||||ramen
2|curry|6373|10686|浪速屋||음식점|닛폰바시|日本橋
2|curry|6383|10702|ニューダルニー|뉴다루니|카레|닛폰바시|日本橋||||nyudaruni
2|cafe|6399|10703|サンバード|산바도|카페·간식|닛폰바시|日本橋||||sanbado
2|curry|6404|10690|黒門豚美人||음식점|닛폰바시|日本橋
2|curry|6427|10688|さくら|사쿠라|음식점|닛폰바시|日本橋||||sakura
2|sushi|6431|10688|やまと屋|야마토야|스시|닛폰바시|日本橋|||d|yamato
2|meat|6479|10717|焼肉神戸屋|야키니쿠고베야|야키니쿠|닛폰바시|日本橋
2|ramen|6455|10687|煮干しらーめん玉五郎||라멘|닛폰바시|日本橋|||d|shiramen
2|cafe|6467|10690|カサブランカ|카사부란카|카페·간식|닛폰바시|日本橋||||kasaburanka
2|curry|6486|10709|黒門さぬき市場|구로몬사누키시장|음식점|닛폰바시|日本橋||||sanuki
2|curry|6495|10710|吉村||음식점|닛폰바시|日本橋
2|sushi|6551|10688|浜藤||해산물|닛폰바시|日本橋
2|sushi|6579|10693|玄品ふぐ||해산물|닛폰바시|日本橋|12:00-22:30||d|fugu
2|cafe|6617|10749|IBUKI||카페·간식|닛폰바시|日本橋
2|sushi|6616|10742|黒門寿司|구로몬 시장|스시|닛폰바시|日本橋
1|izakaya|6507|9967|鳥貴族|토리키조쿠|야키토리|난바|なんば|||d|torikizoku
1|curry|6545|9941|吉鳥||음식점|난바|なんば
1|curry|6628|10123|わなか|와나카|일식·식당|난바|なんば|||d|takoyaki doraku wanaka namba wanaka
1|izakaya|6688|10170|のりを|노리오|이자카야|난바|なんば|||d|norio
1|izakaya|6684|10181|土間土間|도마도마|이자카야|난바|なんば|||d|doma-doma domadoma
4|curry|9848|9436|寺尾 大阪店||음식점|니시우메다|西梅田|11:30-23:00
4|izakaya|9839|9353|甘太郎|아마타로|이자카야|니시우메다|西梅田|||d|amataro amatarou
4|curry|9764|9202|和牛の郷||음식점|니시우메다|西梅田
2|cafe|6107|10027|ホークス|호쿠스|카페·간식|난바|難波||||hokusu
1|curry|6751|10107|晴屋||음식점|난바|なんば|||d
1|curry|6804|10175|割烹かわせ||음식점|난바|なんば||||kawase
1|izakaya|6808|10196|牧水||이자카야|난바|なんば
1|curry|6823|10211|たこ八||음식점|난바|なんば|||d|tako
1|curry|6808|10207|割烹錦水||음식점|난바|なんば
1|curry|6809|10219|横綱||음식점|난바|なんば|||d
1|izakaya|6830|10221|たこ政||이자카야|난바|なんば||||tako
1|izakaya|6839|10216|蒼の風||이자카야|난바|なんば
1|curry|6861|10212|薩摩っ子||음식점|난바|なんば
1|curry|6882|10217|コナモン ミュージアム|코나몬 뮤지아무|음식점|난바|なんば||||dotombori konamon museum konamon myujiamu
1|curry|6885|10226|づぼらや|즈보라야|음식점|난바|なんば||||kibouken ramen zuboraya
1|curry|6862|10263|十八番||음식점|난바|なんば
1|curry|6879|10263|たよし|타요시|음식점|난바|なんば|||d|tayoshi
1|meat|6878|10269|焼肉いろりや|야키니쿠이로리야|야키니쿠|난바|なんば||||iroriya
1|sushi|6883|10255|廻る元禄寿司||스시|난바|なんば|||d|廻る元禄寿司 genroku sushi
1|curry|6880|10298|くれおーる|쿠레오루|일식·식당|닛폰바시|近鉄日本橋||||creo-ru takoyaki kureoru
1|sushi|6878|10315|かに道楽|카니 도라쿠|해산물|닛폰바시|近鉄日本橋|||d|kani douraku kani doraku kanidouraku kani
1|curry|6861|10307|四天王|시텐노|음식점|닛폰바시|近鉄日本橋
1|ramen|6856|10321|金久右衛門|킨구에몬 라면|라멘|닛폰바시|近鉄日本橋||||kingemon dotombori
1|curry|6853|10305|ぎふや|기후야|음식점|닛폰바시|近鉄日本橋|||d|gifuya
1|izakaya|6851|10321|たよし|타요시|이자카야|닛폰바시|近鉄日本橋|||d|tayoshi
1|curry|6834|10324|きりん寺 千日前店|아부라 소바 키린지 센니치마에|음식점|닛폰바시|近鉄日本橋||||abura soba kirinji sennichimae kirin
1|curry|6840|10322|たこ昌||음식점|닛폰바시|近鉄日本橋||||tako
1|curry|6826|10308|就章魚燒整隻的!!500日||음식점|닛폰바시|近鉄日本橋
1|curry|6795|10307|花丸軒|하나마루켄|음식점|닛폰바시|近鉄日本橋
1|meat|6789|10331|大阪ステーキ|오사카스테키|스테이크|닛폰바시|近鉄日本橋||||suteki
1|curry|6803|10349|水魚の喜||음식점|닛폰바시|近鉄日本橋
1|curry|6788|10338|八苑||음식점|닛폰바시|近鉄日本橋
1|curry|6804|10363|花心||음식점|닛폰바시|近鉄日本橋
1|curry|6806|10372|食道園||음식점|닛폰바시|近鉄日本橋|||d
1|curry|6803|10381|Rucola||음식점|닛폰바시|近鉄日本橋
2|curry|6733|10546|常の山||음식점|닛폰바시|近鉄日本橋
4|cafe|10679|9941|WIRED CAFE||카페·간식|우메다|大阪梅田
4|curry|10674|9920|田舎そば|이나카소바|음식점|우메다|大阪梅田||||inakasoba soba
4|meat|10670|9902|旅籠|하타고|야키니쿠|우메다|大阪梅田|17:00-23:15|||hatago rikimaru group
4|cafe|10780|9993|UMEDA BOX CAFE＆SPACE||카페·간식|우메다|大阪梅田
4|curry|10773|9938|Doors||음식점|우메다|大阪梅田
4|curry|10761|9868|炉端長屋一一|이치이치|음식점|우메다|大阪梅田||||ichiichi
4|curry|10762|9853|ヤマハチ商店|야마하치 쇼텐|음식점|우메다|大阪梅田||||yamahachi shoten yamahachi
4|curry|10760|9847|口八丁|쿠치핫초|음식점|우메다|大阪梅田||||kuchihatcho
4|curry|10875|10490|より道||음식점|나카자키초|中崎町||||yori
4|curry|10241|10009|Buzz||음식점|히가시우메다|東梅田
4|ramen|10242|10025|うどん しのぶ庵 梅田店|우동 시노부안 우메다|우동|히가시우메다|東梅田||||udon shinobuan umeda udon shinobu
4|curry|10250|10068|カンパーニュ|칸파뉴|음식점|히가시우메다|東梅田||||kanpanyu
4|izakaya|10237|10077|アレグレ|아레구레|이자카야|히가시우메다|東梅田|11:30-23:30|||aregle aregure
4|izakaya|10238|10065|赤とんぼ|아카톤보|이자카야|히가시우메다|東梅田||||akatonbo tonbo
4|okonomi|10225|10045|ゆかり 富国ビル店|유카리|오코노미·철판|히가시우메다|東梅田||||yukari yukarichan yukari biru
4|okonomi|10253|10088|美舟|미후네|오코노미·철판|히가시우메다|東梅田||||mifune
4|curry|10266|10099|珍竹林||일식·식당|히가시우메다|東梅田|||d
4|meat|10254|10113|牛角 梅田阪急東通り店|규카쿠|야키니쿠|히가시우메다|東梅田||||gyu-kaku gyukaku
4|curry|10278|10144|BeeRUSH||음식점|히가시우메다|東梅田
4|meat|10279|10126|焼肉一丁||야키니쿠|히가시우메다|東梅田|||d
4|ramen|10295|10157|白寿 梅田店|하쿠주|라멘|히가시우메다|東梅田||||hakuju
4|curry|10311|10139|横綱ガーデン||음식점|히가시우메다|東梅田||||gaden
4|izakaya|10332|10149|口福ノ美味イ鶏|코후쿠노마이토리|이자카야|히가시우메다|東梅田||||koufukunoumaitori
4|izakaya|10342|10145|八銭||이자카야|히가시우메다|東梅田|||d
2|izakaya|6539|10267|風雅||이자카야|난바|難波
2|okonomi|6548|10305|ゆかり 千日前店|유카리|오코노미·철판|난바|難波||||yukari
1|curry|6738|10202|中納言||음식점|난바|なんば
1|cafe|6740|10224|Alcyon||카페·간식|난바|なんば
1|curry|6753|10210|串の坊||음식점|난바|なんば
1|ramen|6760|10237|ふじい|후지이|면 요리|난바|なんば||||fujii
1|curry|6773|10218|銀◯||일식·식당|난바|なんば
1|curry|6782|10247|割烹浅草||음식점|난바|なんば
1|izakaya|6826|10215|酔焼家||이자카야|난바|なんば
1|curry|6814|10239|えび家||음식점|난바|なんば||||ebi
1|meat|6812|10255|松坂牛焼肉|Matsuzakagyu, 야키니쿠 M, 혼젠지 요코초|야키니쿠|난바|なんば||||matsuzakagyu, yakiniku m, honzenji yokocho
1|curry|6812|10261|然ちゃん||음식점|난바|なんば||||chan
1|curry|6812|10270|銀家||음식점|난바|なんば
1|okonomi|6823|10269|お好み焼三平||오코노미·철판|난바|なんば
1|curry|6812|10278|コスコス|코스코스|음식점|난바|なんば||||kosukosu
1|curry|6822|10282|吟音||음식점|닛폰바시|近鉄日本橋
1|curry|6813|10292|水かけ茶屋||음식점|닛폰바시|近鉄日本橋||||kake
1|curry|6812|10298|ほてい|호테이|음식점|닛폰바시|近鉄日本橋||||hotei
1|curry|6823|10296|二和鳥||음식점|닛폰바시|近鉄日本橋
1|curry|6806|10301|美加佐||음식점|닛폰바시|近鉄日本橋
1|curry|6888|10319|たこ将軍||음식점|닛폰바시|近鉄日本橋|||d|tako
1|curry|6923|10320|あっちち本舗||음식점|닛폰바시|近鉄日本橋|||d|atchichi
1|curry|6885|10337|ぼんくら家||음식점|닛폰바시|近鉄日本橋|11:00-23:55|||bonkura
1|curry|6888|10352|みつる|미츠루|음식점|닛폰바시|近鉄日本橋||||mitsuru
1|curry|6883|10359|一休||음식점|닛폰바시|近鉄日本橋
1|curry|6883|10367|昌慶苑||음식점|닛폰바시|近鉄日本橋
1|curry|6883|10376|わらい|와라이|음식점|닛폰바시|近鉄日本橋|||d|warai
1|ramen|6886|10436|金龍ラーメン|킨류라멘|라멘|닛폰바시|近鉄日本橋|||d|kinryu ramen ramen
1|curry|6883|10466|けー坊||음식점|닛폰바시|近鉄日本橋
1|curry|6862|10507|カレーハウス T&A|카레하우스 T&A|카레|닛폰바시|近鉄日本橋||||karehausu t a
1|curry|6886|10514|奴茶屋||음식점|닛폰바시|近鉄日本橋|||d
1|sushi|6886|10508|すし翔||스시|닛폰바시|近鉄日本橋||||sushi
1|meat|6863|10514|焼肉福家||야키니쿠|닛폰바시|近鉄日本橋
1|ramen|6884|10535|刀削麺||면 요리|닛폰바시|日本橋
1|curry|6884|10542|年年歳歳||음식점|닛폰바시|日本橋
2|cafe|6866|10630|TONI ONE||카페·간식|닛폰바시|日本橋
2|asian|6732|10579|香港楼||중식|닛폰바시|近鉄日本橋
2|curry|6809|10631|ふく伝||음식점|닛폰바시|日本橋||||fuku
2|curry|6673|10691|日本橋食堂|닛폰바시식당|일식·식당|닛폰바시|日本橋
2|meat|6721|10731|情熱ホルモン||야키니쿠|닛폰바시|日本橋|||d|horumon
2|okonomi|6723|10820|たこ焼きえびす|타코야키에비스|타코야키|닛폰바시|日本橋||||takoyaki ebisu tako kiebisu
2|curry|6732|10798|いずみカリー|이즈미카리|카레|닛폰바시|日本橋||||izumikari
2|izakaya|6730|10769|新世界いっとく|신세카이잇토쿠|이자카야|닛폰바시|日本橋|||d|ittoku
2|izakaya|6761|10751|森商店||이자카야|닛폰바시|日本橋
2|curry|6767|10697|古里庵||음식점|닛폰바시|日本橋
1|curry|6807|10070|ぷちローザ|푸치로자|프렌치|난바|なんば||||puchiroza
1|izakaya|6807|10088|贔屓屋|히이키야|이자카야|난바|なんば|||d|hiikiya
1|cafe|6806|10096|ajinoya||카페·간식|난바|なんば
1|curry|6807|10113|月光仮面||음식점|난바|なんば
1|curry|6862|10112|鶴橋風月|츠루하시 후게츠|음식점|난바|なんば|||d|tsuruhashi fugetsu ideaosaka
1|meat|6881|10070|情熱 ホルモン||야키니쿠|난바|なんば|||d|horumon
1|ramen|6859|10068|はり重うどん||우동|난바|なんば||||harijyu hari udon
1|izakaya|6926|10102|えこひいき|에코히이키|이자카야|난바|なんば|||d|ekohiiki
1|cafe|6975|10142|心斎橋ミツヤ|신사이바시미츠야|카페·간식|난바|なんば|||d|mitsuya
1|izakaya|7042|10159|とり焼き処誠平鳥||이자카야|난바|なんば||||tori ki
1|curry|7048|10094|燒肉一丁||음식점|난바|なんば|17:00-23:00
1|ramen|7044|10104|わら屋|와라야|면 요리|난바|なんば||||wara
1|curry|7044|10100|えびす|에비스|음식점|난바|なんば|||d|ebisu
1|ramen|7029|10082|ラーメンまこと屋|라멘마코토야|라멘|난바|なんば||||ramenmakoto
1|meat|7030|10065|本陣||야키니쿠|난바|なんば
1|cafe|7030|10086|珈琲カミン|커피카민|카페·간식|난바|なんば||||kamin
1|meat|7103|10159|大山||스테이크|신사이바시|心斎橋
0|curry|7131|10110|パスタリアーノ|파스타리아노|음식점|신사이바시|心斎橋||||pasutariano
0|asian|7180|10106|紅虎軒||중식|신사이바시|心斎橋
0|curry|7201|10092|Pranzo||음식점|신사이바시|心斎橋
0|izakaya|7206|10144|串カツだるま|쿠시카츠다루마|쿠시카츠|신사이바시|心斎橋||||katsudaruma
0|curry|7202|10198|ずんどう屋|즌도야|음식점|신사이바시|心斎橋||||zundou
0|cafe|7181|10203|英国屋||카페·간식|신사이바시|心斎橋
0|curry|7210|10118|colors||음식점|신사이바시|心斎橋
0|ramen|7477|10119|神座|카무쿠라|면 요리|신사이바시|心斎橋|||d|kamukura
0|asian|7539|10131|中華九||중식|신사이바시|心斎橋
0|izakaya|7565|10127|和民|와타미|이자카야|신사이바시|心斎橋|||d|watami
0|izakaya|7571|10126|天狗|텐구|이자카야|신사이바시|心斎橋||||tengu
0|curry|7575|10156|和楽||음식점|신사이바시|心斎橋|||d
0|curry|7648|10124|ポポラマーマ|포포라마마|음식점|신사이바시|心斎橋|||d|poporamama
0|meat|7667|10128|とんかつがんこ|돈카츠간코|돈카츠|신사이바시|心斎橋||||tonkatsuganko
0|sushi|7660|10132|元禄寿司 心斎橋店|겐로쿠 스시|스시|신사이바시|心斎橋||||genrokuzushi
0|ramen|7766|10134|つけ麺 つじ田||라멘|신사이바시|心斎橋||||tsuke tsuji
0|curry|7766|10156|そばよし|소바요시|음식점|신사이바시|心斎橋|||d|sobayoshi
0|ramen|7801|10127|ラーメン宝製麺||라멘|신사이바시|心斎橋||||ramen
0|curry|7804|10121|せんば食堂|센바식당|일식·식당|신사이바시|心斎橋||||senba
0|izakaya|7800|10139|居酒屋豆助||이자카야|신사이바시|心斎橋
0|curry|7836|10135|La Pausa||음식점|신사이바시|心斎橋
0|curry|7862|10119|梅の花||음식점|신사이바시|心斎橋
0|cafe|7910|10133|GENMAI Cafe||카페·간식|혼마치|本町
0|curry|8058|10160|鉄なべ||음식점|혼마치|本町||||nabe
1|izakaya|6739|10238|できる屋|데키루야|이자카야|난바|なんば||||dekiru
1|curry|6755|10325|ゆかり|유카리|음식점|닛폰바시|近鉄日本橋|||d|yukari
1|curry|6935|10319|びん蛸||음식점|닛폰바시|近鉄日本橋||||bin
1|curry|6932|10345|明陽軒||음식점|닛폰바시|近鉄日本橋
1|curry|6962|10400|すたんど割烹にほん||음식점|닛폰바시|近鉄日本橋||||sutando nihon
1|curry|6951|10414|しゃぶ舞||음식점|닛폰바시|近鉄日本橋||||shabu
1|sushi|6932|10460|車鮨||스시|닛폰바시|近鉄日本橋
1|curry|6933|10498|いそふく|이소후쿠|음식점|닛폰바시|近鉄日本橋||||isofuku
1|curry|6951|10534|まんぷく市場|만푸쿠시장|음식점|닛폰바시|日本橋||||manpuku
1|ramen|6926|10516|四川牛肉麺||면 요리|닛폰바시|日本橋
1|curry|6949|10544|えびす|에비스|음식점|닛폰바시|日本橋|||d|ebisu
2|curry|6927|10596|つるとんたん|츠루톤탄|음식점|닛폰바시|日本橋|11:00-32:00||d|tsurutontan
1|curry|6967|10594|東京チカラめし|토쿄 치카라메시|음식점|닛폰바시|日本橋|||d|tokyo chikarameshi chikarameshi
1|curry|6980|10600|きぶんや|키분야|음식점|닛폰바시|日本橋||||kibunya
1|curry|7225|10644|山内農場||음식점|나가호리바시|長堀橋
1|curry|7295|10611|船場カリー||카레|나가호리바시|長堀橋|||d|kari
1|sushi|7041|10240|夜あけ寿司||스시|난바|なんば||||daiki planning ake
1|curry|7042|10305|jyujyu||음식점|닛폰바시|近鉄日本橋
1|curry|7039|10322|からから|카라카라|음식점|닛폰바시|近鉄日本橋||||karakara
1|sushi|7024|10438|さかえすし|사카에스시|스시|닛폰바시|近鉄日本橋||||sakaesushi
1|curry|7037|10448|カルビ家||음식점|닛폰바시|近鉄日本橋||||karubi
1|curry|7021|10474|炭火家神楽||음식점|닛폰바시|日本橋
1|sushi|7037|10531|すしはな|스시하나|스시|닛폰바시|日本橋||||sushihana
1|curry|7019|10555|龍鳳||음식점|닛폰바시|日本橋
1|curry|7034|10583|長黎徳||음식점|닛폰바시|日本橋
1|curry|6962|10589|一雅|야키니쿠 이치마사|음식점|닛폰바시|日本橋||||yakiniku ichimasa
1|curry|6790|10412|MADEYA||이탈리안|닛폰바시|近鉄日本橋
4|curry|9442|10565|志津可||음식점|나니와바시|なにわ橋
1|ramen|6797|10176|ラー麺ずんどう屋 難波えびす橋店||면 요리|난바|なんば||||ra zundou ebisu
1|meat|6777|10207|松阪牛焼肉M||야키니쿠|난바|なんば
2|curry|6838|10531|道頓堀つぼみ|도톤보리츠보미|음식점|닛폰바시|近鉄日本橋||||tsubomi
2|izakaya|6794|10527|鉄くん|테츠 쿤|이자카야|닛폰바시|近鉄日本橋||||tetsu-kun kun
0|ramen|7664|10115|一風堂|잇푸도|라멘|신사이바시|心斎橋|11:00-25:00||d|ippudo
0|asian|7478|10096|アリーズキッチン|아리즈킷친|아시안|신사이바시|心斎橋||||ali's kitchen arizukitchin
0|curry|7482|10099|イルキャンティ|이루캰티|음식점|신사이바시|心斎橋||||irukyanti
1|izakaya|7030|10172|いこや|이코야|이자카야|난바|なんば||||ikoya
1|curry|7029|10207|しゃぶKAZZ|샤부KAZZ|음식점|난바|なんば||||shabukazz
1|curry|7048|10176|牛吾||음식점|난바|なんば
1|curry|7054|10223|串処最上||음식점|난바|なんば||||mogami shinsaibashi
1|sushi|7080|10243|神代||스시|신사이바시|心斎橋||||kamiyo
1|curry|7094|10267|田門|야키니쿠 롯코|음식점|신사이바시|心斎橋||||yakiniku rokko
1|curry|7120|10260|たこ丸||음식점|신사이바시|心斎橋||||tako
1|cafe|7118|10321|沙羅||카페·간식|신사이바시|心斎橋
1|curry|7136|10425|吉しや||음식점|나가호리바시|長堀橋||||shiya
1|izakaya|7184|10461|さかえ|사카에|이자카야|나가호리바시|長堀橋|||d|sakae
1|curry|7204|10502|デジカルビ|데지카루비|음식점|나가호리바시|長堀橋||||dejikarubi
1|curry|7183|10552|NAGAO||음식점|나가호리바시|長堀橋
1|meat|7183|10587|焼肉マル|마루 와규|야키니쿠|나가호리바시|長堀橋||||yakiniku maru maru
1|cafe|7201|10651|珈人||카페·간식|나가호리바시|長堀橋
1|curry|7266|10523|利八||음식점|나가호리바시|長堀橋|||d
1|curry|7280|10537|ひょうたん|효탄|음식점|나가호리바시|長堀橋||||hyoutan
1|curry|7324|10544|かむろ|카무로|음식점|나가호리바시|長堀橋||||kamuro
0|curry|7360|10540|ベジテジヤ|베지테지야|음식점|나가호리바시|長堀橋||||bejitejiya
1|izakaya|7360|10588|七ふく神||이자카야|나가호리바시|長堀橋||||fuku
4|cafe|10939|9900|mus||카페·간식|나카쓰|中津
4|ramen|10949|9873|源龍ラーメン|겐류 라멘|라멘|나카쓰|中津||||genryu ramen ramen
4|ramen|10972|9918|麺や輝 中津店||면 요리|나카쓰|中津
4|izakaya|10910|9595|えこひいき|에코히이키|이자카야|나카쓰|中津|||d|ecohiiki ekohiiki
4|ramen|10995|9592|麺屋 メンヤ ニュークラシック|멘야 멘야 뉴쿠라싯쿠|면 요리|나카쓰|中津||||menya menya nyukurashikku
4|asian|10997|9583|シャリマール|샤리마루|아시안|나카쓰|中津||||shalimar sharimaru
4|curry|10981|9571|串まん|쿠시만|음식점|나카쓰|中津||||kushiman man
4|curry|10994|9567|ビストロ・ド・ヨシモト|비스토로・도・요시모토|프렌치|나카쓰|中津||||bistro de yoshimoto bd yoshimoto bisutoro do yoshimoto
4|curry|10970|10090|いろは|이로하|일식·식당|나카쓰|中津|||d|iroha
0|cafe|8381|10610|Holly's Cafe||카페·간식|사카이스지혼마치|堺筋本町|||d|hollys corp
0|cafe|8335|10482|ベローチェ|베로체|카페·간식|사카이스지혼마치|堺筋本町||||beroche
4|ramen|9886|9162|饂飩四国||면 요리|니시우메다|西梅田
3|curry|8454|11183|上等カレー||카레|사카이스지혼마치|堺筋本町|||d|kare
3|ramen|8486|11184|晴|하루|소바|사카이스지혼마치|堺筋本町||||haru
3|curry|8336|11121|えい吉||음식점|사카이스지혼마치|堺筋本町
3|sushi|8336|11143|ふぐとら|후구토라|해산물|사카이스지혼마치|堺筋本町||||fugutora
3|curry|8361|11239|馳走庵||음식점|다니마치욘초메|谷町四丁目|||d
3|cafe|8358|11290|ボップイン|봇푸인|카페·간식|다니마치욘초메|谷町四丁目||||boppuin
3|curry|8328|11433|絶||카레|다니마치욘초메|谷町四丁目
3|curry|8321|11671|つるまる饂飩||음식점|다니마치욘초메|谷町四丁目|||d|tsurumaru
3|curry|8318|11707|MONACO||음식점|다니마치욘초메|谷町四丁目
3|izakaya|8291|11700|和民|와타미|이자카야|다니마치욘초메|谷町四丁目|||d|watami
3|curry|8287|11758|わい家||음식점|다니마치욘초메|谷町四丁目||||wai
3|izakaya|8275|11755|どやどや|도야도야|이자카야|다니마치욘초메|谷町四丁目|||d|doyadoya
4|izakaya|9256|10176|ミオバル|미오바루|이자카야|요도야바시|淀屋橋||||miobaru
2|cafe|6197|10130|TOWER’S CAFE||카페·간식|난바|難波
1|curry|7147|10253|光月||음식점|신사이바시|心斎橋
1|curry|7152|10247|たこ将軍||음식점|신사이바시|心斎橋|||d|tako
1|sushi|7160|10245|美家古|미야코|스시|신사이바시|心斎橋||||miyako
0|asian|7170|10227|たか鳥||중식|신사이바시|心斎橋|||d|takatorishinsaibashi taka
0|izakaya|7178|10195|冗談酒場||이자카야|신사이바시|心斎橋
0|curry|7205|10278|オステリアルーチェ|오스테리아루체|음식점|신사이바시|心斎橋||||osuteriaruche
0|curry|7206|10289|ナザール|나자루|음식점|신사이바시|心斎橋||||nazar turkish restaurant nazaru
1|curry|7181|10269|タコタコキング|타코타코킨구|음식점|신사이바시|心斎橋||||takotakokingu
1|asian|7204|10308|三笠||중식|신사이바시|心斎橋
1|curry|7204|10326|魚はん||음식점|신사이바시|心斎橋||||han
1|curry|7230|10347|北の漁場||음식점|신사이바시|心斎橋
0|curry|7266|10324|SONAMU||음식점|신사이바시|心斎橋
0|curry|7264|10340|てんま|텐마|음식점|신사이바시|心斎橋|||d|tenma
0|izakaya|7281|10328|かき小屋||이자카야|신사이바시|心斎橋||||kaki
0|curry|7303|10341|いろは|이로하|음식점|신사이바시|心斎橋|||d|iroha
0|curry|7323|10343|ファンタジスタ|판타지스타|음식점|신사이바시|心斎橋||||fantajisuta
0|curry|7328|10345|徳川||음식점|신사이바시|心斎橋
0|asian|7340|10329|はてな|하테나|아시안|신사이바시|心斎橋|05:30-26:00|||hatena thai restaurant hatena
0|curry|7344|10328|Ola Tacos||양식|신사이바시|心斎橋
0|curry|7371|10285|大成閣||음식점|신사이바시|心斎橋
0|ramen|7349|10344|大阪麦風|바쿠후우|라멘|신사이바시|心斎橋||||bakufuu
0|curry|7363|10359|牛のひげ||음식점|나가호리바시|長堀橋||||nohige
0|meat|7362|10428|焼肉味希||야키니쿠|나가호리바시|長堀橋
0|curry|7399|10449|雷音||음식점|나가호리바시|長堀橋
0|curry|7439|10426|近江屋||음식점|나가호리바시|長堀橋
0|curry|7440|10455|吉次||음식점|나가호리바시|長堀橋|||d
0|curry|7423|10459|じねん|지넨|음식점|나가호리바시|長堀橋|||d|jinen
0|curry|7452|10648|インディ|인디|음식점|나가호리바시|長堀橋||||indi
1|curry|6303|9954|チャンダニー|찬다니|카레|난바|難波||||chandani
4|curry|9798|9594|寺田屋||음식점|기타신치|北新地
0|ramen|7586|10206|麺家 よし川||면 요리|신사이바시|心斎橋||||menya yoshikawa yoshi
0|izakaya|7624|10229|ひさ家||이자카야|신사이바시|心斎橋||||hisa
0|izakaya|7666|10226|あわい家||이자카야|신사이바시|心斎橋||||awai
0|curry|7658|10279|だいみょう|다이묘우|음식점|신사이바시|心斎橋||||daimyou
0|curry|7683|10319|COLOSSEO||이탈리안|나가호리바시|長堀橋
0|curry|7692|10328|山のしずく 旬菜家||일식·식당|나가호리바시|長堀橋||||noshizuku
0|asian|7650|10455|TAWAN THAI||아시안|나가호리바시|長堀橋
0|izakaya|7590|10444|とつぼ|토츠보|이자카야|나가호리바시|長堀橋||||totsubo
0|sushi|7555|10429|三河すし||스시|나가호리바시|長堀橋||||sushi
0|curry|7605|10512|えなっく|에낫쿠|음식점|나가호리바시|長堀橋||||enakku
0|izakaya|7584|10589|しん|신|이자카야|나가호리바시|長堀橋||||shin
0|curry|7602|10652|自由軒|지유켄|음식점|나가호리바시|長堀橋|||d
0|ramen|7746|10525|天日塩ラーメン||라멘|나가호리바시|長堀橋||||ramen
0|curry|7762|10549|吉祥庵||음식점|나가호리바시|長堀橋
0|izakaya|7768|10549|よろい|요로이|이자카야|나가호리바시|長堀橋||||yoroi
0|izakaya|7771|10576|六丈銭||이자카야|나가호리바시|長堀橋
0|curry|7746|10593|ポムド カタヤマ|포무도 카타야마|음식점|나가호리바시|長堀橋||||pomudo katayama
0|curry|7765|10656|パンとエスプレッソと堺筋倶楽部||음식점|나가호리바시|長堀橋||||pantoesupuressoto
0|curry|7864|10658|街かど屋 堺筋本町店|마치카도야|일식·식당|사카이스지혼마치|堺筋本町||||machikadoya kado
0|curry|7827|10548|鶏家||음식점|나가호리바시|長堀橋
0|curry|7824|10528|うな茂||음식점|나가호리바시|長堀橋||||una
0|curry|7810|10485|ほなな|호나나|음식점|나가호리바시|長堀橋||||honana
0|curry|7925|10549|讃岐屋|사누키야|음식점|사카이스지혼마치|堺筋本町
0|curry|7932|10601|力牛||음식점|사카이스지혼마치|堺筋本町
0|cafe|7929|10622|R Baker inspired by court rosarian||카페·간식|사카이스지혼마치|堺筋本町||||aru beka insupaiado bai rozarian
0|curry|7945|10614|しゃぶ陣||음식점|사카이스지혼마치|堺筋本町||||shabu
0|curry|7980|10626|北久宝寺食堂|키타 큐호지 쇼쿠도|일식·식당|사카이스지혼마치|堺筋本町||||kita kyuhoji shokudo
0|asian|8059|10505|ヒマールチェリ|히마루체리|아시안|사카이스지혼마치|堺筋本町||||himarucheri
0|curry|8090|10523|無門||음식점|사카이스지혼마치|堺筋本町
0|cafe|8088|10459|10番||카페·간식|사카이스지혼마치|堺筋本町
0|ramen|8060|10389|山中製麺所||면 요리|사카이스지혼마치|堺筋本町
0|curry|8044|10337|あぶりや|아부리야|음식점|사카이스지혼마치|堺筋本町||||aburiya
0|curry|8151|10242|偶 船場丼池店|구 오코노미야키|음식점|혼마치|本町||||gu okonomiyaki
0|curry|8144|10304|コンブリオ ダイニング|콘부리오 다이닌구|음식점|혼마치|本町||||konburio dainingu
0|curry|8229|10439|湖陽樹||음식점|사카이스지혼마치|堺筋本町
0|asian|8251|10461|餃子の王将|교자노 오쇼|교자|사카이스지혼마치|堺筋本町|||d|gyoza no ohsho
0|curry|8259|10464|スルタン|스루탄|음식점|사카이스지혼마치|堺筋本町||||surutan
0|curry|8226|10482|河童2号||음식점|사카이스지혼마치|堺筋本町
4|curry|9854|9007|ポポラマーマ|포포라마마|이탈리안|후쿠시마|福島|||d|poporamama
4|curry|9837|9011|さしみや|사시미야|음식점|후쿠시마|福島||||sashimiya
0|curry|8304|10097|味吉兆||음식점|혼마치|本町
0|curry|8238|10163|釣天狗||음식점|혼마치|本町
0|curry|8261|10166|つるまる|츠루마루|음식점|혼마치|本町|||d|tsurumaru
0|ramen|8264|10165|ラーメン四天王|라멘시텐노|라멘|혼마치|本町|||d|ramen
0|ramen|8287|10167|にぼしらーめん玉五郎||라멘|혼마치|本町||||niboshiramen
0|izakaya|8374|10146|和民|와타미|이자카야|혼마치|本町|||d|watami
0|curry|8342|10180|accueil||프렌치|혼마치|本町
0|sushi|8300|10242|海鮮屋十兵衛||해산물|혼마치|本町
0|curry|8264|10261|赤瓦||음식점|혼마치|本町
0|sushi|8256|10263|玄品ふぐ||해산물|혼마치|本町|||d|fugu
0|curry|8286|10342|山根屋||이탈리안|혼마치|本町|||d
0|izakaya|8399|10343|まいこ|마이코|이자카야|혼마치|本町||||maiko
0|curry|8425|10340|なかよし|나카요시|음식점|혼마치|本町|||d|nakayoshi
0|izakaya|8507|10345|かっぽうぎ|캇포기|이자카야|혼마치|本町|||d|kappougi
0|cafe|8451|10443|ノンノン|논논|카페·간식|사카이스지혼마치|堺筋本町||||nonnon
0|izakaya|8330|10499|世界の山ちゃん||이자카야|사카이스지혼마치|堺筋本町||||no chan
0|curry|8425|10313|響や||음식점|혼마치|本町
0|izakaya|8471|10238|千年の宴||이자카야|혼마치|本町|||d
0|okonomi|7663|10176|お好み焼き萬両||오코노미·철판|신사이바시|心斎橋
0|curry|7776|10176|モジャカレー|모자카레|카레|신사이바시|心斎橋||||mojakare
0|curry|7746|10192|SENBA道場||음식점|신사이바시|心斎橋
0|okonomi|7748|10532|お好み亭 楽々||오코노미·철판|나가호리바시|長堀橋
3|ramen|8206|11754|麺屋封||면 요리|다니마치욘초메|谷町四丁目
3|izakaya|8213|11753|鳥貴族|토리키조쿠|야키토리|다니마치욘초메|谷町四丁目|||d|torikizoku
3|izakaya|8260|11687|千年の宴||이자카야|다니마치욘초메|谷町四丁目|||d
3|izakaya|8254|11702|さくら水産|사쿠라 스이산|이자카야|다니마치욘초메|谷町四丁目||||sakura suisan sakura
3|cafe|8268|11703|珈琲館ジャクソン||카페·간식|다니마치욘초메|谷町四丁目||||jakuson
3|curry|8259|11657|鎗や||음식점|다니마치욘초메|谷町四丁目
3|curry|8421|11702|柘榴||이탈리안|다니마치욘초메|谷町四丁目
3|izakaya|8477|11761|松のや||쿠시카츠|다니마치욘초메|谷町四丁目|||d|noya
3|izakaya|8672|11702|たろちゃん|타로찬|이자카야|덴마바시|天満橋||||tarochan
3|izakaya|8831|11701|フレンチバル メリメロ|후렌치바루 메리메로|이자카야|덴마바시|天満橋||||furenchibaru merimero
3|izakaya|8841|11756|和民|와타미|이자카야|덴마바시|天満橋|||d|watami
3|izakaya|8894|11764|笑笑|와라와라|이자카야|덴마바시|天満橋||||warawara
2|izakaya|6541|10364|竜田屋|타츠타야|이자카야|닛폰바시|近鉄日本橋||||tatsutaya
3|ramen|8449|11183|虎の王||라멘|사카이스지혼마치|堺筋本町
2|curry|6201|10045|一風雷蔵||음식점|난바|難波
4|curry|10049|9856|花椿|하나츠바키|음식점|히가시우메다|東梅田||||hanatsubaki
0|curry|7281|10164|イルソーレ ロッソ|이루소레 롯소|이탈리안|신사이바시|心斎橋||||ilsole irusore rosso
2|cafe|6111|10382|Reicho L||카페·간식|난바|難波
2|cafe|6084|10413|せぴあ|세피아|카페·간식|난바|難波||||sepia
2|curry|6080|10333|狸狸亭||음식점|난바|難波|||d|pompokote
2|curry|6120|10761|きらく|키라쿠|음식점|난바|難波|||d|kiraku
1|curry|6795|10075|珍竹林||음식점|난바|なんば|||d
1|curry|6960|10495|五苑||음식점|닛폰바시|日本橋|||d
4|cafe|9817|10501|VITA DOLCE||카페·간식|히가시우메다|東梅田
4|izakaya|9764|10592|いきる亭||이자카야|미나미모리마치|南森町||||ikiru
4|curry|9752|10808|つぼや|츠보야|음식점|미나미모리마치|南森町|||d|tsuboya
4|izakaya|9830|10240|わいわい|와이와이|이자카야|히가시우메다|東梅田||||waiwai
4|curry|9758|10726|一休さん||음식점|미나미모리마치|南森町||||san
4|curry|9751|10818|仲福食堂||일식·식당|미나미모리마치|南森町
4|asian|9792|10892|敲敲|차오 차오|중식|미나미모리마치|南森町||||chao chao
4|curry|9822|10435|福島上等カレー||카레|히가시우메다|東梅田|||d|kare
4|curry|9765|10587|船場カリー||카레|미나미모리마치|南森町|||d|kari
2|sushi|6505|10264|磯野漁太郎 難波店|磯野漁太郎 100엔 스시|스시|난바|難波|11:00-23:00|||sushi circle restaurant 1f
1|izakaya|6757|9930|飛騨路||이자카야|난바|なんば
1|curry|6789|9952|とみ多||음식점|난바|なんば||||tomi
1|curry|6805|9930|チャコール|차코루|음식점|난바|なんば||||chakoru
1|ramen|6860|9945|らーめん亀王||라멘|난바|なんば|||d|ramen
1|curry|6877|9895|おぼらだれん|오보라다렌|음식점|난바|なんば||||oboradaren
1|curry|6879|9871|旬平||음식점|난바|なんば
0|curry|6945|9871|もつ彦||음식점|난바|なんば||||motsu
1|curry|6947|9976|家族亭|카조쿠 테이|음식점|난바|なんば||||kazokutei kazoku-tei
1|curry|6968|9987|佐賀昇||음식점|난바|なんば
1|curry|6968|9965|マリブ食堂|마리부식당|일식·식당|난바|なんば||||maribu
0|curry|6999|9947|アメ村社員食堂||일식·식당|난바|なんば||||ame
0|izakaya|7014|9949|三寺バル||이자카야|난바|なんば||||baru
0|curry|7043|9923|にしかわや|니시카와야|음식점|난바|なんば||||nishikawaya
0|sushi|7045|9848|かに道楽 網元別館|카노 도라쿠 아미모토 벳켄|해산물|난바|大阪難波||||kano doraku - amimoto bekken kani
0|curry|7023|9964|五苑||음식점|난바|なんば|||d
0|curry|7363|9929|小粋||음식점|신사이바시|心斎橋
0|curry|7336|9881|ミンミン|민민|음식점|신사이바시|心斎橋||||minmin
0|curry|7357|9834|どやどや|도야도야|음식점|요쓰바시|四ツ橋|||d|doyadoya
0|curry|7619|9932|とん平||음식점|신사이바시|心斎橋||||ton
0|curry|7811|10013|高田屋||음식점|신사이바시|心斎橋
5|asian|5733|10556|玉華園|교쿠 카 엔|중식|에비스초|恵美須町||||gyoku ka en
5|curry|4594|11159|鷄魚キッチンゆう||음식점|텐노지|天王寺||||kitchinyuu
5|cafe|4523|11295|スワン|스완|카페·간식|아베노바시|大阪阿部野橋||||swan suwan
5|curry|4183|10974|風作||음식점|아베노|阿倍野
5|curry|5539|9746|のんき亭||음식점|다이코쿠초|大国町||||nonki
2|cafe|6167|10206|Cafe Costa Mesa||카페·간식|난바|難波
5|cafe|5140|11503|ココ|코코|카페·간식|텐노지|天王寺||||koko
2|asian|6558|10632|サイズキッチン|사이즈킷친|아시안|닛폰바시|日本橋||||size kitchen saizukitchin
2|cafe|6264|10449|癒ロイド||카페·간식|난바|難波|10:00-22:00|||roid ni moe roido
0|sushi|8516|10226|さくら (ふぐ家)||해산물|혼마치|本町||||sakura fugu
5|cafe|5887|10479|POP iD Cafe||카페·간식|에비스초|恵美須町
5|ramen|5209|10483|つけ鴨うどん|츠케가모 우동|우동|신이마미야|新今宮駅前|||d|tsukegamo udon tsuke udon
5|ramen|5438|10509|らーめん亀王|라멘 키오우|라멘|에비스초|恵美須町|||d|ramen kiou ramen
5|ramen|5491|10536|甲州麺|코슈 멘|면 요리|에비스초|恵美須町||||koshu men
4|cafe|10695|9897|DRUNK BEARS||카페·간식|우메다|大阪梅田
2|cafe|6129|10612|Anna Colors Coffee||카페·간식|난바|難波
2|cafe|6003|10527|カフェ・ド・ポルテ|카페・도・포루테|카페·간식|에비스초|恵美須町||||cafe de porte kafe do porute
2|curry|6228|10580|一味禅|이치미젠|음식점|난바|難波|||d|ichimizen
2|cafe|5995|10472|クラムカフェ|쿠라무카페|카페·간식|에비스초|恵美須町||||clam cafe kuramukafe
4|meat|10353|10072|松のや||돈카츠|우메다|梅田|||d|matsuyafoods noya
5|asian|4793|11462|餃子の王将|교자노 오쇼|교자|텐노지|天王寺|||d|gyoza no ohsho
5|asian|4865|10364|餃子の王将|교자노 오쇼|교자|도부쓰엔마에|動物園前|||d|gyoza no ohsho
0|curry|8030|10227|レコッコレ|레콧코레|음식점|혼마치|本町||||le coccole rekokkore
2|meat|6178|10210|Kua'aina||버거|난바|難波
2|curry|6139|10216|To The Herbs||이탈리안|난바|難波
4|izakaya|9817|9054|柚庵||이자카야|후쿠시마|福島
4|ramen|10599|9814|阪急そば||면 요리|우메다|大阪梅田|07:00-21:30||d|soba
2|cafe|6424|10308|ラグドール|라구도루|카페·간식|난바|難波||||ragudoru
0|cafe|7344|10157|カフェ ラ･サール|카페 라・사루|카페·간식|신사이바시|心斎橋|11:00-19:30|||cafe la-salle ginso kafe ra saru
4|ramen|10347|10058|一風堂 SHIROMARU BASE 梅田店|잇푸도|라멘|우메다|梅田|08:30-23:30|||ippudo
4|curry|10370|10054|コスコクレープ|코스코쿠레푸|음식점|우메다|梅田||||cosco crape cosco crepe kosukokurepu
4|asian|10367|10065|肉汁餃子のダンダダン 大阪梅田店||교자|우메다|梅田||||dandadan nodandadan
4|curry|10365|10056|大栄食堂||일식·식당|우메다|梅田
4|curry|10358|10059|車 梅田店|쿠루마|음식점|우메다|梅田||||kuruma
5|ramen|5612|9813|天下一品|텐카잇핀|라멘|다이코쿠초|大国町|||d|tenkaippin
5|ramen|5584|9759|冷麺館||면 요리|다이코쿠초|大国町
5|curry|5770|10058|あっちち本舗||음식점|다이코쿠초|大国町|||d|atchichi
5|curry|5724|9819|かごの屋|카고노야|음식점|다이코쿠초|大国町||||gagoya osaka branch kagono
5|curry|5639|9753|つるしんたん|츠루신탄|음식점|다이코쿠초|大国町||||tsurutontan daikokucho tsurushintan
2|curry|5979|9811|食いしん坊||음식점|다이코쿠초|大国町||||ishin
1|izakaya|6620|9735|ふじひこ|후지히코|이자카야|난바|なんば||||fujihiko
1|cafe|6389|9770|珈琲ひまわり|커피히마와리|카페·간식|난바|なんば||||himawari
1|curry|6403|9773|551 HORAI 蓬莱パンチャン|551 HORAI 호라이판찬|음식점|난바|なんば||||551 horai panchan
1|curry|6602|9737|アシャナ|아샤나|음식점|난바|なんば||||ashana
0|ramen|7195|9673|一風堂|잇푸도|라멘|요쓰바시|四ツ橋|||d|ippudo
3|curry|8271|11509|辛口料理 スズメバチカレー||카레|다니마치욘초메|谷町四丁目|11:30-17:00|||suzumebachikare
0|curry|6955|9729|L&L restaurant bar||음식점|난바|大阪難波||||landl bar
4|sushi|10278|10232|魚心本店 (Uoshin Honten)|우오신 본점|스시|히가시우메다|東梅田||||uoshin honton
4|sushi|10092|10164|縄寿司 (Nawazushi)|나와즈시|스시|히가시우메다|東梅田
4|ramen|10080|10159|揚子江ラーメン林記|요스코라멘|라멘|히가시우메다|東梅田|||d|yousukouramen ramen
2|curry|6546|10641|六覺燈 (Rokukakutei)|로쿠카쿠테이|음식점|닛폰바시|日本橋
1|ramen|6845|10301|神座 千日前店 (Kamukura)|카무쿠라 도톤보리점|면 요리|닛폰바시|近鉄日本橋
5|curry|4959|10759|シロクマレストラン|시로쿠마레스토란|음식점|도부쓰엔마에|動物園前||||shirokuma restaurant shirokumaresutoran
5|izakaya|5106|10564|串カツ横綱||쿠시카츠|도부쓰엔마에|動物園前||||katsu
5|curry|5141|10577|鶴亀家||음식점|도부쓰엔마에|動物園前
5|curry|5131|10574|エビス|에비스|음식점|도부쓰엔마에|動物園前|||d|ebisu
5|curry|5365|10596|桜苑|사쿠라엔|음식점|에비스초|恵美須町||||sakuraen
5|sushi|5278|10625|ROKU鮮||스시|에비스초|恵美須町
5|curry|5289|10591|車屋|쿠루마야|음식점|에비스초|恵美須町||||kurumaya
5|izakaya|5309|10612|白木屋|시로키야|이자카야|에비스초|恵美須町|||d|shirokiya
5|asian|5427|10577|大阪王将|오사카 오쇼|중식|에비스초|恵美須町|||d|osaka ohsho
5|curry|5414|10582|富よし|토미요시|음식점|에비스초|恵美須町||||tomiyoshi yoshi
4|curry|10048|9867|ニョッキ|뇻키|이탈리안|히가시우메다|東梅田||||gnocchi nyokki
4|asian|10552|9785|青冥 梅田三番街店|친민|중식|우메다|大阪梅田||||ching ming chinmin
4|izakaya|10233|10224|だまれトリ|다마레토리|이자카야|히가시우메다|東梅田||||damaretori
4|cafe|10698|10493|common cafe||카페·간식|나카자키초|中崎町
4|curry|10734|10628|スパゲッティ専門 倶蘇酡麗||이탈리안|나카자키초|中崎町||||supagetti
4|cafe|10727|10601|喫茶ミキヤ|킷사미키야|카페·간식|나카자키초|中崎町||||mikiya
4|izakaya|10736|10722|串かつ ひろ|쿠시카츠 히로|쿠시카츠|나카자키초|中崎町||||katsu hiro
4|cafe|10797|10359|うてな喫茶店|우테나킷사점|카페·간식|나카자키초|中崎町||||utena
4|asian|10748|10366|PLUG||중식|나카자키초|中崎町
4|curry|10851|10259|ITALLIA||음식점|나카자키초|中崎町
4|ramen|10845|10346|らぁ麺きくはん||면 요리|나카자키초|中崎町||||raa kikuhan
4|cafe|10889|10415|黄色い家||카페·간식|나카자키초|中崎町
4|cafe|10733|10387|お花とカフェ mi-mu||카페·간식|나카자키초|中崎町||||o tokafe mi mu
4|cafe|10763|10513|昭和カフェ 彩珈楼||카페·간식|나카자키초|中崎町||||kafe
4|cafe|10786|10454|モノカフェワヲン|모노카페와온|카페·간식|나카자키초|中崎町||||monokafewaon
4|cafe|10780|10433|サロンカフェ零||카페·간식|나카자키초|中崎町||||saronkafe
4|cafe|10815|10495|ごはんやカフェ kitchen|고한야카페 kitchen|카페·간식|나카자키초|中崎町||||gohanyakafe kitchen
4|cafe|10797|10526|カヌトン|카누톤|카페·간식|나카자키초|中崎町||||kanuton
4|cafe|10787|10539|cafe clicquot!||카페·간식|나카자키초|中崎町
4|curry|10771|10530|フランス食堂セルクル|후란스식당세루쿠루|일식·식당|나카자키초|中崎町||||furansu serukuru
4|cafe|10747|10569|Cafe Queen||카페·간식|나카자키초|中崎町
4|cafe|10806|10437|Salon de AmanTo天人|Salon 데 아만토|카페·간식|나카자키초|中崎町|12:00-22:00
4|cafe|10813|10462|Tina Lente||카페·간식|나카자키초|中崎町
4|cafe|10841|10479|珈琲舎・書肆アラビク||카페·간식|나카자키초|中崎町||||arabiku
2|cafe|6284|10479|オランダ|오란다|카페·간식|난바|難波||||oranda
1|asian|6635|9503|中国酒家 朝陽閣 難波店||중식|JR난바|JR難波|11:00-22:00
3|ramen|9784|10971|ラーメン店|라멘점|라멘|미나미모리마치|南森町||||ramen
3|cafe|7857|11438|cafe||카페·간식|다니마치로쿠초메|谷町六丁目
0|cafe|7986|9916|アズアン|아즈안|카페·간식|혼마치|本町||||asann azuan
0|asian|7669|9813|アンゴン|안곤|아시안|신사이바시|心斎橋||||anngon angon
0|curry|7976|9922|グリーンアース|구린아스|이탈리안|혼마치|本町||||greenearth gurinasu
4|okonomi|10580|9539|げん気|겐키|오코노미·철판|우메다|大阪梅田||||genki gen
0|ramen|7287|10343|川福||면 요리|신사이바시|心斎橋
4|curry|10730|10665|かき小屋フィーバー||음식점|나카자키초|中崎町||||kaki fiba
4|izakaya|10543|9550|鶏っく|토릿쿠|이자카야|우메다|大阪梅田|17:00-24:00|||torikku kku
4|cafe|10185|10143|メディアカフェ ポパイ|메디아카페 포파이|카페·간식|히가시우메다|東梅田||||mediakafe popai
1|ramen|6865|10271|道頓堀 今井 本店|도톤보리 이마이|면 요리|난바|なんば|11:00-21:00|||doutonbori imai d imai
4|cafe|10246|9010|ベーグルベーグル|베구루베구루|카페·간식|오사카|大阪||||begurubeguru
0|cafe|7647|9941|APPLEJAM||카페·간식|신사이바시|心斎橋||||appurujamu
4|asian|10099|10031|珉珉 曽根崎店|민민|중식|히가시우메다|東梅田||||minmin
0|izakaya|8258|9596|小平衛||이자카야|혼마치|本町
4|cafe|9914|9705|ホリーズカフェ 大阪駅前第一ビル店|호리즈카페|카페·간식|기타신치|北新地||||holly's cafe horizukafe biru
4|curry|10129|9648|カレー Shop MINGUS|카레 Shop MINGUS|카레|우메다|大阪梅田||||kare shop mingus
4|curry|10728|9768|Curry House||카레|우메다|大阪梅田
4|asian|10229|10227|珉珉||교자|히가시우메다|東梅田
4|asian|9878|9819|餃子の王将 大阪駅前第2ビルB2F店|교자노 오쇼|교자|기타신치|北新地||||gyoza no ohsho ohsho no 2birub2f
4|asian|9907|9947|餃子の王将 大阪駅前第３ビル店|교자노 오쇼|교자|히가시우메다|東梅田||||gyoza no ohsho no 3biru
4|asian|9866|9887|餃子の一品居 梅田ビル3||교자|기타신치|北新地||||no biru3
5|curry|4668|11164|ゼッテリア あべのアポロビル店|젯테리아|음식점|텐노지|天王寺||||zetteria abenoaporobiru
3|curry|8727|11660|LEON||이탈리안|덴마바시|天満橋
4|curry|9632|10157|宇奈とと 梅田店|우나토토|일식·식당|오에바시|大江橋|11:00-22:00|||unatoto toto
0|sushi|8467|10253|宇奈とと新橋（鰻丼）||해산물|혼마치|本町||||toto
4|izakaya|9647|9526|沖縄居酒屋ハイサイ|오키나와이자카야하이사이|이자카야|기타신치|北新地|17:30-24:00|||haisai
3|meat|8352|11632|焼肉 しお屋|야키니쿠 시오야|야키니쿠|다니마치욘초메|谷町四丁目||||shio
3|cafe|8526|11561|カフェ メルカード|카페 메루카도|카페·간식|다니마치욘초메|谷町四丁目||||kafe merukado
3|curry|8489|11624|ダイニング Sorali|다이닌구 Sorali|음식점|다니마치욘초메|谷町四丁目||||dainingu sorali
3|izakaya|8485|11654|和っふる||이자카야|다니마치욘초메|谷町四丁目||||ffuru
3|izakaya|8439|11558|孫七||이자카야|다니마치욘초메|谷町四丁目
3|curry|8354|11555|得得||일식·식당|다니마치욘초메|谷町四丁目
3|ramen|8498|11466|手打ち蕎麦 夢屋||소바|다니마치욘초메|谷町四丁目
3|izakaya|8398|11557|若狭||이자카야|다니마치욘초메|谷町四丁目
4|cafe|10461|10206|ウィン|윈|카페·간식|우메다|大阪梅田||||win
3|izakaya|9781|11000|さくら水産（地下）||이자카야|미나미모리마치|南森町||||sakura
5|izakaya|5887|10517|ポミエ|포미에|쿠시카츠|에비스초|恵美須町||||pommier pomie
5|cafe|5031|10293|ミンナカフェ|민나카페|카페·간식|신이마미야|新今宮||||minna cafe minnakafe
4|curry|9807|9760|然屋||음식점|기타신치|北新地
4|curry|9728|9716|あらえびーす|아라에비스|음식점|기타신치|北新地||||araebisu
4|curry|9696|9723|シャンパン食堂|샨판식당|일식·식당|기타신치|北新地||||shanpan
4|curry|9666|9717|凡||음식점|기타신치|北新地|||d
4|curry|9615|9707|湯木||일식·식당|기타신치|北新地||||kc1j400
4|curry|9731|9522|堂島グラッチェ||음식점|기타신치|北新地||||guratche
4|cafe|9500|9557|PRONT||카페·간식|와타나베바시|渡辺橋
4|curry|9802|9765|割烹むつごろう||일식·식당|기타신치|北新地|11:30-14:00,17:30-23:00|||mutsugorou
4|meat|9507|9555|The Aging House||스테이크|와타나베바시|渡辺橋
4|curry|9795|9615|甚五郎||일식·식당|기타신치|北新地
4|ramen|9781|9671|白寿 8910|하쿠주 8910|라멘|기타신치|北新地|11:00-15:00|||hakuju 8910
4|meat|9791|9673|Pound||야키니쿠|기타신치|北新地|11:30-13:30
4|curry|9686|9910|つるとんたん 北新地店|츠루톤탄|일식·식당|기타신치|北新地||||tsurutontan
4|meat|9684|10063|TEPPAN AKIRA||스테이크|오에바시|大江橋
4|ramen|9805|9747|高岡然屋らーめん||라멘|기타신치|北新地||||ramen
4|sushi|9775|9597|Volta||해산물|기타신치|北新地
4|ramen|9778|9688|玉五郎||라멘|기타신치|北新地|00:00-05:00,11:00-24:00||d
4|ramen|9798|9643|つるとんたん|츠루톤탄|우동|기타신치|北新地|||d|tsurutontan
4|okonomi|9799|9724|鉄板焼きとワイン AG 北新地店|텟판야키키토와인 AG|오코노미·철판|기타신치|北新地||||kitowain ag
4|curry|9775|9701|おくとさん小紫||음식점|기타신치|北新地|11:30-14:00|||okutosan
4|curry|9789|9773|だるま きわ味||음식점|기타신치|北新地|17:00-23:30|||daruma kiwa
4|curry|9795|9749|個室和食 ほたる||일식·식당|기타신치|北新地||||hotaru
4|asian|9791|9757|プロカンジャンケジャン 大阪店|푸로칸잔케잔|아시안|기타신치|北新地||||purokanjankejan
4|curry|9660|9876|The party||음식점|기타신치|北新地
4|curry|9785|9745|雪月花||일식·식당|기타신치|北新地
4|curry|9777|9579|Party Park||양식|기타신치|北新地|11:00-14:30
4|curry|9792|9742|もぐら|모구라|일식·식당|기타신치|北新地||||mogura
4|cafe|9785|9672|ばんざい亭 北新地店||카페·간식|기타신치|北新地||||banzai
4|curry|9745|9996|旬喰 桔梗||일식·식당|기타신치|北新地
4|asian|9745|10002|ISTANBUL NazaR 北新地店|ISTANBUL NazaR 기타신치점|아시안|기타신치|北新地
4|asian|9587|9727|青冥 堂島本店||중식|기타신치|北新地
4|curry|9582|10001|Sheryl||양식|오에바시|大江橋
4|cafe|9585|10008|Coffee Tea dining bar||카페·간식|오에바시|大江橋
0|curry|7024|9928|味穂||음식점|난바|なんば
0|curry|7251|9756|大たこ|오타코|음식점|요쓰바시|四ツ橋||||tako
0|izakaya|7059|9932|串カツの松阪||쿠시카츠|난바|なんば||||katsuno
0|ramen|7411|9699|つるまるうどん|츠루마루돈|우동|요쓰바시|四ツ橋|||d|tsurumaruudon
0|ramen|7652|9681|つるまるうどん|츠루마루돈|우동|니시오하시|西大橋|||d|tsurumaruudon
0|curry|7507|9400|街かど屋||음식점|니시오하시|西大橋||||kado
0|izakaya|7527|8926|中洲亭||이자카야|니시나가호리|西長堀
0|ramen|7509|8750|天下一品|텐카잇핀|라멘|니시나가호리|西長堀|||d|tenkaippin
0|cafe|8421|9717|ディ エスプレッソ|디 에스푸렛소|카페·간식|혼마치|本町||||di esupuresso
0|asian|8355|9654|餃子の王将 信濃橋本町通り店|교자노 오쇼|교자|혼마치|本町||||gyoza no ohsho
0|curry|8345|9903|蘭亭||음식점|혼마치|本町
4|izakaya|10719|10256|大甚||이자카야|나카자키초|中崎町
4|cafe|10823|10412|NAKAZAKI CAFE||카페·간식|나카자키초|中崎町
4|cafe|10844|10406|ホワレカフェ|호와레카페|카페·간식|나카자키초|中崎町||||howarekafe
4|cafe|10798|10387|89cafe||카페·간식|나카자키초|中崎町||||eitokyukafe
4|cafe|10861|10386|Silent Flow||카페·간식|나카자키초|中崎町
3|cafe|8273|11754|eve||카페·간식|다니마치욘초메|谷町四丁目
3|sushi|8287|11755|ほてい寿司|호테이스시|스시|다니마치욘초메|谷町四丁目||||hotei
3|cafe|8188|11752|サイド|사이도|카페·간식|다니마치욘초메|谷町四丁目||||saido
3|curry|8298|11755|Cochon Rose||음식점|다니마치욘초메|谷町四丁目
3|asian|8498|11772|味鮮閣||중식|다니마치욘초메|谷町四丁目
3|izakaya|8217|11753|HARENOHI.||이자카야|다니마치욘초메|谷町四丁目
3|cafe|8780|11818|Dreamカフェ|Dream카페|카페·간식|덴마바시|天満橋||||dreamkafe
3|ramen|8838|11805|雀||라멘|덴마바시|天満橋
3|asian|8264|11755|陳麻屋||중식|다니마치욘초메|谷町四丁目
3|curry|8270|11754|炭旬||음식점|다니마치욘초메|谷町四丁目
0|curry|8419|10299|たじま|타지마|음식점|혼마치|本町||||tajima
4|ramen|9629|9407|セルフうどん ひろひろ|세루후돈 히로히로|우동|와타나베바시|渡辺橋||||polaris serufuudon hirohiro
0|cafe|7027|9839|LAMP Coffee PLAZA||카페·간식|난바|大阪難波
0|izakaya|7023|9834|Rock Club||이자카야|난바|大阪難波
0|curry|7582|10354|ローザ・ロッチェ|로자・롯체|이탈리안|나가호리바시|長堀橋||||rosarocce roza rotche
4|curry|10750|9771|味門 燒肉||일식·식당|우메다|大阪梅田
0|cafe|7050|9525|Westwood Bakers||카페·간식|요쓰바시|四ツ橋
0|cafe|7183|9870|gram cafe & pancakes||카페·간식|요쓰바시|四ツ橋
0|ramen|8342|9597|ふく流らーめん轍||라멘|혼마치|本町|11:00-15:15,17:00-21:00|||fuku ramen
0|cafe|8302|10622|TheDECK||카페·간식|사카이스지혼마치|堺筋本町
2|sushi|6436|10411|Toki Sushi||스시|난바|難波
2|curry|5952|10662|こけし|코케시|일식·식당|에비스초|恵美須町||||kokeshi
1|curry|6797|10332|Hozenji yokocho (alley w trad restaurants, shops, bars)||음식점|닛폰바시|近鉄日本橋||||hozenji yokocho (alley w traditional restaurants, shops, bars)
0|curry|7397|9804|elk||음식점|요쓰바시|四ツ橋
0|cafe|7406|9822|LiLo Coffee Roasters||카페·간식|요쓰바시|四ツ橋|11:00-23:00
5|curry|4599|9667|松のや|마츠노야|음식점|신이마미야|新今宮|||d|matsunoya noya
5|ramen|4815|12295|幸||면 요리|데라다초|寺田町||||koh
5|sushi|4717|12261|相川寿司||스시|데라다초|寺田町
1|curry|7024|10275|ぷれじでんと千房|치보(오꼬노미야끼전문점)|일식·식당|난바|なんば|||d|purejidento
4|curry|10241|9866|グリルキャピタル東洋亭|동양정(함박스테이크)|양식|우메다|梅田||||toyotei gurirukyapitaru
4|asian|10213|9987|かんじん堂||중식|히가시우메다|東梅田||||kanjin
4|ramen|10021|8866|天下一品|텐카잇핀|라멘|후쿠시마|福島|||d|tenkaippin
1|curry|6954|10199|Masuda||음식점|난바|なんば
5|curry|4704|11380|BACHI||음식점|텐노지|天王寺
1|curry|6766|10321|中座くいだおれビル||음식점|닛폰바시|近鉄日本橋||||kuidaorebiru
3|cafe|8372|10957|濱田屋珈琲||카페·간식|사카이스지혼마치|堺筋本町
2|curry|6938|10942|to go to||음식점|닛폰바시|日本橋
4|sushi|10190|9468|回転寿司がんこ|회전스시간코|스시|오사카|大阪|11:00-23:00|||ganko eki marche sushi ganko
4|curry|10439|9645|鶴橋風月|츠루하시 후게츠|일식·식당|우메다|梅田|11:00-23:00||d|fugetsu okonomeniyaki
0|curry|7422|9587|El Zocalo.Burrito||양식|요쓰바시|四ツ橋
5|izakaya|5273|10647|串かつだるま 通天閣店|쿠시카츠 다루마|쿠시카츠|에비스초|恵美須町||||kushikatsu daruma katsudaruma
5|ramen|5730|10028|大和うどん|야마토 우동|우동|다이코쿠초|大国町||||udon
2|curry|6669|10449|ぼんくら屋|본쿠라야|음식점|닛폰바시|近鉄日本橋||||bonkura-ya bonkura
0|meat|7298|9795|いきなり！ステーキ|이키나리!스테키|스테이크|요쓰바시|四ツ橋|||d|ikinari steak ikinari suteki
1|curry|7031|10070|Makotoya||음식점|난바|なんば|11:00-30:00
0|curry|7275|9637|和風亭||음식점|요쓰바시|四ツ橋|11:00-20:00
1|curry|6945|9931|그릴 남풍||음식점|난바|なんば
4|cafe|10445|9493|Qu'il fait bon||카페·간식|오사카|大阪|10:00-21:00
2|curry|6617|10624|伊蘭香||음식점|닛폰바시|日本橋
5|ramen|5461|10021|ラーメン 無鉄砲 大阪本店|라멘 무텟포 오사카본점|라멘|이마미야에비스|今宮戎||||muteppo ramen muteppou ramen
4|ramen|10437|9912|どうとんぼり神座|도톤보리카무쿠라|라멘|우메다|大阪梅田||||kamukura doutonbori
0|curry|7168|9931|Eggs ’n Things 心斎橋店||음식점|신사이바시|心斎橋|09:00-22:00|||eggsnthingsjapan
1|asian|6612|10292|珉珉 南千日前本店||중식|난바|なんば
3|ramen|8209|11736|ราเมงน้ำข้น คืนแรก เท่วปราสาทโอ||면 요리|다니마치욘초메|谷町四丁目
4|meat|10419|9907|とんかつKYK 阪急三番街店|KYK 돈가스 UMEDA점|돈카츠|우메다|大阪梅田||||tonkatsukyk
0|ramen|7265|9825|麺一献||면 요리|요쓰바시|四ツ橋
4|izakaya|10561|9757|塚田農場|츠카다노조|이자카야|우메다|大阪梅田|17:00-24:00
4|sushi|10018|10786|海鮮居酒屋みいつ|카이센이자카야미이츠|해산물|미나미모리마치|南森町||||meets miitsu
5|cafe|4583|11532|gram||카페·간식|텐노지|天王寺|11:00-21:00||d
1|curry|6865|10319|磯丸水產道頓崛店||음식점|닛폰바시|近鉄日本橋
1|curry|6866|10330|本家日本一大たこ||음식점|닛폰바시|近鉄日本橋|09:00-23:00|||tako
0|cafe|7403|10068|Harbs||카페·간식|신사이바시|心斎橋|||d
0|curry|7226|10145|Luke's lobster 心齋橋店||음식점|신사이바시|心斎橋
1|sushi|6853|10291|大起水産回転寿司 道頓崛店|다이키 수산회전스시|스시|닛폰바시|近鉄日本橋|11:00-23:00|||daiki-suisan kaitenzushi dotombori
2|cafe|6162|10180|HARBS|하브스|카페·간식|난바|難波|10:00-21:00||d
2|ramen|6754|10595|はなまるうどん|하나마루돈|우동|닛폰바시|日本橋|||d|hanamarudon hanamaruudon
1|curry|6809|10309|作ノ作||음식점|닛폰바시|近鉄日本橋|11:00-21:00
1|ramen|6845|10321|一蘭 道頓堀店別館|이치란 도톤보리 샵|라멘|닛폰바시|近鉄日本橋||||ichiran dotonbori shop
1|curry|6807|10294|本家大たこ|혼케오타코|음식점|닛폰바시|近鉄日本橋||||ganso kushikatsu tako
4|cafe|10465|9842|ハーブス|하부스|카페·간식|우메다|大阪梅田|||d|harbs habusu
4|izakaya|10703|10601|居酒屋バイアス|이자카야바이아스|이자카야|나카자키초|中崎町||||baiasu
4|ramen|10717|10625|龍麺房||면 요리|나카자키초|中崎町
4|cafe|10699|10423|癒やし空間亭||카페·간식|나카자키초|中崎町||||yashi
4|izakaya|9951|10224|じゃんぼ総本舗||이자카야|히가시우메다|東梅田||||janbo
4|curry|10272|9942|花柳||음식점|우메다|梅田|11:00-22:00
4|meat|10426|9496|鶴橋 焼肉 白雲台|하쿤다이|야키니쿠|오사카|大阪|11:00-23:00|||hakuundai
4|curry|10455|9064|滝見小路|타키미 코지 Alley|음식점|오사카|大阪||||takimi-koji alley
4|cafe|10308|10239|雪ノ下 梅田||카페·간식|히가시우메다|東梅田
0|curry|7478|9623|contact||음식점|요쓰바시|四ツ橋
3|curry|8543|11302|ほり江|호리에|음식점|다니마치욘초메|谷町四丁目||||horie hori
3|curry|8329|11390|彩カレ|아야 카레|카레|다니마치욘초메|谷町四丁目|11:00-15:00|||aya curry kare
4|cafe|9900|9663|マヅラ|마즈라|카페·간식|기타신치|北新地||||madura mazura
4|cafe|9947|9425|Antico Caffe Al Avis ハービスプラザエント店||카페·간식|니시우메다|西梅田||||antikokafe aruabisu antico caffe al avis habisupurazaento
4|okonomi|10351|9791|きじ本店|키지본점|오코노미·철판|우메다|梅田||||kiji okonomiyaki kiji
4|cafe|10320|9903|空庭ダイ二ング|소라니와 다이닝|카페·간식|우메다|梅田|11:00-23:00|||soraniwa dining hankyu32 hankyu dai ngu
4|curry|9859|9276|ザ クリームティーズ スプーンファームハウス|자 쿠리무티즈 스푼파무하우스|음식점|니시우메다|西梅田||||the cream teas spoon fram house za kurimutizu supunfamuhausu
5|curry|4516|11504|ロジック|로짓쿠|음식점|아베노바시|大阪阿部野橋||||rojikku
5|izakaya|4390|11300|ニハチ|니하치|이자카야|아베노|阿倍野||||nihachi
5|curry|4453|11333|たちばな|타치바나|음식점|아베노바시|大阪阿部野橋|||d|tachibana
5|izakaya|4470|11436|九州魂||이자카야|아베노바시|大阪阿部野橋
5|curry|4466|11320|ベリーノ|베리노|음식점|아베노바시|大阪阿部野橋||||berino
5|curry|4537|11409|やまちゃん|야마찬|일식·식당|아베노바시|大阪阿部野橋||||yamachan main yamachan
5|izakaya|4480|11337|かめちゃん|카메찬|이자카야|아베노바시|大阪阿部野橋||||kamechan
5|sushi|4495|11327|玄品ふぐ||해산물|아베노바시|大阪阿部野橋|||d|fugu
5|curry|4518|11489|うおはる|우오하루|음식점|아베노바시|大阪阿部野橋||||uoharu
5|curry|4494|11466|はちまる|하치마루|음식점|아베노바시|大阪阿部野橋||||hachimaru
5|izakaya|4513|11495|なる|나루|이자카야|아베노바시|大阪阿部野橋||||naru
5|cafe|4908|11454|エッセン|엣센|카페·간식|텐노지|天王寺||||essen
5|sushi|4820|11365|がんこ寿司|간코스시|스시|텐노지|天王寺|||d|ganko
5|izakaya|4487|11465|粋||이자카야|아베노바시|大阪阿部野橋
5|izakaya|4470|11425|勝男||이자카야|아베노바시|大阪阿部野橋|||d
5|curry|4506|11330|北野八番亭||음식점|아베노바시|大阪阿部野橋
5|curry|5237|11335|凡||음식점|텐노지|天王寺|||d
5|ramen|5380|11398|かすや|카스야|면 요리|텐노지|天王寺||||kasuya
5|curry|5640|11411|zon||음식점|시텐노지마에|四天王寺前夕陽ヶ丘
5|ramen|5193|11400|中華そばトライ|추카소바토라이|라멘|텐노지|天王寺||||sobatorai
2|cafe|5899|11337|サンセット|산셋토|카페·간식|시텐노지마에|四天王寺前夕陽ヶ丘||||sansetto
4|ramen|10342|10060|一風堂 梅田店|잇푸도|라멘|우메다|梅田||||ippudo
4|curry|10463|9811|インデアンカレー|인데안카레|카레|우메다|大阪梅田|||d|indeiankare indeankare
4|ramen|10472|10125|三田製麺所|미타세이멘조|면 요리|우메다|大阪梅田|||d|mitaseimenjo
4|okonomi|10469|10117|たこ焼きやまもと|타코야키야마모토|타코야키|우메다|大阪梅田||||tako kiyamamoto
4|curry|10465|10109|ねぎ焼やまもと||일식·식당|우메다|大阪梅田||||negi yamamoto
4|curry|10475|10133|Kyo-komachi||음식점|우메다|大阪梅田
3|curry|8473|11143|ミチ|미치|음식점|사카이스지혼마치|堺筋本町||||michi
4|curry|10606|9740|とり銀||음식점|우메다|大阪梅田||||tori
4|curry|10671|10422|花谷山中||음식점|나카자키초|中崎町
3|curry|8332|11058|ダ・フロンテ|다・후론테|이탈리안|사카이스지혼마치|堺筋本町||||da furonte
3|curry|8320|11108|楽酒楽肴 越冬||음식점|사카이스지혼마치|堺筋本町
3|curry|8334|11083|le日本食堂||일식·식당|사카이스지혼마치|堺筋本町
3|curry|8332|11109|大和||음식점|사카이스지혼마치|堺筋本町
3|curry|8362|11105|タイ食堂RAK|타이식당RAK|일식·식당|사카이스지혼마치|堺筋本町||||tai rak
3|ramen|8328|11153|家系ラーメン 頂㐂家||라멘|사카이스지혼마치|堺筋本町||||ramen
3|cafe|8453|11186|ZiZi Bake||카페·간식|사카이스지혼마치|堺筋本町
3|asian|8284|11159|珉龍 本町橋店||중식|사카이스지혼마치|堺筋本町
3|curry|8298|11022|べにくらげ|베니쿠라게|일식·식당|사카이스지혼마치|堺筋本町||||benikurage
3|curry|8309|11022|キャーブ・ド・ポワロー|캬부・도・포와로|음식점|사카이스지혼마치|堺筋本町||||kyabu do powaro
3|curry|8213|11118|天乃江||일식·식당|사카이스지혼마치|堺筋本町
5|curry|5764|10060|グリル屋台 桜錦||음식점|다이코쿠초|大国町||||guriru
2|cafe|6255|10381|e-maid||카페·간식|난바|難波
3|curry|8462|11202|カレーハウスインディ|카레하우스인디|카레|다니마치욘초메|谷町四丁目||||karehausuindi
4|ramen|9740|9527|九州らーめん亀王 堂島店||라멘|기타신치|北新地|11:00-25:00|||ramen
4|curry|9934|9542|TGI Fridays||양식|니시우메다|西梅田
4|curry|9907|9965|大阪トンテキ|오사카톤테키|음식점|히가시우메다|東梅田||||tonteki
4|ramen|9848|9956|煮干しらーめん玉五郎|타마고로|라멘|기타신치|北新地|||d|tamagoro shiramen
4|cafe|9913|9880|ホリーズカフェ|호리즈카페|카페·간식|기타신치|北新地|||d|holly's cafe horizukafe
4|ramen|9742|10057|三田製麺所 北新地店||면 요리|기타신치|北新地
3|curry|8361|11246|俺たちの漁師小屋||음식점|다니마치욘초메|谷町四丁目||||tachino
3|ramen|8361|11229|内本町麺道部||면 요리|다니마치욘초메|谷町四丁目
3|curry|8421|11275|バビルの塔||카레|다니마치욘초메|谷町四丁目||||babiruno
0|cafe|7659|10233|Mill Pour||카페·간식|신사이바시|心斎橋|09:00-18:00
4|izakaya|9654|9375|囲炉裏と釜飯 しずる||이자카야|와타나베바시|渡辺橋||||to shizuru
4|curry|10526|9805|だし藏 だし茶漬け|다시 구라 칸사이 오다시|음식점|우메다|大阪梅田|11:00-22:00|||dashi gura kansai odashi dashi dashi ke
0|cafe|7975|10090|TRAJA coffee||카페·간식|혼마치|本町
0|curry|7814|10134|ポムの樹||음식점|신사이바시|心斎橋|||d|pomuno
1|okonomi|6757|10343|お好み焼 おかる|오코노미야키 오카루|오코노미·철판|닛폰바시|近鉄日本橋||||okaru okonomiyaki o mi okaru
1|curry|7118|10297|トラットリア ズッパ|토랏토리아 즛파|이탈리안|신사이바시|心斎橋|17:30-24:00|||torattoria zuppa
4|cafe|10594|10183|Holly's café||카페·간식|우메다|大阪梅田|||d
4|cafe|10572|10251|RICH GARDEN||카페·간식|나카자키초|中崎町|||d
4|curry|10855|10093|J'adore||음식점|우메다|大阪梅田
4|meat|10810|9757|ステーキ＆イタリアン ファクトリーカフェ梅田・茶屋町||스테이크|우메다|大阪梅田||||steak&italian factory cafe suteki itarian fakutorikafe
4|cafe|10748|9718|cafeゆう|cafe유우|카페·간식|우메다|大阪梅田||||cafeyuu
2|cafe|6208|10265|太陽ノ塔||카페·간식|난바|難波
4|curry|10743|9975|WOCCA ROCCA curry and…||카레|우메다|大阪梅田
3|curry|8422|11315|ジーカリー|지카리|카레|다니마치욘초메|谷町四丁目||||g curry jikari
0|izakaya|7745|10721|串かつ やん！|쿠시카츠 얀!|쿠시카츠|나가호리바시|長堀橋||||katsu yan
5|curry|4607|11403|あべのハルカスダイニング|아베노하루카스다이닌구|음식점|텐노지|天王寺||||abenoharukas d kintetsu abenoharukasudainingu
5|cafe|4682|11382|J.S. パンケーキ カフェ|J.S. 판케키 카페|카페·간식|텐노지|天王寺||||j. s. pancake cafe j s pankeki kafe
5|asian|5322|11313|チャイナ・ダイニングα|차이나・다이닌구α|중식|텐노지|天王寺||||chaina dainingu
0|curry|8256|10665|Sangendou||음식점|사카이스지혼마치|堺筋本町
0|cafe|7705|10617|Da Ciucate||카페·간식|나가호리바시|長堀橋
0|ramen|7850|10655|三豊麺 ～斬～ 堺筋店|산포멘|면 요리|나가호리바시|長堀橋||||sanpomen
1|curry|7376|10613|Nagan||이탈리안|나가호리바시|長堀橋
0|cafe|7641|10620|DAY'S COFFEE||카페·간식|나가호리바시|長堀橋
2|cafe|6261|10492|Carol||카페·간식|난바|難波
0|cafe|6830|9440|ミカサデコ&カフェ|미카사데코&카페|카페·간식|JR난바|JR難波||||micasadeco & cafe mikasadeko kafe
2|sushi|6637|10644|鮮魚魚新||해산물|닛폰바시|日本橋|10:00-16:00
2|asian|6529|10226|二見の豚まん|후타미 meat 분|중식|난바|難波||||futami meat bun no man
1|cafe|6950|10159|PABLO||카페·간식|난바|なんば|11:00-22:00|||pablo3
4|cafe|9924|9822|HARBS||카페·간식|기타신치|北新地|11:00-21:00||d
5|cafe|4614|11418|HARBS||카페·간식|텐노지|天王寺|||d
5|cafe|5791|10226|Orquesta||카페·간식|이마미야에비스|今宮戎
5|sushi|4832|12341|おやじすし|오야지스시|스시|데라다초|寺田町||||oyajisushi
5|curry|4257|11544|qmico l||음식점|아베노바시|大阪阿部野橋
0|curry|6941|9605|ムーラン|무란|이탈리안|난바|大阪難波|09:00-15:00,17:00-23:00|||moulin muran
5|cafe|4872|11960|憩||카페·간식|데라다초|寺田町
4|cafe|10691|10416|ニューMASA|뉴MASA|카페·간식|나카자키초|中崎町||||nyumasa
4|curry|10725|10358|串揚げ 小庵||음식점|나카자키초|中崎町
4|cafe|10724|10355|いちご|이치고|카페·간식|나카자키초|中崎町||||ichigo
0|meat|7415|9627|Craft Burger co.||버거|요쓰바시|四ツ橋|||d
0|cafe|7853|9959|ダイニング ドアーズ｜DINING DOORS|다이닌구 도아즈 DINING DOORS|카페·간식|신사이바시|心斎橋|11:00-20:00|||d o o r s dining urdoors dainingu doazu dining doors
5|izakaya|5162|10624|串かつだるま 新世界総本店|쿠시카츠다루마|쿠시카츠|도부쓰엔마에|動物園前|11:00-22:30|||katsudaruma
5|izakaya|4968|10600|Yaekatsu||쿠시카츠|도부쓰엔마에|動物園前
5|curry|5125|10630|夕コ天閣 新世界本店||음식점|도부쓰엔마에|動物園前
4|curry|10179|9470|牛たん炭焼 利久|Ox 톤구에 Specialty Store|음식점|오사카|大阪|11:00-23:00|||ox tongue specialty store tan
0|curry|7183|10219|炭火燒肉カ丸||음식점|신사이바시|心斎橋
2|curry|6055|10282|龍旗信ライズ|류키신 리제 Osakanamba|음식점|난바|難波|11:30-16:00|||ryukishin rize osakanamba raizu
5|curry|4834|11325|古潭 アベ地下店|코탄|음식점|텐노지|天王寺|11:00-22:00|||abe
2|curry|6455|10690|まぐろや黑銀|쿠로긴 츠나 Store|음식점|닛폰바시|日本橋||||kurogin tuna store kurogin maguroya
4|curry|10077|10056|千房|치보|음식점|히가시우메다|東梅田|11:30-23:00||d|thousand rooms
4|izakaya|10315|9625|大阪新世界元祖串かつ だるま|오사카신세카이간소쿠시카츠 다루마|쿠시카츠|오사카|大阪||||kushikatsu daruma lucua osaka store katsu daruma
1|curry|6675|10335|鳥吾郎||음식점|닛폰바시|近鉄日本橋
4|ramen|10329|9647|博多新風 ラーメン食堂||라멘|우메다|梅田|11:00-24:00|||ramen
4|curry|9756|9970|カハラ|카하라|음식점|기타신치|北新地||||kahala kahara
4|ramen|10547|9759|一蘭|이치란|면 요리|우메다|大阪梅田|10:00-23:00|||ichiran
2|curry|6472|10559|A pizza||이탈리안|닛폰바시|日本橋
2|izakaya|6462|10541|Uranamba||이자카야|닛폰바시|日本橋
2|curry|6512|10400|Baracca||이탈리안|닛폰바시|近鉄日本橋
4|curry|10356|9422|ガーブ モナーク|가부 모나쿠|음식점|오사카|大阪||||garb monaque gabu monaku
2|cafe|6114|10390|Rock Star||카페·간식|난바|難波
2|sushi|6065|10409|カフェ キスショット|카페 키스숏토|스시|난바|難波||||cafe kissshot kafe kisushotto
2|cafe|6006|10669|Cafe Andante||카페·간식|에비스초|恵美須町
5|cafe|5624|10635|カフェドール|카페도루|카페·간식|에비스초|恵美須町||||cafe doll cafedoll kafedoru
5|cafe|5698|10725|猫音 ～にゃおん〜||카페·간식|에비스초|恵美須町||||nyaon
5|cafe|5783|10531|Sweet Tease||카페·간식|에비스초|恵美須町
5|cafe|5893|10472|べるふぃーゆ|베루피유|카페·간식|에비스초|恵美須町||||berufiyu
2|cafe|6260|10462|CCOちゃ|CCO차|카페·간식|난바|難波||||ccocha
2|cafe|6224|10805|フロンティア|후론티아|카페·간식|닛폰바시|日本橋||||frontier furontia
4|curry|10574|9569|庵|이오리|일식·식당|우메다|大阪梅田||||iori
4|asian|10542|9426|テムジン|테무진|중식|우메다|大阪梅田||||hakata gyouza temjin temujin
4|curry|10538|9575|勝男 梅田応援団|카츠오|일식·식당|우메다|大阪梅田||||katsuo
4|curry|10764|9842|天下茶屋カメちゃん|텐가차야 카메찬|일식·식당|우메다|大阪梅田||||tengachaya kamechan kamechan
4|ramen|10542|9591|芝田タイガー|시바타 Tiger|라멘|우메다|大阪梅田||||shibata tiger taiga
4|asian|10508|9430|Regina||중식|오사카|大阪
4|curry|9845|9823|祭太鼓|마츠리다이코|일식·식당|기타신치|北新地|11:00-21:00|||matsuridaiko
5|curry|4853|12119|じんの庵||음식점|데라다초|寺田町||||jinno
5|izakaya|4897|12331|野武士||이자카야|데라다초|寺田町
4|izakaya|9891|9756|鯨おでん くじらや||이자카야|기타신치|北新地||||oden kujiraya
4|curry|9602|9768|北新地たゆたゆ|기타신치타유타유|음식점|기타신치|北新地||||tayutayu
1|curry|6818|10260|わさび|와사비|음식점|난바|なんば||||wasabi
1|sushi|6837|10389|すし処 錦||스시|닛폰바시|近鉄日本橋||||sushi
0|asian|7269|9643|菜食インドレストランShama||아시안|요쓰바시|四ツ橋|11:00-15:00,17:00-22:00|||indoresutoranshama
4|izakaya|9803|10851|遊た～ん||이자카야|미나미모리마치|南森町
4|cafe|9998|8973|森のくじら|모리 노 쿠지라|카페·간식|후쿠시마|福島|09:30-20:00|||mori no kujira nokujira
2|curry|6554|10510|味園||음식점|닛폰바시|近鉄日本橋
1|curry|6751|10373|月ふたつ||음식점|닛폰바시|近鉄日本橋||||futatsu
4|ramen|10301|9739|麺家大阪みどう|메냐 오사카 미도우|면 요리|우메다|梅田||||menya osaka midou midou
4|curry|10532|9476|世界のワイン博物館||이탈리안|우메다|大阪梅田|11:00-23:00|||world wine museum nowain
4|cafe|10624|9580|グリル喫茶Ｋ|구리루킷사K|카페·간식|우메다|大阪梅田||||grill k guriru k
4|curry|10253|9781|名代 串揚が 松葉||음식점|우메다|梅田
4|asian|10544|9600|EVEREST TANDOORI||아시안|우메다|大阪梅田
4|curry|10363|9830|マルシン|마루신|음식점|우메다|梅田||||marushin
4|curry|10540|9446|ひょうたんや|효탄야|일식·식당|우메다|大阪梅田||||hyoutanya
4|asian|9914|9747|豪華|후 바|중식|기타신치|北新地||||hu-ba- fuba
4|cafe|9885|9327|丸福珈琲店|마루후쿠 커피점|카페·간식|니시우메다|西梅田
4|curry|9929|9356|Enchante||음식점|니시우메다|西梅田
4|curry|9345|10398|アウェイク|아웨이쿠|음식점|나니와바시|なにわ橋||||awake nakanoshima social eat awake aweiku
4|curry|9337|10308|スモーブロー キッチン ナカノシマ|스모부로 킷친 나카노시마|음식점|요도야바시|淀屋橋||||smorrebrod kitchen nakanoshima smorrebrod kitchen sumoburo kitchin nakanoshima
4|curry|9639|9487|CORONA||음식점|와타나베바시|渡辺橋
4|meat|10517|9477|BBQ33||야키니쿠|우메다|梅田||||bibikyu sanjuusan potomak
4|curry|10585|9770|むさし乃|무사시노|일식·식당|우메다|大阪梅田||||musashino musashi
0|curry|7725|9646|パプリカ食堂 Vegan|파푸리카식당 Vegan|일식·식당|니시오하시|西大橋|11:30-15:00,17:30-22:00|||shizen bar paprika shokudou vegan papurika shokudo vegan papurikashokudou vegan papurika vegan
4|curry|10536|9415|さわら|사와라|일식·식당|오사카|大阪||||uoman group sawara
4|curry|10527|9476|bar-ya Riblin||음식점|우메다|大阪梅田||||baru ya riburin
4|ramen|9887|9784|楼蘭||면 요리|기타신치|北新地
4|izakaya|9790|9890|酒肆 花はな||이자카야|기타신치|北新地||||hana
0|izakaya|7427|10343|肉バルMUU||이자카야|신사이바시|心斎橋||||nikubarmuu barumuu
4|curry|10537|9433|LaCazuelo -rojo-||이탈리안|오사카|大阪
4|cafe|9907|9910|ロイヤルエイト|로이야루에이토|카페·간식|히가시우메다|東梅田||||roiyarueito
4|izakaya|10563|9776|赤白|코하쿠|이자카야|우메다|大阪梅田||||kohaku kouhaku
4|cafe|9358|9824|ホリーズカフェ|호리즈카페|카페·간식|오에바시|大江橋|||d|holly's cafe horizukafe
4|izakaya|10526|9488|世界のビール博物館||이자카야|우메다|大阪梅田||||world beer museum nobiru
4|meat|10457|9461|bib baR||스테이크|오사카|大阪
4|cafe|10583|9568|モンシェリー|몬셰리|카페·간식|우메다|大阪梅田||||monsheri
2|curry|6353|10242|ラケル|라케루|음식점|난바|難波|11:00-22:00|||rakeru
4|curry|10185|9653|つるとんたん|츠루톤탄|음식점|우메다|大阪梅田|10:00-20:00||d|tsurutontan
4|cafe|10319|9880|たねや茶屋|타네야자야|카페·간식|우메다|梅田|10:00-21:00|||taneyajaya taneya
4|curry|10298|9566|サラベス|사라베스|음식점|오사카|大阪|09:00-21:00|||sarabesu
4|izakaya|10499|9799|Tendon Tenkushi Kushikatsu Ishinoya||쿠시카츠|우메다|大阪梅田|||d|h sanbangai
0|cafe|7267|10127|カルビープラス|카루비푸라스|카페·간식|신사이바시|心斎橋||||calbee+ karubipurasu
0|curry|6963|9874|北極星 心斎橋本店|훗쿄쿠세이|음식점|난바|なんば||||hokkyokusei - shinsaibashi hokkyokusei online
1|cafe|6649|9999|カフェ・ド・ラ・ペ|카페・도・라・페|카페·간식|난바|なんば||||kafe do ra pe
4|cafe|10560|9791|ビクター|비쿠타|카페·간식|우메다|大阪梅田||||victor bikuta
4|curry|10476|9742|京都勝牛||음식점|우메다|大阪梅田|||d
4|cafe|10567|9446|Mercedes me DOWNSTAIRS COFFEE||카페·간식|우메다|大阪梅田
4|asian|10573|9564|あつむら|아츠무라|한식|우메다|大阪梅田||||atsumura
4|cafe|10258|9588|バール・デルソーレ|바루・데루소레|카페·간식|오사카|大阪||||bar del sole baru derusore
4|curry|10597|9743|サカトケ乃カミ||일식·식당|우메다|大阪梅田||||sakatoke kami
4|izakaya|10613|9740|口八町||이자카야|우메다|大阪梅田|||d
0|izakaya|7561|10128|鳥貴族|토리키조쿠|야키토리|신사이바시|心斎橋|17:00-29:00||d|torikizoku
2|cafe|6108|10751|ufotable Cafe × マチ★アソビ CAFE|ufotable Cafe × 마치★아소비 CAFE|카페·간식|난바|難波||||ufotable cafe machi asobi cafe
2|curry|5960|10568|上等カレーBR||카레|에비스초|恵美須町||||karebr
4|cafe|10453|9437|AUX BACCHANALES||카페·간식|오사카|大阪
4|sushi|10558|9475|しらすくじら|시라스쿠지라|해산물|우메다|大阪梅田||||shirasukujira
3|ramen|8801|11684|中華そば 辻󠄀|야마멘|라멘|덴마바시|天満橋||||yamamen soba
2|curry|7640|11612|Ayamedo||음식점|다니마치로쿠초메|谷町六丁目
2|okonomi|6542|10395|千房|치보|오코노미·철판|닛폰바시|近鉄日本橋|||d|chibo
3|curry|8715|11761|岡本商店||음식점|덴마바시|天満橋
0|cafe|7156|8547|ダイヤメゾン|다이야메존|카페·간식|니시나가호리|西長堀||||daiya maison daiyamezon
5|curry|4618|9671|じゃんぼ總本店 鶴見橋店|Jumbo 소혼텐|음식점|신이마미야|新今宮||||jumbo sohonten janbo
5|okonomi|4573|9743|一丁お好み焼き||오코노미·철판|신이마미야|新今宮
5|curry|4597|9707|マルタ洋食店|마루타양식점|양식|신이마미야|新今宮||||maruta
5|cafe|4605|9740|こおず|코오즈|카페·간식|신이마미야|新今宮||||koozu
5|curry|4603|9773|むらさき|무라사키|음식점|신이마미야|新今宮||||murasaki
5|curry|4531|9754|一力||음식점|신이마미야|新今宮
5|cafe|4586|9758|喫茶ジョルジオ|킷사조루지오|카페·간식|신이마미야|新今宮||||jorujio
5|asian|4581|9784|中華料理 盛||중식|신이마미야|新今宮
5|curry|4679|9720|奴茶屋||음식점|신이마미야|新今宮|||d
5|okonomi|4833|9788|お好み焼 司|츠카사|오코노미·철판|신이마미야|新今宮||||tsukasa
1|meat|7043|10176|Shogun Burger||버거|난바|なんば
5|curry|4512|11312|一蘭拉麵||음식점|아베노바시|大阪阿部野橋
5|curry|4730|11374|点天||음식점|텐노지|天王寺
0|curry|7438|10343|Viento||음식점|나가호리바시|長堀橋
0|cafe|7338|9717|Cafe ABSINTHE||카페·간식|요쓰바시|四ツ橋||||absinthe jp
3|curry|8278|11229|美祥||음식점|다니마치욘초메|谷町四丁目
3|asian|8359|11595|天天酒家||중식|다니마치욘초메|谷町四丁目
2|curry|6611|10697|タコバーン / 大阪バーン|타코반 / 오사카반|음식점|닛폰바시|日本橋||||octopus burn / osaka burn takoban ban
4|cafe|9687|10385|TeeTa||카페·간식|오에바시|大江橋
2|cafe|6752|11379|パカラ堂||카페·간식|다니마치큐초메|谷町九丁目||||pakara
4|curry|10561|9569|まいどおおきに食堂 芝田食堂|마이도오오키니식당|일식·식당|우메다|大阪梅田||||maido ookini shokudo maidoookini
4|cafe|10604|9410|Cafe&Meal MUJI||카페·간식|우메다|大阪梅田
0|cafe|7157|8553|ことり|코토리|카페·간식|니시나가호리|西長堀||||kotori
4|cafe|10828|10102|幸せのパンケーキ 梅田店|아 Happy Pancake|카페·간식|우메다|大阪梅田||||a happy pancake senopankeki
4|izakaya|10711|9829|カッシーワ|캇시와|이자카야|우메다|大阪梅田||||cassiwa kasshiwa
0|curry|7291|8586|招き猫餡舗||음식점|니시나가호리|西長堀
0|curry|7260|8553|たこ1ぴん|타코1핀|음식점|니시나가호리|西長堀||||tako1pin
5|cafe|4607|10426|ココルーム|코코루무|카페·간식|도부쓰엔마에|動物園前|10:00-19:00|||cocoroom kokorumu
1|curry|7754|11278|和える|아에루|일식·식당|마쓰야마치|松屋町||||aeru eru
5|ramen|5503|10577|なにわ新風||라멘|에비스초|恵美須町|18:00-26:00|||naniwa
4|curry|10550|9448|Mamma Parma||이탈리안|우메다|大阪梅田
0|curry|8356|9773|味蕾||음식점|혼마치|本町
0|cafe|8332|9773|狐狸庵||카페·간식|혼마치|本町
0|cafe|6986|9796|エミュリボン|에뮤리본|카페·간식|난바|大阪難波||||aimyou ribbon aimyouribbon emyuribon
2|cafe|7483|11672|ロシア料理 カフェ・ボーチカ|로시아요리 카페・보치카|카페·간식|다니마치로쿠초메|谷町六丁目||||roshia kafe bochika
4|cafe|9970|9420|cafe boo||카페·간식|니시우메다|西梅田
0|ramen|8350|9597|WHAT'S A SOBAR||소바|혼마치|本町
0|curry|8320|9635|さか蔵||음식점|혼마치|本町||||saka
0|meat|8280|9616|焼肉まるしま 西本町店|야키니쿠마루시마|야키니쿠|혼마치|本町||||marushima
0|izakaya|8275|9616|道楽庵||이자카야|혼마치|本町
3|curry|8724|11444|ササラ|사사라|음식점|덴마바시|天満橋||||sasara
0|curry|8374|9882|上等カレー||카레|혼마치|本町|||d|kare
0|curry|6773|9388|天祥||음식점|JR난바|JR難波
0|curry|6773|9381|八百屋とごはん||음식점|JR난바|JR難波||||togohan
0|cafe|6779|9324|THe RITA COFFEE||카페·간식|JR난바|JR難波
4|curry|10348|9830|洋食&ビール 自由亭||양식|우메다|梅田
3|curry|8428|11469|dhall||카레|다니마치욘초메|谷町四丁目
4|izakaya|9884|9744|居酒屋 北野||이자카야|기타신치|北新地
5|sushi|4750|12251|一貫||스시|데라다초|寺田町
4|cafe|10719|10278|カフェ kinmokusei|카페 kinmokusei|카페·간식|나카자키초|中崎町||||cafe kinmokusei kafe kinmokusei
4|curry|10544|9469|アズーロ・ヴェルドゥーラ|아즈로・베루두라|이탈리안|우메다|大阪梅田||||azuro verudoura
1|curry|6824|10406|Kennyasia||음식점|닛폰바시|近鉄日本橋
0|cafe|7188|10151|GRAM Shinsaibashi||카페·간식|신사이바시|心斎橋
2|curry|6834|11353|GROVE||음식점|다니마치큐초메|谷町九丁目
1|cafe|6594|9669|元町一丁目カフェ||카페·간식|난바|なんば||||kafe
3|curry|8253|11221|よそみ|요소미|카레|다니마치욘초메|谷町四丁目||||yosomi
2|ramen|6055|10510|薫|쿤|라멘|난바|難波||||kun
0|curry|6676|9402|OKI DOKI||음식점|JR난바|JR難波
1|curry|6631|9394|にしかわ|니시카와|음식점|JR난바|JR難波||||nishikawa
1|izakaya|6546|9368|絆||이자카야|JR난바|JR難波
1|izakaya|6553|9367|K-story||이자카야|JR난바|JR難波|||d
1|izakaya|6554|9361|津和野||이자카야|JR난바|JR難波
1|izakaya|6556|9355|こばや|코바야|이자카야|JR난바|JR難波||||kobaya
0|curry|6575|9260|ふら〜っと。カレー家||카레|JR난바|JR難波||||fura tto kare
0|ramen|6569|9250|らーめん製作所 奏||라멘|JR난바|JR難波||||ramen
0|cafe|6585|9205|花邑||카페·간식|JR난바|JR難波
1|cafe|6520|9543|カフェ三番館||카페·간식|JR난바|JR難波||||cafe sambankan kafe
0|curry|7078|9275|good spoon||음식점|사쿠라가와|桜川|||d
5|curry|5803|10430|こておちゃん|코테오찬|일식·식당|에비스초|恵美須町||||koteochan
5|curry|5797|10430|ちきちゃん|치키찬|일식·식당|에비스초|恵美須町||||chikichan
5|cafe|5785|10429|喫茶憩||카페·간식|에비스초|恵美須町
5|curry|5773|10428|華||일식·식당|에비스초|恵美須町
5|curry|5766|10427|智||일식·식당|에비스초|恵美須町
4|curry|10323|9807|マサラ|마사라|카레|우메다|梅田||||masara
4|curry|9906|9838|豚々亭||음식점|기타신치|北新地
4|izakaya|9863|9842|居酒屋 平田||이자카야|기타신치|北新地
4|curry|10592|9767|赤のれん|아카노렌|일식·식당|우메다|大阪梅田||||akanoren noren
4|sushi|10432|9694|うなぎの中庄|우나기 노 나카쇼|해산물|우메다|梅田||||unagi no nakasho unagino
1|cafe|6590|10085|Cafe The Plant Room||카페·간식|난바|なんば
1|cafe|6590|10094|英國屋||카페·간식|난바|なんば|||d
1|meat|6664|10337|力丸 千日前店||야키니쿠|닛폰바시|近鉄日本橋||||kabs800
1|curry|6882|10332|たこ八|타코하치 타코야키|음식점|닛폰바시|近鉄日本橋|10:00-23:00||d|takohachi takoyaki takohachi tako
1|sushi|6878|10254|元禄寿司 道頓堀店|겐로쿠 스시 도톤보리점|스시|난바|なんば|11:00-22:30|||genrokuzusi
2|meat|6461|10349|Brooklyn Mashed Beef & Burger||버거|난바|難波
1|curry|6788|10321|甘蘭||음식점|닛폰바시|近鉄日本橋
1|cafe|6733|10244|Willchá||카페·간식|난바|なんば|||d
4|cafe|10666|10668|賽翁||카페·간식|나카자키초|中崎町|13:00-23:00
1|curry|6408|9837|プコ家||음식점|난바|なんば||||puko
2|asian|6270|10414|Khao man gai kitchen||아시안|난바|難波
1|ramen|6935|10251|神戸牛拉麺 ９１５|코베 라멘|라멘|난바|なんば||||kobe ramen
1|curry|6881|10337|Octopus Balls 道頓堀店||음식점|닛폰바시|近鉄日本橋|11:30-25:00
2|meat|6243|10488|難波肉劇場|Namba 니쿠 게키조우|스테이크|난바|難波||||namba niku gekijou
4|izakaya|10264|10106|大衆酒場ぎふや||이자카야|히가시우메다|東梅田||||gifuya
4|izakaya|10254|10107|横綱 東通り店||이자카야|히가시우메다|東梅田||||4527
4|izakaya|10305|10204|いっとく|잇토쿠|이자카야|히가시우메다|東梅田|||d|ittoku
4|curry|10467|9500|Søsh The Market Bar||음식점|우메다|梅田
2|sushi|6679|10513|大阪うなぎぐみ|오사카우나기구미|해산물|닛폰바시|近鉄日本橋||||osaka unagi gumi unagigumi
0|curry|7230|9804|アイスドッグ|아이스돗구|음식점|요쓰바시|四ツ橋||||ice dog aisudoggu
4|ramen|10348|9840|しんきょう Part 1|신쿄 Part 1|면 요리|우메다|梅田||||shinkyou part 1
4|curry|10528|9419|Motta Porteno||양식|오사카|大阪||||caminoco
4|ramen|9848|9857|虎ノ王 大阪駅前第二ビル店||면 요리|기타신치|北新地|11:00-22:30|||no biru
4|curry|10489|9041|新三浦|신 미우라|일식·식당|오사카|大阪||||shin-miura
5|okonomi|5431|11413|okonomiyaki takara||오코노미·철판|시텐노지마에|四天王寺前夕陽ヶ丘
5|ramen|5058|10658|あぶらや|아부라야|면 요리|도부쓰엔마에|動物園前|07:00-19:30|||aburaya
5|curry|5177|10612|ジャンボ釣船 つり吉||음식점|도부쓰엔마에|動物園前|||d|janbo tsuri
2|curry|6479|10590|大源味噌||음식점|닛폰바시|日本橋||||daigen miso
2|cafe|6887|10555|フクロウカフェ|후쿠로우카페|카페·간식|닛폰바시|日本橋||||cafe lucky owl fukuroukafe
4|sushi|10061|10042|すし渡|스시 와타리|스시|히가시우메다|東梅田||||sushi watari sushi
1|curry|6930|10188|しゃぶしゃぶ温野菜||일식·식당|난바|なんば|||d|shabushabu
4|izakaya|10055|10045|さしすせそ|사시스세소|이자카야|히가시우메다|東梅田||||sa shi su se so sashisuseso
4|sushi|10268|10250|魚心||스시|히가시우메다|東梅田|||d|uoshin うおしん
4|curry|9907|9957|ダイヤモンドカリー|다이야몬도카리|카레|히가시우메다|東梅田|11:00-20:30|||diamond curry daiyamondokari
4|izakaya|9907|9936|マキシ亭||이자카야|히가시우메다|東梅田||||makishi
4|izakaya|9907|9941|徳田酒店||이자카야|히가시우메다|東梅田|||d
4|curry|9900|9814|コロンボ|코론보|음식점|기타신치|北新地||||colombo koronbo
4|ramen|9869|9842|麺屋7.5Hz 梅田店|멘야7.5Hz|면 요리|기타신치|北新地
0|izakaya|8230|9639|蛸のつぼ||이자카야|혼마치|本町||||notsubo
0|izakaya|8233|9596|ごん田||이자카야|혼마치|本町||||gon
0|izakaya|8263|9670|餃子酒場マル餃||이자카야|혼마치|本町||||maru
0|curry|8233|9641|つるまる饂飩||음식점|혼마치|本町|||d|tsurumaru
0|ramen|8263|9664|横浜家系ラーメン幸来家||라멘|혼마치|本町||||ramen
0|izakaya|8230|9657|串ばか||이자카야|혼마치|本町||||baka
0|izakaya|8305|9653|いっぱい|잇파이|이자카야|혼마치|本町||||ippai
0|meat|8304|9630|炭火焼肉 HOんMACHI|스미비야키니쿠 HO은MACHI|야키니쿠|혼마치|本町
0|curry|8275|9526|RICH GARDEN||음식점|혼마치|本町|||d
0|cafe|8260|9625|TONTON||카페·간식|혼마치|本町
0|curry|8278|9650|大阪ハラルムガル|오사카하라루무가루|음식점|혼마치|本町||||osaka halal mughal hararumugaru
0|izakaya|8305|9644|のりを|노리오|이자카야|혼마치|本町|||d|norio
0|izakaya|8305|9636|ひびき屋|히비키야|이자카야|혼마치|本町||||hibiki
0|izakaya|8300|9535|はれるや|하레루야|이자카야|혼마치|本町||||hareruya
0|cafe|8298|9562|Daily REPUBLIC||카페·간식|혼마치|本町
0|izakaya|8304|9661|おくまん|오쿠만|이자카야|혼마치|本町|||d|okuman
4|cafe|9901|9217|Holly's Café||카페·간식|니시우메다|西梅田|||d
4|curry|9957|9204|隨緑亭||음식점|니시우메다|西梅田
4|curry|9939|9200|エスカーレ|에스카레|음식점|니시우메다|西梅田||||escale esukare
4|izakaya|9690|9163|炉とマタギ||이자카야|후쿠시마|福島||||tomatagi
4|sushi|9693|9161|井津長||스시|후쿠시마|福島
0|curry|7105|9923|Mago San -Okinomiyaki et tamago||음식점|신사이바시|心斎橋
0|cafe|7994|9983|public||카페·간식|혼마치|本町
0|curry|7977|9964|Kitchen HARU||음식점|혼마치|本町
0|izakaya|7963|9965|Go37||이자카야|혼마치|本町
0|izakaya|7965|9961|洋風酒場 STANDARD OSAKA||이자카야|혼마치|本町
0|cafe|7913|9913|HARZ||카페·간식|혼마치|本町
0|curry|7853|9911|GARB||음식점|신사이바시|心斎橋
0|curry|7796|9913|空色COLOR||음식점|신사이바시|心斎橋
0|izakaya|7711|9627|とびた|토비타|이자카야|니시오하시|西大橋||||tobita
0|izakaya|7721|9606|もだん|모단|이자카야|니시오하시|西大橋||||modan
0|curry|7683|9413|yobareya||음식점|니시오하시|西大橋
0|curry|8443|9767|ETXOLA||음식점|혼마치|本町
0|curry|8410|9769|CALENDAR||음식점|혼마치|本町
0|curry|8445|9726|元|겐|음식점|혼마치|本町||||gen
0|izakaya|8445|9740|優||이자카야|혼마치|本町
0|izakaya|8445|9746|リラ|리라|이자카야|혼마치|本町||||rira
0|izakaya|8445|9753|鬼酔||이자카야|혼마치|本町
0|curry|8458|9761|gastroteka bimendi||음식점|혼마치|本町
4|cafe|9748|9355|あまでお|아마데오|카페·간식|니시우메다|西梅田||||amadeo
4|cafe|9695|9384|NITO||카페·간식|니시우메다|西梅田
4|cafe|10381|9518|Komin Cafe||카페·간식|오사카|大阪
2|cafe|6878|11368|富亭カフェ||카페·간식|다니마치큐초메|谷町九丁目||||kafe
0|curry|8341|9773|LE CoMPTOIR du goût||음식점|혼마치|本町
0|izakaya|6920|9237|花木肉店||이자카야|사쿠라가와|桜川
0|cafe|7027|9375|吉招||카페·간식|사쿠라가와|桜川||||kictshow
0|izakaya|7024|9384|このむ|코노무|이자카야|사쿠라가와|桜川||||konomu
0|cafe|7048|9360|café de Pal||카페·간식|사쿠라가와|桜川
0|cafe|7293|9407|ローストン|로스톤|카페·간식|요쓰바시|四ツ橋||||rosuton
0|curry|7356|9230|MOUTON||음식점|니시오하시|西大橋
0|cafe|7353|8992|ワルン|와룬|카페·간식|니시나가호리|西長堀||||warung warun
4|asian|9355|9611|妻家房||한식|와타나베바시|渡辺橋
4|curry|9344|9593|インデアンカレー|인데안카레|카레|와타나베바시|渡辺橋|||d|indian curry indeankare
4|izakaya|9333|9594|麒麟のまち||이자카야|와타나베바시|渡辺橋||||nomachi
4|izakaya|9365|9610|遊遊||이자카야|와타나베바시|渡辺橋|11:00-15:00,17:00-23:00
4|ramen|9363|9590|千万喜||우동|와타나베바시|渡辺橋
4|sushi|9353|9591|魚がし日本一||스시|와타나베바시|渡辺橋||||gashi
4|curry|9335|9616|PRONT IL BAR||음식점|와타나베바시|渡辺橋
4|cafe|9334|9625|REGALO||카페·간식|와타나베바시|渡辺橋
4|izakaya|9345|9636|HUB 中之島フェスティバルプラザ店||이자카야|와타나베바시|渡辺橋||||pub hub hub fesutibarupuraza
4|curry|9344|9622|SALAD FIGHT||음식점|와타나베바시|渡辺橋
4|cafe|9366|9618|靖一郎豆乳&cafe||카페·간식|와타나베바시|渡辺橋
4|izakaya|9325|9566|藤よし||이자카야|와타나베바시|渡辺橋||||yoshi
4|curry|9339|9576|福知山ちゃった||음식점|와타나베바시|渡辺橋||||chatta
4|ramen|9343|9575|ストライク軒 中之島フェスティバルプラザ店|Strike 켄|라멘|와타나베바시|渡辺橋||||strike ken sutoraiku fesutibarupuraza
4|meat|9353|9574|シーガルダイナー 中之島店|시가루다이나|버거|와타나베바시|渡辺橋||||seagull diner shigarudaina
4|ramen|10050|10043|しぇからしか|셰카라시카|라멘|히가시우메다|東梅田||||shekara sheka shekarashika
4|izakaya|9905|9827|新・酒場なじみ野||이자카야|기타신치|北新地|14:00-23:00||d|friendly co najimi
4|curry|9914|9813|グリル北斗星|구리루 호쿠토세이|일식·식당|기타신치|北新地||||grill hokutosei guriru hokutosei guriru
4|izakaya|10144|10009|Andre||이자카야|히가시우메다|東梅田
4|sushi|9988|10051|立ち食い鮨 謹賀 お初天神店||스시|히가시우메다|東梅田
4|izakaya|9897|9936|新・酒場なじみ野||이자카야|히가시우메다|東梅田|14:00-23:00||d|friendly co najimi
4|meat|9935|9882|ゼッテリア ディアモール大阪店|젯테리아|버거|히가시우메다|東梅田||||zetteria zetteria diamoru
4|izakaya|10209|10126|直福|나오후쿠|이자카야|히가시우메다|東梅田|11:00-23:00|||naofuku
4|cafe|10388|9838|ニューYC|뉴YC|카페·간식|우메다|梅田||||nyuyc
2|izakaya|6657|10549|てじや|테지야|이자카야|닛폰바시|近鉄日本橋||||tejiya
4|izakaya|10824|10446|惣菜バル たべり||이자카야|나카자키초|中崎町||||baru taberi
0|curry|8409|9904|QUATTRO||음식점|혼마치|本町
0|curry|8387|9846|Q.T.8||음식점|혼마치|本町
0|izakaya|8404|9826|うちわや|우치와야|이자카야|혼마치|本町||||uchiwaya
0|ramen|8409|9825|蕎麦や||소바|혼마치|本町
0|curry|8417|9826|初中後||음식점|혼마치|本町
4|asian|10484|9903|東春閣|토슌카쿠|중식|우메다|大阪梅田|11:00-22:00|||toushunkaku
4|ramen|10015|8972|西梅田らんぷ||라멘|후쿠시마|福島||||ranpu
0|curry|8329|9514|そばよし|소바요시|음식점|혼마치|本町|||d|sobayoshi
0|cafe|8358|9578|FLOU CAFE||카페·간식|혼마치|本町
0|izakaya|8360|9649|酒場とらず|사카바토라즈|이자카야|혼마치|本町||||torazu
0|izakaya|8346|9617|鳥貴族|토리키조쿠|야키토리|혼마치|本町|||d|torikizoku
0|izakaya|8354|9535|鳥ちょうちん||이자카야|혼마치|本町||||chouchin
0|curry|8332|9829|てんぐ屋|텐구야|음식점|혼마치|本町||||honmachi tengu
0|asian|8326|9828|Siddartha||아시안|혼마치|本町
0|curry|8318|9829|味べい||음식점|혼마치|本町||||bei
0|izakaya|8306|9829|凡座||이자카야|혼마치|本町
0|meat|8296|9829|炭火焼肉あぐら|스미비야키니쿠아구라|야키니쿠|혼마치|本町||||tran's kitchen agura
0|izakaya|8286|9897|木温||이자카야|혼마치|本町
0|curry|8315|9895|志可||음식점|혼마치|本町
0|curry|8313|9904|MANUKA||음식점|혼마치|本町
0|izakaya|8285|9872|西海||이자카야|혼마치|本町
4|curry|9883|10825|ウオマチ|우오마치|일식·식당|미나미모리마치|南森町||||uomachi
4|curry|9894|10741|ソラマメ食堂|소라마메식당|일식·식당|미나미모리마치|南森町||||soramame
4|izakaya|9887|10739|どん呑||이자카야|미나미모리마치|南森町||||don
0|curry|8112|9612|DECO||음식점|혼마치|本町
0|izakaya|8217|9497|吾作どん||이자카야|혼마치|本町|||d|don
0|asian|8211|9374|中華料理 華||중식|혼마치|本町
4|curry|10320|9799|はなだこ|하나다코|음식점|우메다|梅田||||hanadako
0|asian|8246|9447|ベトナム屋ヨー!|베토나무야요!|아시안|혼마치|本町||||dzo! betonamu yo
0|sushi|8256|9426|海鮮グリル遊食・喝||해산물|혼마치|本町||||yusyoku・katu guriru
0|curry|8234|9369|ポップ・ア・ココ|폿푸・아・코코|음식점|혼마치|本町||||pop a coco poppu a koko
0|ramen|8238|9368|ラーメンつけ麺 笑福||라멘|혼마치|本町||||shoufuku fu koku ramentsuke
0|izakaya|8307|9453|中も津屋||이자카야|혼마치|本町
0|curry|8288|9408|まろ亭||음식점|혼마치|本町||||maro
0|izakaya|8274|9408|立呑みキッチンスタジアム|타치노미킷친스타지아무|이자카야|혼마치|本町||||mikitchinsutajiamu
4|cafe|10095|9882|タシロ コーヒー ロースターズ|타시로 코히 로스타즈|카페·간식|히가시우메다|東梅田||||tashiro kohi rosutazu
4|meat|10071|9917|シェイクシャック|셰이쿠샷쿠|버거|히가시우메다|東梅田|10:00-22:00|||shake shack sheikushakku
4|cafe|10145|9806|コスメキッチンアダプテーション|코스메킷친아다푸테숀|카페·간식|우메다|大阪梅田||||cosme kitchen adaptation kosumekitchinadaputeshon
4|cafe|10134|9831|喫茶館 英國屋倶楽部||카페·간식|우메다|大阪梅田
4|cafe|10138|9814|カフェ モロゾフ|카페 모로조후|카페·간식|우메다|大阪梅田||||cafe morozoff kafe morozofu
4|curry|9709|10390|衣笠||음식점|오에바시|大江橋
0|curry|7997|9925|大衆食堂 Hiza-Koshi||일식·식당|혼마치|本町
0|cafe|7997|9917|ann||카페·간식|혼마치|本町
4|curry|9707|10199|地鶏 専門店 マルエ||음식점|오에바시|大江橋||||marue
4|cafe|10938|10343|うさぎカフェ|우사기카페|카페·간식|나카자키초|中崎町|13:00-17:00|||usagikafe
4|cafe|10934|10343|KAYA cafe||카페·간식|나카자키초|中崎町
4|cafe|10922|10345|ma-jo cafe||카페·간식|나카자키초|中崎町
4|cafe|10770|10390|ててりあ|테테리아|카페·간식|나카자키초|中崎町|11:30-24:00|||teteria
4|izakaya|9853|9818|居酒屋 きんやま|이자카야 킨야마|이자카야|기타신치|北新地|11:00-23:30|||kinyama
4|curry|9630|9418|地鶏旬菜 心水||음식점|와타나베바시|渡辺橋
4|curry|9628|9399|ファミーユ|파미유|음식점|와타나베바시|渡辺橋||||famiyu
4|curry|9626|9411|堂島かつの||음식점|와타나베바시|渡辺橋||||katsuno
4|curry|9626|9406|ラ・クレール|라・쿠레루|음식점|와타나베바시|渡辺橋||||ra kureru
4|curry|9621|9410|Osteria da Paolo||이탈리안|와타나베바시|渡辺橋|11:30-14:30,17:30-22:30
4|okonomi|9598|9400|鉄板料理堂島||오코노미·철판|와타나베바시|渡辺橋
4|curry|9602|9399|花様|카 요우|음식점|와타나베바시|渡辺橋|11:30-24:00|||ka-you
4|izakaya|9637|9470|有酒魚ぐあん|구안|이자카야|와타나베바시|渡辺橋||||guan
4|curry|9626|9453|和しん||음식점|와타나베바시|渡辺橋||||shin
4|curry|9570|9426|AMA-LUR||음식점|와타나베바시|渡辺橋
4|curry|9573|9439|磯一||음식점|와타나베바시|渡辺橋
4|cafe|9569|9419|コバヤシ|코바야시|카페·간식|와타나베바시|渡辺橋||||kobayashi
0|izakaya|8263|9509|酒場かん家||이자카야|혼마치|本町||||kan
0|izakaya|8278|9510|おばんざい ゆかや|오반자이 유카야|이자카야|혼마치|本町||||obanzai yukaya
0|izakaya|8267|9510|市松庵||이자카야|혼마치|本町
0|izakaya|8266|9505|いちりん|이치린|이자카야|혼마치|本町||||ichirin
0|curry|8282|9524|ビストロ ポップ ア ココ|비스토로 폿푸 아 코코|프렌치|혼마치|本町||||bistro pop a coco bisutoro poppu a koko
4|izakaya|9852|9860|肴屋 あしか|아시카|이자카야|기타신치|北新地||||ashika
0|curry|7141|8847|南堀江食堂||일식·식당|니시나가호리|西長堀
0|izakaya|7141|8585|たっちゃん|탓찬|이자카야|니시나가호리|西長堀||||tatchan
4|ramen|9631|9453|麻辣担々麺 堂島||면 요리|와타나베바시|渡辺橋
3|asian|8624|11562|シダラタ|시다라타|아시안|덴마바시|天満橋|||d|siddartha shidarata
3|ramen|8622|11562|あげは|아게하|라멘|덴마바시|天満橋||||ageha
4|izakaya|9683|9369|くすの木||이자카야|와타나베바시|渡辺橋||||kusuno
4|curry|9722|9426|Orobianco OSTERIA||음식점|니시우메다|西梅田|11:30-23:00
4|curry|9730|9451|T&C WineSalon||음식점|니시우메다|西梅田
4|cafe|9922|9462|梅田コーヒー院|우메다 커피 인|카페·간식|니시우메다|西梅田||||umeda coffee in
4|cafe|10630|9952|Butter 茶屋町店||카페·간식|우메다|大阪梅田
4|meat|10435|10140|いきなり！ステーキ|이키나리!스테키|스테이크|우메다|大阪梅田|||d|ikinari steak ikinari suteki
4|izakaya|10078|10068|杉玉|스기타마|이자카야|히가시우메다|東梅田|||d|sugitama
4|izakaya|10344|9788|立呑み うめや|타치노미 우메야|이자카야|우메다|梅田||||umeya mi umeya
4|ramen|10019|9915|煮干しらーめん 玉五郎||라멘|히가시우메다|東梅田|11:00-23:00||d|shiramen
4|cafe|10103|10564|natural kitchen めだか 2号店|natural kitchen 메다카|카페·간식|히가시우메다|東梅田||||shin medaka natural kitchen medaka 2
4|curry|10154|10522|瓦そば すずめ||일식·식당|히가시우메다|東梅田||||k suzume soba suzume
4|cafe|9637|9635|Nuts Day||카페·간식|기타신치|北新地
4|cafe|10550|9998|Eggs ‘n Things 梅田茶屋町店||카페·간식|우메다|大阪梅田
4|izakaya|9651|9528|UMEDA CHU-HI 35||이자카야|기타신치|北新地
4|curry|10377|9833|新喜楽||일식·식당|우메다|梅田
4|curry|10371|9835|えき亭|에키테이|음식점|우메다|梅田||||ekitei eki
4|meat|10015|9908|グリル欧風軒||스테이크|히가시우메다|東梅田||||guriru
4|izakaya|10315|9587|Craft Beer Market||이자카야|오사카|大阪|11:00-24:00
4|izakaya|9722|9378|中華バル堂島||이자카야|니시우메다|西梅田|17:30-22:30|||baru
4|asian|10646|9785|鶏の諺 阪急梅田店||중식|우메다|大阪梅田||||saba6
4|ramen|10381|10249|揚子江ラーメン名門||라멘|우메다|大阪梅田||||ramen
4|cafe|10379|9783|Mior||카페·간식|우메다|梅田
0|ramen|7664|10789|牛骨王||면 요리|나가호리바시|長堀橋
4|curry|10315|10270|堂山食堂||일식·식당|히가시우메다|東梅田|||d
4|cafe|10383|9785|Bell||카페·간식|우메다|梅田
4|curry|10841|9891|SOLVIVA||음식점|우메다|大阪梅田
4|curry|10553|10040|リストランテ 翔21||이탈리안|우메다|大阪梅田||||risutorante 21
4|curry|10533|9997|WHARF||이탈리안|우메다|大阪梅田
2|cafe|7639|11577|Le Havre||카페·간식|다니마치로쿠초메|谷町六丁目
0|cafe|7741|9155|珈琲苑||카페·간식|니시오하시|西大橋
0|cafe|7741|9150|べつばら|베츠바라|카페·간식|니시오하시|西大橋||||betsubara
1|izakaya|6558|10224|バルバレスコ 難波店|바루바레스코|이자카야|난바|なんば||||barubaresuko
4|cafe|10453|10307|豆吉||카페·간식|나카자키초|中崎町
0|ramen|8261|9660|やまなからーめん|야마나카라멘|라멘|혼마치|本町||||yamanakaramen
0|izakaya|8264|9659|お燗やまなか||이자카야|혼마치|本町||||o yamanaka
3|cafe|8718|11443|MUC||카페·간식|덴마바시|天満橋
4|curry|10261|9990|ピヨ|피요|카레|히가시우메다|東梅田||||piyo
4|izakaya|9357|9573|WINEHALL GLAMOUR 中之島店||이자카야|와타나베바시|渡辺橋
4|izakaya|10459|10296|創菜酒房おん Umeda店||이자카야|나카자키초|中崎町||||on umeda
4|ramen|10426|10141|揚子江ラーメン|요스코라멘|라멘|우메다|大阪梅田|||d|ramen
4|izakaya|9915|9935|マルリキ|마루리키|이자카야|히가시우메다|東梅田||||maruriki
4|curry|10472|10318|京風 青山||일식·식당|나카자키초|中崎町
4|okonomi|10374|10003|Yama Chan||타코야키|우메다|梅田
4|ramen|9915|9931|めん次郎||면 요리|히가시우메다|東梅田||||men
4|curry|10385|10114|九州うまか||일식·식당|우메다|大阪梅田||||kyushu umaka cosmicdiner umaka
5|curry|5890|10496|日本橋五丁目食堂||일식·식당|에비스초|恵美須町
5|curry|5883|10535|やまぐち|야마구치|음식점|에비스초|恵美須町|||d|yamaguchi
5|curry|5901|10540|ミニッツ デリ|미닛츠 데리|음식점|에비스초|恵美須町||||minittsu deri
4|izakaya|10465|10136|Three Field||이자카야|우메다|大阪梅田
4|cafe|10455|10326|Jazz On Top||카페·간식|나카자키초|中崎町||||jazuontoppu
5|cafe|4155|11244|パルファン|파루판|카페·간식|아베노|阿倍野|11:30-21:00|||parufan
4|curry|9883|10833|舵||음식점|미나미모리마치|南森町
4|curry|9596|9694|雅しゅとうとう||음식점|기타신치|北新地||||shutoutou
5|ramen|5782|11037|龍麺坊||면 요리|시텐노지마에|四天王寺前夕陽ヶ丘||||ryumembou
2|cafe|6181|11120|こころひかる|코코로히카루|카페·간식|시텐노지마에|四天王寺前夕陽ヶ丘||||kokorohikaru
2|ramen|6228|11071|天下一品|텐카잇핀|라멘|시텐노지마에|四天王寺前夕陽ヶ丘|||d|tenkaippin
5|izakaya|4914|12313|藤平|토베|이자카야|데라다초|寺田町||||tobe
4|curry|10352|9817|おおさかぐりる|오오사카구리루|음식점|우메다|梅田|11:00-23:00|||osaka grill osaka guriru oosakaguriru
4|sushi|10386|9807|梅田 吉野||스시|우메다|梅田
4|curry|9951|9397|リストランテ ル・ミディ ひらまつ|리스토란테 루・미디 히라마츠|이탈리안|니시우메다|西梅田||||ristorante le midi hiramatsu risutorante ru midi hiramatsu
4|cafe|10493|9887|フレッズカフェ|후렛즈카페|카페·간식|우메다|大阪梅田||||fred's cafe furezzukafe
4|izakaya|10061|10057|オハツ商店|오하츠 쇼텐|이자카야|히가시우메다|東梅田||||ohatsu shoten ohatsu
5|cafe|5452|11390|Hyakka||카페·간식|시텐노지마에|四天王寺前夕陽ヶ丘
2|ramen|6666|10920|麺屋 青空||면 요리|닛폰바시|日本橋
4|sushi|10385|9801|しおや本店|시오야본점|해산물|우메다|梅田|11:00-23:00|||shioyahonten kk shioya shioya
5|ramen|4980|12287|麺屋 茜||면 요리|데라다초|寺田町
1|curry|6317|9815|JUNGLE Namba||음식점|난바|難波
5|cafe|4571|9898|甘党・喫茶ハマヤ||카페·간식|신이마미야|新今宮||||hamaya
5|curry|4656|10189|ごはん屋ほまれ|고한야호마레|일식·식당|도부쓰엔마에|動物園前||||gohan homare
5|curry|4913|10201|大寅食堂||일식·식당|신이마미야|新今宮
5|ramen|4819|10172|きらく|키라쿠|면 요리|도부쓰엔마에|動物園前|||d|kiraku
5|curry|4873|10254|キッチンはぎちゃ|킷친하기차|일식·식당|도부쓰엔마에|動物園前||||kitchinhagicha
5|ramen|4936|11830|和匠||면 요리|텐노지|天王寺
0|curry|8158|9911|ヨツバカリー|요츠바카리|카레|혼마치|本町||||yotsubakari
1|meat|6704|9701|焼肉 力丸 なんば湊町店||야키니쿠|난바|大阪難波||||nanba
4|izakaya|9848|9950|新世界串カツ からさき|신세카이쿠시카츠 카라사키|쿠시카츠|기타신치|北新地||||katsu karasaki
2|cafe|6435|10301|しらたま|시라타마|카페·간식|난바|難波||||shiratama
4|meat|10708|9810|甘太郎|아마타로|야키니쿠|우메다|大阪梅田|||d|amataro amatarou
4|cafe|10372|9830|ドリヤード|도리야도|카페·간식|우메다|梅田||||dryad doriyado
1|izakaya|6610|10226|甘太郎||이자카야|난바|なんば|||d
2|curry|7502|11534|橋の湯食堂|하시노유 SYOKUDO|일식·식당|다니마치로쿠초메|谷町六丁目||||hashinoyu syokudo
0|asian|7277|9647|餃子の王将|교자노 오쇼|교자|요쓰바시|四ツ橋|||d|gyoza no ohsho
0|curry|7402|9431|BINDU 北堀江店||카레|니시오하시|西大橋
4|curry|10812|9734|勝男|카츠오|일식·식당|우메다|大阪梅田|||d|katsuo
0|cafe|7419|9699|Hapje||카페·간식|요쓰바시|四ツ橋
0|curry|6982|9192|BEARS TABLE||음식점|사쿠라가와|桜川
4|curry|10164|9627|四六時中||일식·식당|우메다|大阪梅田
4|curry|10391|10481|ビノシュ|비노슈|이탈리안|나카자키초|中崎町||||binoche binoshu
4|meat|9700|9599|OUTBACK STEAKHOUSE||스테이크|기타신치|北新地
0|curry|7350|10526|文蔵||음식점|나가호리바시|長堀橋
1|sushi|7349|10537|とらふぐ城||해산물|나가호리바시|長堀橋||||torafugu
0|curry|7377|10538|SHANI*MUNI||음식점|나가호리바시|長堀橋
1|curry|7326|10545|OTTO LEGNO||음식점|나가호리바시|長堀橋
1|cafe|7324|10524|カナール|카나루|카페·간식|나가호리바시|長堀橋||||kanaru
0|curry|7369|10538|PESCE ROSSO||음식점|나가호리바시|長堀橋
0|curry|7397|10538|天平||음식점|나가호리바시|長堀橋
1|curry|7345|10614|肉ya!||음식점|나가호리바시|長堀橋
4|cafe|10407|9913|カフェ・ド・ココリコ|카페・도・코코리코|카페·간식|우메다|梅田||||kafe do kokoriko
5|meat|4534|10219|やまき 今池店 (ホルモン串)||야키니쿠|도부쓰엔마에|動物園前||||yamaki horumon
5|meat|4871|10595|たつ屋（ホルモン鍋）||야키니쿠|도부쓰엔마에|動物園前||||tatsu horumon
5|meat|4959|10339|権兵衛（ホルモン焼きそば）||야키니쿠|신이마미야|新今宮駅前||||horumon kisoba
5|curry|4548|10292|おでん深川 (おでん)||음식점|도부쓰엔마에|動物園前||||oden oden
5|meat|4712|10402|マルフク (ホルモン・豚足)||야키니쿠|도부쓰엔마에|動物園前||||marufuku horumon
5|curry|4562|10141|霧島の豚鳥店（網焼き）||음식점|도부쓰엔마에|動物園前
5|curry|4543|10171|薬味堂（カレー）|카레 야쿠미도|카레|도부쓰엔마에|動物園前||||curry yakumido yakumido kare
5|curry|4556|10046|花の山||음식점|도부쓰엔마에|動物園前
5|izakaya|5150|10613|近江屋 本店(ふわふわ串カツ)||쿠시카츠|도부쓰엔마에|動物園前||||fuwafuwa katsu
5|curry|5125|10561|大衆食堂あづま||일식·식당|도부쓰엔마에|動物園前||||azuma
5|meat|4774|10332|マルフク 本店(ホルモン焼き)||야키니쿠|도부쓰엔마에|動物園前||||marufuku horumon ki
5|cafe|4693|11355|ツリーカフェ|츠리카페|카페·간식|텐노지|天王寺||||tsurikafe
0|cafe|8281|10460|TRIBECA||카페·간식|사카이스지혼마치|堺筋本町
3|curry|8445|10930|明治亭||음식점|사카이스지혼마치|堺筋本町
4|asian|9865|9968|金明飯店||중식|히가시우메다|東梅田|||d
1|asian|6869|9810|Gyozaoh!||교자|난바|大阪難波
4|cafe|10682|10206|cafe太陽ノ塔 GREEN WEST|타이요 노 토우 Green West|카페·간식|나카자키초|中崎町||||taiyo no tou green west
0|curry|7506|10460|さち福や クリスタ長堀店||음식점|나가호리바시|長堀橋||||sachi ya kurisuta
0|cafe|7266|9555|CAFE FLORIAN||카페·간식|요쓰바시|四ツ橋
4|curry|9871|9676|spice32||카레|기타신치|北新地
4|curry|9871|9655|カレーショップ ミクロ|카레숏푸 미쿠로|카레|기타신치|北新地||||micro kareshoppu mikuro
4|asian|9855|9751|金明飯店||중식|기타신치|北新地|||d
2|curry|6050|10553|海賊や||음식점|난바|難波
3|curry|8520|11761|ごはんや 谷町2丁目 食堂||일식·식당|다니마치욘초메|谷町四丁目||||gohanya 2
0|curry|8289|10442|憩家||음식점|사카이스지혼마치|堺筋本町
3|curry|8749|11302|かがり火||음식점|덴마바시|天満橋||||kagari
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
0|ramen|8279|10538|麺匠 桂邸||면 요리|사카이스지혼마치|堺筋本町
0|curry|7866|10182|CALAYER||음식점|신사이바시|心斎橋
0|izakaya|7846|10252|宮崎郷土料理 どぎゃん 心斎橋店|미야자키 Regional Cuisine 도갼|이자카야|신사이바시|心斎橋||||miyazaki regional cuisine dogyan dogyan
0|curry|7847|10164|お手軽天ぷら処 天神|오테가루 Tempura Place 텐진|일식·식당|신사이바시|心斎橋||||otegaru tempura place tenjin o pura
0|meat|7850|10248|とん平 丼池店|톤페이|돈카츠|신사이바시|心斎橋||||tonpei ton
0|curry|7852|10248|鶏motto 心斎橋店|토리못토 신사이바시텐|일식·식당|신사이바시|心斎橋||||torimotto shinsaibashiten
0|curry|7835|10233|スタイリッシュグリル Tyu|스타이릿슈구리루 Tyu|음식점|신사이바시|心斎橋||||stylish grill tyu sutairisshuguriru tyu
0|curry|7830|10237|ひもの野郎 南船場店|히모노야로|일식·식당|신사이바시|心斎橋||||himonoyaro himono
0|izakaya|7826|10234|和座わざ|와자와자|야키토리|신사이바시|心斎橋||||wazawaza waza
0|curry|7794|10250|そらねいろ|소라네이로|일식·식당|신사이바시|心斎橋||||soraneiro
0|ramen|7790|10250|本町製麺所 天|혼마치 Seimenjyo 텐|면 요리|신사이바시|心斎橋||||honmachi seimenjyo ten
0|cafe|7822|10233|Monde Cafe||카페·간식|신사이바시|心斎橋
0|cafe|7809|10229|和風カフェ はらいそ|자파네세 Style 카페 파라이소|카페·간식|신사이바시|心斎橋||||japanese style cafe paraiso kafe haraiso
0|asian|7812|10229|中華料理 華門||중식|신사이바시|心斎橋
0|izakaya|7791|10228|居酒屋 十兵衛||이자카야|신사이바시|心斎橋||||izakaya jyube
0|ramen|7787|10228|せんば幸梅|센바 코바이|우동|신사이바시|心斎橋||||senba koubai senba
0|curry|7765|10249|船場虎島|센바 토라시마|일식·식당|신사이바시|心斎橋||||senba torashima
0|ramen|7896|10251|新幸梅|신코바이|우동|혼마치|本町||||shinkoubai
3|ramen|7895|11688|麺とかき氷 ドキャン 谷四店|Noodle and Shaved Ice 도갼|면 요리|다니마치욘초메|谷町四丁目||||noodle and shaved ice dogyan tokaki dokyan
0|ramen|7864|10664|カレーうどん 得正 博労町店|카레 우동 토쿠마사|우동|사카이스지혼마치|堺筋本町||||curry udon tokumasa kareudon
0|sushi|7868|10251|いっちょう 北心斎橋店|잇초우|스시|신사이바시|心斎橋||||iccho itchou
0|meat|7989|10613|KATSU 華|카츠 하나|돈카츠|사카이스지혼마치|堺筋本町||||katsu hana
0|curry|7537|10150|Beer & Wine ニューミュンヘン|Beer & Wine 뉴뮨헨|음식점|신사이바시|心斎橋||||beer & wine new munchen beer wine nyumyunhen
0|curry|7485|10119|エル・パンチョ|에루・판초|양식|신사이바시|心斎橋||||el pancho eru pancho
0|izakaya|7418|10181|串カツ専門店 カラっと|쿠시카츠 카랏토|쿠시카츠|신사이바시|心斎橋||||kushikatsu karatto katsu karatto
0|izakaya|6956|9743|ニューライト|뉴라이토|쿠시카츠|난바|大阪難波||||new light nyuraito
2|meat|6417|10621|とんかつ 吉兆|킷초우|돈카츠|닛폰바시|日本橋||||kicchou tonkatsu
1|ramen|6756|10235|中華そば ふじい 難波千日前店|추카소바 후지이 난바센니치마에점|라멘|난바|なんば||||fujii ra men soba fujii
1|sushi|6792|10326|坂町の天丼||해산물|닛폰바시|近鉄日本橋||||sakamachiーnoーtendon (shop of tendon)
2|ramen|6290|10415|大阪大勝軒 日本橋店|오사카 타이쇼켄|라멘|난바|難波|11:30-22:00|||osaka taishouken
1|ramen|6524|10196|なんばうどん|난바우돈|우동|난바|難波|07:00-24:00|||namba udon nanbaudon
2|ramen|6353|10476|なみ一|나미이치|소바|난바|難波||||namiichi nami
1|asian|6511|9983|ぎょうざ専門店2号店||중식|난바|なんば|17:00-24:00|||gyouza 2
2|curry|6303|10391|カレー堂 難波店||카레|난바|難波||||currydou kare
2|ramen|6656|10778|御食事処 あさひ|아사히|면 요리|닛폰바시|日本橋||||asahi
1|ramen|6733|10388|千日前 やすだや 本店|센니치마에 야스다야 본점|라멘|닛폰바시|近鉄日本橋||||yasudaーya yasudaya
5|ramen|5729|10552|きりん寺 大阪総本店|키린지|라멘|에비스초|恵美須町|11:30-16:30,18:00-22:00|||kirinji suzume group kirin
2|curry|6210|10540|カレー食堂マッハ|카레식당맛하|카레|난바|難波||||kare mahha
1|meat|6215|9506|元祖とんかつカレー カツヤ|간소돈카츠카레 카츠야|돈카츠|JR난바|JR難波||||tonkatsukare katsuya
1|ramen|6983|10600|四川食房 福龍|후쿠류|라멘|닛폰바시|日本橋||||fukuryu tantanmen
1|ramen|6790|10307|花丸軒 難波・法善寺店|하나마루켄 난바・호젠지점|라멘|닛폰바시|近鉄日本橋||||hanamaruken arakawapork
2|curry|6612|10396|マドラスカレー 千日前店|마도라스카레 센니치마에점|카레|닛폰바시|近鉄日本橋|11:00-23:00|||madras curry madorasukare
4|meat|10380|9795|スエヒロ|스에히로|스테이크|우메다|梅田||||suehiro
4|curry|9675|10507|森元||카레|나니와바시|なにわ橋
5|izakaya|5010|10614|Ohsho Club||이자카야|도부쓰엔마에|動物園前
0|asian|7683|10841|ミルチマサラ|미루치마사라|아시안|나가호리바시|長堀橋||||mirchmasala miruchimasara
0|izakaya|7667|10843|まゆのあな|마유노아나|이자카야|나가호리바시|長堀橋||||mayunoana
2|cafe|7385|11197|Lappland||카페·간식|마쓰야마치|松屋町
1|ramen|6735|10344|河童ラーメン本舗 千日前店||라멘|닛폰바시|近鉄日本橋||||ramen
0|asian|7922|11184|永楽橋筋||중식|마쓰야마치|松屋町
0|ramen|7919|11164|好ハオ||면 요리|마쓰야마치|松屋町||||hao
4|curry|10497|9902|Soup Stock Tokyo 阪急三番街店||음식점|우메다|大阪梅田|08:00-22:00
3|curry|8697|11469|やまさき|야마사키|일식·식당|덴마바시|天満橋||||yamasaki
3|curry|8694|11467|もんじゃ屋|몬자야|음식점|덴마바시|天満橋||||monja
3|curry|8427|11441|味和||음식점|다니마치욘초메|谷町四丁目
3|izakaya|8542|11486|串揚ZEN||이자카야|다니마치욘초메|谷町四丁目
3|ramen|8405|11439|徳麺||면 요리|다니마치욘초메|谷町四丁目
3|asian|8405|11435|中華ビストロ福満屋||중식|다니마치욘초메|谷町四丁目||||bisutoro
3|curry|8405|11433|タケリア ラ フォンダ|타케리아 라 폰다|음식점|다니마치욘초메|谷町四丁目||||taqueria la fonda takeria ra fonda
3|asian|8403|11442|マハル|마하루|아시안|다니마치욘초메|谷町四丁目||||maharu
3|izakaya|8404|11442|わんしょっと|완숏토|이자카야|다니마치욘초메|谷町四丁目||||wanshotto
2|ramen|6276|10395|伊吹商店||라멘|난바|難波
2|ramen|6069|10410|無限||라멘|난바|難波
1|cafe|7604|11032|sandwiches||카페·간식|마쓰야마치|松屋町
5|curry|5370|10575|スワロー|스와로|일식·식당|에비스초|恵美須町||||teppanyaki restaurant suwaro
4|ramen|9888|9808|つるつる庵||면 요리|기타신치|北新地||||tsurutsuru
5|izakaya|4964|10279|有田屋酒店||이자카야|신이마미야|新今宮駅前
5|izakaya|4460|9849|こころ|코코로|이자카야|신이마미야|新今宮||||kokoro
2|ramen|6101|10774|巽屋||라멘|난바|難波
0|cafe|7625|10768|MAX CAFE||카페·간식|나가호리바시|長堀橋
2|cafe|5950|10518|tidy cafe||카페·간식|에비스초|恵美須町
2|curry|5949|10525|ちょいめしあさチャン|초이메시아사찬|일식·식당|에비스초|恵美須町||||choimeshiasachan
2|cafe|5947|10487|coffee553||카페·간식|에비스초|恵美須町
2|cafe|5945|10491|made in HAND||카페·간식|에비스초|恵美須町||||kopimal coffee madeinhandosaka
0|cafe|8129|10738|5 penny||카페·간식|사카이스지혼마치|堺筋本町
0|izakaya|8238|10852|馬王||이자카야|사카이스지혼마치|堺筋本町
0|curry|7935|10724|Columbia8||카레|사카이스지혼마치|堺筋本町
4|curry|9855|9905|グリル異人館||음식점|기타신치|北新地||||guriru
3|cafe|8563|11416|ロン|론|카페·간식|다니마치욘초메|谷町四丁目||||ron
4|izakaya|9771|9439|丘||이자카야|니시우메다|西梅田||||hills
4|izakaya|9769|9434|まん馬||이자카야|니시우메다|西梅田||||man
4|curry|9715|9344|Vin de Kitchen||음식점|니시우메다|西梅田
1|ramen|6820|10433|Ten-ti-jin||면 요리|닛폰바시|近鉄日本橋
4|cafe|9718|10381|Cafe R||카페·간식|오에바시|大江橋||||cafe r coffee
5|asian|5762|10669|中華飯店 太平||중식|에비스초|恵美須町
0|curry|8319|10264|カレー屋本舗 カサ デューク|카레 야 혼포 Casa Duque|카레|혼마치|本町||||curry-ya honpo casa duque kare kasa de ku
0|curry|8265|10290|テンカラＪＡＰＡＮ|텐카라JAPAN|음식점|혼마치|本町||||tenkarajapan
1|cafe|5979|9505|rion cafe||카페·간식|다이코쿠초|大国町
1|meat|5941|9567|焼肉 笑成|야키니쿠 에나리|야키니쿠|다이코쿠초|大国町||||yakiniku enari
1|cafe|6071|9567|Vitti Syubhah Cafe & Restaurant||카페·간식|다이코쿠초|大国町
0|curry|8018|10439|スパイスバー俺たちのカレー家||카레|사카이스지혼마치|堺筋本町|11:00-15:30|||supaisuba tachinokare
0|curry|7607|10501|御肉||음식점|나가호리바시|長堀橋
4|curry|9896|9486|Di PUNTO||음식점|니시우메다|西梅田
4|curry|10659|9843|ザ シティ ベーカリー|자 시티 베카리|카레|우메다|大阪梅田|08:00-20:00|||the city bakery thecitybakery za shiti bekari
4|asian|9609|9827|海皇||중식|오에바시|大江橋
3|curry|8426|11627|Kiitos||음식점|다니마치욘초메|谷町四丁目
0|cafe|7289|9121|LIFE's||카페·간식|니시나가호리|西長堀
0|curry|7550|10820|かぐら|카구라|음식점|나가호리바시|長堀橋||||kagura
4|asian|9916|10758|ディップ ラスナ|딧푸 라스나|아시안|미나미모리마치|南森町||||dippu rasuna
4|curry|9908|10756|MATSUNAMI マツナミ|MATSUNAMI 마츠나미|음식점|미나미모리마치|南森町||||matsunami matsunami
4|izakaya|9924|10778|一寸一杯||이자카야|미나미모리마치|南森町
4|asian|9884|10815|中國菜 心香||중식|미나미모리마치|南森町
4|cafe|9887|10756|喫茶苑||카페·간식|미나미모리마치|南森町
4|curry|9888|10746|CotoCoto||음식점|미나미모리마치|南森町
4|ramen|9877|10674|うどん一||우동|미나미모리마치|南森町||||udon
4|curry|9894|10643|カーサディオーロ|카사디오로|이탈리안|미나미모리마치|南森町||||kasadioro
4|meat|9879|10632|グリル光陽||스테이크|미나미모리마치|南森町||||guriru
4|izakaya|9864|10596|バルキング|바루킨구|이자카야|미나미모리마치|南森町||||barukingu
4|curry|9835|10662|味楽房||일식·식당|미나미모리마치|南森町
4|curry|9833|10686|ブルスケッタ ブルスカーレ ブルシェッタ|부루스켓타 부루스카레 부루솃타|일식·식당|미나미모리마치|南森町||||burusuketta burusukare burushetta
4|sushi|9832|10703|鮨うろこ|스시우로코|스시|미나미모리마치|南森町||||uroko
4|meat|9843|10728|焼肉 どて|야키니쿠 도테|야키니쿠|미나미모리마치|南森町||||dote
4|cafe|9831|10730|喫茶BC|킷사BC|카페·간식|미나미모리마치|南森町
4|curry|9829|10773|ベジマンマ ヴァードリズム|베지만마 바도리즈무|일식·식당|미나미모리마치|南森町||||bejimanma vadorizumu
4|curry|9824|10686|鮪人||일식·식당|미나미모리마치|南森町
4|ramen|9847|10688|十勝そば つざわ|츠자와|소바|미나미모리마치|南森町||||tsuzawa soba tsuzawa
4|curry|9918|10707|堀川 やまがそば||일식·식당|미나미모리마치|南森町||||yamagasoba
4|curry|9963|10028|鳴門鯛焼本舗||음식점|히가시우메다|東梅田|10:00-23:00
4|curry|9714|10380|老松||음식점|오에바시|大江橋
0|curry|7281|9684|カオス スパイスダイナー|카오스 스파이스다이나|카레|요쓰바시|四ツ橋||||kaosu supaisudaina
0|curry|7277|9684|USAGI SHOKUDO||음식점|요쓰바시|四ツ橋
4|sushi|9632|9982|大喜 北新地店||스시|오에바시|大江橋
1|curry|6851|10229|JUZA||일식·식당|난바|なんば|11:30-24:00
4|curry|9638|9628|銀平はなれ||일식·식당|기타신치|北新地||||hanare
0|meat|7670|9621|ヤキニクヒーロー|야키니쿠히로|야키니쿠|니시오하시|西大橋||||yakinikuhiro
0|curry|7709|9651|さくら vita|사쿠라 vita|음식점|니시오하시|西大橋||||sakura vita
1|meat|6933|10051|Aburiya, Dotonbori Midosuji AUCE Yakiniku||야키니쿠|난바|なんば
1|meat|6934|9990|Aburiya Dotonbori Midosuji, Namba Yakiniku||야키니쿠|난바|なんば
1|meat|6931|9995|Aburiya Dotonbori Midosuji yakiniku||야키니쿠|난바|なんば
0|curry|6940|9817|Hakata motsunabe oyama Shinsaibashi||음식점|난바|大阪難波
4|curry|10253|9436|博多もつ鍋 おおやま|하카타 모츠나베 오오야마 오사카|음식점|오사카|大阪||||hakata motsunabe ooyama osaka motsu ooyama
5|curry|5613|9736|とりとりこ|토리토리코|음식점|다이코쿠초|大国町|17:00-24:00|||toritoriko
4|cafe|10312|9735|デリカフェ・キッチン 大阪ｍｉｄｏ|데리카페・킷친|카페·간식|우메다|梅田|07:00-22:00|||deli cafe kitchen derikafe kitchin mido
4|sushi|10369|10228|丸万寿司||스시|우메다|大阪梅田
0|curry|7935|10730|Midnight Sun||카레|사카이스지혼마치|堺筋本町
4|curry|9737|10326|心たけ|코코로 타케|음식점|오에바시|大江橋||||kokoro take take
0|cafe|8015|9380|DELI||카페·간식|혼마치|本町
3|curry|8308|11092|ラルーナ|라루나|카레|사카이스지혼마치|堺筋本町||||raruna
3|cafe|8545|11766|Greenberry's COFFEE CO.||카페·간식|다니마치욘초메|谷町四丁目
5|cafe|5182|11314|YARD||카페·간식|텐노지|天王寺
0|curry|7488|9269|婆沙羅||음식점|니시오하시|西大橋
0|curry|7092|9080|TABLES||음식점|사쿠라가와|桜川
1|cafe|6574|10104|ナナズ・グリーンティー|나나즈・구린티|카페·간식|난바|なんば||||nana's green tea nanazu gurinti
4|ramen|10545|10181|そば打ち 松林||소바|우메다|大阪梅田||||soba chi
4|cafe|10545|10193|VIDYA CAFE||카페·간식|우메다|大阪梅田
1|okonomi|7042|10215|おこのみやき三平|오코노미야키 산페이|오코노미·철판|난바|なんば||||okonomiyaki sanpei okonomiyaki
2|cafe|6425|10412|Cafe Annon||카페·간식|난바|難波|08:00-22:45
0|cafe|7104|9423|ティーシーカフェ|티시카페|카페·간식|요쓰바시|四ツ橋|11:00-20:00|||t.c cafe timelesscomfort tishikafe
0|curry|7097|9999|Brooklin Parlor Osaka||양식|신사이바시|心斎橋||||brooklynparlor
4|cafe|10384|10060|Sweets Paradise||카페·간식|우메다|大阪梅田
3|cafe|8574|11579|crepe aimer||카페·간식|다니마치욘초메|谷町四丁目
3|cafe|8580|11579|クルマル|쿠루마루|카페·간식|다니마치욘초메|谷町四丁目||||culmal kurumaru
3|cafe|8588|11501|SÖT COFFEE 大阪天満橋店||카페·간식|다니마치욘초메|谷町四丁目|08:00-19:00
3|curry|8869|11492|PASTA FUL CAFFE MARIAN||이탈리안|덴마바시|天満橋
3|cafe|8678|11305|The Bottle Oven||카페·간식|덴마바시|天満橋
0|izakaya|7780|9356|かちとんぼ|카치톤보|이자카야|니시오하시|西大橋||||kachitonbo
3|ramen|8706|11615|そばけん|소바켄|면 요리|덴마바시|天満橋||||sobaken
3|cafe|8646|11622|WING||카페·간식|덴마바시|天満橋
0|cafe|7470|9229|和 cafe なが岡||카페·간식|니시오하시|西大橋||||cafe naga
0|cafe|7458|9205|猫庵|냔|카페·간식|니시오하시|西大橋||||nyan
3|cafe|8855|11595|CAFE DE Popeye||카페·간식|덴마바시|天満橋
3|curry|8792|11303|MayWinds||음식점|덴마바시|天満橋
3|cafe|8759|11355|カフェテントウムシ|카페텐토우무시|카페·간식|덴마바시|天満橋||||kafetentoumushi
4|curry|10388|9908|くま食堂|쿠마식당|일식·식당|우메다|梅田||||kuma
4|ramen|10391|9924|あらうま堂||면 요리|우메다|梅田||||arauma
4|curry|10395|9916|ざんまい屋|잔마이야|일식·식당|우메다|梅田||||zanmai
4|ramen|10401|9910|あらうま道||면 요리|우메다|梅田||||arauma
0|cafe|7313|10076|ポケモンカフェ オーサカDX|포케몬카페|카페·간식|신사이바시|心斎橋|10:00-20:00|||pokemon cafe pokemonkafe osakadx
3|curry|8616|11392|Copito||음식점|덴마바시|天満橋
4|curry|10491|10217|きゅうろく|큐로쿠|음식점|우메다|大阪梅田||||kyuuroku
2|meat|6100|10247|Block, Steak rice||스테이크|난바|難波
2|curry|6242|10082|Nikutareya nambabal||음식점|난바|難波||||multilingual nikutareya namba
2|cafe|6026|10605|＠ほぉ～むカフェ 大阪本店|@호오~무카페|카페·간식|에비스초|恵美須町||||at-home cafe cafe athome hoo mukafe
2|ramen|6509|10367|千とせ べっかん||면 요리|난바|難波|11:00-20:00|||chitose nikusui tose bekkan
4|ramen|9910|9627|三起||소바|니시우메다|西梅田
4|izakaya|9219|10190|ミライザカ|미라이자카|이자카야|요도야바시|淀屋橋|||d|miraizaka
0|curry|8084|9590|The Calendar||이탈리안|혼마치|本町
5|ramen|4611|11205|一風堂 あべのnini店|잇푸도|라멘|텐노지|天王寺||||ippudo abenonini
4|cafe|10302|9581|ワイヤードカフェ|와이야도카페|카페·간식|오사카|大阪||||waiyadokafe
0|ramen|7903|9915|ぎょぎょぎょ|교교교|면 요리|혼마치|本町||||gyogyogyo
5|curry|5828|10534|Singh's Kitchen mini||음식점|에비스초|恵美須町
1|curry|7718|11292|靖一郎 豆乳 本店||음식점|마쓰야마치|松屋町
4|curry|9847|10429|ちゅらり|추라리|음식점|히가시우메다|東梅田||||churari
5|curry|4834|11224|肉 炉端 ROBERT||음식점|텐노지|天王寺
3|izakaya|8602|11674|Brewpub||이자카야|다니마치욘초메|谷町四丁目
5|curry|4887|10951|CRISP&LUCE||음식점|텐노지|天王寺
5|cafe|4884|10934|天王寺 MOONdSON|텐노지 MOONdSON|카페·간식|텐노지|天王寺
5|meat|4883|10963|軽井沢フラットブレッズ||버거|텐노지|天王寺||||furattoburezzu
5|meat|4850|10965|THE BBQ GARDEN||야키니쿠|텐노지|天王寺
5|cafe|4858|10981|ガーデナーズ テンノウジ|가데나즈 텐노우지|카페·간식|텐노지|天王寺||||gardener's tennouji gadenazu tennouji
4|izakaya|10501|10120|ベトナム酒場 ビアホイ|베토나무사카바 비아호이|이자카야|우메다|大阪梅田||||bia hoi betonamu biahoi
4|curry|10376|8992|Malaysia boleh||음식점|오사카|大阪
4|meat|10072|10056|焼肉 河童|야키니쿠 캇파|야키니쿠|히가시우메다|東梅田||||yakiniku kappa
0|cafe|7398|9910|The Pie Shop||카페·간식|신사이바시|心斎橋
4|curry|10380|9810|潮屋||음식점|우메다|梅田
4|curry|10363|9793|たこランラン|타코란란|음식점|우메다|梅田||||takoranran
4|curry|10331|9821|笑卵||음식점|우메다|梅田
4|meat|10327|9814|ザ・ステーキ・バー|자・스테키・바|스테이크|우메다|梅田||||the steak bar za suteki ba
2|cafe|6299|10385|めいどりーみん|메이드림밍|카페·간식|난바|難波||||maidreamin meidorimin
4|curry|10652|9579|BEIGNET||음식점|우메다|大阪梅田
1|sushi|7046|10373|地魚と天ぷら うろこ屋||해산물|닛폰바시|近鉄日本橋||||u65yasan blog to pura uroko
0|sushi|7465|10363|まえだ家||해산물|나가호리바시|長堀橋||||maeda
1|asian|7044|10283|ホンルーサンテン(紅爐餐廳）||중식|난바|なんば||||honru honrusanten
1|asian|7204|10679|艶家||중식|나가호리바시|長堀橋
1|curry|7178|10380|なにわフレンチ びぎん|나니와후렌치 비긴|프렌치|신사이바시|心斎橋||||naniwafurenchi bigin
0|asian|7688|10523|圓子|마루코|중식|나가호리바시|長堀橋||||maruko
4|curry|9279|10133|かき広||일식·식당|요도야바시|淀屋橋|17:00-22:00|||kaki
2|cafe|6263|10455|sis mae pars||카페·간식|난바|難波
2|cafe|6258|10454|IDOL meets||카페·간식|난바|難波||||idolmeets jpn
2|cafe|6249|10461|Kleinpalast||카페·간식|난바|難波
2|cafe|6244|10455|mine||카페·간식|난바|難波
2|cafe|6205|10507|&Doll||카페·간식|난바|難波|12:00-22:00
5|curry|5891|10498|りきゅう|리큐우|일식·식당|에비스초|恵美須町|13:00-22:00|||rikyuu
4|curry|9796|9484|渡邊咖喱|와타나베 카레|카레|니시우메다|西梅田||||watanabe curry watanabecurry
4|curry|9705|9984|HIYOMORi||이탈리안|기타신치|北新地
0|izakaya|7940|10726|ビアホップ|비아홋푸|이자카야|사카이스지혼마치|堺筋本町||||beer hop biahoppu
0|curry|6915|9013|ALBERO||음식점|사쿠라가와|桜川
4|curry|9623|10292|伊々||음식점|오에바시|大江橋
4|curry|10695|9774|達屋 TAZ－YA 阪急梅田店|TAZ 야|일식·식당|우메다|大阪梅田
4|curry|10958|9602|札幌スープカレー Jack|삿포로스푸카레 Jack|카레|나카쓰|中津||||supukare jack
0|curry|7781|9430|コンヴィヴィアリテ|콘비비아리테|음식점|니시오하시|西大橋||||convivialite konviviarite
4|cafe|10689|9861|ゴンチャ 梅田茶屋町店||카페·간식|우메다|大阪梅田|10:00-22:00|||gongcha goncha
4|izakaya|10760|10391|フルーツチューハイ専門店Berry||이자카야|나카자키초|中崎町||||furutsuchuhai berry
4|cafe|10786|10449|めがね製作所 カフェ 藍丸||카페·간식|나카자키초|中崎町|11:00-19:00|||aimaru megane cafe megane kafe
4|cafe|10702|10414|La Granda Familio||카페·간식|나카자키초|中崎町
4|cafe|10739|10518|WHY KNOT||카페·간식|나카자키초|中崎町||||whyknotosaka
4|curry|10828|10585|山根屋||이탈리안|나카자키초|中崎町|||d
4|ramen|10855|9657|中華ラーメン平和||라멘|나카쓰|中津||||ramen
4|izakaya|10829|9708|茶屋町 まぐろや||이자카야|나카쓰|中津||||maguroya
3|okonomi|8802|11701|鉄板食房 かぶんす||오코노미·철판|덴마바시|天満橋||||kabunsu
3|sushi|8896|11706|うなぎ 伊賀喜||해산물|덴마바시|天満橋||||unagi
0|meat|7682|9641|富久重ホルモン||야키니쿠|니시오하시|西大橋||||horumon
0|curry|7846|9655|One's House||일식·식당|니시오하시|西大橋
4|curry|9741|10824|ミスターパピー|미스타파피|음식점|미나미모리마치|南森町||||misutapapi
4|cafe|10261|10715|ボダイジュカフェ|보다이주카페|카페·간식|오기마치|扇町||||bodaiju cafe bodaijukafe
4|asian|10230|10726|錦厨||중식|오기마치|扇町
4|curry|10839|10349|和楽||음식점|나카자키초|中崎町|||d|dining waraku asia
4|cafe|9636|10253|ミツバチ堂||카페·간식|오에바시|大江橋||||mitsubachi
5|curry|4826|11438|信濃||음식점|텐노지|天王寺
0|cafe|8130|9351|Holly's Café||카페·간식|혼마치|本町|||d
1|curry|6104|9657|そばよし|소바요시|음식점|다이코쿠초|大国町|||d|sobayoshi
2|curry|7556|11528|abbacchío||음식점|다니마치로쿠초메|谷町六丁目
4|izakaya|10875|9670|茜||이자카야|나카쓰|中津
5|ramen|4596|11188|天下一品|텐카잇핀|라멘|텐노지|天王寺|||d|tenkaippin
2|ramen|6251|10640|NEXT黒豆蕎麦 hanako||소바|난바|難波
5|izakaya|4501|11285|袋屋||이자카야|아베노바시|大阪阿部野橋|17:00-23:00
5|izakaya|4505|11286|炉ばた焼 櫓屋||이자카야|아베노바시|大阪阿部野橋|16:00-23:15|||bata
5|izakaya|4509|11287|串かつ 横綱||쿠시카츠|아베노바시|大阪阿部野橋||||katsu
4|izakaya|10759|9796|がたろ|가타로|이자카야|우메다|大阪梅田||||gataro
4|izakaya|10831|9736|わらい|와라이|이자카야|나카쓰|中津|||d|warai
2|curry|6836|11167|甘蘭牛肉麵|칸란 beef noodle|음식점|다니마치큐초메|谷町九丁目||||kanran beef noodle
4|cafe|10847|10378|DIY Cafe||카페·간식|나카자키초|中崎町
0|cafe|7467|10482|幸せのフクロウカフェ Chouette|Happy Owl 카페 초엣테|카페·간식|나가호리바시|長堀橋||||happy owl cafe chouette shiawasenofukuroukafe shuetto senofukuroukafe chouette
4|curry|10203|9904|ピッコロカリー|핏코로카리|카레|히가시우메다|東梅田||||pikkorokari
4|curry|9904|9640|Mockba||음식점|니시우메다|西梅田
4|curry|10406|10261|Sinasos||음식점|우메다|大阪梅田
4|cafe|10210|10136|騒豆花||카페·간식|히가시우메다|東梅田
1|izakaya|6991|10353|BARKT||이자카야|닛폰바시|近鉄日本橋
0|curry|7251|10224|天ぷら 心斎橋 一哲||음식점|신사이바시|心斎橋||||pura
4|okonomi|9982|10720|鉄板焼き KAMADA kitchen|텟판야키키 KAMADA kitchen|오코노미·철판|미나미모리마치|南森町
2|izakaya|6596|10463|櫛羅||이자카야|닛폰바시|近鉄日本橋
2|izakaya|6383|10310|スタンドあじと|스탄도아지토|이자카야|난바|難波||||sutandoajito
2|izakaya|7611|11432|ジョニーのからあげ|조니노카라아게|이자카야|마쓰야마치|松屋町|||d|joninokaraage
2|ramen|7610|11425|みくりや|미쿠리야|소바|마쓰야마치|松屋町||||mikuriya
2|izakaya|7610|11422|ポゴジロー|포고지로|이자카야|마쓰야마치|松屋町||||pogojiro
4|cafe|9729|9358|SHIMANAMI COFFEE LAB||카페·간식|니시우메다|西梅田
4|izakaya|9741|9357|わたる|와타루|이자카야|니시우메다|西梅田||||wataru
4|izakaya|9746|9353|BAK||이자카야|니시우메다|西梅田
4|curry|10316|10204|ゆずの小町||음식점|히가시우메다|東梅田||||yuzuno
4|cafe|10923|10171|Bee’s||카페·간식|나카자키초|中崎町
0|izakaya|7169|10205|吉次||이자카야|신사이바시|心斎橋|||d
0|ramen|7765|10726|ラーメン革命||라멘|나가호리바시|長堀橋||||ramen
3|asian|8726|11759|大阪王将|오사카 오쇼|중식|덴마바시|天満橋|||d|osaka ohsho
4|sushi|10456|9819|おさかなキッチン|오사카나킷친|해산물|우메다|大阪梅田||||osakanakitchin
3|cafe|7823|11826|maiyan.coco||카페·간식|다니마치로쿠초메|谷町六丁目
3|curry|8660|11657|ヤドカリー|야도카리|카레|덴마바시|天満橋||||yadokari
3|curry|8376|11313|しまんちゅ食堂|시만추식당|일식·식당|다니마치욘초메|谷町四丁目||||shimanchu
0|cafe|8126|10260|AKASH CAFE||카페·간식|혼마치|本町
1|sushi|6991|10207|魚串bar（さかなくしばる）||해산물|난바|なんば||||bar sakanakushibaru
3|curry|8706|11342|ワイン食堂 アレコレ|와인식당 아레코레|일식·식당|덴마바시|天満橋||||arecore wain arekore
3|curry|8727|11362|五條家||음식점|덴마바시|天満橋||||94katu 5joya
3|cafe|8703|11416|FUN||카페·간식|덴마바시|天満橋
3|curry|8651|11303|花||음식점|덴마바시|天満橋
3|izakaya|8656|11303|stand begin||이자카야|덴마바시|天満橋
4|cafe|10901|10377|cafe muni||카페·간식|나카자키초|中崎町
4|cafe|10898|10412|Cafe URIEL||카페·간식|나카자키초|中崎町
1|curry|7173|10255|ひろせ|히로세|일식·식당|신사이바시|心斎橋||||hirose
1|cafe|7043|10605|ギャムドカフェ|갸무도카페|카페·간식|닛폰바시|日本橋||||gammed cafe gyamudokafe
2|cafe|6327|10509|よつばの秘密基地||카페·간식|난바|難波||||yotsubano
0|ramen|7913|10152|ラーメン大戦争 せんば心斎橋店||라멘|혼마치|本町||||ramen senba
2|cafe|6080|10568|このは|코노하|카페·간식|난바|難波||||konoha
2|cafe|6217|10527|Ring||카페·간식|난바|難波
2|izakaya|6352|10518|串ボーノ||쿠시카츠|난바|難波
2|izakaya|6544|10561|串カツ彩華||쿠시카츠|닛폰바시|日本橋||||katsu
0|curry|7827|10655|天麩羅 えびのや 堺筋博労町店||일식·식당|나가호리바시|長堀橋||||ebinoya
0|curry|7831|10418|カレーライス専門店 Tokumasa 博労町店||카레|나가호리바시|長堀橋||||kareraisu tokumasa
0|cafe|8113|10258|和レ和レ和|와레와레와|카페·간식|혼마치|本町||||warewarewa
0|curry|7745|10533|元祖豚丼屋||음식점|나가호리바시|長堀橋
0|cafe|7803|9229|ICHIBULU||카페·간식|니시오하시|西大橋
0|curry|7779|9252|和けい||음식점|니시오하시|西大橋||||kei
4|izakaya|10298|9018|ちゃぶ台バルAggi||이자카야|오사카|大阪||||chabu baruaggi
4|cafe|10380|9006|フルリール|후루리루|카페·간식|오사카|大阪||||fleurir fururiru
4|cafe|10498|10468|アカリマチ|아카리마치|카페·간식|나카자키초|中崎町||||akarimachi
4|izakaya|10218|10523|浅野日本酒店||이자카야|히가시우메다|東梅田
3|curry|7886|11436|BULLS||음식점|다니마치욘초메|谷町四丁目
4|izakaya|10094|10094|立ち飲み じんべえ||이자카야|히가시우메다|東梅田||||chi mi jinbee
4|curry|10040|10115|天麩ら そば切り なか川||음식점|히가시우메다|東梅田||||ra soba ri naka
5|ramen|4613|11181|そばよし あべの店|소바요시|소바|텐노지|天王寺||||sobayoshi abeno
3|curry|8390|11466|Kitchen market Uka||음식점|다니마치욘초메|谷町四丁目
3|curry|8401|11466|CHELSEA||이탈리안|다니마치욘초메|谷町四丁目
4|curry|10421|9633|BAQUET||음식점|우메다|梅田||||baqet saint marc hd
4|sushi|9735|9875|かに道楽||해산물|기타신치|北新地|||d|kani
4|izakaya|9867|10164|鳥よし茶屋||이자카야|히가시우메다|東梅田||||yoshi
4|izakaya|9882|10152|けむり屋|케무리야|이자카야|히가시우메다|東梅田|||d|kemuri
0|cafe|7518|10053|ディーン＆デルーカ カフェ|딘&데루카 카페|카페·간식|신사이바시|心斎橋||||din deruka kafe
0|cafe|7505|10578|キーフェルコーヒー|키페루코히|카페·간식|나가호리바시|長堀橋||||kiferukohi
4|cafe|10737|10702|蜜香屋||카페·간식|나카자키초|中崎町
0|curry|7636|9406|青地|아오치|일식·식당|니시오하시|西大橋||||aochi
1|curry|6883|10527|たこ梅本店|타코메 the Oldest and Most Traditional 오사카 오덴 specialist|음식점|닛폰바시|日本橋|17:00-22:50|||takoume -the oldest and most traditional osaka-oden specialist- takoume tako
5|cafe|4567|11197|蜜家珈琲店||카페·간식|텐노지|天王寺|10:00-21:00|||qs mall
5|cafe|5269|10521|DRAGON COFFEE||카페·간식|에비스초|恵美須町
5|cafe|5264|10544|僕のバインミーと芥川珈琲|보쿠 노 Banh 미 & 아쿠타가와 커피|카페·간식|에비스초|恵美須町||||boku no banh mi & akutagawa coffee nobainmito
5|cafe|5257|10568|フーケ|후케|카페·간식|에비스초|恵美須町
5|cafe|5250|10550|マーサー|마사|카페·간식|에비스초|恵美須町
5|cafe|5386|10587|喫茶ブラザー|킷사부라자|카페·간식|에비스초|恵美須町||||buraza
5|cafe|5405|10581|いづみ|이즈미|카페·간식|에비스초|恵美須町||||izumi
0|curry|8448|10541|嘉哩庵||카레|사카이스지혼마치|堺筋本町
0|cafe|8453|10545|ブルグ|부루구|카페·간식|사카이스지혼마치|堺筋本町||||burugu
0|asian|8477|10445|北京飯店||중식|사카이스지혼마치|堺筋本町|||d
0|curry|8451|10146|WOOL HOMMACHI BEER ARCADE||음식점|혼마치|本町
4|cafe|10141|9826|フルーツ|후루츠|카페·간식|우메다|大阪梅田||||furutsu
4|cafe|10136|9841|マザームーンカフェ|마자문카페|카페·간식|우메다|大阪梅田||||mazamunkafe
4|cafe|10113|9734|アフタヌーンティー・ティールーム|아후타눈티・티루무|카페·간식|우메다|大阪梅田||||afutanunti tirumu
5|curry|4546|11324|KYKかつ&カリー 岸本ビル店|KYK카츠&카리|카레|텐노지|天王寺||||kyk katsu & curry kykkatsu kari biru
0|cafe|6932|8896|TSUMIKI COFFEE||카페·간식|사쿠라가와|桜川
0|cafe|6954|8853|KROOME COFFEE||카페·간식|사쿠라가와|桜川
4|cafe|9611|10489|画廊喫茶イーゼル||카페·간식|나니와바시|なにわ橋||||izeru
4|cafe|9638|10096|Holly's Cafe||카페·간식|오에바시|大江橋|||d
4|curry|10241|10369|リトルモンスター|리토루몬스타|음식점|히가시우메다|東梅田||||ritorumonsuta
4|cafe|10368|10319|アンティーク|안티쿠|카페·간식|나카자키초|中崎町||||antiku
4|izakaya|10771|10173|てつたろう 梅田中崎町店|테츠타로우|이자카야|나카자키초|中崎町||||tetsutarou
3|curry|8604|11148|scoop||음식점|사카이스지혼마치|堺筋本町
1|curry|6889|10166|ぼてぢゅう|보테주우|음식점|난바|なんば||||botejuu
4|curry|9633|10530|老松喜多川||일식·식당|나니와바시|なにわ橋
4|ramen|9637|10532|荒凡夫||면 요리|나니와바시|なにわ橋
4|ramen|9672|10507|和豊||면 요리|나니와바시|なにわ橋
4|cafe|9703|10366|珈琲専門店 MAC||카페·간식|오에바시|大江橋
0|curry|6950|9518|堀江 燈花||일식·식당|JR난바|JR難波
2|cafe|6218|10555|松竹|카페 마츠 타케|카페·간식|난바|難波||||cafe matsu take matsutake cafe
4|asian|10998|9594|Himalaya spice||아시안|나카쓰|中津
0|curry|7333|10328|よねざわ|요네자와|일식·식당|신사이바시|心斎橋||||yonezawa
3|curry|8824|11431|アシャール|아샤루|음식점|덴마바시|天満橋||||asharu
4|cafe|10882|9669|COCODOCO||카페·간식|나카쓰|中津||||cocodoco boo
3|curry|8395|10956|La Oliva||양식|사카이스지혼마치|堺筋本町
5|cafe|5250|10609|ドレミ|도레미|카페·간식|에비스초|恵美須町|||d|doremi
2|meat|6324|10490|焼肉ライク|야키니쿠라이쿠|야키니쿠|난바|難波|||d|yakiniku like raiku
5|asian|5485|10535|福星楼||중식|에비스초|恵美須町
5|ramen|5239|10657|三吉うどん||우동|에비스초|恵美須町||||udon
3|asian|8605|11183|食生々||중식|사카이스지혼마치|堺筋本町
3|cafe|8693|11501|馬車の扉||카페·간식|덴마바시|天満橋
3|cafe|8718|11699|ピノキオ hara cafe|피노키오 hara cafe|카페·간식|덴마바시|天満橋||||pinokio hara cafe
2|cafe|7124|11150|Cafe Miel||카페·간식|마쓰야마치|松屋町
0|curry|7826|10728|VINOTECA||이탈리안|나가호리바시|長堀橋
3|curry|8873|11679|出雲そば マルト||음식점|덴마바시|天満橋||||soba maruto
4|cafe|10740|10385|マローネ|마로네|카페·간식|나카자키초|中崎町||||marrone marone
4|cafe|10736|10382|タビノネ|타비노네|카페·간식|나카자키초|中崎町||||tabinone
4|cafe|10870|10331|ハライソ|하라이소|카페·간식|나카자키초|中崎町||||haraiso4345 haraiso
4|cafe|10776|10595|果テ||카페·간식|나카자키초|中崎町
0|ramen|7769|10119|ラーメン豚山 南船場店||라멘|신사이바시|心斎橋||||gift group ramen
2|cafe|7649|11481|にじゆら|니지유라|카페·간식|다니마치로쿠초메|谷町六丁目||||nijiyura
2|sushi|7487|11657|まどい鮨 優||스시|다니마치로쿠초메|谷町六丁目||||madoi
4|cafe|10649|9811|アリサ|아리사|카페·간식|우메다|大阪梅田||||arisa
4|cafe|10648|9802|北||카페·간식|우메다|大阪梅田
4|cafe|10582|9866|ミオール|미오루|카페·간식|우메다|大阪梅田||||mior mioru
4|cafe|10472|9892|キーフェル|키페루|카페·간식|우메다|大阪梅田||||kiefel kiferu
4|cafe|10676|9611|cafenne||카페·간식|우메다|大阪梅田
1|ramen|6523|10183|どうとんぼり神座 なんば店|도톤보리카무쿠라|면 요리|난바|難波||||kamukura doutonbori nanba
1|curry|6645|10192|まきの 難波千日前店|마키노|일식·식당|난바|なんば|11:00-21:00|||toridoll makino
0|cafe|7105|10105|リロコーヒー喫茶|리로코히킷사|카페·간식|신사이바시|心斎橋||||coffee liloinveve rirokohi
0|cafe|7381|10098|Brooklyn Roasting Company ex-presso Shinsaibashi||카페·간식|신사이바시|心斎橋
2|cafe|5916|10260|Brooklyn Roasting Company Namba||카페·간식|이마미야에비스|今宮戎
4|cafe|9366|9553|グリッチコーヒー&ロースターズ|구릿치코히&로스타즈|카페·간식|와타나베바시|渡辺橋||||glitch coffee & roasters glitchcoffee guritchikohi rosutazu
5|meat|4514|11287|焼肉ライク|야키니쿠라이쿠|야키니쿠|아베노바시|大阪阿部野橋|10:00-23:00||d|yakiniku like raiku
2|curry|7580|11530|Pizzeria Morita||음식점|다니마치로쿠초메|谷町六丁目
4|cafe|10388|9468|GARB MONAQUE||카페·간식|오사카|大阪|07:30-24:30
2|curry|6628|10536|本せきぐち||일식·식당|닛폰바시|近鉄日本橋||||sekiguchi
2|curry|6367|10314|ヒルマンレストラン|히루만레스토란|음식점|난바|難波||||hillman restaurant hirumanresutoran
0|curry|6767|8972|ジョニーのからあげ|조니노카라아게|음식점|사쿠라가와|桜川|||d|joninokaraage
1|asian|7540|10844|珉龍||중식|나가호리바시|長堀橋
1|curry|7540|10838|TRATTORIA Pont-I'Abbè||이탈리안|나가호리바시|長堀橋||||pont labbe
0|cafe|7759|9213|Chai&Tea Stand mani||카페·간식|니시오하시|西大橋|11:30-19:00
4|curry|9468|9423|Le progrès||음식점|와타나베바시|渡辺橋|12:00-15:00,18:00-22:30
0|cafe|7177|9454|茶庭||카페·간식|요쓰바시|四ツ橋
3|izakaya|8801|11441|だんだん|단단|이자카야|덴마바시|天満橋||||dandan
3|izakaya|8416|11467|月盗||이자카야|다니마치욘초메|谷町四丁目
3|cafe|8034|11807|Hue Coffee Roaster||카페·간식|다니마치욘초메|谷町四丁目
3|curry|7732|12074|i4hara||프렌치|다니마치로쿠초메|谷町六丁目||||ishihara
3|cafe|7778|12078|仏蘭西||카페·간식|다니마치로쿠초메|谷町六丁目
3|curry|7619|12099|割烹とんぼ||일식·식당|다니마치로쿠초메|谷町六丁目||||tonbo
3|ramen|7600|12107|うどん道場 谷六店||우동|다니마치로쿠초메|谷町六丁目||||udon
3|asian|8492|11467|デジゴリラ|데지고리라|한식|다니마치욘초메|谷町四丁目||||dejigorira
3|izakaya|7585|11836|ぢどり亭||이자카야|다니마치로쿠초메|谷町六丁目||||jidori
3|curry|8424|11186|谷町このむ|다니마치코노무|음식점|사카이스지혼마치|堺筋本町||||konomu
2|curry|6405|10556|依屋||음식점|닛폰바시|日本橋
3|ramen|8816|11593|田なか（仮）||라멘|덴마바시|天満橋||||naka
3|ramen|8792|11592|らーめんまる|라멘마루|라멘|덴마바시|天満橋||||ramenmaru
2|curry|6998|11336|MERCY Vegan Factory||음식점|다니마치큐초메|谷町九丁目
0|curry|7407|8738|いちふく|이치후쿠|음식점|니시나가호리|西長堀||||ichifuku
0|curry|7309|8651|北堀江 宝堂||음식점|니시나가호리|西長堀|10:30-18:00
0|curry|7673|8791|trattoria 810||음식점|니시나가호리|西長堀
0|curry|7383|8705|あびあんと|아비안토|음식점|니시나가호리|西長堀||||abianto
0|curry|7237|8820|黒門 小雀弥(こがらや)||음식점|니시나가호리|西長堀|11:00-30:00|||kogaraya
0|curry|7659|10108|浪花オムライス||양식|신사이바시|心斎橋||||omuraisu
0|curry|7770|9206|Bubble Net||음식점|니시오하시|西大橋|18:00-28:00|||bubblenetjp amebaownd
1|curry|7030|10160|Momo's||음식점|난바|なんば
4|izakaya|9870|9791|サカグラ|사카구라|이자카야|기타신치|北新地||||sakagura
1|curry|6478|9920|グランドゥーカ なんば店|구란두카|이탈리안|난바|なんば|11:30-15:00,17:00-22:00|||gd74506 gurandouka nanba
3|ramen|8810|11703|まんかい|만카이|라멘|덴마바시|天満橋||||mankai
3|izakaya|8810|11574|ぐりこ|구리코|이자카야|덴마바시|天満橋||||guriko
3|cafe|8531|11579|Sway||카페·간식|다니마치욘초메|谷町四丁目
3|sushi|8593|11432|鮨はなふさ|스시하나후사|스시|다니마치욘초메|谷町四丁目||||hanafusa
1|curry|6879|10210|道頓堀 一明|도톤부리 이치아키|일식·식당|난바|なんば|11:30-21:30|||dotonburi ichiaki ichiaki
5|curry|5206|10580|あっちち本舗 通天閣店||일식·식당|도부쓰엔마에|動物園前||||atchichi
5|curry|4819|10773|咲璽季～素食|사이지키 VEGAN|음식점|도부쓰엔마에|動物園前||||saijiki vegan saijiki syojin
2|izakaya|6543|10371|串かつ ひょうたん 本店|쿠시카츠 효탄 본점|쿠시카츠|닛폰바시|近鉄日本橋||||kushikatsu hyotan kushi hyoutan katsu hyoutan
2|sushi|6564|10693|まぐろのエン時||해산물|닛폰바시|日本橋||||grocery store 901 maguronoen
2|sushi|6527|10672|うなぎ高木水産||해산물|닛폰바시|日本橋||||unagi
2|okonomi|6670|10818|まるたこ|마루타코|타코야키|닛폰바시|日本橋||||takoyaki stand 781 marutako
0|curry|8065|10919|めん房 ごえ門|Membo 고에몬|일식·식당|사카이스지혼마치|堺筋本町||||membo goemon men goe
2|cafe|6732|10590|日本橋珈琲店|닛폰바시커피점|카페·간식|닛폰바시|近鉄日本橋|07:00-19:00|||nipponbashi cafe
4|cafe|10603|9529|Drip-X-Cafe||카페·간식|우메다|大阪梅田
0|cafe|7174|9882|mipig cafe||카페·간식|요쓰바시|四ツ橋
4|curry|10271|9519|bills||음식점|오사카|大阪
3|curry|8862|11536|イル ピアット|이루 피앗토|이탈리안|덴마바시|天満橋||||iru piatto
2|curry|6553|10473|裏なんば 虎目横丁|Uranamba 토라메 요코초|음식점|닛폰바시|近鉄日本橋||||uranamba torame yokocho nanba
4|asian|10419|9595|香港茶龍||중식|우메다|梅田
4|cafe|10735|10250|Cafe Blue NYC||카페·간식|나카자키초|中崎町
4|sushi|10879|10344|neel中崎町|neel 나카자키초|해산물|나카자키초|中崎町|10:00-20:30|||neel nakazakicho
4|meat|10914|10171|焼肉こじま離れ||야키니쿠|나카자키초|中崎町|11:30-14:30,17:00-23:00|||kojima re
4|cafe|10831|10560|The Gut's Coffee||카페·간식|나카자키초|中崎町
4|cafe|10836|10559|Dolce & Espresso Crema||카페·간식|나카자키초|中崎町
4|cafe|10863|10495|cou cou amand||카페·간식|나카자키초|中崎町
4|cafe|10874|10457|べーかりーかふぇ伊勢屋||카페·간식|나카자키초|中崎町||||bekarikafe
4|cafe|10874|10453|Cafe Fu plus||카페·간식|나카자키초|中崎町
4|cafe|10872|10405|cafe färben||카페·간식|나카자키초|中崎町
4|cafe|10925|10344|MeiZ store:||카페·간식|나카자키초|中崎町
4|asian|10765|10524|中華料理 八番||중식|나카자키초|中崎町
4|meat|10779|10567|薔薇園||스테이크|나카자키초|中崎町
4|curry|10837|10335|結び堂||일식·식당|나카자키초|中崎町
4|cafe|10833|10418|SPOT||카페·간식|나카자키초|中崎町
4|curry|10736|10677|グリル ポテト|구리루 포테토|음식점|나카자키초|中崎町||||guriru poteto
4|izakaya|10748|10701|Soul Wood||이자카야|나카자키초|中崎町
4|izakaya|10668|10616|ざべちゃん|자베찬|이자카야|나카자키초|中崎町||||zabechan
4|asian|10696|10599|せー坊||중식|나카자키초|中崎町
2|curry|6623|10645|TOTTO CROWN||음식점|닛폰바시|日本橋|08:30-15:00
5|meat|4817|11445|焼肉 平和||야키니쿠|텐노지|天王寺
5|ramen|4816|11438|天下一品 天王寺駅北口店|텐카잇핀|라멘|텐노지|天王寺||||tenkaippin
5|ramen|4838|11352|都そば||면 요리|텐노지|天王寺|||d|soba
5|curry|4845|11378|ハラペコ食堂|하라페코식당|일식·식당|텐노지|天王寺||||harapeko
5|izakaya|4842|11402|酔虎伝|스이코덴|이자카야|텐노지|天王寺||||suikoden
5|izakaya|4835|11384|種よし||이자카야|텐노지|天王寺||||yoshi
5|izakaya|4832|11407|たか鳥 天王寺店||이자카야|텐노지|天王寺||||taka
5|izakaya|4831|11418|シ酉角刀牛||이자카야|텐노지|天王寺
5|izakaya|4830|11423|酒解能登也||이자카야|텐노지|天王寺
5|izakaya|4839|11423|わすれ茶屋||이자카야|텐노지|天王寺||||wasure
5|izakaya|4852|11442|秋吉||이자카야|텐노지|天王寺|||d
5|sushi|4866|11419|すしセンター 裏天王寺||스시|텐노지|天王寺||||sushisenta
5|meat|4871|11396|焼肉 安兵衛||야키니쿠|텐노지|天王寺
5|okonomi|4873|11380|お好み焼 きくや|오코노미야키 키쿠야|오코노미·철판|텐노지|天王寺||||o mi kikuya
5|izakaya|4887|11361|こんび|콘비|이자카야|텐노지|天王寺||||konbi
4|izakaya|9673|9103|はま田||이자카야|후쿠시마|福島||||hama
0|curry|7480|10162|しゃぶ葉||음식점|신사이바시|心斎橋||||syabuyo shabu
0|asian|7218|9619|DEVI||아시안|요쓰바시|四ツ橋|11:00-15:00,17:00-23:00||d
5|izakaya|5206|10575|立ち飲み小春||이자카야|신이마미야|新今宮駅前
5|cafe|5226|10605|Tobari no tonari||카페·간식|에비스초|恵美須町
5|curry|5193|10626|いっとく|잇토쿠|음식점|도부쓰엔마에|動物園前|||d|ittoku
5|curry|5191|10630|近江屋本店||음식점|도부쓰엔마에|動物園前
5|curry|5296|10618|更科||음식점|에비스초|恵美須町
5|izakaya|5317|10612|目利きの銀次||이자카야|에비스초|恵美須町||||kino
5|asian|5343|10602|恵美須4専門店||아시안|에비스초|恵美須町
5|meat|5194|10529|焼肉屋かつら|야키니쿠야카츠라|야키니쿠|신이마미야|新今宮駅前||||katsura
5|izakaya|5131|10535|串カツ将軍||쿠시카츠|도부쓰엔마에|動物園前||||katsu
5|curry|5103|10591|いっとく総本店|잇토쿠 혼텐|음식점|도부쓰엔마에|動物園前||||ittoku honten ittoku
5|okonomi|5100|10596|たこ焼き|타코야키|타코야키|도부쓰엔마에|動物園前||||tako ki
5|okonomi|5089|10647|たこ焼き一番||타코야키|도부쓰엔마에|動物園前||||tako ki
5|cafe|4615|11350|丸福喫茶店||카페·간식|텐노지|天王寺
5|izakaya|5105|10648|串かつだるま|쿠시카츠다루마|쿠시카츠|도부쓰엔마에|動物園前|||d|katsudaruma
5|curry|5086|10661|味の大丸|아지 노 다이마루|일식·식당|도부쓰엔마에|動物園前|11:00-20:30|||aji no daimaru ajinodaimaru
5|curry|5114|10651|漁師小屋||일식·식당|도부쓰엔마에|動物園前
5|curry|5120|10652|やまと屋|야마토야|일식·식당|도부쓰엔마에|動物園前|||d|yamato
5|meat|5088|10653|焼肉ホルモン昭和||야키니쿠|도부쓰엔마에|動物園前||||horumon
5|izakaya|5108|10632|串カツどて焼き いるり||쿠시카츠|도부쓰엔마에|動物園前||||katsudote ki iruri
5|meat|5110|10621|串カツホルモン専門店 朝日||야키니쿠|도부쓰엔마에|動物園前||||katsuhorumon
5|izakaya|5098|10607|串カツ新世界|쿠시카츠신세카이|쿠시카츠|도부쓰엔마에|動物園前||||katsu
5|curry|5118|10597|横綱||일식·식당|도부쓰엔마에|動物園前|||d
4|sushi|9946|10060|肉のあさつ||스시|히가시우메다|東梅田||||noasatsu
4|izakaya|9943|10060|赤から muse||이자카야|히가시우메다|東梅田||||kara muse
4|izakaya|9940|10060|びんとくし 高はし||이자카야|히가시우메다|東梅田||||bintokushi hashi
4|asian|9949|10062|豚まに||한식|히가시우메다|東梅田||||mani
4|curry|9946|10062|榮華亭||음식점|히가시우메다|東梅田|||d
4|izakaya|9941|10062|お酒の美術館||이자카야|히가시우메다|東梅田
4|cafe|9949|10069|SOi||카페·간식|히가시우메다|東梅田
2|curry|6731|10431|鳴門鯛焼本舗 千日前相合橋|나루토 타이야키 Hompo|일식·식당|닛폰바시|近鉄日本橋|11:00-26:00|||naruto taiyaki hompo taiyaki
3|curry|8665|11636|こめとやさい|코메토야사이|음식점|덴마바시|天満橋||||kometoyasai
4|izakaya|9952|10255|丸山武蔵||이자카야|히가시우메다|東梅田
4|izakaya|9953|10262|たけまる|타케마루|이자카야|히가시우메다|東梅田||||takemaru
4|curry|9942|10256|といとい|토이토이|음식점|히가시우메다|東梅田||||toitoi
4|curry|9969|10252|壱庵||음식점|히가시우메다|東梅田
4|curry|9965|10087|八華||음식점|히가시우메다|東梅田
4|meat|9965|10101|焼肉 力丸||야키니쿠|히가시우메다|東梅田
0|cafe|8103|10364|Cafe Tales||카페·간식|사카이스지혼마치|堺筋本町
2|ramen|6137|10506|ラーメン男塾！！||라멘|난바|難波||||ramen
2|meat|6296|10556|Yakiniku Taru||야키니쿠|난바|難波
4|meat|10981|9576|生ホルモン いただき||야키니쿠|나카쓰|中津||||horumon itadaki
4|meat|10305|10431|榮華亭||야키니쿠|나카자키초|中崎町|||d
4|izakaya|10305|10426|串イッカ||이자카야|나카자키초|中崎町||||ikka
0|okonomi|7358|9775|梅生地たこやき||타코야키|요쓰바시|四ツ橋||||takoyaki
0|cafe|7350|9600|M&N COFFEE||카페·간식|요쓰바시|四ツ橋
0|curry|7349|9625|おおくら|오오쿠라|일식·식당|요쓰바시|四ツ橋|11:00-23:00|||ookura
4|izakaya|10658|9782|うめ八||이자카야|우메다|大阪梅田||||ume
1|curry|7029|10060|骨付鳥 一鶴 心斎橋店|잇카쿠 신사이바시|일식·식당|난바|なんば||||ikkaku shinsaibashi
0|curry|7944|10731|あしべ|아시베|일식·식당|사카이스지혼마치|堺筋本町||||ashibe
4|curry|10307|9690|旅弁当 御堂筋口店|타비 벤토|일식·식당|우메다|梅田||||tabi bento
0|meat|7375|10228|道頓堀みつる|도톤보리미츠루|야키니쿠|신사이바시|心斎橋||||mitsuru
0|curry|7348|10226|浪花そば||일식·식당|신사이바시|心斎橋||||naniwasoba nishiya soba
0|izakaya|7322|10243|おでん千々石|치지와|이자카야|신사이바시|心斎橋||||chijiwa oden
0|izakaya|7291|10242|小皿kitchen cocoro||이자카야|신사이바시|心斎橋
0|sushi|7258|10228|海鮮食堂まる新||해산물|신사이바시|心斎橋||||maru
1|sushi|7170|10246|五郎寿し||스시|신사이바시|心斎橋
0|asian|7448|10343|ソウルカンジャンケジャン 心斎橋店|소우루칸잔케잔|한식|나가호리바시|長堀橋||||seoul kanjang gejang sourukanjankejan
0|curry|7466|10320|パーチ|파치|이탈리안|신사이바시|心斎橋||||perch
0|izakaya|7481|10269|鳥八珍||이자카야|신사이바시|心斎橋
0|izakaya|7465|10259|奇跡の手羽先 心斎橋店||이자카야|신사이바시|心斎橋
0|meat|7466|10231|新潟カツ丼 タレカツ 心斎橋店||돈카츠|신사이바시|心斎橋||||tarekatsu katsu tarekatsu
0|curry|7443|10244|俺のフレンチイタリアン||이탈리안|신사이바시|心斎橋||||oreno nofurenchiitarian
0|izakaya|7439|10245|俺の天ぷらバル 心斎橋||이자카야|신사이바시|心斎橋||||oreno no purabaru
0|curry|7397|10229|みずどり。|미즈도리。|음식점|신사이바시|心斎橋||||mizu dori mizudori
0|curry|7392|10246|とり匠||음식점|신사이바시|心斎橋||||tori
0|sushi|7392|10243|魚心||스시|신사이바시|心斎橋|||d
0|meat|7390|10229|大阪焼肉・ホルモン ふたご 心斎橋店|오사카야키니쿠・호루몬 후타고|야키니쿠|신사이바시|心斎橋||||yakiniku futago horumon futago
0|izakaya|7380|10328|Chicken×Spice||이자카야|신사이바시|心斎橋
0|izakaya|7412|10344|そば居酒屋るちん|소바이자카야루친|이자카야|신사이바시|心斎橋||||soba ruchin
4|meat|10350|10064|情熱ホルモン||야키니쿠|우메다|梅田|||d|j horumon horumon
4|ramen|10382|10092|油そば きりん寺 梅田店||라멘|우메다|大阪梅田||||suzume group soba kirin
4|asian|10381|10082|Hide Away||한식|우메다|大阪梅田
4|meat|10381|10076|とんかつ 小ばやし||돈카츠|우메다|大阪梅田||||tonkatsu bayashi
4|curry|10381|10071|博多もつ鍋 やまや 梅田店||일식·식당|우메다|大阪梅田||||restaurant yamaya motsu yamaya
4|okonomi|10381|10064|粉もん太郎 大阪梅田店||오코노미·철판|우메다|大阪梅田||||okonomiyakisakabakonamonntarou mon
4|cafe|10380|10054|かふぇ ぷりんす|카페 푸린스|카페·간식|우메다|大阪梅田||||kafe purinsu
4|izakaya|10121|10055|テング酒場 曽根崎 お初天神通り店|텐구사카바|이자카야|히가시우메다|東梅田||||teng tengu o ri
4|izakaya|10253|10117|喰人|Eat 만|이자카야|히가시우메다|東梅田||||eat man
4|izakaya|10269|10093|うまみ屋 梅田店|우마미야|이자카야|히가시우메다|東梅田||||japanese izakaya restaurant 18550 umami
4|okonomi|10267|10093|つる家||오코노미·철판|히가시우메다|東梅田||||tsuruya tsuru
4|izakaya|10253|10094|ちゃーちゃん|차찬|이자카야|히가시우메다|東梅田||||chachan
4|ramen|10264|10093|らーめん 亀王 阪急東通り店|라멘 키오우|라멘|히가시우메다|東梅田||||ramen kiou kiou ramen ri
4|meat|10234|10155|牛角 はなれ阪急東通り店|규카쿠|야키니쿠|히가시우메다|東梅田||||gyu-kaku gyukaku hanare ri
4|okonomi|10280|10159|たこ焼き 鍛次郎||타코야키|히가시우메다|東梅田||||tako ki
4|izakaya|10316|10138|炉ばた焼き 網場|얀바|이자카야|히가시우메다|東梅田||||yanba yanba rikimaru bata ki
4|sushi|10313|10153|大衆寿し酒場 すさび湯||스시|히가시우메다|東梅田||||shi susabi
4|cafe|10184|10080|にしむら珈琲店|니시무라커피점|카페·간식|히가시우메다|東梅田||||nishimura’s coffee shop nishimura
4|curry|10216|10083|俺のフレンチ 梅田店||프렌치|히가시우메다|東梅田||||oreno nofurenchi
4|izakaya|10218|10088|HUB 東梅田店||이자카야|히가시우메다|東梅田||||habu pub hub
4|izakaya|10219|10130|口八丁 梅田東店||이자카야|히가시우메다|東梅田||||k768773
4|izakaya|10222|10148|ジャポニカセカンド|자포니카세칸도|이자카야|히가시우메다|東梅田||||japonikasekando
4|izakaya|10036|10048|マサムネ|마사무네|이자카야|히가시우메다|東梅田|09:00-25:00|||masamune sendai masamune
4|izakaya|10067|10055|たぬきや|타누키야|이자카야|히가시우메다|東梅田||||tanukiya
4|izakaya|10103|10050|天和|아마토|이자카야|히가시우메다|東梅田||||amato
4|izakaya|10099|10049|秋吉||야키토리|히가시우메다|東梅田|||d
4|izakaya|10110|10047|ポポンペット|포폰펫토|이자카야|히가시우메다|東梅田||||popompette poponpetto
4|okonomi|10104|10035|本とん平||오코노미·철판|히가시우메다|東梅田||||ton
4|izakaya|9974|10050|乾杯屋||이자카야|히가시우메다|東梅田|||d
4|meat|9974|10063|昭和大衆ホルモン お初天神店||야키니쿠|히가시우메다|東梅田||||horumon o
4|izakaya|9988|10049|立呑み たに お初天神店|타치노미 타니|이자카야|히가시우메다|東梅田||||yuufood mi tani o
4|izakaya|9991|10068|天神ホール||이자카야|히가시우메다|東梅田
4|izakaya|9999|10050|五福||이자카야|히가시우메다|東梅田||||goen
4|izakaya|10003|10068|あまつ|아마츠|이자카야|히가시우메다|東梅田||||taishu amatsu amatsu
4|meat|10010|10068|大松||야키니쿠|히가시우메다|東梅田|||d|kbng806
4|curry|9602|9710|菊池||음식점|기타신치|北新地
4|meat|9611|9707|ステーキ屋根裏||스테이크|기타신치|北新地||||suteki
4|meat|9630|9709|仔牛||스테이크|기타신치|北新地
4|izakaya|9630|9708|もっこすprimo|못코스primo|이자카야|기타신치|北新地||||mokkosuprimo
2|ramen|6219|10539|春日亭||라멘|난바|難波
2|asian|5936|10567|HEY||아시안|에비스초|恵美須町
2|curry|5939|10563|こいろり|코이로리|음식점|에비스초|恵美須町||||koirori
0|ramen|8120|10144|麺スタイル谷本家|Menstyle 타니모토케|면 요리|혼마치|本町|11:00-22:00|||menstyle tanimotoke tanimotoke menstyle sutairu
0|ramen|8026|10138|中華そば フラン軒||라멘|혼마치|本町||||soba furan
0|cafe|8006|10179|喫茶ラヴ|킷사라부|카페·간식|혼마치|本町||||ravu
0|curry|8011|10239|味べい 丼池店||음식점|혼마치|本町||||bei
0|ramen|7971|10136|味万||우동|혼마치|本町
0|ramen|7962|10137|功夫蘭州ラーメン||라멘|혼마치|本町||||ramen
4|cafe|10516|9883|果汁屋||카페·간식|우메다|大阪梅田
5|okonomi|4576|10038|お好み焼き屋|오코노미야키포장마차|오코노미·철판|도부쓰엔마에|動物園前||||okonomiyaki stand
4|ramen|10032|10221|とがの屋|토가노야|라멘|히가시우메다|東梅田||||togano
4|asian|10198|10274|大阪王将|오사카 오쇼|중식|히가시우메다|東梅田|||d|osaka ohsho
4|sushi|10273|10284|さかえ|사카에|스시|히가시우메다|東梅田|||d|sakae
4|asian|10081|10311|鉄鍋餃子||교자|히가시우메다|東梅田
2|sushi|5942|10947|まさる|마사루|스시|시텐노지마에|四天王寺前夕陽ヶ丘||||masaru biz option masaru
2|curry|5923|10983|グリル ムビー八戸||음식점|시텐노지마에|四天王寺前夕陽ヶ丘||||guriru mubi
4|sushi|9611|9667|マグシェ|마구셰|해산물|기타신치|北新地||||magche savor japanese restaurant magushe
4|curry|10934|10183|サント★ロペ|산토★로페|카레|나카자키초|中崎町||||saint tropez tropez diner santo rope
4|ramen|10931|10222|季節の鍋 縁|에니시|면 요리|나카자키초|中崎町||||enishi
4|sushi|9965|10063|鰻の成瀬 お初天神店||해산물|히가시우메다|東梅田|11:00-14:00,17:00-20:00|||unagi naruse
4|izakaya|9910|9620|今井きしょう||이자카야|니시우메다|西梅田||||kishou
4|izakaya|9905|9673|Sherlock Holmes||이자카야|기타신치|北新地
4|ramen|10551|9800|若菜そば||소바|우메다|大阪梅田||||soba
4|ramen|10521|9792|獅子林||면 요리|우메다|大阪梅田
4|ramen|10496|9797|煮干しらーめん玉五郎|타마고로|라멘|우메다|大阪梅田|||d|tamagoro tamagorou genki factory shiramen
0|ramen|7867|11039|チカッパ|치캇파|라멘|마쓰야마치|松屋町||||chikappa
0|asian|7720|11062|エウレカ|에우레카|아시안|마쓰야마치|松屋町||||eureka
5|izakaya|5565|10583|おにぎり屋 おなかすいた|오니기리야 오나카스이타|이자카야|에비스초|恵美須町|10:30-22:00|||onigiri onakasuita
0|cafe|7080|9195|Butter Museum Osaka||카페·간식|사쿠라가와|桜川
0|asian|7430|9304|禄樹園||중식|니시오하시|西大橋||||rokujyuen
0|meat|7440|9304|ニューベイブ 北堀江店|뉴베이부|돈카츠|니시오하시|西大橋||||new babe nyubeibu
5|izakaya|5627|10614|ぶちかまし|부치카마시|이자카야|에비스초|恵美須町||||buchikamashi
0|curry|7254|9040|That's Pizza 南堀江店||이탈리안|니시나가호리|西長堀
0|cafe|7248|9040|cafe Weg||카페·간식|니시나가호리|西長堀
0|asian|7228|9038|DEVI||아시안|니시나가호리|西長堀|||d
0|izakaya|7224|9038|直島||야키토리|니시나가호리|西長堀
0|sushi|7160|9015|蔵ます||스시|사쿠라가와|桜川||||the maguro masu
0|asian|7146|9013|桜||한식|사쿠라가와|桜川
0|cafe|7001|8999|ローカルストア|로카루스토아|카페·간식|사쿠라가와|桜川||||local store rokarusutoa
5|curry|5693|10751|旬菜ゆらり||일식·식당|에비스초|恵美須町||||yurari
5|izakaya|5618|10680|TAISEI||이자카야|에비스초|恵美須町
5|cafe|5626|10635|Arcadia||카페·간식|에비스초|恵美須町
4|asian|9848|9943|遙華||중식|기타신치|北新地
5|asian|5874|10598|老派酒肆||중식|에비스초|恵美須町
5|izakaya|5881|10642|うおいち|우오이치|이자카야|에비스초|恵美須町||||uoichi
5|ramen|5876|10666|蕎麦とラー油で幸なった。||소바|에비스초|恵美須町||||tora de natta
0|asian|7487|10661|芙蓉苑||중식|나가호리바시|長堀橋
0|curry|7487|10701|上等カレー||카레|나가호리바시|長堀橋|||d|kare
0|curry|7256|9235|むろや 堀江本店|무로야|음식점|니시오하시|西大橋||||muroya inari muroya
2|izakaya|6535|10420|大阪焼トンセンター||이자카야|닛폰바시|近鉄日本橋||||tonsenta
2|izakaya|6805|10479|利き酒家||이자카야|닛폰바시|近鉄日本橋
1|sushi|6930|10421|銀座鮨|긴자스시|스시|닛폰바시|近鉄日本橋
1|curry|7538|11033|Toyoさんの台所||음식점|마쓰야마치|松屋町||||toyosanno
1|cafe|7537|10948|CRAFT CAFE||카페·간식|마쓰야마치|松屋町
1|okonomi|7537|10942|粉味屋||오코노미·철판|마쓰야마치|松屋町
0|curry|8248|10932|あじと|아지토|카레|사카이스지혼마치|堺筋本町|||d|ajito
5|ramen|5625|10498|歴史を刻め日本橋||라멘|에비스초|恵美須町
5|curry|5623|10417|一釜食堂||일식·식당|에비스초|恵美須町
0|asian|7939|11057|ツキノワ|츠키노와|아시안|사카이스지혼마치|堺筋本町|11:30-16:00|||tsukinowa
0|izakaya|7939|11053|うぬぼれ酒場|우누보레사카바|이자카야|사카이스지혼마치|堺筋本町||||unubore
0|asian|7934|11055|AKASH||아시안|사카이스지혼마치|堺筋本町|11:00-15:30,17:00-23:00
0|curry|7959|11051|グラスゴウ食堂|구라스고우식당|일식·식당|사카이스지혼마치|堺筋本町||||gurasugou
0|asian|7964|11051|マドラス|마도라스|아시안|사카이스지혼마치|堺筋本町||||madorasu
0|cafe|7826|10942|VIP||카페·간식|마쓰야마치|松屋町
0|izakaya|7865|10943|プンカー|푼카|이자카야|사카이스지혼마치|堺筋本町||||punka
0|curry|7923|10833|L'orma||이탈리안|사카이스지혼마치|堺筋本町
0|curry|7955|10828|NINNA MANNA||이탈리안|사카이스지혼마치|堺筋本町
0|izakaya|7999|10854|馳走庵||이자카야|사카이스지혼마치|堺筋本町|||d
0|cafe|7983|10851|alto||카페·간식|사카이스지혼마치|堺筋本町
0|curry|8101|10760|RISTRANTE SPELLO||음식점|사카이스지혼마치|堺筋本町
0|izakaya|8095|10754|さかな家||이자카야|사카이스지혼마치|堺筋本町||||sakana
0|curry|7902|11181|Sukhasana Pozzuoli||이탈리안|마쓰야마치|松屋町
0|curry|8003|11048|Kitakyuuoji Tsugaya||음식점|사카이스지혼마치|堺筋本町
1|asian|7604|11043|一風亭||중식|마쓰야마치|松屋町
1|curry|7547|11061|Bistro MOUSQUETON||프렌치|마쓰야마치|松屋町
4|asian|10315|10484|裕華樓|유카로우|중식|나카자키초|中崎町||||yukarou
0|izakaya|7683|11035|風||이자카야|마쓰야마치|松屋町
0|cafe|7684|11043|ETOILE||카페·간식|마쓰야마치|松屋町
0|curry|7720|10921|食彩と縁 小森||일식·식당|나가호리바시|長堀橋
0|cafe|7764|10940|cafe Again||카페·간식|마쓰야마치|松屋町
0|izakaya|7768|10939|おばんざい酒場 DAN DAN ～暖々～||이자카야|마쓰야마치|松屋町||||obanzai dan dan
1|curry|7576|10917|YUZAN||음식점|나가호리바시|長堀橋
0|curry|7633|10935|ココカラ|코코카라|음식점|마쓰야마치|松屋町||||kokokara
0|izakaya|7590|10706|くるみ|쿠루미|이자카야|나가호리바시|長堀橋||||kurumi
0|meat|7589|10702|船場亭||야키니쿠|나가호리바시|長堀橋
0|izakaya|7589|10704|やまぐち|야마구치|이자카야|나가호리바시|長堀橋|||d|yamaguchi
0|cafe|7604|10716|BooBoo･Pink||카페·간식|나가호리바시|長堀橋
0|curry|7581|10724|塩町 おばこそば||일식·식당|나가호리바시|長堀橋||||obakosoba
5|meat|5463|9932|串やき処 軒先||야키니쿠|이마미야에비스|今宮戎||||yaki
0|curry|8299|10633|にくまるや|니쿠마루야|음식점|사카이스지혼마치|堺筋本町|11:00-23:00|||nikumaruya
0|izakaya|8333|10532|じぶんどき|지분도키|이자카야|사카이스지혼마치|堺筋本町|||d|jibundoki
0|asian|6941|9598|Bleu||중식|난바|大阪難波
0|cafe|7774|10208|Melbourne Coffee||카페·간식|신사이바시|心斎橋|09:00-14:00
0|curry|8282|10769|The Lively Kitchen||프렌치|사카이스지혼마치|堺筋本町
4|curry|10696|10082|Kohaku||카레|우메다|大阪梅田
4|asian|10267|9996|屋台餃子 あらき||교자|히가시우메다|東梅田|11:00-23:00|||araki
4|curry|10251|9978|丼丼亭||일식·식당|히가시우메다|東梅田
4|izakaya|10268|9978|魚 de バール ウオチカ。||이자카야|우메다|梅田||||de baru uochika
4|sushi|10264|9972|すし酒場 さしす|스시사카바 사시스|스시|우메다|梅田||||sushi sashisu
4|izakaya|10259|9987|串かつだるま|쿠시카츠다루마|쿠시카츠|히가시우메다|東梅田|||d|katsudaruma
4|curry|10264|9992|牛たん焼き 仙台 辺見||일식·식당|히가시우메다|東梅田|||d|tan ki
2|izakaya|7114|10815|居酒屋新|이자카야 신|이자카야|닛폰바시|日本橋||||izakaya shin izakayashin
4|meat|9657|10172|焼肉心たけ||야키니쿠|오에바시|大江橋||||take
1|cafe|6357|9548|OSARU COFFEE||카페·간식|JR난바|JR難波
4|curry|9731|9961|Ohana||음식점|기타신치|北新地
4|asian|9728|9960|華風 一軒目||중식|기타신치|北新地
4|curry|10953|9900|おでん 八重福||일식·식당|나카쓰|中津||||oden
0|ramen|6970|9888|ガテン|가텐|면 요리|난바|なんば||||gaten
0|curry|6970|9884|藍の青||음식점|난바|なんば
4|ramen|9211|10183|京屋||우동|요도야바시|淀屋橋
1|curry|6970|9949|十方||일식·식당|난바|なんば
1|ramen|6974|9954|一蓮家|이치레냐|면 요리|난바|なんば||||ichirenya
1|izakaya|6973|9944|大希||이자카야|난바|なんば
4|izakaya|9661|10173|鳥貴族|토리키조쿠|야키토리|오에바시|大江橋|||d|torikizoku
4|curry|9624|10069|博多女||일식·식당|오에바시|大江橋
4|meat|9713|10060|NISHIDERIA 堀||야키니쿠|오에바시|大江橋
4|curry|9716|10061|彩り鍋 さかい||일식·식당|오에바시|大江橋||||ri sakai
4|izakaya|9716|10069|PUB TAMAMITSU||이자카야|오에바시|大江橋
4|ramen|9734|10060|はなまるうどん|하나마루돈|우동|기타신치|北新地|10:00-23:00||d|hanamarudon hanamaruudon
4|curry|9683|9165|串揚厨房 Kanta||일식·식당|후쿠시마|福島
2|curry|6529|10417|あずまママ の できたてキッチン|아즈마마마 노 데키타테킷친|음식점|닛폰바시|近鉄日本橋||||azuma mom's fresh off the kitchen azumamama no dekitatekitchin
5|cafe|4868|10369|喫茶キャメル|킷사캬메루|카페·간식|도부쓰엔마에|動物園前||||kissa camel kyameru
4|curry|9831|10236|Fuku||음식점|히가시우메다|東梅田
1|okonomi|7114|10744|お好み焼き 好きやねん|스키야넨|오코노미·철판|닛폰바시|日本橋||||sukiyanen o mi ki kiyanen
4|sushi|10366|9826|立ち寿し しおや||스시|우메다|梅田||||chi shi shioya
4|asian|10366|9834|弐ノ弐||중식|우메다|梅田
4|curry|10353|9838|Sakura||음식점|우메다|梅田
4|asian|9571|9433|堂島＋Dining||아시안|와타나베바시|渡辺橋
5|curry|5385|10593|うさぎや|우사기야|일식·식당|에비스초|恵美須町||||okonomiyaki usagiya usagiya
2|curry|6543|10383|豚とん拍子 難波千日前店|톤톤뵤시|음식점|닛폰바시|近鉄日本橋||||tontonbyoshi tontonnamba ton
4|ramen|10045|10386|揚子江ラーメン 林記|린키|라멘|히가시우메다|東梅田|||d|rinki ramen
4|ramen|10074|10380|西松屋|니시마츠야|라멘|히가시우메다|東梅田||||nishimatsuya
3|sushi|8805|11591|すし処 ひでまる||스시|덴마바시|天満橋||||sushi hidemaru
4|curry|9631|10784|Pizza Cinq||이탈리안|미나미모리마치|南森町
2|ramen|6529|10656|煮干しらーめん 玉五郎 黒門店|니보시 라멘 타마고로 쿠로몬|라멘|닛폰바시|日本橋||||niboshi-ramen tamagoro kuromon shiramen
4|izakaya|10293|10332|ニュー曙||이자카야|히가시우메다|東梅田||||nyu
4|sushi|10280|10335|元禄寿司|겐로쿠 스시|스시|히가시우메다|東梅田||||genroku sushi
4|asian|10290|10318|ペゴパヨ|페고파요|한식|히가시우메다|東梅田||||pegopayo
1|curry|6371|9080|Naniwaku-inari Maru||일식·식당|사쿠라가와|桜川
4|curry|10287|10380|きりんホール食堂|키린호루식당|일식·식당|히가시우메다|東梅田||||kirinhoru
4|curry|10768|10175|もんじゃ焼き しるく|몬자야키 시루쿠|일식·식당|나카자키초|中崎町||||monjayaki siruku monja ki shiruku
5|curry|4423|10642|ナイス|나이스|카레|도부쓰엔마에|動物園前||||naisu
2|izakaya|6290|10580|ときわ亭||이자카야|난바|難波||||tokiwa
5|izakaya|5854|10599|BISTRO KALIMOTXO||이자카야|에비스초|恵美須町
1|sushi|6770|10356|中津川||스시|닛폰바시|近鉄日本橋
1|curry|6770|10353|串料理 いづも||일식·식당|닛폰바시|近鉄日本橋|17:00-24:00|||izumo
4|cafe|9706|9599|Holly's Café 堂島アバンザ店||카페·간식|기타신치|北新地||||holly s caf abanza
5|izakaya|4403|10604|HOGHAUS||이자카야|도부쓰엔마에|動物園前
5|izakaya|4399|10605|飛田酒場||이자카야|도부쓰엔마에|動物園前
2|ramen|7109|10940|ビャンビャン麺 朋友||면 요리|닛폰바시|日本橋|11:00-24:00|||byanbyan
4|izakaya|9951|10158|たか鳥||이자카야|히가시우메다|東梅田|||d|taka
4|sushi|9950|10152|きた寿司|키타스시|스시|히가시우메다|東梅田||||kita
4|izakaya|9980|10021|フジイロック|후지이롯쿠|이자카야|히가시우메다|東梅田||||fujiirokku
4|izakaya|9950|10139|じねん|지넨|이자카야|히가시우메다|東梅田|||d|jinen
4|izakaya|9952|10145|KOHT||이자카야|히가시우메다|東梅田
4|sushi|9940|10176|よこ田||스시|히가시우메다|東梅田||||yoko
4|sushi|9952|10266|ふぐ天神||해산물|히가시우메다|東梅田||||fugu
4|cafe|10855|10430|清浄カフェ|쇼조 카페|카페·간식|나카자키초|中崎町|11:00-18:00|||shojo cafe kafe
0|meat|8252|10261|昭和大衆ホルモン||야키니쿠|혼마치|本町||||horumon
0|cafe|7488|10515|Cafe Morning Box||카페·간식|나가호리바시|長堀橋|08:00-18:00
1|curry|6863|10242|Pivot BASE||음식점|난바|なんば
4|curry|9481|10393|sumile OSAKA||이탈리안|나니와바시|なにわ橋
2|cafe|6793|10798|スパーク女学園||카페·간식|닛폰바시|日本橋||||spark school supaku
2|meat|6640|10576|YAKINIKUEN 忍鬨 日本橋店||야키니쿠|닛폰바시|日本橋
2|izakaya|6624|10626|大鍋や||이자카야|닛폰바시|日本橋
1|sushi|6680|10345|杉玉||스시|닛폰바시|近鉄日本橋|||d
2|curry|6648|10448|ALLEGRO||이탈리안|닛폰바시|近鉄日本橋
2|izakaya|6648|10414|ジャンボ酒場|잔보사카바|이자카야|닛폰바시|近鉄日本橋||||janbo
2|izakaya|6644|10505|天坪屋||이자카야|닛폰바시|近鉄日本橋
1|cafe|6930|10438|無料案内所||카페·간식|닛폰바시|近鉄日本橋
1|curry|6864|10502|八丸||음식점|닛폰바시|近鉄日本橋
4|curry|10587|9924|真菜也||일식·식당|우메다|大阪梅田
4|izakaya|10799|9902|串かつだるま|쿠시카츠다루마|쿠시카츠|우메다|大阪梅田|||d|katsudaruma
4|izakaya|10582|9910|ミライザカ|미라이자카|이자카야|우메다|大阪梅田|||d|miraizaka
4|izakaya|10584|9926|三代目鳥メロ||이자카야|우메다|大阪梅田||||mero
4|izakaya|10588|9929|KI.CHI.RI||이자카야|우메다|大阪梅田
4|izakaya|10621|9891|HUB||이자카야|우메다|大阪梅田|||d
4|izakaya|10617|9896|とりば|토리바|이자카야|우메다|大阪梅田||||toriba
4|meat|10620|9901|焼肉ふうふう亭||야키니쿠|우메다|大阪梅田||||fuufuu
4|cafe|10796|9915|Nable Cafe||카페·간식|우메다|大阪梅田
4|meat|10799|9912|焼肉六甲||야키니쿠|우메다|大阪梅田
4|izakaya|10652|9957|勝男||이자카야|우메다|大阪梅田|||d
4|sushi|10598|9745|Nobu||스시|우메다|大阪梅田|17:00-24:00
4|asian|10672|9779|ひげ|히게|중식|우메다|大阪梅田||||hige
4|curry|10665|9782|タコハウス|타코하우스|일식·식당|우메다|大阪梅田||||takohausu
4|meat|10662|9782|和牛亭||야키니쿠|우메다|大阪梅田
4|izakaya|10678|9778|木ばやし||이자카야|우메다|大阪梅田||||bayashi
4|izakaya|10699|9783|BARMICHE||이자카야|우메다|大阪梅田
4|izakaya|10600|9765|新世界 いっとく|신세카이 잇토쿠|이자카야|우메다|大阪梅田|||d|ittoku
4|meat|10578|9753|大松||야키니쿠|우메다|大阪梅田|||d
4|sushi|10701|9830|鮨とSAKE|스시토SAKE|스시|우메다|大阪梅田
4|asian|10709|9827|蝋燭屋||중식|우메다|大阪梅田
4|izakaya|10590|9744|乾杯屋||이자카야|우메다|大阪梅田|||d
4|sushi|10602|9741|仙酢||스시|우메다|大阪梅田
4|izakaya|10615|9742|牡蠣小屋キヨリト||이자카야|우메다|大阪梅田||||kiyorito
4|meat|10613|9744|鬼に金棒||야키니쿠|우메다|大阪梅田
4|izakaya|10615|9746|濱屋||이자카야|우메다|大阪梅田
4|izakaya|10615|9749|九州||이자카야|우메다|大阪梅田
4|okonomi|10625|9761|お好み焼きメロディ|오코노미야키메로디|오코노미·철판|우메다|大阪梅田||||o mi kimerodi
4|izakaya|10631|9763|イタフレ酒場シェアシェア|이타후레사카바셰아셰아|이자카야|우메다|大阪梅田||||itafure sheashea
4|izakaya|10599|9751|地鶏網焼Shu||이자카야|우메다|大阪梅田
4|curry|10616|9752|たこ伊焼||일식·식당|우메다|大阪梅田||||tako
4|curry|10634|9760|しんぱち食堂|신파치식당|일식·식당|우메다|大阪梅田|||d|shinpachi
4|izakaya|10640|9756|漁火||이자카야|우메다|大阪梅田
4|cafe|10733|9943|HOTEL Chocolat||카페·간식|우메다|大阪梅田
4|curry|10609|9942|農絆卓恵||일식·식당|우메다|大阪梅田
4|izakaya|10843|9715|おくまん|오쿠만|이자카야|나카쓰|中津|||d|okuman
4|meat|10856|9695|瑞炎||야키니쿠|나카쓰|中津
4|curry|10357|10069|しゃぶしゃぶ温野菜||일식·식당|우메다|梅田|||d|shabushabu
4|izakaya|10359|10067|3.6.5酒場|3.6.5사카바|이자카야|우메다|梅田
4|curry|10552|9757|Griante||음식점|우메다|大阪梅田
4|izakaya|10556|9755|和菜美×いろり屋||이자카야|우메다|大阪梅田||||irori
4|izakaya|10559|9754|梅田ごだいご|우메다고다이고|이자카야|우메다|大阪梅田||||godaigo
4|curry|10554|9759|土佐清水ワールド||일식·식당|우메다|大阪梅田|17:00-23:00||d|warudo
4|cafe|10371|9163|Chillpple||카페·간식|오사카|大阪
4|curry|10395|9172|THE JACKSON GARDEN||음식점|오사카|大阪
2|cafe|6649|10373|きみといちご|키미토이치고|카페·간식|닛폰바시|近鉄日本橋||||guesthousejp kimitoichigo
4|cafe|10387|9325|Nakanoshima Qross Cafe||카페·간식|오사카|大阪|10:00-17:00
4|izakaya|10353|9149|SIK eatery||이자카야|오사카|大阪
4|cafe|10093|9420|@JP Cafe||카페·간식|오사카|大阪
4|cafe|10081|9468|あのん CAFE|아논 CAFE|카페·간식|니시우메다|西梅田||||anon cafe
4|izakaya|10581|9546|蛍屋||이자카야|우메다|大阪梅田
4|izakaya|10620|9580|お酒処 ひら井||이자카야|우메다|大阪梅田||||hirai umekita o hira
4|cafe|10228|9990|トラジャコーヒー 富国生命ビル店|토라자 커피|카페·간식|히가시우메다|東梅田||||toraja coffee torajakohi biru
4|cafe|10438|10076|NICO AND ... COFFEE||카페·간식|우메다|大阪梅田
4|curry|10403|10197|MAGIC SOLEIL 太陽と魔法のレストラン||음식점|우메다|大阪梅田||||magic soleil to noresutoran
4|curry|10343|9957|ゆかり|유카리|일식·식당|우메다|梅田|||d|yukari
4|curry|9927|10333|はなたれ|하나타레|음식점|히가시우메다|東梅田||||hanatare
4|meat|9936|10337|いわさき|이와사키|야키니쿠|히가시우메다|東梅田||||iwasaki
4|sushi|9944|10338|ふぐ乃介||해산물|히가시우메다|東梅田||||fugu
4|sushi|9951|10295|天すし||스시|히가시우메다|東梅田||||sushi
4|izakaya|9953|10338|満マル||이자카야|히가시우메다|東梅田||||maru
5|izakaya|4622|12249|ひとひと|히토히토|이자카야|데라다초|寺田町||||hitohito
5|curry|4846|12387|KASUTEIRA TAIYAKI IKKI||음식점|데라다초|寺田町
5|ramen|4776|11459|麺屋|멘야|면 요리|텐노지|天王寺|07:00-21:30
5|sushi|5695|9960|まるよし|마루요시|스시|다이코쿠초|大国町|||d|maruyoshi
5|curry|5758|10061|hanakin||이탈리안|다이코쿠초|大国町
5|izakaya|5758|10056|上方||이자카야|다이코쿠초|大国町
5|curry|5768|10557|LUU's BAO vegan bao speciality shop||음식점|에비스초|恵美須町
1|curry|7043|10107|心斎橋肉劇場|니쿠 게키조우|양식|난바|なんば||||niku gekijou
3|ramen|8284|11529|麺や 恵||면 요리|다니마치욘초메|谷町四丁目
0|ramen|8036|9619|麺鶏 宮崎郷土料理 DOGYAN どぎゃん||면 요리|혼마치|本町||||dogyan dogyan
3|izakaya|8291|11529|居酒屋 大心||이자카야|다니마치욘초메|谷町四丁目
3|curry|8298|11529|まるふ食堂|마루후식당|일식·식당|다니마치욘초메|谷町四丁目||||marufu
0|izakaya|7899|9580|マルショウ酒店||이자카야|니시오하시|西大橋||||marushou
0|izakaya|7910|9533|ルーツサカバ|루츠사카바|이자카야|니시오하시|西大橋||||rutsusakaba
3|izakaya|8287|11529|おでんとお酒 裕音||이자카야|다니마치욘초메|谷町四丁目||||odentoo
0|cafe|7898|9580|Tibet Restaurant and Cafe gallery SNOW LION||카페·간식|니시오하시|西大橋
4|ramen|10014|9923|玉五郎||라멘|히가시우메다|東梅田|||d
3|ramen|7818|11692|麺工房||면 요리|다니마치로쿠초메|谷町六丁目
1|izakaya|6659|10202|新世界串カツいっとく 難波千日前店|신세카이쿠시카츠잇토쿠|쿠시카츠|난바|なんば||||katsuittoku
2|izakaya|6514|10232|勝男 なんば南海通り応援団||이자카야|난바|難波||||nanba ri
5|cafe|5701|10705|カフェ・ド・ココ|카페・도・코코|카페·간식|에비스초|恵美須町||||kafe do koko
4|izakaya|10573|9336|Craft Beer Base leaf||이자카야|오사카|大阪|11:00-23:00|||umekita
0|asian|7379|10351|蜀味天下|쇼쿠미 텐카|중식|신사이바시|心斎橋||||shokumi tenka
1|sushi|6924|10062|Sakasushi||스시|난바|なんば|11:30-23:00
2|asian|6632|10481|Minh Anh||아시안|닛폰바시|近鉄日本橋
2|curry|6417|10410|Olympic||이탈리안|난바|難波
1|curry|6781|10093|K-story||음식점|난바|なんば|12:00-24:00||d
1|asian|6672|10192|Fantasy Food Garden||아시안|난바|なんば|12:00-24:00
4|asian|9898|10357|Ngon巻|논마키|아시안|히가시우메다|東梅田||||nonmaki
4|izakaya|9884|10342|焼き鳥 ばもら|야키토리 바모라|야키토리|히가시우메다|東梅田||||ki bamora
0|cafe|7511|8676|GREEN CAB||카페·간식|니시나가호리|西長堀
4|izakaya|9906|9960|大衆居酒屋第３ビルタイガー||이자카야|히가시우메다|東梅田||||3birutaiga
4|ramen|9914|9952|ラーメンステーション大阪駅前第３ビル||라멘|히가시우메다|東梅田||||ramensuteshon 3biru
4|meat|9907|9950|ぶどう亭||스테이크|히가시우메다|東梅田||||budou
4|cafe|9897|9981|Holly's Cafe||카페·간식|히가시우메다|東梅田|||d
4|cafe|9894|9983|フジオ珈琲|후지오커피|카페·간식|히가시우메다|東梅田|||d|fujio
2|curry|6476|10440|kurogeWague||음식점|닛폰바시|近鉄日本橋
5|curry|4585|11209|グリル マルヨシ|구리루 마루요시|음식점|텐노지|天王寺||||grill maruyoshi guriru maruyoshi
4|ramen|10085|10171|麺哲|멘테츠|면 요리|히가시우메다|東梅田||||mentetsu
4|ramen|10529|9790|田毎そば||소바|우메다|大阪梅田||||soba
5|curry|5857|10931|カラアゲヤ カミヤ|카라아게야 카미야|음식점|시텐노지마에|四天王寺前夕陽ヶ丘||||karaageya kamiya
4|curry|9947|10137|404 Not Found Osaka||음식점|히가시우메다|東梅田||||yonmaruyon nottofaundooosaka
5|izakaya|5545|9752|鳥貴族 大国町店|토리키조쿠|야키토리|다이코쿠초|大国町||||torikizoku map torikizoku
5|cafe|5512|9730|Conner Coffee||카페·간식|다이코쿠초|大国町
5|ramen|5487|9758|山西刀削麺||면 요리|다이코쿠초|大国町
5|asian|5437|9805|餃子558|교자558|교자|다이코쿠초|大国町
5|cafe|5228|9743|キジムナー|키지무나|카페·간식|신이마미야|新今宮||||kyodoweb sakura kijimuna
5|izakaya|5216|9743|エノキ屋酒店||이자카야|신이마미야|新今宮||||plaza rakuten enoki
0|izakaya|8429|10634|居酒屋まんまん|이자카야만만|이자카야|사카이스지혼마치|堺筋本町||||manman
4|asian|10023|10072|町中華パンダ厨房||중식|히가시우메다|東梅田||||panda
4|curry|10023|10067|天神 蛸八|텐진 타코하치|일식·식당|히가시우메다|東梅田||||tenjin takohachi
2|curry|6491|10454|あばらや|아바라야|일식·식당|닛폰바시|近鉄日本橋||||abaraya abaraya namba
5|cafe|4316|11314|友安製作所||카페·간식|아베노|阿倍野
4|cafe|9881|10893|Bread, Espresso & Roastery||카페·간식|미나미모리마치|南森町
4|meat|10370|9100|キヨミズホール|키요미즈호루|야키니쿠|오사카|大阪||||kiyomizuhoru
4|curry|10583|9247|boo boo boo||일식·식당|나카쓰|中津
4|cafe|9694|9869|グリーンピース|구린피스|카페·간식|기타신치|北新地||||gurinpisu
3|ramen|8289|11692|やたがらす|야타가라스|면 요리|다니마치욘초메|谷町四丁目||||yatagarasu
3|asian|8268|11693|喜楽園||중식|다니마치욘초메|谷町四丁目
3|cafe|8283|11592|トルファン|토루판|카페·간식|다니마치욘초메|谷町四丁目||||torufan
4|izakaya|10087|10050|かど升||이자카야|히가시우메다|東梅田||||kado
4|izakaya|10687|9754|鳥貴族 梅田D.D.ハウス店|토리키조쿠|야키토리|우메다|大阪梅田||||torikizoku d d hausu
4|izakaya|10715|9746|おくまん 梅田D.D.ハウス店|오쿠만|이자카야|우메다|大阪梅田||||okuman d d hausu
4|izakaya|10225|10063|楽蔵||이자카야|히가시우메다|東梅田
4|cafe|10034|10013|サンシャイン|산샤인|카페·간식|히가시우메다|東梅田||||sanshain
4|izakaya|9971|10125|寅八商店||이자카야|히가시우메다|東梅田
4|izakaya|9970|10111|土佐清水ワールド||이자카야|히가시우메다|東梅田|||d|warudo
4|cafe|10338|9916|チャンアン|찬안|카페·간식|우메다|梅田||||chanan
4|curry|10358|10015|甲賀流||음식점|우메다|梅田
4|curry|10359|10028|会津屋|아이즈야|음식점|우메다|梅田
4|curry|10365|10035|十八麦||음식점|우메다|梅田
4|curry|10375|10016|道頓堀くくる|도톤보리쿠쿠루|음식점|우메다|梅田|||d|kukuru
1|cafe|6941|9924|Dart Coffee||카페·간식|난바|なんば|06:30-18:00
1|meat|6521|9872|焼肉 はぐれ雲|야키니쿠 하구레구모|야키니쿠|난바|なんば||||haguregumo nanba hagure
4|cafe|9974|9897|The Second Room Cafe / Vegan & Glutenfree Osaka||카페·간식|히가시우메다|東梅田|11:00-22:00|||veganandglutenfree osaka
0|izakaya|7119|9749|Music & Sound ‪Live Bar BK||이자카야|요쓰바시|四ツ橋|18:00-28:00
4|cafe|10712|10601|レインボー|레인보|카페·간식|나카자키초|中崎町||||rainbow reinbo
4|izakaya|10686|10599|厨 Shuhari||이자카야|나카자키초|中崎町
4|curry|10596|10054|Reny bagel||음식점|우메다|大阪梅田
4|curry|10433|10101|蛸之徹||음식점|우메다|大阪梅田
4|izakaya|10253|10100|まぐろセンター|마구로센타|이자카야|히가시우메다|東梅田||||magurosenta
4|izakaya|10085|10017|十忠八九||이자카야|히가시우메다|東梅田
4|izakaya|10676|9746|大衆酒場 はち 梅田DDハウス店||이자카야|우메다|大阪梅田||||hachi ddhausu
4|cafe|10521|10106|The Alley||카페·간식|우메다|大阪梅田
1|ramen|6509|10001|おらが蕎麦||소바|난바|なんば|||d|gourmet kineya oraga
2|asian|6919|10689|中華料理 刀郎餐厅||중식|닛폰바시|日本橋
4|meat|10166|9418|北新地さつま|기타신치사츠마|야키니쿠|오사카|大阪||||satsuma
4|okonomi|10158|9424|道頓堀くくる|도톤보리쿠쿠루|타코야키|오사카|大阪|||d|kukuru
4|izakaya|10150|9429|HUB||이자카야|오사카|大阪|||d
4|izakaya|10142|9435|串かつ松葉||쿠시카츠|오사카|大阪|11:00-23:00|||katsu
4|cafe|10094|9423|観音屋 KITTE大阪店||카페·간식|오사카|大阪||||kannonya
0|meat|7526|10558|とんかつ和幸||돈카츠|나가호리바시|長堀橋|||d|tonkatsu
2|cafe|6724|10801|Barista Map||카페·간식|닛폰바시|日本橋
4|cafe|10578|9306|KOKO HEAD CAFE||카페·간식|오사카|大阪
4|okonomi|10188|9338|お好み焼き いまり|오코노미야키 이마리|오코노미·철판|오사카|大阪||||o mi ki imari
4|ramen|10333|9805|釜たけうどん||우동|우메다|梅田|||d|takeudon
3|cafe|8279|12169|OSA Coffee Parks||카페·간식|다니마치욘초메|谷町四丁目
4|izakaya|9789|9455|たか鳥||이자카야|니시우메다|西梅田|||d|taka
0|cafe|6957|9759|OK Coffee||카페·간식|난바|大阪難波|11:00-20:00
4|cafe|9893|9340|The tea SUPPORTED BY MLESNA||카페·간식|니시우메다|西梅田
4|meat|10333|10465|結局たれ||야키니쿠|나카자키초|中崎町||||tare
4|curry|10071|9443|ディップガーデンテラス KITTE大版店||음식점|니시우메다|西梅田||||dippugadenterasu kitte
1|sushi|6613|9822|海鮮もんじゃ海老蔵|카이센 Monjya 에비조|해산물|난바|なんば||||kaisen monjya ebizo genjisoba monja
0|cafe|8229|9968|Tip Toe Cafe and Bar||카페·간식|혼마치|本町||||tiptoe honmachi
0|cafe|8264|9854|Party & Buffet Garden||카페·간식|혼마치|本町||||marriott
0|cafe|7667|10792|クノップ|쿠놋푸|카페·간식|나가호리바시|長堀橋||||kunoppu
4|izakaya|10710|9719|権之介||이자카야|우메다|大阪梅田
0|cafe|7415|9576|For You||카페·간식|요쓰바시|四ツ橋
0|curry|8234|9973|La Verandah||음식점|혼마치|本町
4|curry|9950|10175|常夜燈||일식·식당|히가시우메다|東梅田
4|meat|9951|10269|はなわ|하나와|야키니쿠|히가시우메다|東梅田||||hanawa
4|curry|10087|10136|Classico||이탈리안|히가시우메다|東梅田
4|curry|10086|10142|一国一城||일식·식당|히가시우메다|東梅田
4|curry|10088|10144|串あれ||일식·식당|히가시우메다|東梅田||||are
4|meat|10090|10131|どうらく|도라쿠|야키니쿠|히가시우메다|東梅田||||douraku
4|izakaya|10076|10122|旬彩家 山治||이자카야|히가시우메다|東梅田
4|izakaya|10087|10027|名代なかの食鶏||이자카야|히가시우메다|東梅田||||nakano
4|meat|10368|10264|焼肉 タンとハラミ|야키니쿠 탄토하라미|야키니쿠|히가시우메다|東梅田||||tantoharami
4|meat|9612|9537|クラフトバーガー 堂島|Craft 버거 도지마|버거|와타나베바시|渡辺橋|11:00-22:30|||craft burger dojima craftburger kurafutobaga
3|izakaya|8224|12195|Beer & Play Station ちるちる|Beer & Play Station 치루치루|이자카야|다니마치욘초메|谷町四丁目||||beer play station chiruchiru
3|meat|8211|12191|Craft Burger Co.||버거|다니마치욘초메|谷町四丁目|||d
3|cafe|8206|12197|Micasadeco the Park||카페·간식|다니마치욘초메|谷町四丁目
3|curry|8192|12190|Parfait de Merrily||음식점|다니마치욘초메|谷町四丁目
4|ramen|9899|10141|Hyoutei Soba||소바|히가시우메다|東梅田|11:00-23:00
1|izakaya|6806|10445|Music Bar DIG||이자카야|닛폰바시|近鉄日本橋
1|asian|7348|10706|本宮的茶 大阪｜タピオカミルクティー専門店｜BEN GONG’S TEA Osaka｜Boba & Chinese Style Tea｜ベンゴンズティー 大阪||중식|나가호리바시|長堀橋|11:00-22:30|||bengongstea osaka app tapiokamirukuti ben gong s tea osaka boba chinese style tea bengonzuti
1|curry|6859|9968|ゆめ八難波店|유메 하치 Namba|음식점|난바|なんば||||yume hachi namba yume
1|meat|6793|10207|とりすけ|토리스케|야키니쿠|난바|なんば||||torisuke
1|meat|6609|9934|ステーキ&カツレツ Nanba 4029|스테키&카츠레츠 Nanba 4029|스테이크|난바|なんば||||steak & cutlets nanba 4029 suteki katsuretsu nanba 4029
2|asian|6098|10775|Oishi Việt Food||아시안|난바|難波|11:00-21:00
5|cafe|5702|10585|茶庭 仁 Chatei Jin||카페·간식|에비스초|恵美須町
4|ramen|10538|9790|Soba to Tempura Ishiraku MARK IS Minatomirai||소바|우메다|大阪梅田||||mec markis
4|curry|10450|9475|手打ちそば 石月|테우치 소바 이시즈키 Grand Front 오사카|일식·식당|오사카|大阪||||teuchi soba ishizuki grand front osaka chisoba
4|cafe|10956|9735|PIAS Gallery Art Cafe||카페·간식|나카쓰|中津
4|ramen|10062|9476|Ishi-usubiki Nihachi Soba Sobashiki LUCUA Osaka||소바|니시우메다|西梅田
0|curry|7258|9930|Pizza TOKIO STUDIAM||이탈리안|신사이바시|心斎橋|11:30-23:00
4|izakaya|9524|9369|贔屓屋||이자카야|와타나베바시|渡辺橋|||d
4|curry|10217|9534|からふね屋カレー店|카라후네야카레점|카레|오사카|大阪||||karafune kare
4|izakaya|10255|9201|Timeout||이자카야|오사카|大阪
4|curry|10189|9482|北極星|홋쿄쿠세이|음식점|오사카|大阪
4|asian|10403|10464|チカチキン|치카치킨|한식|나카자키초|中崎町||||chikachikin
5|izakaya|5200|10602|串かつ じゃんじゃん|쿠시카츠 잔잔|쿠시카츠|도부쓰엔마에|動物園前||||katsu janjan
2|cafe|6356|10700|らてめいと|라테메이토|카페·간식|닛폰바시|日本橋||||ratemeito
5|izakaya|5656|9811|貴鶏屋||이자카야|다이코쿠초|大国町
5|cafe|5661|9814|LR GRAND BLEU||카페·간식|다이코쿠초|大国町
5|sushi|5638|9811|元祖343鮨|간소343스시|스시|다이코쿠초|大国町
0|asian|7767|10158|白鳳||중식|신사이바시|心斎橋
5|ramen|5043|10626|うどんそば松屋||우동|도부쓰엔마에|動物園前||||udonsoba
1|curry|7184|10716|Bhatti||음식점|나가호리바시|長堀橋
5|asian|5407|10675|Third Eye Indian & Nepalese Restaurant & Spice Mart||아시안|에비스초|恵美須町|11:00-24:00
4|meat|10013|9601|CENTRUM||야키니쿠|니시우메다|西梅田|11:30-14:00,17:30-21:00|||sentoramu hiltonjapan
4|cafe|9976|9601|MYPLACE Cafe & Bar||카페·간식|니시우메다|西梅田||||maipureisu kafeandoba hiltonjapan
4|izakaya|9886|10425|大安||이자카야|히가시우메다|東梅田
4|ramen|9863|10177|つぼや|츠보야|면 요리|히가시우메다|東梅田|||d|tsuboya
4|curry|10358|10268|サーモンLabo|사몬Labo|음식점|히가시우메다|東梅田||||samonlabo
4|sushi|10349|9961|すし金||스시|우메다|梅田||||sushi
4|cafe|9924|9815|Antico Caffè||카페·간식|기타신치|北新地
4|ramen|9890|9819|つけ麺 紋次郎||라멘|기타신치|北新地||||tsuke
4|izakaya|9899|10471|maggy||이자카야|히가시우메다|東梅田
4|izakaya|9886|10405|のぐち|노구치|이자카야|히가시우메다|東梅田||||sasaya company noguchi
4|asian|9898|10397|タイヤタイ|타이야타이|아시안|히가시우메다|東梅田||||taiyatai
0|curry|7918|9037|Pizzeria Taniguchi||음식점|아와자|阿波座
4|ramen|10466|10269|ラーメン大戦争||라멘|나카자키초|中崎町||||ramen
4|ramen|9855|9768|至極の麺 華||면 요리|기타신치|北新地
4|asian|9855|9779|北京飯店||중식|기타신치|北新地|||d
1|cafe|6594|10123|レコード喫茶 グラフィティ|레코도킷사 구라피티|카페·간식|난바|なんば||||rekodo gurafiti
1|curry|6578|10122|京都力山||일식·식당|난바|なんば
1|curry|6577|10128|みずき|미즈키|일식·식당|난바|なんば||||mizuki
1|curry|6577|10131|のどか|노도카|일식·식당|난바|なんば||||nodoka
1|cafe|6588|10106|mog||카페·간식|난바|なんば
2|sushi|6347|10272|大興寿司||스시|난바|難波
2|meat|6355|10267|焼肉ここから|야키니쿠코코카라|야키니쿠|난바|難波||||kokokara
2|ramen|6398|10273|はなまるうどん 難波なんさん通り店|하나마루돈|우동|난바|難波|10:00-23:00|||hanamarudon hanamaru udon hanamaruudon nansan ri
1|izakaya|6590|10082|矗々家||이자카야|난바|なんば
1|sushi|6793|10450|寿司と天ぷら明||스시|닛폰바시|近鉄日本橋||||to pura
0|cafe|8051|10139|珈琲館 亜羅毘加（アラビカ）||카페·간식|혼마치|本町||||arabika
2|izakaya|6953|11187|焼鳥 祐||야키토리|다니마치큐초메|谷町九丁目
4|cafe|10517|9335|LOHE||카페·간식|오사카|大阪
0|curry|6926|9838|Casablanca Namba Riverside||음식점|난바|大阪難波|11:00-24:00
1|curry|7510|10849|さち福や||음식점|나가호리바시|長堀橋|||d|fujiofood sachi ya
0|curry|8072|9660|Pasta+||이탈리안|혼마치|本町
1|ramen|6933|10294|ラー麺ずんどう屋 宗右衛門町||면 요리|닛폰바시|近鉄日本橋||||zundouya ra zundou
1|meat|6934|10300|肉八||야키니쿠|닛폰바시|近鉄日本橋
1|curry|6933|10320|一味禅||음식점|닛폰바시|近鉄日本橋|||d|ichimizen
1|meat|6886|10415|神戸牛和ノ宮 道頓堀本店||야키니쿠|닛폰바시|近鉄日本橋||||koubegyuu
1|izakaya|6398|9885|まさちゃん|마사찬|이자카야|난바|難波||||masachan
4|curry|10509|9068|オカシパワーバイバウンドハウス|오카시파와바이바운도하우스|음식점|오사카|大阪||||okashi power by pound house okashipawabaibaundohausu
0|curry|7967|9345|IN and OUT||음식점|혼마치|本町
0|izakaya|7966|9341|たわら家||이자카야|혼마치|本町||||tawara
0|ramen|7976|9341|蕎喜||소바|혼마치|本町
0|ramen|8031|9338|麺飯天国||면 요리|혼마치|本町
0|ramen|8040|9338|いろは|이로하|우동|혼마치|本町|||d|kokoroikiudoniroha iroha
0|sushi|8043|9337|やねん寿司|야넨스시|스시|혼마치|本町||||yamaki osaka yanen
0|cafe|8061|9336|CABIN||카페·간식|혼마치|本町
0|curry|7611|9364|Fielder's Choice the Bullpen||음식점|니시오하시|西大橋
0|izakaya|7616|9363|喜心|키고코로|야키토리|니시오하시|西大橋||||kigokoro
0|ramen|7785|9354|鶏白湯・芳醇醤油らーめん||라멘|니시오하시|西大橋||||ramen
0|curry|7788|9358|まごころ料理 鷲見||일식·식당|니시오하시|西大橋||||sumi magokoro magokoro
0|ramen|7788|9353|うどん山斗||우동|니시오하시|西大橋||||udon
0|asian|7871|9349|シダラタ|시다라타|아시안|니시오하시|西大橋|||d|siddartha c950819 shidarata
2|ramen|6207|10069|Kinmugi||라멘|난바|難波
0|sushi|7157|10006|Kaiten Sushi Ginza Onodera||스시|신사이바시|心斎橋
1|okonomi|6810|10098|Namba Okonomiyaki Ajinoya Honten||오코노미·철판|난바|なんば
4|cafe|10875|10473|MARK COFFEE ROASTERS||카페·간식|나카자키초|中崎町|11:00-18:00
3|sushi|8316|10955|本町ぼんてん|혼마치본텐|해산물|사카이스지혼마치|堺筋本町|17:00-24:00|||bonten
4|cafe|9913|9915|スパニョラ|스파뇨라|카페·간식|히가시우메다|東梅田||||supanyora
4|curry|9850|9837|いわむら|이와무라|프렌치|기타신치|北新地||||iwamura
4|cafe|10748|9863|Patisserie à la campagne||카페·간식|우메다|大阪梅田
0|curry|7080|9750|El Taco Del Mar||양식|요쓰바시|四ツ橋
0|cafe|7132|9762|Bontemps||카페·간식|요쓰바시|四ツ橋
0|curry|7600|10152|せいらく|세이라쿠|음식점|신사이바시|心斎橋||||seiraku
0|cafe|7587|10182|Period||카페·간식|신사이바시|心斎橋
0|meat|7583|10274|肉匠 牛虎||야키니쿠|신사이바시|心斎橋||||shinsaibashi gyuko
0|sushi|7590|10452|刀寿司||스시|나가호리바시|長堀橋||||katanasushi love
2|asian|6479|10407|オオサカチャオメン 難波千日前店|오오사카차오멘 난바센니치마에점|중식|난바|難波||||oosakachaomen
0|izakaya|7124|9776|146 State||이자카야|요쓰바시|四ツ橋
5|izakaya|5030|10632|串かつおうじ|쿠시카츠오지|쿠시카츠|도부쓰엔마에|動物園前|||d|takoyakioji katsuouji
0|cafe|7244|9886|Basement Coffee & Sandwiches||카페·간식|요쓰바시|四ツ橋
4|cafe|10652|10787|main Night&Day||카페·간식|나카자키초|中崎町|11:30-18:00
0|sushi|8286|10599|Otarueiroku Sushi||스시|사카이스지혼마치|堺筋本町
2|asian|6326|10333|王氏麻麻辣辣烫||중식|난바|難波|12:30-23:30|||wang's spicy hot pot
1|okonomi|7105|10195|大分からあげと鉄板焼 勝男||오코노미·철판|신사이바시|心斎橋||||karaageto
1|sushi|7048|10334|創作料理 鮨 たかひろ|창작요리 스시 타카히로|스시|닛폰바시|近鉄日本橋||||sousakuryouri-sushi takahiro takahiro
5|curry|5416|10386|Kita Liquid Port||음식점|에비스초|恵美須町
4|cafe|10237|9166|Café Kitsuné Osaka||카페·간식|오사카|大阪|10:00-21:00
4|ramen|9902|9338|そじ坊||면 요리|니시우메다|西梅田||||soji
4|curry|9900|9328|牛たん焼き仙台辺見||일식·식당|니시우메다|西梅田|||d|tan ki
0|izakaya|8268|10261|昭和酒場 白鳥||이자카야|혼마치|本町
4|izakaya|9847|10680|地鶏屋 逢喜|아키|이자카야|미나미모리마치|南森町||||aki
4|curry|10710|10194|うおまつ|우오마츠|음식점|나카자키초|中崎町||||uomatsu
4|curry|10712|10464|濱鮓||음식점|나카자키초|中崎町
4|cafe|10815|10380|Pulse||카페·간식|나카자키초|中崎町
4|cafe|10708|10170|MOON+CAFE||카페·간식|우메다|大阪梅田
2|curry|6841|11353|すきやきしゃぶしゃぶ大牧場||음식점|다니마치큐초메|谷町九丁目||||sukiyakishabushabu
3|cafe|8664|11495|WILLOW COFFEE STAND||카페·간식|덴마바시|天満橋
4|curry|10474|10232|かつ丼吉兵衛||일식·식당|우메다|大阪梅田||||katsu
4|izakaya|9867|9742|ボクのスタンド|보쿠노스탄도|이자카야|기타신치|北新地||||bokunosutando
3|ramen|8660|11698|縁||소바|덴마바시|天満橋|||d
3|curry|8660|11693|天幕||음식점|덴마바시|天満橋||||tent
0|curry|7791|10004|Oh.lala||프렌치|신사이바시|心斎橋
0|curry|8060|10493|八百屋とごはん むかい||일식·식당|사카이스지혼마치|堺筋本町|08:00-23:00|||togohan mukai
0|meat|8121|10260|NewBang Burger||버거|혼마치|本町
4|cafe|10720|9743|Alice in Fantasy Land||카페·간식|우메다|大阪梅田
0|izakaya|7481|10195|車||이자카야|신사이바시|心斎橋
5|ramen|4923|10606|今里焼きそば||면 요리|도부쓰엔마에|動物園前||||kisoba
5|izakaya|5095|10702|昭和酒屋||이자카야|도부쓰엔마에|動物園前
5|izakaya|5093|10694|味の大砲||이자카야|도부쓰엔마에|動物園前
5|curry|4965|10656|Ai Bánh Mì||음식점|도부쓰엔마에|動物園前
5|curry|4993|10666|ひとあじ|히토아지|음식점|도부쓰엔마에|動物園前||||hitoaji
5|asian|5164|10332|Mary Spice||아시안|신이마미야|新今宮
5|cafe|5003|11071|ENFUSE||카페·간식|텐노지|天王寺
5|sushi|5129|10239|阿斗||스시|신이마미야|新今宮
5|izakaya|5122|10574|だるま商店||이자카야|도부쓰엔마에|動物園前||||daruma
5|curry|5094|10562|太陽軒||음식점|도부쓰엔마에|動物園前
5|curry|5120|10507|大坪商店||음식점|신이마미야|新今宮駅前
0|curry|7741|9804|WCB DARK LAB (West Coast Brewing)||양식|신사이바시|心斎橋
4|curry|9957|10659|Menya Char Siu Dream (Jinrui Mina Menrui)||음식점|미나미모리마치|南森町
1|curry|7217|10317|Taiyo||음식점|신사이바시|心斎橋
5|curry|5454|10416|Andryu||음식점|에비스초|恵美須町
2|asian|5971|9909|タージマハルエベレスト 難波中店||아시안|다이코쿠초|大国町||||taj mahal everest nambanaka tajimaharueberesuto
2|ramen|5976|9824|周記蘭州牛肉面||면 요리|다이코쿠초|大国町
4|ramen|10379|10453|めん屋こがね|멘야코가네|라멘|나카자키초|中崎町|11:30-16:00|||men kogane
0|meat|7239|10118|燒肉麓の宫|야키니쿠 로쿠노미야|야키니쿠|신사이바시|心斎橋||||yakiniku rokunomiya
0|cafe|8016|10158|KAMAKURA||카페·간식|혼마치|本町
0|ramen|8067|10138|はなまるうどん|하나마루돈|우동|혼마치|本町|||d|hanamaruudon
0|curry|8246|10161|花まる亭||음식점|혼마치|本町||||maru
0|izakaya|8255|10146|肉屋の肉バル||이자카야|혼마치|本町||||no baru
0|ramen|8261|10162|ラーメン町田商店||라멘|혼마치|本町||||ramen
0|curry|8259|10145|杉玉||음식점|혼마치|本町|||d
0|curry|8265|10145|和牛と豚||음식점|혼마치|本町
0|asian|8286|10145|rho||아시안|혼마치|本町
0|ramen|8284|10167|KO-SOBAN||소바|혼마치|本町
0|ramen|7934|10137|きりん寺||라멘|혼마치|本町||||kirin
2|sushi|6632|10741|Kuromon sushi||스시|닛폰바시|日本橋
0|ramen|7117|9783|つけ麺 雀 アメ村本店|츠케멘 스즈메|라멘|요쓰바시|四ツ橋||||tsukemen suzume tsuke ame
1|meat|7104|10204|神戸ビーフwagyuハウス 和牛王国 心斎橋 焼肉|와규 Kingdom|야키니쿠|신사이바시|心斎橋||||wagyu kingdom bifuwagyuhausu
4|curry|10033|9624|四季自然喰処 たちばな ヒルトンプラザイースト店||일식·식당|니시우메다|西梅田||||tachibana hirutonpurazaisuto
1|ramen|6515|9824|うどん・そば 丸一屋||우동|난바|なんば||||udon soba
1|curry|6506|9824|蛸焼とおでん 友の||음식점|난바|なんば||||tooden no
2|curry|5962|9738|志|신|일식·식당|다이코쿠초|大国町||||sin
4|sushi|10321|10203|ニューすしセンター 堂山店|뉴스시센타|스시|히가시우메다|東梅田||||nyusushisenta
1|izakaya|6383|9826|まるや精肉店||이자카야|난바|なんば||||maruya
1|izakaya|6391|9827|炭火焼き 煙||이자카야|난바|なんば
2|asian|5995|9808|餃子の王将|교자노 오쇼|교자|다이코쿠초|大国町|||d|gyoza no ohsho
2|izakaya|5981|9805|からから苑||이자카야|다이코쿠초|大国町||||karakara
1|asian|6223|9724|ナジミキンパ|나지미킨파|한식|난바|難波||||najimikinpa
1|ramen|6205|9713|好屋麺||면 요리|난바|難波
1|ramen|6207|9708|にーぼ|니보|라멘|난바|難波
1|izakaya|6199|9712|まいまい|마이마이|이자카야|난바|難波||||maimai
1|izakaya|6165|9703|山勇||이자카야|난바|難波
1|curry|6104|9596|Junction namba||음식점|다이코쿠초|大国町
1|cafe|6111|9624|AUN COFFEE||카페·간식|다이코쿠초|大国町
2|izakaya|5911|9806|串かつ 元かつ||쿠시카츠|다이코쿠초|大国町||||katsu katsu
2|curry|6416|10332|ネクストシカク|네쿠스토시카쿠|음식점|난바|難波||||next shikaku nekusutoshikaku
1|sushi|6743|10323|Salmon Kat Namba||해산물|닛폰바시|近鉄日本橋
0|cafe|7374|9979|belle-ville||카페·간식|신사이바시|心斎橋|07:30-20:50
0|curry|7389|10001|美々卯||일식·식당|신사이바시|心斎橋|||d
0|curry|7406|9999|心斎橋 禅園||일식·식당|신사이바시|心斎橋
0|curry|7388|9977|博多 華味鳥||일식·식당|신사이바시|心斎橋
0|curry|7399|9978|本串家物語||일식·식당|신사이바시|心斎橋
0|okonomi|7409|9972|ぷれじでんと千房|푸레지덴토치보|오코노미·철판|신사이바시|心斎橋|||d|purejidento
0|izakaya|7409|9960|すみ吉||이자카야|신사이바시|心斎橋||||sumi
0|curry|7391|9958|きんのぶた|킨노부타|일식·식당|신사이바시|心斎橋||||kinnobuta
0|meat|7372|9958|但馬屋||야키니쿠|신사이바시|心斎橋|||d
2|cafe|6383|10351|HAVA A GOOD DAY COFFEE||카페·간식|난바|難波
4|izakaya|10741|9765|佐勘||이자카야|우메다|大阪梅田
0|cafe|7719|9206|OSARU COFFEE tumugi||카페·간식|니시오하시|西大橋
1|sushi|6676|10348|Sushiro Namba Amza store スシロー 難波アムザ店|Sushiro Namba Amza store 스시로 난바아무자점|스시|닛폰바시|近鉄日本橋||||sushiro namba amza store sushiro amuza
3|asian|8442|10923|SAGAR||아시안|사카이스지혼마치|堺筋本町
4|meat|9803|9792|STEAK RON||스테이크|기타신치|北新地
4|asian|10379|10480|食膳軒||중식|나카자키초|中崎町
4|izakaya|10532|9537|ギョーザの勝男||이자카야|우메다|大阪梅田||||gyozano
4|izakaya|10545|9543|はなれ|하나레|이자카야|우메다|大阪梅田||||hanare
4|izakaya|10541|9544|四季彩||이자카야|우메다|大阪梅田
4|izakaya|10544|9555|藁蔵||이자카야|우메다|大阪梅田|17:00-24:00
4|meat|10541|9532|焼肉左近||야키니쿠|우메다|大阪梅田|11:00-23:00
4|curry|10381|10059|こなれ梅田店|코나레우메다점|음식점|우메다|大阪梅田||||konare
4|izakaya|9732|9820|播鳥 北新地本店||이자카야|기타신치|北新地
4|izakaya|9797|9575|PREMIUM 播鳥||이자카야|기타신치|北新地
4|cafe|9233|10157|猿田彦珈琲||카페·간식|요도야바시|淀屋橋
4|cafe|10864|10427|Yatt||카페·간식|나카자키초|中崎町
1|curry|6594|9666|洋食堂 ホソカワ|요쇼쿠도 호소카와|양식|난바|なんば|18:00-29:00|||yoshokudo hosokawa hosokawa
5|izakaya|4598|11170|天王寺 焼鳥 祐||야키토리|텐노지|天王寺
0|cafe|7369|10302|Shinsaibashi Mocha Cat Cafe||카페·간식|신사이바시|心斎橋
4|meat|9907|9872|まきの|마키노|야키니쿠|기타신치|北新地||||makino
4|asian|9903|9880|金の華||중식|기타신치|北新地
4|ramen|9873|9841|らーめん やまちゃん|라멘 야마찬|라멘|기타신치|北新地|||d|ramen yamachan
5|cafe|5175|10609|Fruits Candy Shop||카페·간식|도부쓰엔마에|動物園前
5|meat|5278|10524|ホルモンうどん権兵衛|호루몬 우동 곤베이|야키니쿠|에비스초|恵美須町||||horumon udon gombe horumon udon gonbei horumonudongonbei horumonudon
5|izakaya|4738|10509|よかばい|요카바이|이자카야|도부쓰엔마에|動物園前||||yokabai
5|izakaya|4800|10524|能登屋||이자카야|도부쓰엔마에|動物園前
1|curry|6618|9734|Naji hatsu||음식점|난바|なんば|11:00-24:00
2|curry|6422|10398|Saporo||음식점|난바|難波
1|ramen|6229|9560|Halal Ramen Honolu||라멘|JR난바|JR難波|11:30-14:30,17:00-21:30
2|ramen|6740|10590|Chicken One Noodles||면 요리|닛폰바시|日本橋
4|izakaya|10025|10107|七つ家||이자카야|히가시우메다|東梅田
4|izakaya|10200|9355|夕霧そば瓢亭 バルチカ03店||이자카야|오사카|大阪||||hyoutei soba soba baruchika03
0|cafe|8090|10360|NOTEQUAL COFFEE||카페·간식|사카이스지혼마치|堺筋本町
5|cafe|4614|11338|英國屋||카페·간식|텐노지|天王寺|||d
4|izakaya|10180|10051|焼鳥 裕 一番弟子||야키토리|히가시우메다|東梅田
4|izakaya|10179|10051|雲隠れ||이자카야|히가시우메다|東梅田
4|izakaya|10179|10049|まつ井||이자카야|히가시우메다|東梅田||||matsu
4|izakaya|10181|10048|串カツ専門店 縁日||쿠시카츠|히가시우메다|東梅田||||katsu
4|meat|10183|10049|焼肉忍鬨||야키니쿠|히가시우메다|東梅田
4|izakaya|10095|10018|匠||이자카야|히가시우메다|東梅田|||d
4|izakaya|10096|10013|FUJI||이자카야|히가시우메다|東梅田
4|curry|10104|10019|笠松||음식점|히가시우메다|東梅田
4|meat|10104|10022|飛鳥座||야키니쿠|히가시우메다|東梅田
4|izakaya|10097|10023|誉||이자카야|히가시우메다|東梅田
4|izakaya|10097|10027|なかの食鶏||이자카야|히가시우메다|東梅田||||nakano
4|izakaya|10104|10028|アレグロペッシェ|아레구로펫셰|이자카야|히가시우메다|東梅田||||areguropesshe
4|meat|10144|10006|ヤキニク キナシ|야키니쿠 키나시|야키니쿠|히가시우메다|東梅田||||yakiniku kinashi
4|asian|10144|10008|HUONG SEN||아시안|히가시우메다|東梅田
4|curry|10089|10016|雅||일식·식당|히가시우메다|東梅田
4|curry|10124|10036|ニューミュンヘン|뉴뮨헨|음식점|히가시우메다|東梅田|||d|nyumyunhen
2|curry|6225|10271|有機茶寮bySOLVIVA なんば||일식·식당|난바|難波|10:00-22:00|||bysolviva nanba
2|curry|6250|10493|スパゲティのパンチョ|스파게티노판초|음식점|난바|難波||||supagetinopancho
5|ramen|4917|10178|天龍ラーメン||라멘|신이마미야|新今宮||||ramen
5|izakaya|4973|9950|明光||이자카야|신이마미야|新今宮
5|curry|4939|10269|てこや|테코야|음식점|신이마미야|新今宮駅前||||tekoya
5|curry|5060|10034|新今宮 屋台村ステーション||음식점|신이마미야|新今宮||||suteshon
5|meat|4938|10274|ホルモン倶楽部||야키니쿠|신이마미야|新今宮駅前||||horumon
5|ramen|4997|10004|まぜそば 寿寿寿||라멘|신이마미야|新今宮||||mazesoba
5|izakaya|4911|10205|かわちん亭||이자카야|신이마미야|新今宮||||kawachin
5|sushi|4938|10271|親子寿し||스시|신이마미야|新今宮駅前
5|izakaya|4884|10544|大よし||이자카야|도부쓰엔마에|動物園前||||yoshi
2|curry|6642|10533|広島焼きよ||음식점|닛폰바시|近鉄日本橋||||kiyo
2|sushi|6630|10498|海鮮屋台 花道||해산물|닛폰바시|近鉄日本橋
2|cafe|6629|10504|ワナカ|와나카|카페·간식|닛폰바시|近鉄日本橋||||wanaka
2|izakaya|6642|10523|わけわけ|와케와케|이자카야|닛폰바시|近鉄日本橋||||wakewake
2|curry|6630|10521|牛めし 前田 優||음식점|닛폰바시|近鉄日本橋||||meshi
2|sushi|6629|10528|鮨バル enishi|스시바루 enishi|스시|닛폰바시|近鉄日本橋||||baru enishi
2|asian|6641|10529|点心储||중식|닛폰바시|近鉄日本橋
1|meat|6738|10360|Namba Wagyu Yakiniku Sukiyaki Kasumi||야키니쿠|닛폰바시|近鉄日本橋
4|meat|9953|10175|グリル ロア|구리루 로아|스테이크|히가시우메다|東梅田||||guriru roa
4|curry|9945|10176|Tsucusi||음식점|히가시우메다|東梅田
4|ramen|9733|9528|天下一品 西梅田店|텐카잇핀|라멘|기타신치|北新地||||tenkaippin
5|curry|5032|10303|創作串揚げ 圓治郎||음식점|신이마미야|新今宮
2|curry|6602|10709|わなか|와나카|음식점|닛폰바시|日本橋|||d|wanaka
1|asian|6654|10132|豚まんの蓬莱 本館||중식|난바|なんば||||manno
1|meat|6851|10357|左近焼肉|사콘 야키니쿠 Buffet|야키니쿠|닛폰바시|近鉄日本橋||||sakon yakiniku buffet
1|okonomi|6924|10314|くくるたこ焼き|쿠쿠루타코야키|타코야키|닛폰바시|近鉄日本橋||||kukuru takoyaki kukurutako ki
3|curry|8551|12664|The Konamon Bar Rikyu||음식점|모리노미야|森ノ宮
4|curry|9774|9485|ZEN||음식점|니시우메다|西梅田
4|ramen|9782|9512|豚そば月や||라멘|니시우메다|西梅田||||soba ya
4|izakaya|9783|9521|ごかもん|고카몬|이자카야|니시우메다|西梅田||||gokamon
4|cafe|10841|9869|珈琲館||카페·간식|우메다|大阪梅田
4|ramen|9651|9554|都由 堂島店||우동|기타신치|北新地
4|curry|9604|9545|みつぼしや|미츠보시야|일식·식당|와타나베바시|渡辺橋||||mitsuboshiya
4|ramen|9612|9544|三田製麺所 ドーチカ店||면 요리|와타나베바시|渡辺橋||||dochika
4|ramen|9588|9563|杵屋||우동|와타나베바시|渡辺橋
4|asian|9601|9562|中央軒||중식|와타나베바시|渡辺橋|||d
4|cafe|9799|9543|KIEFEL COFFEE||카페·간식|니시우메다|西梅田
4|curry|9787|9560|インデアンカレー|인데안카레|카레|기타신치|北新地|||d|indeankare
4|curry|9782|9559|new KOBE||일식·식당|기타신치|北新地
4|izakaya|9781|9541|福井県の酒蔵||이자카야|기타신치|北新地
4|curry|9775|9540|Daru食堂|Daru식당|일식·식당|기타신치|北新地
4|cafe|9599|9546|CAFÉ ONthe||카페·간식|와타나베바시|渡辺橋
4|curry|9678|9550|クックデリ御膳|cook deli 고젠|일식·식당|기타신치|北新地||||cook deli gozen kukkuderi
4|ramen|9787|9542|東京油組総本店 ドーチカ組||라멘|기타신치|北新地||||dochika
4|izakaya|9619|9543|あいち|아이치|이자카야|와타나베바시|渡辺橋||||aichi
4|ramen|9627|9541|おらが蕎麦||소바|와타나베바시|渡辺橋|||d|oraga
4|izakaya|9636|9540|浪花串カツ||쿠시카츠|기타신치|北新地||||katsu
4|izakaya|9643|9539|かっぽうぎ|캇포기|이자카야|기타신치|北新地|||d|kappougi
4|izakaya|9986|9925|あかマル|아카마루|이자카야|히가시우메다|東梅田||||akamaru
4|ramen|9974|9929|ラーメンステーション大阪駅前第4ビル||라멘|히가시우메다|東梅田||||ramensuteshon 4biru
4|cafe|10173|9898|BREAK||카페·간식|히가시우메다|東梅田
4|curry|10433|9820|おにぎり家一粒||음식점|우메다|梅田||||onigiri
4|curry|9589|9621|米福|코메후쿠|일식·식당|와타나베바시|渡辺橋||||komefuku
4|okonomi|9592|9634|鉄板焼鳥ニワ||오코노미·철판|기타신치|北新地||||niwa
4|ramen|9592|9635|野口次郎ラーメン||라멘|기타신치|北新地||||ramen
4|cafe|10331|9442|2417 Cafè apartment||카페·간식|오사카|大阪
4|izakaya|9620|9532|新時代||이자카야|와타나베바시|渡辺橋
4|asian|10182|9472|上海バール||중식|오사카|大阪|11:00-23:00|||shanghai bar
4|ramen|10192|9476|氷見うどん麺つるり||우동|오사카|大阪||||udon tsururi
4|izakaya|10201|9471|漁師酒場あらき||이자카야|오사카|大阪|||d|araki
4|curry|10187|9449|博多もつ鍋 やまや エキマルシェ大阪店|하카타 모츠 나베 야마야|일식·식당|오사카|大阪|11:00-15:00,17:00-23:00|||hakata motsu nabe yamaya hakatamotsunabe yamaya restaurant yamaya motsu yamaya ekimarushe
4|ramen|10171|9463|二代目一幸舎||라멘|오사카|大阪|10:30-23:00
4|izakaya|10159|9472|昼酒場こみち||이자카야|오사카|大阪|11:00-23:00|||komichi
0|curry|7746|10132|極||일식·식당|신사이바시|心斎橋
0|cafe|7772|10010|MIXup||카페·간식|신사이바시|心斎橋
0|curry|7747|10155|ニューペイブ心斎橋|뉴페이부신사이바시|음식점|신사이바시|心斎橋||||nyupeibu
0|curry|7685|10152|心斎橋食堂|신사이바시식당|일식·식당|신사이바시|心斎橋
2|curry|6699|10515|上等カレー|조토 Karē|카레|닛폰바시|近鉄日本橋|||d|joto curry joto kare joutoukare kare
4|izakaya|9803|9861|大衆酒場北新地タイガー||이자카야|기타신치|北新地||||taiga
4|izakaya|9805|9779|最上||이자카야|기타신치|北新地
4|curry|9800|9929|小松屋||음식점|기타신치|北新地
4|curry|9519|9997|OTTONOVE||이탈리안|오에바시|大江橋
4|meat|9519|10020|よど屋|요도야|야키니쿠|오에바시|大江橋||||yodo
4|meat|9800|9922|北新地牛の善||야키니쿠|기타신치|北新地
4|ramen|9803|9871|谷本家||라멘|기타신치|北新地
4|curry|9716|9588|がんこ魚美酒進||일식·식당|기타신치|北新地||||ganko
4|izakaya|9707|9579|釣宿酒場マヅメ||이자카야|기타신치|北新地||||mazume
4|curry|9704|9592|日本料理しゃぶ禅||일식·식당|기타신치|北新地||||shabu
5|ramen|4682|11346|南海そば|난카이 소바|우동|텐노지|天王寺||||nankai soba soba
1|curry|7293|10819|Șașlık Kebap & Samsa||음식점|나가호리바시|長堀橋
4|izakaya|10459|9684|漁師酒場あらき||이자카야|우메다|梅田|||d|araki
4|sushi|10454|9685|函館函太郎||스시|우메다|梅田
4|izakaya|10455|9690|ビストロ酒場ウオスケ|비스토로사카바우오스케|이자카야|우메다|梅田||||bisutoro uosuke
4|ramen|10455|9696|らーめん桐麺||라멘|우메다|梅田||||ramen
4|izakaya|10460|9696|中華酒場ワカバヤシ|추카사카바와카바야시|이자카야|우메다|梅田||||wakabayashi
4|izakaya|10463|9688|しんちゃん|신찬|이자카야|우메다|梅田||||shinchan
4|izakaya|10470|9695|おっど|옷도|이자카야|우메다|大阪梅田||||odd oddo
4|izakaya|10468|9688|たこ酒場くれおーる|타코사카바쿠레오루|이자카야|우메다|梅田||||tako kureoru
4|izakaya|10477|9694|大阪串カツどて焼金の粉||쿠시카츠|우메다|大阪梅田||||katsudote no
4|izakaya|10472|9687|肉処大阪ブラウン||이자카야|우메다|大阪梅田||||buraun
4|meat|10427|9685|タケル|타케루|스테이크|우메다|梅田||||takeru
4|curry|10433|9671|神戸元町ドリア|코베 모토마치 도리아|이탈리안|우메다|梅田||||kobe motomachi doria doria
4|meat|10418|9677|とんかつ和幸|돈카츠 와코|돈카츠|우메다|梅田|||d|tonkatsu wako tonkatsu
4|asian|10432|9629|紅虎餃子房||교자|우메다|梅田
4|curry|10417|9624|豚と炭火。こぶた家||일식·식당|우메다|梅田||||to kobuta
4|curry|10426|9619|博多おおやま|하카타오오야마|일식·식당|우메다|梅田||||ooyama
4|izakaya|10413|9617|酒場食堂ニューワクラ|사카바식당뉴와쿠라|이자카야|우메다|梅田||||nwe wakura nyuwakura
4|ramen|10408|9608|難波千日前釜たけうどん||우동|우메다|梅田||||takeudon
4|ramen|10404|9599|舎鈴||라멘|우메다|梅田
4|curry|10395|9603|カプリチョーザ|카푸리초자|이탈리안|우메다|梅田|||d|capricciosa kapurichoza
4|curry|10384|9608|ねぎし|네기시|일식·식당|우메다|梅田||||negishi
4|ramen|10398|9614|麺屋優光||면 요리|우메다|梅田
4|curry|10387|9618|月島もんじゃくうや||일식·식당|우메다|梅田|||d|monjakuuya
4|curry|10400|9623|barefoot Curry LINKS梅田店||카레|우메다|梅田||||beafuttokari
4|curry|10391|9629|但馬屋||일식·식당|우메다|梅田|||d
4|okonomi|10403|9631|鉄板肉食堂TEPPACHI||오코노미·철판|우메다|梅田
4|sushi|10407|9642|天ぷら寿し米福||스시|우메다|梅田||||pura shi
4|curry|10411|9652|PORCHETTA LINKS UMEDA店||이탈리안|우메다|梅田|11:00-23:00|||poruketta giraud
4|curry|10424|9646|ポムの樹||음식점|우메다|梅田|||d|pomuno
4|curry|10445|9608|鳥料理藤よし||일식·식당|우메다|梅田||||yoshi
4|curry|10406|9583|炭炉まん|스미 로만|일식·식당|우메다|梅田||||sumi roman man
4|curry|10395|9585|虎鶏屋||일식·식당|우메다|梅田
4|meat|10383|9590|焼肉の牛太本陣|야키니쿠 노 규타 혼진|야키니쿠|우메다|梅田||||yakiniku no gyuta honjin
4|cafe|10454|9581|Wonder Fruits||카페·간식|우메다|梅田
4|cafe|10477|9630|さち福や CAFE||카페·간식|우메다|梅田||||sachi ya cafe
4|izakaya|10479|9657|鈴音||이자카야|우메다|大阪梅田
4|izakaya|10482|9673|うまいもん酒場|우마이몬사카바|이자카야|우메다|大阪梅田||||umaimon
4|sushi|10477|9682|ニューすしセンター|뉴스시센타|스시|우메다|大阪梅田||||nyusushisenta
4|meat|10485|9678|焼肉ジャパン|야키니쿠자판|야키니쿠|우메다|大阪梅田||||japan
4|izakaya|10482|9693|もつ焼もつ福||이자카야|우메다|大阪梅田||||motsu motsu
4|izakaya|10476|9687|竹乃屋||이자카야|우메다|大阪梅田
4|curry|10467|9683|堂山食堂|도야마 Syokudo|일식·식당|우메다|梅田|||d|doyama syokudo
4|izakaya|10471|9682|ボトルバード|보토루바도|이자카야|우메다|梅田||||botorubado
0|curry|7722|10448|La Golosetta||이탈리안|나가호리바시|長堀橋
4|izakaya|9777|9576|兵蔵||이자카야|기타신치|北新地|15:00-24:00
4|ramen|9779|9577|元祖油堂||라멘|기타신치|北新地
4|ramen|9781|9677|麺は鎹||면 요리|기타신치|北新地
4|ramen|9756|9707|素麺かけふ||면 요리|기타신치|北新地||||kakefu
4|meat|9755|9712|匠の焼肉せきぐち||야키니쿠|기타신치|北新地||||no sekiguchi
4|meat|9559|9734|板前焼肉一牛 北新地店||야키니쿠|오에바시|大江橋
4|cafe|9740|9724|The Coffee Party||카페·간식|기타신치|北新地
4|izakaya|9620|9701|五條||이자카야|기타신치|北新地
4|izakaya|9621|9701|しょうち|쇼치|이자카야|기타신치|北新地||||shouchi
4|izakaya|9668|9722|五鉄||이자카야|기타신치|北新地
4|ramen|9688|9724|maren||라멘|기타신치|北新地
4|izakaya|9706|9728|明石屋||이자카야|기타신치|北新地
4|ramen|9814|9611|町田商店 北新地店|마치다 쇼텐|면 요리|기타신치|北新地|11:00-27:00|||machida shouten
1|okonomi|6866|10219|たこ焼 十八番 道頓堀店|타코야키 주하치반|타코야키|난바|なんば||||takoyaki juhachiban takoyaki juuhachiban tako
0|cafe|7487|9935|Fuku Lemon||카페·간식|신사이바시|心斎橋||||fuku remon fukuremon
4|meat|9953|10269|もっくん|못쿤|야키니쿠|히가시우메다|東梅田||||mokkun
4|okonomi|9647|9524|お好み焼三代目てんぐ||오코노미·철판|기타신치|北新地||||o mi tengu
4|curry|9765|9526|しんぱち食堂|신파치식당|일식·식당|기타신치|北新地|07:00-23:00||d|shinpachi
1|curry|6714|10079|カレーハウスサンマルコ|카레하우스산마루코|카레|난바|なんば||||karehaususanmaruko
1|ramen|6696|10091|古潭|코탄|라멘|난바|なんば
1|cafe|6697|10120|CAFE BREAK||카페·간식|난바|なんば
1|izakaya|6793|10152|串かつにしき|쿠시카츠니시키|쿠시카츠|난바|なんば||||katsunishiki
1|meat|7251|10523|Tonkatsu daiki||돈카츠|나가호리바시|長堀橋
1|curry|6830|10499|Senzu||음식점|닛폰바시|近鉄日本橋
4|cafe|9924|9829|TEA18||카페·간식|기타신치|北新地|11:00-22:00
4|curry|9913|9654|スパイスカレーRoche|스파이스카레Roche|카레|니시우메다|西梅田||||supaisukareroche
4|cafe|9937|9854|TO THE HERBS ディアモール大阪店||카페·간식|기타신치|北新地||||to the herbs diamoru
4|ramen|9952|9884|信州そば処そじ坊||소바|히가시우메다|東梅田||||soba soji
4|izakaya|9914|9659|サカバ第一||이자카야|니시우메다|西梅田||||sakaba
4|curry|9947|9747|With Green||음식점|기타신치|北新地
4|cafe|9952|9842|musi-vege+cafe||카페·간식|기타신치|北新地
1|izakaya|6929|9888|うっとり酒場 アメ村店||이자카야|난바|なんば|15:00-29:00|||uttori ame
1|cafe|7005|10081|LIREGALO Cafe Dining||카페·간식|난바|なんば
1|sushi|7003|10079|海鮮レアカツ|카이센레아카츠|해산물|난바|なんば||||reakatsu
4|izakaya|9328|9536|うお吟||이자카야|와타나베바시|渡辺橋
0|izakaya|7494|9645|鳥貴族|토리키조쿠|야키토리|요쓰바시|四ツ橋|||d|torikizoku
4|izakaya|9865|9607|旨いもん酒場章||이자카야|니시우메다|西梅田||||imon
4|curry|9865|9600|お弁当物語||음식점|니시우메다|西梅田
5|curry|4793|10224|たちばな食堂|타치바나식당|일식·식당|도부쓰엔마에|動物園前||||tachibana
5|izakaya|4681|10036|釜晴れ||이자카야|도부쓰엔마에|動物園前
4|cafe|10263|9652|からふね屋CAFE|카라후네야CAFE|카페·간식|오사카|大阪||||karafune cafe
4|curry|9544|9540|THE WAREHOUSE||음식점|와타나베바시|渡辺橋
4|asian|10276|9731|551蓬莱|551호라이|중식|우메다|梅田|||d|551 horai
4|cafe|10257|9641|デリカフェ・キッチン 大阪|데리카페・킷친|카페·간식|오사카|大阪||||deli cafe kitchen derikafe kitchin
0|ramen|7184|9889|麺や人類||면 요리|요쓰바시|四ツ橋
0|cafe|7176|9883|A Happy Pancake||카페·간식|요쓰바시|四ツ橋
0|ramen|7202|9841|油そばきりん寺||라멘|요쓰바시|四ツ橋||||sobakirin
0|cafe|7232|9764|favecoffee||카페·간식|요쓰바시|四ツ橋
1|curry|6864|10118|zetteria||음식점|난바|なんば
4|cafe|10876|10461|a.nap cafe.:zzz||카페·간식|나카자키초|中崎町
4|cafe|10875|10486|hibinomame||카페·간식|나카자키초|中崎町|09:00-17:00
4|meat|10820|10449|ヘッド|헷도|야키니쿠|나카자키초|中崎町||||heddo
4|cafe|10884|10470|cafe mizuiro||카페·간식|나카자키초|中崎町
4|cafe|10854|10427|cafe Libre||카페·간식|나카자키초|中崎町
4|curry|10866|10499|サカバダアレグロ|사카바다아레구로|음식점|나카자키초|中崎町||||sakabadaareguro
4|cafe|10868|10519|PAUHANA COFFE||카페·간식|나카자키초|中崎町
0|okonomi|7250|9763|大阪名物たこ焼き しばいたろか！！||타코야키|요쓰바시|四ツ橋||||tako ki shibaitaroka
0|curry|7250|9767|元祖 どないや|간소 도나이야|음식점|요쓰바시|四ツ橋||||donaiya
1|izakaya|6888|10169|串かつおうじ|쿠시카츠오지|쿠시카츠|난바|なんば|||d|katsuouji
1|meat|6890|10176|焼肉屋大牧場||야키니쿠|난바|なんば
1|meat|6890|10181|室内烹煮||야키니쿠|난바|なんば
1|curry|6890|10184|和和鍋||음식점|난바|なんば
1|curry|6753|10183|吐魯蕃 なんば本店||음식점|난바|なんば||||nanba
0|curry|7256|9696|味ニューほり江||양식|요쓰바시|四ツ橋||||nyuhori
4|cafe|10715|10529|Charming||카페·간식|나카자키초|中崎町
4|cafe|10774|10666|nichinichibake||카페·간식|나카자키초|中崎町
4|curry|10827|10517|AManTo 2||음식점|나카자키초|中崎町
4|cafe|10214|9667|cafe de Clever||카페·간식|우메다|大阪梅田|07:00-22:00
4|curry|10249|9665|piccoro||카레|오사카|大阪|11:00-21:30
4|asian|10236|9601|551蓬莱|551호라이|중식|오사카|大阪|||d|551 horai
4|curry|9621|9529|碧||음식점|와타나베바시|渡辺橋
4|curry|10341|9346|THE PUBLIC PLUM UMEDA||음식점|오사카|大阪
4|cafe|9882|9705|喫茶モクバ|킷사모쿠바|카페·간식|기타신치|北新地||||mokuba
4|izakaya|9883|9636|まぐろ一徹||이자카야|기타신치|北新地||||maguro
4|izakaya|9880|9606|呑み処りんご屋||이자카야|니시우메다|西梅田||||mi ringo
4|izakaya|9875|9608|徳田酒店||이자카야|니시우메다|西梅田|||d
4|izakaya|9902|9587|屯舎 喜酔||이자카야|니시우메다|西梅田
4|izakaya|9912|9598|ふくじゃ|후쿠자|이자카야|니시우메다|西梅田||||fukuja
4|izakaya|9911|9606|呑み処九州もん||이자카야|니시우메다|西梅田||||mi mon
4|izakaya|9911|9612|アイボリー|아이보리|이자카야|니시우메다|西梅田||||aibori
4|asian|9911|9623|NIRVANA||아시안|니시우메다|西梅田
4|ramen|9894|9627|らーめんやまちゃん|라멘야마찬|라멘|니시우메다|西梅田|11:00-15:30,18:00-20:30||d|ramenyamachan
4|izakaya|9860|9607|立呑パーラー||이자카야|니시우메다|西梅田
4|izakaya|9877|9636|銀座屋|긴자야|이자카야|기타신치|北新地
4|izakaya|9893|9687|ぶたのくち|부타노쿠치|이자카야|기타신치|北新地||||butanokuchi
4|izakaya|9880|9687|シスターブラウン|시스타부라운|이자카야|기타신치|北新地||||shisutaburaun
4|izakaya|9881|9679|ひもの野郎||이자카야|기타신치|北新地||||himono
4|izakaya|9894|9681|BUD||이자카야|기타신치|北新地
4|izakaya|9863|9704|さかなのくち|사카나노쿠치|이자카야|기타신치|北新地||||sakananokuchi
4|asian|9854|9702|インド料理ミラ|인도요리미라|아시안|기타신치|北新地|11:15-14:45,17:00-21:30|||indo mira
4|izakaya|9857|9678|串揚げたぬき||이자카야|기타신치|北新地||||getanuki
4|izakaya|9857|9666|la sow||이자카야|기타신치|北新地
4|izakaya|9858|9658|酒菜やいしもん||이자카야|기타신치|北新地||||yaishimon
4|izakaya|9858|9651|愉快酒場||이자카야|기타신치|北新地
4|izakaya|9871|9654|つかさ屋|츠카사야|이자카야|기타신치|北新地||||tsukasa
4|izakaya|9870|9663|梅田スタンプ|우메다스탄푸|이자카야|기타신치|北新地||||sutanpu
4|curry|9876|9643|ふらん|후란|일식·식당|기타신치|北新地||||furan
4|sushi|9876|9652|彦寿司||스시|기타신치|北新地
4|izakaya|9883|9665|呑処大阪梅田ブラウン||이자카야|기타신치|北新地||||buraun
4|izakaya|9885|9661|立呑み処和||이자카야|기타신치|北新地
4|izakaya|9875|9662|大富豪||이자카야|기타신치|北新地|12:00-22:00
4|izakaya|9859|9632|新世界串カツいっとく|신세카이쿠시카츠잇토쿠|쿠시카츠|기타신치|北新地||||katsuittoku
4|sushi|9874|9615|すし処いしもん||스시|니시우메다|西梅田||||sushi ishimon
4|izakaya|9884|9631|中華居酒屋|추카이자카야|이자카야|니시우메다|西梅田|11:00-23:30
4|izakaya|9878|9628|どろ焼酒場||이자카야|니시우메다|西梅田||||doro
4|izakaya|9877|9632|吉豊||이자카야|기타신치|北新地
4|curry|10911|10379|HUGHES PIZZA||이탈리안|나카자키초|中崎町
4|ramen|10726|10515|Abura Soba||소바|나카자키초|中崎町
4|curry|9782|9685|Monsieur & Madam 1997||음식점|기타신치|北新地
4|curry|9692|9725|うえはら|우에하라|음식점|기타신치|北新地||||uehara
4|cafe|10832|10469|CHANA Cafe||카페·간식|나카자키초|中崎町
4|cafe|10659|10592|太陽の塔||카페·간식|나카자키초|中崎町
4|asian|10324|10202|餃子と煮込||교자|히가시우메다|東梅田
4|ramen|10671|10403|まれん|마렌|라멘|나카자키초|中崎町||||maren
4|ramen|10421|10205|ロマン|로만|라멘|우메다|大阪梅田|11:00-29:00|||roman
5|curry|5841|10927|PANDA MADE||음식점|에비스초|恵美須町
4|ramen|9623|9868|信州そば御岳さん||소바|오에바시|大江橋||||soba san
4|izakaya|9627|9869|北新地鳥屋||이자카야|오에바시|大江橋
4|izakaya|9632|9873|あみ焼きみよし||이자카야|오에바시|大江橋||||ami kimiyoshi
4|sushi|9632|9870|磯寿司 北新地店||스시|오에바시|大江橋
4|ramen|10753|9643|都そば||소바|우메다|大阪梅田|||d|soba
0|asian|8218|10973|サファル|사파루|아시안|사카이스지혼마치|堺筋本町||||safal safaru
4|curry|9920|10045|ディオスマーラータン|디오스마라탄|음식점|히가시우메다|東梅田||||diosumaratan
4|cafe|9894|10064|ACCEA CAFÉ 梅田店||카페·간식|히가시우메다|東梅田
4|izakaya|9600|9706|まんぷく|만푸쿠|이자카야|기타신치|北新地||||manpuku
4|curry|9597|9997|UN treize||음식점|오에바시|大江橋|11:30-14:00,17:30-21:00
4|curry|9639|9760|めはり屋文左ヱ門||음식점|기타신치|北新地||||mehari
4|asian|9637|9777|CHINESE BISTRO 明翔||중식|기타신치|北新地|11:30-14:00,17:30-23:00
4|curry|9614|9955|圓石本店||일식·식당|오에바시|大江橋
4|ramen|9604|9971|蕎の屋|쿄노야|소바|오에바시|大江橋|17:00-28:30|||kyonoya
4|cafe|9600|9979|tea room MOMO||카페·간식|오에바시|大江橋
4|izakaya|10519|9580|炭火焼権兵衛||이자카야|우메다|大阪梅田|17:00-25:00
4|cafe|10253|9503|ACCEA CAFÉ エキマルシェ大阪店||카페·간식|오사카|大阪||||accea caf ekimarushe
4|curry|10529|9616|ジャガシ屋|자가시야|음식점|우메다|大阪梅田||||jagashi
4|izakaya|10548|9599|すゑひろ||이자카야|우메다|大阪梅田||||su hiro
1|cafe|6265|9960|南大阪ビル|타이완 Soymilk 카페|카페·간식|난바|難波||||taiwan soymilk cafe biru
4|asian|9697|9784|生姜餃子||교자|기타신치|北新地
4|cafe|9847|10174|whitebird||카페·간식|히가시우메다|東梅田
4|izakaya|9762|10222|Maison de flamingo||이자카야|히가시우메다|東梅田
4|curry|9747|9602|COCCIA||이탈리안|기타신치|北新地|18:00-27:00
4|izakaya|9749|9617|串揚げシンバ||이자카야|기타신치|北新地||||geshinba
4|meat|9746|9631|焼肉 冷麺 ユッチャン。||야키니쿠|기타신치|北新地||||yutchan
4|curry|9748|9628|玄品||일식·식당|기타신치|北新地
4|curry|9745|9639|Italian Dining PESCA||이탈리안|기타신치|北新地
4|sushi|9743|9649|ふぐ好||해산물|기타신치|北新地||||fugu
4|okonomi|9747|9647|鉄板神社||오코노미·철판|기타신치|北新地
4|curry|9737|9684|和牛割烹穐山||일식·식당|기타신치|北新地
4|curry|9704|9730|あぐー総本店小野||일식·식당|기타신치|北新地||||agu
4|cafe|9716|9755|北新地サンド|기타신치산도|카페·간식|기타신치|北新地||||sando
4|izakaya|9717|9771|JA/ANY||이자카야|기타신치|北新地
4|izakaya|9688|9900|田なか||이자카야|기타신치|北新地||||naka
4|ramen|9700|9838|山地||우동|기타신치|北新地
4|meat|9681|9851|馬春楼||야키니쿠|기타신치|北新地
4|izakaya|9842|10167|ビールと羊||이자카야|히가시우메다|東梅田||||biruto
4|meat|9663|10016|もじもじ|모지모지|야키니쿠|오에바시|大江橋||||mojimoji
4|sushi|9657|10029|たま田||스시|오에바시|大江橋||||tama
4|izakaya|9656|10033|北新地磯乃家||이자카야|오에바시|大江橋
4|okonomi|10204|10023|たこ八||타코야키|히가시우메다|東梅田|||d|tako
4|izakaya|9819|9514|めし処はま栄||이자카야|니시우메다|西梅田||||meshi hama
4|izakaya|9581|9534|炉端焼き酒場中々||이자카야|와타나베바시|渡辺橋
4|izakaya|9612|9530|和ダイニングゆめ咲小町||이자카야|와타나베바시|渡辺橋||||daininguyume
4|curry|9819|9361|brasserie boo||음식점|니시우메다|西梅田
4|izakaya|9787|9262|さかなやいぬい|사카나야이누이|이자카야|니시우메다|西梅田||||sakanayainui
4|curry|10267|9169|うな富士||일식·식당|오사카|大阪||||una
1|curry|6024|9727|Adlon French Tacos||프렌치|다이코쿠초|大国町
4|izakaya|9795|9474|立ち食い酒場金八っつぁん||이자카야|니시우메다|西梅田||||chi i ttsan
4|cafe|10106|10557|#grid.||카페·간식|히가시우메다|東梅田|12:00-21:00
4|curry|10713|10583|おにぎりごりちゃん|오니기리고리찬|일식·식당|나카자키초|中崎町||||onigiri gorichan onigirigorichan
3|cafe|8358|11442|MOTO COFFEE||카페·간식|다니마치욘초메|谷町四丁目||||shelf keybridge
4|asian|9939|9530|焼賣太樓 桜橋店||중식|니시우메다|西梅田
4|curry|9933|9522|しゃぶ亭||일식·식당|니시우메다|西梅田|||d|shabu
4|curry|9927|9516|Build||음식점|니시우메다|西梅田
4|izakaya|9733|9356|串揚げ酒場かわの屋 西梅田本店||이자카야|니시우메다|西梅田||||ge kawano
4|meat|9927|9513|焼肉ホルモンいしい 西梅田本店|야키니쿠호루몬이시이|야키니쿠|니시우메다|西梅田||||horumonishii
4|izakaya|9931|9515|居酒屋末広||이자카야|니시우메다|西梅田
4|izakaya|9932|9515|BAR MAR||이자카야|니시우메다|西梅田
4|curry|9921|9471|KENZO ESTATE||음식점|니시우메다|西梅田
4|izakaya|9917|9458|手羽トロや||이자카야|니시우메다|西梅田||||toroya
4|meat|9468|9433|堂島||야키니쿠|와타나베바시|渡辺橋
4|izakaya|9926|9511|炭火焼鳥えんや|스미비야키토리엔야|야키토리|니시우메다|西梅田||||enya
3|asian|8352|11595|Punjabi Spice||아시안|다니마치욘초메|谷町四丁目|11:00-22:30
4|cafe|10388|9455|堀内果実園|호리우치 Fruit Farm|카페·간식|오사카|大阪||||horiuchi fruit farm
0|meat|7658|10327|焼肉萬野 心斎橋|야키니쿠 만노|야키니쿠|나가호리바시|長堀橋||||yakiniku manno
2|curry|6902|10611|Haya Dotonbori-Souemoncho||음식점|닛폰바시|日本橋
5|okonomi|5395|11409|okonomiyaki takami||오코노미·철판|텐노지|天王寺
4|cafe|10285|9530|伊右衛門カフェ||카페·간식|오사카|大阪||||iyemon cafe kafe
4|asian|9734|9506|アジアン王国||아시안|기타신치|北新地||||ajian
4|cafe|10449|9460|TEA ROOM KIKI||카페·간식|오사카|大阪
4|izakaya|9657|9721|こぶた|코부타|이자카야|기타신치|北新地||||kobuta
4|curry|9660|9721|ぼん次||일식·식당|기타신치|北新地||||bon
4|meat|9668|9728|輝||야키니쿠|기타신치|北新地
4|cafe|9686|9723|Casa la PAVONI||카페·간식|기타신치|北新地
4|curry|9724|9731|割烹ふじ久||일식·식당|기타신치|北新地||||fuji
4|izakaya|9730|9735|◯とく|◯토쿠|이자카야|기타신치|北新地||||toku
4|izakaya|9730|9736|蕪家||이자카야|기타신치|北新地
4|meat|9733|9736|小野肉商店||야키니쿠|기타신치|北新地
4|curry|9736|9737|ええやん|에에얀|음식점|기타신치|北新地||||eeyan
4|curry|9738|9738|鳥と旬菜はなや||음식점|기타신치|北新地||||to hanaya
4|sushi|9755|9790|鮨仙酢||스시|기타신치|北新地
4|izakaya|9773|9826|丹波地鶏うの屋||이자카야|기타신치|北新地||||uno
0|curry|7629|10617|GOTTI||이탈리안|나가호리바시|長堀橋
4|ramen|10912|9655|ラーメン荒畑||라멘|나카쓰|中津||||ramen
0|izakaya|7666|10496|炭焼き 火垂る||이자카야|나가호리바시|長堀橋
0|cafe|7667|10517|gelamu.||카페·간식|나가호리바시|長堀橋
0|izakaya|7694|10449|鶏屋 梅星||이자카야|나가호리바시|長堀橋
0|cafe|7662|10484|Ampere Coffee & Kitchen||카페·간식|나가호리바시|長堀橋
0|curry|7683|10355|STAY HUNGRY||양식|나가호리바시|長堀橋
0|izakaya|7683|10359|奢酌楽||이자카야|나가호리바시|長堀橋||||juggler
0|asian|7686|10351|ヒマラヤン|히마라얀|아시안|나가호리바시|長堀橋||||himarayan
4|curry|10052|8904|PLUS e CLOSS||음식점|후쿠시마|福島
5|curry|4552|10085|西成わくわく酒倶楽部（萩之茶屋本通商店街(wakuwaku)||일식·식당|도부쓰엔마에|動物園前||||wakuwaku wakuwaku
0|curry|7747|10352|poco a poco||이탈리안|나가호리바시|長堀橋
0|okonomi|7737|10329|桃太郎||오코노미·철판|나가호리바시|長堀橋
0|okonomi|7719|10351|ひよこ|히요코|타코야키|나가호리바시|長堀橋||||hiyoko
0|cafe|7721|10351|甑||카페·간식|나가호리바시|長堀橋
0|meat|7884|10332|和牛かつ 万歳||규카츠|사카이스지혼마치|堺筋本町||||katsu
0|izakaya|7881|10316|焼鳥千吉||야키토리|나가호리바시|長堀橋
0|curry|7883|10310|和流歳彩 多を||일식·식당|나가호리바시|長堀橋
0|curry|7886|10312|Lisian||음식점|사카이스지혼마치|堺筋本町
0|curry|7689|8898|Sapporo Soupcurry Jack||카레|니시나가호리|西長堀
4|ramen|10777|9158|いっせーのーで 大阪露店|잇세노데|라멘|나카쓰|中津||||issenode
1|okonomi|6873|9816|OKO - Fun Okonomiyaki Bar||오코노미·철판|난바|大阪難波
3|cafe|7963|11450|Mola cafe||카페·간식|다니마치욘초메|谷町四丁目
2|ramen|5979|10185|河童ラーメン本舗||라멘|난바|難波||||ramen
2|cafe|6113|10177|SCHOOL BUS COFFEE STOP||카페·간식|난바|難波
2|curry|6217|10287|船場カリー||카레|난바|難波|||d|kari
2|meat|6194|10278|焼肉1129|야키니쿠1129|야키니쿠|난바|難波
2|ramen|6174|10287|三田製麺所||면 요리|난바|難波|||d
2|sushi|6175|10296|大起水産 回転寿司|다이키 수산 회전스시|스시|난바|難波
2|curry|6179|10285|昔洋食 みつけ亭||양식|난바|難波||||mitsuke
2|curry|6165|10292|SUKIYAKI フジオ|SUKIYAKI 후지오|일식·식당|난바|難波||||sukiyaki fujio
2|ramen|6164|10298|白狐||우동|난바|難波
2|asian|6149|10304|STORM||중식|난바|難波
2|asian|6150|10295|KollaBo||한식|난바|難波
2|curry|6141|10297|good spoon||음식점|난바|難波|||d
2|curry|6128|10306|Sant-AnGeLo||이탈리안|난바|難波
2|meat|6612|10341|牛角|규 카쿠|야키니쿠|닛폰바시|近鉄日本橋|||d|gyu-kaku
2|izakaya|6601|10316|日本一の串かつ 横綱||쿠시카츠|닛폰바시|近鉄日本橋||||no katsu
2|izakaya|6566|10314|串かつおうじ なんば千日前店|쿠시카츠오지|쿠시카츠|난바|難波||||katsuouji nanba
2|izakaya|6538|10338|磯丸水産||이자카야|난바|難波
4|curry|10217|10535|くにき|쿠니키|음식점|히가시우메다|東梅田||||kuniki
2|cafe|6553|10317|LUCKY||카페·간식|난바|難波
2|izakaya|6612|10315|口八町 千日前店||이자카야|닛폰바시|近鉄日本橋
2|meat|6565|10380|つなぐ|츠나구|야키니쿠|닛폰바시|近鉄日本橋||||tsunagu
2|curry|6580|10348|Bloom Field DINING||음식점|닛폰바시|近鉄日本橋|07:00-10:00
2|sushi|6596|10376|うなぎ四代目菊川||해산물|닛폰바시|近鉄日本橋|11:00-15:00,17:00-22:00|||unagi
2|curry|6585|10382|ALEGRIA||음식점|닛폰바시|近鉄日本橋
2|curry|6578|10382|しゃぶ輝||음식점|닛폰바시|近鉄日本橋||||shabu
2|curry|6567|10380|ひらやま|히라야마|일식·식당|닛폰바시|近鉄日本橋|17:00-22:30|||hirayama
2|curry|6566|10351|じぶんどき|지분도키|일식·식당|닛폰바시|近鉄日本橋|||d|jibundoki
2|okonomi|6596|10367|四代目 味乃家||오코노미·철판|닛폰바시|近鉄日本橋
2|sushi|6576|10377|香住蟹一番||해산물|닛폰바시|近鉄日本橋
2|sushi|6562|10381|明神丸||해산물|닛폰바시|近鉄日本橋|11:00-15:00,17:00-23:00
2|sushi|6565|10371|鮨 銀座おのでら むすこ|스시 긴자오노데라 무스코|스시|닛폰바시|近鉄日本橋|11:30-22:30|||onodera musuko
2|curry|6565|10359|月島もんじゃ くうや||음식점|닛폰바시|近鉄日本橋|11:30-22:30||d|monja kuuya
2|curry|6582|10347|和ノ宮||음식점|닛폰바시|近鉄日本橋|11:30-22:30
2|izakaya|6556|10411|スタンドおがわ|스탄도오가와|이자카야|닛폰바시|近鉄日本橋||||sutandoogawa
2|okonomi|6539|10373|はつせ|하츠세|오코노미·철판|닛폰바시|近鉄日本橋||||hatsuse
2|izakaya|6542|10388|口八町||이자카야|닛폰바시|近鉄日本橋|||d
2|asian|6539|10359|餃子のかっちゃん|교자노캇찬|교자|난바|難波|||d|nokatchan
2|okonomi|6541|10359|難波 粉もん太郎||오코노미·철판|난바|難波||||mon
2|sushi|6541|10354|豪快立ち寿司||스시|난바|難波
2|okonomi|6541|10349|たこやき 八〇八||타코야키|난바|難波||||takoyaki
2|izakaya|6535|10313|ぎふや|기후야|이자카야|난바|難波|||d|gifuya
4|meat|10586|9840|1ポンドのステーキハンバーグタケル 阪急三番街店|1폰도노스테키한바구타케루|스테이크|우메다|大阪梅田||||1pondonosutekihanbagutakeru
4|cafe|10474|9253|AOI NAPOLI OMBRA||카페·간식|오사카|大阪
4|curry|10492|9060|出汁家浪庵||음식점|오사카|大阪
4|curry|10450|9065|にいたか|니이타카|일식·식당|오사카|大阪|11:30-14:30,17:30-21:30|||niitaka
4|cafe|10432|9068|CAFFE PIAZZA DEL POPOLO||카페·간식|오사카|大阪
4|curry|10469|9071|新和食 みやけ||일식·식당|오사카|大阪||||miyake
4|cafe|10402|9430|陸カフェfika||카페·간식|오사카|大阪|10:00-21:00|||kafefika
4|asian|10381|8983|餃子 立山||교자|오사카|大阪
4|sushi|10391|9063|ひろすし|히로스시|스시|오사카|大阪||||hirosushi
4|curry|10390|9073|Calm||음식점|오사카|大阪
4|izakaya|10384|9072|かがやきダイナー|카가야키다이나|이자카야|오사카|大阪||||kagayakidaina
4|ramen|10388|9074|麺酒場 零||면 요리|오사카|大阪
4|curry|10385|9037|浪速割烹 昇||일식·식당|오사카|大阪
4|curry|10382|8989|Alto Tritone||이탈리안|오사카|大阪
4|curry|10391|9467|ERICK SOUTH||카레|오사카|大阪
4|sushi|10394|9445|大阪泉佐野港 活鮨||스시|오사카|大阪
3|curry|8291|11705|大衆食堂 てんぐ大ホール 谷町四丁目店||일식·식당|다니마치욘초메|谷町四丁目||||tengu horu
4|curry|10319|9542|キュッフェニューミュンヘン|큣페뉴뮨헨|음식점|오사카|大阪||||kyuffenyumyunhen
1|ramen|6110|9762|ラーメン|라멘|라멘|난바|難波||||ramen
1|meat|6103|9762|焼肉ごりら|야키니쿠고리라|야키니쿠|난바|難波||||gorira
1|meat|6508|9994|栄洛亭||야키니쿠|난바|なんば
1|curry|6504|9988|正起屋||음식점|난바|なんば
4|ramen|10974|10078|担々つけ麺ごまゴマ||라멘|나카쓰|中津||||tsuke gomagoma
4|ramen|10961|10093|らー麺藤平||면 요리|나카쓰|中津
4|curry|10774|10373|オリビエ・ル・フランソワ|오리비에・루・후란소와|음식점|나카자키초|中崎町||||oribie ru furansowa
4|cafe|10822|10458|Anifa||카페·간식|나카자키초|中崎町
4|cafe|10838|10486|カフェギャラリーきのね|카페갸라리키노네|카페·간식|나카자키초|中崎町||||kafegyararikinone
4|curry|10748|10714|力餅食堂 中崎店||일식·식당|나카자키초|中崎町
4|curry|10732|10686|でん 中崎店||카레|나카자키초|中崎町||||den
4|asian|10732|10681|佳集||중식|나카자키초|中崎町
2|sushi|6645|10553|鮨八三郎||스시|닛폰바시|近鉄日本橋
4|ramen|10570|9753|げんこつ|겐코츠|라멘|우메다|大阪梅田|11:00-24:30|||genkotsu
4|izakaya|9784|9771|串かつだるま|쿠시카츠다루마|쿠시카츠|기타신치|北新地|||d|katsudaruma
4|sushi|10453|10261|すし一心||스시|우메다|大阪梅田||||sushi
2|okonomi|6521|10340|たこ焼道楽わなか 千日前本店|타코야키 와나카|타코야키|난바|難波||||takoyaki wanaka tako wanaka
2|curry|6435|10324|そば松屋||음식점|난바|難波||||soba
2|izakaya|6425|10349|串カツさくら本店|쿠시카츠사쿠라본점|쿠시카츠|난바|難波||||katsusakura
1|curry|6632|10239|自由軒|지유켄|카레|난바|なんば|||d|jiyuken
4|curry|10309|10357|たらふく|타라후쿠|일식·식당|히가시우메다|東梅田|||d|tarafuku
4|sushi|10358|10266|虎寿司||스시|히가시우메다|東梅田
4|izakaya|10289|10263|豚の晴れぶたい||이자카야|히가시우메다|東梅田||||no rebutai
4|curry|10342|10250|やえがき|야에가키|음식점|히가시우메다|東梅田||||yaegaki
4|meat|10305|10255|梅田明月館 堂山店||야키니쿠|히가시우메다|東梅田|11:30-23:00
4|curry|10143|10262|知慕里||일식·식당|히가시우메다|東梅田
4|sushi|9967|10066|桃栄ビル||해산물|히가시우메다|東梅田|11:00-14:00,17:00-20:00|||unagi naruse biru
4|curry|10022|10330|民芸茶屋 豆狸||일식·식당|히가시우메다|東梅田
2|curry|6626|10450|フグ料理専門店 勇吉||음식점|닛폰바시|近鉄日本橋||||fugu
2|izakaya|6615|10414|八番||이자카야|닛폰바시|近鉄日本橋
2|meat|6546|10567|楽洛亭||야키니쿠|닛폰바시|日本橋
2|meat|6567|10426|月島屋||야키니쿠|닛폰바시|近鉄日本橋
2|curry|6559|10453|福太郎本店|후쿠타로본점|음식점|닛폰바시|近鉄日本橋|17:00-24:30|||fukutaro honten
1|curry|6641|10089|蓬莱瑞翠||음식점|난바|なんば
1|curry|6647|10170|磯丸水産 なんばセンター街店||일식·식당|난바|なんば||||isomaru nanbasenta
1|asian|6647|10126|551蓬莱 本店|551호라이|중식|난바|なんば||||551 horai 551horai
2|curry|6518|10422|一米||음식점|닛폰바시|近鉄日本橋
2|curry|6442|10392|たか鳥||음식점|난바|難波|||d|taka
2|ramen|6372|10400|麺屋のスた|멘야노스타|면 요리|난바|難波||||nosta nosuta
2|ramen|6471|10624|らーめん天地人||라멘|닛폰바시|日本橋||||ramen
2|curry|6343|10421|かうぼーい|카우보이|음식점|난바|難波||||kauboi
1|asian|6313|10027|蓬莱|호라이|중식|난바|難波
2|ramen|6302|10504|三豊麺 なんば日本橋店||면 요리|난바|難波||||nanba
2|curry|6363|10487|なみ一７||음식점|난바|難波||||nami 7
2|curry|6371|10544|マッチョ 難波千日前店|맛초|음식점|난바|難波||||matcho
1|sushi|6567|9967|寿司処高雄||스시|난바|なんば
1|curry|6774|10192|栄華亭||음식점|난바|なんば
1|curry|6779|10298|赤鬼|도톤보리 아코니 (Takoyaki)|일식·식당|닛폰바시|近鉄日本橋|10:00-22:00|||dotonbori akoni (takoyaki)
1|curry|6824|10232|とらちゃん|토라찬|음식점|난바|なんば||||torachan
2|sushi|6844|10635|ふぐ鍋屋||해산물|닛폰바시|日本橋||||fugu
1|izakaya|6802|10167|新世界日本一の串かつ横綱||쿠시카츠|난바|なんば||||no katsu
1|sushi|6814|10247|法善寺山かづ|호젠지 야마카즈|해산물|난바|なんば||||hozenji yamakazu hozenjiyamakazu kazu
1|izakaya|6808|10214|さかな屋さんの 居酒屋さん|사카나야산노 이자카야산|이자카야|난바|なんば||||sakana sanno san
1|cafe|6856|10289|TokiToki 道頓堀店|TokiToki 도톤보리점|카페·간식|닛폰바시|近鉄日本橋|12:00-20:00|||tokitokiescape
1|izakaya|6885|10307|新世界串カツだるま|신세카이쿠시카츠다루마|쿠시카츠|닛폰바시|近鉄日本橋|11:30-22:30|||kushikatsu daruma katsudaruma
1|curry|6886|10527|たこ梅|타코메 the Oldest and Most Traditional 오사카 오덴 specialist|음식점|닛폰바시|日本橋|17:00-22:50|||takoume -the oldest and most traditional osaka-oden specialist- takoume tako
0|ramen|7375|10247|うどんちり にし家本店||우동|신사이바시|心斎橋||||udonchiri nishiya udonchiri nishi
0|curry|7364|10228|中央軒||음식점|신사이바시|心斎橋|||d|chuoken
3|curry|8303|11042|てんぷら廣長||음식점|사카이스지혼마치|堺筋本町||||tenpura
0|curry|7896|11273|A la Maison||음식점|마쓰야마치|松屋町
0|curry|7330|9858|はり重||음식점|요쓰바시|四ツ橋||||hari
0|sushi|6809|8966|寿し寅||스시|사쿠라가와|桜川
5|curry|4522|11835|いせや食堂|이세야식당|일식·식당|아베노바시|大阪阿部野橋||||iseya
5|izakaya|5148|10600|新世界かわち屋本店|신세카이카와치야본점|쿠시카츠|도부쓰엔마에|動物園前|11:00-24:00|||kawachi
5|curry|5052|10602|新世界パプリカ食堂|신세카이파푸리카식당|일식·식당|도부쓰엔마에|動物園前||||shinsekai paprika papurika
5|curry|5384|11305|マルミヤ食堂|마루미야식당|일식·식당|텐노지|天王寺||||marumiya
5|curry|5309|11674|御参詣者休憩所||음식점|텐노지|天王寺
0|curry|8131|9745|WINE PLANET||음식점|혼마치|本町|00:00-01:00,17:00-24:00
0|meat|7063|9499|5 Minamori||야키니쿠|요쓰바시|四ツ橋
0|asian|7171|9554|Chao Lua||아시안|요쓰바시|四ツ橋
0|curry|7374|9429|カレー屋さん|카레야산|카레|니시오하시|西大橋|||d|kare san
0|ramen|7402|9352|かすうどん屋さん|카스돈야산|우동|니시오하시|西大橋||||kasuudon san
5|meat|4227|10227|板前焼肉一斗||야키니쿠|도부쓰엔마에|動物園前
4|meat|9520|9990|ELTRO KOBE||스테이크|오에바시|大江橋
5|curry|4883|11108|ソライロキッチン|소라이로킷친|음식점|텐노지|天王寺||||sorairokitchin
5|curry|4801|11209|青いナポリ イン・ザ・パーク||이탈리안|텐노지|天王寺||||inapori in za paku
0|cafe|8006|10664|ラ・ヴィド・クロワッサン|라・비도・쿠로왓산|카페·간식|사카이스지혼마치|堺筋本町||||la vie de croissant ra vido kurowassan
0|cafe|7337|8825|SALOO||카페·간식|니시나가호리|西長堀
5|curry|5343|10998|天王殿||일식·식당|에비스초|恵美須町
4|curry|10874|10198|ハライッパイ|하라잇파이|음식점|나카자키초|中崎町||||hara ippai haraippai
4|curry|10859|10196|イタメシヤ エイト|이타메시야 에이토|이탈리안|나카자키초|中崎町||||itameshiya eito
5|curry|4243|10132|割烹・仕出し料理 大宗||일식·식당|도부쓰엔마에|動物園前
5|curry|4258|10568|鯛よし百番|타이요시햐쿠반|일식·식당|아베노|阿倍野||||taiyoshihyakuban k069800 yoshi
5|curry|4311|10583|あっちち本舗 飛田新地本店|앗치치 혼포|음식점|아베노|阿倍野||||acchichi honpo acchichi atchichi
3|curry|8120|13232|さかみちのワイン食堂|사카미치노와인식당|일식·식당|모리노미야|森ノ宮||||sakamichinowain
3|asian|8102|13418|餃子の王将|교자노 오쇼|교자|모리노미야|森ノ宮|||d|gyoza no ohsho
3|ramen|8132|14155|揚子江ラーメン|요스코라멘|라멘|모리노미야|森ノ宮|||d|ramen
3|izakaya|8084|13422|居心伝||이자카야|모리노미야|森ノ宮|||d
3|curry|8113|13969|海力||음식점|모리노미야|森ノ宮
3|curry|8143|14147|木の芽||음식점|모리노미야|森ノ宮
3|ramen|7786|13593|三谷製麺所||면 요리|모리노미야|森ノ宮
3|sushi|8116|13109|アスショク|아스쇼쿠|스시|모리노미야|森ノ宮||||asushoku
3|ramen|8157|13913|究極ラーメン||라멘|모리노미야|森ノ宮||||ramen
3|curry|8122|13840|ふうふう|후후우|음식점|모리노미야|森ノ宮||||fuufuu
3|asian|9215|13709|ジャイ|자이|아시안|교바시|京橋||||jay jai
3|asian|9227|13726|山藤飯店||중식|교바시|京橋
3|curry|8132|14163|大ちゃん||음식점|모리노미야|森ノ宮||||chan
3|sushi|8138|14146|長兵衛寿司||스시|모리노미야|森ノ宮
3|ramen|8127|13243|得正 森ノ宮店||면 요리|모리노미야|森ノ宮
3|curry|9014|13073|SAKURA DINING||음식점|오사카비즈니스파크|大阪ビジネスパーク
3|izakaya|7790|13577|笑|왓하|이자카야|모리노미야|森ノ宮||||wahha
3|ramen|8071|13374|亀王||라멘|모리노미야|森ノ宮
3|curry|8127|13243|得正||일식·식당|모리노미야|森ノ宮|||d
3|curry|8017|13321|札幌スープカレーJACK FC森ノ宮店|삿포로스푸카레JACK FC모리노미야점|카레|모리노미야|森ノ宮||||soupcurry jack supukarejack fc no
3|ramen|9176|13121|麺匠 慶次||면 요리|오사카비즈니스파크|大阪ビジネスパーク
3|izakaya|9287|13798|竹しま||이자카야|교바시|京橋||||shima
3|izakaya|7685|13453|ぱぴぷぺぽ|파피푸페포|이자카야|모리노미야|森ノ宮||||papipupepo
3|cafe|8919|13234|gram||카페·간식|오사카조코엔|大阪城公園|||d
3|curry|8876|13238|アロハフードホール ショーギ|아로하후도호루 쇼기|음식점|오사카조코엔|大阪城公園||||aloha food hall sho-gi arohafudohoru shogi
3|curry|8906|13263|Italian Dining NATURA||이탈리안|오사카조코엔|大阪城公園
3|curry|8896|13233|名代 千房|나다이 치보|일식·식당|오사카조코엔|大阪城公園||||nadai chibo
3|curry|9176|13090|櫻家咖喱本舗|사쿠라야 카레|음식점|오사카비즈니스파크|大阪ビジネスパーク||||sakuraya curry
3|cafe|8862|13337|テイスト オブ ザ ランドマークスクエア オオサカ|테이스토 오부 자 란도마쿠스쿠에아 오오사카|카페·간식|오사카조코엔|大阪城公園||||taste of the landmark square osaka teisuto obu za randomakusukuea oosaka
3|okonomi|8870|13307|たこ焼道楽わなか|타코야키 도라쿠 와나카|타코야키|오사카조코엔|大阪城公園||||takoyaki doraku wanaka tako wanaka
3|cafe|8913|13248|駅前パーラー|에키마에 parlor|카페·간식|오사카조코엔|大阪城公園||||ekimae parlor
3|curry|8895|13323|さち福や|사치후쿠야|일식·식당|오사카조코엔|大阪城公園|||d|sachifukuya sachi ya
3|izakaya|8900|13307|かつ満|카츠마|쿠시카츠|오사카조코엔|大阪城公園||||katsuma katsu
3|ramen|8001|13357|しあわせのらーめんミゥ|시아와세노라멘미우|라멘|모리노미야|森ノ宮||||shiawasenoramenmiu
3|cafe|8105|13041|Sa Salu||카페·간식|모리노미야|森ノ宮|10:00-20:00
3|cafe|8108|13205|Cafe195||카페·간식|모리노미야|森ノ宮
3|asian|7778|13642|瑛月||중식|모리노미야|森ノ宮
3|okonomi|7772|13573|たっくん|탓쿤|오코노미·철판|모리노미야|森ノ宮||||takkun
3|curry|7791|13571|酒とごはん キキ||일식·식당|모리노미야|森ノ宮||||togohan kiki
3|izakaya|8001|13430|旬菜台所ほのか||이자카야|모리노미야|森ノ宮||||honoka
3|izakaya|7996|13430|酒房 まえだ||이자카야|모리노미야|森ノ宮||||maeda
3|meat|7993|13430|なにわホルモン 宋||야키니쿠|모리노미야|森ノ宮||||naniwahorumon
3|izakaya|7989|13430|串カツ おいでおいで|쿠시카츠 오이데오이데|쿠시카츠|모리노미야|森ノ宮||||katsu oideoide
3|izakaya|7985|13430|とり平||이자카야|모리노미야|森ノ宮||||tori
3|meat|7956|13432|キョロちゃん|쿄로찬|야키니쿠|모리노미야|森ノ宮||||kyorochan
3|asian|8088|13421|餃子食堂 マルケン|교자식당 마루켄|교자|모리노미야|森ノ宮||||maruken
3|izakaya|8034|13427|鳥貴族 森ノ宮店|토리키조쿠|야키토리|모리노미야|森ノ宮||||torikizoku
3|ramen|8094|13420|麺屋 三喜||면 요리|모리노미야|森ノ宮
3|curry|7737|13827|長崎 雲仙屋||일식·식당|모리노미야|森ノ宮
3|cafe|8088|13075|食堂カフェpotto × タニタカフェ|식당카페potto × 타니타카페|카페·간식|모리노미야|森ノ宮||||kafepotto tanitakafe
3|curry|7780|13630|Buddha||음식점|모리노미야|森ノ宮||||buddha online
3|curry|8882|13244|大阪城下町|오사카 조카마치|음식점|오사카조코엔|大阪城公園||||osaka jokamachi
3|asian|7665|13244|純華桜||중식|다마쓰쿠리|玉造
3|cafe|7633|13273|Kitty Sweets||카페·간식|다마쓰쿠리|玉造
3|ramen|8154|13981|ぺこぺこ|페코페코|면 요리|모리노미야|森ノ宮||||pekopeko
3|cafe|8155|13956|ドレミ|도레미|카페·간식|모리노미야|森ノ宮|||d|doremi
3|curry|8155|13947|三拍子||일식·식당|모리노미야|森ノ宮
3|curry|7991|13424|風街TACOS||양식|모리노미야|森ノ宮
3|curry|8885|13260|Miyabi An||음식점|오사카조코엔|大阪城公園
3|curry|8114|13985|トラットリア・ロクダイ|토랏토리아・로쿠다이|이탈리안|모리노미야|森ノ宮||||torattoria rokudai
3|curry|9293|13124|Dynamic Kitchen & Bar 燦 －SUN－ OBPツインタワー店|Dynamic 키친 & 바 슨 OBP Twin Tower|일식·식당|오사카비즈니스파크|大阪ビジネスパーク||||dynamic kitchen & bar sun obp twin tower dynacjapan dynamic kitchen bar sun obptsuintawa
3|izakaya|8049|13416|酔楽||이자카야|모리노미야|森ノ宮
3|izakaya|8045|13416|翁庵||이자카야|모리노미야|森ノ宮
3|izakaya|8042|13417|むらかみ|무라카미|이자카야|모리노미야|森ノ宮||||murakami
3|izakaya|8074|13408|大御所||이자카야|모리노미야|森ノ宮
3|izakaya|8090|13405|串満|쿠시만|이자카야|모리노미야|森ノ宮||||kushiman
3|izakaya|8097|13411|酒ノ宮||이자카야|모리노미야|森ノ宮
3|ramen|8114|13411|油そば・まぜそば ロマン|아부라소바・마제소바 로만|라멘|모리노미야|森ノ宮||||soba mazesoba roman
3|curry|8121|13408|ほっこり瓢箪島||일식·식당|모리노미야|森ノ宮||||hokkori
3|meat|8125|13204|まるよし|마루요시|야키니쿠|모리노미야|森ノ宮|||d|maruyoshi
3|izakaya|8124|13217|力虎||이자카야|모리노미야|森ノ宮
3|curry|8124|13222|美味美||일식·식당|모리노미야|森ノ宮
3|cafe|8122|13227|motto||카페·간식|모리노미야|森ノ宮
3|izakaya|8125|13228|一揚一杯||이자카야|모리노미야|森ノ宮
3|curry|8125|13166|洋食とビール フレンドシップ|양식토비루 후렌도싯푸|양식|모리노미야|森ノ宮||||tobiru furendoshippu
3|cafe|7962|13824|PLANT-BASED CAFE ANDPON||카페·간식|모리노미야|森ノ宮
3|ramen|8085|13374|らーめん亀王||라멘|모리노미야|森ノ宮|||d|ramen
3|ramen|8055|13439|ペペロンチーノ専門店ぺろん||라멘|모리노미야|森ノ宮||||peperonchino peron
3|asian|8114|13410|あかまつ|아카마츠|중식|모리노미야|森ノ宮||||akamatsu
3|curry|7911|13438|BAOBAB||음식점|모리노미야|森ノ宮
3|meat|7916|13452|国産黒毛和牛牛とろ亭森ノ宮店||야키니쿠|모리노미야|森ノ宮||||toro no
3|asian|7856|13504|福々亭||한식|모리노미야|森ノ宮
3|cafe|7800|13467|かえるスタンド|카에루스탄도|카페·간식|모리노미야|森ノ宮||||kaerusutando
3|cafe|7778|13653|THE BLUE DONUT 森ノ宮の青いドーナツカフェ||카페·간식|모리노미야|森ノ宮||||the blue donut no no idonatsukafe
3|curry|7429|13330|五苑|야키니쿠 고엔|음식점|다마쓰쿠리|玉造|||d|yakiniku goen
3|cafe|8319|13230|アールベイカー|아루베이카|카페·간식|모리노미야|森ノ宮||||r baker arubeika
3|curry|8828|13288|キャッスルガーデンOSAKA|캿스루가덴OSAKA|프렌치|오사카조코엔|大阪城公園||||castle garden osaka kyassurugadenosaka
1|curry|6678|10350|サイゼリヤ 千日前アムザ|사이제리아|이탈리안|닛폰바시|近鉄日本橋|11:00-23:00|||saizeriya 사이제리야 이탈리안
2|curry|6733|10630|サイゼリヤ 大阪日本橋駅前|사이제리아|이탈리안|닛폰바시|日本橋|11:00-26:00|||saizeriya 사이제리야 이탈리안
1|curry|6956|10120|サイゼリヤ 心斎橋GATE|사이제리아|이탈리안|난바|なんば|11:00-26:00|||saizeriya 사이제리야 이탈리안
0|curry|7700|10124|サイゼリヤ 北心斎橋|사이제리아|이탈리안|신사이바시|心斎橋|10:00-23:00|||saizeriya 사이제리야 이탈리안
0|curry|8228|10511|サイゼリヤ 堺筋本町|사이제리아|이탈리안|사카이스지혼마치|堺筋本町|11:00-24:00|||saizeriya 사이제리야 이탈리안
4|curry|10391|10063|サイゼリヤ 梅田楽天地ビル|사이제리아|이탈리안|우메다|大阪梅田|10:00-29:00|||saizeriya 사이제리야 이탈리안
5|curry|4443|11421|サイゼリヤ 阿倍野橋|사이제리아|이탈리안|아베노바시|大阪阿部野橋|10:00-24:00|||saizeriya 사이제리야 이탈리안
4|curry|9876|9171|サイゼリヤ 大阪ガーデンシティ店|사이제리아|이탈리안|니시우메다|西梅田|10:00-23:00|||saizeriya 사이제리야 이탈리안
5|curry|5512|10542|サイゼリヤ 堺筋浪速警察署前|사이제리아|이탈리안|에비스초|恵美須町|11:00-23:00|||saizeriya 사이제리야 이탈리안
5|curry|4592|11178|サイゼリヤ あべのキューズタウン|사이제리아|이탈리안|텐노지|天王寺|10:00-24:00|||saizeriya 사이제리야 이탈리안
1|curry|6644|9518|サイゼリヤ なんばOCAT|사이제리아|이탈리안|JR난바|JR難波|10:00-23:00|||saizeriya 사이제리야 이탈리안
0|curry|7255|9880|サイゼリヤ BIG STEP|사이제리아|이탈리안|요쓰바시|四ツ橋|11:00-23:00|||saizeriya 사이제리야 이탈리안
4|curry|9860|9904|サイゼリヤ 大阪駅前第3ﾋﾞﾙ|사이제리아|이탈리안|기타신치|北新地|10:00-23:00|||saizeriya 사이제리야 이탈리안
4|curry|10262|10414|サイゼリヤ 梅田東|사이제리아|이탈리안|히가시우메다|東梅田|11:00-24:00|||saizeriya 사이제리야 이탈리안
4|curry|10557|10220|サイゼリヤ|사이제리아|이탈리안|우메다|大阪梅田|||d|saizeriya 사이제리야 이탈리안
3|curry|9264|13163|サイゼリヤ OBPツイン21|사이제리아|이탈리안|오사카비즈니스파크|大阪ビジネスパーク|10:00-23:00|||saizeriya 사이제리야 이탈리안`;

// 추가 맛집을 영어로도 찾게 하는 메뉴·역 이름 (화면에는 나오지 않음)
const EXTRA_FOOD_KIND_EN = {
  이자카야: 'izakaya', '카페·간식': 'cafe', '일식·식당': 'japanese', 라멘: 'ramen', 야키니쿠: 'yakiniku bbq', 스시: 'sushi',
  '면 요리': 'noodle', 중식: 'chinese', 카레: 'curry', 이탈리안: 'italian', 우동: 'udon', 해산물: 'seafood', 쿠시카츠: 'kushikatsu',
  '오코노미·철판': 'okonomiyaki teppanyaki', 야키토리: 'yakitori', 양식: 'western', 교자: 'gyoza', 소바: 'soba', 스테이크: 'steak',
  스위츠: 'sweets', 타코야키: 'takoyaki', 돈카츠: 'tonkatsu', 한식: 'korean', '스테이크·철판': 'steak teppanyaki', 카페: 'cafe',
  프렌치: 'french', 빵: 'bakery', 버거: 'burger', 햄버거: 'burger', 오코노미야키: 'okonomiyaki', 텐푸라: 'tempura', 킷사텐: 'kissaten cafe',
  피자: 'pizza', 장어: 'unagi', 규카츠: 'gyukatsu',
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
  const spans = hours ? hours.split(',').map((r) => r.split('-')) : [];
  const photos = PLACE_MEDIA_CATALOG.categoryPhotos;
  // 순서가 바뀌어도 같은 가게는 같은 id를 갖도록 이름·역·좌표로 만든다 (같은 역에 같은 체인 지점이 둘일 수 있음)
  let hash = 5381;
  for (const ch of `${jaName}@${station}@${lat},${lng}`) hash = ((hash * 33) ^ ch.codePointAt(0)) >>> 0;
  return {
    id: `nx-${hash.toString(36)}`,
    zone,
    name: [koName, jaName, flags.includes('d') ? station : ''].filter(Boolean).join(' · '),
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
    mapQuery: `${jaName} ${stationJa} 大阪`,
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
      highlight: '다코야키 팬·일본 주방칼·음식 모형(샘플) 전문 아케이드',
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
      openHours: '09:30~17:00 (화 휴관)',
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
    subtitle: '첫 방문 관광+먹방 단일 코스 · 12/9 13:00 슬림클리닉(3명) · 헨나 호텔 난바',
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
      airportDeadline: '11:30 난카이 난바역 출발 권장 (12:20 공항 도착 목표 · 3인 수하물/보냉백 점검)',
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
    '처방 직후 마운자로는 숙소 냉장고(2~8°C, 동결 금지)에 보관하고, 귀국 날에는 보냉백에 넣어 기내 수하물로 휴대하세요(위탁수하물 수화물칸 동결/분실 금지).',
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
            priceBreakdown: '라피트 1인 ¥1,490(3인 ¥4,470) / 공항급행 1인 ¥970(3인 ¥2,910) / 리무진 ¥1,300',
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
              mapQuery: 'Nankai Airport Express Kansai Airport',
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
              durationMin: 60,
              foodCategory: 'okonomi',
              walkHint: '도보 4분 거리 · 3인석 회전 빠름',
              signature: '도톤보리 야키 · 돈페이야키 · 생맥주 3인',
              estimatedJpy: 7800,
              closeTime: '22:30',
              businessHours: { open: '11:00', close: '22:30', breaks: [] },
              peakNote: '피크 19:00 대기 15~25분',
              tip: '층수가 넓어 남자 3명 좌석 배정이 가장 수월한 편.',
              mapQuery: 'Chibo Dotonbori Osaka',
            },
            {
              id: 'd1-dinner-mizuno',
              name: '미즈노 (美津の)',
              area: '도톤보리 메인',
              zone: 'dotonbori-namba',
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
          holidayNote: '21:00 마감 · 재료소진 주의',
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
              timetableNote: '상시 승차 · 추운 아침 걷기 줄이기 좋음 (3인 N빵 ¥733)',
            },
          ],
          planBs: [
            {
              id: 'd2-sf-history',
              name: '오사카 역사박물관 (실내 관람)',
              area: '다니마치욘초메역 바로 앞',
              zone: 'castle',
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
            hours: '09:30~22:30 (최종 입장 22:00 · 12월 일몰 16:50경)',
            priceBreakdown: '어른 1인 ¥2,000 × 3명 = ¥6,000',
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
          tip: '남자 3명이 여러 가게에서 1~2접시씩 여유 있게 나눠 먹기. 정식 식사가 좋으면 카드 눌러서 키즈시장 카이센동·후쿠타로·마루후쿠 커피로 변경.',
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
            priceBreakdown: '라피트 1인 ¥1,490(3인 ¥4,470) / 급행 1인 ¥970(3인 ¥2,910) / 버스 ¥1,300',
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
              durationMin: 55,
              walkHint: '짐이 무거울 때',
              signature: '공항 리무진 3인 (1인 ¥1,300 · 약 50분)',
              estimatedJpy: 3900,
              tip: '트렁크에 3인 캐리어 싣고 앉아 가기 편함(11:15 버스 권장).',
              mapQuery: 'OCAT Namba Airport Limousine Bus Osaka',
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
    preTrip: [
      { id: 'pre-passport', label: '3인 여권 유효기간 확인 및 실물 지참', hint: '병원 방문·면세 쇼핑·출입국 필수' },
      { id: 'pre-esim', label: '일본 eSIM / 유심 / 로밍 개통 & 활성화 확인', hint: '간사이공항 T1 도착 직후 QR·구글맵 바로 연결' },
      { id: 'pre-adapter', label: '일본 110V 돼지코 어댑터 & 멀티탭·보조배터리(기내)', hint: '110V A타입 어댑터 준비 · 보조배터리는 반드시 기내 반입' },
      { id: 'pre-vjw', label: 'Visit Japan Web 3인 각자 등록 및 QR 캡처', hint: '도착 직후 오프라인에서도 바로 띄우게 저장' },
      { id: 'pre-clinic-rsv', label: '오사카 마운자로 클리닉 사전 예약 & 재고·외국인 진료 확인', hint: '12/9(수) 평일 진료 여부·용량별 가격·영수증/처방전 발급 사전 문의' },
      { id: 'pre-customs', label: '한국 관세청 전문의약품 자가사용 반입 규정 확인', hint: '입국 시 처방전·진료확인서/영수증 지참 및 허용량 사전 확인' },
      { id: 'pre-cooler', label: '휴대용 보냉백 & 보냉제 준비 (기내용)', hint: '위탁 금지 · 귀국 시 처방약 2~8°C 유지용(액체/젤 규정은 고체 동결 확인)' },
      { id: 'pre-yen', label: '엔화 현금(1,000엔권 다수) + 트래블카드 + ICOCA', hint: '시장·노포·코인라커는 현금 필요' },
      { id: 'pre-baggage', label: '진에어 무료 위탁 15kg(인당) & 보조배터리 기내 분리', hint: '12/8(화) 14:50 ICN T2 · 12/10(목) 14:50 KIX T1' },
    ],
    inTrip: [
      { id: 'in-fridge', label: '체크인 직후 숙소 객실 냉장고(2~8°C) 정상 작동 확인', hint: '동결(냉동실 보관) 금지' },
      { id: 'in-clinic-docs', label: '병원에서 처방전·진료영수증·복약안내서 수령 확인', hint: '귀국 세관 확인 대비' },
      { id: 'in-warm', label: '12월 오사카 방한 소품(목도리·핫팩·편한 운동화)', hint: '저녁 도톤보리·오사카성 야외 산책 대비' },
      { id: 'in-carryon-meds', label: '귀국 날 마운자로 보냉백은 반드시 기내 손가방으로 휴대', hint: '위탁수하물 화물칸 동결/분실 방지' },
      { id: 'in-weight-15kg', label: '귀국 전 3인 위탁수하물 15kg 무게·100ml 액체류 분리 확인', hint: '진에어 LJ0330 인당 15kg 초과 방지 · 100ml 초과 액체는 위탁 캐리어' },
      { id: 'in-taxfree-check', label: '면세품 미개봉·영수증 보관 및 객실 여권·충전기 회수', hint: '체크아웃 직전 객실 냉장고·콘센트·금고 최종 점검' },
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
      ko: '포장 해주세요',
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
      note: '슬림클리닉 처방 약품 보냉백 보관용 보냉제 요청',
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
      stage: '1단계 · 3인 예약·방문 준비물',
      label: '3인 전원 여권 실물 + 12/9 13:00 예약 확인 화면 지참',
      hint: '예약 10분 전 도착 권장 · 외국인 진료 본인 확인 필수',
    },
    {
      id: 'clinic-pre-payment',
      stage: '1단계 · 3인 예약·방문 준비물',
      label: '결제 수단(카드/엔화) 준비 & 처방전·진료영수증 발급 요청',
      hint: '3인 예상 ¥45,000 전후 · 영문/일문 처방전 및 영수증 확인',
    },
    {
      id: 'clinic-hotel-fridge',
      stage: '2단계 · 진료 직후 헨나 호텔 냉장 보관',
      label: '진료 직후 헨나 호텔 복귀해 객실 냉장고(2~8°C) 즉시 보관',
      hint: '냉동실 동결 절대 금지 · 14:30 복귀 동선에 맞춰 직행',
    },
    {
      id: 'clinic-hotel-docs',
      stage: '2단계 · 진료 직후 헨나 호텔 냉장 보관',
      label: '처방전·진료확인서·영수증 3인 각자 여권과 분리 보관 및 사진 백업',
      hint: '귀국 세관 자가사용 확인 대비',
    },
    {
      id: 'clinic-return-cooler',
      stage: '3단계 · 귀국 시 보냉백 기내 반입 주의',
      label: '12/10 체크아웃 시 냉장고 약 회수 → 보냉백·고체 보냉제 기내 휴대',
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
      phoneNote: '여권 분실·긴급 영사 조력 (숙소 인근 신사이바시)',
      jpAddress: '〒542-0086 大阪府大阪市中央区西心斎橋2-3-4',
      koAddress: '오사카시 주오구 니시신사이바시 2-3-4 (헨나 호텔 도보 약 3분)',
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
      '난바 ↔ 우메다: 미도스지선 직결 9분 (¥240)',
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
