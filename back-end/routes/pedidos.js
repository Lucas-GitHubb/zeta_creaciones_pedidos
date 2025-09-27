// routes/pedidos.js
import express from "express";
import db from "../db/db.js"; // conexión a la base de datos

const router = express.Router();

// GET todos los pedidos
router.get("/", (req, res) => {
  const sql = "SELECT * FROM pedido";
  db.query(sql, (err, results) => {
    if (err) {
      console.error("❌ Error al traer los pedidos:", err);
      return res.status(500).json({ error: "Error al traer los pedidos" });
    }
    res.json(results);
  });
});

// routes/pedidos.js
router.put('/:id', (req, res) => {
  const fields = [];
  const values = [];

  for (let key in req.body) {
    if (req.body[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(req.body[key]);
    }
  }

  if (fields.length === 0) return res.status(400).json({ error: 'No hay campos para actualizar' });

  const sql = `UPDATE pedido SET ${fields.join(', ')} WHERE id = ?`;
  values.push(req.params.id); 

  console.log('SQL generado:', sql); 
  console.log('Valores:', values);

  db.query(sql, values, (err) => {
    if (err) {
      console.error('Database Error:', err.message);
      return res.status(500).json({ error: 'Error al actualizar pedido', details: err.message });
    }
    res.json({ message: 'Pedido actualizado correctamente' });
  });
});


// POST para crear un nuevo pedido
router.post("/", (req, res) => {
  const { cliente, direccion, telefono, producto, cantidad, precio, fecha_estimada, estado, prioridad } = req.body;

  const sql = `INSERT INTO pedido (cliente, direccion, telefono, producto, cantidad, precio, fecha_estimada, estado, prioridad)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  db.query(sql, [cliente, direccion, telefono, producto, cantidad, precio, fecha_estimada, estado, prioridad], (err, result) => {
    if (err) {
      console.error("❌ Error SQL:", err);
      return res.status(500).json({ error: "Error al crear el pedido", details: err });
    }
    res.json({ message: "Pedido creado correctamente", id: result.insertId });
  });
});



// DELETE para eliminar pedido
router.delete('/:id', (req, res) => {
  const sql = 'DELETE FROM pedido WHERE id = ?';
  db.query(sql, [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: 'Error al eliminar pedido' });
    res.json({ message: 'Pedido eliminado' });
  });
});


export default router;
