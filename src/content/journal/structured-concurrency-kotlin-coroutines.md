---
title: Structured Concurrency in Practice: Cancellation, Supervisors, and Exception Boundaries
date: 2026-10-29
category: Kotlin Coroutines
tags: [kotlin, coroutines, architecture]
readTime: 7 min read
summary: Practical patterns for keeping coroutine trees predictable in Android ViewModels and repositories without accidentally swallowing CancellationException.
---

Structured concurrency guarantees that no coroutine silently outlives the scope that launched it. Yet in real Android codebases, two anti-patterns routinely undermine that guarantee: catching `Exception` broadly inside `suspend` functions, and mixing `Job()` with `SupervisorJob()` in the wrong place.

## Never Swallow CancellationException

Kotlin signals coroutine cancellation by throwing `CancellationException` at the next suspension point. When a repository wraps a network call in a generic `try { ... } catch (e: Exception)` block and returns `Result.failure(e)`, it accidentally intercepts cancellation and prevents the parent coroutine from unwinding cleanly.

```kotlin
suspend inline fun <T> runSuspendCatching(
    crossinline block: suspend () -> T
): Result<T> = try {
    Result.success(block())
} catch (cancellation: CancellationException) {
    throw cancellation
} catch (throwable: Throwable) {
    Result.failure(throwable)
}
```

Using a dedicated `runSuspendCatching` helper across your data layer ensures cooperative cancellation always propagates while still converting I/O and serialization failures into typed domain results.

## The SupervisorJob Trap in `coroutineScope`

A surprisingly common mistake is passing `SupervisorJob()` directly into `launch(SupervisorJob())` or `withContext(SupervisorJob())`. Because `SupervisorJob()` creates a detached root job with no parent, it **breaks structured concurrency**—cancelling the enclosing `viewModelScope` will no longer cancel the child coroutine.

Instead, use `supervisorScope { ... }` when sibling child coroutines should fail independently while still respecting parent cancellation:

```kotlin
class DashboardRepository(
    private val profileApi: ProfileApi,
    private val metricsApi: MetricsApi
) {
    suspend fun loadOverview(userId: String): DashboardSnapshot = supervisorScope {
        val profileDeferred = async {
            runSuspendCatching { profileApi.fetchProfile(userId) }
        }
        val metricsDeferred = async {
            runSuspendCatching { metricsApi.fetchMetrics(userId) }
        }

        DashboardSnapshot(
            profile = profileDeferred.await().getOrNull(),
            metrics = metricsDeferred.await().getOrElse { Metrics.Empty }
        )
    }
}
```

## Designing Clean Application-Scoped Coroutines

Sometimes work must outlive a single `ViewModel`—for example, flushing analytics events or committing a local draft after the user presses Back. Never use `GlobalScope` for this. Inject an explicit `@ApplicationScope CoroutineScope` created with `SupervisorJob() + Dispatchers.Default` so tests can substitute a `TestScope` and assert every pending operation completes deterministically.

```kotlin
@Module
@InstallIn(SingletonComponent::class)
object CoroutineScopesModule {

    @Provides
    @Singleton
    @ApplicationScope
    fun providesApplicationScope(
        @DefaultDispatcher dispatcher: CoroutineDispatcher
    ): CoroutineScope = CoroutineScope(SupervisorJob() + dispatcher)
}
```

Keeping dispatchers and scopes injected turns flaky asynchronous integration tests into fast, deterministic `runTest` suites that finish in milliseconds.
