import { api } from "./api";

export const signup = (data) => {
  return api.post("/signup", data);
};

export const login = (data) => {
  return api.post("/login", data);
};

export const googleLogin = (idToken) => {
  return api.post("/auth/google", { id_token: idToken });
};

export const verify = () => {
  return api.get("/verify");
};