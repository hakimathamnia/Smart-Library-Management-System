import { LibraryError } from "../errors/LibraryError";
import { Book } from "./Book";

/** Book management subsystem: the list of books and the searches on it */
export class BookCatalog {
  private readonly books = new Map<string, Book>();

  addBook(isbn: string, title: string, author: string): Book {
    if (this.books.has(isbn)) throw new LibraryError(`A book with ISBN ${isbn} already exists`);
    if (!title.trim()) throw new LibraryError("A book needs a title");

    const book = new Book(isbn, title.trim(), author.trim());
    this.books.set(isbn, book);
    return book;
  }

  getBook(isbn: string): Book {
    const book = this.books.get(isbn);
    if (!book) throw new LibraryError(`No book with ISBN ${isbn}`);
    return book;
  }

  getAvailableBooks(): Book[] {
    return [...this.books.values()].filter((book) => book.isAvailable());
  }

  searchByTitle(text: string): Book[] {
    const query = text.toLowerCase();
    return [...this.books.values()].filter((book) => book.title.toLowerCase().includes(query));
  }

  getAllBooks(): Book[] {
    return [...this.books.values()];
  }
}
