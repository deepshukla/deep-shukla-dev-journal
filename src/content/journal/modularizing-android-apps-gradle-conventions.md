---
title: Scaling Multi-Module Android Codebases with Gradle Convention Plugins
date: 2026-07-06
category: Build Systems
tags: [gradle, architecture, android, kotlin]
readTime: 7 min read
summary: Replacing copy-pasted build.gradle.kts boilerplate with type-safe build-logic convention plugins and strict feature module boundaries.
---

Once an Android project grows past fifteen modules, maintaining consistent `compileSdk`, Kotlin compiler flags, Compose dependencies, and Hilt setup across every `build.gradle.kts` becomes error-prone. A single misaligned compiler option can quietly invalidate Gradle's build cache across the entire team.

## Why `build-logic` Beats `buildSrc`

While `buildSrc` is convenient, modifying any file inside it invalidates the build cache for every module in the repository. Moving your build conventions into an **included build** (`build-logic`) isolates build scripts and keeps incremental compilation fast.

```kotlin
// settings.gradle.kts
pluginManagement {
    includeBuild("build-logic")
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
```

## Writing a Composable Feature Convention Plugin

Each convention plugin encapsulates one clear architectural capability—for example, `deepshukla.android.feature` automatically configures Android Library settings, Jetpack Compose, Hilt, and standard test dependencies:

```kotlin
class AndroidFeatureConventionPlugin : Plugin<Project> {
    override fun apply(target: Project) {
        with(target) {
            pluginManager.apply {
                apply("deepshukla.android.library")
                apply("deepshukla.android.compose")
                apply("deepshukla.android.hilt")
            }

            dependencies {
                add("implementation", project(":core:designsystem"))
                add("implementation", project(":core:ui"))
                add("implementation", libs.findLibrary("androidx.lifecycle.runtimeCompose").get())
                add("implementation", libs.findLibrary("androidx.navigation.compose").get())
            }
        }
    }
}
```

With convention plugins in place, a feature module's `build.gradle.kts` drops from 90 lines of boilerplate to a clean 12-line declaration:

```kotlin
plugins {
    alias(libs.plugins.deepshukla.android.feature)
}

android {
    namespace = "com.deepshukla.app.feature.bookmarks"
}

dependencies {
    implementation(projects.core.data)
}
```

## Enforcing Strict Dependency Direction

Modularization only pays off when feature modules stay decoupled. Keep dependencies flowing strictly downward:

- `:app` wires navigation graphs and DI components across features.
- `:feature:*` modules depend only on `:core:*` modules—never on another `:feature:*` module.
- `:core:model` remains pure Kotlin JVM (`kotlin("jvm")`) so builds never wait on the Android Gradle Plugin.
