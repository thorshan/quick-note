import { apiClient } from "./apiClient";

export const draftApi = {
  getAllDrafts: () => apiClient.get("/drafts"),
  create: (NoteId) => apiClient.post("/drafts", NoteId),
  addToNote: (id) => apiClient.put(`/drafts/${id}`),
  discardDraft: (id) => apiClient.delete(`/drafts/${id}`),
  bulkDelete: (draftIds) =>
    apiClient.delete("/drafts/bulk", { data: draftIds }),
};
