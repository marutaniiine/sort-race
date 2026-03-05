import { useState, useEffect, useRef, useCallback } from 'react';
import type { RacerState, AlgorithmName, ArrayOrder } from './types';
import { bubbleSort, selectionSort, insertionSort, mergeSort, quickSort, heapSort } from './algorithms';
import SortBar from './SortBar';

const ALGORITHM_CONFIG: { name: AlgorithmName; label: string; color: string }[] = [
  { name: 'bubble',    label: 'バブル',    color: '#e94560' },
  { name: 'selection', label: '選択',      color: '#0f8cff' },
  { name: 'insertion', label: '挿入',      color: '#a259ff' },
  { name: 'merge',     label: 'マージ',    color: '#ff9f43' },
  { name: 'quick',     label: 'クイック',  color: '#1dd1a1' },
  { name: 'heap',      label: 'ヒープ',    color: '#ffd32a' },
];

const SORT_FNS: Record<AlgorithmName, (arr: number[]) => ReturnType<typeof bubbleSort>> = {
  bubble: bubbleSort, selection: selectionSort, insertion: insertionSort,
  merge: mergeSort, quick: quickSort, heap: heapSort,
};

function generateArray(size: number, order: ArrayOrder): number[] {
  const arr = Array.from({ length: size }, (_, i) => i + 1);
  if (order === 'random') {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  } else if (order === 'reversed') {
    arr.reverse();
  } else {
    for (let i = 0; i < Math.ceil(size * 0.15); i++) {
      const a = Math.floor(Math.random() * size);
      const b = Math.floor(Math.random() * size);
      [arr[a], arr[b]] = [arr[b], arr[a]];
    }
  }
  return arr;
}

const SPEED_OPTIONS = [
  { label: '遅い', ms: 100 },
  { label: '普通', ms: 40 },
  { label: '速い', ms: 15 },
  { label: '超速', ms: 4 },
];

const SIZE_OPTIONS = [16, 24, 32, 48];
const ORDER_OPTIONS: { label: string; value: ArrayOrder }[] = [
  { label: 'ランダム', value: 'random' },
  { label: '逆順', value: 'reversed' },
  { label: 'ほぼ整列', value: 'nearly' },
];

