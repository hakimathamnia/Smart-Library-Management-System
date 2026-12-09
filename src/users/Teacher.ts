import { User, type UserType } from "./User";

export class Teacher extends User {
  static readonly MAX_BOOKS = 10;
  static readonly LOAN_DAYS = 30;

  getMaxBooks(): number {
    return Teacher.MAX_BOOKS;
  }

  getLoanDays(): number {
    return Teacher.LOAN_DAYS;
  }

  getType(): UserType {
    return "teacher";
  }
}
