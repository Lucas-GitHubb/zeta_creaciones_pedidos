import express from "express";
import cors from "cors"; 
import db from "./db/db.js";

const app = express();
app.use(express.json());

// Habilitar CORS para todas las rutas y orígenes
app.use(cors({
  origin: "http://localhost:3000", // frontend
  methods: ["GET", "POST", "PUT", "DELETE"]
}));

app.get("/", (req, res) => {
  res.send("Servidor funcionando");
});

// Importar rutas
import pedidosRoutes from "./routes/pedidos.js";
app.use("/pedidos", pedidosRoutes);

app.listen(3001, () => {
  console.log("Servidor corriendo en http://localhost:3001");
});
