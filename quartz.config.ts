import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

/**
 * 留白晚秋的数字花园 · Quartz 配置
 */
const config: QuartzConfig = {
  configuration: {
    pageTitle: "留白晚秋.",
    pageTitleSuffix: " · 数字花园",
    enableSPA: true,
    enablePopovers: true,
    analytics: null,
    locale: "zh-CN",
    // 本地预览使用 localhost；GitHub Actions 会通过 QUARTZ_BASE_URL 注入正式网址
    baseUrl: process.env.QUARTZ_BASE_URL ?? "localhost:8080",
    ignorePatterns: ["private", "templates", ".obsidian"],
    defaultDateType: "modified",
    theme: {
      fontOrigin: "local",
      cdnCaching: false,
      typography: {
        header: "LXGW WenKai",
        body: "LXGW WenKai",
        code: "JetBrains Mono",
      },
      colors: {
        lightMode: {
          light: "#f4eee2",
          lightgray: "#e2d7c5",
          gray: "#988a77",
          darkgray: "#51473c",
          dark: "#2d251e",
          secondary: "#a34e32",
          tertiary: "#6f7c5b",
          highlight: "rgba(163, 78, 50, 0.10)",
          textHighlight: "#f0c98788",
        },
        darkMode: {
          light: "#211c17",
          lightgray: "#3a3128",
          gray: "#948673",
          darkgray: "#d5c9b9",
          dark: "#f1e8dc",
          secondary: "#e39168",
          tertiary: "#a8b58a",
          highlight: "rgba(227, 145, 104, 0.14)",
          textHighlight: "#c9964a66",
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({
        priority: ["frontmatter", "filesystem"],
      }),
      Plugin.SyntaxHighlighting({
        theme: {
          light: "github-light",
          dark: "github-dark",
        },
        keepBackground: false,
      }),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: false }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage(),
      Plugin.TagPage(),
      Plugin.ContentIndex({
        enableSiteMap: true,
        enableRSS: true,
      }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.Favicon(),
      Plugin.NotFoundPage(),
      // 每篇文章的动态 OG 图比较慢，这里先关闭，使用 static/og-image.png
      // Plugin.CustomOgImages(),
    ],
  },
}

export default config
