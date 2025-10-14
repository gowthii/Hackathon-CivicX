import axios from "axios";
import { BASE_URL } from "../utils/constants";

export const loginUser = async (email, password) => {
  try {
    console.log("login User in AuthAPI");
    const res = await axios.post(`${BASE_URL}/auth/login`, { email, password });
    return res.data.token;
  } catch (err) {
    console.error("Login failed:", err.message);
    return null;
  }
};

