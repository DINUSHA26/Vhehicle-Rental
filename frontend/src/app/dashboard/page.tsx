"use client";

import Link from 'next/link';
import { CalendarDays, Wallet, AlertCircle, FileText, Download, CheckCircle, Car } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function DashboardOverview() {
    const [user, setUser] = useState<any>(null);
    const [stats, setStats] = useState({ active: 0, past: 0, spent: 0 });
    const [recentBooking, setRecentBooking] = useState<any>(null);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            setUser(JSON.parse(userStr));
        }
    }, []);

    return (
        <div className="space-y-8">

            <div className="flex justify-between items-end border-b pb-4">
                <div>
                    <h1 className="text-3xl font-black">Welcome back, {user ? user.name.split(' ')[0] : 'User'}!</h1>
                    <p className="text-muted-foreground mt-1">Here is what is happening with your rentals today.</p>
                </div>
            </div>

            {/* Kpi Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-card border rounded-2xl p-6 shadow-sm flex flex-col gap-4 hover:-translate-y-1 transition-transform">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-xl bg-primary/20 text-primary">
                            <CalendarDays size={24} />
                        </div>
                        <h3 className="font-bold text-lg text-muted-foreground">Active Trips</h3>
                    </div>
                    <p className="text-4xl font-black">{stats.active}</p>
                </div>

                <div className="bg-card border rounded-2xl p-6 shadow-sm flex flex-col gap-4 hover:-translate-y-1 transition-transform">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-xl bg-green-500/20 text-green-500">
                            <CheckCircle size={24} />
                        </div>
                        <h3 className="font-bold text-lg text-muted-foreground">Past Trips</h3>
                    </div>
                    <p className="text-4xl font-black">{stats.past}</p>
                </div>

                <div className="bg-card border rounded-2xl p-6 shadow-sm flex flex-col gap-4 hover:-translate-y-1 transition-transform">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-xl bg-amber-500/20 text-amber-500">
                            <Wallet size={24} />
                        </div>
                        <h3 className="font-bold text-lg text-muted-foreground">Total Spent</h3>
                    </div>
                    <p className="text-4xl font-black">Rs. {stats.spent}</p>
                </div>
            </div>

            {/* Attention Required Block (If pending payment slip) */}
            {recentBooking && !recentBooking.slipUploaded && recentBooking.status === 'Pending' && (
                <div className="bg-destructive/10 border border-destructive/30 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-destructive/10 blur-3xl rounded-full pointer-events-none" />

                    <div className="flex items-start gap-4 z-10">
                        <AlertCircle className="text-destructive mt-1 flex-shrink-0" size={32} />
                        <div>
                            <h3 className="text-xl font-bold text-destructive">Action Required: Upload Bank Slip</h3>
                            <p className="text-muted-foreground mt-1 max-w-xl">
                                Your booking <span className="font-bold text-foreground">{recentBooking.id}</span> for <span className="font-bold text-foreground">{recentBooking.vehicle}</span> is pending. You must upload a payment slip to secure this vehicle.
                            </p>
                        </div>
                    </div>

                    <Link href="/dashboard/bookings" className="z-10 whitespace-nowrap bg-destructive hover:bg-destructive/90 text-destructive-foreground px-6 py-3 rounded-xl font-bold shadow-lg transition-transform hover:-translate-y-1">
                        Upload Slip Now
                    </Link>
                </div>
            )}

            {/* Latest Booking Snapshot */}
            {recentBooking ? (
                <div>
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Car className="text-primary" /> Latest Booking</h2>
                    <div className="bg-card border rounded-2xl p-6 shadow-sm flex flex-col lg:flex-row gap-8 justify-between">

                        <div>
                            <span className="bg-amber-500/20 text-amber-500 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-bold mb-4 inline-block">
                                {recentBooking.status}
                            </span>
                            <h3 className="text-2xl font-black">{recentBooking.vehicle}</h3>
                            <p className="text-muted-foreground font-medium mt-1">Booking Ref: {recentBooking.id}</p>

                            <div className="flex gap-8 mt-6">
                                <div>
                                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Pickup</p>
                                    <p className="font-bold">{recentBooking.pickupDate}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Return</p>
                                    <p className="font-bold">{recentBooking.returnDate}</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 min-w-[200px]">
                            <button className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border-2 border-primary text-primary font-bold hover:bg-primary/5 transition-colors">
                                <FileText size={18} /> View Details
                            </button>
                            <button className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border bg-muted text-muted-foreground font-bold hover:bg-accent hover:text-foreground transition-colors">
                                <Download size={18} /> Generic Invoice
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="bg-card border border-dashed rounded-2xl p-12 shadow-sm flex flex-col items-center justify-center text-center mt-6">
                    <Car size={48} className="text-muted-foreground/30 mb-4" />
                    <h2 className="text-xl font-bold mb-2 text-primary">No Recent Bookings</h2>
                    <p className="text-muted-foreground">You haven't rented any vehicles yet. When you do, they will appear here.</p>
                    <Link href="/vehicles" className="mt-6 bg-primary text-primary-foreground px-8 py-3 rounded-xl font-black uppercase tracking-widest text-sm hover:scale-105 transition-all shadow-md">Find a Vehicle</Link>
                </div>
            )}

        </div>
    );
}
