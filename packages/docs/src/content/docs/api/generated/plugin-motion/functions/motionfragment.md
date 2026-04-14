---
title: "plugin-motion · motionfragment"
editUrl: false
---

[**@react-slides/plugin-motion**](../)

***

[@react-slides/plugin-motion](../) / MotionFragment

# Function: MotionFragment()

> **MotionFragment**(`__namedParameters`): `ReactNode`

Defined in: plugin-motion/src/MotionFragment.tsx:47

Drop-in replacement for core's `<Fragment>` with Framer Motion animations.

Registers with SlideContext the same way the core Fragment does, then renders
a `motion.div` that animates between hidden/visible states based on the
current step index.

Animations are skipped in overview mode — all fragments render in their
visible (final) state immediately.

## Parameters

### \_\_namedParameters

[`MotionFragmentProps`](../interfaces/motionfragmentprops)

## Returns

`ReactNode`
