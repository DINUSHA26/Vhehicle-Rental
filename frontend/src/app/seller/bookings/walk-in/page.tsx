"use client";

import {
    User,
    MapPin,
    Phone,
    Car,
    Calendar,
    Wallet,
    ArrowRight,
    ShieldCheck,
    CreditCard
} from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function WalkInBooking() {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        nic: '',
        vehicle: '',
        startDate: '',
        endDate: '',
        deposit: '',
        paymentMethod: 'Cash'
    });
    const [vehicles, setVehicles] = useState<any[]>([]);

    useEffect(() => {
        const fetchVehicles = async () => {
            const userStr = localStorage.getItem('user');
            if (!userStr) return;
            try {
                const user = JSON.parse(userStr);
                const res = await fetch(`http://localhost:5000/api/vehicles?sellerId=${user.sellerId}`);
                const data = await res.json();
                if (data.success) {
                    setVehicles(data.data.filter((v: any) => v.status === 'Available'));
                }
            } catch (err) {
                console.error("Failed to fetch available vehicles for manual booking");
            }
        };
        fetchVehicles();
    }, []);

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700 pb-16">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b pb-8">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter text-primary">MANUAL BOOKING</h1>
                    <p className="text-muted-foreground mt-1 font-medium">Add walk-in customers and capture their details over the counter.</p>
                </div>
                <Link href="/seller/bookings" className="px-6 py-2 text-sm font-black uppercase tracking-widest rounded-xl hover:bg-muted border transition-all">
                    Cancel
                </Link>
            </div>

            <form className="space-y-8">
                {/* Customer Details Block */}
                <div className="bg-card border-2 rounded-3xl p-8 shadow-sm">
                    <h2 className="text-2xl font-black italic uppercase flex items-center gap-2 mb-6"><User className="text-primary" /> Customer Info</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input type="text" placeholder="John Doe" className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Phone Number</label>
                            <div className="relative">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input type="tel" placeholder="077 123 4567" className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition" />
                            </div>
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">NIC / Passport Number</label>
                            <div className="relative">
                                <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input type="text" placeholder="123456789V" className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Vehicle & Rental Period Block */}
                <div className="bg-card border-2 rounded-3xl p-8 shadow-sm">
                    <h2 className="text-2xl font-black italic uppercase flex items-center gap-2 mb-6"><Car className="text-primary" /> Vehicle & Dates</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Select Available Vehicle</label>
                            <div className="relative">
                                <Car className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <select className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition appearance-none">
                                    <option value="">-- Choose a Vehicle --</option>
                                    {vehicles.map(v => (
                                        <option key={v._id} value={v._id}>{v.make} {v.model} - {v.licensePlate} (Rs. {v.pricePerDay}/day)</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Pickup Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input type="date" className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Return Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input type="date" className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Financials & Security Block */}
                <div className="bg-card border-2 rounded-3xl p-8 shadow-sm">
                    <h2 className="text-2xl font-black italic uppercase flex items-center gap-2 mb-6"><Wallet className="text-primary" /> Security Deposit</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Key Money / ID Held</label>
                            <div className="relative">
                                <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input type="text" placeholder="e.g. NIC Held + Rs. 10,000" className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Payment Method</label>
                            <div className="flex gap-4">
                                <button type="button" className={`flex-1 py-3 rounded-xl border font-bold text-sm bg-primary/10 border-primary text-primary transition flex items-center justify-center gap-2`}><Wallet size={16} /> Cash</button>
                                <button type="button" className={`flex-1 py-3 rounded-xl border font-bold text-sm bg-background hover:bg-muted text-muted-foreground transition flex items-center justify-center gap-2`}><CreditCard size={16} /> Card</button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-4 flex justify-end">
                    <button type="button" className="bg-primary text-primary-foreground px-12 py-4 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-primary/30 hover:scale-105 transition-all flex items-center gap-3 group">
                        Confirm Booking & Generate Report <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>

            </form>

        </div>
    );
}
