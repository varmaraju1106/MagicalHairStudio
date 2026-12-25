"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  adminApi,
  type AdminCategoryRow,
  type AdminDashboardData,
  type AdminMastersBundle,
  type AdminOrderRow,
  type AdminSubcategoryRow,
  type AdminUser,
} from "@/lib/api";
import { formatINR } from "@/data/studioData";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeToggle";
import { DonutChartCard, RevenueBarGraph } from "./AdminCharts";
import { LiquidGlassSurface } from "./LiquidGlassFilters";

type AdminTab =
  | "dashboard"
  | "categories"
  | "masters"
  | "products"
  | "orders"
  | "pending-carts"
  | "pending-wishlists";

type MasterTab = "brands" | "hair-types" | "units" | "tags" | "taxes";

const NAV_TABS: { id: AdminTab; label: string; badgeKey?: "pendingCartItems" | "pendingWishlistItems" | "activeReturns" }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "categories", label: "Categories & Sub" },
  { id: "masters", label: "Product Masters" },
  { id: "products", label: "Products" },
  { id: "orders", label: "Orders & Returns", badgeKey: "activeReturns" },
  { id: "pending-carts", label: "Pending Carts", badgeKey: "pendingCartItems" },
  { id: "pending-wishlists", label: "Pending Wishlists", badgeKey: "pendingWishlistItems" },
];

const FULFILLMENT_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const RETURN_STATUSES = [
  "None",
  "Requested",
  "Approved",
  "Picked Up",
  "Refunded",
  "Rejected",
];

