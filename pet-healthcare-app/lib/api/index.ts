/**
 * API Client - Central export point
 */

export { appointmentsAPI } from "./appointments";
export { authAPI } from "./auth";
export {
    default as apiClient,
    clearTokens,
    getToken,
    setTokens
} from "./client";
export { clinicsAPI } from "./clinics";
export { medicalRecordsAPI } from "./medical-records";
export { notificationsAPI } from "./notifications";
export { petsAPI } from "./pets";

// Re-export types
export type * from "../types";
