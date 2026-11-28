import { Usuario, RespostaLogin } from "../types/index";
import { api } from "./api";

export const authService = {
  async login(email: string, senha: string): Promise<RespostaLogin> {
    const { data } = await api.post<RespostaLogin>("/auth/login", {
      email,
      senha,
    });
    return data;
  },

  async me(): Promise<Usuario> {
    const { data } = await api.get<Usuario>("/auth/me");
    return data;
  },
};
