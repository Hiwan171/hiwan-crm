import { useState, useEffect } from 'react';
import { X, User, Mail, Phone, Building2, Tag, Calendar, Briefcase, Shield, Plus, Zap, Compass, AlertCircle, MapPin, Loader2 } from 'lucide-react';
import { useData } from '../context/DataContext';

const BRAZIL_STATES = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];

export default function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="modal-box">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 className="modal-title" style={{ margin: 0 }}>{title}</h2>
          <button className="icon-btn" onClick={onClose} title="Fechar" aria-label="Fechar modal"><X size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function NewLeadModal({ type, onClose }) {
  const { addContact, addDeal, setCompanies, setTasks, setUsers, setAutomationRules, editingItem, setEditingItem, updateItem, showToast, user } = useData();
  
  const initialForm = {
    lead: { name: '', email: '', phone: '', company: '', tag: 'Novo', status: 'Lead', value: 'R$ 0' },
    contact: { name: '', email: '', phone: '', company: '', tag: 'Novo', status: 'Lead', value: 'R$ 0' },
    deal: { title: '', company: '', value: 'R$ 0', owner: user.name, tag: 'Novo', daysIn: 0, probability: 15, nextStep: 'Qualificar necessidade', source: 'Inbound (Site)', lossReason: '', address: '', city: '', state: '' },
    company: { name: '', sector: 'Tecnologia', size: 'Médio', revenue: 'R$ 0', address: '', city: '', state: '' },
    task: { title: '', contact: '', due: '', priority: 'Média', type: 'task' },
    user: { name: '', email: '', role: 'Vendedor', status: 'Ativo' },
    automation: { stage: 'Lead', days: 1, action: '', desc: '' }
  };

  const [form, setForm] = useState(editingItem || initialForm[type] || initialForm.lead);
  const [cities, setCities] = useState([]);
  const [loadingCities, setLoadingCities] = useState(false);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  // IBGE API integration for dynamic cities
  useEffect(() => {
    if (form.state) {
      setLoadingCities(true);
      fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${form.state}/municipios`)
        .then(res => res.json())
        .then(data => {
          const sorted = data.map(m => m.nome).sort((a, b) => a.localeCompare(b));
          setCities(sorted);
          setLoadingCities(false);
        })
        .catch(err => {
          console.error("Error fetching cities:", err);
          setLoadingCities(false);
          setCities([]);
        });
    } else {
      setCities([]);
    }
  }, [form.state]);

  const handleClose = () => {
    setEditingItem(null);
    onClose();
  };

  const handleSubmit = () => {
    if (editingItem) {
      const typeMap = {
        lead: 'contacts',
        contact: 'contacts',
        deal: 'deal',
        company: 'companies',
        task: 'tasks',
        user: 'users',
        automation: 'automationRules'
      };
      updateItem(typeMap[type], form);
    } else {
      if (type === 'lead' || type === 'contact') {
        if (!form.name || !form.company) return;
        addContact(form);
      } else if (type === 'deal') {
        if (!form.title || !form.company) return;
        addDeal(form);
      } else if (type === 'company') {
        if (!form.name) return;
        setCompanies(prev => [{
          id: Math.max(0, ...prev.map(item => Number(item.id)).filter(Number.isFinite)) + 1,
          ...form,
          initials: form.name.substring(0, 2).toUpperCase(),
          contacts: 0,
          deals: 0,
          status: 'Prospect'
        }, ...prev]);
      } else if (type === 'task') {
        if (!form.title) return;
        setTasks(prev => [{
          id: Math.max(0, ...prev.map(item => Number(item.id)).filter(Number.isFinite)) + 1,
          ...form,
          status: 'Pendente'
        }, ...prev]);
      } else if (type === 'user') {
        if (!form.name || !form.email) return;
        setUsers(prev => [{
          id: Math.max(0, ...prev.map(item => Number(item.id)).filter(Number.isFinite)) + 1,
          ...form,
          status: form.status || 'Pendente'
        }, ...prev]);
      } else if (type === 'automation') {
        if (!form.action) return;
        setAutomationRules(prev => [...prev, { ...form, id: Math.max(0, ...prev.map(item => Number(item.id)).filter(Number.isFinite)) + 1 }]);
      }
    }

    showToast(editingItem ? 'Alterações salvas.' : 'Registro criado com sucesso.', 'success');
    handleClose();
  };

  const titles = {
    lead: editingItem ? 'Editar Lead' : 'Novo Lead',
    contact: editingItem ? 'Editar Contato' : 'Novo Contato',
    deal: editingItem ? 'Editar Negócio' : 'Novo Negócio',
    company: editingItem ? 'Editar Empresa' : 'Nova Empresa',
    task: editingItem ? 'Editar Tarefa' : 'Nova Tarefa',
    user: editingItem ? 'Editar Usuário' : 'Convidar Usuário',
    automation: editingItem ? 'Editar Regra' : 'Nova Regra de Alerta'
  };

  return (
    <Modal title={titles[type]} onClose={handleClose}>
      {(type === 'lead' || type === 'contact') && (
        <>
          <div className="input-group">
            <label className="input-label"><User size={12} style={{ display: 'inline', marginRight: 4 }} />Nome Completo</label>
            <input className="input-field" placeholder="Ex: João Silva" value={form.name} onChange={set('name')} />
          </div>
          <div className="input-group">
            <label className="input-label"><Mail size={12} style={{ display: 'inline', marginRight: 4 }} />E-mail</label>
            <input className="input-field" type="email" placeholder="joao@empresa.com" value={form.email} onChange={set('email')} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="input-group">
              <label className="input-label"><Phone size={12} style={{ display: 'inline', marginRight: 4 }} />Telefone</label>
              <input className="input-field" placeholder="(11) 99999-0000" value={form.phone} onChange={set('phone')} />
            </div>
            <div className="input-group">
              <label className="input-label"><Tag size={12} style={{ display: 'inline', marginRight: 4 }} />Classificação</label>
              <select className="input-field" value={form.tag} onChange={set('tag')}>
                <option>Novo</option><option>Quente</option><option>Morno</option><option>Frio</option>
              </select>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label"><Building2 size={12} style={{ display: 'inline', marginRight: 4 }} />Empresa</label>
            <input className="input-field" placeholder="Nome da empresa" value={form.company} onChange={set('company')} />
          </div>
        </>
      )}

      {type === 'deal' && (
        <>
          <div className="input-group">
            <label className="input-label"><Briefcase size={12} style={{ display: 'inline', marginRight: 4 }} />Título do Negócio</label>
            <input className="input-field" placeholder="Ex: Proposta CRM - Empresa X" value={form.title} onChange={set('title')} />
          </div>
          <div className="input-group">
            <label className="input-label"><Building2 size={12} style={{ display: 'inline', marginRight: 4 }} />Empresa</label>
            <input className="input-field" placeholder="Nome da empresa" value={form.company} onChange={set('company')} />
          </div>
          
          <div className="input-group">
            <label className="input-label"><MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />Endereço Completo</label>
            <input className="input-field" placeholder="Ex: Av. Afonso Pena, 1500" value={form.address} onChange={set('address')} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="input-group">
              <label className="input-label">Estado</label>
              <select className="input-field" value={form.state} onChange={set('state')}>
                <option value="">Selecione...</option>
                {BRAZIL_STATES.map(uf => <option key={uf} value={uf}>{uf}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">
                Cidade {loadingCities && <Loader2 size={10} className="animate-spin" style={{ display: 'inline', marginLeft: 4 }} />}
              </label>
              <select className="input-field" value={form.city} onChange={set('city')} disabled={!form.state || loadingCities}>
                <option value="">{loadingCities ? 'Carregando...' : 'Selecione...'}</option>
                {cities.map(city => <option key={city} value={city}>{city}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="input-group">
              <label className="input-label">Valor</label>
              <input className="input-field" placeholder="R$ 0" value={form.value} onChange={set('value')} />
            </div>
            <div className="input-group">
              <label className="input-label"><Tag size={12} style={{ display: 'inline', marginRight: 4 }} />Temperatura</label>
              <select className="input-field" value={form.tag} onChange={set('tag')}>
                <option>Novo</option><option>Quente</option><option>Morno</option><option>Frio</option><option>Fechado</option><option>Perdido</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="input-group">
              <label className="input-label"><User size={12} style={{ display: 'inline', marginRight: 4 }} />Responsável</label>
              <input className="input-field" placeholder="Responsável" value={form.owner} onChange={set('owner')} />
            </div>
            <div className="input-group">
              <label className="input-label">Probabilidade (%)</label>
              <input className="input-field" type="number" min="0" max="100" value={form.probability} onChange={set('probability')} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="input-group">
              <label className="input-label">Dias no estágio</label>
              <input className="input-field" type="number" min="0" value={form.daysIn} onChange={set('daysIn')} />
            </div>
            <div className="input-group">
              <label className="input-label">Próximo passo</label>
              <input className="input-field" placeholder="Ex: Enviar proposta" value={form.nextStep || ''} onChange={set('nextStep')} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="input-group">
              <label className="input-label"><Compass size={12} style={{ display: 'inline', marginRight: 4 }} />Origem do Lead</label>
              <select className="input-field" value={form.source} onChange={set('source')}>
                <option>Inbound (Site)</option>
                <option>Indicação</option>
                <option>Linkedin</option>
                <option>Outbound</option>
                <option>Eventos</option>
              </select>
            </div>
            <div className="input-group">
              <label className="input-label"><AlertCircle size={12} style={{ display: 'inline', marginRight: 4 }} />Motivo de Perda</label>
              <select className="input-field" value={form.lossReason} onChange={set('lossReason')}>
                <option value="">Nenhum</option>
                <option>Preço</option>
                <option>Concorrência</option>
                <option>Sem Budget</option>
                <option>Falta de Recurso</option>
                <option>Timing</option>
              </select>
            </div>
          </div>
        </>
      )}

      {type === 'company' && (
        <>
          <div className="input-group">
            <label className="input-label"><Building2 size={12} style={{ display: 'inline', marginRight: 4 }} />Nome da Empresa</label>
            <input className="input-field" placeholder="Ex: Tech Solutions" value={form.name} onChange={set('name')} />
          </div>
          <div className="input-group">
            <label className="input-label"><Briefcase size={12} style={{ display: 'inline', marginRight: 4 }} />Setor</label>
            <input className="input-field" placeholder="Ex: Tecnologia" value={form.sector} onChange={set('sector')} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="input-group">
              <label className="input-label">Tamanho</label>
              <select className="input-field" value={form.size} onChange={set('size')}>
                <option>Pequeno</option><option>Médio</option><option>Grande</option>
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Receita</label>
              <input className="input-field" placeholder="R$ 0" value={form.revenue} onChange={set('revenue')} />
            </div>
          </div>
          <div className="input-group">
            <label className="input-label"><MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />Endereço Completo</label>
            <input className="input-field" placeholder="Ex: Av. Paulista, 1000" value={form.address || ''} onChange={set('address')} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="input-group">
              <label className="input-label">Estado</label>
              <select className="input-field" value={form.state} onChange={set('state')}>
                <option value="">Selecione...</option>
                {BRAZIL_STATES.map(uf => <option key={uf} value={uf}>{uf}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">
                Cidade {loadingCities && <Loader2 size={10} className="animate-spin" style={{ display: 'inline', marginLeft: 4 }} />}
              </label>
              <select className="input-field" value={form.city} onChange={set('city')} disabled={!form.state || loadingCities}>
                <option value="">{loadingCities ? 'Carregando...' : 'Selecione...'}</option>
                {cities.map(city => <option key={city} value={city}>{city}</option>)}
              </select>
            </div>
          </div>
        </>
      )}

      {type === 'task' && (
        <>
          <div className="input-group">
            <label className="input-label"><Tag size={12} style={{ display: 'inline', marginRight: 4 }} />Título da Tarefa</label>
            <input className="input-field" placeholder="Ex: Enviar proposta" value={form.title} onChange={set('title')} />
          </div>
          <div className="input-group">
            <label className="input-label"><User size={12} style={{ display: 'inline', marginRight: 4 }} />Relacionado a (Contato/Empresa)</label>
            <input className="input-field" placeholder="Ex: João Silva" value={form.contact} onChange={set('contact')} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="input-group">
              <label className="input-label"><Calendar size={12} style={{ display: 'inline', marginRight: 4 }} />Vencimento</label>
              <input className="input-field" type="date" value={form.due} onChange={set('due')} />
            </div>
            <div className="input-group">
              <label className="input-label">Prioridade</label>
              <select className="input-field" value={form.priority} onChange={set('priority')}>
                <option>Baixa</option><option>Média</option><option>Alta</option>
              </select>
            </div>
          </div>
        </>
      )}

      {type === 'user' && (
        <>
          <div className="input-group">
            <label className="input-label"><User size={12} style={{ display: 'inline', marginRight: 4 }} />Nome Completo</label>
            <input className="input-field" placeholder="Ex: Ana Souza" value={form.name} onChange={set('name')} />
          </div>
          <div className="input-group">
            <label className="input-label"><Mail size={12} style={{ display: 'inline', marginRight: 4 }} />E-mail Corporativo</label>
            <input className="input-field" type="email" placeholder="ana@hiwan.com" value={form.email} onChange={set('email')} />
          </div>
          <div className="input-group">
            <label className="input-label"><Shield size={12} style={{ display: 'inline', marginRight: 4 }} />Cargo / Acesso</label>
            <select className="input-field" value={form.role} onChange={set('role')}>
              <option value="Administrador">Administrador</option>
              <option value="Gestor">Gestor</option>
              <option value="Vendedor">Vendedor</option>
            </select>
          </div>
          <div className="input-group">
            <label className="input-label"><Plus size={12} style={{ display: 'inline', marginRight: 4 }} />URL da Foto de Perfil</label>
            <input className="input-field" placeholder="https://..." value={form.avatar || ''} onChange={set('avatar')} />
          </div>
        </>
      )}

      {type === 'automation' && (
        <>
          <div className="input-group">
            <label className="input-label"><Zap size={12} style={{ display: 'inline', marginRight: 4 }} />Ação do Alerta</label>
            <input className="input-field" placeholder="Ex: Ligar para prospect" value={form.action} onChange={set('action')} />
          </div>
          <div className="input-group">
            <label className="input-label">Descrição Curta</label>
            <input className="input-field" placeholder="Ex: Tentar contato após 48h parado" value={form.desc} onChange={set('desc')} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="input-group">
              <label className="input-label">Etapa do Pipeline</label>
              <select className="input-field" value={form.stage} onChange={set('stage')}>
                <option>Lead</option>
                <option>Qualificação</option>
                <option>Proposta</option>
                <option>Negociação</option>
                <option>Fechamento</option>
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Dias de Inatividade</label>
              <input className="input-field" type="number" min="1" value={form.days} onChange={set('days')} />
            </div>
          </div>
        </>
      )}

      <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
        <button className="btn btn-ghost" style={{ flex: 1 }} onClick={handleClose}>Cancelar</button>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSubmit}>
          {editingItem ? 'Salvar Alterações' : 'Salvar'}
        </button>
      </div>
    </Modal>
  );
}
