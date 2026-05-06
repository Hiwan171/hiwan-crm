import { useMemo, useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, Line, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { TrendingUp, Users, Briefcase, Target, Download, Clock, PieChart as PieIcon, AlertCircle, BarChart3 } from 'lucide-react';
import { 
  mockRevenueData, mockCategoryData, mockForecastData, mockClosureTime
} from '../data/mockData';
import { useData } from '../context/DataContext';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <div className="label">{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color, fontWeight: 700 }}>
            {p.name}: {typeof p.value === 'number' ? (p.value > 999 ? `R$ ${p.value.toLocaleString('pt-BR')}` : p.value) : p.value}
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function Analytics() {
  const { showToast, pipeline, contacts } = useData();
  const [period, setPeriod] = useState('Anual');
  const [isExporting, setIsExporting] = useState(false);

  // 1. Dynamic Funnel Data
  const funnelData = useMemo(() => {
    const COL_COLORS = {
      lead: '#9CA3AF',
      qualificado: '#F59E0B',
      proposta: '#3B82F6',
      negociacao: '#8B5CF6',
      fechado: '#22C55E'
    };
    return Object.entries(pipeline)
      .filter(([key]) => key !== 'perdido')
      .map(([key, stage]) => ({
        stage: stage.title,
        value: stage.cards.length,
        color: COL_COLORS[key] || '#ccc'
      }));
  }, [pipeline]);

  // 2. Dynamic Loss Reasons
  const lossReasonsData = useMemo(() => {
    const lostCards = pipeline.perdido?.cards || [];
    const reasons = {};
    lostCards.forEach(card => {
      const r = card.lossReason || 'Outros';
      reasons[r] = (reasons[r] || 0) + 1;
    });
    return Object.entries(reasons).map(([reason, value]) => ({ reason, value }));
  }, [pipeline]);

  // 3. Dynamic Lead Origins
  const originsData = useMemo(() => {
    const allCards = Object.values(pipeline).flatMap(s => s.cards);
    const origins = {};
    allCards.forEach(card => {
      const s = card.source || 'Não Informado';
      origins[s] = (origins[s] || 0) + 1;
    });
    const colors = ['#FF6B2B', '#3B82F6', '#22C55E', '#8B5CF6', '#F59E0B'];
    return Object.entries(origins).map(([source, value], i) => ({ 
      source, 
      value, 
      color: colors[i % colors.length] 
    }));
  }, [pipeline]);

  // 4. Dynamic KPI Calculations
  const metrics = useMemo(() => {
    const closedCards = pipeline.fechado?.cards || [];
    const totalRevenue = closedCards.reduce((sum, c) => {
      const val = typeof c.value === 'string' ? Number(c.value.replace(/[^0-9]/g, '')) : Number(c.value || 0);
      return sum + val;
    }, 0);
    const totalLeads = contacts.length;
    const closedCount = closedCards.length;
    const ticketMedio = closedCount > 0 ? totalRevenue / closedCount : 0;
    const convRate = totalLeads > 0 ? (closedCount / totalLeads) * 100 : 0;

    return {
      revenue: `R$ ${(totalRevenue / 1000000).toFixed(2)}M`,
      leads: totalLeads.toLocaleString('pt-BR'),
      closed: closedCount,
      ticket: `R$ ${ticketMedio.toLocaleString('pt-BR')}`,
      conversion: `${convRate.toFixed(1)}%`
    };
  }, [pipeline, contacts]);

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      showToast('Relatório exportado em CSV.', 'success');
      setIsExporting(false);
    }, 1500);
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Relatórios & Analytics</h1>
          <p className="page-subtitle">Dados extraídos em tempo real do seu Pipeline</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary btn-sm" onClick={handleExport} disabled={isExporting}>
            <Download size={14} className={isExporting ? 'refresh-spin' : ''} /> 
            {isExporting ? 'Exportando...' : 'Exportar Dados'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          ['Receita Total', metrics.revenue, '+22%', '#FF6B2B', TrendingUp],
          ['Total de Leads', metrics.leads, '+12%', '#22C55E', Users],
          ['Deals Fechados', metrics.closed, '+8%', '#3B82F6', Briefcase],
          ['Ticket Médio', metrics.ticket, '+5%', '#F59E0B', Target],
          ['Conversão Global', metrics.conversion, '-1.3%', '#8B5CF6', PieIcon],
        ].map(([label, value, change, color, Icon]) => (
          <div key={label} className="kpi-card">
            <div className="kpi-top">
              <div className="kpi-icon" style={{ background: `${color}20` }}><Icon size={18} color={color} /></div>
              <span className={`badge ${change.startsWith('+') ? 'badge-success' : 'badge-danger'}`}>{change}</span>
            </div>
            <div className="kpi-value" style={{ fontSize: '1.2rem' }}>{value}</div>
            <div className="kpi-label">{label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <div className="card-title">Receita vs Meta (Estimado)</div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={mockRevenueData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="aR" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF6B2B" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#FF6B2B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="mes" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="receita" stroke="#FF6B2B" strokeWidth={2} fill="url(#aR)" name="receita" />
              <Line type="monotone" dataKey="meta" stroke="#3B82F6" strokeWidth={1.5} strokeDasharray="4 4" dot={false} name="meta" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Forecast Real x Projetado</div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={mockForecastData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="mes" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="projetado" stroke="#8B5CF6" strokeWidth={2} strokeDasharray="5 5" fill="none" name="Projetado" />
              <Area type="monotone" dataKey="realizado" stroke="#22C55E" strokeWidth={3} fill="none" name="Realizado" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
        <div className="card">
          <div className="card-header" style={{ marginBottom: 16 }}>
            <div className="card-title">Funil de Conversão Real</div>
          </div>
          {funnelData.map((f, idx) => {
            const pct = funnelData[0].value > 0 ? Math.round((f.value / funnelData[0].value) * 100) : 0;
            const conversionFromPrev = (idx > 0 && funnelData[idx-1].value > 0) ? Math.round((f.value / funnelData[idx-1].value) * 100) : 100;
            return (
              <div key={idx} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{f.stage}</span>
                  <span style={{ fontWeight: 600, color: f.color }}>
                    {f.value} cards
                    <span style={{ color: 'var(--text-muted)', fontWeight: 400, marginLeft: 6 }}>
                      {idx > 0 ? `↓ ${conversionFromPrev}%` : `(100%)`}
                    </span>
                  </span>
                </div>
                <div className="progress-bar">
                  <div style={{ height: '100%', width: `${pct}%`, background: f.color, borderRadius: 2, transition: 'width 0.6s ease' }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Origem dos Leads</div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={originsData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
              <XAxis type="number" hide />
              <YAxis dataKey="source" type="category" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} width={80} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={14}>
                {originsData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Motivos de Perda</div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={lossReasonsData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="reason" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={20} fill="#FF6B2B" />
            </BarChart>
          </ResponsiveContainer>
          <div style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 8 }}>
            <AlertCircle size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Análise baseada nos cards da coluna "Perdido"
          </div>
        </div>
      </div>
    </div>
  );
}
