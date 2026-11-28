import { api } from "./api";
import { EstatisticasDashboard } from "../types/Dashboard";

export const dashboardService = {
  async obterEstatisticas(): Promise<EstatisticasDashboard> {
    const resposta = await api.get<EstatisticasDashboard>(
      "/associados/dashboard",
    );

    return resposta.data;
  },
};
