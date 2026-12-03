import {
  ArrowRight,
  BrainCircuit,
  Code2,
  FileText,
  FolderKanban,
  Menu,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";

import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
} from "react-router-dom";

import "./App.css";

import GeminiPage from "./pages/GeminiPage";
import ProjectManagementPage from "./pages/ProjectManagementPage";
import FilePage from "./pages/FilePages";
import NotesPage from "./pages/NotesPage";

import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";

function LandingPage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: FolderKanban,
      title: "Project Management",
      description:
        "Create projects, organize tasks, and keep your development work in one place.",
    },
    {
      icon: FileText,
      title: "File Upload & Sharing",
      description:
        "Upload, organize, preview, and share files within your projects.",
    },
    {
      icon: FileText,
      title: "Smart Documentation",
      description:
        "Write, edit, and manage project notes with a simple documentation workspace.",
    },
    {
      icon: BrainCircuit,
      title: "Gemini AI Assistant",
      description:
        "Generate documentation, understand code, and get help with your projects.",
    },
  ];

  return (
    <div className="app">
      {/* Navbar */}
      <nav className="navbar">
        <a href="#home" className="logo">
          <div className="logo-icon">
            <Code2 size={22} />
          </div>

          <span>
            Collab<span className="logo-highlight">Sphere</span>
          </span>
        </a>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <a href="#how-it-works">How it works</a>
        </div>

        <div className="nav-actions">
         <button
             className="login-button"
             onClick={() => navigate("/login")}
          >
  Log in
</button>

          <button
  className="nav-cta"
  onClick={() => navigate("/register")}
>
  Get Started
  <ArrowRight size={16} />
</button>
        </div>

        <button className="mobile-menu" aria-label="Open menu">
          <Menu size={24} />
        </button>
      </nav>

      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles size={15} />
            AI-powered developer collaboration
          </div>

          <h1>
            Build together.
            <br />
            <span>Ship smarter.</span>
          </h1>

          <p className="hero-description">
            Your team's projects, notes, files, and AI-powered tools —
            all in one collaborative workspace built for developers.
          </p>

          <div className="hero-buttons">
            <button className="primary-button">
              Get Started Free
              <ArrowRight size={18} />
            </button>

            <a href="#features" className="secondary-button">
              Explore Features
            </a>
          </div>

          <div className="hero-trust">
            <ShieldCheck size={17} />
            Built for teams that create together
          </div>
        </div>

        {/* Dashboard Preview */}
        <div className="hero-visual">
          <div className="dashboard">
            <div className="dashboard-topbar">
              <div className="dashboard-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>

              <div className="dashboard-title">
                CollabSphere Workspace
              </div>
            </div>

            <div className="dashboard-body">
              <aside className="dashboard-sidebar">
                <div className="sidebar-logo">
                  <Code2 size={19} />
                  Workspace
                </div>

                <div className="sidebar-item active">
                  <FolderKanban size={16} />
                  Projects
                </div>

                <div className="sidebar-item">
                  <FileText size={16} />
                  Notes
                </div>

                <div className="sidebar-item">
                  <Users size={16} />
                  Team
                </div>

                <div className="sidebar-item">
                  <BrainCircuit size={16} />
                  AI Assistant
                </div>
              </aside>

              <div className="dashboard-main">
                <div className="dashboard-heading">
                  <div>
                    <p className="dashboard-small">YOUR WORKSPACE</p>
                    <h3>My Projects</h3>
                  </div>

                  <button className="dashboard-add">+ New</button>
                </div>

                <div className="project-card">
                  <div className="project-icon purple">
                    <Code2 size={20} />
                  </div>

                  <div className="project-info">
                    <h4>CollabSphere</h4>
                    <p>Developer collaboration platform</p>
                  </div>

                  <span className="project-status">Active</span>
                </div>

                <div className="project-card">
                  <div className="project-icon blue">
                    <BrainCircuit size={20} />
                  </div>

                  <div className="project-info">
                    <h4>AI Study Planner</h4>
                    <p>AI-powered learning workspace</p>
                  </div>

                  <span className="project-status">Active</span>
                </div>

                <div className="ai-card">
                  <div className="ai-card-heading">
                    <Sparkles size={17} />
                    Gemini AI Assistant
                  </div>

                  <p>
                    Need help with your project? Ask AI to explain code,
                    generate documentation, or brainstorm ideas.
                  </p>

                  <div className="ai-input">
                    Ask anything...
                    <div className="ai-send">
                      <ArrowRight size={15} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="floating-card">
            <div className="floating-icon">
              <Zap size={18} />
            </div>

            <div>
              <strong>AI-powered workflow</strong>
              <p>Work smarter with Gemini</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section" id="features">
        <div className="section-heading">
          <div className="section-badge">Everything in one place</div>

          <h2>
            One workspace.
            <span> Endless possibilities.</span>
          </h2>

          <p>
            Everything your team needs to plan, build, collaborate,
            and create better software.
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <div className="feature-card" key={index}>
                <div className="feature-icon">
                  <Icon size={23} />
                </div>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

                <button
                  className="feature-link"
                  onClick={() => {
                    if (feature.title === "Gemini AI Assistant") {
                      navigate("/gemini-assistant");
                    } else if (
                      feature.title === "Project Management"
                    ) {
                      navigate("/projects");
                    } else if (
                      feature.title === "File Upload & Sharing"
                    ) {
                      navigate("/files");
                    } else if (
                      feature.title === "Smart Documentation"
                    ) {
                      navigate("/notes");
                    }
                  }}
                >
                  Learn more
                  <ArrowRight size={15} />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* About Section */}
      <section className="about-section" id="about">
        <div className="about-content">
          <div className="section-badge">Made for developers</div>

          <h2>
            Less chaos.
            <br />
            <span>More collaboration.</span>
          </h2>

          <p>
            CollabSphere brings your projects, team communication,
            documentation, and AI assistance together. Spend less time
            switching tools and more time building something meaningful.
          </p>

          <a href="#how-it-works" className="about-link">
            Discover how it works
            <ArrowRight size={17} />
          </a>
        </div>

        <div className="about-visual">
          <div className="about-glow"></div>

          <div className="about-icon-card">
            <BrainCircuit size={64} />
            <h3>Think. Build. Collaborate.</h3>
            <p>Your ideas deserve a better workspace.</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-section" id="how-it-works">
        <div className="section-heading">
          <div className="section-badge">Simple workflow</div>

          <h2>
            Start building in
            <span> three steps.</span>
          </h2>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <span className="step-number">01</span>
            <h3>Create a project</h3>
            <p>
              Set up your workspace and organize your project details.
            </p>
          </div>

          <div className="step-card">
            <span className="step-number">02</span>
            <h3>Invite your team</h3>
            <p>
              Bring teammates together and collaborate on shared work.
            </p>
          </div>

          <div className="step-card">
            <span className="step-number">03</span>
            <h3>Build with AI</h3>
            <p>
              Use Gemini AI to improve your workflow and productivity.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <Sparkles size={28} />

          <h2>
            Ready to build something
            <span> amazing?</span>
          </h2>

          <p>
            Bring your ideas and your team together with CollabSphere.
          </p>

          <button
  className="primary-button"
  onClick={() => navigate("/register")}
>
  Get Started Free
  <ArrowRight size={18} />
</button>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <a href="#home" className="logo">
          <div className="logo-icon">
            <Code2 size={20} />
          </div>

          <span>
            Collab<span className="logo-highlight">Sphere</span>
          </span>
        </a>

        <p>© 2026 CollabSphere. Built for developers.</p>

        <div className="footer-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route
          path="/gemini-assistant"
          element={<GeminiPage />}
        />

        <Route
          path="/projects"
          element={<ProjectManagementPage />}
        />

        <Route
          path="/files"
          element={<FilePage />}
        />

        <Route
          path="/files/:projectId"
          element={<FilePage />}
        />

        <Route
          path="/notes"
          element={<NotesPage />}
        />

        <Route
          path="/notes/:projectId"
          element={<NotesPage />}
        />

        <Route
  path="/register"
  element={<RegisterPage />}
/>

<Route
  path="/login"
  element={<LoginPage />}
/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
