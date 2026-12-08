---
title: Designing Offline-First Android Apps with Room, StateFlow, and WorkManager
date: 2026-09-21
category: Architecture
tags: [android, architecture, kotlin, coroutines]
readTime: 9 min read
summary: Building a single-source-of-truth sync architecture where UI screens observe Room continuously and mutations survive poor cellular networks.
---

Mobile networks fail in the least convenient moments: inside elevators, underground transit, or rural highways. An offline-first architecture treats the local database—not the REST response—as the single source of truth for the UI.

## Single Source of Truth Data Flow

Every screen reads exclusively from Room via `Flow<T>`. Network requests never return display models directly to the `ViewModel`; instead, they fetch remote payloads, map them into entities, and upsert them into SQLite inside a transaction. Room automatically emits the updated snapshot to any active collector.

```kotlin
@Dao
interface NoteDao {
    @Query("SELECT * FROM notes WHERE deleted = 0 ORDER BY updated_at DESC")
    fun observeActiveNotes(): Flow<List<NoteEntity>>

    @Upsert
    suspend fun upsertAll(notes: List<NoteEntity>)

    @Query("SELECT * FROM notes WHERE sync_state != 'SYNCED'")
    suspend fun getPendingMutations(): List<NoteEntity>
}
```

## Modeling Sync State Explicitly

Avoid boolean flags like `isDirty: Boolean`. A three-state enum captures in-flight work and prevents duplicate uploads when the user edits a note while an earlier sync is still executing:

```kotlin
enum class SyncState {
    SYNCED,
    PENDING_UPLOAD,
    PENDING_DELETE
}

@Entity(tableName = "notes")
data class NoteEntity(
    @PrimaryKey val id: String,
    val title: String,
    val body: String,
    @ColumnInfo(name = "updated_at") val updatedAtEpochMs: Long,
    @ColumnInfo(name = "sync_state") val syncState: SyncState,
    val deleted: Boolean = false
)
```

## Reliable Background Sync with WorkManager

When a user edits or creates an item offline, write it to Room immediately with `SyncState.PENDING_UPLOAD`, then enqueue a unique `OneTimeWorkRequest` constrained to `NetworkType.CONNECTED`. Using `ExistingWorkPolicy.APPEND_OR_REPLACE` coalesces bursts of rapid edits into a single efficient batch sync.

```kotlin
class SyncNotesWorker @AssistedInject constructor(
    @Assisted appContext: Context,
    @Assisted workerParams: WorkerParameters,
    private val noteRepository: NoteRepository
) : CoroutineWorker(appContext, workerParams) {

    override suspend fun doWork(): Result {
        return when (noteRepository.syncPendingMutations()) {
            SyncOutcome.Success -> Result.success()
            SyncOutcome.TransientError -> Result.retry()
            SyncOutcome.AuthExpired -> Result.failure()
        }
    }
}
```

## Handling Conflict Resolution Cleanly

For most collaborative or multi-device personal apps, a **field-level last-write-wins** strategy using server-assigned logical timestamps avoids clobbering unrelated fields. Keep the conflict resolver as a pure Kotlin function in `:core:sync` so you can verify edge cases with fast JVM unit tests before touching Android instrumentation.
