import { Metadata } from "next";
import {
    generateMetadata as genMeta,
    generateBreadcrumbSchema,
    generateServiceSchema,
    generateFAQSchema,
} from "@/lib/metadata";

export const metadata: Metadata = genMeta({
    title: "Cambodia My Second Home (CM2H) Visa | 10-Year Residency & Path to Citizenship",
    description:
        "Get a 10-year renewable Cambodian residency visa from US$50,000, with no minimum stay and a pathway to apply for citizenship after 5 years. Free consultation with NextPath Global.",
    url: "/services/cm2h",
    image: "https://nextpathglobal.my/assets/cm2h/cm2h-hero.jpg",
    keywords: [
        "CM2H",
        "Cambodia My Second Home",
        "CM2H visa",
        "Cambodia residency by investment",
        "Cambodia 10 year visa",
        "Cambodia citizenship after 5 years",
        "KHCA",
        "Cambodia second home",
        "ASEAN residency visa",
        "NextPath Global CM2H",
    ],
});

const cm2hFaqs = [
    {
        question: "Do I need to live in Cambodia to keep my CM2H visa?",
        answer: "No. There is no minimum stay requirement.",
    },
    {
        question: "Can I work in Cambodia with CM2H?",
        answer: "Yes. You can run a business and invest. For employment, a work permit is required.",
    },
    {
        question: "Can my family join me?",
        answer: "Yes. Your spouse can be included in your application, and children can be added as dependents.",
    },
    {
        question: "When can I apply for Cambodian citizenship?",
        answer: "After holding the CM2H visa for five years. Approval is at the discretion of the Cambodian government.",
    },
    {
        question: "Can I buy property with a mortgage?",
        answer: "No. For the real estate option, the property must be fully paid.",
    },
    {
        question: "How much does it cost in total?",
        answer: "The minimum investment is US$50,000 (contribution) or US$100,000 (property). Government and service fees are extra and are quoted in writing after your free consultation.",
    },
    {
        question: "Is the Cambodian passport good for travel?",
        answer: "It gives visa-free or visa-on-arrival access to around 47 destinations, including all ASEAN countries. Its main value is the right to live, own land and do business in Cambodia and across the region.",
    },
];

export default function CM2HLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const breadcrumbSchema = generateBreadcrumbSchema([
        { name: "Home", url: "/" },
        { name: "Services", url: "/services" },
        { name: "Cambodia My Second Home (CM2H)", url: "/services/cm2h" },
    ]);

    const serviceSchema = generateServiceSchema({
        name: "Cambodia My Second Home (CM2H) Visa Consulting",
        description:
            "Official Cambodian residency-by-investment advisory offering a 10-year renewable, multiple-entry visa from US$50,000 with no minimum stay and a 5-year pathway to apply for citizenship.",
        url: "/services/cm2h",
        image: "https://nextpathglobal.my/assets/cm2h/cm2h-hero.jpg",
    });

    const faqSchema = generateFAQSchema(cm2hFaqs);

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
            />
            {children}
        </>
    );
}
