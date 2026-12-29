"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Truck, CheckCircle2, Clock } from "lucide-react";

function OperatorDashboardContent() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [weights, setWeights] = useState({});
  const [message, setMessage] = useState("");

  async function loadTasks() {
    setLoading(true);
    try {
      const { data } = await api.get("/requests/assigned");
      setRequests(data.requests || []);
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function markCollected(id) {
    const actualWeightKg = Number(weights[id]);
    if (!actualWeightKg || actualWeightKg <= 0) {
      setMessage("Please enter a valid actual weight (kg).");
      return;
    }
    try {
      await api.patch(`/requests/${id}/collect`, { actualWeightKg });
      setMessage("Marked as collected!");
      loadTasks();
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to update request.");
    }
  }

  async function updateStatus(id, status) {
    try {
      await api.patch(`/requests/${id}/status`, { status });
      setMessage(`Status updated to ${status}.`);
      loadTasks();
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to update status.");
    }
  }

  const assignedCount = requests.filter((r) => r.status === "ASSIGNED").length;
  const completedCount = requests.filter((r) => ["SORTED", "COMPLETED"].includes(r.status)).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Operator Dashboard</h1>
        <p className="text-sm text-slate-500">Welcome, {user?.name}. Manage your assigned waste pickups below.</p>
      </div>

      {message && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-800">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex items-center gap-4">
          <Truck className="h-9 w-9 text-indigo-600 bg-indigo-50 p-2 rounded-lg" />
          <div>
            <p className="text-xs text-slate-500">Total Assigned</p>
            <p className="text-2xl font-bold text-slate-900">{requests.length}</p>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex items-center gap-4">
          <Clock className="h-9 w-9 text-amber-600 bg-amber-50 p-2 rounded-lg" />
          <div>
            <p className="text-xs text-slate-500">Pending Pickup</p>
            <p className="text-2xl font-bold text-slate-900">{assignedCount}</p>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex items-center gap-4">
          <CheckCircle2 className="h-9 w-9 text-emerald-600 bg-emerald-50 p-2 rounded-lg" />
          <div>
            <p className="text-xs text-slate-500">Sorted / Completed</p>
            <p className="text-2xl font-bold text-slate-900">{completedCount}</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-bold text-slate-900">Assigned Pickup Tasks</h2>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-slate-500">Loading tasks...</p>
        ) : requests.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">No pickup tasks assigned to you yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Customer / Address</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Weight</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((req) => (
                  <tr key={req._id}>
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-900">{req.customer?.name || "Customer"}</p>
                      <p className="text-xs text-slate-500">{req.address}</p>
                    </td>
                    <td className="px-5 py-3 text-slate-700">{req.category?.name || "—"}</td>
                    <td className="px-5 py-3 text-slate-600">
                      {req.actualWeightKg ? `${req.actualWeightKg} kg (actual)` : `${req.estimatedWeightKg} kg (est)`}
                    </td>
                    <td className="px-5 py-3">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {req.status}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      {req.status === "ASSIGNED" && (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={1}
                            placeholder="Actual kg"
                            value={weights[req._id] || ""}
                            onChange={(e) => setWeights({ ...weights, [req._id]: e.target.value })}
                            className="w-24 rounded-lg border border-slate-300 px-2 py-1 text-xs"
                          />
                          <button
                            onClick={() => markCollected(req._id)}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            Collect
                          </button>
                        </div>
                      )}
                      {req.status === "PAID" && (
                        <button
                          onClick={() => updateStatus(req._id, "SORTED")}
                          className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                        >
                          Mark Sorted
                        </button>
                      )}
                      {req.status === "SORTED" && (
                        <button
                          onClick={() => updateStatus(req._id, "COMPLETED")}
                          className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          Complete
                        </button>
                      )}
                      {["COLLECTED", "COMPLETED", "CANCELLED"].includes(req.status) && (
                        <span className="text-xs text-slate-400">No action</span>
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

export default function OperatorDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["OPERATOR"]}>
      <OperatorDashboardContent />
    </ProtectedRoute>
  );
}
