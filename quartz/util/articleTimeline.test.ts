import test, { describe } from "node:test"
import assert from "node:assert/strict"
import { getTimelineFilterState, parseTimelineTags, tokenizeTimelineQuery } from "./articleTimeline"

const items = [
  {
    tags: ["AI", "高三"],
    searchText: "困惑——市调落幕 一次市调研之后 ai 高三 成长 随笔",
  },
  {
    tags: ["灵感", "思考"],
    searchText: "留白 空白不是没有内容 灵感 思考",
  },
]

describe("article timeline filtering", () => {
  test("tokenizes whitespace and leading hash marks", () => {
    assert.deepEqual(tokenizeTimelineQuery("  #AI   #高三 "), ["ai", "高三"])
    assert.deepEqual(tokenizeTimelineQuery("   "), [])
  })

  test("treats a whitespace-only query as unfiltered", () => {
    const state = getTimelineFilterState(items, "   \t ", "all")
    assert.deepEqual(state.visible, [true, true])
    assert.equal(state.visibleCount, 2)
    assert.equal(state.clearHidden, true)
    assert.equal(state.emptyHidden, true)
    assert.equal(state.statusText, "共 2 篇文章")
  })

  test("filters by keyword tokens and active tag together", () => {
    const aiOnly = getTimelineFilterState(items, "#AI", "all")
    assert.deepEqual(aiOnly.visible, [true, false])
    assert.equal(aiOnly.clearHidden, false)
    assert.equal(aiOnly.statusText, "找到 1 / 2 篇文章")

    const inspired = getTimelineFilterState(items, "思考", "灵感")
    assert.deepEqual(inspired.visible, [false, true])
    assert.equal(inspired.visibleCount, 1)

    const bothTokens = getTimelineFilterState(items, "AI 留白", "all")
    assert.deepEqual(bothTokens.visible, [false, false])
  })

  test("shows the empty state and zero-result status when nothing matches", () => {
    const state = getTimelineFilterState(items, "留白", "AI")
    assert.equal(state.visibleCount, 0)
    assert.equal(state.emptyHidden, false)
    assert.equal(state.statusText, "找到 0 / 2 篇文章")
  })

  test("parses embedded tag JSON safely", () => {
    assert.deepEqual(parseTimelineTags('["AI","高三"]'), ["AI", "高三"])
    assert.deepEqual(parseTimelineTags("not json"), [])
    assert.deepEqual(parseTimelineTags(null), [])
  })
})
