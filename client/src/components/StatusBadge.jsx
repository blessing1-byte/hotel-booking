const COLORS = {
  PENDING: "bg-amber-50 text-amber-800",
  APPROVED: "bg-emerald-50 text-emerald-800",
  DECLINED: "bg-rose-50 text-rose-700",
  COMPLETED: "bg-gray-100 text-gray-700",
  NEW: "bg-sky-50 text-sky-800",
  READ: "bg-gray-100 text-gray-700",
  REPLIED: "bg-emerald-50 text-emerald-800",
  DRAFT: "bg-gray-100 text-gray-700",
  PUBLISHED: "bg-emerald-50 text-emerald-800",
  SOLD: "bg-rose-50 text-rose-700",
  LET: "bg-violet-50 text-violet-800",
  ADMIN: "bg-emerald-50 text-emerald-800",
  USER: "bg-gray-100 text-gray-700",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${COLORS[status] || "bg-gray-100"}`}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}
