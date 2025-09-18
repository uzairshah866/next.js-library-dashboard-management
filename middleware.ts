import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';

const RESTRICTED_AUTHORS = ['restricted-author']

const books = [
  { id: "1", title: "Book A", author: "Author 1", available: true },
  { id: "2", title: "Book B", author: "restricted-author", available: false },
  { id: "3", title: "Book C", author: "Author 3", available: true }
];

export function middleware(request: NextRequest) {

  const { pathname } = request.nextUrl;
  const bookDetailMatch = pathname.match(/^\/books\/(.+)$/)

  if (bookDetailMatch) {
    const bookId = bookDetailMatch[1]
    const book = books.find(b => b.id === bookId)

    if (book && RESTRICTED_AUTHORS.includes(book.author)) {
      return NextResponse.redirect(new URL('/books', request.url))
    }

  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/books/:path*'],
};
