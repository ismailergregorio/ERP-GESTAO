import { Bell, Search, Menu } from "lucide-react";
export function Topbar() {
  return (
    <header className="topbar">
      <button className="icon-button mobile-menu" aria-label="Abrir menu">
        <Menu />
      </button>
      <div className="breadcrumb">
        <span className="breadcrumb-home">ERP V2</span>
        <span>/</span>
        <strong>Painel de gestão</strong>
      </div>
      <div className="topbar-actions">
        <label className="search-box">
          <Search size={18} />
          <input
            placeholder="Buscar no sistema..."
            aria-label="Buscar no sistema"
          />
          <kbd>Ctrl + K</kbd>
        </label>
        <button className="icon-button notification" aria-label="Notificações">
          <Bell size={20} />
          <i />
        </button>
        <div className="profile">
          <div className="avatar">IG</div>
          <div>
            <strong>Administrador</strong>
            <small>Gestor do sistema</small>
          </div>
        </div>
      </div>
    </header>
  );
}
