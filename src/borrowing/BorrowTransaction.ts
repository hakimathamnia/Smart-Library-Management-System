import type { Book } from "../books/Book";
import type { User } from "../users/User";

const DAY_MS = 24 * 60 * 60 * 1000;

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

/** One loan: who borrowed which book, when, and when it must come back */
export class BorrowTransaction {
  readonly dueDate: Date;
  private returnDate: Date | null = null;
  // Set once the user has been notified, so the same delay is not reported twice
  private overdueNotified = false;

  constructor(
    public readonly id: number,
    public readonly user: User,
    public readonly book: Book,
    public readonly borrowDate: Date
  ) {
    // The loan duration comes from the user type (polymorphism)
    this.dueDate = addDays(borrowDate, user.getLoanDays());
  }

  isActive(): boolean {
    return this.returnDate === null;
  }

  getReturnDate(): Date | null {
    return this.returnDate;
  }

  close(returnDate: Date): void {
    this.returnDate = returnDate;
  }

  isOverdue(today: Date): boolean {
    return this.isActive() && today.getTime() > this.dueDate.getTime();
  }

  /** Whole days between the due date and the given date (0 if not late) */
  daysLate(date: Date): number {
    const diff = date.getTime() - this.dueDate.getTime();
    return diff > 0 ? Math.ceil(diff / DAY_MS) : 0;
  }

  wasNotified(): boolean {
    return this.overdueNotified;
  }

  markNotified(): void {
    this.overdueNotified = true;
  }
}
