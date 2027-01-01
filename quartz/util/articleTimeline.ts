export type TimelineFilterItem = {
  tags: readonly string[]
  searchText: string
}

export type TimelineFilterState = {
  tokens: string[]
  visible: boolean[]
  visibleCount: number
  clearHidden: boolean
  emptyHidden: boolean
  statusText: string
}

export function tokenizeTimelineQuery(query: string): string[] {
  return query
    .toLocaleLowerCase()
    .trim()
    .split(/\s+/)
    .map((token) => token.replace(/^#+/, ""))
    .filter(Boolean)
}

export function parseTimelineTags(raw: string | null | undefined): string[] {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((tag): tag is string => typeof tag === "string")
  } catch {
    return []
  }
}

export function getTimelineFilterState(
  items: readonly TimelineFilterItem[],
  query: string,
  activeTag: string,
): TimelineFilterState {
  const tokens = tokenizeTimelineQuery(query)
  const visible = items.map((item) => {
    const matchesText = tokens.every((token) => item.searchText.toLocaleLowerCase().includes(token))
    const matchesTag = activeTag === "all" || item.tags.includes(activeTag)
    return matchesText && matchesTag
  })
  const visibleCount = visible.filter(Boolean).length
  const filtering = tokens.length > 0 || activeTag !== "all"

  return {
    tokens,
    visible,
    visibleCount,
    clearHidden: query.trim().length === 0,
    emptyHidden: visibleCount !== 0,
    statusText: filtering
      ? `找到 ${visibleCount} / ${items.length} 篇文章`
      : `共 ${items.length} 篇文章`,
  }
}
