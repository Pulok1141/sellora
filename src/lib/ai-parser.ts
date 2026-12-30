export interface CatalogProduct {
  id: string;
  name: string;
  sku: string;
  variant: string;
  category: string;
  priceCents: number;
  costCents: number;
  stock: number;
}

export interface ParsedOrderItem {
  productId: string | null;
  productName: string;
  variant: string;
  sku: string;
  quantity: number;
  unitPriceCents: number;
  unitCostCents: number;
  inStock: number | null;
  matchConfidence: number;
}

export interface ParsedOrderResult {
  engine: "gemini" | "nuvio-neural-local";
  confidence: number;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  channel: string;
  paymentMethod: "COD" | "BKASH" | "NAGAD" | "ROCKET" | "UPAY" | "PREPAID" | "CARD" | "BANK_TRANSFER" | "STRIPE_PAYPAL";
  paymentStatus: "UNPAID" | "PAID";
  notes: string;
  items: ParsedOrderItem[];
  signals: string[];
}

const WORD_NUMBERS: Record<string, number> = {
  one: 1,
  a: 1,
  an: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

function parseLocally(
  message: string,
  channel: string,
  catalog: CatalogProduct[]
): ParsedOrderResult {
  const signals: string[] = [];
  const lower = message.toLowerCase();

  // 1. Phone number extraction
  const phoneRegex =
    /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,4}\)?[\s.-]?)?\d{3,4}[\s.-]?\d{3,5}/g;
  const phoneMatches = (message.match(phoneRegex) || []).filter(
    (m) => m.replace(/\D/g, "").length >= 9 && m.replace(/\D/g, "").length <= 15
  );
  const customerPhone = phoneMatches[0]?.trim() || "";
  if (customerPhone) {
    signals.push(`Phone detected: ${customerPhone}`);
  }

  // 2. Customer Name extraction
  let customerName = "";
  const labeledName = message.match(
    /(?:name|customer|receiver|for|from|buyer)\s*[:\-]\s*([A-Za-z][A-Za-z\s'.-]{1,36})/i
  );
  if (labeledName) {
    customerName = labeledName[1].split(/[\n,]|phone|address|mob|cell/i)[0].trim();
  } else {
    const imMatch = message.match(
      /(?:i am|i'm|this is|my name is)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i
    );
    if (imMatch) {
      customerName = imMatch[1].trim();
    } else {
      // Check first line if it looks like a short person name
      const lines = message
        .split(/\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      for (const line of lines.slice(0, 3)) {
        if (
          /^[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2}$/.test(line) &&
          !catalog.some((p) => p.name.toLowerCase().includes(line.toLowerCase()))
        ) {
          customerName = line;
          break;
        }
      }
    }
  }
  if (!customerName) {
    customerName = "Social DM Customer";
  } else {
    signals.push(`Customer identified: ${customerName}`);
  }

  // 3. Address extraction (avoid matching "cash on delivery")
  let shippingAddress = "";
  const sanitizedForAddr = message.replace(/cash\s+on\s+delivery/gi, "COD");
  const labeledAddr = sanitizedForAddr.match(
    /(?:address|addr|ship\s*to|deliver\s+to|delivery\s+address|location)\s*[:\-]\s*([^\n]+(?:\n[^\n]{4,60})?)/i
  );
  const streetMatch = sanitizedForAddr.match(
    /\b\d{1,5}\s+[A-Za-z0-9\s.,'-]+?(?:st|street|ave|avenue|rd|road|blvd|lane|ln|dr|drive|way|house|flat|apt|floor|block|sector|dhanmondi|gulshan|banani|brooklyn|manhattan|austin|chicago|miami|seattle|los angeles|san francisco|santa monica)[^!\n]*/i
  );
  const deliverToInline = sanitizedForAddr.match(
    /(?:send|ship|deliver)\b[^.\n]*?\bto\s+(\d{1,5}\s+[^.!\n]+)/i
  );

  if (labeledAddr) {
    shippingAddress = labeledAddr[1]
      .replace(/\s*\n\s*/g, ", ")
      .replace(/\b(?:cod|prepaid|paid|urgent|asap|please call|gift wrap)\b.*$/i, "")
      .trim()
      .replace(/[.,\s]+$/, "");
  } else if (deliverToInline) {
    shippingAddress = deliverToInline[1]
      .replace(/\b(?:cod|prepaid|paid|urgent|asap|please call|gift wrap)\b.*$/i, "")
      .trim()
      .replace(/[.,\s]+$/, "");
  } else if (streetMatch) {
    shippingAddress = streetMatch[0]
      .split(/\.\s+(?:cod|prepaid|paid|please|call|urgent|gift)/i)[0]
      .replace(/\b(?:cod|prepaid|paid|urgent|asap|please call|gift wrap)\b.*$/i, "")
      .trim()
      .replace(/[.,\s]+$/, "");
  }
  if (shippingAddress) {
    signals.push("Shipping destination extracted");
  }

  // 4. Payment method & status detection
  let paymentMethod: ParsedOrderResult["paymentMethod"] = "COD";
  let paymentStatus: ParsedOrderResult["paymentStatus"] = "UNPAID";

  if (/\bbkash\b/i.test(lower)) {
    paymentMethod = "BKASH";
    paymentStatus = /\bpaid|sent|done|trx/i.test(lower) ? "PAID" : "UNPAID";
    signals.push("bKash mobile payment detected");
  } else if (/\bnagad\b/i.test(lower)) {
    paymentMethod = "NAGAD";
    paymentStatus = /\bpaid|sent|done|trx/i.test(lower) ? "PAID" : "UNPAID";
    signals.push("Nagad mobile payment detected");
  } else if (/\brocket\b/i.test(lower)) {
    paymentMethod = "ROCKET";
    paymentStatus = /\bpaid|sent|done|trx/i.test(lower) ? "PAID" : "UNPAID";
    signals.push("Rocket (DBBL) payment detected");
  } else if (/\bupay\b/i.test(lower)) {
    paymentMethod = "UPAY";
    paymentStatus = /\bpaid|sent|done|trx/i.test(lower) ? "PAID" : "UNPAID";
    signals.push("Upay wallet detected");
  } else if (/\b(?:stripe|paypal)\b/i.test(lower)) {
    paymentMethod = "STRIPE_PAYPAL";
    paymentStatus = "PAID";
    signals.push("International Stripe/PayPal payment detected");
  } else if (/\b(?:paid|prepaid|transferred|sent payment|zelle|venmo|apple pay|card paid)\b/i.test(lower)) {
    paymentMethod = /\bcard\b/i.test(lower) ? "CARD" : "PREPAID";
    paymentStatus = "PAID";
    signals.push("Prepaid / payment confirmation detected");
  } else if (/\b(?:bank transfer|wire|sslcommerz)\b/i.test(lower)) {
    paymentMethod = "BANK_TRANSFER";
    paymentStatus = /\bpaid|sent|done\b/i.test(lower) ? "PAID" : "UNPAID";
    signals.push("Bank / SSLCommerz transfer selected");
  } else if (/\b(?:cod|cash on delivery|cash|pay on delivery)\b/i.test(lower)) {
    paymentMethod = "COD";
    paymentStatus = "UNPAID";
    signals.push("Cash on Delivery (COD) flagged");
  }

  // 5. Catalog Fuzzy Matching + Quantity Extraction
  const matchedItems: ParsedOrderItem[] = [];
  const msgWords = tokenize(message);

  for (const product of catalog) {
    const prodTokens = tokenize(`${product.name} ${product.variant} ${product.sku}`);
    const uniqueProdTokens = Array.from(new Set(prodTokens)).filter(
      (t) => !["the", "and", "for", "with", "matte", "standard"].includes(t)
    );

    let hitCount = 0;
    let firstMatchIndex = -1;

    for (const token of uniqueProdTokens) {
      const singular = token.endsWith("s") ? token.slice(0, -1) : token;
      const idx = lower.indexOf(singular);
      if (idx !== -1 && singular.length >= 3) {
        hitCount++;
        if (firstMatchIndex === -1 || idx < firstMatchIndex) {
          firstMatchIndex = idx;
        }
      }
    }

    // SKU direct match boost
    if (lower.includes(product.sku.toLowerCase())) {
      hitCount += 4;
      firstMatchIndex = lower.indexOf(product.sku.toLowerCase());
    }

    const scoreRatio = hitCount / Math.max(uniqueProdTokens.length, 1);
    const strongHit =
      hitCount >= 2 ||
      (hitCount >= 1 &&
        msgWords.some((w) =>
          ["hoodie", "serum", "wallet", "candle", "crossbody", "beanie", "linen", "tint", "lip"].includes(
            w.endsWith("s") ? w.slice(0, -1) : w
          ) && product.name.toLowerCase().includes(w.endsWith("s") ? w.slice(0, -1) : w)
        ));

    if (strongHit && firstMatchIndex !== -1) {
      // Look 24 chars before product mention for quantity
      const windowBefore = lower.slice(Math.max(0, firstMatchIndex - 26), firstMatchIndex + 12);
      let quantity = 1;
      const numMatch = windowBefore.match(/(\d+)\s*(?:x|pcs|pc|units?|sets?|bottles?|pairs?)?\s*[a-z\s]*$/i);
      if (numMatch) {
        const parsedQty = parseInt(numMatch[1], 10);
        if (parsedQty >= 1 && parsedQty <= 50) quantity = parsedQty;
      } else {
        for (const [word, val] of Object.entries(WORD_NUMBERS)) {
          const wordRe = new RegExp(`\\b${word}\\b`, "i");
          if (wordRe.test(windowBefore)) {
            quantity = val;
            break;
          }
        }
      }

      matchedItems.push({
        productId: product.id,
        productName: product.name,
        variant: product.variant,
        sku: product.sku,
        quantity,
        unitPriceCents: product.priceCents,
        unitCostCents: product.costCents,
        inStock: product.stock,
        matchConfidence: Math.min(99, Math.round(68 + scoreRatio * 30)),
      });
    }
  }

  if (matchedItems.length > 0) {
    signals.push(
      `Matched ${matchedItems.length} catalog SKU${matchedItems.length > 1 ? "s" : ""} automatically`
    );
  } else if (catalog.length > 0) {
    // Fallback: offer top product as editable suggestion with lower confidence
    const fallback = catalog[0];
    matchedItems.push({
      productId: fallback.id,
      productName: fallback.name,
      variant: fallback.variant,
      sku: fallback.sku,
      quantity: 1,
      unitPriceCents: fallback.priceCents,
      unitCostCents: fallback.costCents,
      inStock: fallback.stock,
      matchConfidence: 45,
    });
    signals.push("No exact SKU found — suggested top product for quick review");
  }

  // 6. Special delivery notes detection
  const noteParts: string[] = [];
  if (/\b(?:urgent|asap|today|rush|express)\b/i.test(lower)) noteParts.push("Urgent / Priority dispatch requested");
  if (/\b(?:gift|wrap|birthday|card)\b/i.test(lower)) noteParts.push("Gift wrapping requested");
  if (/\b(?:evening|after 5|after 6|night|morning|call before)\b/i.test(lower)) {
    noteParts.push("Specific delivery time / call-before-arrival noted");
  }
  const notes = noteParts.join(" · ");
  if (notes) signals.push("Special delivery instructions captured");

  // Confidence score calculation
  let confidence = 62;
  if (customerName !== "Social DM Customer") confidence += 10;
  if (customerPhone) confidence += 10;
  if (shippingAddress) confidence += 9;
  if (matchedItems.some((i) => i.matchConfidence > 70)) confidence += 7;
  confidence = Math.min(98, confidence);

  return {
    engine: "nuvio-neural-local",
    confidence,
    customerName,
    customerPhone,
    shippingAddress: shippingAddress || "Verify delivery address in chat",
    channel,
    paymentMethod,
    paymentStatus,
    notes,
    items: matchedItems,
    signals,
  };
}

export async function parseChatOrder(
  message: string,
  channel: string,
  catalog: CatalogProduct[]
): Promise<ParsedOrderResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (apiKey) {
    try {
      const catalogBrief = catalog.map((p) => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        variant: p.variant,
        priceCents: p.priceCents,
      }));

      const prompt = `You are Mahmudul Hasan Pulok OS's social-commerce order extraction engine.
Extract a structured order from this messy customer chat message. Match items to the provided merchant catalog whenever possible.

MERCHANT CATALOG:
${JSON.stringify(catalogBrief)}

CUSTOMER MESSAGE (Channel: ${channel}):
"""
${message}
"""

Return ONLY valid JSON with this exact shape:
{
  "confidence": number (0-100),
  "customerName": string,
  "customerPhone": string,
  "shippingAddress": string,
  "paymentMethod": "COD" | "PREPAID" | "CARD" | "BANK_TRANSFER",
  "paymentStatus": "UNPAID" | "PAID",
  "notes": string,
  "signals": string[],
  "items": [
    { "productId": string | null, "productName": string, "quantity": number }
  ]
}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.1,
            },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsed = JSON.parse(rawText);
          const catalogMap = new Map(catalog.map((p) => [p.id, p]));

          const hydratedItems: ParsedOrderItem[] = (parsed.items || []).map(
            (item: { productId?: string | null; productName?: string; quantity?: number }) => {
              const matched = item.productId ? catalogMap.get(item.productId) : undefined;
              return {
                productId: matched?.id ?? null,
                productName: matched?.name ?? item.productName ?? "Custom Item",
                variant: matched?.variant ?? "Standard",
                sku: matched?.sku ?? "CUSTOM",
                quantity: Math.max(1, Number(item.quantity) || 1),
                unitPriceCents: matched?.priceCents ?? 2500,
                unitCostCents: matched?.costCents ?? 1000,
                inStock: matched?.stock ?? null,
                matchConfidence: matched ? 96 : 75,
              };
            }
          );

          if (hydratedItems.length > 0) {
            return {
              engine: "gemini",
              confidence: Math.min(99, Math.max(60, Number(parsed.confidence) || 94)),
              customerName: parsed.customerName || "Social DM Customer",
              customerPhone: parsed.customerPhone || "",
              shippingAddress: parsed.shippingAddress || "",
              channel,
              paymentMethod: ["COD", "PREPAID", "CARD", "BANK_TRANSFER"].includes(
                parsed.paymentMethod
              )
                ? parsed.paymentMethod
                : "COD",
              paymentStatus: parsed.paymentStatus === "PAID" ? "PAID" : "UNPAID",
              notes: parsed.notes || "",
              items: hydratedItems,
              signals:
                Array.isArray(parsed.signals) && parsed.signals.length > 0
                  ? parsed.signals.slice(0, 5)
                  : ["Gemini 2.5 Flash structured extraction complete"],
            };
          }
        }
      }
    } catch {
      // Fall back silently to built-in local engine
    }
  }

  return parseLocally(message, channel, catalog);
}
