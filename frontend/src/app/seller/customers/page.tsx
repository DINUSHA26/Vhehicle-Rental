"use client";

import {
    Users,
    Search,
    Star,
    Flag,
    MessageSquare,
    ChevronRight,
    ShieldAlert,
    Edit3
} from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function CustomerInsights() {
    const [filter, setFilter] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');

    const [customers, setCustomers] = useState<any[]>([]);

    useEffect(() => {
        const fetchCustomers = async () => {
            const token = localStorage.getItem('token');
            if (!token) return;

            try {
                const res = await fetch('http://localhost:5000/api/sellers/my-customers', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await res.json();
                if (data.success) {
                    setCustomers(data.data);
                }
            } catch (err) {
                console.error("Failed to load seller customers", err);
            }
        };

        fetchCustomers();
    }, []);

    return (
        <div className="space-y-8 animate-in fade-in duration-700">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b pb-8">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter uppercase flex items-center gap-3">
                        <Users className="text-primary" size={36} /> CUSTOMER INSIGHTS
                    </h1>
                    <p className="text-muted-foreground mt-1 font-bold opacity-80">Track renter behavior, apply private remarks, and manage blacklists.</p>
                </div>

                <div className="flex gap-2 bg-muted p-1 rounded-xl">
                    {['All', 'Trusted', 'Neutral', 'Blacklisted'].map((t) => (
                        <button
                            key={t}
                            onClick={() => setFilter(t)}
                            className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${filter === t ? 'bg-card shadow text-primary scale-105' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-card border-2 rounded-3xl p-6 shadow-sm mb-6">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by name, phone, or NIC..."
                        className="w-full pl-12 pr-4 py-4 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition text-sm font-bold shadow-inner"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {customers.map((c) => {
                    if (filter !== 'All' && c.status !== filter) return null;
                    if (searchTerm) {
                        const s = searchTerm.toLowerCase();
                        if (!c.name?.toLowerCase().includes(s) && !c.phone?.includes(s) && !c.nic?.toLowerCase().includes(s)) {
                            return null;
                        }
                    }

                    return (
                        <div key={c.id} className="bg-card border-2 rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all group relative flex flex-col">

                            {/* Status Badge */}
                            <div className={`absolute top-0 right-8 px-4 py-1.5 rounded-b-xl text-[10px] font-black uppercase tracking-widest text-white shadow-lg
                    ${c.status === 'Trusted' ? 'bg-green-500 shadow-green-500/20' :
                                    c.status === 'Blacklisted' ? 'bg-destructive shadow-destructive/20' : 'bg-amber-500 shadow-amber-500/20'}
                 `}>
                                {c.status}
                            </div>

                            <div className="flex items-center gap-4 mb-6 pt-4">
                                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black text-xl border border-primary/20 shrink-0">
                                    {c.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="text-xl font-black italic uppercase tracking-tight">{c.name}</h3>
                                    <p className="text-xs font-bold text-muted-foreground tracking-widest opacity-80">{c.phone}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="bg-muted/50 rounded-xl p-3 border">
                                    <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">Total Rentals</p>
                                    <p className="text-2xl font-black">{c.totalBookings}</p>
                                </div>
                                <div className="bg-muted/50 rounded-xl p-3 border">
                                    <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">Seller Rating</p>
                                    <div className="flex items-center gap-1 mt-1">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <Star key={i} size={16} className={`${i < c.rating ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground/30'}`} />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Private Remark Section */}
                            <div className="mt-auto bg-primary/5 border border-primary/20 rounded-2xl p-4 relative group-hover:bg-primary/10 transition-colors">
                                <div className="absolute -top-3 left-4 bg-background px-2 text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-1">
                                    <MessageSquare size={10} /> Private Remark
                                </div>
                                <p className="text-sm font-medium italic text-muted-foreground/90 mt-2">"{c.remark}"</p>
                                <button className="absolute top-2 right-2 p-1.5 rounded text-muted-foreground hover:bg-background hover:text-primary transition-colors">
                                    <Edit3 size={14} />
                                </button>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2 mt-6">
                                <Link href={`/seller/customers/${c.id}`} className="flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl bg-card border hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2">
                                    Full History <ChevronRight size={14} />
                                </Link>
                                {c.status !== 'Blacklisted' && (
                                    <button className="px-4 py-3 rounded-xl border border-destructive/20 text-destructive bg-destructive/5 hover:bg-destructive hover:text-white transition-colors" title="Flag & Blacklist">
                                        <Flag size={18} />
                                    </button>
                                )}
                            </div>

                        </div>
                    )
                })}
            </div>

        </div>
    );
}
