import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import {
    formatStripeAmount,
    getServiceById,
    isSupportedCurrency,
} from "@/lib/stripe-catalog";
import { createAndSendHostedInvoice, StripeApiError } from "@/lib/stripe";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        const customerName = typeof body.customerName === "string" ? body.customerName.trim() : "";
        const customerEmail = typeof body.customerEmail === "string" ? body.customerEmail.trim() : "";
        const customerPhone = typeof body.customerPhone === "string" ? body.customerPhone.trim() : "";
        const serviceId = typeof body.serviceId === "string" ? body.serviceId.trim() : "";
        const rawCurrency = typeof body.currency === "string" ? body.currency.toLowerCase().trim() : "myr";
        const customTitle = typeof body.customTitle === "string" ? body.customTitle.trim().slice(0, 150) : "";
        const referenceNote = typeof body.referenceNote === "string" ? body.referenceNote.trim().slice(0, 200) : "";
        const daysUntilDueRaw = Number(body.daysUntilDue ?? 7);
        const daysUntilDue =
            Number.isInteger(daysUntilDueRaw) && daysUntilDueRaw >= 1 && daysUntilDueRaw <= 30
                ? daysUntilDueRaw
                : 7;

        if (!customerName || customerName.length < 2) {
            return NextResponse.json(
                { error: "Please enter the client's full name." },
                { status: 400 }
            );
        }

        if (!customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
            return NextResponse.json(
                { error: "Please enter a valid email address for the invoice." },
                { status: 400 }
            );
        }

        if (!isSupportedCurrency(rawCurrency)) {
            return NextResponse.json(
                { error: "Unsupported currency. Please choose MYR or USD." },
                { status: 400 }
            );
        }

        let amountInMinorUnits = 0;
        let description = "";
        let serviceLabel = "";

        if (serviceId === "custom") {
            const parsedAmount = Number(body.customAmount);
            if (!customTitle || customTitle.length < 3) {
                return NextResponse.json(
                    { error: "Please enter a description for the custom service or package." },
                    { status: 400 }
                );
            }
            if (!Number.isFinite(parsedAmount) || parsedAmount < 10 || parsedAmount > 100000) {
                return NextResponse.json(
                    {
                        error: `Please enter a valid amount between 10 and 100,000 ${rawCurrency.toUpperCase()}.`,
                    },
                    { status: 400 }
                );
            }
            amountInMinorUnits = Math.round(parsedAmount * 100);
            serviceLabel = customTitle;
            description = referenceNote ? `${customTitle} — Ref: ${referenceNote}` : customTitle;
        } else {
            const service = getServiceById(serviceId);
            if (!service) {
                return NextResponse.json(
                    { error: "Please select a valid service or choose Custom Quoted Fee." },
                    { status: 400 }
                );
            }
            amountInMinorUnits = service.amounts[rawCurrency];
            serviceLabel = service.name;
            description = referenceNote ? `${service.name} — Ref: ${referenceNote}` : service.name;
        }

        const idempotencyKey =
            typeof body.idempotencyKey === "string" && body.idempotencyKey.trim().length >= 8
                ? body.idempotencyKey.trim().slice(0, 128)
                : crypto.randomUUID();

        const invoice = await createAndSendHostedInvoice({
            customerEmail,
            customerName,
            customerPhone: customerPhone || undefined,
            currency: rawCurrency,
            amountInMinorUnits,
            description,
            daysUntilDue,
            idempotencyKey,
            metadata: {
                service_id: serviceId,
                service_name: serviceLabel,
                reference_note: referenceNote || "none",
                customer_phone: customerPhone || "not_provided",
                source: "nextpathglobal.my",
            },
        });

        // Notify NextPath Global admin team (non-blocking)
        if (process.env.RESEND_API_KEY) {
            try {
                const resend = new Resend(process.env.RESEND_API_KEY);
                const formattedAmount = formatStripeAmount(invoice.amount_due, rawCurrency);
                await resend.emails.send({
                    from: "Next Path Global <noreply@nextpathglobal.my>",
                    to: "nextpathglobal058@gmail.com",
                    subject: `Stripe Invoice Issued (${invoice.number || invoice.id}) — ${customerName}`,
                    html: `
                        <h2>New Stripe Hosted Invoice Issued</h2>
                        <p><strong>Invoice Number:</strong> ${invoice.number || invoice.id}</p>
                        <p><strong>Client:</strong> ${customerName} (${customerEmail})</p>
                        <p><strong>Phone / WhatsApp:</strong> ${customerPhone || "Not provided"}</p>
                        <p><strong>Service:</strong> ${description}</p>
                        <p><strong>Amount Due:</strong> ${formattedAmount}</p>
                        ${invoice.hosted_invoice_url ? `<p><strong>Hosted Invoice Link:</strong> <a href="${invoice.hosted_invoice_url}">${invoice.hosted_invoice_url}</a></p>` : ""}
                    `,
                });
            } catch (emailErr) {
                console.error("Failed to send admin invoice notification:", emailErr);
            }
        }

        return NextResponse.json({
            invoiceId: invoice.id,
            invoiceNumber: invoice.number,
            status: invoice.status,
            currency: invoice.currency,
            amountDue: invoice.amount_due,
            dueDate: invoice.due_date,
            hostedInvoiceUrl: invoice.hosted_invoice_url,
            invoicePdf: invoice.invoice_pdf,
        });
    } catch (error) {
        if (error instanceof StripeApiError) {
            return NextResponse.json(
                { error: error.message, code: error.code },
                { status: error.status >= 400 && error.status < 600 ? error.status : 500 }
            );
        }
        console.error("Stripe invoice creation error:", error);
        return NextResponse.json(
            { error: "Unable to create Stripe invoice right now. Please try again." },
            { status: 500 }
        );
    }
}
