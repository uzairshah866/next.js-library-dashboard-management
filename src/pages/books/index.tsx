import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import Link from "next/link";

interface Book {
  id: string;
  title: string;
  author: string;
  available: boolean;
}

export default function BooksList() {
  const [books, setBooks] = useState<Book[]>([]);
  // const [filter, setFilter] = useState("");
  const [authorFilter, setAuthorFilter] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");

  useEffect(() => {
    fetch("/api/books")
      .then((res) => res.json())
      .then((data) => setBooks(data));
  }, []);

  // const filteredBooks = books.filter(book =>
  //   book.author.toLowerCase().includes(filter.toLowerCase())
  // );

  const filteredBooks = books.filter((book) => {
    const matchesAuthor = book.author
      .toLowerCase()
      .includes(authorFilter.toLowerCase());
    const matchesAvailability =
      availabilityFilter === "all" ||
      (availabilityFilter === "available" && book.available) ||
      (availabilityFilter === "unavailable" && !book.available);

    return matchesAuthor && matchesAvailability;
  });

  return (
    <Layout>
      <div>
        <h2 className="text-2xl font-bold mb-4">Books List</h2>
        <input
          type="text"
          value={authorFilter}
          placeholder="Filter by author"
          className="border p-2 mb-4"
          onChange={(e) => setAuthorFilter(e.target.value)}
        />
        <select
          value={availabilityFilter}
          className="border p-2 mb-4"
          onChange={(e) => setAvailabilityFilter(e.target.value)}
        >
          <option value="all">All Books</option>
          <option value="available">Available Only</option>
          <option value="unavailable">Checked Out</option>
        </select>
        <ul className="space-y-4">
          {filteredBooks.map((book) => (
            <li key={book.id} className="border p-4 rounded bg-white">
              <h3 className="text-xl">{book.title}</h3>
              <p>{book.author}</p>
              <p className={book.available ? "text-green-500" : "text-red-500"}>
                {book.available ? "Available" : "Checked Out"}
              </p>
              <Link
                href={`/books/${book.id}`}
                className="text-blue-500 underline"
              >
                View Details
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Layout>
  );
}
