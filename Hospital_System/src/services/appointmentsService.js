
import { apiRequest } from "./api";

export const updateAppointmentStatus = (appointmentId, status) => {
  return apiRequest(`/appointments/${appointmentId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
};

export const getMyAppointments = () => {
  return apiRequest("/appointments/mine");
};