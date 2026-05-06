// Dados mockados completos para o Hiwan CRM
export const mockUser = {
  id: 1,
  name: 'João Hiwan',
  email: 'joao@hiwancrm.com',
  role: 'Administrador',
  initials: 'JH',
};

export const mockKPIs = [
  { id: 1, label: 'Total de Leads', value: '3.847', change: '+12.4%', up: true, icon: 'Users', color: '#FF6B2B', bg: 'rgba(255,107,43,0.12)' },
  { id: 2, label: 'Receita do Mês', value: 'R$ 284.590', change: '+8.7%', up: true, icon: 'TrendingUp', color: '#22C55E', bg: 'rgba(34,197,94,0.12)' },
  { id: 3, label: 'Negócios Fechados', value: '142', change: '+5.2%', up: true, icon: 'Briefcase', color: '#3B82F6', bg: 'rgba(59,130,246,0.12)' },
  { id: 4, label: 'Taxa de Conversão', value: '24.6%', change: '-1.3%', up: false, icon: 'Target', color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
];

export const mockRevenueData = [
  { mes: 'Jan', receita: 120000, leads: 280, meta: 150000 },
  { mes: 'Fev', receita: 145000, leads: 310, meta: 150000 },
  { mes: 'Mar', receita: 132000, leads: 295, meta: 160000 },
  { mes: 'Abr', receita: 178000, leads: 380, meta: 160000 },
  { mes: 'Mai', receita: 165000, leads: 350, meta: 170000 },
  { mes: 'Jun', receita: 195000, leads: 420, meta: 170000 },
  { mes: 'Jul', receita: 210000, leads: 460, meta: 190000 },
  { mes: 'Ago', receita: 198000, leads: 440, meta: 190000 },
  { mes: 'Set', receita: 225000, leads: 490, meta: 200000 },
  { mes: 'Out', receita: 248000, leads: 520, meta: 200000 },
  { mes: 'Nov', receita: 267000, leads: 560, meta: 220000 },
  { mes: 'Dez', receita: 284590, leads: 590, meta: 220000 },
];

export const mockFunnelData = [
  { stage: 'Leads', value: 3847, amount: 1420000, color: '#FF6B2B' },
  { stage: 'Qualificados', value: 2104, amount: 890000, color: '#F59E0B' },
  { stage: 'Proposta', value: 876, amount: 450000, color: '#3B82F6' },
  { stage: 'Negociação', value: 412, amount: 280000, color: '#8B5CF6' },
  { stage: 'Fechados', value: 142, amount: 154000, color: '#22C55E' },
];


export const mockCategoryData = [
  { categoria: 'Software', valor: 94000 },
  { categoria: 'Hardware', valor: 67000 },
  { categoria: 'Serviços', valor: 52000 },
  { categoria: 'Suporte', valor: 38000 },
  { categoria: 'Consultoria', valor: 28000 },
  { categoria: 'Outros', valor: 15000 },
];

export const mockLeadOrigins = [
  { source: 'Inbound (Site)', value: 1450, color: '#FF6B2B' },
  { source: 'Indicação', value: 920, color: '#3B82F6' },
  { source: 'Linkedin', value: 680, color: '#0A66C2' },
  { source: 'Outbound', value: 450, color: '#8B5CF6' },
  { source: 'Eventos', value: 347, color: '#22C55E' },
];

export const mockLossReasons = [
  { reason: 'Preço', value: 42, color: '#EF4444' },
  { reason: 'Concorrência', value: 28, color: '#F59E0B' },
  { reason: 'Sem Budget', value: 15, color: '#9CA3AF' },
  { reason: 'Falta de Recurso', value: 10, color: '#3B82F6' },
  { reason: 'Timing', value: 5, color: '#8B5CF6' },
];

export const mockForecastData = [
  { mes: 'Jan', realizado: 120000, projetado: 125000 },
  { mes: 'Fev', realizado: 145000, projetado: 140000 },
  { mes: 'Mar', realizado: 132000, projetado: 150000 },
  { mes: 'Abr', realizado: 178000, projetado: 170000 },
  { mes: 'Mai', realizado: 165000, projetado: 180000 },
  { mes: 'Jun', realizado: 195000, projetado: 190000 },
  { mes: 'Jul', realizado: 210000, projetado: 200000 },
  { mes: 'Ago', realizado: 0, projetado: 215000 },
  { mes: 'Set', realizado: 0, projetado: 230000 },
  { mes: 'Out', realizado: 0, projetado: 245000 },
  { mes: 'Nov', realizado: 0, projetado: 260000 },
  { mes: 'Dez', realizado: 0, projetado: 280000 },
];

export const mockClosureTime = {
  average: 24, // dias
  trend: -2, // melhora de 2 dias
  byStage: [
    { stage: 'Lead', days: 3 },
    { stage: 'Qualificado', days: 7 },
    { stage: 'Proposta', days: 10 },
    { stage: 'Negociação', days: 4 },
  ]
};

export const mockContacts = [
  { id: 1, name: 'Ana Rodrigues', company: 'TechFlow Inc', email: 'ana@techflow.com', phone: '(11) 99999-0001', status: 'Cliente', value: 'R$ 45.000', tag: 'VIP', initials: 'AR', lastContact: '2 dias atrás' },
  { id: 2, name: 'Carlos Mendes', company: 'DataVerse Corp', email: 'carlos@dataverse.com', phone: '(21) 99888-0002', status: 'Prospect', value: 'R$ 28.000', tag: 'Quente', initials: 'CM', lastContact: '1 dia atrás' },
  { id: 3, name: 'Marina Costa', company: 'CloudNine Systems', email: 'marina@cloudnine.com', phone: '(11) 97777-0003', status: 'Lead', value: 'R$ 12.500', tag: 'Novo', initials: 'MC', lastContact: 'Hoje' },
  { id: 4, name: 'Pedro Alves', company: 'FinSight Labs', email: 'pedro@finsight.com', phone: '(85) 98888-0004', status: 'Cliente', value: 'R$ 78.000', tag: 'VIP', initials: 'PA', lastContact: '5 dias atrás' },
  { id: 5, name: 'Juliana Ferreira', company: 'Nexus Digital', email: 'ju@nexus.com', phone: '(31) 96666-0005', status: 'Inativo', value: 'R$ 5.000', tag: 'Frio', initials: 'JF', lastContact: '30 dias atrás' },
  { id: 6, name: 'Roberto Lima', company: 'Apex Solutions', email: 'roberto@apex.com', phone: '(41) 95555-0006', status: 'Prospect', value: 'R$ 33.000', tag: 'Quente', initials: 'RL', lastContact: '3 dias atrás' },
  { id: 7, name: 'Fernanda Silva', company: 'Orion Tech', email: 'fe@orion.com', phone: '(61) 94444-0007', status: 'Cliente', value: 'R$ 91.000', tag: 'VIP', initials: 'FS', lastContact: '1 dia atrás' },
  { id: 8, name: 'Lucas Martins', company: 'BrightPath Co', email: 'lucas@brightpath.com', phone: '(48) 93333-0008', status: 'Lead', value: 'R$ 8.200', tag: 'Novo', initials: 'LM', lastContact: 'Hoje' },
];

export const mockContactActivities = [
  { id: 1, contactId: 1, contactName: 'Ana Rodrigues', company: 'TechFlow Inc', type: 'call', title: 'Ligação de relacionamento', description: 'Alinhamento sobre expansão de licenças para o próximo trimestre.', author: 'João Hiwan', createdAt: '2026-05-05T09:20:00.000Z' },
  { id: 2, contactId: 1, contactName: 'Ana Rodrigues', company: 'TechFlow Inc', type: 'email', title: 'E-mail de proposta enviado', description: 'Proposta comercial enviada com opção de upgrade anual.', author: 'João Hiwan', createdAt: '2026-05-04T16:10:00.000Z' },
  { id: 3, contactId: 2, contactName: 'Carlos Mendes', company: 'DataVerse Corp', type: 'meeting', title: 'Reunião de descoberta', description: 'Cliente quer comparar módulos de BI e automação comercial.', author: 'Ana Rodrigues', createdAt: '2026-05-04T11:00:00.000Z' },
  { id: 4, contactId: 3, contactName: 'Marina Costa', company: 'CloudNine Systems', type: 'note', title: 'Observação comercial', description: 'Lead demonstrou interesse alto, mas precisa validar orçamento.', author: 'Pedro Alves', createdAt: '2026-05-03T14:35:00.000Z' },
];

export const mockPipeline = {
  'lead': {
    title: 'Lead', color: '#9CA3AF',
    cards: [
      { id: 'c1', title: 'Proposta ERP – Bravox', company: 'Bravox Industries', value: 'R$ 42.000', owner: 'Ana R.', daysIn: 3, tag: 'Quente', source: 'Inbound (Site)', city: 'Belo Horizonte', state: 'MG', address: 'Av. Afonso Pena, 1500 - Centro' },
      { id: 'c2', title: 'Migração Cloud – UnoTech', company: 'UnoTech', value: 'R$ 18.500', owner: 'Carlos M.', daysIn: 7, tag: 'Novo', source: 'Linkedin', city: 'Uberlândia', state: 'MG', address: 'Av. João Naves de Ávila, 1331' },
      { id: 'c3', title: 'Licença SaaS – Grupo Delta', company: 'Grupo Delta', value: 'R$ 9.800', owner: 'Lucas M.', daysIn: 1, tag: 'Novo', source: 'Indicação', city: 'Contagem', state: 'MG', address: 'Praça Iria Diniz, 20' },
    ]
  },
  'qualificado': {
    title: 'Qualificado', color: '#F59E0B',
    cards: [
      { id: 'c4', title: 'Suite Analytics – Primus', company: 'Primus Serviços', value: 'R$ 67.000', owner: 'Pedro A.', daysIn: 12, tag: 'Quente', source: 'Inbound (Site)', city: 'Belo Horizonte', state: 'MG', address: 'Rua da Bahia, 1000' },
      { id: 'c5', title: 'Consultoria TI – Marca X', company: 'Marca X', value: 'R$ 25.000', owner: 'Fernanda S.', daysIn: 5, tag: 'Morno', source: 'Eventos', city: 'Juiz de Fora', state: 'MG', address: 'Av. Rio Branco, 2500' },
    ]
  },
  'proposta': {
    title: 'Proposta', color: '#3B82F6',
    cards: [
      { id: 'c6', title: 'Plataforma CRM – Solaris', company: 'Solaris Corp', value: 'R$ 120.000', owner: 'Roberto L.', daysIn: 8, tag: 'Quente', source: 'Outbound', city: 'Belo Horizonte', state: 'MG', address: 'Av. do Contorno, 6500' },
      { id: 'c7', title: 'BI Dashboard – Fenix', company: 'Fenix Digital', value: 'R$ 38.000', owner: 'Marina C.', daysIn: 14, tag: 'Morno', source: 'Linkedin', city: 'Betim', state: 'MG', address: 'Av. Governador Valadares, 120' },
    ]
  },
  'negociacao': {
    title: 'Negociação', color: '#8B5CF6',
    cards: [
      { id: 'c8', title: 'Infraestrutura – GlobalTek', company: 'GlobalTek', value: 'R$ 215.000', owner: 'Ana R.', daysIn: 20, tag: 'Quente', source: 'Indicação', city: 'Uberlândia', state: 'MG', address: 'Rua Olegário Maciel, 450' },
    ]
  },
  'fechado': {
    title: 'Fechado', color: '#22C55E',
    cards: [
      { id: 'c9', title: 'ERP Completo – Acme', company: 'Acme Corp', value: 'R$ 89.000', owner: 'Pedro A.', daysIn: 45, tag: 'Fechado', source: 'Inbound (Site)', city: 'Belo Horizonte', state: 'MG', address: 'Rua Paraíba, 330' },
      { id: 'c10', title: 'Suporte Premium – Bravo', company: 'Bravo S.A.', value: 'R$ 14.400', owner: 'Juliana F.', daysIn: 30, tag: 'Fechado', source: 'Eventos', city: 'Belo Horizonte', state: 'MG', address: 'Rua Sergipe, 1200' },
    ]
  },

  'perdido': {
    title: 'Perdido', color: '#EF4444',
    cards: [
      { id: 'c11', title: 'Upgrade Server – TechNow', company: 'TechNow', value: 'R$ 55.000', owner: 'Carlos M.', daysIn: 15, tag: 'Perdido', source: 'Outbound', lossReason: 'Preço' },
      { id: 'c12', title: 'Migração DB – DataSafe', company: 'DataSafe', value: 'R$ 22.000', owner: 'Ana R.', daysIn: 10, tag: 'Perdido', source: 'Linkedin', lossReason: 'Concorrência' },
    ]
  },
};

export const mockActivities = [
  { id: 1, type: 'call', text: '<strong>Ana Rodrigues</strong> – ligação realizada por Pedro A.', time: 'há 15 min', color: '#22C55E', bg: 'rgba(34,197,94,0.12)' },
  { id: 2, type: 'deal', text: 'Negócio <strong>ERP Completo – Acme</strong> fechado por R$ 89.000', time: 'há 1 hora', color: '#FF6B2B', bg: 'rgba(255,107,43,0.12)' },
  { id: 3, type: 'email', text: '<strong>Carlos Mendes</strong> abriu o e-mail de proposta', time: 'há 2 horas', color: '#3B82F6', bg: 'rgba(59,130,246,0.12)' },
  { id: 4, type: 'task', text: 'Tarefa <strong>Follow-up Primus</strong> vence amanhã', time: 'há 3 horas', color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
  { id: 5, type: 'new', text: 'Novo lead <strong>Lucas Martins</strong> adicionado', time: 'há 4 horas', color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)' },
  { id: 6, type: 'meeting', text: 'Reunião com <strong>Solaris Corp</strong> agendada para amanhã', time: 'há 5 horas', color: '#22C55E', bg: 'rgba(34,197,94,0.12)' },
];

export const mockTasks = [
  { id: 1, title: 'Follow-up com Primus Serviços', contact: 'Fernanda Silva', due: '2026-05-05', priority: 'Alta', status: 'Pendente', type: 'call' },
  { id: 2, title: 'Enviar proposta GlobalTek', contact: 'Roberto Lima', due: '2026-05-04', priority: 'Alta', status: 'Em Andamento', type: 'email' },
  { id: 3, title: 'Reunião demo – Solaris Corp', contact: 'Marina Costa', due: '2026-05-06', priority: 'Média', status: 'Pendente', type: 'meeting' },
  { id: 4, title: 'Atualizar contrato Acme', contact: 'Pedro Alves', due: '2026-05-08', priority: 'Baixa', status: 'Pendente', type: 'task' },
  { id: 5, title: 'Ligar para Grupo Delta', contact: 'Lucas Martins', due: '2026-05-04', priority: 'Média', status: 'Pendente', type: 'call' },
  { id: 6, title: 'Revisar proposta Fenix Digital', contact: 'Carlos Mendes', due: '2026-05-07', priority: 'Alta', status: 'Em Andamento', type: 'task' },
  { id: 7, title: 'Check-in mensal – Ana Rodrigues', contact: 'Ana Rodrigues', due: '2026-05-10', priority: 'Baixa', status: 'Pendente', type: 'meeting' },
];

export const mockCompanies = [
  { id: 1, name: 'GlobalTek', sector: 'Consultoria de Tecnologia', size: 'Médio', contacts: 4, deals: 2, revenue: 'R$ 215.000', status: 'Ativo', initials: 'GL', city: 'Belo Horizonte', state: 'MG', address: 'Av. do Contorno, 6500 - Savassi' },
  { id: 2, name: 'Solaris Corp', sector: 'Energia Renovável', size: 'Grande', contacts: 6, deals: 3, revenue: 'R$ 540.000', status: 'Ativo', initials: 'SO', city: 'Nova Lima', state: 'MG', address: 'Alameda do Ingá, 120 - Vila da Serra' },
  { id: 3, name: 'TechFlow Inc', sector: 'Tecnologia', size: 'Grande', contacts: 5, deals: 3, revenue: 'R$ 145.000', status: 'Ativo', initials: 'TF', city: 'Belo Horizonte', state: 'MG', address: 'Av. Afonso Pena, 1500 - Centro' },
  { id: 4, name: 'DataVerse Corp', sector: 'Dados & BI', size: 'Médio', contacts: 3, deals: 2, revenue: 'R$ 87.000', status: 'Ativo', initials: 'DV', city: 'Uberlândia', state: 'MG', address: 'Av. João Naves de Ávila, 1331' },
  { id: 5, name: 'CloudNine Systems', sector: 'Cloud', size: 'Pequeno', contacts: 2, deals: 1, revenue: 'R$ 28.000', status: 'Prospect', initials: 'CN', city: 'Juiz de Fora', state: 'MG', address: 'Av. Rio Branco, 2500' },
  { id: 6, name: 'FinSight Labs', sector: 'Fintech', size: 'Grande', contacts: 8, deals: 5, revenue: 'R$ 312.000', status: 'Ativo', initials: 'FL', city: 'Belo Horizonte', state: 'MG', address: 'Rua da Bahia, 1000' },
  { id: 7, name: 'Nexus Digital', sector: 'Marketing', size: 'Pequeno', contacts: 1, deals: 0, revenue: 'R$ 5.000', status: 'Inativo', initials: 'ND', city: 'Contagem', state: 'MG', address: 'Praça Iria Diniz, 20' },
  { id: 8, name: 'Apex Solutions', sector: 'Consultoria', size: 'Médio', contacts: 4, deals: 2, revenue: 'R$ 67.000', status: 'Ativo', initials: 'AS', city: 'Betim', state: 'MG', address: 'Av. Governador Valadares, 120' },
];



export const mockCalendarEvents = {
  '2026-05-04': [{ title: 'Enviar proposta GlobalTek', type: 'task' }],
  '2026-05-05': [{ title: 'Follow-up Primus', type: 'call' }, { title: 'Reunião interna vendas', type: 'meeting' }],
  '2026-05-06': [{ title: 'Demo Solaris Corp', type: 'meeting' }],
  '2026-05-08': [{ title: 'Atualizar contrato Acme', type: 'task' }],
  '2026-05-10': [{ title: 'Check-in Ana Rodrigues', type: 'meeting' }],
  '2026-05-12': [{ title: 'Webinar Lead Generation', type: 'event' }],
  '2026-05-15': [{ title: 'Revisão pipeline Q2', type: 'meeting' }, { title: 'Relatório mensal', type: 'task' }],
};

export const mockTopDeals = [
  { rank: 1, name: 'Infraestrutura – GlobalTek', value: 'R$ 215.000', stage: 'Negociação', probability: 78 },
  { rank: 2, name: 'Plataforma CRM – Solaris', value: 'R$ 120.000', stage: 'Proposta', probability: 55 },
  { rank: 3, name: 'Suite Analytics – Primus', value: 'R$ 67.000', stage: 'Qualificado', probability: 40 },
  { rank: 4, name: 'ERP Completo – Acme', value: 'R$ 89.000', stage: 'Fechado', probability: 100 },
];

export const mockSellers = [
  { name: 'Pedro Alves', deals: 12, revenue: 'R$ 178.000', conversion: '31%', initials: 'PA' },
  { name: 'Ana Rodrigues', deals: 9, revenue: 'R$ 142.000', conversion: '28%', initials: 'AR' },
  { name: 'Fernanda Silva', deals: 8, revenue: 'R$ 115.000', conversion: '25%', initials: 'FS' },
  { name: 'Roberto Lima', deals: 6, revenue: 'R$ 87.000', conversion: '20%', initials: 'RL' },
];
