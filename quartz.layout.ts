import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"

const isHome = (page: any) => page.fileData.slug === "index"
const isTimeline = (page: any) => page.fileData.slug === "文章"
const isNote = (page: any) => !isHome(page) && !isTimeline(page) && page.fileData.slug !== "404"
const isStaticPage = (slug?: string) =>
  !slug ||
  ["index", "文章", "关于我", "联系我", "404"].includes(slug) ||
  slug.startsWith("tags/") ||
  slug.endsWith("/index")
const isArticleFile = (file: any) =>
  !isStaticPage(file.slug as string | undefined) &&
  Boolean(file.frontmatter?.title) &&
  typeof file.text === "string" &&
  file.text.trim().length > 0

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [Component.SiteNav()],
  afterBody: [
    Component.ConditionalRender({
      component: Component.ArticleTimeline(),
      condition: isTimeline,
    }),
    Component.ConditionalRender({
      component: Component.RecentNotes({
        title: "最近更新",
        limit: 6,
        linkToMore: false,
        showTags: true,
        filter: isArticleFile,
      }),
      condition: isHome,
    }),
  ],
  footer: Component.Footer({
    links: {
      "文章": "文章",
      "关于我": "关于我",
      "联系我": "联系我",
    },
  }),
}

// components for pages that display a single page (e.g. a single note)
export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    Component.ConditionalRender({
      component: Component.Breadcrumbs({ rootName: "首页" }),
      condition: (page) => page.fileData.slug !== "index",
    }),
    Component.ConditionalRender({
      component: Component.ArticleTitle(),
      condition: (page) => page.fileData.slug !== "index" && page.fileData.slug !== "404",
    }),
    Component.ConditionalRender({
      component: Component.ContentMeta(),
      condition: isNote,
    }),
    Component.ConditionalRender({
      component: Component.TagList(),
      condition: isNote,
    }),
  ],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Flex({
      components: [
        {
          Component: Component.Search(),
          grow: true,
        },
        { Component: Component.Darkmode() },
        { Component: Component.ReaderMode() },
      ],
    }),
    Component.Explorer({
      title: "文章目录",
      folderDefaultState: "open",
      folderClickBehavior: "link",
    }),
  ],
  right: [
    Component.ConditionalRender({
      component: Component.Graph(),
      condition: (page) => !isTimeline(page),
    }),
    Component.DesktopOnly(Component.TableOfContents()),
    Component.ConditionalRender({
      component: Component.Backlinks(),
      condition: (page) => !isTimeline(page),
    }),
  ],
}

// components for pages that display lists of pages (e.g. tags or folders)
export const defaultListPageLayout: PageLayout = {
  beforeBody: [
    Component.Breadcrumbs({ rootName: "首页" }),
    Component.ArticleTitle(),
    Component.ContentMeta(),
  ],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Flex({
      components: [
        {
          Component: Component.Search(),
          grow: true,
        },
        { Component: Component.Darkmode() },
      ],
    }),
    Component.Explorer({
      title: "文章目录",
      folderDefaultState: "open",
      folderClickBehavior: "link",
    }),
  ],
  right: [],
}
