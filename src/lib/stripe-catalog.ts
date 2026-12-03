export type SupportedCurrency = "myr" | "usd";

export interface StripeServiceItem {
    id: string;
    name: string;
    shortDescription: string;
    category: "Consultancy" | "Travel & Visa" | "Study Abroad" | "Residency & Work Pass";
    badge?: string;
    /** Amount in smallest currency unit (sen for MYR, cents for USD) */
    amounts: Record<SupportedCurrency, number>;
    /** Sandbox Stripe Price ID created in Next Path Global Sdn Bhd sandbox */
    sandboxPriceId: string;
    /** Optional Live Mode Stripe Price ID (falls back to price_data when omitted) */
    livePriceId?: string;
    features: string[];
}

export const STRIPE_SERVICES: StripeServiceItem[] = [
    {
        id: "priority-consultation",
        name: "Priority Visa & Study Consultation",
        shortDescription:
            "1-on-1 senior advisor session for Study Abroad, Tourist Visa, or Malaysia Residency pathways.",
        category: "Consultancy",
        badge: "Most Popular",
        amounts: {
            myr: 15000, // RM 150.00
            usd: 3500,  // USD 35.00
        },
        sandboxPriceId: "price_1UieIFLUNv8YKFvzg56oIkWf",
        features: [
            "45-minute dedicated session (KL, Dhaka, or Zoom/Google Meet)",
            "Personalized eligibility & country shortlist",
            "Written document & cost roadmap",
        ],
    },
    {
        id: "tourist-visa-processing",
        name: "Tourist Visa Processing Fee",
        shortDescription:
            "End-to-end tourist visa documentation review, application filing, and status tracking.",
        category: "Travel & Visa",
        amounts: {
            myr: 25000, // RM 250.00
            usd: 6000,  // USD 60.00
        },
        sandboxPriceId: "price_1UieIKLUNv8YKFvzPhgaM2Gf",
        features: [
            "Complete document checklist & verification",
            "Application form & itinerary filing support",
            "Status updates until visa decision",
        ],
    },
    {
        id: "student-application-package",
        name: "Student University Application Package",
        shortDescription:
            "University shortlisting, admission file preparation, offer letter follow-up, and student visa guidance.",
        category: "Study Abroad",
        badge: "Students",
        amounts: {
            myr: 50000, // RM 500.00
            usd: 12000, // USD 120.00
        },
        sandboxPriceId: "price_1UieIOLUNv8YKFvzlOmNuuXt",
        features: [
            "Applications to Malaysia, Spain, or China partner universities",
            "Admission & offer letter coordination",
            "EMGS / student pass preparation guidance",
        ],
    },
    {
        id: "residency-eligibility-assessment",
        name: "Residency & Work Pass Eligibility Assessment",
        shortDescription:
            "Comprehensive eligibility & document audit for MM2H, PVIP, DE Rantau Nomad Pass, MTEP, or Employment Pass.",
        category: "Residency & Work Pass",
        badge: "Executive",
        amounts: {
            myr: 100000, // RM 1,000.00
            usd: 24000,  // USD 240.00
        },
        sandboxPriceId: "price_1UieIRLUNv8YKFvzVbkvST9I",
        features: [
            "Full compliance review against latest MOTAC / JIM / MDEC criteria",
            "Financial & dependent documentation audit",
            "Fee credited toward full application engagement",
        ],
    },
];

export function getServiceById(id: string): StripeServiceItem | undefined {
    return STRIPE_SERVICES.find((item) => item.id === id);
}

export function isSupportedCurrency(value: string): value is SupportedCurrency {
    return value === "myr" || value === "usd";
}

export function formatStripeAmount(amountInMinorUnits: number, currency: SupportedCurrency): string {
    const major = amountInMinorUnits / 100;
    if (currency === "myr") {
        return `RM ${major.toLocaleString("en-MY", {
            minimumFractionDigits: major % 1 === 0 ? 0 : 2,
            maximumFractionDigits: 2,
        })}`;
    }
    return `USD ${major.toLocaleString("en-US", {
        minimumFractionDigits: major % 1 === 0 ? 0 : 2,
        maximumFractionDigits: 2,
    })}`;
}
