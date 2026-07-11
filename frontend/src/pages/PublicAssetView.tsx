import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle, Cpu, Loader2, MapPin } from 'lucide-react';
import API from '../services/api';

export default function PublicAssetView() {
  const { code } = useParams<{ code: string }>();
  const [asset, setAsset] = useState<any>(null);
  const [complaint, setComplaint] = useState('');
  const [loadingAsset, setLoadingAsset] = useState(true);
  const [triageLoading, setTriageLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Structured AI States
  const [aiData, setAiData] = useState<any>(null);
  const [editedTitle, setEditedTitle] = useState('');

  // Fetch safe public asset telemetry data
  useEffect(() => {
    API.get(`/public/assets/${code}`)
      .then((res) => {
        setAsset(res.data);
        setLoadingAsset(false);
      })
      .catch(() => setLoadingAsset(false));
  }, [code]);

  // Handle Free AI Analysis Pipeline[cite: 1]
  const handleAITriageRequest = async () => {
    if (!complaint.trim()) return alert('Please describe the problem details first.');
    setTriageLoading(true);
    try {
      const res = await API.post('/ai/triage', { complaint, assetCode: code });
      setAiData(res.data);
      setEditedTitle(res.data.title);
      setTriageLoading(false);
    } catch (err) {
      setTriageLoading(false);
      alert('AI processing timed out. Proceeding with standard reporting logs.');
    }
  };

  // Submit Final Report to Backend DB Engine[cite: 1]
  const submitFinalTicket = async () => {
    try {
      const isEdited = editedTitle !== aiData?.title;
      await API.post('/public/issues/report', {
        assetCode: code,
        title: editedTitle || 'General Issue Request',
        description: complaint,
        priority: aiData?.priority || 'Medium',
        aiTriageDetails: {
          suggestedCategory: aiData?.suggestedCategory || 'Uncategorized',
          possibleCauses: aiData?.possibleCauses || [],
          initialChecks: aiData?.initialChecks || [],
          isEditedByUser: isEdited
        }
      });
      setMessage('Ticket logged successfully! Our technician pool has been dispatched.');
      setAiData(null);
      setComplaint('');
    } catch (err) {
      alert('Error saving ticket to database.');
    }
  };

  if (loadingAsset) return <div className="p-8 text-center text-slate-500"><Loader2 className="animate-spin mx-auto mb-2" /> Locating asset nodes...</div>;
  if (!asset) return <div className="p-8 text-center text-red-500 font-bold">⚠️ Security Block: Invalid Asset Asset ID or tracking code scan configuration mismatch.</div>;

  return (
    <div className="max-w-xl mx-auto p-4 sm:p-6 min-h-screen">
      {/* Asset Meta Info Card */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 mb-6">
        <span className="text-xs font-semibold bg-sky-50 text-sky-600 px-2.5 py-1 rounded-full uppercase tracking-wider">{asset.category}</span>
        <h1 className="text-2xl font-bold mt-2 text-slate-900">{asset.name}</h1>
        <p className="text-sm text-slate-500 font-mono mt-1">ID: {asset.assetCode}</p>
        
        <div className="flex items-center gap-1.5 text-sm text-slate-600 mt-4 bg-slate-50 p-2.5 rounded-lg">
          <MapPin size={16} className="text-slate-400" />
          <span>Location Blueprint: <strong>{asset.location}</strong></span>
        </div>
      </div>

      {message && (
        <div className="bg-emerald-50 text-emerald-700 p-4 rounded-xl mb-6 flex items-center gap-2 border border-emerald-200">
          <CheckCircle size={20} /> <span className="text-sm font-medium">{message}</span>
        </div>
      )}

      {/* Complaint Logging Panel */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
          <AlertTriangle size={18} className="text-amber-500" /> Report Functional Malfunction
        </h3>
        <textarea
          value={complaint}
          onChange={(e) => setComplaint(e.target.value)}
          placeholder='e.g., "The classroom AC cooling is dropping and it is making a loud rattling clicking noise from inside..."'
          className="w-full h-28 p-3 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none"
        />

        <button
          onClick={handleAITriageRequest}
          disabled={triageLoading}
          className="mt-3 w-full bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-50"
        >
          {triageLoading ? <Loader2 size={16} className="animate-spin" /> : <Cpu size={16} />}
          Analyze Issues with AI Triage Engine
        </button>
      </div>

      {/* AI Structured Outputs Intercept Panel[cite: 1] */}
      {aiData && (
        <div className="bg-slate-900 text-slate-100 rounded-xl p-5 mt-6 shadow-lg border border-slate-800 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
            <span className="text-xs bg-sky-500/10 text-sky-400 font-mono px-2 py-0.5 rounded border border-sky-500/20">Gemini 1.5 Flash Analysis</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded ${aiData.priority === 'Critical' || aiData.priority === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'}`}>{aiData.priority} Priority</span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Review & Verify Issue Title:</label>
              <input 
                type="text" 
                value={editedTitle} 
                onChange={(e) => setEditedTitle(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-sm text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <span className="text-xs text-slate-400 block mb-1">AI Identified Diagnostic Causes:</span>
              <ul className="list-disc pl-4 text-xs space-y-1 text-slate-300">
                {aiData.possibleCauses.map((cause: string, i: number) => <li key={i}>{cause}</li>)}
              </ul>
            </div>

            <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-800">
              <span className="text-xs text-amber-400 font-semibold block mb-1">Recommended Safety Checks:</span>
              <ul className="list-disc pl-4 text-xs space-y-1 text-slate-300">
                {aiData.initialChecks.map((check: string, i: number) => <li key={i}>{check}</li>)}
              </ul>
            </div>

            <button
              onClick={submitFinalTicket}
              className="w-full bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm py-2.5 rounded-lg transition-colors cursor-pointer mt-2"
            >
              Verify & Broadcast Report to Logistics
            </button>
          </div>
        </div>
      )}
    </div>
  );
}