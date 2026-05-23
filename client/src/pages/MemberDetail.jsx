import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  User, 
  Briefcase, 
  CheckSquare, 
  Square,
  Plus,
  Trash2,
  ClipboardList,
  Sparkles
} from 'lucide-react';

function MemberDetail() {
  const { id } = useParams();
  
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Custom onboarding task creation state
  const [newTaskName, setNewTaskName] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [createError, setCreateError] = useState(null);
  
  // AI onboarding plan states
  const [aiPlanTasks, setAiPlanTasks] = useState([]);
  const [generatingPlan, setGeneratingPlan] = useState(false);

  const fetchMemberDetails = () => {
    Promise.resolve().then(() => setLoading(true));
    fetch(`/api/members/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Member profile not found');
        return res.json();
      })
      .then((data) => {
        setMember(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchMemberDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Handle task status flip
  const handleToggleTask = (task) => {
    const nextStatus = task.status === 'Done' ? 'To Do' : 'Done';
    
    fetch(`/api/onboarding/${task.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus })
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to update onboarding task status');
        return res.json();
      })
      .then(() => {
        // Refetch member details to compute new progress
        fetchMemberDetails();
      })
      .catch((err) => {
        alert(err.message);
      });
  };

  // Handle custom task addition
  const handleAddTask = (e) => {
    e.preventDefault();
    setCreateError(null);

    if (!newTaskName) return;

    fetch(`/api/onboarding/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task_name: newTaskName, priority })
    })
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) throw new Error(payload.error || 'Failed to append onboarding task');
        return payload;
      })
      .then(() => {
        setNewTaskName('');
        setPriority('Medium');
        fetchMemberDetails();
      })
      .catch((err) => {
        setCreateError(err.message);
      });
  };

  const handleGeneratePlan = () => {
    setGeneratingPlan(true);
    setCreateError(null);
    fetch('/api/ai/onboarding-plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ member_id: id })
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to generate onboarding checklist.');
        return data;
      })
      .then((data) => {
        setAiPlanTasks(data.plan || []);
        setGeneratingPlan(false);
      })
      .catch((err) => {
        setGeneratingPlan(false);
        setCreateError(err.message);
      });
  };

  const handleApprovePlan = () => {
    if (aiPlanTasks.length === 0) return;
    setGeneratingPlan(true);
    
    // Save onboarding tasks sequentially
    const savePromises = aiPlanTasks.map(t => {
      return fetch(`/api/onboarding/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task_name: t.task_name,
          priority: t.priority,
          status: 'To Do'
        })
      });
    });

    Promise.all(savePromises)
      .then(() => {
        setAiPlanTasks([]);
        setGeneratingPlan(false);
        fetchMemberDetails();
      })
      .catch((err) => {
        setGeneratingPlan(false);
        setCreateError('Failed to save some AI checklist tasks: ' + err.message);
      });
  };

  // Handle task deletion
  const handleDeleteTask = (taskId) => {
    if (!window.confirm('Are you sure you want to remove this onboarding item?')) return;

    fetch(`/api/onboarding/${taskId}`, {
      method: 'DELETE'
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to delete onboarding task');
        return res.json();
      })
      .then(() => {
        fetchMemberDetails();
      })
      .catch((err) => {
        alert(err.message);
      });
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-6 w-32 bg-brand-card border border-brand-border/40 rounded"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-96 bg-brand-card/30 border border-brand-border/40 rounded-2xl"></div>
          <div className="h-96 bg-brand-card/30 border border-brand-border/40 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link to="/members" className="inline-flex items-center gap-1 text-xs text-brand-teal hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to directory
        </Link>
        <div className="p-6 text-center bg-red-950/20 border border-red-800/40 rounded-2xl text-red-200">
          <p className="font-bold">Error loading member profile: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back link */}
      <div>
        <Link to="/members" className="inline-flex items-center gap-1 text-xs text-brand-teal hover:underline font-semibold">
          <ArrowLeft className="w-4 h-4" /> Back to Roster Directory
        </Link>
      </div>

      {/* Main Panel grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Member Card & Onboarding checklist */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Member Card */}
          <div className="p-6 rounded-2xl bg-brand-card/30 border border-brand-border space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-brand-violet/5 rounded-full blur-2xl"></div>
            
            <div className="flex items-start justify-between relative z-10">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-brand-teal/20 border border-brand-teal/40 flex items-center justify-center text-brand-teal font-extrabold text-lg">
                  <User className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{member.name}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{member.email}</p>
                </div>
              </div>

              <div className="text-right">
                <span className="block text-xs text-gray-500 uppercase font-semibold">Joined Date</span>
                <span className="block mt-0.5 text-xs text-gray-300 font-mono">
                  {new Date(member.joined_at).toLocaleDateString()}
                </span>
              </div>
            </div>

            {/* Grid detail specs */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-brand-border/50 relative z-10">
              <div className="p-3 bg-brand-dark/40 border border-brand-border/30 rounded-xl">
                <span className="block text-[10px] text-gray-500 uppercase font-bold tracking-wider">Committee Assignment</span>
                <span className="text-sm font-semibold text-white">{member.committee}</span>
              </div>
              <div className="p-3 bg-brand-dark/40 border border-brand-border/30 rounded-xl">
                <span className="block text-[10px] text-gray-500 uppercase font-bold tracking-wider">Officer Role</span>
                <span className="text-sm font-semibold text-white">{member.role}</span>
              </div>
            </div>
          </div>

          {/* Onboarding Checklist Checklist Board */}
          <div className="p-6 rounded-2xl bg-brand-card/30 border border-brand-border space-y-6">
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <h4 className="font-bold text-white tracking-wide flex items-center gap-2 text-sm uppercase">
                <ClipboardList className="w-4 h-4 text-brand-teal" />
                Onboarding Compliance Checklist
              </h4>
              <span className="text-xs font-mono font-bold bg-brand-teal/15 text-brand-teal px-2.5 py-1 border border-brand-teal/20 rounded-lg">
                Onboarding progress: {member.onboardingProgress}%
              </span>
            </div>

            {/* Checklist Items list */}
            {member.onboardingTasks.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-xs italic">
                No onboarding checklist items assigned. Use the panel on the right to add tasks.
              </div>
            ) : (
              <div className="space-y-3">
                {member.onboardingTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                      task.status === 'Done'
                        ? 'bg-brand-dark/20 border-brand-border/40 opacity-70'
                        : 'bg-brand-dark/50 border-brand-border hover:border-brand-violet/40'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        onClick={() => handleToggleTask(task)}
                        className="text-brand-teal hover:scale-105 transition-transform shrink-0 cursor-pointer"
                      >
                        {task.status === 'Done' ? (
                          <CheckSquare className="w-5 h-5" />
                        ) : (
                          <Square className="w-5 h-5" />
                        )}
                      </button>
                      <span className={`text-xs font-medium text-white truncate ${task.status === 'Done' ? 'line-through text-gray-500' : ''}`}>
                        {task.task_name}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold border ${
                        task.priority === 'High' 
                          ? 'bg-red-500/10 border-red-500/30 text-red-400' 
                          : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                      }`}>
                        {task.priority} Priority
                      </span>
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="text-gray-500 hover:text-red-400 p-1 hover:bg-white/5 rounded-lg transition-all cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Custom task appender & project allocation rosters */}
        <div className="space-y-6">
          
          {/* Custom Task Addition Form */}
          <div className="p-6 rounded-2xl bg-brand-card/30 border border-brand-border space-y-4">
            <h4 className="font-bold text-white tracking-wide flex items-center gap-2 text-sm uppercase">
              <Plus className="w-4 h-4 text-brand-teal" />
              Add Custom Checklist Task
            </h4>

            <form onSubmit={handleAddTask} className="space-y-3 text-xs">
              {createError && (
                <div className="p-3 bg-red-950/20 border border-red-800/40 rounded-xl text-red-200">
                  {createError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-gray-400 font-semibold uppercase">Task Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sign access forms"
                  value={newTaskName}
                  onChange={(e) => setNewTaskName(e.target.value)}
                  className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white focus:outline-none focus:border-brand-teal/80 text-xs font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 font-semibold uppercase">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white focus:outline-none focus:border-brand-teal/80 cursor-pointer"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-brand-violet hover:bg-brand-violet/90 text-white font-semibold rounded-xl transition-all text-xs cursor-pointer shadow-md shadow-brand-violet/10"
              >
                Append Task
              </button>
            </form>
          </div>

          {/* AI Onboarding Plan Generator */}
          <div className="p-6 rounded-2xl bg-brand-card/30 border border-brand-violet/30 hover:border-brand-violet/50 transition-all space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-violet/5 rounded-full blur-xl"></div>
            
            <h4 className="font-bold text-white tracking-wide flex items-center justify-between text-sm uppercase relative z-10">
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-violet animate-pulse" />
                AI Onboarding Plan
              </span>
              <span className="text-[9px] bg-brand-violet/10 text-brand-violet px-2 py-0.5 rounded-full border border-brand-violet/20 font-bold uppercase font-mono">Gemini AI</span>
            </h4>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Generate onboarding checklist items tailored for the <strong>{member.committee}</strong> committee.
            </p>

            {aiPlanTasks.length > 0 ? (
              <div className="space-y-3 pt-2 relative z-10">
                <p className="text-[10px] text-brand-teal font-semibold">Suggested Tasks (Editable):</p>
                <div className="space-y-2">
                  {aiPlanTasks.map((t, idx) => (
                    <div key={idx} className="p-2.5 bg-brand-dark/60 border border-brand-border/40 rounded-xl space-y-1">
                      <input
                        type="text"
                        value={t.task_name}
                        onChange={(e) => {
                          const updated = [...aiPlanTasks];
                          updated[idx].task_name = e.target.value;
                          setAiPlanTasks(updated);
                        }}
                        className="w-full bg-transparent text-white font-medium focus:outline-none focus:border-brand-teal/80 text-xs py-0.5 border-b border-transparent hover:border-brand-border"
                      />
                      <div className="flex items-center justify-between">
                        <select
                          value={t.priority}
                          onChange={(e) => {
                            const updated = [...aiPlanTasks];
                            updated[idx].priority = e.target.value;
                            setAiPlanTasks(updated);
                          }}
                          className="bg-brand-dark text-[9px] text-gray-400 rounded px-1.5 py-0.5 border border-brand-border focus:outline-none"
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            setAiPlanTasks(aiPlanTasks.filter((_, i) => i !== idx));
                          }}
                          className="text-[10px] text-red-400 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={handleApprovePlan}
                    className="flex-1 py-2 bg-brand-teal hover:bg-brand-teal/90 text-brand-dark font-bold rounded-xl transition-all text-xs cursor-pointer"
                  >
                    Approve & Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiPlanTasks([])}
                    className="px-3 py-2 bg-brand-dark hover:bg-brand-dark/85 border border-brand-border text-gray-400 hover:text-white rounded-xl transition-all text-xs cursor-pointer"
                  >
                    Discard
                  </button>
                </div>
                <p className="text-[9px] text-gray-500 italic text-center">AI suggestions should be reviewed by an officer before use.</p>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleGeneratePlan}
                disabled={generatingPlan}
                className="w-full py-2.5 bg-brand-violet/20 hover:bg-brand-violet/30 border border-brand-violet/40 text-brand-teal hover:text-white font-bold rounded-xl transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 relative z-10"
              >
                {generatingPlan ? 'Generating Onboarding Checklist...' : 'Draft Plan with Gemini AI'}
              </button>
            )}
          </div>

          {/* Project Allocations */}
          <div className="p-6 rounded-2xl bg-brand-card/30 border border-brand-border space-y-4">
            <h4 className="font-bold text-white tracking-wide flex items-center gap-2 text-sm uppercase">
              <Briefcase className="w-4 h-4 text-brand-teal" />
              Active Project Allocations
            </h4>

            {member.activeProjects.length === 0 ? (
              <p className="text-xs text-gray-500 italic">This member is not allocated to any project teams currently.</p>
            ) : (
              <div className="space-y-3">
                {member.activeProjects.map((p) => (
                  <div key={p.id} className="p-3 bg-brand-dark/40 border border-brand-border/40 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-white">{p.name}</p>
                      <span className="text-[10px] text-gray-500 capitalize">{p.status} Project</span>
                    </div>
                    <span className="px-2 py-0.5 bg-brand-teal/10 text-brand-teal border border-brand-teal/20 rounded font-semibold text-[10px]">
                      {p.project_role || 'Contributor'}
                    </span>
                  </div>
                ))}
              </div>
            )}
            
            <div className="pt-2 border-t border-brand-border/40 flex justify-between text-[11px] text-gray-500 font-mono">
              <span>Total assigned tasks:</span>
              <span className="text-white font-semibold">{member.totalAssignedTasks} task(s)</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

export default MemberDetail;
