"use client";

import Link from 'next/link';
import { User, Heart, Car, Store, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Navbar() {
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                setUser(JSON.parse(userStr));
            } catch (e) {
                console.error("Failed to parse user", e);
            }
        }
    }, []);

    const isSeller = user?.role === 'SellerOwner' || user?.role === 'SellerStaff';
    const isSuperAdmin = user?.role === 'SuperAdmin';

    return (
        <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                {/* Logo Left */}
                <Link href="/" className="flex items-center gap-2">
                    <span className="text-2xl font-black text-primary tracking-tighter">LankaRent</span>
                </Link>

                {/* Navigation Links Right */}
                <div className="hidden md:flex items-center gap-8 font-medium">
                    <Link href="/vehicles" className="text-sm hover:text-primary transition flex items-center gap-2">
                        <Car size={16} /> Find Vehicle
                    </Link>
                    <Link href="/sellers" className="text-sm hover:text-primary transition flex items-center gap-2">
                        <Store size={16} /> Find Seller
                    </Link>
                    <Link href="/favorites" className="text-sm hover:text-primary transition flex items-center gap-2">
                        <Heart size={16} /> Favorites
                    </Link>

                    {isSeller && (
                        <Link href="/seller/dashboard" className="text-sm font-bold text-primary hover:text-primary/80 transition flex items-center gap-2 bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20">
                            <ShieldCheck size={16} /> Admin Panel
                        </Link>
                    )}
                    {isSuperAdmin && (
                        <Link href="/admin/dashboard" className="text-sm font-bold text-primary hover:text-primary/80 transition flex items-center gap-2 bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20">
                            <ShieldCheck size={16} /> Super Admin Panel
                        </Link>
                    )}
                    {user ? (
                        <Link href="/dashboard" className="flex items-center gap-2 p-1.5 pr-4 border rounded-full hover:bg-muted transition text-primary shadow-sm bg-primary/5">
                            <div className="p-1.5 rounded-full bg-background border flex items-center justify-center">
                                <User size={14} />
                            </div>
                            <span className="text-sm font-bold truncate max-w-[120px]">{user.name || 'User'}</span>
                        </Link>
                    ) : (
                        <Link href="/login" className="px-4 py-2 border rounded-lg hover:bg-muted transition text-sm font-bold text-primary">
                            Sign In
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
