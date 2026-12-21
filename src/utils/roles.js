// Backend'den gelen roleName değeri ("Admin", "Store", "Customer").
export const isAdmin = (user) =>
  String(user?.roleName || "").toLowerCase() === "admin";
