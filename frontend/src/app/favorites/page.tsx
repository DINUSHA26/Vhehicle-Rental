"use client";

import { useState, useEffect } from 'react';
import { Heart, Car, MapPin, Clock } from 'lucide-react';
import Link from 'next/link';
import FavoriteButton from '@/components/ui/FavoriteButton';

export default function FavoritesPage() {
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // To force re-render when favorites change via FavoriteButton inside this view
    const [renderTick, setRenderTick] = useState(0);

    useEffect(() => {
        // Fetch all vehicles
        const fetchVehicles = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/vehicles');
                const data = await res.json();
                if (data.success) {
                    setVehicles(data.data);
                }
            } catch (e) {
                console.error("Failed to fetch vehicles", e);
            } finally {
                setLoading(false);
            }
        };

        const currentFavorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        if (currentFavorites.length > 0) {
            fetchVehicles();
        } else {
            setLoading(false);
        }

        // Listen for storage changes if they happen across tabs
        const listenStorage = () => setRenderTick(t => t + 1);
        window.addEventListener('storage', listenStorage);
        return () => window.removeEventListener('storage', listenStorage);
    }, []);

    // Filter local fetched vehicles by the localStorage IDs dynamically
    const currentFavorites = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('favorites') || '[]') : [];
    const favoriteVehicles = vehicles.filter((v: any) => currentFavorites.includes(v._id || v.id));

    const getBadgeStyle = (status: string) => {
        switch (status) {
            case 'Available': return 'bg-green-500/20 text-green-500 border-green-500/50';
            case 'Booked': return 'bg-blue-500/20 text-blue-500 border-blue-500/50';
            case 'Processing': return 'bg-amber-500/20 text-amber-500 border-amber-500/50';
            case 'Maintenance': return 'bg-red-500/20 text-red-500 border-red-500/50';
            default: return 'bg-gray-500/20 text-gray-500 border-gray-500/50';
        }
    };

    if (loading) {
        return <div className="min-h-[80vh] flex flex-col items-center justify-center text-center uppercase tracking-widest font-black text-muted-foreground animate-pulse"><Heart size={48} className="mb-4 text-primary/30" /> Loading Favorites...</div>;
    }

    return (
        <div className="container mx-auto px-4 py-12 space-y-8 animate-in fade-in duration-700 min-h-screen">
            <div className="flex flex-col gap-2 border-b pb-8">
                <h1 className="text-4xl font-black italic tracking-tighter flex items-center gap-4"><Heart className="text-primary fill-primary" size={36} /> YOUR SAVED FLEET</h1>
                <p className="text-muted-foreground font-medium">Quickly access and book vehicles you've saved for later.</p>
            </div>

            {favoriteVehicles.length === 0 ? (
                <div className="py-20 flex flex-col items-center justify-center border-2 border-dashed rounded-[32px] bg-muted/20">
                    <Heart size={64} className="text-muted-foreground/30 mb-4" />
                    <h3 className="text-2xl font-black tracking-tight uppercase">No Favorites Yet</h3>
                    <p className="text-muted-foreground font-bold text-sm mt-2">Explore the fleet and tap the heart icon to save vehicles here.</p>
                    <Link href="/vehicles" className="mt-8 px-8 py-3 bg-primary text-primary-foreground font-black text-sm uppercase tracking-widest rounded-xl hover:scale-105 transition shadow-lg shadow-primary/20">
                        Browse Vehicles
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {favoriteVehicles.map((vehicle: any) => (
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

                                <div onClick={() => setTimeout(() => setRenderTick(t => t + 1), 50)}>
                                    <FavoriteButton vehicleId={vehicle._id || vehicle.id} />
                                </div>
                            </div>

                            <div className="p-5 flex flex-col flex-1">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-lg leading-tight">{vehicle.name || vehicle.make} {vehicle.model} {vehicle.year}</h3>
                                    <p className="font-black text-primary text-lg ml-2">Rs. {vehicle.pricePerDay || vehicle.price}<span className="text-xs text-muted-foreground font-normal">/d</span></p>
                                </div>

                                <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground mb-6">
                                    <span className="flex items-center gap-1"><MapPin size={12} /> {vehicle.features?.[0] || 'A/C'}</span>
                                    <span className="flex items-center gap-1"><Clock size={12} /> {vehicle.category}</span>
                                </div>

                                <div className="mt-auto">
                                    <Link href={`/vehicles/${vehicle._id || vehicle.id}`} className="w-full py-2.5 rounded-lg border border-primary text-primary font-bold hover:bg-primary hover:text-primary-foreground transition-all duration-300 flex justify-center items-center">
                                        View Details
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
