import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { verifyStripeWebhookSignature } from "@/lib/stripe";

const ADMIN_EMAIL = "nextpathglobal058@gmail.com";
const FROM_EMAIL = "Next Path Global <noreply@nextpathglobal.my>";

function formatMinorAmount(amount: unknown, currency: unknown): string {
    const num = typeof amount === "number" ? amount / 100 : 0;
    const cur = typeof currency === "string" ? currency.toUpperCase() : "MYR";
    return `${cur} ${num.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

export async function POST(req: NextRequest) {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) {
        console.error("STRIPE_WEBHOOK_SECRET is not configured.");
        return NextResponse.json(
            { error: "Webhook secret is not configured on the server." },
            { status: 500 }
        );
    }

    const rawBody = await req.text();
    const signature = req.headers.get("stripe-signature");

    let event;
    try {
        event = verifyStripeWebhookSignature(rawBody, signature, webhookSecret);
    } catch (err) {
        const message = err instanceof Error ? err.message : "Invalid webhook signature";
        console.error("Stripe webhook verification failed:", message);
        return NextResponse.json({ error: message }, { status: 400 });
    }

    const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
    const obj = event.data.object;

    try {
        switch (event.type) {
            case "checkout.session.completed": {
                const sessionId = String(obj.id || "");
                const paymentStatus = String(obj.payment_status || "");
                const details = (obj.customer_details as Record<string, unknown> | undefined) || {};
                const metadata = (obj.metadata as Record<string, string> | undefined) || {};
                const customerEmail = String(details.email || obj.customer_email || "");
                const customerName = String(details.name || metadata.customer_name || "Valued Client");
                const customerPhone = String(details.phone || "Not provided");
                const serviceName = metadata.service_name || "NextPath Global Service";
                const referenceNote = metadata.reference_note || "None";
                const formattedAmount = formatMinorAmount(obj.amount_total, obj.currency);

                if (resend && paymentStatus === "paid") {
                    await resend.emails.send({
                        from: FROM_EMAIL,
                        to: ADMIN_EMAIL,
                        subject: `Payment Received (${formattedAmount}) — ${serviceName}`,
                        html: `
                            <h2>Stripe Checkout Payment Completed</h2>
                            <p><strong>Session ID:</strong> ${sessionId}</p>
                            <p><strong>Mode:</strong> ${event.livemode ? "Live" : "Test / Sandbox"}</p>
                            <p><strong>Client Name:</strong> ${customerName}</p>
                            <p><strong>Client Email:</strong> ${customerEmail || "Not provided"}</p>
                            <p><strong>Client Phone:</strong> ${customerPhone}</p>
                            <p><strong>Service:</strong> ${serviceName}</p>
                            <p><strong>Reference:</strong> ${referenceNote}</p>
                            <p><strong>Amount Paid:</strong> ${formattedAmount}</p>
                        `,
                    });

                    if (customerEmail) {
                        await resend.emails.send({
                            from: FROM_EMAIL,
                            to: customerEmail,
                            subject: `Payment Confirmed — ${serviceName} | NextPath Global`,
                            html: `
                                <h2>Thank you, ${customerName}!</h2>
                                <p>We have received your payment of <strong>${formattedAmount}</strong> for <strong>${serviceName}</strong>.</p>
                                <p><strong>Payment Reference:</strong> ${sessionId}</p>
                                <p>Our consulting team will follow up with you shortly to proceed with your case.</p>
                                <p>Need immediate assistance? WhatsApp us at <a href="https://wa.me/601116695249">+60 11 1669 5249</a> (KL) or <a href="https://wa.me/8801402179802">+880 1402 179802</a> (Dhaka).</p>
                                <br />
                                <p>Best regards,<br /><strong>NextPath Global Sdn Bhd</strong></p>
                            `,
                        });
                    }
                }
                break;
            }

            case "invoice.paid": {
                const invoiceId = String(obj.id || "");
                const invoiceNumber = String(obj.number || invoiceId);
                const customerEmail = String(obj.customer_email || "");
                const customerName = String(obj.customer_name || "Valued Client");
                const formattedAmount = formatMinorAmount(obj.amount_paid, obj.currency);
                const hostedUrl = typeof obj.hosted_invoice_url === "string" ? obj.hosted_invoice_url : "";
                const invoicePdf = typeof obj.invoice_pdf === "string" ? obj.invoice_pdf : "";
                const metadata = (obj.metadata as Record<string, string> | undefined) || {};
                const serviceName = metadata.service_name || String(obj.description || "Consultancy / Travel Invoice");

                if (resend) {
                    await resend.emails.send({
                        from: FROM_EMAIL,
                        to: ADMIN_EMAIL,
                        subject: `Invoice Paid (${invoiceNumber}) — ${formattedAmount}`,
                        html: `
                            <h2>Stripe Invoice Paid</h2>
                            <p><strong>Invoice Number:</strong> ${invoiceNumber}</p>
                            <p><strong>Mode:</strong> ${event.livemode ? "Live" : "Test / Sandbox"}</p>
                            <p><strong>Client:</strong> ${customerName} (${customerEmail || "No email"})</p>
                            <p><strong>Service:</strong> ${serviceName}</p>
                            <p><strong>Amount Paid:</strong> ${formattedAmount}</p>
                            ${hostedUrl ? `<p><a href="${hostedUrl}">View Invoice in Stripe</a></p>` : ""}
                            ${invoicePdf ? `<p><a href="${invoicePdf}">Download PDF Receipt</a></p>` : ""}
                        `,
                    });
                }
                break;
            }

            case "invoice.payment_failed": {
                const invoiceNumber = String(obj.number || obj.id || "");
                const customerEmail = String(obj.customer_email || "Not provided");
                const formattedAmount = formatMinorAmount(obj.amount_due, obj.currency);

                if (resend) {
                    await resend.emails.send({
                        from: FROM_EMAIL,
                        to: ADMIN_EMAIL,
                        subject: `Action Needed: Stripe Invoice Payment Failed (${invoiceNumber})`,
                        html: `
                            <h2>Invoice Payment Failed</h2>
                            <p><strong>Invoice:</strong> ${invoiceNumber}</p>
                            <p><strong>Client Email:</strong> ${customerEmail}</p>
                            <p><strong>Amount Due:</strong> ${formattedAmount}</p>
                            <p>Please check your Stripe Dashboard and follow up with the client if needed.</p>
                        `,
                    });
                }
                break;
            }

            case "charge.refunded": {
                const chargeId = String(obj.id || "");
                const refundedAmount = formatMinorAmount(obj.amount_refunded, obj.currency);

                if (resend) {
                    await resend.emails.send({
                        from: FROM_EMAIL,
                        to: ADMIN_EMAIL,
                        subject: `Stripe Refund Recorded (${refundedAmount})`,
                        html: `
                            <h2>Stripe Charge Refunded</h2>
                            <p><strong>Charge ID:</strong> ${chargeId}</p>
                            <p><strong>Amount Refunded:</strong> ${refundedAmount}</p>
                            <p><strong>Mode:</strong> ${event.livemode ? "Live" : "Test / Sandbox"}</p>
                        `,
                    });
                }
                break;
            }

            default:
                // Acknowledge unhandled Stripe event types cleanly
                break;
        }
    } catch (handlerError) {
        console.error(`Error handling Stripe webhook event ${event.type}:`, handlerError);
        // Still return 200 if email failed so Stripe doesn't retry indefinitely for email errors
    }

    return NextResponse.json({ received: true });
}
