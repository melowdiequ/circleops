import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Shield, Bell } from 'lucide-react';

function AppLayout() {
  const location = useLocation();
  
  // Format page titles dynamically
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Command Center';
    if (path.startsWith('/applicants')) return 'Recruitment Pipeline';
    if (path.startsWith('/members')) return 'Roster & Onboarding';
    if (path.startsWith('/projects')) return 'Project Ecosystem';
    if (path.startsWith('/tasks')) return 'Operational Tasks';
    return 'CircleOps';
  };

  return (
    <div className="flex min-h-screen bg-brand-dark">
      {/* Navigation Sidebar */}
      <Sidebar />

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-20 border-b border-brand-border bg-brand-card/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-20">
          <div>
            <h2 className="text-xl font-bold text-white tracking-wide">
              {getPageTitle()}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Wizards' Circle Internal Operations Console
            </p>
          </div>

          {/* User profile / System tags */}
          <div className="flex items-center gap-6">
            <button className="relative w-10 h-10 rounded-xl border border-brand-border hover:border-brand-teal/50 hover:bg-white/5 transition-all flex items-center justify-center text-gray-400 hover:text-white cursor-pointer">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-brand-teal rounded-full animate-ping"></span>
              <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-brand-teal rounded-full"></span>
            </button>
            <div className="flex items-center gap-3 pl-6 border-l border-brand-border">
              <div className="text-right">
                <span className="block text-xs font-semibold text-white">Chair Officer</span>
                <span className="block text-[10px] text-brand-teal font-mono tracking-wider font-semibold">Wizards' Circle</span>
              </div>
              <div className="w-9 h-9 rounded-xl bg-brand-violet/20 border border-brand-violet/40 flex items-center justify-center text-brand-violet font-semibold text-sm">
                <Shield className="w-4 h-4 text-brand-teal" />
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Inner Outlet Panel */}
        <main className="flex-1 p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
