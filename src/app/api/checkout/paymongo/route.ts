import { NextRequest, NextResponse } from "next/server";
import { getProductById } from "@/data/catalog";
import {
  DELIVERY_OPTIONS,
  DeliveryMethodId,
  PaymentMethodId,
  evaluateVoucher,
} from "@/lib/checkout";

interface CheckoutItemPayload {
  productId: string;
  colorName: string;
  size: string;
  quantity: number;
}

interface CheckoutRequestBody {
  orderId: string;
  items: CheckoutItemPayload[];
  deliveryId: DeliveryMethodId;
  paymentMethod: PaymentMethodId;
  voucherCode?: string;
  customer: {
    fullName: string;
    email: string;
    phone: string;
  };
}

const FREE_SHIPPING_PHP = 6500;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CheckoutRequestBody;

    if (!body.orderId || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Order items are required." },
        { status: 400 }
      );
    }

    // 1. Server-side canonical price verification (prevents client tampering)
    let subtotalPhp = 0;
    const verifiedLineItems: {
      name: string;
      amount: number; // in centavos
      currency: "PHP";
      quantity: number;
      description: string;
    }[] = [];

    for (const item of body.items) {
      const product = getProductById(item.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Invalid product: ${item.productId}` },
          { status: 400 }
        );
      }
      const qty = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
      subtotalPhp += product.price * qty;

      verifiedLineItems.push({
        name: product.name,
        amount: product.price * 100, // PayMongo requires centavos
        currency: "PHP",
        quantity: qty,
        description: `${item.colorName} / Size ${item.size}`,
      });
    }

    // 2. Server-side voucher verification
    let discountPhp = 0;
    let freeShippingFromVoucher = false;
    if (body.voucherCode) {
      const voucherRes = evaluateVoucher(body.voucherCode, subtotalPhp);
      if (voucherRes.valid) {
        discountPhp = voucherRes.discountPhp;
        freeShippingFromVoucher = voucherRes.voucher.type === "free-shipping";
      }
    }

    // 3. Server-side shipping fee calculation
    const delivery =
      DELIVERY_OPTIONS.find((d) => d.id === body.deliveryId) ??
      DELIVERY_OPTIONS[0];
    const shippingPhp =
      delivery.baseFeePhp === 0 ||
      subtotalPhp >= FREE_SHIPPING_PHP ||
      freeShippingFromVoucher
        ? 0
        : delivery.baseFeePhp;

    const totalPhp = Math.max(0, subtotalPhp - discountPhp + shippingPhp);

    // Cash on Delivery does not require a PayMongo session
    if (body.paymentMethod === "cod") {
      return NextResponse.json({
        mode: "cod",
        orderId: body.orderId,
        verifiedTotals: { subtotalPhp, discountPhp, shippingPhp, totalPhp },
      });
    }

    // 4. If PAYMONGO_SECRET_KEY is configured, create a live PayMongo Checkout Session
    const paymongoKey = process.env.PAYMONGO_SECRET_KEY;
    if (!paymongoKey) {
      return NextResponse.json({
        mode: "sandbox",
        orderId: body.orderId,
        verifiedTotals: { subtotalPhp, discountPhp, shippingPhp, totalPhp },
        message:
          "PAYMONGO_SECRET_KEY not set — completed in sandbox mode.",
      });
    }

    const origin =
      request.headers.get("origin") ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "http://localhost:3000";

    // Adjust line items if shipping/discount apply so PayMongo matches totalPhp cleanly
    const paymongoItems =
      discountPhp > 0 || shippingPhp > 0
        ? [
            {
              name: `ATELIER NŌR Order ${body.orderId}`,
              amount: totalPhp * 100,
              currency: "PHP" as const,
              quantity: 1,
              description: `${verifiedLineItems.length} garment(s) · ${delivery.name}`,
            },
          ]
        : verifiedLineItems;

    const paymentMethodTypes =
      body.paymentMethod === "gcash-maya"
        ? ["gcash", "paymaya", "qrph", "grab_pay"]
        : body.paymentMethod === "bnpl"
        ? ["billease", "card"]
        : ["card"];

    const authHeader = `Basic ${Buffer.from(`${paymongoKey}:`).toString("base64")}`;

    const pmResponse = await fetch(
      "https://api.paymongo.com/v1/checkout_sessions",
      {
        method: "POST",
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          data: {
            attributes: {
              billing: {
                name: body.customer.fullName,
                email: body.customer.email,
                phone: body.customer.phone,
              },
              send_email_receipt: true,
              show_description: true,
              show_line_items: true,
              description: `ATELIER NŌR — Order ${body.orderId}`,
              line_items: paymongoItems,
              payment_method_types: paymentMethodTypes,
              reference_number: body.orderId,
              success_url: `${origin}/orders/${body.orderId}?payment=paid`,
              cancel_url: `${origin}/checkout?cancelled=1`,
            },
          },
        }),
      }
    );

    const pmData = await pmResponse.json();
    if (!pmResponse.ok) {
      return NextResponse.json(
        {
          error:
            pmData?.errors?.[0]?.detail ||
            "PayMongo checkout session creation failed.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      mode: "live",
      orderId: body.orderId,
      sessionId: pmData.data?.id,
      checkoutUrl: pmData.data?.attributes?.checkout_url,
      verifiedTotals: { subtotalPhp, discountPhp, shippingPhp, totalPhp },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Unexpected checkout error.",
      },
      { status: 500 }
    );
  }
}
