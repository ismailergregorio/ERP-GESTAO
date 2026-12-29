import { Navigate, Route, Routes } from "react-router-dom";
import { DashboardPage } from "../pages/Dashboard/DashboardPage";
import { ProdutosPage } from "../pages/Produtos/ProdutosPage";
import { CategoriasPage } from "../pages/Categorias/CategoriasPage";
import { PageHeader } from "../components/ui/PageHeader";
import CreateProduto from "../pages/Produtos/CreateProduto";
import CreateCategoria from "../pages/Categorias/CreateCategoria";
import { EntradasPage } from "../pages/Entrada/Entrada";
import { TipoEntradaPage } from "../pages/Entrada/TipoEntradaPage";
import { CategoriasFornecedoresPage } from "../pages/Fonercedor/CategoriaFornecedor/CategoriasFornecedoresPage";
import CreateCategoriaFornecedor from "../pages/Fonercedor/CategoriaFornecedor/CreateCategoriaFornecedor";
import { FornecedoresPage } from "../pages/Fonercedor/Fornecedor/FornecedoresPage";
import CreateFornecedor from "../pages/Fonercedor/Fornecedor/CreateFornecedor";
import EditFornecedor from "../pages/Fonercedor/Fornecedor/EditFornecedor";
import ProdutosNFePage from "../pages/Produtos_nf/ProdutosNFePage";
import ImportarProdutosNFe from "../pages/Produtos_nf/ImportarProdutosNFe";
import CreateEntradaNFe from "../pages/Entrada/CreateEntradaNFe";
import { VisualizarEntrada } from "../pages/Entrada/VisualizarEntrada";
import EditEntrada from "../pages/Entrada/EditEntrada";
import NotasFiscaisPage from "../pages/Nf/NotasFiscaisPage";
import CreateEntradaSemNFe from "../pages/Entrada/CreateEntradaSemNFe";
import DepartamentosPage from "../pages/Departamento/DepartamentosPage";
import CreateDepartamento from "../pages/Departamento/CreateDepartamento";
import EditDepartamento from "../pages/Departamento/EditDepartamento";
function ComingSoon({ name }: { name: string }) {
  return (
    <>
      <PageHeader
        title={name}
        description={`Área de ${name.toLowerCase()} do ERP V2.`}
      />
      <section className="panel empty-state">
        <p>Este módulo será implementado na próxima etapa.</p>
      </section>
    </>
  );
}
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/produtos" element={<ProdutosPage />} />
      <Route path="/categorias" element={<CategoriasPage />} />
      <Route path="/estoque" element={<ComingSoon name="Estoque" />} />
      <Route path="/compras" element={<ComingSoon name="Compras" />} />
      <Route path="/clientes" element={<ComingSoon name="Clientes" />} />
      <Route
        path="/fornecedores"
        element={<ComingSoon name="Fornecedores" />}
      />
      <Route path="/financeiro" element={<ComingSoon name="Financeiro" />} />
      <Route path="/relatorios" element={<ComingSoon name="Relatórios" />} />
      <Route
        path="/configuracoes"
        element={<ComingSoon name="Configurações" />}
      />
      <Route path="/createProduto" element={<CreateProduto />} />
      <Route path="/createCategoria" element={<CreateCategoria />} />
      <Route path="/estoque/entradas" element={<EntradasPage />} />
      <Route path="/createEntrada" element={<TipoEntradaPage />} />
      <Route
        path="/categoriasFornecedores"
        element={<CategoriasFornecedoresPage />}
      />
      <Route
        path="/createCategoriaFornecedor"
        element={<CreateCategoriaFornecedor />}
      />
      <Route path="/fornecedor" element={<FornecedoresPage />} />
      /createFornecedor
      <Route path="/createFornecedor" element={<CreateFornecedor />} />
      <Route path="/editFornecedor/:id" element={<EditFornecedor />} />
      <Route path="/produtosNFe" element={<ProdutosNFePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
      <Route path="/importarProdutosNFe" element={<ImportarProdutosNFe />} />
      <Route path="/createEntradaNFe" element={<CreateEntradaNFe />} />
      <Route path="/visualizarEntrada/:id" element={<VisualizarEntrada />} />
      <Route path="/editEntrada/:id" element={<EditEntrada />} />
      <Route path="/notasFiscais" element={<NotasFiscaisPage />} />
      <Route path="/createEntradaSemNFe" element={<CreateEntradaSemNFe />} />
      <Route path="/departamento/departamentos" element={<DepartamentosPage />} />
      <Route path="/departamento/createDepartamento" element={<CreateDepartamento />} />
      <Route path="/departamento/editDepartamento/:id" element={<EditDepartamento />} />
    </Routes>
  );
}
