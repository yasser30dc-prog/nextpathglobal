import crypto from "crypto";
import type { SupportedCurrency } from "./stripe-catalog";

const STRIPE_API_BASE = "https://api.stripe.com/v1";

export class StripeApiError extends Error {
    status: number;
    code?: string;
    type?: string;

    constructor(message: string, status: number, code?: string, type?: string) {
        super(message);
        this.name = "StripeApiError";
        this.status = status;
        this.code = code;
        this.type = type;
    }
}

export function getStripeSecretKey(): string {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
        throw new StripeApiError(
            "Stripe is not configured yet. Please add STRIPE_SECRET_KEY to your environment variables.",
            500,
            "stripe_not_configured"
        );
    }
    return key;
}

export function isStripeTestMode(): boolean {
    const key = process.env.STRIPE_SECRET_KEY || "";
    return key.startsWith("sk_test_") || key.startsWith("rk_test_");
}

function appendFormParams(params: URLSearchParams, value: unknown, prefix = ""): void {
    if (value === undefined || value === null) return;

    if (Array.isArray(value)) {
        value.forEach((item, index) => {
            appendFormParams(params, item, `${prefix}[${index}]`);
        });
        return;
    }

    if (typeof value === "object") {
        Object.entries(value as Record<string, unknown>).forEach(([k, v]) => {
            const nextKey = prefix ? `${prefix}[${k}]` : k;
            appendFormParams(params, v, nextKey);
        });
        return;
    }

    params.append(prefix, String(value));
}

