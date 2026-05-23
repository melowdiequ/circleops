import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FolderGit2, 
  Plus, 
  Search, 
  Filter, 
  ChevronRight, 
  X,
  AlertCircle
} from 'lucide-react';

function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Create Project Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Planning');
  const [createError, setCreateError] = useState(null);

  const fetchProjects = () => {
    Promise.resolve().then(() => setLoading(true));
    let url = '/api/projects';
    const params = [];
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    if (statusFilter) params.push(`status=${encodeURIComponent(statusFilter)}`);
    if (params.length > 0) url += `?${params.join('&')}`;

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to retrieve projects list');
        return res.json();
      })
      .then((data) => {
        setProjects(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProjects();
  };

  const handleCreateProject = (e) => {
    e.preventDefault();
    setCreateError(null);

    const body = { name, description, status };

    fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) throw new Error(payload.error || 'Failed to create project entry.');
        return payload;
      })
      .then(() => {
        setIsCreateOpen(false);
        setName('');
        setDescription('');
        setStatus('Planning');
        fetchProjects();
      })
      .catch((err) => {
        setCreateError(err.message);
      });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Planning': return 'bg-blue-500/10 border-blue-500/30 text-blue-400';
      case 'Active': return 'bg-green-500/10 border-green-500/30 text-green-400';
      case 'Completed': return 'bg-brand-teal/10 border-brand-teal/30 text-brand-teal';
      case 'On Hold': return 'bg-red-500/10 border-red-500/30 text-red-400';
      default: return 'bg-gray-500/10 border-gray-500/30 text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-white tracking-wide">Project Ecosystem</h3>
          <p className="text-xs text-gray-400">Deploy custom workspaces for student initiatives and track progress metrics.</p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center gap-2 bg-brand-violet hover:bg-brand-violet/90 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-md shadow-brand-violet/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Project
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-brand-card/30 border border-brand-border p-4 rounded-2xl">
        <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full md:max-w-md relative">
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-brand-dark/50 border border-brand-border rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-teal/80 font-medium"
          />
          <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
          <button type="submit" className="hidden" />
        </form>

        <div className="flex items-center gap-2 w-full md:w-auto self-end shrink-0">
          <Filter className="w-4 h-4 text-gray-500" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-brand-dark/50 border border-brand-border rounded-xl text-sm text-gray-300 px-3 py-2 focus:outline-none focus:border-brand-teal/80 font-medium cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="Planning">Planning</option>
            <option value="Active">Active</option>
            <option value="Completed">Completed</option>
            <option value="On Hold">On Hold</option>
          </select>
        </div>
      </div>

      {/* Project Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-44 bg-brand-card/30 border border-brand-border/40 rounded-2xl"></div>
          ))}
        </div>
      ) : error ? (
        <div className="p-6 text-center bg-red-950/20 border border-red-800/40 rounded-2xl text-red-200">
          <p className="font-bold">Error loading projects: {error}</p>
        </div>
      ) : projects.length === 0 ? (
        <div className="p-12 text-center bg-brand-card/15 border border-brand-border rounded-2xl text-gray-500 space-y-2">
          <FolderGit2 className="w-8 h-8 mx-auto stroke-1 text-gray-600" />
          <p className="text-sm">No active project initiatives found matching search filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((p) => (
            <div key={p.id} className="p-6 bg-brand-card/25 border border-brand-border rounded-2xl hover:border-brand-violet/40 transition-all duration-300 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <h4 className="font-bold text-white tracking-wide text-base">{p.name}</h4>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusBadge(p.status)}`}>
                    {p.status}
                  </span>
                </div>
                <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                  {p.description || 'No description provided.'}
                </p>
              </div>

              {/* Progress and indicators */}
              <div className="space-y-4 pt-3 border-t border-brand-border/40">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono font-semibold">
                    <span className="text-gray-500">Progress completion</span>
                    <span className="text-brand-teal">{p.progress}%</span>
                  </div>
                  <div className="w-full bg-brand-dark h-1.5 rounded-full overflow-hidden border border-brand-border/30">
                    <div className="bg-brand-teal h-full transition-all duration-300" style={{ width: `${p.progress}%` }}></div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500 font-mono">
                  <span>Members: <strong className="text-white">{p.memberCount}</strong></span>
                  <span>Tasks: <strong className="text-white">{p.taskCount}</strong></span>
                  <Link
                    to={`/projects/${p.id}`}
                    className="flex items-center gap-0.5 text-brand-teal hover:underline font-semibold"
                  >
                    Manage Workspace <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE PROJECT MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-brand-card border border-brand-border rounded-3xl overflow-hidden shadow-2xl animate-scaleUp">
            <div className="flex items-center justify-between p-6 border-b border-brand-border">
              <h4 className="font-bold text-white text-lg">Create Project Workspace</h4>
              <button onClick={() => setIsCreateOpen(false)} className="text-gray-400 hover:text-white p-1 hover:bg-white/5 rounded-lg transition-all cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="p-6 space-y-4">
              {createError && (
                <div className="p-3 bg-red-950/20 border border-red-800/40 rounded-xl text-red-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 stroke-2" />
                  <span>{createError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs text-gray-400 font-semibold uppercase">Project Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Website Overhaul"
                  className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white focus:outline-none focus:border-brand-teal/80 text-sm font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400 font-semibold uppercase">Project Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summarize initiative goals, timelines, and deliverables..."
                  rows="3"
                  className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white focus:outline-none focus:border-brand-teal/80 text-sm resize-none font-medium leading-relaxed"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400 font-semibold uppercase">Initial Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white text-sm focus:outline-none focus:border-brand-teal/80 cursor-pointer"
                >
                  <option value="Planning">Planning</option>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                  <option value="On Hold">On Hold</option>
                </select>
              </div>

              <div className="pt-4 border-t border-brand-border flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-brand-border hover:bg-white/5 text-gray-400 hover:text-white transition-all text-sm font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-brand-violet hover:bg-brand-violet/90 text-white font-semibold transition-all text-sm cursor-pointer"
                >
                  Deploy Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Projects;
