import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { capturePayPalOrder } from "@/lib/paypal";

const ADMIN_EMAIL = "nextpathglobal058@gmail.com";
const FROM_EMAIL = "Next Path Global <noreply@nextpathglobal.my>";

export async function GET(req: NextRequest) {
    const orderId = req.nextUrl.searchParams.get("token")?.trim() || "";
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin).replace(/\/+$/, "");

    if (!orderId) {
        return NextResponse.redirect(`${siteUrl}/payment-methods/cancel`);
    }

    try {
        const captured = await capturePayPalOrder(orderId);
        const unit = captured.purchase_units?.[0];
        const capture = unit?.payments?.captures?.[0];
        const isCompleted = captured.status === "COMPLETED" || capture?.status === "COMPLETED";

        if (!isCompleted) {
            return NextResponse.redirect(`${siteUrl}/payment-methods/cancel`);
        }

        const amountValue = capture?.amount?.value || unit?.amount?.value || "0.00";
        const currencyCode = capture?.amount?.currency_code || unit?.amount?.currency_code || "USD";
        const formattedAmount = `${currencyCode} ${amountValue}`;
        const serviceName = unit?.description || "NextPath Global Service";
        const payerEmail = captured.payer?.email_address || "";
        const payerName =
            [captured.payer?.name?.given_name, captured.payer?.name?.surname]
                .filter(Boolean)
                .join(" ") || "Valued Client";
        const transactionId = capture?.id || captured.id;
        const customParts = (unit?.custom_id || "").split("|");
        const referenceNote = customParts.length > 1 ? customParts.slice(1).join(" | ") : "";

        // Send Resend confirmation emails (non-blocking)
        if (process.env.RESEND_API_KEY) {
            try {
                const resend = new Resend(process.env.RESEND_API_KEY);
                const modeLabel =
                    (process.env.PAYPAL_ENV || "live").toLowerCase().trim() === "sandbox"
                        ? "Sandbox"
                        : "Live";

                await resend.emails.send({
                    from: FROM_EMAIL,
                    to: ADMIN_EMAIL,
                    subject: `PayPal Payment Received (${formattedAmount}) — ${serviceName}`,
                    html: `
                        <h2>PayPal Payment Completed</h2>
                        <p><strong>Transaction ID:</strong> ${transactionId}</p>
                        <p><strong>Order ID:</strong> ${captured.id}</p>
                        <p><strong>Mode:</strong> ${modeLabel}</p>
                        <p><strong>Client Name:</strong> ${payerName}</p>
                        <p><strong>Client Email:</strong> ${payerEmail || "Not provided"}</p>
                        <p><strong>Service:</strong> ${serviceName}</p>
                        ${referenceNote ? `<p><strong>Applicant Reference:</strong> ${referenceNote}</p>` : ""}
                        <p><strong>Amount Paid:</strong> ${formattedAmount}</p>
                    `,
                });

                if (payerEmail) {
                    await resend.emails.send({
                        from: FROM_EMAIL,
                        to: payerEmail,
                        subject: `Payment Confirmed via PayPal — ${serviceName} | NextPath Global`,
                        html: `
                            <h2>Thank you, ${payerName}!</h2>
                            <p>We have received your PayPal payment of <strong>${formattedAmount}</strong> for <strong>${serviceName}</strong>.</p>
                            <p><strong>PayPal Transaction Reference:</strong> ${transactionId}</p>
                            <p>Our visa consulting team will follow up with you shortly to proceed with your application.</p>
                            <p>Need immediate assistance? WhatsApp us at <a href="https://wa.me/601116695249">+60 11 1669 5249</a> (KL) or <a href="https://wa.me/8801402179802">+880 1402 179802</a> (Dhaka).</p>
                            <br />
                            <p>Best regards,<br /><strong>NextPath Global Sdn Bhd</strong></p>
                        `,
                    });
                }
            } catch (emailErr) {
                console.error("Failed to send PayPal confirmation emails:", emailErr);
            }
        }

        return NextResponse.redirect(
            `${siteUrl}/payment-methods/success?provider=paypal&order_id=${encodeURIComponent(captured.id)}`
        );
    } catch (error) {
        console.error("PayPal capture failed:", error);
        return NextResponse.redirect(`${siteUrl}/payment-methods/cancel`);
    }
}
