import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  UserCheck, 
  FolderGit2, 
  AlertTriangle, 
  Sparkles,
  ArrowRight,
  TrendingUp,
  Clock
} from 'lucide-react';

function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/dashboard/metrics')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load metrics');
        return res.json();
      })
      .then((payload) => {
        setData(payload);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        {/* Metric Cards Loading */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-brand-card/50 border border-brand-border/40 rounded-2xl"></div>
          ))}
        </div>
        {/* Grid Loading */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-96 bg-brand-card/50 border border-brand-border/40 rounded-2xl"></div>
          <div className="h-96 bg-brand-card/50 border border-brand-border/40 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-950/20 border border-red-800/40 rounded-2xl flex items-center gap-4 text-red-200">
        <AlertTriangle className="w-8 h-8 text-red-500 shrink-0" />
        <div>
          <h4 className="font-bold text-lg">Metrics Service Unavailable</h4>
          <p className="text-sm text-red-300/80">Could not retrieve dashboard statistics. Ensure the Express backend is running. (Error: {error})</p>
        </div>
      </div>
    );
  }

  const { metrics, recentActivity } = data;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative p-8 rounded-3xl overflow-hidden glass-card border border-brand-border/60 flex items-center justify-between">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-violet/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-brand-teal/5 rounded-full blur-3xl -mb-10"></div>
        
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-violet/20 border border-brand-violet/40 rounded-full text-xs text-brand-teal font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            System Live
          </div>
          <h3 className="text-3xl font-extrabold text-white tracking-wide">
            Welcome Back, Officer
          </h3>
          <p className="text-sm text-gray-400 max-w-xl leading-relaxed">
            Manage your recruitment pipeline, onboarding task structures, and student projects for the Wizards' Circle organization.
          </p>
        </div>
      </div>

      {/* Warning Panel for Overdue Tasks */}
      {metrics.overdueTasksCount > 0 && (
        <div className="p-4 bg-amber-950/20 border border-amber-500/30 rounded-2xl flex items-center justify-between gap-4 text-amber-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-sm">Action Needed: Overdue Tasks Detected</p>
              <p className="text-xs text-amber-300/80">There are {metrics.overdueTasksCount} task deadlines in incomplete states. Review workloads to avoid bottlenecks.</p>
            </div>
          </div>
          <Link to="/tasks" className="text-xs font-semibold text-brand-teal hover:underline flex items-center gap-1 shrink-0">
            View Task Board <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      )}

      {/* Metric Indicator Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Applicants */}
        <div className="p-6 rounded-2xl bg-brand-card/40 border border-brand-border flex items-center justify-between relative overflow-hidden group hover:border-brand-violet/40 transition-all duration-300">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Applicants</span>
            <h4 className="text-3xl font-extrabold text-white">{metrics.totalApplicants}</h4>
            <span className="text-[11px] text-brand-teal font-semibold font-mono block">Active Pipeline</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-brand-violet/15 flex items-center justify-center text-brand-violet">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        {/* Active Members */}
        <div className="p-6 rounded-2xl bg-brand-card/40 border border-brand-border flex items-center justify-between relative overflow-hidden group hover:border-brand-teal/40 transition-all duration-300">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Roster Members</span>
            <h4 className="text-3xl font-extrabold text-white">{metrics.totalMembers}</h4>
            <span className="text-[11px] text-brand-teal font-semibold font-mono block">Active Officers</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-brand-teal/15 flex items-center justify-center text-brand-teal">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Projects */}
        <div className="p-6 rounded-2xl bg-brand-card/40 border border-brand-border flex items-center justify-between relative overflow-hidden group hover:border-brand-violet/40 transition-all duration-300">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Active Projects</span>
            <h4 className="text-3xl font-extrabold text-white">{metrics.totalProjects}</h4>
            <span className="text-[11px] text-brand-teal font-semibold font-mono block">{metrics.projectsByStatus.Active} Live Workspaces</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-brand-violet/15 flex items-center justify-center text-brand-violet">
            <FolderGit2 className="w-6 h-6" />
          </div>
        </div>

        {/* Onboarding Average */}
        <div className="p-6 rounded-2xl bg-brand-card/40 border border-brand-border flex items-center justify-between relative overflow-hidden group hover:border-brand-teal/40 transition-all duration-300">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Onboarding Progress</span>
            <h4 className="text-3xl font-extrabold text-white">{metrics.onboardingAverage}%</h4>
            <span className="text-[11px] text-brand-teal font-semibold font-mono block">Roster Compliance</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-brand-teal/15 flex items-center justify-center text-brand-teal">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Grid: Columns & Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Panel: Applicants & Projects Breakdown */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recruitment pipeline stats */}
          <div className="p-6 rounded-2xl bg-brand-card/30 border border-brand-border space-y-4">
            <h4 className="font-bold text-white tracking-wide">Recruitment Pipeline States</h4>
            <div className="grid grid-cols-5 gap-3">
              {Object.entries(metrics.applicantsByStatus).map(([status, count]) => (
                <div key={status} className="p-4 rounded-xl bg-brand-card/65 border border-brand-border/40 text-center space-y-1">
                  <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">{status}</span>
                  <p className="text-xl font-extrabold text-white">{count}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Project Portfolio Statuses */}
          <div className="p-6 rounded-2xl bg-brand-card/30 border border-brand-border space-y-4">
            <h4 className="font-bold text-white tracking-wide">Project Workspace Allocations</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(metrics.projectsByStatus).map(([status, count]) => (
                <div key={status} className="p-4 rounded-xl bg-brand-card/65 border border-brand-border/40 space-y-2">
                  <span className="text-xs text-gray-500 font-semibold uppercase">{status}</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-extrabold text-white">{count}</span>
                    <span className="text-[10px] text-gray-500">projects</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel: Recent Activity Feed */}
        <div className="p-6 rounded-2xl bg-brand-card/30 border border-brand-border flex flex-col h-[340px]">
          <div className="flex items-center justify-between pb-4 border-b border-brand-border">
            <h4 className="font-bold text-white tracking-wide flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-teal" />
              Recent Activity Logs
            </h4>
          </div>

          <div className="flex-1 overflow-y-auto pt-4 space-y-4 pr-1">
            {recentActivity.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 space-y-2">
                <Sparkles className="w-6 h-6 stroke-1" />
                <p className="text-xs">No recent activity logged</p>
              </div>
            ) : (
              recentActivity.map((activity, idx) => (
                <div key={idx} className="flex gap-3 text-xs group hover:bg-white/2 animate-fadeIn">
                  <div className="shrink-0 mt-0.5">
                    <span className={`w-2.5 h-2.5 rounded-full block border ${
                      activity.category === 'recruitment' 
                        ? 'bg-brand-violet border-brand-violet' 
                        : activity.category === 'project' 
                        ? 'bg-brand-teal border-brand-teal' 
                        : 'bg-green-500 border-green-500'
                    }`}></span>
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-semibold text-white group-hover:text-brand-teal transition-colors">
                      {activity.title}
                    </p>
                    <p className="text-[10px] text-gray-500">{activity.details}</p>
                    <span className="text-[9px] text-gray-600 block font-mono">
                      {new Date(activity.date).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;
