import axios from "axios";
import { BASE_URL } from "../utils/constants";

export const createIssue = async (formData, token) => {
  
  return axios.post(`${BASE_URL}/issues`, formData, {
    headers: {
       Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data"
    },
  });
};

export const fetchMyIssues = async (token) => {
  const res = await axios.get(`${BASE_URL}/issues/my`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};
