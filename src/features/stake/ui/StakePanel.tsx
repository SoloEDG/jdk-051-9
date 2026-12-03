import type { Expedition } from '../../../shared/types';
import { eastDamShoulder, isWet, transitDunes } from '../../coast';
import {
  duneVisible,
  onTransitLine,
  transitDriftNote,
  verifyStake,
} from '../model/staking';

interface Props {
  doc: Expedition;
  height: number;
  onDrive: () => void;
  onRecover: () => void;
}

export function StakePanel({ doc, height, onDrive, onRecover }: Props) {
  const { west, east } = transitDunes();
  const shoulder = eastDamShoulder();
  const westUp = duneVisible(doc, west, height);
  const eastUp = duneVisible(doc, east, height);
  const aligned = onTransitLine(doc.player, west, east, shoulder);
  const feetWet = isWet(doc, doc.player.x, doc.player.y, height);
  const driveBlocked = !westUp || !eastUp || !aligned || feetWet;

  const stake = doc.stake;
  const consistency = stake ? verifyStake(doc) : null;

  return (
    <section className="panel">
      <header>
        <h2>木桩定位</h2>
        <p>西沙丘、东沙丘叠成一线对准东坝打桩；档案冻结打桩那拍的两座沙丘、潮高与坝肩格子。</p>
      </header>
      <ul className="notes">
        <li>
          <b>西沙丘 {west.x},{west.y}</b>
          {westUp ? `潮高 ${height} 仍露出` : '已没在水下'}
        </li>
        <li>
          <b>东沙丘 {east.x},{east.y}</b>
          {eastUp ? `潮高 ${height} 仍露出` : '已没在水下'}
        </li>
        <li>
          <b>站位 {doc.player.x},{doc.player.y}</b>
          {aligned ? '在叠标线上' : '不在叠标线上'}{feetWet ? ' · 脚下上水' : ''}
        </li>
      </ul>
      <p className="hint">{transitDriftNote(doc, height)}</p>
      <div className="row">
        <button type="button" onClick={onDrive} disabled={driveBlocked}>打下木桩</button>
        <button type="button" onClick={onRecover} disabled={!stake}>凭木桩找回坝肩</button>
      </div>
      {stake ? (
        <div className="stake-record">
          <h3>木桩档案</h3>
          <ul className="notes">
            <li><b>木桩落点</b>{stake.at.x},{stake.at.y}</li>
            <li><b>指向坝肩</b>{stake.shoulder.x},{stake.shoulder.y}</li>
            <li><b>打桩潮时</b>第 {stake.tick + 1} 拍 · 潮高 {stake.tideHeight} 格</li>
            <li><b>西沙丘</b>{stake.westDune.x},{stake.westDune.y} · <b>东沙丘</b>{stake.eastDune.x},{stake.eastDune.y}</li>
          </ul>
          {consistency && (
            <p className={consistency.ok ? 'hint ok' : 'hint bad'}>
              {consistency.ok
                ? '档案核对一致：坝肩对得上打桩那拍的两座沙丘与潮高。'
                : `档案对不上：${consistency.problems.join('；')}`}
            </p>
          )}
        </div>
      ) : (
        <p className="hint">还没有木桩。退潮、两座沙丘都露出时，走到叠标线上再打。</p>
      )}
    </section>
  );
}
