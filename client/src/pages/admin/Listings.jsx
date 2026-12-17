import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { useApi, toQuery } from "../../lib/api";
import { priceWithPeriod, PURPOSE_LABEL, timeAgo } from "../../lib/format";
import { PageHeader } from "./AdminLayout";
import { Spinner } from "../../components/RequireAuth";
import StatusBadge from "../../components/StatusBadge";
import { PlusSquare, Pencil, Trash2, Eye, Star, BadgeCheck, ChevronLeft, ChevronRight } from "../../components/Icons";

export default function Listings() {
  const api = useApi();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [q, setQ] = useState(params.get("q") || "");
  const status = params.get("status") || "";
  const page = Number(params.get("page") || 1);

  const load = () =>
    api(`/admin/properties${toQuery({ status, q: params.get("q"), page, limit: 20 })}`)
      .then(setData)
      .catch((e) => { toast.error(e.message); setData({ items: [], total: 0, pages: 1 }); });

  useEffect(() => { load(); }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!("page" in patch)) next.delete("page");
    setParams(next);
  };

  const patch = async (p, body, msg) => {
    try {
      await api(`/admin/properties/${p.id}`, { method: "PUT", body });
      toast.success(msg);
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const remove = async (p) => {
    if (!confirm(`Delete "${p.title}"? This also removes its enquiries and inspections.`)) return;
    try {
      await api(`/admin/properties/${p.id}`, { method: "DELETE" });
      toast.success("Listing deleted");
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <>
      <PageHeader
        title="Listings"
        subtitle={data ? `${data.total} listing${data.total === 1 ? "" : "s"}` : ""}
        action={<Link to="/admin/listings/new" className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2.5 rounded-lg text-sm font-medium"><PlusSquare className="w-4 h-4" /> Add listing</Link>}
      />
      <div className="flex flex-wrap gap-2 mb-4">
        <form onSubmit={(e) => { e.preventDefault(); set({ q }); }} className="flex-1 min-w-56">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, city, area…" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white outline-none focus:border-emerald-600" />
        </form>
        <div className="flex rounded-lg border border-gray-300 bg-white overflow-hidden text-sm">
          {["", "PUBLISHED", "DRAFT", "SOLD", "LET"].map((s) => (
            <button key={s} onClick={() => set({ status: s })} className={`px-3 py-2 cursor-pointer ${status === s ? "bg-gray-900 text-white" : "hover:bg-gray-50"}`}>{s ? s.charAt(0) + s.slice(1).toLowerCase() : "All"}</button>
          ))}
        </div>
      </div>

      {!data ? <Spinner className="pt-20" /> : data.items.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-300 rounded-xl p-12 text-center text-gray-500">
          No listings found. <Link to="/admin/listings/new" className="text-emerald-700 font-medium">Add your first listing</Link>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Property</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Activity</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.items.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3 min-w-64">
                      <div className="w-16 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0">{p.images?.[0] && <img src={p.images[0]} alt="" className="w-full h-full object-cover" />}</div>
                      <div>
                        <Link to={`/admin/listings/${p.id}/edit`} className="font-medium text-gray-900 hover:text-emerald-700 line-clamp-1">{p.title}</Link>
                        <p className="text-xs text-gray-500">{PURPOSE_LABEL[p.purpose]} · {p.propertyType} · {p.city}, {p.state}</p>
                        <p className="text-xs text-gray-400">Added {timeAgo(p.createdAt)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap font-medium">{priceWithPeriod(p, true)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col items-start gap-1">
                      <StatusBadge status={p.status} />
                      <div className="flex gap-1">
                        {p.featured && <span className="text-[10px] bg-amber-50 text-amber-800 px-1.5 rounded">Featured</span>}
                        {p.verified && <span className="text-[10px] bg-sky-50 text-sky-800 px-1.5 rounded">Verified</span>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                    {p.views} views<br />{p._count.enquiries} enquiries · {p._count.inspections} inspections<br />{p._count.favourites} saves
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      {p.status === "DRAFT" ? (
                        <button onClick={() => patch(p, { status: "PUBLISHED" }, "Listing published")} className="px-2.5 py-1.5 text-xs rounded-md bg-emerald-700 text-white cursor-pointer">Publish</button>
                      ) : p.status === "PUBLISHED" ? (
                        <button onClick={() => patch(p, { status: "DRAFT" }, "Listing unpublished")} className="px-2.5 py-1.5 text-xs rounded-md border border-gray-300 cursor-pointer">Unpublish</button>
                      ) : null}
                      <button title={p.featured ? "Unfeature" : "Feature on home page"} onClick={() => patch(p, { featured: !p.featured }, p.featured ? "Removed from featured" : "Featured on home page")} className="p-1.5 rounded-md hover:bg-gray-100 cursor-pointer"><Star className={`w-4 h-4 ${p.featured ? "fill-amber-400 text-amber-500" : "text-gray-500"}`} /></button>
                      <button title={p.verified ? "Mark unverified" : "Mark verified"} onClick={() => patch(p, { verified: !p.verified }, p.verified ? "Marked unverified" : "Marked verified")} className="p-1.5 rounded-md hover:bg-gray-100 cursor-pointer"><BadgeCheck className={`w-4 h-4 ${p.verified ? "text-sky-600" : "text-gray-500"}`} /></button>
                      {p.status !== "DRAFT" && <a title="View on site" href={`/properties/${p.slug}`} target="_blank" rel="noreferrer" className="p-1.5 rounded-md hover:bg-gray-100"><Eye className="w-4 h-4 text-gray-500" /></a>}
                      <Link title="Edit" to={`/admin/listings/${p.id}/edit`} className="p-1.5 rounded-md hover:bg-gray-100"><Pencil className="w-4 h-4 text-gray-500" /></Link>
                      <button title="Delete" onClick={() => remove(p)} className="p-1.5 rounded-md hover:bg-rose-50 cursor-pointer"><Trash2 className="w-4 h-4 text-rose-600" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data?.pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button disabled={page <= 1} onClick={() => set({ page: String(page - 1) })} className="p-2 rounded-lg border border-gray-300 bg-white disabled:opacity-40 cursor-pointer"><ChevronLeft className="w-4 h-4" /></button>
          <span className="text-sm text-gray-600 px-3">Page {page} of {data.pages}</span>
          <button disabled={page >= data.pages} onClick={() => set({ page: String(page + 1) })} className="p-2 rounded-lg border border-gray-300 bg-white disabled:opacity-40 cursor-pointer"><ChevronRight className="w-4 h-4" /></button>
        </div>
      )}
    </>
  );
}
