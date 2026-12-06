"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
    ShieldCheck,
    CreditCard,
    FileText,
    CheckCircle2,
    ArrowRight,
    Lock,
    Globe,
    Loader2,
    ExternalLink,
    Download,
    AlertCircle,
    MessageCircle,
    Sparkles,
    Search,
    Clock,
    Plane,
    Laptop,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import {
    STRIPE_SERVICES,
    VISA_REGIONS,
    VisaRegion,
    SupportedCurrency,
    formatStripeAmount,
} from "@/lib/stripe-catalog";
import {
    DE_RANTAU_MAIN_MDEC_FEE_MYR,
    DE_RANTAU_DEPENDENT_MDEC_FEE_MYR,
    DE_RANTAU_SERVICE_CHARGE_MYR,
    calculateDeRantauPricing,
} from "@/lib/de-rantau-pricing";

const STRIPE_ENABLED = false;

interface CreatedInvoiceResult {
    invoiceId: string;
    invoiceNumber: string | null;
    status: string | null;
    currency: string;
    amountDue: number;
    dueDate: number | null;
    hostedInvoiceUrl: string | null;
    invoicePdf: string | null;
}

function PaymentMethodsContent() {
    const searchParams = useSearchParams();
    const countryParam = searchParams.get("country")?.toLowerCase().trim() || "";

    const [activeTab, setActiveTab] = useState<"checkout" | "invoice">("checkout");
    const [currency, setCurrency] = useState<SupportedCurrency>("myr");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedRegion, setSelectedRegion] = useState<"All" | VisaRegion>("All");

    // Optional client info for Checkout tab
    const [checkoutName, setCheckoutName] = useState("");
    const [checkoutEmail, setCheckoutEmail] = useState("");
    const [checkoutReference, setCheckoutReference] = useState("");
    const [loadingServiceKey, setLoadingServiceKey] = useState<string | null>(null);
    const [checkoutError, setCheckoutError] = useState<string | null>(null);

    // Hosted Invoice request form state
    const [invoiceServiceId, setInvoiceServiceId] = useState<string>(STRIPE_SERVICES[0].id);
    const [customTitle, setCustomTitle] = useState("");
    const [customAmount, setCustomAmount] = useState("");
    const [invoiceName, setInvoiceName] = useState("");
    const [invoiceEmail, setInvoiceEmail] = useState("");
    const [invoicePhone, setInvoicePhone] = useState("");
    const [invoiceReference, setInvoiceReference] = useState("");
    const [invoiceDaysDue, setInvoiceDaysDue] = useState("7");
    const [invoiceLoading, setInvoiceLoading] = useState(false);
    const [invoiceError, setInvoiceError] = useState<string | null>(null);
    const [createdInvoice, setCreatedInvoice] = useState<CreatedInvoiceResult | null>(null);

    useEffect(() => {
        if (!countryParam) return;
        const matched = STRIPE_SERVICES.find(
            (s) => s.countrySlug === countryParam || s.id === countryParam
        );
        if (matched) {
            setSearchQuery(matched.countryName);
            setSelectedRegion("All");
            setInvoiceServiceId(matched.id);
        }
    }, [countryParam]);

    const filteredServices = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return STRIPE_SERVICES.filter((item) => {
            const matchesRegion = selectedRegion === "All" || item.category === selectedRegion;
            const matchesQuery =
                !q ||
                item.countryName.toLowerCase().includes(q) ||
                item.name.toLowerCase().includes(q) ||
                item.feeNote.toLowerCase().includes(q) ||
                item.countrySlug.toLowerCase().includes(q);
            return matchesRegion && matchesQuery;
        });
    }, [searchQuery, selectedRegion]);

    const handlePayWithStripe = async (serviceId: string) => {
        setCheckoutError(null);
        setLoadingServiceKey(`stripe:${serviceId}`);

        try {
            const response = await fetch("/api/stripe/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    serviceId,
                    currency,
                    customerName: checkoutName,
                    customerEmail: checkoutEmail,
                    referenceNote: checkoutReference,
                }),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || "Could not start Stripe Checkout.");
            }

            if (data.url) {
                window.location.href = data.url;
            } else {
                throw new Error("Stripe Checkout URL was not returned.");
            }
        } catch (err) {
            setCheckoutError(
                err instanceof Error ? err.message : "Something went wrong. Please try again."
            );
            setLoadingServiceKey(null);
        }
    };

    const handlePayWithPayPal = async (serviceId: string) => {
        setCheckoutError(null);
        setLoadingServiceKey(`paypal:${serviceId}`);

        try {
            const response = await fetch("/api/paypal/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    serviceId,
                    currency,
                    referenceNote: checkoutReference,
                }),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || "Could not start PayPal Checkout.");
            }

            if (data.url) {
                window.location.href = data.url;
            } else {
                throw new Error("PayPal approval URL was not returned.");
            }
        } catch (err) {
            setCheckoutError(
                err instanceof Error ? err.message : "Something went wrong with PayPal. Please try again."
            );
            setLoadingServiceKey(null);
        }
    };

    const handleCreateInvoice = async (e: React.FormEvent) => {
        e.preventDefault();
        setInvoiceError(null);
        setCreatedInvoice(null);
        setInvoiceLoading(true);

        try {
            const response = await fetch("/api/stripe/invoices", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    customerName: invoiceName,
                    customerEmail: invoiceEmail,
                    customerPhone: invoicePhone,
                    serviceId: invoiceServiceId,
                    customTitle,
                    customAmount: invoiceServiceId === "custom" ? Number(customAmount) : undefined,
                    currency,
                    referenceNote: invoiceReference,
                    daysUntilDue: Number(invoiceDaysDue),
                }),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || "Unable to generate invoice.");
            }

            setCreatedInvoice(data as CreatedInvoiceResult);
        } catch (err) {
            setInvoiceError(
                err instanceof Error ? err.message : "Unable to generate invoice right now."
            );
        } finally {
            setInvoiceLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 pb-24 overflow-hidden">
            {/* Hero Section */}
            <section className="relative min-h-[52vh] flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <Image
                        src="/assets/payment-methods/payment-cover.png"
                        alt="Secure and reliable payment methods - NextPath Global"
                        fill
                        className="object-cover"
                        priority
                        sizes="100vw"
                        quality={90}
                    />
                </div>
                <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/60 to-black/85 z-[1]" />
                <div className="absolute top-20 right-20 w-96 h-96 bg-primary/25 rounded-full blur-[120px] z-[2]" />
                <div className="absolute bottom-10 left-10 w-72 h-72 bg-secondary/20 rounded-full blur-[100px] z-[2]" />

                <div className="container mx-auto px-6 relative z-10 pt-32 pb-16">
                    <div className="text-center max-w-4xl mx-auto">
                        <span className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-white/15 text-white font-semibold text-sm mb-6 backdrop-blur-sm border border-white/20">
                            <Lock size={15} className="text-secondary" />
                            <span>
                                {STRIPE_ENABLED
                                    ? "Secured by Stripe & PayPal — Tourist Visa & Invoicing"
                                    : "Secured by PayPal — Tourist Visa (From Malaysia)"}
                            </span>
                        </span>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 text-white drop-shadow-lg leading-tight">
                            {STRIPE_ENABLED ? (
                                <>
                                    Online Payments &amp; <span className="text-secondary">Invoicing</span>
                                </>
                            ) : (
                                <>
                                    Online <span className="text-secondary">Payments</span>
                                </>
                            )}
                        </h1>
                        <p className="text-white/85 max-w-2xl mx-auto text-lg drop-shadow-md">
                            {STRIPE_ENABLED ? (
                                <>
                                    Pay your <strong>Tourist Visa (From Malaysia)</strong> fee or service charge securely in <strong>MYR</strong> or <strong>USD</strong> via <strong>Stripe</strong> (Cards, FPX, Link) or <strong>PayPal</strong> — or generate an official Stripe Hosted Invoice.
                                </>
                            ) : (
                                <>
                                    Pay your <strong>Tourist Visa (From Malaysia)</strong> fee or service charge securely in <strong>MYR</strong> or <strong>USD</strong> via <strong>PayPal</strong> (PayPal balance or debit/credit card).
                                </>
                            )}
                        </p>
                    </div>
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-slate-50 to-transparent z-[3]" />
            </section>

            {/* Trust Strip */}
            <section className="container mx-auto px-6 -mt-6 relative z-20 mb-12">
                <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-lg border border-gray-100 p-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div className="flex flex-col items-center gap-1">
                        <ShieldCheck className="text-primary" size={24} />
                        <span className="text-sm font-bold text-gray-900">
                            {STRIPE_ENABLED ? "Stripe & PayPal" : "Powered by PayPal"}
                        </span>
                        <span className="text-xs text-gray-500">Buyer Protection &amp; Encryption</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                        <CreditCard className="text-primary" size={24} />
                        <span className="text-sm font-bold text-gray-900">Flexible Methods</span>
                        <span className="text-xs text-gray-500">
                            {STRIPE_ENABLED ? "Cards, FPX, Link & PayPal" : "PayPal Balance & Cards"}
                        </span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                        <Globe className="text-primary" size={24} />
                        <span className="text-sm font-bold text-gray-900">MYR &amp; USD</span>
                        <span className="text-xs text-gray-500">40 Visa Destinations</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                        <FileText className="text-primary" size={24} />
                        <span className="text-sm font-bold text-gray-900">Instant Confirmation</span>
                        <span className="text-xs text-gray-500">Email receipt on payment</span>
                    </div>
                </div>
            </section>

            {/* Controls: Mode Tabs & Currency Toggle */}
            <section className="container mx-auto px-6 mb-8">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    {/* Tab Switcher */}
                    {STRIPE_ENABLED ? (
                        <div className="inline-flex bg-white p-1.5 rounded-2xl border border-gray-200 shadow-sm w-full md:w-auto">
                            <button
                                type="button"
                                onClick={() => setActiveTab("checkout")}
                                className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm transition-all ${
                                    activeTab === "checkout"
                                        ? "bg-primary text-white shadow-md"
                                        : "text-gray-600 hover:text-gray-900"
                                }`}
                            >
                                <Plane size={18} />
                                Tourist Visa (From Malaysia)
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab("invoice")}
                                className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm transition-all ${
                                    activeTab === "invoice"
                                        ? "bg-primary text-white shadow-md"
                                        : "text-gray-600 hover:text-gray-900"
                                }`}
                            >
                                <FileText size={18} />
                                Request Stripe Invoice
                            </button>
                        </div>
                    ) : (
                        <div className="inline-flex items-center gap-2.5 bg-white px-5 py-3 rounded-2xl border border-gray-200 shadow-sm">
                            <Plane size={18} className="text-primary" />
                            <span className="font-bold text-sm text-gray-900">
                                Tourist Visa (From Malaysia) — Pay Online via PayPal
                            </span>
                        </div>
                    )}

                    {/* Currency Switcher */}
                    <div className="inline-flex items-center gap-2 bg-white px-3 py-1.5 rounded-2xl border border-gray-200 shadow-sm">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2">
                            Currency:
                        </span>
                        <button
                            type="button"
                            onClick={() => setCurrency("myr")}
                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                                currency === "myr"
                                    ? "bg-primary text-white shadow-sm"
                                    : "text-gray-600 hover:bg-gray-100"
                            }`}
                        >
                            MYR (RM)
                        </button>
                        <button
                            type="button"
                            onClick={() => setCurrency("usd")}
                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                                currency === "usd"
                                    ? "bg-primary text-white shadow-sm"
                                    : "text-gray-600 hover:bg-gray-100"
                            }`}
                        >
                            USD ($)
                        </button>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <section className="container mx-auto px-6">
                <div className="max-w-6xl mx-auto">
                    {activeTab === "checkout" ? (
                        <motion.div
                            key="checkout-tab"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35 }}
                        >
                            {/* Featured DE Rantau Digital Nomad Visa Banner */}
                            <div className="bg-gradient-to-r from-primary via-blue-900 to-indigo-950 rounded-3xl p-6 md:p-7 mb-6 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                                <div className="space-y-1.5">
                                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/15 text-secondary px-3 py-1 rounded-full">
                                        <Laptop size={13} />
                                        Malaysia Digital Nomad Pass
                                    </div>
                                    <h2 className="text-xl md:text-2xl font-extrabold text-white">
                                        DE Rantau Digital Nomad Visa —{" "}
                                        <span className="text-secondary">
                                            {formatStripeAmount(
                                                calculateDeRantauPricing(0, currency).amountInMinorUnits,
                                                currency
                                            )}
                                        </span>
                                    </h2>
                                    <p className="text-xs md:text-sm text-blue-100 max-w-2xl">
                                        Includes Official MDEC Processing Fee (RM {DE_RANTAU_MAIN_MDEC_FEE_MYR.toLocaleString("en-MY")} incl. 8% SST) + NextPath Global Service Charge (RM {DE_RANTAU_SERVICE_CHARGE_MYR}). Add dependents (+RM {DE_RANTAU_DEPENDENT_MDEC_FEE_MYR} each) and pay via PayPal directly on the DE Rantau page.
                                    </p>
                                </div>
                                <Link
                                    href="/services/de-rantau-digital-nomad-visa#pay-online"
                                    className="shrink-0 w-full md:w-auto py-3 px-6 rounded-full bg-[#FFC439] hover:bg-[#f2b82e] text-[#003087] font-extrabold text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                                >
                                    <span>Configure &amp; Pay with PayPal</span>
                                    <ArrowRight size={16} />
                                </Link>
                            </div>

                            {/* Optional Client Details Bar */}
                            <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6 shadow-sm">
                                <div className="flex items-center gap-2 mb-3">
                                    <Sparkles size={18} className="text-primary" />
                                    <h2 className="text-base font-bold text-gray-900">
                                        Optional Applicant Details (Included on your Payment Reference)
                                    </h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <input
                                        type="text"
                                        value={checkoutName}
                                        onChange={(e) => setCheckoutName(e.target.value)}
                                        placeholder="Applicant Full Name (optional)"
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:border-primary focus:outline-none"
                                    />
                                    <input
                                        type="email"
                                        value={checkoutEmail}
                                        onChange={(e) => setCheckoutEmail(e.target.value)}
                                        placeholder="Email for receipt (optional)"
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:border-primary focus:outline-none"
                                    />
                                    <input
                                        type="text"
                                        value={checkoutReference}
                                        onChange={(e) => setCheckoutReference(e.target.value)}
                                        placeholder="Passport No. / Travel Date (optional)"
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:border-primary focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Search & Region Filters */}
                            <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-6 shadow-sm space-y-4">
                                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                                    <div className="relative w-full md:max-w-md">
                                        <Search
                                            size={18}
                                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                        />
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Search country (e.g., Thailand, China, UK, Schengen, Japan)..."
                                            className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-900 focus:border-primary focus:outline-none"
                                        />
                                    </div>
                                    <div className="flex flex-wrap gap-2 w-full md:w-auto justify-start md:justify-end">
                                        {VISA_REGIONS.map((region) => (
                                            <button
                                                key={region}
                                                type="button"
                                                onClick={() => setSelectedRegion(region)}
                                                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                                                    selectedRegion === region
                                                        ? "bg-primary text-white shadow-sm"
                                                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                                }`}
                                            >
                                                {region}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex items-center justify-between text-xs text-gray-500">
                                    <span>
                                        Showing <strong>{filteredServices.length}</strong> of{" "}
                                        <strong>{STRIPE_SERVICES.length}</strong> Tourist Visa (From Malaysia) options
                                    </span>
                                    {searchQuery && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSearchQuery("");
                                                setSelectedRegion("All");
                                            }}
                                            className="text-primary font-semibold hover:underline"
                                        >
                                            Clear filter
                                        </button>
                                    )}
                                </div>
                            </div>

                            {checkoutError && (
                                <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-3 text-sm">
                                    <AlertCircle size={18} className="shrink-0 mt-0.5" />
                                    <span>{checkoutError}</span>
                                </div>
                            )}

                            {/* Tourist Visa Service Cards */}
                            {filteredServices.length === 0 ? (
                                <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center">
                                    <p className="text-gray-600 mb-4">
                                        No tourist visa matched &ldquo;{searchQuery}&rdquo;.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearchQuery("");
                                            setSelectedRegion("All");
                                        }}
                                        className="px-5 py-2.5 rounded-full bg-primary text-white text-sm font-bold"
                                    >
                                        Show All Destinations
                                    </button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                    {filteredServices.map((service) => {
                                        const isStripeLoading = loadingServiceKey === `stripe:${service.id}`;
                                        const isPayPalLoading = loadingServiceKey === `paypal:${service.id}`;
                                        return (
                                            <div
                                                key={service.id}
                                                className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm hover:shadow-xl hover:border-primary/40 transition-all flex flex-col justify-between"
                                            >
                                                <div>
                                                    <div className="flex items-center justify-between gap-2 mb-3">
                                                        <span
                                                            className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                                                                service.feeType === "Service Charge"
                                                                    ? "text-amber-800 bg-amber-100"
                                                                    : "text-primary bg-blue-50"
                                                            }`}
                                                        >
                                                            {service.feeType}
                                                        </span>
                                                        {service.badge && (
                                                            <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                                                                {service.badge}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <h3 className="text-lg font-extrabold text-gray-900 mb-1.5">
                                                        {service.name}
                                                    </h3>
                                                    <p className="text-xs text-gray-600 leading-relaxed mb-4">
                                                        {service.feeNote}
                                                    </p>

                                                    <div className="mb-4 pb-4 border-b border-gray-100 flex items-baseline justify-between gap-2">
                                                        <div className="text-2xl font-black text-gray-900">
                                                            {formatStripeAmount(service.amounts[currency], currency)}
                                                        </div>
                                                        <div className="flex items-center gap-1 text-xs text-gray-500">
                                                            <Clock size={13} className="text-primary" />
                                                            <span>{service.processingTime}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    {STRIPE_ENABLED && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handlePayWithStripe(service.id)}
                                                            disabled={loadingServiceKey !== null}
                                                            className="w-full py-3 px-5 rounded-full bg-primary hover:bg-primary-hover text-white font-bold text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                                                        >
                                                            {isStripeLoading ? (
                                                                <>
                                                                    <Loader2 size={16} className="animate-spin" />
                                                                    Redirecting to Stripe...
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <CreditCard size={15} />
                                                                    Pay {formatStripeAmount(service.amounts[currency], currency)} (Stripe)
                                                                    <ArrowRight size={15} />
                                                                </>
                                                            )}
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => handlePayWithPayPal(service.id)}
                                                        disabled={loadingServiceKey !== null}
                                                        className={`w-full ${STRIPE_ENABLED ? "py-2.5" : "py-3"} px-5 rounded-full bg-[#FFC439] hover:bg-[#f2b82e] text-[#003087] font-extrabold text-sm transition-all shadow-sm hover:shadow-md flex items-center justify-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed`}
                                                    >
                                                        {isPayPalLoading ? (
                                                            <>
                                                                <Loader2 size={15} className="animate-spin" />
                                                                Redirecting to PayPal...
                                                            </>
                                                        ) : (
                                                            <>
                                                                <span>
                                                                    Pay {formatStripeAmount(service.amounts[currency], currency)} with
                                                                </span>
                                                                <span className="italic font-black tracking-tight">
                                                                    <span className="text-[#003087]">Pay</span>
                                                                    <span className="text-[#0070BA]">Pal</span>
                                                                </span>
                                                            </>
                                                        )}
                                                    </button>
                                                    <div className="flex items-center justify-between text-xs px-1 pt-1">
                                                        <Link
                                                            href={`/services/tourist-visa/from-malaysia/${service.countrySlug}`}
                                                            className="text-gray-500 hover:text-primary font-medium hover:underline"
                                                        >
                                                            View visa requirements
                                                        </Link>
                                                        {STRIPE_ENABLED && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setInvoiceServiceId(service.id);
                                                                    setActiveTab("invoice");
                                                                }}
                                                                className="text-primary font-semibold hover:underline"
                                                            >
                                                                Get Invoice
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="invoice-tab"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35 }}
                            className="bg-white rounded-3xl border border-gray-200 p-7 md:p-10 shadow-sm"
                        >
                            <div className="mb-8">
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary bg-blue-50 px-3 py-1 rounded-full mb-3">
                                    <FileText size={14} /> Stripe Hosted Invoicing
                                </span>
                                <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">
                                    Generate &amp; Email an Official Stripe Invoice
                                </h2>
                                <p className="text-gray-600 text-sm md:text-base">
                                    Choose any Tourist Visa (From Malaysia) service or select Custom Quoted Fee (for Study Abroad, MM2H, PVIP, DE Rantau, MTEP, or group packages) to receive an official Stripe Hosted Invoice by email.
                                </p>
                            </div>

                            {invoiceError && (
                                <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-3 text-sm">
                                    <AlertCircle size={18} className="shrink-0 mt-0.5" />
                                    <span>{invoiceError}</span>
                                </div>
                            )}

                            {createdInvoice ? (
                                <div className="p-6 md:p-8 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-5">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                                            <CheckCircle2 size={26} />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-emerald-950">
                                                Invoice Sent to {invoiceEmail}!
                                            </h3>
                                            <p className="text-sm text-emerald-800 mt-1">
                                                Invoice{" "}
                                                <strong>
                                                    {createdInvoice.invoiceNumber || createdInvoice.invoiceId}
                                                </strong>{" "}
                                                for{" "}
                                                <strong>
                                                    {formatStripeAmount(
                                                        createdInvoice.amountDue,
                                                        createdInvoice.currency === "usd" ? "usd" : "myr"
                                                    )}
                                                </strong>{" "}
                                                has been emailed and is ready for online payment.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-3 pt-2">
                                        {createdInvoice.hostedInvoiceUrl && (
                                            <a
                                                href={createdInvoice.hostedInvoiceUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 rounded-full text-sm shadow-md transition-all"
                                            >
                                                Open &amp; Pay Hosted Invoice
                                                <ExternalLink size={16} />
                                            </a>
                                        )}
                                        {createdInvoice.invoicePdf && (
                                            <a
                                                href={createdInvoice.invoicePdf}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-800 border border-gray-300 font-bold px-6 py-3 rounded-full text-sm transition-all"
                                            >
                                                <Download size={16} />
                                                Download PDF
                                            </a>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => setCreatedInvoice(null)}
                                            className="inline-flex items-center gap-2 text-emerald-800 hover:underline font-semibold px-4 py-3 text-sm"
                                        >
                                            Create Another Invoice
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <form onSubmit={handleCreateInvoice} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                Client / Company Full Name <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={invoiceName}
                                                onChange={(e) => setInvoiceName(e.target.value)}
                                                placeholder="e.g., Ahmad Rahman"
                                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:border-primary focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                Email Address (Invoice Recipient) <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="email"
                                                required
                                                value={invoiceEmail}
                                                onChange={(e) => setInvoiceEmail(e.target.value)}
                                                placeholder="client@example.com"
                                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:border-primary focus:outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                Phone / WhatsApp Number
                                            </label>
                                            <input
                                                type="tel"
                                                value={invoicePhone}
                                                onChange={(e) => setInvoicePhone(e.target.value)}
                                                placeholder="+60 11 ... or +880 1..."
                                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:border-primary focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                Service / Visa Destination <span className="text-red-500">*</span>
                                            </label>
                                            <select
                                                value={invoiceServiceId}
                                                onChange={(e) => setInvoiceServiceId(e.target.value)}
                                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:border-primary focus:outline-none"
                                            >
                                                <option value="custom">
                                                    Custom Quoted Fee (Study Abroad / MM2H / PVIP / Group Visa)
                                                </option>
                                                {STRIPE_SERVICES.map((svc) => (
                                                    <option key={svc.id} value={svc.id}>
                                                        {svc.name} ({formatStripeAmount(svc.amounts[currency], currency)})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    {invoiceServiceId === "custom" && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 rounded-2xl bg-blue-50/60 border border-blue-100">
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                    Service / Quote Description <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={customTitle}
                                                    onChange={(e) => setCustomTitle(e.target.value)}
                                                    placeholder="e.g., MM2H Consultation / Group Thailand Visa (3 Pax)"
                                                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:border-primary focus:outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                    Agreed Amount ({currency.toUpperCase()}) <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="number"
                                                    required
                                                    min="10"
                                                    max="100000"
                                                    step="0.01"
                                                    value={customAmount}
                                                    onChange={(e) => setCustomAmount(e.target.value)}
                                                    placeholder={currency === "myr" ? "e.g., 960" : "e.g., 220"}
                                                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:border-primary focus:outline-none"
                                                />
                                            </div>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                Reference / Passport / Application ID (Optional)
                                            </label>
                                            <input
                                                type="text"
                                                value={invoiceReference}
                                                onChange={(e) => setInvoiceReference(e.target.value)}
                                                placeholder="e.g., Passport No. / Travel Date"
                                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:border-primary focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                Payment Terms
                                            </label>
                                            <select
                                                value={invoiceDaysDue}
                                                onChange={(e) => setInvoiceDaysDue(e.target.value)}
                                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:border-primary focus:outline-none"
                                            >
                                                <option value="3">Due in 3 Days</option>
                                                <option value="7">Due in 7 Days (Standard)</option>
                                                <option value="14">Due in 14 Days</option>
                                                <option value="30">Due in 30 Days</option>
                                            </select>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={invoiceLoading}
                                        className="w-full md:w-auto px-8 py-4 rounded-full bg-primary hover:bg-primary-hover text-white font-bold text-base shadow-lg hover:shadow-xl transition-all inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {invoiceLoading ? (
                                            <>
                                                <Loader2 size={18} className="animate-spin" />
                                                Generating Stripe Invoice...
                                            </>
                                        ) : (
                                            <>
                                                <FileText size={18} />
                                                Generate &amp; Send Hosted Invoice ({currency.toUpperCase()})
                                            </>
                                        )}
                                    </button>
                                </form>
                            )}
                        </motion.div>
                    )}

                    {/* Help & Refund Policy Footer Note */}
                    <div className="mt-12 bg-white rounded-3xl border border-gray-200 p-7 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 mb-1">
                                Need Assistance or Prefer Direct Bank Transfer?
                            </h3>
                            <p className="text-sm text-gray-600">
                                Contact our Kuala Lumpur or Dhaka accounts desk for corporate wire details, multi-applicant discounts, or B2B partner settlements. View our{" "}
                                <Link href="/refund-policy" className="text-primary font-semibold hover:underline">
                                    Refund Policy
                                </Link>
                                .
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3 shrink-0">
                            <a
                                href="https://wa.me/601116695249?text=Hello%20NextPath%20Global!%20I%20have%20a%20question%20about%20making%20a%20payment."
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold px-5 py-3 rounded-full text-sm shadow-sm transition-all"
                            >
                                <MessageCircle size={17} />
                                WhatsApp KL Desk
                            </a>
                            <a
                                href="https://wa.me/8801402179802?text=Hello%20NextPath%20Global%20Dhaka!%20I%20have%20a%20question%20about%20making%20a%20payment."
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white font-bold px-5 py-3 rounded-full text-sm shadow-sm transition-all"
                            >
                                <MessageCircle size={17} />
                                WhatsApp Dhaka Desk
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default function PaymentMethods() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-slate-50 pt-36 pb-24 px-6 flex items-center justify-center">
                    <Loader2 size={40} className="text-primary animate-spin" />
                </div>
            }
        >
            <PaymentMethodsContent />
        </Suspense>
    );
}
