# 留白晚秋的数字花园

一座基于 [Quartz 4](https://quartz.jzhao.xyz/) 搭建的数字花园：暖色纸张、手写感字体、双向链接、反向链接和关系图谱。

## 本地预览

双击 `start-garden.cmd`，或运行：

```bat
start-garden.cmd
```

然后打开 http://localhost:8080/ 。

## 写新笔记

在 `content/` 下新建 Markdown 文件即可。建议包含：

```markdown
---
title: 笔记标题
description: 一句话简介
tags:
  - 标签
created: 2026-12-31
modified: 2026-12-31
---

正文内容。
```

- 用 `[[另一篇笔记]]` 建立双向链接
- 用 `[[文件名|显示文字]]` 自定义链接文字
- 文件夹会自动生成目录页，并显示在左侧“文章目录”里
- 右侧会自动显示关系图谱、文章目录和反向链接
- 首页、文章、关于我、联系我等固定页面在 frontmatter 写 `layout: page`，会自动从时间线和首页“最近更新”中排除；普通文章不需要加这一行

## 常改的地方

| 想改什么                   | 文件                                     |
| -------------------------- | ---------------------------------------- |
| 站点名称、配色、字体、URL  | `quartz.config.ts`                       |
| 侧栏、图谱、最近更新等布局 | `quartz.layout.ts`                       |
| 视觉样式                   | `quartz/styles/custom.scss`              |
| 首页文案和入口卡片         | `content/index.md`                       |
| 头像                       | `quartz/static/avatar.webp`              |
| 社交预览图                 | `quartz/static/og-image.png`             |
| 关于我、联系我             | `content/关于我.md`、`content/联系我.md` |

## 文章时间线与标签搜索

- 顶部导航的「文章」页会自动收集有正文的笔记，按 `created` 时间从新到旧排序。
- 时间线顶部提供搜索框，可搜索标题、简介和标签；标签按钮可快速筛选文章。
- 左侧「文章目录」保留树状文件夹结构，方便按目录查找。

## Obsidian 书签同步

- Obsidian 书签保存在 `content/.obsidian/bookmarks.json`，会随仓库提交到 GitHub，再也不用担心书签被清空后找不回来。
- 书签按博客的文章目录和站点页面整理。
- `.obsidian` 的其余本地设置和 `*.base` 数据库不会进入仓库。

## 构建静态网站

运行 `build-garden.cmd`，输出目录为 `public/`；脚本会在构建后自动执行 `scripts/verify-build.mjs`，检查时间线条目、关键 class 和内嵌标签数据。

项目统一使用 npm 管理依赖。也可以手动运行以下检查：

```bat
npm test
npm run verify
```

部署前请把 `quartz.config.ts` 里的 `baseUrl` 改成正式域名。

## 字体

标题和正文使用开源字体 [LXGW WenKai / 霞鹜文楷](https://github.com/lxgw/LxgwWenKai)，许可证见 `quartz/static/fonts/lxgw/OFL.txt`。
