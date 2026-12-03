import type { Expedition } from '../../../shared/types';
import { atCamp, carriedWeight, onGroundRelic, onGroundTool, packCount, packedRelics, packedTools, weightCap } from '../lib/pack';

interface Props {
  doc: Expedition;
  onEquip: (id: string) => void;
  onTake: (id: string) => void;
  onDrop: (id: string) => void;
  onStash: () => void;
}

export function GearPanel({ doc, onEquip, onTake, onDrop, onStash }: Props) {
  const ground = [...onGroundRelic(doc), ...onGroundTool(doc)];
  const packed = [...packedRelics(doc), ...packedTools(doc)];
  return (
    <section className="panel">
      <header>
        <h2>工具与背囊</h2>
        <p>
          {packCount(doc)}/{doc.packLimit} 格 · {carriedWeight(doc)}/{weightCap(doc)} 担
          {atCamp(doc) ? ' · 营地可卸货' : ''}
        </p>
      </header>
      <h3>背上</h3>
      <ul className="kit">
        {packed.map(item => (
          <li key={item.id} className={doc.equipped === item.id ? 'on' : ''}>
            <span>
              {item.name}
              {'durability' in item ? ` · 刃口 ${item.durability}` : ` · ${item.weight} 担`}
            </span>
            <button type="button" onClick={() => onEquip(item.id)}>装备</button>
            <button type="button" onClick={() => onDrop(item.id)}>放下</button>
          </li>
        ))}
      </ul>
      <h3>脚下</h3>
      <ul className="kit">
        {ground.length === 0 ? <li>空</li> : ground.map(item => (
          <li key={item.id}>
            <span>{item.name}</span>
            <button type="button" onClick={() => onTake(item.id)}>装入</button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={onStash} disabled={!atCamp(doc)}>卸到营地</button>
    </section>
  );
}
