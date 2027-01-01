import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import matter from "gray-matter"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const contentDir = path.join(root, "content")
const publicDir = path.join(root, "public")
const timelinePath = path.join(publicDir, "文章.html")
const postscriptPath = path.join(publicDir, "postscript.js")

const REQUIRED_CLASSES = [
  "article-timeline",
  "timeline-toolbar",
  "timeline-search-input",
  "timeline-search-clear",
  "timeline-tag",
  "timeline-status",
  "timeline-list",
  "timeline-item",
  "timeline-card",
  "timeline-title-link",
  "timeline-empty",
]

function walkMarkdown(dir) {
  const files = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "private" || entry.name === "templates")
      continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...walkMarkdown(full))
    else if (entry.isFile() && entry.name.endsWith(".md")) files.push(full)
  }
  return files
}

function slugifyTag(tag) {
  return String(tag)
    .split("/")
    .map((segment) =>
      segment
        .replace(/\s/g, "-")
        .replace(/&/g, "-and-")
        .replace(/%/g, "-percent")
        .replace(/\?/g, "")
        .replace(/#/g, ""),
    )
    .join("/")
    .replace(/\/$/, "")
}

function normalizeTags(raw) {
  let values
  if (Array.isArray(raw)) values = raw.map(String)
  else if (typeof raw === "string" && raw.trim()) values = raw.split(",").map((tag) => tag.trim())
  else return []
  return [...new Set(values.map(slugifyTag).filter(Boolean))]
}

function expectedArticles() {
  const expected = new Map()
  for (const file of walkMarkdown(contentDir)) {
    const parsed = matter(fs.readFileSync(file, "utf8"))
    const data = parsed.data ?? {}
    if (data.layout === "page") continue
    if (!data.title || String(data.title).trim().length === 0) continue
    if (!parsed.content.trim()) continue
    expected.set(String(data.title), { tags: normalizeTags(data.tags) })
  }
  return expected
}

function attrValue(attrs, name) {
  const match = attrs.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))
  return match?.[1]
}

function decodeHtml(text) {
  const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " }
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (entity, code) => {
    if (code.startsWith("#")) {
      const value =
        code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10)
      return Number.isFinite(value) ? String.fromCodePoint(value) : entity
    }
    return named[code.toLowerCase()] ?? entity
  })
}

function stripTags(html) {
  return decodeHtml(html.replace(/<[^>]*>/g, ""))
    .replace(/\s+/g, " ")
    .trim()
}

function collectElements(html, tagName, className) {
  const re = new RegExp(`<${tagName}\\b([^>]*)>([\\s\\S]*?)<\\/${tagName}>`, "gi")
  const found = []
  for (const match of html.matchAll(re)) {
    const classes = (attrValue(match[1], "class") ?? "").split(/\s+/).filter(Boolean)
    if (classes.includes(className)) found.push({ attrs: match[1], inner: match[2] })
  }
  return found
}

assert.ok(fs.existsSync(timelinePath), "public/文章.html 不存在，请先运行构建")
assert.ok(fs.existsSync(postscriptPath), "public/postscript.js 不存在，请先运行构建")

const html = fs.readFileSync(timelinePath, "utf8")
const postscript = fs.readFileSync(postscriptPath, "utf8")
const expected = expectedArticles()

const classNames = new Set()
for (const match of html.matchAll(/class="([^"]*)"/g)) {
  for (const cls of match[1].split(/\s+/).filter(Boolean)) classNames.add(cls)
}
for (const cls of REQUIRED_CLASSES) {
  assert.ok(classNames.has(cls), `public/文章.html 缺少关键 class：${cls}`)
}

const itemTags = [
  ...html.matchAll(/<li\b[^>]*\bclass="(?:[^"]*\s)?timeline-item(?:\s[^"]*)?"[^>]*>/g),
]
assert.equal(
  itemTags.length,
  expected.size,
  `时间线条目数应为 ${expected.size}，实际为 ${itemTags.length}`,
)
assert.ok(itemTags.length > 0, "时间线没有任何文章")

