import React, { createContext, useContext, useState, useEffect } from 'react';
import * as mock from '../data/mockData';

const DataContext = createContext();

export function DataProvider({ children }) {
  // Helper to load from localStorage or default to mock
  const load = (key, defaultValue) => {
    const saved = localStorage.getItem(`hiwan_${key}`);
    return saved ? JSON.parse(saved) : defaultValue;
  };

  const [contacts, setContacts] = useState(() => load('contacts', mock.mockContacts.map(c => ({
    ...c,
    lastStageUpdate: c.lastStageUpdate || new Date().toISOString()
  }))));

  const [tasks, setTasks] = useState(() => load('tasks', mock.mockTasks));
  const [pipeline, setPipeline] = useState(() => load('pipeline', mock.mockPipeline));
  const [companies, setCompanies] = useState(() => load('companies', mock.mockCompanies));
  const [theme, setTheme] = useState(() => localStorage.getItem('hiwan_theme') || 'dark');
  const [user, setUser] = useState(() => load('user', mock.mockUser));
  const [users, setUsers] = useState(() => load('users', [
    { id: 1, name: 'João Hiwan', email: 'joao@hiwan.com', role: 'Administrador', status: 'Ativo', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop' },
    { id: 2, name: 'Ana Rodrigues', email: 'ana@hiwan.com', role: 'Gestor', status: 'Ativo', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop' },
    { id: 3, name: 'Pedro Alves', email: 'pedro@hiwan.com', role: 'Vendedor', status: 'Ativo', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop' },
    { id: 4, name: 'Mariana Costa', email: 'mariana@hiwan.com', role: 'Vendedor', status: 'Pendente' },
  ]));

  const [automationRules, setAutomationRules] = useState(() => load('automationRules', [
    { stage: 'Lead', days: 2, action: 'Entrar em contato' },
    { stage: 'Proposta', days: 5, action: 'Realizar follow-up' },
    { stage: 'Negociação', days: 3, action: 'Avançar negócio' },
  ]));


  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('hiwan_auth') === 'true');

  
  const [searchQuery, setSearchQuery] = useState('');

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'lead', 'contact', 'company', 'task'
  const [editingItem, setEditingItem] = useState(null);
  const [viewingItem, setViewingItem] = useState(null);
  const [activePage, setActivePage] = useState('dashboard');



  // Persistence Effects
  useEffect(() => { localStorage.setItem('hiwan_contacts', JSON.stringify(contacts)); }, [contacts]);
  useEffect(() => { localStorage.setItem('hiwan_tasks', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem('hiwan_pipeline', JSON.stringify(pipeline)); }, [pipeline]);
  useEffect(() => { localStorage.setItem('hiwan_companies', JSON.stringify(companies)); }, [companies]);
  useEffect(() => { localStorage.setItem('hiwan_user', JSON.stringify(user)); }, [user]);
  useEffect(() => { localStorage.setItem('hiwan_users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('automationRules', JSON.stringify(automationRules)); }, [automationRules]);
  useEffect(() => { localStorage.setItem('hiwan_auth', isLoggedIn.toString()); }, [isLoggedIn]);

  useEffect(() => { 
    localStorage.setItem('hiwan_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);


  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const refreshApp = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1500);
  };

  const toggleFavorite = (type, id) => {
    const setters = {
      contacts: setContacts,
      companies: setCompanies,
    };
    const setter = setters[type];
    if (setter) {
      setter(prev => prev.map(item => item.id === id ? { ...item, favorite: !item.favorite } : item));
    }
  };


  const kpis = [
    { id: 1, label: 'Total de Leads', value: contacts.length.toLocaleString('pt-BR'), change: '+12.4%', up: true, icon: 'Users', color: '#FF6B2B', bg: 'rgba(255,107,43,0.12)' },
    { id: 2, label: 'Receita do Mês', value: 'R$ 284.590', change: '+8.7%', up: true, icon: 'TrendingUp', color: '#22C55E', bg: 'rgba(34,197,94,0.12)' },
    { id: 3, label: 'Negócios Ativos', value: Object.values(pipeline).reduce((s, c) => s + c.cards.length, 0), change: '+5.2%', up: true, icon: 'Briefcase', color: '#3B82F6', bg: 'rgba(59,130,246,0.12)' },
    { id: 4, label: 'Taxa de Conversão', value: '24.6%', change: '-1.3%', up: false, icon: 'Target', color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
  ];

  const addContact = (newContact) => {
    const contact = {
      id: contacts.length + 1,
      ...newContact,
      initials: newContact.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
      lastContact: 'Agora mesmo'
    };
    setContacts([contact, ...contacts]);
    
    // Also add as a lead in pipeline if relevant
    const newDeal = {
      id: `c${Math.random()}`,
      title: `Proposta – ${newContact.company}`,
      company: newContact.company,
      value: 'R$ 0',
      owner: 'João Hiwan',
      daysIn: 0,
      tag: 'Novo'
    };
    
    setPipeline(prev => ({
      ...prev,
      lead: {
        ...prev.lead,
        cards: [newDeal, ...prev.lead.cards]
      }
    }));
  };

  const updateTaskStatus = (id) => {
    setTasks(prev => prev.map(t => t.id === id 
      ? { ...t, status: t.status === 'Concluída' ? 'Pendente' : 'Concluída' } 
      : t
    ));
  };

  const moveDeal = (cardId, fromCol, toCol) => {
    if (fromCol === toCol) return;
    
    const card = pipeline[fromCol].cards.find(c => c.id === cardId);
    if (!card) return;

    setPipeline(prev => ({
      ...prev,
      [fromCol]: { ...prev[fromCol], cards: prev[fromCol].cards.filter(c => c.id !== cardId) },
      [toCol]: { ...prev[toCol], cards: [...prev[toCol].cards, card] },
    }));
  };

  const deleteItem = (type, id) => {
    const setters = {
      contacts: setContacts,
      companies: setCompanies,
      tasks: setTasks,
    };
    const setter = setters[type];
    if (setter) {
      setter(prev => prev.filter(item => item.id !== id));
    }
    
    // For pipeline
    if (type === 'pipeline') {
      setPipeline(prev => {
        const newPipeline = { ...prev };
        Object.keys(newPipeline).forEach(key => {
          newPipeline[key].cards = newPipeline[key].cards.filter(c => c.id !== id);
        });
        return newPipeline;
      });
    }
  };

  const openEditModal = (type, item) => {
    setEditingItem(item);
    setActiveModal(type);
  };

  const updateItem = (type, updatedItem) => {
    const setters = {
      contacts: setContacts,
      companies: setCompanies,
      tasks: setTasks,
    };
    const setter = setters[type];
    if (setter) {
      setter(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
    }
    
    // For pipeline
    if (type === 'pipeline' || type === 'lead') {
      setPipeline(prev => {
        const newPipeline = { ...prev };
        Object.keys(newPipeline).forEach(key => {
          newPipeline[key].cards = newPipeline[key].cards.map(c => c.id === updatedItem.id ? updatedItem : c);
        });
        return newPipeline;
      });
    }
  };
  const deleteUser = (id) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };



  return (
    <DataContext.Provider value={{
      contacts, setContacts,
      tasks, setTasks,
      pipeline, setPipeline,
      companies, setCompanies,
      searchQuery, setSearchQuery,
      theme, toggleTheme,
      kpis,
      isRefreshing, refreshApp,
      activeModal, setActiveModal,
      editingItem, setEditingItem,
      addContact,
      updateTaskStatus,
      moveDeal,
      toggleFavorite,
      deleteItem,
      openEditModal,
      updateItem,
      user, setUser,
      users, setUsers,
      deleteUser,
      isLoggedIn, setIsLoggedIn,

      viewingItem, setViewingItem,
      activePage, setActivePage,
      automationRules, setAutomationRules
    }}>







      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
