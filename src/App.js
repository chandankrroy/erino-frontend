import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext, AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import LeadsList from './pages/LeadsList';
import LeadForm from './pages/LeadForm';
import Navigation from './components/Navigation';
import './App.css';

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  
  if (loading) {
    return <div className="loading">Loading...</div>;
  }
  
  return user ? children : <Navigate to="/login" />;
};

function AppContent() {
  const { user } = useContext(AuthContext);

  return (
    <div className="App">
      {user && <Navigation />}
      <div className="container">
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/leads" /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/leads" /> : <Register />} />
          <Route 
            path="/leads" 
            element={
              <ProtectedRoute>
                <LeadsList />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/leads/new" 
            element={
              <ProtectedRoute>
                <LeadForm />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/leads/:id/edit" 
            element={
              <ProtectedRoute>
                <LeadForm />
              </ProtectedRoute>
            } 
          />
          <Route path="/" element={<Navigate to={user ? "/leads" : "/login"} />} />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
