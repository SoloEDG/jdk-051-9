import type { Expedition } from '../../../shared/types';
import { campNames, lostNames } from '../model/records';
import { summary } from '../lib/storage';

interface Props {
  doc: Expedition;
  onReset: () => void;
}

export function ArchivePanel({ doc, onReset }: Props) {
  const camp = campNames(doc);
  const lost = lostNames(doc);
  return (
    <section className="panel">
      <header>
        <h2>遗迹档案</h2>
        <p>{summary(doc)}</p>
      </header>
      <h3>出土线索</h3>
      <ul className="notes">
        {doc.finds.length === 0 ? <li>还没有改图的线索。</li> : doc.finds.map(find => (
          <li key={find.id}>
            <b>{find.name}</b>
            潮时 {find.tick + 1} · {find.at.x},{find.at.y} · {find.clue}
          </li>
        ))}
      </ul>
      <p className="hint">营地：{camp.join('、') || '空'}。流失：{lost.join('、') || '无'}。</p>
      <button type="button" className="ghost" onClick={onReset}>重开探险</button>
    </section>
  );
}
