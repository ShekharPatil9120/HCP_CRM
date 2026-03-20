import React from 'react';
import { Link } from 'react-router-dom';

const Sidebar = () => {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>HCP CRM</h2>
      </div>
      <nav className="sidebar-nav">
        <Link to="/" className="nav-item">Dashboard</Link>
        <Link to="/log" className="nav-item">Log Interaction</Link>
        <Link to="/interactions" className="nav-item">Interactions</Link>
      </nav>
    </div>
  );
};

export default Sidebar;