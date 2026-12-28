import { useEffect, useRef } from 'react';
import type { LogEntry, LogKind } from '../engine/types';
import { useGameStore } from '../store/useGameStore';

const KIND_STYLE: Record<LogKind, { prefix: string; color: string }> = {
  normal: { prefix: '›', color: 'text-[#c8cde0]' },
  system: { prefix: '»', color: 'text-neon-cyan' },
  combat: { prefix: '⚔', color: 'text-neon-red' },
  loot: { prefix: '🎁', color: 'text-neon-yellow' },
  event: { prefix: '❓', color: 'text-neon-purple' },
  synergy: { prefix: '🔗', color: 'text-neon-green' },
  danger: { prefix: '‼', color: 'text-neon-red' },
  good: { prefix: '✦', color: 'text-neon-green' },
  meme: { prefix: '💀', color: 'text-neon-pink' },
};

interface Token {
  text: string;
  cls?: string;
}

/** 关键字高亮：「梗」黄、+N 绿、-N 红、数字橙 */
function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  const re = /(「[^」]{1,48}」)|([+-]\d+)|(\d+)/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > last) tokens.push({ text: text.slice(last, i) });
    if (m[1]) tokens.push({ text: m[1], cls: 'text-neon-yellow font-bold' });
    else if (m[2]) tokens.push({ text: m[2], cls: m[2].startsWith('+') ? 'text-neon-green font-bold' : 'text-neon-red font-bold' });
    else tokens.push({ text: m[3], cls: 'text-neon-orange' });
    last = i + m[0].length;
  }
  if (last < text.length) tokens.push({ text: text.slice(last) });
  return tokens;
}

function LogLine({ entry }: { entry: LogEntry }) {
  const style = KIND_STYLE[entry.kind];
  return (
    <div className={`flex gap-1.5 leading-snug ${style.color}`}>
      <span className="w-4 shrink-0 text-center opacity-80">{style.prefix}</span>
      <span className="min-w-0 flex-1 break-words text-[13px]">
        {tokenize(entry.text).map((t, i) =>
          t.cls ? (
            <span key={i} className={t.cls}>
              {t.text}
            </span>
          ) : (
            <span key={i}>{t.text}</span>
          ),
        )}
      </span>
    </div>
  );
}

/** 下半屏：滚动文字日志流（自动滚动到底部） */
export default function NarrativeLog() {
  const log = useGameStore((s) => s.run?.log);
  const boxRef = useRef<HTMLDivElement>(null);
  const lastId = log && log.length > 0 ? log[log.length - 1].id : 0;

  useEffect(() => {
    const el = boxRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lastId]);

  return (
    <div
      ref={boxRef}
      className="px-scroll relative min-h-[72px] flex-1 overflow-y-auto border-b-[3px] border-[#0d0d14] bg-abyss-900 px-2 py-1.5"
    >
      {log?.map((e) => (
        <LogLine key={e.id} entry={e} />
      ))}
      {(!log || log.length === 0) && <div className="text-[13px] text-[#6b7590]">日志将在这里滚动……</div>}
    </div>
  );
}
