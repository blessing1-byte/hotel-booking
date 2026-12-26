import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { useApi } from "../../lib/api";
import { timeAgo, whatsappLink } from "../../lib/format";
import { PageHeader } from "./AdminLayout";
import { Spinner } from "../../components/RequireAuth";
import StatusBadge from "../../components/StatusBadge";
import { Mail, Phone, MessageCircle } from "../../components/Icons";

export default function Enquiries() {
  const api = useApi();
  const [status, setStatus] = useState("");
  const [result, setResult] = useState(null);
  const items = result?.status === status ? result.items : null;

  useEffect(() => {
    let cancelled = false;
    api(`/admin/enquiries${status ? `?status=${status}` : ""}`)
      .then((data) => {
        if (!cancelled) setResult({ status, items: data.items });
      })
      .catch((e) => {
        toast.error(e.message);
        if (!cancelled) setResult({ status, items: [] });
      });
    return () => { cancelled = true; };
  }, [api, status]);

  const update = async (id, s) => {
    try {
      await api(`/admin/enquiries/${id}`, { method: "PATCH", body: { status: s } });
      setResult((current) => current?.status === status
        ? { ...current, items: current.items.map((e) => (e.id === id ? { ...e, status: s } : e)) }
        : current);
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <>
      <PageHeader title="Enquiries" subtitle="Messages sent from listing pages" />
      <div className="flex rounded-lg border border-gray-300 bg-white overflow-hidden text-sm w-fit mb-4">
        {["", "NEW", "READ", "REPLIED"].map((s) => (
          <button key={s} onClick={() => setStatus(s)} className={`px-3 py-2 cursor-pointer ${status === s ? "bg-gray-900 text-white" : "hover:bg-gray-50"}`}>{s ? s.charAt(0) + s.slice(1).toLowerCase() : "All"}</button>
        ))}
      </div>
      {!items ? <Spinner className="pt-20" /> : items.length === 0 ? (
        <p className="bg-white border border-dashed border-gray-300 rounded-xl p-12 text-center text-gray-500">No enquiries.</p>
      ) : (
        <div className="space-y-3">
          {items.map((e) => (
            <div key={e.id} className={`bg-white border rounded-xl p-5 ${e.status === "NEW" ? "border-sky-300" : "border-gray-200"}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-gray-900">{e.name} <span className="text-gray-400 font-normal text-sm">· {timeAgo(e.createdAt)}</span></p>
                  <Link to={`/properties/${e.property.slug}`} target="_blank" className="text-sm text-emerald-700 hover:underline">{e.property.title}</Link>
                </div>
                <StatusBadge status={e.status} />
              </div>
              <p className="text-sm text-gray-700 mt-3 whitespace-pre-line">{e.message}</p>
              <div className="flex flex-wrap items-center gap-2 mt-4 text-sm">
                <a href={`mailto:${e.email}?subject=${encodeURIComponent("Re: " + e.property.title)}`} onClick={() => update(e.id, "REPLIED")} className="flex items-center gap-1.5 border border-gray-300 rounded-lg px-3 py-1.5 hover:bg-gray-50"><Mail className="w-4 h-4" /> {e.email}</a>
                {e.phone && <a href={`tel:${e.phone}`} className="flex items-center gap-1.5 border border-gray-300 rounded-lg px-3 py-1.5 hover:bg-gray-50"><Phone className="w-4 h-4" /> {e.phone}</a>}
                {e.phone && <a href={whatsappLink(e.phone, `Hello ${e.name}, thanks for your enquiry about "${e.property.title}".`)} target="_blank" rel="noreferrer" onClick={() => update(e.id, "REPLIED")} className="flex items-center gap-1.5 border border-gray-300 rounded-lg px-3 py-1.5 hover:bg-gray-50"><MessageCircle className="w-4 h-4" /> WhatsApp</a>}
                <div className="ml-auto flex gap-2">
                  {e.status === "NEW" && <button onClick={() => update(e.id, "READ")} className="px-3 py-1.5 rounded-lg border border-gray-300 cursor-pointer">Mark read</button>}
                  {e.status !== "REPLIED" && <button onClick={() => update(e.id, "REPLIED")} className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white cursor-pointer">Mark replied</button>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
