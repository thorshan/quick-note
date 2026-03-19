import {
  Bubbles,
  DiamondPlus,
  FileEdit,
  Layers,
  Scroll,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { noteApi } from "../api/noteApi";
import { draftApi } from "../api/draftApi";

const SideBar = ({ noteCount, draftCount, deleteCount }) => {
  const menuItems = [
    {
      name: "All Notes",
      icon: <Layers size={20} className="text-emerald-200" />,
      count: noteCount,
      path: "/notes",
    },
    {
      name: "Drafts",
      icon: <FileEdit size={20} className="text-emerald-200" />,
      count: draftCount,
      path: "/drafts",
    },
    {
      name: "Bin",
      icon: <Trash2 size={20} className="text-emerald-200" />,
      count: deleteCount,
      path: "/bin",
    },
  ];
  const navigate = useNavigate();

  return (
    <aside className="fixed top-20 left-0 h-[calc(100vh-80px)] w-52 border-r-[0.5px] border-neutral-800 bg-neutral-900 p-3 z-10">
      <nav className="space-y-1">
        {menuItems.map((item, index) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={index}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-slate-400 transition-colors hover:bg-neutral-800 hover:dark:bg-emerald-200/30 ${isActive ? "dark:bg-emerald-200/30" : ""}`}
              onClick={() => navigate(item.path)}
            >
              <div className="flex items-center gap-3">
                {item.icon}
                <span className="font-medium">{item.name}</span>
              </div>
              {item.count > 0 && (
                <span className="text-xs font-semibold text-emerald-200">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

const Home = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const pathName = location.pathname;

  const [noteCount, setNoteCount] = useState(0);
  const [draftCount, setDraftCount] = useState(0);
  const [deleteCount, setDeletedCount] = useState(0);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const [noteCount, draftCount] = await Promise.all([
          noteApi.getAllNotes(),
          draftApi.getAllDrafts(),
        ]);
        setNoteCount(
          noteCount?.data?.notes.filter((n) => n.isActive === true).length,
        );
        setDraftCount(draftCount?.data?.count);
        setDeletedCount(
          noteCount?.data.notes.filter((d) => d.isDeleted === true).length,
        );
      } catch (err) {
        console.error(err.message);
      }
    };
    fetchCounts();
  }, []);

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <nav className="fixed top-0 left-0 w-full h-20 bg-neutral-800 px-6 flex justify-between items-center z-20 border-b-[0.5px] border-neutral-700">
        <div onClick={() => navigate("/")} className="cursor-pointer">
          <Bubbles size={35} className="text-emerald-200" />
        </div>
      </nav>

      <div className="flex pt-20">
        <SideBar
          noteCount={noteCount}
          draftCount={draftCount}
          deleteCount={deleteCount}
        />

        <main className="flex-1 ml-52 p-3 min-h-[calc(100vh-80px)]">
          {pathName === "/" && (
            <div className="flex flex-col items-center justify-center w-full h-[60vh] text-emerald-100/30">
              <Bubbles size={48} className="mb-4 opacity-50" />
              <p className="text-xl font-medium">
                Make your day more convenient.
              </p>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Home;
