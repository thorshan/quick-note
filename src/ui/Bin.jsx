import { useState, useEffect } from "react";
import { noteApi } from "../api/noteApi";
import { Bubbles, Trash2, CircleAlert, RotateCcw, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Bin = () => {
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  // Modal States
  const [openConfirm, setOpenConfirm] = useState(false);
  const [openRecoverConfirm, setOpenRecoverConfirm] = useState(false);
  const [activeId, setActiveId] = useState(null); 

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const res = await noteApi.getAllNotes();
      const resData = Array.isArray(res.data.notes) ? res.data.notes : [];
      const filterDeleted = resData.filter((data) => data.isDeleted === true);
      setNotes(filterDeleted);
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleToggleCheck = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === notes.length && notes.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(notes.map((note) => note._id));
    }
  };

  const confirmRecover = async () => {
    try {
      setLoading(true);
      await noteApi.recoverNote({ noteId: activeId });
      setOpenRecoverConfirm(false);
      navigate("/notes");
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePermanentDelete = async () => {
    try {
      setLoading(true);
      await noteApi.deleteAllNote({ noteIds: selectedIds });
      setSelectedIds([]);
      setOpenConfirm(false);
      fetchNotes();
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isAllChecked = notes.length > 0 && selectedIds.length === notes.length;

  if (loading)
    return (
      <div className="fixed inset-0 z-[110] flex items-center justify-center bg-neutral-950/40 backdrop-blur-sm text-emerald-100">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-100/10 border-t-emerald-200" />
          <span className="text-xl font-medium tracking-widest animate-pulse">Loading...</span>
        </div>
      </div>
    );

  return (
    <div className="text-slate-50 w-full h-screen p-5">
      <div className="flex justify-between items-center">
        <div className="text-slate-400 text-2xl">Trash Bin</div>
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
              {isAllChecked ? "Deselect All" : "Select All"}
            </label>
          </div>
          {selectedIds.length > 0 && (
            <button 
              onClick={() => setOpenConfirm(true)} 
              className="flex items-center gap-1 bg-red-500/10 text-red-500 border border-red-500/20 px-3 py-1 rounded hover:bg-red-500 hover:text-white transition-all text-sm animate-in fade-in zoom-in duration-200"
            >
              <Trash2 size={16} /> Delete ({selectedIds.length})
            </button>
          )}
        </div>
      </div>
      <div className="mt-5 w-full border-[0.5px] border-amber-100/30" />

      {notes.length === 0 && (
        <div className="flex flex-col items-center justify-center w-full h-[60vh] text-emerald-100/30">
          <Bubbles size={48} className="mb-4 opacity-50" />
          <p className="text-xl font-medium">Your bin is empty.</p>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {notes.map((note) => (
          <div
            key={note._id}
            className="w-full flex flex-col justify-between p-4 rounded-lg bg-neutral-900 border-[0.5px] border-emerald-100/10 hover:border-emerald-100/30 transition-all group"
          >
            <div className="flex justify-between items-start w-full gap-5">
              <h3 className="text-emerald-200 font-semibold mb-2 line-clamp-1">{note.title}</h3>
              <input
                type="checkbox"
                checked={selectedIds.includes(note._id)}
                onChange={() => handleToggleCheck(note._id)}
                className="appearance-none w-5 h-5 flex-shrink-0 bg-transparent border border-emerald-100/30 rounded checked:bg-emerald-500 checked:border-transparent cursor-pointer relative after:content-[''] after:absolute after:hidden checked:after:block after:left-[6px] after:top-[2px] after:w-[6px] after:h-[10px] after:border-r-2 after:border-b-2 after:border-slate-900 after:rotate-45 transition-all"
              />
            </div>
            <p className="text-slate-400 text-sm line-clamp-3">{note.content}</p>
            <div className="mt-4 w-full flex justify-between opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="text-xs text-emerald-200/20">
                {new Date(note.createdAt).toLocaleDateString()}
              </div>
              <button
                onClick={() => { setActiveId(note._id); setOpenRecoverConfirm(true); }}
                className="text-xs text-emerald-200/50 hover:text-emerald-200 flex items-center gap-1"
              >
                <RotateCcw size={12} /> Recover
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* --- Confirmation Modals --- */}

      {/* Permanent Delete Modal */}
      {openConfirm && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-neutral-950/60 backdrop-blur-[2px]">
          <div className="bg-neutral-800 p-8 rounded-xl border border-emerald-100/10 text-center max-w-sm w-full mx-4 shadow-2xl animate-in fade-in zoom-in duration-200">
            <CircleAlert size={48} className="text-red-500 mx-auto mb-4" />
            <h3 className="text-lg text-emerald-50 mb-2">Delete Permanently?</h3>
            <p className="text-slate-400 text-sm mb-6">
              You are about to permanently delete {selectedIds.length} note(s). This cannot be undone.
            </p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setOpenConfirm(false)} className="px-5 py-2 bg-neutral-700 text-slate-300 rounded-md hover:bg-neutral-600 transition-colors">Cancel</button>
              <button onClick={handlePermanentDelete} className="px-5 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors shadow-lg">Delete Forever</button>
            </div>
          </div>
        </div>
      )}

      {/* Recover Modal */}
      {openRecoverConfirm && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-neutral-950/60 backdrop-blur-[2px]">
          <div className="bg-neutral-800 p-8 rounded-xl border border-emerald-100/10 text-center max-w-sm w-full mx-4 shadow-2xl animate-in fade-in zoom-in duration-200">
            <RotateCcw size={48} className="text-emerald-400 mx-auto mb-4" />
            <h3 className="text-lg text-emerald-50 mb-2">Restore Note?</h3>
            <p className="text-slate-400 text-sm mb-6">This note will be moved back to your "All Notes" section.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setOpenRecoverConfirm(false)} className="px-5 py-2 bg-neutral-700 text-slate-300 rounded-md hover:bg-neutral-600 transition-colors">Cancel</button>
              <button onClick={confirmRecover} className="px-5 py-2 bg-emerald-500 text-slate-900 font-semibold rounded-md hover:bg-emerald-400 transition-colors shadow-lg">Restore</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bin;