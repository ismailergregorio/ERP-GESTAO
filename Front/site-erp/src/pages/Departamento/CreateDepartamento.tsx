import { useState, type FormEvent } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { ArrowLeft, Save, Loader2, Building2, FileText } from "lucide-react";

import { PageHeader } from "../../components/ui/PageHeader";
import { criarDepartamento } from "../../services/departamentoService";

export default function CreateDepartamento() {
  const navigate = useNavigate();

  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!nome.trim()) {
      toast.warning("Informe o nome do departamento.");
      return;
    }

    try {
      setSalvando(true);

      await criarDepartamento({
        nome: nome.trim(),
        descricao: descricao.trim(),
      });

      toast.success("Departamento cadastrado com sucesso!");
      navigate("/departamento/departamentos");
    } catch (error) {
      console.error("Erro ao cadastrar departamento:", error);

      const mensagem = (
        error as {
          response?: { data?: { message?: string } };
        }
      )?.response?.data?.message;

      toast.error(mensagem || "Erro ao cadastrar departamento.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Departamentos"
        description="Cadastre os departamentos da empresa."
        action={
          <NavLink to="/departamento/departamentos" className="primary-button">
            <ArrowLeft size={17} />
            Listar departamentos
          </NavLink>
        }
      />

      <div className="create-produto">
        <div className="cp-header">
          <div className="cp-icon">
            <Building2 size={27} />
          </div>

          <div>
            <h1>Novo Departamento</h1>
            <p>Informe os dados para cadastrar um novo departamento.</p>
          </div>
        </div>

        <form className="cp-card" onSubmit={handleSubmit}>
          <div className="cp-section">
            <FileText size={19} />
            Informações do departamento
          </div>

          <div className="cp-grid">
            <div className="cp-field cp-full">
              <label htmlFor="nome">Nome do departamento *</label>
              <input
                id="nome"
                type="text"
                placeholder="Ex.: Recursos Humanos"
                value={nome}
                maxLength={150}
                onChange={(e) => setNome(e.target.value)}
                required
              />
            </div>

            <div className="cp-field cp-full">
              <label htmlFor="descricao">Descrição</label>
              <textarea
                id="descricao"
                placeholder="Descreva a finalidade do departamento..."
                value={descricao}
                rows={4}
                onChange={(e) => setDescricao(e.target.value)}
              />
            </div>
          </div>

          <div className="cp-actions">
            <NavLink to="/depatamento/departamentos" className="cp-button cp-cancel">
              Cancelar
            </NavLink>

            <button
              type="submit"
              className="cp-button cp-save"
              disabled={salvando}
            >
              {salvando ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}
              {salvando ? "Salvando..." : "Salvar departamento"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
