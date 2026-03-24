import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const SubscriberRoute = () => {
  const { token, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Explicit instruction: check if subscriptionStatus !== active -> redirect /subscribe
  if (user?.subscriptionStatus !== 'active') {
    return <Navigate to="/subscribe" replace />;
  }

  return <Outlet />;
};

export default SubscriberRoute;
