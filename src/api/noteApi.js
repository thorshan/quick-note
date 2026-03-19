import { apiClient } from "./apiClient";

export const noteApi = {
  getAllNotes: () => apiClient.get("/notes"),
  create: (data) => apiClient.post("/notes", data),
  updateNote: (id, data) => apiClient.put(`/notes/${id}`, data),
  recoverNote: (noteId) => apiClient.put("/notes/recover", noteId),
  deleteNote: (id) => apiClient.put(`/notes/${id}/deleted`),
  deleteAllNote: (noteIds) => apiClient.delete("notes/delete-all", {data: noteIds})
};
