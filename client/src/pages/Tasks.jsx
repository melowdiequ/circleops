import { useState, useEffect } from 'react';
import { 
  Trash2, 
  Calendar, 
  AlertTriangle,
  Folder,
  User,
  Sparkles,
  X,
  Copy,
  Check
} from 'lucide-react';

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedAssigneeId, setSelectedAssigneeId] = useState('');

  // AI Reminder states
  const [isReminderOpen, setIsReminderOpen] = useState(false);
  const [reminderText, setReminderText] = useState('');
  const [generatingReminder, setGeneratingReminder] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchTasks = () => {
    Promise.resolve().then(() => setLoading(true));
    let url = '/api/tasks';
    const params = [];
    if (selectedProjectId) params.push(`project_id=${selectedProjectId}`);
    if (selectedAssigneeId) params.push(`assignee_id=${selectedAssigneeId}`);
    if (params.length > 0) url += `?${params.join('&')}`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        setTasks(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  const fetchFilterOptions = () => {
    // Fetch projects
    fetch('/api/projects')
      .then((res) => res.json())
      .then((data) => setProjects(data))
      .catch((err) => console.error(err));

    // Fetch members
    fetch('/api/members')
      .then((res) => res.json())
      .then((data) => setMembers(data))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProjectId, selectedAssigneeId]);

  useEffect(() => {
    fetchFilterOptions();
  }, []);

  // Update status handler
  const handleUpdateStatus = (taskId, nextStatus) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const body = {
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: nextStatus,
      assignee_id: task.assignee_id,
      due_date: task.due_date
    };

    fetch(`/api/tasks/${taskId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to update task status.');
        return res.json();
      })
      .then(() => {
        fetchTasks();
      })
      .catch((err) => {
        alert(err.message);
      });
  };

  // Delete task handler
  const handleDeleteTask = (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    fetch(`/api/tasks/${taskId}`, {
      method: 'DELETE'
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to delete task.');
        return res.json();
      })
      .then(() => {
        fetchTasks();
      })
      .catch((err) => {
        alert(err.message);
      });
  };

  const handleGenerateReminder = (taskId) => {
    setIsReminderOpen(true);
    setGeneratingReminder(true);
    setReminderText('');
    setCopied(false);
    fetch('/api/ai/task-reminder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task_id: taskId })
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to draft reminder.');
        return data;
      })
      .then((data) => {
        setReminderText(data.reminder);
        setGeneratingReminder(false);
      })
      .catch((err) => {
        setGeneratingReminder(false);
        setReminderText('Error: ' + err.message);
      });
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(reminderText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'High': return 'text-red-400 border-red-500/30 bg-red-500/10';
      case 'Medium': return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
      default: return 'text-blue-400 border-blue-500/30 bg-blue-500/10';
    }
  };

  // Group tasks by status for Kanban columns
  const columns = {
    'To Do': tasks.filter(t => t.status === 'To Do'),
    'In Progress': tasks.filter(t => t.status === 'In Progress'),
    'Done': tasks.filter(t => t.status === 'Done')
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-2xl font-bold text-white tracking-wide">Operational Tasks</h3>
        <p className="text-xs text-gray-400">Track and allocate action items across active project teams.</p>
      </div>

      {/* Filter Row */}
      <div className="flex flex-col md:flex-row gap-4 bg-brand-card/30 border border-brand-border p-4 rounded-2xl">
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Folder className="w-4 h-4 text-gray-500 shrink-0" />
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="w-full md:w-48 bg-brand-dark/50 border border-brand-border rounded-xl text-xs text-gray-300 px-3 py-2.5 focus:outline-none focus:border-brand-teal/80 font-medium cursor-pointer"
          >
            <option value="">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <User className="w-4 h-4 text-gray-500 shrink-0" />
          <select
            value={selectedAssigneeId}
            onChange={(e) => setSelectedAssigneeId(e.target.value)}
            className="w-full md:w-48 bg-brand-dark/50 border border-brand-border rounded-xl text-xs text-gray-300 px-3 py-2.5 focus:outline-none focus:border-brand-teal/80 font-medium cursor-pointer"
          >
            <option value="">All Assignees</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Kanban Board Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-96 bg-brand-card/30 border border-brand-border/40 rounded-2xl"></div>
          ))}
        </div>
      ) : error ? (
        <div className="p-6 text-center bg-red-950/20 border border-red-800/40 rounded-2xl text-red-200">
          <p className="font-bold">Error loading task board: {error}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {Object.entries(columns).map(([colName, colTasks]) => (
            <div key={colName} className="p-4 rounded-2xl bg-brand-card/15 border border-brand-border/60 flex flex-col space-y-4">
              {/* Column Title */}
              <div className="flex items-center justify-between border-b border-brand-border/60 pb-2">
                <span className="text-xs font-bold uppercase text-gray-400 tracking-wider">
                  {colName}
                </span>
                <span className="text-[10px] font-mono bg-brand-dark px-2 py-0.5 rounded-md border border-brand-border/50 text-brand-teal">
                  {colTasks.length} items
                </span>
              </div>

              {/* Tasks List inside Column */}
              <div className="space-y-4 min-h-[300px] overflow-y-auto max-h-[600px] pr-1">
                {colTasks.length === 0 ? (
                  <div className="h-[200px] flex items-center justify-center border border-dashed border-brand-border/30 rounded-xl text-gray-600 text-xs italic">
                    No tasks in {colName}
                  </div>
                ) : (
                  colTasks.map((task) => (
                    <div 
                      key={task.id} 
                      className={`p-4 rounded-xl bg-brand-card border hover:border-brand-teal/50 transition-all duration-200 flex flex-col space-y-3 relative group ${
                        task.isOverdue ? 'border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.05)]' : 'border-brand-border/80'
                      }`}
                    >
                      {/* Delete Task Button */}
                      <button 
                        onClick={() => handleDeleteTask(task.id)}
                        className="absolute top-4 right-4 p-1 rounded hover:bg-white/5 text-gray-500 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                       {/* Info & Labels */}
                      <div className="space-y-1 pr-6">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] text-brand-teal font-semibold font-mono tracking-wider block uppercase truncate">
                            {task.project_name}
                          </span>
                          <span className={`text-[8px] px-1.5 py-0.5 rounded font-bold border uppercase font-mono ${getPriorityClass(task.priority)}`}>
                            {task.priority}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-white tracking-wide leading-relaxed">
                          {task.title}
                        </h4>
                        {task.description && (
                          <p className="text-[11px] text-gray-500 leading-relaxed font-medium line-clamp-2">
                            {task.description}
                          </p>
                        )}
                      </div>

                      {/* Overdue Banner */}
                      {task.isOverdue && (
                        <div className="inline-flex items-center gap-1.5 text-[10px] text-red-400 font-bold bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-lg w-fit">
                          <AlertTriangle className="w-3 h-3 text-red-500 shrink-0" />
                          OVERDUE
                        </div>
                      )}

                      {/* Footer: Date & Member */}
                      <div className="flex items-center justify-between pt-3 border-t border-brand-border/40 text-[10px] text-gray-500 font-mono">
                        <div className="flex items-center gap-1">
                          <Calendar className={`w-3.5 h-3.5 shrink-0 ${task.isOverdue ? 'text-red-400' : 'text-gray-500'}`} />
                          <span className={task.isOverdue ? 'text-red-400 font-bold' : ''}>
                            {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No date'}
                          </span>
                        </div>

                        <span className="text-gray-300 font-semibold truncate max-w-[80px]">
                          {task.assignee_name || 'Unassigned'}
                        </span>
                      </div>

                      {/* Dropdown status shift */}
                      <div className="pt-1">
                        <select
                          value={task.status}
                          onChange={(e) => handleUpdateStatus(task.id, e.target.value)}
                          className="w-full bg-brand-dark/80 border border-brand-border/80 rounded-lg text-[10px] text-gray-300 px-2 py-1.5 focus:outline-none focus:border-brand-teal/80 cursor-pointer"
                        >
                          <option value="To Do">Move to To Do</option>
                          <option value="In Progress">Move to In Progress</option>
                          <option value="Done">Move to Done</option>
                        </select>
                      </div>

                      {task.status !== 'Done' && (
                        <button
                          onClick={() => handleGenerateReminder(task.id)}
                          className="w-full py-1.5 bg-brand-violet/10 hover:bg-brand-violet/20 border border-brand-violet/30 text-[10px] text-brand-teal font-bold rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-brand-violet animate-pulse" />
                          Draft Slack Reminder
                        </button>
                      )}

                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reminder Modal */}
      {isReminderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-dark/80 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 bg-brand-card border border-brand-border rounded-2xl space-y-4 shadow-xl relative">
            <button
              onClick={() => setIsReminderOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-white p-1 hover:bg-white/5 rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            
            <div className="flex items-center gap-2 border-b border-brand-border pb-3">
              <Sparkles className="w-5 h-5 text-brand-violet" />
              <h4 className="font-bold text-white uppercase text-sm">Gemini Task Nudge Reminder</h4>
            </div>

            {generatingReminder ? (
              <div className="py-12 flex flex-col items-center justify-center space-y-3">
                <div className="w-8 h-8 border-4 border-brand-violet border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xs text-gray-400">Crafting polite notification draft...</p>
              </div>
            ) : (
              <div className="space-y-4">
                <textarea
                  value={reminderText}
                  onChange={(e) => setReminderText(e.target.value)}
                  rows="8"
                  className="w-full p-4 bg-brand-dark/70 border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-brand-teal/80 resize-none font-sans leading-relaxed"
                />
                
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={handleCopy}
                    className="px-4 py-2 bg-brand-teal hover:bg-brand-teal/90 text-brand-dark font-extrabold rounded-xl transition-all text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied!' : 'Copy to Clipboard'}
                  </button>
                  <button
                    onClick={() => setIsReminderOpen(false)}
                    className="px-4 py-2 bg-brand-dark hover:bg-brand-dark/85 border border-brand-border text-gray-400 hover:text-white rounded-xl transition-all text-xs cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                
                <p className="text-[10px] text-gray-500 italic text-center">AI suggestions should be reviewed by an officer before use.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Tasks;
