import { useState } from 'react';
import { Bell, Search, Plus, Moon, RefreshCw, Sun, LogOut } from 'lucide-react';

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
  users: 'Usuários',
  company_profile: 'Perfil da Empresa',
  user_profile: 'Perfil do Usuário',
};

export default function Topbar({ activePage }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const { 
    searchQuery, setSearchQuery, 
    theme, toggleTheme, 
    isRefreshing, refreshApp, 
    setActiveModal,
    user,
    setIsLoggedIn,
    setActivePage,
    showToast,
    setIsGlobalSearchOpen,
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
          placeholder="Buscar contato, empresa, negócio..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button className="search-shortcut" onClick={() => setIsGlobalSearchOpen(true)} title="Abrir busca global">
          Ctrl K
        </button>
      </div>

      <div className="topbar-actions">
        <button className={`icon-btn ${isRefreshing ? 'refresh-spin' : ''}`} onClick={refreshApp} title="Atualizar" aria-label="Atualizar dados">
          <RefreshCw size={16} />
        </button>
        <button className="icon-btn" onClick={toggleTheme} title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'} aria-label="Alternar tema">
          {theme === 'dark' ? <Sun size={16} color="var(--accent)" /> : <Moon size={16} />}
        </button>

        <div style={{ position: 'relative' }}>
          <button
            className="icon-btn"
            title="Notificações"
            aria-label="Abrir notificações"
            onClick={() => setShowNotifications(open => !open)}
          >
            <Bell size={16} />
            <span className="notif-dot" />
          </button>
          {showNotifications && (
            <div className="topbar-popover">
              <div className="popover-title">Notificações</div>
              {[
                '3 tarefas vencem hoje',
                '2 leads aguardam follow-up',
                'Relatório semanal pronto',
              ].map(item => (
                <button
                  key={item}
                  className="popover-item"
                  onClick={() => {
                    setShowNotifications(false);
                    setActivePage(item.includes('tarefas') ? 'tasks' : item.includes('leads') ? 'contacts' : 'analytics');
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>
        <button className="quick-action-btn" onClick={() => setActiveModal('lead')}>
          <Plus size={15} />
          Novo Lead
        </button>

        <button className="user-pill" onClick={() => setActivePage('settings')} title="Abrir configurações do perfil">
          <div className="user-avatar" style={{ overflow: 'hidden' }}>
            {user.avatar ? <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : user.initials}
          </div>
          <span className="user-name">{user.name}</span>
        </button>

        <button
          className="icon-btn logout-btn"
          onClick={() => {
            showToast('Sessão encerrada.');
            setIsLoggedIn(false);
          }}
          title="Sair do sistema"
          aria-label="Sair do sistema"
        >
          <LogOut size={16} color="var(--danger)" />
        </button>


      </div>
    </header>
  );
}
