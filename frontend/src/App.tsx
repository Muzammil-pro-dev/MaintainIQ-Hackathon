import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import PublicAssetView from './pages/PublicAssetView';
import AdminDashboard from './pages/AdminDashboard'; // Import new admin view

const LoginPlaceholder = () => (
  <div className="flex items-center justify-center h-screen bg-slate-900 text-white p-4">
    <div className="p-8 bg-slate-800 rounded-xl shadow-xl max-w-sm w-full text-center border border-slate-700">
      <h2 className="text-2xl font-bold mb-3 text-sky-400">MaintainIQ Gateway</h2>
      <p className="text-slate-400 text-sm mb-6">
        Backend links are completely live. Switch to the operations workspace to manage assets.
      </p>
      <a 
        href="/admin" 
        className="inline-block w-full bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm py-2.5 rounded-lg transition-colors cursor-pointer"
      >
        Enter Admin Panel
      </a>
    </div>
  </div>
);

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Scanning Workflow */}
        <Route path="/public/asset/:code" element={<PublicAssetView />} />
        
        {/* Core Admin Workflow */}
        <Route path="/admin" element={<AdminDashboard />} />
        
        {/* Auth routes */}
        <Route path="/login" element={<LoginPlaceholder />} />
        
        {/* Default fallback redirection */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;