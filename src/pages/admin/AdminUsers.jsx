import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

import {
  getAdminUsers,
  updateUserRole,
  updateUserStatus,
} from "../../services/adminService";
import { fetchRolesIfNeeded } from "../../store/actions/clientActions";
import { formatPrice } from "../../utils/formatters";
import { useFetch } from "../../components/admin/useFetch";
import {
  Pagination,
} from "../../components/admin/ui";
import { errorMessage, inputClass } from "../../components/admin/helpers";

export default function AdminUsers() {
  const dispatch = useDispatch();
  const me = useSelector((state) => state.client.user);
  const roles = useSelector((state) => state.client.roles);

  useEffect(() => {
    dispatch(fetchRolesIfNeeded()).catch(() => {});
  }, [dispatch]);

  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [roleId, setRoleId] = useState("");
  const [enabled, setEnabled] = useState("");
  const [page, setPage] = useState(0);

  const { data, loading, error, reload } = useFetch(
    () =>
      getAdminUsers({
        q: search || undefined,
        role_id: roleId || undefined,
        enabled: enabled === "" ? undefined : enabled,
        page,
        size: 15,
      }),
    [search, roleId, enabled, page],
  );

  const run = async (action, success) => {
    try {
      await action();
      toast.success(success);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const changeRole = (user, newRoleId) => {
    if (Number(newRoleId) === user.role_id) return;
    if (!window.confirm(`Change role of ${user.email}?`)) return;
    run(() => updateUserRole(user.id, Number(newRoleId)), "Role updated.");
  };

  const toggleStatus = (user) => {
    const action = user.enabled ? "Block" : "Unblock";
    if (!window.confirm(`${action} ${user.email}?`)) return;
    run(
      () => updateUserStatus(user.id, !user.enabled),
      user.enabled ? "User blocked." : "User unblocked.",
    );
  };

  return (
    <div>
      <h2 className="mb-4 text-[20px] font-bold text-[#252B42]">Users</h2>

      <form
        className="mb-4 flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(0);
          setSearch(q);
        }}
      >
        <input
          className={`${inputClass} w-[220px]`}
          placeholder="Search name or e-mail"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          className={inputClass}
          value={roleId}
          onChange={(e) => {
            setPage(0);
            setRoleId(e.target.value);
          }}
        >
          <option value="">All roles</option>
          {roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <select
          className={inputClass}
          value={enabled}
          onChange={(e) => {
            setPage(0);
            setEnabled(e.target.value);
          }}
        >
          <option value="">Any status</option>
          <option value="true">Active</option>
          <option value="false">Blocked</option>
        </select>
        <button className="h-[38px] rounded-[5px] bg-[#23A6F0] px-4 text-[14px] font-bold text-white">
          Search
        </button>
      </form>

      {error && <p className="mb-3 text-red-600">{error}</p>}

      <div className={`overflow-x-auto ${loading ? "opacity-60" : ""}`}>
        <table className="w-full min-w-[700px] text-left text-[14px]">
          <thead className="border-b border-[#E6E6E6] text-[12px] uppercase text-[#737373]">
            <tr>
              <th className="py-2">User</th>
              <th>Role</th>
              <th>Orders</th>
              <th>Spent</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data?.items.map((user) => {
              const isMe = user.email === me.email;
              return (
                <tr key={user.id} className="border-b border-[#F0F0F0]">
                  <td className="py-2">
                    <b>{user.name}</b>
                    <span className="block text-[12px] text-[#737373]">
                      {user.email}
                    </span>
                  </td>
                  <td>
                    <select
                      className={`${inputClass} h-[32px]`}
                      value={user.role_id}
                      disabled={isMe}
                      onChange={(e) => changeRole(user, e.target.value)}
                    >
                      {roles.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>{user.order_count}</td>
                  <td>{formatPrice(user.total_spent)}</td>
                  <td>
                    <span
                      className={`rounded-full px-3 py-1 text-[12px] font-bold ${
                        user.enabled
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {user.enabled ? "Active" : "Blocked"}
                    </span>
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      disabled={isMe}
                      onClick={() => toggleStatus(user)}
                      className="text-[13px] font-bold text-[#23A6F0] disabled:cursor-not-allowed disabled:text-[#BDBDBD]"
                    >
                      {user.enabled ? "Block" : "Unblock"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {data?.items.length === 0 && (
          <p className="py-6 text-center text-[#737373]">No users found.</p>
        )}
      </div>

      <Pagination
        page={page}
        totalPages={data?.totalPages || 0}
        onChange={setPage}
      />
    </div>
  );
}
