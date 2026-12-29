"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { Recycle, X, ArrowRight } from "lucide-react";

export default function WasteCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <Recycle className="h-3.5 w-3.5" /> Waste Categories
        </span>
        <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
          Accepted Waste Categories
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Explore accepted waste types, pricing per kilogram, and examples before submitting a pickup request.
        </p>
      </div>

      {loading ? (
        <p className="mt-10 text-center text-sm text-slate-500">Loading categories...</p>
      ) : categories.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No active waste categories found.
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div key={cat._id} className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <img src={cat.image} alt={cat.name} className="h-48 w-full object-cover" />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900">{cat.name}</h2>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    ৳{cat.pricePerKg}/kg
                  </span>
                </div>
                <p className="mt-2 flex-1 text-sm text-slate-600 line-clamp-3">{cat.description}</p>

                {cat.examples?.length > 0 && (
                  <p className="mt-3 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">Examples:</span> {cat.examples.join(", ")}
                  </p>
                )}

                <div className="mt-5 flex gap-2">
                  <button
                    onClick={() => setSelected(cat)}
                    className="flex-1 rounded-lg border border-emerald-600 px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 transition"
                  >
                    View Details
                  </button>
                  <Link
                    href="/dashboard/request-pickup"
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition"
                  >
                    Pickup <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">
            <button
              onClick={() => setSelected(null)}
              className="absolute right-3 top-3 rounded-full bg-white/90 p-1.5 text-slate-700 hover:bg-white"
            >
              <X className="h-5 w-5" />
            </button>
            <img src={selected.image} alt={selected.name} className="h-52 w-full object-cover" />
            <div className="p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-slate-900">{selected.name}</h3>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800">
                  ৳{selected.pricePerKg}/kg
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">{selected.description}</p>
              {selected.examples?.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase text-slate-500">Accepted Examples</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selected.examples.map((ex, idx) => (
                      <span key={idx} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
                        {ex}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <Link
                href="/dashboard/request-pickup"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Request Pickup <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
