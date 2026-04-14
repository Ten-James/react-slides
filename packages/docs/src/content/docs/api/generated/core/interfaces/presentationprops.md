---
title: "core · presentationprops"
editUrl: false
---

[**@react-slides/core**](../)

***

[@react-slides/core](../) / PresentationProps

# Interface: PresentationProps

Defined in: types.ts:114

## Properties

### children

> **children**: `ReactNode`

Defined in: types.ts:115

***

### controls?

> `optional` **controls?**: [`ControlAdapter`](controladapter)[]

Defined in: types.ts:117

***

### onSlideChange?

> `optional` **onSlideChange?**: (`e`) => `void`

Defined in: types.ts:118

#### Parameters

##### e

[`NavigationEvent`](navigationevent)

#### Returns

`void`

***

### onStepChange?

> `optional` **onStepChange?**: (`e`) => `void`

Defined in: types.ts:119

#### Parameters

##### e

[`NavigationEvent`](navigationevent)

#### Returns

`void`

***

### plugins?

> `optional` **plugins?**: [`Plugin`](plugin)[]

Defined in: types.ts:116

***

### slideStyle?

> `optional` **slideStyle?**: `CSSProperties`

Defined in: types.ts:121

***

### startAt?

> `optional` **startAt?**: `object`

Defined in: types.ts:120

#### slide

> **slide**: `number`

#### step?

> `optional` **step?**: `number`
