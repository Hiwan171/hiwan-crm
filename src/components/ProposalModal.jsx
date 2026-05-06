import { useState } from 'react';
import { 
  X, Download, Send, MessageCircle, FileText, 
  CheckCircle2, Plus, Trash2
} from 'lucide-react';
import { useData } from '../context/DataContext';

export default function ProposalModal({ deal, onClose }) {
  const { showToast } = useData();
  const [items, setItems] = useState([
    { id: 1, desc: 'Licenciamento Hiwan CRM - Anual', qty: 1, price: 42000 },
    { id: 2, desc: 'Implementação e Treinamento', qty: 1, price: 5500 },
    { id: 3, desc: 'Suporte Premium 24/7', qty: 12, price: 450 },
  ]);

  const subtotal = items.reduce((sum, item) => sum + (Number(item.qty) * Number(item.price)), 0);
  const discount = 1500;
  const total = subtotal - discount;

  const addItem = () => {
    const newItem = { id: Date.now(), desc: 'Novo Serviço', qty: 1, price: 0 };
    setItems([...items, newItem]);
  };

  const removeItem = (id) => {
    setItems(items.filter(i => i.id !== id));
  };

  const updateItem = (id, field, value) => {
    setItems(items.map(i => i.id === id ? { ...i, [field]: value } : i));
  };

  const handleSendWhatsapp = () => {
    const text = `Olá! Segue a proposta comercial para a ${deal.company}. \n\n*Resumo:* \nNegócio: ${deal.title} \nValor Total: R$ ${total.toLocaleString('pt-BR')} \n\nVocê pode visualizar os detalhes completos aqui: [LINK_DA_PROPOSTA]`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    showToast('Proposta compartilhada via WhatsApp.', 'success');
  };

  const handleSendEmail = () => {
    showToast('Enviando e-mail para o cliente...', 'info');
    setTimeout(() => showToast('E-mail enviado com sucesso!', 'success'), 1500);
  };

  const handleDownloadPDF = () => {
    const element = document.getElementById('proposal-paper');
    if (!element) return;

    showToast('Gerando PDF de alta resolução...', 'info');

    const opt = {
      margin:       0,
      filename:     `Proposta_${deal.company.replace(/\s+/g, '_')}.pdf`,
      image:        { type: 'jpeg', quality: 1.0 },
      html2canvas:  { 
        scale: 2, 
        useCORS: true, 
        letterRendering: true,
        scrollX: 0,
        scrollY: 0
      },
      jsPDF:        { unit: 'pt', format: 'a4', orientation: 'portrait' }
    };

    // Use html2pdf (global variable from script tag)
    window.html2pdf().set(opt).from(element).save()
      .then(() => {
        showToast('Download concluído.', 'success');
      })
      .catch(err => {
        console.error('Erro ao gerar PDF:', err);
        showToast('Erro ao gerar PDF. Tente novamente.', 'danger');
      });
  };


  return (
    <div className="modal-overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
      <div className="modal-box" style={{ maxWidth: 1100, width: '100%', height: '95vh', display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
        
        <div style={{ padding: '12px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-card)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <FileText size={18} color="var(--accent)" />
            <h2 className="modal-title" style={{ margin: 0, fontSize: '1rem' }}>Gerador de Proposta Comercial</h2>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 300px', overflow: 'hidden' }}>
          
          <div style={{ padding: '20px', overflowY: 'auto', overflowX: 'hidden', background: '#e2e8f0', display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
            <div style={{ transform: 'scale(0.7)', transformOrigin: 'top center', width: '800px', minWidth: '800px', marginBottom: '-330px' }}>
              <div id="proposal-paper" style={{ background: '#fff', width: '100%', minHeight: '1120px', padding: '60px', boxShadow: '0 10px 30px rgba(0,0,0,0.15)', color: '#1e293b', fontFamily: '"Inter", sans-serif', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 60 }}>
                  <div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#FF6B2B', letterSpacing: -1.5 }}>HIWAN<span style={{ color: '#0ea5e9' }}>CRM</span></div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 4 }}>Soluções Inteligentes em Vendas</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>PROPOSTA #2026-042</div>
                    <div style={{ fontSize: '0.9rem', color: '#64748b' }}>Data: {new Date().toLocaleDateString('pt-BR')}</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginBottom: 50 }}>
                  <div>
                    <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: '#94a3b8', fontWeight: 700, marginBottom: 10 }}>Emissor:</div>
                    <div style={{ fontWeight: 700, fontSize: '1rem' }}>João Hiwan</div>
                    <div style={{ fontSize: '0.9rem', color: '#64748b' }}>Consultor Sênior</div>
                    <div style={{ fontSize: '0.9rem', color: '#64748b' }}>joao@hiwancrm.com</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: '#94a3b8', fontWeight: 700, marginBottom: 10 }}>Cliente:</div>
                    <div style={{ fontWeight: 700, fontSize: '1rem' }}>{deal.company}</div>
                    <div style={{ fontSize: '0.9rem', color: '#64748b' }}>Projeto: {deal.title}</div>
                    <div style={{ fontSize: '0.9rem', color: '#64748b' }}>Responsável: {deal.owner}</div>
                  </div>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 50 }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                      <th style={{ textAlign: 'left', padding: '12px 0', fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase' }}>Descrição</th>
                      <th style={{ textAlign: 'center', padding: '12px 0', fontSize: '0.8rem', color: '#64748b', width: 60, textTransform: 'uppercase' }}>Qtd</th>
                      <th style={{ textAlign: 'right', padding: '12px 0', fontSize: '0.8rem', color: '#64748b', width: 140, textTransform: 'uppercase' }}>Unitário</th>
                      <th style={{ textAlign: 'right', padding: '12px 0', fontSize: '0.8rem', color: '#64748b', width: 140, textTransform: 'uppercase' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map(item => (
                      <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '20px 0', fontSize: '0.95rem', fontWeight: 500 }}>{item.desc}</td>
                        <td style={{ padding: '20px 0', fontSize: '0.95rem', textAlign: 'center' }}>{item.qty}</td>
                        <td style={{ padding: '20px 0', fontSize: '0.95rem', textAlign: 'right' }}>R$ {Number(item.price).toLocaleString('pt-BR')}</td>
                        <td style={{ padding: '20px 0', fontSize: '0.95rem', textAlign: 'right', fontWeight: 700 }}>R$ {(item.qty * item.price).toLocaleString('pt-BR')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <div style={{ width: 250 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Subtotal:</span>
                      <span style={{ fontWeight: 600 }}>R$ {subtotal.toLocaleString('pt-BR')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                      <span style={{ color: '#ef4444', fontSize: '0.9rem' }}>Desconto Especial:</span>
                      <span style={{ fontWeight: 600, color: '#ef4444' }}>- R$ {discount.toLocaleString('pt-BR')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 16, borderTop: '2px solid #1e293b' }}>
                      <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>TOTAL:</span>
                      <span style={{ fontWeight: 900, fontSize: '1.2rem', color: '#FF6B2B' }}>R$ {total.toLocaleString('pt-BR')}</span>
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 60 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#1e293b', marginBottom: 12 }}>TERMOS E CONDIÇÕES</div>
                  <ul style={{ fontSize: '0.75rem', color: '#64748b', paddingLeft: 18, lineHeight: 1.6 }}>
                    <li>Esta proposta é válida por 15 dias a partir da data de emissão.</li>
                    <li>O pagamento pode ser realizado em até 12x via boleto bancário ou cartão.</li>
                    <li>O prazo estimado para início da implementação é de 5 dias úteis após assinatura.</li>
                  </ul>
                </div>

                <div style={{ marginTop: 80, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60 }}>
                  <div style={{ borderTop: '1px solid #cbd5e1', paddingTop: 12, textAlign: 'center' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>João Hiwan</div>
                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>HIWAN CRM</div>
                  </div>
                  <div style={{ borderTop: '1px solid #cbd5e1', paddingTop: 12, textAlign: 'center' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>Aprovado por</div>
                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{deal.company}</div>
                  </div>
                </div>
              </div> 
            </div> 
          </div> 

          <div style={{ background: 'var(--bg-card)', borderLeft: '1px solid var(--border)', padding: '16px', display: 'flex', flexDirection: 'column', gap: 16, overflowY: 'auto' }}>
            <div>
              <div className="drawer-section-title" style={{ marginBottom: 12 }}>Editar Itens</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {items.map(item => (
                  <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 10, background: 'rgba(255,255,255,0.02)', borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <input className="input-field" style={{ flex: 1, marginBottom: 0, fontSize: '0.72rem', height: 32 }} value={item.desc} onChange={e => updateItem(item.id, 'desc', e.target.value)} />
                      <button className="icon-btn" style={{ color: 'var(--danger)', width: 32, height: 32 }} onClick={() => removeItem(item.id)}><Trash2 size={12} /></button>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <input type="number" className="input-field" style={{ width: 50, marginBottom: 0, fontSize: '0.72rem', height: 32 }} value={item.qty} onChange={e => updateItem(item.id, 'qty', e.target.value)} />
                      <input type="number" className="input-field" style={{ flex: 1, marginBottom: 0, fontSize: '0.72rem', height: 32 }} value={item.price} onChange={e => updateItem(item.id, 'price', e.target.value)} />
                    </div>
                  </div>
                ))}
                <button className="btn btn-ghost btn-sm" style={{ border: '1px dashed var(--border)', width: '100%', height: 32, fontSize: '0.72rem' }} onClick={addItem}>
                  <Plus size={12} /> Adicionar Item
                </button>
              </div>
            </div>

            <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: 16 }}>
              <div className="drawer-section-title" style={{ marginBottom: 12 }}>Ações de Envio</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button className="btn btn-primary btn-sm" style={{ background: '#25D366', border: 'none', width: '100%', height: 36 }} onClick={handleSendWhatsapp}>
                  <MessageCircle size={14} /> WhatsApp
                </button>
                <button className="btn btn-primary btn-sm" style={{ background: 'var(--accent)', border: 'none', width: '100%', height: 36 }} onClick={handleSendEmail}>
                  <Send size={14} /> E-mail
                </button>
                <button className="btn btn-secondary btn-sm" style={{ width: '100%', height: 36 }} onClick={handleDownloadPDF}>
                  <Download size={14} /> Baixar PDF
                </button>
              </div>
            </div>

            <div style={{ padding: 12, background: 'var(--success-dim)', borderRadius: 8, border: '1px solid var(--success)' }}>
              <div style={{ display: 'flex', gap: 6, color: 'var(--success)', alignItems: 'center' }}>
                <CheckCircle2 size={14} />
                <div style={{ fontSize: '0.7rem', fontWeight: 600 }}>Pronta para envio</div>
              </div>
            </div>
          </div> 

        </div>
      </div>
    </div>
  );
}
