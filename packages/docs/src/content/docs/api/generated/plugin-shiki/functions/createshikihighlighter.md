---
title: "plugin-shiki · createshikihighlighter"
editUrl: false
---

[**@react-slides/plugin-shiki**](../)

***

[@react-slides/plugin-shiki](../) / createShikiHighlighter

# Function: createShikiHighlighter()

> **createShikiHighlighter**(`config?`): `Promise`\<`ComponentType`\<`HighlighterProps`\>\>

Defined in: create-shiki-highlighter.tsx:18

Factory function that creates a pre-initialized Shiki highlighter component.

Call once at app level, then pass the returned component to CodeStepper.

```ts
const MyHighlighter = await createShikiHighlighter({
  theme: 'one-dark-pro',
  langs: ['typescript', 'rust'],
})
```

## Parameters

### config?

[`ShikiConfig`](../interfaces/shikiconfig)

## Returns

`Promise`\<`ComponentType`\<`HighlighterProps`\>\>
