import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { getMe } from './redux/slices/authSlice';

// Layout
import Navbar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import EventsPage from './pages/EventsPage';
import EventDetail from './pages/EventDetail';

// Dashboards
import StudentDashboard from './pages/dashboards/StudentDashboard';
import ClubHeadDashboard from './pages/dashboards/ClubHeadDashboard';
import ProfessorDashboard from './pages/dashboards/ProfessorDashboard';

// Protected route component
const ProtectedRoute = ({ children, roles }) => {
  const { isLoggedIn, user } = useSelector(s => s.auth);
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/" replace />;
  return children;
};

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getMe());
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-[#0f0f1a] text-white flex flex-col">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1a1a2e', color: '#fff', border: '1px solid #6366f1' } }} />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:id" element={<EventDetail />} />

          <Route path="/dashboard/student" element={
            <ProtectedRoute roles={['STUDENT']}>
              <StudentDashboard />
            </ProtectedRoute>
          } />

          <Route path="/dashboard/club-head" element={
            <ProtectedRoute roles={['CLUB_HEAD']}>
              <ClubHeadDashboard />
            </ProtectedRoute>
          } />

          <Route path="/dashboard/professor" element={
            <ProtectedRoute roles={['PROFESSOR']}>
              <ProfessorDashboard />
            </ProtectedRoute>
          } />

          <Route path="/dashboard" element={<DashboardRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

// Redirect to the right dashboard based on role
function DashboardRedirect() {
  const { user, isLoggedIn } = useSelector(s => s.auth);
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  const routes = { STUDENT: '/dashboard/student', CLUB_HEAD: '/dashboard/club-head', PROFESSOR: '/dashboard/professor' };
  return <Navigate to={routes[user?.role] || '/'} replace />;
}

export default App;
