import { NavLink } from "react-router-dom";
import {
  BarChart3,
  Boxes,
  ChartNoAxesCombined,
  ClipboardList,
  House,
  Layers3,
  Package,
  Settings,
  ShoppingCart,
  Tags,
  Truck,
  Users,
  Wallet,
} from "lucide-react";

const links = [
  { to: "/", label: "Dashboard", icon: House, end: true },
  { to: "/produtos", label: "Produtos", icon: Package },
  { to: "/categorias", label: "Categorias", icon: Tags },
  { to: "/estoque", label: "Estoque", icon: Boxes },
  { to: "/compras", label: "Compras", icon: ShoppingCart },
  { to: "/clientes", label: "Clientes", icon: Users },
  { to: "/fornecedores", label: "Fornecedores", icon: Truck },
  { to: "/financeiro", label: "Financeiro", icon: Wallet },
  { to: "/relatorios", label: "Relatórios", icon: ChartNoAxesCombined },
  { to: "/configuracoes", label: "Configurações", icon: Settings },
];
export function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <Layers3 size={34} />
        <span>
          ERP <b>V2</b>
        </span>
      </div>
      <nav>
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <ClipboardList size={17} /> Gestão inteligente
      </div>
    </aside>
  );
}
