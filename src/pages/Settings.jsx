import { useState } from 'react';
import { User, Bell, Shield, Users, Link, Save, Eye, EyeOff, Zap, Plus } from 'lucide-react';
import { useData } from '../context/DataContext';



const TABS = [
  { id: 'profile', label: 'Perfil', icon: User },
  { id: 'notifications', label: 'Notificações', icon: Bell },
  { id: 'security', label: 'Segurança', icon: Shield },
  { id: 'team', label: 'Equipe', icon: Users },
  { id: 'automation', label: 'Automações', icon: Zap },
  { id: 'integrations', label: 'Integrações', icon: Link },
];


const INTEGRATIONS = [
  { name: 'Gmail', desc: 'Sincronize e-mails com contatos', connected: true, color: '#EA4335' },
  { name: 'Slack', desc: 'Receba notificações no Slack', connected: true, color: '#4A154B' },
  { name: 'WhatsApp', desc: 'Envie mensagens pelo CRM', connected: false, color: '#25D366' },
  { name: 'Zapier', desc: 'Automações com outros apps', connected: false, color: '#FF4A00' },
  { name: 'Google Calendar', desc: 'Sincronize sua agenda', connected: true, color: '#4285F4' },
  { name: 'HubSpot', desc: 'Importe dados do HubSpot', connected: false, color: '#FF7A59' },
];

