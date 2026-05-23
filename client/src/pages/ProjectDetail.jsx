import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Users, 
  CheckSquare, 
  UserPlus, 
  Plus, 
  Trash2, 
  X,
  AlertCircle,
  Sparkles
} from 'lucide-react';

function ProjectDetail() {
  const { id } = useParams();
  
  const [project, setProject] = useState(null);
  const [allMembers, setAllMembers] = useState([]); // Available members to allocate
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Allocate Member Modal
  const [isAllocateOpen, setIsAllocateOpen] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [memberRole, setMemberRole] = useState('Contributor');
  const [allocateError, setAllocateError] = useState(null);

  // Create Task Modal
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState('Medium');
  const [taskAssignee, setTaskAssignee] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [createTaskError, setCreateTaskError] = useState(null);

  // AI project task breakdown states
  const [aiTasks, setAiTasks] = useState([]);
  const [generatingTasks, setGeneratingTasks] = useState(false);
  const [aiError, setAiError] = useState(null);

  const fetchProjectDetails = () => {
    Promise.resolve().then(() => setLoading(true));
    fetch(`/api/projects/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Project workspace not found');
        return res.json();
      })
      .then((data) => {
        setProject(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  const fetchRoster = () => {
    fetch('/api/members')
      .then((res) => res.json())
      .then((data) => setAllMembers(data))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchProjectDetails();
    fetchRoster();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Allocate member handler
  const handleAllocateMember = (e) => {
    e.preventDefault();
    setAllocateError(null);

    if (!selectedMemberId) {
      setAllocateError('Please select a member to assign.');
      return;
    }

    fetch(`/api/projects/${id}/members`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ member_id: selectedMemberId, role: memberRole })
    })
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) throw new Error(payload.error || 'Failed to allocate member.');
        return payload;
      })
      .then(() => {
        setIsAllocateOpen(false);
        setSelectedMemberId('');
        setMemberRole('Contributor');
        fetchProjectDetails();
      })
      .catch((err) => {
        setAllocateError(err.message);
      });
  };

  // Remove member handler
  const handleRemoveMember = (memberId) => {
    if (!window.confirm('Are you sure you want to remove this member from the project roster?')) return;

    fetch(`/api/projects/${id}/members/${memberId}`, {
      method: 'DELETE'
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to remove member allocation.');
        return res.json();
      })
      .then(() => {
        fetchProjectDetails();
      })
      .catch((err) => {
        alert(err.message);
      });
  };

  // Create Task handler
  const handleCreateTask = (e) => {
    e.preventDefault();
    setCreateTaskError(null);

    const body = {
      project_id: id,
      title: taskTitle,
      description: taskDesc,
      priority: taskPriority,
      status: 'To Do',
      assignee_id: taskAssignee || null,
      due_date: taskDueDate || null
    };

    fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) throw new Error(payload.error || 'Failed to create project task.');
        return payload;
      })
      .then(() => {
        setIsCreateTaskOpen(false);
        setTaskTitle('');
        setTaskDesc('');
        setTaskPriority('Medium');
        setTaskAssignee('');
        setTaskDueDate('');
        fetchProjectDetails();
      })
      .catch((err) => {
        setCreateTaskError(err.message);
      });
  };

  const handleGenerateTasks = () => {
    setGeneratingTasks(true);
    setAiError(null);
    fetch('/api/ai/project-breakdown', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project_id: id })
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to generate project tasks.');
        return data;
      })
      .then((data) => {
        setAiTasks(data.tasks || []);
        setGeneratingTasks(false);
      })
      .catch((err) => {
        setGeneratingTasks(false);
        setAiError(err.message);
      });
  };

  const handleApproveTasks = () => {
    if (aiTasks.length === 0) return;
    setGeneratingTasks(true);
    
    // Save project tasks sequentially
    const savePromises = aiTasks.map(t => {
      return fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: id,
          title: t.title,
          description: t.description,
          priority: t.priority,
          status: 'To Do'
        })
      });
    });

    Promise.all(savePromises)
      .then(() => {
        setAiTasks([]);
        setGeneratingTasks(false);
        fetchProjectDetails();
      })
      .catch((err) => {
        setGeneratingTasks(false);
        setAiError('Failed to save some suggested tasks: ' + err.message);
      });
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'High': return 'text-red-400 bg-red-500/10 border-red-500/30';
      case 'Medium': return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      default: return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
    }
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
        <Link to="/projects" className="inline-flex items-center gap-1 text-xs text-brand-teal hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to projects
        </Link>
        <div className="p-6 text-center bg-red-950/20 border border-red-800/40 rounded-2xl text-red-200">
          <p className="font-bold">Error loading project details: {error}</p>
        </div>
      </div>
    );
  }

  // Filter roster options to members NOT already allocated
  const allocatedIds = project.members.map((m) => m.id);
  const unallocatedMembers = allMembers.filter((m) => !allocatedIds.includes(m.id));

  return (
    <div className="space-y-6">
      {/* Back link */}
      <div>
        <Link to="/projects" className="inline-flex items-center gap-1 text-xs text-brand-teal hover:underline font-semibold">
          <ArrowLeft className="w-4 h-4" /> Back to Project Ecosystem
        </Link>
      </div>

      {/* Grid: 2 Column details layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns: Core Overview & Tasks */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Core Info card */}
          <div className="p-6 rounded-2xl bg-brand-card/30 border border-brand-border space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-brand-violet/5 rounded-full blur-2xl"></div>
            
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">{project.name}</h3>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded bg-brand-dark border border-brand-border text-brand-teal font-bold text-[10px] uppercase font-mono">
                  {project.status} Project
                </span>
              </div>
              <div className="text-right">
                <span className="block text-[10px] text-gray-500 font-mono font-bold uppercase">Overall Completion</span>
                <span className="text-lg font-extrabold text-brand-teal font-mono">{project.progress}%</span>
              </div>
            </div>
            
            <p className="text-xs text-gray-400 leading-relaxed pt-2 border-t border-brand-border/40">
              {project.description || 'No project description written.'}
            </p>
          </div>

          {/* AI Task Generator Card */}
          <div className="p-6 rounded-2xl bg-brand-card/30 border border-brand-violet/30 hover:border-brand-violet/50 transition-all space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-violet/5 rounded-full blur-xl"></div>
            
            <div className="flex items-center justify-between relative z-10">
              <h4 className="font-bold text-white tracking-wide flex items-center gap-2 text-sm uppercase">
                <Sparkles className="w-4 h-4 text-brand-violet animate-pulse" />
                Gemini Project Task Wizard
              </h4>
              <span className="text-[9px] bg-brand-violet/10 text-brand-violet px-2 py-0.5 rounded-full border border-brand-violet/20 font-bold uppercase font-mono">Gemini AI</span>
            </div>
            
            <p className="text-xs text-gray-400 leading-relaxed">
              Analyze this project workspace description and automatically generate 4 milestone tasks to kickstart the initiative.
            </p>

            {aiError && (
              <div className="p-3 bg-red-950/20 border border-red-800/40 rounded-xl text-red-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 stroke-2" />
                <span>{aiError}</span>
              </div>
            )}

            {aiTasks.length > 0 ? (
              <div className="space-y-4 pt-2 relative z-10">
                <p className="text-[10px] text-brand-teal font-semibold">Suggested Project Milestones (Editable):</p>
                <div className="space-y-3">
                  {aiTasks.map((t, idx) => (
                    <div key={idx} className="p-3 bg-brand-dark/60 border border-brand-border/40 rounded-xl space-y-2">
                      <input
                        type="text"
                        value={t.title}
                        onChange={(e) => {
                          const updated = [...aiTasks];
                          updated[idx].title = e.target.value;
                          setAiTasks(updated);
                        }}
                        placeholder="Task Title"
                        className="w-full bg-transparent text-white font-bold focus:outline-none focus:border-brand-teal/80 text-xs py-0.5 border-b border-transparent hover:border-brand-border"
                      />
                      <textarea
                        value={t.description}
                        onChange={(e) => {
                          const updated = [...aiTasks];
                          updated[idx].description = e.target.value;
                          setAiTasks(updated);
                        }}
                        placeholder="Task Description"
                        rows="2"
                        className="w-full bg-transparent text-gray-300 focus:outline-none focus:border-brand-teal/80 text-xs py-0.5 border-b border-transparent hover:border-brand-border resize-none font-medium leading-relaxed"
                      />
                      <div className="flex items-center justify-between">
                        <select
                          value={t.priority}
                          onChange={(e) => {
                            const updated = [...aiTasks];
                            updated[idx].priority = e.target.value;
                            setAiTasks(updated);
                          }}
                          className="bg-brand-dark text-[10px] text-gray-400 rounded px-2 py-1 border border-brand-border focus:outline-none"
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            setAiTasks(aiTasks.filter((_, i) => i !== idx));
                          }}
                          className="text-[10px] text-red-400 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleApproveTasks}
                    className="flex-1 py-2.5 bg-brand-teal hover:bg-brand-teal/90 text-brand-dark font-extrabold rounded-xl transition-all text-xs cursor-pointer shadow-md shadow-brand-teal/10"
                  >
                    Approve & Add all tasks
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiTasks([])}
                    className="px-4 py-2.5 bg-brand-dark hover:bg-brand-dark/85 border border-brand-border text-gray-400 hover:text-white rounded-xl transition-all text-xs cursor-pointer"
                  >
                    Discard
                  </button>
                </div>
                <p className="text-[9px] text-gray-500 italic text-center">AI suggestions should be reviewed by an officer before use.</p>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleGenerateTasks}
                disabled={generatingTasks}
                className="w-full py-2.5 bg-brand-violet/20 hover:bg-brand-violet/30 border border-brand-violet/40 text-brand-teal hover:text-white font-bold rounded-xl transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 relative z-10 shadow-sm"
              >
                {generatingTasks ? 'Analyzing Workspace and Drafting Tasks...' : 'Suggest Tasks with Gemini AI'}
              </button>
            )}
          </div>

          {/* Project Task Directory */}
          <div className="p-6 rounded-2xl bg-brand-card/30 border border-brand-border space-y-4">
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <h4 className="font-bold text-white tracking-wide flex items-center gap-2 text-sm uppercase">
                <CheckSquare className="w-4 h-4 text-brand-teal" />
                Initiative Tasks Board
              </h4>
              <button
                onClick={() => setIsCreateTaskOpen(true)}
                className="flex items-center gap-1.5 bg-brand-violet/25 hover:bg-brand-violet/40 text-brand-teal border border-brand-violet/40 text-xs px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Task
              </button>
            </div>

            {project.tasks.length === 0 ? (
              <p className="text-xs text-gray-500 italic p-6 text-center">No tasks exist in this workspace. Create one above.</p>
            ) : (
              <div className="space-y-3">
                {project.tasks.map((task) => (
                  <div key={task.id} className="p-4 rounded-xl bg-brand-dark/45 border border-brand-border flex items-center justify-between text-xs transition-colors hover:border-brand-violet/40">
                    <div className="space-y-1 min-w-0 pr-4">
                      <p className="font-bold text-white truncate">{task.title}</p>
                      {task.description && <p className="text-gray-500 line-clamp-1">{task.description}</p>}
                    </div>

                    <div className="flex items-center gap-4 shrink-0 font-mono">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${getPriorityClass(task.priority)}`}>
                        {task.priority}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-brand-card border border-brand-border/60 text-gray-400 font-semibold uppercase">
                        {task.status}
                      </span>
                      <Link
                        to="/tasks"
                        className="text-[11px] text-brand-teal hover:underline font-semibold"
                      >
                        Edit
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Allocated Team directory */}
        <div className="space-y-6">
          
          <div className="p-6 rounded-2xl bg-brand-card/30 border border-brand-border space-y-4">
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <h4 className="font-bold text-white tracking-wide flex items-center gap-2 text-sm uppercase">
                <Users className="w-4 h-4 text-brand-teal" />
                Allocated Project Team
              </h4>
              <button
                onClick={() => setIsAllocateOpen(true)}
                className="text-gray-400 hover:text-white p-1.5 hover:bg-white/5 rounded-lg transition-all cursor-pointer"
              >
                <UserPlus className="w-4.5 h-4.5" />
              </button>
            </div>

            {project.members.length === 0 ? (
              <p className="text-xs text-gray-500 italic">No roster members are assigned to this project team yet.</p>
            ) : (
              <div className="space-y-3">
                {project.members.map((mem) => (
                  <div key={mem.id} className="p-3 bg-brand-dark/45 border border-brand-border/40 rounded-xl flex items-center justify-between text-xs">
                    <div className="min-w-0 pr-2">
                      <p className="font-semibold text-white truncate">{mem.name}</p>
                      <span className="text-[9px] text-gray-500 font-mono">{mem.committee}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2 py-0.5 bg-brand-violet/10 text-brand-teal border border-brand-violet/20 rounded font-semibold text-[9px]">
                        {mem.project_role || 'Contributor'}
                      </span>
                      <button
                        onClick={() => handleRemoveMember(mem.id)}
                        className="text-gray-600 hover:text-red-400 p-1 hover:bg-white/5 rounded-lg transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

      {/* ALLOCATE MEMBER MODAL */}
      {isAllocateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-brand-card border border-brand-border rounded-3xl overflow-hidden shadow-2xl animate-scaleUp">
            <div className="flex items-center justify-between p-6 border-b border-brand-border">
              <h4 className="font-bold text-white text-lg">Assign Roster Member</h4>
              <button onClick={() => setIsAllocateOpen(false)} className="text-gray-400 hover:text-white p-1 hover:bg-white/5 rounded-lg transition-all cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAllocateMember} className="p-6 space-y-4">
              {allocateError && (
                <div className="p-3 bg-red-950/20 border border-red-800/40 rounded-xl text-red-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 stroke-2" />
                  <span>{allocateError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs text-gray-400 font-semibold uppercase">Select Officer</label>
                <select
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white text-sm focus:outline-none focus:border-brand-teal/80 cursor-pointer"
                >
                  <option value="">-- Select Member --</option>
                  {unallocatedMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.committee})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400 font-semibold uppercase">Project Role</label>
                <input
                  type="text"
                  required
                  value={memberRole}
                  onChange={(e) => setMemberRole(e.target.value)}
                  placeholder="e.g. Lead Developer, Editor"
                  className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white focus:outline-none focus:border-brand-teal/80 text-sm font-semibold"
                />
              </div>

              <div className="pt-4 border-t border-brand-border flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAllocateOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-brand-border hover:bg-white/5 text-gray-400 hover:text-white transition-all text-sm font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-brand-teal hover:bg-brand-teal/90 text-brand-dark font-bold transition-all text-sm cursor-pointer"
                >
                  Confirm Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE TASK MODAL */}
      {isCreateTaskOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-brand-card border border-brand-border rounded-3xl overflow-hidden shadow-2xl animate-scaleUp">
            <div className="flex items-center justify-between p-6 border-b border-brand-border">
              <h4 className="font-bold text-white text-lg">Add Task inside Workspace</h4>
              <button onClick={() => setIsCreateTaskOpen(false)} className="text-gray-400 hover:text-white p-1 hover:bg-white/5 rounded-lg transition-all cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="p-6 space-y-4">
              {createTaskError && (
                <div className="p-3 bg-red-950/20 border border-red-800/40 rounded-xl text-red-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 stroke-2" />
                  <span>{createTaskError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs text-gray-400 font-semibold uppercase">Task Title</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Draft UI mockups"
                  className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white focus:outline-none focus:border-brand-teal/80 text-sm font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400 font-semibold uppercase">Task Description</label>
                <textarea
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  placeholder="Details of checklist action item..."
                  rows="2"
                  className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white focus:outline-none focus:border-brand-teal/80 text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-semibold uppercase">Priority</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value)}
                    className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white text-sm focus:outline-none focus:border-brand-teal/80 cursor-pointer"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-semibold uppercase">Assignee</label>
                  <select
                    value={taskAssignee}
                    onChange={(e) => setTaskAssignee(e.target.value)}
                    className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white text-sm focus:outline-none focus:border-brand-teal/80 cursor-pointer"
                  >
                    <option value="">-- No Assignee --</option>
                    {project.members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400 font-semibold uppercase">Due Date</label>
                <input
                  type="date"
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                  className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white focus:outline-none focus:border-brand-teal/80 text-sm cursor-pointer"
                />
              </div>

              <div className="pt-4 border-t border-brand-border flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateTaskOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-brand-border hover:bg-white/5 text-gray-400 hover:text-white transition-all text-sm font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-brand-violet hover:bg-brand-violet/90 text-white font-semibold transition-all text-sm cursor-pointer"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProjectDetail;
