import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useUser } from '../../context/UserContext/UserContext';

const Gatekeeper = ({ children, requireAuth = true, redirectTo = '/login' }) => {
  const { isAuthenticated } = useUser();
  const location = useLocation();

  // If requireAuth is true, user must be logged in
  if (requireAuth) {
    if (!isAuthenticated) {
      // Redirect to login, preserving the intended destination
      return <Navigate to={redirectTo} state={{ from: location }} replace />;
    }
    // User is authenticated, allow access
    return children;
  }

  // If requireAuth is false, user must NOT be logged in (for login/signup pages)
  if (isAuthenticated) {
    // User is already logged in, redirect to home or previous page
    const from = location.state?.from?.pathname || '/';
    return <Navigate to={from} replace />;
  }

  // User is not authenticated, allow access to public pages
  return children;
};

export default Gatekeeper;
