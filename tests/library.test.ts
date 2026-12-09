import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { LibraryError, LibrarySystem, UserFactory } from "../src/index";

const day = (iso: string) => new Date(`${iso}T10:00:00Z`);
let library: LibrarySystem;

beforeEach(() => {
  LibrarySystem.resetInstance();
  UserFactory.resetCounter();
  library = LibrarySystem.getInstance();
  for (let i = 1; i <= 5; i++) library.addBook(`isbn-${i}`, `Book ${i}`, "Author");
});

test("LibrarySystem is a singleton", () => {
  assert.equal(LibrarySystem.getInstance(), library);
  assert.equal(LibrarySystem.getInstance(), LibrarySystem.getInstance());
});

// Compile-time check: `npm run typecheck` fails if the constructor becomes public,
// because this @ts-expect-error would no longer have an error to expect.
// @ts-expect-error: the constructor of LibrarySystem is private
export const notAllowed = () => new LibrarySystem();

test("add users and books", () => {
  library.addUser("student", "Amina", "amina@school.dz");
  assert.equal(library.getUsers().length, 1);
  assert.equal(library.getAvailableBooks().length, 5);
  assert.throws(() => library.addUser("teacher", "Other", "AMINA@school.dz"), /already exists/);
  assert.throws(() => library.addBook("isbn-1", "Copy", "Author"), /already exists/);
});

test("borrow and return a book", () => {
  const amina = library.addUser("student", "Amina", "amina@school.dz");
  const loan = library.borrowBook(amina.id, "isbn-1", day("2026-12-01"));

  assert.equal(loan.dueDate.toISOString().slice(0, 10), "2026-12-15");
  assert.deepEqual(library.getBorrowedBooks(amina.id).map((b) => b.isbn), ["isbn-1"]);
  assert.equal(library.getAvailableBooks().length, 4);

  library.returnBook(amina.id, "isbn-1", day("2026-12-05"));
  assert.equal(library.getBorrowedBooks(amina.id).length, 0);
  assert.equal(library.getAvailableBooks().length, 5);
  assert.equal(library.getHistory(amina.id).length, 1);
});

test("a book cannot be borrowed twice at the same time", () => {
  const a = library.addUser("student", "Amina", "amina@school.dz");
  const b = library.addUser("student", "Yacine", "yacine@school.dz");
  library.borrowBook(a.id, "isbn-1", day("2026-12-01"));
  assert.throws(() => library.borrowBook(b.id, "isbn-1", day("2026-12-01")), /already borrowed/);
});

test("the borrowing limit depends on the user type", () => {
  const student = library.addUser("student", "Amina", "amina@school.dz");
  const teacher = library.addUser("teacher", "Karim", "karim@school.dz");
  for (let i = 1; i <= 3; i++) library.borrowBook(student.id, `isbn-${i}`, day("2026-12-01"));

  assert.throws(() => library.borrowBook(student.id, "isbn-4", day("2026-12-01")), /limit for a student is 3/);
  // the teacher can still borrow the 2 remaining books
  library.borrowBook(teacher.id, "isbn-4", day("2026-12-01"));
  library.borrowBook(teacher.id, "isbn-5", day("2026-12-01"));
  assert.equal(library.getBorrowedBooks(teacher.id).length, 2);
});

test("returning a book that was not borrowed by this user fails", () => {
  const a = library.addUser("student", "Amina", "amina@school.dz");
  const b = library.addUser("student", "Yacine", "yacine@school.dz");
  library.borrowBook(a.id, "isbn-1", day("2026-12-01"));
  assert.throws(() => library.returnBook(b.id, "isbn-1"), LibraryError);
  assert.throws(() => library.returnBook(a.id, "isbn-9"), /No book with ISBN/);
});

test("overdue books notify subscribed users once", () => {
  const student = library.addUser("student", "Amina", "amina@school.dz");
  const teacher = library.addUser("teacher", "Karim", "karim@school.dz");
  library.borrowBook(student.id, "isbn-1", day("2026-12-01")); // due 2026-12-15
  library.borrowBook(teacher.id, "isbn-2", day("2026-12-01")); // due 2026-12-31
  library.subscribeToNotifications(student.id);
  library.subscribeToNotifications(teacher.id);

  assert.equal(library.checkOverdueBooks(day("2026-12-14")).length, 0);

  const overdue = library.checkOverdueBooks(day("2026-12-20"));
  assert.equal(overdue.length, 1);
  assert.deepEqual(student.getNotifications(), ['"Book 1" was due on 2026-12-15 (5 day(s) late)']);
  assert.equal(teacher.getNotifications().length, 0);

  // a second check does not send the same notification again
  library.checkOverdueBooks(day("2026-12-21"));
  assert.equal(student.getNotifications().length, 1);
});

test("users who did not subscribe are not notified", () => {
  const student = library.addUser("student", "Amina", "amina@school.dz");
  library.borrowBook(student.id, "isbn-1", day("2026-12-01"));
  library.subscribeToNotifications(student.id);
  library.unsubscribeFromNotifications(student.id);

  assert.equal(library.checkOverdueBooks(day("2026-12-20")).length, 1);
  assert.equal(student.getNotifications().length, 0);
});

test("a user with an overdue book cannot borrow another one", () => {
  const student = library.addUser("student", "Amina", "amina@school.dz");
  library.borrowBook(student.id, "isbn-1", day("2026-12-01"));
  assert.throws(() => library.borrowBook(student.id, "isbn-2", day("2026-12-20")), /overdue/);

  const loan = library.returnBook(student.id, "isbn-1", day("2026-12-20"));
  assert.equal(loan.daysLate(day("2026-12-20")), 5);
  library.borrowBook(student.id, "isbn-2", day("2026-12-20"));
});
