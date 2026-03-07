"use client";

import { useState, useEffect, Suspense } from 'react';
import { Search, Filter, SlidersHorizontal, MapPin, Calendar, Clock, Car } from 'lucide-react';
import Link from 'next/link';
import FavoriteButton from '@/components/ui/FavoriteButton';
import { useSearchParams } from 'next/navigation';

function VehiclesContent() {
    const searchParams = useSearchParams();
    const categoryQuery = searchParams.get('category');

    const [statusFilter, setStatusFilter] = useState('All');
    const [searchName, setSearchName] = useState('');
    const [selectedCategories, setSelectedCategories] = useState<string[]>(categoryQuery ? [categoryQuery] : []);
    const [brandFilter, setBrandFilter] = useState('All Brands');
    const [modelFilter, setModelFilter] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [minYear, setMinYear] = useState('');
    const [locationFilter, setLocationFilter] = useState('All Locations');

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

    const handleCategoryToggle = (cat: string) => {
        setSelectedCategories(prev =>
            prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
        );
    };

    const resetFilters = () => {
        setSearchName('');
        setSelectedCategories([]);
        setBrandFilter('All Brands');
        setModelFilter('');
        setMinPrice('');
        setMaxPrice('');
        setMinYear('');
        setLocationFilter('All Locations');
        setStatusFilter('All');
    };

    const filteredVehicles = vehicles.filter((v: any) => {
        // Status filter
        if (statusFilter !== 'All') {
            if (statusFilter === 'Booked') {
                if (v.status !== 'Booked' && !v.hasUpcomingBookings) return false;
            } else if (v.status !== statusFilter) {
                return false;
            }
        }

        // Name filter
        if (searchName && !((v.name || '').toLowerCase().includes(searchName.toLowerCase()) || (v.make || v.brand || '').toLowerCase().includes(searchName.toLowerCase()))) return false;

        // Category filter
        if (selectedCategories.length > 0 && !selectedCategories.includes(v.category)) return false;

        // Brand filter
        if (brandFilter !== 'All Brands' && v.brand !== brandFilter) return false;

        // Model filter
        if (modelFilter && !(v.model || '').toLowerCase().includes(modelFilter.toLowerCase())) return false;

        // Price limit
        const price = v.pricePerDay || v.price;
        if (minPrice && price < Number(minPrice)) return false;
        if (maxPrice && price > Number(maxPrice)) return false;

        // Year
        if (minYear && v.year < Number(minYear)) return false;

        // Location
        if (locationFilter !== 'All Locations') {
            // Match either district or town
            const locMatch = (v.locationDistrict === locationFilter) || (v.locationTown === locationFilter) || (v.sellerId?.location?.city === locationFilter);
            if (!locMatch) return false;
        }

        return true;
    });

    // Extract unique brands and locations from our vehicle data for the dropdowns
    const availableBrands = ['All Brands', ...Array.from(new Set(vehicles.map(v => v.brand).filter(Boolean)))];
    const availableDistricts = Array.from(new Set(vehicles.map(v => v.locationDistrict).filter(Boolean)));
    const availableCitySellers = Array.from(new Set(vehicles.map(v => v.sellerId?.location?.city).filter(Boolean)));
    const allLocations = ['All Locations', ...Array.from(new Set([...availableDistricts, ...availableCitySellers]))];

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
                        value={searchName}
                        onChange={e => setSearchName(e.target.value)}
                        className="w-full p-3 rounded-lg border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                    />
                </div>

                {/* Global Filters Wrapper */}
                <div className="bg-card border rounded-xl p-5 shadow-sm space-y-6">
                    <div className="flex items-center justify-between border-b pb-4">
                        <h3 className="font-bold flex items-center gap-2"><Filter size={18} /> Advanced Filters</h3>
                        <button onClick={resetFilters} className="text-xs text-primary hover:underline">Reset</button>
                    </div>

                    {/* Category */}
                    <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-muted-foreground">Category</h4>
                        <div className="space-y-2">
                            {['Cars', 'SUVs', 'Vans', 'Lorries', 'Bikes', 'Three-wheels'].map(cat => (
                                <label key={cat} className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={selectedCategories.includes(cat)}
                                        onChange={() => handleCategoryToggle(cat)}
                                        className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary accent-primary"
                                    />
                                    <span className="text-sm font-medium">{cat}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Brand & Model */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <h4 className="text-sm font-semibold text-muted-foreground">Brand</h4>
                            <select
                                value={brandFilter}
                                onChange={e => setBrandFilter(e.target.value)}
                                className="w-full p-2 text-sm rounded bg-background border focus:ring-primary"
                            >
                                {availableBrands.map((b: any) => <option key={b}>{b}</option>)}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <h4 className="text-sm font-semibold text-muted-foreground">Model</h4>
                            <input
                                type="text"
                                placeholder="Model"
                                value={modelFilter}
                                onChange={e => setModelFilter(e.target.value)}
                                className="w-full p-2 text-sm rounded border bg-background"
                            />
                        </div>
                    </div>

                    {/* Price Range */}
                    <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-muted-foreground">Price per Day (LKR)</h4>
                        <div className="flex items-center gap-2">
                            <input
                                type="number"
                                placeholder="Min"
                                value={minPrice}
                                onChange={e => setMinPrice(e.target.value)}
                                className="w-full p-2 text-sm rounded border bg-background"
                            />
                            <span>-</span>
                            <input
                                type="number"
                                placeholder="Max"
                                value={maxPrice}
                                onChange={e => setMaxPrice(e.target.value)}
                                className="w-full p-2 text-sm rounded border bg-background"
                            />
                        </div>
                    </div>

                    {/* Other Settings */}
                    <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between border-t pt-4">
                            <h4 className="text-sm font-semibold text-muted-foreground flex items-center gap-2"><Calendar size={14} /> Min Year</h4>
                            <input
                                type="number"
                                placeholder="2010"
                                value={minYear}
                                onChange={e => setMinYear(e.target.value)}
                                className="w-20 p-2 text-sm rounded border bg-background text-right"
                            />
                        </div>
                    </div>

                    <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between border-t pt-4">
                            <h4 className="text-sm font-semibold text-muted-foreground flex items-center gap-2"><MapPin size={14} /> Location</h4>
                            <select
                                value={locationFilter}
                                onChange={e => setLocationFilter(e.target.value)}
                                className="w-[120px] p-2 text-sm rounded bg-background border"
                            >
                                {allLocations.map((loc: any) => <option key={loc}>{loc}</option>)}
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
                                        Book Now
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

export default function VehiclesPage() {
    return (
        <Suspense fallback={<div className="p-20 text-center uppercase tracking-widest font-black text-muted-foreground animate-pulse">Loading Catalog...</div>}>
            <VehiclesContent />
        </Suspense>
    );
}
