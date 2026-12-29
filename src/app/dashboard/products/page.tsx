"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Package,
  Plus,
  Minus,
  AlertTriangle,
  Search,
  X,
  Trash2,
  Loader2,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import {
  SpotlightCard,
  TiltCard,
  MagneticButton,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/motion-primitives";
import { cn, formatMoney } from "@/lib/format";

interface ProductRecord {
  id: string;
  name: string;
  sku: string;
  category: string;
  variant: string;
  costCents: number;
  priceCents: number;
  stock: number;
  lowStockThreshold: number;
  accentHex: string;
  imageUrl: string;
  description: string;
}

const SWATCHES = ["#14F1C9", "#FF6B4A", "#FFB84D", "#C084FC", "#38BDF8", "#FB7185", "#34D399"];
const PRESET_IMAGES = [
  { label: "Hoodie", url: "/images/hoodie.jpg" },
  { label: "Serum", url: "/images/serum.jpg" },
  { label: "Shirt", url: "/images/shirt.jpg" },
  { label: "Wallet", url: "/images/wallet.jpg" },
  { label: "Candle", url: "/images/candle.jpg" },
  { label: "Bag", url: "/images/crossbody.jpg" },
  { label: "Lip Tint", url: "/images/liptint.jpg" },
  { label: "Beanie", url: "/images/beanie.jpg" },
];

export default function ProductsPage() {
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [sym, setSym] = useState("৳");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("Apparel");
  const [variant, setVariant] = useState("Standard");
  const [cost, setCost] = useState("650");
  const [price, setPrice] = useState("1950");
  const [stock, setStock] = useState("25");
  const [accentHex, setAccentHex] = useState("#14F1C9");
  const [imageUrl, setImageUrl] = useState("/images/hoodie.jpg");
  const [description, setDescription] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      if (data.products) setProducts(data.products);
      if (data.workspace) setSym(data.workspace.currencySymbol || "৳");
    } catch {
      toast.error("Failed to load inventory");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const adjustStock = async (id: string, delta: number) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stockDelta: delta }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error();
      setProducts((prev) => prev.map((p) => (p.id === id ? data.product : p)));
      toast.success(`Stock updated (${delta > 0 ? `+${delta}` : delta})`);
    } catch {
      toast.error("Could not update stock");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          sku: sku || `SKU-${Math.floor(1000 + Math.random() * 8999)}`,
          category,
          variant,
          costCents: Math.round((Number(cost) || 0) * 100),
          priceCents: Math.round((Number(price) || 0) * 100),
          stock: Math.max(0, Number(stock) || 0),
          accentHex,
          imageUrl,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setProducts((prev) => [data.product, ...prev]);
      setModalOpen(false);
      setName("");
      setSku("");
      setDescription("");
      toast.success(`Added "${data.product.name}" to live catalog & mini-storefront!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const archiveProduct = async (id: string) => {
    if (!confirm("Archive this product from active catalog?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    setProducts((prev) => prev.filter((p) => p.id !== id));
    toast.success("Product archived");
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  const totalStockValueCents = products.reduce((s, p) => s + p.priceCents * p.stock, 0);
  const lowCount = products.filter((p) => p.stock <= p.lowStockThreshold).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
            Smart Inventory & SKU Catalog
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            Real-time stock sync with AI Chat Parser, Orders Pipeline, and your public Mini-Storefront.
          </p>
        </div>

        <MagneticButton size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          <span>Add Product SKU</span>
        </MagneticButton>
      </div>

      {/* Quick Summary Bar */}
      <div className="grid gap-3.5 sm:grid-cols-3">
        <SpotlightCard hoverLift={false} className="p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-muted">Active SKUs</div>
            <div className="font-display text-2xl font-bold text-ink">{products.length}</div>
          </div>
          <Package className="h-6 w-6 text-jade" />
        </SpotlightCard>

        <SpotlightCard hoverLift={false} className="p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-muted">Retail Inventory Value</div>
            <div className="font-display text-2xl font-bold text-jade">
              {formatMoney(totalStockValueCents, sym)}
            </div>
          </div>
          <TrendingUp className="h-6 w-6 text-amberlux" />
        </SpotlightCard>

        <SpotlightCard hoverLift={false} className="p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-muted">Low-Stock Alerts</div>
            <div className="font-display text-2xl font-bold text-coral">{lowCount}</div>
          </div>
          <AlertTriangle className="h-6 w-6 text-coral" />
        </SpotlightCard>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search product name, SKU, or category..."
          className="w-full rounded-xl border border-white/10 bg-surface/75 py-2.5 pl-10 pr-4 text-xs text-ink placeholder:text-muted focus:border-jade/50 focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="flex py-20 justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-jade" />
        </div>
      ) : (
        <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => {
            const marginPct =
              p.priceCents > 0
                ? Math.round(((p.priceCents - p.costCents) / p.priceCents) * 100)
                : 0;
            const isLow = p.stock <= p.lowStockThreshold;
            const barPct = Math.min(100, Math.round((p.stock / Math.max(1, p.lowStockThreshold * 4)) * 100));

            return (
              <StaggerItem key={p.id}>
                <TiltCard className="flex h-full flex-col justify-between p-4 sm:p-5">
                  <div>
                    {/* Studio Product Photo Banner */}
                    <div
                      className="relative mb-4 flex h-44 items-end justify-between overflow-hidden rounded-xl border border-white/10 p-3"
                      style={{
                        background: `linear-gradient(135deg, ${p.accentHex}30 0%, rgba(11,20,29,0.92) 100%)`,
                      }}
                    >
                      {p.imageUrl && (
                        <>
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-canvas/90 via-canvas/20 to-transparent" />
                        </>
                      )}
                      <span className="relative z-10 rounded-md bg-canvas/85 backdrop-blur-md px-2 py-0.5 font-mono text-[10px] font-bold text-ink border border-white/10">
                        {p.sku}
                      </span>
                      <span className="relative z-10 rounded-full bg-canvas/85 backdrop-blur-md px-2.5 py-0.5 font-mono text-[10px] font-bold text-jade border border-jade/30">
                        {marginPct}% Margin
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                          {p.category} · {p.variant}
                        </span>
                        <h3 className="font-display text-base font-bold text-ink leading-snug mt-0.5">
                          {p.name}
                        </h3>
                      </div>
                      <button
                        onClick={() => archiveProduct(p.id)}
                        className="text-muted hover:text-rose-400 p-1"
                        title="Archive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-baseline justify-between">
                      <div>
                        <span className="font-mono text-lg font-bold text-ink">
                          {formatMoney(p.priceCents, sym)}
                        </span>
                        <span className="ml-2 font-mono text-[11px] text-muted">
                          Cost {formatMoney(p.costCents, sym)}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-bold text-jade">
                        +{formatMoney(p.priceCents - p.costCents, sym)}/u
                      </span>
                    </div>
                  </div>

                  {/* Stock Controls */}
                  <div className="mt-4 border-t border-white/10 pt-3 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className={cn("font-bold", isLow ? "text-coral" : "text-muted")}>
                        {isLow ? "Low Stock Alert" : "In Stock"}
                      </span>
                      <span className={cn("font-mono font-bold", isLow ? "text-coral" : "text-ink")}>
                        {p.stock} units
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-surface-elevated">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${barPct}%`,
                          backgroundColor: isLow ? "#FF6B4A" : p.accentHex,
                        }}
                      />
                    </div>
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        onClick={() => adjustStock(p.id, -1)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-canvas/80 text-muted hover:text-ink"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => adjustStock(p.id, 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-canvas/80 text-muted hover:text-ink"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => adjustStock(p.id, 10)}
                        className="flex-1 rounded-lg border border-jade/30 bg-jade/10 py-1.5 font-mono text-[11px] font-bold text-jade hover:bg-jade/20"
                      >
                        +10 Restock
                      </button>
                    </div>
                  </div>
                </TiltCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}

      {/* Add Product Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-md"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleCreate}
              className="glass-strong w-full max-w-md rounded-2xl border border-jade/30 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-ink">Add New Product SKU</h3>
                <button type="button" onClick={() => setModalOpen(false)} className="text-muted">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Product Name (e.g. Emerald Satin Bomber)"
                  className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 text-sm text-ink"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="SKU (auto if empty)"
                    className="rounded-xl border border-white/10 bg-canvas/80 px-3 py-2.5 font-mono text-ink"
                  />
                  <input
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Category"
                    className="rounded-xl border border-white/10 bg-canvas/80 px-3 py-2.5 text-ink"
                  />
                </div>
                <input
                  value={variant}
                  onChange={(e) => setVariant(e.target.value)}
                  placeholder="Variant (e.g. Midnight / M)"
                  className="w-full rounded-xl border border-white/10 bg-canvas/80 px-3.5 py-2.5 text-ink"
                />
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-muted">Cost ({sym})</label>
                    <input
                      type="number"
                      step="0.01"
                      value={cost}
                      onChange={(e) => setCost(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 font-mono text-ink"
                    />
                  </div>
                  <div>
                    <label className="text-muted">Price ({sym})</label>
                    <input
                      type="number"
                      step="0.01"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 font-mono text-ink"
                    />
                  </div>
                  <div>
                    <label className="text-muted">Initial Stock</label>
                    <input
                      type="number"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 font-mono text-ink"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-muted">Product Studio Photo URL (or pick preset)</label>
                  <input
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="/images/hoodie.jpg or https://..."
                    className="mt-1 w-full rounded-xl border border-white/10 bg-canvas/80 px-3 py-2 font-mono text-[11px] text-ink"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {PRESET_IMAGES.map((img) => (
                      <button
                        type="button"
                        key={img.label}
                        onClick={() => setImageUrl(img.url)}
                        className={cn(
                          "rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition-all",
                          imageUrl === img.url
                            ? "border-jade bg-jade/15 text-jade"
                            : "border-white/10 bg-surface text-muted hover:text-ink"
                        )}
                      >
                        {img.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-muted">Card Accent Glow</label>
                  <div className="mt-1.5 flex gap-2">
                    {SWATCHES.map((hex) => (
                      <button
                        type="button"
                        key={hex}
                        onClick={() => setAccentHex(hex)}
                        className={cn(
                          "h-6 w-6 rounded-full transition-transform",
                          accentHex === hex && "ring-2 ring-white scale-110"
                        )}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short luxury storefront description..."
                  className="w-full rounded-xl border border-white/10 bg-canvas/80 p-3 text-ink"
                />
              </div>

              <MagneticButton type="submit" disabled={saving} className="w-full">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                <span>Save Product SKU</span>
              </MagneticButton>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
