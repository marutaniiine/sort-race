import type { SortStep } from './types';

interface Props {
  step: SortStep;
  color: string;
  label: string;
  finishOrder?: number;
  maxVal: number;
}

export default function SortBar({ step, color, label, finishOrder, maxVal }: Props) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
      padding: '12px',
      background: 'rgba(255,255,255,0.04)',
      borderRadius: '12px',
      border: `1px solid ${step.done ? color : 'rgba(255,255,255,0.1)'}`,
      transition: 'border-color 0.3s',
      minWidth: 0,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: color }} />
          <span style={{ color: 'white', fontWeight: 700, fontSize: '15px' }}>{label}</span>
          {finishOrder && (
            <span style={{
              background: finishOrder === 1 ? '#ffd700' : finishOrder === 2 ? '#c0c0c0' : finishOrder === 3 ? '#cd7f32' : '#555',
              color: finishOrder <= 3 ? '#000' : '#fff',
              borderRadius: '4px',
              padding: '1px 6px',
              fontSize: '12px',
              fontWeight: 700,
            }}>
              {finishOrder === 1 ? '🏆 1位' : finishOrder === 2 ? '🥈 2位' : finishOrder === 3 ? '🥉 3位' : `${finishOrder}位`}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: '12px', fontSize: '11px', color: 'rgba(255,255,255,0.6)' }}>
          <span>比較: <span style={{ color: '#60d9fa', fontWeight: 700 }}>{step.comparisons}</span></span>
          <span>交換: <span style={{ color: '#ff6b6b', fontWeight: 700 }}>{step.swaps}</span></span>
        </div>
      </div>

      {/* Bars */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: '1px',
        height: '80px',
        padding: '0 2px',
      }}>
        {step.array.map((val, i) => {
          const isComparing = step.comparing.includes(i);
          const isSwapping = step.swapping.includes(i);
          const isSorted = step.sorted.includes(i);
          const barColor = isSwapping ? '#ff6b6b' : isComparing ? '#ffd700' : isSorted ? '#4caf50' : color;
          const heightPct = (val / maxVal) * 100;
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: `${heightPct}%`,
                background: barColor,
                borderRadius: '2px 2px 0 0',
                transition: 'height 0.05s, background 0.1s',
                minWidth: '2px',
              }}
            />
          );
        })}
      </div>

      {/* Progress bar */}
      <div style={{ height: '3px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: step.done ? '100%' : '0%',
          background: color,
          transition: 'width 0.5s',
        }} />
      </div>
    </div>
  );
}
