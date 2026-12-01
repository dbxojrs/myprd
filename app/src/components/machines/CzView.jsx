import { has, Label, stageTools } from './parts.jsx'
import { HeatWaves } from './frontStage.jsx'

// 단결정 성장로(초크랄스키) 그림(직접 그린 교육용 그림, 실제 장비 모양 아님).
// 왼쪽은 성장로 단면(석영 도가니·녹은 실리콘·히터·씨앗 축·잉곳), 오른쪽 위는 잉곳 단면 확대입니다.
// 가동 단계(data/machines/waferMake.js의 sequence): load → melt → dip → neck → body → tail → inspect
const ORDER = ['load', 'melt', 'dip', 'neck', 'body', 'tail', 'inspect']

export default function CzView({ values, running, findings, stage = null }) {
  const s = stageTools(stage, ORDER)
  const hot = !s.before('melt') || (s.idle && running)
  const melted = s.idle || s.done('load')
  const heaterUp = values.heater === 1
  const heaterY = heaterUp ? 62 : 80
  // 잉곳 길이: 담그기 전에는 없음, 목·어깨에서 조금, 몸통 단계에서 자라고, 끝나면 다 자람.
  const len = s.before('dip') || s.at('dip') ? 0 : s.at('neck') ? 10 : s.at('body') ? 34 : 46
  const pulling = s.at('neck') || s.at('body') || s.at('tail')
  const vacancy = has(findings, ['빈자리', 'FPD'])
  const swirl = has(findings, ['격자간', '스월'])
  const oxyHigh = has(findings, ['산소 과다'])
  const oxyLow = has(findings, ['산소 부족'])
  const seedBad = values.seed === 1
  const showResult = s.idle || s.done('tail')
  const meltTop = 96

  return (
    <svg viewBox="0 0 240 140" className="ms-view" role="img" aria-label="초크랄스키 단결정 성장로 그림">
      {/* 성장로 몸체 */}
      <rect x="18" y="14" width="140" height="120" rx="8" className="il-tool" />
      <Label x={88} y={10}>단결정 성장로 (CZ)</Label>

      {/* 히터: 위치(기본·위로 올림)에 따라 높이가 바뀝니다 */}
      {[30, 138].map((x) => (
        <rect key={x} x={x} y={heaterY} width="8" height="40" rx="2" className={hot ? 'ms-heater-high' : 'ms-heater-low'} />
      ))}
      <Label x={34} y={heaterY - 3}>히터</Label>
      {hot && <HeatWaves xs={[48, 128]} y={heaterY + 30} />}

      {/* 석영 도가니와 녹은 실리콘 */}
      <path d="M46 92 L46 126 Q46 130 50 130 L126 130 Q130 130 130 126 L130 92" className="ms-cz-crucible" />
      {melted && <rect x="48" y={meltTop} width="80" height="32" className="ms-cz-melt" />}
      {!melted && [56, 72, 88, 104, 118].map((x, i) => <rect key={x} x={x} y={114 - (i % 2) * 6} width="10" height="10" className="il-wafer" />)}
      {melted && (oxyHigh ? [62, 80, 100, 116] : oxyLow ? [90] : [70, 106]).map((x) => <circle key={x} cx={x} cy="120" r="1.6" className="ms-cz-oxy" />)}
      <Label x={164} y={112} anchor="start">← 석영 도가니</Label>
      <Label x={164} y={122} anchor="start">· 녹은 실리콘</Label>

      {/* 씨앗 축과 잉곳: 돌리며 끌어올립니다 */}
      <line x1="88" y1="14" x2="88" y2={meltTop - len - 4} className="ms-cz-shaft" />
      <rect x="85.5" y={meltTop - len - 6} width="5" height="6" className={seedBad ? 'ms-et-trench-bad' : 'il-oxide'} />
      {len > 0 && (
        <path
          d={`M86 ${meltTop - len} L86 ${meltTop - len + 4} L${88 - 14} ${meltTop - len + 12} L${88 - 14} ${meltTop} L${88 + 14} ${meltTop} L${88 + 14} ${meltTop - len + 12} L90 ${meltTop - len + 4} L90 ${meltTop - len} Z`}
          className={`ms-cz-ingot${pulling && running ? ' run' : ''}`}
        />
      )}
      {pulling && <Label x={118} y={meltTop - len + 8} anchor="start">↑ {['느리게', '알맞게', '빠르게'][values.pull]}</Label>}
      {s.at('dip') && <Label x={100} y={meltTop - 10} anchor="start">{seedBad ? '씨앗에 금!' : '씨앗 담그기'}</Label>}

      {/* 잉곳 단면 확대: 결함 종류를 보여줍니다 */}
      {showResult && (
        <g>
          <rect x="166" y="20" width="68" height="74" rx="3" className="il-tool" />
          <circle cx="200" cy="58" r="24" className="il-wafer" />
          {vacancy && [[192, 50], [206, 54], [198, 64], [188, 60], [210, 66], [200, 46]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.6" className="ms-dirt" />)}
          {swirl && <path d="M184 58 q8 -14 16 0 t16 0" className="ms-et-trench-bad" />}
          <Label x={200} y={30}>잉곳 단면</Label>
          <Label x={200} y={90}>{vacancy ? '빈자리형 결함' : swirl ? 'A-스월 결함' : '결함 적음'}</Label>
        </g>
      )}
    </svg>
  )
}
