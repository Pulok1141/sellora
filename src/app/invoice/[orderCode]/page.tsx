"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Printer, ExternalLink, FileText, Tag, Loader2, ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { cn, formatMoney } from "@/lib/format";

interface InvoiceOrder {
  orderCode: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotalCents: number;
  shippingCents: number;
  discountCents: number;
  totalCents: number;
  courierName: string;
  trackingNumber: string;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    variant: string;
    sku: string;
    quantity: number;
    unitPriceCents: number;
    lineTotalCents: number;
  }>;
  workspace: {
    name: string;
    slug: string;
    tagline: string;
    currencySymbol: string;
    whatsappPhone: string;
    instagramHandle: string;
    invoiceFooter: string;
  };
}

export default function InvoicePage() {
  const params = useParams<{ orderCode: string }>();
  const [order, setOrder] = useState<InvoiceOrder | null>(null);
  const [mode, setMode] = useState<"invoice" | "label">("invoice");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/orders/${params.orderCode}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.order) setOrder(d.order);
      })
      .finally(() => setLoading(false));
  }, [params.orderCode]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050A0E]">
        <Loader2 className="h-7 w-7 animate-spin text-jade" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-canvas text-ink">
        <p className="text-sm text-muted">Invoice not found or sign-in required.</p>
        <Link href="/dashboard/orders" className="text-xs font-bold text-jade hover:underline">
          Return to Orders
        </Link>
      </div>
    );
  }

  const sym = order.workspace.currencySymbol || "৳";

  return (
    <div className="min-h-screen bg-canvas py-8 px-4">
      {/* Action Toolbar (Hidden in Print) with Top-Left Animated Logo */}
      <div className="no-print mx-auto mb-6 flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-surface p-3">
        <div className="flex items-center gap-3">
          <Link href="/dashboard">
            <BrandLogo compact />
          </Link>
          <Link
            href="/dashboard/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink hover:text-jade"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Orders
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMode("invoice")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold",
              mode === "invoice"
                ? "bg-gradient-to-r from-[#6D28D9] to-[#881337] text-white"
                : "border border-white/15 text-ink hover:border-jade/50"
            )}
          >
            <FileText className="h-3.5 w-3.5" /> Full Invoice
          </button>
          <button
            onClick={() => setMode("label")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold",
              mode === "label"
                ? "bg-gradient-to-r from-[#881337] to-[#6D28D9] text-white"
                : "border border-white/15 text-ink hover:border-jade/50"
            )}
          >
            <Tag className="h-3.5 w-3.5" /> 4x6 Courier Slip
          </button>
          <Link
            href={`/track/${order.orderCode}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3 py-1.5 text-xs font-bold text-jade hover:border-jade/40"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Live Tracker
          </Link>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl btn-aurora px-4 py-1.5 text-xs"
          >
            <Printer className="h-3.5 w-3.5" /> Print / Save PDF
          </button>
        </div>
      </div>

      {mode === "invoice" ? (
        <div className="mx-auto max-w-3xl rounded-2xl bg-white p-8 sm:p-10 text-slate-900 shadow-2xl">
          <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-slate-100 pb-6">
            <div>
              <div className="inline-flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-teal-500" />
                <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950">
                  {order.workspace.name}
                </h1>
              </div>
              <p className="mt-1 text-xs text-slate-500">{order.workspace.tagline}</p>
              <div className="mt-2 text-xs text-slate-600">
                WhatsApp: {order.workspace.whatsappPhone} · {order.workspace.instagramHandle}
              </div>
            </div>

            <div className="text-right">
              <div className="font-mono text-xs uppercase tracking-widest text-slate-400">
                Official Invoice
              </div>
              <div className="font-mono text-2xl font-bold text-slate-950">{order.orderCode}</div>
              <div className="mt-1 text-xs text-slate-500">
                Issued {new Date(order.createdAt).toLocaleDateString("en-US", { dateStyle: "medium" })}
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Deliver To
              </div>
              <div className="mt-1 text-sm font-bold text-slate-950">{order.customerName}</div>
              <div className="text-xs text-slate-600 mt-0.5">{order.customerPhone}</div>
              <div className="text-xs text-slate-600 mt-1 leading-relaxed">
                {order.shippingAddress}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase text-slate-400">
                  Payment Status
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase",
                    order.paymentStatus === "PAID"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-orange-100 text-orange-800"
                  )}
                >
                  {order.paymentMethod} · {order.paymentStatus}
                </span>
              </div>
              <div className="mt-3 text-xs text-slate-600 space-y-1">
                <div>
                  Courier: <strong className="text-slate-900">{order.courierName}</strong>
                </div>
                <div>
                  Tracking:{" "}
                  <strong className="font-mono text-slate-900">
                    {order.trackingNumber || "Assigned at dispatch"}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Line Items */}
          <table className="mt-8 w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 font-mono text-[10px] uppercase text-slate-500">
                <th className="py-2.5">Item</th>
                <th className="py-2.5 text-center">Qty</th>
                <th className="py-2.5 text-right">Unit Price</th>
                <th className="py-2.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.items.map((it) => (
                <tr key={it.id}>
                  <td className="py-3.5">
                    <div className="font-bold text-slate-900">{it.productName}</div>
                    <div className="text-[11px] text-slate-500">
                      {it.variant} {it.sku ? `· ${it.sku}` : ""}
                    </div>
                  </td>
                  <td className="py-3.5 text-center font-mono font-bold">{it.quantity}</td>
                  <td className="py-3.5 text-right font-mono">
                    {formatMoney(it.unitPriceCents, sym)}
                  </td>
                  <td className="py-3.5 text-right font-mono font-bold text-slate-950">
                    {formatMoney(it.lineTotalCents, sym)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="mt-6 flex justify-end border-t border-slate-200 pt-5">
            <div className="w-64 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono">{formatMoney(order.subtotalCents, sym)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Express Shipping</span>
                <span className="font-mono">{formatMoney(order.shippingCents, sym)}</span>
              </div>
              {order.discountCents > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span className="font-mono">-{formatMoney(order.discountCents, sym)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-slate-950">
                <span>Total {order.paymentStatus === "UNPAID" ? "(COD Due)" : "Paid"}</span>
                <span className="font-mono">{formatMoney(order.totalCents, sym)}</span>
              </div>
            </div>
          </div>

          <div className="mt-10 flex items-center justify-between border-t border-slate-100 pt-5 text-[11px] text-slate-500">
            <p className="max-w-md">{order.workspace.invoiceFooter}</p>
            <span className="font-mono text-[10px] text-slate-400">Powered by Nuvio OS</span>
          </div>
        </div>
      ) : (
        /* 4x6 Thermal Courier Packing Slip */
        <div className="mx-auto max-w-md rounded-2xl border-4 border-slate-900 bg-white p-6 text-slate-950 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3">
            <div>
              <div className="font-display text-lg font-extrabold uppercase">
                {order.workspace.name}
              </div>
              <div className="font-mono text-[11px]">{order.courierName}</div>
            </div>
            <div className="rounded-lg bg-slate-950 px-3 py-1.5 font-mono text-sm font-bold text-white">
              {order.paymentStatus === "UNPAID"
                ? `COD ${formatMoney(order.totalCents, sym)}`
                : "PREPAID"}
            </div>
          </div>

          <div className="space-y-1">
            <div className="font-mono text-[10px] font-bold uppercase text-slate-500">
              RECIPIENT / SHIP TO
            </div>
            <div className="text-lg font-extrabold">{order.customerName}</div>
            <div className="font-mono text-sm font-bold">{order.customerPhone}</div>
            <div className="text-sm leading-snug">{order.shippingAddress}</div>
          </div>

          <div className="border-y-2 border-dashed border-slate-300 py-3 space-y-1 text-xs">
            <div className="font-mono text-[10px] font-bold uppercase text-slate-500">
              PARCEL CONTENTS ({order.items.reduce((s, i) => s + i.quantity, 0)} PCS)
            </div>
            {order.items.map((it) => (
              <div key={it.id} className="flex justify-between font-semibold">
                <span>
                  {it.quantity}x {it.productName} ({it.variant})
                </span>
                <span className="font-mono">{it.sku}</span>
              </div>
            ))}
          </div>

          {/* Crisp CSS Barcode Visual */}
          <div className="flex flex-col items-center pt-1">
            <div className="flex h-12 w-full items-stretch justify-center gap-[2px]">
              {Array.from({ length: 42 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-slate-950"
                  style={{ width: i % 3 === 0 ? "3px" : i % 5 === 0 ? "4px" : "1.5px" }}
                />
              ))}
            </div>
            <div className="mt-1.5 font-mono text-xs font-bold tracking-[0.25em]">
              {order.orderCode} {order.trackingNumber ? `· ${order.trackingNumber}` : ""}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
