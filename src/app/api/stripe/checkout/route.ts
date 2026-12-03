import { NextRequest, NextResponse } from "next/server";
import {
    getServiceById,
    isSupportedCurrency,
} from "@/lib/stripe-catalog";
import {
    isStripeTestMode,
    StripeApiError,
    StripeCheckoutSessionResponse,
    stripeRequest,
} from "@/lib/stripe";

function getSiteUrl(req: NextRequest): string {
    const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (envUrl) return envUrl.replace(/\/+$/, "");
    const origin = req.headers.get("origin");
    if (origin) return origin.replace(/\/+$/, "");
    return "https://nextpathglobal.my";
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const serviceId = typeof body.serviceId === "string" ? body.serviceId.trim() : "";
        const rawCurrency = typeof body.currency === "string" ? body.currency.toLowerCase().trim() : "myr";
        const customerEmail = typeof body.customerEmail === "string" ? body.customerEmail.trim() : "";
        const customerName = typeof body.customerName === "string" ? body.customerName.trim() : "";
        const referenceNote = typeof body.referenceNote === "string" ? body.referenceNote.trim().slice(0, 200) : "";

        const service = getServiceById(serviceId);
        if (!service) {
            return NextResponse.json(
                { error: "Please select a valid NextPath Global service." },
                { status: 400 }
            );
        }

        if (!isSupportedCurrency(rawCurrency)) {
            return NextResponse.json(
                { error: "Unsupported currency. Please choose MYR or USD." },
                { status: 400 }
            );
        }

        if (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
            return NextResponse.json(
                { error: "Please enter a valid email address." },
                { status: 400 }
            );
        }

        const siteUrl = getSiteUrl(req);
        const testMode = isStripeTestMode();
        const priceId = testMode ? service.sandboxPriceId : service.livePriceId;

        const lineItem = priceId
            ? {
                  price: priceId,
                  quantity: 1,
              }
            : {
                  price_data: {
                      currency: rawCurrency,
                      unit_amount: service.amounts[rawCurrency],
                      product_data: {
                          name: service.name,
                          description: service.shortDescription,
                      },
                  },
                  quantity: 1,
              };

        const metadata: Record<string, string> = {
            service_id: service.id,
            service_name: service.name,
            service_category: service.category,
            source: "nextpathglobal.my",
        };
        if (customerName) metadata.customer_name = customerName;
        if (referenceNote) metadata.reference_note = referenceNote;

        const sessionPayload: Record<string, unknown> = {
            mode: "payment",
            currency: rawCurrency,
            line_items: [lineItem],
            success_url: `${siteUrl}/payment-methods/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${siteUrl}/payment-methods/cancel`,
            allow_promotion_codes: true,
            billing_address_collection: "auto",
            phone_number_collection: { enabled: true },
            invoice_creation: {
                enabled: true,
                invoice_data: {
                    description: referenceNote
                        ? `${service.name} — Ref: ${referenceNote}`
                        : service.name,
                    footer:
                        "NextPath Global Sdn Bhd (ROC: 1637994-A) | Kuala Lumpur & Dhaka | info@nextpathglobal.my",
                    metadata,
                },
            },
            metadata,
        };

        if (customerEmail) {
            sessionPayload.customer_email = customerEmail;
        }

        const session = await stripeRequest<StripeCheckoutSessionResponse>("/checkout/sessions", {
            method: "POST",
            body: sessionPayload,
        });

        if (!session.url) {
            return NextResponse.json(
                { error: "Stripe did not return a checkout URL. Please try again." },
                { status: 500 }
            );
        }

        return NextResponse.json({
            url: session.url,
            sessionId: session.id,
        });
    } catch (error) {
        if (error instanceof StripeApiError) {
            return NextResponse.json(
                { error: error.message, code: error.code },
                { status: error.status >= 400 && error.status < 600 ? error.status : 500 }
            );
        }
        console.error("Stripe checkout session error:", error);
        return NextResponse.json(
            { error: "Unable to initiate Stripe Checkout right now. Please try again." },
            { status: 500 }
        );
    }
}

export async function GET(req: NextRequest) {
    try {
        const sessionId = req.nextUrl.searchParams.get("session_id")?.trim() || "";
        if (!sessionId || !sessionId.startsWith("cs_")) {
            return NextResponse.json(
                { error: "Invalid or missing session_id parameter." },
                { status: 400 }
            );
        }

        const session = await stripeRequest<StripeCheckoutSessionResponse>(
            `/checkout/sessions/${encodeURIComponent(sessionId)}`,
            {
                method: "GET",
                query: { "expand[0]": "invoice" },
            }
        );

        const expandedInvoice =
            session.invoice && typeof session.invoice === "object" ? session.invoice : null;

        return NextResponse.json({
            id: session.id,
            status: session.status,
            paymentStatus: session.payment_status,
            amountTotal: session.amount_total,
            currency: session.currency,
            customerEmail: session.customer_details?.email || session.customer_email || null,
            customerName: session.customer_details?.name || session.metadata?.customer_name || null,
            serviceName: session.metadata?.service_name || "NextPath Global Service",
            referenceNote: session.metadata?.reference_note || null,
            invoiceUrl: expandedInvoice?.hosted_invoice_url || null,
            invoicePdf: expandedInvoice?.invoice_pdf || null,
            invoiceNumber: expandedInvoice?.number || null,
        });
    } catch (error) {
        if (error instanceof StripeApiError) {
            return NextResponse.json(
                { error: error.message },
                { status: error.status >= 400 && error.status < 600 ? error.status : 500 }
            );
        }
        console.error("Stripe checkout retrieve error:", error);
        return NextResponse.json(
            { error: "Unable to retrieve payment details." },
            { status: 500 }
        );
    }
}
