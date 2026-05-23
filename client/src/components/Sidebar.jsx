import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  UserCheck, 
  Users, 
  FolderGit2, 
  CheckSquare, 
  Sparkles 
} from 'lucide-react';

function Sidebar() {
  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Applicants', path: '/applicants', icon: UserCheck },
    { name: 'Members', path: '/members', icon: Users },
    { name: 'Projects', path: '/projects', icon: FolderGit2 },
    { name: 'Tasks', path: '/tasks', icon: CheckSquare },
    { name: 'Wizard Assistant', path: '/assistant', icon: Sparkles },
  ];

  return (
    <aside className="w-64 bg-brand-card/85 backdrop-blur-md border-r border-brand-border h-screen sticky top-0 flex flex-col z-30">
      {/* Brand Header */}
      <div className="h-20 flex items-center px-6 border-b border-brand-border gap-3">
        <div className="w-9 h-9 rounded-full bg-brand-violet/20 border border-brand-violet flex items-center justify-center text-brand-teal glow-teal">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h1 className="font-extrabold tracking-wide text-lg bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            CircleOps
          </h1>
          <p className="text-[10px] text-brand-teal tracking-wider uppercase font-semibold font-mono">
            Wizards' Circle
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-gradient-to-r from-brand-violet/20 to-brand-teal/10 border-l-4 border-brand-teal text-white shadow-lg shadow-brand-violet/5'
                    : 'text-gray-400 hover:text-white hover:bg-white/5 border-l-4 border-transparent'
                }`
              }
            >
              <Icon className="w-5 h-5 group-hover:scale-105 transition-transform duration-200" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Roster Footer Info */}
      <div className="p-4 border-t border-brand-border bg-brand-dark/20 text-center">
        <span className="text-[11px] text-gray-500 font-mono">Internal Ops System</span>
      </div>
    </aside>
  );
}

export default Sidebar;
