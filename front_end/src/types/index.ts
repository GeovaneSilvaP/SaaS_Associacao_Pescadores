export type Perfil = "admin" | "associado";

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  perfil: Perfil;
  criado_em: string;
}

export interface RespostaLogin {
  token: string;
  usuario: Usuario;
}
