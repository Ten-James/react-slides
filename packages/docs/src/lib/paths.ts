const base = import.meta.env.BASE_URL.replace(/\/?$/, '/')

/** Site URL for a page id (`guide/themes` -> `/react-slides/guide/themes/`). */
export const href = (id: string) => (id === '' ? base : `${base}${id}/`)
