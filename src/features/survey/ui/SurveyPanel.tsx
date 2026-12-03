import type { Expedition } from '../../../shared/types';
import { isWet } from '../../coast';
import { notesFor } from '../lib/layers';
import { relicHere } from '../model/dig';

interface Props {
  doc: Expedition;
  height: number;
  onProbe: () => void;
  onCut: () => void;
  onFill: () => void;
}

export function SurveyPanel({ doc, height, onProbe, onCut, onFill }: Props) {
  const at = doc.player;
  const wet = isWet(doc, at.x, at.y, height);
  const notes = notesFor(doc, at, height, wet);
  const relic = relicHere(doc, at.x, at.y);
  return (
    <section className="panel">
      <header>
        <h2>遗物勘探</h2>
        <p>探针读层，镐切开或回填。只能在退干的格子上动手，挖开会改下一拍的水路。</p>
      </header>
      <p className="coord">站位 {at.x},{at.y}</p>
      <ul className="notes">
        {notes.map(note => (
          <li key={note.title}>
            <b>{note.title}</b>
            {note.body}
          </li>
        ))}
      </ul>
      <p className="hint">{relic ? `格内可见：${relic.name}（${relic.weight} 担）` : '这一格没有露出的遗物。'}</p>
      <div className="row">
        <button type="button" onClick={onProbe}>细探</button>
        <button type="button" onClick={onCut}>开坝</button>
        <button type="button" onClick={onFill}>回填</button>
      </div>
    </section>
  );
}
