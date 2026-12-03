import API_BASE from "../config/api";

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  FileText,
  Upload,
  LoaderCircle,
  Download,
  Trash2,
} from "lucide-react";

import "../App.css";

const FILE_API = `${API_BASE}/api/files`;
const PROJECT_API = `${API_BASE}/api/projects`;

function FilePage() {
  const { projectId: routeProjectId } = useParams();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState(routeProjectId || "");
  const [selectedFile, setSelectedFile] = useState(null);
  const [files, setFiles] = useState([]);

  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH PROJECTS
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch(PROJECT_API, {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch projects");
        }

        setProjects(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingProjects(false);
      }
    };

    fetchProjects();
  }, []);

  // FETCH FILES
  const fetchFiles = async () => {
    if (!projectId) {
      setFiles([]);
      return;
    }

    try {
      setLoadingFiles(true);

const response = await fetch(`${FILE_API}/${projectId}`, {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch files");
      }

      setFiles(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingFiles(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, [projectId]);

  // SELECT PROJECT
  const handleProjectChange = (e) => {
    const id = e.target.value;

    setProjectId(id);
    setSelectedFile(null);
    setError("");
    setSuccess("");

    navigate(id ? `/files/${id}` : "/files");
  };

  // UPLOAD FILE
  const handleUpload = async (e) => {
    e.preventDefault();

    if (!projectId || !selectedFile) {
      setError("Please select a project and file.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File size must be 5 MB or less.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(`${FILE_API}/${projectId}`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
  body: formData,
});

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Upload failed");
      }

      setSelectedFile(null);
      e.target.reset();

      await fetchFiles();

      setSuccess("File uploaded successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  // DOWNLOAD FILE
  // DOWNLOAD FILE
const handleDownload = async (file) => {
  try {
    const response = await fetch(
      `${FILE_API}/${projectId}/download/${file._id}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || "Download failed");
    }

    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = file.originalName;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(downloadUrl);
  } catch (error) {
    setError(error.message || "Unable to download file");
  }
};

  // DELETE FILE
  const handleDelete = async (file) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${file.originalName}"?`
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(file._id);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${FILE_API}/${projectId}/${file._id}`,
        {
          method: "DELETE",
           headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete file");
      }

      setFiles((previousFiles) =>
        previousFiles.filter((item) => item._id !== file._id)
      );

      setSuccess("File deleted successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="project-management-page">

      {/* NAVBAR */}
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

        {/* HEADING */}
        <header className="project-management-heading">
          <div className="project-management-icon">
            <FileText size={28} />
          </div>

          <p className="project-management-label">
            PROJECT WORKSPACE
          </p>

          <h1>File Upload & Sharing</h1>

          <p className="project-management-description">
            Upload, download and manage your project documents.
          </p>
        </header>

        {/* PROJECT SELECTION */}
        <section className="create-project-card">
          <div className="create-project-heading">
            <div>
              <h2>Select a Project</h2>
              <p>Choose your workspace.</p>
            </div>

            <FileText size={22} />
          </div>

          <label htmlFor="project-select">Your Projects</label>

          <select
            id="project-select"
            value={projectId}
            onChange={handleProjectChange}
            disabled={loadingProjects}
          >
            <option value="">Select a project</option>

            {projects.map((project) => (
              <option key={project._id} value={project._id}>
                {project.name}
              </option>
            ))}
          </select>
        </section>

        {/* UPLOAD FORM */}
        <section className="create-project-card">
          <div className="create-project-heading">
            <div>
              <h2>Upload a File</h2>
              <p>Maximum file size: 5 MB</p>
            </div>

            <Upload size={22} />
          </div>

          <form onSubmit={handleUpload}>
            <label htmlFor="file-upload">Choose File</label>

            <input
              id="file-upload"
              type="file"
              disabled={!projectId || uploading}
              onChange={(e) =>
                setSelectedFile(e.target.files[0] || null)
              }
            />

            {selectedFile && (
              <p>Selected: {selectedFile.name}</p>
            )}

            <button
              className="create-project-button"
              type="submit"
              disabled={!projectId || uploading || !selectedFile}
            >
              {uploading ? (
                <>
                  <LoaderCircle size={18} className="project-loader" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Upload File
                </>
              )}
            </button>
          </form>
        </section>

        {/* MESSAGES */}
        {error && (
          <p className="project-message project-error">{error}</p>
        )}

        {success && (
          <p className="project-message project-success">{success}</p>
        )}

        {/* UPLOADED FILES */}
        <section className="projects-list-section">
          <div className="projects-list-heading">
            <div>
              <p className="project-management-label">
                PROJECT DOCUMENTS
              </p>
              <h2>Uploaded Files</h2>
            </div>

            <span className="project-count">
              {files.length} Files
            </span>
          </div>

          {!projectId ? (
            <div className="projects-empty">
              <FileText size={38} />
              <h3>Select a project</h3>
              <p>Choose a project to view its files.</p>
            </div>
          ) : loadingFiles ? (
            <div className="projects-loading">
              <LoaderCircle size={25} className="project-loader" />
              <p>Loading files...</p>
            </div>
          ) : files.length === 0 ? (
            <div className="projects-empty">
              <FileText size={38} />
              <h3>No files uploaded</h3>
              <p>Upload your first file above.</p>
            </div>
          ) : (
            <div className="projects-management-grid">
              {files.map((file) => (
                <article
                  className="management-project-card"
                  key={file._id}
                >
                  <div className="management-project-top">
                    <div className="management-project-icon">
                      <FileText size={22} />
                    </div>
                  </div>

                  <h3>{file.originalName}</h3>

                  <p className="management-project-description">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>

                  <div className="management-project-footer">
                    <FileText size={15} />
                    <span>
                      {file.createdAt
                        ? new Date(file.createdAt).toLocaleDateString()
                        : "Recently uploaded"}
                    </span>
                  </div>

                  {/* FILE ACTIONS */}
                  <div className="file-action-buttons">

                    <button
                      type="button"
                      className="create-project-button"
                      onClick={() => handleDownload(file)}
                    >
                      <Download size={17} />
                      Download
                    </button>

                    <button
                      type="button"
                      className="delete-project-button"
                      onClick={() => handleDelete(file)}
                      disabled={deletingId === file._id}
                      title="Delete file"
                    >
                      {deletingId === file._id ? (
                        <LoaderCircle
                          size={17}
                          className="project-loader"
                        />
                      ) : (
                        <Trash2 size={17} />
                      )}
                    </button>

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

export default FilePage;
