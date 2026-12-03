import { upcoming } from '../lib/table';
import { tideHeight } from '../model/cycle';

interface Props {
  tick: number;
  onWait: () => void;
  blocked: string;
}

export function TidePanel({ tick, onWait, blocked }: Props) {
  const rows = upcoming(tick);
  return (
    <section className="panel">
      <header>
        <h2>潮汐周期</h2>
        <p>表定潮高，不含风暴增水。海水只从外海沿通道与低地推进。</p>
      </header>
      <ol className="tide-rows">
        {rows.map(row => (
          <li key={row.offset} className={row.offset === 0 ? 'now' : ''}>
            <b>{row.offset === 0 ? '此刻' : `+${row.offset}`}</b>
            <span className="bar"><i style={{ width: `${(row.height / 3) * 100}%` }} /></span>
            <em>{row.height}</em>
            <small>{row.label}</small>
          </li>
        ))}
      </ol>
      <p className="hint">下一拍潮高 {tideHeight(tick + 1)} 格。{blocked || '站在即将上水的格子上不能空等。'}</p>
      <button type="button" onClick={onWait} disabled={Boolean(blocked)}>
        等待一个潮时
      </button>
    </section>
  );
}
