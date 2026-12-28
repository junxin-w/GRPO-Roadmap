# GRPO Roadmap

[在线阅读](https://junxin-w.github.io/GRPO-Roadmap/) · [GRPO 问题分析](https://junxin-w.github.io/GRPO-Roadmap/methods/grpo/#issues) · [交互式研究树](https://junxin-w.github.io/GRPO-Roadmap/#problems) · [论文目录](https://junxin-w.github.io/GRPO-Roadmap/reading-list/)

从 GRPO 的训练机制出发，分析问题成因，比较不同改进方法。首页和 GRPO 问题分析共用 9 个研究专题、42 个问题分支。可以从分支进入研究树，也可以在专题下阅读原有九问的推导与示例。另有 50 篇算法正文和论文目录。

例如，在「优势估计」中选择「C1 同分组信号消失」，可以查看全对或全错时的优势变化，再沿研究树对比引入虚拟奖励、区分全对组掌握程度等方法。

## 本地预览

使用 Node.js 24 和 npm，在仓库根目录运行

```sh
npm ci
npm run check
npm run build
npm run preview -- --host 127.0.0.1 --port 4389
```

用浏览器打开 [本地首页](http://127.0.0.1:4389/GRPO-Roadmap/) 或 [GRPO 问题分析](http://127.0.0.1:4389/GRPO-Roadmap/methods/grpo/#issues)。开发时可使用 `npm run dev`，访问终端给出的地址。

## 内容与构建

| 位置 | 内容 |
| --- | --- |
| [方法正文](src/content/methods/) | 算法讲解、公式与论文分析 |
| [九问数据](src/data/grpo-issues.json) | 问题、推导、示例与结论边界 |
| [研究专题](src/data/problem-topics.ts) | 研究树的分支、观察指标与解决方案 |
| [论文目录](src/data/grpo-papers.json) | 论文和研究方向的对应关系 |
| [站点路径](src/site.mjs) | GitHub Pages 项目路径 `/GRPO-Roadmap` |

`npm run build` 会先检查内容结构，再生成 `dist/` 并检查站内链接、资源路径和研究树分支。文中引用的图表和论文来源见各方法页及 [NOTICE](NOTICE)。

推送到 `main` 后，[GitHub Actions](https://github.com/junxin-w/GRPO-Roadmap/actions/workflows/pages.yml) 会自动检查并构建站点。全部检查通过后，GitHub Pages 发布 `dist/` 目录。
