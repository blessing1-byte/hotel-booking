import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../../lib/api";
import { formatDate, timeAgo } from "../../lib/format";
import { PageHeader } from "./AdminLayout";
import { Spinner } from "../../components/RequireAuth";
import StatusBadge from "../../components/StatusBadge";
import { Building2, Eye, Inbox, CalendarCheck, Users, PlusSquare, Pencil } from "../../components/Icons";

export default function Dashboard() {
  const api = useApi();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api("/admin/stats").then(setData).catch((e) => setError(e.message)); }, [api]);

  if (error) return <p className="text-rose-600">{error}</p>;
  if (!data) return <Spinner className="pt-20" />;
  const s = data.stats;
  const cards = [
    { label: "Total listings", value: s.total, icon: Building2, to: "/admin/listings" },
    { label: "Published", value: s.published, icon: Eye, to: "/admin/listings?status=PUBLISHED" },
    { label: "Drafts", value: s.drafts, icon: Pencil, to: "/admin/listings?status=DRAFT" },
    { label: "New enquiries", value: s.newEnquiries, icon: Inbox, to: "/admin/enquiries", hot: s.newEnquiries > 0 },
    { label: "Pending inspections", value: s.pendingInspections, icon: CalendarCheck, to: "/admin/inspections", hot: s.pendingInspections > 0 },
    { label: "Registered users", value: s.users, icon: Users, to: "/admin/users" },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your listings and activity"
        action={<Link to="/admin/listings/new" className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2.5 rounded-lg text-sm font-medium"><PlusSquare className="w-4 h-4" /> Add listing</Link>}
      />
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className={`bg-white rounded-xl border p-4 hover:shadow-md transition ${c.hot ? "border-amber-300" : "border-gray-200"}`}>
            <c.icon className="w-5 h-5 text-emerald-700" />
            <p className="text-2xl font-semibold mt-3">{c.value}</p>
            <p className="text-xs text-gray-500">{c.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mt-8">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex justify-between mb-4"><h2 className="font-semibold">Recent enquiries</h2><Link to="/admin/enquiries" className="text-sm text-emerald-700">View all</Link></div>
          {data.recentEnquiries.length === 0 ? <p className="text-sm text-gray-500">No enquiries yet.</p> : (
            <ul className="divide-y divide-gray-100">
              {data.recentEnquiries.map((e) => (
                <li key={e.id} className="py-3 text-sm">
                  <div className="flex justify-between gap-2"><span className="font-medium">{e.name}</span><StatusBadge status={e.status} /></div>
                  <p className="text-gray-500 line-clamp-1">{e.message}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{e.property.title} · {timeAgo(e.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex justify-between mb-4"><h2 className="font-semibold">Upcoming inspections</h2><Link to="/admin/inspections" className="text-sm text-emerald-700">View all</Link></div>
          {data.upcoming.length === 0 ? <p className="text-sm text-gray-500">No upcoming inspections.</p> : (
            <ul className="divide-y divide-gray-100">
              {data.upcoming.map((i) => (
                <li key={i.id} className="py-3 text-sm">
                  <div className="flex justify-between gap-2"><span className="font-medium">{formatDate(i.date)} · {i.timeSlot}</span><StatusBadge status={i.status} /></div>
                  <p className="text-gray-500">{i.user.name} — {i.property.title}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
