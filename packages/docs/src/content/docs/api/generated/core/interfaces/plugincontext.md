---
title: "core · plugincontext"
editUrl: false
---

[**@react-slides/core**](../)

***

[@react-slides/core](../) / PluginContext

# Interface: PluginContext

Defined in: types.ts:82

## Methods

### getState()

> **getState**(): [`PresentationState`](presentationstate)

Defined in: types.ts:83

#### Returns

[`PresentationState`](presentationstate)

***

### on()

> **on**(`event`, `handler`): `void`

Defined in: types.ts:84

#### Parameters

##### event

`"slideChange"` \| `"stepChange"` \| `"modeChange"`

##### handler

(`e`) => `void`

#### Returns

`void`

***

### registerControl()

> **registerControl**(`adapter`): `void`

Defined in: types.ts:85

#### Parameters

##### adapter

[`ControlAdapter`](controladapter)

#### Returns

`void`

***

### registerRenderer()

> **registerRenderer**(`name`, `renderer`): `void`

Defined in: types.ts:86

#### Parameters

##### name

`string`

##### renderer

`ComponentType`

#### Returns

`void`
