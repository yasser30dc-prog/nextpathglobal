import { NextRequest, NextResponse } from "next/server";
import { getServiceById, isSupportedCurrency } from "@/lib/stripe-catalog";
import { createPayPalOrder, getPayPalOrder, PayPalApiError } from "@/lib/paypal";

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
        const rawCurrency = typeof body.currency === "string" ? body.currency.toLowerCase().trim() : "usd";
        const referenceNote = typeof body.referenceNote === "string" ? body.referenceNote.trim().slice(0, 100) : "";

        const service = getServiceById(serviceId);
        if (!service) {
            return NextResponse.json(
                { error: "Please select a valid Tourist Visa service." },
                { status: 400 }
            );
        }

        if (!isSupportedCurrency(rawCurrency)) {
            return NextResponse.json(
                { error: "Unsupported currency. Please choose MYR or USD." },
                { status: 400 }
            );
        }

        const siteUrl = getSiteUrl(req);
        const { orderId, approveUrl } = await createPayPalOrder({
            amountInMinorUnits: service.amounts[rawCurrency],
            currency: rawCurrency,
            serviceId: service.id,
            serviceName: service.name,
            description: service.shortDescription,
            referenceNote: referenceNote || undefined,
            returnUrl: `${siteUrl}/api/paypal/capture`,
            cancelUrl: `${siteUrl}/payment-methods/cancel`,
        });

        return NextResponse.json({
            url: approveUrl,
            orderId,
        });
    } catch (error) {
        if (error instanceof PayPalApiError) {
            return NextResponse.json(
                { error: error.message, code: error.code },
                { status: error.status >= 400 && error.status < 600 ? error.status : 500 }
            );
        }
        console.error("PayPal checkout error:", error);
        return NextResponse.json(
            { error: "Unable to initiate PayPal Checkout right now. Please try again." },
            { status: 500 }
        );
    }
}

export async function GET(req: NextRequest) {
    try {
        const orderId = req.nextUrl.searchParams.get("order_id")?.trim() || "";
        if (!orderId || orderId.length < 8) {
            return NextResponse.json(
                { error: "Invalid or missing order_id parameter." },
                { status: 400 }
            );
        }

        const order = await getPayPalOrder(orderId);
        const unit = order.purchase_units?.[0];
        const capture = unit?.payments?.captures?.[0];
        const valueStr = capture?.amount?.value || unit?.amount?.value || null;
        const currencyCode = capture?.amount?.currency_code || unit?.amount?.currency_code || "USD";
        const amountTotal = valueStr ? Math.round(Number(valueStr) * 100) : null;

        const payerName = [order.payer?.name?.given_name, order.payer?.name?.surname]
            .filter(Boolean)
            .join(" ");

        const customParts = (unit?.custom_id || "").split("|");
        const referenceNote = customParts.length > 1 ? customParts.slice(1).join("|") : null;

        return NextResponse.json({
            id: capture?.id || order.id,
            provider: "paypal",
            status: order.status,
            paymentStatus: capture?.status || order.status,
            amountTotal,
            currency: currencyCode.toLowerCase(),
            customerEmail: order.payer?.email_address || null,
            customerName: payerName || null,
            serviceName: unit?.description || "NextPath Global Service",
            referenceNote,
            invoiceUrl: null,
            invoicePdf: null,
            invoiceNumber: capture?.id || order.id,
        });
    } catch (error) {
        if (error instanceof PayPalApiError) {
            return NextResponse.json(
                { error: error.message },
                { status: error.status >= 400 && error.status < 600 ? error.status : 500 }
            );
        }
        console.error("PayPal order retrieve error:", error);
        return NextResponse.json(
            { error: "Unable to retrieve PayPal payment details." },
            { status: 500 }
        );
    }
}
