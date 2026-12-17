import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useApi } from "../../lib/api";
import { useApp } from "../../context/AppContext";
import { timeAgo } from "../../lib/format";
import { PageHeader } from "./AdminLayout";
import { Spinner } from "../../components/RequireAuth";
import StatusBadge from "../../components/StatusBadge";

export default function Users() {
  const api = useApi();
  const { me } = useApp();
  const [q, setQ] = useState("");
  const [items, setItems] = useState(null);
  const load = (query = q) => api(`/admin/users${query ? `?q=${encodeURIComponent(query)}` : ""}`).then((d) => setItems(d.items)).catch((e) => { toast.error(e.message); setItems([]); });
  useEffect(() => { load(""); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const setRole = async (u, role) => {
    const verb = role === "ADMIN" ? `Make ${u.name} an admin? They will be able to post, edit and delete listings.` : `Remove admin access from ${u.name}?`;
    if (!confirm(verb)) return;
    try {
      await api(`/admin/users/${u.id}/role`, { method: "PATCH", body: { role } });
      toast.success(role === "ADMIN" ? `${u.name} is now an admin` : `${u.name} is now a regular user`);
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <>
      <PageHeader title="Users & admins" subtitle="Everyone who has signed up. Promote trusted team members to admin." />
      <form onSubmit={(e) => { e.preventDefault(); load(); }} className="mb-4 max-w-md">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white outline-none focus:border-emerald-600" />
      </form>
      {!items ? <Spinner className="pt-20" /> : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr><th className="px-4 py-3 font-medium">User</th><th className="px-4 py-3 font-medium">Phone</th><th className="px-4 py-3 font-medium">Role</th><th className="px-4 py-3 font-medium">Joined</th><th className="px-4 py-3" /></tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {u.image ? <img src={u.image} alt="" className="w-9 h-9 rounded-full" /> : <div className="w-9 h-9 rounded-full bg-gray-200" />}
                      <div><p className="font-medium">{u.name}{u.id === me?.id && <span className="text-gray-400 font-normal"> (you)</span>}</p><p className="text-xs text-gray-500">{u.email}</p></div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{u.phone || "—"}</td>
                  <td className="px-4 py-3"><StatusBadge status={u.role} /></td>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{timeAgo(u.createdAt)}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {u.id !== me?.id && (u.role === "ADMIN"
                      ? <button onClick={() => setRole(u, "USER")} className="px-3 py-1.5 text-xs rounded-md border border-gray-300 cursor-pointer">Remove admin</button>
                      : <button onClick={() => setRole(u, "ADMIN")} className="px-3 py-1.5 text-xs rounded-md bg-gray-900 text-white cursor-pointer">Make admin</button>)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
