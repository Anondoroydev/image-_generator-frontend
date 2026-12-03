import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { projectsApi } from '../api/client.js';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const res = await projectsApi.list();
      if (res.data.success) {
        setProjects(res.data.data.filter(
          (project) => typeof project.generatedImage === 'string' && project.generatedImage.trim().length > 0,
        ));
      }
    } catch (err) {
      console.error('Failed to load projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
    });
  };

  return (
    <>
      <div className="dashboard-header">
        <h1>Welcome back, {user?.name?.split(' ')[0] || 'Creator'} 👋</h1>
        <p>Manage your AI-generated product visuals</p>
      </div>

      <div className="stats-row">
        <div className="stat-card" style={{ animationDelay: '0.1s' }}>
          <div className="stat-label">Credits Remaining</div>
          <div className="stat-value">{user?.credits ?? 0}</div>
        </div>
        <div className="stat-card" style={{ animationDelay: '0.2s' }}>
          <div className="stat-label">Total Projects</div>
          <div className="stat-value">{projects.length}</div>
        </div>
        <div className="stat-card" style={{ animationDelay: '0.3s' }}>
          <div className="stat-label">Video access</div>
          <div className="stat-value stat-value-small">{user?.isPaid ? 'Unlocked' : 'Paid plan'}</div>
          {!user?.isPaid && <Link className="stat-link" to="/plans">Explore plans →</Link>}
        </div>
      </div>

      <div className="projects-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2>Your Projects</h2>
          <Link to="/create" className="btn btn-primary btn-sm">
            ✦ New Project
          </Link>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <div className="spinner" />
          </div>
        ) : projects.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎨</div>
            <h3>No generated images yet</h3>
            <p>Once an image is generated, it will appear here.</p>
            <Link to="/create" className="btn btn-primary">
              ✦ Create Your First Project
            </Link>
          </div>
        ) : (
          <div className="projects-grid">
            {projects.map((project, index) => (
              <div
                key={project.id}
                className="card project-card animate-fadeInUp"
                style={{ animationDelay: `${index * 0.1}s` }}
                onClick={() => navigate(`/project/${project.id}`)}
              >
                {project.generatedImage ? (
                  <img
                    className="project-card-image"
                    src={project.generatedImage}
                    alt={project.projectName}
                    loading="lazy"
                  />
                ) : (
                  <div className="project-card-placeholder">🎨</div>
                )}
                <div className="project-card-body">
                  <h3>{project.projectName}</h3>
                  <div className="project-meta">
                    <span>{formatDate(project.createdAt)}</span>
                    {project.generatedVideo ? (
                      <span className="project-badge badge-video">Video Ready</span>
                    ) : (
                      <span className="project-badge badge-image">Image</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
