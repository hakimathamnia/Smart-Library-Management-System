import type { OverdueNotice, OverdueObserver } from "../notifications/OverdueObserver";

export type UserType = "student" | "teacher";

/**
 * Shared behaviour of every library member.
 * The class is abstract: the borrowing rules (how many books, for how long)
 * depend on the kind of user and are defined by each subclass.
 */
export abstract class User implements OverdueObserver {
  private readonly notifications: string[] = [];

  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly email: string
  ) {}

  /** Maximum number of books the user can have at the same time */
  abstract getMaxBooks(): number;

  /** Number of days before a borrowed book must be returned */
  abstract getLoanDays(): number;

  abstract getType(): UserType;

  /** Called by the NotificationService when one of the user's books is overdue */
  update(notice: OverdueNotice): void {
    const due = notice.dueDate.toISOString().slice(0, 10);
    const message = `"${notice.bookTitle}" was due on ${due} (${notice.daysLate} day(s) late)`;
    this.notifications.push(message);
  }

  /** Copy of the messages, so the list cannot be modified from outside */
  getNotifications(): string[] {
    return [...this.notifications];
  }

  toString(): string {
    return `${this.name} (${this.getType()}, ${this.id})`;
  }
}
