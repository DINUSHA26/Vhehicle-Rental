"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Filter, Upload, FileText, CheckCircle, Clock, CheckCircle2, AlertTriangle, Play, Settings } from 'lucide-react';

export default function CustomerBookingsPage() {
    const [filter, setFilter] = useState('All');
    const [bookings, setBookings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBookings = async () => {
            const token = localStorage.getItem('token');
            if (!token) return;

            try {
                const res = await fetch('http://localhost:5000/api/bookings', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await res.json();
                if (data.success) {
                    setBookings(data.data);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchBookings();
    }, []);

    const filteredBookings = bookings.filter(bkg => filter === 'All' || bkg.status === filter);

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b pb-6 gap-4">
                <div>
                    <h1 className="text-3xl font-black italic tracking-tighter uppercase text-primary">My Bookings</h1>
                    <p className="text-muted-foreground mt-1 font-bold">Manage all your upcoming, active, and past rentals.</p>
                </div>

                {/* Filtering Engine */}
                <div className="flex gap-2 bg-card p-1 rounded-xl border overflow-x-auto w-full md:w-auto">
                    {['All', 'Pending', 'Confirmed', 'In-Process', 'Completed'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setFilter(tab)}
                            className={`px-4 py-2 rounded-lg text-sm font-black uppercase tracking-widest min-w-fit transition-all ${filter === tab ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            <div className="space-y-6">
                {loading ? (
                    <div className="p-12 text-center font-bold text-muted-foreground animate-pulse uppercase tracking-widest">
                        Loading your booking history...
                    </div>
                ) : filteredBookings.length === 0 ? (
                    <div className="bg-card border-2 border-dashed rounded-3xl p-16 shadow-sm flex flex-col items-center text-center text-muted-foreground mt-8">
                        <Clock size={48} className="mb-4 opacity-30" />
                        <h2 className="text-xl font-black italic uppercase tracking-tighter mb-2 text-primary">No Bookings Found</h2>
                        <p className="font-bold text-sm">You have no active or historical bookings in this category.</p>
                    </div>
                ) : filteredBookings.map((bkg) => {
                    const isCompleted = bkg.status === 'Completed';
                    const isInProcess = bkg.status === 'In-Process';
                    const isPending = bkg.status === 'Pending';
                    const isConfirmed = bkg.status === 'Confirmed';

                    const startDate = new Date(bkg.startDate).toLocaleDateString();
                    const endDate = new Date(bkg.endDate).toLocaleDateString();
                    const totalCharge = isCompleted && bkg.finalPrice ? bkg.finalPrice : bkg.paymentDetails?.bookingCharge || 0;

                    return (
                        <div key={bkg._id} className="bg-card/50 border-2 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col xl:flex-row gap-8 justify-between relative overflow-hidden group">

                            {isPending && <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>}
                            {isInProcess && <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>}
                            {isCompleted && <div className="absolute top-0 left-0 w-1 h-full bg-green-500"></div>}
                            {isConfirmed && <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>}

                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <span className={`px-3 py-1 border border-current/20 rounded-full text-[10px] font-black uppercase tracking-widest 
                                        ${isCompleted ? 'bg-green-500/10 text-green-500' :
                                            isInProcess ? 'bg-blue-500/10 text-blue-500' :
                                                isPending ? 'bg-amber-500/10 text-amber-500' :
                                                    'bg-primary/10 text-primary'
                                        }`}>
                                        {bkg.status}
                                    </span>
                                    <span className="font-black text-xs uppercase tracking-widest text-muted-foreground opacity-50">ID: {bkg._id.substring(bkg._id.length - 8).toUpperCase()}</span>
                                </div>
                                <h3 className="text-2xl font-black uppercase italic tracking-tighter text-foreground">{bkg.vehicleId?.name || 'Unknown Vehicle'}</h3>
                                <p className="text-muted-foreground mt-2 font-bold flex items-center gap-2 text-sm">
                                    <Clock size={16} className="text-primary" /> {startDate} — {endDate}
                                </p>
                            </div>

                            {/* Payment Matrix */}
                            <div className="flex-1 flex flex-col justify-center border-l-0 xl:border-l border-r-0 xl:border-r border-dashed px-0 xl:px-8 py-4 xl:py-0">
                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Total Bill</p>
                                <p className="text-3xl font-black mb-4 flex items-center gap-2">
                                    <span className="text-lg text-muted-foreground font-black">Rs.</span> {totalCharge.toLocaleString()}
                                </p>

                                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest">
                                    <span className="text-muted-foreground">Slip Verification:</span>
                                    {!isPending ? (
                                        <span className="text-green-500 flex items-center gap-1"><CheckCircle2 size={14} /> Approved</span>
                                    ) : (
                                        <span className="text-amber-500 flex items-center gap-1"><Clock size={14} /> Pending Review</span>
                                    )}
                                </div>
                            </div>

                            {/* Action Column */}
                            <div className="flex-1 flex flex-col gap-3 justify-center">
                                {isCompleted ? (
                                    <div className="space-y-3">
                                        <p className="text-xs font-bold text-muted-foreground">Rental completed successfully. Thank you for using LankaRent.</p>
                                        <Link href={`/reports/${bkg._id}?type=return`} target="_blank" className="flex items-center justify-center gap-2 w-full h-12 rounded-xl border-2 border-primary text-primary font-black uppercase tracking-widest hover:bg-primary/10 transition-colors text-xs">
                                            <FileText size={16} /> Final Return Report
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        <p className="text-xs font-bold text-muted-foreground">
                                            {isPending && "Awaiting seller approval. Your transaction slip and ID are currently under review."}
                                            {isConfirmed && "Booking approved. Please visit the seller location to pick up your vehicle on the start date."}
                                            {isInProcess && "Vehicle currently in possession. Enjoy your ride safely."}
                                        </p>
                                        {isPending ? (
                                            <button disabled className="flex items-center justify-center gap-2 w-full h-12 rounded-xl text-xs font-black uppercase tracking-widest border border-muted bg-muted text-muted-foreground opacity-50 cursor-not-allowed">
                                                <FileText size={16} /> Print Locked
                                            </button>
                                        ) : (
                                            <Link href={`/reports/${bkg._id}?type=${isConfirmed ? 'confirmation' : 'pickup'}`} target="_blank" className="flex items-center justify-center gap-2 w-full h-12 rounded-xl text-xs font-black uppercase tracking-widest transition-all border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground shadow-sm">
                                                <FileText size={16} /> Generated Document
                                            </Link>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
