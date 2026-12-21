import { Redirect, Route } from "react-router-dom";
import { useSelector } from "react-redux";

import { isAdmin } from "../utils/roles";

// Sadece admin rolüne açık route.
// Sayfa yenilendiğinde token doğrulanana kadar (user henüz boşken) bekler.
export default function AdminRoute({ component: Component, ...rest }) {
  const user = useSelector((state) => state.client.user);
  const hasToken = Boolean(localStorage.getItem("token"));

  return (
    <Route
      {...rest}
      render={(props) => {
        if (user?.email) {
          return isAdmin(user) ? <Component {...props} /> : <Redirect to="/" />;
        }

        if (hasToken) {
          return (
            <p className="py-20 text-center text-[#737373]">Loading...</p>
          );
        }

        return <Redirect to="/login" />;
      }}
    />
  );
}
