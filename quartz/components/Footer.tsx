import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import style from "./styles/footer.scss"
import { resolveRelative, FullSlug } from "../util/path"

interface Options {
  links?: Record<string, string>
}

export default ((opts?: Options) => {
  const Footer: QuartzComponent = ({ displayClass, fileData }: QuartzComponentProps) => {
    const year = new Date().getFullYear()
    const links = opts?.links ?? {}
    const resolveLink = (link: string) =>
      /^https?:\/\//.test(link) ? link : resolveRelative(fileData.slug!, link as FullSlug)
    return (
      <footer class={`${displayClass ?? ""}`}>
        <p class="footer-motto">在留白处生长，于晚秋时收获。</p>
        <p class="footer-meta">© {year} 留白晚秋. · 广东广州 · 微信 Duhaoxi8803</p>
        <ul>
          {Object.entries(links).map(([text, link]) => (
            <li>
              <a href={resolveLink(link)}>{text}</a>
            </li>
          ))}
          <li>
            <a href="https://quartz.jzhao.xyz/" target="_blank" rel="noreferrer">
              Powered by Quartz
            </a>
          </li>
        </ul>
      </footer>
    )
  }

  Footer.css = style
  return Footer
}) satisfies QuartzComponentConstructor
