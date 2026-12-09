import type { BorrowTransaction } from "../borrowing/BorrowTransaction";
import type { OverdueObserver } from "./OverdueObserver";

/**
 * Observer pattern - the subject.
 * Users subscribe with their id; when a loan becomes overdue,
 * only the user who borrowed the book is notified, and only once.
 */
export class NotificationService {
  private readonly observers = new Map<string, OverdueObserver>();

  subscribe(userId: string, observer: OverdueObserver): void {
    this.observers.set(userId, observer);
  }

  unsubscribe(userId: string): void {
    this.observers.delete(userId);
  }

  isSubscribed(userId: string): boolean {
    return this.observers.has(userId);
  }

  /** Returns how many notifications were sent */
  notifyOverdue(transactions: BorrowTransaction[], today: Date): number {
    let sent = 0;

    for (const transaction of transactions) {
      if (transaction.wasNotified()) continue;

      const observer = this.observers.get(transaction.user.id);
      if (!observer) continue;

      observer.update({
        bookTitle: transaction.book.title,
        dueDate: transaction.dueDate,
        daysLate: transaction.daysLate(today),
      });
      transaction.markNotified();
      sent += 1;
    }

    return sent;
  }
}
