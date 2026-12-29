import { useEffect, useState, type FormEvent } from "react";
import { NavLink, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import { ArrowLeft, Save, Loader2, Building2, FileText } from "lucide-react";

import { PageHeader } from "../../components/ui/PageHeader";

import {
  buscarDepartamento,
  atualizarDepartamento,
} from "../../services/departamentoService";

export default function EditDepartamento() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    async function carregarDados() {
      if (!id || !Number.isInteger(Number(id))) {
        toast.error("Identificador de departamento inválido.");
        navigate("/departamento/departamentos");
        return;
      }

      try {
        setLoading(true);

        const departamento = await buscarDepartamento(Number(id));

        setNome(departamento.nome);
        setDescricao(departamento.descricao || "");
      } catch (error) {
        console.error("Erro ao buscar departamento:", error);
        toast.error("Não foi possível carregar o departamento.");
        navigate("/departamento/departamentos");
      } finally {
        setLoading(false);
      }
    }

    carregarDados();
  }, [id, navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!id || !nome.trim()) {
      toast.warning("Informe o nome do departamento.");
      return;
    }

    try {
      setSalvando(true);

      await atualizarDepartamento(Number(id), {
        nome: nome.trim(),
        descricao: descricao.trim(),
      });

      toast.success("Departamento atualizado com sucesso!");
      navigate("/departamento/departamentos");
    } catch (error) {
      console.error("Erro ao atualizar departamento:", error);

      const mensagem = (
        error as {
          response?: { data?: { message?: string } };
        }
      )?.response?.data?.message;

      toast.error(mensagem || "Erro ao atualizar departamento.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Departamentos"
        description="Atualize os dados de um departamento."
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
            <h1>Editar Departamento</h1>
            <p>Atualize as informações do departamento cadastrado.</p>
          </div>
        </div>

        <form className="cp-card" onSubmit={handleSubmit}>
          {loading ? (
            <div className="empty-cell">
              <Loader2 size={22} className="animate-spin" />
              Carregando departamento...
            </div>
          ) : (
            <>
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
                    rows={4}
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                  />
                </div>
              </div>

              <div className="cp-actions">
                <NavLink to="departamento/departamentos" className="cp-button cp-cancel">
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
                  {salvando ? "Salvando..." : "Salvar alterações"}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </>
  );
}
