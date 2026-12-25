"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { CatalogItem } from "@/data/studioData";
import { catalogApi } from "@/lib/api";
import { ProductDetailClient } from "./ProductDetailClient";
import { AnimatedEmptyState } from "./AnimatedEmptyState";

/**
 * Strictly live MySQL loader for /products/[id] — zero static fallback.
 */
export function ProductDetailLoader({ id }: { id: string }) {
  const [item, setItem] = useState<CatalogItem | null>(null);
  const [similarItems, setSimilarItems] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setErrorMsg(null);
    Promise.all([catalogApi.getProductById(id), catalogApi.getProducts("all")])
      .then(([detailRes, allRes]) => {
        const found = detailRes.product;
        setItem(found);
        const list = Array.isArray(allRes.products) ? allRes.products : [];
        const same = list.filter(
          (entry) => entry.id !== found.id && entry.category === found.category
        );
        const other = list.filter(
          (entry) => entry.id !== found.id && entry.category !== found.category
        );
        setSimilarItems([...same, ...other]);
      })
      .catch((err) => {
        setItem(null);
        setSimilarItems([]);
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Backend server offline or product not found."
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      load();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [load]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
          <div className="lg:col-span-6 aspect-[4/3.6] rounded-[30px] bg-sand/45" />
          <div className="lg:col-span-6 space-y-5">
            <div className="h-6 w-32 rounded-full bg-sand/45" />
            <div className="h-12 w-3/4 rounded-2xl bg-sand/50" />
            <div className="h-24 w-full rounded-2xl bg-sand/35" />
            <div className="h-64 w-full rounded-[28px] bg-sand/45" />
          </div>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-[32px] liquid-glass-surface">
          <AnimatedEmptyState
            title="Product Unavailable"
            description={
              errorMsg ||
              "Start the Node.js + MySQL backend server to view live product details."
            }
            actionLabel="↻ Retry Loading"
            onAction={load}
          />
        </div>
      </div>
    );
  }

  return <ProductDetailClient item={item} similarItems={similarItems} />;
}
