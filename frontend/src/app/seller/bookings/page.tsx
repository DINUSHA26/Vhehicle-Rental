"use client";

import { useEffect, useState } from 'react';
import {
    Calendar as CalendarIcon, Search, Clock, CheckCircle2, ChevronRight, Plus, Eye, Car, Play, CheckSquare, Settings
} from 'lucide-react';
import Link from 'next/link';

export default function SellerBookings() {
    const [view, setView] = useState<'list'>('list'); // Defaulting to list for approval flow
    const [bookings, setBookings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Modal state for Pick-Up Processing
    const [pickupBooking, setPickupBooking] = useState<any>(null);
    const [pickupMileage, setPickupMileage] = useState('');
    const [securityAsset, setSecurityAsset] = useState('');

    // Modal state for Return Processing
    const [activeBooking, setActiveBooking] = useState<any>(null);
    const [returnMileage, setReturnMileage] = useState('');
    const [fines, setFines] = useState({ extraMileage: 0, damage: 0, late: 0 });

    useEffect(() => {
        fetchBookings();
    }, []);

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
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const updateBookingStatus = async (id: string, payload: any) => {
        const token = localStorage.getItem('token');
        if (!token) return;
        try {
            const res = await fetch(`http://localhost:5000/api/bookings/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.success) {
                setActiveBooking(null);
                fetchBookings(); // Refresh UI
            } else {
                alert(data.error);
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleConfirm = (id: string) => {
        if (confirm("Verify uploaded documents and confirm booking?")) {
            updateBookingStatus(id, { status: 'Confirmed' });
        }
    };

    const triggerPickUpModal = (booking: any) => {
        setPickupBooking(booking);
        setPickupMileage(booking.vehicleId?.currentMileage?.toString() || '');
        setSecurityAsset('');
    };

    const handlePickUpSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateBookingStatus(pickupBooking._id, {
            status: 'In-Process',
            pickUpMileage: Number(pickupMileage),
            securityAsset: securityAsset
        });
        setPickupBooking(null);
    };

    const handleCompleteReturn = (e: React.FormEvent) => {
        e.preventDefault();
        updateBookingStatus(activeBooking._id, {
            status: 'Completed',
            returnMileage: Number(returnMileage),
            extraMileageFine: fines.extraMileage,
            damageFine: fines.damage,
            lateReturnFine: fines.late
        });
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700 max-w-7xl mx-auto pb-16">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b pb-8">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter uppercase text-primary">BOOKING PIPELINE</h1>
                    <p className="text-muted-foreground mt-1 font-medium">Verify documents, approve pickups, and log return tracking.</p>
                </div>
                <div className="flex gap-4">
                    <Link href="/seller/bookings/walk-in" className="flex items-center gap-2 px-6 py-2 bg-primary text-primary-foreground font-black text-sm uppercase tracking-widest rounded-xl shadow-lg hover:scale-105 transition-all">
                        <Plus size={18} /> Walk-In
                    </Link>
                </div>
            </div>

            <div className="bg-card border-2 rounded-3xl p-6 shadow-sm">
                <div className="flex items-center gap-4 mb-6">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                        <input type="text" placeholder="Search booking ID, customer, vehicle..." className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-2 focus:ring-primary outline-none font-bold" />
                    </div>
                </div>

                <div className="space-y-4">
                    {loading ? (
                        <div className="p-12 text-center text-muted-foreground font-bold animate-pulse uppercase tracking-widest">Loading bookings...</div>
                    ) : bookings.length === 0 ? (
                        <div className="p-12 text-center border-2 border-dashed rounded-2xl flex flex-col items-center justify-center">
                            <CalendarIcon size={48} className="text-muted-foreground opacity-50 mb-4" />
                            <h3 className="text-xl font-black uppercase italic tracking-tighter">No Bookings Yet</h3>
                        </div>
                    ) : bookings.map((bkg) => {
                        const isPending = bkg.status === 'Pending';
                        const isConfirmed = bkg.status === 'Confirmed';
                        const isInProcess = bkg.status === 'In-Process';
                        const isComplete = bkg.status === 'Completed';

                        return (
                            <div key={bkg._id} className="flex flex-col lg:flex-row items-center justify-between p-6 border rounded-2xl hover:border-primary/50 transition-colors gap-6 group bg-background relative overflow-hidden">

                                {isPending && <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>}
                                {isInProcess && <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>}
                                {isComplete && <div className="absolute top-0 left-0 w-1 h-full bg-green-500"></div>}

                                <div className="flex-1 w-full text-left">
                                    <p className="text-xs font-black uppercase tracking-widest text-primary mb-1 opacity-70">ID: {bkg._id.substring(bkg._id.length - 8).toUpperCase()}</p>
                                    <h3 className="font-black text-xl flex items-center gap-2 uppercase italic tracking-tighter">
                                        <Car size={18} className="text-muted-foreground" /> {bkg.vehicleId?.name}
                                    </h3>
                                    <p className="text-sm font-bold text-muted-foreground mt-1">
                                        {bkg.customerId?.name || bkg.walkInCustomerData?.name || 'Unknown Customer'}
                                    </p>
                                </div>

                                <div className="flex-1 w-full flex flex-col items-start lg:items-center border-l-0 lg:border-l border-dashed pl-0 lg:pl-6 text-center">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Rental Timeline</p>
                                    <p className="font-bold flex items-center justify-center gap-2 text-sm bg-muted/40 px-3 py-1 rounded-md border"><Clock size={16} className="text-primary" />
                                        {new Date(bkg.startDate).toLocaleDateString()} — {new Date(bkg.endDate).toLocaleDateString()}
                                    </p>
                                </div>

                                <div className="flex-1 w-full flex flex-wrap items-center justify-end gap-3 border-l-0 lg:border-l border-dashed pl-0 lg:pl-6">
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-current/20
                                        ${isComplete ? 'bg-green-500/10 text-green-500' :
                                            isPending ? 'bg-amber-500/10 text-amber-500' :
                                                isInProcess ? 'bg-blue-500/10 text-blue-500' : 'bg-primary/10 text-primary'}
                                    `}>
                                        {bkg.status}
                                    </span>

                                    {/* Action Buttons based on Pipeline State */}
                                    {isPending && (
                                        <div className="flex gap-2 w-full lg:w-auto mt-4 lg:mt-0">
                                            <a href={bkg.idDocument} target="_blank" className="flex-1 lg:flex-none uppercase tracking-widest text-xs px-3 py-2 border rounded-lg font-black text-muted-foreground hover:bg-muted flex items-center justify-center gap-2">
                                                <Eye size={14} /> ID
                                            </a>
                                            <a href={bkg.slipImage} target="_blank" className="flex-1 lg:flex-none uppercase tracking-widest text-xs px-3 py-2 border rounded-lg font-black text-muted-foreground hover:bg-muted flex items-center justify-center gap-2">
                                                <Eye size={14} /> Slip
                                            </a>
                                            <button onClick={() => handleConfirm(bkg._id)} className="flex-1 lg:flex-none uppercase tracking-widest text-xs px-4 py-2 bg-primary text-primary-foreground rounded-lg font-black shadow-lg hover:scale-105 flex items-center justify-center gap-2">
                                                <CheckCircle2 size={14} /> Verify & Confirm
                                            </button>
                                        </div>
                                    )}

                                    {isConfirmed && (
                                        <div className="flex gap-2 w-full lg:w-auto mt-4 lg:mt-0">
                                            <Link href={`/reports/${bkg._id}?type=confirmation`} target="_blank" className="flex-1 lg:flex-none uppercase tracking-widest text-xs px-4 py-2 border rounded-lg font-black text-muted-foreground hover:bg-muted flex items-center justify-center gap-2">
                                                <Settings size={14} /> Conf. Report
                                            </Link>
                                            <button onClick={() => triggerPickUpModal(bkg)} className="flex-1 lg:flex-none uppercase tracking-widest text-xs px-4 py-2 bg-blue-500 text-white rounded-lg font-black shadow-lg hover:bg-blue-600 flex items-center justify-center gap-2">
                                                <Play size={14} /> Handover & Pick-up
                                            </button>
                                        </div>
                                    )}

                                    {isInProcess && (
                                        <div className="flex gap-2 w-full lg:w-auto mt-4 lg:mt-0">
                                            <Link href={`/reports/${bkg._id}?type=pickup`} target="_blank" className="flex-1 lg:flex-none uppercase tracking-widest text-xs px-4 py-2 border rounded-lg font-black text-muted-foreground hover:bg-muted flex items-center justify-center gap-2">
                                                <Settings size={14} /> Pick-up Report
                                            </Link>
                                            <button onClick={() => setActiveBooking(bkg)} className="flex-1 lg:flex-none uppercase tracking-widest text-xs px-4 py-2 bg-amber-500 text-white rounded-lg font-black shadow-lg hover:bg-amber-600 flex items-center justify-center gap-2">
                                                <CheckSquare size={14} /> Process Return
                                            </button>
                                        </div>
                                    )}

                                    {isComplete && (
                                        <Link href={`/reports/${bkg._id}?type=return`} target="_blank" className="uppercase tracking-widest text-[10px] px-3 py-2 border text-muted-foreground hover:bg-primary/5 hover:text-primary rounded-lg font-black flex items-center justify-center gap-2 w-full lg:w-auto mt-4 lg:mt-0">
                                            <Settings size={14} /> Final Return Report
                                        </Link>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Return Modal */}
            {activeBooking && (
                <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
                    <div className="bg-card w-full max-w-lg border-2 border-primary/20 rounded-3xl p-8 shadow-2xl relative">
                        <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-2 text-primary">Process Return</h2>
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-6">Record mileage and calculate final payload for {activeBooking.vehicleId?.name}.</p>

                        <form onSubmit={handleCompleteReturn} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Final Odometer Reading (km)</label>
                                <input type="number" required value={returnMileage} onChange={(e) => setReturnMileage(e.target.value)} className="w-full px-4 py-3 rounded-xl border bg-background font-black text-lg focus:ring-4 focus:ring-primary/20 outline-none" placeholder="e.g. 52400" />
                            </div>

                            <div className="grid grid-cols-3 gap-4 border-t pt-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Extra Km Fine</label>
                                    <input type="number" min="0" value={fines.extraMileage} onChange={(e) => setFines({ ...fines, extraMileage: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border bg-background font-bold text-destructive" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Damage Fine</label>
                                    <input type="number" min="0" value={fines.damage} onChange={(e) => setFines({ ...fines, damage: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border bg-background font-bold text-destructive" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Late Fine</label>
                                    <input type="number" min="0" value={fines.late} onChange={(e) => setFines({ ...fines, late: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border bg-background font-bold text-destructive" />
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setActiveBooking(null)} className="flex-1 py-3 border rounded-xl font-black uppercase tracking-widest text-xs hover:bg-muted">Cancel</button>
                                <button type="submit" className="flex-1 py-3 bg-primary text-primary-foreground rounded-xl font-black uppercase tracking-widest text-xs shadow-lg hover:scale-105 transition-transform">Complete Rental</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Pick-up Modal */}
            {pickupBooking && (
                <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
                    <div className="bg-card w-full max-w-lg border-2 border-primary/20 rounded-3xl p-8 shadow-2xl relative">
                        <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-2 text-primary">Dispatch Handover</h2>
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-6">Record start conditions to generate Pick-up document for {pickupBooking.vehicleId?.name}.</p>

                        <form onSubmit={handlePickUpSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Pick-Up Mileage Odometer (km)</label>
                                <input type="number" required value={pickupMileage} onChange={(e) => setPickupMileage(e.target.value)} className="w-full px-4 py-3 rounded-xl border bg-background font-black text-lg focus:ring-4 focus:ring-primary/20 outline-none" placeholder="e.g. 52000" />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Security Asset Check / Details</label>
                                <input type="text" required value={securityAsset} onChange={(e) => setSecurityAsset(e.target.value)} className="w-full px-4 py-3 rounded-xl border bg-background font-bold text-sm focus:ring-4 focus:ring-primary/20 outline-none" placeholder="e.g. Received Original NIC & Rs. 15,000 Key Money" />
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setPickupBooking(null)} className="flex-1 py-3 border rounded-xl font-black uppercase tracking-widest text-xs hover:bg-muted">Cancel</button>
                                <button type="submit" className="flex-1 py-3 bg-blue-500 text-white rounded-xl font-black uppercase tracking-widest text-xs shadow-lg hover:scale-105 transition-transform">Mark In-Process & Dispatch</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
