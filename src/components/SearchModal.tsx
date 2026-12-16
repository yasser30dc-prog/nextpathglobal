"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Search, X, ArrowRight } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { countries } from "@/data/countries";
import { institutions, type InstitutionCategory } from "@/data/institutions";

interface SearchItem {
    name: string;
    description: string;
    href: string;
    keywords: string[];
    badge?: string;
}

interface SearchCategory {
    category: string;
    items: SearchItem[];
}

const COUNTRY_ALIASES: Record<string, string[]> = {
    uae: ["dubai", "abu dhabi", "emirates", "united arab emirates"],
    uk: ["united kingdom", "britain", "england", "london", "scotland"],
    usa: ["united states", "america", "us", "new york"],
    schengen: ["europe", "france", "germany", "italy", "spain", "netherlands", "switzerland", "paris"],
    thailand: ["bangkok", "phuket", "chiang mai", "krabi", "dtv", "destination thailand visa"],
    singapore: ["sg", "lion city", "changi"],
    cambodia: ["phnom penh", "siem reap", "angkor wat"],
    turkey: ["turkiye", "türkiye", "istanbul", "cappadocia"],
    "south-korea": ["korea", "seoul", "busan"],
    "hong-kong": ["hk", "hongkong"],
    "new-zealand": ["nz", "auckland"],
    "sri-lanka": ["colombo"],
    "saudi-arabia": ["ksa", "riyadh", "jeddah"],
    japan: ["tokyo", "osaka", "kyoto"],
    china: ["beijing", "shanghai", "guangzhou"],
    malaysia: ["kl", "kuala lumpur", "penang", "langkawi"],
};

const POPULAR_VISA_SLUGS = ["singapore", "thailand", "cambodia", "turkey", "japan", "uk"];

