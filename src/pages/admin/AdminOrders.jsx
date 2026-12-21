import { useState } from "react";
import { toast } from "react-toastify";

import { getAdminOrders, updateOrderStatus } from "../../services/adminService";
import { formatDate, formatPrice } from "../../utils/formatters";
import { useFetch } from "../../components/admin/useFetch";
import {
  Pagination,
  StatusBadge,
} from "../../components/admin/ui";
import { errorMessage, inputClass } from "../../components/admin/helpers";

const STATUSES = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

export default function AdminOrders() {
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(0);
  const [openId, setOpenId] = useState(null);

  const { data, loading, error, reload } = useFetch(
    () =>
      getAdminOrders({
        status: status || undefined,
        q: search || undefined,
        from: from || undefined,
        to: to || undefined,
        page,
        size: 15,
      }),
    [status, search, from, to, page],
  );

  const changeStatus = async (order, next) => {
    const message =
      next === "CANCELLED"
        ? `Cancel order #${order.id}? Stock will be restored.`
        : `Mark order #${order.id} as ${next}?`;
    if (!window.confirm(message)) return;

    try {
      await updateOrderStatus(order.id, next);
      toast.success("Order updated.");
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div>
      <h2 className="mb-4 text-[20px] font-bold text-[#252B42]">Orders</h2>

      <form
        className="mb-4 flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(0);
          setSearch(q);
        }}
      >
        <input className={`${inputClass} w-[200px]`} placeholder="Customer name / e-mail" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={inputClass} value={status} onChange={(e) => { setPage(0); setStatus(e.target.value); }}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <input type="date" className={inputClass} value={from} onChange={(e) => { setPage(0); setFrom(e.target.value); }} aria-label="From date" />
        <input type="date" className={inputClass} value={to} onChange={(e) => { setPage(0); setTo(e.target.value); }} aria-label="To date" />
        <button className="h-[38px] rounded-[5px] bg-[#23A6F0] px-4 text-[14px] font-bold text-white">
          Search
        </button>
      </form>

      {error && <p className="mb-3 text-red-600">{error}</p>}

      <div className={`flex flex-col gap-3 ${loading ? "opacity-60" : ""}`}>
        {data?.items.map((order) => (
          <div key={order.id} className="rounded-[8px] border border-[#E6E6E6] bg-white">
            <button
              type="button"
              onClick={() => setOpenId(openId === order.id ? null : order.id)}
              className="flex w-full flex-wrap items-center justify-between gap-2 px-4 py-3 text-left text-[14px]"
            >
              <span>
                <b>#{order.id}</b> · {order.customer.name}
                <span className="block text-[12px] text-[#737373]">
                  {formatDate(order.order_date)} · {order.customer.email}
                </span>
              </span>
              <span className="flex items-center gap-3">
                <StatusBadge status={order.status} />
                <b>{formatPrice(order.price)}</b>
              </span>
            </button>

            {openId === order.id && (
              <div className="border-t border-[#E6E6E6] px-4 py-3 text-[13px]">
                <ul className="mb-3 divide-y divide-[#F0F0F0]">
                  {order.items.map((item) => (
                    <li key={item.product_id} className="flex justify-between py-1">
                      <span>{item.name} × {item.count}</span>
                      <span>{formatPrice(item.total)}</span>
                    </li>
                  ))}
                </ul>

                <p className="text-[#737373]">
                  Ship to: {order.address.name} {order.address.surname},{" "}
                  {order.address.neighborhood}, {order.address.district}/
                  {order.address.city} · {order.address.phone}
                  <br />
                  {order.address.address}
                </p>
                <p className="mt-1 text-[#737373]">Card: **** {order.card_last_four}</p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {order.allowed_next.length === 0 ? (
                    <span className="text-[#737373]">No further actions.</span>
                  ) : (
                    order.allowed_next.map((next) => (
                      <button
                        key={next}
                        type="button"
                        onClick={() => changeStatus(order, next)}
                        className={`rounded-[5px] px-3 py-1 font-bold ${
                          next === "CANCELLED"
                            ? "border border-red-300 text-red-600"
                            : "bg-[#23A6F0] text-white"
                        }`}
                      >
                        {next === "CANCELLED" ? "Cancel order" : `Mark ${next}`}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        ))}

        {data?.items.length === 0 && (
          <p className="py-6 text-center text-[#737373]">No orders found.</p>
        )}
      </div>

      <Pagination page={page} totalPages={data?.totalPages || 0} onChange={setPage} />
    </div>
  );
}
