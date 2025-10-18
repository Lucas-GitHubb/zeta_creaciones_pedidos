// routes/pedidos.js
import express from "express";
import db from "../db/db.js"; // conexión a la base de datos

const router = express.Router();

// GET todos los pedidos con datos del cliente
router.get("/", (req, res) => {
  const sql = `
    SELECT 
      p.id_pedido AS id,
      p.producto,
      p.cantidad,
      p.precio,
      p.fecha_estimada,
      p.estado,
      p.prioridad,
      c.id_cliente AS cliente_id,
      c.nombre AS cliente,
      c.direccion,
      c.telefono,
      c.dni
    FROM pedido p
    INNER JOIN cliente c ON p.id_cliente = c.id_cliente
    ORDER BY p.id_pedido DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error al traer los pedidos:", err);
      return res.status(500).json({ error: "Error al traer los pedidos" });
    }
    res.json(results);
  });
});



// routes/pedidos.js
router.put('/:id', (req, res) => {
  const pedidoFields = ['producto', 'cantidad', 'precio', 'fecha_estimada', 'estado', 'prioridad'];
  const clienteFields = ['nombre', 'dni', 'telefono', 'direccion'];

  const pedidoUpdates = [];
  const pedidoValues = [];
  const clienteUpdates = [];
  const clienteValues = [];

  for (let key in req.body) {
    if (req.body[key] !== undefined) {
      if (pedidoFields.includes(key)) {
        pedidoUpdates.push(`${key} = ?`);
        pedidoValues.push(req.body[key]);
      } else if (clienteFields.includes(key)) {
        clienteUpdates.push(`${key} = ?`);
        clienteValues.push(req.body[key]);
      }
    }
  }

  if (pedidoUpdates.length === 0 && clienteUpdates.length === 0) {
    return res.status(400).json({ error: 'No hay campos para actualizar' });
  }

  // 1️⃣ Actualizar pedido
  const sqlPedido = pedidoUpdates.length > 0 
    ? `UPDATE pedido SET ${pedidoUpdates.join(', ')} WHERE id_pedido = ?`
    : null;

  const sqlCliente = clienteUpdates.length > 0 
    ? `UPDATE cliente c
       INNER JOIN pedido p ON c.id_cliente = p.id_cliente
       SET ${clienteUpdates.join(', ')}
       WHERE p.id_pedido = ?`
    : null;

  // Ejecutamos las queries
  if (sqlPedido) pedidoValues.push(req.params.id);
  if (sqlCliente) clienteValues.push(req.params.id);

  const executeQueries = async () => {
    try {
      if (sqlPedido) await new Promise((resolve, reject) => {
        db.query(sqlPedido, pedidoValues, (err) => err ? reject(err) : resolve());
      });

      if (sqlCliente) await new Promise((resolve, reject) => {
        db.query(sqlCliente, clienteValues, (err) => err ? reject(err) : resolve());
      });

      res.json({ message: 'Pedido y cliente actualizados correctamente' });
    } catch (err) {
      console.error('Database Error:', err.message);
      res.status(500).json({ error: 'Error al actualizar pedido/cliente', details: err.message });
    }
  };

  executeQueries();
});

// POST crear pedido asociado a cliente
router.post("/", (req, res) => {
  const { nombre, direccion, telefono, dni, producto, cantidad, precio, fecha_estimada, estado, prioridad } = req.body;

  if (!dni || !producto || !cantidad || !precio || !fecha_estimada) {
    return res.status(400).json({ error: "Faltan campos obligatorios" });
  }

  // 1. Verificar si el cliente ya existe por dni
  const sqlCliente = "SELECT id_cliente FROM cliente WHERE dni = ?";
  db.query(sqlCliente, [dni], (err, results) => {
    if (err) {
      console.error("Error SQL buscar cliente:", err);
      return res.status(500).json({ error: "Error al buscar cliente", details: err });
    }

    let idCliente;

    if (results.length > 0) {
      // Cliente ya existe
      idCliente = results[0].id_cliente;
      insertarPedido();
    } else {
      // Cliente no existe → insertarlo
      const sqlInsertCliente = `
        INSERT INTO cliente (nombre, direccion, telefono, dni)
        VALUES (?, ?, ?, ?)
      `;
      db.query(sqlInsertCliente, [nombre, direccion, telefono, dni], (err, resultCliente) => {
        if (err) {
          console.error("Error SQL crear cliente:", err);
          return res.status(500).json({ error: "Error al crear cliente", details: err });
        }
        idCliente = resultCliente.insertId;
        insertarPedido();
      });
    }

    // 2. Insertar pedido asociado al cliente
    function insertarPedido() {
      const sqlPedido = `
        INSERT INTO pedido (id_cliente, producto, cantidad, precio, fecha_estimada, estado, prioridad)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;
      db.query(sqlPedido, [idCliente, producto, cantidad, precio, fecha_estimada, estado, prioridad], (err, resultPedido) => {
        if (err) {
          console.error("Error SQL crear pedido:", err);
          return res.status(500).json({ error: "Error al crear pedido", details: err });
        }

        res.json({
          message: "Pedido creado correctamente",
          id_pedido: resultPedido.insertId,
          id_cliente: idCliente,
           pedido: {
                     nombre,
                    direccion,
                    telefono,
                    dni,
                    producto,
                    cantidad,
                    precio,
                    fecha_estimada,
                    estado,
                    prioridad
                   }
            });
         });
       }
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
