import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

import api from "../api/api";
import { BASE_URL } from "../constants/constant";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

   useEffect(() => {
    const loadUser = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        if (token) {
          const userData = jwtDecode(token);
          setUser(userData);
        } else {
          console.log("No token found");
        }
      } catch (err) {
        console.log("Error decoding token:", err);
        setUser(null);
      }
    };
    loadUser();
  }, []);


  const login = async (email, password) => {
    try {
      console.log("Attempting staff login...");
      const res = await api.post(`${BASE_URL}/staff/login`, { email, password });

      await AsyncStorage.setItem("token", res.data.token);
      setUser({
        _id: res.data._id,
        email: res.data.email,
        department: res.data.department,
      });

      console.log("Login successful:", res.data.email);
      return true;
    } catch (err) {
      console.error("Login error:", err.response?.data || err.message);
      return false;
    }
  };


  const register = async (email, password, department, location) => {
    try {
      if(!department){
        console.log("Department is undefined");
        return;
      }
      const res = await api.post(`${BASE_URL}/staff/signup`, { email, password, department:department , location });
      return res.data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};
