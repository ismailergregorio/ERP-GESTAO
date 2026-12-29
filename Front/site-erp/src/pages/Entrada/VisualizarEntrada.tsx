import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Package, FileText, UserRound } from "lucide-react";
import { toast } from "react-toastify";

import { PageHeader } from "../../components/ui/PageHeader";
import { buscarEntrada } from "../../services/entradaEstoqueService";
import type { EntradaEstoque } from "../../types/entradaEstoque";

import "./entradaDetalhes.css";

export function VisualizarEntrada() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [entrada, setEntrada] = useState<EntradaEstoque | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function carregar() {
      try {
        if (!id) return;

        const dados = await buscarEntrada(Number(id));
        setEntrada(dados);
      } catch (error) {
        console.error("Erro ao buscar entrada:", error);
        toast.error("Não foi possível carregar os dados da entrada.");
      } finally {
        setLoading(false);
      }
    }

    carregar();
  }, [id]);

  function moeda(valor: number) {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(valor ?? 0);
  }

  function data(valor?: string | null) {
    if (!valor) return "-";

    const resultado = new Date(valor);
    return Number.isNaN(resultado.getTime())
      ? "-"
      : resultado.toLocaleDateString("pt-BR");
  }

  if (loading) {
    return <p className="entry-detail-loading">Carregando entrada...</p>;
  }

  if (!entrada) {
    return (
      <div className="entry-detail-empty">
        <p>Entrada não encontrada.</p>
        <button onClick={() => navigate("/estoque/entradas")}>
          Voltar
        </button>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title={`Entrada #${entrada.id}`}
        description="Visualize os dados da entrada e os produtos recebidos."
        action={
          <button
            className="entry-detail-back"
            onClick={() => navigate("/estoque/entradas")}
          >
            <ArrowLeft size={17} />
            Voltar
          </button>
        }
      />

      <main className="entry-detail-page">
        <section className="entry-detail-card">
          <div className="entry-detail-heading">
            <FileText size={21} />
            <h2>Dados da entrada</h2>
          </div>

          <div className="entry-detail-grid">
            <div>
              <span>ID da entrada</span>
              <strong>#{entrada.id}</strong>
            </div>

            <div>
              <span>Tipo de entrada</span>
              <strong>{entrada.tipoEntrada === "COM_NF" ? "Com NF" : "Sem NF"}</strong>
            </div>

            <div>
              <span>Valor total</span>
              <strong>{moeda(entrada.valorTotal)}</strong>
            </div>

            <div>
              <span>Data de emissão</span>
              <strong>{data(entrada.dataEmissao)}</strong>
            </div>

            <div>
              <span>Data do registro</span>
              <strong>{data(entrada.dataCriacao)}</strong>
            </div>

            <div>
              <span>Quantidade de itens</span>
              <strong>{entrada.quantidadeItens}</strong>
            </div>

            <div>
              <span>Status</span>
              <strong>{entrada.ativo ? "Ativa" : "Cancelada"}</strong>
            </div>

            <div>
              <span>Status do rateio</span>
              <strong>{entrada.rateioStatus || "-"}</strong>
            </div>
          </div>
        </section>

        <section className="entry-detail-card">
          <div className="entry-detail-heading">
            <UserRound size={21} />
            <h2>Fornecedor</h2>
          </div>

          <div className="entry-detail-grid">
            <div>
              <span>Razão social</span>
              <strong>{entrada.fornecedorNome || "-"}</strong>
            </div>

            <div>
              <span>Documento</span>
              <strong>{entrada.fornecedorDocumento || "-"}</strong>
            </div>

            <div>
              <span>ID do fornecedor</span>
              <strong>{entrada.fornecedorId ?? "-"}</strong>
            </div>
          </div>
        </section>

        <section className="entry-detail-card">
          <div className="entry-detail-heading">
            <FileText size={21} />
            <h2>Nota fiscal</h2>
          </div>

          <div className="entry-detail-grid">
            <div>
              <span>Número</span>
              <strong>{entrada.numeroNf || "-"}</strong>
            </div>

            <div>
              <span>Série</span>
              <strong>{entrada.serieNf || "-"}</strong>
            </div>

            <div className="entry-detail-full">
              <span>Chave de acesso</span>
              <strong className="entry-access-key">
                {entrada.chaveAcesso || "-"}
              </strong>
            </div>

            {entrada.motivo && (
              <div className="entry-detail-full">
                <span>Motivo</span>
                <strong>{entrada.motivo}</strong>
              </div>
            )}
          </div>
        </section>

        <section className="entry-detail-card">
          <div className="entry-detail-heading">
            <Package size={21} />
            <h2>Produtos da entrada</h2>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Produto ERP</th>
                  <th>Descrição na nota</th>
                  <th>Código fornecedor</th>
                  <th>Qtd. nota</th>
                  <th>Qtd. recebida</th>
                  <th>Unidade</th>
                  <th>Valor unitário</th>
                  <th>Data de validade</th>
                  <th>Valor total</th>
                </tr>
              </thead>

              <tbody>
                {entrada.itens?.length ? (
                  entrada.itens.map((item) => (
                    <tr key={item.id}>
                      <td>{item.produtoNome || "-"}</td>
                      <td>{item.descricaoNota}</td>
                      <td>{item.codigoFornecedor}</td>
                      <td>{item.quantidadeNota}</td>
                      <td>{item.quantidadeRecebida}</td>
                      <td>{item.unidade}</td>
                      <td>{moeda(item.valorUnitario)}</td>
                      <td>{item.dataValidade ? data(item.dataValidade) : "—"}</td>
                      <td>{moeda(item.valorTotal)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={9} className="empty-cell">
                      Nenhum produto encontrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {entrada.ativo && (
          <div className="entry-detail-actions">
            <button
              type="button"
              className="entry-detail-edit"
              onClick={() => navigate(`/editEntrada/${entrada.id}`)}
            >
              Editar entrada
            </button>
          </div>
        )}
      </main>
    </>
  );
}