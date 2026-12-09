import type { Book } from "../books/Book";
import { BookCatalog } from "../books/BookCatalog";
import type { BorrowTransaction } from "../borrowing/BorrowTransaction";
import { BorrowingService } from "../borrowing/BorrowingService";
import { NotificationService } from "../notifications/NotificationService";
import type { User, UserType } from "../users/User";
import { UserManager } from "../users/UserManager";

/**
 * Singleton pattern: there is one central library for the whole application.
 * The constructor is private, so the only way to get the library is getInstance().
 *
 * The class is also the single entry point (facade) of the three subsystems:
 * it does not contain the rules itself, it delegates to UserManager,
 * BookCatalog, BorrowingService and NotificationService.
 */
export class LibrarySystem {
  private static instance: LibrarySystem | null = null;

  private readonly users = new UserManager();
  private readonly catalog = new BookCatalog();
  private readonly borrowing = new BorrowingService();
  private readonly notifications = new NotificationService();

  private constructor() {}

  static getInstance(): LibrarySystem {
    if (!LibrarySystem.instance) {
      LibrarySystem.instance = new LibrarySystem();
    }
    return LibrarySystem.instance;
  }

  /** Only for the tests: each test starts with an empty library */
  static resetInstance(): void {
    LibrarySystem.instance = null;
  }

  // ---------- Users ----------

  addUser(type: UserType, name: string, email: string): User {
    return this.users.addUser(type, name, email);
  }

  getUser(id: string): User {
    return this.users.getUser(id);
  }

  getUsers(): User[] {
    return this.users.getAllUsers();
  }

  // ---------- Books ----------

  addBook(isbn: string, title: string, author: string): Book {
    return this.catalog.addBook(isbn, title, author);
  }

  getAvailableBooks(): Book[] {
    return this.catalog.getAvailableBooks();
  }

  searchBooks(title: string): Book[] {
    return this.catalog.searchByTitle(title);
  }

  // ---------- Borrowing ----------

  borrowBook(userId: string, isbn: string, date: Date = new Date()): BorrowTransaction {
    return this.borrowing.borrow(this.users.getUser(userId), this.catalog.getBook(isbn), date);
  }

  returnBook(userId: string, isbn: string, date: Date = new Date()): BorrowTransaction {
    return this.borrowing.return(this.users.getUser(userId), this.catalog.getBook(isbn), date);
  }

  getBorrowedBooks(userId: string): Book[] {
    const user = this.users.getUser(userId);
    return this.borrowing.getActiveTransactions(user).map((t) => t.book);
  }

  getHistory(userId: string): BorrowTransaction[] {
    return this.borrowing.getHistory(this.users.getUser(userId));
  }

  // ---------- Notifications ----------

  subscribeToNotifications(userId: string): void {
    const user = this.users.getUser(userId);
    this.notifications.subscribe(user.id, user);
  }

  unsubscribeFromNotifications(userId: string): void {
    this.notifications.unsubscribe(userId);
  }

  /**
   * Looks for overdue loans at the given date and notifies the subscribed users.
   * Passing the date makes it easy to simulate "two weeks later" in the demo and the tests.
   */
  checkOverdueBooks(today: Date = new Date()): BorrowTransaction[] {
    const overdue = this.borrowing.getOverdueTransactions(today);
    this.notifications.notifyOverdue(overdue, today);
    return overdue;
  }
}
