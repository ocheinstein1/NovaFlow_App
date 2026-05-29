# NovaFlow Android App Architecture (Flutter)

NovaFlow is engineered as an offline-first, highly responsive Android application using **Flutter**. The system is built on **Clean Architecture** principles and the **MVVM (Model-View-ViewModel)** design pattern. This architecture ensures complete separation of concerns, testability, and ease of scaling.

---

## 1. Architectural Blueprint (Clean Architecture)

NovaFlow divides the codebase into three primary layers, ensuring dependencies only point inward:

```mermaid
graph TD
    subgraph Presentation Layer
        UI[Widgets/Screens] --> VM[ViewModels/StateNotifier]
    end
    
    subgraph Domain Layer
        VM --> UC[Use Cases / Interactors]
        UC --> Entity[Entities]
    end
    
    subgraph Data Layer
        UC --> RepoImpl[Repository Implementations]
        RepoImpl --> LocalDS[Local Data Sources Isar/SQLite]
        RepoImpl --> RemoteDS[Remote Data Sources GraphQL/REST]
        RepoImpl --> SyncEngine[Synchronization Engine]
    end
    
    style Domain Layer fill:#111c2d,stroke:#8083ff,stroke-width:2px;
    style Presentation Layer fill:#152031,stroke:#4cd7f6,stroke-width:2px;
    style Data Layer fill:#040e1f,stroke:#d3bbff,stroke-width:2px;
```

### Presentation Layer (UI & MVVM)
*   **Widgets (Views):** UI elements built with Flutter. They react to state emitted by the ViewModels and do not contain business logic.
*   **ViewModels (Controllers/State):** Implemented using **Riverpod StateNotifiers** or **BLoC**. They capture user inputs, invoke domain Use Cases, and expose immutable State objects to the Views.

### Domain Layer (Core Business Rules)
*   **Entities:** Core data models representing productivity objects (e.g., `Task`, `Goal`, `Habit`, `Reminder`). They are pure Dart objects free of external framework dependencies.
*   **Use Cases (Interactors):** Execute single, specific business actions (e.g., `CreateSmartGoal`, `RescheduleConflictTasks`, `LogHabitCompletion`).
*   **Repository Interfaces:** Define contracts for data operations. The domain layer does not know *how* data is fetched, only *what* operations are available.

### Data Layer (Data Manipulation & APIs)
*   **Repository Implementations:** Implement domain repository interfaces, coordinating data retrieval between local storage and remote networks.
*   **Data Sources:**
    *   **Local Data Source:** Accesses the local database for offline support.
    *   **Remote Data Source:** Connects to PostgreSQL via the GraphQL/REST client and triggers third-party calendar synchronizations.
*   **Data Models (DTOs):** Extends domain entities to include serialization logic (JSON, Isar bindings).

---

## 2. Directory Structure

```text
lib/
├── main.dart                      # App entry point, initializes DI and local cache
├── core/                          # Cross-cutting concerns
│   ├── theme/                     # NovaFlow design tokens (Colors, Typography, Glass effects)
│   ├── network/                   # GraphQL and REST HTTP client configurations
│   ├── error/                     # Standard failure and exception structures
│   ├── sync/                      # Background sync manager and sync queue worker
│   └── utils/                     # Helpers (date manipulations, string parsers)
├── domain/                        # Pure business logic layer
│   ├── entities/                  # Goal, Milestone, Habit, TimeBlock, Reminder
│   ├── repositories/              # Repository contracts (e.g., goal_repository.dart)
│   └── usecases/                  # Specific operations (e.g., get_optimized_schedule.dart)
├── data/                          # Data layer implementations
│   ├── models/                    # DB adapters, serializers, DTOs
│   ├── datasources/               # local/ (Isar) and remote/ (GraphQL client)
│   └── repositories/              # GoalRepositoryImpl, HabitRepositoryImpl, etc.
└── presentation/                  # UI and UI logic layer
    ├── dashboard/                 # Home dashboard screen, view models, and custom widgets
    ├── goals/                     # Goal setup, progress trackers, AI roadmap views
    ├── calendar/                  # Time-blocking calendar view, drag-and-drop widgets
    ├── habits/                    # Habit lists, completion metrics, gamified badges
    ├── analytics/                 # Focus score charts, productivity insights
    └── shared/                    # Reusable components (buttons, glass containers, bottom dock)
```

---

## 3. Offline-First & Synchronization Strategy

To deliver a premium, uninterrupted experience, NovaFlow treats the local storage as the single source of truth for the UI:

1.  **Local Caching:** We use **Isar Database** (a high-performance, embedded database for Flutter) to store tasks, goals, streaks, and calendar events locally.
2.  **State Updates:** When a user completes a habit, the UI triggers a write to Isar and updates the presentation state instantly. The action completes with zero latency.
3.  **Sync Queue:** A background sync worker logs all modifications (writes, updates, deletes) in a local `SyncQueue` table.
4.  **Synchronization Engine:**
    *   **Online Trigger:** When network connectivity is restored, the `SyncEngine` reads the local queue and fires sequential GraphQL mutations to the backend.
    *   **Conflict Resolution:** Last-write-wins is the default rule. For calendar events, the system compares timestamps and prompts the user or invokes the AI reschedule agent if a timeline overlap occurs.
    *   **Background sync:** Uses Android's `WorkManager` to run periodic syncing in the background even if the app is closed.

---

## 4. State Management & Dependency Injection

*   **State Management:** **Riverpod** is selected for its compile-time safety and clean separation. ViewModels extend `StateNotifier<AsyncValue<T>>` to handle loading, success, and error states gracefully.
*   **Dependency Injection:** Managed via **GetIt** (service locator) for register-once singletons (network clients, local database instances) or Riverpod providers.

```dart
// Example of a Riverpod StateNotifier for Habit Tracking
class HabitListNotifier extends StateNotifier<AsyncValue<List<Habit>>> {
  final GetHabitsUseCase getHabits;
  final CompleteHabitUseCase completeHabit;

  HabitListNotifier({required this.getHabits, required this.completeHabit}) 
      : super(const AsyncValue.loading()) {
    loadHabits();
  }

  Future<void> loadHabits() async {
    state = const AsyncValue.loading();
    final result = await getHabits();
    result.fold(
      (failure) => state = AsyncValue.error(failure.message, StackTrace.current),
      (habits) => state = AsyncValue.data(habits),
    );
  }

  Future<void> toggleHabit(String id) async {
    // Perform optimistic UI update
    if (state is AsyncData<List<Habit>>) {
      final currentList = state.value!;
      final updatedList = currentList.map((h) {
        if (h.id == id) return h.copyWith(isCompleted: !h.isCompleted);
        return h;
      }).toList();
      state = AsyncValue.data(updatedList);
    }
    
    // Process backend save & local db write
    await completeHabit(id);
  }
}
```
