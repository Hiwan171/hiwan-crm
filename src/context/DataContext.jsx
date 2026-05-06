import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import * as mock from '../data/mockData';

const DataContext = createContext();

const normalizeCompanyKey = (value) => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .trim();

const parseCurrency = (value) => Number(String(value || '').replace(/\D/g, '')) || 0;
const formatCurrency = (value) => `R$ ${value.toLocaleString('pt-BR')}`;

const getInitials = (name) => String(name || '')
  .split(/\s+/)
  .filter(Boolean)
  .map(part => part[0])
  .join('')
  .toUpperCase()
  .slice(0, 2);

const makeCompanyId = (name) => `company-${normalizeCompanyKey(name).replace(/\s+/g, '-')}`;
const externalLeadApiUrl = import.meta.env.VITE_CRM_LEADS_API_URL || (import.meta.env.DEV ? 'http://127.0.0.1:5190/api/leads' : '');
const makeExternalContactId = (id) => `landing-contact-${id}`;
const makeExternalDealId = (id) => `landing-deal-${id}`;

const normalizeExternalLead = (lead) => {
  const id = String(lead.id || `lead-${Date.now()}`);
  return {
    id,
    company: String(lead.razao_social || lead.company || 'Empresa nao informada').trim(),
    name: String(lead.nome || lead.name || 'Contato do site').trim(),
    email: String(lead.email || '').trim(),
    phone: String(lead.telefone || lead.phone || '').trim(),
    city: String(lead.cidade || lead.city || '').trim(),
    segment: String(lead.segmento || lead.segment || '').trim(),
    source: String(lead.origem || lead.source || 'Landing Page Colenorte').trim(),
    receivedAt: lead.received_at || new Date().toISOString(),
  };
};

const getLatestDeal = (deals) => [...deals].sort((a, b) => {
  const first = new Date(a.stageUpdatedAt || 0).getTime();
  const second = new Date(b.stageUpdatedAt || 0).getTime();
  return second - first;
})[0] || deals[deals.length - 1];

const buildClosedPipelineCompanies = (pipeline, contacts, companyProfiles) => {
  const profilesByName = new Map(
    companyProfiles.map(company => [normalizeCompanyKey(company.name), company])
  );
  const dealsByCompany = new Map();

  (pipeline.fechado?.cards || []).forEach(card => {
    const companyName = String(card.company || '').trim();
    if (!companyName) return;

    const key = normalizeCompanyKey(companyName);
    const current = dealsByCompany.get(key) || { name: companyName, deals: [] };
    current.deals.push(card);
    dealsByCompany.set(key, current);
  });

  return Array.from(dealsByCompany.entries()).map(([key, group]) => {
    const profile = profilesByName.get(key) || {};
    const latestDeal = getLatestDeal(group.deals);
    const relatedContacts = contacts.filter(contact => normalizeCompanyKey(contact.company) === key);
    const primaryContact = relatedContacts[0];
    const revenueTotal = group.deals.reduce((sum, deal) => sum + parseCurrency(deal.value), 0);
    const city = latestDeal.city || profile.city || '';
    const state = latestDeal.state || profile.state || '';
    const address = latestDeal.address || profile.address || '';
    const normalizedProfileSize = normalizeCompanyKey(profile.size);
    const profileSize = normalizedProfileSize === 'medio' || normalizedProfileSize.includes('dio') ? '' : profile.size;

    return {
      ...profile,
      id: profile.id || makeCompanyId(group.name),
      name: group.name,
      sector: latestDeal.sector || profile.sector || 'Não informado',
      size: latestDeal.size || profileSize || 'Não informado',
      contacts: relatedContacts.length,
      deals: group.deals.length,
      revenue: formatCurrency(revenueTotal),
      value: formatCurrency(revenueTotal),
      status: 'Ativo',
      initials: profile.initials || getInitials(group.name),
      city,
      state,
      address,
      location: city ? `${city}${state ? `, ${state}` : ''}` : profile.location || '',
      contact: primaryContact?.name || latestDeal.owner || profile.contact || '',
      email: primaryContact?.email || profile.email || '',
      phone: primaryContact?.phone || profile.phone || '',
      owner: latestDeal.owner || profile.owner || '',
      source: latestDeal.source || profile.source || '',
      lastDealTitle: latestDeal.title,
      lastDealValue: latestDeal.value,
      lastClosedAt: latestDeal.stageUpdatedAt,
      closedDealIds: group.deals.map(deal => deal.id),
      closedDeals: group.deals.map(deal => ({
        id: deal.id,
        title: deal.title,
        value: deal.value,
        owner: deal.owner,
        source: deal.source,
        city: deal.city,
        state: deal.state,
        address: deal.address,
        stageUpdatedAt: deal.stageUpdatedAt,
      })),
      pipelineStage: 'fechado',
      favorite: profile.favorite || false,
    };
  });
};

