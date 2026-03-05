"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    BarChart3,
    Car,
    CalendarCheck2,
    Wrench,
    Users,
    FileText,
    BellRing,
    Palette,
    ShieldAlert,
    LogOut,
    ChevronRight,
    Lock
} from 'lucide-react';
import { useState, useEffect } from 'react';

export default function SellerLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [userContext, setUserContext] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUserData = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                window.location.href = '/login';
                return;
            }
            try {
                const res = await fetch('http://localhost:5000/api/auth/me', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await res.json();
                if (data.success) {
                    setUserContext(data.data);
                } else {
                    window.location.href = '/login';
                }
            } catch (e) {
                console.error("Auth fetch failed");
            } finally {
                setLoading(false);
            }
        };
        fetchUserData();
    }, []);

    const menuItems = [
        { name: 'Overview', href: '/seller/dashboard', icon: BarChart3 },
        { name: 'Vehicles', href: '/seller/vehicles', icon: Car },
        { name: 'Bookings', href: '/seller/bookings', icon: CalendarCheck2 },
        { name: 'Maintenance', href: '/seller/maintenance', icon: Wrench },
        { name: 'Customers', href: '/seller/customers', icon: Users },
        { name: 'Reports', href: '/seller/reports', icon: FileText },
        { name: 'Alerts', href: '/seller/alerts', icon: BellRing },
        { name: 'Customization', href: '/seller/customization', icon: Palette },
        { name: 'Staff Roles', href: '/seller/roles', icon: ShieldAlert },
    ];

    return (
        <div className="flex min-h-screen bg-muted/30">
            {/* Admin Sidebar */}
            <aside className="w-72 bg-card border-r flex flex-col sticky top-0 h-screen overflow-y-auto z-40">
                <div className="p-8 border-b">
                    <Link href="/" className="flex items-center gap-2">
                        <span className="text-2xl font-black text-primary tracking-tighter italic">LANKA RENT</span>
                    </Link>
                    <div className="mt-4 p-3 bg-primary/5 rounded-xl border border-primary/10">
                        <p className="text-xs font-bold text-muted-foreground uppercase opacity-70">Seller Shop</p>
                        <p className="text-sm font-black text-foreground truncate">{userContext?.sellerId?.shopName || 'Loading...'}</p>
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-1">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`flex items-center justify-between group px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                                    ? 'bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/20'
                                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <Icon size={18} />
                                    <span className="text-sm">{item.name}</span>
                                </div>
                                {isActive && <ChevronRight size={14} className="opacity-50" />}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-6 border-t mt-auto">
                    <button
                        onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.href = '/login'; }}
                        className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-destructive hover:bg-destructive/10 transition-all font-bold text-sm"
                    >
                        <LogOut size={18} /> Logout Session
                    </button>
                </div>
            </aside>

            {/* Main Admin Content */}
            <div className="flex-1 flex flex-col">
                {/* Top Header Bar */}
                <header className="h-20 bg-card border-b flex items-center justify-between px-8 sticky top-0 z-30">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-8 bg-primary rounded-full"></div>
                        <h2 className="text-xl font-black uppercase tracking-tight">Admin Control Panel</h2>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="flex flex-col items-end">
                            <span className="text-sm font-bold">{userContext?.name || 'Loading...'}</span>
                            <span className="text-xs text-muted-foreground bg-accent px-2 py-0.5 rounded">Owner</span>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center font-bold text-primary uppercase">
                            {userContext ? userContext.name.substring(0, 2) : '..'}
                        </div>
                    </div>
                </header>

                <main className="p-8 flex-1">
                    {loading ? (
                        <div className="flex h-full items-center justify-center font-black animate-pulse uppercase tracking-widest text-muted-foreground">Authenticating Workspace...</div>
                    ) : userContext?.sellerId?.isApproved ? (
                        children
                    ) : (
                        <div className="flex flex-col items-center justify-center p-16 text-center h-[70vh] animate-in zoom-in-95 duration-700">
                            <div className="w-24 h-24 bg-amber-500/10 rounded-full flex items-center justify-center text-amber-500 mb-6">
                                <Lock size={48} />
                            </div>
                            <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-4">Workspace Locked</h2>
                            <p className="max-w-md text-muted-foreground font-bold">Your enterprise tenant registration is currently under review. Features will remain locked until the Super Admin formally approves your request.</p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
