// import { apiRequest } from "./api";

// export const getPatientMedicalHistory = (patientId) => {
//   return apiRequest(`/medical-history/patient/${patientId}`);
// };

import { apiRequest } from "./api";

export const getPatientMedicalHistory = (patientId) => {
  return apiRequest(`/medical-history/patient/${patientId}`);
};

export const createMedicalRecord = (recordData) => {
  return apiRequest("/medical-history", {
    method: "POST",
    body: JSON.stringify(recordData),
  });
};
export const getDoctorPatients = () => {
  return apiRequest("/medical-history/patients");
};

export const getMyMedicalHistory = () => {
  return apiRequest("/medical-history/mine");
};