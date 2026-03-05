"use client";

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { Store, MapPin, Search, Filter, Phone, Mail, Car, CheckCircle2, Shield, Settings, Calendar, Navigation } from 'lucide-react';
import FavoriteButton from '@/components/ui/FavoriteButton';

export default function SellerStorefront({ params }: { params: Promise<{ id: string }> }) {
    const unwrappedParams = use(params);
    const [seller, setSeller] = useState<any>(null);
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const [filters, setFilters] = useState({
        search: '',
        category: [] as string[],
        transmission: ''
    });

    useEffect(() => {
        const fetchStorefront = async () => {
            try {
                // Fetch Seller Profile
                const sellerRes = await fetch(`http://localhost:5000/api/sellers/${unwrappedParams.id}`);
                const sellerData = await sellerRes.json();

                if (sellerData.success) {
                    setSeller(sellerData.data);
                }

                // Fetch their fleet (public visible matching)
                const fleetRes = await fetch(`http://localhost:5000/api/vehicles?sellerId=${unwrappedParams.id}`);
                const fleetData = await fleetRes.json();

                if (fleetData.success) {
                    setVehicles(fleetData.data);
                }
            } catch (error) {
                console.error("Failed fetching storefront:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStorefront();
    }, [unwrappedParams.id]);

    if (loading) {
        return <div className="min-h-[80vh] flex items-center justify-center font-black animate-pulse text-xl uppercase tracking-widest text-muted-foreground">Loading Storefront...</div>;
    }

    if (!seller) {
        return <div className="min-h-[80vh] flex items-center justify-center font-black text-xl uppercase tracking-widest text-destructive flex-col gap-4">
            <Store size={48} />
            Storefront Not Found
        </div>;
    }

    const themeColor = seller.storefrontTheme?.primaryColor || '#0066FF';
    const heroImage = seller.storefrontTheme?.heroImage && !seller.storefrontTheme.heroImage.includes('default') ? seller.storefrontTheme.heroImage : 'https://images.unsplash.com/photo-1617469767053-d3b523a0b982?q=80&w=2662&auto=format&fit=crop';

    const handleCategoryToggle = (cat: string) => {
        setFilters(prev => {
            if (prev.category.includes(cat)) {
                return { ...prev, category: prev.category.filter(c => c !== cat) };
            } else {
                return { ...prev, category: [...prev.category, cat] };
            }
        });
    };

    const filteredVehicles = vehicles.filter(v => {
        if (filters.search && !v.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
        if (filters.category.length > 0 && !filters.category.includes(v.category)) return false;
        if (filters.transmission && v.transmission !== filters.transmission) return false;
        return true;
    });

    return (
        <div className="flex flex-col min-h-screen bg-background pb-20">

            {/* Split Hero Section */}
            <div className="relative overflow-hidden" style={{ backgroundColor: `${themeColor}08` }}> {/* 08 is approx 5% opacity hex */}
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-0 right-0 w-[50%] h-full" style={{ backgroundColor: `${themeColor}15`, clipPath: 'polygon(10% 0, 100% 0, 100% 100%, 0% 100%)' }}></div>
                </div>

                <div className="container mx-auto px-4 lg:px-8 relative z-10 flex flex-col lg:flex-row items-center min-h-[80vh] py-16 gap-12 lg:gap-8">

                    {/* Left Content */}
                    <div className="flex-1 space-y-8 max-w-2xl px-4 xl:px-8">
                        {seller.logo && !seller.logo.includes('no-photo') && (
                            <img src={seller.logo} alt={seller.shopName} className="h-16 w-auto object-contain mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700" />
                        )}

                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-primary bg-primary/10 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100" style={{ color: themeColor, backgroundColor: `${themeColor}15` }}>
                            Premium Vehicle Fleet
                        </div>

                        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-12 duration-700 delay-200">
                            <h1 className="text-5xl lg:text-7xl font-black tracking-tighter leading-[0.9] uppercase text-foreground">
                                {seller.visionStatement ? seller.visionStatement : 'Rent Smarter,'}<br />
                                <span style={{ color: themeColor }}>{seller.shopName}.</span>
                            </h1>
                            <p className="text-muted-foreground font-medium text-lg leading-relaxed max-w-xl">
                                {seller.companyOverview || seller.missionStatement || `Welcome to ${seller.shopName}. Access Sri Lanka's most reliable and verified vehicle rental ecosystem with real-time tracking and transparent pricing.`}
                            </p>
                        </div>

                        {/* Search Card */}
                        <div className="bg-card w-full max-w-xl rounded-3xl p-3 shadow-2xl flex flex-col md:flex-row gap-3 border animate-in fade-in slide-in-from-bottom-16 duration-700 delay-300">
                            <div className="flex-1 flex items-center px-4 md:border-r border-border">
                                <Navigation className="text-muted-foreground shrink-0" size={18} />
                                <div className="ml-3 flex-1">
                                    <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Location</p>
                                    <p className="font-bold text-sm truncate">{seller.location?.address || 'Pickup City'}</p>
                                </div>
                            </div>
                            <div className="flex-1 flex items-center px-4">
                                <Calendar className="text-muted-foreground shrink-0" size={18} />
                                <div className="ml-3 flex-1">
                                    <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Date</p>
                                    <p className="font-bold text-sm">Select Dates</p>
                                </div>
                            </div>
                            <button className="h-14 px-8 rounded-2xl text-white font-black uppercase tracking-widest text-sm flex items-center justify-center hover:opacity-90 transition shadow-xl" style={{ backgroundColor: themeColor, boxShadow: `0 10px 25px -5px ${themeColor}40` }}>
                                Search
                            </button>
                        </div>

                        <div className="flex items-center gap-6 pt-4 animate-in fade-in duration-1000 delay-500">
                            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div><span className="text-xs font-bold text-muted-foreground">{vehicles.length} Vehicles Available</span></div>
                            <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-primary" style={{ color: themeColor }} /><span className="text-xs font-bold text-muted-foreground">Verified Local Seller</span></div>
                        </div>
                    </div>

                    {/* Right Hero Image */}
                    <div className="flex-1 w-full flex justify-end animate-in fade-in zoom-in-95 duration-1000">
                        <div className="w-full max-w-[600px] aspect-[4/3] rounded-[40px] overflow-hidden border-8 border-white/50 shadow-2xl relative bg-card">
                            <img src={heroImage} alt="Hero representation" className="w-full h-full object-cover" />
                            {/* Abstract badge overlay */}
                            <div className="absolute bottom-6 left-6 bg-background/80 backdrop-blur-xl px-5 py-3 rounded-2xl flex items-center gap-4 shadow-xl border border-white/20">
                                <div className="w-12 h-12 rounded-full flex items-center justify-center bg-primary/10 text-primary" style={{ color: themeColor, backgroundColor: `${themeColor}15` }}>
                                    <Shield size={24} />
                                </div>
                                <div>
                                    <p className="font-black text-sm uppercase tracking-widest text-foreground leading-tight">100% Secure</p>
                                    <p className="text-[10px] text-muted-foreground font-bold">Trusted Dealership</p>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* Main Content Area */}
            <div className="container mx-auto px-4 lg:px-8 py-20 flex flex-col lg:flex-row gap-12">

                {/* Store Specific Sidebar Filters */}
                <aside className="w-full lg:w-72 space-y-8 flex-shrink-0">
                    <div className="flex items-center justify-between">
                        <h3 className="font-black uppercase tracking-widest flex items-center gap-2 text-foreground"><Filter size={18} style={{ color: themeColor }} /> Filters</h3>
                        <button onClick={() => setFilters({ search: '', category: [], transmission: '' })} className="text-[10px] font-black uppercase text-muted-foreground hover:text-foreground">Clear All</button>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
                                <input type="text" value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} placeholder="Search specific models..." className="w-full pl-9 pr-4 py-2 bg-muted/50 border-none rounded-xl text-sm font-bold focus:outline-none focus:ring-2" style={{ ':focus': { outlineColor: themeColor } } as any} />
                            </div>
                        </div>

                        <div className="p-5 bg-card border rounded-2xl shadow-sm space-y-4">
                            <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Category</h4>
                            {['Cars', 'SUVs', 'Vans', 'Bikes', 'Lorries'].map(cat => (
                                <label key={cat} className="flex items-center justify-between cursor-pointer group">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${filters.category.includes(cat) ? 'border-transparent' : 'border-border group-hover:border-foreground/30'}`} style={{ backgroundColor: filters.category.includes(cat) ? themeColor : 'transparent' }}>
                                            {filters.category.includes(cat) && <CheckCircle2 size={12} className="text-white" />}
                                        </div>
                                        <span className={`text-sm font-bold transition-all ${filters.category.includes(cat) ? 'text-foreground' : 'text-muted-foreground'}`}>{cat}</span>
                                    </div>
                                    <span className="text-[10px] font-black text-muted-foreground/50">{vehicles.filter(v => v.category === cat).length}</span>
                                </label>
                            ))}
                        </div>

                        <div className="p-5 bg-card border rounded-2xl shadow-sm space-y-4">
                            <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Transmission</h4>
                            {['Automatic', 'Manual', 'Hybrid', 'EV'].map(trans => (
                                <label key={trans} className="flex items-center gap-3 cursor-pointer group">
                                    <div onClick={() => setFilters({ ...filters, transmission: filters.transmission === trans ? '' : trans })} className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${filters.transmission === trans ? 'border-transparent' : 'border-border group-hover:border-foreground/30'}`} style={{ backgroundColor: filters.transmission === trans ? themeColor : 'transparent' }}>
                                        {filters.transmission === trans && <div className="w-2 h-2 rounded-full bg-white" />}
                                    </div>
                                    <span className={`text-sm font-bold transition-all ${filters.transmission === trans ? 'text-foreground' : 'text-muted-foreground'}`}>{trans}</span>
                                </label>
                            ))}
                        </div>

                        {/* Seller Contact Info Box */}
                        <div className="p-6 bg-muted/30 border-2 border-dashed rounded-3xl space-y-4 text-center">
                            <div className="w-12 h-12 rounded-full mx-auto bg-card flex items-center justify-center shadow-sm text-primary" style={{ color: themeColor }}>
                                <Store size={20} />
                            </div>
                            <div>
                                <h4 className="font-black italic text-sm uppercase">{seller.shopName}</h4>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Direct Contact</p>
                            </div>
                            <div className="space-y-2 pt-2 text-sm font-bold">
                                {seller.contact?.phone && <a href={`tel:${seller.contact.phone}`} className="flex items-center justify-center gap-2 hover:underline"><Phone size={14} /> {seller.contact.phone}</a>}
                                {seller.contact?.whatsapp && <a href={`https://wa.me/${seller.contact.whatsapp.replace(/\D/g, '')}`} target="_blank" className="flex items-center justify-center gap-2 hover:underline text-green-600"><Phone size={14} /> WhatsApp Available</a>}
                                {seller.contact?.email && <a href={`mailto:${seller.contact.email}`} className="flex items-center justify-center gap-2 hover:underline text-muted-foreground"><Mail size={14} /> Email Us</a>}
                            </div>
                        </div>

                    </div>
                </aside>

                {/* Vendor Fleet Grid */}
                <main className="flex-1">
                    <div className="flex items-end justify-between mb-8 pb-4 border-b">
                        <div>
                            <h2 className="text-3xl font-black uppercase tracking-tighter">Available Vehicles</h2>
                            <p className="text-sm font-bold text-muted-foreground mt-1">Showing <span style={{ color: themeColor }}>{filteredVehicles.length}</span> results matching criteria</p>
                        </div>
                    </div>

                    {filteredVehicles.length === 0 ? (
                        <div className="py-20 text-center flex flex-col items-center border-2 border-dashed rounded-3xl bg-muted/10">
                            <Car size={48} className="text-muted-foreground mb-4 opacity-50" />
                            <h3 className="text-xl font-black uppercase tracking-widest text-foreground">No Vehicles Found</h3>
                            <p className="text-sm text-muted-foreground font-bold mt-2">Try adjusting your filters to see more results.</p>
                            <button onClick={() => setFilters({ search: '', category: [], transmission: '' })} className="mt-6 px-6 py-2 rounded-full font-black text-xs uppercase tracking-widest underline decoration-2 underline-offset-4" style={{ color: themeColor }}>Clear All Filters</button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                            {filteredVehicles.map((v) => (
                                <Link
                                    href={`/vehicles/${v._id || v.id}`}
                                    key={v._id || v.id}
                                    className="group bg-card border-none ring-1 ring-border/50 rounded-[24px] overflow-hidden hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 flex flex-col"
                                >
                                    {/* Image Block */}
                                    <div className="aspect-[4/3] bg-muted relative overflow-hidden p-3">
                                        <div className="absolute inset-0 z-0 flex items-center justify-center">
                                            {v.images?.[0] && !v.images[0].includes('default') ? (
                                                <img src={v.images[0]} alt={v.name} className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                                            ) : (
                                                <Car size={48} className="text-muted-foreground/30 group-hover:scale-110 transition duration-700" />
                                            )}
                                        </div>

                                        <div className="relative z-10 flex justify-between items-start pointer-events-none w-full">
                                            <div className="pointer-events-auto">
                                                <FavoriteButton vehicleId={v._id || v.id} className="p-2 rounded-full bg-background/50 backdrop-blur border text-foreground/80 hover:text-primary hover:bg-background/80 transition shadow-sm" />
                                            </div>

                                            <div className="flex flex-col gap-2 items-end pointer-events-auto">
                                                <div className="px-3 py-1.5 rounded-full text-[10px] uppercase font-black tracking-widest backdrop-blur-md bg-white/90 text-black shadow-sm flex items-center gap-1">
                                                    {v.status === 'Available' ? <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> : null}
                                                    {v.status}
                                                </div>
                                                {seller.featuredVehicles?.some((fv: any) => (fv._id || fv) === (v._id || v.id)) && (
                                                    <div className="px-3 py-1.5 rounded-full text-[10px] uppercase font-black tracking-widest backdrop-blur-md text-white shadow-sm flex items-center gap-1" style={{ backgroundColor: themeColor }}>
                                                        Featured
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Content Block */}
                                    <div className="p-6 flex flex-col flex-1 bg-card">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <h3 className="font-black text-xl italic tracking-tight uppercase line-clamp-1 group-hover:text-primary transition-colors" style={{ '--tw-text-opacity': 1, color: "inherit" } as any}>{v.name}</h3>
                                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{v.brand} • {v.category}</p>
                                            </div>
                                            {v.year && <div className="px-2 py-1 bg-muted rounded font-mono text-[10px] font-black">{v.year}</div>}
                                        </div>

                                        {/* Specs Row */}
                                        <div className="grid grid-cols-3 gap-2 mt-4 py-4 border-y">
                                            <div className="flex flex-col items-center justify-center gap-1 text-center">
                                                <Car size={16} className="text-muted-foreground" />
                                                <span className="text-[10px] font-black uppercase text-muted-foreground">{v.fuelType}</span>
                                            </div>
                                            <div className="flex flex-col items-center justify-center gap-1 text-center border-x">
                                                <Settings size={16} className="text-muted-foreground" />
                                                <span className="text-[10px] font-black uppercase text-muted-foreground">{v.transmission}</span>
                                            </div>
                                            <div className="flex flex-col items-center justify-center gap-1 text-center">
                                                <Navigation size={16} className="text-muted-foreground" />
                                                <span className="text-[10px] font-black uppercase text-muted-foreground">{v.mileageLimit}km</span>
                                            </div>
                                        </div>

                                        {/* Price Footer */}
                                        <div className="mt-4 flex justify-between items-end">
                                            <div>
                                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Daily Rate</p>
                                                <div className="font-black text-3xl font-mono tracking-tighter" style={{ color: themeColor }}>
                                                    Rs.{v.pricePerDay || v.price}
                                                </div>
                                            </div>
                                            <div className="h-10 px-6 rounded-xl flex items-center justify-center text-xs font-black uppercase tracking-widest text-white shadow-lg group-hover:scale-105 transition-transform" style={{ backgroundColor: themeColor }}>
                                                Book
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </main>
            </div>

            {/* Feature Trust Strip */}
            <div className="bg-muted py-12 border-t">
                <div className="container mx-auto px-4 flex flex-col md:flex-row justify-center gap-12 lg:gap-24">
                    <div className="flex items-center gap-4 text-left">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary" style={{ color: themeColor, backgroundColor: `${themeColor}15` }}><CheckCircle2 size={24} /></div>
                        <div>
                            <h4 className="font-black text-sm uppercase tracking-widest">Verified Ecosystem</h4>
                            <p className="text-xs font-bold text-muted-foreground">Rigorous 50-point inspection.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 text-left">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary" style={{ color: themeColor, backgroundColor: `${themeColor}15` }}><Settings size={24} /></div>
                        <div>
                            <h4 className="font-black text-sm uppercase tracking-widest">Smart Maintenance</h4>
                            <p className="text-xs font-bold text-muted-foreground">Real-time health tracking.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 text-left">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary" style={{ color: themeColor, backgroundColor: `${themeColor}15` }}><Shield size={24} /></div>
                        <div>
                            <h4 className="font-black text-sm uppercase tracking-widest">Deposit Protection</h4>
                            <p className="text-xs font-bold text-muted-foreground">Automated escrow system.</p>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
}
