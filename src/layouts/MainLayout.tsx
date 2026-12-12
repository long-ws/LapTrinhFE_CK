import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import Navigation from '../components/layout/Navigation';
import { getAuthSession, ensureAuthenticated } from '../services/authService';

const MainLayout = () => {
  useEffect(() => {
    if (getAuthSession() !== null) {
      void ensureAuthenticated().catch(() => undefined);
    }
  }, []);

  return (
    <div className="main-layout">
      <Header />
      <div className="layout-body">
        <Navigation />
        <Sidebar />
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
