import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"

const isHome = (page: any) => page.fileData.slug === "index"
const isNote = (page: any) => !isHome(page) && page.fileData.slug !== "404"

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [],
  afterBody: [
    Component.ConditionalRender({
      component: Component.RecentNotes({
        title: "最近更新",
        limit: 6,
        linkToMore: false,
        showTags: true,
        filter: (f) =>
          ["学习笔记/", "生活随笔/", "灵感碎片/", "读书/"].some((p) => f.slug.startsWith(p)) &&
          !f.slug.endsWith("/index"),
      }),
      condition: isHome,
    }),
  ],
  footer: Component.Footer({
    links: {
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
      condition: isNote,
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
      title: "花园目录",
      folderDefaultState: "open",
      folderClickBehavior: "link",
    }),
  ],
  right: [
    Component.Graph(),
    Component.DesktopOnly(Component.TableOfContents()),
    Component.Backlinks(),
  ],
}

// components for pages that display lists of pages  (e.g. tags or folders)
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
      title: "花园目录",
      folderDefaultState: "open",
      folderClickBehavior: "link",
    }),
  ],
  right: [],
}
