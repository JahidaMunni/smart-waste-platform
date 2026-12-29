import Link from "next/link";
import { Recycle, ShieldCheck, Leaf, ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-12">
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <Recycle className="h-3.5 w-3.5" /> About EcoCollect
        </span>
        <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
          Building Cleaner Cities Through Smart Recycling
        </h1>
        <p className="mt-3 text-sm text-slate-600 leading-relaxed">
          EcoCollect connects households, businesses, verified pickup operators, and administrators to make waste collection transparent, trackable, and eco-friendly.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <Leaf className="h-7 w-7 text-emerald-600" />
          <h2 className="mt-3 font-bold text-slate-900">Our Mission</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Divert recyclable materials away from landfills and encourage everyday sorting at the source.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <ShieldCheck className="h-7 w-7 text-emerald-600" />
          <h2 className="mt-3 font-bold text-slate-900">Transparent Workflow</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Every pickup moves through clear stages—from request and approval to weight-based billing and sorting.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <Recycle className="h-7 w-7 text-emerald-600" />
          <h2 className="mt-3 font-bold text-slate-900">Community Impact</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Supporting local operators and cleaner neighborhoods with practical digital tools.
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-emerald-950">Want to try a pickup or ask about sorting?</h3>
          <p className="text-sm text-emerald-800 mt-1">
            Explore our waste categories or open the AI guide at the bottom right.
          </p>
        </div>
        <Link
          href="/waste-categories"
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Browse Categories <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
