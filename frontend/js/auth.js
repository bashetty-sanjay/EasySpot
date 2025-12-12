import { apiRequest } from "./api.js";

export async function registerUser(name, email, password) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: { name, email, password }
  });
}

export async function loginUser(email, password) {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: { email, password }
  });

  if (data.token) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("userEmail", data.user.email);
    localStorage.setItem("userRole", data.user.role);
  }

  return data;
}

export function logoutUser() {
  localStorage.removeItem("token");
  localStorage.removeItem("userEmail");
  localStorage.removeItem("userRole");
}

export function isLoggedIn() {
  return !!localStorage.getItem("token");
}

export function getUserRole() {
  return localStorage.getItem("userRole") || "user";
}

export function requireAuth() {
  if (!isLoggedIn()) {
    window.location.href = "login.html";
  }
}
