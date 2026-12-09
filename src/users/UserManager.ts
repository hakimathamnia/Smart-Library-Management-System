import { LibraryError } from "../errors/LibraryError";
import type { User, UserType } from "./User";
import { UserFactory } from "./UserFactory";

/** User management subsystem: creates and stores the members */
export class UserManager {
  private readonly users = new Map<string, User>();

  addUser(type: UserType, name: string, email: string): User {
    const alreadyUsed = [...this.users.values()].some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (alreadyUsed) throw new LibraryError(`A user with the email ${email} already exists`);

    const user = UserFactory.createUser(type, name, email);
    this.users.set(user.id, user);
    return user;
  }

  getUser(id: string): User {
    const user = this.users.get(id);
    if (!user) throw new LibraryError(`No user with id ${id}`);
    return user;
  }

  getAllUsers(): User[] {
    return [...this.users.values()];
  }
}
