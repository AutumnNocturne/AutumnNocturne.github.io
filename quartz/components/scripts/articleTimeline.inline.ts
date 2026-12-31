function setupArticleTimeline() {
  const timeline = document.querySelector<HTMLElement>(".article-timeline")
  if (!timeline) return

  const input = timeline.querySelector<HTMLInputElement>(".timeline-search-input")
  const clearButton = timeline.querySelector<HTMLButtonElement>(".timeline-search-clear")
  const status = timeline.querySelector<HTMLElement>(".timeline-status")
  const empty = timeline.querySelector<HTMLElement>(".timeline-empty")
  if (!input || !clearButton || !status || !empty) return

  const items = Array.from(timeline.querySelectorAll<HTMLElement>(".timeline-item"))
  const tagButtons = Array.from(timeline.querySelectorAll<HTMLButtonElement>(".timeline-tag"))
  const total = items.length
  let activeTag = "all"

  const applyFilter = () => {
    const tokens = input.value
      .toLocaleLowerCase()
      .trim()
      .split(/\s+/)
      .map((token) => token.replace(/^#+/, ""))
      .filter(Boolean)
    let visible = 0

    for (const item of items) {
      let tags: string[] = []
      try {
        tags = JSON.parse(item.dataset.tags ?? "[]") as string[]
      } catch {
        tags = []
      }
      const searchable = item.dataset.search ?? ""
      const matchesText = tokens.every((token) => searchable.includes(token))
      const matchesTag = activeTag === "all" || tags.includes(activeTag)
      const show = matchesText && matchesTag
      item.hidden = !show
      if (show) visible++
    }

    empty.hidden = visible !== 0
    clearButton.hidden = input.value.length === 0
    const filtering = tokens.length > 0 || activeTag !== "all"
    status.textContent = filtering ? `找到 ${visible} / ${total} 篇文章` : `共 ${total} 篇文章`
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
