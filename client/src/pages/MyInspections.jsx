import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { useApi } from "../lib/api";
import { formatDate, locationLine } from "../lib/format";
import RequireAuth, { Spinner } from "../components/RequireAuth";
import StatusBadge from "../components/StatusBadge";
import { Calendar } from "../components/Icons";

function List() {
  const api = useApi();
  const [items, setItems] = useState(null);
  const load = () => api("/inspections/mine").then((d) => setItems(d.items)).catch(() => setItems([]));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const cancel = async (id) => {
    if (!confirm("Cancel this inspection?")) return;
    try {
      await api(`/inspections/${id}/cancel`, { method: "PATCH" });
      toast.success("Inspection cancelled");
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  if (!items) return <Spinner />;
  return (
    <div className="pt-28 px-4 md:px-16 lg:px-24 xl:px-32">
      <h1 className="font-Rubik text-3xl">My inspections</h1>
      <p className="text-gray-500 mt-1">We'll confirm each request by phone or WhatsApp.</p>
      {items.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-gray-300 rounded-2xl mt-8">
          <p className="text-lg font-medium">No inspections booked</p>
          <Link to="/properties" className="inline-block mt-3 text-emerald-700 font-medium">Find a property to inspect</Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {items.map((i) => (
            <div key={i.id} className="flex flex-col sm:flex-row gap-4 border border-gray-200 rounded-2xl p-4">
              <Link to={`/properties/${i.property.slug}`} className="sm:w-48 h-32 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                {i.property.images?.[0] && <img src={i.property.images[0]} alt="" className="w-full h-full object-cover" />}
              </Link>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <Link to={`/properties/${i.property.slug}`} className="font-medium text-gray-900 hover:text-emerald-700">{i.property.title}</Link>
                  <StatusBadge status={i.status} />
                </div>
                <p className="text-sm text-gray-500 mt-1">{locationLine(i.property)}</p>
                <p className="flex items-center gap-1.5 text-sm text-gray-800 mt-3"><Calendar className="w-4 h-4 text-emerald-700" /> {formatDate(i.date)} · {i.timeSlot}</p>
                {i.note && <p className="text-sm text-gray-500 mt-1">{i.note}</p>}
                {["PENDING", "APPROVED"].includes(i.status) && (
                  <button onClick={() => cancel(i.id)} className="mt-3 text-sm text-rose-600 hover:underline cursor-pointer">Cancel</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MyInspections() {
  return <RequireAuth><List /></RequireAuth>;
}
