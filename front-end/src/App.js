// src/App.js
import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import LayoutApp from './components/layout/layout';
import CrearPedidos from './pages/CrearPedidos';
import MisPedidos from './pages/MisPedidos';
import Home from './pages/Home';
import Login from "./pages/login/login";
import 'antd/dist/reset.css';

function App() {
  //Estado global de pedidos, accesible desde CrearPedidos y MisPedidos
  const [pedidos, setPedidos] = useState([]);

  return (
    <LayoutApp>
      <Routes>
        <Route path="/home" element={<Home />} />
        <Route
          path="/crear-pedidos"
          element={<CrearPedidos pedidos={pedidos} setPedidos={setPedidos} />}
        />
        <Route
          path="/mis-pedidos"
          element={<MisPedidos pedidos={pedidos} setPedidos={setPedidos} />}
        />
        <Route path="*" element={<div>Página no encontrada</div>} />
      </Routes>
    </LayoutApp>
  );
}

export default App;
