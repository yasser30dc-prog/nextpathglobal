"use client";

import { useState, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
    Laptop,
    Globe,
    CheckCircle2,
    Building2,
    Users,
    FileText,
    ArrowRight,
    MessageCircle,
    Phone,
    ShieldCheck,
    Briefcase,
    DollarSign,
    Calendar,
    FileCheck,
    Sparkles,
    UserCheck,
    Clock,
    HelpCircle,
    Download,
    Rocket,
    CreditCard,
    Lock,
    Loader2,
    AlertCircle,
    Plus,
    Minus
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import {
    DE_RANTAU_SERVICE_ID,
    DE_RANTAU_MAIN_MDEC_FEE_MYR,
    DE_RANTAU_DEPENDENT_MDEC_FEE_MYR,
    DE_RANTAU_SERVICE_CHARGE_MYR,
    DE_RANTAU_MAX_DEPENDENTS,
    calculateDeRantauPricing,
} from "@/lib/de-rantau-pricing";
import {
    SupportedCurrency,
    formatStripeAmount,
} from "@/lib/stripe-catalog";

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.5
        }
    }
};

export default function DeRantauDigitalNomadVisa() {
    const [activeTab, setActiveTab] = useState<"freelancer" | "remoteWorker">("freelancer");
    const [currency, setCurrency] = useState<SupportedCurrency>("myr");
    const [dependents, setDependents] = useState<number>(0);
    const [applicantName, setApplicantName] = useState("");
    const [applicantReference, setApplicantReference] = useState("");
    const [isPaying, setIsPaying] = useState(false);
    const [payError, setPayError] = useState<string | null>(null);
    const ref = useRef(null);

    const pricing = calculateDeRantauPricing(dependents, currency);

    const handlePayWithPayPal = async () => {
        setPayError(null);
        setIsPaying(true);

        try {
            const response = await fetch("/api/paypal/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    serviceId: DE_RANTAU_SERVICE_ID,
                    currency,
                    dependents,
                    applicantCategory: activeTab,
                    customerName: applicantName,
                    referenceNote: applicantReference,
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
            setPayError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong with PayPal. Please try again."
            );
            setIsPaying(false);
        }
    };

    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start start", "end start"]
    });

    const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
    const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

    return (
        <div className="min-h-screen bg-white pb-20 overflow-hidden" ref={ref}>
            {/* Hero Section */}
            <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
                {/* Background Image */}
                <div className="absolute inset-0 z-0">
                    <Image
                        src="/assets/de-rantau/digital-nomad-cover.jpg"
                        alt="DE Rantau Digital Nomad Visa Malaysia - Work remotely in Malaysia"
                        fill
                        className="object-cover"
                        priority
                        sizes="100vw"
                        quality={90}
                    />
                </div>
                {/* Dark Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black/85 z-[1]" />
                
                {/* Decorative blur accents */}
                <motion.div
                    style={{ y, opacity }}
                    className="absolute top-20 right-20 w-[500px] h-[500px] bg-gradient-to-br from-blue-500/20 to-primary/20 rounded-full blur-[120px] z-[2]"
                />
                <motion.div
                    style={{ y }}
                    className="absolute bottom-10 left-10 w-72 h-72 bg-emerald-500/15 rounded-full blur-[100px] z-[2]"
                />

                <div className="container mx-auto px-6 relative z-10 pt-32 pb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="text-center max-w-5xl mx-auto"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2, duration: 0.5 }}
                            className="inline-flex items-center gap-2 py-2 px-5 rounded-full bg-white/15 border border-white/20 text-white font-semibold text-sm mb-8 backdrop-blur-md shadow-inner"
                        >
                            <Laptop size={18} className="text-secondary" />
                            <span>Malaysia Digital Nomad Pass</span>
                        </motion.div>

                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold mb-6 text-white drop-shadow-lg leading-tight tracking-tight">
                            DE Rantau / <span className="text-secondary">Digital Nomad Visa</span>
                        </h1>

                        <p className="text-lg md:text-2xl text-white/90 mb-10 leading-relaxed max-w-3xl mx-auto drop-shadow-md font-light">
                            Live, travel, and work remotely in Malaysia for up to 4 years under MDEC&apos;s Enhanced DE Rantau Nomad Pass Framework (effective December 1, 2026) for digital and non-digital professionals worldwide.
                        </p>

                        <div className="flex flex-col sm:flex-row flex-wrap gap-4 justify-center items-center">
                            <a
                                href="#pay-online"
                                className="w-full sm:w-auto bg-[#FFC439] hover:bg-[#f2b82e] text-[#003087] font-extrabold py-4 px-8 rounded-full transition-all shadow-xl hover:-translate-y-1 flex items-center justify-center gap-2 text-lg"
                            >
                                <CreditCard size={20} />
                                <span>Pay &amp; Apply Online (RM {(DE_RANTAU_MAIN_MDEC_FEE_MYR + DE_RANTAU_SERVICE_CHARGE_MYR).toLocaleString("en-MY")})</span>
                            </a>
                            <a
                                href="https://wa.me/601116695249"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-white font-bold py-4 px-8 rounded-full transition-all shadow-xl hover:shadow-primary/30 hover:-translate-y-1 flex items-center justify-center gap-2 text-lg"
                            >
                                <MessageCircle size={22} />
                                Consult an Expert
                            </a>
                            <Link
                                href="#eligibility"
                                className="w-full sm:w-auto bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/30 font-bold py-4 px-8 rounded-full transition-all hover:shadow-md flex items-center justify-center gap-2 text-lg"
                            >
                                View Eligibility Criteria
                            </Link>
                        </div>
                    </motion.div>
                </div>

                {/* Bottom Fade */}
                <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent z-[3]" />
            </section>

            {/* Quick Highlights Bar */}
            <section className="py-10 bg-gradient-to-r from-gray-50 via-blue-50/50 to-gray-50 border-y border-gray-100 relative z-10">
                <div className="container mx-auto px-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
                        <div className="p-4 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center">
                            <Clock className="text-primary mb-2" size={32} />
                            <h4 className="font-bold text-gray-900 text-lg">Pass Validity</h4>
                            <p className="text-sm text-gray-600">3–12 months (Renewable up to 4 years)</p>
                        </div>
                        <div className="p-4 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center">
                            <Globe className="text-primary mb-2" size={32} />
                            <h4 className="font-bold text-gray-900 text-lg">Work Remotely</h4>
                            <p className="text-sm text-gray-600">Serve foreign or Malaysian clients freely</p>
                        </div>
                        <div className="p-4 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center">
                            <Users className="text-primary mb-2" size={32} />
                            <h4 className="font-bold text-gray-900 text-lg">Bring Family</h4>
                            <p className="text-sm text-gray-600">Spouse, children & parents eligible</p>
                        </div>
                        <div className="p-4 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center">
                            <DollarSign className="text-primary mb-2" size={32} />
                            <h4 className="font-bold text-gray-900 text-lg">Income Threshold</h4>
                            <p className="text-sm text-gray-600">USD 36k/yr (Tech) | USD 60k/yr (Non-Tech)</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Category Selection Section (Screenshot 2) */}
            <section className="py-20 bg-white">
                <div className="container mx-auto px-6">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <span className="text-primary font-bold tracking-wider uppercase text-sm mb-2 block">
                            Application Categories
                        </span>
                        <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">
                            Please select your category before proceeding with your application
                        </h2>
                        <p className="text-gray-600 text-lg">
                            The DE Rantau Nomad Pass classifies applicants into two distinct remote working streams. Select below to filter requirements:
                        </p>
                    </div>

                    {/* Interactive Radio Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                        {/* Freelancer Card */}
                        <div
                            onClick={() => setActiveTab("freelancer")}
                            className={`cursor-pointer p-8 rounded-3xl border-2 transition-all duration-300 relative ${
                                activeTab === "freelancer"
                                    ? "border-primary bg-primary/5 shadow-xl scale-[1.02]"
                                    : "border-gray-200 bg-gray-50/50 hover:border-gray-300 hover:bg-white"
                            }`}
                        >
                            <div className="flex items-start gap-4 mb-4">
                                <div
                                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center mt-1 shrink-0 transition-all ${
                                        activeTab === "freelancer"
                                            ? "border-primary bg-primary text-white"
                                            : "border-gray-400 bg-white"
                                    }`}
                                >
                                    {activeTab === "freelancer" && (
                                        <div className="w-3 h-3 bg-white rounded-full" />
                                    )}
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-gray-900 mb-1">
                                        Digital Freelancer / Independent Contractor
                                    </h3>
                                    <span className="inline-block px-3 py-1 bg-blue-100 text-primary font-semibold text-xs rounded-full">
                                        Project-Based Remote Work
                                    </span>
                                </div>
                            </div>
                            <hr className="my-4 border-gray-200" />
                            <p className="text-gray-700 leading-relaxed text-base">
                                <strong>Digital freelancers / independent contractors</strong> are individuals who perform work remotely on a freelance and project basis with no attachment to a specific company or location.
                            </p>
                        </div>

                        {/* Remote Worker Card */}
                        <div
                            onClick={() => setActiveTab("remoteWorker")}
                            className={`cursor-pointer p-8 rounded-3xl border-2 transition-all duration-300 relative ${
                                activeTab === "remoteWorker"
                                    ? "border-primary bg-primary/5 shadow-xl scale-[1.02]"
                                    : "border-gray-200 bg-gray-50/50 hover:border-gray-300 hover:bg-white"
                            }`}
                        >
                            <div className="flex items-start gap-4 mb-4">
                                <div
                                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center mt-1 shrink-0 transition-all ${
                                        activeTab === "remoteWorker"
                                            ? "border-primary bg-primary text-white"
                                            : "border-gray-400 bg-white"
                                    }`}
                                >
                                    {activeTab === "remoteWorker" && (
                                        <div className="w-3 h-3 bg-white rounded-full" />
                                    )}
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-gray-900 mb-1">
                                        Remote Worker
                                    </h3>
                                    <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 font-semibold text-xs rounded-full">
                                        Company Employee
                                    </span>
                                </div>
                            </div>
                            <hr className="my-4 border-gray-200" />
                            <p className="text-gray-700 leading-relaxed text-base">
                                <strong>Remote workers</strong> are individuals who are employees of a company who have a flexible working arrangement that allows them to work remotely.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Eligibility Criteria Section (Screenshot 3) */}
            <section id="eligibility" className="py-20 bg-gray-50">
                <div className="container mx-auto px-6">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <span className="text-primary font-bold tracking-wider uppercase text-sm mb-2 block">
                            Requirements & Qualifications
                        </span>
                        <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-4">
                            Eligibility Criteria
                        </h2>
                        <p className="text-gray-600 text-lg">
                            Review the key eligibility standards for foreign digital nomads applying for the DE Rantau Pass.
                        </p>
                    </div>

                    {/* Table View */}
                    <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-200">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-primary text-white">
                                        <th className="py-5 px-6 font-bold text-lg w-1/4 border-r border-blue-800">
                                            Criteria
                                        </th>
                                        <th className="py-5 px-8 font-bold text-lg text-center" colSpan={2}>
                                            Foreign Digital Nomad
                                        </th>
                                    </tr>
                                    <tr className="bg-blue-900 text-white border-b border-blue-800 text-sm">
                                        <th className="py-3 px-6 font-medium border-r border-blue-800">
                                            Category
                                        </th>
                                        <th className="py-3 px-6 font-medium text-center border-r border-blue-800 w-3/8">
                                            Digital Freelancer / Independent Contractor
                                        </th>
                                        <th className="py-3 px-6 font-medium text-center w-3/8">
                                            Remote Worker
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 text-gray-800 text-sm md:text-base">
                                    {/* Row 1: Type of Nomad */}
                                    <tr className="hover:bg-blue-50/40 transition-colors">
                                        <td className="py-6 px-6 font-bold text-gray-900 bg-gray-50/80 border-r border-gray-200">
                                            Type of Digital Nomad
                                        </td>
                                        <td className="py-6 px-6 border-r border-gray-200">
                                            Digital freelancer, independent contractor
                                        </td>
                                        <td className="py-6 px-6">
                                            Remote worker i.e. employee of a company but not required to physically be in the office
                                        </td>
                                    </tr>

                                    {/* Row 2: Domain of Profession */}
                                    <tr className="hover:bg-blue-50/40 transition-colors">
                                        <td className="py-6 px-6 font-bold text-gray-900 bg-gray-50/80 border-r border-gray-200">
                                            Domain of Profession
                                        </td>
                                        <td className="py-6 px-6 border-r border-gray-200" colSpan={2}>
                                            <div className="space-y-4">
                                                <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100">
                                                    <h5 className="font-bold text-primary text-base mb-1 underline">
                                                        Digital Professional
                                                    </h5>
                                                    <p className="text-gray-700 leading-relaxed text-sm">
                                                        Digital freelancer, independent contractor, and remote worker whom are IT & digital professionals in various domains i.e. software engineers, backend engineers, UX, UI, cloud, cybersecurity, blockchain, AI (Artificial Intelligence), machine learning, data-related etc., digital marketing, digital content development etc.
                                                    </p>
                                                </div>

                                                <div className="p-4 rounded-xl bg-purple-50/60 border border-purple-100">
                                                    <h5 className="font-bold text-purple-900 text-base mb-1 underline">
                                                        Non-Digital Professional
                                                    </h5>
                                                    <p className="text-gray-700 leading-relaxed text-sm">
                                                        Chief Executive Officer (Founder/Managing Director/President), Chief Operations Officer, Business Development (Growth Manager), Marketing Manager, Chief Financial Officer, Finance Manager/Accountant, Sales Manager, Customer Success Manager, Human Resources Manager, Legal Counsel, Public Relation Manager, Consultant, Customer Service Manager/Customer Service Representative/ Customer Success Specialist, Communication & Public Relations Manager, Administration Manager, Technical Writer, Tax Specialist, Tax Accountant, Production Manager, Supply Chain Manager etc.
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>

                                    {/* Row 3: Proof of Work */}
                                    <tr className="hover:bg-blue-50/40 transition-colors">
                                        <td className="py-6 px-6 font-bold text-gray-900 bg-gray-50/80 border-r border-gray-200">
                                            Proof of Work
                                        </td>
                                        <td className="py-6 px-6 border-r border-gray-200">
                                            <ul className="space-y-2 list-disc list-inside text-gray-700">
                                                <li>Active project contract.</li>
                                                <li>Contract duration &gt; 3 months, can be multiple contracts.</li>
                                                <li>Clientele is foreign / Malaysian based companies.</li>
                                            </ul>
                                        </td>
                                        <td className="py-6 px-6">
                                            <ul className="space-y-2 list-disc list-inside text-gray-700">
                                                <li>Active employment contract.</li>
                                                <li>Contract duration &gt; 3 months.</li>
                                                <li>Employer is foreign / non-Malaysian based companies.</li>
                                            </ul>
                                        </td>
                                    </tr>

                                    {/* Row 4: Annual Income */}
                                    <tr className="hover:bg-blue-50/40 transition-colors">
                                        <td className="py-6 px-6 font-bold text-gray-900 bg-gray-50/80 border-r border-gray-200">
                                            Annual Income
                                        </td>
                                        <td className="py-6 px-6 border-r border-gray-200" colSpan={2}>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                                                    <span className="block text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1">
                                                        Digital / Tech Professional
                                                    </span>
                                                    <span className="text-2xl font-black text-emerald-700">
                                                        USD 36,000
                                                    </span>
                                                    <span className="block text-xs font-semibold text-emerald-700 mt-0.5">
                                                        (~5,050,000 BDT / year)
                                                    </span>
                                                    <span className="block text-xs text-emerald-600 mt-1">
                                                        Minimum annual income (USD 3,000/month)
                                                    </span>
                                                </div>
                                                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-center">
                                                    <span className="block text-xs font-bold uppercase tracking-wider text-amber-800 mb-1">
                                                        Non-Digital / Non-Tech Professional
                                                    </span>
                                                    <span className="text-2xl font-black text-amber-700">
                                                        USD 60,000
                                                    </span>
                                                    <span className="block text-xs font-semibold text-amber-700 mt-0.5">
                                                        (~8,420,000 BDT / year)
                                                    </span>
                                                    <span className="block text-xs text-amber-600 mt-1">
                                                        Minimum annual income (USD 5,000/month)
                                                    </span>
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-3 text-center">
                                                Updated under MDEC&apos;s Enhanced DE Rantau Nomad Pass Framework (effective December 1, 2026) — applies to both new applications and renewals.
                                            </p>
                                        </td>
                                    </tr>

                                    {/* Row 5: Official MDEC Fees & Dependents */}
                                    <tr className="hover:bg-blue-50/40 transition-colors">
                                        <td className="py-6 px-6 font-bold text-gray-900 bg-gray-50/80 border-r border-gray-200">
                                            Official MDEC Fee &amp; Dependents
                                        </td>
                                        <td className="py-6 px-6 border-r border-gray-200" colSpan={2}>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
                                                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                                                    <span className="font-bold text-gray-900 block mb-1">Official MDEC Fees &amp; Service Charge:</span>
                                                    <p>Main Applicant MDEC Fee: <strong>RM 1,080 (~32,400 BDT)</strong> (RM 1,000 + 8% SST)</p>
                                                    <p>Each Dependent MDEC Fee: <strong>RM 540 (~16,200 BDT)</strong> (RM 500 + 8% SST)</p>
                                                    <p className="mt-1">NextPath Global Service Charge: <strong>RM 500</strong></p>
                                                    <a
                                                        href="#pay-online"
                                                        className="inline-flex items-center gap-1 text-primary font-bold text-xs mt-2 hover:underline"
                                                    >
                                                        Calculate total &amp; pay online with PayPal <ArrowRight size={13} />
                                                    </a>
                                                </div>
                                                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                                                    <span className="font-bold text-gray-900 block mb-1">Eligible Dependents &amp; Validity:</span>
                                                    <p>Legal spouse, children under 18, disabled children, and biological parents of main applicant.</p>
                                                    <p className="text-xs text-gray-500 mt-1">Initial 3–12 months pass; renewable up to 48 months (4 years) total under MDEC&apos;s Enhanced Framework (Renewal Eligibility Report required from Year 3).</p>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>

            {/* Basic Checklist / Mandatory Documents Section (Screenshot 4) */}
            <section className="py-20 bg-white">
                <div className="container mx-auto px-6">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <span className="text-primary font-bold tracking-wider uppercase text-sm mb-2 block">
                            Document Requirements
                        </span>
                        <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-4">
                            Basic Checklist
                        </h2>
                        <p className="text-gray-700 font-semibold text-lg uppercase tracking-wide">
                            MANDATORY DOCUMENTS FOR SUBMISSION DE RANTAU NOMAD PASS
                        </p>
                    </div>

                    {/* Category Switcher Tabs for Document Checklist */}
                    <div className="flex justify-center mb-10">
                        <div className="bg-gray-100 p-1.5 rounded-2xl flex max-w-md w-full border border-gray-200">
                            <button
                                onClick={() => setActiveTab("freelancer")}
                                className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all ${
                                    activeTab === "freelancer"
                                        ? "bg-primary text-white shadow-md"
                                        : "text-gray-600 hover:text-gray-900"
                                }`}
                            >
                                Freelancer / Contractor
                            </button>
                            <button
                                onClick={() => setActiveTab("remoteWorker")}
                                className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all ${
                                    activeTab === "remoteWorker"
                                        ? "bg-primary text-white shadow-md"
                                        : "text-gray-600 hover:text-gray-900"
                                }`}
                            >
                                Remote Worker
                            </button>
                        </div>
                    </div>

                    {/* Dual Column / Active Tab Display */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
                        {/* Freelancer Column */}
                        <div
                            className={`bg-gradient-to-b from-blue-50/50 to-white p-8 rounded-3xl border-2 transition-all ${
                                activeTab === "freelancer"
                                    ? "border-primary ring-2 ring-primary/20 shadow-xl"
                                    : "border-gray-200 opacity-80"
                            }`}
                        >
                            <div className="bg-primary text-white p-4 rounded-2xl mb-6">
                                <h3 className="text-xl font-bold mb-1">
                                    Digital Freelancer / Independent Contractor
                                </h3>
                                <p className="text-xs text-blue-100">
                                    Digital freelancers / Independent contractors are individuals who perform work remotely on a freelance and project basis with no attachment to specific company or location.
                                </p>
                            </div>

                            <ul className="space-y-4">
                                {[
                                    "Passport all pages (must have a minimum of 6 empty pages and at least 14 months remaining validity)",
                                    "Passport-sized photograph (35 × 45 mm, white background)",
                                    "Latest CV",
                                    "Latest 3 months bank statement",
                                    "Latest 3 months income statement or latest tax returns",
                                    "Latest 3 months sales or service invoices",
                                    "A valid project contract with a contract period of 3 months or more (combination of contracts from multiple companies will also be accepted)",
                                    "Applicant's portfolio, accolades, or awards received (for the main applicant)",
                                    "Personal bond (to fill out the prescribed form — can be submitted after approval)",
                                    "Letter of good conduct (issued by authority body in respective country or current residence)",
                                    "Highest education certificate",
                                    "Medical insurance enrolment certificate valid in Malaysia (must also cover dependent, if any — can be submitted after approval)",
                                    "Inland Revenue Board of Malaysia tax registration slip",
                                    "Dependent documents (if applicable): dependent's passport copy, relationship with the applicant, dependent's contact number, email ID, residential address, and professional documents"
                                ].map((item, index) => (
                                    <li key={index} className="flex items-start gap-3 p-3 bg-white rounded-xl border border-gray-100 shadow-sm">
                                        <CheckCircle2 className="text-primary shrink-0 mt-0.5" size={20} />
                                        <span className="text-gray-800 text-sm font-medium">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Remote Worker Column */}
                        <div
                            className={`bg-gradient-to-b from-purple-50/50 to-white p-8 rounded-3xl border-2 transition-all ${
                                activeTab === "remoteWorker"
                                    ? "border-primary ring-2 ring-primary/20 shadow-xl"
                                    : "border-gray-200 opacity-80"
                            }`}
                        >
                            <div className="bg-blue-900 text-white p-4 rounded-2xl mb-6">
                                <h3 className="text-xl font-bold mb-1">
                                    Remote Worker
                                </h3>
                                <p className="text-xs text-purple-100">
                                    Remote workers are individuals who are employees of a company who have a flexible working arrangement that allows them to work remotely.
                                </p>
                            </div>

                            <ul className="space-y-4">
                                {[
                                    "Passport all pages (must have a minimum of 6 empty pages and at least 14 months remaining validity)",
                                    "Passport-sized photograph (35 × 45 mm, white background)",
                                    "Latest CV",
                                    "Latest 3 months bank statement",
                                    "Latest 3 months income statement or latest tax returns",
                                    "Latest 3 months payslip",
                                    "A valid employment contract with a contract period of 3 months or more",
                                    "Letter of good conduct (issued by authority body in respective country or current residence)",
                                    "Personal bond (to fill out the prescribed form — can be submitted after approval)",
                                    "Highest education certificate",
                                    "Medical insurance enrolment certificate valid in Malaysia (must also cover dependent, if any — can be submitted after approval)",
                                    "Inland Revenue Board of Malaysia tax registration slip",
                                    "Dependent documents (if applicable): dependent's passport copy, relationship with the applicant, dependent's contact number, email ID, residential address, and professional documents"
                                ].map((item, index) => (
                                    <li key={index} className="flex items-start gap-3 p-3 bg-white rounded-xl border border-gray-100 shadow-sm">
                                        <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={20} />
                                        <span className="text-gray-800 text-sm font-medium">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            {/* Ready-to-Pay DE Rantau PayPal Checkout Section */}
            <section id="pay-online" className="py-20 bg-slate-50 border-y border-gray-200 scroll-mt-24">
                <div className="container mx-auto px-6">
                    <div className="text-center max-w-3xl mx-auto mb-12">
                        <span className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-blue-50 text-primary font-bold text-xs uppercase tracking-wider mb-3 border border-blue-100">
                            <Lock size={14} />
                            Ready-to-Pay Online Checkout
                        </span>
                        <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-4">
                            Pay Your DE Rantau Fees Online via PayPal
                        </h2>
                        <p className="text-gray-600 text-base md:text-lg">
                            Transparent all-in upfront pricing covering official MDEC processing fees (incl. 8% SST) and NextPath Global&apos;s RM {DE_RANTAU_SERVICE_CHARGE_MYR.toLocaleString("en-MY")} end-to-end service charge. Pay securely worldwide in <strong>MYR</strong> or <strong>USD</strong>.
                        </p>
                    </div>

                    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* Left Column: Application Options & Details */}
                        <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:p-8 space-y-6">
                            {/* Currency Switcher */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-gray-100">
                                <div>
                                    <h3 className="text-lg font-extrabold text-gray-900">
                                        1. Choose Payment Currency
                                    </h3>
                                    <p className="text-xs text-gray-500">
                                        Pay in Malaysian Ringgit (MYR) or US Dollars (USD) via PayPal
                                    </p>
                                </div>
                                <div className="inline-flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl border border-gray-200 self-start sm:self-auto">
                                    <button
                                        type="button"
                                        onClick={() => setCurrency("myr")}
                                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                                            currency === "myr"
                                                ? "bg-primary text-white shadow-sm"
                                                : "text-gray-600 hover:text-gray-900"
                                        }`}
                                    >
                                        MYR (RM)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setCurrency("usd")}
                                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                                            currency === "usd"
                                                ? "bg-primary text-white shadow-sm"
                                                : "text-gray-600 hover:text-gray-900"
                                        }`}
                                    >
                                        USD ($)
                                    </button>
                                </div>
                            </div>

                            {/* Applicant Category */}
                            <div className="pb-5 border-b border-gray-100">
                                <h3 className="text-lg font-extrabold text-gray-900 mb-3">
                                    2. Applicant Category
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab("freelancer")}
                                        className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                                            activeTab === "freelancer"
                                                ? "border-primary bg-blue-50/70"
                                                : "border-gray-200 hover:border-gray-300 bg-white"
                                        }`}
                                    >
                                        <div className="font-bold text-sm text-gray-900">
                                            Digital Freelancer / Contractor
                                        </div>
                                        <div className="text-xs text-gray-500 mt-0.5">
                                            Project-based remote work
                                        </div>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab("remoteWorker")}
                                        className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                                            activeTab === "remoteWorker"
                                                ? "border-primary bg-blue-50/70"
                                                : "border-gray-200 hover:border-gray-300 bg-white"
                                        }`}
                                    >
                                        <div className="font-bold text-sm text-gray-900">
                                            Remote Worker
                                        </div>
                                        <div className="text-xs text-gray-500 mt-0.5">
                                            Foreign company employee
                                        </div>
                                    </button>
                                </div>
                            </div>

                            {/* Dependents Selector */}
                            <div className="pb-5 border-b border-gray-100">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <h3 className="text-lg font-extrabold text-gray-900">
                                            3. Accompanying Dependents
                                        </h3>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            Spouse, children under 18, or biological parents (+RM {DE_RANTAU_DEPENDENT_MDEC_FEE_MYR} MDEC fee each, incl. 8% SST)
                                        </p>
                                    </div>
                                    <div className="inline-flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl px-2 py-1.5 self-start sm:self-auto">
                                        <button
                                            type="button"
                                            aria-label="Decrease dependents"
                                            onClick={() => setDependents((prev) => Math.max(0, prev - 1))}
                                            disabled={dependents === 0}
                                            className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                        >
                                            <Minus size={16} />
                                        </button>
                                        <span className="w-8 text-center font-extrabold text-lg text-gray-900">
                                            {dependents}
                                        </span>
                                        <button
                                            type="button"
                                            aria-label="Increase dependents"
                                            onClick={() =>
                                                setDependents((prev) =>
                                                    Math.min(DE_RANTAU_MAX_DEPENDENTS, prev + 1)
                                                )
                                            }
                                            disabled={dependents >= DE_RANTAU_MAX_DEPENDENTS}
                                            className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                        >
                                            <Plus size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Optional Applicant Reference Info */}
                            <div className="pb-5 border-b border-gray-100">
                                <h3 className="text-lg font-extrabold text-gray-900 mb-1">
                                    4. Applicant Reference (Optional)
                                </h3>
                                <p className="text-xs text-gray-500 mb-3">
                                    Included on your PayPal order reference and NextPath Global confirmation email
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <input
                                        type="text"
                                        value={applicantName}
                                        onChange={(e) => setApplicantName(e.target.value)}
                                        placeholder="Applicant Full Name"
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:border-primary focus:outline-none"
                                    />
                                    <input
                                        type="text"
                                        value={applicantReference}
                                        onChange={(e) => setApplicantReference(e.target.value)}
                                        placeholder="Passport No. / WhatsApp / Move Date"
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:border-primary focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* What NextPath Global's RM 500 Service Charge Covers */}
                            <div className="rounded-2xl bg-blue-50/70 border border-blue-100 p-5">
                                <h4 className="font-bold text-sm text-primary mb-3 flex items-center gap-2">
                                    <ShieldCheck size={17} />
                                    What&apos;s Included in NextPath Global&apos;s RM {DE_RANTAU_SERVICE_CHARGE_MYR} Service Charge
                                </h4>
                                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-gray-700">
                                    <li className="flex items-start gap-2">
                                        <CheckCircle2 size={15} className="text-primary shrink-0 mt-0.5" />
                                        <span>Eligibility &amp; income threshold pre-screening</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <CheckCircle2 size={15} className="text-primary shrink-0 mt-0.5" />
                                        <span>Document verification &amp; LHDN tax slip guidance</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <CheckCircle2 size={15} className="text-primary shrink-0 mt-0.5" />
                                        <span>End-to-end MDEC portal filing &amp; tracking</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <CheckCircle2 size={15} className="text-primary shrink-0 mt-0.5" />
                                        <span>Dedicated KL &amp; Dhaka WhatsApp advisor support</span>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        {/* Right Column: Live Cost Breakdown & PayPal Checkout */}
                        <div className="lg:col-span-5 bg-white rounded-3xl border-2 border-primary/20 shadow-xl p-6 md:p-8 lg:sticky lg:top-28">
                            <div className="flex items-center justify-between gap-2 mb-5">
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary bg-blue-50 px-3 py-1 rounded-full">
                                    <Sparkles size={13} />
                                    Fee Summary
                                </span>
                                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                                    PayPal Live
                                </span>
                            </div>

                            <h3 className="text-xl font-extrabold text-gray-900 mb-1">
                                DE Rantau Nomad Pass
                            </h3>
                            <p className="text-xs text-gray-500 mb-6">
                                {activeTab === "freelancer"
                                    ? "Digital Freelancer / Independent Contractor"
                                    : "Remote Worker"}{" "}
                                • {dependents === 0 ? "Main Applicant Only" : `Main Applicant + ${dependents} Dependent${dependents > 1 ? "s" : ""}`}
                            </p>

                            {/* Itemized Fees */}
                            <div className="space-y-3.5 text-sm border-y border-gray-100 py-5 mb-5">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <div className="font-semibold text-gray-900">
                                            Official MDEC Processing Fee (Main)
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            RM 1,000 + 8% SST
                                        </div>
                                    </div>
                                    <div className="font-bold text-gray-900 shrink-0">
                                        RM {DE_RANTAU_MAIN_MDEC_FEE_MYR.toLocaleString("en-MY")}
                                    </div>
                                </div>

                                {dependents > 0 && (
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <div className="font-semibold text-gray-900">
                                                Official MDEC Dependent Fee ({dependents} &times; RM {DE_RANTAU_DEPENDENT_MDEC_FEE_MYR})
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                RM 500 + 8% SST per dependent
                                            </div>
                                        </div>
                                        <div className="font-bold text-gray-900 shrink-0">
                                            RM {pricing.dependentsMdecFeeMyr.toLocaleString("en-MY")}
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <div className="font-semibold text-gray-900">
                                            NextPath Global Service Charge
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            Full preparation, filing &amp; advisor support
                                        </div>
                                    </div>
                                    <div className="font-bold text-gray-900 shrink-0">
                                        RM {DE_RANTAU_SERVICE_CHARGE_MYR.toLocaleString("en-MY")}
                                    </div>
                                </div>
                            </div>

                            {/* Total Due Now */}
                            <div className="flex items-baseline justify-between gap-3 mb-6">
                                <div>
                                    <div className="text-sm font-bold text-gray-900">Total Payable Now</div>
                                    <div className="text-xs text-gray-500">
                                        {currency === "myr"
                                            ? `Approx. USD ${pricing.totalUsd.toLocaleString("en-US")}`
                                            : `Equivalent to RM ${pricing.totalMyr.toLocaleString("en-MY")}`}
                                    </div>
                                </div>
                                <div className="text-3xl font-black text-primary">
                                    {formatStripeAmount(pricing.amountInMinorUnits, currency)}
                                </div>
                            </div>

                            {payError && (
                                <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-2.5 text-xs">
                                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                                    <span>{payError}</span>
                                </div>
                            )}

                            {/* Official PayPal Checkout Button */}
                            <button
                                type="button"
                                onClick={handlePayWithPayPal}
                                disabled={isPaying}
                                className="w-full py-4 px-6 rounded-full bg-[#FFC439] hover:bg-[#f2b82e] text-[#003087] font-extrabold text-base transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {isPaying ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Redirecting to PayPal...
                                    </>
                                ) : (
                                    <>
                                        <span>
                                            Pay {formatStripeAmount(pricing.amountInMinorUnits, currency)} with
                                        </span>
                                        <span className="italic font-black tracking-tight text-lg">
                                            <span className="text-[#003087]">Pay</span>
                                            <span className="text-[#0070BA]">Pal</span>
                                        </span>
                                    </>
                                )}
                            </button>

                            <div className="mt-4 flex items-center justify-center gap-4 text-[11px] text-gray-500 font-medium">
                                <span className="inline-flex items-center gap-1">
                                    <Lock size={12} className="text-primary" />
                                    PayPal Protected
                                </span>
                                <span>•</span>
                                <span>PayPal Balance &amp; Cards</span>
                                <span>•</span>
                                <span>Instant Receipt</span>
                            </div>

                            <p className="mt-5 pt-4 border-t border-gray-100 text-[11px] text-gray-500 leading-relaxed">
                                <strong>Important Note:</strong> Official MDEC processing fees (RM 1,080 main / RM 540 per dependent, incl. 8% SST) are non-refundable once submitted. Separate Malaysian Immigration Department (JIM) pass endorsement fees (typically RM 90 per 3 months / RM 360 per 12-month pass) and any applicable visa or personal bond fees are payable directly upon approval.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* MTEP Discovery Section */}
            <section className="py-16 bg-gradient-to-r from-blue-900 via-indigo-950 to-gray-900 text-white relative overflow-hidden">
                <div className="container mx-auto px-6 relative z-10">
                    <div className="max-w-5xl mx-auto bg-white/10 backdrop-blur-md rounded-3xl p-8 md:p-12 border border-white/20 flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="space-y-4 max-w-2xl">
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-secondary text-gray-950 rounded-full text-xs font-black uppercase tracking-wider">
                                <Rocket size={14} />
                                Startup Visa Pathway
                            </div>
                            <h3 className="text-2xl md:text-3xl font-extrabold text-white">
                                Looking to Launch a Tech Startup or Register a Company?
                            </h3>
                            <p className="text-white/80 text-base leading-relaxed">
                                While DE Rantau is designed for remote freelancers without local business registration, the <strong>Malaysia Tech Entrepreneur Programme (MTEP)</strong> empowers founders to establish 100% foreign-owned digital companies in Malaysia with <strong>1-Year to 5-Year residence passes</strong>.
                            </p>
                        </div>
                        <div className="shrink-0 w-full md:w-auto">
                            <Link
                                href="/services/mtep"
                                className="w-full md:w-auto bg-secondary hover:bg-yellow-400 text-gray-950 font-extrabold py-4 px-8 rounded-full transition-all shadow-xl hover:shadow-yellow-400/20 text-base flex items-center justify-center gap-2"
                            >
                                <span>Explore MTEP Pass</span>
                                <ArrowRight size={18} />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Comprehensive CTA Section with Contact Numbers */}
            <section className="py-20 bg-gradient-to-br from-primary via-blue-900 to-gray-900 text-white relative overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

                <div className="container mx-auto px-6 relative z-10">
                    <div className="max-w-4xl mx-auto text-center mb-12">
                        <span className="inline-block py-1.5 px-4 rounded-full bg-white/10 text-secondary text-sm font-bold mb-4 backdrop-blur-md border border-white/10">
                            Start Your Application Today
                        </span>
                        <h2 className="text-3xl md:text-5xl font-extrabold mb-6">
                            Ready to Apply for the DE Rantau Digital Nomad Visa?
                        </h2>
                        <p className="text-lg md:text-xl text-blue-100 leading-relaxed">
                            NextPath Global provides full end-to-end guidance, document preparation, tax registration assistance, and MDEC submission support for your seamless relocation to Malaysia.
                        </p>
                    </div>

                    {/* Direct Contact Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-12">
                        <a
                            href="https://wa.me/601116695249"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md p-6 rounded-2xl text-center transition-all hover:-translate-y-1 group"
                        >
                            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white shadow-lg">
                                <MessageCircle size={24} />
                            </div>
                            <h4 className="font-bold text-lg mb-1">Corporate Office</h4>
                            <p className="text-secondary font-mono font-bold text-lg mb-2">+60 11 1669 5249</p>
                            <span className="text-xs text-blue-200 group-hover:underline flex items-center justify-center gap-1">
                                Chat on WhatsApp <ArrowRight size={14} />
                            </span>
                        </a>

                        <a
                            href="https://wa.me/60172965249"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md p-6 rounded-2xl text-center transition-all hover:-translate-y-1 group"
                        >
                            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white shadow-lg">
                                <MessageCircle size={24} />
                            </div>
                            <h4 className="font-bold text-lg mb-1">Client Relations</h4>
                            <p className="text-secondary font-mono font-bold text-lg mb-2">+60 17 296 5249</p>
                            <span className="text-xs text-blue-200 group-hover:underline flex items-center justify-center gap-1">
                                Chat on WhatsApp <ArrowRight size={14} />
                            </span>
                        </a>

                        <a
                            href="https://wa.me/601125368220"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md p-6 rounded-2xl text-center transition-all hover:-translate-y-1 group"
                        >
                            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white shadow-lg">
                                <MessageCircle size={24} />
                            </div>
                            <h4 className="font-bold text-lg mb-1">Advisory Desk</h4>
                            <p className="text-secondary font-mono font-bold text-lg mb-2">+60 11 2536 8220</p>
                            <span className="text-xs text-blue-200 group-hover:underline flex items-center justify-center gap-1">
                                Chat on WhatsApp <ArrowRight size={14} />
                            </span>
                        </a>
                    </div>

                    <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                        <Link
                            href="/book-appointment"
                            className="bg-secondary hover:bg-yellow-400 text-gray-900 font-extrabold py-4 px-8 rounded-full transition-all shadow-xl hover:shadow-yellow-400/20 text-lg flex items-center gap-2"
                        >
                            <Calendar size={20} />
                            Book Appointment Now
                        </Link>
                        <Link
                            href="/contact"
                            className="bg-white/10 hover:bg-white/20 text-white font-bold py-4 px-8 rounded-full border border-white/30 transition-all text-lg"
                        >
                            Submit Online Inquiry
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
