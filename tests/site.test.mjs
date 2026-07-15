// ──────────────────────────────────────────────
// 站点回归测试：零依赖，node 内置 test runner
// 运行：node --test tests/
// 覆盖：JS 语法 / data.json 结构与资产引用 / i18n 中英对齐 /
//       HTML 本地资源引用 / HTTP 冒烟（页面、数据、SEO 文件、404）
// ──────────────────────────────────────────────
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');

// ── 1. 所有 JS 文件语法合法 ──
test('js/*.js 语法检查（node --check）', () => {
  for (const f of readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js'))) {
    execFileSync(process.execPath, ['--check', path.join(ROOT, 'js', f)]);
  }
});

// ── 2. data.json 结构与资产引用 ──
test('data.json 可解析且顶层结构完整', () => {
  const data = JSON.parse(read('content/data.json'));
  assert.ok(Array.isArray(data.thoughts), 'thoughts 必须是数组');
  assert.ok(Array.isArray(data.images), 'images 必须是数组');
  assert.ok(Array.isArray(data.writing), 'writing 必须是数组');
});

test('data.json 条目字段合法', () => {
  const data = JSON.parse(read('content/data.json'));
  for (const t of data.thoughts) {
    assert.equal(typeof t.ts, 'number', `thought 缺 ts: ${JSON.stringify(t).slice(0, 60)}`);
    assert.ok(t.text_zh || t.text || t.html_zh || t.html, `thought ${t.ts} 无内容`);
  }
  for (const im of data.images) {
    assert.equal(typeof im.ts, 'number', `image 缺 ts`);
    if (im.type === 'gallery') assert.ok(Array.isArray(im.images) && im.images.length, `gallery ${im.ts} 无图`);
    else assert.ok(im.url, `image ${im.ts} 缺 url`);
  }
  for (const w of data.writing) {
    assert.equal(typeof w.ts, 'number', `writing 缺 ts`);
    assert.ok(w.title_zh || w.title, `writing ${w.ts} 缺标题`);
    assert.match(w.url || '', /^https?:\/\//, `writing ${w.ts} url 不合法`);
  }
});

test('data.json 引用的本地图片文件都存在', () => {
  const data = JSON.parse(read('content/data.json'));
  const urls = [];
  for (const t of data.thoughts) (t.images || []).forEach(im => urls.push(im.url));
  for (const im of data.images) {
    if (im.url) urls.push(im.url);
    (im.images || []).forEach(x => urls.push(x.url));
  }
  for (const u of urls.filter(u => u && !/^https?:\/\//.test(u))) {
    assert.ok(existsSync(path.join(ROOT, u)), `引用的文件不存在: ${u}`);
  }
});

// ── 3. i18n 中英 key 对齐 ──
test('i18n.js 中英文案 key 完全对齐', async () => {
  const vm = await import('node:vm');
  const sandbox = {
    window: { matchMedia: () => ({ matches: false, addEventListener() {} }) },
    document: {
      readyState: 'loading',
      addEventListener() {},
      querySelectorAll: () => [],
      getElementById: () => null,
      documentElement: { setAttribute() {} },
    },
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(read('js/i18n.js'), sandbox);
  const { zh, en } = sandbox.window.I18N;
  assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort(), 'zh/en key 不一致');
});

// ── 4. HTML 引用的本地资源都存在 ──
test('index.html / admin.html 引用的本地资源都存在', () => {
  for (const page of ['index.html', 'admin.html']) {
    const html = read(page);
    const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
      .map(m => m[1])
      .filter(u => !/^(https?:|data:|mailto:|#)/.test(u));
    for (const u of refs) {
      assert.ok(existsSync(path.join(ROOT, u)), `${page} 引用的文件不存在: ${u}`);
    }
  }
});

// ── 5. 三处 repo 名一致性（CLAUDE.md 硬约束的可测部分） ──
test('admin.js 的 REPO_NAME 与仓库目录约定一致', () => {
  const admin = read('js/admin.js');
  const m = admin.match(/const REPO_NAME = '([^']+)'/);
  assert.ok(m, '找不到 REPO_NAME 常量');
  assert.equal(m[1], 'personal-os');
});

// ── 6. HTTP 冒烟：起本地静态服务，验证关键路径 ──
const PORT = 5199;
let server;

before(async () => {
  server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], {
    cwd: ROOT, stdio: 'ignore',
  });
  // 等服务就绪
  for (let i = 0; i < 50; i++) {
    try {
      await fetch(`http://127.0.0.1:${PORT}/robots.txt`);
      return;
    } catch { await new Promise(r => setTimeout(r, 100)); }
  }
  throw new Error('本地服务器启动失败');
});

after(() => { server?.kill(); });

test('HTTP 冒烟：关键路径全部 200，未知路径 404', async () => {
  const okPaths = ['/', '/admin.html', '/content/data.json', '/styles.css',
    '/styles-admin.css', '/robots.txt', '/sitemap.xml',
    '/js/app.js', '/js/i18n.js', '/js/themes.js', '/js/chaos.js', '/js/shaders.js', '/js/admin.js'];
  for (const p of okPaths) {
    const res = await fetch(`http://127.0.0.1:${PORT}${p}`);
    assert.equal(res.status, 200, `${p} 返回 ${res.status}`);
  }
  const notFound = await fetch(`http://127.0.0.1:${PORT}/no-such-page`);
  assert.equal(notFound.status, 404);
});

test('HTTP 冒烟：data.json 经 HTTP 获取后可解析', async () => {
  const res = await fetch(`http://127.0.0.1:${PORT}/content/data.json`);
  const json = await res.json();
  assert.ok(Array.isArray(json.thoughts));
});

// ── 7. SEO 文件一致性 ──
test('robots.txt 指向的 sitemap 存在且 admin 被禁抓', () => {
  const robots = read('robots.txt');
  assert.match(robots, /Disallow: \/admin\.html/);
  assert.match(robots, /Sitemap: https:\/\/tianruian\.com\/sitemap\.xml/);
  assert.ok(existsSync(path.join(ROOT, 'sitemap.xml')));
});

test('index.html 的 JSON-LD 可解析', () => {
  const html = read('index.html');
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(m, '缺 JSON-LD');
  const ld = JSON.parse(m[1]);
  assert.equal(ld['@type'], 'Person');
});

// ── 8. CDN 版本 6 处同步一致（CLAUDE.md 硬约束） ──
test('esm.sh React 版本在 index.html 与 shaders.js 中一致', () => {
  const html = read('index.html');
  const shaders = read('js/shaders.js');
  // 负向后行排除 @paper-design/shaders-react@x.y.z 的误匹配
  const vers = new Set(
    [...(html + shaders).matchAll(/(?<![\w-])react(?:-dom)?@([\d.]+)/g)].map(m => m[1])
  );
  assert.equal(vers.size, 1, `发现多个 React 版本: ${[...vers].join(', ')}`);
});
