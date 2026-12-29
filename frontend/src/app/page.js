"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { ArrowRight, Recycle, Truck, ShieldCheck, Leaf, Clock, CheckCircle2 } from "lucide-react";

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  const steps = [
    { title: "Submit Request", desc: "Choose waste categories, estimated weight, and pickup slot." },
    { title: "Admin Approves", desc: "Our team verifies and assigns a nearby operator." },
    { title: "Operator Collects", desc: "Waste is picked up and actual weight is recorded." },
    { title: "Pay Final Fee", desc: "Pay securely based on actual collected weight." },
    { title: "Sort & Recycle", desc: "Materials are responsibly sorted and recycled." },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Hero Section */}
      <section className="bg-linear-to-br from-emerald-700 via-emerald-600 to-teal-700 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-20 md:grid-cols-2 sm:px-6">
          <div>
            <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
              Smart Waste Management
            </span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl">
              Cleaner Homes, Greener Communities.
            </h1>
            <p className="mt-4 text-base text-emerald-50 sm:text-lg">
              Request doorstep waste pickup, track your collection in real time, and help turn everyday waste into recycled resources.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 transition"
              >
                Request Waste Pickup <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
              >
                Explore Services
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 p-8 backdrop-blur-sm border border-white/20">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="rounded-xl bg-white/10 p-5">
                <Recycle className="mx-auto h-8 w-8 text-emerald-200" />
                <p className="mt-2 text-2xl font-bold">100%</p>
                <p className="text-xs text-emerald-100">Responsible Sorting</p>
              </div>
              <div className="rounded-xl bg-white/10 p-5">
                <Truck className="mx-auto h-8 w-8 text-emerald-200" />
                <p className="mt-2 text-2xl font-bold">Fast</p>
                <p className="text-xs text-emerald-100">Doorstep Pickup</p>
              </div>
              <div className="rounded-xl bg-white/10 p-5">
                <ShieldCheck className="mx-auto h-8 w-8 text-emerald-200" />
                <p className="mt-2 text-2xl font-bold">Verified</p>
                <p className="text-xs text-emerald-100">Transparent Pricing</p>
              </div>
              <div className="rounded-xl bg-white/10 p-5">
                <Leaf className="mx-auto h-8 w-8 text-emerald-200" />
                <p className="mt-2 text-2xl font-bold">Eco</p>
                <p className="text-xs text-emerald-100">Lower Landfill Waste</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Dynamic Waste Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Waste Categories</h2>
            <p className="mt-1 text-sm text-slate-600">Active recyclable and general waste types we collect.</p>
          </div>
          <Link href="/waste-categories" className="text-sm font-semibold text-emerald-600 hover:underline">
            View All
          </Link>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Loading categories...</p>
        ) : categories.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No active waste categories yet. Admin can add categories from the dashboard.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.slice(0, 6).map((cat) => (
              <div key={cat._id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <img src={cat.image} alt={cat.name} className="h-44 w-full object-cover" />
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900">{cat.name}</h3>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      ৳{cat.pricePerKg}/kg
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600 line-clamp-2">{cat.description}</p>
                  <Link
                    href="/waste-categories"
                    className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:underline"
                  >
                    Learn More <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Why Choose Us */}
      <section className="bg-white py-16 border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl">Why Choose EcoCollect?</h2>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-6">
              <Clock className="h-8 w-8 text-emerald-600" />
              <h3 className="mt-3 font-bold text-slate-900">On-Time Pickups</h3>
              <p className="mt-1 text-sm text-slate-600">Schedule pickups according to your preferred date and time slot.</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-6">
              <ShieldCheck className="h-8 w-8 text-emerald-600" />
              <h3 className="mt-3 font-bold text-slate-900">Fair Weight-Based Pricing</h3>
              <p className="mt-1 text-sm text-slate-600">Final fee is calculated transparently from the actual collected weight.</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-6">
              <Leaf className="h-8 w-8 text-emerald-600" />
              <h3 className="mt-3 font-bold text-slate-900">Verified Recycling</h3>
              <p className="mt-1 text-sm text-slate-600">Track how much of your waste is recycled vs. non-recyclable.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. How It Works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl">How It Works</h2>
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step, i) => (
            <div key={step.title} className="rounded-xl border border-slate-200 bg-white p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
                {i + 1}
              </span>
              <h3 className="mt-3 font-bold text-slate-900">{step.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Recycling Awareness */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-8 sm:p-10">
          <h2 className="text-2xl font-bold text-emerald-900">Why Recycling Matters</h2>
          <p className="mt-2 max-w-3xl text-sm text-emerald-800 leading-relaxed">
            Separating plastic, paper, glass, metal, and organic waste reduces landfill pollution, saves energy, and protects local rivers and soil for future generations.
          </p>
          <ul className="mt-5 grid grid-cols-1 gap-2 text-sm text-emerald-900 sm:grid-cols-3">
            <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Keeps neighborhoods clean</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Reduces carbon emissions</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Supports circular economy</li>
          </ul>
        </div>
      </section>

      {/* 6. Call To Action */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl bg-slate-900 px-6 py-12 text-center text-white">
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to Schedule Your First Pickup?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">
            Create a free customer account and request waste collection in just a few clicks.
          </p>
          <Link
            href="/register"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-600 transition"
          >
            Get Started <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
