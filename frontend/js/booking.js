import { apiRequest } from "./api.js";

export async function createSlot(slotNumber) {
  return apiRequest("/slots/create", {
    method: "POST",
    body: { slotNumber: Number(slotNumber) },
    auth: true
  });
}

export async function getSlots() {
  return apiRequest("/slots", { method: "GET" });
}

export async function getAvailableSlots(startTime, endTime) {
  return apiRequest("/slots/available", {
    method: "POST",
    body: { startTime, endTime }
  });
}

export async function bookSlot({ vehicleNumber, slotNumber, startTime, endTime }) {
  return apiRequest("/bookings/book", {
    method: "POST",
    body: { vehicleNumber, slotNumber: Number(slotNumber), startTime, endTime },
    auth: true
  });
}

export async function getUserBookings() {
  return apiRequest("/bookings", {
    method: "GET",
    auth: true
  });
}

export async function getAllBookings() {
  return apiRequest("/bookings/all", {
    method: "GET",
    auth: true
  });
}

export async function cancelBooking(id) {
  return apiRequest(`/bookings/cancel/${id}`, {
    method: "DELETE",
    auth: true
  });
}

