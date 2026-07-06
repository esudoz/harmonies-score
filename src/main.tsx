import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

type ScoreKey =
  | 'tree'
  | 'mountain'
  | 'field'
  | 'building'
  | 'river'
  | 'animal'
  | 'spirit'

type Player = {
  id: number
  name: string
  color: string
  scores: Record<ScoreKey, number>
}

const SCORE_KEYS: {
  key: ScoreKey
  label: string
  iconType: 'image' | 'text'
  icon: string
  className: string
}[] = [
  { key: 'tree', label: '나무', iconType: 'image', icon: './images/icons/tree.png', className: 'tree' },
  { key: 'mountain', label: '산', iconType: 'image', icon: './images/icons/mountain.png', className: 'mountain' },
  { key: 'field', label: '들판', iconType: 'image', icon: './images/icons/field.png', className: 'field' },
  { key: 'building', label: '건물', iconType: 'image', icon: './images/icons/building.png', className: 'building' },
  { key: 'river', label: '강', iconType: 'image', icon: './images/icons/river.png', className: 'river' },
  { key: 'animal', label: '동물 카드', iconType: 'text', icon: '🐾', className: 'animal' },
  { key: 'spirit', label: '자연의 정령 카드', iconType: 'text', icon: '🌀', className: 'spirit' },
]

const COLORS = ['green', 'blue', 'brown', 'red']
const STORAGE_KEY = 'harmonies-score-sheet-v2'
const DEFAULT_PLAYER_COUNT = 2

function emptyScores(): Record<ScoreKey, number> {
  return {
    tree: 0,
    mountain: 0,
    field: 0,
    building: 0,
    river: 0,
    animal: 0,
    spirit: 0,
  }
}

function createPlayers(count: number): Player[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `플레이어 ${i + 1}`,
    color: COLORS[i],
    scores: emptyScores(),
  }))
}

function clampScore(value: number) {
  return Math.max(0, Math.min(999, value))
}

function loadSavedState(): { playerCount: number; players: Player[] } | null {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (!saved) return null
  try {
    const parsed = JSON.parse(saved)
    if (!parsed?.players || !parsed?.playerCount) return null
    return parsed
  } catch {
    return null
  }
}

function App() {
  const savedState = loadSavedState()
  const [playerCount, setPlayerCount] = useState(savedState?.playerCount ?? DEFAULT_PLAYER_COUNT)
  const [players, setPlayers] = useState<Player[]>(savedState?.players ?? createPlayers(DEFAULT_PLAYER_COUNT))

  useEffect(() => {
    setPlayers((prev) => {
      const next = createPlayers(playerCount)
      return next.map((player, index) => prev[index] ?? player)
    })
  }, [playerCount])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ playerCount, players }))
  }, [playerCount, players])

  const visiblePlayers = players.slice(0, playerCount)

  const totals = useMemo(() => {
    return visiblePlayers.map((player) => ({
      id: player.id,
      name: player.name,
      color: player.color,
      total: Object.values(player.scores).reduce((sum, value) => sum + value, 0),
    }))
  }, [visiblePlayers])

  const ranking = useMemo(() => [...totals].sort((a, b) => b.total - a.total), [totals])

  function changeScore(playerId: number, key: ScoreKey, delta: number) {
    setPlayers((prev) =>
      prev.map((player) =>
        player.id === playerId
          ? { ...player, scores: { ...player.scores, [key]: clampScore(player.scores[key] + delta) } }
          : player
      )
    )
  }

  function setPlayerName(playerId: number, name: string) {
    setPlayers((prev) =>
      prev.map((player) => (player.id === playerId ? { ...player, name } : player))
    )
  }

  function resetAll() {
    if (!confirm('모든 점수를 삭제할까요?')) return
    localStorage.removeItem(STORAGE_KEY)
    setPlayerCount(DEFAULT_PLAYER_COUNT)
    setPlayers(createPlayers(DEFAULT_PLAYER_COUNT))
  }

  return (
    <main className="app">
      <header className="top">
        <div>
          <h1>HARMONIES</h1>
          <p>→ 점수 시트 ←</p>
        </div>
        <div className="top-actions">
          <button className="ghost" onClick={resetAll}>↻ 초기화</button>
          <button className="save" onClick={() => localStorage.setItem(STORAGE_KEY, JSON.stringify({ playerCount, players }))}>
            ▣ 저장하기
          </button>
        </div>
      </header>

      <section className="player-selector">
        <strong>플레이어 수</strong>
        <div className="count-buttons">
          {[1, 2, 3, 4].map((count) => (
            <button key={count} className={playerCount === count ? 'active' : ''} onClick={() => setPlayerCount(count)}>
              {count}인
            </button>
          ))}
        </div>
        <span className="hint">ⓘ 기본값은 2인입니다</span>
      </section>

      <section className={`score-grid players-${playerCount}`}>
        {visiblePlayers.map((player) => (
          <PlayerCard
            key={player.id}
            player={player}
            total={totals.find((item) => item.id === player.id)?.total ?? 0}
            onScoreChange={changeScore}
            onNameChange={setPlayerName}
          />
        ))}
      </section>

      <section className="ranking">
        <div className="ranking-title">
          <span>🏆</span>
          <div>
            <strong>순위</strong>
            <small>총점 기준 높은 순</small>
          </div>
        </div>
        <div className="ranking-list">
          {ranking.map((item, index) => (
            <div className="rank-card" key={item.id}>
              <span className="medal">{index + 1}위</span>
              <b className={item.color}>{item.name}</b>
              <span>{item.total}점</span>
            </div>
          ))}
        </div>
      </section>

      <section className="help">
        <div>
          <strong>💡 점수 입력 방법</strong>
          <p>각 항목에서 -3, -1, +1, +3 버튼을 눌러 점수를 조정합니다.</p>
        </div>
        <button className="danger" onClick={resetAll}>🗑 모든 점수 삭제</button>
      </section>

      <footer>⊙ 브라우저에 자동 저장됩니다. localStorage</footer>
    </main>
  )
}

