---
title: Understanding Recomposition Scopes and Stability in Jetpack Compose
date: 2026-11-18
category: Jetpack Compose
tags: [compose, android, performance, kotlin]
readTime: 8 min read
summary: How the Compose compiler infers stability, why Kotlin List parameters can silently defeat skippability, and how strong skipping changes what you still need to watch.
---

When a Jetpack Compose screen drops frames during a scroll or an animation, the culprit is rarely the GPU rasterizer. More often, a parent state read is invalidating a broader recomposition scope than expected, forcing sibling composables to re-execute on every tick.

Over the past year of profiling production Android screens in Layout Inspector, three subtle stability patterns showed up again and again.

## How the Compose Compiler Decides Skippability

During compilation, the Compose compiler plugin inspects every `@Composable` function and generates metadata for its parameters. A composable can be **skipped** when all of its inputs are stable and unchanged according to `equals()`.

By default, the compiler treats primitives, `String`, function lambdas, and `data class` types whose properties are all `val` and stable as skippable. The trouble starts when a UI state model contains standard Kotlin collection interfaces (`List<T>`, `Set<T>`, `Map<K, V>`) or classes compiled in a module where the Compose compiler is not enabled.

```kotlin
// Unstable in classic mode because kotlin.collections.List is mutable-backed
data class FeedUiState(
    val title: String,
    val articles: List<ArticleSummary>,
    val isRefreshing: Boolean = false
)

@Composable
fun FeedHeader(
    state: FeedUiState,
    onRefresh: () -> Unit
) {
    // Re-executes whenever the parent recomposes if state is unstable
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(text = state.title, style = MaterialTheme.typography.titleMedium)
        IconButton(onClick = onRefresh) {
            Icon(Icons.Default.Refresh, contentDescription = "Refresh feed")
        }
    }
}
```

## Deferring State Reads to Layout and Draw

Even with Strong Skipping enabled in Kotlin 2.0+, reading rapidly changing state—such as `LazyListState.firstVisibleItemScrollOffset`—inside the composition phase will still trigger recomposition every frame.

Move scroll-driven animations down into the **layout** or **draw** phase using lambda modifiers (`Modifier.offset { }`, `Modifier.graphicsLayer { }`):

```kotlin
@Composable
fun CollapsingToolbarBackdrop(
    scrollOffsetProvider: () -> Int,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(200.dp)
            .graphicsLayer {
                val offset = scrollOffsetProvider().toFloat()
                translationY = -offset * 0.45f
                alpha = (1f - (offset / 420f)).coerceIn(0f, 1f)
            }
    )
}
```

Passing `scrollOffsetProvider: () -> Int` defers the snapshot state read until `graphicsLayer` executes during the draw phase. Composition skips entirely—zero recompositions during a 120Hz fling.

## Using Compose Compiler Metrics Before Guessing

Never annotate classes with `@Immutable` blindly. Lying to the compiler about a mutable property produces stale UI bugs that are painful to diagnose. Instead, enable compiler reports in your Gradle module and inspect `*-classes.txt` and `*-composables.txt`:

```kotlin
// build.gradle.kts
composeCompiler {
    reportsDestination = layout.buildDirectory.dir("compose_compiler")
    stabilityConfigurationFile = rootProject.layout.projectDirectory
        .file("config/compose_stability.conf")
}
```

If a domain model lives in a pure Kotlin module (`:core:model`) without the Compose compiler plugin, register its package in `compose_stability.conf` rather than pulling Compose UI dependencies into your domain layer:

```text
// config/compose_stability.conf
com.deepshukla.app.core.model.*
java.time.Instant
java.time.LocalDate
```

## Measuring the Real Win

| Metric (Pixel 8, Release Build) | Before Deferral | After Deferral |
| --- | --- | --- |
| Recomposition count (3s fling) | 142 | 0 |
| P95 Frame Duration | 14.8 ms | 6.2 ms |
| Jank Frames (> 8.3ms at 120Hz) | 19.4% | 1.1% |

> Treat stability annotations as a contract, not a performance hack. Profile first in a release build with R8 enabled, defer state reads to draw/layout where possible, and keep domain collections immutable with `kotlinx.collections.immutable` when crossing module boundaries.
