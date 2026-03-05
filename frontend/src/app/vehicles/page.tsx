"use client";

import { useState, useEffect } from 'react';
import { Search, Filter, SlidersHorizontal, MapPin, Calendar, Clock, Car } from 'lucide-react';
import Link from 'next/link';
import FavoriteButton from '@/components/ui/FavoriteButton';

export default function VehiclesPage() {
    const [statusFilter, setStatusFilter] = useState('All');

    const [vehicles, setVehicles] = useState<any[]>([]);

    useEffect(() => {
        const fetchVehicles = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/vehicles');
                const data = await res.json();
                if (data.success) {
                    setVehicles(data.data);
                }
            } catch (e) {
                console.error("Failed to fetch global vehicles", e);
            }
        };
        fetchVehicles();
    }, []);

    const filteredVehicles = vehicles.filter((v: any) => {
        if (statusFilter === 'All') return true;
        if (statusFilter === 'Booked') return v.status === 'Booked' || v.hasUpcomingBookings;
        return v.status === statusFilter;
    });

    const getBadgeStyle = (status: string) => {
        switch (status) {
            case 'Available': return 'bg-green-500/20 text-green-500 border-green-500/50';
            case 'Booked': return 'bg-blue-500/20 text-blue-500 border-blue-500/50';
            case 'Processing': return 'bg-amber-500/20 text-amber-500 border-amber-500/50';
            case 'Maintenance': return 'bg-red-500/20 text-red-500 border-red-500/50';
            default: return 'bg-gray-500/20 text-gray-500 border-gray-500/50';
        }
    };

    return (
        <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">

            {/* Sidebar Filters */}
            <aside className="w-full md:w-72 flex-shrink-0 space-y-6 animate-in slide-in-from-left-4 duration-500">

                {/* Name Search */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center gap-2"><Search size={16} /> Vehicle Name</label>
                    <input
                        type="text"
                        placeholder="e.g. Toyota Aqua"
                        className="w-full p-3 rounded-lg border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                    />
                </div>

                {/* Global Filters Wrapper */}
                <div className="bg-card border rounded-xl p-5 shadow-sm space-y-6">
                    <div className="flex items-center justify-between border-b pb-4">
                        <h3 className="font-bold flex items-center gap-2"><Filter size={18} /> Advanced Filters</h3>
                        <button className="text-xs text-primary hover:underline">Reset</button>
                    </div>

                    {/* Category */}
                    <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-muted-foreground">Category</h4>
                        <div className="space-y-2">
                            {['Cars', 'SUVs', 'Vans', 'Bikes'].map(cat => (
                                <label key={cat} className="flex items-center gap-3 cursor-pointer">
                                    <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary accent-primary" />
                                    <span className="text-sm font-medium">{cat}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Brand & Model */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <h4 className="text-sm font-semibold text-muted-foreground">Brand</h4>
                            <select className="w-full p-2 text-sm rounded bg-background border focus:ring-primary">
                                <option>All Brands</option>
                                <option>Toyota</option>
                                <option>Honda</option>
                                <option>Nissan</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <h4 className="text-sm font-semibold text-muted-foreground">Model</h4>
                            <input type="text" placeholder="Model" className="w-full p-2 text-sm rounded border bg-background" />
                        </div>
                    </div>

                    {/* Price Range */}
                    <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-muted-foreground">Price per Day (LKR)</h4>
                        <div className="flex items-center gap-2">
                            <input type="number" placeholder="Min" className="w-full p-2 text-sm rounded border bg-background" />
                            <span>-</span>
                            <input type="number" placeholder="Max" className="w-full p-2 text-sm rounded border bg-background" />
                        </div>
                    </div>

                    {/* Other Settings */}
                    <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between border-t pt-4">
                            <h4 className="text-sm font-semibold text-muted-foreground flex items-center gap-2"><Calendar size={14} /> Min Year</h4>
                            <input type="number" placeholder="2010" className="w-20 p-2 text-sm rounded border bg-background text-right" />
                        </div>
                    </div>

                    <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between border-t pt-4">
                            <h4 className="text-sm font-semibold text-muted-foreground flex items-center gap-2"><MapPin size={14} /> Location</h4>
                            <select className="w-24 p-2 text-sm rounded bg-background border">
                                <option>Colombo</option>
                                <option>Kandy</option>
                                <option>Galle</option>
                            </select>
                        </div>
                    </div>

                </div>

            </aside>

            {/* Main Grid Area */}
            <main className="flex-1 space-y-6">
                {/* Top Filter Area */}
                <div className="flex flex-col sm:flex-row justify-between items-center bg-card border rounded-xl p-4 shadow-sm animate-in fade-in duration-500">
                    <h2 className="font-bold text-lg"><span className="text-primary">{filteredVehicles.length}</span> Vehicles Found</h2>

                    <div className="flex items-center gap-2 mt-4 sm:mt-0 bg-background p-1 rounded-lg border">
                        {['All', 'Available', 'Booked', 'Processing', 'Maintenance'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setStatusFilter(status)}
                                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${statusFilter === status ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:bg-card hover:text-foreground'}`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Vehicles Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
                    {filteredVehicles.map((vehicle) => (
                        <div key={vehicle._id} className="group relative bg-card border rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 flex flex-col">
                            <div className="relative w-full h-48 bg-muted flex items-center justify-center overflow-hidden">
                                {vehicle.images && vehicle.images.length > 0 ? (
                                    <img src={vehicle.images[0]} alt={vehicle.make} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                                ) : (
                                    <Car size={48} className="text-muted-foreground/30 group-hover:scale-110 transition duration-500" />
                                )}

                                {/* Status Badge */}
                                <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold shadow-sm backdrop-blur border ${getBadgeStyle(vehicle.status)}`}>
                                    {vehicle.status}
                                </div>

                                {/* Favorite Button */}
                                <FavoriteButton vehicleId={vehicle._id} />
                            </div>

                            <div className="p-5 flex flex-col flex-1">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-lg leading-tight">{vehicle.make} {vehicle.model} {vehicle.year}</h3>
                                    <p className="font-black text-primary text-lg ml-2">Rs. {vehicle.pricePerDay}<span className="text-xs text-muted-foreground font-normal">/d</span></p>
                                </div>

                                <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground mb-6">
                                    <span className="flex items-center gap-1"><MapPin size={12} /> {vehicle.features?.[0] || 'A/C'}</span>
                                    <span className="flex items-center gap-1"><Clock size={12} /> {vehicle.category}</span>
                                </div>

                                <div className="mt-auto">
                                    <Link href={`/vehicles/${vehicle._id}`} className="w-full py-2.5 rounded-lg border border-primary text-primary font-bold hover:bg-primary hover:text-primary-foreground transition-all duration-300 flex justify-center items-center">
                                        View Details
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </main>

        </div>
    );
}
