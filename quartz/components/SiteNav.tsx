import { FullSlug, resolveRelative } from "../util/path"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import style from "./styles/siteNav.scss"

const items = [
  { label: "首页", slug: "index" as FullSlug },
  { label: "文章", slug: "文章" as FullSlug },
  { label: "关于", slug: "关于我" as FullSlug },
  { label: "联系", slug: "联系我" as FullSlug },
]

const SiteNav: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const current = (fileData.slug ?? "index") as FullSlug
  return (
    <nav class="site-nav" aria-label="主导航">
      {items.map((item) => {
        const active = current === item.slug
        return (
          <a
            class={active ? "site-nav-link active" : "site-nav-link"}
            href={resolveRelative(current, item.slug)}
            aria-current={active ? "page" : undefined}
          >
            {item.label}
          </a>
        )
      })}
    </nav>
  )
}

SiteNav.css = style
export default (() => SiteNav) satisfies QuartzComponentConstructor
