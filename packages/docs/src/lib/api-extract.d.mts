export interface ApiMember {
  name: string
  type: string
  optional: boolean
  doc: string
  default?: string
  members?: ApiMember[]
}

export interface ApiEntry {
  name: string
  /** npm package, e.g. `@react-slides/core` */
  pkg: string
  kind: 'component' | 'hook' | 'function' | 'interface' | 'type' | 'class' | 'const'
  doc: string
  signature: string
  /** Heading for `members`: Props, Returns, Options or Members. */
  membersLabel?: string
  members?: ApiMember[]
}

export function getApi(): ApiEntry[]
export function getApiNames(): Set<string>
