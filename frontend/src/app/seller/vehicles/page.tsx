"use client";

import {
    Car,
    Search,
    Plus,
    MoreVertical,
    Edit2,
    Trash2,
    Fuel,
    Settings,
    Gauge,
    Filter,
    CheckCircle2,
    AlertCircle,
    CalendarCheck2
} from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function SellerVehicles() {
    const [filter, setFilter] = useState('All');
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchVehicles = async () => {
        const userStr = localStorage.getItem('user');
        if (!userStr) {
            setLoading(false);
            return;
        }

        try {
            const user = JSON.parse(userStr);
            // Include decommissioned/unlisted vehicles mathematically for Seller perspective
            const res = await fetch(`http://localhost:5000/api/vehicles?sellerId=${user.sellerId}&include_unlisted=true`);
            const data = await res.json();

            if (data.success) {
                setVehicles(data.data);
            }
        } catch (err) {
            console.error("Failed to load global vehicle fleet:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVehicles();
    }, []);

    const handleDelete = async (vid: string) => {
        if (!confirm("Are you sure you want to gracefully decommission this vehicle? It will be hidden from the public store, but preserved indefinitely for existing active customer bookings.")) return;

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/vehicles/${vid}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                alert(data.message || 'Vehicle fully decommissioned.');
                fetchVehicles(); // Sync local state accurately via API
            } else {
                alert(data.error || 'Failed to archive vehicle.');
            }
        } catch (e) {
            console.error(e);
            alert("Network error processing decommissioning.");
        }
    };

    const handleRestore = async (vid: string) => {
        if (!confirm("Are you sure you want to restore this vehicle to the public store?")) return;

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/vehicles/${vid}/restore`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                alert(data.message || 'Vehicle restored to public listings.');
                fetchVehicles(); // Sync local state accurately via API
            } else {
                alert(data.error || 'Failed to restore vehicle.');
            }
        } catch (e) {
            console.error(e);
            alert("Network error processing restoration.");
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700">

            {/* Header Actions */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 border-b pb-8">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter">FLEET MANAGEMENT</h1>
                    <p className="text-muted-foreground mt-1 font-medium">Add, update, and manage your specialized rental inventory.</p>
                </div>
                <Link href="/seller/vehicles/new" className="h-14 px-8 rounded-2xl bg-primary text-primary-foreground font-black text-sm uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-3 group">
                    <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" /> ADD NEW VEHICLE
                </Link>
            </div>

            {/* Filter & Search Toolbar */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-card border-2 rounded-2xl p-4 shadow-sm">
                <div className="relative w-full md:w-96 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                    <input
                        type="text"
                        placeholder="Search by name, category or brand..."
                        className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary transition outline-none"
                    />
                </div>

                <div className="flex gap-2 p-1 bg-muted/30 rounded-xl w-full md:w-auto overflow-x-auto">
                    {['All', 'Available', 'Booked', 'Processing', 'Maintenance', 'Archived'].map((t) => (
                        <button
                            key={t}
                            onClick={() => setFilter(t)}
                            className={`px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap ${filter === t ? 'bg-card shadow-lg text-primary border border-primary/20 scale-105' : 'text-muted-foreground hover:text-foreground'
                                }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            {/* Custom Data Grid Layout */}
            {loading ? (
                <div className="flex items-center justify-center p-12 text-muted-foreground font-black uppercase tracking-widest text-xs animate-pulse">
                    Loading Fleet Infrastructure...
                </div>
            ) : vehicles.length === 0 ? (
                <div className="flex flex-col items-center justify-center border-2 border-dashed rounded-3xl p-16 text-center text-muted-foreground bg-muted/20">
                    <Car size={48} className="mb-4 opacity-50" />
                    <h3 className="font-black text-xl text-primary mb-2">No Vehicles in Fleet</h3>
                    <p className="font-medium text-sm">Your enterprise tenant hasn't added any vehicles. Click the Add New Vehicle button above.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {vehicles.map((v) => {
                        if (filter === 'Booked') {
                            if (v.status !== 'Booked' && !v.hasUpcomingBookings) return null;
                        } else if (filter !== 'All' && v.status !== filter) {
                            return null;
                        }

                        return (
                            <div key={v._id || v.id} className="bg-card border-2 rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all group relative">

                                {/* Status Pill Indicator */}
                                <div className={`absolute top-0 left-8 px-4 py-1.5 rounded-b-xl text-[10px] font-black uppercase tracking-widest text-white shadow-lg z-10 
                      ${v.status === 'Available' ? 'bg-green-500 shadow-green-500/10' :
                                        v.status === 'Booked' ? 'bg-blue-500 shadow-blue-500/10' :
                                            v.status === 'Maintenance' ? 'bg-amber-500 shadow-amber-500/10' :
                                                v.status === 'Archived' ? 'bg-destructive shadow-destructive/10' : 'bg-primary shadow-primary/10'}
                   `}>
                                    {v.status}
                                </div>

                                <div className="flex flex-col lg:flex-row items-center gap-10 pt-4">
                                    {/* Vehicle Icon / Thumbnail Placeholder */}
                                    <div className="w-full lg:w-48 h-32 bg-muted rounded-2xl flex items-center justify-center relative overflow-hidden flex-shrink-0 group-hover:scale-[1.02] transition-transform duration-500">
                                        {v.images && v.images.length > 0 && !v.images[0].includes('default') ? (
                                            <img src={v.images[0]} alt={v.name} className="absolute inset-0 w-full h-full object-cover" />
                                        ) : (
                                            <Car size={48} className="text-muted-foreground/30 relative z-10" />
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent"></div>
                                    </div>

                                    {/* Main Details */}
                                    <div className="flex-1 space-y-4">
                                        <div>
                                            <div className="flex items-center gap-3">
                                                <h2 className="text-2xl font-black italic uppercase tracking-tight">{v.name}</h2>
                                                {v.is_listed === false && (
                                                    <div className="flex items-center gap-1 text-[10px] font-black text-destructive bg-destructive/10 border border-destructive/20 px-2 py-0.5 rounded-full uppercase tracking-widest">
                                                        <AlertCircle size={10} /> Decommissioned
                                                    </div>
                                                )}
                                                {v.alert && (
                                                    <div className="flex items-center gap-1 text-[10px] font-black text-amber-600 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full uppercase tracking-widest animate-pulse">
                                                        <AlertCircle size={10} /> {v.alert}
                                                    </div>
                                                )}
                                            </div>
                                            <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest opacity-60 m-0 leading-none mt-1">
                                                {v.brand} {v.model} • Manufacturing year {v.year}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap gap-4 pt-2">
                                            <div className="flex items-center gap-1.5 text-xs font-black uppercase bg-accent/30 px-3 py-1.5 rounded-lg border border-accent/20">
                                                <Fuel size={14} className="text-primary" /> {v.fuelType || v.fuel}
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs font-black uppercase bg-accent/30 px-3 py-1.5 rounded-lg border border-accent/20">
                                                <Settings size={14} className="text-primary" /> {v.transmission}
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs font-black uppercase bg-accent/30 px-3 py-1.5 rounded-lg border border-accent/20">
                                                <Gauge size={14} className="text-primary" /> {v.mileageLimit || 100}km Limit
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs font-black uppercase bg-accent/30 px-3 py-1.5 rounded-lg border border-accent/20">
                                                <CalendarCheck2 size={14} className="text-primary" /> Active System Link
                                            </div>
                                        </div>
                                    </div>

                                    {/* Price & Actions Box */}
                                    <div className="w-full lg:w-64 border-l-0 lg:border-l-2 border-dashed border-muted lg:pl-10 space-y-4 text-center lg:text-left flex-shrink-0">
                                        <div>
                                            <p className="text-[10px] font-black text-muted-foreground uppercase opacity-70 mb-1 leading-none tracking-widest text-center">Daily Charge</p>
                                            <p className="text-4xl font-black text-primary text-center">Rs. {v.pricePerDay ? v.pricePerDay.toLocaleString() : v.price?.toLocaleString() || 8000}</p>
                                        </div>
                                        <div className="flex items-center justify-center gap-3">
                                            {v.is_listed === false ? (
                                                <button onClick={() => handleRestore(v._id || v.id)} className="flex-1 py-3 px-4 bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white rounded-xl transition-all flex items-center justify-center gap-2 font-black text-xs uppercase tracking-widest border border-green-500/20 opacity-90">
                                                    <CheckCircle2 size={14} /> Restore
                                                </button>
                                            ) : (
                                                <Link href={`/seller/vehicles/edit/${v._id || v.id}`} className="flex-1 py-3 px-4 bg-muted hover:bg-muted/80 rounded-xl transition-all flex items-center justify-center gap-2 font-black text-xs uppercase tracking-widest border border-muted-foreground/10 group-hover:bg-primary/5 hover:border-primary/20">
                                                    <Edit2 size={14} /> Edit
                                                </Link>
                                            )}
                                            {v.is_listed !== false && (
                                                <button onClick={() => handleDelete(v._id || v.id)} className="p-3 bg-destructive/10 text-destructive hover:bg-destructive hover:text-white rounded-xl transition-all border border-destructive/20 opacity-90">
                                                    <Trash2 size={18} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
