"use client";

import {
    Building2,
    Search,
    CheckCircle2,
    XCircle,
    MoreVertical,
    ShieldAlert,
    MapPin,
    Phone
} from 'lucide-react';
import { useState, useEffect } from 'react';

export default function SellerApprovals() {
    const [filter, setFilter] = useState('Pending');
    const [verificationQueue, setVerificationQueue] = useState<any[]>([]);

    const fetchSellers = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/sellers/admin', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setVerificationQueue(data.data.map((s: any) => ({
                    id: s._id,
                    shopName: s.shopName,
                    owner: s.ownerId?.name || 'Unknown',
                    phone: s.ownerId?.phone || 'Unknown',
                    location: s.location?.city || 'Not Set',
                    status: s.isApproved ? 'Approved' : 'Pending',
                    date: new Date(s.createdAt).toISOString().split('T')[0]
                })));
            }
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        fetchSellers();
    }, []);

    const updateStatus = async (id: string, isApproved: boolean) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/sellers/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ isApproved })
            });
            if (res.ok) fetchSellers();
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <div className="space-y-10 animate-in pt-4 fade-in slide-in-from-bottom-6 duration-1000 text-white min-h-full">

            {/* Header */}
            <div className="border-b border-white/10 pb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <h1 className="text-4xl lg:text-5xl font-black uppercase tracking-[0.1em] font-mono text-zinc-100 mb-2 flex items-center gap-4">
                        <ShieldAlert className="text-orange-500" size={32} /> Seller Approvals
                    </h1>
                    <p className="text-zinc-400 font-medium tracking-wide">
                        Review and authorize new enterprise tenant registrations for the platform.
                    </p>
                </div>

                <div className="flex bg-[#121214] border border-white/10 p-1.5 rounded-lg">
                    {['Pending', 'Approved', 'Rejected'].map((t) => (
                        <button
                            key={t}
                            onClick={() => setFilter(t)}
                            className={`px-8 py-3 text-xs font-black uppercase tracking-[0.2em] rounded transition-all ${filter === t ? 'bg-orange-600 text-white shadow-[0_0_15px_rgba(234,88,12,0.4)] scale-105' : 'text-zinc-500 hover:bg-white/5 hover:text-white'
                                }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-[#121214] border border-white/5 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                {/* Fake Glow behind table */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-orange-500/5 blur-[120px] rounded-full pointer-events-none" />

                <div className="relative z-10 flex items-center mb-8 bg-black/50 border border-white/10 rounded-xl p-2">
                    <Search className="text-zinc-500 ml-4" size={18} />
                    <input
                        type="text"
                        placeholder="SEARCH BY SHOP NAME OR OWNER ID..."
                        className="w-full bg-transparent border-none text-xs font-bold uppercase tracking-widest text-white placeholder:text-zinc-600 focus:ring-0 ml-4 py-3 outline-none"
                    />
                </div>

                <div className="relative z-10 w-full overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="pb-4 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 px-6 font-mono">Tenant ID</th>
                                <th className="pb-4 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 px-6">Shop Entity</th>
                                <th className="pb-4 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 px-6">Owner Profile</th>
                                <th className="pb-4 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 px-6 text-center">Status</th>
                                <th className="pb-4 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 px-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {verificationQueue.map((seller) => {
                                // Simple filter logic
                                if (filter !== seller.status) return null;

                                return (
                                    <tr key={seller.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                                        <td className="py-6 px-6 font-mono text-zinc-400 text-sm">{seller.id}</td>
                                        <td className="py-6 px-6">
                                            <p className="font-black text-white text-base uppercase tracking-tight flex items-center gap-2">
                                                <Building2 size={16} className="text-orange-500" /> {seller.shopName}
                                            </p>
                                            <p className="text-xs text-zinc-500 mt-1 flex items-center gap-1 font-mono uppercase">
                                                <MapPin size={10} /> {seller.location}
                                            </p>
                                        </td>
                                        <td className="py-6 px-6">
                                            <p className="font-bold text-zinc-200 capitalize">{seller.owner}</p>
                                            <p className="text-xs text-zinc-500 mt-1 flex items-center gap-1 font-mono">
                                                <Phone size={10} /> {seller.phone}
                                            </p>
                                        </td>
                                        <td className="py-6 px-6 text-center">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full border ${seller.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                                seller.status === 'Rejected' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-orange-500/10 text-orange-400 border-orange-500/20 animate-pulse'
                                                }`}>
                                                {seller.status === 'Approved' ? <CheckCircle2 size={12} /> : seller.status === 'Rejected' ? <XCircle size={12} /> : <ShieldAlert size={12} />}
                                                {seller.status}
                                            </span>
                                        </td>
                                        <td className="py-6 px-6 text-right space-x-2">
                                            {seller.status === 'Pending' && (
                                                <>
                                                    <button onClick={() => updateStatus(seller.id, true)} className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black text-xs uppercase tracking-widest rounded transition-colors shadow-[0_0_15px_rgba(16,185,129,0.3)]">Approve</button>
                                                    <button onClick={() => updateStatus(seller.id, false)} className="px-4 py-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 font-black text-xs uppercase tracking-widest rounded transition-colors">Reject</button>
                                                </>
                                            )}
                                            <button className="p-2 text-zinc-500 hover:text-white transition-colors" title="More Options">
                                                <MoreVertical size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>

            </div>
        </div>
    );
}
