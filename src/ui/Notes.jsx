import React, { useEffect, useState } from "react";
import { noteApi } from "../api/noteApi";
import { draftApi } from "../api/draftApi";
import {
  CircleAlert,
  DiamondPlus,
  Edit2,
  Layers,
  Trash2,
  X,
} from "lucide-react";

const Notes = () => {
  // --- State Management ---
  const [notes, setNotes] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // UI States
  const [openModal, setOpenModal] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [openSnack, setOpenSnack] = useState(false);

  // Form & ID States
  const [data, setData] = useState({ title: "", content: "" });
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  // --- Logic: Fetching Data ---
  const fetchNotes = async () => {
    try {
      setLoading(true);
      const res = await noteApi.getAllNotes();
      const rawData = Array.isArray(res.data.notes) ? res.data.notes : [];
      const activeNotes = rawData.filter((d) => d.isActive === true);
      setNotes(activeNotes);
      setFiltered(activeNotes);
    } catch (err) {
      setError("Failed to fetch notes");
      setOpenSnack(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  // --- Logic: Search (Refined) ---
  useEffect(() => {
    const results = notes.filter(
      (n) =>
        n.title.toLowerCase().includes(search.toLowerCase()) ||
        n.content.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(results);
  }, [search, notes]);

  // --- Logic: Modal Management ---
  const handleCloseModal = () => {
    setOpenModal(false);
    setEditId(null);
    setData({ title: "", content: "" });
  };

  const handleOpenAdd = () => {
    setEditId(null);
    setData({ title: "", content: "" });
    setOpenModal(true);
  };

  const handleViewDetails = (note) => {
    setData({ title: note.title, content: note.content });
    setEditId(note._id);
    setDeleteId(note._id);
    setOpenDialog(true);
  };

  // --- Logic: CRUD Actions ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await noteApi.updateNote(editId, data);
        setMessage("Note updated.");
      } else {
        await noteApi.create({ ...data, isActive: true });
        setMessage("Note created.");
      }
      setOpenSnack(true);
      fetchNotes();
      handleCloseModal();
    } catch (err) {
      setError("Operation failed.");
      setOpenSnack(true);
    }
  };

  const handleXClose = async () => {
    // Logic: If creating a new note and it has content, save as draft
    if (!editId && (data.title.trim() || data.content.trim())) {
      try {
        const res = await noteApi.create({ ...data, isActive: false });
        await draftApi.create({ noteId: res.data.note._id });
        setMessage("Added to drafts!");
        setOpenSnack(true);
      } catch (err) {
        console.error("Draft failed", err);
      }
    }
    handleCloseModal();
  };

  const confirmDelete = async () => {
    try {
      await noteApi.deleteNote(deleteId);
      setOpenConfirm(false);
      setOpenDialog(false);
      fetchNotes();
      setMessage("Note moved to bin.");
      setOpenSnack(true);
    } catch (err) {
      setError("Delete failed.");
      setOpenSnack(true);
    }
  };

  const handleEditFromDialog = () => {
    setOpenDialog(false);
    setOpenModal(true);
  };

  // Snackbar Timer
  useEffect(() => {
    if (openSnack) {
      const timer = setTimeout(() => {
        setOpenSnack(false);
        setMessage("");
        setError("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [openSnack]);

  if (loading) return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-neutral-950/40 backdrop-blur-sm">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-100/10 border-t-emerald-200" />
    </div>
  );

  return (
    <div className="text-slate-50 w-full h-screen p-5">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="text-slate-400 text-2xl">All Notes</div>
        <div className="flex items-center gap-3">
          <input
            type="search"
            value={search}
            className="bg-neutral-900/50 border-[0.5px] border-emerald-100/20 rounded-md px-4 py-1.5 text-sm text-emerald-50 outline-none focus:border-emerald-400/50 w-64"
            placeholder="Search ..."
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            onClick={handleOpenAdd}
            className="bg-emerald-200 flex items-center px-3 py-1 rounded-md font-medium text-slate-900 hover:bg-emerald-300 transition-all"
          >
            <DiamondPlus size={18} className="mr-1.5" /> Add
          </button>
        </div>
      </div>
      <div className="mt-5 w-full border-[0.5px] border-emerald-100/30" />

      {/* Snackbar */}
      {openSnack && (
        <div className="fixed top-5 right-7 z-[110] animate-in fade-in slide-in-from-top-4">
          <div className={`${error ? 'bg-red-950' : 'bg-emerald-950'} min-w-[200px] flex justify-between items-center p-3 rounded border border-white/10 shadow-2xl`}>
            <div className="text-sm font-medium">{message || error}</div>
            <X size={18} className="ml-4 cursor-pointer opacity-70 hover:opacity-100" onClick={() => setOpenSnack(false)} />
          </div>
        </div>
      )}

      {/* Grid */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((note) => (
          <div key={note._id} className="flex flex-col justify-between p-4 rounded-lg bg-neutral-900 border border-emerald-100/10 hover:border-emerald-100/30 transition-all group">
            <div>
              <h3 className="text-emerald-200 font-semibold mb-2 line-clamp-1">{note.title}</h3>
              <p className="text-slate-400 text-sm line-clamp-3">{note.content}</p>
            </div>
            <div className="mt-4 flex justify-between items-center">
              <span className="text-[10px] text-emerald-200/20">{new Date(note.createdAt).toLocaleDateString()}</span>
              <button onClick={() => handleViewDetails(note)} className="text-xs text-emerald-200/50 hover:text-emerald-200 transition-colors">
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center h-[60vh] opacity-30">
          <Layers size={48} className="mb-2" />
          <p>No notes found.</p>
        </div>
      )}

      {/* Note Modal (Add/Edit) */}
      {openModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-neutral-800 w-full max-w-2xl rounded-lg border border-emerald-100/20 p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl text-emerald-100">{editId ? "Edit Note" : "New Note"}</h2>
              <X onClick={handleXClose} className="cursor-pointer hover:rotate-90 transition-transform" />
            </div>
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                value={data.title}
                placeholder="Title..."
                className="w-full bg-transparent text-lg outline-none mb-4"
                onChange={(e) => setData({ ...data, title: e.target.value })}
              />
              <textarea
                rows={10}
                value={data.content}
                placeholder="Write something..."
                className="w-full bg-neutral-900/50 border border-emerald-100/10 rounded p-4 outline-none focus:border-emerald-400/30 mb-6"
                required
                onChange={(e) => setData({ ...data, content: e.target.value })}
              />
              <div className="flex justify-end">
                <button className="bg-emerald-200 text-neutral-900 px-6 py-2 rounded-md font-semibold hover:bg-emerald-300 transition-colors">
                  {editId ? "Update Note" : "Create Note"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Dialog */}
      {openDialog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-neutral-800 w-full max-w-2xl rounded-lg border border-emerald-100/20 p-6">
            <div className="flex justify-between items-start gap-4 mb-4">
              <h2 className="text-2xl text-emerald-200 font-bold break-words">{data.title || "Untitled"}</h2>
              <X onClick={() => setOpenDialog(false)} className="cursor-pointer flex-shrink-0" />
            </div>
            <div className="max-h-[60vh] overflow-y-auto text-slate-300 whitespace-pre-wrap mb-8">
              {data.content}
            </div>
            <div className="flex justify-end gap-2 border-t border-emerald-100/10 pt-4">
              <button onClick={() => setOpenConfirm(true)} className="p-2 hover:bg-red-500/10 rounded-full transition-colors">
                <Trash2 size={20} className="text-red-500" />
              </button>
              <button onClick={handleEditFromDialog} className="p-2 hover:bg-emerald-500/10 rounded-full transition-colors">
                <Edit2 size={20} className="text-emerald-400" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {openConfirm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80">
          <div className="bg-neutral-800 p-8 rounded-xl border border-red-500/20 text-center max-w-sm">
            <CircleAlert size={48} className="text-red-500 mx-auto mb-4" />
            <h3 className="text-lg mb-6">Move note to bin?</h3>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setOpenConfirm(false)} className="px-5 py-2 bg-neutral-700 rounded-md">Cancel</button>
              <button onClick={confirmDelete} className="px-5 py-2 bg-red-600 rounded-md hover:bg-red-700">Move to Bin</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notes;