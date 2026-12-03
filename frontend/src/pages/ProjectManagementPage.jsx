import API_BASE from "../config/api";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  FolderKanban,
  Plus,
  CalendarDays,
  LoaderCircle,
  Trash2,
  Mail,
} from "lucide-react";

import "../App.css";

const API_URL = `${API_BASE}/api/projects`;

function ProjectManagementPage() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [inviteProjectId, setInviteProjectId] = useState(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteMessages, setInviteMessages] = useState({});

  // =========================================
  // FETCH PROJECTS
  // =========================================

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to fetch projects"
        );
      }

      setProjects(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // =========================================
  // CREATE PROJECT
  // =========================================

  const createProject = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Please enter a project name.");
      return;
    }

    try {
      setCreating(true);
      setError("");
      setSuccess("");

      const response = await fetch(API_URL, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },

        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to create project"
        );
      }

      setProjects((previousProjects) => [
        data.project,
        ...previousProjects,
      ]);

      setName("");
      setDescription("");

      setSuccess("Project created successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  // =========================================
  // DELETE PROJECT
  // =========================================

  const deleteProject = async (projectId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmDelete) {
      return;
    }
    console.log("Delete clicked for ID:", projectId);

    try {
      setDeletingId(projectId);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/${projectId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to delete project"
        );
      }

      setProjects((previousProjects) =>
        previousProjects.filter(
          (project) => project._id !== projectId
        )
      );

      setSuccess("Project deleted successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  // =========================================
  // INVITE PROJECT MEMBER
  // =========================================

  const sendInvitation = async (e, projectId) => {
    e.preventDefault();

    try {
      setInviteLoading(true);
      setInviteMessages((previous) => ({
        ...previous,
        [projectId]: "",
      }));

      const response = await fetch(
        `${API_URL}/${projectId}/invitations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({ email: inviteEmail.trim() }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send invitation");
      }

      setInviteMessages((previous) => ({
        ...previous,
        [projectId]: data.message,
      }));

      setInviteEmail("");
      setInviteProjectId(null);
    } catch (err) {
      setInviteMessages((previous) => ({
        ...previous,
        [projectId]: err.message,
      }));
    } finally {
      setInviteLoading(false);
    }
  };

  // =========================================
  // JSX
  // =========================================

  return (
    <div className="project-management-page">

      {/* Navbar */}

      <nav className="project-management-navbar">
        <button
          className="project-back-button"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        <div className="project-management-logo">
          <FolderKanban size={22} />

          <span>
            Collab<span className="logo-highlight">Sphere</span>
          </span>
        </div>
      </nav>

      {/* Main Content */}

      <main className="project-management-content">

        {/* Heading */}

        <header className="project-management-heading">
          <div className="project-management-icon">
            <FolderKanban size={28} />
          </div>

          <p className="project-management-label">
            YOUR WORKSPACE
          </p>

          <h1>Project Management</h1>

          <p className="project-management-description">
            Create projects, organize your work, and manage
            everything in one collaborative workspace.
          </p>
        </header>

        {/* Create Project Form */}

        <section className="create-project-card">
          <div className="create-project-heading">
            <div>
              <h2>Create a New Project</h2>

              <p>
                Start by adding your project details.
              </p>
            </div>

            <div className="create-project-icon">
              <Plus size={22} />
            </div>
          </div>

          <form onSubmit={createProject}>

            <label htmlFor="project-name">
              Project Name
            </label>

            <input
              id="project-name"
              type="text"
              placeholder="e.g. Student Portal"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <label htmlFor="project-description">
              Project Description
            </label>

            <textarea
              id="project-description"
              placeholder="Describe what your project is about..."
              rows={4}
              value={description}
              onChange={(e) =>
                setDescription(e.target.value)
              }
            />

            <button
              className="create-project-button"
              type="submit"
              disabled={creating}
            >
              {creating ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="project-loader"
                  />

                  Creating...
                </>
              ) : (
                <>
                  <Plus size={18} />

                  Create Project
                </>
              )}
            </button>
          </form>

          {/* Error Message */}

          {error && (
            <p className="project-message project-error">
              {error}
            </p>
          )}

          {/* Success Message */}

          {success && (
            <p className="project-message project-success">
              {success}
            </p>
          )}
        </section>

        {/* Projects List */}

        <section className="projects-list-section">

          <div className="projects-list-heading">
            <div>
              <p className="project-management-label">
                YOUR WORK
              </p>

              <h2>My Projects</h2>
            </div>

            <span className="project-count">
              {projects.length} Projects
            </span>
          </div>

          {/* Loading */}

          {loading ? (
            <div className="projects-loading">
              <LoaderCircle
                size={25}
                className="project-loader"
              />

              <p>Loading projects...</p>
            </div>

          ) : projects.length === 0 ? (

            /* Empty State */

            <div className="projects-empty">
              <FolderKanban size={38} />

              <h3>No projects yet</h3>

              <p>
                Create your first project using the form above.
              </p>
            </div>

          ) : (

            /* Project Cards */

            <div className="projects-management-grid">

              {projects.map((project) => (
                <article
                  className="management-project-card"
                  key={project._id}
                >

                  {/* Card Header */}

                  <div className="management-project-top">

                    <div className="management-project-icon">
                      <FolderKanban size={22} />
                    </div>

                    <div className="management-project-actions">

                      <span className="management-project-status">
                        Active
                      </span>

                      {/* Delete Button */}

                      <button
                        className="delete-project-button"
                        onClick={() =>
                          deleteProject(project._id)
                        }
                        disabled={
                          deletingId === project._id
                        }
                        title="Delete Project"
                        aria-label={`Delete ${project.name}`}
                      >
                        {deletingId === project._id ? (
                          <LoaderCircle
                            size={17}
                            className="project-loader"
                          />
                        ) : (
                          <Trash2 size={17} />
                        )}
                      </button>

                    </div>
                  </div>

                  {/* Project Name */}

                  <h3>{project.name}</h3>
                  <button
  className="create-project-button"
  onClick={() =>
    navigate(`/files/${project._id}`)
  }
>
  Open Files
</button>

                  {/* Invite Member */}
                  <button
                    type="button"
                    className="create-project-button"
                    onClick={() => {
                      setInviteProjectId(
                        inviteProjectId === project._id ? null : project._id
                      );
                      setInviteEmail("");
                    }}
                  >
                    <Mail size={17} />
                    Invite Member
                  </button>

                  {inviteProjectId === project._id && (
                    <form
                      onSubmit={(e) => sendInvitation(e, project._id)}
                      style={{ marginTop: "12px" }}
                    >
                      <input
                        type="email"
                        placeholder="Registered user's email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        required
                      />

                      <button
                        className="create-project-button"
                        type="submit"
                        disabled={inviteLoading}
                      >
                        {inviteLoading ? "Sending..." : "Send Invitation"}
                      </button>
                    </form>
                  )}

                  {inviteMessages[project._id] && (
                    <p className="project-message">
                      {inviteMessages[project._id]}
                    </p>
                  )}

                  {/* Project Description */}

                  <p className="management-project-description">
                    {project.description ||
                      "No description added for this project."}
                  </p>

                  {/* Project Date */}

                  <div className="management-project-footer">

                    <CalendarDays size={15} />

                    <span>
                      {project.createdAt
                        ? new Date(
                            project.createdAt
                          ).toLocaleDateString()
                        : "Recently created"}
                    </span>

                  </div>

                </article>
              ))}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default ProjectManagementPage;
