import { NavLink, Route, Switch } from "react-router-dom";
import {
  BarChart3,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react";

import AdminDashboard from "./AdminDashboard";
import AdminUsers from "./AdminUsers";
import AdminProducts from "./AdminProducts";
import AdminOrders from "./AdminOrders";
import AdminReports from "./AdminReports";

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/reports", label: "Reports", icon: BarChart3 },
];

export default function AdminPage() {
  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 py-8 md:flex-row">
      <aside className="md:w-[200px] md:shrink-0">
        <h1 className="mb-3 text-[20px] font-bold text-[#252B42]">
          Admin Panel
        </h1>

        <nav className="flex gap-2 overflow-x-auto md:flex-col">
          {links.map(({ to, label, icon: Icon, exact }) => (
            <NavLink
              key={to}
              to={to}
              exact={exact}
              className="flex items-center gap-2 whitespace-nowrap rounded-[6px] px-3 py-2 text-[14px] font-bold text-[#737373] hover:bg-[#F4FAFE]"
              activeClassName="!bg-[#23A6F0] !text-white"
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <section className="min-w-0 flex-1">
        <Switch>
          <Route exact path="/admin" component={AdminDashboard} />
          <Route path="/admin/users" component={AdminUsers} />
          <Route path="/admin/products" component={AdminProducts} />
          <Route path="/admin/orders" component={AdminOrders} />
          <Route path="/admin/reports" component={AdminReports} />
        </Switch>
      </section>
    </div>
  );
}
