// ──────────────────────────────────────────────
// HalftoneDots shader 覆盖图片
// 出视口自动卸载 WebGL RAF，节省 GPU
// CDN_VERSION: 18.3.1 — 改版本要同步改此文件下方 3 处 import 和 index.html line 20-22（3 处 modulepreload），共 6 处
// ──────────────────────────────────────────────

// 动态 import + 兜底：esm.sh 不可达时静态 import 会让整个模块死掉，
// data-shader-init 永远不会设置 → CSS 点阵占位永久盖住所有图片。
// 失败时给 <html> 挂 shader-failed，CSS 里让占位让位直接显示原图。
let React, createRoot, HalftoneDots;
try {
  const [reactMod, domMod, shaderMod] = await Promise.all([
    import('https://esm.sh/react@18.3.1'),
    import('https://esm.sh/react-dom@18.3.1/client'),
    import('https://esm.sh/@paper-design/shaders-react@0.0.72?deps=react@18.3.1,react-dom@18.3.1'),
  ]);
  React = reactMod.default;
  createRoot = domMod.createRoot;
  HalftoneDots = shaderMod.HalftoneDots;
} catch (e) {
  console.warn('Shader CDN 加载失败，回退显示原图:', e);
  document.documentElement.classList.add('shader-failed');
  // app.js 的 initGallery 会调用 window._initShader，给个 no-op 防报错
  window._initShader = () => {};
}

if (HalftoneDots) {

const shaderProps = {
  contrast: 0.4, originalColors: false, inverted: false,
  grid: 'hex', radius: 1, size: 0.2, scale: 1,
  grainSize: 0.5, type: 'gooey', fit: 'cover',
  grainMixer: 0.2, grainOverlay: 0.2,
  colorFront: '#2B2B2B', colorBack: '#00000000',
  style: { width: '100%', height: '100%', backgroundColor: '#F2F1E8' },
};

const shaderRegistry = new Map();

async function initShader(wrap) {
  // data-shader-init 同时是 CSS 占位让位的开关，要等 shader 真渲染完才能设
  // 防重复 init 用内部 flag，避免 MutationObserver / 初始扫描重复进
  if (wrap.dataset.shaderInit || wrap._shaderStarted) return;
  const slide = wrap.closest('.gallery-slide');
  if (slide && !slide.classList.contains('active')) return;
  wrap._shaderStarted = true;
  const img     = wrap.querySelector('img');
  const overlay = wrap.querySelector('.shader-overlay');
  if (!img || !overlay) return;

  const loaded = await new Promise(r => {
    if (img.complete && img.naturalWidth > 0) return r(true);
    if (img.complete) return r(false); // complete 但无尺寸 = 加载已失败
    img.addEventListener('load',  () => r(true),  { once: true });
    img.addEventListener('error', () => r(false), { once: true });
  });
  if (!loaded) {
    // 图片加载失败：不渲染 shader，占位让位，避免点阵永久盖住坏图区域
    wrap.dataset.shaderInit = '1';
    return;
  }

  try {
    const props = { ...shaderProps, image: img.src };
    const root  = createRoot(overlay);
    root.render(React.createElement(HalftoneDots, props));
    shaderRegistry.set(wrap, { root, props });
    visibilityObserver.observe(wrap);
    // 等 React mount + WebGL 编译 + 首帧 paint，再让 CSS 占位让位
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    wrap.dataset.shaderInit = '1';
  } catch (e) {
    console.warn('Shader failed:', e);
    overlay.remove();
    wrap.dataset.shaderInit = '1';  // 失败也让占位让位，避免永久占位
  }
}

window._initShader = initShader;

const videoShaderProps = {
  ...shaderProps,
  style: { width: '100%', height: '100%', backgroundColor: 'transparent' },
};

function initVideoShader(wrap) {
  const overlay = wrap.querySelector('.shader-overlay');
  if (!overlay) return;
  try {
    const root = createRoot(overlay);
    root.render(React.createElement(HalftoneDots, videoShaderProps));
    shaderRegistry.set(wrap, { root, props: videoShaderProps });
    visibilityObserver.observe(wrap);
  } catch (e) {
    console.warn('Video shader failed:', e);
  }
}

// wrap 从 DOM 移除后（切语言重渲染等）卸载 React root，释放 WebGL context。
// 不清理会累积 context，浏览器上限（约 16 个）一到就强杀最老的 → 在显示的 shader 黑掉
function cleanupShader(wrap) {
  const data = shaderRegistry.get(wrap);
  if (!data) return;
  shaderRegistry.delete(wrap);
  visibilityObserver.unobserve(wrap);
  // unmount 前先抓 canvas 引用（unmount 后 React 会把它移出 DOM 就找不到了）
  const canvases = Array.from(wrap.querySelectorAll('canvas'));
  // 异步 unmount，避开可能正在进行的 React 渲染周期
  setTimeout(() => {
    try { data.root.unmount(); } catch (_) {}
    // 主动释放 WebGL context，不等 GC——快速重渲染时 context 上限（约 16）很容易先到
    canvases.forEach(c => {
      try {
        const gl = c.getContext('webgl2') || c.getContext('webgl');
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
      } catch (_) {}
    });
  }, 0);
}

const visibilityObserver = new IntersectionObserver(entries => {
  entries.forEach(({ target, isIntersecting }) => {
    const data = shaderRegistry.get(target);
    if (!data) return;
    data.root.render(isIntersecting
      ? React.createElement(HalftoneDots, data.props)
      : null
    );
  });
}, { rootMargin: '150px' });

const observer = new MutationObserver(mutations => {
  for (const m of mutations) {
    for (const node of m.addedNodes) {
      if (node.nodeType === 1) {
        node.querySelectorAll?.('.img-wrap').forEach(initShader);
        node.querySelectorAll?.('.video-wrap').forEach(initVideoShader);
      }
    }
    for (const node of m.removedNodes) {
      if (node.nodeType === 1) {
        if (node.matches?.('.img-wrap, .video-wrap')) cleanupShader(node);
        node.querySelectorAll?.('.img-wrap, .video-wrap').forEach(cleanupShader);
      }
    }
  }
});
const col3 = document.getElementById('col-images');
const col2 = document.getElementById('col-thoughts');
if (col3) observer.observe(col3, { childList: true, subtree: true });
if (col2) observer.observe(col2, { childList: true, subtree: true });

document.querySelectorAll('#col-images .img-wrap').forEach(initShader);
document.querySelectorAll('#col-thoughts .video-wrap').forEach(initVideoShader);

}
