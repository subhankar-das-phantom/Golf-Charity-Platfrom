import React from 'react';
import { Routes, Route } from 'react-router-dom';

import ProtectedRoute from './components/common/ProtectedRoute';
import SubscriberRoute from './components/common/SubscriberRoute';
import AdminRoute from './components/common/AdminRoute';
import MainLayout from './components/layout/MainLayout';
import AdminLayout from './components/layout/AdminLayout';

import Landing from './pages/public/Landing';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import Charities from './pages/public/Charities';
import CharityDetail from './pages/public/CharityDetail';

import Dashboard from './pages/subscriber/Dashboard';
import Subscribe from './pages/subscriber/Subscribe';
import Scores from './pages/subscriber/Scores';
import Draws from './pages/subscriber/Draws';
import Winnings from './pages/subscriber/Winnings';
import Settings from './pages/subscriber/Settings';

import AdminDashboard from './pages/admin/AdminDashboard';
import Users from './pages/admin/Users';
import AdminDraws from './pages/admin/AdminDraws';
import AdminCharities from './pages/admin/AdminCharities';
import WinnerReview from './pages/admin/WinnerReview';

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />

      <Route element={<MainLayout />}>
        {/* Public Routes */}
        <Route path="/charities" element={<Charities />} />
        <Route path="/charities/:id" element={<CharityDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Basic Auth: Token Only */}
        <Route element={<ProtectedRoute />}>
          <Route path="/subscribe" element={<Subscribe />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        {/* Subscriber Only: Token + Active Sub */}
        <Route element={<SubscriberRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/scores" element={<Scores />} />
          <Route path="/draws" element={<Draws />} />
          <Route path="/wins" element={<Winnings />} />
        </Route>
      </Route>

      {/* Admin Only: Token + Admin Role */}
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<Users />} />
          <Route path="/admin/draws" element={<AdminDraws />} />
          <Route path="/admin/charities" element={<AdminCharities />} />
          <Route path="/admin/winners" element={<WinnerReview />} />
        </Route>
      </Route>
    </Routes>
  );
};

export default App;
