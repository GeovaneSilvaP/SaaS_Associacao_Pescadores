import { Router } from "express";
import { mensalidadeController } from "../controllers/MensalidadeController";
import { apenasAdmin, authMiddleware } from "../middlewares/authMiddleware";

const mensalidadeRoutes = Router();

mensalidadeRoutes.use(authMiddleware, apenasAdmin);

mensalidadeRoutes.get("/", mensalidadeController.listar);
// "/inadimplentes" precisa vir antes de "/:id", senão seria lido como um ID
mensalidadeRoutes.get("/inadimplentes", mensalidadeController.inadimplentes);
mensalidadeRoutes.post("/gerar", mensalidadeController.gerar);
mensalidadeRoutes.get("/:id", mensalidadeController.buscar);
mensalidadeRoutes.patch("/:id/pagar", mensalidadeController.pagar);

export default mensalidadeRoutes;
