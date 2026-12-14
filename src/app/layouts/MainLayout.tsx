import { Outlet } from 'react-router-dom';
import Header from '../../shared/components/Header';
import Navigation from '../../shared/components/Navigation';

const MainLayout = () => {
  return (
    <div className="main-layout">
      <Header />
      <div className="layout-body">
        <Navigation />
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
