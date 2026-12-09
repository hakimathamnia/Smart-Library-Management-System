import { User, type UserType } from "./User";

export class Student extends User {
  static readonly MAX_BOOKS = 3;
  static readonly LOAN_DAYS = 14;

  getMaxBooks(): number {
    return Student.MAX_BOOKS;
  }

  getLoanDays(): number {
    return Student.LOAN_DAYS;
  }

  getType(): UserType {
    return "student";
  }
}
