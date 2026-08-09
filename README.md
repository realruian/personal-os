# Tian Ruian · Personal Website

[English](README.md) | [简体中文](README.zh-CN.md)

[tianruian.com](https://tianruian.com)

This is my small corner of the internet.

I work on AI products and engineering at Meituan. I use this site to collect notes about products, AI, and the interesting things I encounter in everyday life. It is intentionally informal: closer to a notebook for my future self and a few friends than a publication.

## What is on the site

- **Identity** — a short introduction and ways to reach me.
- **Thoughts** — fragments of what I read, think about, and make each day.
- **Images** — visual records that felt worth keeping.

The site also has a few ambient modes:

- Press <kbd>D</kbd> for daylight and <kbd>N</kbd> for night.
- Press <kbd>S</kbd> for leaves and forest sound, <kbd>M</kbd> for moonlight, or <kbd>R</kbd> for rain.
- Press <kbd>C</kbd> for a small surprise.

Use the language switcher in the top-right corner to change between Chinese and English. On mobile, tap the four-letter logo in the top-left corner.

## Technology

The site uses plain HTML, CSS, and JavaScript with no build step. Content lives in `content/data.json`, and Vercel serves the repository as a static site.

```bash
# Preview locally
python3 -m http.server 5173

# Run the zero-dependency regression tests
node --test tests/site.test.mjs
```

Then open `http://localhost:5173`.

## Repository layout

```text
index.html          Main three-column website
admin.html          Local publishing interface
content/data.json   Thoughts, images, and writing entries
js/                 Rendering, themes, i18n, and publishing logic
assets/             Images, video, and ambient audio
tests/              Node.js regression tests
```

## Contact

- Email: realruian@gmail.com
- X: [@realruian](https://x.com/realruian)
- Xiaohongshu: [田睿安](https://www.xiaohongshu.com/user/profile/6388506d000000001f017d47)
- GitHub: [realruian](https://github.com/realruian)

You are always welcome to say hello.

## License

[MIT](LICENSE) © 2026 realruian.
