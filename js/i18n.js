// ──────────────────────────────────────────────
// 国际化：中英双语
// 所有面向用户的文案都在这里。语言切换无刷新、不持久化。
// ──────────────────────────────────────────────
window.I18N = {
  zh: {
    title: '田睿安 · 个人站',
    intro: '田睿安<span class="intro-sub">美团 AI 产品工程专家<br>前阿里、京东高级设计师</span>',
    artifacts_title: 'Ships',
    writing_title: 'Writing',
    social_title: 'Social',
    artifacts: [
      { label: 'Lollipop', href: 'https://www.lollipop.plus/' }
    ],
    howto:
      '<div class="entry-text">' +
      'howto · 玩法\n\n' +
      '键盘（桌面）：\n' +
      '  D — 白昼 · 暖白底\n' +
      '  N — 夜晚 · 回到默认黑\n' +
      '  S — 晚夏 · 飘叶 + 森林音\n' +
      '  M — 深夜 · 月色 + 虫鸣\n' +
      '  R — 雨天 · 冷灰底 + 雨声\n' +
      '  C — 混沌 · 一切坍塌，再按归位\n\n' +
      '* 没声音？点一下页面' +
      '</div>',
    howto_mobile:
      '<div class="entry-text">' +
      'howto · 玩法\n\n' +
      '点 logo 字母：\n' +
      '  T — 白昼 · 暖白底\n' +
      '  I — 晚夏 / 雨天（点一下切换）\n' +
      '  A — 夜晚 / 深夜（点一下切换）\n' +
      '  N — 混沌 · 一切坍塌，再点归位\n\n' +
      '* 没声音？先点一下屏幕' +
      '</div>',
    social: [
      { label: 'RED/TIANRUIAN', href: 'https://www.xiaohongshu.com/user/profile/6388506d000000001f017d47' },
      { label: 'GitHub/realruian', href: 'https://github.com/realruian' },
      { label: 'mail/realruian@gmail.com', href: 'mailto:realruian@gmail.com' }
    ],
    error_loading: '内容加载失败'
  },
  en: {
    title: 'Ruian Tian · Personal Site',
    intro: 'Ruian Tian<span class="intro-sub">AI Product Engineer at Meituan<br>Previously Senior Designer at Alibaba &amp; JD</span>',
    artifacts_title: 'Ships',
    writing_title: 'Writing',
    social_title: 'Social',
    artifacts: [
      { label: 'Lollipop', href: 'https://www.lollipop.plus/' }
    ],
    howto:
      '<div class="entry-text">' +
      'howto · how to play\n\n' +
      'keyboard (desktop):\n' +
      '  D — day · warm white\n' +
      '  N — night · default black\n' +
      '  S — summer · falling leaves + forest\n' +
      '  M — midnight · moon + night sounds\n' +
      '  R — rain · cold grey + raindrops\n' +
      '  C — chaos · collapse all; press to restore\n\n' +
      '* silent? click the page once' +
      '</div>',
    howto_mobile:
      '<div class="entry-text">' +
      'howto · how to play\n\n' +
      'tap the logo letters:\n' +
      '  T — day · warm white\n' +
      '  I — summer / rain (tap to cycle)\n' +
      '  A — night / midnight (tap to cycle)\n' +
      '  N — chaos · tap again to restore\n\n' +
      '* silent? tap the screen once' +
      '</div>',
    social: [
      { label: 'RED/TIANRUIAN', href: 'https://www.xiaohongshu.com/user/profile/6388506d000000001f017d47' },
      { label: 'GitHub/realruian', href: 'https://github.com/realruian' },
      { label: 'mail/realruian@gmail.com', href: 'mailto:realruian@gmail.com' }
    ],
    error_loading: 'failed to load content'
  }
};

window.CURRENT_LANG = 'zh';

function applyI18n(lang) {
  const dict = window.I18N[lang];
  if (!dict) return;
  window.CURRENT_LANG = lang;
  document.documentElement.setAttribute('lang', lang);
  document.title = dict.title;

  // 静态文本节点替换
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    let key = el.dataset.i18n;
    // howto 桌面 / 移动分两份文案，其它 key 保持一致
    if (key === 'howto' && isMobile && dict.howto_mobile != null) {
      key = 'howto_mobile';
    }
    if (dict[key] == null) return;
    el.innerHTML = dict[key];
  });

  renderLinks('artifacts-links', dict.artifacts);
  renderLinks('social-links', dict.social);
  // writing 数据在 data.json，不在 i18n dict 里。app.js 的 rerenderSiteData 会处理

  // 按钮高亮
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });

  // 动态内容（Col2 thoughts + Col3 images）随语言重渲染
  if (typeof window.rerenderSiteData === 'function') {
    window.rerenderSiteData();
  }
}

function renderLinks(containerId, list) {
  const c = document.getElementById(containerId);
  if (!c || !Array.isArray(list)) return;
  c.innerHTML = list.map(item => {
    const isExternal = /^https?:\/\//.test(item.href);
    const attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${item.href}"${attrs}>${item.label}</a>`;
  }).join('');
}

// 初始渲染
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => applyI18n('zh'));
} else {
  applyI18n('zh');
}

// 跨 768px 阈值时重新渲染（桌面 ↔ 移动切换 howto 文案）
window.matchMedia('(max-width: 768px)').addEventListener('change', () => {
  applyI18n(window.CURRENT_LANG);
});

// 事件委托：避免按钮绑定时机或 DOM 结构变化导致失效
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.lang-btn');
  if (!btn) return;
  e.preventDefault();
  applyI18n(btn.dataset.lang);
});