export function AdminDashboardClient() {
  const router = useRouter();
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Loaded datasets
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [categories, setCategories] = useState<AdminCategoryRow[]>([]);
  const [subcategories, setSubcategories] = useState<AdminSubcategoryRow[]>([]);
  const [masters, setMasters] = useState<AdminMastersBundle>({
    brands: [],
    hairTypes: [],
    units: [],
    tags: [],
    taxes: [],
  });
  const [products, setProducts] = useState<Record<string, unknown>[]>([]);
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [pendingCarts, setPendingCarts] = useState<Record<string, unknown>[]>([]);
  const [pendingWishlists, setPendingWishlists] = useState<Record<string, unknown>[]>([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");

  // Category & Subcategory forms
  const [catForm, setCatForm] = useState({
    name: "",
    slug: "",
    tagline: "",
    image: "/images/banner-cutting.jpg",
    sortOrder: "0",
  });
  const [subForm, setSubForm] = useState({
    categoryId: "",
    groupHeading: "Signature Selection",
    name: "",
    description: "",
    image: "/images/sub-layers.jpg",
    badge: "",
    priceLabel: "",
    featuredProductId: "",
  });

  // Master form
  const [masterTab, setMasterTab] = useState<MasterTab>("brands");
  const [masterName, setMasterName] = useState("");
  const [masterExtra, setMasterExtra] = useState("");

  // Product creation form (mapped to Category, FK Subcategory & all 5 Masters)
  const [productSearch, setProductSearch] = useState("");
  const [prodForm, setProdForm] = useState({
    name: "",
    sku: "",
    category: "cutting",
    categoryId: "",
    subcategoryId: "",
    brandId: "",
    hairTypeId: "",
    unitId: "",
    tagId: "",
    taxId: "",
    categoryLabel: "Hair Cutting",
    price: "",
    originalPrice: "",
    stockQty: "25",
    badge: "",
    durationOrSize: "60 min session",
    image: "/images/banner-cutting.jpg",
    description: "",
  });

  const flash = useCallback((type: "ok" | "err", text: string) => {
    setBannerMsg({ type, text });
    window.setTimeout(() => setBannerMsg(null), 4000);
  }, []);

  const refreshAll = useCallback(
    async (tok: string) => {
      setBusy(true);
      try {
        const [dashRes, catRes, mastRes, prodRes, ordRes, cartRes, wishRes] =
          await Promise.all([
            adminApi.dashboard(tok),
            adminApi.getCategories(tok),
            adminApi.getMasters(tok),
            adminApi.getProducts(tok),
            adminApi.getOrders(tok, orderStatusFilter),
            adminApi.getPendingCarts(tok),
            adminApi.getPendingWishlists(tok),
          ]);
        setDashboard(dashRes);
        setCategories(catRes.categories);
        setSubcategories(catRes.subcategories);
        setMasters({
          brands: mastRes.brands,
          hairTypes: mastRes.hairTypes,
          units: mastRes.units,
          tags: mastRes.tags,
          taxes: mastRes.taxes,
        });
        setProducts(prodRes.products);
        setOrders(ordRes.orders);
        setPendingCarts(cartRes.carts);
        setPendingWishlists(wishRes.wishlists);

        if (catRes.categories.length > 0) {
          setSubForm((prev) =>
            prev.categoryId ? prev : { ...prev, categoryId: String(catRes.categories[0].id) }
          );
          setProdForm((prev) =>
            prev.categoryId
              ? prev
              : {
                  ...prev,
                  categoryId: String(catRes.categories[0].id),
                  category: catRes.categories[0].slug,
                  categoryLabel: catRes.categories[0].name,
                }
          );
        }
      } catch (err) {
        flash("err", err instanceof Error ? err.message : "Failed to load admin data.");
      } finally {
        setBusy(false);
      }
    },
    [flash, orderStatusFilter]
  );

  // Verify admin session on mount
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const tok = window.localStorage.getItem("mhs-admin-token");
      if (!tok) {
        router.replace("/admin/login");
        return;
      }
      adminApi
        .me(tok)
        .then((res) => {
          setAdminToken(tok);
          setAdminUser(res.admin);
          refreshAll(tok);
        })
        .catch(() => {
          window.localStorage.removeItem("mhs-admin-token");
          router.replace("/admin/login");
        });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [router, refreshAll]);

  const handleLogout = () => {
    window.localStorage.removeItem("mhs-admin-token");
    window.localStorage.removeItem("mhs-admin-user");
    router.push("/admin/login");
  };

  // FK-filtered subcategories for the selected parent category inside Product Creation
  const filteredSubcatsForProduct = useMemo(() => {
    if (!prodForm.categoryId) return subcategories;
    return subcategories.filter((s) => String(s.category_id) === prodForm.categoryId);
  }, [prodForm.categoryId, subcategories]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        String(p.name || "").toLowerCase().includes(q) ||
        String(p.category_label || "").toLowerCase().includes(q) ||
        String(p.brand_name || "").toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    try {
      await adminApi.createCategory(adminToken, {
        ...catForm,
        sortOrder: Number(catForm.sortOrder) || 0,
      });
      setCatForm({ name: "", slug: "", tagline: "", image: "/images/banner-cutting.jpg", sortOrder: "0" });
      flash("ok", "Category created successfully.");
      await refreshAll(adminToken);
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "Failed to create category.");
    }
  };

  const handleCreateSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    try {
      await adminApi.createSubcategory(adminToken, {
        ...subForm,
        categoryId: Number(subForm.categoryId),
      });
      setSubForm((prev) => ({
        ...prev,
        name: "",
        description: "",
        badge: "",
        priceLabel: "",
        featuredProductId: "",
      }));
      flash("ok", "Subcategory linked via Foreign Key & saved.");
      await refreshAll(adminToken);
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "Failed to create subcategory.");
    }
  };

  const handleCreateMaster = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !masterName.trim()) return;
    try {
      await adminApi.createMaster(adminToken, masterTab, {
        name: masterName.trim(),
        extraValue: masterTab === "taxes" ? Number(masterExtra) || 0 : masterExtra,
      });
      setMasterName("");
      setMasterExtra("");
      flash("ok", "Master record created.");
      await refreshAll(adminToken);
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "Failed to create master.");
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    try {
      await adminApi.createProduct(adminToken, {
        ...prodForm,
        price: Number(prodForm.price),
        originalPrice: prodForm.originalPrice ? Number(prodForm.originalPrice) : undefined,
        stockQty: Number(prodForm.stockQty) || 25,
      });
      setProdForm((prev) => ({
        ...prev,
        name: "",
        sku: "",
        price: "",
        originalPrice: "",
        badge: "",
        description: "",
      }));
      flash("ok", "Product created with all mapped Masters.");
      await refreshAll(adminToken);
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "Failed to create product.");
    }
  };

  const handleOrderUpdate = async (
    orderId: number,
    patch: {
      fulfillmentStatus?: string;
      returnStatus?: string;
      trackingNumber?: string;
      returnReason?: string;
    }
  ) => {
    if (!adminToken) return;
    try {
      await adminApi.updateOrder(adminToken, orderId, patch);
      flash("ok", "Order fulfillment / return status updated.");
      await refreshAll(adminToken);
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "Failed to update order.");
    }
  };

  const currentMasterRows = useMemo(() => {
    switch (masterTab) {
      case "brands":
        return masters.brands;
      case "hair-types":
        return masters.hairTypes;
      case "units":
        return masters.units;
      case "tags":
        return masters.tags;
      case "taxes":
        return masters.taxes;
    }
  }, [masterTab, masters]);

  const masterExtraLabel = {
    brands: "Short Code (e.g. MHS)",
    "hair-types": "Description",
    units: "Symbol (e.g. 60m, 50ml)",
    tags: "Color Hex (e.g. #C59B5F)",
    taxes: "Tax Rate % (e.g. 18)",
  }[masterTab];

  if (!adminToken) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ivory text-espresso text-sm">
        Verifying admin session...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory text-espresso flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-68 shrink-0 flex-col border-r border-sand bg-cream/55 p-5 sticky top-0 h-screen">
        <div className="mb-7">
          <BrandLogo />
          <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-deep px-1">
            Admin Control Suite
          </p>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto no-scrollbar">
          {NAV_TABS.map((t) => {
            const active = activeTab === t.id;
            const badgeCount =
              t.badgeKey && dashboard ? dashboard.kpis[t.badgeKey] : 0;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`w-full flex items-center justify-between rounded-2xl px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.14em] transition-all cursor-pointer ${
                  active
                    ? "liquid-glass-btn-gold shadow-sm"
                    : "text-espresso-soft hover:bg-cream hover:text-espresso"
                }`}
              >
                <span>{t.label}</span>
                {badgeCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active ? "bg-[#1C1714] text-[#F0D7A2]" : "bg-gold/25 text-gold-deep"
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-sand/70 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-espresso truncate">
                {adminUser?.fullName || "Admin"}
              </p>
              <p className="text-[10px] text-muted truncate">{adminUser?.email}</p>
            </div>
            <ThemeToggle compact />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              className="liquid-glass-pill text-center rounded-full py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-espresso"
            >
              Store
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="liquid-glass-btn rounded-full py-2 text-[10px] font-semibold uppercase tracking-[0.12em] cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            onClick={() => setMobileNavOpen(false)}
            className="absolute inset-0 bg-[#0C0907]/65 backdrop-blur-sm"
          />
          <aside className="absolute left-0 top-0 bottom-0 w-72 liquid-glass-dropdown p-5 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="h-9 w-9 rounded-full liquid-glass-icon cursor-pointer"
              >
                ✕
              </button>
            </div>
            <nav className="space-y-1.5 flex-1">
              {NAV_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(t.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full rounded-2xl px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer ${
                    activeTab === t.id ? "liquid-glass-btn-gold" : "text-espresso"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="liquid-glass-btn rounded-full py-3 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
            >
              Logout
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-sand/70 liquid-glass-nav px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="flex lg:hidden h-9 w-9 items-center justify-center rounded-full liquid-glass-icon cursor-pointer"
            >
              ☰
            </button>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-espresso truncate">
              {NAV_TABS.find((t) => t.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="lg:hidden">
              <ThemeToggle compact />
            </div>
            <button
              type="button"
              onClick={() => refreshAll(adminToken)}
              disabled={busy}
              className="liquid-glass-pill rounded-full px-3.5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-espresso hover:text-gold-deep cursor-pointer"
            >
              {busy ? "Syncing..." : "↻ Refresh"}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {bannerMsg && (
            <div
              role="status"
              className={`rounded-2xl px-4 py-3 text-xs font-semibold animate-hero-copy ${
                bannerMsg.type === "ok"
                  ? "border border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                  : "border border-red-500/40 bg-red-500/12 text-red-700 dark:text-red-300"
              }`}
            >
              {bannerMsg.text}
            </div>
          )}

          {/* ================= TAB 1: ANALYTICS DASHBOARD ================= */}
          {activeTab === "dashboard" && dashboard && (
            <div className="space-y-6 animate-hero-copy">
              {/* KPI Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                {[
                  { label: "Total Revenue", value: formatINR(dashboard.kpis.totalRevenue) },
                  { label: "Orders", value: dashboard.kpis.totalOrders },
                  { label: "Products", value: dashboard.kpis.totalProducts },
                  { label: "Categories / Sub", value: `${dashboard.kpis.totalCategories} / ${dashboard.kpis.totalSubcategories}` },
                  { label: "Pending Carts", value: dashboard.kpis.pendingCartItems },
                  { label: "Wishlists", value: dashboard.kpis.pendingWishlistItems },
                ].map((kpi) => (
                  <LiquidGlassSurface
                    key={kpi.label}
                    variant="light"
                    interactive
                    className="rounded-3xl p-4 sm:p-5"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                      {kpi.label}
                    </p>
                    <p className="font-serif text-2xl sm:text-3xl font-bold text-espresso mt-1">
                      {kpi.value}
                    </p>
                  </LiquidGlassSurface>
                ))}
              </div>

              {/* Pie Charts & Revenue Graph */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <DonutChartCard
                  subtitle="Fulfillment Breakdown"
                  title="Order Status Pie Chart"
                  data={dashboard.charts.fulfillmentDistribution}
                />
                <DonutChartCard
                  subtitle="Category Share"
                  title="Revenue by Category"
                  data={dashboard.charts.revenueByCategory}
                  isCurrency
                />
              </div>

              <RevenueBarGraph data={dashboard.charts.dailyTrend} />

              {/* Recent Orders Preview */}
              <LiquidGlassSurface variant="light" interactive={false} className="rounded-[28px] p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-serif text-2xl font-semibold text-espresso">
                    Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    className="text-xs font-semibold text-gold-deep hover:underline cursor-pointer"
                  >
                    Manage all →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[540px]">
                    <thead>
                      <tr className="border-b border-sand/70 text-[10px] uppercase tracking-[0.16em] text-muted">
                        <th className="py-2.5">Order ID</th>
                        <th className="py-2.5">Customer</th>
                        <th className="py-2.5">Mode</th>
                        <th className="py-2.5">Fulfillment</th>
                        <th className="py-2.5">Return</th>
                        <th className="py-2.5 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand/50">
                      {dashboard.recentOrders.map((o) => (
                        <tr key={o.id}>
                          <td className="py-3 font-mono font-semibold text-gold-deep">{o.orderRef}</td>
                          <td className="py-3 text-espresso font-medium">{o.customerName}</td>
                          <td className="py-3 uppercase text-[10px]">{o.serviceMode === "home" ? "Home +₹500" : "Store"}</td>
                          <td className="py-3"><span className="rounded-full liquid-glass-pill px-2.5 py-0.5">{o.fulfillmentStatus}</span></td>
                          <td className="py-3 text-muted">{o.returnStatus}</td>
                          <td className="py-3 text-right font-semibold text-espresso">{formatINR(o.totalAmount)}</td>
                        </tr>
                      ))}
                      {dashboard.recentOrders.length === 0 && (
                        <tr><td colSpan={6} className="py-6 text-center text-muted">No orders yet.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </LiquidGlassSurface>
            </div>
          )}

          {/* ================= TAB 2: CATEGORIES & SUBCATEGORIES (FK) ================= */}
          {activeTab === "categories" && (
            <div className="space-y-6 animate-hero-copy">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Create Category */}
                <LiquidGlassSurface variant="light" interactive={false} className="rounded-[28px] p-5 sm:p-6">
                  <h2 className="font-serif text-2xl font-semibold text-espresso mb-4">
                    Create Category
                  </h2>
                  <form onSubmit={handleCreateCategory} className="space-y-3">
                    <input
                      required
                      value={catForm.name}
                      onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                      placeholder="Category Name (e.g. Hair Extensions)"
                      className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-2.5 text-sm text-espresso"
                    />
                    <input
                      value={catForm.tagline}
                      onChange={(e) => setCatForm({ ...catForm, tagline: e.target.value })}
                      placeholder="Short tagline"
                      className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-2.5 text-sm text-espresso"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        value={catForm.image}
                        onChange={(e) => setCatForm({ ...catForm, image: e.target.value })}
                        placeholder="/images/banner-wigs.jpg"
                        className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-2.5 text-xs text-espresso"
                      />
                      <input
                        type="number"
                        value={catForm.sortOrder}
                        onChange={(e) => setCatForm({ ...catForm, sortOrder: e.target.value })}
                        placeholder="Sort Order"
                        className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-2.5 text-xs text-espresso"
                      />
                    </div>
                    <button type="submit" className="liquid-glass-btn-gold w-full rounded-full py-3 text-xs font-bold uppercase tracking-[0.16em] cursor-pointer">
                      + Add Category
                    </button>
                  </form>
                </LiquidGlassSurface>

                {/* Create Subcategory (Foreign Key -> Category) */}
                <LiquidGlassSurface variant="light" interactive={false} className="rounded-[28px] p-5 sm:p-6">
                  <h2 className="font-serif text-2xl font-semibold text-espresso mb-4">
                    Create Subcategory (FK Linked)
                  </h2>
                  <form onSubmit={handleCreateSubcategory} className="space-y-3">
                    <select
                      required
                      value={subForm.categoryId}
                      onChange={(e) => setSubForm({ ...subForm, categoryId: e.target.value })}
                      className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-2.5 text-sm text-espresso"
                    >
                      <option value="">Select Parent Category (FK)</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} (#{c.id})
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        required
                        value={subForm.name}
                        onChange={(e) => setSubForm({ ...subForm, name: e.target.value })}
                        placeholder="Subcategory Name"
                        className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-2.5 text-sm text-espresso"
                      />
                      <input
                        value={subForm.groupHeading}
                        onChange={(e) => setSubForm({ ...subForm, groupHeading: e.target.value })}
                        placeholder="Group Heading"
                        className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-2.5 text-sm text-espresso"
                      />
                    </div>
                    <input
                      value={subForm.description}
                      onChange={(e) => setSubForm({ ...subForm, description: e.target.value })}
                      placeholder="Short description"
                      className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-2.5 text-sm text-espresso"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        value={subForm.image}
                        onChange={(e) => setSubForm({ ...subForm, image: e.target.value })}
                        placeholder="/images/sub-..."
                        className="rounded-xl border border-sand bg-cream/65 dark:bg-black/35 px-3 py-2 text-xs text-espresso"
                      />
                      <input
                        value={subForm.badge}
                        onChange={(e) => setSubForm({ ...subForm, badge: e.target.value })}
                        placeholder="Badge (New/Pro)"
                        className="rounded-xl border border-sand bg-cream/65 dark:bg-black/35 px-3 py-2 text-xs text-espresso"
                      />
                      <input
                        value={subForm.priceLabel}
                        onChange={(e) => setSubForm({ ...subForm, priceLabel: e.target.value })}
                        placeholder="₹1,499"
                        className="rounded-xl border border-sand bg-cream/65 dark:bg-black/35 px-3 py-2 text-xs text-espresso"
                      />
                    </div>
                    <button type="submit" className="liquid-glass-btn-gold w-full rounded-full py-3 text-xs font-bold uppercase tracking-[0.16em] cursor-pointer">
                      + Add Subcategory
                    </button>
                  </form>
                </LiquidGlassSurface>
              </div>

              {/* Categories & Subcategories Lists */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <LiquidGlassSurface variant="light" interactive={false} className="rounded-[28px] p-5 space-y-3">
                  <h3 className="font-serif text-xl font-semibold">Categories ({categories.length})</h3>
                  <div className="space-y-2.5">
                    {categories.map((c) => (
                      <div key={c.id} className="flex items-center justify-between gap-3 rounded-2xl bg-cream/60 border border-sand/60 p-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-espresso truncate">{c.name} <span className="text-[10px] text-muted">({c.slug})</span></p>
                          <p className="text-[11px] text-muted truncate">{c.subcategory_count ?? 0} linked subcategories · {c.tagline}</p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await adminApi.deleteCategory(adminToken, c.id);
                            flash("ok", "Category deleted.");
                            await refreshAll(adminToken);
                          }}
                          className="text-xs text-red-500 hover:underline shrink-0 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                </LiquidGlassSurface>

                <LiquidGlassSurface variant="light" interactive={false} className="rounded-[28px] p-5 space-y-3">
                  <h3 className="font-serif text-xl font-semibold">Subcategories ({subcategories.length})</h3>
                  <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1 luxury-scroll">
                    {subcategories.map((s) => (
                      <div key={s.id} className="flex items-center justify-between gap-3 rounded-2xl bg-cream/60 border border-sand/60 p-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-espresso truncate">
                            {s.name} <span className="text-[10px] text-gold-deep">→ {s.category_name}</span>
                          </p>
                          <p className="text-[11px] text-muted truncate">{s.group_heading} · {s.price_label || "—"}</p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await adminApi.deleteSubcategory(adminToken, s.id);
                            flash("ok", "Subcategory deleted.");
                            await refreshAll(adminToken);
                          }}
                          className="text-xs text-red-500 hover:underline shrink-0 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                </LiquidGlassSurface>
              </div>
            </div>
          )}

          {/* ================= TAB 3: PRODUCT MASTERS ================= */}
          {activeTab === "masters" && (
            <div className="space-y-6 animate-hero-copy">
              <div className="inline-flex overflow-x-auto no-scrollbar gap-1.5 rounded-full liquid-glass-surface p-1.5 max-w-full">
                {(
                  [
                    { id: "brands", label: "Brands" },
                    { id: "hair-types", label: "Hair Types" },
                    { id: "units", label: "Lengths / Units" },
                    { id: "tags", label: "Badges / Tags" },
                    { id: "taxes", label: "Taxes / GST" },
                  ] as { id: MasterTab; label: string }[]
                ).map((mt) => (
                  <button
                    key={mt.id}
                    type="button"
                    onClick={() => setMasterTab(mt.id)}
                    className={`shrink-0 rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] cursor-pointer ${
                      masterTab === mt.id ? "liquid-glass-btn-gold" : "text-espresso-soft"
                    }`}
                  >
                    {mt.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <LiquidGlassSurface variant="light" interactive={false} className="lg:col-span-5 rounded-[28px] p-5 sm:p-6">
                  <h2 className="font-serif text-2xl font-semibold text-espresso mb-4 capitalize">
                    Add {masterTab.replace("-", " ")} Master
                  </h2>
                  <form onSubmit={handleCreateMaster} className="space-y-3">
                    <input
                      required
                      value={masterName}
                      onChange={(e) => setMasterName(e.target.value)}
                      placeholder="Master Name"
                      className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso"
                    />
                    <input
                      value={masterExtra}
                      onChange={(e) => setMasterExtra(e.target.value)}
                      placeholder={masterExtraLabel}
                      className="w-full rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-3 text-sm text-espresso"
                    />
                    <button type="submit" className="liquid-glass-btn-gold w-full rounded-full py-3 text-xs font-bold uppercase tracking-[0.16em] cursor-pointer">
                      + Save Master Record
                    </button>
                  </form>
                </LiquidGlassSurface>

                <LiquidGlassSurface variant="light" interactive={false} className="lg:col-span-7 rounded-[28px] p-5 sm:p-6 space-y-3">
                  <h3 className="font-serif text-2xl font-semibold text-espresso">
                    Records ({currentMasterRows.length})
                  </h3>
                  <div className="space-y-2">
                    {currentMasterRows.map((row) => (
                      <div key={row.id} className="flex items-center justify-between gap-3 rounded-2xl bg-cream/60 border border-sand/60 px-4 py-3">
                        <div>
                          <p className="text-sm font-semibold text-espresso">{row.name}</p>
                          <p className="text-[11px] text-muted">
                            {row.code || row.description || row.symbol || row.color || (row.rate_percent !== undefined ? `${row.rate_percent}%` : "")}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await adminApi.deleteMaster(adminToken, masterTab, row.id);
                            flash("ok", "Master record deleted.");
                            await refreshAll(adminToken);
                          }}
                          className="text-xs text-red-500 hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                </LiquidGlassSurface>
              </div>
            </div>
          )}

          {/* ================= TAB 4: PRODUCTS (Mapped to all Masters!) ================= */}
          {activeTab === "products" && (
            <div className="space-y-6 animate-hero-copy">
              <LiquidGlassSurface variant="light" interactive={false} className="rounded-[28px] p-5 sm:p-6">
                <h2 className="font-serif text-2xl font-semibold text-espresso mb-4">
                  Create Product / Service (Mapped to Masters)
                </h2>
                <form onSubmit={handleCreateProduct} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <input
                    required
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                    placeholder="Product Name *"
                    className="sm:col-span-2 rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-2.5 text-sm text-espresso"
                  />
                  <input
                    required
                    type="number"
                    value={prodForm.price}
                    onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                    placeholder="Price (₹) *"
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-2.5 text-sm text-espresso"
                  />
                  <input
                    type="number"
                    value={prodForm.originalPrice}
                    onChange={(e) => setProdForm({ ...prodForm, originalPrice: e.target.value })}
                    placeholder="MRP / Strike Price (₹)"
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-2.5 text-sm text-espresso"
                  />

                  <select
                    value={prodForm.categoryId}
                    onChange={(e) => {
                      const sel = categories.find((c) => String(c.id) === e.target.value);
                      setProdForm({
                        ...prodForm,
                        categoryId: e.target.value,
                        subcategoryId: "",
                        category: sel?.slug || "cutting",
                        categoryLabel: sel?.name || "Studio Service",
                      });
                    }}
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-3 py-2.5 text-xs text-espresso"
                  >
                    <option value="">Category Master</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>

                  <select
                    value={prodForm.subcategoryId}
                    onChange={(e) => setProdForm({ ...prodForm, subcategoryId: e.target.value })}
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-3 py-2.5 text-xs text-espresso"
                  >
                    <option value="">Subcategory (FK filtered)</option>
                    {filteredSubcatsForProduct.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>

                  <select
                    value={prodForm.brandId}
                    onChange={(e) => setProdForm({ ...prodForm, brandId: e.target.value })}
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-3 py-2.5 text-xs text-espresso"
                  >
                    <option value="">Brand Master</option>
                    {masters.brands.map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>

                  <select
                    value={prodForm.hairTypeId}
                    onChange={(e) => setProdForm({ ...prodForm, hairTypeId: e.target.value })}
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-3 py-2.5 text-xs text-espresso"
                  >
                    <option value="">Hair Type Master</option>
                    {masters.hairTypes.map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>

                  <select
                    value={prodForm.unitId}
                    onChange={(e) => setProdForm({ ...prodForm, unitId: e.target.value })}
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-3 py-2.5 text-xs text-espresso"
                  >
                    <option value="">Length / Unit Master</option>
                    {masters.units.map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>

                  <select
                    value={prodForm.tagId}
                    onChange={(e) => {
                      const tag = masters.tags.find((t) => String(t.id) === e.target.value);
                      setProdForm({ ...prodForm, tagId: e.target.value, badge: tag?.name || prodForm.badge });
                    }}
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-3 py-2.5 text-xs text-espresso"
                  >
                    <option value="">Tag / Badge Master</option>
                    {masters.tags.map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>

                  <select
                    value={prodForm.taxId}
                    onChange={(e) => setProdForm({ ...prodForm, taxId: e.target.value })}
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-3 py-2.5 text-xs text-espresso"
                  >
                    <option value="">Tax / GST Master</option>
                    {masters.taxes.map((m) => (
                      <option key={m.id} value={m.id}>{m.name} ({m.rate_percent}%)</option>
                    ))}
                  </select>

                  <input
                    value={prodForm.sku}
                    onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })}
                    placeholder="SKU Code"
                    className="rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-2.5 text-xs text-espresso"
                  />

                  <input
                    value={prodForm.image}
                    onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}
                    placeholder="/images/banner-cutting.jpg"
                    className="sm:col-span-2 rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-2.5 text-xs text-espresso"
                  />

                  <input
                    value={prodForm.description}
                    onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                    placeholder="Short product description"
                    className="sm:col-span-2 rounded-2xl border border-sand bg-cream/65 dark:bg-black/35 px-4 py-2.5 text-xs text-espresso"
                  />

                  <button
                    type="submit"
                    className="sm:col-span-2 lg:col-span-4 liquid-glass-btn-gold rounded-full py-3.5 text-xs font-bold uppercase tracking-[0.18em] cursor-pointer"
                  >
                    + Create Product with Mapped Masters
                  </button>
                </form>
              </LiquidGlassSurface>

              {/* Product List */}
              <LiquidGlassSurface variant="light" interactive={false} className="rounded-[28px] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h3 className="font-serif text-2xl font-semibold text-espresso">
                    Product List ({filteredProducts.length})
                  </h3>
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search products, brands..."
                    className="rounded-full border border-sand bg-cream/65 dark:bg-black/35 px-4 py-2 text-xs text-espresso w-full sm:w-64"
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[720px]">
                    <thead>
                      <tr className="border-b border-sand/70 text-[10px] uppercase tracking-[0.16em] text-muted">
                        <th className="py-2.5">Product</th>
                        <th className="py-2.5">Category / Sub</th>
                        <th className="py-2.5">Brand / Hair Type</th>
                        <th className="py-2.5">Unit / Tax</th>
                        <th className="py-2.5">Price</th>
                        <th className="py-2.5">Stock</th>
                        <th className="py-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand/50">
                      {filteredProducts.map((p) => (
                        <tr key={String(p.id)}>
                          <td className="py-3 font-semibold text-espresso">{String(p.name)}</td>
                          <td className="py-3 text-muted">{String(p.category_name || p.category_label)} {p.subcategory_name ? `→ ${String(p.subcategory_name)}` : ""}</td>
                          <td className="py-3 text-muted">{String(p.brand_name || "—")} · {String(p.hair_type_name || "—")}</td>
                          <td className="py-3 text-muted">{String(p.unit_name || p.duration_or_size)} · {String(p.tax_name || "—")}</td>
                          <td className="py-3 font-semibold text-gold-deep">{formatINR(Number(p.price || 0))}</td>
                          <td className="py-3">{String(p.stock_qty ?? 25)}</td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={async () => {
                                await adminApi.deleteProduct(adminToken, String(p.id));
                                flash("ok", "Product removed.");
                                await refreshAll(adminToken);
                              }}
                              className="text-red-500 hover:underline cursor-pointer"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </LiquidGlassSurface>
            </div>
          )}

          {/* ================= TAB 5: E-COMMERCE ORDERS, FULFILLMENT & RETURNS ================= */}
          {activeTab === "orders" && (
            <div className="space-y-5 animate-hero-copy">
              <div className="flex flex-wrap gap-2">
                {["all", ...FULFILLMENT_STATUSES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderStatusFilter(st)}
                    className={`rounded-full px-4 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] cursor-pointer ${
                      orderStatusFilter === st ? "liquid-glass-btn-gold" : "liquid-glass-pill text-espresso"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              {orders.length === 0 ? (
                <LiquidGlassSurface variant="light" interactive={false} className="rounded-3xl p-8 text-center text-sm text-muted">
                  No orders found for this fulfillment filter.
                </LiquidGlassSurface>
              ) : (
                orders.map((order) => (
                  <LiquidGlassSurface
                    key={order.id}
                    variant="light"
                    interactive={false}
                    className="rounded-[28px] p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sand/70 pb-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-bold text-gold-deep">
                            {order.order_ref}
                          </span>
                          <span className="rounded-full liquid-glass-pill px-2.5 py-0.5 text-[10px] font-semibold uppercase">
                            {order.service_mode === "home" ? "Home Service (+₹500)" : "In-Studio"}
                          </span>
                          <span className="text-[11px] text-muted">
                            {new Date(order.created_at).toLocaleString("en-IN")}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-espresso mt-1">
                          {order.customer_name} · {order.phone}
                        </p>
                        {order.shipping_address && (
                          <p className="text-xs text-muted mt-0.5">
                            {order.shipping_address}{" "}
                            {order.latitude && order.longitude && (
                              <a
                                href={`https://www.google.com/maps?q=${order.latitude},${order.longitude}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-gold-deep font-semibold hover:underline ml-1"
                              >
                                Map ↗
                              </a>
                            )}
                          </p>
                        )}
                      </div>

                      <div className="text-right">
                        <p className="font-serif text-3xl font-bold text-espresso leading-none">
                          {formatINR(order.total_amount)}
                        </p>
                        <p className="text-[10.5px] text-muted mt-1">{order.payment_method}</p>
                      </div>
                    </div>

                    <ul className="text-xs space-y-1 text-espresso-soft">
                      {order.items.map((it) => (
                        <li key={it.id} className="flex items-center justify-between gap-2">
                          <span>
                            {it.quantity}× {it.product_name}{" "}
                            <span className="text-muted">
                              {it.booking_date ? `· ${it.booking_date}` : ""}{" "}
                              {it.booking_time ? `· ${it.booking_time}` : ""}
                            </span>
                          </span>
                          <span className="font-semibold">{formatINR(it.unit_price * it.quantity)}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Fulfillment & Return Controls */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-sand/60">
                      <div>
                        <label className="block text-[9.5px] font-semibold uppercase tracking-[0.16em] text-muted mb-1">
                          Fulfillment Status
                        </label>
                        <select
                          defaultValue={order.fulfillment_status}
                          onChange={(e) =>
                            handleOrderUpdate(order.id, { fulfillmentStatus: e.target.value })
                          }
                          className="w-full rounded-xl border border-sand bg-cream/65 dark:bg-black/35 px-3 py-2 text-xs text-espresso"
                        >
                          {FULFILLMENT_STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9.5px] font-semibold uppercase tracking-[0.16em] text-muted mb-1">
                          Return Status
                        </label>
                        <select
                          defaultValue={order.return_status}
                          onChange={(e) =>
                            handleOrderUpdate(order.id, { returnStatus: e.target.value })
                          }
                          className="w-full rounded-xl border border-sand bg-cream/65 dark:bg-black/35 px-3 py-2 text-xs text-espresso"
                        >
                          {RETURN_STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9.5px] font-semibold uppercase tracking-[0.16em] text-muted mb-1">
                          Tracking / Ref #
                        </label>
                        <input
                          defaultValue={order.tracking_number || ""}
                          onBlur={(e) =>
                            handleOrderUpdate(order.id, { trackingNumber: e.target.value })
                          }
                          placeholder="TRK-..."
                          className="w-full rounded-xl border border-sand bg-cream/65 dark:bg-black/35 px-3 py-2 text-xs text-espresso"
                        />
                      </div>

                      <div>
                        <label className="block text-[9.5px] font-semibold uppercase tracking-[0.16em] text-muted mb-1">
                          Return Reason
                        </label>
                        <input
                          defaultValue={order.return_reason || ""}
                          onBlur={(e) =>
                            handleOrderUpdate(order.id, { returnReason: e.target.value })
                          }
                          placeholder="Optional note"
                          className="w-full rounded-xl border border-sand bg-cream/65 dark:bg-black/35 px-3 py-2 text-xs text-espresso"
                        />
                      </div>
                    </div>
                  </LiquidGlassSurface>
                ))
              )}
            </div>
          )}

          {/* ================= TAB 6: PENDING CARTS DATA ================= */}
          {activeTab === "pending-carts" && (
            <LiquidGlassSurface variant="light" interactive={false} className="rounded-[28px] p-5 sm:p-6 animate-hero-copy">
              <h2 className="font-serif text-2xl font-semibold text-espresso mb-4">
                Pending Cart Items ({pendingCarts.length})
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[600px]">
                  <thead>
                    <tr className="border-b border-sand/70 text-[10px] uppercase tracking-[0.16em] text-muted">
                      <th className="py-2.5">Customer</th>
                      <th className="py-2.5">Product</th>
                      <th className="py-2.5">Qty</th>
                      <th className="py-2.5">Mode</th>
                      <th className="py-2.5 text-right">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand/50">
                    {pendingCarts.map((c) => (
                      <tr key={String(c.id)}>
                        <td className="py-3 font-semibold text-espresso">{String(c.full_name || c.email)}</td>
                        <td className="py-3 text-muted">{String(c.product_name)}</td>
                        <td className="py-3">{String(c.quantity)}</td>
                        <td className="py-3 uppercase text-[10px]">{String(c.service_mode)}</td>
                        <td className="py-3 text-right font-semibold text-gold-deep">
                          {formatINR(Number(c.price || 0) * Number(c.quantity || 1))}
                        </td>
                      </tr>
                    ))}
                    {pendingCarts.length === 0 && (
                      <tr><td colSpan={5} className="py-8 text-center text-muted">No pending cart items right now.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </LiquidGlassSurface>
          )}

          {/* ================= TAB 7: PENDING WISHLISTS DATA ================= */}
          {activeTab === "pending-wishlists" && (
            <LiquidGlassSurface variant="light" interactive={false} className="rounded-[28px] p-5 sm:p-6 animate-hero-copy">
              <h2 className="font-serif text-2xl font-semibold text-espresso mb-4">
                Pending Wishlist Items ({pendingWishlists.length})
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[540px]">
                  <thead>
                    <tr className="border-b border-sand/70 text-[10px] uppercase tracking-[0.16em] text-muted">
                      <th className="py-2.5">Customer</th>
                      <th className="py-2.5">Email</th>
                      <th className="py-2.5">Wishlisted Product</th>
                      <th className="py-2.5 text-right">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand/50">
                    {pendingWishlists.map((w) => (
                      <tr key={String(w.id)}>
                        <td className="py-3 font-semibold text-espresso">{String(w.full_name || "Guest")}</td>
                        <td className="py-3 text-muted">{String(w.email)}</td>
                        <td className="py-3 text-espresso">{String(w.product_name)}</td>
                        <td className="py-3 text-right font-semibold text-gold-deep">
                          {formatINR(Number(w.price || 0))}
                        </td>
                      </tr>
                    ))}
                    {pendingWishlists.length === 0 && (
                      <tr><td colSpan={4} className="py-8 text-center text-muted">No wishlisted items right now.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </LiquidGlassSurface>
          )}
        </main>
      </div>
    </div>
  );
}
