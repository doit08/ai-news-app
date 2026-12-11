// 개발용 예제 데이터 (아직 DB에 넣지 않음)
// 기사·회사 이름은 모두 가상이며, URL도 실제로 존재하지 않는 주소다.

// PRD 5.5의 초기 카테고리
export const sampleCategories = [
  { name: "LLM/모델", description: "새 언어 모델 출시, 모델 성능·벤치마크, 오픈소스 모델 공개" },
  { name: "투자·비즈니스", description: "AI 기업의 투자 유치, 인수합병, 실적, 파트너십" },
  { name: "정책·규제", description: "정부 규제, 법안, 저작권 소송, AI 안전 관련 정책" },
  { name: "연구", description: "논문, 새로운 학습 기법, 학계·연구소의 연구 결과" },
  { name: "제품·서비스", description: "AI 기능이 들어간 앱, 기기, 서비스 출시와 업데이트" },
  { name: "기타", description: "위 카테고리에 속하지 않는 AI 관련 소식" },
];

// 기사 예제: categoryId는 시드할 때 categoryName으로 찾아 채운다 (null이면 미분류)
export const sampleArticles = [
  {
    source: "techcrunch",
    originalUrl: "https://techcrunch.com/2026/12/08/sample-lumen-labs-open-weights-model/",
    originalTitle: "Lumen Labs releases Aurora-3, an open-weights model that rivals closed frontier systems",
    titleKo: "루멘 랩스, 폐쇄형 최상위 모델에 맞먹는 오픈 웨이트 모델 'Aurora-3' 공개",
    summaryKo:
      "AI 스타트업 루멘 랩스가 오픈 웨이트 언어 모델 Aurora-3를 공개했다. 회사는 코딩과 수학 벤치마크에서 주요 폐쇄형 모델과 비슷한 점수를 냈다고 밝혔다. 모델은 상업적 이용이 가능한 라이선스로 배포되며, 단일 GPU 서버에서도 돌릴 수 있는 경량 버전도 함께 나왔다. 업계에서는 오픈 모델과 폐쇄형 모델의 격차가 더 줄어들 것으로 보고 있다.",
    categoryName: "LLM/모델",
    publishedAt: "2026-12-08T14:30:00Z",
  },
  {
    source: "theverge",
    originalUrl: "https://www.theverge.com/2026/12/09/sample-nimbus-ai-glasses-launch",
    originalTitle: "Nimbus's new AI glasses can translate conversations in real time",
    titleKo: "님버스의 새 AI 안경, 대화를 실시간으로 통역한다",
    summaryKo:
      "웨어러블 기업 님버스가 실시간 통역 기능을 갖춘 AI 안경을 발표했다. 안경에 달린 마이크가 상대방의 말을 듣고, 번역된 문장을 렌즈 안쪽에 자막처럼 띄운다. 12개 언어를 지원하며 일부 기능은 인터넷 연결 없이 기기에서 바로 처리된다. 가격은 399달러로 내년 1월 미국에서 먼저 출시된다.",
    categoryName: "제품·서비스",
    publishedAt: "2026-12-09T17:05:00Z",
  },
  {
    source: "techcrunch",
    originalUrl: "https://techcrunch.com/2026/12/09/sample-vectorforge-series-c/",
    originalTitle: "AI infrastructure startup VectorForge raises $450M Series C",
    titleKo: "AI 인프라 스타트업 벡터포지, 4억 5천만 달러 규모 시리즈 C 투자 유치",
    summaryKo:
      "AI 학습·추론용 인프라를 제공하는 벡터포지가 4억 5천만 달러 규모의 시리즈 C 투자를 받았다. 이번 투자로 기업 가치는 약 60억 달러로 평가됐다. 회사는 투자금으로 데이터센터를 늘리고 추론 비용을 낮추는 전용 소프트웨어 개발에 쓸 계획이다. 생성형 AI 수요가 늘면서 인프라 분야로 투자가 몰리는 흐름이 이어지고 있다.",
    categoryName: "투자·비즈니스",
    publishedAt: "2026-12-09T12:00:00Z",
  },
  {
    source: "theverge",
    originalUrl: "https://www.theverge.com/2026/12/10/sample-eu-ai-labeling-rules",
    originalTitle: "EU finalizes rules requiring labels on AI-generated images and video",
    titleKo: "EU, AI 생성 이미지·영상에 표시를 의무화하는 규칙 확정",
    summaryKo:
      "유럽연합이 AI로 만든 이미지와 영상에 그 사실을 표시하도록 하는 세부 규칙을 확정했다. 플랫폼은 눈에 보이는 표시와 함께 기계가 읽을 수 있는 워터마크도 붙여야 한다. 규칙을 어기면 전 세계 매출의 일정 비율을 벌금으로 낼 수 있다. 시행은 내년 하반기부터이며, 기업들은 준비 기간이 짧다고 우려하고 있다.",
    categoryName: "정책·규제",
    publishedAt: "2026-12-10T09:20:00Z",
  },
  {
    source: "techcrunch",
    originalUrl: "https://techcrunch.com/2026/12/10/sample-small-models-reasoning-study/",
    originalTitle: "New study shows small models can learn to reason with 90% less training data",
    titleKo: "소형 모델도 학습 데이터 90% 줄이고 추론 능력 익힐 수 있다는 연구 나와",
    summaryKo:
      "한 대학 연구팀이 작은 언어 모델이 훨씬 적은 데이터로도 단계별 추론을 배울 수 있다는 연구 결과를 발표했다. 연구팀은 큰 모델이 만든 풀이 과정 중 품질이 높은 것만 골라 학습시키는 방법을 썼다. 그 결과 학습 데이터를 90% 줄이고도 기존 방식과 비슷한 성능을 얻었다. 연구팀은 코드와 데이터셋을 공개할 예정이다.",
    // 미분류 화면 테스트용
    categoryName: null,
    publishedAt: "2026-12-10T15:45:00Z",
  },
];