const upsertCompanyProfile = (profiles, company) => {
  const key = normalizeCompanyKey(company.name);
  if (!key) return profiles;

  const exists = profiles.some(profile => normalizeCompanyKey(profile.name) === key || profile.id === company.id);
  if (exists) {
    return profiles.map(profile =>
      normalizeCompanyKey(profile.name) === key || profile.id === company.id
        ? { ...profile, ...company, name: company.name || profile.name }
        : profile
    );
  }

  return [{ ...company, id: company.id || makeCompanyId(company.name) }, ...profiles];
};

export function DataProvider({ children }) {
  // Helper to load from localStorage or default to mock
  const load = (key, defaultValue) => {
    const saved = localStorage.getItem(`hiwan_${key}`);
    if (!saved) return defaultValue;
    try {
      return JSON.parse(saved);
    } catch {
      return defaultValue;
    }
  };

  const nextNumericId = (items) =>
    Math.max(0, ...items.map(item => Number(item.id)).filter(Number.isFinite)) + 1;

  const normalizePipeline = (savedPipeline) => ({
    ...mock.mockPipeline,
    ...savedPipeline,
  });

  const [contacts, setContacts] = useState(() => load('contacts', mock.mockContacts.map(c => ({
    ...c,
    lastStageUpdate: c.lastStageUpdate || new Date().toISOString()
  }))));

  const [tasks, setTasks] = useState(() => load('tasks', mock.mockTasks));
  const [pipeline, setPipeline] = useState(() => normalizePipeline(load('pipeline', mock.mockPipeline)));
  const [companyProfiles, setCompanyProfiles] = useState(() => load('companies', []));
  const [contactActivities, setContactActivities] = useState(() => load('contactActivities', mock.mockContactActivities));
  const [theme, setTheme] = useState(() => localStorage.getItem('hiwan_theme') || 'dark');
  const [user, setUser] = useState(() => ({ id: 1, ...load('user', mock.mockUser) }));
  const [users, setUsers] = useState(() => load('users', [
    { id: 1, name: 'João Hiwan', email: 'joao@hiwan.com', role: 'Administrador', status: 'Ativo', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop' },
    { id: 2, name: 'Ana Rodrigues', email: 'ana@hiwan.com', role: 'Gestor', status: 'Ativo', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop' },
    { id: 3, name: 'Pedro Alves', email: 'pedro@hiwan.com', role: 'Vendedor', status: 'Ativo', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop' },
    { id: 4, name: 'Mariana Costa', email: 'mariana@hiwan.com', role: 'Vendedor', status: 'Pendente' },
  ]));

  const [automationRules, setAutomationRules] = useState(() => load('automationRules', [
    { id: 1, stage: 'Lead', days: 2, action: 'Entrar em contato' },
    { id: 2, stage: 'Proposta', days: 5, action: 'Realizar follow-up' },
    { id: 3, stage: 'Negociação', days: 3, action: 'Avançar negócio' },
  ]).map((rule, index) => ({ id: rule.id ?? index + 1, ...rule })));

  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('hiwan_auth') === 'true');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [confirmation, setConfirmation] = useState(null);
  const [isBootLoading, setIsBootLoading] = useState(true);
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [viewingItem, setViewingItem] = useState(null);
  const [activePage, setActivePage] = useState('dashboard');

  const companies = useMemo(
    () => buildClosedPipelineCompanies(pipeline, contacts, companyProfiles),
    [companyProfiles, contacts, pipeline]
  );

  const setCompanies = (updater) => {
    setCompanyProfiles(prevProfiles => {
      const closedCompanyNames = new Set(
        (pipeline.fechado?.cards || []).map(card => normalizeCompanyKey(card.company))
      );
      const visibleCompanies = buildClosedPipelineCompanies(pipeline, contacts, prevProfiles);
      const requestedCompanies = typeof updater === 'function' ? updater(visibleCompanies) : updater;
      const requestedList = Array.isArray(requestedCompanies) ? requestedCompanies : [];

      return requestedList
        .filter(company => closedCompanyNames.has(normalizeCompanyKey(company.name)))
        .reduce((profiles, company) => upsertCompanyProfile(profiles, company), prevProfiles)
        .filter(company => closedCompanyNames.has(normalizeCompanyKey(company.name)));
    });
  };

  // Persistence Effects
  useEffect(() => { localStorage.setItem('hiwan_contacts', JSON.stringify(contacts)); }, [contacts]);
  useEffect(() => { localStorage.setItem('hiwan_tasks', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem('hiwan_pipeline', JSON.stringify(pipeline)); }, [pipeline]);
  useEffect(() => {
    const closedCompanyNames = new Set(
      (pipeline.fechado?.cards || []).map(card => normalizeCompanyKey(card.company))
    );
    const alignedProfiles = companyProfiles.filter(company =>
      closedCompanyNames.has(normalizeCompanyKey(company.name))
    );
    localStorage.setItem('hiwan_companies', JSON.stringify(alignedProfiles));
  }, [companyProfiles, pipeline]);
  useEffect(() => { localStorage.setItem('hiwan_contactActivities', JSON.stringify(contactActivities)); }, [contactActivities]);
  useEffect(() => { localStorage.setItem('hiwan_user', JSON.stringify(user)); }, [user]);
  useEffect(() => { localStorage.setItem('hiwan_users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('hiwan_automationRules', JSON.stringify(automationRules)); }, [automationRules]);
  useEffect(() => { localStorage.setItem('hiwan_auth', isLoggedIn.toString()); }, [isLoggedIn]);

  useEffect(() => {
    const timer = setTimeout(() => setIsBootLoading(false), 520);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => { 
    localStorage.setItem('hiwan_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const dismissToast = (id) => {
    setToasts(prev => prev.filter(item => item.id !== id));
    setToast(current => current?.id === id ? null : current);
  };

  const showToast = (message, type = 'info', action = null) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const nextToast = { id, message, type, action };
    setToast(nextToast);
    setToasts(prev => [...prev, nextToast].slice(-4));
    setTimeout(() => {
      setToast(current => current?.id === id ? null : current);
      setToasts(prev => prev.filter(item => item.id !== id));
    }, action ? 6200 : 3400);
  };

  const importExternalLead = useCallback((rawLead) => {
    const lead = normalizeExternalLead(rawLead);
    const contactId = makeExternalContactId(lead.id);
    const dealId = makeExternalDealId(lead.id);
    const importedAt = new Date().toISOString();
    const initials = getInitials(lead.name);

    setContacts(prev => {
      const exists = prev.some(contact =>
        contact.externalLeadId === lead.id ||
        contact.id === contactId ||
        (
          normalizeCompanyKey(contact.company) === normalizeCompanyKey(lead.company) &&
          normalizeCompanyKey(contact.email) === normalizeCompanyKey(lead.email)
        )
      );

      if (exists) return prev;

      return [{
        id: contactId,
        name: lead.name,
        company: lead.company,
        email: lead.email,
        phone: lead.phone,
        status: 'Lead',
        value: 'R$ 0',
        tag: 'Novo',
        initials,
        lastContact: 'Agora mesmo',
        lastStageUpdate: importedAt,
        source: lead.source,
        city: lead.city,
        segment: lead.segment,
        externalLeadId: lead.id,
      }, ...prev];
    });

    setPipeline(prev => {
      const leadStage = prev.lead || { title: 'Lead', color: '#9CA3AF', cards: [] };
      const exists = Object.values(prev).some(stage =>
        (stage.cards || []).some(card => card.externalLeadId === lead.id || card.id === dealId)
      );

      if (exists) return prev;

      const deal = {
        id: dealId,
        title: `Lead do site - ${lead.company}`,
        company: lead.company,
        value: 'R$ 0',
        owner: user.name || 'Equipe Comercial',
        daysIn: 0,
        tag: 'Novo',
        probability: 15,
        nextStep: 'Entrar em contato',
        stageUpdatedAt: importedAt,
        source: lead.source,
        city: lead.city,
        state: '',
        sector: lead.segment,
        externalLeadId: lead.id,
      };

      return {
        ...prev,
        lead: {
          ...leadStage,
          cards: [deal, ...leadStage.cards],
        },
      };
    });

    setContactActivities(prev => {
      if (prev.some(activity => activity.externalLeadId === lead.id)) return prev;

      return [{
        id: `landing-activity-${lead.id}`,
        contactId,
        contactName: lead.name,
        company: lead.company,
        dealId,
        type: 'new',
        title: 'Lead recebido da landing page',
        description: `Lead recebido pelo formulario do site. Segmento: ${lead.segment || 'Nao informado'}.`,
        author: 'Integracao Colenorte',
        createdAt: importedAt,
        externalLeadId: lead.id,
      }, ...prev];
    });

    return lead.id;
  }, [user.name]);

  useEffect(() => {
    if (!externalLeadApiUrl) return undefined;

    let stopped = false;

    const importPendingLeads = async () => {
      try {
        const response = await fetch(externalLeadApiUrl, { cache: 'no-store' });
        if (!response.ok) return;

        const data = await response.json();
        const leads = Array.isArray(data.leads) ? data.leads : [];

        for (const lead of leads) {
          if (stopped) return;
          importExternalLead(lead);
        }
      } catch {
        // The local inbox server may be offline while the CRM is being used standalone.
      }
    };

    importPendingLeads();
    const interval = setInterval(importPendingLeads, 5000);

    return () => {
      stopped = true;
      clearInterval(interval);
    };
  }, [importExternalLead]);

  const confirmAction = ({
    title = 'Confirmar acao',
    message,
    confirmLabel = 'Confirmar',
    cancelLabel = 'Cancelar',
    danger = false,
    onConfirm,
  }) => {
    setConfirmation({ title, message, confirmLabel, cancelLabel, danger, onConfirm });
  };

  const closeConfirmation = () => setConfirmation(null);

  const runConfirmedAction = () => {
    if (confirmation?.onConfirm) confirmation.onConfirm();
    closeConfirmation();
  };

  const refreshApp = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      showToast('Dados atualizados com sucesso.');
    }, 900);
  };

  const toggleFavorite = (type, id) => {
    const setters = { contacts: setContacts, companies: setCompanies };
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
      id: nextNumericId(contacts),
      ...newContact,
      initials: newContact.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
      lastContact: 'Agora mesmo'
    };
    setContacts([contact, ...contacts]);
    
    const newDeal = {
      id: `c${Math.random()}`,
      title: `Proposta – ${newContact.company}`,
      company: newContact.company,
      value: 'R$ 0',
      owner: 'João Hiwan',
      daysIn: 0,
      tag: 'Novo',
      probability: 15,
      nextStep: 'Qualificar necessidade',
      stageUpdatedAt: new Date().toISOString(),
    };
    
    setPipeline(prev => ({
      ...prev,
      lead: {
        ...prev.lead,
        cards: [newDeal, ...prev.lead.cards]
      }
    }));

    setContactActivities(prev => [{
      id: nextNumericId(prev),
      contactId: contact.id,
      contactName: contact.name,
      company: contact.company,
      type: 'new',
      title: 'Contato criado',
      description: 'Novo contato cadastrado e oportunidade inicial criada no pipeline.',
      author: user.name,
      createdAt: new Date().toISOString(),
    }, ...prev]);
  };

  const addDeal = (newDeal) => {
    const deal = {
      id: `deal-${Date.now()}`,
      title: newDeal.title || `Proposta – ${newDeal.company || 'Novo negócio'}`,
      company: newDeal.company || 'Empresa não informada',
      value: newDeal.value || 'R$ 0',
      owner: newDeal.owner || user.name,
      daysIn: Number(newDeal.daysIn) || 0,
      tag: newDeal.tag || 'Novo',
      probability: Number(newDeal.probability) || 15,
      nextStep: newDeal.nextStep || 'Qualificar necessidade',
      stageUpdatedAt: new Date().toISOString(),
      address: newDeal.address || '',
      city: newDeal.city || '',
      state: newDeal.state || '',
    };

    setPipeline(prev => ({
      ...prev,
      lead: {
        ...prev.lead,
        cards: [deal, ...prev.lead.cards],
      },
    }));

    const relatedContact = contacts.find(contact => contact.company === deal.company);
    if (relatedContact) {
      setContactActivities(prev => [{
        id: nextNumericId(prev),
        contactId: relatedContact.id,
        contactName: relatedContact.name,
        company: relatedContact.company,
        dealId: deal.id,
        type: 'deal',
        title: 'Novo negócio criado',
        description: `${deal.title} entrou no pipeline com valor de ${deal.value}.`,
        author: user.name,
        createdAt: new Date().toISOString(),
      }, ...prev]);
    }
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

    const probabilityByStage = {
      lead: 15, qualificado: 35, proposta: 55, negociacao: 78, fechado: 100, perdido: 0,
    };
    const movedCard = {
      ...card,
      probability: probabilityByStage[toCol] ?? card.probability,
      daysIn: 0,
      stageUpdatedAt: new Date().toISOString(),
      tag: toCol === 'fechado' ? 'Fechado' : card.tag,
    };

    setPipeline(prev => ({
      ...prev,
      [fromCol]: { ...prev[fromCol], cards: prev[fromCol].cards.filter(c => c.id !== cardId) },
      [toCol]: { ...prev[toCol], cards: [...prev[toCol].cards, movedCard] },
    }));

    if (toCol === 'fechado') {
      const companyExists = false;
      const companyKey = normalizeCompanyKey(card.company);
      const relatedContact = contacts.find(c => normalizeCompanyKey(c.company) === companyKey);
      
      if (!companyExists) {
        const newCompany = {
          id: makeCompanyId(card.company),
          name: card.company,
          sector: card.sector || 'Não informado',
          status: 'Ativo',
          value: card.value,
          rating: 5,
          contact: card.owner,
          email: relatedContact?.email || '',
          phone: relatedContact?.phone || '',
          website: '',
          location: card.city ? `${card.city}, ${card.state}` : '',
          address: card.address || '',
          city: card.city || '',
          state: card.state || '',
          size: 'Médio',
          foundation: 'Há 5 anos',
          lastActivity: 'Hoje',
          favorite: false,
          initials: card.company.slice(0, 2).toUpperCase(),
          description: `A ${card.company} é um dos principais players no setor de ${card.sector || 'Tecnologia'}.`
        };
        newCompany.description = '';
        newCompany.foundation = '';
        newCompany.size = card.size || '';
        setCompanyProfiles(prev => upsertCompanyProfile(prev, newCompany));
        showToast(`${card.company} convertida em cliente com perfil completo!`, 'success');
      }

      setContacts(prev => prev.map(contact =>
        normalizeCompanyKey(contact.company) === companyKey
          ? { ...contact, status: 'Cliente', value: movedCard.value, lastStageUpdate: new Date().toISOString() }
          : contact
      ));
    }

    const relatedContact = contacts.find(contact => contact.company === card.company);
    if (relatedContact) {
      setContactActivities(prev => [{
        id: nextNumericId(prev),
        contactId: relatedContact.id,
        contactName: relatedContact.name,
        company: relatedContact.company,
        dealId: card.id,
        type: toCol === 'fechado' ? 'won' : toCol === 'perdido' ? 'lost' : 'stage',
        title: `Negócio movido para ${pipeline[toCol].title}`,
        description: `${card.title} saiu de ${pipeline[fromCol].title} para ${pipeline[toCol].title}.`,
        author: user.name,
        createdAt: new Date().toISOString(),
      }, ...prev]);
    }
  };

  const logContactActivity = ({ contactId, contactName, company, dealId, type = 'note', title, description }) => {
    const contact = contacts.find(item => item.id === contactId || item.name === contactName || item.company === company);
    const activity = {
      id: nextNumericId(contactActivities),
      contactId: contact?.id || contactId,
      contactName: contact?.name || contactName || 'Contato não vinculado',
      company: contact?.company || company || '',
      dealId,
      type,
      title,
      description,
      author: user.name,
      createdAt: new Date().toISOString(),
    };
    setContactActivities(prev => [activity, ...prev]);
    if (contact?.id) {
      setContacts(prev => prev.map(item => item.id === contact.id ? {
        ...item, lastContact: 'Agora mesmo', lastStageUpdate: new Date().toISOString(),
      } : item));
    }
    return activity;
  };

  const createFollowUpTask = ({ contactName, company, title, due, priority = 'Média', type = 'task' }) => {
    const task = { id: nextNumericId(tasks), title, contact: contactName || company, due, priority, status: 'Pendente', type };
    setTasks(prev => [task, ...prev]);
    return task;
  };

  const deleteItem = (type, id) => {
    const setters = { contacts: setContacts, companies: setCompanies, tasks: setTasks, users: setUsers, automationRules: setAutomationRules };
    const setter = setters[type];
    if (setter) setter(prev => prev.filter(item => item.id !== id));
    if (type === 'pipeline') {
      setPipeline(prev => {
        const newPipeline = {};
        Object.keys(prev).forEach(key => {
          newPipeline[key] = { ...prev[key], cards: prev[key].cards.filter(c => c.id !== id) };
        });
        return newPipeline;
      });
    }
  };

  const restoreItem = (type, item) => {
    const setters = { contacts: setContacts, companies: setCompanies, tasks: setTasks, users: setUsers, automationRules: setAutomationRules };
    const setter = setters[type];
    if (setter) setter(prev => prev.some(existing => existing.id === item.id) ? prev : [item, ...prev]);
  };

  const deleteWithUndo = (type, item, label = 'Registro') => {
    deleteItem(type, item.id);
    showToast(`${label} removido.`, 'warning', { label: 'Desfazer', onClick: () => restoreItem(type, item) });
  };

  const openEditModal = (type, item) => {
    setEditingItem(item);
    setActiveModal(type);
  };

  const updateItem = (type, updatedItem) => {
    if (type === 'pipeline' || type === 'lead' || type === 'deal') {
      setPipeline(prev => {
        const newPipeline = { ...prev };
        Object.keys(newPipeline).forEach(key => {
          newPipeline[key] = { ...newPipeline[key], cards: newPipeline[key].cards.map(c => c.id === updatedItem.id ? updatedItem : c) };
        });
        return newPipeline;
      });
      return;
    }
    if (type === 'companies') {
      setCompanyProfiles(prev => upsertCompanyProfile(prev, updatedItem));
      return;
    }
    const setters = { contacts: setContacts, companies: setCompanies, tasks: setTasks, users: setUsers, automationRules: setAutomationRules };
    const setter = setters[type];
    if (setter) setter(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
  };

  const deleteUser = (id) => setUsers(prev => prev.filter(u => u.id !== id));

  return (
    <DataContext.Provider value={{
      contacts, setContacts, contactActivities, setContactActivities, tasks, setTasks, pipeline, setPipeline, companies, setCompanies,
      searchQuery, setSearchQuery, theme, toggleTheme, kpis, isRefreshing, refreshApp, toast, toasts, showToast, dismissToast,
      confirmation, confirmAction, closeConfirmation, runConfirmedAction, isBootLoading, isGlobalSearchOpen, setIsGlobalSearchOpen,
      activeModal, setActiveModal, editingItem, setEditingItem, addContact, addDeal, logContactActivity, createFollowUpTask,
      updateTaskStatus, moveDeal, toggleFavorite, deleteItem, deleteWithUndo, openEditModal, updateItem, user, setUser, users, setUsers,
      deleteUser, isLoggedIn, setIsLoggedIn, viewingItem, setViewingItem, activePage, setActivePage, automationRules, setAutomationRules
    }}>
      {children}
    </DataContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useData = () => useContext(DataContext);
