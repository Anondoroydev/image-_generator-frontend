import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthCallbackPage() {
  const [error, setError] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const handleAuth = async () => {
      const callbackError = searchParams.get('error');
      if (callbackError) {
        setError(callbackError);
        return;
      }

      const token = searchParams.get('token');
      const accessToken = searchParams.get('accessToken');
      
      if (token || accessToken) {
        try {
          const result = await login(token || accessToken);
          if (result.success) {
            window.location.href = '/';
          } else {
            setError(result.error || 'Login failed — could not verify your profile with the backend server.');
          }
        } catch (err) {
          setError('Login failed — ' + err.message);
        }
        return;
      }


    // If no token in URL, try to fetch from the callback endpoint
    // This handles the case where Google redirects to our backend first
    const code = searchParams.get('code');
    if (code) {
      fetch(`/api/v1/auth/google/callback?code=${code}`, {
        credentials: 'include',
      })
        .then(res => res.json())
        .then(data => {
          if (data.accessToken) {
            login(data.accessToken).then((result) => {
              if (result.success) {
                window.location.href = '/';
              } else {
                setError(result.error || 'Login failed after redirect.');
              }
            });
          } else {
            setError('Login failed — no token received');
          }
        })
        .catch(err => {
          setError('Login failed: ' + err.message);
        });
    } else {
      setError('No authentication code found');
    }
    };
    handleAuth();
  }, []);

  if (error) {
    return (
      <div className="login-page">
        <div className="login-container">
          <div className="login-logo" style={{ background: 'var(--gradient-danger)' }}>❌</div>
          <h1 style={{ color: '#ef4444', background: 'none', WebkitTextFillColor: '#ef4444' }}>Login Failed</h1>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => navigate('/login')}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="generating-pulse">✨</div>
        <p style={{ marginTop: '1.5rem', color: 'var(--text-secondary)' }}>
          Signing you in...
        </p>
      </div>
    </div>
  );
}
