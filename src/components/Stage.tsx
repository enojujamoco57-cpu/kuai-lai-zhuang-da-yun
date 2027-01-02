import MapCanvas from '../render/MapCanvas';
import BattleCanvas from '../render/BattleCanvas';
import EventStage from './EventStage';
import { useGameStore } from '../store/useGameStore';
import { TOTAL_FLOORS } from '../engine/types';

const STAIRS_LABEL: Record<string, string> = {
  world_corp: '电梯口',
  world_xiuxian: '传送阵',
  world_isekai: '传送门',
  world_campus: '楼梯口',
  world_sanguo: '渡江渡口',
  world_cthulhu: '午夜电梯',
  world_palace: '宫门轿辇',
  world_apocalypse: '避难所闸门',
  world_cyber: '超高速磁浮梯',
  world_fairy: '魔法传送树洞',
};

/** 上半屏像素舞台：按阶段切换 迷雾地图 / 像素战斗 / 事件插画；终结演出期间点击可跳过 */
export default function Stage() {
  const phase = useGameStore((s) => s.run?.phase ?? 'explore');
  const worldId = useGameStore((s) => s.run?.worldId ?? 'world_corp');
  const floor = useGameStore((s) => s.run?.floor ?? 1);
  const inCombat = phase === 'combat' || phase === 'midChoice';
  const inEvent = phase === 'event';
  const skipOutro = useGameStore((s) => s.skipOutro);
  const portalName = floor >= TOTAL_FLOORS ? 'Boss 门前' : (STAIRS_LABEL[worldId] ?? '传送口');

  return (
    <div className="relative min-h-0 flex-[42] overflow-hidden border-b-[3px] border-[#0d0d14] bg-abyss-950" onClick={skipOutro}>
      {inCombat ? <BattleCanvas /> : inEvent ? <EventStage /> : <MapCanvas />}
      {phase === 'stairs' && (
        <div className="pointer-events-none absolute left-2 top-8 px-border bg-abyss-900/90 px-2 py-1 text-[11px] text-neon-yellow">
          ▼ {portalName} · 请在下方选择
        </div>
      )}
    </div>
  );
}
