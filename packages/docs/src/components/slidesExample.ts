/**
 * Format a copy-paste-ready slides.tsx module for docs Code tabs.
 * `setup` lines go before the `return`, e.g. a hook call.
 */
export function slidesExample(imports: string, body: string, setup?: string): string {
  const indented = indentOutsideTemplates(body, '      ')
  const pre = setup ? `${indentOutsideTemplates(setup, '  ')}\n` : ''
  return `${imports.trim()}

const slides = () => {
${pre}  return (
    <>
${indented}
    </>
  )
}

export default slides`
}

/** Indent each line, except lines that continue a template literal (their text is data). */
function indentOutsideTemplates(source: string, indent: string): string {
  let inTemplate = false
  return source
    .split('\n')
    .map((line) => {
      const out = inTemplate || line.length === 0 ? line : `${indent}${line}`
      const ticks = line.replace(/\\`/g, '').split('`').length - 1
      if (ticks % 2 === 1) inTemplate = !inTemplate
      return out
    })
    .join('\n')
}
