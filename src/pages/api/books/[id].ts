import type { NextApiRequest, NextApiResponse } from 'next';

let books = [
  { id: "1", title: "Book A", author: "Author 1", available: true },
  { id: "2", title: "Book B", author: "restricted-author", available: false },
  { id: "3", title: "Book C", author: "Author 3", available: true }
];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (typeof id !== "string") {
    return res.status(400).json({ message: 'Invalid Book ID' })
  }

  const bookIndex = books.findIndex(b => b.id === id);

  if (bookIndex === -1) {
    return res.status(404).json({ message: 'Book not found' });
  }

  if (req.method === "GET") {
    return res.status(200).json(books[bookIndex])
  }

  if (req.method === 'PUT') {
    books[bookIndex].available = !books[bookIndex].available;
    return res.status(200).json(books[bookIndex]);
  }

  res.setHeader('Allow', ['GET', 'PUT'])
  return res.status(405).json({ message: 'methods not allowed' })

  // res.status(200).json(books[bookIndex]);
}
