import { LibraryError } from "../errors/LibraryError";
import { Student } from "./Student";
import { Teacher } from "./Teacher";
import type { User, UserType } from "./User";

/**
 * Factory pattern: the rest of the code asks for "a student" or "a teacher"
 * and never calls `new Student()` / `new Teacher()` directly.
 * Adding a new kind of user (e.g. Staff) only changes this class.
 */
export class UserFactory {
  private static counter = 0;

  static createUser(type: UserType, name: string, email: string): User {
    if (!name.trim()) throw new LibraryError("A user needs a name");

    const id = UserFactory.nextId(type);

    switch (type) {
      case "student":
        return new Student(id, name.trim(), email.trim());
      case "teacher":
        return new Teacher(id, name.trim(), email.trim());
      default:
        throw new LibraryError(`Unknown user type: ${String(type)}`);
    }
  }

  /** S-001, T-002... the prefix shows the type of user */
  private static nextId(type: UserType): string {
    UserFactory.counter += 1;
    const prefix = type === "student" ? "S" : "T";
    return `${prefix}-${String(UserFactory.counter).padStart(3, "0")}`;
  }

  /** Only used by the tests, to get predictable ids */
  static resetCounter(): void {
    UserFactory.counter = 0;
  }
}
