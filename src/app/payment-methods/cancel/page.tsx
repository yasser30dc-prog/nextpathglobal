"use client";

import Link from "next/link";
import { XCircle, ArrowLeft, MessageCircle } from "lucide-react";

export default function PaymentCancelPage() {
    return (
        <div className="min-h-screen bg-slate-50 pt-36 pb-24 px-6">
            <div className="max-w-xl mx-auto bg-white rounded-3xl border border-gray-200 shadow-lg p-8 md:p-12 text-center space-y-6">
                <div className="w-20 h-20 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
                    <XCircle size={42} />
                </div>

                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900">Payment Cancelled</h1>
                    <p className="text-gray-600 mt-2">
                        No charge was made to your card or bank account. You can return to the payment portal to try again, request an official Stripe invoice instead, or speak with our team.
                    </p>
                </div>

                <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <Link
                        href="/payment-methods"
                        className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-white font-bold px-7 py-3.5 rounded-full text-sm shadow-md transition-all"
                    >
                        <ArrowLeft size={17} />
                        Return to Payment Portal
                    </Link>
                    <a
                        href="https://wa.me/601116695249?text=Hello%20NextPath%20Global!%20I%20need%20help%20completing%20my%20online%20payment."
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold px-6 py-3.5 rounded-full text-sm shadow-sm transition-all"
                    >
                        <MessageCircle size={17} />
                        Chat with Support
                    </a>
                </div>
            </div>
        </div>
    );
}
