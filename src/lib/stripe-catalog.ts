export type SupportedCurrency = "myr" | "usd";

export type VisaRegion =
    | "ASEAN & Asia"
    | "Europe & UK"
    | "Middle East & Africa"
    | "Americas & Oceania";

export interface StripeServiceItem {
    id: string;
    countrySlug: string;
    countryName: string;
    name: string;
    shortDescription: string;
    category: VisaRegion;
    feeType: "All-Inclusive Visa Fee" | "Service Charge";
    feeNote: string;
    processingTime: string;
    badge?: string;
    /** Amount in smallest currency unit (sen for MYR, cents for USD) */
    amounts: Record<SupportedCurrency, number>;
}

/**
 * Helper to build a catalog entry from the exact MYR fee on /services/tourist-visa/from-malaysia
 * and a clean USD equivalent (approx. 1 USD ≈ RM 4.45, rounded to nearest whole dollar).
 */
function visaItem(params: {
    id: string;
    countrySlug?: string;
    countryName: string;
    name?: string;
    category: VisaRegion;
    myrRinggit: number;
    feeType?: "All-Inclusive Visa Fee" | "Service Charge";
    feeNote: string;
    processingTime: string;
    badge?: string;
}): StripeServiceItem {
    const usdDollars = Math.max(10, Math.round(params.myrRinggit / 4.45));
    const slug = params.countrySlug || params.id;
    const feeType = params.feeType || "All-Inclusive Visa Fee";
    const name =
        params.name ||
        (feeType === "Service Charge"
            ? `${params.countryName} Tourist Visa (Service Charge)`
            : `${params.countryName} Tourist Visa`);

    return {
        id: params.id,
        countrySlug: slug,
        countryName: params.countryName,
        name,
        shortDescription: `${params.feeNote} • Est. ${params.processingTime}`,
        category: params.category,
        feeType,
        feeNote: params.feeNote,
        processingTime: params.processingTime,
        badge: params.badge,
        amounts: {
            myr: Math.round(params.myrRinggit * 100),
            usd: usdDollars * 100,
        },
    };
}

