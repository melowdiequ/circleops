import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Search, 
  Filter, 
  Plus, 
  ChevronRight, 
  X,
  AlertCircle
} from 'lucide-react';

function Members() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [committeeFilter, setCommitteeFilter] = useState('');

  // Create Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Member');
  const [committee, setCommittee] = useState('Development');
  const [createError, setCreateError] = useState(null);

  const fetchMembers = () => {
    Promise.resolve().then(() => setLoading(true));
    let url = '/api/members';
    const params = [];
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    if (committeeFilter) params.push(`committee=${encodeURIComponent(committeeFilter)}`);
    if (params.length > 0) url += `?${params.join('&')}`;

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to retrieve members list');
        return res.json();
      })
      .then((data) => {
        setMembers(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchMembers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [committeeFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchMembers();
  };

  const handleCreateMember = (e) => {
    e.preventDefault();
    setCreateError(null);

    const body = { name, email, role, committee };

    fetch('/api/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) throw new Error(payload.error || 'Failed to create member roster entry.');
        return payload;
      })
      .then(() => {
        setIsCreateOpen(false);
        setName('');
        setEmail('');
        setRole('Member');
        setCommittee('Development');
        fetchMembers();
      })
      .catch((err) => {
        setCreateError(err.message);
      });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-white tracking-wide">Roster Directory</h3>
          <p className="text-xs text-gray-400">Manage student organization officers, committee alignments, and onboarding compliance checklists.</p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center gap-2 bg-brand-violet hover:bg-brand-violet/90 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-md shadow-brand-violet/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Officer
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-brand-card/30 border border-brand-border p-4 rounded-2xl">
        <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full md:max-w-md relative">
          <input
            type="text"
            placeholder="Search by name or email..."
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
            value={committeeFilter}
            onChange={(e) => setCommitteeFilter(e.target.value)}
            className="bg-brand-dark/50 border border-brand-border rounded-xl text-sm text-gray-300 px-3 py-2 focus:outline-none focus:border-brand-teal/80 font-medium cursor-pointer"
          >
            <option value="">All Committees</option>
            <option value="Recruitment">Recruitment</option>
            <option value="Development">Development</option>
            <option value="Design">Design</option>
            <option value="Relations">Relations</option>
            <option value="General">General</option>
          </select>
        </div>
      </div>

      {/* Roster list */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-brand-card/30 border border-brand-border/40 rounded-xl"></div>
          ))}
        </div>
      ) : error ? (
        <div className="p-6 text-center bg-red-950/20 border border-red-800/40 rounded-2xl text-red-200">
          <p className="font-bold">Error loading roster directory: {error}</p>
        </div>
      ) : members.length === 0 ? (
        <div className="p-12 text-center bg-brand-card/15 border border-brand-border rounded-2xl text-gray-500 space-y-2">
          <Users className="w-8 h-8 mx-auto stroke-1 text-gray-600" />
          <p className="text-sm">No member roster entries matched search filters.</p>
        </div>
      ) : (
        <div className="bg-brand-card/25 border border-brand-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-brand-border bg-brand-card/45 text-xs text-gray-400 font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Committee</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Onboarding Progress</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/60 text-sm">
                {members.map((mem) => (
                  <tr key={mem.id} className="hover:bg-white/2 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-white">{mem.name}</p>
                      <span className="text-[10px] text-gray-500 font-mono">{mem.email}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 rounded bg-brand-dark/60 text-brand-teal text-xs font-semibold border border-brand-border">
                        {mem.committee}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-300 font-semibold">{mem.role}</td>
                    <td className="px-6 py-4 w-64">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-mono font-semibold">
                          <span className="text-gray-400">Onboarding Completion</span>
                          <span className="text-brand-teal">{mem.onboardingProgress}%</span>
                        </div>
                        <div className="w-full bg-brand-dark h-2 rounded-full overflow-hidden border border-brand-border/50">
                          <div
                            className="bg-brand-teal h-full transition-all duration-300"
                            style={{ width: `${mem.onboardingProgress}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/members/${mem.id}`}
                        className="p-1.5 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-all inline-flex items-center gap-1 text-xs"
                      >
                        Checklist Details <ChevronRight className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE OFFICER MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-brand-card border border-brand-border rounded-3xl overflow-hidden shadow-2xl animate-scaleUp">
            <div className="flex items-center justify-between p-6 border-b border-brand-border">
              <h4 className="font-bold text-white text-lg">Add Officer Profile</h4>
              <button onClick={() => setIsCreateOpen(false)} className="text-gray-400 hover:text-white p-1 hover:bg-white/5 rounded-lg transition-all cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMember} className="p-6 space-y-4">
              {createError && (
                <div className="p-3 bg-red-950/20 border border-red-800/40 rounded-xl text-red-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 stroke-2" />
                  <span>{createError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs text-gray-400 font-semibold uppercase">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Caelum Thorne"
                  className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white focus:outline-none focus:border-brand-teal/80 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400 font-semibold uppercase">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. caelum@example.com"
                  className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white focus:outline-none focus:border-brand-teal/80 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-semibold uppercase">Committee</label>
                  <select
                    value={committee}
                    onChange={(e) => setCommittee(e.target.value)}
                    className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white text-sm focus:outline-none focus:border-brand-teal/80 cursor-pointer"
                  >
                    <option value="Recruitment">Recruitment</option>
                    <option value="Development">Development</option>
                    <option value="Design">Design</option>
                    <option value="Relations">Relations</option>
                    <option value="General">General</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-semibold uppercase">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white text-sm focus:outline-none focus:border-brand-teal/80 cursor-pointer"
                  >
                    <option value="Member">Member</option>
                    <option value="Committee Head">Committee Head</option>
                    <option value="Vice Chair">Vice Chair</option>
                    <option value="Chairperson">Chairperson</option>
                  </select>
                </div>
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
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Members;
