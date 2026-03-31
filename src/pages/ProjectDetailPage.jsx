import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { projectsApi } from '../api/client.js';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [videoLoading, setVideoLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProject();
  }, [id]);

  const loadProject = async () => {
    try {
      const res = await projectsApi.getById(id);
      if (res.data.success) {
        setProject(res.data.data);
      }
    } catch (err) {
      setError('Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (user.credits < 10) {
      setError('Insufficient credits. Video generation requires 10 credits.');
      return;
    }

    setVideoLoading(true);
    setError(null);

    try {
      const res = await projectsApi.generateVideo(id);
      if (res.data.success) {
        setProject(res.data.data);
        await refreshUser();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Video generation failed');
    } finally {
      setVideoLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🔍</div>
        <h3>Project not found</h3>
        <button className="btn btn-primary" onClick={() => navigate('/')}>Back to Dashboard</button>
      </div>
    );
  }

  return (
    <div className="detail-page">
      {videoLoading && (
        <div className="generating-overlay">
          <div className="generating-pulse">🎥</div>
          <div className="generating-text">Generating video...</div>
          <div className="generating-sub">This may take several minutes. Please wait.</div>
        </div>
      )}

      <div className="detail-header">
        <div>
          <h1>{project.projectName}</h1>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            {formatDate(project.createdAt)}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/')}>
            ← Back
          </button>
          {!project.generatedVideo && project.generatedImage && (
            <button
              className="btn btn-primary btn-sm"
              onClick={handleGenerateVideo}
              disabled={videoLoading}
              id="generate-video-btn"
            >
              🎥 Generate Video (10 credits)
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="toast toast-error" style={{ position: 'relative', bottom: 'auto', right: 'auto', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {/* Images Grid */}
      <div className="detail-images">
        <div className="detail-image-card">
          <img src={project.productImage} alt="Product" />
          <div className="image-label">Product</div>
        </div>
        <div className="detail-image-card">
          <img src={project.modelImage} alt="Model" />
          <div className="image-label">Model</div>
        </div>
        <div className="detail-image-card" style={{ border: '1px solid rgba(139,92,246,0.4)' }}>
          <img src={project.generatedImage} alt="AI Generated" />
          <div className="image-label" style={{ color: 'var(--accent-purple)' }}>✨ AI Generated</div>
        </div>
      </div>

      {/* Project Info */}
      <div className="glass-card detail-info">
        <div className="detail-info-row">
          <span className="detail-info-label">Product Name</span>
          <span className="detail-info-value">{project.productName}</span>
        </div>
        {project.productDescription && (
          <div className="detail-info-row">
            <span className="detail-info-label">Description</span>
            <span className="detail-info-value">{project.productDescription}</span>
          </div>
        )}
        <div className="detail-info-row">
          <span className="detail-info-label">Aspect Ratio</span>
          <span className="detail-info-value">{project.aspectRatio}</span>
        </div>
        {project.userPrompt && (
          <div className="detail-info-row">
            <span className="detail-info-label">Custom Prompt</span>
            <span className="detail-info-value" style={{ maxWidth: '60%', textAlign: 'right' }}>{project.userPrompt}</span>
          </div>
        )}
      </div>

      {/* Video Section */}
      {project.generatedVideo && (
        <div className="glass-card video-section">
          <h2>🎥 Generated Video</h2>
          <video controls src={project.generatedVideo} style={{ marginTop: '1rem' }}>
            Your browser does not support the video tag.
          </video>
        </div>
      )}
    </div>
  );
}
