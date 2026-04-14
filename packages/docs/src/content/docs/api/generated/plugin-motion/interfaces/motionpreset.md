---
title: "plugin-motion · motionpreset"
editUrl: false
---

[**@react-slides/plugin-motion**](../)

***

[@react-slides/plugin-motion](../) / MotionPreset

# Interface: MotionPreset

Defined in: plugin-motion/src/types.ts:5

A single animation preset defining hidden, visible, and optional exit states
for use with Framer Motion.

## Properties

### exit?

> `optional` **exit?**: `Record`\<`string`, `string` \| `number`\>

Defined in: plugin-motion/src/types.ts:11

Properties applied on exit (defaults to hidden if omitted)

***

### hidden

> **hidden**: `Record`\<`string`, `string` \| `number`\>

Defined in: plugin-motion/src/types.ts:7

Properties applied when the element is hidden / initial state

***

### transition?

> `optional` **transition?**: `Record`\<`string`, `string` \| `number`\>

Defined in: plugin-motion/src/types.ts:13

Framer Motion Transition configuration

***

### visible

> **visible**: `Record`\<`string`, `string` \| `number`\>

Defined in: plugin-motion/src/types.ts:9

Properties applied when the element is visible / animate state
