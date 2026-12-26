import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { useApi } from "../../lib/api";
import { formatDate, whatsappLink } from "../../lib/format";
import { PageHeader } from "./AdminLayout";
import { Spinner } from "../../components/RequireAuth";
import StatusBadge from "../../components/StatusBadge";
import { Phone, MessageCircle, Mail } from "../../components/Icons";

export default function Inspections() {
  const api = useApi();
  const [status, setStatus] = useState("PENDING");
  const [result, setResult] = useState(null);
  const [reload, setReload] = useState(0);
  const items = result?.status === status ? result.items : null;

  useEffect(() => {
    let cancelled = false;
    api(`/admin/inspections${status ? `?status=${status}` : ""}`)
      .then((data) => {
        if (!cancelled) setResult({ status, items: data.items });
      })
      .catch((e) => {
        toast.error(e.message);
        if (!cancelled) setResult({ status, items: [] });
      });
    return () => { cancelled = true; };
  }, [api, reload, status]);

  const update = async (id, s) => {
    try {
      await api(`/admin/inspections/${id}`, { method: "PATCH", body: { status: s } });
      toast.success(`Marked ${s.toLowerCase()}`);
      setReload((count) => count + 1);
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <>
      <PageHeader title="Inspections" subtitle="Viewing requests from users" />
      <div className="flex rounded-lg border border-gray-300 bg-white overflow-hidden text-sm w-fit mb-4">
        {["PENDING", "APPROVED", "COMPLETED", "DECLINED", ""].map((s) => (
          <button key={s} onClick={() => setStatus(s)} className={`px-3 py-2 cursor-pointer ${status === s ? "bg-gray-900 text-white" : "hover:bg-gray-50"}`}>{s ? s.charAt(0) + s.slice(1).toLowerCase() : "All"}</button>
        ))}
      </div>
      {!items ? <Spinner className="pt-20" /> : items.length === 0 ? (
        <p className="bg-white border border-dashed border-gray-300 rounded-xl p-12 text-center text-gray-500">No inspections here.</p>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr><th className="px-4 py-3 font-medium">When</th><th className="px-4 py-3 font-medium">Property</th><th className="px-4 py-3 font-medium">Requested by</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((i) => {
                const phone = i.phone || i.user.phone;
                return (
                  <tr key={i.id}>
                    <td className="px-4 py-3 whitespace-nowrap"><p className="font-medium">{formatDate(i.date)}</p><p className="text-xs text-gray-500">{i.timeSlot}</p></td>
                    <td className="px-4 py-3 min-w-48"><Link to={`/properties/${i.property.slug}`} target="_blank" className="hover:text-emerald-700">{i.property.title}</Link><p className="text-xs text-gray-500">{i.property.city}, {i.property.state}</p>{i.note && <p className="text-xs text-gray-500 mt-1 italic">“{i.note}”</p>}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{i.user.name}</p>
                      <div className="flex gap-2 mt-1 text-gray-500">
                        <a href={`mailto:${i.user.email}`} title={i.user.email}><Mail className="w-4 h-4" /></a>
                        {phone && <a href={`tel:${phone}`} title={phone}><Phone className="w-4 h-4" /></a>}
                        {phone && <a href={whatsappLink(phone, `Hello ${i.user.name}, about your inspection of "${i.property.title}" on ${formatDate(i.date)} (${i.timeSlot}).`)} target="_blank" rel="noreferrer" title="WhatsApp"><MessageCircle className="w-4 h-4" /></a>}
                      </div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={i.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5 whitespace-nowrap">
                        {i.status === "PENDING" && <button onClick={() => update(i.id, "APPROVED")} className="px-2.5 py-1.5 text-xs rounded-md bg-emerald-700 text-white cursor-pointer">Approve</button>}
                        {i.status === "APPROVED" && <button onClick={() => update(i.id, "COMPLETED")} className="px-2.5 py-1.5 text-xs rounded-md bg-gray-900 text-white cursor-pointer">Mark done</button>}
                        {["PENDING", "APPROVED"].includes(i.status) && <button onClick={() => update(i.id, "DECLINED")} className="px-2.5 py-1.5 text-xs rounded-md border border-gray-300 cursor-pointer">Decline</button>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