const STATIC_SEARCH_DATA: SearchCategory[] = [
    {
        category: "Residency & Citizenship",
        items: [
            {
                name: "MM2H Programme (Malaysia My Second Home)",
                description: "Official MOTAC 4-tier long-term residency in Malaysia (Silver, SEZ, Gold & Platinum — 5 to 20 years)",
                href: "/services/mm2h",
                keywords: ["mm2h", "malaysia my second home", "residency", "retirement", "long term", "silver", "gold", "platinum", "sez"],
            },
            {
                name: "CM2H Programme (Cambodia My Second Home)",
                description: "10-year renewable Cambodian residency visa from US$50,000 with no minimum stay and pathway to citizenship",
                href: "/services/cm2h",
                keywords: ["cm2h", "cambodia", "cambodia my second home", "phnom penh", "residency", "second home", "citizenship", "10 year visa"],
            },
            {
                name: "PVIP Programme (Premium Visa Program)",
                description: "Up to 20-year elite residency in Malaysia for global investors and high-net-worth individuals",
                href: "/services/pvip",
                keywords: ["pvip", "premium visa", "investor", "investment", "20 year", "malaysia residency"],
            },
            {
                name: "DE Rantau / Digital Nomad Visa",
                description: "Official MDEC Malaysia Nomad Pass for remote workers and freelancers (up to 4 years)",
                href: "/services/de-rantau-digital-nomad-visa",
                keywords: ["de rantau", "digital nomad", "nomad pass", "remote work", "freelance visa", "mdec", "malaysia digital nomad"],
            },
            {
                name: "MTEP / Tech Entrepreneur Pass",
                description: "MDEC-backed 1-year or 5-year pass to launch 100% foreign-owned digital companies in Malaysia",
                href: "/services/mtep",
                keywords: ["mtep", "tech entrepreneur", "startup visa", "founder", "mdec", "entrepreneur pass"],
            },
            {
                name: "Turkish Citizenship by Investment (CBI)",
                description: "Second passport for your family through a USD 400,000 Turkish real estate investment",
                href: "/turkish-citizenship-by-investment",
                keywords: ["turkish", "turkey", "turkiye", "citizenship", "cbi", "passport", "second passport", "istanbul", "investment", "dual citizenship"],
            },
            {
                name: "Destination Thailand Visa (DTV)",
                description: "Long-stay visa for digital nomads, remote workers, and freelancers in Thailand (RM 3,500)",
                href: "/services/tourist-visa/from-malaysia/thailand",
                keywords: ["dtv", "destination thailand visa", "thailand nomad", "thailand remote work", "thailand long stay"],
            },
            {
                name: "Citizenship & Global Mobility",
                description: "Explore second residency and citizenship by investment pathways worldwide",
                href: "/citizenship",
                keywords: ["citizenship", "second passport", "global mobility", "residency by investment"],
            },
        ],
    },
    {
        category: "Work Permits & Corporate Services",
        items: [
            {
                name: "Malaysia Employment Pass (EP)",
                description: "Work visa sponsorship coordination for EP Category 1, 2 & 3 expatriates and executives",
                href: "/services/employment-pass",
                keywords: ["work", "employment", "job", "professional", "ep", "work permit", "work visa", "expat", "category 1", "category 2", "category 3"],
            },
            {
                name: "European Work Permit Process",
                description: "Compliant work permit filing, employer matching guidance, and relocation for Europe",
                href: "/contact",
                keywords: ["europe work permit", "european work visa", "europe job", "work in europe", "romania", "poland", "skilled worker"],
            },
            {
                name: "Business Set Up in Malaysia (SSM)",
                description: "Company incorporation (SSM), corporate banking setup, trade licensing, and foreign ownership compliance",
                href: "/contact",
                keywords: ["business setup", "company registration", "ssm", "sdn bhd", "corporate banking", "trade license", "incorporation"],
            },
            {
                name: "Business & Digital Transformation",
                description: "Strategy consulting, AI automation, technology modernization, cloud architecture, and cybersecurity",
                href: "/services/business-transformation",
                keywords: ["business transformation", "digital transformation", "ai", "artificial intelligence", "automation", "consulting", "cybersecurity", "cloud", "strategy"],
            },
        ],
    },
    {
        category: "Study Abroad & Education",
        items: [
            {
                name: "Study Abroad Services",
                description: "University admission guidance and student visa support for Malaysia, Spain, China, Australia & Europe",
                href: "/services/study-abroad",
                keywords: ["study", "study abroad", "student visa", "education", "university", "college", "admission", "international student"],
            },
            {
                name: "Study in Malaysia",
                description: "Explore top Malaysian universities, colleges, and affordable degree programs",
                href: "/services/study-abroad/malaysia",
                keywords: ["study in malaysia", "malaysia university", "malaysia student visa", "emgs"],
            },
            {
                name: "Study in Spain",
                description: "British & European degrees in Barcelona through C3S Business School and partner institutions",
                href: "/services/study-abroad/spain",
                keywords: ["study in spain", "spain university", "barcelona", "c3s", "europe study"],
            },
            {
                name: "Study in China",
                description: "Scholarships and degree programs at leading partner universities across China",
                href: "/services/study-abroad/china",
                keywords: ["study in china", "china scholarship", "china university", "csc"],
            },
            {
                name: "Study in Australia",
                description: "Higher education admission and student visa support for Australian universities",
                href: "/services/study-abroad/australia",
                keywords: ["study in australia", "australia university", "australia student visa"],
            },
            {
                name: "Malaysian Universities Directory",
                description: "Browse public and private universities in Malaysia",
                href: "/study-malaysia/universities",
                keywords: ["universities", "degree", "bachelor", "master", "phd", "malaysia"],
            },
            {
                name: "Malaysian Colleges Directory",
                description: "Explore colleges offering diplomas, certificates, and pathways in Malaysia",
                href: "/study-malaysia/colleges",
                keywords: ["colleges", "diploma", "certificate", "foundation", "malaysia"],
            },
            {
                name: "Malaysian University Colleges",
                description: "Explore university colleges offering career-focused programs in Malaysia",
                href: "/study-malaysia/university-colleges",
                keywords: ["university college", "programs", "courses", "malaysia"],
            },
            {
                name: "Student Eligibility Assessment",
                description: "Check your study abroad eligibility and get personalized university recommendations",
                href: "/student-assessment",
                keywords: ["student assessment", "eligibility", "course finder", "apply university"],
            },
            {
                name: "Free Student Registration",
                description: "Register free for university admission counseling and application support",
                href: "/free-registration",
                keywords: ["free registration", "student registration", "apply study", "admission"],
            },
        ],
    },
    {
        category: "Travel, Legal & Attestation",
        items: [
            {
                name: "All Tourist & Visit Visas (40+ Countries)",
                description: "Browse tourist and visit visa requirements, fees, and processing times for 40+ destinations",
                href: "/services/tourist-visa/from-malaysia",
                keywords: ["tourist visa", "visit visa", "evisa", "e-visa", "holiday", "travel", "vacation", "all countries"],
            },
            {
                name: "Air Ticket Booking (Worldwide)",
                description: "Competitive worldwide airfares, flight routes, and flexible packages for individuals & corporates",
                href: "/contact",
                keywords: ["air ticket", "flight", "flight booking", "airline", "ticket", "travel"],
            },
            {
                name: "Hotel Booking (Worldwide)",
                description: "Exclusive rates and hotel reservations worldwide tailored to your travel itinerary",
                href: "/contact",
                keywords: ["hotel", "hotel booking", "accommodation", "resort", "stay"],
            },
            {
                name: "Good Conduct Certificate / Police Clearance",
                description: "Complete assistance obtaining police clearance certificates and good conduct verifications",
                href: "/contact",
                keywords: ["good conduct", "police clearance", "pcc", "background check", "certificate"],
            },
            {
                name: "Document Attestation & Legalisation",
                description: "Notarization, legalisation, and Ministry of Foreign Affairs (MOFA) attestation services",
                href: "/contact",
                keywords: ["document attestation", "attestation", "mofa", "notary", "notarization", "legalization", "legalisation", "apostille"],
            },
        ],
    },
    {
        category: "Actions & Information",
        items: [
            {
                name: "All Services",
                description: "View the complete overview of NextPath Global's visa, residency, education & corporate services",
                href: "/services",
                keywords: ["services", "all services", "what we do"],
            },
            {
                name: "Pay Visa Fee Online (Payment Methods)",
                description: "Pay tourist visa fees and service charges securely online via PayPal",
                href: "/payment-methods",
                keywords: ["pay", "payment", "paypal", "visa fee", "checkout", "invoice", "bank transfer"],
            },
            {
                name: "Book an Appointment",
                description: "Schedule an in-person (KL / Dhaka) or online (Zoom / Google Meet) consultation",
                href: "/book-appointment",
                keywords: ["appointment", "book", "consultation", "meeting", "zoom", "google meet", "schedule"],
            },
            {
                name: "FAQ — Frequently Asked Questions",
                description: "Common questions about visas, study abroad, documents, and NextPath Global",
                href: "/faq",
                keywords: ["faq", "questions", "help", "how to apply"],
            },
            {
                name: "Contact Us & Office Locations",
                description: "Kuala Lumpur Corporate Office (Vista Tower), Dhaka Office, WhatsApp & Email",
                href: "/contact",
                keywords: ["contact", "office", "address", "whatsapp", "phone", "email", "kuala lumpur", "dhaka", "location", "hours"],
            },
            {
                name: "About NextPath Global",
                description: "Learn more about NextPath Global Sdn Bhd and why clients trust us",
                href: "/about",
                keywords: ["about", "company", "who we are", "nextpath"],
            },
            {
                name: "Become a Partner (B2B)",
                description: "B2B education and visa partnership programme for agents, teachers, and consultants",
                href: "/become-a-partner",
                keywords: ["partner", "become a partner", "agent", "agent portal", "commission", "b2b"],
            },
            {
                name: "Blog & Travel Updates",
                description: "Latest visa news, MM2H guides, travel tips, and study in Malaysia articles",
                href: "/blog",
                keywords: ["blog", "news", "articles", "updates", "guides"],
            },
        ],
    },
];

