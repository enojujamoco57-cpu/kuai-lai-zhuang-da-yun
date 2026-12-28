import { Sparkles } from 'lucide-react';
import { getCompanion } from '../data/companions';
import { useGameStore } from '../store/useGameStore';
import { playSfx } from '../platform/audio';
import SpriteView from '../render/SpriteView';
import { useEffect } from 'react';

/** 首次通关任意位面后触发的专属剧情：从大运重卡车底收编常驻跟班「眼神清澈的赛博大黄」 */
export default function CompanionUnlockModal() {
  const show = useGameStore((s) => s.showStarterCompanionStory);
  const dismiss = useGameStore((s) => s.dismissStarterCompanionStory);
  const dog = getCompanion('cyber_dog');

  useEffect(() => {
    if (show) playSfx('companion');
  }, [show]);

  if (!show || !dog) return null;

  const accept = () => {
    playSfx('loot');
    dismiss();
  };

  return (
    <div className="absolute inset-0 z-[75] flex items-center justify-center bg-abyss-950/92 p-3">
      <div className="px-corners px-border animate-pop flex max-h-full w-full flex-col overflow-hidden bg-abyss-900">
        <div className="flex items-center justify-between border-b-[3px] border-[#0d0d14] bg-abyss-800 px-3 py-2">
          <span className="px-text flex items-center gap-1.5 text-[12px] font-black tracking-wide text-neon-yellow">
            <Sparkles size={14} /> 首次通关专属奇遇
          </span>
          <span className="bg-neon-pink px-1.5 py-0.5 text-[10px] font-black text-[#0d0d14]">永久解锁跟班</span>
        </div>

        <div className="px-scroll min-h-0 flex-1 overflow-y-auto px-4 py-3">
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="relative flex items-end justify-center gap-2 pt-1">
              <div className="absolute inset-0 rounded-full bg-neon-yellow/20 blur-2xl" />
              <SpriteView id="truck" size={140} className="relative opacity-90" />
              <SpriteView id="cp_dog" size={76} className="relative animate-pop" />
            </div>
            <div className="px-title text-lg font-black text-neon-pink">「车底钻出来一只清澈的狗子！」</div>
          </div>

          <div className="mt-3 space-y-2 border-2 border-[#0d0d14] bg-abyss-800 p-3 text-[12px] leading-relaxed text-[#e8eaf2]">
            <p>
              你刚把位面 Boss 按在地上摩擦完，准备拍拍屁股领战报，停在路边待命的<b className="text-neon-yellow">「大运重卡」</b>车底突然传来一阵窸窸窣窣的声音……
            </p>
            <p>
              一只<b className="text-neon-cyan">眼神极其清澈（里边甚至看不到一丝智慧）的大黄狗</b>叼着半根烤肠钻了出来，歪着脑袋盯了你三秒：
            </p>
            <p className="border-l-[3px] border-neon-pink bg-abyss-950/80 px-2.5 py-1.5 italic text-neon-yellow">
              「汪！老铁，你居然把 Boss 都干碎了！以后垃圾桶归你管，烤肠分我一半，带我一起撞大运呗？」
            </p>
          </div>

          <div className="mt-2.5 flex items-center gap-2.5 border-2 border-neon-pink bg-abyss-950 p-2.5">
            <SpriteView id={dog.spriteId} size={48} className="shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-black text-neon-pink">{dog.name}</div>
              <div className="text-[10px] text-[#8a90a8]">常驻初始跟班 · 今后每局开局自动同行</div>
              <div className="mt-1 text-[11px] leading-snug text-[#c8cde0]">{dog.desc}</div>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-1.5 border-t-[3px] border-[#0d0d14] p-3">
          <button onClick={accept} className="px-btn px-corners h-11 bg-neon-pink text-[13px] font-black text-[#0d0d14]">
            🌭 行吧，跟我混！（收编赛博大黄）
          </button>
          <button onClick={accept} className="px-btn h-10 bg-abyss-600 text-[12px] font-bold text-neon-cyan">
            🐶 谁能拒绝一只眼神清澈的狗子呢
          </button>
        </div>
      </div>
    </div>
  );
}
