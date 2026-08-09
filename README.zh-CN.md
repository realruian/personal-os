# 田睿安 · 个人网站

[English](README.md) | [简体中文](README.zh-CN.md)

[tianruian.com](https://tianruian.com)

这里是我在互联网上的一个小角落。

我在美团做 AI 产品工程，偶尔把想到的东西写在这里——关于产品、关于 AI、关于日常看到的一些有意思的事。不打算写得太正式，更像是一份发给未来自己和几个朋友看的笔记。

## 网站内容

- **身份**：简单介绍我是谁，以及怎么联系我。
- **想法**：每天读到、想到、做到的一些片段。
- **图片**：一些我觉得值得留下来的视觉记录。

网站还提供了几种氛围模式：

- 按 <kbd>D</kbd> 切换白天，按 <kbd>N</kbd> 回到夜晚。
- 按 <kbd>S</kbd> 开启飘叶和森林声，按 <kbd>M</kbd> 看月色，按 <kbd>R</kbd> 听雨。
- 想看点好玩的，可以按 <kbd>C</kbd>。

右上角可以切换中英文。移动端请点击左上角 Logo 的四个字母。

## 技术实现

网站使用纯 HTML、CSS 和 JavaScript，不需要构建步骤。内容保存在 `content/data.json`，由 Vercel 作为静态网站部署。

```bash
# 本地预览
python3 -m http.server 5173

# 运行零依赖回归测试
node --test tests/site.test.mjs
```

然后访问 `http://localhost:5173`。

## 仓库结构

```text
index.html          三列布局主站
admin.html          本地发布界面
content/data.json   想法、图片和文章数据
js/                 渲染、主题、国际化和发布逻辑
assets/             图片、视频和氛围音频
tests/              Node.js 回归测试
```

## 联系方式

- 邮箱：realruian@gmail.com
- X：[@realruian](https://x.com/realruian)
- 小红书：[田睿安](https://www.xiaohongshu.com/user/profile/6388506d000000001f017d47)
- GitHub：[realruian](https://github.com/realruian)

随时欢迎联系。

## 许可证

[MIT](LICENSE) © 2026 realruian。
