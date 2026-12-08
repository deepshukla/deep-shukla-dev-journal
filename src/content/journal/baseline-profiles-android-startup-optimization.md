---
title: Cutting Cold Start Time by 38% with Baseline Profiles and Startup Benchmarks
date: 2026-08-14
category: Performance
tags: [android, performance, gradle]
readTime: 6 min read
summary: How to measure real cold start latency using Macrobenchmark, generate ART Baseline Profiles in CI, and eliminate synchronous initialization bottlenecks.
---

First impressions on Android happen in the first 700 milliseconds. When an app is freshly installed or updated from the Play Store, ART initially interprets bytecode and JIT-compiles hot paths on the fly. For Compose-heavy apps, that first cold launch pays a steep class-loading and JIT penalty unless you ship a **Baseline Profile**.

## Measure Before Optimizing with Macrobenchmark

Never optimize cold startup on a debug build—debuggable APKs disable ART optimizations and inflate timings dramatically. Create a dedicated `:benchmarks` module using the `com.android.test` Gradle plugin and benchmark `CompilationMode.None()` versus `CompilationMode.Partial()`:

```kotlin
@RunWith(AndroidJUnit4::class)
class ColdStartupBenchmark {
    @get:Rule
    val benchmarkRule = MacrobenchmarkRule()

    @Test
    fun startupWithBaselineProfile() = benchmarkRule.measureRepeated(
        packageName = "com.deepshukla.journal",
        metrics = listOf(StartupTimingMetric()),
        compilationMode = CompilationMode.Partial(),
        iterations = 10,
        startupMode = StartupMode.COLD
    ) {
        pressHome()
        startActivityAndWait()
        device.wait(Until.hasObject(By.res("home_feed_list")), 5_000)
    }
}
```

## Generating Baseline Profiles Automatically

The `androidx.baselineprofile` Gradle plugin automates collecting critical user journeys (app launch, scrolling the main feed, opening a detail screen) and outputs `baseline-prof.txt` directly into `src/release/generated/baselineProfiles`.

```kotlin
@RunWith(AndroidJUnit4::class)
class BaselineProfileGenerator {
    @get:Rule
    val rule = BaselineProfileRule()

    @Test
    fun generate() = rule.collect(
        packageName = "com.deepshukla.journal",
        includeInStartupProfile = true
    ) {
        pressHome()
        startActivityAndWait()
        val feed = device.findObject(By.res("home_feed_list"))
        feed?.fling(Direction.DOWN)
        device.waitForIdle()
    }
}
```

## Removing Hidden Main-Thread Initialization

Baseline Profiles accelerate code execution, but they cannot hide blocking disk I/O inside `Application.onCreate()`. Audit every third-party SDK registered via `ContentProvider` in the merged manifest and disable auto-initialization for non-critical SDKs using `androidx.startup`:

```xml
<provider
    android:name="androidx.startup.InitializationProvider"
    android:authorities="${applicationId}.androidx-startup"
    android:exported="false"
    tools:node="merge">
    <meta-data
        android:name="androidx.work.WorkManagerInitializer"
        android:value="androidx.startup"
        tools:node="remove" />
</provider>
```

| Cold Start Phase (Median, Mid-tier ARM64) | Baseline | Optimized |
| --- | --- | --- |
| `timeToInitialDisplayMs` | 812 ms | 498 ms |
| `timeToFullDisplayMs` | 1,140 ms | 685 ms |
| Main-thread ContentProvider init | 164 ms | 22 ms |

Combining lazy SDK initialization with automated Baseline Profiles brought median cold start time down by 38% across mid-range Android devices.
