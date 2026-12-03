import { cycleLength } from '../lib/table';
import { hoursLeftToHigh, phaseName, tideHeight } from '../model/cycle';

interface Props {
  tick: number;
}

export function TideGauge({ tick }: Props) {
  const height = tideHeight(tick);
  const marks = [0, 1, 2, 3];
  return (
    <section className="tide-gauge" aria-label="潮汐水尺">
      <div className="tide-readout">
        <span className="tide-number">{height}</span>
        <span className="tide-unit">格</span>
      </div>
      <div className="tide-meta">
        <p className="tide-phase">{phaseName(tick)}</p>
        <p>距高潮停积 {hoursLeftToHigh(tick)} 个潮时 · 第 {tick + 1} 拍 · 周期 {cycleLength()}</p>
      </div>
      <ol className="tide-staff">
        {marks.map(mark => (
          <li key={mark} className={height >= mark ? 'wet' : ''}>
            <span>{mark}</span>
            <i style={{ height: `${(mark === height ? 1 : height > mark ? 1 : 0) * 100}%` }} />
          </li>
        ))}
      </ol>
    </section>
  );
}
