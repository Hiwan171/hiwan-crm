import React from 'react';
import { Bell, Search, Plus, Moon, RefreshCw, Sun, LogOut } from 'lucide-react';

import { mockUser } from '../data/mockData';
import { useData } from '../context/DataContext';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  contacts: 'Contatos',
  companies: 'Empresas',
  pipeline: 'Pipeline de Vendas',
  tasks: 'Tarefas & Atividades',
  calendar: 'Agenda',
  analytics: 'Relatórios & Analytics',
  settings: 'Configurações',
};

export default function Topbar({ activePage }) {
  const { 
    searchQuery, setSearchQuery, 
    theme, toggleTheme, 
    isRefreshing, refreshApp, 
    setActiveModal,
    user,
    setIsLoggedIn 
  } = useData();



  const today = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
  });

  return (
    <header className="topbar">
      <div>
        <div className="topbar-title">{PAGE_TITLES[activePage] || 'Dashboard'}</div>
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 1, textTransform: 'capitalize' }}>{today}</div>
      </div>

      <div className="topbar-search">
        <Search size={14} color="var(--text-muted)" />
        <input 
          placeholder="Buscar contato, empresa, negócio…" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="topbar-actions">
        <button className={`icon-btn ${isRefreshing ? 'refresh-spin' : ''}`} onClick={refreshApp} title="Atualizar">
          <RefreshCw size={16} />
        </button>
        <button className="icon-btn" onClick={toggleTheme} title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}>
          {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} color="var(--accent)" />}
        </button>

        <button className="icon-btn" title="Notificações">
          <Bell size={16} />
          <span className="notif-dot" />
        </button>
        <button className="quick-action-btn" onClick={() => setActiveModal('lead')}>
          <Plus size={15} />
          Novo Lead
        </button>

        <div className="user-pill">
          <div className="user-avatar" style={{ overflow: 'hidden' }}>
            {user.avatar ? <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : user.initials}
          </div>
          <span className="user-name">{user.name}</span>
        </div>

        <button className="icon-btn logout-btn" onClick={() => setIsLoggedIn(false)} title="Sair do sistema">
          <LogOut size={16} color="var(--danger)" />
        </button>


      </div>
    </header>
  );
}
