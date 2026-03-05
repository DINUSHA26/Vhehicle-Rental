"use client";

import {
    TrendingUp,
    TrendingDown,
    Car,
    CalendarCheck2,
    Wrench,
    ArrowUpRight,
    TrendingUpIcon
} from 'lucide-react';

import { useState, useEffect } from 'react';

export default function SellerOverview() {
    const [stats, setStats] = useState([
        { name: 'Total Revenue', value: 'Rs. 0', icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-500/10' },
        { name: 'Active Bookings', value: '0', icon: CalendarCheck2, color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { name: 'Total Vehicles', value: '0', icon: Car, color: 'text-primary', bg: 'bg-primary/10' },
        { name: 'Maintenance Costs', value: 'Rs. 0', icon: Wrench, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    ]);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">

            {/* Title & Date Range */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-8">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter">FLEET OVERVIEW</h1>
                    <p className="text-muted-foreground mt-1 font-medium">Monthly performance analytics for <span className="text-primary font-bold">Mendis Auto Mart</span></p>
                </div>
                <div className="flex gap-2 p-1 bg-card border rounded-xl">
                    <button className="px-5 py-2 text-xs font-black uppercase rounded-lg bg-primary text-primary-foreground shadow-lg">Weekly</button>
                    <button className="px-5 py-2 text-xs font-black uppercase rounded-lg hover:bg-muted text-muted-foreground">Monthly</button>
                </div>
            </div>

            {/* KPI Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => {
                    const Icon = stat.icon;
                    return (
                        <div key={i} className="bg-card border-2 rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 group hover:-translate-y-1 relative overflow-hidden">
                            <div className={`absolute top-0 right-0 w-24 h-24 ${stat.bg} blur-[60px] rounded-full group-hover:blur-[50px] transition-all`} />
                            <div className="flex items-center gap-3 mb-4">
                                <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                                    <Icon size={24} />
                                </div>
                                <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-widest leading-none">{stat.name}</h3>
                            </div>
                            <div className="flex items-baseline gap-2">
                                <p className="text-3xl font-black">{stat.value}</p>
                                <span className="text-xs font-bold text-green-500 flex items-center gap-1">+8% <ArrowUpRight size={12} /></span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Charts & Analytical Widgets Row */}
            <div className="grid grid-cols-1 lg:grid-cols-7 gap-8">
                {/* Booking Bar Chart Visualization (Mocked visual elements) */}
                <div className="lg:col-span-4 bg-card border-2 rounded-3xl p-8 shadow-sm">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-xl font-black tracking-tighter flex items-center gap-2">
                            <CalendarCheck2 className="text-primary" size={24} /> BOOKING ACTIVITY
                        </h3>
                        <div className="flex items-center gap-4 text-xs font-bold text-muted-foreground">
                            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-primary"></div> Completed</div>
                            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-primary/20"></div> Cancelled</div>
                        </div>
                    </div>

                    {/* Stylized Bar placeholders */}
                    <div className="h-64 flex items-end justify-between gap-4 pt-4">
                        {[60, 80, 45, 90, 70, 100, 65, 85].map((h, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-2">
                                <div className="w-full bg-primary/10 rounded-t-xl group relative cursor-pointer" style={{ height: `100%` }}>
                                    <div className="absolute bottom-0 left-0 w-full bg-primary rounded-t-xl transition-all duration-1000 group-hover:brightness-110" style={{ height: `${h}%` }}></div>
                                </div>
                                <span className="text-[10px] font-black uppercase text-muted-foreground">Day {i + 1}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Maintenance / Health Widget */}
                <div className="lg:col-span-3 space-y-8">
                    <div className="bg-card border-2 border-amber-500/20 rounded-3xl p-8 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 blur-[80px] rounded-full group-hover:bg-amber-500/20 transition-all pointer-events-none" />

                        <h3 className="text-xl font-black tracking-tighter flex items-center gap-2 text-amber-600 dark:text-amber-500 mb-6">
                            <Wrench size={24} /> FLEET HEALTH
                        </h3>

                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between text-sm font-black mb-1.5 uppercase tracking-wide">
                                    <span>Engine Service Due</span>
                                    <span className="text-amber-600">3 Vehicles</span>
                                </div>
                                <div className="h-3 bg-muted rounded-full overflow-hidden">
                                    <div className="h-full bg-amber-500 w-[70%]" />
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between text-sm font-black mb-1.5 uppercase tracking-wide">
                                    <span>Insurance Renewal</span>
                                    <span className="text-destructive font-black">2 Urgent</span>
                                </div>
                                <div className="h-3 bg-muted rounded-full overflow-hidden">
                                    <div className="h-full bg-destructive w-[85%]" />
                                </div>
                            </div>

                            <button className="w-full mt-2 py-4 rounded-2xl bg-amber-500 text-white font-black text-sm uppercase tracking-widest shadow-lg shadow-amber-500/20 hover:scale-[1.02] transition-transform">
                                Fix Maintenance Alerts
                            </button>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
}
