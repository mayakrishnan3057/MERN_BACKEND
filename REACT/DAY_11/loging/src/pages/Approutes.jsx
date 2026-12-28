import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Register from "../component/Register";
import Login from "../component/Login";
import Dashboard from "../component/Dashboard";

const Approutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
};

export default Approutes;