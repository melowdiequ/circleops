import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  UserCheck, 
  Search, 
  Filter, 
  Plus, 
  ChevronRight, 
  UserPlus, 
  X,
  AlertCircle
} from 'lucide-react';

function Applicants() {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Create Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [answers, setAnswers] = useState('');
  const [createError, setCreateError] = useState(null);
  
  // Convert Modal State
  const [convertingApplicant, setConvertingApplicant] = useState(null);
  const [committee, setCommittee] = useState('Development');
  const [convertError, setConvertError] = useState(null);
  const [convertSuccess, setConvertSuccess] = useState(null);

  const fetchApplicants = () => {
    Promise.resolve().then(() => setLoading(true));
    let url = '/api/applicants';
    const params = [];
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    if (statusFilter) params.push(`status=${encodeURIComponent(statusFilter)}`);
    if (params.length > 0) url += `?${params.join('&')}`;

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to retrieve applicants');
        return res.json();
      })
      .then((data) => {
        setApplicants(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchApplicants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]); // Reload immediately on status change

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchApplicants();
  };

  // Create Applicant handler
  const handleCreateApplicant = (e) => {
    e.preventDefault();
    setCreateError(null);

    const body = {
      name,
      email,
      phone,
      resume_url: resumeUrl,
      application_answers: answers ? { q1: answers } : {}
    };

    fetch('/api/applicants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) throw new Error(payload.error || 'Failed to create applicant profile.');
        return payload;
      })
      .then(() => {
        setIsCreateOpen(false);
        // Clear fields
        setName('');
        setEmail('');
        setPhone('');
        setResumeUrl('');
        setAnswers('');
        fetchApplicants();
      })
      .catch((err) => {
        setCreateError(err.message);
      });
  };

  // Convert Applicant handler
  const handleConvertApplicant = (e) => {
    e.preventDefault();
    setConvertError(null);
    setConvertSuccess(null);

    fetch(`/api/applicants/${convertingApplicant.id}/convert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ committee })
    })
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) throw new Error(payload.error || 'Failed to convert applicant.');
        return payload;
      })
      .then((payload) => {
        setConvertSuccess(payload.message);
        setTimeout(() => {
          setConvertingApplicant(null);
          setConvertSuccess(null);
          fetchApplicants();
        }, 1500);
      })
      .catch((err) => {
        setConvertError(err.message);
      });
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Applied': return 'bg-blue-500/10 border-blue-500/30 text-blue-400';
      case 'Screening': return 'bg-amber-500/10 border-amber-500/30 text-amber-400';
      case 'Interview': return 'bg-brand-violet/10 border-brand-violet/30 text-brand-teal';
      case 'Accepted': return 'bg-green-500/10 border-green-500/30 text-green-400';
      case 'Rejected': return 'bg-red-500/10 border-red-500/30 text-red-400';
      default: return 'bg-gray-500/10 border-gray-500/30 text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-white tracking-wide">Recruitment Pipeline</h3>
          <p className="text-xs text-gray-400">Review application questionnaires and transition prospective officers.</p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center gap-2 bg-brand-violet hover:bg-brand-violet/90 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-md shadow-brand-violet/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Applicant
        </button>
      </div>

      {/* Filters Row */}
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
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-brand-dark/50 border border-brand-border rounded-xl text-sm text-gray-300 px-3 py-2 focus:outline-none focus:border-brand-teal/80 font-medium cursor-pointer"
          >
            <option value="">All States</option>
            <option value="Applied">Applied</option>
            <option value="Screening">Screening</option>
            <option value="Interview">Interview</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Main Applicants List Content */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-brand-card/30 border border-brand-border/40 rounded-xl"></div>
          ))}
        </div>
      ) : error ? (
        <div className="p-6 text-center bg-red-950/20 border border-red-800/40 rounded-2xl text-red-200">
          <p className="font-bold">Error loading applicants: {error}</p>
        </div>
      ) : applicants.length === 0 ? (
        <div className="p-12 text-center bg-brand-card/15 border border-brand-border rounded-2xl text-gray-500 space-y-2">
          <UserCheck className="w-8 h-8 mx-auto stroke-1 text-gray-600" />
          <p className="text-sm">No applicants matching search filters were found.</p>
        </div>
      ) : (
        <div className="bg-brand-card/25 border border-brand-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-brand-border bg-brand-card/45 text-xs text-gray-400 font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/60 text-sm">
                {applicants.map((app) => (
                  <tr key={app.id} className="hover:bg-white/2 transition-colors">
                    <td className="px-6 py-4 font-semibold text-white">{app.name}</td>
                    <td className="px-6 py-4 text-gray-400 font-mono text-xs">{app.email}</td>
                    <td className="px-6 py-4 text-gray-400">{app.phone || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeClass(app.status)}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                      {app.status === 'Accepted' && (
                        <button
                          onClick={() => setConvertingApplicant(app)}
                          className="flex items-center gap-1 bg-brand-teal/20 border border-brand-teal/40 hover:bg-brand-teal/30 hover:border-brand-teal/60 text-brand-teal text-xs px-2.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" /> Convert to Member
                        </button>
                      )}
                      <Link
                        to={`/applicants/${app.id}`}
                        className="p-1.5 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-all flex items-center gap-1 text-xs"
                      >
                        Detail <ChevronRight className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE APPLICANT MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-brand-card border border-brand-border rounded-3xl overflow-hidden shadow-2xl animate-scaleUp">
            <div className="flex items-center justify-between p-6 border-b border-brand-border">
              <h4 className="font-bold text-white text-lg">Add New Applicant</h4>
              <button onClick={() => setIsCreateOpen(false)} className="text-gray-400 hover:text-white p-1 hover:bg-white/5 rounded-lg transition-all cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateApplicant} className="p-6 space-y-4">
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
                  placeholder="e.g. Alice Smith"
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
                  placeholder="e.g. alice@example.com"
                  className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white focus:outline-none focus:border-brand-teal/80 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-semibold uppercase">Phone Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 123-456-7890"
                    className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white focus:outline-none focus:border-brand-teal/80 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-semibold uppercase">Resume Link</label>
                  <input
                    type="url"
                    value={resumeUrl}
                    onChange={(e) => setResumeUrl(e.target.value)}
                    placeholder="http://example.com/resume.pdf"
                    className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white focus:outline-none focus:border-brand-teal/80 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400 font-semibold uppercase">Why do you want to join?</label>
                <textarea
                  value={answers}
                  onChange={(e) => setAnswers(e.target.value)}
                  placeholder="Write initial answers to primary questionnaires..."
                  rows="3"
                  className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white focus:outline-none focus:border-brand-teal/80 text-sm resize-none"
                />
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

      {/* CONVERT TO MEMBER MODAL */}
      {convertingApplicant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-brand-card border border-brand-border rounded-3xl overflow-hidden shadow-2xl animate-scaleUp">
            <div className="flex items-center justify-between p-6 border-b border-brand-border">
              <h4 className="font-bold text-white text-lg">Convert Candidate to Member</h4>
              <button 
                onClick={() => setConvertingApplicant(null)} 
                className="text-gray-400 hover:text-white p-1 hover:bg-white/5 rounded-lg transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConvertApplicant} className="p-6 space-y-4">
              {convertSuccess && (
                <div className="p-4 bg-green-950/20 border border-green-800/40 rounded-xl text-green-200 text-xs">
                  {convertSuccess}
                </div>
              )}

              {convertError && (
                <div className="p-3 bg-red-950/20 border border-red-800/40 rounded-xl text-red-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 stroke-2" />
                  <span>{convertError}</span>
                </div>
              )}

              <p className="text-sm text-gray-400 leading-relaxed">
                Converting <strong className="text-white">{convertingApplicant.name}</strong> will create a new member profile and auto-generate the standard onboarding checklist tasks.
              </p>

              <div className="space-y-1">
                <label className="text-xs text-gray-400 font-semibold uppercase">Assign Committee</label>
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

              <div className="pt-4 border-t border-brand-border flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConvertingApplicant(null)}
                  className="px-4 py-2.5 rounded-xl border border-brand-border hover:bg-white/5 text-gray-400 hover:text-white transition-all text-sm font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!!convertSuccess}
                  className="px-4 py-2.5 rounded-xl bg-brand-teal hover:bg-brand-teal/90 text-brand-dark font-bold transition-all text-sm disabled:opacity-50 cursor-pointer"
                >
                  Onboard Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Applicants;
