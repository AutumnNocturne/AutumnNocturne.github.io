import { pathToRoot, joinSegments } from "../util/path"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
import { i18n } from "../i18n"

const PageTitle: QuartzComponent = ({ fileData, cfg, displayClass }: QuartzComponentProps) => {
  const title = cfg?.pageTitle ?? i18n(cfg.locale).propertyDefaults.title
  const baseDir = pathToRoot(fileData.slug!)
  const avatarSrc = joinSegments(baseDir, "static/avatar.webp")
  return (
    <div class={classNames(displayClass, "garden-profile")}>
      <a class="garden-avatar-link" href={baseDir} aria-label={title}>
        <img class="garden-avatar" src={avatarSrc} alt={title} width="64" height="64" />
      </a>
      <div class="garden-profile-text">
        <h2 class="page-title">
          <a href={baseDir}>{title}</a>
        </h2>
        <p class="garden-tagline">广东广州 · 记录学习、生活与代码</p>
      </div>
    </div>
  )
}

PageTitle.css = `
.garden-profile {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--lightgray);
}

.garden-avatar-link {
  flex: 0 0 auto;
  line-height: 0;
}

.garden-avatar {
  width: 60px;
  height: 60px;
  margin: 0;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid color-mix(in srgb, var(--light) 78%, white);
  box-shadow: 0 0 0 1px var(--lightgray), 0 5px 16px rgba(68, 45, 22, 0.12);
  content-visibility: visible;
}

.garden-profile-text {
  min-width: 0;
}

.garden-profile .page-title {
  margin: 0;
  font-family: var(--titleFont);
  font-size: 1.45rem;
  line-height: 1.25;
  letter-spacing: 0.02em;
}

.garden-profile .page-title a {
  color: var(--dark);
}

.garden-tagline {
  margin: 0.3rem 0 0;
  font-size: 0.76rem;
  line-height: 1.45;
  color: var(--gray);
  letter-spacing: 0.01em;
}
`

export default (() => PageTitle) satisfies QuartzComponentConstructor
