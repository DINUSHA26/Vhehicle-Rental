"use client";

import { Store, MapPin, Search } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function SellersPage() {
    const [searchTerm, setSearchTerm] = useState('');

    const [sellers, setSellers] = useState<any[]>([]);

    useEffect(() => {
        const fetchPublicSellers = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/sellers');
                const data = await res.json();
                if (data.success) {
                    setSellers(data.data.map((s: any, i: number) => ({
                        id: s._id,
                        shopName: s.shopName,
                        location: s.location?.city || 'Unlisted',
                        vehiclesCount: 'Multiple',
                        theme: i % 2 === 0 ? '#10b981' : '#f97316'
                    })));
                }
            } catch (e) {
                console.error("Failed to fetch public sellers", e);
            }
        };
        fetchPublicSellers();
    }, []);

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="flex flex-col items-center text-center space-y-4 mb-16 animate-in slide-in-from-top-8 duration-700">
                <h1 className="text-4xl md:text-5xl font-black">Find Trusted Sellers</h1>
                <p className="text-lg text-muted-foreground max-w-2xl">Browse our network of verified rental shops and view their fleets directly.</p>

                <div className="relative w-full max-w-xl mt-8">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                    <input
                        type="text"
                        placeholder="Search by shop name or location..."
                        className="w-full pl-12 pr-4 py-4 rounded-full border-2 bg-card focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition shadow-lg"
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {sellers.map((seller) => (
                    <Link href={`/sellers/${seller.id}`} key={seller.id} className="group overflow-hidden rounded-3xl border bg-card hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 flex flex-col">
                        {/* Storefront banner mockup using custom brand color */}
                        <div className="h-32 w-full relative" style={{ backgroundColor: seller.theme }}>
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                            <Store className="absolute right-4 bottom-4 text-white/50" size={48} />
                        </div>

                        <div className="p-6 relative">
                            <div className="w-16 h-16 rounded-2xl bg-background border flex items-center justify-center absolute -top-8 shadow-md group-hover:scale-110 transition-transform">
                                <Store className="text-primary" size={24} />
                            </div>

                            <div className="mt-8">
                                <h2 className="text-2xl font-black mb-2">{seller.shopName}</h2>
                                <div className="flex items-center gap-4 text-sm font-medium text-muted-foreground">
                                    <span className="flex items-center gap-1"><MapPin size={14} /> {seller.location}</span>
                                    <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full">{seller.vehiclesCount} Vehicles</span>
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
