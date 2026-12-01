// 단결정 성장로(초크랄스키 잉곳 그로워) 규칙표. 형식은 data/machineSim.js 머리 주석을 보세요.
// 인용문(cite)은 OA 논문 본문을 열어 문장을 확인했습니다(2026-12-02, 웹 페이지 본문 기준 — 사람이 PDF 원문으로 한 번 더 대조할 것).
// 원인과 결과를 잇는 부분 중 출처에 없는 것은 "교육용 가설", 출처 결과를 단계형으로 줄인 것은 "교육용 단순화"로 적습니다.
// 예시 숫자(example)는 출처 없는 예시값입니다. 모두 검수 전입니다.

export default {
  id: 'wafer-make',
  processId: 'wafer-make',
  stage: 'front',
  sources: {
    czVg: {
      title: 'Evaluation of the Performance of Published Point Defect Parameter Sets in Cone and Body Phase of a 300 mm Czochralski Silicon Crystal',
      publisher: 'Crystals (MDPI, 2021), CC BY',
      url: 'https://www.mdpi.com/2073-4352/11/5/460',
    },
    czFpd: {
      title: 'Study of Flow Pattern Defects and Oxidation Induced Stacking Faults in Czochralski Single-Crystal Silicon Growth',
      publisher: 'Crystals (MDPI, 2023), CC BY',
      url: 'https://www.mdpi.com/2073-4352/13/2/336',
    },
    czOxy: {
      title: 'The Influence of Short-Type Heaters and Their Positions on the Oxygen Concentration in the Growth of 300 mm Single Crystal Silicon by the Czochralski Method',
      publisher: 'Crystals (MDPI, 2026), CC BY',
      url: 'https://www.mdpi.com/2073-4352/16/1/45',
    },
    czCool: {
      title: 'Optimal Cooling System Design for Increasing the Crystal Growth Rate of Single-Crystal Silicon Ingots in the Czochralski Process Using the Crystal Growth Simulation',
      publisher: 'Processes (MDPI, 2020), CC BY',
      url: 'https://www.mdpi.com/2227-9717/8/9/1077',
    },
  },
  name: '단결정 성장로 (초크랄스키 잉곳 그로워)',
  reviewed: false,
  conditions: [
    {
      id: 'spec',
      name: { en: 'Order Spec', ko: '주문 사양' },
      levels: [
        { label: '일반 웨이퍼 (산소 알맞게)', pct: 50 },
        { label: '저산소 웨이퍼 (전력 반도체용)', pct: 10 },
      ],
      best: 0,
    },
    {
      id: 'seed',
      name: { en: 'Seed Crystal', ko: '씨앗 결정' },
      levels: [
        { label: '정상', pct: 100 },
        { label: '금이 감', pct: 0 },
      ],
      best: 0,
    },
  ],
  controls: [
    {
      id: 'pull',
      name: { en: 'Pulling Rate', ko: '인상 속도' },
      levels: [
        { label: '느리게', example: '0.4 mm/min', pct: 20 },
        { label: '알맞게', example: '0.6 mm/min', pct: 50 },
        { label: '빠르게', example: '0.9 mm/min', pct: 85 },
      ],
      best: 1,
    },
    {
      id: 'cool',
      name: { en: 'Cooling System', ko: '냉각 장치' },
      levels: [
        { label: '기본 냉각', pct: 30 },
        {
          label: '개선한 냉각 장치',
          pct: 80,
          sourced: { value: '성장 속도 약 18% 향상 사례', src: 'czCool', cite: '"the crystal growth rate was improved by 18.1% or more by the modified DTCD."' },
        },
      ],
      best: 0,
    },
    {
      id: 'heater',
      name: { en: 'Heater Position', ko: '히터 위치' },
      levels: [
        { label: '기본 위치', pct: 30 },
        { label: '위로 올림', pct: 80 },
      ],
      best: 0,
    },
  ],
  actions: [{ id: 'seed', label: '씨앗 결정 교체', needs: { seed: 1 }, sets: { seed: 0 }, log: '금 간 씨앗 결정을 빼고 새 씨앗 결정을 끼움' }],
  rules: [
    {
      when: { seed: [1] },
      severity: 'alarm',
      at: 'dip',
      title: '씨앗 결정 이상 · 담그기 정지',
      cause: '단결정은 씨앗 결정의 결정 방향을 그대로 이어 자라므로, 금 간 씨앗으로는 단결정을 키울 수 없어 담그기 단계에서 멈춥니다.',
      fix: '"씨앗 결정 교체" 후 다시 시작합니다.',
      basis: '교육용 가설(검수 전). 씨앗 결정에서 큰 결정이 자란다는 것은 Siltronic 제조 과정 소개("A large CZ crystal then develops from this thin crystal.")',
    },
    {
      when: { pull: [2], cool: [0] },
      severity: 'bad',
      title: '빈자리형 결함(FPD) 증가 · 게이트 산화막 신뢰성 위험',
      cause: '인상 속도가 빨라 v/G가 임계값을 넘어 빈자리가 많은 결정이 되었습니다. 빈자리가 모인 FPD는 인상 속도가 빠를수록 늘고, 그 밀도는 게이트 산화막 신뢰성에 직접 영향을 줍니다.',
      fix: '인상 속도를 "알맞게"로 낮추거나, 냉각 장치를 개선한 뒤 빠르게 키웁니다.',
      src: 'czFpd',
      cite: '"The data show that the FPDs and pulling rate are positively correlated.", "The density of FPDs will directly affect gate oxide reliability." · v/G 방향: czVg "vacancy-rich for ξ > ξcrit"',
    },
    {
      when: { pull: [0] },
      severity: 'bad',
      title: '격자간 원자 과다 · A-스월 결함',
      cause: '인상 속도가 느려 v/G가 임계값보다 작아져 격자간 원자가 많은 결정이 되었습니다. 격자간 원자가 지나치게 많으면 뭉쳐 A-스월 결함이 됩니다.',
      fix: '인상 속도를 "알맞게"로 올립니다.',
      src: 'czFpd',
      cite: '"When the silicon self-interstitials concentration is higher than the supersaturation, it will coalesce into A-swirls." · v/G 방향: czVg "interstitial-rich for ξ < ξcrit"',
    },
    {
      when: { spec: [1], heater: [0] },
      severity: 'bad',
      title: '산소 과다 · 저산소 사양 불합격',
      cause: '결정 속 산소는 주로 석영 도가니에서 녹아 나옵니다. 히터를 기본 위치에 두어 산소가 저산소 사양보다 많이 들어갔습니다. 산소가 너무 많으면 결함이 생겨 칩 불량으로 이어질 수 있습니다.',
      fix: '히터를 "위로 올림"으로 바꿉니다.',
      src: 'czOxy',
      cite: '"raising the heater reduces oxygen concentration at the single crystal silicon", "Excessive oxygen concentration can result in defects"',
    },
    {
      when: { spec: [0], heater: [1] },
      severity: 'warn',
      title: '산소 부족 · 강도·중금속 억제 효과 약해짐',
      cause: '일반 웨이퍼는 산소가 알맞게 있어야 웨이퍼 강도를 높이고 소자 제조 중 중금속을 줄여 줍니다. 히터를 올려 산소가 필요보다 적어졌습니다.',
      fix: '일반 웨이퍼는 히터를 "기본 위치"로 둡니다.',
      src: 'czOxy',
      cite: '"an optimal oxygen level can enhance silicon wafer strength and reduce heavy metal content during device manufacturing". 너무 적으면 효과가 약해진다는 연결은 교육용 가설(검수 전)',
    },
  ],
  metrics: [
    { id: 'throughput', name: '생산 속도', good: 'high', base: 10, add: { pull: [10, 40, 60], cool: [0, 15], seed: [0, 0] } },
    {
      id: 'quality',
      name: '결정 품질(결함 적음)',
      good: 'high',
      base: 50,
      add: { pull: [-30, 40, -30] },
      // 냉각 장치를 개선하면 빠르게 키워도 v/G가 알맞은 범위에 머뭅니다(교육용 단순화, czCool).
      extra: [{ when: { pull: [2], cool: [1] }, add: 65 }],
    },
    { id: 'oxygen', name: '산소 농도(상대)', good: 'mid', base: 60, add: { heater: [0, -40] } },
  ],
  sequence: [
    { id: 'load', text: '폴리실리콘 장입 · 석영 도가니에 채우기', scene: '고순도 다결정 실리콘 덩어리를 석영 도가니에 채웁니다.' },
    { id: 'melt', text: '녹이기 · 히터 {heater}', scene: '히터로 도가니를 데워 실리콘을 모두 녹입니다. 이때 도가니가 조금씩 녹아 산소가 섞입니다.' },
    { id: 'dip', text: '씨앗 결정 담그기', scene: '가는 단결정 씨앗을 녹은 실리콘 표면에 살짝 담급니다.' },
    { id: 'neck', text: '목·어깨 만들기', scene: '씨앗을 돌리며 끌어올려 가는 목을 만든 뒤, 원하는 지름까지 어깨를 넓힙니다.' },
    { id: 'body', text: '몸통 성장: 인상 {pull} · 냉각 {cool}', scene: '정한 지름을 유지하며 몸통을 길게 키웁니다. 인상 속도와 냉각이 결정 속 결함을 정합니다.' },
    { id: 'tail', text: '꼬리 만들기 · 식히기', scene: '지름을 줄여 꼬리를 만들고 잉곳을 떼어 천천히 식힙니다.' },
    { id: 'inspect', text: '잉곳 검사 (결함·산소)', scene: '샘플 웨이퍼를 잘라 결함과 산소 농도를 검사해 사양에 맞는지 봅니다.' },
  ],
  scenarios: [
    {
      id: 'goi',
      title: 'GOI 불량 로트 대응',
      brief: '고객사 FAB에서 이 잉곳으로 만든 웨이퍼의 게이트 산화막 불량이 늘었다고 알려 왔습니다. 지난주 생산량을 늘리려고 인상 속도를 올렸습니다. 결함 없는 잉곳을 키우세요.',
      preset: { pull: 2 },
      goal: { maxGrade: 'good' },
      hint: '인상 속도와 온도 기울기의 비(v/G)가 결정 속 결함의 종류를 정합니다.',
    },
    {
      id: 'lowoxy',
      title: '전력 반도체용 저산소 주문',
      brief: 'IGBT용 저산소 웨이퍼 주문이 들어왔습니다. 장비를 열어 보니 씨앗 결정에 금이 가 있습니다. 사양에 맞는 잉곳을 키우세요.',
      preset: { spec: 1, seed: 1 },
      goal: { maxGrade: 'good' },
      hint: '산소는 어디서 들어오나요? 히터 위치가 산소 농도를 바꿉니다.',
    },
    {
      id: 'speed',
      title: '결함 없이 생산량 늘리기',
      brief: '성장 공정은 길고 비쌉니다. 결정 품질은 그대로 두고 생산 속도를 80 이상으로 올리세요.',
      preset: {},
      goal: { maxGrade: 'good', metric: { throughput: 80 } },
      hint: '빠르게만 키우면 빈자리형 결함이 늘어납니다. 냉각 장치를 확인하세요.',
    },
  ],
}
