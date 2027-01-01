import { getTimelineFilterState, parseTimelineTags } from "../../util/articleTimeline"

function setupArticleTimeline() {
  const timeline = document.querySelector<HTMLElement>(".article-timeline")
  if (!timeline) return

  const input = timeline.querySelector<HTMLInputElement>(".timeline-search-input")
  const clearButton = timeline.querySelector<HTMLButtonElement>(".timeline-search-clear")
  const status = timeline.querySelector<HTMLElement>(".timeline-status")
  const empty = timeline.querySelector<HTMLElement>(".timeline-empty")
  if (!input || !clearButton || !status || !empty) return

  const items = Array.from(timeline.querySelectorAll<HTMLElement>(".timeline-item")).map(
    (element) => ({
      element,
      tags: parseTimelineTags(
        element.querySelector<HTMLScriptElement>(".timeline-item-tags")?.textContent,
      ),
      searchText: element.dataset.search ?? "",
    }),
  )
  const tagButtons = Array.from(timeline.querySelectorAll<HTMLButtonElement>(".timeline-tag"))
  let activeTag = "all"

  const applyFilter = () => {
    const state = getTimelineFilterState(items, input.value, activeTag)
    for (let i = 0; i < items.length; i++) {
      items[i].element.hidden = !state.visible[i]
    }
    empty.hidden = state.emptyHidden
    clearButton.hidden = state.clearHidden
    status.textContent = state.statusText
  }

  const onInput = () => applyFilter()
  const onClear = () => {
    input.value = ""
    applyFilter()
    input.focus()
  }

  input.addEventListener("input", onInput)
  clearButton.addEventListener("click", onClear)
  window.addCleanup(() => {
    input.removeEventListener("input", onInput)
    clearButton.removeEventListener("click", onClear)
  })

  for (const button of tagButtons) {
    const onClick = () => {
      activeTag = button.dataset.tag ?? "all"
      for (const candidate of tagButtons) {
        const isActive = candidate === button
        candidate.classList.toggle("active", isActive)
        candidate.setAttribute("aria-pressed", isActive ? "true" : "false")
      }
      applyFilter()
    }
    button.addEventListener("click", onClick)
    window.addCleanup(() => button.removeEventListener("click", onClick))
  }

  applyFilter()
}

document.addEventListener("nav", setupArticleTimeline)
