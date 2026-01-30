import { useEffect, useState } from "react";
import booksData from "../data/books.json";
import "./Library.css";

export default function Library() {
  const [books, setBooks] = useState([]);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const storedBooks = localStorage.getItem("libraryBooks");
    if (storedBooks) {
      setBooks(JSON.parse(storedBooks));
    } else {
      setBooks(booksData);
      localStorage.setItem("libraryBooks", JSON.stringify(booksData));
    }
  }, []);

  const saveBooks = (updatedBooks) => {
    setBooks(updatedBooks);
    localStorage.setItem("libraryBooks", JSON.stringify(updatedBooks));
  };

  const addBook = () => {
    if (!title || !author) {
      setError("All fields are required");
      return;
    }

    const duplicate = books.find(
      (b) => b.title.toLowerCase() === title.toLowerCase()
    );

    if (duplicate) {
      setError("Book title already exists");
      return;
    }

    const newBook = {
      id: Date.now(),
      title,
      author,
      available: true
    };

    saveBooks([...books, newBook]);
    setTitle("");
    setAuthor("");
    setError("");
  };

  const borrowBook = (id) => {
    const updated = books.map((b) =>
      b.id === id ? { ...b, available: false } : b
    );
    saveBooks(updated);
  };

  const returnBook = (id) => {
    const updated = books.map((b) =>
      b.id === id ? { ...b, available: true } : b
    );
    saveBooks(updated);
  };

  const downloadTxt = () => {
    const textData = books
      .map(
        (b) =>
          `Title: ${b.title}, Author: ${b.author}, Status: ${
            b.available ? "Available" : "Borrowed"
          }`
      )
      .join("\n");

    const blob = new Blob([textData], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "library-data.txt";
    link.click();
  };

  const availableBooks = books.filter((b) => b.available);
  const borrowedBooks = books.filter((b) => !b.available);

  return (
    <div className="library-container">
      <h2 className="text-center fw-bold mb-4">📚 Library </h2>

      <div className="card mb-4">
        <div className="card-body">
          <h5>Add New Book</h5>

          {error && <p className="text-danger">{error}</p>}

          <input
            className="form-control mb-2"
            placeholder="Book Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <input
            className="form-control mb-3"
            placeholder="Author Name"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />

          <button className="btn btn-danger w-100 mb-2" onClick={addBook}>
            <i className="bi bi-plus-circle"></i> Add Book
          </button>

          <button className="btn btn-outline-dark w-100" onClick={downloadTxt}>
            <i className="bi bi-download"></i> Download Data (.txt)
          </button>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-body">
          <h5 className="text-success">Available Books</h5>

          {availableBooks.length === 0 && <p>No available books</p>}

          {availableBooks.map((book) => (
            <div className="book-row" key={book.id}>
              <span>
                <strong>{book.title}</strong> – {book.author}
              </span>
              <button
                className="btn btn-sm btn-warning"
                onClick={() => borrowBook(book.id)}
              >
                Borrow
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <h5 className="text-danger">Borrowed Books</h5>

          {borrowedBooks.length === 0 && <p>No borrowed books</p>}

          {borrowedBooks.map((book) => (
            <div className="book-row" key={book.id}>
              <span>
                <strong>{book.title}</strong> – {book.author}
              </span>
              <button
                className="btn btn-sm btn-success"
                onClick={() => returnBook(book.id)}
              >
                Return
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
