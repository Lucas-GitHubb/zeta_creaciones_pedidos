// src/helpers/AppRequest.js
import axios from 'axios';

const API_BASE = 'http://localhost:3001'; // backend

const AppRequest = {
  get: async (endpoint) => {
    try {
      const res = await axios.get(`${API_BASE}${endpoint}`);
      return res.data;
    } catch (err) {
      throw err;
    }
  },

  put: async (endpoint, data) => {
    try {
      const res = await axios.put(`${API_BASE}${endpoint}`, data);
      return res.data;
    } catch (err) {
      throw err;
    }
  },

  updateEstadoPedido: async (id, estado) => {
    return await AppRequest.put(`/pedidos/${id}`, { estado });
  },

  post: async (endpoint, data) => {
    try {
      const res = await axios.post(`${API_BASE}${endpoint}`, data);
      return res.data;
    } catch (err) {
      throw err;
    }
  },

  // Crear pedido
  createPedido: async (data) => {
    return await AppRequest.post('/pedidos', data);
  },

  // Borrar pedido
  delete: async (endpoint) => {
    try {
      const res = await axios.delete(`${API_BASE}${endpoint}`);
      return res.data;
    } catch (err) {
      throw err;
    }
  },
};

export default AppRequest;
