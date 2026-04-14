---
title: "core · presentationaction"
editUrl: false
---

[**@react-slides/core**](../)

***

[@react-slides/core](../) / PresentationAction

# Type Alias: PresentationAction

> **PresentationAction** = \{ `type`: `"NEXT"`; \} \| \{ `type`: `"PREV"`; \} \| \{ `slide`: `number`; `step?`: `number`; `type`: `"GOTO"`; \} \| \{ `mode`: [`PresentationMode`](presentationmode); `type`: `"SET_MODE"`; \} \| \{ `slideId`: `string`; `type`: `"REGISTER_SLIDE"`; \} \| \{ `slideId`: `string`; `type`: `"UNREGISTER_SLIDE"`; \} \| \{ `slideIndex`: `number`; `steps`: `number`; `type`: `"UPDATE_SLIDE_STEPS"`; \}

Defined in: state-machine.ts:5
