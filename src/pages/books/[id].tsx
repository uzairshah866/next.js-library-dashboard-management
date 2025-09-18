import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Layout from "@/components/Layout";

interface Book {
  id: string;
  title: string;
  author: string;
  available: boolean;
}

export default function BookDetails() {
  const router = useRouter();
  const { id } = router.query;
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  useEffect(() => {
    if (!id) return;

    setLoading(true);
    setError(null);

    fetch(`/api/books/${id}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Book not found");
        }
        return res.json();
      })
      .then((data) => {
        setBook(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err?.message || "failed to load data");
        setLoading(false);
      });
  }, [id]);

  const toggleAvailability = async () => {
    if (!book) return;
    setIsUpdating(true);

    try {
      const response = await fetch(`/api/books/${id}`, { method: "PUT" });
      if (!response.ok) {
        throw new Error("failed to update the book");
      }
      const updatedBook = await response.json();
      setBook(updatedBook);
    } catch (err) {
      setError("failed to updated the book availability");
    } finally {
      setIsUpdating(false);
    }
  };

  if (!book)
    return (
      <Layout>
        <div className="flex items-center justify-center">
          <p>book not found</p>
        </div>
        <button
          onClick={() => {
            router.push("/books");
          }}
        >
          Back to book list
        </button>
      </Layout>
    );

  if (loading)
    return (
      <Layout>
        <div className="flex items-center justify-center">
          <p>Loading book details...</p>
        </div>
      </Layout>
    );

  if (error)
    return (
      <Layout>
        <div className="flex items-center justify-center">
          <h2>Error:</h2>
          <p>{error}</p>
        </div>
        <button
          onClick={() => {
            router.push("/books");
          }}
        >
          Back to book list
        </button>
      </Layout>
    );

  return (
    <Layout>
      <div>
        <h2 className="text-2xl font-bold mb-4">{book.title}</h2>
        <p>{book.author}</p>
        <p className={book.available ? "text-green-500" : "text-red-500"}>
          {book.available ? "Available" : "Checked Out"}
        </p>
        <button
          onClick={toggleAvailability}
          className="mt-4 bg-blue-500 text-white px-4 py-2 rounded"
        >
          {isUpdating ? "Updating ..." : book.available ? "Borrow" : "Return"}
        </button>
      </div>
    </Layout>
  );
}
