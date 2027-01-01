import { createHighlighterCore } from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"

const langs = {
  tsx: () => import("shiki/langs/tsx.mjs"),
  ts: () => import("shiki/langs/typescript.mjs"),
  jsx: () => import("shiki/langs/jsx.mjs"),
  js: () => import("shiki/langs/javascript.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  html: () => import("shiki/langs/html.mjs"),
  md: () => import("shiki/langs/markdown.mjs"),
  py: () => import("shiki/langs/python.mjs"),
  sh: () => import("shiki/langs/shellscript.mjs"),
  yml: () => import("shiki/langs/yaml.mjs")
}
const highlighter = createHighlighterCore({ themes: [import("shiki/themes/github-light.mjs"), import("shiki/themes/github-dark.mjs")], engine: createJavaScriptRegexEngine({ forgiving: true }) })

export async function highlightCode(code: string, ext = "yml") {
  const shiki = await highlighter
  const lang = ext in langs ? (ext as keyof typeof langs) : "text"
  if (lang !== "text") await shiki.loadLanguage(langs[lang])
  return shiki.codeToTokens(code, { lang, themes: { light: "github-light", dark: "github-dark" }, defaultColor: false }).tokens.map(line =>
    line.map((token, i) => (
      <span key={i} style={token.htmlStyle as React.CSSProperties} className="text-(--shiki-light) dark:text-(--shiki-dark)">
        {token.content}
      </span>
    ))
  )
}
