import API_BASE from "../config/api";

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";

import {
  ArrowLeft,
  FileText,
  Search,
  Pencil,
  Trash2,
  Eye,
  Edit3,
  Save,
  X,
  LoaderCircle,
  Sparkles,
  Download,
  BookOpen,
  Code2,
  Lightbulb,
} from "lucide-react";

import "../App.css";

const API = `${API_BASE}/api`;

function NotesPage() {
  const { projectId: routeProjectId } = useParams();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState(routeProjectId || "");
  const [notes, setNotes] = useState([]);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState("");

  const [aiResults, setAiResults] = useState({});
  const [aiLoading, setAiLoading] = useState("");

  // AI documentation inputs
  const [description, setDescription] = useState("");
  const [techStack, setTechStack] = useState("");
  const [features, setFeatures] = useState("");

  const selectedProject = projects.find(
    (project) => project._id === projectId
  );

  // FETCH PROJECTS
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch(`${API}/projects`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message);

        setProjects(data);

        if (!routeProjectId && data.length) {
          setProjectId(data[0]._id);
        }
      } catch (error) {
        setMessage("Unable to load projects");
      }
    };

    fetchProjects();
  }, [routeProjectId]);

  // FETCH NOTES
  const fetchNotes = async () => {
    if (!projectId) {
      setNotes([]);
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API}/notes/${projectId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setNotes(data);
    } catch (error) {
      setMessage(error.message || "Unable to load notes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [projectId]);

  // RESET FORM
  const resetForm = () => {
    setTitle("");
    setContent("");
    setEditingId(null);
    setPreview(false);
  };

  // SAVE OR UPDATE DOCUMENTATION
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!title.trim() || !content.trim() || !projectId) {
      setMessage("Please enter title and content.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const url = editingId
        ? `${API}/notes/${editingId}`
        : `${API}/notes/${projectId}`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      const wasEditing = Boolean(editingId);

      resetForm();
      await fetchNotes();

      setMessage(
        wasEditing
          ? "Documentation updated successfully!"
          : "Documentation saved successfully!"
      );
    } catch (error) {
      setMessage(error.message || "Unable to save documentation");
    } finally {
      setSaving(false);
    }
  };

  // GEMINI DOCUMENTATION AND README GENERATION
  const handleGenerate = async (type) => {
    if (!projectId) {
      setMessage("Please select a project first.");
      return;
    }

    if (!selectedProject) {
      setMessage("Project details not available.");
      return;
    }

    try {
      setGenerating(true);
      setMessage("");

      const endpoint =
        type === "readme"
          ? "/gemini/generate-readme"
          : "/gemini/generate-docs";

      const response = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          projectName: selectedProject.name,
          description,
          techStack,
          features,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "AI generation failed");
      }

      const generatedContent =
        type === "readme" ? data.readme : data.documentation;

      if (!generatedContent) {
        throw new Error("Gemini returned empty content.");
      }

      setTitle(
        type === "readme"
          ? `${selectedProject.name} README`
          : `${selectedProject.name} Documentation`
      );

      setContent(generatedContent);
      setEditingId(null);
      setPreview(true);

      setMessage(
        type === "readme"
          ? "README generated! Review it and click Save Documentation."
          : "Documentation generated! Review it and click Save Documentation."
      );

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setMessage(error.message || "Unable to generate content.");
    } finally {
      setGenerating(false);
    }
  };

  // EDIT NOTE
  const handleEdit = (note) => {
    setEditingId(note._id);
    setTitle(note.title);
    setContent(note.content);
    setPreview(false);
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // DELETE NOTE
  const handleDelete = async (noteId) => {
    if (!window.confirm("Are you sure you want to delete this note?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/notes/${noteId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setNotes((previous) =>
        previous.filter((note) => note._id !== noteId)
      );

      setAiResults((previous) => {
        const updated = { ...previous };
        delete updated[noteId];
        return updated;
      });

      if (editingId === noteId) resetForm();

      setMessage("Documentation deleted successfully!");
    } catch (error) {
      setMessage(error.message || "Unable to delete documentation");
    }
  };

  // EXPLAIN NOTE AND SUGGEST IMPROVEMENTS
  const handleNoteAI = async (note, action) => {
    try {
      setAiLoading(`${note._id}-${action}`);
      setMessage("");

      const endpoint =
        action === "explain"
          ? "/gemini/explain"
          : "/gemini/improve";

      const response = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          content: note.content,
          type: "note",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "AI request failed");
      }

      const result =
        action === "explain"
          ? data.explanation || data.answer
          : data.suggestions;

      if (!result) {
        throw new Error("AI returned an empty response.");
      }

      setAiResults((previous) => ({
        ...previous,
        [note._id]: {
          action,
          result,
        },
      }));
    } catch (error) {
      setMessage(error.message || "Unable to process note.");
    } finally {
      setAiLoading("");
    }
  };

  // DOWNLOAD MARKDOWN FILE
  const handleDownload = () => {
    if (!content.trim()) {
      setMessage("There is no content to download.");
      return;
    }

    const blob = new Blob([content], {
      type: "text/markdown;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    const filename = (title || "documentation")
      .trim()
      .replace(/[^a-z0-9-_]/gi, "-")
      .toLowerCase();

    link.href = url;
    link.download = `${filename}.md`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const filteredNotes = notes.filter((note) =>
    note.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="project-management-page">
      <nav className="project-management-navbar">
        <button
          className="project-back-button"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        <div className="project-management-logo">
          <FileText size={22} />
          <span>
            Collab<span className="logo-highlight">Sphere</span>
          </span>
        </div>
      </nav>

      <main className="project-management-content">
        <header className="project-management-heading">
          <div className="project-management-icon">
            <FileText size={28} />
          </div>

          <p className="project-management-label">
            PROJECT WORKSPACE
          </p>

          <h1>Smart Documentation</h1>

          <p className="project-management-description">
            Create, manage and generate intelligent project documentation
            with Gemini AI.
          </p>
        </header>

        {/* PROJECT SELECTION */}
        <section className="create-project-card">
          <div className="create-project-heading">
            <div>
              <h2>Select Project</h2>
              <p>Choose a workspace for your documentation.</p>
            </div>
            <FileText size={22} />
          </div>

          <select
            value={projectId}
            onChange={(event) => {
              setProjectId(event.target.value);
              resetForm();
              setAiResults({});
              setMessage("");
            }}
          >
            <option value="">Choose a project</option>

            {projects.map((project) => (
              <option key={project._id} value={project._id}>
                {project.name}
              </option>
            ))}
          </select>
        </section>

        {/* GEMINI AI DOCUMENTATION */}
        <section className="create-project-card">
          <div className="create-project-heading">
            <div>
              <h2>
                <Sparkles size={21} /> Gemini AI Documentation
              </h2>
              <p>
                Generate professional project documentation automatically.
              </p>
            </div>

            <Sparkles size={24} />
          </div>

          <label>Project Description</label>
          <textarea
            rows={3}
            placeholder="Describe what your project does..."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />

          <label>Technology Stack</label>
          <input
            type="text"
            placeholder="Example: React, Node.js, Express, MongoDB"
            value={techStack}
            onChange={(event) => setTechStack(event.target.value)}
          />

          <label>Project Features</label>
          <textarea
            rows={3}
            placeholder="Example: Authentication, Dashboard, CRUD, AI integration..."
            value={features}
            onChange={(event) => setFeatures(event.target.value)}
          />

          <div className="notes-form-buttons">
            <button
              type="button"
              className="create-project-button"
              disabled={!projectId || generating}
              onClick={() => handleGenerate("docs")}
            >
              {generating ? (
                <LoaderCircle size={17} className="project-loader" />
              ) : (
                <Sparkles size={17} />
              )}
              Generate Documentation
            </button>

            <button
              type="button"
              className="project-back-button"
              disabled={!projectId || generating}
              onClick={() => handleGenerate("readme")}
            >
              {generating ? (
                <LoaderCircle size={17} className="project-loader" />
              ) : (
                <Code2 size={17} />
              )}
              Generate README
            </button>
          </div>
        </section>

        {/* MANUAL DOCUMENTATION EDITOR */}
        <section className="create-project-card">
          <div className="create-project-heading">
            <div>
              <h2>
                {editingId ? "Edit Documentation" : "Create Documentation"}
              </h2>
              <p>
                Write your own notes or edit Gemini-generated content.
              </p>
            </div>
            <Edit3 size={22} />
          </div>

          <form onSubmit={handleSubmit}>
            <label>Document Title</label>

            <input
              type="text"
              placeholder="e.g. Project Requirements"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />

            <div className="notes-editor-toolbar">
              <label>Document Content (Markdown)</label>

              <button
                type="button"
                onClick={() => setPreview(!preview)}
                className="project-back-button"
              >
                {preview ? <Edit3 size={16} /> : <Eye size={16} />}
                {preview ? "Edit" : "Preview"}
              </button>
            </div>

            {preview ? (
              <div className="notes-markdown-preview">
                <ReactMarkdown>
                  {content || "Nothing to preview yet."}
                </ReactMarkdown>
              </div>
            ) : (
              <textarea
                rows={12}
                placeholder={
                  "# Project Overview\n\nWrite your documentation here..."
                }
                value={content}
                onChange={(event) => setContent(event.target.value)}
                required
              />
            )}

            <div className="notes-form-buttons">
              <button
                type="submit"
                className="create-project-button"
                disabled={!projectId || saving}
              >
                {saving ? (
                  <LoaderCircle size={17} className="project-loader" />
                ) : (
                  <Save size={17} />
                )}

                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Documentation"
                  : "Save Documentation"}
              </button>

              <button
                type="button"
                className="project-back-button"
                onClick={handleDownload}
              >
                <Download size={17} />
                Download .md
              </button>

              {editingId && (
                <button
                  type="button"
                  className="project-back-button"
                  onClick={() => {
                    resetForm();
                    setMessage("");
                  }}
                >
                  <X size={17} />
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {message && (
          <p className="project-message" role="status">
            {message}
          </p>
        )}

        {/* SAVED DOCUMENTATION */}
        <section className="projects-list-section">
          <div className="projects-list-heading">
            <div>
              <p className="project-management-label">
                DOCUMENT LIBRARY
              </p>
              <h2>Saved Documentation</h2>
            </div>

            <span className="project-count">
              {notes.length} Documents
            </span>
          </div>

          <div className="notes-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search documentation by title..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {!projectId ? (
            <div className="projects-empty">
              Select a project to view documentation.
            </div>
          ) : loading ? (
            <div className="projects-loading">
              <LoaderCircle size={24} className="project-loader" />
              Loading documentation...
            </div>
          ) : filteredNotes.length === 0 ? (
            <div className="projects-empty">
              <BookOpen size={38} />
              <h3>No documentation found</h3>
              <p>Create your first document above.</p>
            </div>
          ) : (
            <div className="projects-management-grid">
              {filteredNotes.map((note) => (
                <article
                  className="management-project-card"
                  key={note._id}
                >
                  <div className="management-project-top">
                    <div className="management-project-icon">
                      <FileText size={22} />
                    </div>
                  </div>

                  <h3>{note.title}</h3>

                  <p className="management-project-description">
                    {note.content.slice(0, 180)}
                    {note.content.length > 180 ? "..." : ""}
                  </p>

                  <div className="management-project-footer">
                    <FileText size={15} />

                    {note.updatedAt
                      ? new Date(note.updatedAt).toLocaleDateString()
                      : "Recently created"}
                  </div>

                  <div className="file-action-buttons">
                    <button
                      className="create-project-button"
                      onClick={() => handleEdit(note)}
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      className="delete-project-button"
                      onClick={() => handleDelete(note._id)}
                      title="Delete documentation"
                    >
                      <Trash2 size={17} />
                    </button>

                    <button
                      className="project-back-button"
                      disabled={aiLoading !== ""}
                      onClick={() => handleNoteAI(note, "explain")}
                    >
                      {aiLoading === `${note._id}-explain` ? (
                        <LoaderCircle
                          size={16}
                          className="project-loader"
                        />
                      ) : (
                        <Sparkles size={16} />
                      )}
                      Explain Note
                    </button>

                    <button
                      className="project-back-button"
                      disabled={aiLoading !== ""}
                      onClick={() => handleNoteAI(note, "improve")}
                    >
                      {aiLoading === `${note._id}-improve` ? (
                        <LoaderCircle
                          size={16}
                          className="project-loader"
                        />
                      ) : (
                        <Lightbulb size={16} />
                      )}
                      Suggest Improvements
                    </button>
                  </div>

                  {aiResults[note._id] && (
                    <div className="notes-markdown-preview">
                      <h4>
                        {aiResults[note._id].action === "explain"
                          ? "AI Note Explanation"
                          : "AI Improvement Suggestions"}
                      </h4>

                      <ReactMarkdown>
                        {aiResults[note._id].result}
                      </ReactMarkdown>

                      <button
                        className="project-back-button"
                        onClick={() =>
                          setAiResults((previous) => {
                            const updated = { ...previous };
                            delete updated[note._id];
                            return updated;
                          })
                        }
                      >
                        <X size={15} />
                        Close AI Result
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default NotesPage;
