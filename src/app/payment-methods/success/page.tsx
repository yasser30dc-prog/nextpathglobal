"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
    CheckCircle2,
    Download,
    ExternalLink,
    Loader2,
    ArrowLeft,
    MessageCircle,
    AlertCircle,
} from "lucide-react";

interface PaymentSummary {
    id: string;
    provider?: "stripe" | "paypal";
    status: string | null;
    paymentStatus: string;
    amountTotal: number | null;
    currency: string | null;
    customerEmail: string | null;
    customerName: string | null;
    serviceName: string;
    referenceNote: string | null;
    invoiceUrl: string | null;
    invoicePdf: string | null;
    invoiceNumber: string | null;
}

function formatTotal(amount: number | null, currency: string | null): string {
    if (amount === null) return "Paid";
    const major = amount / 100;
    const code = (currency || "myr").toUpperCase();
    return `${code} ${major.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

function PaymentSuccessContent() {
    const searchParams = useSearchParams();
    const provider = searchParams.get("provider");
    const sessionId = searchParams.get("session_id");
    const orderId = searchParams.get("order_id");
    const isPayPal = provider === "paypal" && Boolean(orderId);
    const [summary, setSummary] = useState<PaymentSummary | null>(null);
    const [loading, setLoading] = useState(Boolean(sessionId || isPayPal));
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const endpoint = isPayPal && orderId
            ? `/api/paypal/checkout?order_id=${encodeURIComponent(orderId)}`
            : sessionId
                ? `/api/stripe/checkout?session_id=${encodeURIComponent(sessionId)}`
                : null;

        if (!endpoint) return;

        let active = true;
        fetch(endpoint)
            .then(async (res) => {
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || "Unable to verify payment receipt.");
                if (active) setSummary(data as PaymentSummary);
            })
            .catch((err) => {
                if (active) {
                    setError(err instanceof Error ? err.message : "Could not load payment receipt.");
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [sessionId, isPayPal, orderId]);

    return (
        <div className="min-h-screen bg-slate-50 pt-36 pb-24 px-6">
            <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-gray-200 shadow-lg p-8 md:p-12 text-center">
                {loading ? (
                    <div className="py-12 flex flex-col items-center gap-4">
                        <Loader2 size={42} className="text-primary animate-spin" />
                        <p className="text-gray-600 font-medium">
                            Confirming your {isPayPal ? "PayPal" : "Stripe"} payment...
                        </p>
                    </div>
                ) : error ? (
                    <div className="space-y-5">
                        <div className="w-20 h-20 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
                            <AlertCircle size={40} />
                        </div>
                        <h1 className="text-3xl font-extrabold text-gray-900">Payment Received</h1>
                        <p className="text-gray-600">
                            We couldn&apos;t load the live receipt preview ({error}), but if {isPayPal ? "PayPal" : "Stripe"} confirmed your payment, your receipt has been emailed to you.
                        </p>
                        <Link
                            href="/payment-methods"
                            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-white font-bold px-7 py-3.5 rounded-full transition-all"
                        >
                            <ArrowLeft size={18} />
                            Return to Payment Portal
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                            <CheckCircle2 size={44} />
                        </div>

                        <div>
                            <span className="inline-block text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full mb-2">
                                Payment Confirmed
                            </span>
                            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900">
                                Thank You{summary?.customerName ? `, ${summary.customerName}` : ""}!
                            </h1>
                            <p className="text-gray-600 mt-2">
                                Your payment to <strong>NextPath Global Sdn Bhd</strong> has been processed securely via {summary?.provider === "paypal" || isPayPal ? "PayPal" : "Stripe"}.
                            </p>
                        </div>

                        {summary && (
                            <div className="bg-slate-50 rounded-2xl border border-gray-200 p-6 text-left space-y-3 text-sm">
                                <div className="flex justify-between gap-4 border-b border-gray-200 pb-2.5">
                                    <span className="text-gray-500">Service</span>
                                    <span className="font-bold text-gray-900 text-right">{summary.serviceName}</span>
                                </div>
                                <div className="flex justify-between gap-4 border-b border-gray-200 pb-2.5">
                                    <span className="text-gray-500">Amount Paid</span>
                                    <span className="font-bold text-emerald-700 text-right">
                                        {formatTotal(summary.amountTotal, summary.currency)}
                                    </span>
                                </div>
                                {summary.invoiceNumber && (
                                    <div className="flex justify-between gap-4 border-b border-gray-200 pb-2.5">
                                        <span className="text-gray-500">
                                            {summary.provider === "paypal" || isPayPal ? "PayPal Transaction ID" : "Invoice Number"}
                                        </span>
                                        <span className="font-semibold text-gray-900">{summary.invoiceNumber}</span>
                                    </div>
                                )}
                                {summary.customerEmail && (
                                    <div className="flex justify-between gap-4 border-b border-gray-200 pb-2.5">
                                        <span className="text-gray-500">Receipt Email</span>
                                        <span className="font-semibold text-gray-900">{summary.customerEmail}</span>
                                    </div>
                                )}
                                {summary.referenceNote && (
                                    <div className="flex justify-between gap-4">
                                        <span className="text-gray-500">Reference</span>
                                        <span className="font-semibold text-gray-900">{summary.referenceNote}</span>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="flex flex-wrap justify-center gap-3 pt-2">
                            {summary?.invoiceUrl && (
                                <a
                                    href={summary.invoiceUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 rounded-full text-sm shadow-md transition-all"
                                >
                                    View Official Invoice
                                    <ExternalLink size={16} />
                                </a>
                            )}
                            {summary?.invoicePdf && (
                                <a
                                    href={summary.invoicePdf}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-800 border border-gray-300 font-bold px-6 py-3 rounded-full text-sm transition-all"
                                >
                                    <Download size={16} />
                                    Download PDF Receipt
                                </a>
                            )}
                            <a
                                href={`https://wa.me/601116695249?text=${encodeURIComponent(
                                    `Hello NextPath Global! I just completed my online payment via ${
                                        summary?.provider === "paypal" || isPayPal ? "PayPal" : "Stripe"
                                    }${summary?.serviceName ? ` for ${summary.serviceName}` : ""}${
                                        summary?.invoiceNumber ? ` (Ref: ${summary.invoiceNumber})` : ""
                                    }.`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold px-6 py-3 rounded-full text-sm shadow-sm transition-all"
                            >
                                <MessageCircle size={16} />
                                Notify Advisor on WhatsApp
                            </a>
                        </div>

                        <div className="pt-4">
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-primary"
                            >
                                <ArrowLeft size={16} />
                                Back to Home
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function PaymentSuccessPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-slate-50 pt-36 pb-24 px-6 flex items-center justify-center">
                    <Loader2 size={40} className="text-primary animate-spin" />
                </div>
            }
        >
            <PaymentSuccessContent />
        </Suspense>
    );
}
