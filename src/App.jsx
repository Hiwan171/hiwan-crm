import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight, BarChart3, Briefcase, Building2, CalendarDays, CheckSquare,
  ContactRound, LayoutDashboard, Search, Settings as SettingsIcon, Users, X
} from 'lucide-react';
import Login from './pages/Login';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './pages/Dashboard';
import Contacts from './pages/Contacts';
import Companies from './pages/Companies';
import Pipeline from './pages/Pipeline';
import Tasks from './pages/Tasks';
import CalendarPage from './pages/Calendar';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import CompanyProfile from './pages/CompanyProfile';
import ContactProfile from './pages/ContactProfile';

import UserProfile from './pages/UserProfile';
import UsersPage from './pages/Users';

import { NewLeadModal } from './components/Modal';


import { DataProvider, useData } from './context/DataContext';
import { motion, AnimatePresence } from 'framer-motion';


const PAGES = {
  dashboard: Dashboard,
  contacts: Contacts,
  companies: Companies,
  pipeline: Pipeline,
  tasks: Tasks,
  calendar: CalendarPage,
  analytics: Analytics,
  settings: Settings,
  company_profile: CompanyProfile,
  contact_profile: ContactProfile,

  users: UsersPage,
  user_profile: UserProfile,
};




const PageWrapper = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.3 }}
    style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}
  >
    {children}
  </motion.div>
);

const PAGE_RESULTS = [
  { page: 'dashboard', title: 'Dashboard', type: 'Menu', description: 'Indicadores gerais', icon: LayoutDashboard },
  { page: 'contacts', title: 'Contatos', type: 'Menu', description: 'Base de leads e clientes', icon: ContactRound },
  { page: 'companies', title: 'Empresas', type: 'Menu', description: 'Contas e perfil de empresas', icon: Building2 },
  { page: 'pipeline', title: 'Pipeline', type: 'Menu', description: 'Negocios e forecast comercial', icon: Briefcase },
  { page: 'tasks', title: 'Tarefas', type: 'Menu', description: 'Follow-ups e atividades', icon: CheckSquare },
  { page: 'calendar', title: 'Agenda', type: 'Menu', description: 'Compromissos e vencimentos', icon: CalendarDays },
  { page: 'analytics', title: 'Relatorios', type: 'Menu', description: 'Analises e performance', icon: BarChart3 },
  { page: 'users', title: 'Usuarios', type: 'Menu', description: 'Equipe e permissoes', icon: Users },
  { page: 'settings', title: 'Configuracoes', type: 'Menu', description: 'Preferencias do CRM', icon: SettingsIcon },
];

const ToastStack = ({ toasts, onDismiss }) => (
  <div className="toast-stack" aria-live="polite" aria-atomic="false">
    {toasts.map(toast => (
      <div className={`app-toast app-toast-${toast.type}`} role="status" key={toast.id}>
        <span>{toast.message}</span>
        {toast.action && (
          <button
            className="toast-action"
            onClick={() => {
              toast.action.onClick?.();
              onDismiss(toast.id);
            }}
          >
            {toast.action.label}
          </button>
        )}
      </div>
    ))}
  </div>
);