export async function stripeRequest<T>(
    path: string,
    options: {
        method?: "GET" | "POST" | "DELETE";
        body?: Record<string, unknown>;
        query?: Record<string, string | number | boolean | undefined>;
        idempotencyKey?: string;
    } = {}
): Promise<T> {
    const secretKey = getStripeSecretKey();
    const method = options.method || "GET";

    let url = `${STRIPE_API_BASE}${path}`;
    if (options.query) {
        const searchParams = new URLSearchParams();
        Object.entries(options.query).forEach(([k, v]) => {
            if (v !== undefined) searchParams.append(k, String(v));
        });
        const qs = searchParams.toString();
        if (qs) url += `?${qs}`;
    }

    const headers: Record<string, string> = {
        Authorization: `Bearer ${secretKey}`,
    };

    if (options.idempotencyKey) {
        headers["Idempotency-Key"] = options.idempotencyKey;
    }

    let requestBody: string | undefined;
    if (options.body && method !== "GET") {
        const formParams = new URLSearchParams();
        appendFormParams(formParams, options.body);
        requestBody = formParams.toString();
        headers["Content-Type"] = "application/x-www-form-urlencoded";
    }

    const response = await fetch(url, {
        method,
        headers,
        body: requestBody,
        cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
        const err = data?.error || {};
        throw new StripeApiError(
            err.message || `Stripe API request failed with status ${response.status}`,
            response.status,
            err.code,
            err.type
        );
    }

    return data as T;
}

export interface StripeCheckoutSessionResponse {
    id: string;
    url: string | null;
    status: string | null;
    payment_status: string;
    amount_total: number | null;
    currency: string | null;
    customer_email: string | null;
    customer_details?: {
        email?: string | null;
        name?: string | null;
        phone?: string | null;
    } | null;
    invoice?: string | { id: string; hosted_invoice_url?: string | null; invoice_pdf?: string | null; number?: string | null } | null;
    metadata?: Record<string, string> | null;
}

export interface StripeCustomerResponse {
    id: string;
    email: string | null;
    name: string | null;
    phone: string | null;
}

export interface StripeInvoiceResponse {
    id: string;
    number: string | null;
    status: string | null;
    currency: string;
    amount_due: number;
    amount_paid: number;
    due_date: number | null;
    hosted_invoice_url: string | null;
    invoice_pdf: string | null;
    customer_email: string | null;
    customer_name: string | null;
    metadata?: Record<string, string> | null;
}

export async function findOrCreateStripeCustomer(params: {
    email: string;
    name: string;
    phone?: string;
    metadata?: Record<string, string>;
}): Promise<StripeCustomerResponse> {
    const existing = await stripeRequest<{ data: StripeCustomerResponse[] }>("/customers", {
        method: "GET",
        query: { email: params.email, limit: 1 },
    });

    if (existing.data.length > 0) {
        return existing.data[0];
    }

    return stripeRequest<StripeCustomerResponse>("/customers", {
        method: "POST",
        body: {
            email: params.email,
            name: params.name,
            phone: params.phone || undefined,
            metadata: params.metadata,
        },
    });
}

export async function createAndSendHostedInvoice(params: {
    customerEmail: string;
    customerName: string;
    customerPhone?: string;
    currency: SupportedCurrency;
    amountInMinorUnits: number;
    description: string;
    daysUntilDue?: number;
    metadata?: Record<string, string>;
    idempotencyKey: string;
}): Promise<StripeInvoiceResponse> {
    const customer = await findOrCreateStripeCustomer({
        email: params.customerEmail,
        name: params.customerName,
        phone: params.customerPhone,
        metadata: { source: "nextpathglobal.my" },
    });

    // 1. Create draft invoice with send_invoice collection method
    const draftInvoice = await stripeRequest<StripeInvoiceResponse>("/invoices", {
        method: "POST",
        idempotencyKey: `${params.idempotencyKey}-inv`,
        body: {
            customer: customer.id,
            collection_method: "send_invoice",
            days_until_due: params.daysUntilDue ?? 7,
            currency: params.currency,
            auto_advance: true,
            description: params.description,
            footer:
                "NextPath Global Sdn Bhd (ROC: 1637994-A) | Level 41, The Intermark, Vista Tower, Kuala Lumpur | Dhaka Office: House 18, Road 11, Dhaka 1229 | info@nextpathglobal.my",
            metadata: params.metadata,
        },
    });

    // 2. Attach invoice item directly to this draft invoice
    await stripeRequest("/invoiceitems", {
        method: "POST",
        idempotencyKey: `${params.idempotencyKey}-item`,
        body: {
            customer: customer.id,
            invoice: draftInvoice.id,
            amount: params.amountInMinorUnits,
            currency: params.currency,
            description: params.description,
        },
    });

    // 3. Finalize invoice so hosted_invoice_url and invoice_pdf are generated
    await stripeRequest<StripeInvoiceResponse>(`/invoices/${draftInvoice.id}/finalize`, {
        method: "POST",
        idempotencyKey: `${params.idempotencyKey}-finalize`,
    });

    // 4. Send invoice email to the client via Stripe
    const sentInvoice = await stripeRequest<StripeInvoiceResponse>(`/invoices/${draftInvoice.id}/send`, {
        method: "POST",
        idempotencyKey: `${params.idempotencyKey}-send`,
    });

    return sentInvoice;
}

export interface StripeWebhookEvent {
    id: string;
    type: string;
    livemode: boolean;
    created: number;
    data: {
        object: Record<string, unknown>;
    };
}

/**
 * Verifies a Stripe webhook signature using HMAC-SHA256 and constant-time comparison.
 * Follows Stripe's official `Stripe-Signature` header format: `t=<timestamp>,v1=<hex_sig>`.
 */
export function verifyStripeWebhookSignature(
    rawBody: string,
    signatureHeader: string | null,
    webhookSecret: string,
    toleranceSeconds = 300
): StripeWebhookEvent {
    if (!signatureHeader) {
        throw new Error("Missing Stripe-Signature header");
    }

    const parts = signatureHeader.split(",").map((part) => part.trim());
    let timestamp = "";
    const signatures: string[] = [];

    for (const part of parts) {
        const [key, value] = part.split("=");
        if (key === "t" && value) timestamp = value;
        if (key === "v1" && value) signatures.push(value);
    }

    if (!timestamp || signatures.length === 0) {
        throw new Error("Invalid Stripe-Signature header format");
    }

    const timestampNum = Number(timestamp);
    if (!Number.isFinite(timestampNum)) {
        throw new Error("Invalid webhook timestamp");
    }

    const nowSeconds = Math.floor(Date.now() / 1000);
    if (Math.abs(nowSeconds - timestampNum) > toleranceSeconds) {
        throw new Error("Webhook timestamp outside allowed tolerance window");
    }

    const signedPayload = `${timestamp}.${rawBody}`;
    const expectedSignature = crypto
        .createHmac("sha256", webhookSecret)
        .update(signedPayload, "utf8")
        .digest("hex");

    const expectedBuf = Buffer.from(expectedSignature, "hex");
    const isValid = signatures.some((sig) => {
        try {
            const sigBuf = Buffer.from(sig, "hex");
            if (sigBuf.length !== expectedBuf.length) return false;
            return crypto.timingSafeEqual(expectedBuf, sigBuf);
        } catch {
            return false;
        }
    });

    if (!isValid) {
        throw new Error("Webhook signature verification failed");
    }

    return JSON.parse(rawBody) as StripeWebhookEvent;
}
