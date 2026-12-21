import { useState } from "react";

import { getSalesReport } from "../../services/adminService";
import { formatPrice } from "../../utils/formatters";
import { useFetch } from "../../components/admin/useFetch";
import {
  BarChart,
  StatCard,
} from "../../components/admin/ui";
import { inputClass } from "../../components/admin/helpers";

const isoDate = (date) => date.toISOString().slice(0, 10);

const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return isoDate(d);
};

export default function AdminReports() {
  const [from, setFrom] = useState(daysAgo(29));
  const [to, setTo] = useState(isoDate(new Date()));

  const { data, loading, error } = useFetch(
    () => getSalesReport({ from, to }),
    [from, to],
  );

  const preset = (days) => {
    setFrom(daysAgo(days - 1));
    setTo(isoDate(new Date()));
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-[20px] font-bold text-[#252B42]">Sales report</h2>

        <div className="flex flex-wrap items-center gap-2">
          {[7, 30, 90].map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => preset(days)}
              className="h-[38px] rounded-[5px] border border-[#E6E6E6] px-3 text-[13px] font-bold"
            >
              Last {days}d
            </button>
          ))}
          <input type="date" className={inputClass} value={from} max={to} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
          <input type="date" className={inputClass} value={to} min={from} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
        </div>
      </div>

      {error && <p className="text-red-600">{error}</p>}

      {data && (
        <div className={`flex flex-col gap-6 ${loading ? "opacity-60" : ""}`}>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Revenue" value={formatPrice(data.total_revenue)} tone="good" />
            <StatCard label="Orders" value={data.order_count} />
            <StatCard label="Avg. order value" value={formatPrice(data.average_order_value)} />
            <StatCard label="Items sold" value={data.items_sold} />
          </div>

          <div className="rounded-[8px] border border-[#E6E6E6] bg-white p-4">
            <h3 className="mb-3 text-[16px] font-bold text-[#252B42]">Daily revenue</h3>
            <BarChart data={data.daily.map((d) => ({ label: d.date, value: d.revenue }))} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[8px] border border-[#E6E6E6] bg-white p-4">
              <h3 className="mb-3 text-[16px] font-bold text-[#252B42]">Top products</h3>
              {data.top_products.length === 0 ? (
                <p className="text-[14px] text-[#737373]">No sales in this period.</p>
              ) : (
                <ol className="divide-y divide-[#F0F0F0] text-[14px]">
                  {data.top_products.map((p) => (
                    <li key={p.product_id} className="flex justify-between gap-3 py-2">
                      <span>{p.name}<span className="block text-[12px] text-[#737373]">{p.quantity} sold</span></span>
                      <b>{formatPrice(p.revenue)}</b>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <div className="rounded-[8px] border border-[#E6E6E6] bg-white p-4">
              <h3 className="mb-3 text-[16px] font-bold text-[#252B42]">Sales by category</h3>
              {data.by_category.length === 0 ? (
                <p className="text-[14px] text-[#737373]">No sales in this period.</p>
              ) : (
                <ul className="divide-y divide-[#F0F0F0] text-[14px]">
                  {data.by_category.map((c) => (
                    <li key={c.category_id} className="flex justify-between gap-3 py-2">
                      <span>{c.title}<span className="block text-[12px] text-[#737373]">{c.quantity} items</span></span>
                      <b>{formatPrice(c.revenue)}</b>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <p className="text-[12px] text-[#737373]">
            Cancelled orders are excluded from all figures.
          </p>
        </div>
      )}
    </div>
  );
}
