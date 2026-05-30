/** Format a copy-paste-ready slides.tsx module for docs Code tabs. */
export function slidesExample(imports: string, body: string): string {
  const indented = body
    .split('\n')
    .map((line) => (line.length > 0 ? `      ${line}` : ''))
    .join('\n')
  return `${imports.trim()}

const slides = () => {
  return (
    <>
${indented}
    </>
  )
}

export default slides`
}
