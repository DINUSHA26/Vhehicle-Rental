"use client";

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Calendar, UserCircle, Car, Settings, Fuel, MapPin, Gauge, ShieldCheck, CheckCircle2, Clock, AlertCircle, Store } from 'lucide-react';
import { DayPicker, DateRange } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { eachDayOfInterval, startOfDay } from 'date-fns';

export default function VehicleDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const unwrappedParams = use(params);
    const router = useRouter();

    const [vehicle, setVehicle] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
    const [disabledDates, setDisabledDates] = useState<any[]>([{ before: startOfDay(new Date()) }]);

    // For gallery
    const [mainImage, setMainImage] = useState<string | null>(null);

    const handleBookingDirect = () => {
        if (!dateRange?.from || !dateRange?.to) {
            alert("Please select both Pickup and Return dates from the interactive calendar to check availability.");
            return;
        }

        // Prevent spanning across already-booked days
        const selectedDays = eachDayOfInterval({ start: dateRange.from, end: dateRange.to });
        const hasOverlap = selectedDays.some(day =>
            disabledDates.some(disabled =>
                disabled instanceof Date && startOfDay(disabled).getTime() === startOfDay(day).getTime()
            )
        );

        if (hasOverlap) {
            alert("Your selected date range spans across dates that are already reserved. Please select a clear timeframe.");
            return;
        }

        const startStr = dateRange.from.toISOString();
        const endStr = dateRange.to.toISOString();
        router.push(`/vehicles/${unwrappedParams.id}/book?start=${startStr}&end=${endStr}`);
    };

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const res = await fetch(`http://localhost:5000/api/vehicles/${unwrappedParams.id}`);
                const data = await res.json();
                if (data.success) {
                    setVehicle(data.data);

                    if (data.data.images && data.data.images.length > 0) {
                        setMainImage(data.data.images[0]);
                    }

                    if (data.data.activeBookings) {
                        let blocked: Date[] = [];
                        data.data.activeBookings.forEach((bkg: any) => {
                            const start = new Date(bkg.startDate);
                            const end = new Date(bkg.endDate);
                            const intervalDays = eachDayOfInterval({ start, end });
                            blocked = [...blocked, ...intervalDays];
                        });
                        setDisabledDates([{ before: startOfDay(new Date()) }, ...blocked]);
                    }
                }
            } catch (e) {
                console.error("Failed to fetch vehicle", e);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [unwrappedParams.id]);

    if (loading) return <div className="p-20 text-center uppercase tracking-widest font-black text-muted-foreground animate-pulse">Loading Vehicle Data...</div>;
    if (!vehicle) return <div className="p-20 text-center uppercase tracking-widest font-black text-destructive">Vehicle mapping not found</div>;

    const sellerTheme = vehicle.sellerId?.storefrontTheme?.primaryColor || '#0066FF';

    return (
        <div className="container mx-auto px-4 py-12 flex flex-col lg:flex-row gap-12">

            {/* Left: Images & Main Detail Pane */}
            <div className="flex-1 w-full lg:w-auto space-y-10 animate-in slide-in-from-left-8 duration-700">

                {/* Image Gallery */}
                <div className="space-y-4">
                    {/* Main Image Viewport */}
                    <div className="w-full bg-card border rounded-[32px] h-[400px] md:h-[500px] flex items-center justify-center p-8 relative overflow-hidden shadow-sm">
                        {mainImage ? (
                            <img src={mainImage} alt={vehicle.name || vehicle.brand} className="absolute inset-0 w-full h-full object-cover" />
                        ) : (
                            <Car size={160} className="text-muted-foreground/10 absolute rotate-12" />
                        )}

                        <div className="absolute top-6 left-6 bg-background/90 backdrop-blur text-foreground px-5 py-2 rounded-full text-xs font-black shadow-lg uppercase tracking-widest flex items-center gap-2">
                            {vehicle.status === 'Available' ? <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> : <div className="w-2 h-2 rounded-full bg-amber-500" />}
                            {vehicle.status}
                        </div>
                    </div>

                    {/* Thumbnail Gallery */}
                    {vehicle.images && vehicle.images.length > 1 && (
                        <div className="grid grid-cols-4 md:grid-cols-5 gap-4">
                            {vehicle.images.slice(0, 5).map((img: string, idx: number) => (
                                <button
                                    key={idx}
                                    onClick={() => setMainImage(img)}
                                    className={`aspect-[4/3] rounded-2xl overflow-hidden border-2 transition-all ${mainImage === img ? 'border-primary ring-4 ring-primary/20' : 'border-transparent hover:border-foreground/30'}`}
                                >
                                    <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Technical Title */}
                <div className="pb-4 border-b space-y-2">
                    <h1 className="text-4xl md:text-5xl font-black italic tracking-tighter uppercase">{vehicle.name || `${vehicle.brand} ${vehicle.model}`}</h1>
                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">{vehicle.category} • Manufacturing Year {vehicle.year}</p>
                </div>

                {/* Technical Specs Array */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-card border rounded-2xl p-5 flex items-center gap-4 shadow-sm group hover:border-primary/30 transition-colors cursor-default">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0 group-hover:scale-110 transition-transform"><Gauge size={24} /></div>
                        <div>
                            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Mileage</p>
                            <p className="font-bold text-sm leading-tight">{vehicle.currentMileage ? `${vehicle.currentMileage} km` : 'N/A'}</p>
                        </div>
                    </div>
                    <div className="bg-card border rounded-2xl p-5 flex items-center gap-4 shadow-sm group hover:border-primary/30 transition-colors cursor-default">
                        <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0 group-hover:scale-110 transition-transform"><Settings size={24} /></div>
                        <div>
                            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Transmission</p>
                            <p className="font-bold text-sm leading-tight">{vehicle.transmission}</p>
                        </div>
                    </div>
                    <div className="bg-card border rounded-2xl p-5 flex items-center gap-4 shadow-sm group hover:border-primary/30 transition-colors cursor-default">
                        <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500 shrink-0 group-hover:scale-110 transition-transform"><Fuel size={24} /></div>
                        <div>
                            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Fuel Type</p>
                            <p className="font-bold text-sm leading-tight">{vehicle.fuelType}</p>
                        </div>
                    </div>
                    <div className="bg-card border rounded-2xl p-5 flex items-center gap-4 shadow-sm group hover:border-primary/30 transition-colors cursor-default">
                        <div className="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-500 shrink-0 group-hover:scale-110 transition-transform"><UserCircle size={24} /></div>
                        <div>
                            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Capacity</p>
                            <p className="font-bold text-sm leading-tight">{vehicle.capacity || 5} Adults</p>
                        </div>
                    </div>
                </div>

                {/* Booking Requirements Panel */}
                <div className="pt-6">
                    <h2 className="text-2xl font-black mb-6 flex items-center gap-3 tracking-tight"><ShieldCheck className="text-primary" size={28} /> Booking Requirements</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-card border rounded-2xl p-6 shadow-sm flex gap-4 items-start hover:shadow-md transition-shadow">
                            <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 shrink-0"><CheckCircle2 size={24} /></div>
                            <div>
                                <h3 className="font-black text-sm uppercase tracking-wide mb-1.5">Driving License</h3>
                                <p className="text-xs text-muted-foreground font-bold leading-relaxed">Your verified Sri Lankan Driving License or abstract is required for pickup.</p>
                            </div>
                        </div>

                        <div className="bg-card border rounded-2xl p-6 shadow-sm flex gap-4 items-start hover:shadow-md transition-shadow">
                            <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0"><Clock size={24} /></div>
                            <div>
                                <h3 className="font-black text-sm uppercase tracking-wide mb-1.5">4-Hour Buffer</h3>
                                <p className="text-xs text-muted-foreground font-bold leading-relaxed">Maintenance window required before your start time.</p>
                            </div>
                        </div>

                        <div className="bg-card border rounded-2xl p-6 shadow-sm flex gap-4 items-start hover:shadow-md transition-shadow">
                            <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 shrink-0"><Fuel size={24} /></div>
                            <div>
                                <h3 className="font-black text-sm uppercase tracking-wide mb-1.5">Fuel Policy</h3>
                                <p className="text-xs text-muted-foreground font-bold leading-relaxed">Full-to-Full. Return with the exact same level as collected.</p>
                            </div>
                        </div>

                        <div className="bg-card border rounded-2xl p-6 shadow-sm flex gap-4 items-start hover:shadow-md transition-shadow">
                            <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0"><AlertCircle size={24} /></div>
                            <div>
                                <h3 className="font-black text-sm uppercase tracking-wide mb-1.5">Deposit Required</h3>
                                <p className="text-xs text-muted-foreground font-bold leading-relaxed">Security deposit of LKR {vehicle.bookingDeposit || (vehicle.pricePerDay * 3) || 25000} will be held during rental.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Seller Micro Profile / Redirection */}
                <div className="pt-6">
                    <div className="bg-card border-none ring-1 ring-border/50 rounded-3xl p-6 shadow-sm overflow-hidden relative group">
                        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/5 to-transparent pointer-events-none" />

                        <h3 className="font-black text-xs uppercase tracking-widest mb-4 text-muted-foreground flex items-center gap-2">Listed & Managed By</h3>

                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-16 h-16 rounded-full border bg-muted flex items-center justify-center shadow-inner bg-background shrink-0 overflow-hidden">
                                {vehicle.sellerId?.logo && !vehicle.sellerId.logo.includes('no-photo') ? (
                                    <img src={vehicle.sellerId.logo} className="w-full h-full object-contain p-2" />
                                ) : (
                                    <Store size={24} className="text-muted-foreground" />
                                )}
                            </div>
                            <div>
                                <h4 className="font-black text-xl italic tracking-tight">{vehicle.sellerId?.shopName || 'Unknown Dealership'}</h4>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1 mt-0.5"><MapPin size={10} /> {vehicle.sellerId?.location?.city || 'Verified Location'}</p>
                                <div className="flex gap-1 mt-1.5">
                                    {[1, 2, 3, 4].map(s => <div key={s} className="w-3 h-3 rounded-sm bg-yellow-400 mask mask-star-2" style={{ clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)' }} />)}
                                    <div className="w-3 h-3 rounded-sm bg-yellow-400/30 mask mask-star-2" style={{ clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)' }} />
                                </div>
                            </div>
                        </div>

                        <Link href={`/sellers/${vehicle.sellerId?._id}`} className="block max-w-sm w-full py-4 text-center rounded-xl font-black text-xs uppercase tracking-widest shadow-md transition-all hover:scale-[1.02]" style={{ backgroundColor: `${sellerTheme}15`, color: sellerTheme }}>
                            Visit Seller Storefront
                        </Link>
                    </div>
                </div>

            </div>

            {/* Right: Booking Module & Seller Info */}
            <aside className="w-full lg:w-[420px] space-y-8 animate-in slide-in-from-right-8 duration-700">

                {/* Booking Engine Box */}
                <div className="bg-card border-none ring-1 ring-border/50 rounded-3xl p-8 shadow-2xl sticky top-24 relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-2" style={{ backgroundColor: sellerTheme }} />

                    <div className="flex items-end gap-2 mb-6 border-b pb-6 mt-2">
                        <span className="text-5xl font-black italic tracking-tighter" style={{ color: sellerTheme }}>Rs. {vehicle.pricePerDay ? vehicle.pricePerDay.toLocaleString() : (vehicle.price || 0).toLocaleString()}</span>
                        <span className="text-muted-foreground font-black uppercase tracking-widest text-xs mb-2">/ Day</span>
                    </div>

                    <div className="space-y-4 mb-6">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-xs uppercase font-black tracking-widest text-muted-foreground">Extra Km Penalty</span>
                            <span className="font-black text-destructive">Rs. {vehicle.extraKmPrice}/km</span>
                        </div>
                        <div className="flex justify-between items-center text-sm border-t pt-4">
                            <span className="text-xs uppercase font-black tracking-widest text-muted-foreground">Mileage Limit</span>
                            <span className="font-black border border-border px-3 py-1 rounded bg-muted/50">{vehicle.mileageLimit || 100} km / day</span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="font-bold text-xs uppercase tracking-widest block text-center mb-2">Select Availability Window</label>
                        <div className="bg-background rounded-2xl border p-4 flex justify-center shadow-inner overflow-hidden">
                            <style>{`
                                .rdp { --rdp-cell-size: 40px; --rdp-accent-color: ${sellerTheme}; --rdp-background-color: ${sellerTheme}20; margin: 0; }
                                .rdp-day_selected, .rdp-day_selected:focus-visible, .rdp-day_selected:hover { background-color: var(--rdp-accent-color); color: white; font-weight: 900; }
                            `}</style>
                            <DayPicker
                                mode="range"
                                selected={dateRange}
                                onSelect={setDateRange}
                                disabled={disabledDates}
                                className="font-bold text-sm"
                            />
                        </div>
                    </div>

                    <button onClick={handleBookingDirect} className="w-full text-white text-lg font-black h-16 rounded-2xl mt-8 shadow-xl hover:scale-[1.02] active:scale-95 transition-all text-center uppercase tracking-widest flex items-center justify-center gap-3" style={{ backgroundColor: sellerTheme, boxShadow: `0 10px 25px -5px ${sellerTheme}40` }}>
                        Continue to Book
                    </button>

                    <p className="text-[10px] text-center font-bold uppercase tracking-widest text-muted-foreground mt-6 flex items-center justify-center gap-1">
                        <ShieldCheck size={12} /> Secure local escrow process.
                    </p>
                </div>

            </aside>

        </div>
    );
}
