export interface OverdueNotice {
  bookTitle: string;
  dueDate: Date;
  daysLate: number;
}

/**
 * Observer pattern: anything that wants to be told about overdue books
 * implements this interface. In this project the users implement it.
 */
export interface OverdueObserver {
  update(notice: OverdueNotice): void;
}
