import { LibraryError } from "../errors/LibraryError";

export class Book {
  // Encapsulation: availability can only change through markBorrowed() / markReturned()
  private available = true;

  constructor(
    public readonly isbn: string,
    public readonly title: string,
    public readonly author: string
  ) {}

  isAvailable(): boolean {
    return this.available;
  }

  markBorrowed(): void {
    if (!this.available) throw new LibraryError(`"${this.title}" is already borrowed`);
    this.available = false;
  }

  markReturned(): void {
    this.available = true;
  }

  toString(): string {
    return `"${this.title}" by ${this.author}`;
  }
}
