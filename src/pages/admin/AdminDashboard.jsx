import { Link } from "react-router-dom";

import { getDashboard } from "../../services/adminService";
import { formatDate, formatPrice } from "../../utils/formatters";
import { useFetch } from "../../components/admin/useFetch";
import {
  BarChart,
  StatCard,
  StatusBadge,
} from "../../components/admin/ui";

export default function AdminDashboard() {
  const { data, loading, error } = useFetch(() => getDashboard(), []);

  if (loading) return <p className="text-[#737373]">Loading...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  const d = data;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Revenue (30 days)"
          value={formatPrice(d.revenue_30d)}
          hint={`${d.orders_30d} orders`}
          tone="good"
        />
        <StatCard label="Total orders" value={d.total_orders} />
        <StatCard
          label="Users"
          value={d.total_users}
          hint={`${d.disabled_users} disabled`}
        />
        <StatCard label="Products" value={d.total_products} />
        <StatCard
          label="Low stock"
          value={d.low_stock}
          hint="1–5 left"
          tone={d.low_stock > 0 ? "warn" : "default"}
        />
        <StatCard
          label="Out of stock"
          value={d.out_of_stock}
          tone={d.out_of_stock > 0 ? "danger" : "default"}
        />
        <StatCard label="Pending orders" value={d.orders_by_status.PENDING} />
        <StatCard label="Shipped" value={d.orders_by_status.SHIPPED} />
      </div>

      <div className="rounded-[8px] border border-[#E6E6E6] bg-white p-4">
        <h2 className="mb-3 text-[16px] font-bold text-[#252B42]">
          Daily revenue (last 30 days)
        </h2>
        <BarChart
          data={d.sales.daily.map((day) => ({
            label: day.date,
            value: day.revenue,
          }))}
        />
      </div>

      <div className="rounded-[8px] border border-[#E6E6E6] bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[16px] font-bold text-[#252B42]">
            Recent orders
          </h2>
          <Link to="/admin/orders" className="text-[13px] font-bold text-[#23A6F0]">
            View all
          </Link>
        </div>

        {d.recent_orders.length === 0 ? (
          <p className="text-[14px] text-[#737373]">No orders yet.</p>
        ) : (
          <ul className="divide-y divide-[#E6E6E6]">
            {d.recent_orders.map((order) => (
              <li
                key={order.id}
                className="flex items-center justify-between gap-3 py-2 text-[14px]"
              >
                <span>
                  #{order.id} · {order.customer.name}
                  <span className="block text-[12px] text-[#737373]">
                    {formatDate(order.order_date)}
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <StatusBadge status={order.status} />
                  <b>{formatPrice(order.price)}</b>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
