import { API_BASE } from "@/utils/config";

export const fetchCustomersData = async () => {
  const response = await fetch(`${API_BASE}/customers/customerprofilelist/`);
  if (!response.ok) {
    throw new Error('Failed to fetch customers data');
  }
  return response.json();
};

export const fetchBookingsData = async (email = null) => {
  const url = email ? `${API_BASE}/bookings/allbookingslist/?email=${encodeURIComponent(email)}` : `${API_BASE}/bookings/allbookingslist/`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch bookings data');
  }
  return response.json();
};

export const fetchGraphsData = async () => {
  const response = await fetch(`${API_BASE}/graphs`);
  if (!response.ok) {
    throw new Error('Failed to fetch graphs data');
  }
  return response.json();
};

export const fetchAgentProfile = async () => {
  const response = await fetch(`${API_BASE}/agents/agentsprofilelist/`);
  if (!response.ok) {
    throw new Error('Failed to fetch agent profile');
  }
  return response.json();
};

export const fetchAgentBookings = async (email) => {
  const response = await fetch(`${API_BASE}/agents/${encodeURIComponent(email)}/bookings/`);
  if (!response.ok) {
    throw new Error('Failed to fetch agent bookings');
  }
  return response.json();
};