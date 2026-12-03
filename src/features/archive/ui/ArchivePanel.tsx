import type { Expedition } from '../../../shared/types';
import { verifyStake } from '../../stake';
import { campNames, lostNames } from '../model/records';
import { summary } from '../lib/storage';

interface Props {
  doc: Expedition;
  onReset: () => void;
}

export function ArchivePanel({ doc, onReset }: Props) {
  const camp = campNames(doc);
  const lost = lostNames(doc);
  const stake = doc.stake;
  const consistency = stake ? verifyStake(doc) : null;
  return (
    <section className="panel">
      <header>
        <h2>遗迹档案</h2>
        <p>{summary(doc)}</p>
      </header>
      <h3>木桩指向的坝肩</h3>
      {stake && consistency ? (
        <>
          <ul className="notes">
            <li><b>坝肩格子</b>{stake.shoulder.x},{stake.shoulder.y}</li>
            <li><b>木桩落点</b>{stake.at.x},{stake.at.y}</li>
            <li>
              <b>打桩叠标</b>西沙丘 {stake.westDune.x},{stake.westDune.y} · 东沙丘 {stake.eastDune.x},{stake.eastDune.y}
            </li>
            <li><b>打桩潮高</b>第 {stake.tick + 1} 拍 · {stake.tideHeight} 格</li>
          </ul>
          <p className={consistency.ok ? 'hint ok' : 'hint bad'}>
            {consistency.ok
              ? '核对一致：坝肩对得上打桩那拍的两座沙丘与潮高。'
              : `核对不符：${consistency.problems.join('；')}`}
          </p>
        </>
      ) : (
        <p className="hint">尚未打桩，档案里没有坝肩定位记录。</p>
      )}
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
