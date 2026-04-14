---
title: "plugin-motion · createmotionpreset"
editUrl: false
---

[**@react-slides/plugin-motion**](../)

***

[@react-slides/plugin-motion](../) / createMotionPreset

# Function: createMotionPreset()

> **createMotionPreset**(`config`): [`MotionPreset`](../interfaces/motionpreset)

Defined in: plugin-motion/src/create-motion-preset.ts:16

Factory function for creating custom MotionPreset objects.
Provides type-checking while acting as an identity function.

## Parameters

### config

[`MotionPreset`](../interfaces/motionpreset)

## Returns

[`MotionPreset`](../interfaces/motionpreset)

## Example

```ts
const bounceIn = createMotionPreset({
  hidden: { opacity: 0, scale: 0.3 },
  visible: { opacity: 1, scale: 1 },
  transition: { type: 'spring', stiffness: 500, damping: 15, bounce: 0.5 },
})
```
