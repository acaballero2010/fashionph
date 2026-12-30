import { NextRequest, NextResponse } from "next/server";
import type { OrderRecord } from "@/lib/checkout";

function buildReceiptHtml(order: OrderRecord): string {
  const rows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #E5E5E0;font-size:13px;color:#111110;">
          <strong>${item.name}</strong><br/>
          <span style="color:#6B6B66;font-size:12px;">${item.colorName} / Size ${item.size} · Qty ${item.quantity}</span>
        </td>
        <td align="right" style="padding:12px 0;border-bottom:1px solid #E5E5E0;font-size:13px;color:#111110;font-variant-numeric:tabular-nums;">
          ₱${(item.price * item.quantity).toLocaleString("en-US")}
        </td>
      </tr>`
    )
    .join("");

  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;background:#F7F6F3;padding:32px 16px;color:#111110;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E5E0;padding:36px;">
      <p style="margin:0;letter-spacing:0.24em;font-size:18px;text-transform:uppercase;">NŌR</p>
      <p style="margin:12px 0 0;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#6B6B66;">ORDER CONFIRMATION</p>
      <h1 style="margin:8px 0 0;font-weight:400;font-size:26px;">Thank you, ${order.address.fullName}</h1>
      <p style="margin:10px 0 24px;font-size:13px;line-height:1.6;color:#6B6B66;">
        Your order <strong>${order.id}</strong> has been confirmed and queued for archival packing at our Makati studio.
      </p>

      <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #E5E5E0;">
        ${rows}
      </table>

      <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;font-size:13px;">
        <tr>
          <td style="padding:4px 0;color:#6B6B66;">Subtotal</td>
          <td align="right" style="padding:4px 0;">₱${order.subtotalPhp.toLocaleString("en-US")}</td>
        </tr>
        ${
          order.discountPhp > 0
            ? `<tr><td style="padding:4px 0;color:#111110;">Voucher (${order.voucherCode})</td><td align="right" style="padding:4px 0;">−₱${order.discountPhp.toLocaleString("en-US")}</td></tr>`
            : ""
        }
        <tr>
          <td style="padding:4px 0;color:#6B6B66;">Shipping (${order.deliveryMethod.name})</td>
          <td align="right" style="padding:4px 0;">${order.shippingPhp === 0 ? "Complimentary" : `₱${order.shippingPhp.toLocaleString("en-US")}`}</td>
        </tr>
        <tr>
          <td style="padding:12px 0 0;border-top:1px solid #E5E5E0;font-weight:600;">Total (VAT Incl.)</td>
          <td align="right" style="padding:12px 0 0;border-top:1px solid #E5E5E0;font-weight:600;">₱${order.totalPhp.toLocaleString("en-US")}</td>
        </tr>
      </table>

      <div style="margin-top:24px;padding-top:20px;border-top:1px solid #E5E5E0;font-size:12px;color:#6B6B66;line-height:1.6;">
        <strong style="color:#111110;">Delivery Destination:</strong><br/>
        ${order.address.street}, ${order.address.barangay}, ${order.address.city}, ${order.address.region} ${order.address.postalCode}<br/>
        Payment: ${order.paymentLabel}
      </div>
    </div>
  </div>`;
}

export async function POST(request: NextRequest) {
  try {
    const order = (await request.json()) as OrderRecord;
    if (!order?.id || !order?.address?.email) {
      return NextResponse.json(
        { error: "Valid order and recipient email required." },
        { status: 400 }
      );
    }

    const resendKey = process.env.RESEND_API_KEY;
    const fromEmail =
      process.env.RESEND_FROM_EMAIL || "ATELIER NŌR <orders@ateliernor.ph>";

    if (!resendKey) {
      return NextResponse.json({
        sent: false,
        mode: "sandbox",
        message: "RESEND_API_KEY not configured — receipt logged in sandbox mode.",
      });
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [order.address.email],
        subject: `ATELIER NŌR — Order Confirmed (${order.id})`,
        html: buildReceiptHtml(order),
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      return NextResponse.json(
        { error: errData?.message || "Failed to send confirmation email." },
        { status: 502 }
      );
    }

    return NextResponse.json({ sent: true, mode: "live" });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Email dispatch error." },
      { status: 500 }
    );
  }
}