function PlayerCard({
  player,
  total,
  onScoreChange,
  onNameChange,
}: {
  player: Player
  total: number
  onScoreChange: (playerId: number, key: ScoreKey, delta: number) => void
  onNameChange: (playerId: number, name: string) => void
}) {
  return (
    <article className="player-card">
      <input
        className={`player-name ${player.color}`}
        value={player.name}
        onChange={(event) => onNameChange(player.id, event.target.value)}
        aria-label={`${player.name} 이름`}
      />

      <div className="score-rows">
        {SCORE_KEYS.map((item, index) => (
          <React.Fragment key={item.key}>
            {index === 5 && <div className="divider" />}
            <ScoreRow
              item={item}
              value={player.scores[item.key]}
              onMinus3={() => onScoreChange(player.id, item.key, -3)}
              onMinus1={() => onScoreChange(player.id, item.key, -1)}
              onPlus1={() => onScoreChange(player.id, item.key, 1)}
              onPlus3={() => onScoreChange(player.id, item.key, 3)}
            />
          </React.Fragment>
        ))}
      </div>

      <div className="total">
        <span>총점</span>
        <strong className={player.color}>{total}</strong>
      </div>
    </article>
  )
}

function ScoreRow({
  item,
  value,
  onMinus3,
  onMinus1,
  onPlus1,
  onPlus3,
}: {
  item: { key: ScoreKey; label: string; iconType: 'image' | 'text'; icon: string; className: string }
  value: number
  onMinus3: () => void
  onMinus1: () => void
  onPlus1: () => void
  onPlus3: () => void
}) {
  return (
    <div className="score-row">
      <div className="score-label">
        {item.iconType === 'image'
          ? <img className="score-icon-img" src={item.icon} alt="" />
          : <span className={`score-icon ${item.className}`}>{item.icon}</span>}
        <span>{item.label}</span>
      </div>
      <div className="stepper">
        <button onClick={onMinus3} aria-label={`${item.label} 3점 감소`}>-3</button>
        <button onClick={onMinus1} aria-label={`${item.label} 1점 감소`}>-</button>
        <span>{value}</span>
        <button onClick={onPlus1} aria-label={`${item.label} 1점 증가`}>+</button>
        <button onClick={onPlus3} aria-label={`${item.label} 3점 증가`}>+3</button>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