export const STRIPE_SERVICES: StripeServiceItem[] = [
    // ── ASEAN & Asia ──
    visaItem({
        id: "thailand",
        countryName: "Thailand",
        category: "ASEAN & Asia",
        myrRinggit: 320,
        feeNote: "Tourist visa fee (Applying from Malaysia)",
        processingTime: "3–5 Working Days",
        badge: "Popular",
    }),
    visaItem({
        id: "singapore",
        countryName: "Singapore",
        category: "ASEAN & Asia",
        myrRinggit: 320,
        feeNote: "Includes embassy application fee and service charge",
        processingTime: "3–8 Working Days",
        badge: "Popular",
    }),
    visaItem({
        id: "vietnam",
        countryName: "Vietnam",
        category: "ASEAN & Asia",
        myrRinggit: 350,
        feeNote: "Tourist visa fee (Applying from Malaysia)",
        processingTime: "3–5 Working Days",
    }),
    visaItem({
        id: "cambodia",
        countryName: "Cambodia",
        category: "ASEAN & Asia",
        myrRinggit: 300,
        feeNote: "Tourist visa fee (Applying from Malaysia)",
        processingTime: "5–7 Working Days",
    }),
    visaItem({
        id: "laos",
        countryName: "Laos",
        category: "ASEAN & Asia",
        myrRinggit: 550,
        feeNote: "Tourist visa fee (Applying from Malaysia)",
        processingTime: "1 Working Day",
    }),
    visaItem({
        id: "indonesia",
        countryName: "Indonesia",
        category: "ASEAN & Asia",
        myrRinggit: 1500,
        feeNote: "Tourist visa fee (Applying from Malaysia)",
        processingTime: "10–15 Working Days",
    }),
    visaItem({
        id: "philippines",
        countryName: "Philippines",
        category: "ASEAN & Asia",
        myrRinggit: 450,
        feeNote: "Tourist visa fee (Long-term Malaysia visa holders)",
        processingTime: "5–8 Working Days",
    }),
    visaItem({
        id: "brunei",
        countryName: "Brunei",
        category: "ASEAN & Asia",
        myrRinggit: 100,
        feeType: "Service Charge",
        feeNote: "Service Charge RM 100 (Application Fee RM 69 separate)",
        processingTime: "3–5 Working Days",
    }),
    visaItem({
        id: "myanmar",
        countryName: "Myanmar",
        category: "ASEAN & Asia",
        myrRinggit: 400,
        feeNote: "Tourist visa fee (Applying from Malaysia)",
        processingTime: "2–3 Working Days",
    }),
    visaItem({
        id: "malaysia",
        countryName: "Malaysia",
        category: "ASEAN & Asia",
        myrRinggit: 175,
        feeNote: "Malaysia tourist e-Visa processing fee",
        processingTime: "3–5 Working Days",
    }),
    visaItem({
        id: "sabah",
        countryName: "Sabah",
        category: "ASEAN & Asia",
        myrRinggit: 50,
        feeNote: "Sabah entry permit / visa processing fee",
        processingTime: "3–5 Working Days",
    }),
    visaItem({
        id: "china",
        countryName: "China",
        category: "ASEAN & Asia",
        myrRinggit: 450,
        feeType: "Service Charge",
        feeNote: "Documentation & Service Charge RM 450 (Embassy Visa Fee RM 179 separate)",
        processingTime: "10–15 Working Days",
        badge: "Popular",
    }),
    visaItem({
        id: "japan",
        countryName: "Japan",
        category: "ASEAN & Asia",
        myrRinggit: 250,
        feeType: "Service Charge",
        feeNote: "Service Charge RM 250 (Embassy Application Fee FOC)",
        processingTime: "5–7 Working Days",
        badge: "Popular",
    }),
    visaItem({
        id: "south-korea",
        countryName: "South Korea",
        category: "ASEAN & Asia",
        myrRinggit: 450,
        feeType: "Service Charge",
        feeNote: "Service Charge RM 450 (Application Fee RM 160 separate)",
        processingTime: "5–10 Working Days",
    }),
    visaItem({
        id: "hong-kong",
        countryName: "Hong Kong",
        category: "ASEAN & Asia",
        myrRinggit: 250,
        feeType: "Service Charge",
        feeNote: "Service Charge RM 250 (Application Fee RM 180 separate)",
        processingTime: "20–25 Working Days",
    }),
    visaItem({
        id: "india-sticker",
        countrySlug: "india",
        countryName: "India",
        name: "India Tourist Visa — Sticker (Service Charge)",
        category: "ASEAN & Asia",
        myrRinggit: 250,
        feeType: "Service Charge",
        feeNote: "Service Charge RM 250 for Sticker Visa (Embassy fee separate)",
        processingTime: "8–10 Working Days",
    }),
    visaItem({
        id: "india-evisa",
        countrySlug: "india",
        countryName: "India",
        name: "India Tourist eVisa (Service Charge)",
        category: "ASEAN & Asia",
        myrRinggit: 80,
        feeType: "Service Charge",
        feeNote: "Service Charge RM 80 for India eVisa (Govt fee separate)",
        processingTime: "3–5 Working Days",
    }),
    visaItem({
        id: "bangladesh",
        countryName: "Bangladesh",
        category: "ASEAN & Asia",
        myrRinggit: 300,
        feeNote: "Tourist visa fee (Applying from Malaysia)",
        processingTime: "3–5 Working Days",
    }),
    visaItem({
        id: "sri-lanka",
        countryName: "Sri Lanka",
        category: "ASEAN & Asia",
        myrRinggit: 200,
        feeNote: "Tourist visa fee (6 months validity, 30-day stay)",
        processingTime: "1 Working Day",
    }),
    visaItem({
        id: "nepal",
        countryName: "Nepal",
        category: "ASEAN & Asia",
        myrRinggit: 100,
        feeNote: "Tourist visa fee (Applying from Malaysia)",
        processingTime: "1 Working Day",
    }),
    visaItem({
        id: "maldives",
        countryName: "Maldives",
        category: "ASEAN & Asia",
        myrRinggit: 100,
        feeNote: "Tourist entry / travel declaration processing fee",
        processingTime: "1 Working Day",
    }),
    visaItem({
        id: "pakistan",
        countryName: "Pakistan",
        category: "ASEAN & Asia",
        myrRinggit: 250,
        feeNote: "Tourist e-Visa fee (Applying from Malaysia)",
        processingTime: "1–3 Working Days",
    }),
    visaItem({
        id: "afghanistan",
        countryName: "Afghanistan",
        category: "ASEAN & Asia",
        myrRinggit: 500,
        feeNote: "Tourist visa fee (Long-term Malaysia visa holders)",
        processingTime: "3–5 Working Days",
    }),
    visaItem({
        id: "azerbaijan",
        countryName: "Azerbaijan",
        category: "ASEAN & Asia",
        myrRinggit: 250,
        feeType: "Service Charge",
        feeNote: "Service Charge RM 250 (Application Fee RM 120 separate)",
        processingTime: "5–7 Working Days",
    }),

    // ── Europe & UK ──
    visaItem({
        id: "schengen",
        countryName: "Schengen (Europe)",
        category: "Europe & UK",
        myrRinggit: 450,
        feeType: "Service Charge",
        feeNote: "Service Charge RM 450 (Embassy Fee €90 / ~RM 420 separate)",
        processingTime: "10–15 Working Days",
        badge: "Popular",
    }),
    visaItem({
        id: "uk",
        countryName: "United Kingdom (UK)",
        category: "Europe & UK",
        myrRinggit: 1850,
        feeNote: "UK Standard Visitor Visa fee (Long-term Malaysia visa holders)",
        processingTime: "15–20 Working Days",
        badge: "Popular",
    }),
    visaItem({
        id: "sweden",
        countryName: "Sweden",
        category: "Europe & UK",
        myrRinggit: 1950,
        feeNote: "Sweden tourist visa fee (Long-term Malaysia visa holders)",
        processingTime: "10–15 Working Days",
    }),
    visaItem({
        id: "turkey",
        countryName: "Turkey",
        category: "Europe & UK",
        myrRinggit: 200,
        feeType: "Service Charge",
        feeNote: "Service Charge RM 200 (Application Fee RM 250 separate)",
        processingTime: "2–3 Weeks",
    }),
    visaItem({
        id: "russia",
        countryName: "Russia",
        category: "Europe & UK",
        myrRinggit: 500,
        feeNote: "Russia tourist visa fee (Long-term Malaysia visa holders)",
        processingTime: "5–8 Working Days",
    }),
    visaItem({
        id: "serbia",
        countryName: "Serbia",
        category: "Europe & UK",
        myrRinggit: 2550,
        feeNote: "Serbia tourist visa fee (Long-term Malaysia visa holders)",
        processingTime: "20–25 Working Days",
    }),

    // ── Middle East & Africa ──
    visaItem({
        id: "uae",
        countryName: "UAE (Dubai)",
        category: "Middle East & Africa",
        myrRinggit: 2000,
        feeNote: "Starting from RM 2,000 (Tourist visa package from Malaysia)",
        processingTime: "5–10 Working Days",
    }),
    visaItem({
        id: "qatar",
        countryName: "Qatar",
        category: "Middle East & Africa",
        myrRinggit: 450,
        feeNote: "Qatar tourist visa fee (Applying from Malaysia)",
        processingTime: "5–8 Working Days",
    }),
    visaItem({
        id: "egypt",
        countryName: "Egypt",
        category: "Middle East & Africa",
        myrRinggit: 500,
        feeNote: "Egypt tourist visa fee (Long-term Malaysia visa holders)",
        processingTime: "3–5 Working Days",
    }),
    visaItem({
        id: "kenya",
        countryName: "Kenya",
        category: "Middle East & Africa",
        myrRinggit: 350,
        feeNote: "Kenya eTA / tourist visa fee (Applying from Malaysia)",
        processingTime: "10–15 Working Days",
    }),

    // ── Americas & Oceania ──
    visaItem({
        id: "usa",
        countryName: "United States (USA)",
        category: "Americas & Oceania",
        myrRinggit: 3000,
        feeNote: "USA B1/B2 tourist visa fee (Long-term Malaysia visa holders)",
        processingTime: "10–15 Working Days",
        badge: "Popular",
    }),
    visaItem({
        id: "canada",
        countryName: "Canada",
        category: "Americas & Oceania",
        myrRinggit: 450,
        feeType: "Service Charge",
        feeNote: "Service Charge RM 450 (Embassy Fee CAD 185 / ~RM 540 separate)",
        processingTime: "15–25 Working Days",
    }),
    visaItem({
        id: "australia",
        countryName: "Australia",
        category: "Americas & Oceania",
        myrRinggit: 450,
        feeType: "Service Charge",
        feeNote: "Service Charge RM 450 (Embassy Fee AUD 250 / ~RM 720 separate)",
        processingTime: "20–25 Working Days",
        badge: "Popular",
    }),
    visaItem({
        id: "new-zealand",
        countryName: "New Zealand",
        category: "Americas & Oceania",
        myrRinggit: 450,
        feeType: "Service Charge",
        feeNote: "Service Charge RM 450 (Embassy Fee NZD 441 / ~RM 1,050 separate)",
        processingTime: "10–15 Working Days",
    }),
    visaItem({
        id: "argentina",
        countryName: "Argentina",
        category: "Americas & Oceania",
        myrRinggit: 850,
        feeNote: "Argentina tourist visa fee (Long-term Malaysia visa holders)",
        processingTime: "25–28 Working Days",
    }),
    visaItem({
        id: "papua-new-guinea",
        countryName: "Papua New Guinea",
        category: "Americas & Oceania",
        myrRinggit: 150,
        feeNote: "Papua New Guinea tourist visa fee (Applying from Malaysia)",
        processingTime: "3–5 Working Days",
    }),
];

export const VISA_REGIONS: Array<"All" | VisaRegion> = [
    "All",
    "ASEAN & Asia",
    "Europe & UK",
    "Middle East & Africa",
    "Americas & Oceania",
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
