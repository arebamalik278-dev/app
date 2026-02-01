import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import backendApi from '../../services/api/backendApi';
import './AuthCallback.css';

const AuthCallback = () => {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const handleCallback = async () => {
      const token = searchParams.get('token');
      const errorParam = searchParams.get('error');
      const detailsParam = searchParams.get('details');

      if (errorParam) {
        const errorMessage = detailsParam ? decodeURIComponent(detailsParam) : 'Google authentication failed. Please try again.';
        setError(errorMessage);
        setLoading(false);
        return;
      }

      if (!token) {
        setError('No authentication token received.');
        setLoading(false);
        return;
      }

      try {
        console.log('AuthCallback: Processing OAuth token');
        console.log('Token:', token.substring(0, 50) + '...');
        
        // Store token in localStorage
        localStorage.setItem('shophub_token', token);
        
        // Fetch user data from backend
        try {
          const userResponse = await backendApi.verifyToken(token);
          if (userResponse.success && userResponse.data) {
            const userData = {
              ...userResponse.data,
              token: token
            };
            localStorage.setItem('shophub_user', JSON.stringify(userData));
            console.log('AuthCallback: User data fetched and stored');
          }
        } catch (userError) {
          console.warn('AuthCallback: Could not fetch user data, will fetch on next page load:', userError);
          // Continue anyway - the user data will be fetched on the next page load
        }
        
        console.log('AuthCallback: Login successful - redirecting to home');
        
        // Redirect to home
        navigate('/', { replace: true });
      } catch (err) {
        console.error('Auth callback error:', err);
        setError('An error occurred during authentication: ' + (err.message || 'Unknown error'));
      } finally {
        setLoading(false);
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

  if (loading) {
    return (
      <div className="auth-callback-page">
        <div className="auth-callback-container">
          <div className="auth-callback-loading"></div>
          <p className="auth-callback-text">Completing sign in...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-callback-page">
      <div className="auth-callback-container">
        <h2 className="auth-callback-error">Authentication Failed</h2>
        <p className="auth-callback-text">{error}</p>
        <button 
          className="auth-callback-retry"
          onClick={() => navigate('/login')}
        >
          Back to Sign In
        </button>
      </div>
    </div>
  );
};

export default AuthCallback;
