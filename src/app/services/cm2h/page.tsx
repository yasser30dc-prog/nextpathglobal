"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import {
    Globe,
    Home,
    ShieldCheck,
    Clock,
    Users,
    Briefcase,
    CheckCircle2,
    FileCheck,
    Building2,
    Landmark,
    Calendar,
    MessageCircle,
    Mail,
    ArrowRight,
    AlertTriangle,
    ChevronDown,
    Award,
    Sparkles,
    Compass,
    MapPin,
    Scale,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const whyChooseItems = [
    {
        number: "01",
        title: "Low entry point",
        description:
            "Start from a one-time US$50,000 contribution, or buy approved property from US$100,000.",
        icon: Landmark,
    },
    {
        number: "02",
        title: "10-year visa, no minimum stay",
        description:
            "Live in Cambodia full time, or keep it as a back-up residency. Travel in and out freely.",
        icon: Clock,
    },
    {
        number: "03",
        title: "Pathway to citizenship",
        description:
            "After five years on the CM2H visa, you can apply for Cambodian citizenship. Cambodian citizens can own land in their own name.",
        icon: Award,
    },
    {
        number: "04",
        title: "Live, work and do business",
        description:
            "Run a business, invest, study and work in Cambodia (a work permit is required for employment). Cambodia is a US-dollar-based economy and part of the ASEAN market of 680+ million people.",
        icon: Briefcase,
    },
    {
        number: "05",
        title: "Bring your family",
        description:
            "Your spouse can be included in your application, and children can be added as dependents.",
        icon: Users,
    },
];

const programmeAtAGlance = [
    { item: "Visa type", detail: "Long-term residency visa, multiple entry" },
    { item: "Validity", detail: "10 years, renewable" },
    { item: "Minimum stay", detail: "None" },
    { item: "Minimum age", detail: "18" },
    { item: "Dependents", detail: "Spouse and children" },
    { item: "Citizenship", detail: "Eligible to apply after 5 years" },
    {
        item: "Dual citizenship",
        detail: "Cambodia does not require you to give up your current citizenship (see important notes below)",
    },
    {
        item: "Authority",
        detail: "General Department of Immigration, Ministry of Interior, with the Khmer Home Charity Association (KHCA)",
    },
];

const audiences = [
    {
        title: "Investors and business owners",
        description: "Who want a base in a fast-growing ASEAN economy",
        icon: Briefcase,
        accent: "bg-blue-50 text-primary border-blue-100",
    },
    {
        title: "Families",
        description: "Looking for a second residency and long-term security",
        icon: Users,
        accent: "bg-emerald-50 text-emerald-700 border-emerald-100",
    },
    {
        title: "Retirees",
        description: "Who want an affordable, relaxed lifestyle in Southeast Asia",
        icon: Home,
        accent: "bg-amber-50 text-amber-700 border-amber-100",
    },
    {
        title: "Global citizens",
        description: "Who want a back-up residency with no stay requirement",
        icon: Compass,
        accent: "bg-indigo-50 text-indigo-700 border-indigo-100",
    },
];

const eligibilityCriteria = [
    "Are 18 years or older",
    "Hold a valid passport",
    "Have a clean criminal record",
    "Can provide a medical report",
    "Make one of the qualifying investments above",
];

const requiredDocuments = [
    "Passport copy (all pages), valid for at least 18 months",
    "Recent passport-size photos",
    "Police clearance certificate",
    "Medical report",
    "Proof of investment funds",
    "Marriage and birth certificates (if including family members)",
];

const processSteps = [
    {
        step: "01",
        title: "Free consultation",
        description:
            "We check your eligibility and help you choose the right investment option.",
    },
    {
        step: "02",
        title: "Document preparation",
        description: "We prepare, review and translate your documents.",
    },
    {
        step: "03",
        title: "Investment",
        description:
            "You make your contribution, or we help you choose an approved property.",
    },
    {
        step: "04",
        title: "Application submission",
        description: "Your file is submitted through the official channel.",
    },
    {
        step: "05",
        title: "Visa issued",
        description: "You receive your 10-year CM2H visa.",
    },
    {
        step: "06",
        title: "After approval",
        description:
            "We support you with renewals, adding dependents and, after five years, your citizenship application.",
    },
];

