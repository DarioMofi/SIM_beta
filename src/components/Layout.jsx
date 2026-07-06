import React, { useState, useEffect } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import './Layout.css';
import { Bell, Map, LayoutDashboard, FileSpreadsheet, BarChart2, Settings, Sun, Moon } from 'lucide-react';

const Layout = () => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="app-container">
      <div className="main-content">
        <header className="topbar">
          <div className="topbar-logo">
            <Map className="logo-icon" size={24} color="var(--primary-blue)" />
            <div className="logo-text">
              <h2>SIM</h2>
            </div>
          </div>
          
          <nav className="topbar-nav">
            <NavLink to="/" className={({isActive}) => isActive ? "nav-link active" : "nav-link"} end>
              Inicio
            </NavLink>
            <NavLink to="/dashboard" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/matriz" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <FileSpreadsheet size={18} />
              <span>Matriz</span>
            </NavLink>
            <NavLink to="/analisis" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <BarChart2 size={18} />
              <span>Análisis</span>
            </NavLink>
            <NavLink to="/admin" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <Settings size={18} />
              <span>Admin</span>
            </NavLink>
          </nav>

          <div className="topbar-actions">
            <button className="theme-toggle-btn" onClick={toggleTheme} aria-label="Toggle Theme">
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <div className="user-profile">
              <div className="avatar">A</div>
            </div>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
