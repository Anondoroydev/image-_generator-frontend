import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { projectsApi } from '../api/client.js';

export default function CreateProjectPage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  
  const [form, setForm] = useState({
    projectName: '',
    productName: '',
    productDescription: '',
    userPrompt: '',
    aspectRatio: '9:16',
  });

  const [productImage, setProductImage] = useState(null);
  const [modelImage, setModelImage] = useState(null);
  const [productPreview, setProductPreview] = useState(null);
  const [modelPreview, setModelPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const productRef = useRef(null);
  const modelRef = useRef(null);

  const handleImageSelect = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const preview = URL.createObjectURL(file);
    if (type === 'product') {
      setProductImage(file);
      setProductPreview(preview);
    } else {
      setModelImage(file);
      setModelPreview(preview);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!productImage || !modelImage) {
      setError('Please upload both a product image and a model image');
      return;
    }

    if (user.credits < 5) {
      setError('Insufficient credits. You need at least 5 credits.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('productImage', productImage);
      formData.append('modelImage', modelImage);
      formData.append('projectName', form.projectName || 'Untitled Project');
      formData.append('productName', form.productName || 'Product');
      formData.append('productDescription', form.productDescription);
      formData.append('userPrompt', form.userPrompt);
      formData.append('aspectRatio', form.aspectRatio);

      const res = await projectsApi.create(formData);
      if (res.data.success) {
        await refreshUser();
        navigate(`/project/${res.data.data.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Project creation failed');
    } finally {
      setLoading(false);
    }
  };

  const aspectRatios = ['9:16', '16:9', '1:1', '4:5'];

  return (
    <div className="create-page">
      {loading && (
        <div className="generating-overlay">
          <div className="generating-pulse">🧠</div>
          <div className="generating-text">AI is generating your image...</div>
          <div className="generating-sub">This may take 1-3 minutes. Please don't close this page.</div>
        </div>
      )}

      <h1>Create New Project</h1>
      <p className="subtitle">Upload your product and model images — AI will create stunning visuals</p>

      <form onSubmit={handleSubmit}>
        {/* Image Upload */}
        <div className="form-section" style={{ animationDelay: '0.1s' }}>
          <h2>📸 Upload Images</h2>
          <div className="upload-grid">
            <div
              className={`upload-zone ${productPreview ? 'has-file' : ''}`}
              onClick={() => productRef.current?.click()}
            >
              {productPreview ? (
                <img src={productPreview} alt="Product" className="upload-preview" />
              ) : (
                <>
                  <div className="upload-icon">🛍️</div>
                  <div className="upload-label">Product Image</div>
                  <div className="upload-hint">Click to upload or drag & drop</div>
                </>
              )}
              <input
                ref={productRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleImageSelect(e, 'product')}
                id="upload-product-image"
              />
            </div>

            <div
              className={`upload-zone ${modelPreview ? 'has-file' : ''}`}
              onClick={() => modelRef.current?.click()}
            >
              {modelPreview ? (
                <img src={modelPreview} alt="Model" className="upload-preview" />
              ) : (
                <>
                  <div className="upload-icon">🧑</div>
                  <div className="upload-label">Model Image</div>
                  <div className="upload-hint">Click to upload or drag & drop</div>
                </>
              )}
              <input
                ref={modelRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleImageSelect(e, 'model')}
                id="upload-model-image"
              />
            </div>
          </div>
        </div>

        {/* Project Details */}
        <div className="form-section" style={{ animationDelay: '0.2s' }}>
          <h2>📝 Project Details</h2>

          <div className="form-group">
            <label htmlFor="projectName">Project Name</label>
            <input
              id="projectName"
              className="form-input"
              placeholder="e.g. Summer Watch Campaign"
              value={form.projectName}
              onChange={(e) => setForm(f => ({ ...f, projectName: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label htmlFor="productName">Product Name *</label>
            <input
              id="productName"
              className="form-input"
              placeholder="e.g. Luxury Watch, Designer Bag"
              value={form.productName}
              onChange={(e) => setForm(f => ({ ...f, productName: e.target.value }))}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="productDescription">Product Description</label>
            <textarea
              id="productDescription"
              className="form-input"
              placeholder="Describe product details — color, material, style..."
              value={form.productDescription}
              onChange={(e) => setForm(f => ({ ...f, productDescription: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label htmlFor="userPrompt">Custom Prompt (optional)</label>
            <textarea
              id="userPrompt"
              className="form-input"
              placeholder="Override the AI prompt with your own creative direction..."
              value={form.userPrompt}
              onChange={(e) => setForm(f => ({ ...f, userPrompt: e.target.value }))}
            />
          </div>
        </div>

        {/* Aspect Ratio */}
        <div className="form-section" style={{ animationDelay: '0.3s' }}>
          <h2>📐 Aspect Ratio</h2>
          <div className="aspect-ratio-selector">
            {aspectRatios.map(ratio => (
              <button
                key={ratio}
                type="button"
                className={`aspect-option ${form.aspectRatio === ratio ? 'active' : ''}`}
                onClick={() => setForm(f => ({ ...f, aspectRatio: ratio }))}
              >
                {ratio}
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="submit-section" style={{ animationDelay: '0.4s' }}>
          {error && (
            <div className="toast toast-error" style={{ position: 'relative', bottom: 'auto', right: 'auto', marginBottom: '1rem' }}>
              {error}
            </div>
          )}

          <div className="credit-cost">
            <span className="cost-label">Cost</span>
            <span className="cost-value">5 Credits ⚡</span>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={loading || !productImage || !modelImage}
            style={{ width: '100%' }}
            id="generate-image-btn"
          >
            {loading ? 'Generating...' : '✨ Generate AI Image'}
          </button>
        </div>
      </form>
    </div>
  );
}
