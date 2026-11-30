const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${String(c.charCodeAt(0))};`)

/** Escapes plain text and turns `backticked` spans into <code>. */
export const inlineCode = (text: string) =>
  esc(text).replace(/`([^`]+)`/g, (_, code: string) => `<code>${code}</code>`)
