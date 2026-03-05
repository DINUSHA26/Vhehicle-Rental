"use client";

import { useEffect, useState } from 'react';
import {
    Wrench, Plus, Car, DollarSign, CalendarCheck, FileCheck, ShieldAlert
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function MaintenanceHub() {
    const [records, setRecords] = useState<any[]>([]);
    const [upcomingRecords, setUpcomingRecords] = useState<any[]>([]);
    const [pastRecords, setPastRecords] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const [stats, setStats] = useState({
        grossRevenue: 0,
        operatingCosts: 0,
        netProfit: 0
    });

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem('token');
            if (!token) return;

            try {
                const res = await fetch('http://localhost:5000/api/maintenance', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await res.json();

                if (data.success) {
                    setRecords(data.data);

                    const now = new Date();
                    now.setHours(0, 0, 0, 0);

                    const upcoming = data.data.filter((r: any) => {
                        if (!r.startDate) return false;
                        const sd = new Date(r.startDate);
                        sd.setHours(0, 0, 0, 0);
                        return sd >= now; // Start date hasn't passed yet, or starts today
                    }).sort((a: any, b: any) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

                    const past = data.data.filter((r: any) => {
                        if (!r.startDate) return true; // Legacy records
                        const sd = new Date(r.startDate);
                        sd.setHours(0, 0, 0, 0);
                        return sd < now;
                    });

                    setUpcomingRecords(upcoming);
                    setPastRecords(past);

                    // In a full implementation, Gross Revenue would be fetched from Bookings collection.
                    // For this MVP, we sum the cost parameters logic.
                    const totalCosts = past.reduce((acc: number, item: any) => acc + (item.cost || 0), 0);

                    // Mock Gross Revenue for the sake of demonstrating the UI request
                    // Or we could fetch it realistically if we had a bookings API available here.
                    const mockedGross = totalCosts > 0 ? totalCosts * 2.5 : 0;

                    setStats({
                        grossRevenue: mockedGross,
                        operatingCosts: totalCosts,
                        netProfit: mockedGross - totalCosts
                    });
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    return (
        <div className="space-y-8 animate-in fade-in duration-700 pb-16 max-w-7xl mx-auto">

            <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b pb-8 gap-4">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter uppercase flex items-center gap-3 text-primary">
                        <Wrench size={32} /> Maintenance Hub
                    </h1>
                    <p className="text-muted-foreground mt-2 font-bold opacity-70">Log services, renew compliances, and track fleet expenses dynamically.</p>
                </div>
                <Link href="/seller/maintenance/new" className="px-6 py-3 bg-primary text-primary-foreground font-black uppercase tracking-widest text-sm rounded-xl hover:scale-105 transition-transform flex items-center gap-2 shadow-lg hover:shadow-primary/30">
                    <Plus size={18} /> Add Ledger Record
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-card border-2 rounded-3xl p-8 shadow-sm group hover:-translate-y-1 transition-all">
                    <div className="flex items-center gap-3 mb-2 opacity-70">
                        <DollarSign size={20} className="text-green-500" />
                        <span className="font-bold text-sm uppercase tracking-widest text-muted-foreground">Gross Revenue</span>
                    </div>
                    <p className="text-4xl font-black text-green-500">Rs. {stats.grossRevenue.toLocaleString()}</p>
                </div>

                <div className="bg-card border-2 rounded-3xl p-8 shadow-sm group hover:-translate-y-1 transition-all">
                    <div className="flex items-center gap-3 mb-2 opacity-70">
                        <Wrench size={20} className="text-destructive" />
                        <span className="font-bold text-sm uppercase tracking-widest text-muted-foreground">Operating Costs</span>
                    </div>
                    <p className="text-4xl font-black text-destructive">Rs. {stats.operatingCosts.toLocaleString()}</p>
                </div>

                <div className="bg-primary/5 border-2 border-primary/20 rounded-3xl p-8 shadow-sm group hover:-translate-y-1 transition-all">
                    <div className="flex items-center gap-3 mb-2 opacity-70">
                        <CalendarCheck size={20} className="text-primary" />
                        <span className="font-bold text-sm uppercase tracking-widest text-muted-foreground">Net Profit</span>
                    </div>
                    <p className="text-4xl font-black text-primary">Rs. {stats.netProfit.toLocaleString()}</p>
                </div>
            </div>

            {/* Upcoming Maintenance Tracker */}
            <div className="bg-primary/5 border-2 border-primary/20 rounded-3xl p-8 shadow-sm">
                <h3 className="text-xl font-black uppercase tracking-tight mb-8 text-primary flex items-center gap-2"><CalendarCheck size={24} /> Upcoming Maintenance</h3>

                {loading ? (
                    <div className="text-center p-12 text-muted-foreground animate-pulse font-bold">Scanning future queues...</div>
                ) : upcomingRecords.length === 0 ? (
                    <div className="text-center p-16 border-2 border-dashed border-primary/20 rounded-2xl text-primary/60">
                        <Wrench size={48} className="mx-auto mb-4 opacity-50" />
                        <h4 className="text-xl font-black mb-2">No Scheduled Overlaps</h4>
                        <p className="font-medium text-sm">Your fleet currently has no upcoming pre-booked maintenance downtimes.</p>
                    </div>
                ) : (
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b-2 border-primary/20">
                                <th className="p-4 text-xs font-black uppercase tracking-widest text-primary">Target Date Range</th>
                                <th className="p-4 text-xs font-black uppercase tracking-widest text-primary">Vehicle</th>
                                <th className="p-4 text-xs font-black uppercase tracking-widest text-primary">Task Outline</th>
                                <th className="p-4 text-xs font-black uppercase tracking-widest text-primary">Estimated Cost (Rs.)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {upcomingRecords.map((rec) => (
                                <tr key={rec._id} className="border-b border-primary/10 hover:bg-primary/10 transition-colors">
                                    <td className="p-4 font-bold text-sm text-primary">
                                        {new Date(rec.startDate).toLocaleDateString()} — {new Date(rec.endDate).toLocaleDateString()}
                                    </td>
                                    <td className="p-4 font-black">
                                        <div className="flex items-center gap-2">
                                            <Car size={16} className="text-primary" />
                                            {rec.vehicleId?.plateNumber || rec.vehicleId?.name || 'Unknown'}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex flex-col gap-1">
                                            <span className={`px-3 py-1 text-[10px] uppercase font-black tracking-widest rounded flex items-center gap-1 w-max
                                                ${rec.type === 'Service' ? 'bg-amber-500 text-white' :
                                                    rec.type === 'Insurance' ? 'bg-blue-500 text-white' :
                                                        rec.type === 'License' ? 'bg-purple-500 text-white' :
                                                            'bg-destructive text-white'}
                                            `}>
                                                {rec.type}
                                            </span>
                                            {rec.notes && <p className="text-xs font-bold text-muted-foreground truncate max-w-xs">{rec.notes}</p>}
                                        </div>
                                    </td>
                                    <td className="p-4 font-black text-primary">
                                        TBD
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Past/Historical Ledger */}
            <div className="bg-card border-2 rounded-3xl p-8 shadow-sm opacity-90">
                <h3 className="text-xl font-black uppercase tracking-tight mb-8 flex items-center gap-2"><FileCheck size={24} /> Historical Ledger</h3>

                {loading ? (
                    <div className="text-center p-12 text-muted-foreground animate-pulse font-bold">Synchronizing ledgers...</div>
                ) : pastRecords.length === 0 ? (
                    <div className="text-center p-16 border-2 border-dashed rounded-2xl text-muted-foreground">
                        <Wrench size={48} className="mx-auto mb-4 opacity-50" />
                        <h4 className="text-xl font-black mb-2">No Service Records</h4>
                        <p className="font-medium text-sm">You have not logged any completed maintenance, repairs, or license updates yet.</p>
                    </div>
                ) : (
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b-2">
                                <th className="p-4 text-xs font-black uppercase tracking-widest text-muted-foreground">Execution Date</th>
                                <th className="p-4 text-xs font-black uppercase tracking-widest text-muted-foreground">Vehicle</th>
                                <th className="p-4 text-xs font-black uppercase tracking-widest text-muted-foreground">Type</th>
                                <th className="p-4 text-xs font-black uppercase tracking-widest text-muted-foreground text-right">Cost (Rs.)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pastRecords.map((rec) => (
                                <tr key={rec._id} className="border-b hover:bg-muted/50 transition-colors">
                                    <td className="p-4 font-bold text-sm">{rec.startDate ? new Date(rec.startDate).toLocaleDateString() : new Date(rec.date || rec.createdAt).toLocaleDateString()}</td>
                                    <td className="p-4 font-black">
                                        <div className="flex items-center gap-2">
                                            <Car size={16} className="text-primary opacity-50" />
                                            {rec.vehicleId?.plateNumber || rec.vehicleId?.name || 'Unknown'}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded border
                                            ${rec.type === 'Service' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                                                rec.type === 'Insurance' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                                                    rec.type === 'License' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' :
                                                        'bg-destructive/10 text-destructive border-destructive/20'}
                                        `}>
                                            {rec.type}
                                        </span>
                                    </td>
                                    <td className="p-4 font-black text-right text-destructive">
                                        - {rec.cost ? rec.cost.toLocaleString() : '0'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

        </div>
    );
}
