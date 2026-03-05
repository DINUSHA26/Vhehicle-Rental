"use client";

import {
    Building2,
    Car,
    Users,
    BadgeDollarSign,
    Activity,
    Server,
    Network
} from 'lucide-react';

import { useState } from 'react';

export default function AdminDashboard() {
    const [systemMetrics, setSystemMetrics] = useState([
        { title: 'Registered Sellers', value: '0', icon: Building2, color: 'text-orange-500', bg: 'bg-orange-500/10' },
        { title: 'Global Fleet Size', value: '0', icon: Car, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
        { title: 'Active Customers', value: '0', icon: Users, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
        { title: 'Monthly Gross Vol.', value: 'Rs. 0', icon: BadgeDollarSign, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
    ]);

    return (
        <div className="space-y-10 animate-in pt-4 fade-in slide-in-from-bottom-6 duration-1000 text-white min-h-full">

            {/* Overview Engine Header */}
            <div className="border-b border-white/10 pb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <h1 className="text-4xl lg:text-5xl font-black uppercase tracking-[0.1em] font-mono text-zinc-100 mb-2">
                        Analytics Telemetry
                    </h1>
                    <p className="text-zinc-400 font-medium tracking-wide">
                        High-level cross-platform metrics across all localized sellers and booking shards.
                    </p>
                </div>
                <div className="flex bg-black border border-white/10 p-1.5 rounded-lg shadow-2xl">
                    <button className="px-6 py-2.5 text-xs font-black uppercase tracking-[0.2em] rounded bg-orange-600 text-white shadow-[0_0_15px_rgba(234,88,12,0.4)] transition-all">Live</button>
                    <button className="px-6 py-2.5 text-xs font-black uppercase tracking-widest rounded hover:bg-white/5 text-zinc-500 transition-all">24H</button>
                    <button className="px-6 py-2.5 text-xs font-black uppercase tracking-widest rounded hover:bg-white/5 text-zinc-500 transition-all">7D</button>
                </div>
            </div>

            {/* KPI Stats Block */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {systemMetrics.map((stat, i) => {
                    const Icon = stat.icon;
                    return (
                        <div key={i} className="bg-[#121214] border border-white/5 rounded-2xl p-8 hover:border-white/20 transition-all duration-500 group relative overflow-hidden">
                            <div className={`absolute top-0 right-0 w-32 h-32 ${stat.bg} blur-[80px] rounded-full group-hover:scale-150 transition-transform duration-1000 ease-out`} />

                            <div className="relative z-10 flex items-center justify-between mb-8">
                                <div className={`p-4 rounded-xl ${stat.bg} ${stat.color} border border-white/5`}>
                                    <Icon size={24} />
                                </div>
                                <span className="text-[10px] uppercase font-black tracking-widest text-zinc-600 group-hover:text-zinc-400 transition-colors">KPI {i + 1}</span>
                            </div>

                            <div className="relative z-10">
                                <h3 className="text-xs text-zinc-400 font-bold uppercase tracking-[0.1em] mb-2">{stat.title}</h3>
                                <p className="text-4xl font-black text-white tracking-widest font-mono">{stat.value}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* System Infrastructure Block (Super Admin unique view) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Node Performance */}
                <div className="lg:col-span-2 bg-[#121214] border border-white/5 rounded-3xl p-8 relative overflow-hidden">
                    <h3 className="text-sm font-black tracking-[0.2em] text-zinc-500 flex items-center gap-3 uppercase mb-8">
                        <Server className="text-orange-500" size={18} /> Production Services
                    </h3>

                    <div className="space-y-6">
                        {[
                            { name: 'Core Microservice', load: 34, status: 'Healthy', color: 'bg-emerald-500' },
                            { name: 'Redis Caching Cluster', load: 88, status: 'High Load', color: 'bg-yellow-500' },
                            { name: 'MongoDB Atlas', load: 12, status: 'Optimal', color: 'bg-emerald-500' },
                        ].map((service, i) => (
                            <div key={i} className="flex flex-col gap-2">
                                <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-zinc-300">
                                    <span>{service.name}</span>
                                    <span className="font-mono text-zinc-500">{service.status} ({service.load}%)</span>
                                </div>
                                <div className="h-2 w-full bg-black rounded-full overflow-hidden border border-white/10">
                                    <div className={`h-full ${service.color} transition-all duration-1000 shadow-[0_0_10px_currentColor]`} style={{ width: `${service.load}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Live Event Stream */}
                <div className="bg-[#121214] border border-white/5 rounded-3xl p-8 flex flex-col">
                    <h3 className="text-sm font-black tracking-[0.2em] text-zinc-500 flex items-center gap-3 uppercase mb-6">
                        <Network className="text-indigo-500" size={18} /> Active Sync Log
                    </h3>

                    <div className="space-y-5 flex-1 relative">
                        <div className="absolute left-2.5 top-2 bottom-2 w-px bg-white/10" />

                        {[
                            { time: '10:42:01', event: 'New Seller Registered', sub: 'Mendis Auto Mart awaiting approval.', icon: Building2, color: 'text-orange-500' },
                            { time: '10:41:15', event: 'Booking Confirmed', sub: '#BKG-84920 payment verified.', icon: Activity, color: 'text-emerald-500' },
                            { time: '10:35:44', event: 'Vehicle Added', sub: 'Toyota Axio by Royal Motors.', icon: Car, color: 'text-indigo-500' },
                        ].map((ev, i) => (
                            <div key={i} className="flex gap-6 relative z-10 group">
                                <div className={`w-5 h-5 rounded-full bg-black border-[4px] border-[#121214] shadow-[0_0_0_1px_rgba(255,255,255,0.1)] flex items-center justify-center shrink-0 mt-0.5 group-hover:border-white/20 transition-colors`}>
                                    <div className={`w-2 h-2 rounded-full ${ev.color.replace('text', 'bg')}`} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-mono text-zinc-500 tracking-widest">{ev.time}</p>
                                    <p className="text-xs font-bold text-white uppercase tracking-wider my-1">{ev.event}</p>
                                    <p className="text-xs text-zinc-500 font-medium">{ev.sub}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>

        </div>
    );
}
