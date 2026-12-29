import { useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import {
  PackagePlus,
  ArrowLeft,
  Save,
  Loader2,
  Tag,
  Boxes,
  CalendarDays,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { listarCategorias } from "../../services/categoryService";
import { createProduct } from "../../services/productService";

import type { Category } from "../../types/category";
import type { CreateProduct } from "../../types/product";

export default function CreateProduto() {
  const navigate = useNavigate();

  const [categorias, setCategorias] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [form, setForm] = useState<CreateProduct>({
    nome: "",
    idCategoria: 0,
    quantMin: 1,
    quantMax: 20,
    possuiValidade: false,
  });

  useEffect(() => {
    async function carregarCategorias() {
      try {
        setLoading(true);

        const dados = await listarCategorias();
        setCategorias(dados.filter((categoria) => categoria.ativo));
      } catch (error) {
        console.error("Erro ao carregar categorias:", error);
        toast.error("Erro ao carregar categorias.");
      } finally {
        setLoading(false);
      }
    }

    carregarCategorias();
  }, []);

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "nome" ? value : Number(value),
    }));
  }

  function handleValidadeChange(value: boolean) {
    setForm((prev) => ({
      ...prev,
      possuiValidade: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.nome.trim()) {
      toast.warning("Informe o nome do produto.");
      return;
    }

    if (!form.idCategoria) {
      toast.warning("Selecione uma categoria.");
      return;
    }

    if (form.quantMin < 0 || form.quantMax < 0) {
      toast.warning("As quantidades não podem ser negativas.");
      return;
    }

    if (form.quantMax < form.quantMin) {
      toast.warning("A quantidade máxima deve ser maior ou igual à mínima.");
      return;
    }

    try {
      setSalvando(true);

      const payload: CreateProduct = {
        nome: form.nome.trim(),
        idCategoria: form.idCategoria,
        quantMin: form.quantMin,
        quantMax: form.quantMax,
        possuiValidade: form.possuiValidade,
      };

      await createProduct(payload);

      toast.success("Produto cadastrado com sucesso!");
      navigate("/produtos");
    } catch (error) {
      console.error("Erro ao cadastrar produto:", error);

      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || "Erro ao cadastrar produto.",
        );
      } else {
        toast.error("Erro inesperado ao cadastrar produto.");
      }
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="create-produto">
      <div className="cp-header">
        <div className="cp-icon">
          <PackagePlus size={27} />
        </div>

        <div>
          <h1>Novo Produto</h1>
          <p>Cadastre um novo produto no ERP.</p>
        </div>
      </div>

      <form className="cp-card" onSubmit={handleSubmit}>
        <div className="cp-section">
          <Boxes size={19} />
          Informações do produto
        </div>

        <div className="cp-grid">
          <div className="cp-field cp-full">
            <label>Nome do produto *</label>

            <input
              type="text"
              name="nome"
              placeholder="Digite o nome do produto"
              value={form.nome}
              onChange={handleChange}
              maxLength={150}
              required
            />
          </div>

          <div className="cp-field cp-full">
            <label>
              <Tag size={14} style={{ display: "inline" }} /> Categoria *
            </label>

            <select
              name="idCategoria"
              value={form.idCategoria}
              onChange={handleChange}
              disabled={loading || categorias.length === 0}
              required
            >
              <option value={0}>
                {loading
                  ? "Carregando categorias..."
                  : categorias.length === 0
                    ? "Nenhuma categoria ativa encontrada"
                    : "Selecione uma categoria"}
              </option>

              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="cp-field">
            <label>Quantidade mínima *</label>

            <input
              type="number"
              name="quantMin"
              min="0"
              value={form.quantMin}
              onChange={handleChange}
              required
            />
          </div>

          <div className="cp-field">
            <label>Quantidade máxima *</label>

            <input
              type="number"
              name="quantMax"
              min="0"
              value={form.quantMax}
              onChange={handleChange}
              required
            />
          </div>

          <div className="cp-field cp-full">
            <label>
              <CalendarDays size={14} style={{ display: "inline" }} /> Este
              produto possui validade? *
            </label>

            <select
              value={String(form.possuiValidade)}
              onChange={(event) =>
                handleValidadeChange(event.target.value === "true")
              }
              required
            >
              <option value="false">Não</option>
              <option value="true">Sim</option>
            </select>

            <small>
              Informe se este produto possui data de validade que deverá ser
              controlada pelo estoque.
            </small>
          </div>
        </div>

        <div className="cp-actions">
          <button
            type="button"
            className="cp-button cp-cancel"
            onClick={() => navigate("/produtos")}
          >
            <ArrowLeft size={17} />
            Cancelar
          </button>

          <button
            type="submit"
            className="cp-button cp-save"
            disabled={salvando || loading || categorias.length === 0}
          >
            {salvando ? (
              <>
                <Loader2 size={17} />
                Salvando...
              </>
            ) : (
              <>
                <Save size={17} />
                Salvar produto
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
