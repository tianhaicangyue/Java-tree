import type { HighlighterCore } from 'shiki/core'

let highlighterPromise: Promise<HighlighterCore> | null = null

async function getHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = Promise.all([
      import('shiki/core'),
      import('shiki/engine/javascript'),
      import('shiki/langs/java.mjs'),
      import('shiki/themes/github-dark.mjs'),
    ]).then(([core, engine, java, githubDark]) =>
      core.createHighlighterCore({
        themes: [githubDark.default],
        langs: [java.default],
        engine: engine.createJavaScriptRegexEngine(),
      }),
    )
  }

  return highlighterPromise
}

/** 使用共享 Shiki 实例高亮 Java 代码，避免每次打开 tab 重复初始化。 */
export async function highlightJavaCode(code: string): Promise<string> {
  const highlighter = await getHighlighter()
  return highlighter.codeToHtml(code, {
    lang: 'java',
    theme: 'github-dark',
  })
}
