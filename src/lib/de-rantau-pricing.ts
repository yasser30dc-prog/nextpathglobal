import type { SupportedCurrency } from "./stripe-catalog";

export const DE_RANTAU_SERVICE_ID = "de-rantau";
export const DE_RANTAU_MAIN_MDEC_FEE_MYR = 1080; // RM 1,000 + 8% SST
export const DE_RANTAU_DEPENDENT_MDEC_FEE_MYR = 540; // RM 500 + 8% SST per dependent
export const DE_RANTAU_SERVICE_CHARGE_MYR = 500; // NextPath Global service charge
export const DE_RANTAU_MAX_DEPENDENTS = 5;
export const DE_RANTAU_MYR_PER_USD = 4.45;

export type DeRantauCategory = "freelancer" | "remoteWorker";

export interface DeRantauPricingSummary {
    dependents: number;
    mainMdecFeeMyr: number;
    dependentsMdecFeeMyr: number;
    serviceChargeMyr: number;
    totalMyr: number;
    totalUsd: number;
    amountInMinorUnits: number;
    currency: SupportedCurrency;
    serviceName: string;
    shortDescription: string;
}

export function clampDeRantauDependents(raw: unknown): number {
    const num = Number(raw);
    if (!Number.isFinite(num) || num <= 0) return 0;
    return Math.min(DE_RANTAU_MAX_DEPENDENTS, Math.floor(num));
}

export function myrToUsdWhole(myrAmount: number): number {
    return Math.max(10, Math.round(myrAmount / DE_RANTAU_MYR_PER_USD));
}

export function calculateDeRantauPricing(
    rawDependents: unknown,
    currency: SupportedCurrency
): DeRantauPricingSummary {
    const dependents = clampDeRantauDependents(rawDependents);
    const mainMdecFeeMyr = DE_RANTAU_MAIN_MDEC_FEE_MYR;
    const dependentsMdecFeeMyr = dependents * DE_RANTAU_DEPENDENT_MDEC_FEE_MYR;
    const serviceChargeMyr = DE_RANTAU_SERVICE_CHARGE_MYR;
    const totalMyr = mainMdecFeeMyr + dependentsMdecFeeMyr + serviceChargeMyr;
    const totalUsd = myrToUsdWhole(totalMyr);

    const amountInMinorUnits =
        currency === "myr" ? Math.round(totalMyr * 100) : totalUsd * 100;

    const serviceName =
        dependents > 0
            ? `DE Rantau Nomad Pass (Main + ${dependents} Dependent${dependents > 1 ? "s" : ""})`
            : "DE Rantau Nomad Pass (Main Applicant)";

    const breakdownParts = [
        `MDEC Main Fee RM ${mainMdecFeeMyr.toLocaleString("en-MY")}`,
        ...(dependents > 0
            ? [`${dependents} Dep. MDEC Fee RM ${dependentsMdecFeeMyr.toLocaleString("en-MY")}`]
            : []),
        `NextPath Service Charge RM ${serviceChargeMyr.toLocaleString("en-MY")}`,
    ];

    return {
        dependents,
        mainMdecFeeMyr,
        dependentsMdecFeeMyr,
        serviceChargeMyr,
        totalMyr,
        totalUsd,
        amountInMinorUnits,
        currency,
        serviceName,
        shortDescription: breakdownParts.join(" + "),
    };
}
