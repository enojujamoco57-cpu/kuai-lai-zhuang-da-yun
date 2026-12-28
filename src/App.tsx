import { useGameStore } from './store/useGameStore';
import TitleScreen from './components/TitleScreen';
import GameScreen from './components/GameScreen';
import TruckIntroCanvas from './render/TruckIntroCanvas';
import MetaUpgradeModal from './components/MetaUpgradeModal';

/**
 * 9:16 竖屏外壳：桌面端居中锁定 430px 宽手机视口（外围深色），
 * 移动端全屏。内部按 screen 切换 标题 / 大运重卡开场 / 局内（结算战报以浮层形式叠加在局内）。
 */
export default function App() {
  const screen = useGameStore((s) => s.screen);
  const intro = useGameStore((s) => s.intro);
  const finishIntro = useGameStore((s) => s.finishIntro);
  const metaTab = useGameStore((s) => s.metaTab);

  return (
    <div className="flex h-dvh w-full justify-center overflow-hidden bg-abyss-950 bg-grid">
      <div className="scanlines relative flex h-full w-full max-w-[430px] flex-col overflow-hidden border-x-4 border-[#0d0d14] bg-abyss-900 text-[#e8eaf2] shadow-[0_0_0_2px_#2a3555,0_0_60px_rgba(34,211,238,0.08)]">
        {screen === 'title' && <TitleScreen />}
        {screen === 'intro' && intro && (
          <TruckIntroCanvas worldId={intro.worldId} mode={intro.mode} introKey={intro.key} onFinish={finishIntro} />
        )}
        {screen === 'run' && <GameScreen />}
        {metaTab !== null && <MetaUpgradeModal />}
      </div>
    </div>
  );
}
