import { Request, Response } from "express";
import { AssociadoRepository } from "../repositories/AssociadoRepository";
import { MensalidadeRepository } from "../repositories/MensalidadeRepository";
import { MensalidadeService } from "../services/MensalidadeService";
import {
  validarCompetencia,
  validarData,
  validarDiaVencimento,
  validarId,
  validarPaginacao,
  validarStatusMensalidade,
  validarValor,
} from "../utils/validators";

export class MensalidadeController {
  constructor(private mensalidadeService: MensalidadeService) {}

  listar = async (req: Request, res: Response): Promise<void> => {
    const { competencia, status, associado_id, pagina, limite } = req.query;

    const resultado = await this.mensalidadeService.listar({
      competencia:
        competencia === undefined ? undefined : validarCompetencia(competencia),
      status:
        status === undefined ? undefined : validarStatusMensalidade(status),
      associadoId:
        associado_id === undefined ? undefined : validarId(associado_id),
      ...validarPaginacao(pagina, limite),
    });

    res.json(resultado);
  };

  inadimplentes = async (req: Request, res: Response): Promise<void> => {
    const { competencia, pagina, limite } = req.query;

    const resultado = await this.mensalidadeService.listar({
      competencia:
        competencia === undefined ? undefined : validarCompetencia(competencia),
      status: "atrasado",
      associadoId: undefined,
      ...validarPaginacao(pagina, limite),
    });

    res.json(resultado);
  };

  porAssociado = async (req: Request, res: Response): Promise<void> => {
    const { pagina, limite } = req.query;
    const paginacao = validarPaginacao(pagina, limite);

    const resultado = await this.mensalidadeService.listarPorAssociado(
      validarId(req.params.id),
      paginacao.pagina,
      paginacao.limite,
    );

    res.json(resultado);
  };

  buscar = async (req: Request, res: Response): Promise<void> => {
    const mensalidade = await this.mensalidadeService.buscar(
      validarId(req.params.id),
    );
    res.json(mensalidade);
  };

  gerar = async (req: Request, res: Response): Promise<void> => {
    const dados = req.body ?? {};

    const resultado = await this.mensalidadeService.gerar({
      competencia: validarCompetencia(dados.competencia),
      valor: validarValor(dados.valor),
      diaVencimento: validarDiaVencimento(dados.dia_vencimento),
    });

    res.status(resultado.criadas > 0 ? 201 : 200).json(resultado);
  };

  pagar = async (req: Request, res: Response): Promise<void> => {
    const dataInformada = req.body?.data_pagamento;

    const mensalidade = await this.mensalidadeService.pagar(
      validarId(req.params.id),
      dataInformada === undefined
        ? undefined
        : validarData(dataInformada, "data_pagamento"),
    );

    res.json(mensalidade);
  };
}

export const mensalidadeController = new MensalidadeController(
  new MensalidadeService(
    new MensalidadeRepository(),
    new AssociadoRepository(),
  ),
);
