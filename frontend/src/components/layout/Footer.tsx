import Link from 'next/link';
import { Facebook, Twitter, Instagram, Mail, Phone } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="bg-card border-t pt-16 pb-8">
            <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                <div>
                    <h2 className="text-2xl font-black text-primary mb-4 tracking-tighter">LankaRent</h2>
                    <p className="text-muted-foreground text-sm">
                        Sri Lanka's premier centralized vehicle rental platform. Book effortlessly and drive everywhere with peace of mind.
                    </p>
                    <div className="flex gap-4 mt-6">
                        <Link href="#" className="text-muted-foreground hover:text-primary transition"><Facebook size={20} /></Link>
                        <Link href="#" className="text-muted-foreground hover:text-primary transition"><Twitter size={20} /></Link>
                        <Link href="#" className="text-muted-foreground hover:text-primary transition"><Instagram size={20} /></Link>
                    </div>
                </div>

                <div>
                    <h3 className="font-bold mb-4">Quick Links</h3>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                        <li><Link href="/vehicles" className="hover:text-primary transition">Find a Vehicle</Link></li>
                        <li><Link href="/sellers" className="hover:text-primary transition">Find a Seller</Link></li>
                        <li><Link href="/login" className="hover:text-primary transition">Sign In</Link></li>
                        <li><Link href="/dashboard" className="hover:text-primary transition">Customer Dashboard</Link></li>
                    </ul>
                </div>

                <div>
                    <h3 className="font-bold mb-4">Legal Info</h3>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                        <li><Link href="/privacy" className="hover:text-primary transition">Privacy Policy</Link></li>
                        <li><Link href="/terms" className="hover:text-primary transition">Terms & Conditions</Link></li>
                        <li><Link href="/cancellation" className="hover:text-primary transition">Cancellation Policy</Link></li>
                    </ul>
                </div>

                <div>
                    <h3 className="font-bold mb-4">Contact</h3>
                    <ul className="space-y-3 text-sm text-muted-foreground">
                        <li className="flex items-center gap-2"><Phone size={16} /> +94 77 123 4567</li>
                        <li className="flex items-center gap-2"><Mail size={16} /> support@lankarent.lk</li>
                    </ul>
                </div>
            </div>

            <div className="border-t pt-8 mt-8 text-center text-sm text-muted-foreground">
                © {new Date().getFullYear()} LankaRent. All rights reserved.
            </div>
        </footer>
    );
}
