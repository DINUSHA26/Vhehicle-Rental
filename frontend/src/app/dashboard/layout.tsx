"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, CalendarDays, Wallet, ShieldCheck, Settings, LogOut } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            window.location.href = '/login';
            return;
        }

        fetch('http://localhost:5000/api/auth/me', {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setUser(data.data);
                } else {
                    window.location.href = '/login';
                }
            })
            .catch(() => console.error("Auth fetch failed"));
    }, []);

    const links = [
        { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
        { name: 'My Bookings', href: '/dashboard/bookings', icon: CalendarDays },
        { name: 'Finances & Expenses', href: '/dashboard/expenses', icon: Wallet },
        { name: 'Security Assets', href: '/dashboard/assets', icon: ShieldCheck },
        { name: 'Settings', href: '/dashboard/settings', icon: Settings },
    ];

    return (
        <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">

            {/* Dashboard Sidebar */}
            <aside className="w-full md:w-64 flex-shrink-0 animate-in slide-in-from-left-4 duration-500">
                <div className="bg-card border rounded-2xl p-6 shadow-sm sticky top-24">

                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary text-lg">
                            {user ? user.name.charAt(0).toUpperCase() : ''}
                        </div>
                        <div>
                            <h3 className="font-bold text-lg leading-tight">{user ? user.name : 'Loading...'}</h3>
                            <p className="text-xs text-muted-foreground">{user ? user.role : 'Customer Account'}</p>
                        </div>
                    </div>

                    <nav className="space-y-2">
                        {links.map((link) => {
                            const Icon = link.icon;
                            const isActive = pathname === link.href;
                            return (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive ? 'bg-primary text-primary-foreground font-semibold shadow-md' : 'text-muted-foreground hover:bg-muted hover:text-foreground font-medium'}`}
                                >
                                    <Icon size={18} /> {link.name}
                                </Link>
                            )
                        })}
                    </nav>

                    <div className="mt-12 pt-6 border-t">
                        <button onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.href = '/login'; }} className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-destructive hover:bg-destructive/10 transition-all font-medium">
                            <LogOut size={18} /> Sign Out
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Dashboard Content Area */}
            <main className="flex-1 animate-in fade-in duration-700">
                {children}
            </main>

        </div>
    );
}