function getInstitutionHref(category: InstitutionCategory, slug: string): string {
    if (category === "college") return `/study-malaysia/colleges/${slug}`;
    if (category === "university-college") return `/study-malaysia/university-colleges/${slug}`;
    return `/study-malaysia/universities/${slug}`;
}

function scoreItem(item: SearchItem, query: string, tokens: string[]): number {
    const nameLower = item.name.toLowerCase();
    const descLower = item.description.toLowerCase();
    const keywordsLower = item.keywords.map((k) => k.toLowerCase());
    const haystack = `${nameLower} ${descLower} ${keywordsLower.join(" ")}`;

    // Every word in the user's query must match somewhere in the item
    const allTokensMatch = tokens.every((token) => haystack.includes(token));
    if (!allTokensMatch) return 0;

    let score = 10;
    if (nameLower === query) score += 100;
    else if (nameLower.startsWith(query)) score += 60;
    else if (nameLower.includes(query)) score += 40;

    if (keywordsLower.some((k) => k === query)) score += 50;
    else if (keywordsLower.some((k) => k.startsWith(query))) score += 25;

    // Bonus when all tokens appear directly in the item name
    if (tokens.every((token) => nameLower.includes(token))) score += 30;

    return score;
}

interface SearchModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);

    // Build full searchable catalog dynamically from live site data
    const { fullCatalog, defaultCatalog } = useMemo(() => {
        const visaItems: SearchItem[] = countries.map((country) => {
            const fee = country.quickFacts
                .find((f) => f.label === "Fee" || f.label === "Fees" || f.label === "Service Charge")
                ?.value.split("\n")[0];
            const processing = country.quickFacts
                .find((f) => f.label === "Processing Time")
                ?.value.split("\n")[0];
            const aliases = COUNTRY_ALIASES[country.slug] ?? [];

            const metaParts = [processing, country.tagline].filter(Boolean).join(" · ");

            return {
                name: `${country.name} Visit / Tourist Visa`,
                description: metaParts || country.description,
                href: `/services/tourist-visa/from-malaysia/${country.slug}`,
                badge: fee,
                keywords: [
                    country.name,
                    country.slug,
                    country.slug.replace(/-/g, " "),
                    "visit visa",
                    "tourist visa",
                    "visa",
                    "evisa",
                    "travel",
                    country.tagline,
                    ...country.destinations.map((d) => d.name),
                    ...aliases,
                ],
            };
        });

        const institutionItems: SearchItem[] = institutions.map((inst) => ({
            name: inst.name,
            description: `${inst.location} · ${inst.programs.slice(0, 3).join(", ")}`,
            href: getInstitutionHref(inst.category, inst.slug),
            badge: inst.shortName !== inst.name ? inst.shortName : undefined,
            keywords: [
                inst.name,
                inst.shortName,
                inst.location,
                inst.category,
                "study",
                "malaysia",
                "university",
                "college",
                ...inst.programs,
            ],
        }));

        const popularVisaItems = POPULAR_VISA_SLUGS
            .map((slug) => visaItems.find((item) => item.href.endsWith(`/${slug}`)))
            .filter((item): item is SearchItem => Boolean(item));

        const full: SearchCategory[] = [
            { category: "Visit & Tourist Visas", items: visaItems },
            ...STATIC_SEARCH_DATA,
            { category: "Malaysian Universities & Colleges", items: institutionItems },
        ];

        const defaults: SearchCategory[] = [
            { category: "Popular Visit Visas", items: popularVisaItems },
            ...STATIC_SEARCH_DATA.slice(0, 4),
        ];

        return { fullCatalog: full, defaultCatalog: defaults };
    }, []);

    const searchResults = useMemo<SearchCategory[]>(() => {
        const trimmed = searchQuery.trim().toLowerCase();
        if (!trimmed) return defaultCatalog;

        const tokens = trimmed.split(/\s+/).filter(Boolean);

        return fullCatalog
            .map((category) => {
                const scored = category.items
                    .map((item) => ({ item, score: scoreItem(item, trimmed, tokens) }))
                    .filter((entry) => entry.score > 0)
                    .sort((a, b) => b.score - a.score);

                const topScore = scored[0]?.score ?? 0;
                return {
                    category: category.category,
                    items: scored.map((entry) => entry.item),
                    topScore,
                };
            })
            .filter((cat) => cat.items.length > 0)
            .sort((a, b) => b.topScore - a.topScore)
            .map(({ category, items }) => ({ category, items }));
    }, [searchQuery, fullCatalog, defaultCatalog]);

    // Focus input when modal opens, reset query when closing
    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    const handleClose = () => {
        setSearchQuery("");
        onClose();
    };

    // Close on escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setSearchQuery("");
                onClose();
            }
        };
        if (isOpen) {
            window.addEventListener("keydown", handleEscape);
            document.body.style.overflow = "hidden";
        }
        return () => {
            window.removeEventListener("keydown", handleEscape);
            document.body.style.overflow = "unset";
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const totalResults = searchResults.reduce((acc, cat) => acc + cat.items.length, 0);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60]"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        className="fixed top-20 left-1/2 -translate-x-1/2 w-full max-w-3xl z-[70] px-4"
                    >
                        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
                            {/* Search Input */}
                            <div className="p-6 border-b border-gray-100">
                                <div className="relative">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={24} aria-hidden="true" />
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        aria-label="Search any country visa, residency program, university, or service"
                                        placeholder="Search Singapore visa, Thailand, MM2H, CM2H, study abroad..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-14 pr-12 py-4 text-lg border-2 border-gray-200 rounded-xl focus:border-primary focus:outline-none transition-colors"
                                    />
                                    {searchQuery && (
                                        <button
                                            type="button"
                                            onClick={() => setSearchQuery("")}
                                            aria-label="Clear search query"
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        >
                                            <X size={20} aria-hidden="true" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Search Results */}
                            <div className="max-h-[60vh] overflow-y-auto p-6 overscroll-contain">
                                {searchResults.length === 0 ? (
                                    <div className="text-center py-12">
                                        <Search className="mx-auto mb-4 text-gray-300" size={48} aria-hidden="true" />
                                        <p className="text-gray-500 text-lg">No results found for &ldquo;{searchQuery}&rdquo;</p>
                                        <p className="text-gray-400 text-sm mt-2">
                                            Try searching for a country (e.g., Singapore, Thailand, Turkey, UK), MM2H, DE Rantau, or a university
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {searchResults.map((category, idx) => (
                                            <div key={idx}>
                                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                                                    {category.category}
                                                </h3>
                                                <div className="space-y-2">
                                                    {category.items.map((item, itemIdx) => (
                                                        <Link
                                                            key={`${item.href}-${itemIdx}`}
                                                            href={item.href}
                                                            onClick={handleClose}
                                                            className="block p-4 rounded-xl hover:bg-primary/5 border border-transparent hover:border-primary/20 transition-all group"
                                                        >
                                                            <div className="flex items-start justify-between gap-4">
                                                                <div className="flex-1 min-w-0">
                                                                    <div className="flex items-center gap-2 flex-wrap mb-1">
                                                                        <h4 className="font-semibold text-gray-900 group-hover:text-primary transition-colors">
                                                                            {item.name}
                                                                        </h4>
                                                                        {item.badge && (
                                                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                                                                                {item.badge}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    <p className="text-sm text-gray-600 line-clamp-2">
                                                                        {item.description}
                                                                    </p>
                                                                </div>
                                                                <ArrowRight className="text-gray-400 group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0 mt-1" size={20} aria-hidden="true" />
                                                            </div>
                                                        </Link>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="p-4 bg-gray-50 border-t border-gray-100">
                                <div className="flex items-center justify-between text-sm text-gray-500">
                                    <span>Press <kbd className="px-2 py-1 bg-white border border-gray-200 rounded">ESC</kbd> to close</span>
                                    <span>
                                        {searchQuery.trim()
                                            ? `${totalResults} ${totalResults === 1 ? "result" : "results"}`
                                            : `Searching ${countries.length} visit visas, ${institutions.length} institutions & all services`}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
