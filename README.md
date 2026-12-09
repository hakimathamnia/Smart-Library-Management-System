# Smart Library Management System

Library management system written in **TypeScript** with Object-Oriented Design: three subsystems (users, books, borrowing), an abstract `User` class with two specialised users, and three design patterns (**Factory**, **Singleton**, **Observer**).

Author: Hakim Athamnia – [github.com/hakimathamnia](https://github.com/hakimathamnia)

## Run it

Requirements: Node.js 20 or later.

```bash
npm install
npm start          # demo scenario (src/main.ts)
npm test           # 13 unit tests
npm run typecheck  # strict TypeScript check
```

## Subsystems

| Subsystem | Classes | Responsibility |
| --- | --- | --- |
| User management | `User` (abstract), `Student`, `Teacher`, `UserFactory`, `UserManager` | create and store the members, each type with its own rules |
| Book management | `Book`, `BookCatalog` | catalogue, availability, search by title |
| Borrowing system | `BorrowTransaction`, `BorrowingService` | borrow / return, limits, due dates, overdue detection, history |
| Notifications | `OverdueObserver`, `NotificationService` | tell the users when one of their books is overdue |
| Entry point | `LibrarySystem` | single object used by the application, delegates to the subsystems |

```
src/
├── users/          User, Student, Teacher, UserFactory, UserManager
├── books/          Book, BookCatalog
├── borrowing/      BorrowTransaction, BorrowingService
├── notifications/  OverdueObserver, NotificationService
├── library/        LibrarySystem
├── errors/         LibraryError
├── index.ts        public exports
└── main.ts         demo scenario
tests/              unit tests (node:test)
```

## Class diagram

The diagram below is written in Mermaid (rendered by GitHub). The same diagram is also available as an image: [docs/class-diagram.png](docs/class-diagram.png).

```mermaid
classDiagram
    direction LR

    class OverdueObserver {
        <<interface>>
        +update(notice) void
    }

    class User {
        <<abstract>>
        +id: string
        +name: string
        +email: string
        -notifications: string[]
        +getMaxBooks() number*
        +getLoanDays() number*
        +getType() UserType*
        +update(notice) void
        +getNotifications() string[]
    }
    class Student {
        +getMaxBooks() 3
        +getLoanDays() 14
    }
    class Teacher {
        +getMaxBooks() 10
        +getLoanDays() 30
    }
    class UserFactory {
        +createUser(type, name, email) User$
    }
    class UserManager {
        -users: Map
        +addUser(type, name, email) User
        +getUser(id) User
    }

    class Book {
        +isbn: string
        +title: string
        +author: string
        -available: boolean
        +markBorrowed() void
        +markReturned() void
    }
    class BookCatalog {
        -books: Map
        +addBook(isbn, title, author) Book
        +getAvailableBooks() Book[]
        +searchByTitle(text) Book[]
    }

    class BorrowTransaction {
        +user: User
        +book: Book
        +borrowDate: Date
        +dueDate: Date
        -returnDate: Date
        -overdueNotified: boolean
        +isOverdue(today) boolean
        +daysLate(date) number
    }
    class BorrowingService {
        -transactions: BorrowTransaction[]
        +borrow(user, book, date) BorrowTransaction
        +return(user, book, date) BorrowTransaction
        +getOverdueTransactions(today) BorrowTransaction[]
    }

    class NotificationService {
        -observers: Map
        +subscribe(userId, observer) void
        +unsubscribe(userId) void
        +notifyOverdue(transactions, today) number
    }

    class LibrarySystem {
        <<singleton>>
        -instance: LibrarySystem$
        -LibrarySystem()
        +getInstance() LibrarySystem$
        +addUser(type, name, email) User
        +addBook(isbn, title, author) Book
        +borrowBook(userId, isbn, date) BorrowTransaction
        +returnBook(userId, isbn, date) BorrowTransaction
        +getBorrowedBooks(userId) Book[]
        +subscribeToNotifications(userId) void
        +checkOverdueBooks(today) BorrowTransaction[]
    }

    OverdueObserver <|.. User
    User <|-- Student
    User <|-- Teacher
    UserFactory ..> Student : creates
    UserFactory ..> Teacher : creates
    UserManager --> UserFactory : uses
    UserManager o-- User
    BookCatalog o-- Book
    BorrowingService o-- BorrowTransaction
    BorrowTransaction --> User
    BorrowTransaction --> Book
    NotificationService o-- OverdueObserver
    LibrarySystem *-- UserManager
    LibrarySystem *-- BookCatalog
    LibrarySystem *-- BorrowingService
    LibrarySystem *-- NotificationService
```

## Design patterns

### Factory – `UserFactory`

`UserManager` asks the factory for a user of a given type: `UserFactory.createUser("student", name, email)`. Only the factory knows the concrete classes `Student` and `Teacher`, and it also gives each user an id with a prefix (`S-001`, `T-003`). Adding a new type of member (for example `Staff`) means writing the subclass and adding one case to the factory; the borrowing code does not change.

### Singleton – `LibrarySystem`

The constructor is `private` and the instance is kept in a `static` field, so `LibrarySystem.getInstance()` always returns the same library. TypeScript refuses `new LibrarySystem()` at compile time (this is checked in the tests with `@ts-expect-error`). `resetInstance()` exists only so that each test starts with an empty library.

### Observer – `NotificationService` and `OverdueObserver`

`User` implements the `OverdueObserver` interface. A user who calls `subscribeToNotifications()` is registered in the `NotificationService`. When `checkOverdueBooks(date)` finds late loans, the service calls `update()` only on the user who borrowed each book.

The "overdue" flag of the instructions is `overdueNotified` in `BorrowTransaction`: once a delay has been reported, it is not sent again at the next check. Users who did not subscribe are not notified, but their late loans are still returned by `checkOverdueBooks()`.

## OOP principles used

- **Abstraction**: `User` defines what every member can do, without saying how many books or how long.
- **Inheritance and polymorphism**: `Student` and `Teacher` override `getMaxBooks()` and `getLoanDays()`. `BorrowTransaction` computes the due date with `user.getLoanDays()` and `BorrowingService` checks `user.getMaxBooks()`, without testing the type of user.
- **Encapsulation**: the availability of a `Book` is `private` and only changes through `markBorrowed()` / `markReturned()`; the collections of the subsystems are private, and `getNotifications()` returns a copy.
- **Single responsibility**: each subsystem has one job, and `LibrarySystem` only delegates (it acts as a facade over the subsystems).
- **Errors**: business rules throw a `LibraryError` with a clear message, which the demo catches and displays.

## Borrowing rules

| | Student | Teacher |
| --- | --- | --- |
| Books at the same time | 3 | 10 |
| Loan duration | 14 days | 30 days |

- A book can only be borrowed by one person at a time.
- A user who has an overdue book must return it before borrowing a new one.
- Every method that depends on the date takes it as a parameter (default: today). This is how the demo and the tests simulate "two weeks later" without waiting.

## Demo output

`npm start` runs the scenario of `src/main.ts`:

```
=== 1. Singleton ===
  getInstance() returns the same object: true

=== 2. Users created by the UserFactory ===
  Amina Belkacem (student, S-001) -> max 3 books, 14 days
  Yacine Haddad (student, S-002) -> max 3 books, 14 days
  Karim Benali (teacher, T-003) -> max 10 books, 30 days

=== 3. Books ===
  5 books available

=== 4. Borrowing on 2026-12-01 ===
  Amina Belkacem borrows "Clean Code" by Robert C. Martin, due 2026-12-15
  Amina Belkacem borrows "Design Patterns" by Erich Gamma et al., due 2026-12-15
  Amina Belkacem borrows "Programming TypeScript" by Boris Cherny, due 2026-12-15
  Karim Benali borrows "Introduction to Algorithms" by Thomas H. Cormen et al., due 2026-12-31
  Yacine asks for Clean Code:
  ✗ refused: "Clean Code" is already borrowed
  Amina asks for a 4th book:
  ✗ refused: Amina Belkacem already has 3 book(s), the limit for a student is 3

=== 5. Borrowed books ===
  Amina Belkacem: Clean Code, Design Patterns, Programming TypeScript
  Yacine Haddad: none
  Karim Benali: Introduction to Algorithms

=== 6. Return on 2026-12-10 ===
  Amina returns "Programming TypeScript" by Boris Cherny (0 day(s) late)
  Yacine borrows Programming TypeScript

=== 7. Notifications (Observer) ===
  Amina and Karim Benali subscribed, Yacine did not
  Check on 2026-12-20: 2 overdue loan(s)
  📩 Amina Belkacem: "Clean Code" was due on 2026-12-15 (5 day(s) late)
  📩 Amina Belkacem: "Design Patterns" was due on 2026-12-15 (5 day(s) late)
  Second check the same day:
  Amina still has 2 notification(s), no duplicate
  Amina wants to borrow Effective Java:
  ✗ refused: Amina Belkacem must return the overdue book(s) before borrowing a new one

=== 8. Back to normal ===
  Amina returned her books and borrows "Effective Java" by Joshua Bloch
  History of Amina: 4 loan(s)
```

## Tests

`npm test` runs 13 tests with the Node.js test runner:

- the factory creates the right class with the right rules, and refuses an empty name or an unknown type
- `getInstance()` always returns the same library, and the constructor cannot be called
- add users and books, refuse duplicate emails and ISBNs
- borrow and return, due date, availability, history
- a book cannot be borrowed twice, limit of 3 for a student while a teacher can continue
- returning a book that the user does not have is refused
- overdue notification sent once, only to subscribed users, and not to a teacher whose loan is still valid
- a user with an overdue book cannot borrow until it is returned
