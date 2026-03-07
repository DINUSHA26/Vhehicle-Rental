"use client";

import { useEffect, useState, use, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Car, Upload, CheckCircle2, ShieldCheck, FileText, AlertTriangle, Calendar, CreditCard } from 'lucide-react';
import Link from 'next/link';

function BookingForm({ vehicleId }: { vehicleId: string }) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const startDateQuery = searchParams.get('start');
    const endDateQuery = searchParams.get('end');

    const [vehicle, setVehicle] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    const [idDoc, setIdDoc] = useState<File | null>(null);
    const [slipImg, setSlipImg] = useState<File | null>(null);
    const [termsAccepted, setTermsAccepted] = useState(false);

    // Pricing calculation
    const [days, setDays] = useState(0);
    const [totalPayable, setTotalPayable] = useState(0);

    useEffect(() => {
        if (startDateQuery && endDateQuery) {
            const start = new Date(startDateQuery);
            const end = new Date(endDateQuery);
            const diffTime = Math.abs(end.getTime() - start.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1; // if same day, count as 1
            setDays(diffDays);
        }
    }, [startDateQuery, endDateQuery]);

    useEffect(() => {
        const fetchVehicle = async () => {
            try {
                const res = await fetch(`http://localhost:5000/api/vehicles/${vehicleId}`);
                const data = await res.json();
                if (data.success) {
                    setVehicle(data.data);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchVehicle();
    }, [vehicleId]);

    // Recalculate price once vehicle data and days sync
    useEffect(() => {
        if (vehicle && days > 0) {
            // Use specific booking charge per vehicle if provided, otherwise fallback to daily estimate
            const charge = vehicle.bookingCharge ? Number(vehicle.bookingCharge) : (vehicle.pricePerDay * days);
            setTotalPayable(charge);
        }
    }, [vehicle, days]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!termsAccepted) {
            alert("Please accept the terms and conditions.");
            return;
        }
        if (!idDoc || !slipImg) {
            alert("Please upload both ID verification and the Bank transfer slip.");
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            alert("You must be logged in to book.");
            router.push('/login');
            return;
        }

        setSubmitting(true);

        const formData = new FormData();
        formData.append('startDate', startDateQuery || '');
        formData.append('endDate', endDateQuery || '');
        formData.append('bookingCharge', totalPayable.toString());
        formData.append('idDocument', idDoc);
        formData.append('slipImage', slipImg);
        formData.append('termsAccepted', String(termsAccepted));

        try {
            const res = await fetch(`http://localhost:5000/api/vehicles/${vehicleId}/bookings`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            const data = await res.json();
            if (data.success) {
                setSuccess(true);
                setTimeout(() => {
                    router.push('/dashboard/bookings');
                }, 3000);
            } else {
                alert(data.error || "Booking failed.");
                setSubmitting(false);
            }
        } catch (err) {
            console.error(err);
            alert("Network error.");
            setSubmitting(false);
        }
    };

    if (loading) return <div className="p-20 text-center uppercase tracking-widest font-black text-muted-foreground animate-pulse">Checking Availability...</div>;
    if (!vehicle) return <div className="p-20 text-center uppercase tracking-widest font-black text-destructive">Vehicle mapping not found.</div>;

    if (success) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4 animate-in zoom-in-95 duration-500 max-w-2xl mx-auto px-4">
                <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center text-green-500 mb-4">
                    <CheckCircle2 size={48} />
                </div>
                <h1 className="text-4xl font-black italic tracking-tighter">BOOKING PENDING</h1>
                <p className="text-muted-foreground font-bold">Your booking requirement request has been sent to the seller. You can wait for confirmation or download the verified transaction copy from your Booking History once approved.</p>
                <div className="bg-card p-6 border rounded-2xl w-full mt-8 shadow-sm text-left">
                    <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Transaction Sync ID</p>
                    <p className="font-mono text-xl font-black">LKT-{Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
                </div>
                <p className="text-sm text-primary animate-pulse font-black uppercase tracking-widest mt-4">Routing to History...</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="container mx-auto px-4 py-12 flex flex-col lg:flex-row gap-12 max-w-6xl">

            {/* Verification Documents & Conditions Column */}
            <div className="flex-1 space-y-8 animate-in slide-in-from-left-8 duration-700">

                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter mb-2 text-primary">SECURE YOUR BOOKING</h1>
                    <p className="font-bold text-muted-foreground">Finalize the reservation for {vehicle.brand} {vehicle.model} ({vehicle.year}).</p>
                </div>

                <div className="bg-destructive/5 border-2 border-destructive/20 rounded-3xl p-6 shadow-sm">
                    <h2 className="text-lg font-black uppercase tracking-widest text-destructive flex items-center gap-2 mb-2">
                        <AlertTriangle size={20} /> Mandatory Requirement
                    </h2>
                    <p className="font-bold text-sm text-destructive/80">
                        A fully refundable Security Deposit of <strong className="text-destructive font-black">Rs. {vehicle.bookingDeposit?.toLocaleString() || '15,000'}</strong> must be paid at the pickup location upon vehicle handover.
                    </p>
                </div>

                <div className="bg-card border-2 rounded-3xl p-8 shadow-sm space-y-6">
                    <h3 className="text-xl font-black italic uppercase flex items-center gap-2 mb-6"><ShieldCheck className="text-primary" /> Identity Verification</h3>

                    <div className="space-y-3">
                        <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Upload NIC / Passport / Driving License</label>
                        <div
                            className="aspect-[3/1] rounded-2xl border-2 border-dashed border-muted-foreground/30 flex flex-col items-center justify-center text-muted-foreground hover:bg-muted/50 cursor-pointer transition-colors relative"
                            onClick={() => document.getElementById('idUpload')?.click()}
                        >
                            {idDoc ? (
                                <p className="font-black text-primary p-4 text-center">{idDoc.name}</p>
                            ) : (
                                <>
                                    <Upload size={24} className="mb-2" />
                                    <span className="text-xs font-bold uppercase tracking-widest">Select Image File</span>
                                </>
                            )}
                            <input type="file" id="idUpload" className="hidden" accept="image/*" onChange={(e) => { if (e.target.files) setIdDoc(e.target.files[0]) }} />
                        </div>
                    </div>
                </div>

                <div className="bg-card border-2 rounded-3xl p-8 shadow-sm space-y-6">
                    <h3 className="text-xl font-black italic uppercase flex items-center gap-2"><FileText className="text-primary" /> Rental Agreement</h3>
                    <div className="bg-muted/30 border rounded-xl p-4 h-32 overflow-y-auto text-xs font-medium text-muted-foreground space-y-2">
                        <p>1. The hirer accepts total responsibility for the vehicle during the rental period.</p>
                        <p>2. Mileage limits are strictly bounded to {vehicle.mileageLimit}km per day. Extra mileage will incur Rs. {vehicle.extraKmPrice}/km fine.</p>
                        <p>3. Fuel policy requires full-to-full return basis.</p>
                        <p>4. Late drop-offs incur automatic penalty calculations on final price generation.</p>
                    </div>

                    <div className="flex items-start gap-4 p-4 border rounded-xl bg-background">
                        <input
                            type="checkbox"
                            id="terms"
                            className="mt-1 w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                            checked={termsAccepted}
                            onChange={(e) => setTermsAccepted(e.target.checked)}
                        />
                        <label htmlFor="terms" className="text-sm font-bold leading-tight select-none">
                            I verify that my submitted documentation is legally binding and I agree to the LankaRent standard rental terms and conditions above.
                        </label>
                    </div>
                </div>

            </div>


            {/* Financial Summary & Payment Column */}
            <aside className="w-full lg:w-[450px] space-y-8 animate-in slide-in-from-right-8 duration-700">

                <div className="bg-card border-2 border-primary/20 rounded-3xl p-8 shadow-xl sticky top-24">
                    <h3 className="text-xl font-black uppercase tracking-tight mb-6 flex items-center gap-2"><Calendar className="text-primary" size={20} /> Booking Summary</h3>

                    <div className="bg-muted/20 border rounded-2xl p-4 mb-6 text-center space-y-1">
                        <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Rental Period</p>
                        <p className="font-bold">{new Date(startDateQuery || '').toLocaleDateString()} — {new Date(endDateQuery || '').toLocaleDateString()}</p>
                        <p className="text-xs font-black uppercase tracking-widest text-primary pt-2">{days} Days Allocated</p>
                    </div>

                    <div className="space-y-4 mb-8">
                        <div className="flex justify-between items-center text-sm font-bold">
                            <span className="text-muted-foreground">Booking Advance Payment</span>
                            <span>Rs. {totalPayable.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm font-bold pb-4 border-b">
                            <span className="text-muted-foreground">Processing Fee</span>
                            <span>Included</span>
                        </div>
                        <div className="flex justify-between items-end text-lg">
                            <span className="font-black uppercase tracking-widest text-primary">Total Payable</span>
                            <span className="font-black text-2xl">Rs. {totalPayable.toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="space-y-3 mb-8">
                        <label className="text-sm font-black uppercase tracking-widest border-t pt-6 block flex items-center justify-between">
                            Transfer Proof
                            <span className="text-[10px] text-primary bg-primary/10 px-2 py-1 rounded-md">Required</span>
                        </label>
                        <p className="text-xs font-bold text-muted-foreground">Please upload your bank transfer slip confirming the Total Payable charge mapped above.</p>
                        <div
                            className="h-20 w-full rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 flex items-center justify-center text-primary hover:bg-primary/10 cursor-pointer transition-colors relative"
                            onClick={() => document.getElementById('slipUpload')?.click()}
                        >
                            {slipImg ? (
                                <p className="font-black px-4 truncate text-sm uppercase tracking-widest">{slipImg.name}</p>
                            ) : (
                                <p className="font-black text-sm uppercase tracking-widest flex items-center gap-2"><CreditCard size={18} /> Upload Bank Slip</p>
                            )}
                            <input type="file" id="slipUpload" className="hidden" accept="image/*" onChange={(e) => { if (e.target.files) setSlipImg(e.target.files[0]) }} />
                        </div>
                    </div>

                    <button type="submit" disabled={submitting} className={`w-full bg-primary hover:bg-primary/90 text-primary-foreground text-lg font-black uppercase tracking-widest h-16 rounded-xl shadow-xl transition-all flex items-center justify-center gap-2
                        ${submitting ? 'opacity-50 scale-95' : 'hover:-translate-y-1 hover:shadow-primary/30'}
                    `}>
                        {submitting ? 'Verifying...' : 'Confirm & Pay'}
                    </button>

                </div>
            </aside>

        </form>
    );
}

export default function SecureBookingPage({ params }: { params: Promise<{ id: string }> }) {
    const unwrappedParams = use(params);
    return (
        <Suspense fallback={<div className="p-20 text-center font-black animate-pulse text-muted-foreground">Loading gateway...</div>}>
            <BookingForm vehicleId={unwrappedParams.id} />
        </Suspense>
    );
}
