import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

function verifyPayMongoSignature(
  rawBody: string,
  signatureHeader: string,
  secret: string
): boolean {
  // Format: t=timestamp,te=test_sig,li=live_sig
  const parts = Object.fromEntries(
    signatureHeader.split(",").map((pair) => {
      const [k, v] = pair.split("=");
      return [k?.trim(), v?.trim()];
    })
  );

  const timestamp = parts.t;
  const expectedSig = parts.li || parts.te;
  if (!timestamp || !expectedSig) return false;

  const computed = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");

  const a = Buffer.from(computed);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const webhookSecret = process.env.PAYMONGO_WEBHOOK_SECRET;
    const signature = request.headers.get("paymongo-signature");

    if (webhookSecret) {
      if (!signature || !verifyPayMongoSignature(rawBody, signature, webhookSecret)) {
        return NextResponse.json(
          { error: "Invalid PayMongo webhook signature." },
          { status: 401 }
        );
      }
    }

    const payload = JSON.parse(rawBody);
    const eventType = payload?.data?.attributes?.type as string | undefined;
    const referenceNumber =
      payload?.data?.attributes?.data?.attributes?.reference_number;

    if (
      eventType === "checkout_session.payment.paid" ||
      eventType === "payment.paid"
    ) {
      return NextResponse.json({
        received: true,
        eventType,
        orderId: referenceNumber ?? null,
        status: "verified_paid",
      });
    }

    return NextResponse.json({ received: true, eventType: eventType ?? "unknown" });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Webhook processing error.",
      },
      { status: 400 }
    );
  }
}
