import { createHighlighterCore } from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"

export async function highlightCode(code: string) {
  const shiki = await createHighlighterCore({ themes: [import("shiki/themes/github-light.mjs"), import("shiki/themes/github-dark.mjs")], langs: [import("shiki/langs/yaml.mjs")], engine: createJavaScriptRegexEngine() })
  return shiki.codeToTokens(code, { lang: "yaml", themes: { light: "github-light", dark: "github-dark" }, defaultColor: false }).tokens.map(line => line.map((token, i) => <span key={i} style={token.htmlStyle as React.CSSProperties} className="text-(--shiki-light) dark:text-(--shiki-dark)">{token.content}</span>))
}
