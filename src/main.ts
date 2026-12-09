/**
 * Demo scenario: run with `npm start`.
 * Fixed dates are used so the output is the same every time,
 * and so we can "jump" in time to simulate overdue books.
 */
import { LibraryError, LibrarySystem } from "./index";

const day = (iso: string) => new Date(`${iso}T10:00:00Z`);
const title = (text: string) => console.log(`\n=== ${text} ===`);

function attempt(action: () => void): void {
  try {
    action();
  } catch (error) {
    if (error instanceof LibraryError) console.log(`  ✗ refused: ${error.message}`);
    else throw error;
  }
}

title("1. Singleton");
const library = LibrarySystem.getInstance();
console.log("  getInstance() returns the same object:", library === LibrarySystem.getInstance());

title("2. Users created by the UserFactory");
const amina = library.addUser("student", "Amina Belkacem", "amina@school.dz");
const yacine = library.addUser("student", "Yacine Haddad", "yacine@school.dz");
const benali = library.addUser("teacher", "Karim Benali", "k.benali@school.dz");
for (const user of library.getUsers()) {
  console.log(`  ${user.toString()} -> max ${user.getMaxBooks()} books, ${user.getLoanDays()} days`);
}

title("3. Books");
library.addBook("978-0132350884", "Clean Code", "Robert C. Martin");
library.addBook("978-0201633610", "Design Patterns", "Erich Gamma et al.");
library.addBook("978-0134685991", "Effective Java", "Joshua Bloch");
library.addBook("978-1492056355", "Programming TypeScript", "Boris Cherny");
library.addBook("978-0262046305", "Introduction to Algorithms", "Thomas H. Cormen et al.");
console.log(`  ${library.getAvailableBooks().length} books available`);

title("4. Borrowing on 2026-12-01");
const start = day("2026-12-01");
for (const [user, isbn] of [
  [amina, "978-0132350884"],
  [amina, "978-0201633610"],
  [amina, "978-1492056355"],
  [benali, "978-0262046305"],
] as const) {
  const t = library.borrowBook(user.id, isbn, start);
  console.log(`  ${user.name} borrows ${t.book.toString()}, due ${t.dueDate.toISOString().slice(0, 10)}`);
}

console.log("  Yacine asks for Clean Code:");
attempt(() => library.borrowBook(yacine.id, "978-0132350884", start));
console.log("  Amina asks for a 4th book:");
attempt(() => library.borrowBook(amina.id, "978-0134685991", start));

title("5. Borrowed books");
for (const user of library.getUsers()) {
  const books = library.getBorrowedBooks(user.id).map((b) => b.title);
  console.log(`  ${user.name}: ${books.length ? books.join(", ") : "none"}`);
}

title("6. Return on 2026-12-10");
const returned = library.returnBook(amina.id, "978-1492056355", day("2026-12-10"));
console.log(`  Amina returns ${returned.book.toString()} (${returned.daysLate(returned.getReturnDate()!)} day(s) late)`);
library.borrowBook(yacine.id, "978-1492056355", day("2026-12-10"));
console.log("  Yacine borrows Programming TypeScript");

title("7. Notifications (Observer)");
library.subscribeToNotifications(amina.id);
library.subscribeToNotifications(benali.id);
console.log("  Amina and Karim Benali subscribed, Yacine did not");

const check = day("2026-12-20");
const overdue = library.checkOverdueBooks(check);
console.log(`  Check on 2026-12-20: ${overdue.length} overdue loan(s)`);
for (const user of library.getUsers()) {
  for (const message of user.getNotifications()) console.log(`  📩 ${user.name}: ${message}`);
}

console.log("  Second check the same day:");
library.checkOverdueBooks(check);
console.log(`  Amina still has ${amina.getNotifications().length} notification(s), no duplicate`);

console.log("  Amina wants to borrow Effective Java:");
attempt(() => library.borrowBook(amina.id, "978-0134685991", check));

title("8. Back to normal");
library.returnBook(amina.id, "978-0132350884", check);
library.returnBook(amina.id, "978-0201633610", check);
const t = library.borrowBook(amina.id, "978-0134685991", check);
console.log(`  Amina returned her books and borrows ${t.book.toString()}`);
console.log(`  History of Amina: ${library.getHistory(amina.id).length} loan(s)`);
