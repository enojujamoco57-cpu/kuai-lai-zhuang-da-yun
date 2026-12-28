import { Pause } from 'lucide-react';
import TopStatusBar from './TopStatusBar';
import NarrativeLog from './NarrativeLog';
import ChoicePanel from './ChoicePanel';
import BottomDrawer from './BottomDrawer';
import Stage from './Stage';
import QuickBar from './QuickBar';
import RunSummaryCard from './RunSummaryCard';
import CompanionUnlockModal from './CompanionUnlockModal';
import { useGameStore } from '../store/useGameStore';

/**
 * 局内主布局（竖屏分屏）：
 * 顶部状态栏 / 上半屏像素舞台(~42%) / 快捷条 / 文字日志(弹性) / 选项区(按阶段定高) / 抽屉栏
 * 阵亡或通关时叠加「撞大运战报卡片」；切后台 / 手动暂停时叠加暂停提示。
 */
export default function GameScreen() {
  const ended = useGameStore((s) => s.run?.phase === 'dead' || s.run?.phase === 'victory');
  const autoPaused = useGameStore((s) => s.autoPaused);
  const manualPaused = useGameStore((s) => s.manualPaused);
  const inCombat = useGameStore((s) => !!s.combat);
  const togglePause = useGameStore((s) => s.togglePause);
  const paused = inCombat && (autoPaused || manualPaused);

  return (
    <div className="flex h-full flex-col">
      <TopStatusBar />
      <Stage />
      <QuickBar />
      <NarrativeLog />
      <ChoicePanel />
      <BottomDrawer />
      {paused && (
        <div className="absolute inset-x-0 top-[52px] bottom-0 z-20 flex items-center justify-center bg-abyss-950/60" onClick={togglePause}>
          <div className="px-border flex flex-col items-center gap-1 bg-abyss-800 px-4 py-3 text-center">
            <Pause size={28} className="text-neon-yellow" />
            <div className="text-sm font-black text-neon-yellow">⏸ {autoPaused ? '已切后台，战斗自动暂停' : '已暂停'}</div>
            <div className="text-[11px] text-[#b8c0d8]">回到前台 / 点击任意处继续</div>
          </div>
        </div>
      )}
      {ended && <RunSummaryCard />}
      <CompanionUnlockModal />
    </div>
  );
}
