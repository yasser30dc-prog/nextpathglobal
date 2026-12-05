import type { SupportedCurrency } from "./stripe-catalog";

export class PayPalApiError extends Error {
    status: number;
    code?: string;

    constructor(message: string, status: number, code?: string) {
        super(message);
        this.name = "PayPalApiError";
        this.status = status;
        this.code = code;
    }
}

export function getPayPalBaseUrl(): string {
    const env = (process.env.PAYPAL_ENV || "sandbox").toLowerCase().trim();
    return env === "live" || env === "production"
        ? "https://api-m.paypal.com"
        : "https://api-m.sandbox.paypal.com";
}

export function getPayPalCredentials(): { clientId: string; clientSecret: string } {
    const clientId = process.env.PAYPAL_CLIENT_ID;
    const clientSecret = process.env.PAYPAL_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
        throw new PayPalApiError(
            "PayPal is not configured yet. Please add PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET to your environment variables.",
            500,
            "paypal_not_configured"
        );
    }

    return { clientId, clientSecret };
}

export async function getPayPalAccessToken(): Promise<string> {
    const { clientId, clientSecret } = getPayPalCredentials();
    const baseUrl = getPayPalBaseUrl();
    const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

    const response = await fetch(`${baseUrl}/v1/oauth2/token`, {
        method: "POST",
        headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: "grant_type=client_credentials",
        cache: "no-store",
    });

    const data = await response.json();
    if (!response.ok || !data.access_token) {
        throw new PayPalApiError(
            data.error_description || data.error || "Failed to authenticate with PayPal.",
            response.status || 500,
            data.error
        );
    }

    return data.access_token as string;
}

export interface PayPalLink {
    href: string;
    rel: string;
    method?: string;
}

export interface PayPalOrderResponse {
    id: string;
    status: string;
    links?: PayPalLink[];
    payer?: {
        email_address?: string;
        name?: {
            given_name?: string;
            surname?: string;
        };
    };
    purchase_units?: Array<{
        reference_id?: string;
        description?: string;
        custom_id?: string;
        amount?: {
            currency_code?: string;
            value?: string;
        };
        payments?: {
            captures?: Array<{
                id: string;
                status: string;
                amount?: {
                    currency_code?: string;
                    value?: string;
                };
            }>;
        };
    }>;
}

export async function createPayPalOrder(params: {
    amountInMinorUnits: number;
    currency: SupportedCurrency;
    serviceId: string;
    serviceName: string;
    description: string;
    referenceNote?: string;
    returnUrl: string;
    cancelUrl: string;
}): Promise<{ orderId: string; approveUrl: string }> {
    const accessToken = await getPayPalAccessToken();
    const baseUrl = getPayPalBaseUrl();

    const value = (params.amountInMinorUnits / 100).toFixed(2);
    const currencyCode = params.currency.toUpperCase();
    const fullDescription = params.referenceNote
        ? `${params.serviceName} (Ref: ${params.referenceNote})`.slice(0, 127)
        : params.serviceName.slice(0, 127);

    const payload = {
        intent: "CAPTURE",
        purchase_units: [
            {
                reference_id: params.serviceId.slice(0, 256),
                description: fullDescription,
                custom_id: params.referenceNote
                    ? `${params.serviceId}|${params.referenceNote}`.slice(0, 127)
                    : params.serviceId.slice(0, 127),
                amount: {
                    currency_code: currencyCode,
                    value,
                },
            },
        ],
        payment_source: {
            paypal: {
                experience_context: {
                    payment_method_preference: "IMMEDIATE_PAYMENT_REQUIRED",
                    brand_name: "NextPath Global Sdn Bhd",
                    locale: "en-US",
                    landing_page: "LOGIN",
                    shipping_preference: "NO_SHIPPING",
                    user_action: "PAY_NOW",
                    return_url: params.returnUrl,
                    cancel_url: params.cancelUrl,
                },
            },
        },
    };

    const response = await fetch(`${baseUrl}/v2/checkout/orders`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            Prefer: "return=representation",
        },
        body: JSON.stringify(payload),
        cache: "no-store",
    });

    const data = (await response.json()) as PayPalOrderResponse & {
        message?: string;
        name?: string;
        details?: Array<{ issue?: string; description?: string }>;
    };

    if (!response.ok) {
        const detailMsg = data.details?.[0]?.description || data.message || "Failed to create PayPal order.";
        const issueCode = data.details?.[0]?.issue || data.name;
        throw new PayPalApiError(detailMsg, response.status, issueCode);
    }

    const approveLink = data.links?.find(
        (link) => link.rel === "payer-action" || link.rel === "approve"
    )?.href;

    if (!approveLink) {
        throw new PayPalApiError("PayPal did not return an approval URL.", 500, "missing_approve_url");
    }

    return {
        orderId: data.id,
        approveUrl: approveLink,
    };
}

export async function capturePayPalOrder(orderId: string): Promise<PayPalOrderResponse> {
    const accessToken = await getPayPalAccessToken();
    const baseUrl = getPayPalBaseUrl();

    const response = await fetch(`${baseUrl}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            Prefer: "return=representation",
        },
        cache: "no-store",
    });

    const data = (await response.json()) as PayPalOrderResponse & {
        message?: string;
        name?: string;
        details?: Array<{ issue?: string; description?: string }>;
    };

    if (!response.ok) {
        // If already captured, retrieve the order cleanly instead of failing
        if (data.details?.[0]?.issue === "ORDER_ALREADY_CAPTURED") {
            return getPayPalOrder(orderId);
        }
        const detailMsg = data.details?.[0]?.description || data.message || "Failed to capture PayPal payment.";
        throw new PayPalApiError(detailMsg, response.status, data.details?.[0]?.issue || data.name);
    }

    return data;
}

export async function getPayPalOrder(orderId: string): Promise<PayPalOrderResponse> {
    const accessToken = await getPayPalAccessToken();
    const baseUrl = getPayPalBaseUrl();

    const response = await fetch(`${baseUrl}/v2/checkout/orders/${encodeURIComponent(orderId)}`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
        },
        cache: "no-store",
    });

    const data = (await response.json()) as PayPalOrderResponse & {
        message?: string;
        name?: string;
    };

    if (!response.ok) {
        throw new PayPalApiError(
            data.message || "Failed to retrieve PayPal order details.",
            response.status,
            data.name
        );
    }

    return data;
}
