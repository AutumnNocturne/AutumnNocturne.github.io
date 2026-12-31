import readingTime from "reading-time"
import { FullSlug, resolveRelative } from "../util/path"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import style from "./styles/articleTimeline.scss"
// @ts-ignore
import script from "./scripts/articleTimeline.inline"

interface Options {
  excludeSlugs?: string[]
}

const defaultOptions: Options = {
  excludeSlugs: ["index", "文章", "关于我", "联系我"],
}

type ArticleEntry = {
  slug: FullSlug
  title: string
  description: string
  tags: string[]
  date: Date | undefined
  href: string
  readingMinutes: number | undefined
  searchText: string
}

function normalizeTags(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map((tag) => String(tag)).filter(Boolean)
  if (typeof raw === "string" && raw.trim()) return [raw.trim()]
  return []
}

function formatChineseDate(date: Date): string {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date)
}

export default ((userOpts?: Partial<Options>) => {
  const opts = { ...defaultOptions, ...userOpts }

  const ArticleTimeline: QuartzComponent = ({ allFiles, fileData }: QuartzComponentProps) => {
    const excluded = new Set(opts.excludeSlugs)
    const seen = new Set<string>()
    const articles: ArticleEntry[] = []

    for (const page of allFiles) {
      const slug = page.slug as string | undefined
      if (!slug || excluded.has(slug) || slug === "404" || slug.startsWith("tags/") || slug.endsWith("/index")) {
        continue
      }

      const frontmatterTitle = page.frontmatter?.title
      if (!frontmatterTitle) continue

      const hasExplicitPublished = page.frontmatter?.published !== undefined && page.frontmatter?.published !== null
      const rawDate = hasExplicitPublished
        ? page.dates?.published
        : (page.dates?.created ?? page.dates?.modified)
      const date = rawDate instanceof Date ? rawDate : undefined
      const tags = normalizeTags(page.frontmatter?.tags)
      const rawDescription =
        typeof page.description === "string"
          ? page.description
          : typeof page.frontmatter?.description === "string"
            ? page.frontmatter.description
            : ""
      const description = rawDescription.replace(/\s+/g, " ").trim()
      const text = typeof page.text === "string" ? page.text : ""
      if (!text.trim()) continue
      const readingMinutes = text
        ? Math.max(1, Math.ceil(readingTime(text).minutes))
        : undefined
      const title = String(frontmatterTitle)
      const href = resolveRelative(fileData.slug!, page.slug!)
      const searchText = [title, description, ...tags].join(" ").toLocaleLowerCase()

      if (seen.has(slug)) continue
      seen.add(slug)
      articles.push({
        slug: page.slug!,
        title,
        description,
        tags,
        date,
        href,
        readingMinutes,
        searchText,
      })
    }

    articles.sort((a, b) => {
      const byDate = (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0)
      return byDate !== 0 ? byDate : a.title.localeCompare(b.title, "zh-CN")
    })

    const tagCounts = new Map<string, number>()
    for (const article of articles) {
      for (const tag of new Set(article.tags)) {
        tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1)
      }
    }
    const tags = Array.from(tagCounts.entries()).sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh-CN"),
    )

    return (
      <section class="article-timeline" aria-label="文章时间线">
        <div class="timeline-toolbar">
          <label class="timeline-sr-only" for="timeline-search-input">
            搜索文章
          </label>
          <div class="timeline-search-wrap">
            <svg
              class="timeline-search-icon"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7"></circle>
              <path d="m20 20-3.5-3.5"></path>
            </svg>
            <input
              id="timeline-search-input"
              class="timeline-search-input"
              type="search"
              placeholder="搜索标题、简介或标签…"
              autocomplete="off"
              spellcheck={false}
            />
            <button type="button" class="timeline-search-clear" aria-label="清空搜索" hidden>
              ×
            </button>
          </div>

          <div class="timeline-filters" role="group" aria-label="按标签筛选文章">
            <span class="timeline-filters-label">TAGS</span>
            <button
              type="button"
              class="timeline-tag active"
              data-tag="all"
              aria-pressed="true"
            >
              全部 <span class="timeline-tag-count">{articles.length}</span>
            </button>
            {tags.map(([tag, count]) => (
              <button
                type="button"
                class="timeline-tag"
                data-tag={tag}
                aria-pressed="false"
              >
                {tag} <span class="timeline-tag-count">{count}</span>
              </button>
            ))}
          </div>

          <p class="timeline-status" role="status" aria-live="polite">
            共 {articles.length} 篇文章
          </p>
        </div>

        <ol class="timeline-list">
          {articles.map((article) => (
            <li
              class="timeline-item"
              data-tags={JSON.stringify(article.tags)}
              data-search={article.searchText}
            >
              <div class="timeline-rail" aria-hidden="true">
                <span class="timeline-dot"></span>
              </div>
              <article class="timeline-card">
                <div class="timeline-meta">
                  {article.date ? (
                    <time class="timeline-date" datetime={article.date.toISOString()}>
                      {formatChineseDate(article.date)}
                    </time>
                  ) : (
                    <span class="timeline-date">未注明日期</span>
                  )}
                  {article.readingMinutes !== undefined && (
                    <span class="timeline-reading">约 {article.readingMinutes} 分钟阅读</span>
                  )}
                </div>
                <h2 class="timeline-title">
                  <a class="timeline-title-link" href={article.href}>
                    {article.title}
                  </a>
                </h2>
                {article.description && <p class="timeline-desc">{article.description}</p>}
                {article.tags.length > 0 && (
                  <div class="timeline-card-footer">
                    <ul class="timeline-inline-tags">
                      {article.tags.map((tag) => (
                        <li>
                          <a
                            class="internal tag-link timeline-inline-tag"
                            href={resolveRelative(fileData.slug!, `tags/${tag}` as FullSlug)}
                          >
                            {tag}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            </li>
          ))}
        </ol>

        <div class="timeline-empty" hidden>
          <p>没有找到匹配的文章。</p>
          <p>可以试试更短的关键词，或者切换到「全部」标签。</p>
        </div>
      </section>
    )
  }

  ArticleTimeline.css = style
  ArticleTimeline.afterDOMLoaded = script
  return ArticleTimeline
}) satisfies QuartzComponentConstructor
