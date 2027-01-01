import test, { describe } from "node:test"
import assert from "node:assert/strict"
import { isPublishedArticle, isStaticPage } from "./articles"

describe("shared article eligibility", () => {
  test("excludes pages marked as layout: page", () => {
    const page = {
      slug: "关于我",
      frontmatter: { title: "关于我", layout: "page" },
      text: "你好，我是留白晚秋。",
    }
    assert.equal(isStaticPage(page), true)
    assert.equal(isPublishedArticle(page), false)
  })

  test("includes non-empty titled notes", () => {
    const page = {
      slug: "生活随笔/示例",
      frontmatter: { title: "示例" },
      text: "正文内容。",
    }
    assert.equal(isStaticPage(page), false)
    assert.equal(isPublishedArticle(page), true)
  })

  test("excludes generated indexes, tags, 404, empty notes and untitled files", () => {
    assert.equal(isStaticPage({ slug: "tags/AI" }), true)
    assert.equal(isStaticPage({ slug: "生活随笔/index" }), true)
    assert.equal(isStaticPage({ slug: "404" }), true)
    assert.equal(
      isPublishedArticle({ slug: "a", frontmatter: { title: "空" }, text: "  \n " }),
      false,
    )
    assert.equal(isPublishedArticle({ slug: "b", frontmatter: {}, text: "有正文" }), false)
  })
})
