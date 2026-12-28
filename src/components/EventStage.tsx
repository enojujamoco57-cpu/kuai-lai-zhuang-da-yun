import { useGameStore } from '../store/useGameStore';
import SpriteView from '../render/SpriteView';

/** 事件插画舞台：大号像素精灵 + 标题（事件正文与选项在下半屏） */
export default function EventStage() {
  const evt = useGameStore((s) => s.run?.currentEvent ?? null);
  if (!evt) return null;
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-abyss-950 bg-grid">
      <div className="relative">
        <div className="absolute inset-0 animate-pulse rounded-full bg-neon-purple/20 blur-2xl" />
        <SpriteView id={evt.spriteId} size={160} className="relative animate-pop" />
      </div>
      <div className="px-border bg-abyss-800 px-3 py-1 text-sm font-bold text-neon-purple">❓ {evt.title}</div>
    </div>
  );
}
