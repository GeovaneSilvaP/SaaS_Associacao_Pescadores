import { useCallback, useEffect, useState } from "react";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { dashboardService } from "../services/dashboardService";
import { mensagemDeErro } from "../services/api";
import type { EstatisticasDashboard } from "../types/Dashboard";

const cores = {
  ativos: "#16a34a",
  inativos: "#ef4444",
};

export function Dashboard() {
  const [estatisticas, setEstatisticas] =
    useState<EstatisticasDashboard | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregarEstatisticas = useCallback(async () => {
    setCarregando(true);
    setErro("");

    try {
      const dados = await dashboardService.obterEstatisticas();
      setEstatisticas(dados);
    } catch (error) {
      setErro(mensagemDeErro(error));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void carregarEstatisticas();
  }, [carregarEstatisticas]);

  if (carregando) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <p className="text-sm text-slate-500">
          Carregando informações do dashboard...
        </p>
      </div>
    );
  }

  if (erro || !estatisticas) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6">
        <p className="text-sm text-red-700">
          {erro || "Não foi possível carregar as estatísticas."}
        </p>

        <button
          onClick={() => void carregarEstatisticas()}
          className="mt-3 rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  const dadosGrafico = [
    {
      nome: "Ativos",
      quantidade: estatisticas.associadosAtivos,
    },
    {
      nome: "Inativos",
      quantidade: estatisticas.associadosInativos,
    },
  ];

  const totalSituacoes =
    estatisticas.associadosAtivos + estatisticas.associadosInativos;

  const percentualAtivos =
    totalSituacoes > 0
      ? ((estatisticas.associadosAtivos / totalSituacoes) * 100).toFixed(1)
      : "0.0";

  const percentualInativos =
    totalSituacoes > 0
      ? ((estatisticas.associadosInativos / totalSituacoes) * 100).toFixed(1)
      : "0.0";

  const cards = [
    {
      titulo: "Total de associados",
      valor: estatisticas.totalAssociados,
      descricao: "Associados cadastrados no sistema",
      cor: "text-slate-800",
    },
    {
      titulo: "Novos associados",
      valor: estatisticas.novosAssociados,
      descricao: "Cadastros realizados neste mês",
      cor: "text-blue-600",
    },
    {
      titulo: "Associados ativos",
      valor: estatisticas.associadosAtivos,
      descricao: "Associados com situação ativa",
      cor: "text-green-600",
    },
    {
      titulo: "Associados inativos",
      valor: estatisticas.associadosInativos,
      descricao: "Associados com situação inativa",
      cor: "text-red-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">Dashboard</h1>

        <p className="mt-1 text-sm text-slate-500">
          Acompanhe os indicadores gerais da associação.
        </p>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <article
            key={card.titulo}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h2 className="text-sm font-medium text-slate-500">
              {card.titulo}
            </h2>

            <p className={`mt-3 text-3xl font-bold ${card.cor}`}>
              {card.valor.toLocaleString("pt-BR")}
            </p>

            <p className="mt-2 text-xs text-slate-400">{card.descricao}</p>
          </article>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Situação dos associados
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Distribuição entre ativos e inativos.
            </p>
          </div>

          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dadosGrafico}
                  dataKey="quantidade"
                  nameKey="nome"
                  cx="50%"
                  cy="45%"
                  outerRadius={95}
                  innerRadius={55}
                  paddingAngle={3}
                >
                  {dadosGrafico.map((item) => (
                    <Cell
                      key={item.nome}
                      fill={
                        item.nome === "Ativos" ? cores.ativos : cores.inativos
                      }
                    />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(valor) => [
                    Number(valor).toLocaleString("pt-BR"),
                    "Associados",
                  ]}
                />

                <Legend verticalAlign="bottom" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">
            Resumo dos associados
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Percentual de cada situação.
          </p>

          <div className="mt-8 space-y-6">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">
                  Ativos
                </span>

                <span className="text-sm font-semibold text-green-600">
                  {percentualAtivos}%
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-green-500"
                  style={{ width: `${percentualAtivos}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-slate-500">
                {estatisticas.associadosAtivos} associados
              </p>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">
                  Inativos
                </span>

                <span className="text-sm font-semibold text-red-600">
                  {percentualInativos}%
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-red-500"
                  style={{ width: `${percentualInativos}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-slate-500">
                {estatisticas.associadosInativos} associados
              </p>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
