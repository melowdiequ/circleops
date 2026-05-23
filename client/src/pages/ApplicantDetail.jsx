import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Phone, 
  FileText, 
  CheckCircle2, 
  MessageSquare,
  Sparkles,
  AlertCircle
} from 'lucide-react';

function ApplicantDetail() {
  const { id } = useParams();
  
  const [applicant, setApplicant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Form edit states
  const [status, setStatus] = useState('');
  const [interviewNotes, setInterviewNotes] = useState('');
  const [aiSummary, setAiSummary] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [generatingSummary, setGeneratingSummary] = useState(false);

  const fetchApplicantDetails = () => {
    Promise.resolve().then(() => setLoading(true));
    fetch(`/api/applicants/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Applicant not found');
        return res.json();
      })
      .then((data) => {
        setApplicant(data);
        setStatus(data.status);
        setInterviewNotes(data.interview_notes || '');
        setAiSummary(data.ai_summary || '');
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchApplicantDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage('');
    setSaveError('');

    const body = {
      name: applicant.name,
      email: applicant.email,
      phone: applicant.phone,
      resume_url: applicant.resume_url,
      status,
      application_answers: applicant.application_answers,
      interview_notes: interviewNotes,
      ai_summary: aiSummary
    };

    fetch(`/api/applicants/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) throw new Error(payload.error || 'Failed to save updates.');
        return payload;
      })
      .then((updated) => {
        setApplicant(updated);
        setSaving(false);
        setSaveMessage('Profile changes saved successfully.');
        setTimeout(() => setSaveMessage(''), 3000);
      })
      .catch((err) => {
        setSaving(false);
        setSaveError(err.message);
      });
  };

  const handleGenerateSummary = () => {
    setGeneratingSummary(true);
    setSaveError('');
    setSaveMessage('');
    fetch('/api/ai/applicant-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicant_id: id })
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to generate summary.');
        return data;
      })
      .then((data) => {
        setAiSummary(data.summary);
        setGeneratingSummary(false);
      })
      .catch((err) => {
        setGeneratingSummary(false);
        setSaveError(err.message);
      });
  };

  const getAnswersObj = () => {
    if (!applicant.application_answers) return {};
    if (typeof applicant.application_answers === 'string') {
      try {
        return JSON.parse(applicant.application_answers);
      } catch {
        return { answer: applicant.application_answers };
      }
    }
    return applicant.application_answers;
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
        <Link to="/applicants" className="inline-flex items-center gap-1 text-xs text-brand-teal hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to pipeline
        </Link>
        <div className="p-6 text-center bg-red-950/20 border border-red-800/40 rounded-2xl text-red-200">
          <p className="font-bold">Error loading applicant: {error}</p>
        </div>
      </div>
    );
  }

  const answers = getAnswersObj();

  return (
    <div className="space-y-6">
      {/* Back link */}
      <div>
        <Link to="/applicants" className="inline-flex items-center gap-1 text-xs text-brand-teal hover:underline font-semibold">
          <ArrowLeft className="w-4 h-4" /> Back to Recruitment Pipeline
        </Link>
      </div>

      {/* Main Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Details & Answers */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Candidate Card */}
          <div className="p-6 rounded-2xl bg-brand-card/30 border border-brand-border space-y-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-brand-violet/20 border border-brand-violet/40 flex items-center justify-center text-brand-teal font-extrabold text-lg">
                  <User className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{applicant.name}</h3>
                  <span className="text-[10px] text-gray-500 font-mono">Applicant ID: {applicant.id}</span>
                </div>
              </div>

              <div className="text-right">
                <span className="block text-xs text-gray-500 uppercase font-semibold">Application Status</span>
                <span className="inline-block mt-1 px-3 py-1 bg-brand-dark/60 border border-brand-border/60 text-brand-teal font-bold rounded-lg text-xs">
                  {applicant.status}
                </span>
              </div>
            </div>

            {/* Grid details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-brand-border/50">
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Mail className="w-4 h-4 text-brand-teal shrink-0" />
                <span className="truncate">{applicant.email}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Phone className="w-4 h-4 text-brand-teal shrink-0" />
                <span>{applicant.phone || 'No phone provided'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <FileText className="w-4 h-4 text-brand-teal shrink-0" />
                {applicant.resume_url ? (
                  <a href={applicant.resume_url} target="_blank" rel="noreferrer" className="text-brand-teal hover:underline truncate">
                    View Candidate Resume
                  </a>
                ) : (
                  <span>No resume attached</span>
                )}
              </div>
            </div>
          </div>

          {/* Questionnaire Answers */}
          <div className="p-6 rounded-2xl bg-brand-card/30 border border-brand-border space-y-4">
            <h4 className="font-bold text-white tracking-wide border-b border-brand-border/50 pb-3 flex items-center gap-2 text-sm uppercase">
              <MessageSquare className="w-4 h-4 text-brand-teal" />
              Application Responses
            </h4>
            
            {Object.keys(answers).length === 0 ? (
              <p className="text-xs text-gray-500 italic">No application answers saved.</p>
            ) : (
              Object.entries(answers).map(([key, val]) => (
                <div key={key} className="space-y-1 text-xs">
                  <p className="font-bold text-gray-400">Question / Intent:</p>
                  <div className="p-4 rounded-xl bg-brand-dark/40 border border-brand-border/30 text-gray-300 leading-relaxed">
                    {val || '—'}
                  </div>
                </div>
              ))
            )}
          </div>

        </div>

        {/* Right Column: Review Controls */}
        <div className="space-y-6">
          
          {/* Action form */}
          <div className="p-6 rounded-2xl bg-brand-card/30 border border-brand-border space-y-6">
            <h4 className="font-bold text-white tracking-wide flex items-center gap-2 text-sm uppercase">
              <CheckCircle2 className="w-4 h-4 text-brand-teal" />
              Officer Review Panel
            </h4>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              {saveMessage && (
                <div className="p-3 bg-green-950/20 border border-green-800/40 rounded-xl text-green-200 font-semibold">
                  {saveMessage}
                </div>
              )}

              {saveError && (
                <div className="p-3 bg-red-950/20 border border-red-800/40 rounded-xl text-red-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 stroke-2" />
                  <span>{saveError}</span>
                </div>
              )}

              {/* Status input */}
              <div className="space-y-1">
                <label className="text-gray-400 font-semibold uppercase">Candidate Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white font-medium focus:outline-none focus:border-brand-teal/80 cursor-pointer"
                >
                  <option value="Applied">Applied</option>
                  <option value="Screening">Screening</option>
                  <option value="Interview">Interview</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              {/* Notes input */}
              <div className="space-y-1">
                <label className="text-gray-400 font-semibold uppercase">Interview & Review Notes</label>
                <textarea
                  value={interviewNotes}
                  onChange={(e) => setInterviewNotes(e.target.value)}
                  placeholder="Record summary of responses or technical review notes..."
                  rows="4"
                  className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white focus:outline-none focus:border-brand-teal/80 resize-none font-medium leading-relaxed"
                />
              </div>

              {/* Editable AI Summary Preview (Human-in-the-Loop requirement) */}
              <div className="space-y-2 pt-2 border-t border-brand-border/40">
                <div className="flex items-center justify-between">
                  <label className="text-gray-400 font-semibold uppercase flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-brand-teal" />
                    AI Summary Preview
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateSummary}
                    disabled={generatingSummary}
                    className="px-2.5 py-1 text-[10px] bg-brand-violet/20 hover:bg-brand-violet/40 border border-brand-violet/40 text-brand-teal rounded-lg font-bold flex items-center gap-1 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {generatingSummary ? 'Generating...' : 'Generate with AI'}
                  </button>
                </div>
                <p className="text-[10px] text-gray-500 italic">Review and edit before saving changes. AI suggestions should be reviewed by an officer before use.</p>
                <textarea
                  value={aiSummary}
                  onChange={(e) => setAiSummary(e.target.value)}
                  placeholder="No AI summary generated yet. Click 'Generate with AI' to fetch details."
                  rows="6"
                  className="w-full p-3 bg-brand-dark border border-brand-border rounded-xl text-white focus:outline-none focus:border-brand-teal/80 resize-none text-xs font-mono leading-relaxed"
                />
              </div>

              {/* Action buttons */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-2.5 bg-brand-violet hover:bg-brand-violet/90 text-white font-semibold rounded-xl transition-all shadow-md shadow-brand-violet/10 cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving changes...' : 'Approve & Save Changes'}
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
}

export default ApplicantDetail;
