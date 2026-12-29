"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import ProtectedRoute from "@/components/ProtectedRoute";
import { LayoutDashboard, Users, Package, CheckCircle2 } from "lucide-react";

function AdminDashboardContent() {
  const [requests, setRequests] = useState([]);
  const [operators, setOperators] = useState([]);
  const [selectedOp, setSelectedOp] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadData() {
    setLoading(true);
    try {
      const [reqRes, opRes] = await Promise.all([
        api.get("/requests"),
        api.get("/operators"),
      ]);
      setRequests(reqRes.data.requests || []);
      setOperators(opRes.data.operators || []);
    } catch {
      setMessage("Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function approveRequest(id) {
    try {
      await api.patch(`/requests/${id}/status`, { status: "APPROVED" });
      setMessage("Request approved.");
      loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || "Approval failed.");
    }
  }

  async function assignOperator(requestId) {
    const operatorId = selectedOp[requestId];
    if (!operatorId) {
      setMessage("Please select an operator first.");
      return;
    }
    try {
      await api.patch(`/requests/${requestId}/assign`, { operatorId });
      setMessage("Operator assigned successfully!");
      loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || "Assignment failed.");
    }
  }

  const pendingCount = requests.filter((r) => r.status === "REQUESTED").length;
  const completedCount = requests.filter((r) => r.status === "COMPLETED").length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-sm text-slate-500">Approve pickup requests, assign operators, and monitor collections.</p>
      </div>

      {message && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-800">
          {message}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex items-center gap-4">
          <Package className="h-9 w-9 text-emerald-600 bg-emerald-50 p-2 rounded-lg" />
          <div>
            <p className="text-xs text-slate-500">Total Requests</p>
            <p className="text-2xl font-bold text-slate-900">{requests.length}</p>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex items-center gap-4">
          <LayoutDashboard className="h-9 w-9 text-amber-600 bg-amber-50 p-2 rounded-lg" />
          <div>
            <p className="text-xs text-slate-500">Pending Approval</p>
            <p className="text-2xl font-bold text-slate-900">{pendingCount}</p>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex items-center gap-4">
          <Users className="h-9 w-9 text-indigo-600 bg-indigo-50 p-2 rounded-lg" />
          <div>
            <p className="text-xs text-slate-500">Operators</p>
            <p className="text-2xl font-bold text-slate-900">{operators.length}</p>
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

      {/* All Requests Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-bold text-slate-900">All Collection Requests</h2>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-slate-500">Loading requests...</p>
        ) : requests.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">No collection requests yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Area</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((req) => (
                  <tr key={req._id}>
                    <td className="px-5 py-3 font-medium text-slate-900">{req.customer?.name || "Customer"}</td>
                    <td className="px-5 py-3 text-slate-700">{req.category?.name || "—"}</td>
                    <td className="px-5 py-3 text-slate-600">{req.serviceArea?.name || "—"}</td>
                    <td className="px-5 py-3">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {req.status}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      {req.status === "REQUESTED" && (
                        <button
                          onClick={() => approveRequest(req._id)}
                          className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          Approve
                        </button>
                      )}
                      {req.status === "APPROVED" && (
                        <div className="flex items-center gap-2">
                          <select
                            value={selectedOp[req._id] || ""}
                            onChange={(e) => setSelectedOp({ ...selectedOp, [req._id]: e.target.value })}
                            className="rounded-lg border border-slate-300 px-2 py-1 text-xs"
                          >
                            <option value="">Select Operator</option>
                            {operators.map((op) => (
                              <option key={op._id} value={op._id}>
                                {op.name}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => assignOperator(req._id)}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            Assign
                          </button>
                        </div>
                      )}
                      {!["REQUESTED", "APPROVED"].includes(req.status) && (
                        <span className="text-xs text-slate-400">
                          {req.operator?.name ? `Op: ${req.operator.name}` : "—"}
                        </span>
                      )}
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

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}