export default function App() {
  const [arraySize, setArraySize] = useState(24);
  const [arrayOrder, setArrayOrder] = useState<ArrayOrder>('random');
  const [speedIdx, setSpeedIdx] = useState(1);
  const [enabledAlgos, setEnabledAlgos] = useState<Set<AlgorithmName>>(
    new Set(['bubble', 'selection', 'merge', 'quick'])
  );
  const [racers, setRacers] = useState<RacerState[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [raceStarted, setRaceStarted] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const finishCountRef = useRef(0);

  const stopRace = useCallback(() => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    setIsRunning(false);
  }, []);

  const prepareRace = useCallback(() => {
    stopRace();
    finishCountRef.current = 0;
    const arr = generateArray(arraySize, arrayOrder);
    const newRacers: RacerState[] = ALGORITHM_CONFIG
      .filter(cfg => enabledAlgos.has(cfg.name))
      .map(cfg => ({
        name: cfg.name, label: cfg.label, color: cfg.color,
        steps: SORT_FNS[cfg.name](arr),
        currentStep: 0, finished: false,
      }));
    setRacers(newRacers);
    setRaceStarted(false);
  }, [arraySize, arrayOrder, enabledAlgos, stopRace]);

  useEffect(() => { prepareRace(); }, []);

  const startRace = useCallback(() => {
    if (racers.length === 0) return;
    // Reset steps
    const arr = generateArray(arraySize, arrayOrder);
    const freshRacers: RacerState[] = ALGORITHM_CONFIG
      .filter(cfg => enabledAlgos.has(cfg.name))
      .map(cfg => ({
        name: cfg.name, label: cfg.label, color: cfg.color,
        steps: SORT_FNS[cfg.name](arr),
        currentStep: 0, finished: false,
      }));
    finishCountRef.current = 0;
    setRacers(freshRacers);
    setIsRunning(true);
    setRaceStarted(true);
    const speed = SPEED_OPTIONS[speedIdx].ms;

    // Use refs for mutable step tracking
    const stepCounters = freshRacers.map(() => 0);
    const finished = freshRacers.map(() => false);

    intervalRef.current = setInterval(() => {
      let anyActive = false;
      for (let i = 0; i < freshRacers.length; i++) {
        if (finished[i]) continue;
        stepCounters[i]++;
        if (stepCounters[i] >= freshRacers[i].steps.length) {
          finished[i] = true;
          finishCountRef.current++;
        } else {
          anyActive = true;
        }
      }
      const fc = finishCountRef.current;
      setRacers(prev => prev.map((r, i) => {
        const step = Math.min(stepCounters[i], freshRacers[i].steps.length - 1);
        const justFinished = finished[i] && !r.finished;
        return {
          ...r,
          currentStep: step,
          finished: finished[i],
          finishOrder: justFinished ? fc - (freshRacers.filter((_, j) => j !== i && finished[j]).length) : r.finishOrder,
        };
      }));

      if (!anyActive) {
        // Assign finish orders properly
        setRacers(prev => {
          let order = 0;
          return prev.map(r => ({ ...r, finishOrder: r.finishOrder ?? ++order }));
        });
        if (intervalRef.current) clearInterval(intervalRef.current);
        setIsRunning(false);
      }
    }, speed);
  }, [racers, arraySize, arrayOrder, enabledAlgos, speedIdx]);

  const toggleAlgo = (name: AlgorithmName) => {
    if (isRunning) return;
    setEnabledAlgos(prev => {
      const next = new Set(prev);
      if (next.has(name)) { if (next.size > 2) next.delete(name); }
      else next.add(name);
      return next;
    });
  };

  useEffect(() => { prepareRace(); }, [arraySize, arrayOrder, enabledAlgos]);

  const currentRacers = racers;
  const allDone = racers.length > 0 && racers.every(r => r.finished);
  const cols = Math.min(currentRacers.length, 2);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a1a 0%, #1a0a2e 50%, #0a1a2e 100%)',
      color: 'white',
      fontFamily: "'Segoe UI', 'Hiragino Sans', sans-serif",
      padding: '16px',
      boxSizing: 'border-box',
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h1 style={{ fontSize: 'clamp(22px, 4vw, 32px)', fontWeight: 900, margin: 0, letterSpacing: '-0.5px' }}>
          🏁 ソートレース観戦場
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.5)', margin: '6px 0 0', fontSize: '13px' }}>
          アルゴリズムが同時に競走。比較回数・交換回数でどのソートが勝つかが変わる！
        </p>
      </div>

      {/* Controls */}
      <div style={{
        background: 'rgba(255,255,255,0.05)',
        borderRadius: '16px',
        padding: '16px',
        marginBottom: '16px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '16px',
        alignItems: 'flex-start',
      }}>
        {/* Algorithm selector */}
        <div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>参戦アルゴリズム（2個以上）</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {ALGORITHM_CONFIG.map(cfg => (
              <button key={cfg.name} onClick={() => toggleAlgo(cfg.name)} disabled={isRunning} style={{
                padding: '5px 12px', borderRadius: '20px',
                border: `2px solid ${cfg.color}`,
                background: enabledAlgos.has(cfg.name) ? cfg.color : 'transparent',
                color: enabledAlgos.has(cfg.name) ? '#000' : cfg.color,
                fontWeight: 700, fontSize: '12px',
                cursor: isRunning ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
              }}>
                {cfg.label}
              </button>
            ))}
          </div>
        </div>

        {/* Size */}
        <div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>配列サイズ</div>
          <div style={{ display: 'flex', gap: '6px' }}>
            {SIZE_OPTIONS.map(s => (
              <button key={s} onClick={() => setArraySize(s)} disabled={isRunning} style={{
                padding: '5px 10px', borderRadius: '8px',
                border: `1px solid ${arraySize === s ? '#60d9fa' : 'rgba(255,255,255,0.2)'}`,
                background: arraySize === s ? 'rgba(96,217,250,0.15)' : 'transparent',
                color: arraySize === s ? '#60d9fa' : 'rgba(255,255,255,0.6)',
                fontWeight: arraySize === s ? 700 : 400, fontSize: '13px',
                cursor: isRunning ? 'not-allowed' : 'pointer',
              }}>{s}</button>
            ))}
          </div>
        </div>

        {/* Order */}
        <div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>初期順序</div>
          <div style={{ display: 'flex', gap: '6px' }}>
            {ORDER_OPTIONS.map(o => (
              <button key={o.value} onClick={() => setArrayOrder(o.value)} disabled={isRunning} style={{
                padding: '5px 10px', borderRadius: '8px',
                border: `1px solid ${arrayOrder === o.value ? '#ff9f43' : 'rgba(255,255,255,0.2)'}`,
                background: arrayOrder === o.value ? 'rgba(255,159,67,0.15)' : 'transparent',
                color: arrayOrder === o.value ? '#ff9f43' : 'rgba(255,255,255,0.6)',
                fontWeight: arrayOrder === o.value ? 700 : 400, fontSize: '12px',
                cursor: isRunning ? 'not-allowed' : 'pointer',
              }}>{o.label}</button>
            ))}
          </div>
        </div>

        {/* Speed */}
        <div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>速度</div>
          <div style={{ display: 'flex', gap: '6px' }}>
            {SPEED_OPTIONS.map((s, i) => (
              <button key={i} onClick={() => setSpeedIdx(i)} disabled={isRunning} style={{
                padding: '5px 10px', borderRadius: '8px',
                border: `1px solid ${speedIdx === i ? '#a259ff' : 'rgba(255,255,255,0.2)'}`,
                background: speedIdx === i ? 'rgba(162,89,255,0.15)' : 'transparent',
                color: speedIdx === i ? '#a259ff' : 'rgba(255,255,255,0.6)',
                fontWeight: speedIdx === i ? 700 : 400, fontSize: '12px',
                cursor: isRunning ? 'not-allowed' : 'pointer',
              }}>{s.label}</button>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', marginLeft: 'auto', flexWrap: 'wrap' }}>
          <button onClick={prepareRace} disabled={isRunning} style={{
            padding: '8px 18px', borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.3)',
            background: 'rgba(255,255,255,0.1)',
            color: 'white', fontWeight: 700, fontSize: '13px',
            cursor: isRunning ? 'not-allowed' : 'pointer',
            opacity: isRunning ? 0.5 : 1,
          }}>🔄 リセット</button>

          {!isRunning ? (
            <button onClick={startRace} style={{
              padding: '8px 24px', borderRadius: '10px', border: 'none',
              background: 'linear-gradient(135deg, #e94560, #ff6b6b)',
              color: 'white', fontWeight: 900, fontSize: '14px', cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(233,69,96,0.4)',
            }}>
              {raceStarted ? '🔁 再レース' : '🏁 スタート！'}
            </button>
          ) : (
            <button onClick={stopRace} style={{
              padding: '8px 24px', borderRadius: '10px', border: 'none',
              background: '#555', color: 'white', fontWeight: 700, fontSize: '14px', cursor: 'pointer',
            }}>⏸ 停止</button>
          )}
        </div>
      </div>

      {/* Race area */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gap: '12px',
      }}>
        {currentRacers.map(racer => {
          const step = racer.steps[racer.currentStep];
          return step ? (
            <SortBar key={racer.name} step={step} color={racer.color} label={racer.label}
              finishOrder={racer.finishOrder} maxVal={arraySize} />
          ) : null;
        })}
      </div>

      {/* Legend */}
      <div style={{
        marginTop: '12px', display: 'flex', gap: '20px',
        justifyContent: 'center', flexWrap: 'wrap',
        fontSize: '12px', color: 'rgba(255,255,255,0.5)',
      }}>
        {[{ color: '#ffd700', label: '比較中' }, { color: '#ff6b6b', label: '交換中' }, { color: '#4caf50', label: '整列済み' }].map(item => (
          <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: 12, height: 12, borderRadius: '2px', background: item.color }} />
            {item.label}
          </div>
        ))}
      </div>

      {/* Result table */}
      {allDone && (
        <div style={{
          marginTop: '20px', background: 'rgba(255,255,255,0.05)',
          borderRadius: '12px', padding: '16px',
          animation: 'fadeIn 0.5s ease',
        }}>
          <h3 style={{ margin: '0 0 12px', fontSize: '16px', textAlign: 'center' }}>🏆 レース結果</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', minWidth: '400px' }}>
              <thead>
                <tr style={{ color: 'rgba(255,255,255,0.5)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <th style={{ padding: '6px', textAlign: 'left' }}>順位</th>
                  <th style={{ padding: '6px', textAlign: 'left' }}>アルゴリズム</th>
                  <th style={{ padding: '6px', textAlign: 'right' }}>ステップ数</th>
                  <th style={{ padding: '6px', textAlign: 'right' }}>比較回数</th>
                  <th style={{ padding: '6px', textAlign: 'right' }}>交換回数</th>
                </tr>
              </thead>
              <tbody>
                {[...racers].sort((a, b) => (a.finishOrder ?? 99) - (b.finishOrder ?? 99)).map(r => {
                  const cfg = ALGORITHM_CONFIG.find(c => c.name === r.name)!;
                  const lastStep = r.steps[r.steps.length - 1];
                  return (
                    <tr key={r.name} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '8px 6px', fontWeight: 700 }}>
                        {r.finishOrder === 1 ? '🏆 1位' : r.finishOrder === 2 ? '🥈 2位' : r.finishOrder === 3 ? '🥉 3位' : `${r.finishOrder}位`}
                      </td>
                      <td style={{ padding: '8px 6px', color: cfg.color, fontWeight: 600 }}>{cfg.label}ソート</td>
                      <td style={{ padding: '8px 6px', textAlign: 'right', color: 'rgba(255,255,255,0.8)' }}>{r.steps.length.toLocaleString()}</td>
                      <td style={{ padding: '8px 6px', textAlign: 'right', color: '#60d9fa' }}>{lastStep.comparisons.toLocaleString()}</td>
                      <td style={{ padding: '8px 6px', textAlign: 'right', color: '#ff6b6b' }}>{lastStep.swaps.toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        * { box-sizing: border-box; }
        button:hover:not(:disabled) { opacity: 0.85; }
      `}</style>
    </div>
  );
}
