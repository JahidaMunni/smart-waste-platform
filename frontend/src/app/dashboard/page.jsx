"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import { PlusCircle, Package, Clock, CheckCircle2 } from "lucide-react";

const STATUS_COLORS = {
  REQUESTED: "bg-amber-100 text-amber-800",
  APPROVED: "bg-blue-100 text-blue-800",
  ASSIGNED: "bg-indigo-100 text-indigo-800",
  COLLECTED: "bg-purple-100 text-purple-800",
  PAID: "bg-cyan-100 text-cyan-800",
  SORTED: "bg-teal-100 text-teal-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-red-100 text-red-800",
};

function CustomerDashboardContent() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/requests/my")
      .then((res) => setRequests(res.data.requests || []))
      .catch(() => setRequests([]))
      .finally(() => setLoading(false));
  }, []);

  const activeCount = requests.filter((r) => !["COMPLETED", "CANCELLED"].includes(r.status)).length;
  const completedCount = requests.filter((r) => r.status === "COMPLETED").length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}</h1>
          <p className="text-sm text-slate-500">Manage your waste collection requests and track their status.</p>
        </div>
        <Link
          href="/dashboard/request-pickup"
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition"
        >
          <PlusCircle className="h-4 w-4" /> Request New Pickup
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex items-center gap-4">
          <Package className="h-9 w-9 text-emerald-600 bg-emerald-50 p-2 rounded-lg" />
          <div>
            <p className="text-xs text-slate-500">Total Requests</p>
            <p className="text-2xl font-bold text-slate-900">{requests.length}</p>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex items-center gap-4">
          <Clock className="h-9 w-9 text-amber-600 bg-amber-50 p-2 rounded-lg" />
          <div>
            <p className="text-xs text-slate-500">Active Pickups</p>
            <p className="text-2xl font-bold text-slate-900">{activeCount}</p>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex items-center gap-4">
          <CheckCircle2 className="h-9 w-9 text-teal-600 bg-teal-50 p-2 rounded-lg" />
          <div>
            <p className="text-xs text-slate-500">Completed</p>
            <p className="text-2xl font-bold text-slate-900">{completedCount}</p>
          </div>
        </div>
      </div>

      {/* Requests Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-bold text-slate-900">My Collection Requests</h2>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-slate-500">Loading your requests...</p>
        ) : requests.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            You haven&apos;t submitted any pickup requests yet.{" "}
            <Link href="/dashboard/request-pickup" className="font-semibold text-emerald-600 hover:underline">
              Request your first pickup
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Est. Weight</th>
                  <th className="px-5 py-3">Pickup Date</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((req) => (
                  <tr key={req._id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {req.category?.name || "Waste Pickup"}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {req.actualWeightKg ? `${req.actualWeightKg} kg (actual)` : `${req.estimatedWeightKg} kg`}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {req.preferredDate ? new Date(req.preferredDate).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-800">
                      ৳{req.finalPrice || req.estimatedPrice || 0}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          STATUS_COLORS[req.status] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CustomerDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["CUSTOMER"]}>
      <CustomerDashboardContent />
    </ProtectedRoute>
  );
}
