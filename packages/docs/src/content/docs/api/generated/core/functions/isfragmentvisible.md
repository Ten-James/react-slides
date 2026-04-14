---
title: "core · isfragmentvisible"
editUrl: false
---

[**@react-slides/core**](../)

***

[@react-slides/core](../) / isFragmentVisible

# Function: isFragmentVisible()

> **isFragmentVisible**(`step`, `exit`, `currentStep`): `boolean`

Defined in: utils.ts:8

Determines whether a fragment is visible at the given step.

- Array step: visible only when currentStep is one of the listed values
- Scalar step with exit: visible when currentStep >= step AND currentStep < exit
- Scalar step without exit: visible when currentStep >= step

## Parameters

### step

`number` \| `number`[]

### exit

`number` \| `undefined`

### currentStep

`number`

## Returns

`boolean`