const ConfirmDialog = ({ confirmation, onCancel, onConfirm }) => {
  if (!confirmation) return null;

  return (
    <div className="confirm-overlay" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="confirm-panel">
        <div>
          <h2 id="confirm-title">{confirmation.title}</h2>
          <p>{confirmation.message}</p>
        </div>
        <div className="confirm-actions">
          <button className="btn btn-ghost" onClick={onCancel}>{confirmation.cancelLabel}</button>
          <button className={`btn ${confirmation.danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>
            {confirmation.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

const AppSkeleton = () => (
  <div className="page-content">
    <div className="skeleton-header">
      <div>
        <div className="skeleton-line skeleton-title" />
        <div className="skeleton-line skeleton-subtitle" />
      </div>
      <div className="skeleton-button" />
    </div>
    <div className="skeleton-grid">
      {Array.from({ length: 4 }).map((_, index) => <div className="skeleton-card" key={index} />)}
    </div>
    <div className="skeleton-table">
      {Array.from({ length: 6 }).map((_, index) => <div className="skeleton-row" key={index} />)}
    </div>
  </div>
);

function GlobalSearch() {
  const {
    contacts, companies, tasks, pipeline, users,
    isGlobalSearchOpen, setIsGlobalSearchOpen,
    setActivePage, setSearchQuery,
  } = useData();
  const [query, setQuery] = useState('');
  const closeSearch = () => {
    setQuery('');
    setIsGlobalSearchOpen(false);
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setQuery('');
        setIsGlobalSearchOpen(true);
      }
      if (event.key === 'Escape') {
        setQuery('');
        setIsGlobalSearchOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsGlobalSearchOpen]);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const deals = Object.values(pipeline).flatMap(stage =>
      stage.cards.map(card => ({
        page: 'pipeline',
        search: '',
        title: card.title,
        type: 'Negocio',
        description: `${card.company} - ${stage.title}`,
        icon: Briefcase,
      }))
    );

    const items = [
      ...PAGE_RESULTS,
      ...contacts.map(contact => ({
        page: 'contacts',
        search: contact.name,
        title: contact.name,
        type: 'Contato',
        description: `${contact.company} - ${contact.status}`,
        icon: ContactRound,
      })),
      ...companies.map(company => ({
        page: 'companies',
        search: company.name,
        title: company.name,
        type: 'Empresa',
        description: `${company.sector} - ${company.status}`,
        icon: Building2,
      })),
      ...tasks.map(task => ({
        page: 'tasks',
        search: task.title,
        title: task.title,
        type: 'Tarefa',
        description: `${task.contact} - ${task.status}`,
        icon: CheckSquare,
      })),
      ...users.map(member => ({
        page: 'users',
        search: member.name,
        title: member.name,
        type: 'Usuario',
        description: `${member.role} - ${member.status}`,
        icon: Users,
      })),
      ...deals,
    ];

    if (!normalized) return items.slice(0, 10);

    return items
      .filter(item => `${item.title} ${item.type} ${item.description}`.toLowerCase().includes(normalized))
      .slice(0, 12);
  }, [companies, contacts, pipeline, query, tasks, users]);

  const selectResult = (result) => {
    setActivePage(result.page);
    setSearchQuery(result.type === 'Menu' ? '' : result.search ?? result.title);
    closeSearch();
  };

  if (!isGlobalSearchOpen) return null;

  return (
    <div className="global-search-overlay" role="dialog" aria-modal="true" aria-label="Busca global">
      <div className="global-search-panel">
        <div className="global-search-input">
          <Search size={18} />
          <input
            autoFocus
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Buscar menus, contatos, empresas, tarefas..."
          />
          <button className="icon-btn" onClick={closeSearch} title="Fechar busca" aria-label="Fechar busca">
            <X size={16} />
          </button>
        </div>
        <div className="global-search-results">
          {results.length === 0 ? (
            <div className="empty-state premium-empty">
              <strong>Nenhum resultado encontrado</strong>
              <span>Tente buscar por contato, empresa, tarefa ou menu.</span>
            </div>
          ) : results.map(result => {
            const Icon = result.icon;
            return (
              <button className="global-search-result" key={`${result.type}-${result.title}-${result.description}`} onClick={() => selectResult(result)}>
                <div className="global-search-icon"><Icon size={16} /></div>
                <div>
                  <strong>{result.title}</strong>
                  <span>{result.type} - {result.description}</span>
                </div>
                <ArrowRight size={15} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <DataProvider>
      <AppContent />
    </DataProvider>
  );
}

function AppContent() {
  const {
    activeModal, setActiveModal, isLoggedIn, setIsLoggedIn, activePage, setActivePage,
    toasts, dismissToast, confirmation, closeConfirmation, runConfirmedAction, isBootLoading,
  } = useData();


  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }


  const PageComponent = PAGES[activePage] || Dashboard;

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Topbar activePage={activePage} />

        <AnimatePresence mode="wait">
          <PageWrapper key={activePage}>
            {isBootLoading ? (
              <AppSkeleton />
            ) : activePage === 'company_profile' ? (
              <CompanyProfile onBack={() => setActivePage('companies')} />
            ) : activePage === 'contact_profile' ? (
              <ContactProfile onBack={() => setActivePage('contacts')} />
            ) : activePage === 'user_profile' ? (

              <UserProfile onBack={() => setActivePage('users')} />
            ) : (
              <PageComponent />
            )}

          </PageWrapper>
        </AnimatePresence>

      </div>
      <GlobalSearch />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
      <ConfirmDialog confirmation={confirmation} onCancel={closeConfirmation} onConfirm={runConfirmedAction} />
      {activeModal && <NewLeadModal type={activeModal} onClose={() => setActiveModal(null)} />}
    </div>
  );
}

