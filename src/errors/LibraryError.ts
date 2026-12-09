/**
 * Error thrown when a library rule is not respected
 * (unknown user, book already borrowed, borrowing limit reached...).
 * Using a dedicated class lets the caller tell business errors apart from bugs.
 */
export class LibraryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LibraryError";
  }
}
