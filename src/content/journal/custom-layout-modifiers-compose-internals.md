---
title: Writing Custom Layout Modifiers and SubcomposeLayout Without Jank
date: 2026-06-11
category: Jetpack Compose
tags: [compose, kotlin, performance]
readTime: 6 min read
summary: When to use Modifier.layout, custom Layout composables, and IntrinsicSize instead of reaching prematurely for SubcomposeLayout.
---

Jetpack Compose enforces a single-pass measurement rule: every child can be measured only once per layout pass. That constraint is what makes Compose layouts O(n) instead of O(2^n) like deeply nested `RelativeLayout` trees in the View system.

When engineers hit a layout that needs to know one child's size before sizing another, the instinct is often to reach straight for `SubcomposeLayout`. Before paying its overhead, check whether a simpler primitive solves the problem cleanly.

## Reach for `Modifier.layout` for Single-Element Adjustments

If you only need to adjust how a single composable reports its measured bounds—for example, aligning a badge or bleeding a divider past parent padding—`Modifier.layout` is lightweight and allocation-free:

```kotlin
fun Modifier.fullBleedHorizontal(parentHorizontalPadding: Dp): Modifier =
    layout { measurable, constraints ->
        val extraPx = parentHorizontalPadding.roundToPx() * 2
        val widenedConstraints = constraints.offset(horizontal = extraPx)
        val placeable = measurable.measure(widenedConstraints)

        layout(placeable.width, placeable.height) {
            placeable.placeRelative(x = 0, y = 0)
        }
    }
```

## Multi-Child Layouts with `Layout` and `layoutId`

When coordinating multiple children (such as a responsive metadata row that stacks vertically when labels exceed the available width), use `Layout` with `Modifier.layoutId(...)` rather than `SubcomposeLayout`:

```kotlin
@Composable
fun AdaptiveMetricRow(
    label: @Composable () -> Unit,
    value: @Composable () -> Unit,
    modifier: Modifier = Modifier
) {
    Layout(
        content = {
            Box(Modifier.layoutId("label")) { label() }
            Box(Modifier.layoutId("value")) { value() }
        },
        modifier = modifier
    ) { measurables, constraints ->
        val loose = constraints.copy(minWidth = 0)
        val labelPlaceable = measurables.first { it.layoutId == "label" }.measure(loose)
        val valuePlaceable = measurables.first { it.layoutId == "value" }.measure(loose)

        val fitsSingleRow = labelPlaceable.width + valuePlaceable.width + 16.dp.roundToPx() <= constraints.maxWidth
        if (fitsSingleRow) {
            val height = maxOf(labelPlaceable.height, valuePlaceable.height)
            layout(constraints.maxWidth, height) {
                labelPlaceable.placeRelative(0, (height - labelPlaceable.height) / 2)
                valuePlaceable.placeRelative(
                    constraints.maxWidth - valuePlaceable.width,
                    (height - valuePlaceable.height) / 2
                )
            }
        } else {
            val gap = 4.dp.roundToPx()
            val height = labelPlaceable.height + gap + valuePlaceable.height
            layout(constraints.maxWidth, height) {
                labelPlaceable.placeRelative(0, 0)
                valuePlaceable.placeRelative(0, labelPlaceable.height + gap)
            }
        }
    }
}
```

## When `SubcomposeLayout` Is Actually Necessary

Reserve `SubcomposeLayout` for cases where **composition itself** depends on measurement constraints—such as `LazyColumn` (which composes only visible items) or `Scaffold` (which measures the top/bottom bars before supplying `PaddingValues` to the body). For pure geometry, `Layout` and `IntrinsicSize` stay faster and keep your frame budget predictable.
