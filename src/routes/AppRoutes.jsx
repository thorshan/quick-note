import React from "react";
import { Route, Routes } from "react-router-dom";
import Home from "../ui/Home";
import Notes from "../ui/Notes";
import Drafts from "../ui/Drafts";
import Bin from "../ui/Bin";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />}>
        <Route path="/notes" element={<Notes />} />
        <Route path="/drafts" element={<Drafts />} />
        <Route path="/bin" element={<Bin />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