const nextPathHighlights = [
    {
        title: "One dedicated consultant",
        detail: "For your whole journey",
    },
    {
        title: "No hidden fees",
        detail: "Every cost is explained in writing before you pay.",
    },
    {
        title: "Official procedures only",
        detail: "Through authorised channels",
    },
    {
        title: "4,000+ clients served",
        detail: "Across 40+ countries",
    },
    {
        title: "Offices in Kuala Lumpur and Dhaka",
        detail: "In-person, WhatsApp, Zoom & Google Meet support",
    },
];

const faqs = [
    {
        q: "Do I need to live in Cambodia to keep my CM2H visa?",
        a: "No. There is no minimum stay requirement.",
    },
    {
        q: "Can I work in Cambodia with CM2H?",
        a: "Yes. You can run a business and invest. For employment, a work permit is required.",
    },
    {
        q: "Can my family join me?",
        a: "Yes. Your spouse can be included in your application, and children can be added as dependents.",
    },
    {
        q: "When can I apply for Cambodian citizenship?",
        a: "After holding the CM2H visa for five years. Approval is at the discretion of the Cambodian government.",
    },
    {
        q: "Can I buy property with a mortgage?",
        a: "No. For the real estate option, the property must be fully paid.",
    },
    {
        q: "How much does it cost in total?",
        a: "The minimum investment is US$50,000 (contribution) or US$100,000 (property). Government and service fees are extra and are quoted in writing after your free consultation.",
    },
    {
        q: "Is the Cambodian passport good for travel?",
        a: "It gives visa-free or visa-on-arrival access to around 47 destinations, including all ASEAN countries. Its main value is the right to live, own land and do business in Cambodia and across the region.",
    },
];