const listEnd = html.indexOf("</ol>", itemTags[0].index)
const renderedItems = itemTags.map((match, index) => {
  const start = match.index + match[0].length
  const end = index + 1 < itemTags.length ? itemTags[index + 1].index : listEnd
  const chunk = html.slice(start, end)
  const titleEl = collectElements(chunk, "a", "timeline-title-link")[0]
  assert.ok(titleEl, `第 ${index + 1} 个时间线条目缺少标题链接`)
  const title = stripTags(titleEl.inner)
  const dataSearch = attrValue(match[0].slice(1, -1), "data-search")
  assert.ok(dataSearch && dataSearch.length > 0, `条目「${title}」缺少 data-search`)
  const tagsEl = collectElements(chunk, "script", "timeline-item-tags")[0]
  assert.ok(tagsEl, `条目「${title}」缺少内嵌标签 JSON`)
  let tags
  try {
    tags = JSON.parse(tagsEl.inner)
  } catch (error) {
    assert.fail(`条目「${title}」的标签 JSON 无法解析：${error.message}`)
  }
  assert.ok(Array.isArray(tags), `条目「${title}」的标签 JSON 不是数组`)
  assert.ok(chunk.includes("timeline-card"), `条目「${title}」缺少 timeline-card`)
  const timeEl = collectElements(chunk, "time", "timeline-date")[0]
  return { title, tags, dataSearch, datetime: timeEl ? attrValue(timeEl.attrs, "datetime") : null }
})

assert.deepEqual(
  renderedItems.map((item) => item.title).sort(),
  [...expected.keys()].sort(),
  "public/文章.html 的文章集合与 content/ 不一致（固定页面可能被误收录，或有文章未收录）",
)
assert.equal(
  new Set(renderedItems.map((item) => item.title)).size,
  renderedItems.length,
  "时间线存在重复文章",
)
for (const item of renderedItems) {
  assert.deepEqual(
    item.tags,
    expected.get(item.title).tags,
    `「${item.title}」的标签与 frontmatter 不一致`,
  )
  assert.equal(
    item.dataSearch,
    item.dataSearch.toLocaleLowerCase(),
    `「${item.title}」的 data-search 应为小写`,
  )
}

const datetimes = renderedItems
  .map((item) => item.datetime)
  .filter(Boolean)
  .map((value) => Date.parse(value))
if (datetimes.length === renderedItems.length) {
  for (let i = 1; i < datetimes.length; i++) {
    assert.ok(datetimes[i - 1] >= datetimes[i], "时间线没有按创建时间从新到旧排序")
  }
}

assert.equal((html.match(/\bdata-tags="/g) ?? []).length, 0, "仍在使用旧的 data-tags JSON 属性")
assert.equal(
  (html.match(/\bdata-search="/g) ?? []).length,
  renderedItems.length,
  "data-search 数量与文章数不一致",
)

const tagButtons = collectElements(html, "button", "timeline-tag")
const uniqueTags = new Set(renderedItems.flatMap((item) => item.tags))
assert.equal(tagButtons.length, uniqueTags.size + 1, "标签筛选按钮数量与标签集合不一致")
assert.equal(attrValue(tagButtons[0].attrs, "data-tag"), "all", "第一个标签按钮应为全部")
for (const tag of uniqueTags) {
  assert.ok(
    tagButtons.some((button) => attrValue(button.attrs, "data-tag") === tag),
    `缺少标签筛选按钮：${tag}`,
  )
}

const statusEl = collectElements(html, "p", "timeline-status")[0]
assert.ok(statusEl, "缺少 timeline-status 状态文本")
assert.equal(stripTags(statusEl.inner), `共 ${renderedItems.length} 篇文章`, "初始状态文本不正确")

for (const hook of [
  "timeline-search-input",
  "timeline-search-clear",
  "timeline-status",
  "timeline-empty",
  "timeline-item-tags",
]) {
  assert.ok(postscript.includes(hook), `postscript.js 缺少时间线交互代码：${hook}`)
}

console.log(
  `Verified public/文章.html: ${renderedItems.length} articles, ${tagButtons.length} tag buttons, ${REQUIRED_CLASSES.length} key classes.`,
)
