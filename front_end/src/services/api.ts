import axios from "axios";

const TOKEN_KEY = "token";

// Único ponto que conhece onde o token fica guardado
export const tokenStorage = {
  get: (): string | null => localStorage.getItem(TOKEN_KEY),
  set: (token: string): void => localStorage.setItem(TOKEN_KEY, token),
  clear: (): void => localStorage.removeItem(TOKEN_KEY),
};

const urlBase = import.meta.env.VITE_API_URL ?? "http://localhost:3333";

export const api = axios.create({ baseURL: `${urlBase}/api` });

api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Chamado quando a API responde 401 fora do login (token expirado ou inválido)
let aoExpirarSessao: (() => void) | null = null;

export function definirAoExpirarSessao(funcao: () => void): void {
  aoExpirarSessao = funcao;
}

api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const ehLogin = String(erro.config?.url ?? "").includes("/auth/login");
    if (erro.response?.status === 401 && !ehLogin) {
      tokenStorage.clear();
      aoExpirarSessao?.();
    }

    return Promise.reject(erro);
  },
);

// Extrai a mensagem do formato { "erro": "..." } devolvido pela API
export function mensagemDeErro(erro: unknown): string {
  if (axios.isAxiosError(erro)) {
    if (erro.response) {
      return erro.response.data?.erro ?? "Erro inesperado no servidor";
    }
    return "Não foi possível conectar ao servidor";
  }
  return "Erro inesperado";
}
