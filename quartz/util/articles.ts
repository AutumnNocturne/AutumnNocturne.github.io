export const STATIC_PAGE_LAYOUT = "page"

type ArticlePageLike = {
  slug?: string
  text?: unknown
  frontmatter?: {
    layout?: unknown
    title?: unknown
    [key: string]: unknown
  }
}

/** 判断页面是否属于首页、关于、联系等固定页面，或 Quartz 自动生成的索引页。 */
export function isStaticPage(page: ArticlePageLike): boolean {
  const slug = page.slug
  return (
    !slug ||
    slug === "404" ||
    slug.startsWith("tags/") ||
    slug.endsWith("/index") ||
    page.frontmatter?.layout === STATIC_PAGE_LAYOUT
  )
}

/** 时间线与首页“最近更新”共用的文章收录规则。 */
export function isPublishedArticle(page: ArticlePageLike): boolean {
  const title = page.frontmatter?.title
  const hasTitle = typeof title === "string" ? title.trim().length > 0 : title != null
  return (
    !isStaticPage(page) && hasTitle && typeof page.text === "string" && page.text.trim().length > 0
  )
}
