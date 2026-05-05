import React, { useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { TrendingUp, Users, Briefcase, Target, Download } from 'lucide-react';
import { mockRevenueData, mockCategoryData, mockFunnelData, mockSellers } from '../data/mockData';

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
  const [period, setPeriod] = useState('Anual');
  const [isExporting, setIsExporting] = useState(false);
  const [chartData, setChartData] = useState(mockRevenueData);

  const handlePeriodChange = (p) => {
    setPeriod(p);
    // Simulate data change
    const multiplier = p === 'Mensal' ? 0.2 : p === 'Trimestral' ? 0.5 : 1;
    setChartData(mockRevenueData.map(d => ({
      ...d,
      receita: Math.round(d.receita * multiplier * (0.8 + Math.random() * 0.4)),
      leads: Math.round(d.leads * multiplier * (0.8 + Math.random() * 0.4))
    })));
  };


  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      alert('Relatório exportado com sucesso (PDF/XLS)!');
    }, 2000);
  };


  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Relatórios & Analytics</h1>
          <p className="page-subtitle">Visão completa de performance e crescimento</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div className="tabs">
            {['Mensal', 'Trimestral', 'Anual'].map(p => (
              <button key={p} className={`tab-btn ${period === p ? 'active' : ''}`} onClick={() => handlePeriodChange(p)}>{p}</button>
            ))}

          </div>
          <button className="btn btn-secondary btn-sm" onClick={handleExport} disabled={isExporting}>
            <Download size={14} className={isExporting ? 'refresh-spin' : ''} /> 
            {isExporting ? 'Exportando...' : 'Exportar'}
          </button>

        </div>
      </div>

      {/* KPIs row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          ['Receita Total', 'R$ 2,18M', '+22%', '#FF6B2B', TrendingUp],
          ['Total de Leads', '3.847', '+12%', '#22C55E', Users],
          ['Deals Fechados', '142', '+8%', '#3B82F6', Briefcase],
          ['Ticket Médio', 'R$ 15.352', '+5%', '#F59E0B', Target],
        ].map(([label, value, change, color, Icon]) => (
          <div key={label} className="kpi-card">
            <div className="kpi-top">
              <div className="kpi-icon" style={{ background: `${color}20` }}><Icon size={18} color={color} /></div>
              <span className="badge badge-success">{change}</span>
            </div>
            <div className="kpi-value" style={{ fontSize: '1.4rem' }}>{value}</div>
            <div className="kpi-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Row 1: Revenue + Leads */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Receita vs Meta</div>
              <div className="card-subtitle">Evolução mensal</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>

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
            <div>
              <div className="card-title">Volume de Leads</div>
              <div className="card-subtitle">Leads por mês</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }} barSize={16}>

              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="mes" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="leads" fill="#3B82F6" radius={[4, 4, 0, 0]} name="leads" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 2: Funnel + Category + Sellers */}
      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr 1fr', gap: 16 }}>
        {/* Funnel */}
        <div className="card">
          <div className="card-title" style={{ marginBottom: 16 }}>Funil de Conversão</div>
          {mockFunnelData.map((f, i) => {
            const pct = Math.round((f.value / mockFunnelData[0].value) * 100);
            return (
              <div key={f.stage} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{f.stage}</span>
                  <span style={{ fontWeight: 600, color: f.color }}>{f.value.toLocaleString('pt-BR')} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({pct}%)</span></span>
                </div>
                <div className="progress-bar">
                  <div style={{ height: '100%', width: `${pct}%`, background: f.color, borderRadius: 2, transition: 'width 0.6s ease' }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Category */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Receita por Categoria</div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={mockCategoryData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }} barSize={24}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="categoria" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="valor" fill="#FF6B2B" radius={[4, 4, 0, 0]} name="valor" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Sellers Ranking */}
        <div className="card">
          <div className="card-title" style={{ marginBottom: 16 }}>Ranking de Vendedores</div>
          {mockSellers.map((s, i) => (
            <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div style={{ width: 22, fontSize: '0.8rem', fontWeight: 700, color: i === 0 ? 'var(--warning)' : 'var(--text-muted)', textAlign: 'center' }}>
                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i+1}`}
              </div>
              <div className="avatar avatar-sm">{s.initials}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.83rem' }}>{s.name}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{s.deals} deals · {s.conversion} conversão</div>
                <div className="progress-bar" style={{ marginTop: 5 }}>
                  <div className="progress-fill" style={{ width: `${parseInt(s.conversion)}%` }} />
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--accent)', textAlign: 'right' }}>{s.revenue}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
