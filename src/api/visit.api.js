import api from "./axios";

export const recordSiteVisitAPI = () => api.post("/visits/accept");
