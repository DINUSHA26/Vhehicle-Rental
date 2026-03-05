"use client";

import { useEffect, useState, use, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Car, FileText, Calendar, User, MapPin, CheckCircle2, AlertTriangle, ShieldCheck, Printer } from 'lucide-react';

function ReportContent({ id }: { id: string }) {
    const searchParams = useSearchParams();
    const type = searchParams.get('type'); // "confirmation", "pickup", "return"

    const [booking, setBooking] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBooking = async () => {
            const token = localStorage.getItem('token');
            if (!token) return;

            try {
                const res = await fetch(`http://localhost:5000/api/bookings/${id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await res.json();
                if (data.success) {
                    setBooking(data.data);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchBooking();
    }, [id]);

    if (loading) return <div className="p-20 text-center font-black tracking-widest uppercase text-muted-foreground animate-pulse">Generating Document Payload...</div>;
    if (!booking) return <div className="p-20 text-center font-black text-destructive">Secure Booking Data Not Found</div>;

    const startDate = new Date(booking.startDate).toLocaleDateString();
    const endDate = new Date(booking.endDate).toLocaleDateString();

    // Core Reporting Structure logic mappings
    const isConfirmation = type === 'confirmation';
    const isPickup = type === 'pickup';
    const isReturn = type === 'return';

    const customerName = booking.customerId?.name || booking.walkInCustomerData?.name || 'Customer';
    const sellerStamp = booking.sellerId?.shopName || 'LankaRent Marketplace Seller';

    return (
        <div className="bg-muted min-h-screen py-10 print:py-0 print:bg-white flex justify-center">
            <div className="w-[210mm] bg-white text-black p-12 shadow-2xl print:shadow-none print:p-0">

                {/* PDF Toolbar */}
                <div className="flex justify-between items-center bg-gray-100 p-4 border rounded-xl mb-8 print:hidden">
                    <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
                        <FileText size={18} /> Official System Generated PDF
                    </div>
                    <button onClick={() => window.print()} className="bg-black text-white px-6 py-2 rounded-lg font-black uppercase tracking-widest text-xs hover:scale-105 transition-transform flex items-center gap-2">
                        <Printer size={16} /> Print Document
                    </button>
                </div>

                {/* Report Header Logo & Global Identifiers */}
                <div className="border-b-4 border-gray-900 pb-8 flex justify-between items-end mb-8">
                    <div>
                        <h1 className="text-5xl font-black italic tracking-tighter uppercase">{sellerStamp}</h1>
                        <p className="font-bold text-gray-500 mt-2 uppercase tracking-widest text-xs flex items-center gap-2"><MapPin size={14} /> LankaRent Automated System Trace</p>
                    </div>
                    <div className="text-right">
                        <h2 className="text-3xl font-black text-gray-400 italic">
                            {isConfirmation && "CONFIRMATION"}
                            {isPickup && "PICK-UP LOG"}
                            {isReturn && "FINAL INVOICE"}
                        </h2>
                        <p className="font-bold text-gray-600 uppercase tracking-widest text-xs mt-2">ID: {booking._id.substring(booking._id.length - 10).toUpperCase()}</p>
                        <p className="font-bold text-gray-600 uppercase tracking-widest text-[10px] mt-1">Generated: {new Date().toLocaleDateString()}</p>
                    </div>
                </div>

                {/* Global Rental Details Grid */}
                <div className="grid grid-cols-2 gap-8 mb-8 border-b-2 border-dashed border-gray-300 pb-8">
                    <div className="space-y-4">
                        <h3 className="font-black uppercase tracking-widest text-gray-400 text-xs border-b pb-2">Client Identity</h3>
                        <p className="font-black text-xl flex items-center gap-2 uppercase tracking-tighter"><User size={20} className="text-gray-400" /> {customerName}</p>
                        <p className="font-bold text-gray-600 text-sm">{booking.customerId?.email || 'Walk-In Record'}</p>
                    </div>
                    <div className="space-y-4 bg-gray-50 p-4 rounded-xl border">
                        <h3 className="font-black uppercase tracking-widest text-gray-400 text-xs mb-2">Vehicle Profile</h3>
                        <p className="font-black text-xl uppercase italic tracking-tighter flex items-center gap-2"><Car size={20} /> {booking.vehicleId?.name}</p>
                        <p className="font-bold text-gray-600 text-sm bg-gray-200 inline-block px-3 py-1 rounded mt-1 uppercase tracking-widest">{booking.vehicleId?.plateNumber}</p>
                    </div>
                </div>

                {/* Conditional Rendering Blocks Based on Logic Architecture */}

                {/* 1. CONFIRMATION DOCUMENT */}
                {isConfirmation && (
                    <div className="space-y-8 animate-in fade-in">
                        <div className="bg-blue-50 border-2 border-blue-200 p-6 rounded-2xl flex items-center gap-4">
                            <CheckCircle2 size={40} className="text-blue-500 flex-shrink-0" />
                            <div>
                                <h3 className="font-black italic text-xl uppercase text-blue-800">Reservation Secured</h3>
                                <p className="text-sm font-bold text-blue-600/80">The seller has officially verified your identity parameters and locked the vehicle for your timeline.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-8">
                            <div>
                                <h4 className="font-black uppercase tracking-widest text-gray-400 text-xs mb-4">Rental Timeline</h4>
                                <div className="space-y-3 font-bold text-lg">
                                    <div className="flex justify-between border-b pb-2">
                                        <span className="text-gray-500 flex items-center gap-2 text-sm"><Calendar size={16} /> Start Date</span>
                                        <span>{startDate}</span>
                                    </div>
                                    <div className="flex justify-between border-b pb-2">
                                        <span className="text-gray-500 flex items-center gap-2 text-sm"><Calendar size={16} /> End Date</span>
                                        <span>{endDate}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-50 p-6 rounded-2xl border flex flex-col justify-center">
                                <span className="font-black text-xs uppercase tracking-widest text-gray-400">Advance Cleared</span>
                                <span className="text-4xl font-black mt-1 text-green-600 tracking-tighter">Rs. {(booking.paymentDetails?.bookingCharge || 0).toLocaleString()}</span>
                            </div>
                        </div>

                        <div className="mt-8 border-2 border-red-200 bg-red-50 p-6 rounded-2xl">
                            <h4 className="font-black uppercase tracking-widest text-red-600 text-sm flex items-center gap-2 mb-2"><AlertTriangle size={18} /> Mandatory Pick-Up Items</h4>
                            <p className="font-bold text-red-800 text-sm mb-4">You must present the following physically at the seller station to collect the vehicle key:</p>
                            <ul className="space-y-2 font-bold text-gray-700 text-sm ml-6 list-disc">
                                <li>The original copy of the NIC/Passport uploaded during booking.</li>
                                <li>The required Cash Security Deposit mapping to the vehicle class.</li>
                            </ul>
                        </div>
                    </div>
                )}

                {/* 2. PICK-UP REPORT */}
                {isPickup && (
                    <div className="space-y-8 animate-in fade-in">
                        <div className="bg-amber-50 border-2 border-amber-200 p-6 rounded-2xl flex items-center gap-4">
                            <ShieldCheck size={40} className="text-amber-500 flex-shrink-0" />
                            <div>
                                <h3 className="font-black italic text-xl uppercase text-amber-800">Asset Handover Authorized</h3>
                                <p className="text-sm font-bold text-amber-600/80">Vehicle successfully transferred to client possession. Condition logic recorded.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-8 border rounded-2xl p-8 bg-gray-50">
                            <div>
                                <h4 className="font-black uppercase tracking-widest text-gray-400 text-xs mb-1">Starting Odometer</h4>
                                <span className="text-3xl font-black uppercase italic tracking-tighter">{booking.odometer?.pickupMileage || 'Missing Data'} km</span>
                            </div>
                            <div className="border-l pl-8">
                                <h4 className="font-black uppercase tracking-widest text-gray-400 text-xs mb-1">Security Collateral Logged</h4>
                                <span className="text-xl font-bold uppercase text-gray-700">{booking.securityAsset || 'No Notes Embedded'}</span>
                            </div>
                        </div>

                        <div>
                            <h4 className="font-black uppercase tracking-widest text-gray-400 text-xs mb-4">Visual Inspection Matrix</h4>
                            <div className="w-full h-32 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 flex items-center justify-center">
                                <span className="font-bold text-gray-400 tracking-widest uppercase text-xs">External scratch/dent checks are validated offline between both parties logic.</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* 3. FINAL RETURN INVOICE */}
                {isReturn && (
                    <div className="space-y-8 animate-in fade-in">
                        <div className="bg-gray-900 border-2 border-gray-900 p-6 rounded-2xl flex items-center gap-4 text-white">
                            <FileText size={40} className="text-gray-400 flex-shrink-0" />
                            <div>
                                <h3 className="font-black italic text-xl uppercase tracking-tighter">Final Settlement Ledger</h3>
                                <p className="text-sm font-bold text-gray-400">Financial closing record based on actual system mileage calculations.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-6 bg-gray-50 border rounded-2xl p-6">
                            <div className="text-center">
                                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Dispatch Mileage</p>
                                <p className="font-black text-xl">{booking.odometer?.pickupMileage || 0} km</p>
                            </div>
                            <div className="text-center border-l border-r">
                                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Return Mileage</p>
                                <p className="font-black text-xl">{booking.odometer?.returnMileage || 0} km</p>
                            </div>
                            <div className="text-center text-blue-600">
                                <p className="text-[10px] font-black uppercase tracking-widest text-blue-400">Total Traveled</p>
                                <p className="font-black text-2xl italic tracking-tighter">
                                    {(booking.odometer?.returnMileage || 0) - (booking.odometer?.pickupMileage || 0)} km
                                </p>
                            </div>
                        </div>

                        <div className="border rounded-2xl overflow-hidden">
                            <div className="bg-gray-100 p-4 font-black text-xs uppercase tracking-widest text-gray-500 border-b">
                                Automated Fine Triggers
                            </div>
                            <div className="p-6 space-y-4">
                                <div className="flex justify-between text-sm font-bold text-gray-600">
                                    <span>Base Booking Rental Charge</span>
                                    <span>Rs. {(booking.paymentDetails?.bookingCharge || 0).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm font-bold text-gray-600 border-b pb-4">
                                    <span>Pending Balance Paid</span>
                                    <span>Rs. {(booking.paymentDetails?.balanceDue || 0).toLocaleString()}</span>
                                </div>

                                <div className="flex justify-between text-sm font-black text-red-500">
                                    <span>Penalty: Extra Mileage Surpassed</span>
                                    <span>+ Rs. {(booking.calculatedFines?.extraMileageFine || 0).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm font-black text-red-500">
                                    <span>Penalty: Post-Handover Damage Fines</span>
                                    <span>+ Rs. {(booking.calculatedFines?.damageFine || 0).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm font-black text-red-500">
                                    <span>Penalty: Late Surrender Fines</span>
                                    <span>+ Rs. {(booking.calculatedFines?.lateReturnFine || 0).toLocaleString()}</span>
                                </div>
                            </div>
                            <div className="bg-gray-900 text-white p-6 flex justify-between items-center">
                                <span className="font-black uppercase tracking-widest text-sm text-gray-400">Registered Grand Total</span>
                                <span className="font-black text-4xl italic tracking-tighter">Rs. {(booking.finalPrice || 0).toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                )}

                <div className="mt-16 text-center text-[10px] font-black uppercase tracking-widest text-gray-300 print:mt-32">
                    Systemically Generated By LankaRent • Immutable Record Map
                </div>

            </div>
        </div>
    );
}

export default function DocumentGenerationPage({ params }: { params: Promise<{ id: string }> }) {
    const unwrappedParams = use(params);

    return (
        <Suspense fallback={<div className="p-20 text-center uppercase tracking-widest font-black text-primary animate-pulse min-h-screen">Loading Internal Engine...</div>}>
            <ReportContent id={unwrappedParams.id} />
        </Suspense>
    )
}
