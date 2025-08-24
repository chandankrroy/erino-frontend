import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navigation = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const result = await logout();
    if (result.success) {
      navigate('/login');
    }
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="nav">
      <div className="nav-container">
        <Link to="/leads" className="nav-brand">
          Lead Manager
        </Link>
        
        <div className="nav-menu">
          <Link 
            to="/leads" 
            className={`nav-link ${isActive('/leads') ? 'active' : ''}`}
          >
            Leads
          </Link>
          
          <Link 
            to="/leads/new" 
            className={`nav-link ${isActive('/leads/new') ? 'active' : ''}`}
          >
            New Lead
          </Link>
          
          <span className="nav-user">
            Welcome, {user?.first_name}!
          </span>
          
          <button 
            onClick={handleLogout}
            className="btn btn-secondary"
            style={{ margin: 0 }}
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
