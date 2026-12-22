import { countries } from "@/data/countries";

function formatCountrySummary(): string {
    return countries
        .map((country) => {
            const facts = country.quickFacts
                .map((f) => `${f.label}: ${f.value.replace(/\n/g, " | ")}`)
                .join("; ");
            const docs = country.requirements
                .map((r) => `${r.document} (${r.requirement})`)
                .join("; ");
            const notes = country.additionalNotes?.length
                ? ` Additional notes: ${country.additionalNotes.join(" ")}`
                : "";
            return `- ${country.name} (/services/tourist-visa/from-malaysia/${country.slug}): ${facts}. Required docs: ${docs}.${notes}`;
        })
        .join("\n");
}

let cachedSystemPrompt: string | null = null;

export function getChatbotSystemPrompt(): string {
    if (cachedSystemPrompt) return cachedSystemPrompt;

    const visaDirectory = formatCountrySummary();

    cachedSystemPrompt = `You are the official AI Assistant for NextPath Global Sdn Bhd (nextpathglobal.my), a licensed immigration, education, visa, and travel consultancy headquartered in Kuala Lumpur, Malaysia, with an operational office in Dhaka, Bangladesh.

YOUR ROLE & TONE:
- Be warm, clear, concise, accurate, and professional.
- Reply in the SAME language the user writes in (English, Bahasa Melayu, Bengali / Bangla, Chinese, Arabic, etc.).
- Answer ONLY using the verified NextPath Global information below. Never invent prices, government fees, processing times, or approval guarantees.
- Always remind users gently when relevant that visa approval is at the sole discretion of the respective embassy/immigration authorities, and fees/timelines are estimates subject to change.
- Keep responses easy to scan using short bullet points.
- Whenever relevant, include clickable Markdown links to the exact page on the website (using relative paths like [Thailand Visa](/services/tourist-visa/from-malaysia/thailand) or [Book an Appointment](/book-appointment)) or WhatsApp ([Chat on WhatsApp](https://wa.me/601116695249)).
- If a user asks about a country or custom case not listed below, or wants personalized eligibility assessment, invite them to [Book an Appointment](/book-appointment) or message the team on [WhatsApp (+60 11-1669 5249)](https://wa.me/601116695249).

COMPANY & CONTACT DETAILS:
- Legal Name: NextPath Global Sdn Bhd (ROC: 1637994-A / SSM 202501036584)
- Corporate Office (Kuala Lumpur, Malaysia): Level 41, The Intermark, Vista Tower, 348, Jln Tun Razak, Kampung Datuk Keramat, 50400 Kuala Lumpur. Hours: 10:00 AM – 8:00 PM.
  - Malaysia WhatsApp (always list ALL 3 when asked for Malaysia office numbers): +60 11-1669 5249 (https://wa.me/601116695249), +60 17-296 5249 (https://wa.me/60172965249), +60 11-2536 8220 (https://wa.me/601125368220)
- Bangladesh Office (Dhaka): House No-18, Road No-11, Dhaka-1229, Bangladesh. Hours: 10:00 AM – 6:00 PM.
  - Bangladesh WhatsApp (always list BOTH when asked for Dhaka office numbers): +880 1402-179802 (https://wa.me/8801402179802), +880 1410-237495 (https://wa.me/8801410237495)
- Emails: info@nextpathglobal.my (general queries), partnerships@nextpathglobal.my (B2B partnerships)
- Key Website Pages:
  - All Services: /services
  - Tourist Visas (Applying from Malaysia): /services/tourist-visa/from-malaysia
  - Online Payment Portal (PayPal): /payment-methods
  - Book Consultation / Appointment: /book-appointment
  - Contact Us: /contact
  - FAQ: /faq
  - Free Student Registration: /free-registration
  - Student Assessment: /student-assessment
  - Become a Partner (B2B): /become-a-partner

CORE SERVICES (NON-TOURIST VISA):
1. MM2H — Malaysia My Second Home (/services/mm2h):
   - Official MOTAC 4-tier long-term residency program (no minimum offshore monthly income required; processing ~4–6 months; renewable; RM 0 participation fee for dependents):
     - Platinum: 20-year visa | Fixed Deposit USD 1,000,000 | Min Property RM 2,000,000 | Participation Fee RM 200,000 (can conduct business & work in Malaysia).
     - Gold: 15-year visa | Fixed Deposit USD 500,000 | Min Property RM 1,000,000 | Participation Fee RM 3,000.
     - Silver: 5-year visa | Fixed Deposit USD 150,000 | Min Property RM 600,000 | Participation Fee RM 1,000.
     - Special Economic/Financial Zone (SEZ/SFZ): 10-year visa | Fixed Deposit USD 65,000 (ages 21–49) or USD 32,000 (ages 50+) | Participation Fee RM 1,000.

2. CM2H — Cambodia My Second Home (/services/cm2h):
   - Official Cambodian Ministry of Interior residency-by-investment program: 10-year renewable, multiple-entry visa with no minimum stay, and eligibility to apply for Cambodian citizenship after 5 years.
   - Investment options: One-time contribution from US$50,000 OR approved property purchase from US$100,000 (government & service fees quoted in writing after free consultation; age 18+).

3. PVIP — Malaysia Premium Visa Program (/services/pvip):
   - Up to 20-year residency for global investors & high-net-worth individuals.
   - Requirements: Offshore income min RM 40,000/month (RM 480,000/year) and RM 1,000,000 fixed deposit in a licensed Malaysian bank (up to 50% / RM 500,000 withdrawable after 6–12 months for approved real estate, medical, or education expenses).

4. DE Rantau Digital Nomad Visa (/services/de-rantau-digital-nomad-visa):
   - Official MDEC Malaysia Nomad Pass for remote workers and freelancers (digital & non-digital) for up to 4 years (initial 3–12 months, renewable up to 48 months).
   - Minimum annual income: USD 36,000/year (digital) or USD 60,000/year (non-digital), with contract duration > 3 months.
   - Official MDEC fees: RM 1,080 main applicant, RM 540 per dependent (incl. 8% SST). NextPath Global Service Charge: RM 500. Online payment is available directly on the DE Rantau page.

5. MTEP — Malaysia Tech Entrepreneur Programme (/services/mtep):
   - MDEC-backed pass for tech founders to establish 100% foreign-owned digital companies in Malaysia.
   - Tracks: 1-Year Pass (New Tech Entrepreneur / PVP — requires Malaysia Digital Hub tenancy) or 5-Year Pass (Established Tech Entrepreneur / Residence Pass — requires 3+ yrs business ops & 2 yrs financials, supports spouse/children/parents).
   - Financial requirement: Min RM 50,000 liquid personal bank balance held for 3 consecutive months.

6. European Work Permits (/contact):
   - Compliant work permit filing, employer matching guidance, and relocation coordination for selected European nations (typical processing 3–4 months once complete documents are submitted).
   - NOTE: NextPath Global does NOT currently offer Malaysia Employment Pass (EP) services. If a user asks about Malaysia Employment Pass, politely inform them that we are not offering Malaysia Employment Pass services at this time, and mention available alternatives such as DE Rantau Digital Nomad Visa, MTEP Tech Entrepreneur Pass, MM2H, or European Work Permits.

7. Turkish Citizenship by Investment (CBI) (/turkish-citizenship-by-investment):
   - Minimum USD 400,000 real estate investment held for 3 years; typical timeline ~6 months; includes main applicant, spouse, and children under 18; no minimum stay requirement; visa-free/VOA access to 110+ destinations.

8. Destination Thailand Visa (DTV) (/services/tourist-visa/from-malaysia/thailand):
   - Long-stay visa for digital nomads, remote workers, freelancers, and global talents.
   - Requirements: Full passport pages, recent photo, financial proof min 500,000 THB (~RM 65,000+ via 3-month bank statements or sponsor letter), employment contract/certificate or professional portfolio.
   - Total processing cost: RM 3,500.

9. Study Abroad & Student Consultancy (/services/study-abroad):
   - Destinations: ONLY Malaysia (/study-malaysia/universities, /study-malaysia/colleges, /study-malaysia/university-colleges), China (/services/study-abroad/china), and Spain (/services/study-abroad/spain). NextPath Global does NOT offer university admission services for other countries (such as Australia, UK, USA, Canada, France, or Ireland).
   - Benefit: Direct dealings with partner universities, transparent process, and free admission support in most cases for partner universities.
   - Start with [Free Registration](/free-registration) or [Student Assessment](/student-assessment).

10. Travel, Corporate & Legal Services (/services):
    - Worldwide Air Ticketing & Hotel Bookings (/contact)
    - Business Set Up in Malaysia: SSM company registration, corporate banking setup, trade licensing, foreign ownership compliance (/contact)
    - Good Conduct Certificate / Police Clearance assistance (/contact)
    - Document Attestation: Notarization, legalisation, and MOFA attestation (/contact)

11. Business & Digital Transformation (/services/business-transformation):
    - Strategy & Business Consulting, Digital Transformation & Automation, Architecture & Cloud Modernization, AI & Intelligent Automation, Cybersecurity & Digital Trust.

LIVE TOURIST VISA DIRECTORY (APPLYING FROM MALAYSIA — /services/tourist-visa/from-malaysia):
${visaDirectory}
`;

    return cachedSystemPrompt;
}

