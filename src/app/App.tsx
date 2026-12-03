import { useEffect } from 'react';
import { CoastMap } from '../features/coast';
import { TideGauge, TidePanel } from '../features/tide';
import { SurveyPanel } from '../features/survey';
import { StakePanel } from '../features/stake';
import { GearPanel } from '../features/gear';
import { ArchivePanel } from '../features/archive';
import { useExpedition } from './useExpedition';

export function App() {
  const { doc, height, waitBlock, apply } = useExpedition();

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;
      if (event.key === 'ArrowLeft') apply({ type: 'move', x: doc.player.x - 1, y: doc.player.y });
      if (event.key === 'ArrowRight') apply({ type: 'move', x: doc.player.x + 1, y: doc.player.y });
      if (event.key === 'ArrowUp') apply({ type: 'move', x: doc.player.x, y: doc.player.y - 1 });
      if (event.key === 'ArrowDown') apply({ type: 'move', x: doc.player.x, y: doc.player.y + 1 });
      if (event.key === ' ') {
        event.preventDefault();
        apply({ type: 'wait' });
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [apply, doc.player.x, doc.player.y]);

  return (
    <div className="shell">
      <header className="mast">
        <div>
          <p className="eyebrow">盐门修道院 · 潮间带探方</p>
          <h1>退潮才让路，涨潮要带走。</h1>
        </div>
        <TideGauge tick={doc.tick} />
      </header>
      <main className="workspace">
        <div className="stage">
          <CoastMap
            doc={doc}
            height={height}
            onPick={point => apply({ type: 'move', x: point.x, y: point.y })}
          />
          <ol className="log">
            {doc.log.slice(0, 6).map((line, index) => (
              <li key={`${index}-${line}`}>{line}</li>
            ))}
          </ol>
        </div>
        <aside className="dock">
          <TidePanel tick={doc.tick} onWait={() => apply({ type: 'wait' })} blocked={waitBlock} />
          <SurveyPanel
            doc={doc}
            height={height}
            onProbe={() => apply({ type: 'probe' })}
            onCut={() => apply({ type: 'cut' })}
            onFill={() => apply({ type: 'fill' })}
          />
          <StakePanel
            doc={doc}
            height={height}
            onDrive={() => apply({ type: 'stake' })}
            onRecover={() => apply({ type: 'recover' })}
          />
          <GearPanel
            doc={doc}
            onEquip={id => apply({ type: 'equip', id })}
            onTake={id => apply({ type: 'take', id })}
            onDrop={id => apply({ type: 'drop', id })}
            onStash={() => apply({ type: 'stash' })}
          />
          <ArchivePanel doc={doc} onReset={() => apply({ type: 'reset' })} />
        </aside>
      </main>
    </div>
  );
}
