// Base reset + default slide typography, injected by <ThemeProvider> unless
// `reset={false}`. The build also writes it to dist/reset.css, exported as
// `@react-slides/themes/reset.css` for manual import.
export const resetCss = `/* @react-slides/themes base reset + default slide typography */

/* ===== Global Reset ===== */

*,
*::before,
*::after {
  box-sizing: border-box;
}

* {
  margin: 0;
  padding: 0;
}

html,
body {
  height: 100%;
}

/* ===== Theme Root ===== */

:where([data-theme]) {
  background: var(--rs-bg);
  color: var(--rs-fg);
  font-family: var(--rs-font-body);
  font-size: var(--rs-font-size-body);
  line-height: 1.6;
}

/* ===== Fragment Transitions ===== */

:where([data-fragment]) {
  transition: var(--rs-fragment-transition);
}

/* ============================================================
   Everything below is scoped to [data-slide] so styles only
   apply inside slides and never leak into surrounding UI.
   :where() keeps the scope out of the specificity, so your own
   selectors (e.g. ".title h2", "ul.clean") override these.
   ============================================================ */

/* ----- Headings ----- */

:where([data-slide]) h1,
:where([data-slide]) h2,
:where([data-slide]) h3,
:where([data-slide]) h4,
:where([data-slide]) h5,
:where([data-slide]) h6 {
  font-family: var(--rs-font-heading);
  line-height: 1.2;
  overflow-wrap: break-word;
  color: var(--rs-fg);
}

:where([data-slide]) h1 {
  font-size: var(--rs-font-size-h1);
  font-weight: 700;
  margin-bottom: 1.5rem;
  letter-spacing: -0.02em;
}

:where([data-slide]) h2 {
  font-size: var(--rs-font-size-h2);
  font-weight: 600;
  margin-bottom: 1.25rem;
}

:where([data-slide]) h3 {
  font-size: var(--rs-font-size-h3);
  font-weight: 600;
  margin-bottom: 1rem;
}

:where([data-slide]) h4,
:where([data-slide]) h5,
:where([data-slide]) h6 {
  font-weight: 600;
  margin-bottom: 0.75rem;
}

/* ----- Paragraphs ----- */

:where([data-slide]) p {
  font-family: var(--rs-font-body);
  font-size: var(--rs-font-size-body);
  line-height: 1.6;
  color: var(--rs-fg);
  margin-bottom: 1rem;
  overflow-wrap: break-word;
}

/* ----- Lists ----- */

:where([data-slide]) ul,
:where([data-slide]) ol {
  margin: 0.5rem 0;
  padding-left: 1.5em;
  color: var(--rs-fg);
}

:where([data-slide]) ul {
  list-style-type: disc;
}

:where([data-slide]) ol {
  list-style-type: decimal;
}

:where([data-slide]) li {
  margin-bottom: 0.5rem;
  line-height: 1.6;
}

:where([data-slide]) li:last-child {
  margin-bottom: 0;
}

/* Nested lists */
:where([data-slide]) ul ul,
:where([data-slide]) ol ol,
:where([data-slide]) ul ol,
:where([data-slide]) ol ul {
  margin: 0.25rem 0;
  font-size: 0.95em;
}

:where([data-slide]) ul ul {
  list-style-type: circle;
}

:where([data-slide]) ul ul ul {
  list-style-type: square;
}

:where([data-slide]) ol ol {
  list-style-type: lower-alpha;
}

:where([data-slide]) ol ol ol {
  list-style-type: lower-roman;
}

/* ----- Inline Elements ----- */

:where([data-slide]) strong,
:where([data-slide]) b {
  font-weight: 600;
  color: var(--rs-fg);
}

:where([data-slide]) em,
:where([data-slide]) i {
  font-style: italic;
}

:where([data-slide]) code {
  font-family: var(--rs-font-code);
  font-size: 0.9em;
  background: var(--rs-code-bg);
  border-radius: calc(var(--rs-radius) / 2);
  padding: 0.15em 0.4em;
}

:where([data-slide]) a {
  color: var(--rs-accent);
  text-decoration: none;
  transition: color 0.15s ease, text-decoration 0.15s ease;
}

:where([data-slide]) a:hover,
:where([data-slide]) a:focus-visible {
  text-decoration: underline;
}

:where([data-slide]) mark {
  background: var(--rs-highlight-bg);
  color: inherit;
  padding: 0.1em 0.3em;
  border-radius: calc(var(--rs-radius) / 2);
}

:where([data-slide]) small {
  font-size: 0.85em;
  color: var(--rs-muted);
}

:where([data-slide]) kbd {
  font-family: var(--rs-font-code);
  font-size: 0.85em;
  background: var(--rs-code-bg);
  border: 1px solid var(--rs-border);
  border-radius: calc(var(--rs-radius) / 2);
  padding: 0.15em 0.4em;
  box-shadow: 0 1px 0 var(--rs-border);
  text-transform: capitalize;
  white-space: nowrap;
}

:where([data-slide]) samp {
  font-family: var(--rs-font-code);
  font-size: var(--rs-font-size-code);
}

:where([data-slide]) abbr[title] {
  text-decoration: underline dotted;
  cursor: help;
}

:where([data-slide]) del,
:where([data-slide]) s {
  text-decoration: line-through;
  opacity: 0.7;
}

:where([data-slide]) ins {
  text-decoration: underline;
}

:where([data-slide]) sub,
:where([data-slide]) sup {
  font-size: 0.75em;
  line-height: 0;
  position: relative;
  vertical-align: baseline;
}

:where([data-slide]) sup {
  top: -0.5em;
}

:where([data-slide]) sub {
  bottom: -0.25em;
}

/* ----- Block: Pre / Code Blocks ----- */

:where([data-slide]) pre {
  font-family: var(--rs-font-code);
  font-size: var(--rs-font-size-code);
  background: var(--rs-code-bg);
  border-radius: var(--rs-radius);
  padding: 1.5em;
  overflow-x: auto;
  line-height: 1.5;
  margin-bottom: 1rem;
  -webkit-overflow-scrolling: touch;
}

:where([data-slide]) pre code {
  background: none;
  padding: 0;
  font-size: inherit;
  border-radius: 0;
}

/* ----- Block: Blockquote ----- */

:where([data-slide]) blockquote {
  border-left: 4px solid var(--rs-accent);
  padding: 0.75em 1.25em;
  color: var(--rs-muted);
  font-style: italic;
  margin: 1rem 0;
}

:where([data-slide]) blockquote p {
  margin-bottom: 0.5rem;
}

:where([data-slide]) blockquote p:last-child {
  margin-bottom: 0;
}

:where([data-slide]) blockquote cite {
  display: block;
  margin-top: 0.5rem;
  font-size: 0.85em;
  font-style: normal;
  opacity: 0.8;
}

/* ----- Block: Horizontal Rule ----- */

:where([data-slide]) hr {
  border: none;
  border-top: 1px solid var(--rs-border);
  margin: 1.5em 0;
}

/* ----- Block: Table ----- */

:where([data-slide]) table {
  border-collapse: collapse;
  width: 100%;
  margin: 1rem 0;
  font-size: 0.95em;
}

:where([data-slide]) th,
:where([data-slide]) td {
  border: 1px solid var(--rs-border);
  padding: 0.6em 0.85em;
  text-align: left;
}

:where([data-slide]) th {
  font-weight: 600;
  background: var(--rs-code-bg);
}

:where([data-slide]) thead th {
  border-bottom-width: 2px;
}

:where([data-slide]) tbody tr:nth-child(even) {
  background: color-mix(in srgb, var(--rs-code-bg) 40%, transparent);
}

:where([data-slide]) caption {
  font-size: 0.85em;
  color: var(--rs-muted);
  padding: 0.5em 0;
  caption-side: bottom;
  text-align: left;
}

/* ----- Images & Media ----- */

:where([data-slide]) img,
:where([data-slide]) picture,
:where([data-slide]) video,
:where([data-slide]) canvas,
:where([data-slide]) svg {
  display: block;
  max-width: 100%;
  border-radius: var(--rs-radius);
}

:where([data-slide]) img {
  height: auto;
}

:where([data-slide]) figure {
  margin: 1rem 0;
}

:where([data-slide]) figcaption {
  font-size: 0.85em;
  color: var(--rs-muted);
  margin-top: 0.5rem;
}

/* ----- Details / Summary ----- */

:where([data-slide]) details {
  margin: 1rem 0;
  border: 1px solid var(--rs-border);
  border-radius: var(--rs-radius);
  padding: 0.75em 1em;
}

:where([data-slide]) summary {
  font-weight: 600;
  cursor: pointer;
}

:where([data-slide]) details[open] summary {
  margin-bottom: 0.5rem;
}

/* ----- Definition List ----- */

:where([data-slide]) dl {
  margin: 0.5rem 0;
}

:where([data-slide]) dt {
  font-weight: 600;
  margin-top: 0.75rem;
}

:where([data-slide]) dt:first-child {
  margin-top: 0;
}

:where([data-slide]) dd {
  margin-left: 1.5em;
  margin-bottom: 0.5rem;
  color: var(--rs-muted);
}

/* ----- Last-child margin collapse ----- */
/* Remove trailing margins on the last visible child so slides
   don't have unwanted extra space at the bottom.               */

:where([data-slide]) > :last-child,
:where([data-slide]) > * > :last-child {
  margin-bottom: 0;
}
`
