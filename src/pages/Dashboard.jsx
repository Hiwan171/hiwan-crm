import { useMemo, useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import {
  Users, TrendingUp, Briefcase, Target, ArrowUpRight, ArrowDownRight,
  PhoneCall, Mail, Calendar, Star, Edit, Eye
} from 'lucide-react';
import {
  mockRevenueData, mockCategoryData, mockActivities
} from '../data/mockData';
import ActionMenu from '../components/ActionMenu';
import { useData } from '../context/DataContext';
import WorldMap from '../components/WorldMap';
import Modal from '../components/Modal';

const ICON_MAP = { Users, TrendingUp, Briefcase, Target };

const normalizeName = (value) => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .trim();

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <div className="label">{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color, fontWeight: 700, fontSize: '0.9rem' }}>
            {typeof p.value === 'number' && p.name === 'receita'
              ? `R$ ${p.value.toLocaleString('pt-BR')}`
              : p.value.toLocaleString('pt-BR')}
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const ActivityIcon = ({ type }) => {
  const icons = { call: PhoneCall, email: Mail, meeting: Calendar, task: Star, deal: TrendingUp, new: Users };
  const Icon = icons[type] || Star;
  return <Icon size={14} />;
};

export default function Dashboard() {
  const { kpis, pipeline, companies, setActivePage, setActiveModal, showToast } = useData();

  const [periodIndex, setPeriodIndex] = useState(0);
  const [mapExpanded, setMapExpanded] = useState(false);
  const periods = ['Esta semana', 'Este mês', 'Este trimestre'];

  // Dynamic Funnel Data from Pipeline
  const funnelData = useMemo(() => {
    const COL_COLORS = {
      lead: '#9CA3AF',
      qualificado: '#F59E0B',
      proposta: '#3B82F6',
      negociacao: '#8B5CF6',
      fechado: '#22C55E',
      perdido: '#EF4444',
    };

    return Object.entries(pipeline).map(([key, stage]) => ({
      stage: stage.title,
      value: stage.cards.length,
      amount: stage.cards.reduce((sum, card) => {
        const val = typeof card.value === 'string' 
          ? Number(card.value.replace(/[^0-9]/g, '')) 
          : Number(card.value || 0);
        return sum + val;
      }, 0),
      color: COL_COLORS[key] || '#ccc'
    })).filter(f => f.stage !== 'Perdido'); 
  }, [pipeline]);

  // Dynamic Top Deals from Pipeline
  const topDeals = useMemo(() => {
    return Object.entries(pipeline)
      .flatMap(([, stage]) => stage.cards.map(c => ({ ...c, stage: stage.title })))
      .sort((a, b) => {
        const valA = typeof a.value === 'string' ? Number(a.value.replace(/[^0-9]/g, '')) : Number(a.value || 0);
        const valB = typeof b.value === 'string' ? Number(b.value.replace(/[^0-9]/g, '')) : Number(b.value || 0);
        return valB - valA;
      })
      .slice(0, 4)
      .map((d, i) => ({ rank: i + 1, name: d.title, value: d.value, stage: d.stage, probability: d.probability }));
  }, [pipeline]);

  // Dynamic Regional Distribution from Closed Deals (Pipeline)
  const regionalDistribution = useMemo(() => {
    const counts = {};
    const companyByName = new Map(
      companies.map(company => [normalizeName(company.name), company])
    );
    const closedCards = pipeline.fechado?.cards || [];
    
    closedCards.forEach(card => {
      const relatedCompany = companyByName.get(normalizeName(card.company));
      const city = String(card.city || relatedCompany?.city || '').trim();

      if (city) {
        counts[city] = (counts[city] || 0) + 1;
      }
    });
    
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([city, count], i) => {
        const colors = ['var(--accent)', 'var(--info)', 'var(--success)'];
        return [city, count.toLocaleString('pt-BR'), colors[i] || 'var(--text-muted)'];
      });
  }, [companies, pipeline]);



  const handlePeriodCycle = () => {

    const nextIndex = (periodIndex + 1) % periods.length;
    setPeriodIndex(nextIndex);
    showToast(`Período alterado para ${periods[nextIndex]}.`);
  };

  const handleTopDealAction = (action, deal) => {
    if (action === 'view' || action === 'history' || action === 'edit') {
      setActivePage('pipeline');
      showToast(`${deal.name} está no pipeline.`);
      return;
    }
    if (action === 'duplicate') {
      setActiveModal('deal');
      showToast('Use o formulário para cadastrar uma oportunidade parecida.');
      return;
    }
    showToast('Exclusões de negócios devem ser feitas no Pipeline.', 'warning');
  };

  return (
    <div className="page-content">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.35rem', fontWeight: 700 }}>Bom dia, João Hiwan! 👋</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: 4 }}>
          Você tem <span style={{ color: 'var(--accent)', fontWeight: 600 }}>7 tarefas</span> pendentes e <span style={{ color: 'var(--success)', fontWeight: 600 }}>3 reuniões</span> hoje.
        </p>
      </div>

      <div className="kpi-grid">
        {kpis.map(kpi => {
          const Icon = ICON_MAP[kpi.icon];
          return (
            <div className="kpi-card" key={kpi.id}>
              <div className="kpi-top">
                <div className="kpi-icon" style={{ background: kpi.bg }}>
                  <Icon size={20} color={kpi.color} />
                </div>
                <span className={`badge ${kpi.up ? 'badge-success' : 'badge-danger'}`}>
                  {kpi.up ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                  {kpi.change}
                </span>
              </div>
              <div className="kpi-value">{kpi.value}</div>
              <div className="kpi-label">{kpi.label}</div>
              <div className="progress-bar" style={{ marginTop: 12 }}>
                <div className="progress-fill" style={{ width: `${kpi.up ? 72 : 45}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="dash-grid" style={{ gridTemplateColumns: '1fr 320px 300px' }}>
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Receita Mensal</div>
              <div className="card-subtitle">Jan–Dez 2025 · Comparativo com Meta</div>
            </div>
            <button className="card-action" onClick={handlePeriodCycle}>{periods[periodIndex]} ▾</button>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={mockRevenueData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gReceit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF6B2B" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#FF6B2B" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gMeta" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="mes" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="receita" stroke="#FF6B2B" strokeWidth={2} fill="url(#gReceit)" name="receita" />
              <Area type="monotone" dataKey="meta" stroke="#3B82F6" strokeWidth={1.5} strokeDasharray="4 4" fill="url(#gMeta)" name="meta" />
            </AreaChart>
          </ResponsiveContainer>
          <div className="stat-row" style={{ marginTop: 12 }}>
            <div className="stat-item">
              <span className="stat-value" style={{ color: 'var(--accent)' }}>R$ 284.590</span>
              <span className="stat-label">Receita Atual</span>
            </div>
            <div className="stat-item">
              <span className="stat-value" style={{ color: 'var(--info)' }}>R$ 220.000</span>
              <span className="stat-label">Meta</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Por Categoria</div>
              <div className="card-subtitle">Receita por produto</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={mockCategoryData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="categoria" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="valor" fill="#FF6B2B" radius={[4, 4, 0, 0]} name="valor" />
            </BarChart>
          </ResponsiveContainer>
          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Total</span>
              <span style={{ fontWeight: 700 }}>R$ 294.000</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Atividades Recentes</div>
            <button className="card-action" onClick={() => setActivePage('tasks')}>Ver tudo</button>
          </div>
          <div>
            {mockActivities.map(a => (
              <div className="activity-item" key={a.id}>
                <div className="activity-icon" style={{ background: a.bg, color: a.color }}>
                  <ActivityIcon type={a.type} />
                </div>
                <div>
                  <div className="activity-text" dangerouslySetInnerHTML={{ __html: a.text }} />
                  <div className="activity-time">{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr 1fr', gap: 16, marginTop: 16 }}>
        <div className="card">
          <div className="card-header">
            <div className="card-title">Funil de Vendas</div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={funnelData} dataKey="value" nameKey="stage" cx="50%" cy="50%" innerRadius={50} outerRadius={80}>
                {funnelData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v, n, props) => [
                `${v.toLocaleString('pt-BR')} negócios (R$ ${props.payload.amount?.toLocaleString('pt-BR')})`, 
                n
              ]} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
            {funnelData.map(f => (
              <div key={f.stage} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: f.color, flexShrink: 0 }} />
                  <span style={{ color: 'var(--text-secondary)' }}>{f.stage}</span>
                </div>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>{f.value.toLocaleString('pt-BR')}</span>
                  <span style={{ fontWeight: 700 }}>R$ {f.amount.toLocaleString('pt-BR')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Principais Negócios</div>
            <button className="card-action" onClick={() => setActivePage('pipeline')}>Ver pipeline</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {topDeals.map(deal => (
              <div key={deal.rank} style={{ padding: '12px', background: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 2 }}>{deal.name}</div>
                    <span className={`badge ${deal.stage === 'Fechado' ? 'badge-success' : deal.stage === 'Negociação' ? 'badge-warning' : 'badge-info'}`}>
                      {deal.stage}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '0.9rem' }}>{deal.value}</div>
                    <ActionMenu
                      options={[
                        { label: 'Ver no pipeline', icon: Eye, action: 'view' },
                        { label: 'Editar', icon: Edit, action: 'edit' },
                        { label: 'Duplicar', icon: Briefcase, action: 'duplicate' },
                      ]}
                      onAction={(action) => handleTopDealAction(action, deal)}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className="progress-bar" style={{ flex: 1 }}>
                    <div
                      className={`progress-fill ${deal.probability === 100 ? 'success' : deal.probability > 60 ? '' : 'info'}`}
                      style={{ width: `${deal.probability}%` }}
                    />
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', minWidth: 30 }}>{deal.probability}%</span>
                </div>
              </div>
            ))}
            {topDeals.length === 0 && (
              <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                Nenhum negócio ativo para exibir.
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Distribuição Regional (MG)</div>
              <div className="card-subtitle">Clientes por cidade</div>
            </div>
            <button className="card-action" onClick={() => setMapExpanded(true)}>Ver mapa completo</button>
          </div>
          <div style={{ background: 'var(--bg-secondary)', borderRadius: 8, padding: 0, minHeight: 380, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <WorldMap />
          </div>
          <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
            {regionalDistribution.map(([r, v, c]) => (
              <div key={r} style={{ flex: 1, textAlign: 'center' }}>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: c }}>{v}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{r}</div>
              </div>
            ))}
            {regionalDistribution.length === 0 && (
              <div style={{ flex: 1, textAlign: 'center', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                Nenhum endereço cadastrado na aba Empresas.
              </div>
            )}

          </div>

        </div>
      </div>

      {mapExpanded && (
        <Modal title="Distribuição Regional (MG)" onClose={() => setMapExpanded(false)}>
          <div style={{ minHeight: 480, background: 'var(--bg-secondary)', borderRadius: 8, overflow: 'hidden' }}>
            <WorldMap />
          </div>
        </Modal>
      )}
    </div>
  );
}
