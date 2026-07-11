import { useEffect, useState } from 'react';
import { PlusCircle, Wrench, BarChart3, Database, QrCode } from 'lucide-react';
import API from '../services/api';

export default function AdminDashboard() {
    const [assets, setAssets] = useState<any[]>([]);
    const [tickets, setTickets] = useState<any[]>([]);

    // Form states for creating new asset
    const [name, setName] = useState('');
    const [category, setCategory] = useState('HVAC');
    const [location, setLocation] = useState('');
    const [assetCode, setAssetCode] = useState('');

    // Fetch metrics data on mount
    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            // In a hackathon context, we gracefully catch or fallback to empty arrays if controllers are initializing
            const assetRes = await API.get('/assets').catch(() => ({ data: [] }));
            const ticketRes = await API.get('/issues').catch(() => ({ data: [] }));
            setAssets(assetRes.data);
            setTickets(ticketRes.data);
        } catch (err) {
            console.error("Data loading error", err);
        }
    };

    const handleCreateAsset = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !location || !assetCode) return alert('Please complete all asset specifications.');

        try {
            await API.post('/assets', { name, category, location, assetCode });
            alert('Asset registered into central inventory!');
            setName('');
            setLocation('');
            setAssetCode('');
            fetchDashboardData();
        } catch (err: any) {
            console.error("Detailed Error:", err);
            const errorMsg = err.response?.data?.message || err.message || 'Unknown network error occurred';
            alert(`Backend Error Response: ${errorMsg}`);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            {/* Top Navbar */}
            <nav className="bg-slate-900 text-white py-4 px-6 shadow-md flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Wrench className="text-sky-400" size={24} />
                    <span className="font-bold text-lg tracking-tight">MaintainIQ Ops</span>
                </div>
                <span className="text-xs bg-slate-800 px-3 py-1 rounded-full text-slate-400 border border-slate-700">Administrator Console</span>
            </nav>

            <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column: Register New Asset Form */}
                <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 h-fit">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800">
                        <PlusCircle className="text-sky-500" size={20} /> Provision New Asset Node
                    </h3>
                    <form onSubmit={handleCreateAsset} className="space-y-4">
                        <div>
                            <label className="text-xs font-semibold text-slate-500 block mb-1">Asset Name / Description</label>
                            <input
                                type="text" value={name} onChange={e => setName(e.target.value)}
                                placeholder="e.g., Central Server Rack UPS, Daikin 2-Ton Split AC"
                                className="w-full p-2.5 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-slate-500 block mb-1">Functional Category</label>
                            <select
                                value={category} onChange={e => setCategory(e.target.value)}
                                className="w-full p-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                            >
                                <option value="HVAC">HVAC / Cooling Systems</option>
                                <option value="Electrical">Power grid / Electrical Panels</option>
                                <option value="Plumbing">Plumbing infrastructure</option>
                                <option value="IT Hardware">IT Systems & Networking</option>
                            </select>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-slate-500 block mb-1">Operational Location Blueprint</label>
                            <input
                                type="text" value={location} onChange={e => setLocation(e.target.value)}
                                placeholder="e.g., Block C - 3rd Floor Server Room"
                                className="w-full p-2.5 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-slate-500 block mb-1">Unique Asset Code (For QR Target Route)</label>
                            <input
                                type="text" value={assetCode} onChange={e => setAssetCode(e.target.value.toUpperCase())}
                                placeholder="e.g., AC-BLOCKC-01, UPS-ROOM3"
                                className="w-full p-2.5 text-sm rounded-lg border border-slate-300 font-mono focus:ring-2 focus:ring-sky-500 focus:outline-none"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium py-2.5 rounded-lg transition-colors cursor-pointer"
                        >
                            Commit Asset to Registry
                        </button>
                    </form>
                </div>

                {/* Right Columns: Inventory Registry Overview & Diagnostic Logs */}
                <div className="lg:col-span-2 space-y-8">

                    {/* Quick Metrics */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
                            <div>
                                <span className="text-xs text-slate-400 block font-medium">Tracked Assets</span>
                                <span className="text-2xl font-bold text-slate-900">{assets.length}</span>
                            </div>
                            <Database className="text-sky-500 bg-sky-50 p-2 rounded-lg" size={40} />
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
                            <div>
                                <span className="text-xs text-slate-400 block font-medium">Active AI Tickets</span>
                                <span className="text-2xl font-bold text-slate-900">{tickets.length}</span>
                            </div>
                            <BarChart3 className="text-amber-500 bg-amber-50 p-2 rounded-lg" size={40} />
                        </div>
                    </div>

                    {/* Active Asset Inventory List */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <QrCode size={18} className="text-slate-500" /> Live Asset Registry & QR Targets
                        </h3>
                        {assets.length === 0 ? (
                            <p className="text-sm text-slate-400 py-4 text-center">No assets found. Provision your first target node using the left console.</p>
                        ) : (
                            <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto pr-2">
                                {assets.map((asset) => (
                                    <div key={asset._id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div>
                                            <h4 className="text-sm font-bold text-slate-900">{asset.name}</h4>
                                            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
                                                <span className="bg-slate-100 px-2 py-0.5 rounded font-mono font-semibold">{asset.assetCode}</span>
                                                <span>•</span>
                                                <span>{asset.location}</span>
                                            </div>
                                        </div>
                                        {/* Live Redirect QR Link Simulation */}
                                        <a
                                            href={`/public/asset/${asset.assetCode}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-xs font-semibold bg-sky-50 text-sky-600 hover:bg-sky-100 border border-sky-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5 self-start sm:self-auto transition-colors"
                                        >
                                            <QrCode size={14} /> Simulate QR Target Scan
                                        </a>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
}