import type { Book } from "../books/Book";
import { LibraryError } from "../errors/LibraryError";
import type { User } from "../users/User";
import { BorrowTransaction } from "./BorrowTransaction";

/** Borrowing subsystem: applies the borrowing rules and keeps the history of loans */
export class BorrowingService {
  private readonly transactions: BorrowTransaction[] = [];
  private nextId = 1;

  borrow(user: User, book: Book, date: Date): BorrowTransaction {
    const active = this.getActiveTransactions(user);

    if (active.length >= user.getMaxBooks()) {
      throw new LibraryError(`${user.name} already has ${active.length} book(s), the limit for a ${user.getType()} is ${user.getMaxBooks()}`);
    }
    if (active.some((t) => t.isOverdue(date))) {
      throw new LibraryError(`${user.name} must return the overdue book(s) before borrowing a new one`);
    }

    // Throws if the book is not available, before anything is recorded
    book.markBorrowed();

    const transaction = new BorrowTransaction(this.nextId++, user, book, date);
    this.transactions.push(transaction);
    return transaction;
  }

  /** Closes the loan and returns it, so the caller can see if it was late */
  return(user: User, book: Book, date: Date): BorrowTransaction {
    const transaction = this.transactions.find((t) => t.isActive() && t.user === user && t.book === book);
    if (!transaction) throw new LibraryError(`${user.name} has not borrowed ${book.toString()}`);

    transaction.close(date);
    book.markReturned();
    return transaction;
  }

  getActiveTransactions(user?: User): BorrowTransaction[] {
    return this.transactions.filter((t) => t.isActive() && (!user || t.user === user));
  }

  getOverdueTransactions(today: Date): BorrowTransaction[] {
    return this.transactions.filter((t) => t.isOverdue(today));
  }

  getHistory(user: User): BorrowTransaction[] {
    return this.transactions.filter((t) => t.user === user);
  }
}
