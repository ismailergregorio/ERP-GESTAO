import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Check, Download, FileText, FileX2, X } from "lucide-react";

import { PageHeader } from "../../components/ui/PageHeader";
import "./tipoEntrada.css";

type TipoEntrada = "COM_NF" | "SEM_NF";

export function TipoEntradaPage() {
  const navigate = useNavigate();

  const [tipoSelecionado, setTipoSelecionado] = useState<TipoEntrada | null>(
    null,
  );

  function avancarEtapa() {
    if (!tipoSelecionado) return;

    if (tipoSelecionado === "COM_NF") {
      navigate("/createEntradaNFe");
      return;
    }

    if (tipoSelecionado === "SEM_NF") {
      navigate("/createEntradaSemNFe");
      return;
    }

    navigate(`/createEntrada/produtos?tipo=${tipoSelecionado}`);
  }

  function cancelar() {
    navigate("/estoque/entradas");
  }

  return (
    <>
      <PageHeader
        title="Entrada de Produtos"
        description="Registre novas entradas de produtos no estoque."
      />

      <section className="entry-creation-panel">
        {/* Indicador de etapas */}
        <div className="entry-stepper">
          <div className="step-item active">
            <div className="step-number">1</div>
            <span>Tipo de Entrada</span>
          </div>

          <div className="step-line" />

          <div className="step-item">
            <div className="step-number">2</div>
            <span>Inserir Produtos</span>
          </div>

          <div className="step-line" />

          <div className="step-item">
            <div className="step-number">3</div>
            <span>Destino da Entrada</span>
          </div>
        </div>

        {/* Cabeçalho da seleção */}
        <div className="entry-selection-header">
          <div className="entry-header-icon">
            <Download size={35} strokeWidth={2.5} />
          </div>

          <div>
            <h2>Nova Entrada de Produtos</h2>
            <p>Selecione o tipo de entrada para continuar.</p>
          </div>
        </div>

        {/* Cards de seleção */}
        <div className="entry-type-options">
          <button
            type="button"
            className={`entry-type-card ${
              tipoSelecionado === "COM_NF" ? "selected" : ""
            }`}
            onClick={() => setTipoSelecionado("COM_NF")}
          >
            <div className="entry-card-check">
              {tipoSelecionado === "COM_NF" ? <Check size={19} /> : <span />}
            </div>

            <div className="entry-type-icon">
              <FileText size={82} strokeWidth={1.5} />
              <span className="nf-label">NF-e</span>
            </div>

            <h3>Entrada com NF</h3>

            <p>
              Registrar a entrada de produtos utilizando uma Nota Fiscal
              Eletrônica (NF-e).
            </p>
          </button>

          <button
            type="button"
            className={`entry-type-card ${
              tipoSelecionado === "SEM_NF" ? "selected" : ""
            }`}
            onClick={() => setTipoSelecionado("SEM_NF")}
          >
            <div className="entry-card-check">
              {tipoSelecionado === "SEM_NF" ? <Check size={19} /> : <span />}
            </div>

            <div className="entry-type-icon no-nf">
              <FileX2 size={82} strokeWidth={1.5} />
              <span className="nf-label">NF</span>
            </div>

            <h3>Entrada sem NF</h3>

            <p>
              Registrar a entrada de produtos sem a utilização de uma Nota
              Fiscal.
            </p>
          </button>
        </div>

        {/* Rodapé */}
        <div className="entry-step-footer">
          <button
            type="button"
            className="entry-cancel-button"
            onClick={cancelar}
          >
            <X size={18} />
            Cancelar
          </button>

          <button
            type="button"
            className="entry-next-button"
            disabled={!tipoSelecionado}
            onClick={avancarEtapa}
          >
            Próxima Etapa
            <ArrowRight size={19} />
          </button>
        </div>
      </section>
    </>
  );
}
