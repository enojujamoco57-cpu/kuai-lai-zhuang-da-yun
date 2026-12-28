import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { useGameStore, devPumpCombat } from './store/useGameStore';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// 开发/自动化测试钩子：仅在 DEV 模式暴露，便于脚本驱动一局游戏
if (import.meta.env.DEV) {
  (window as unknown as { __store: typeof useGameStore; __devPump: typeof devPumpCombat }).__store = useGameStore;
  (window as unknown as { __devPump: typeof devPumpCombat }).__devPump = devPumpCombat;
}
