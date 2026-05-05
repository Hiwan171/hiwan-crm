import React from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import {
  Users, TrendingUp, Briefcase, Target, ArrowUpRight, ArrowDownRight,
  PhoneCall, Mail, Calendar, Star, MoreHorizontal, MapPin
} from 'lucide-react';
import {
  mockKPIs, mockRevenueData, mockCategoryData, mockActivities,
  mockTopDeals, mockFunnelData
} from '../data/mockData';
import ActionMenu from '../components/ActionMenu';
import { useData } from '../context/DataContext';
import WorldMap from '../components/WorldMap';


const ICON_MAP = { Users, TrendingUp, Briefcase, Target };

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
  const { kpis } = useData();

  return (
    <div className="page-content">
      {/* Greeting */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.35rem', fontWeight: 700 }}>Bom dia, João Hiwan! 👋</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: 4 }}>
          Você tem <span style={{ color: 'var(--accent)', fontWeight: 600 }}>7 tarefas</span> pendentes e <span style={{ color: 'var(--success)', fontWeight: 600 }}>3 reuniões</span> hoje.
        </p>
      </div>

      {/* KPI Cards */}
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

      {/* Row 1: Revenue Chart + Category Bar + Activity */}
      <div className="dash-grid" style={{ gridTemplateColumns: '1fr 320px 300px' }}>
        {/* Revenue Area Chart */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Receita Mensal</div>
              <div className="card-subtitle">Jan–Dez 2025 · Comparativo com Meta</div>
            </div>
            <span className="card-action" onClick={() => alert('Filtro de período em breve!')}>Esta semana ▾</span>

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
            <div className="stat-item">
              <span className="stat-value" style={{ color: 'var(--success)' }}>+29%</span>
              <span className="stat-label">Vs Meta</span>
            </div>
          </div>
        </div>

        {/* Category Bar */}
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

        {/* Activity Feed */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Atividades Recentes</div>
            <span className="card-action" onClick={() => alert('Feed completo em desenvolvimento.')}>Ver tudo</span>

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

      {/* Row 2: Funil + Top Deals + Map */}
      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr 1fr', gap: 16, marginTop: 16 }}>
        {/* Funil Pie */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Funil de Vendas</div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={mockFunnelData} dataKey="value" nameKey="stage" cx="50%" cy="50%" innerRadius={50} outerRadius={80}>
                {mockFunnelData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v, n) => [v.toLocaleString('pt-BR'), n]} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
            {mockFunnelData.map(f => (
              <div key={f.stage} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: f.color, flexShrink: 0 }} />
                  <span style={{ color: 'var(--text-secondary)' }}>{f.stage}</span>
                </div>
                <span style={{ fontWeight: 600 }}>{f.value.toLocaleString('pt-BR')}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Deals */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Principais Negócios</div>
            <span className="card-action" onClick={() => alert('Navegando para o Pipeline...')}>Ver pipeline</span>

          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {mockTopDeals.map(deal => (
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
                    <ActionMenu onAction={(a) => alert(`Negócio ${deal.name}: ${a}`)} />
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
          </div>
        </div>

        {/* Minas Gerais Map */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Distribuição Regional (MG)</div>
              <div className="card-subtitle">Clientes por cidade</div>
            </div>
            <span className="card-action" onClick={() => alert('Abrindo visualização em tela cheia...')}>Ver mapa completo</span>

          </div>
          <div style={{ background: 'var(--bg-secondary)', borderRadius: 8, padding: 0, minHeight: 380, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <WorldMap />
          </div>


          <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
            {[['Belo Horizonte', '1.242', 'var(--accent)'], ['Uberlândia', '532', 'var(--info)'], ['Contagem', '414', 'var(--success)']].map(([r, v, c]) => (
              <div key={r} style={{ flex: 1, textAlign: 'center' }}>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: c }}>{v}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{r}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
