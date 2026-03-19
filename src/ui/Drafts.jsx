import { Layers, X, Trash2, CircleAlert } from "lucide-react";
import React, { useEffect, useState } from "react";
import { draftApi } from "../api/draftApi";
import { useNavigate } from "react-router-dom";

const Drafts = () => {
  const navigate = useNavigate();
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  // Modal States
  const [openModal, setOpenModal] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  
  const [form, setForm] = useState({ title: "", content: "" });
  const [activeId, setActiveId] = useState(null);

  const fetchDrafts = async () => {
    setLoading(true);
    try {
      const res = await draftApi.getAllDrafts();
      setDrafts(Array.isArray(res.data.drafts) ? res.data.drafts : []);
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDrafts(); }, [navigate]);

  const handleToggleCheck = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === drafts.length && drafts.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(drafts.map((d) => d._id));
    }
  };

  const handleOpen = (id) => {
    const draft = drafts.find((d) => d._id === id);
    if (draft) {
      setForm({ title: draft.note?.title || "", content: draft.note?.content || "" });
      setActiveId(draft.note?._id);
      setOpenModal(true);
    }
  };

  const confirmDiscard = async () => {
    try {
      setLoading(true);
      await draftApi.bulkDelete({ draftIds: selectedIds });
      
      setOpenConfirm(false);
      setSelectedIds([]);
      fetchDrafts();
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isAllChecked = drafts.length > 0 && selectedIds.length === drafts.length;

  if (loading) return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-neutral-950/40 backdrop-blur-sm">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-100/10 border-t-emerald-200" />
    </div>
  );

  return (
    <div className="text-slate-50 w-full h-screen p-5">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="text-slate-400 text-2xl">All Drafts</div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <input
              id="check-all"
              type="checkbox"
              checked={isAllChecked}
              onChange={handleSelectAll}
              className="appearance-none w-5 h-5 bg-transparent border border-emerald-100/30 rounded checked:bg-emerald-500 checked:border-transparent cursor-pointer relative after:content-[''] after:absolute after:hidden checked:after:block after:left-[6px] after:top-[2px] after:w-[6px] after:h-[10px] after:border-r-2 after:border-b-2 after:border-slate-900 after:rotate-45 transition-all"
            />
            <label htmlFor="check-all" className="text-sm text-slate-400 cursor-pointer">
              {isAllChecked ? "Deselect all" : "Select all"}
            </label>
          </div>
          
          {selectedIds.length > 0 && (
            <button 
              onClick={() => setOpenConfirm(true)} 
              className="flex items-center gap-1 bg-red-500/10 text-red-500 border border-red-500/20 px-3 py-1 rounded hover:bg-red-500 hover:text-white transition-all text-sm animate-in fade-in zoom-in duration-200"
            >
              <Trash2 size={16} /> Discard ({selectedIds.length})
            </button>
          )}
        </div>
      </div>
      
      <div className="mt-5 w-full border-[0.5px] border-emerald-100/30" />

      {/* Main Grid */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {drafts.map((draft) => (
          <div key={draft._id} className="p-4 flex flex-col justify-between rounded-lg bg-neutral-900 border border-emerald-100/10 hover:border-emerald-100/30 transition-all group">
            <div className="flex justify-between items-start gap-3">
              <h3 className="text-emerald-100 font-semibold mb-2 line-clamp-1">{draft.note?.title}</h3>
              <input
                type="checkbox"
                checked={selectedIds.includes(draft._id)}
                onChange={() => handleToggleCheck(draft._id)}
                className="appearance-none w-5 h-5 flex-shrink-0 bg-transparent border border-emerald-100/30 rounded checked:bg-emerald-500 checked:border-transparent cursor-pointer relative after:content-[''] after:absolute after:hidden checked:after:block after:left-[6px] after:top-[2px] after:w-[6px] after:h-[10px] after:border-r-2 after:border-b-2 after:border-slate-900 after:rotate-45 transition-all"
              />
            </div>
            <p className="text-slate-400 text-sm line-clamp-3">{draft.note?.content}</p>
            <div className="mt-4 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={() => handleOpen(draft._id)} 
                className="text-xs text-emerald-200/50 hover:text-emerald-200 font-medium px-2 py-1 rounded"
              >
                View & Publish
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* View/Edit Modal */}
      {openModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-neutral-950/40 backdrop-blur-sm p-4">
          <div className="bg-neutral-800 w-full max-w-2xl rounded-lg border border-emerald-100/30 p-6 shadow-2xl">
             <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl text-emerald-100 font-semibold">Publish Draft</h2>
              <X onClick={() => setOpenModal(false)} className="cursor-pointer hover:text-emerald-300 transition-colors" />
            </div>
            <form onSubmit={async (e) => {
                e.preventDefault();
                await draftApi.addToNote(activeId);
                navigate("/notes");
            }}>
              <input
                type="text"
                value={form.title}
                className="w-full bg-transparent text-lg outline-none mb-4 text-emerald-50"
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <textarea
                rows={10}
                value={form.content}
                className="w-full bg-neutral-900/50 border border-emerald-100/10 rounded p-4 outline-none focus:border-emerald-400/30 mb-6 text-slate-300"
                onChange={(e) => setForm({ ...form, content: e.target.value })}
              />
              <div className="flex justify-end">
                <button type="submit" className="bg-emerald-200 text-neutral-800 px-6 py-2 rounded font-semibold hover:bg-emerald-300 transition-colors">
                  Publish to Notes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {openConfirm && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-neutral-950/60 backdrop-blur-[2px]">
          <div className="bg-neutral-800 p-8 rounded-xl border border-emerald-100/10 text-center max-w-sm w-full mx-4 shadow-2xl animate-in fade-in zoom-in duration-200">
            <CircleAlert size={48} className="text-red-500 mx-auto mb-4" />
            <h3 className="text-lg text-emerald-50 mb-2">Discard Drafts?</h3>
            <p className="text-slate-400 text-sm mb-6">
              Are you sure you want to discard {selectedIds.length} draft(s)? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-center">
              <button 
                onClick={() => setOpenConfirm(false)} 
                className="px-5 py-2 bg-neutral-700 text-slate-300 rounded-md hover:bg-neutral-600 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDiscard} 
                className="px-5 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors shadow-lg shadow-red-900/20"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}

      {drafts.length === 0 && (
        <div className="flex flex-col items-center justify-center h-[60vh] text-emerald-100/30">
          <Layers size={48} className="mb-4 opacity-50" />
          <p className="text-xl font-medium">No drafts found.</p>
        </div>
      )}
    </div>
  );
};

export default Drafts;