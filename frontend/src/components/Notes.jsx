import API_BASE from "../config/api";

import { useEffect, useState } from "react";

function Notes({ projectId }) {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchNotes = async () => {
    if (!projectId) return;

    try {
      const response = await fetch(
        `${API_BASE}/api/notes/${projectId}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not fetch notes");
      }

      setNotes(data);
    } catch (error) {
      setError(error.message);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [projectId]);

  const createNote = async (e) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      setError("Please enter title and content");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE}/api/notes/${projectId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title,
            content,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not create note");
      }

      setTitle("");
      setContent("");

      await fetchNotes();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteNote = async (noteId) => {
    try {
      const response = await fetch(
        `${API_BASE}/api/notes/${noteId}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete note");
      }

      await fetchNotes();
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <div className="notes-container">
      <h2>Project Notes</h2>

      <form onSubmit={createNote} className="notes-form">
        <input
          type="text"
          placeholder="Note title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          placeholder="Write your notes..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={5}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Create Note"}
        </button>
      </form>

      {error && <p className="notes-error">{error}</p>}

      <div className="notes-list">
        {notes.map((note) => (
          <div className="note-card" key={note._id}>
            <h3>{note.title}</h3>
            <p>{note.content}</p>

            <button onClick={() => deleteNote(note._id)}>
              Delete Note
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Notes;