export default function CM2HPage() {
    const heroRef = useRef(null);
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    const { scrollYProgress } = useScroll({
        target: heroRef,
        offset: ["start start", "end start"],
    });

    const y = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);

    return (
        <div className="min-h-screen bg-white pb-20 overflow-hidden" ref={heroRef}>
            {/* Hero Section */}
            <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <Image
                        src="/assets/cm2h/cm2h-hero.jpg"
                        alt="Phnom Penh skyline along the Mekong River at golden hour - Cambodia My Second Home (CM2H)"
                        fill
                        className="object-cover"
                        priority
                        sizes="100vw"
                        quality={90}
                    />
                </div>
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/60 to-slate-950/85 z-[1]" />

                <motion.div
                    style={{ y }}
                    className="absolute top-20 right-20 w-[460px] h-[460px] bg-primary/25 rounded-full blur-[120px] z-[2]"
                />
                <motion.div
                    style={{ y }}
                    className="absolute bottom-10 left-10 w-72 h-72 bg-secondary/20 rounded-full blur-[100px] z-[2]"
                />

                <div className="container mx-auto px-6 relative z-10 pt-32 pb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 28 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.75, ease: "easeOut" }}
                        className="text-center max-w-5xl mx-auto"
                    >
                        <div className="inline-flex items-center gap-2 py-2 px-5 rounded-full bg-white/15 border border-white/20 text-white font-semibold text-sm mb-7 backdrop-blur-md">
                            <Home size={17} className="text-secondary" />
                            <span>Official Residency-by-Investment Programme</span>
                        </div>

                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold mb-4 text-white drop-shadow-lg leading-tight tracking-tight">
                            Cambodia My Second Home{" "}
                            <span className="text-secondary">(CM2H)</span>
                        </h1>

                        <p className="text-xl md:text-2xl font-semibold text-secondary/95 mb-5 drop-shadow">
                            Your 10-year home in Cambodia, with a pathway to citizenship
                        </p>

                        <p className="text-base md:text-lg text-white/90 mb-4 leading-relaxed max-w-3xl mx-auto">
                            Cambodia My Second Home (CM2H) is Cambodia&apos;s official residency-by-investment programme, approved by the Ministry of Interior. It gives you a 10-year renewable, multiple-entry visa. After five years you can apply for Cambodian citizenship.
                        </p>

                        <p className="text-base md:text-lg text-white/80 mb-10 leading-relaxed max-w-3xl mx-auto">
                            With one of the lowest entry points in Asia and no minimum stay, CM2H is a smart &ldquo;Plan B&rdquo; residency for investors, entrepreneurs, retirees and families.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                            <Link
                                href="/book-appointment"
                                className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-white font-bold py-4 px-8 rounded-full transition-all shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 flex items-center justify-center gap-2 text-lg"
                            >
                                <Calendar size={20} />
                                Book a Free Consultation
                            </Link>
                            <a
                                href="https://wa.me/601116695249?text=Hello%20NextPath%20Global!%20I%20would%20like%20to%20enquire%20about%20the%20Cambodia%20My%20Second%20Home%20(CM2H)%20programme."
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full sm:w-auto bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold py-4 px-8 rounded-full transition-all shadow-xl hover:-translate-y-0.5 flex items-center justify-center gap-2 text-lg"
                            >
                                <MessageCircle size={20} />
                                WhatsApp Us
                            </a>
                        </div>
                    </motion.div>
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent z-[3]" />
            </section>

            {/* Quick Highlights Bar */}
            <section className="py-10 bg-gradient-to-r from-gray-50 via-blue-50/50 to-gray-50 border-y border-gray-100 relative z-10">
                <div className="container mx-auto px-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center max-w-6xl mx-auto">
                        <div className="p-5 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center">
                            <Landmark className="text-primary mb-2" size={30} />
                            <h2 className="font-extrabold text-gray-900 text-lg">From US$50,000</h2>
                            <p className="text-sm text-gray-600">One-time contribution or US$100k property</p>
                        </div>
                        <div className="p-5 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center">
                            <Clock className="text-primary mb-2" size={30} />
                            <h2 className="font-extrabold text-gray-900 text-lg">10-Year Visa</h2>
                            <p className="text-sm text-gray-600">Renewable, multiple-entry residency</p>
                        </div>
                        <div className="p-5 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center">
                            <Globe className="text-primary mb-2" size={30} />
                            <h2 className="font-extrabold text-gray-900 text-lg">No Minimum Stay</h2>
                            <p className="text-sm text-gray-600">Live full time or keep as Plan B</p>
                        </div>
                        <div className="p-5 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center">
                            <Award className="text-primary mb-2" size={30} />
                            <h2 className="font-extrabold text-gray-900 text-lg">5-Year Pathway</h2>
                            <p className="text-sm text-gray-600">Eligible to apply for citizenship</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Choose CM2H Section with Editorial Photo */}
            <section className="py-20 bg-white">
                <div className="container mx-auto px-6 max-w-6xl">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        <div className="lg:col-span-7">
                            <span className="text-primary font-bold tracking-wider uppercase text-sm mb-2 block">
                                Key Advantages
                            </span>
                            <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-8">
                                Why Choose CM2H?
                            </h2>

                            <div className="space-y-4">
                                {whyChooseItems.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <motion.div
                                            key={item.number}
                                            initial={{ opacity: 0, y: 16 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{ once: true, margin: "-40px" }}
                                            transition={{ duration: 0.4 }}
                                            className="p-5 rounded-2xl bg-slate-50 border border-gray-100 hover:border-primary/30 hover:bg-white hover:shadow-md transition-all flex items-start gap-4"
                                        >
                                            <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                                <Icon size={22} />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-gray-900 mb-1">
                                                    {item.title}
                                                </h3>
                                                <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                                                    {item.description}
                                                </p>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="lg:col-span-5">
                            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-gray-200 aspect-[4/4.6]">
                                <Image
                                    src="/assets/cm2h/cm2h-lifestyle.jpg"
                                    alt="International investors and professionals in Phnom Penh financial district, Cambodia"
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 1024px) 100vw, 42vw"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                                    <span className="inline-block text-xs font-bold uppercase tracking-wider bg-secondary text-gray-950 px-3 py-1 rounded-full mb-2">
                                        ASEAN Growth Hub
                                    </span>
                                    <p className="text-sm font-medium text-white/90 leading-relaxed">
                                        Operate in a US-dollar-based economy with direct access to ASEAN&apos;s 680+ million consumer market.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Investment Options Section */}
            <section id="investment-options" className="py-20 bg-slate-50 border-y border-gray-200">
                <div className="container mx-auto px-6 max-w-6xl">
                    <div className="text-center max-w-3xl mx-auto mb-14">
                        <span className="text-primary font-bold tracking-wider uppercase text-sm mb-2 block">
                            Qualifying Routes
                        </span>
                        <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-4">
                            Investment Options
                        </h2>
                        <p className="text-gray-600 text-lg">
                            Choose between a streamlined one-time contribution or a government-approved Cambodian real estate investment.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
                        {/* Option 1: Contribution */}
                        <div className="bg-white rounded-3xl border-2 border-primary/25 shadow-lg p-8 flex flex-col justify-between relative overflow-hidden">
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-5">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-blue-50 text-primary px-3 py-1.5 rounded-full">
                                        <Sparkles size={14} />
                                        Option 1
                                    </span>
                                    <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
                                        Fastest &amp; Simplest Route
                                    </span>
                                </div>

                                <h3 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">
                                    Contribution
                                </h3>
                                <div className="text-4xl font-black text-primary mb-1">
                                    US$50,000
                                </div>
                                <p className="text-sm font-semibold text-gray-500 mb-6">
                                    One-time qualifying contribution
                                </p>

                                <div className="space-y-4 border-t border-gray-100 pt-6 text-sm md:text-base text-gray-700">
                                    <div className="flex items-start gap-3">
                                        <CheckCircle2 className="text-primary shrink-0 mt-0.5" size={20} />
                                        <div>
                                            <span className="font-bold text-gray-900">What you get: </span>
                                            No property purchase needed
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <CheckCircle2 className="text-primary shrink-0 mt-0.5" size={20} />
                                        <div>
                                            <span className="font-bold text-gray-900">Notes: </span>
                                            Fastest and simplest route
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <CheckCircle2 className="text-primary shrink-0 mt-0.5" size={20} />
                                        <div>
                                            <span className="font-bold text-gray-900">Residency: </span>
                                            10-year renewable, multiple-entry CM2H visa with no minimum stay
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 pt-6 border-t border-gray-100">
                                <Link
                                    href="/book-appointment"
                                    className="w-full py-3.5 px-6 rounded-full bg-primary hover:bg-primary-hover text-white font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2"
                                >
                                    Request Contribution Quote
                                    <ArrowRight size={16} />
                                </Link>
                            </div>
                        </div>

                        {/* Option 2: Real Estate */}
                        <div className="bg-white rounded-3xl border border-gray-200 shadow-lg overflow-hidden flex flex-col justify-between">
                            <div>
                                <div className="relative h-56 w-full">
                                    <Image
                                        src="/assets/cm2h/cm2h-residence.jpg"
                                        alt="Modern luxury condominium residence overlooking the Mekong River in Phnom Penh, Cambodia"
                                        fill
                                        className="object-cover"
                                        sizes="(max-width: 1024px) 100vw, 50vw"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                                    <div className="absolute top-4 left-4">
                                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/90 text-gray-900 px-3 py-1.5 rounded-full shadow">
                                            <Building2 size={14} className="text-primary" />
                                            Option 2
                                        </span>
                                    </div>
                                    <div className="absolute bottom-4 left-4 right-4 text-white">
                                        <h3 className="text-2xl md:text-3xl font-extrabold">
                                            Real Estate
                                        </h3>
                                    </div>
                                </div>

                                <div className="p-8 pb-0">
                                    <div className="text-4xl font-black text-gray-900 mb-1">
                                        US$100,000
                                    </div>
                                    <p className="text-sm font-semibold text-gray-500 mb-6">
                                        Minimum approved property investment
                                    </p>

                                    <div className="space-y-4 border-t border-gray-100 pt-6 text-sm md:text-base text-gray-700">
                                        <div className="flex items-start gap-3">
                                            <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={20} />
                                            <div>
                                                <span className="font-bold text-gray-900">What you get: </span>
                                                A unit in a government-approved project, with a title deed
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={20} />
                                            <div>
                                                <span className="font-bold text-gray-900">Notes: </span>
                                                Must be fully paid (no mortgage or financing). Foreigners may own units from the first floor up
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-8 pt-6 mt-4">
                                <div className="pt-6 border-t border-gray-100">
                                    <Link
                                        href="/book-appointment"
                                        className="w-full py-3.5 px-6 rounded-full bg-gray-900 hover:bg-gray-800 text-white font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2"
                                    >
                                        Explore Approved Properties
                                        <ArrowRight size={16} />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="max-w-4xl mx-auto p-5 rounded-2xl bg-blue-50/80 border border-blue-100 text-center text-sm text-gray-700">
                        <strong>Fee transparency:</strong> Government and processing fees are extra. We will give you a full written quote after your consultation. All figures are subject to change by the Cambodian authorities.
                    </div>
                </div>
            </section>

            {/* Programme at a Glance Table */}
            <section className="py-20 bg-white">
                <div className="container mx-auto px-6 max-w-5xl">
                    <div className="text-center max-w-3xl mx-auto mb-12">
                        <span className="text-primary font-bold tracking-wider uppercase text-sm mb-2 block">
                            Key Programme Facts
                        </span>
                        <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-4">
                            Programme at a Glance
                        </h2>
                    </div>

                    <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-200">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-primary text-white">
                                        <th className="py-4 px-6 font-bold text-base w-1/3 border-r border-blue-800">
                                            Item
                                        </th>
                                        <th className="py-4 px-6 font-bold text-base">
                                            Detail
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 text-sm md:text-base">
                                    {programmeAtAGlance.map((row) => (
                                        <tr
                                            key={row.item}
                                            className="hover:bg-blue-50/40 transition-colors"
                                        >
                                            <td className="py-4 px-6 font-bold text-gray-900 bg-gray-50/80 border-r border-gray-200">
                                                {row.item}
                                            </td>
                                            <td className="py-4 px-6 text-gray-700">
                                                {row.detail}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>

            {/* Who Is CM2H For? */}
            <section className="py-20 bg-slate-50 border-y border-gray-200">
                <div className="container mx-auto px-6 max-w-6xl">
                    <div className="text-center max-w-3xl mx-auto mb-14">
                        <span className="text-primary font-bold tracking-wider uppercase text-sm mb-2 block">
                            Ideal Applicants
                        </span>
                        <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-4">
                            Who Is CM2H For?
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {audiences.map((aud) => {
                            const Icon = aud.icon;
                            return (
                                <div
                                    key={aud.title}
                                    className="bg-white rounded-3xl border border-gray-200 p-7 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all"
                                >
                                    <div
                                        className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-5 ${aud.accent}`}
                                    >
                                        <Icon size={24} />
                                    </div>
                                    <h3 className="text-lg font-extrabold text-gray-900 mb-2">
                                        {aud.title}
                                    </h3>
                                    <p className="text-sm text-gray-600 leading-relaxed">
                                        {aud.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Eligibility & Documents Section */}
            <section className="py-20 bg-white">
                <div className="container mx-auto px-6 max-w-6xl">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Eligibility Card */}
                        <div className="bg-gradient-to-b from-blue-50/60 to-white rounded-3xl border border-blue-100 shadow-lg p-8 md:p-10 flex flex-col justify-between">
                            <div>
                                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary bg-white px-3.5 py-1.5 rounded-full border border-blue-100 mb-4">
                                    <ShieldCheck size={15} />
                                    Eligibility
                                </div>
                                <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">
                                    Eligibility Criteria
                                </h2>
                                <p className="text-gray-600 text-sm md:text-base mb-6">
                                    You can apply if you:
                                </p>

                                <ul className="space-y-3.5">
                                    {eligibilityCriteria.map((item) => (
                                        <li
                                            key={item}
                                            className="flex items-start gap-3 p-3.5 bg-white rounded-xl border border-gray-100 shadow-sm"
                                        >
                                            <CheckCircle2
                                                className="text-primary shrink-0 mt-0.5"
                                                size={20}
                                            />
                                            <span className="text-gray-800 text-sm md:text-base font-medium">
                                                {item}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="mt-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs md:text-sm">
                                <strong>Nationality check:</strong> Nationals of some countries are not eligible. Contact us to check your nationality before you apply.
                            </div>
                        </div>

                        {/* Documents Card */}
                        <div className="bg-gradient-to-b from-slate-50 to-white rounded-3xl border border-gray-200 shadow-lg p-8 md:p-10 flex flex-col justify-between">
                            <div>
                                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100 mb-4">
                                    <FileCheck size={15} />
                                    Checklist
                                </div>
                                <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">
                                    Documents You Will Need
                                </h2>
                                <p className="text-gray-600 text-sm md:text-base mb-6">
                                    Standard supporting documentation for your CM2H file:
                                </p>

                                <ul className="space-y-3.5">
                                    {requiredDocuments.map((doc) => (
                                        <li
                                            key={doc}
                                            className="flex items-start gap-3 p-3.5 bg-white rounded-xl border border-gray-100 shadow-sm"
                                        >
                                            <CheckCircle2
                                                className="text-emerald-600 shrink-0 mt-0.5"
                                                size={20}
                                            />
                                            <span className="text-gray-800 text-sm md:text-base font-medium">
                                                {doc}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="mt-6 p-4 rounded-xl bg-blue-50/70 border border-blue-100 text-gray-700 text-xs md:text-sm leading-relaxed">
                                Your consultant will give you the full checklist for your case. Documents not in English or Khmer may need certified translation. Please send documents only through our official email or WhatsApp.
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works (6 Steps) */}
            <section className="py-20 bg-slate-50 border-y border-gray-200">
                <div className="container mx-auto px-6 max-w-6xl">
                    <div className="text-center max-w-3xl mx-auto mb-14">
                        <span className="text-primary font-bold tracking-wider uppercase text-sm mb-2 block">
                            Step-by-Step Process
                        </span>
                        <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-4">
                            How It Works
                        </h2>
                        <p className="text-gray-600 text-lg">
                            From initial eligibility check to 10-year visa issuance and 5-year citizenship support.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {processSteps.map((step) => (
                            <div
                                key={step.step}
                                className="bg-white rounded-3xl border border-gray-200 p-7 shadow-sm hover:shadow-lg hover:border-primary/30 transition-all"
                            >
                                <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-primary text-white font-black text-sm mb-5 shadow-sm">
                                    {step.step}
                                </div>
                                <h3 className="text-xl font-extrabold text-gray-900 mb-2">
                                    {step.title}
                                </h3>
                                <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                                    {step.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Why NextPath Global + Important Notes */}
            <section className="py-20 bg-white">
                <div className="container mx-auto px-6 max-w-6xl space-y-12">
                    {/* Why NextPath Global */}
                    <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-8 md:p-12 text-white shadow-xl">
                        <div className="max-w-3xl mb-8">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/10 text-secondary px-3.5 py-1.5 rounded-full mb-3">
                                <ShieldCheck size={14} />
                                Trusted Advisory
                            </span>
                            <h2 className="text-3xl md:text-4xl font-extrabold">
                                Why NextPath Global?
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                            {nextPathHighlights.map((item) => (
                                <div
                                    key={item.title}
                                    className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-5"
                                >
                                    <CheckCircle2 className="text-secondary mb-3" size={22} />
                                    <h3 className="font-bold text-white text-base mb-1">
                                        {item.title}
                                    </h3>
                                    <p className="text-xs text-blue-100/90 leading-relaxed">
                                        {item.detail}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Important Notes */}
                    <div className="rounded-3xl bg-amber-50 border-2 border-amber-200 p-8 md:p-10">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-11 h-11 rounded-2xl bg-amber-200/80 text-amber-900 flex items-center justify-center shrink-0">
                                <AlertTriangle size={22} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-extrabold text-amber-950">
                                    Important Notes
                                </h2>
                                <p className="text-xs text-amber-800 font-medium">
                                    Please review before starting your application
                                </p>
                            </div>
                        </div>

                        <ul className="space-y-4 text-sm md:text-base text-amber-950/90 leading-relaxed">
                            <li className="flex items-start gap-3">
                                <Scale className="text-amber-700 shrink-0 mt-1" size={18} />
                                <span>
                                    <strong>Approval is not guaranteed.</strong> All visa and citizenship decisions are made by the Cambodian authorities. Citizenship after five years is a right to apply, not an automatic grant.
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <Scale className="text-amber-700 shrink-0 mt-1" size={18} />
                                <span>
                                    <strong>Dual citizenship.</strong> Cambodia allows dual citizenship, but your home country may not. <strong>Malaysia does not allow dual citizenship</strong>, so Malaysian citizens should speak to an independent lawyer before applying for Cambodian citizenship. <strong>Bangladeshi applicants</strong> should check Bangladesh&apos;s dual citizenship rules first.
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <Scale className="text-amber-700 shrink-0 mt-1" size={18} />
                                <span>
                                    <strong>Programme rules and amounts can change.</strong> We always confirm the latest official requirements during your consultation.
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>
            </section>

            {/* Frequently Asked Questions */}
            <section className="py-20 bg-slate-50 border-t border-gray-200">
                <div className="container mx-auto px-6 max-w-4xl">
                    <div className="text-center mb-12">
                        <span className="text-primary font-bold tracking-wider uppercase text-sm mb-2 block">
                            Common Questions
                        </span>
                        <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-4">
                            Frequently Asked Questions
                        </h2>
                    </div>

                    <div className="space-y-3.5">
                        {faqs.map((faq, idx) => {
                            const isOpen = openFaq === idx;
                            return (
                                <div
                                    key={faq.q}
                                    className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
                                >
                                    <button
                                        type="button"
                                        aria-expanded={isOpen}
                                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                                        className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-gray-50/70 transition-colors"
                                    >
                                        <span className="font-bold text-gray-900 text-base md:text-lg">
                                            {faq.q}
                                        </span>
                                        <ChevronDown
                                            size={20}
                                            className={`text-primary shrink-0 transition-transform duration-200 ${
                                                isOpen ? "rotate-180" : ""
                                            }`}
                                        />
                                    </button>
                                    <AnimatePresence initial={false}>
                                        {isOpen && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.2 }}
                                                className="overflow-hidden"
                                            >
                                                <div className="px-6 pb-5 pt-1 text-gray-600 text-sm md:text-base leading-relaxed border-t border-gray-100">
                                                    {faq.a}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Start Your CM2H Journey Today CTA Section */}
            <section className="py-20 bg-gradient-to-br from-primary via-blue-900 to-slate-900 text-white relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

                <div className="container mx-auto px-6 relative z-10 max-w-5xl">
                    <div className="text-center max-w-3xl mx-auto mb-12">
                        <span className="inline-flex items-center gap-1.5 py-1.5 px-4 rounded-full bg-white/10 text-secondary text-sm font-bold mb-4 backdrop-blur-md border border-white/10">
                            <MapPin size={15} />
                            Kuala Lumpur &amp; Dhaka Offices
                        </span>
                        <h2 className="text-3xl md:text-5xl font-extrabold mb-4">
                            Start Your CM2H Journey Today
                        </h2>
                        <p className="text-lg text-blue-100 leading-relaxed">
                            Book a free consultation by WhatsApp, Zoom, Google Meet or in person in Kuala Lumpur or Dhaka. We reply within 24 hours.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                        <a
                            href="https://wa.me/601116695249?text=Hello%20NextPath%20Global!%20I%20would%20like%20to%20enquire%20about%20CM2H."
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md p-5 rounded-2xl text-center transition-all hover:-translate-y-1"
                        >
                            <div className="w-11 h-11 bg-[#25D366] rounded-full flex items-center justify-center mx-auto mb-3 text-white shadow">
                                <MessageCircle size={20} />
                            </div>
                            <div className="text-xs text-blue-200 mb-1">Malaysia WhatsApp</div>
                            <div className="font-mono font-bold text-secondary text-sm">
                                +60 11 1669 5249
                            </div>
                        </a>

                        <a
                            href="https://wa.me/60172965249?text=Hello%20NextPath%20Global!%20I%20would%20like%20to%20enquire%20about%20CM2H."
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md p-5 rounded-2xl text-center transition-all hover:-translate-y-1"
                        >
                            <div className="w-11 h-11 bg-[#25D366] rounded-full flex items-center justify-center mx-auto mb-3 text-white shadow">
                                <MessageCircle size={20} />
                            </div>
                            <div className="text-xs text-blue-200 mb-1">Client Relations</div>
                            <div className="font-mono font-bold text-secondary text-sm">
                                +60 17 296 5249
                            </div>
                        </a>

                        <a
                            href="https://wa.me/8801402179802?text=Hello%20NextPath%20Global%20Dhaka!%20I%20would%20like%20to%20enquire%20about%20CM2H."
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md p-5 rounded-2xl text-center transition-all hover:-translate-y-1"
                        >
                            <div className="w-11 h-11 bg-[#25D366] rounded-full flex items-center justify-center mx-auto mb-3 text-white shadow">
                                <MessageCircle size={20} />
                            </div>
                            <div className="text-xs text-blue-200 mb-1">Dhaka Office</div>
                            <div className="font-mono font-bold text-secondary text-sm">
                                +880 1402 179802
                            </div>
                        </a>

                        <a
                            href="mailto:info@nextpathglobal.my?subject=CM2H%20Consultation%20Inquiry"
                            className="bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md p-5 rounded-2xl text-center transition-all hover:-translate-y-1"
                        >
                            <div className="w-11 h-11 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 text-white shadow">
                                <Mail size={20} />
                            </div>
                            <div className="text-xs text-blue-200 mb-1">Official Email</div>
                            <div className="font-bold text-secondary text-sm break-all">
                                info@nextpathglobal.my
                            </div>
                        </a>
                    </div>

                    <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                        <Link
                            href="/book-appointment"
                            className="bg-secondary hover:bg-yellow-400 text-gray-950 font-extrabold py-4 px-8 rounded-full transition-all shadow-xl text-base md:text-lg flex items-center gap-2"
                        >
                            <Calendar size={20} />
                            Book an Appointment
                        </Link>
                        <Link
                            href="/contact"
                            className="bg-white/10 hover:bg-white/20 text-white font-bold py-4 px-8 rounded-full border border-white/30 transition-all text-base md:text-lg"
                        >
                            Send an Online Inquiry
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