export default function Settings() {
  const { user, setUser, users, automationRules, openEditModal, setActiveModal, setViewingItem, setActivePage, showToast } = useData();

  const [tab, setTab] = useState('profile');
  const [showPw, setShowPw] = useState(false);
  const [saved, setSaved] = useState(false);
  const [integrations, setIntegrations] = useState(INTEGRATIONS);
  const [form, setForm] = useState(user);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ current: '', next: '', confirm: '' });
  const [notificationPrefs, setNotificationPrefs] = useState([
    true, true, true, true, false, false,
  ]);

  const handleSave = () => { 
    const initials = form.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const updatedUser = { ...form, initials };
    setUser(updatedUser);
    setSaved(true); 
    showToast('Perfil atualizado com sucesso.', 'success');
    setTimeout(() => setSaved(false), 2000); 
  };

  
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const toggleInt = (name) => {
    setIntegrations(prev => prev.map(i => i.name === name ? { ...i, connected: !i.connected } : i));
    showToast(`Integração ${name} atualizada.`, 'success');
  };

  const promptAvatarUrl = () => {
    const nextAvatar = window.prompt('Cole a URL da nova foto de perfil:', form.avatar || '');
    if (nextAvatar !== null) {
      setForm(current => ({ ...current, avatar: nextAvatar.trim() }));
    }
  };

  const updatePassword = () => {
    if (!passwordForm.current || !passwordForm.next || !passwordForm.confirm) {
      showToast('Preencha todos os campos de senha.', 'warning');
      return;
    }
    if (passwordForm.next.length < 8) {
      showToast('A nova senha precisa ter no mínimo 8 caracteres.', 'warning');
      return;
    }
    if (passwordForm.next !== passwordForm.confirm) {
      showToast('A confirmação de senha não confere.', 'warning');
      return;
    }
    setPasswordForm({ current: '', next: '', confirm: '' });
    showToast('Senha atualizada com sucesso.', 'success');
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Configurações</h1>
          <p className="page-subtitle">Gerencie sua conta e preferências do sistema</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 20 }}>
        {/* Sidebar tabs */}
        <div className="card" style={{ padding: '12px 8px', height: 'fit-content' }}>
          {TABS.map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                className={`nav-item ${tab === t.id ? 'active' : ''}`}
                onClick={() => setTab(t.id)}
                style={{ width: '100%', marginBottom: 2 }}
              >
                <Icon size={16} className="nav-icon" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div>
          {tab === 'profile' && (
            <div className="card">
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20 }}>Informações do Perfil</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28, padding: '16px', background: 'var(--bg-secondary)', borderRadius: 10 }}>
                <div className="avatar avatar-lg" style={{ width: 64, height: 64, fontSize: '1.2rem', overflow: 'hidden' }}>
                  {form.avatar ? <img src={form.avatar} alt={form.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : user.initials}
                </div>

                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>{user.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{user.role}</div>

                  <button className="btn btn-secondary btn-sm" style={{ marginTop: 8 }} onClick={promptAvatarUrl}>Trocar foto</button>
                </div>

              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="input-group">
                  <label className="input-label">Nome Completo</label>
                  <input className="input-field" value={form.name} onChange={set('name')} />
                </div>
                <div className="input-group">
                  <label className="input-label">E-mail</label>
                  <input className="input-field" type="email" value={form.email} onChange={set('email')} />
                </div>
                <div className="input-group">
                  <label className="input-label">Telefone</label>
                  <input className="input-field" value={form.phone || ''} onChange={set('phone')} placeholder="(11) 99999-0000" />
                </div>
                <div className="input-group">
                  <label className="input-label">Cargo</label>
                  <input className="input-field" value={form.role} onChange={set('role')} />
                </div>
                <div className="input-group">
                  <label className="input-label">URL da Foto de Perfil</label>
                  <input className="input-field" placeholder="https://..." value={form.avatar || ''} onChange={set('avatar')} />
                </div>


                <div className="input-group">
                  <label className="input-label">Idioma</label>
                  <select className="input-field">
                    <option>Português (BR)</option>
                    <option>Inglês</option>
                    <option>Espanhol</option>
                  </select>
                </div>
              </div>
              <button className="btn btn-primary" onClick={handleSave}>
                <Save size={14} /> {saved ? '✓ Salvo!' : 'Salvar Alterações'}
              </button>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="card">
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20 }}>Preferências de Notificação</h2>
              {[
                ['Novo lead atribuído', 'Quando um lead é atribuído a você'],
                ['Negócio fechado', 'Quando um negócio é marcado como fechado'],
                ['Tarefa vencendo', 'Um dia antes do prazo'],
                ['Reunião agendada', 'Nova reunião na agenda'],
                ['Relatório semanal', 'Resumo de performance toda segunda'],
                ['E-mail de resposta', 'Quando um contato responde seu e-mail'],
              ].map(([title, desc], i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{desc}</div>
                  </div>
                  <label style={{ position: 'relative', display: 'inline-block', width: 44, height: 24, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={notificationPrefs[i]}
                      onChange={() => setNotificationPrefs(prev => prev.map((value, index) => index === i ? !value : value))}
                      style={{ opacity: 0, width: 0, height: 0 }}
                    />
                    <span style={{ position: 'absolute', cursor: 'pointer', inset: 0, background: notificationPrefs[i] ? 'var(--accent)' : 'rgba(255,255,255,0.1)', borderRadius: 12, transition: '0.2s' }}>
                      <span style={{ position: 'absolute', content: '', height: 18, width: 18, left: notificationPrefs[i] ? 23 : 3, bottom: 3, background: 'white', borderRadius: '50%', transition: '0.2s' }} />
                    </span>
                  </label>
                </div>
              ))}
            </div>
          )}

          {tab === 'security' && (
            <div className="card">
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20 }}>Segurança da Conta</h2>
              <div className="input-group">
                <label className="input-label">Senha Atual</label>
                <div style={{ position: 'relative' }}>
                  <input
                    className="input-field"
                    type={showPw ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={passwordForm.current}
                    onChange={e => setPasswordForm(prev => ({ ...prev, current: e.target.value }))}
                    style={{ paddingRight: 42 }}
                  />
                  <button type="button" onClick={() => setShowPw(s => !s)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="input-group">
                  <label className="input-label">Nova Senha</label>
                  <input
                    className="input-field"
                    type="password"
                    placeholder="Mínimo 8 caracteres"
                    value={passwordForm.next}
                    onChange={e => setPasswordForm(prev => ({ ...prev, next: e.target.value }))}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Confirmar Senha</label>
                  <input
                    className="input-field"
                    type="password"
                    placeholder="Repita a senha"
                    value={passwordForm.confirm}
                    onChange={e => setPasswordForm(prev => ({ ...prev, confirm: e.target.value }))}
                  />
                </div>
              </div>
              <button className="btn btn-primary btn-sm" style={{ marginBottom: 24 }} onClick={updatePassword}><Save size={14} /> Atualizar Senha</button>

              <div className="divider" />
              <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: 12 }}>Autenticação em 2 Fatores</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: 'var(--bg-secondary)', borderRadius: 10 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Autenticação 2FA</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>Adicione uma camada extra de segurança</div>
                </div>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setTwoFactorEnabled(enabled => !enabled);
                    showToast(twoFactorEnabled ? '2FA desativado.' : '2FA ativado para esta conta.', 'success');
                  }}
                >
                  {twoFactorEnabled ? 'Desativar 2FA' : 'Ativar 2FA'}
                </button>

              </div>
            </div>
          )}

          {tab === 'team' && (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Membros da Equipe</h2>
                <button className="btn btn-primary btn-sm" onClick={() => setActiveModal('user')}><Users size={14} /> Convidar</button>

              </div>
              {users.map(m => {
                const initials = m.name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase();
                return (
                <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
                  <div className="avatar avatar-md">{initials}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{m.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.email} · {m.role}</div>
                  </div>
                  <span className={`badge ${m.status === 'Ativo' ? 'badge-success' : 'badge-muted'}`}>{m.status}</span>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setViewingItem(m);
                      setActivePage('user_profile');
                    }}
                  >
                    Gerenciar
                  </button>

                </div>
              )})}
            </div>
          )}

          {tab === 'automation' && (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Regras de Alerta Automático</h2>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Defina quando o sistema deve gerar alertas baseados no tempo de inatividade.</p>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => setActiveModal('automation')}><Plus size={14} /> Nova Regra</button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {automationRules.map((rule, i) => (
                  <div key={i} className="card" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Zap size={16} color="var(--accent)" />
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{rule.action}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{rule.desc || `Alerta automático para etapa ${rule.stage}`}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Gatilho</div>
                          <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{rule.days} dias em {rule.stage}</div>
                        </div>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEditModal('automation', rule)}>Editar</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>


              <div style={{ marginTop: 24, padding: 16, background: 'rgba(59,130,246,0.05)', borderRadius: 12, border: '1px solid rgba(59,130,246,0.1)' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent)', marginBottom: 8 }}>💡 Como funciona?</h4>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  O motor de inteligência do Hiwan CRM monitora o "envelhecimento" de cada card no pipeline. 
                  Quando um lead ultrapassa o tempo definido, um alerta visual é gerado na **Agenda** e uma tarefa de alta prioridade é criada automaticamente para o vendedor responsável.
                </p>
              </div>
            </div>
          )}

          {tab === 'integrations' && (

            <div className="card">
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20 }}>Integrações</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {integrations.map(intg => (
                  <div key={intg.name} style={{ padding: '16px', background: 'var(--bg-secondary)', borderRadius: 10, border: `1px solid ${intg.connected ? 'rgba(34,197,94,0.3)' : 'var(--border)'}`, display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: `${intg.color}20`, border: `1px solid ${intg.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.75rem', color: intg.color }}>
                      {intg.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{intg.name}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{intg.desc}</div>
                    </div>
                    <button
                      className={`btn btn-sm ${intg.connected ? 'btn-secondary' : 'btn-primary'}`}
                      onClick={() => toggleInt(intg.name)}
                    >
                      {intg.connected ? 'Desconectar' : 'Conectar'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
