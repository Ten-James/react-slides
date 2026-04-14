---
title: "viewer · presentationviewerprops"
editUrl: false
---

[**@react-slides/viewer**](../)

***

[@react-slides/viewer](../) / PresentationViewerProps

# Interface: PresentationViewerProps

Defined in: viewer/src/components/PresentationViewer.tsx:6

## Extends

- `PresentationProps`

## Properties

### children

> **children**: `ReactNode`

Defined in: core/dist/types.d.ts:88

#### Inherited from

`PresentationProps.children`

***

### className?

> `optional` **className?**: `string`

Defined in: viewer/src/components/PresentationViewer.tsx:8

***

### controls?

> `optional` **controls?**: `ControlAdapter`[]

Defined in: core/dist/types.d.ts:90

#### Inherited from

`PresentationProps.controls`

***

### onSlideChange?

> `optional` **onSlideChange?**: (`e`) => `void`

Defined in: core/dist/types.d.ts:91

#### Parameters

##### e

`NavigationEvent`

#### Returns

`void`

#### Inherited from

`PresentationProps.onSlideChange`

***

### onStepChange?

> `optional` **onStepChange?**: (`e`) => `void`

Defined in: core/dist/types.d.ts:92

#### Parameters

##### e

`NavigationEvent`

#### Returns

`void`

#### Inherited from

`PresentationProps.onStepChange`

***

### plugins?

> `optional` **plugins?**: `Plugin`[]

Defined in: core/dist/types.d.ts:89

#### Inherited from

`PresentationProps.plugins`

***

### slideStyle?

> `optional` **slideStyle?**: `CSSProperties`

Defined in: core/dist/types.d.ts:97

#### Inherited from

`PresentationProps.slideStyle`

***

### startAt?

> `optional` **startAt?**: `object`

Defined in: core/dist/types.d.ts:93

#### slide

> **slide**: `number`

#### step?

> `optional` **step?**: `number`

#### Inherited from

`PresentationProps.startAt`

***

### style?

> `optional` **style?**: `CSSProperties`

Defined in: viewer/src/components/PresentationViewer.tsx:9

***

### viewport?

> `optional` **viewport?**: `object`

Defined in: viewer/src/components/PresentationViewer.tsx:7

#### height

> **height**: `number`

#### width

> **width**: `number`
