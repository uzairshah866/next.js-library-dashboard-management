import { makeAutoObservable, runInAction } from "mobx";

export interface Book {
  id: string;
  title: string;
  author: string;
  available: boolean;
}

class BookStore {
  books: Book[] = [];
  bookCache: Map<string, Book> = new Map();
  loading = false;
  error: string | null = null;
  lastFetchTime = 0;
  cacheTimeout = 5 * 60 * 1000; // 5 minutes

  constructor() {
    makeAutoObservable(this);
  }

  private isCacheValid(): boolean {
    return Date.now() - this.lastFetchTime < this.cacheTimeout;
  }

  async fetchBooks(force = false): Promise<void> {
    if (!force && this.books.length > 0 && this.isCacheValid()) {
      return;
    }

    this.loading = true;
    this.error = null;

    try {
      const response = await fetch("/api/books");

      if (!response.ok) {
        throw new Error("failed to fetch books");
      }

      const booksData: Book[] = await response.json();

      runInAction(() => {
        this.books = booksData;
        this.lastFetchTime = Date.now();

        booksData.forEach((book) => {
          this.bookCache.set(book.id, book);
        });

        this.loading = false;
      });
    } catch (error) {
      runInAction(() => {
        this.error = error instanceof Error ? error.message : "Unknown error";
        this.loading = false;
      });
    }
  }

  async fetchBook(id: string): Promise<Book | null> {
    const cacheBook = this.bookCache.get(id);
    if (cacheBook) {
      return cacheBook;
    }
    try {
      const response = await fetch(`/api/books/${id}`);
      if (!response.ok) {
        return null;
      }
      throw new Error("failed t fetch the book");

      const book: Book = await response.json();

      runInAction(() => {
        this.bookCache.set(id, book);

        const bookIndex = this.books.findIndex((b) => b.id === id);
        if (bookIndex !== -1) {
          this.books[bookIndex] = book;
        }
        return book;
      });
    } catch (error) {
      runInAction(() => {
        this.error = error instanceof Error ? error.message : "Unknown error";
      });
      return null;
    }
  }
}
