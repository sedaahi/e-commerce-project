import { ChevronLeft, ChevronRight } from "lucide-react";

import { formatPrice } from "../../utils/formatters";

export function StatCard({ label, value, hint, tone = "default" }) {
  const tones = {
    default: "text-[#252B42]",
    warn: "text-amber-600",
    danger: "text-red-600",
    good: "text-green-600",
  };

  return (
    <div className="rounded-[8px] border border-[#E6E6E6] bg-white p-4">
      <p className="text-[12px] font-bold uppercase text-[#737373]">{label}</p>
      <p className={`mt-1 text-[26px] font-bold ${tones[tone]}`}>{value}</p>
      {hint && <p className="mt-1 text-[12px] text-[#737373]">{hint}</p>}
    </div>
  );
}

const STATUS_STYLES = {
  PENDING: "bg-amber-50 text-amber-700",
  PROCESSING: "bg-blue-50 text-blue-700",
  SHIPPED: "bg-indigo-50 text-indigo-700",
  DELIVERED: "bg-green-50 text-green-700",
  CANCELLED: "bg-red-50 text-red-700",
};

export function StatusBadge({ status }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-[12px] font-bold ${
        STATUS_STYLES[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-4 flex items-center justify-end gap-3 text-[13px]">
      <button
        type="button"
        disabled={page <= 0}
        onClick={() => onChange(page - 1)}
        className="rounded border border-[#E6E6E6] p-1 disabled:opacity-40"
        aria-label="Previous page"
      >
        <ChevronLeft size={18} />
      </button>
      <span>
        Page {page + 1} / {totalPages}
      </span>
      <button
        type="button"
        disabled={page >= totalPages - 1}
        onClick={() => onChange(page + 1)}
        className="rounded border border-[#E6E6E6] p-1 disabled:opacity-40"
        aria-label="Next page"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}

// Bağımlılıksız basit çubuk grafik. data: [{ label, value }]
export function BarChart({ data, format = formatPrice }) {
  const max = Math.max(...data.map((d) => Number(d.value)), 1);

  return (
    <div>
      <div className="flex h-[160px] items-end gap-[3px]">
        {data.map((d) => (
          <div
            key={d.label}
            title={`${d.label}: ${format(d.value)}`}
            className="min-w-[4px] flex-1 rounded-t bg-[#23A6F0] hover:bg-[#1b8ed1]"
            style={{
              height: `${Math.max((Number(d.value) / max) * 100, d.value > 0 ? 3 : 0.5)}%`,
            }}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-[#737373]">
        <span>{data[0]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
}