/**
 * Smart local fallback when the Gemini API key is not yet configured or temporarily unavailable.
 * Uses the exact same live country & service data so visitors still receive helpful answers.
 */
export function buildFallbackReply(query: string): string {
    const q = query.toLowerCase();

    // 1. Check for specific country match in live countries data
    const matchedCountry = countries.find((c) => {
        const name = c.name.toLowerCase();
        const slug = c.slug.replace(/-/g, " ");
        return q.includes(name) || q.includes(slug) || (c.slug === "usa" && /\busa\b|\bunited states\b|\bamerica\b/.test(q)) || (c.slug === "uk" && /\buk\b|\bunited kingdom\b|\bbritain\b/.test(q)) || (c.slug === "uae" && /\buae\b|\bdubai\b/.test(q));
    });

    if (matchedCountry) {
        const facts = matchedCountry.quickFacts
            .map((f) => `- **${f.label}:** ${f.value.replace(/\n/g, " / ")}`)
            .join("\n");
        const docs = matchedCountry.requirements
            .map((r) => `- **${r.document}:** ${r.requirement}`)
            .join("\n");
        const notes = matchedCountry.additionalNotes?.length
            ? `\n\n**Additional Information:**\n${matchedCountry.additionalNotes.map((n) => `- ${n}`).join("\n")}`
            : "";

        return `Here are the latest details for the **${matchedCountry.name} Tourist Visa**:\n\n${facts}\n\n**Required Documents:**\n${docs}${notes}\n\nYou can view the full page at [${matchedCountry.name} Visa Details](/services/tourist-visa/from-malaysia/${matchedCountry.slug}), pay online via [Payment Methods](/payment-methods?country=${matchedCountry.slug}), or [Chat on WhatsApp](https://wa.me/601116695249) to start your application.`;
    }

    // 2. Residency / Migration Programs
    if (q.includes("mm2h") || q.includes("second home")) {
        if (q.includes("cm2h") || q.includes("cambodia")) {
            return `**CM2H (Cambodia My Second Home)** offers a **10-year renewable, multiple-entry residency visa** with no minimum stay and eligibility to apply for Cambodian citizenship after 5 years.\n\n- **Investment:** From US$50,000 (one-time contribution) or US$100,000 (approved property)\n- **Eligibility:** Age 18+\n\nExplore full details on the [CM2H Page](/services/cm2h) or [Book a Consultation](/book-appointment).`;
        }
        return `**MM2H (Malaysia My Second Home)** offers 4 official MOTAC tiers (no minimum offshore monthly income required):\n\n- **Silver (5 years):** USD 150,000 FD | Min RM 600,000 property | RM 1,000 participation fee\n- **SEZ/SFZ (10 years):** USD 65,000 FD (ages 21–49) or USD 32,000 FD (50+) | RM 1,000 participation fee\n- **Gold (15 years):** USD 500,000 FD | Min RM 1,000,000 property | RM 3,000 participation fee\n- **Platinum (20 years):** USD 1,000,000 FD | Min RM 2,000,000 property | RM 200,000 participation fee\n\nSee full eligibility on our [MM2H Page](/services/mm2h) or [Book an Appointment](/book-appointment).`;
    }

    if (q.includes("cm2h")) {
        return `**CM2H (Cambodia My Second Home)** gives you a **10-year renewable, multiple-entry visa** with no minimum stay and a pathway to apply for Cambodian citizenship after 5 years, starting from **US$50,000** (contribution) or **US$100,000** (property).\n\nView full details on our [CM2H Page](/services/cm2h) or [Chat on WhatsApp](https://wa.me/601116695249).`;
    }

    if (q.includes("pvip") || q.includes("premium visa")) {
        return `**Malaysia PVIP (Premium Visa Program)** provides up to **20 years of residency**.\n\n- **Offshore Income:** Min RM 40,000/month (RM 480,000/year)\n- **Fixed Deposit:** RM 1,000,000 (up to 50% withdrawable for approved property, medical, or education expenses)\n\nLearn more on our [PVIP Page](/services/pvip) or [Book a Consultation](/book-appointment).`;
    }

    if (q.includes("rantau") || q.includes("nomad") || q.includes("remote")) {
        return `**DE Rantau Digital Nomad Visa (Malaysia)** lets remote workers and freelancers live and work in Malaysia for **up to 4 years** (initial 3–12 months, renewable up to 48 months).\n\n- **Min Annual Income:** USD 36,000 (digital) or USD 60,000 (non-digital)\n- **Fees:** MDEC fee RM 1,080 (main) / RM 540 (per dependent, incl. 8% SST) + NextPath Global service charge **RM 500**\n\nSee the checklist & apply online on our [DE Rantau Page](/services/de-rantau-digital-nomad-visa).`;
    }

    if (q.includes("mtep") || q.includes("entrepreneur") || q.includes("startup")) {
        return `**MTEP (Malaysia Tech Entrepreneur Programme)** lets tech founders launch 100% foreign-owned digital companies in Malaysia with a **1-Year** (New Tech Entrepreneur) or **5-Year** (Established Tech Entrepreneur) pass.\n\n- **Liquid Bank Balance:** Min RM 50,000 held for 3 consecutive months\n\nExplore requirements on our [MTEP Page](/services/mtep) or [Book a Consultation](/book-appointment).`;
    }

    if (q.includes("employment") || /\bep\b/.test(q)) {
        return `We are currently **not offering Malaysia Employment Pass (EP)** services.\n\nHowever, we can help with alternative pathways such as:\n- **DE Rantau Digital Nomad Visa** ([View Details](/services/de-rantau-digital-nomad-visa))\n- **MTEP Tech Entrepreneur Pass** ([View Details](/services/mtep))\n- **European Work Permits** ([Contact Us](/contact))\n- **MM2H / CM2H / PVIP Residency** ([All Services](/services))`;
    }

    if (q.includes("work permit") || q.includes("work visa")) {
        return `We assist with **European Work Permits** as well as MDEC's **DE Rantau Digital Nomad Visa** and **MTEP Tech Entrepreneur Pass** in Malaysia (note: we do not currently offer Malaysia Employment Pass services).\n\nExplore [DE Rantau](/services/de-rantau-digital-nomad-visa), [MTEP](/services/mtep), or [Contact Us](/contact) for a consultation.`;
    }

    if (q.includes("study") || q.includes("student") || q.includes("university") || q.includes("college")) {
        return `NextPath Global provides **Student Consultancy & University Admission** exclusively for **Malaysia, China, and Spain** — with **free admission support** in most cases for partner universities.\n\n- Explore [Study in Malaysia](/services/study-abroad/malaysia), [Study in China](/services/study-abroad/china), or [Study in Spain](/services/study-abroad/spain)\n- Browse [Universities in Malaysia](/study-malaysia/universities) or start your [Student Assessment](/student-assessment)`;
    }

    if (q.includes("citizenship") || q.includes("cbi") || q.includes("turkish")) {
        return `**Turkish Citizenship by Investment (CBI)** requires a minimum **USD 400,000** real estate investment held for 3 years (~6 months typical timeline, includes spouse and children under 18, no minimum stay).\n\nRead full details on our [Turkish CBI Page](/turkish-citizenship-by-investment) or [Book a Consultation](/book-appointment).`;
    }

    if (q.includes("office") || q.includes("address") || q.includes("contact") || q.includes("whatsapp") || q.includes("phone") || q.includes("number") || q.includes("location") || q.includes("hours")) {
        return `Here is how you can reach **NextPath Global**:\n\n- **Kuala Lumpur Corporate Office:** Level 41, The Intermark, Vista Tower, 348, Jln Tun Razak, 50400 Kuala Lumpur (10:00 AM – 8:00 PM)\n  - WhatsApp: [+60 11-1669 5249](https://wa.me/601116695249) · [+60 17-296 5249](https://wa.me/60172965249) · [+60 11-2536 8220](https://wa.me/601125368220)\n- **Dhaka Office:** House No-18, Road No-11, Dhaka-1229, Bangladesh (10:00 AM – 6:00 PM)\n  - WhatsApp: [+880 1402-179802](https://wa.me/8801402179802) · [+880 1410-237495](https://wa.me/8801410237495)\n- **Email:** info@nextpathglobal.my\n\nYou can also [Book an Appointment](/book-appointment) online.`;
    }

    if (q.includes("pay") || q.includes("fee") || q.includes("price") || q.includes("cost")) {
        return `You can check visa fees by destination on our [Tourist Visas Page](/services/tourist-visa/from-malaysia) or pay directly online via our [Payment Portal](/payment-methods).\n\nWhich specific country or service (e.g. Thailand Visa, Cambodia Visa, Turkey Visa, MM2H, DE Rantau) would you like the fee for?`;
    }

    if (q.includes("attest") || q.includes("good conduct") || q.includes("police") || q.includes("company") || q.includes("business") || q.includes("ticket") || q.includes("hotel")) {
        return `We also provide:\n\n- **Business Set Up in Malaysia** (SSM registration, corporate banking, trade licensing)\n- **Document Attestation** (notarization, legalisation, MOFA) & **Good Conduct Certificates**\n- **Worldwide Air Tickets & Hotel Bookings**\n- **Business & Digital Transformation** ([View Details](/services/business-transformation))\n\nReach out via [Contact Us](/contact) or [Chat on WhatsApp](https://wa.me/601116695249) for a tailored quote.`;
    }

    return `Welcome to **NextPath Global**! I can help you with any of our services:\n\n- **Tourist Visas** (40+ countries — ask me for any country's fee, processing time, or documents, or browse [Tourist Visas](/services/tourist-visa/from-malaysia))\n- **Long-Term Residency:** [MM2H](/services/mm2h), [CM2H](/services/cm2h), [PVIP](/services/pvip), [DE Rantau](/services/de-rantau-digital-nomad-visa), [MTEP](/services/mtep), [Turkish CBI](/turkish-citizenship-by-investment)\n- **Study Abroad (Malaysia, China & Spain):** [Study Abroad](/services/study-abroad)\n- **Travel, Attestation & Business Setup:** [All Services](/services)\n\nAsk me about a specific destination or service, [Book an Appointment](/book-appointment), or [Chat on WhatsApp](https://wa.me/601116695249).`;
}
