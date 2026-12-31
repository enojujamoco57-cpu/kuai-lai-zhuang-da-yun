// =============================================================================
// 一键构建抖音小游戏工程包（输出至 dist-douyin/）
// -----------------------------------------------------------------------------
// 使用 Vite 内置的 esbuild，把 src/douyin/main.ts 打包为单文件 game.js，
// 并生成标准的 game.json 与 project.config.json，可直接导入「抖音开发者工具」。
// =============================================================================

import { mkdirSync, writeFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { build } from 'esbuild';

const root = resolve(process.cwd());
const outDir = resolve(root, 'dist-douyin');
mkdirSync(outDir, { recursive: true });

await build({
  entryPoints: [resolve(root, 'src/douyin/main.ts')],
  bundle: true,
  format: 'iife',
  target: ['es2019'],
  minify: true,
  sourcemap: false,
  outfile: resolve(outDir, 'game.js'),
  define: {
    'process.env.NODE_ENV': '"production"',
  },
});

const gameJson = {
  deviceOrientation: 'portrait',
  showStatusBar: false,
  networkTimeout: {
    request: 10000,
    connectSocket: 10000,
    uploadFile: 10000,
    downloadFile: 10000,
  },
};

const projectConfigJson = {
  setting: {
    urlCheck: true,
    es6: false,
    postcss: false,
    minified: true,
    newFeature: true,
  },
  appid: 'tt4e293894d067231902',
  projectname: 'kuai-lai-zhuang-da-yun',
  condition: {
    miniprogram: {
      current: -1,
      list: [],
    },
  },
};

writeFileSync(resolve(outDir, 'game.json'), JSON.stringify(gameJson, null, 2) + '\n', 'utf8');
writeFileSync(resolve(outDir, 'project.config.json'), JSON.stringify(projectConfigJson, null, 2) + '\n', 'utf8');

const sizeKb = (statSync(resolve(outDir, 'game.js')).size / 1024).toFixed(1);
console.log('================================================================');
console.log(`✅ 抖音小游戏包构建成功：${outDir}`);
console.log(`   - game.js             ${sizeKb} kB（主包上限 4096 kB，体积极轻！）`);
console.log('   - game.json           已生成（竖屏 portrait）');
console.log('   - project.config.json 已生成（打开抖音开发者工具后填入你的 AppID）');
console.log('================================================================');
