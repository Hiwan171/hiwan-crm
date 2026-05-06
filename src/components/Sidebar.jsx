import { useState } from 'react';
import { useData } from '../context/DataContext';

import {
  LayoutDashboard, Users, Building2, Briefcase, CheckSquare,
  Calendar, BarChart3, Settings, ChevronLeft, ChevronRight,
  LogOut, Zap,
} from 'lucide-react';

const NAV = [
  {
    group: 'Principal',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    group: 'Relacionamento',
    items: [
      { id: 'contacts', label: 'Contatos', icon: Users, badge: 8 },
      { id: 'companies', label: 'Empresas', icon: Building2 },
      { id: 'pipeline', label: 'Pipeline', icon: Briefcase },
    ],
  },
  {
    group: 'Produtividade',
    items: [
      { id: 'tasks', label: 'Tarefas', icon: CheckSquare, badge: 3 },
      { id: 'calendar', label: 'Agenda', icon: Calendar },
    ],
  },
  {
    group: 'Análises',
    items: [
      { id: 'analytics', label: 'Relatórios', icon: BarChart3 },
    ],
  },
  {
    group: 'Sistema',
    items: [
      { id: 'users', label: 'Usuários', icon: Users },
      { id: 'settings', label: 'Configurações', icon: Settings },
    ],

  },
];

export default function Sidebar() {
  const { user, setIsLoggedIn, activePage, setActivePage, showToast } = useData();

  const [collapsed, setCollapsed] = useState(false);



  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Zap size={20} color="white" fill="white" />
        </div>
        {!collapsed && (
          <span className="sidebar-logo-text">Hiwan <span>CRM</span></span>
        )}
      </div>

      <nav className="sidebar-nav">
        {NAV.map(group => (
          <div className="nav-group" key={group.group}>
            {!collapsed && (
              <div className="nav-group-label">{group.group}</div>
            )}
            {group.items.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                  onClick={() => setActivePage(item.id)}
                  title={collapsed ? item.label : ''}

                >
                  <Icon size={18} className="nav-icon" />
                  {!collapsed && <span>{item.label}</span>}
                  {!collapsed && item.badge && (
                    <span className="nav-badge">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        {!collapsed && (
          <div className="nav-item" style={{ marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="avatar avatar-sm" style={{ overflow: 'hidden' }}>
                {user.avatar ? <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : user.initials}
              </div>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>{user.name}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{user.role}</div>
              </div>
            </div>
            <button 
              onClick={() => {
                showToast('Sessão encerrada.');
                setIsLoggedIn(false);
              }}
              title="Sair"
              aria-label="Sair do sistema"
              style={{ background: 'none', border: 'none', color: 'var(--danger)', opacity: 0.7, cursor: 'pointer', padding: 4 }}
              onMouseEnter={e => e.currentTarget.style.opacity = 1}
              onMouseLeave={e => e.currentTarget.style.opacity = 0.7}
            >
              <LogOut size={16} />
            </button>
          </div>
        )}


        <button
          className="nav-item"
          onClick={() => setCollapsed(c => !c)}
          title={collapsed ? 'Expandir' : 'Recolher'}
          aria-label={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
        >
          {collapsed
            ? <ChevronRight size={18} className="nav-icon" />
            : <><ChevronLeft size={18} className="nav-icon" /><span>Recolher</span></>
          }
        </button>


      </div>

    </aside>
  );
}
