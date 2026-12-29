"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Truck, ArrowLeft } from "lucide-react";
import Link from "next/link";

function RequestPickupForm() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [form, setForm] = useState({
    category: "",
    serviceArea: "",
    estimatedWeightKg: 5,
    address: "",
    preferredDate: "",
    preferredTimeSlot: "Morning (9 AM - 12 PM)",
    notes: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([api.get("/categories"), api.get("/areas")])
      .then(([catRes, areaRes]) => {
        const cats = catRes.data.categories || [];
        const ar = areaRes.data.areas || [];
        setCategories(cats);
        setAreas(ar);
        if (cats[0]) setForm((f) => ({ ...f, category: cats[0]._id }));
        if (ar[0]) setForm((f) => ({ ...f, serviceArea: ar[0]._id }));
      })
      .catch(() => setError("Failed to load categories or service areas."));
  }, []);

  const selectedCategory = categories.find((c) => c._id === form.category);
  const estimatedPrice = selectedCategory
    ? Math.round(selectedCategory.pricePerKg * Number(form.estimatedWeightKg || 0))
    : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post("/requests", {
        items: [
          {
            categoryId: form.category,
            estimatedWeightKg: Number(form.estimatedWeightKg),
          },
        ],
        areaId: form.serviceArea,
        pickupAddress: form.address,
        preferredDate: form.preferredDate,
        preferredTimeSlot: form.preferredTimeSlot,
        notes: form.notes,
        
      });
      router.push("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit pickup request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Link href="/dashboard" className="inline-flex items-center gap-1 text-sm text-emerald-700 hover:underline mb-4">
        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <Truck className="h-8 w-8 text-emerald-600" />
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Request Waste Pickup</h1>
            <p className="text-sm text-slate-500">Fill in the details below to schedule your doorstep collection.</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Waste Category</label>
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              >
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name} (৳{cat.pricePerKg}/kg)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Service Area</label>
              <select
                required
                value={form.serviceArea}
                onChange={(e) => setForm({ ...form, serviceArea: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              >
                {areas.map((area) => (
                  <option key={area._id} value={area._id}>
                    {area.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Estimated Weight (kg)</label>
              <input
                type="number"
                min={1}
                required
                value={form.estimatedWeightKg}
                onChange={(e) => setForm({ ...form, estimatedWeightKg: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Preferred Date</label>
              <input
                type="date"
                required
                value={form.preferredDate}
                onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Time Slot</label>
            <select
              value={form.preferredTimeSlot}
              onChange={(e) => setForm({ ...form, preferredTimeSlot: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            >
              <option>Morning (9 AM - 12 PM)</option>
              <option>Afternoon (12 PM - 4 PM)</option>
              <option>Evening (4 PM - 7 PM)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Full Pickup Address</label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="House, Road, Block, Landmark..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Notes (Optional)</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Any special instructions for the operator..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between">
            <span className="text-sm font-medium text-emerald-900">Estimated Fee</span>
            <span className="text-xl font-bold text-emerald-700">৳{estimatedPrice}</span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition"
          >
            {submitting ? "Submitting..." : "Submit Pickup Request"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function RequestPickupPage() {
  return (
    <ProtectedRoute allowedRoles={["CUSTOMER"]}>
      <RequestPickupForm />
    </ProtectedRoute>
  );
}
