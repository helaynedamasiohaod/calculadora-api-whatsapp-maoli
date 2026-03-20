import { useState, useEffect, useCallback } from 'react';
import { Calculator, DollarSign, RefreshCw, MessageCircle, Zap, Plus, Trash2, Settings, Megaphone } from 'lucide-react';

const CUSTO_UTILITARIO_USD = 0.0068;
const CUSTO_MARKETING_USD = 0.0625;

type TipoModelo = 'Utilitário' | 'Marketing';

interface LinhaDisparo {
  id: number;
  modelo: TipoModelo | '';
  quantidade: number;
}

function formatUSD(valor: number): string {
  return `US$ ${valor.toFixed(2)}`;
}

function formatBRL(valor: number, cotacao: number): string {
  return `R$ ${(valor * cotacao).toFixed(2).replace('.', ',')}`;
}

export default function CalculadoraWhatsApp() {
  const [cotacao, setCotacao] = useState<number>(5.26);
  const [ultimaAtualizacao, setUltimaAtualizacao] = useState<string>('');
  const [carregandoCotacao, setCarregandoCotacao] = useState(false);
  const [mensagensTrocadas, setMensagensTrocadas] = useState<number | ''>('');
  const [linhas, setLinhas] = useState<LinhaDisparo[]>([{ id: 1, modelo: '', quantidade: 0 }]);
  const [expandirInfo, setExpandirInfo] = useState<{ utilitario: boolean; marketing: boolean }>({
    utilitario: false,
    marketing: false,
  });

  const atualizarTimestamp = useCallback(() => {
    const agora = new Date();
    setUltimaAtualizacao(
      agora.toLocaleDateString('pt-BR') + ', ' + agora.toLocaleTimeString('pt-BR')
    );
  }, []);

  useEffect(() => {
    atualizarTimestamp();
  }, [atualizarTimestamp]);

  const buscarCotacao = async () => {
    setCarregandoCotacao(true);
    try {
      const res = await fetch('https://economia.awesomeapi.com.br/json/last/USD-BRL');
      const data = await res.json();
      const valor = parseFloat(data.USDBRL.bid);
      setCotacao(parseFloat(valor.toFixed(4)));
      atualizarTimestamp();
    } catch {
      // mantém cotação atual em caso de erro
    } finally {
      setCarregandoCotacao(false);
    }
  };

  const adicionarLinha = () => {
    setLinhas(prev => [...prev, { id: Date.now(), modelo: '', quantidade: 0 }]);
  };

  const removerLinha = (id: number) => {
    setLinhas(prev => prev.filter(l => l.id !== id));
  };

  const atualizarLinha = (id: number, campo: Partial<LinhaDisparo>) => {
    setLinhas(prev => prev.map(l => (l.id === id ? { ...l, ...campo } : l)));
  };

  // Cálculos
  const custoMensagemTrocada =
    typeof mensagensTrocadas === 'number' && mensagensTrocadas > 0
      ? mensagensTrocadas * CUSTO_UTILITARIO_USD
      : 0;

  const totalDisparo = linhas.reduce((acc, l) => {
    if (!l.modelo || l.quantidade <= 0) return acc;
    const custo = l.modelo === 'Utilitário' ? CUSTO_UTILITARIO_USD : CUSTO_MARKETING_USD;
    return acc + l.quantidade * custo;
  }, 0);

  const totalQtdDisparo = linhas.reduce((acc, l) => {
    if (!l.modelo || l.quantidade <= 0) return acc;
    return acc + l.quantidade;
  }, 0);

  const totalGeral = custoMensagemTrocada + totalDisparo;

  const getCustoLinha = (linha: LinhaDisparo): number => {
    if (!linha.modelo || linha.quantidade <= 0) return 0;
    const custo = linha.modelo === 'Utilitário' ? CUSTO_UTILITARIO_USD : CUSTO_MARKETING_USD;
    return linha.quantidade * custo;
  };

  return (
    <div className="min-h-screen bg-bg-base py-12 px-4">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            <Calculator className="w-8 h-8 text-violet-light" />
            <h1 className="text-3xl md:text-4xl font-display text-text-primary">
              Calculadora de Custos da API WhatsApp Business
            </h1>
          </div>
          <p className="text-text-muted font-body text-sm">
            Estime os custos mensais de envio e mensagens trocadas via API
          </p>
        </div>

        {/* Grid principal */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">

          {/* Premissas de Custos */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-6">
              <DollarSign className="w-5 h-5 text-teal" />
              <h2 className="text-lg font-display text-text-primary">Premissas de Custos</h2>
            </div>

            {/* Cotação */}
            <div className="bg-bg-surface-2 rounded-xl p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-text-secondary text-xs">Cotação USD/BRL (R$)</label>
                <button
                  onClick={buscarCotacao}
                  disabled={carregandoCotacao}
                  className="flex items-center gap-1 text-xs text-violet-light hover:text-violet transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-3 h-3 ${carregandoCotacao ? 'animate-spin' : ''}`} />
                  Atualizar
                </button>
              </div>
              <input
                type="number"
                step="0.0001"
                value={cotacao}
                onChange={e => setCotacao(parseFloat(e.target.value) || 0)}
                className="w-full bg-bg-surface border border-divider rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-violet-light transition-colors"
              />
              {ultimaAtualizacao && (
                <p className="text-text-muted text-xs mt-2">
                  Última atualização: {ultimaAtualizacao}
                </p>
              )}
            </div>

            {/* Informações */}
            <div className="space-y-3">
              <p className="text-text-secondary text-xs font-label tracking-widest uppercase mb-3">
                Informações importantes:
              </p>

              {/* Utilitário */}
              <div className="border border-divider rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <Settings className="w-4 h-4 text-teal" />
                  <span className="text-text-primary text-sm font-medium">Utilitário:</span>
                  <span className="text-text-secondary text-sm">USD {CUSTO_UTILITARIO_USD.toFixed(4)} por mensagem</span>
                </div>
                <button
                  onClick={() => setExpandirInfo(p => ({ ...p, utilitario: !p.utilitario }))}
                  className="text-violet-light text-xs mt-1 hover:text-violet transition-colors flex items-center gap-1"
                >
                  {expandirInfo.utilitario ? '▲' : '▼'} Ver descrição
                </button>
                {expandirInfo.utilitario && (
                  <p className="text-text-muted text-xs mt-2 leading-relaxed">
                    Mensagens de cunho transacional: confirmações, notificações de pedidos, alertas,
                    autenticação (OTP). Iniciadas pela empresa após opt-in do usuário.
                  </p>
                )}
              </div>

              {/* Marketing */}
              <div className="border border-divider rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-mauve" />
                  <span className="text-text-primary text-sm font-medium">Marketing:</span>
                  <span className="text-text-secondary text-sm">USD {CUSTO_MARKETING_USD.toFixed(4)} por mensagem</span>
                </div>
                <button
                  onClick={() => setExpandirInfo(p => ({ ...p, marketing: !p.marketing }))}
                  className="text-violet-light text-xs mt-1 hover:text-violet transition-colors flex items-center gap-1"
                >
                  {expandirInfo.marketing ? '▲' : '▼'} Ver descrição
                </button>
                {expandirInfo.marketing && (
                  <p className="text-text-muted text-xs mt-2 leading-relaxed">
                    Mensagens promocionais, ofertas, campanhas e conteúdo de engajamento.
                    Iniciadas pela empresa para divulgação de produtos e serviços.
                  </p>
                )}
              </div>

              <p className="text-text-muted text-xs italic">
                *Os templates são criados e gerenciados na plataforma Maoli.
              </p>
            </div>
          </div>

          {/* Cálculo de Custos */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-6">
              <Zap className="w-5 h-5 text-teal" />
              <h2 className="text-lg font-display text-text-primary">Cálculo de Custos</h2>
            </div>

            {/* Mensagens trocadas */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <MessageCircle className="w-4 h-4 text-text-secondary" />
                <h3 className="text-text-primary text-sm font-medium">Mensagens trocadas</h3>
              </div>
              <label className="text-text-muted text-xs block mb-2">
                Quantidade de mensagens trocadas / mês
              </label>
              <input
                type="number"
                min={0}
                value={mensagensTrocadas}
                onChange={e => setMensagensTrocadas(e.target.value === '' ? '' : parseInt(e.target.value) || 0)}
                placeholder="0"
                className="w-full bg-bg-surface-2 border border-divider rounded-xl px-4 py-3 text-text-primary text-sm focus:outline-none focus:border-violet-light transition-colors"
              />
            </div>

            {/* Disparo de mensagens */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Zap className="w-4 h-4 text-text-secondary" />
                <h3 className="text-text-primary text-sm font-medium">Disparo de mensagens</h3>
              </div>

              {/* Cabeçalho tabela */}
              <div className="grid grid-cols-12 gap-2 text-text-muted text-xs font-label tracking-wider uppercase pb-2 border-b border-divider mb-2">
                <div className="col-span-3">Régua</div>
                <div className="col-span-3">Modelo</div>
                <div className="col-span-2">Qtd.</div>
                <div className="col-span-2 text-right">Custo/Msg</div>
                <div className="col-span-2 text-right">Total</div>
              </div>

              {/* Linhas */}
              <div className="space-y-2">
                {linhas.map((linha, idx) => (
                  <div key={linha.id} className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-3 text-text-secondary text-xs">
                      {idx === 0 ? 'Disparo' : `Disparo ${idx + 1}`}
                    </div>
                    <div className="col-span-3">
                      <select
                        value={linha.modelo}
                        onChange={e => atualizarLinha(linha.id, { modelo: e.target.value as TipoModelo | '' })}
                        className="w-full bg-bg-surface-2 border border-divider rounded-lg px-2 py-1.5 text-text-primary text-xs focus:outline-none focus:border-violet-light transition-colors"
                      >
                        <option value="">Selecione</option>
                        <option value="Utilitário">Utilitário</option>
                        <option value="Marketing">Marketing</option>
                      </select>
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        min={0}
                        value={linha.quantidade || ''}
                        onChange={e => atualizarLinha(linha.id, { quantidade: parseInt(e.target.value) || 0 })}
                        placeholder="0"
                        className="w-full bg-bg-surface-2 border border-divider rounded-lg px-2 py-1.5 text-text-primary text-xs focus:outline-none focus:border-violet-light transition-colors"
                      />
                    </div>
                    <div className="col-span-2 text-right text-text-secondary text-xs">
                      {linha.modelo
                        ? `US$ ${(linha.modelo === 'Utilitário' ? CUSTO_UTILITARIO_USD : CUSTO_MARKETING_USD).toFixed(2)}`
                        : 'US$ 0.00'}
                    </div>
                    <div className="col-span-1 text-right text-text-primary text-xs font-medium">
                      {formatUSD(getCustoLinha(linha)).replace('US$ ', '$')}
                    </div>
                    {linhas.length > 1 && (
                      <button
                        onClick={() => removerLinha(linha.id)}
                        className="col-span-1 text-text-muted hover:text-red transition-colors flex justify-center"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                onClick={adicionarLinha}
                className="flex items-center gap-1 text-violet-light hover:text-violet text-xs mt-3 transition-colors"
              >
                <Plus className="w-3 h-3" /> Adicionar linha
              </button>

              {/* Total disparo */}
              <div className="border-t border-divider mt-3 pt-3 flex justify-between items-center">
                <span className="text-text-secondary text-xs font-medium">Total</span>
                <span className="text-text-secondary text-xs">{totalQtdDisparo}</span>
                <span className="text-text-primary text-sm font-medium">{formatUSD(totalDisparo)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Cards de resultado */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Custo de envio */}
          <div className="rounded-2xl p-6 text-center" style={{ background: 'rgba(97, 77, 162, 0.12)', border: '1px solid rgba(97, 77, 162, 0.2)' }}>
            <p className="text-3xl font-display text-text-primary mb-1">
              {formatUSD(totalDisparo)}
            </p>
            <p className="text-violet-light text-sm mb-1">
              {formatBRL(totalDisparo, cotacao)}
            </p>
            <p className="text-text-muted text-xs font-label tracking-widest uppercase">
              Custo de envio de mensagens
            </p>
          </div>

          {/* Custo mensagens trocadas */}
          <div className="rounded-2xl p-6 text-center" style={{ background: 'rgba(0, 143, 111, 0.1)', border: '1px solid rgba(0, 143, 111, 0.2)' }}>
            <p className="text-3xl font-display text-text-primary mb-1">
              {formatUSD(custoMensagemTrocada)}
            </p>
            <p className="text-teal text-sm mb-1">
              {formatBRL(custoMensagemTrocada, cotacao)}
            </p>
            <p className="text-text-muted text-xs font-label tracking-widest uppercase">
              Custo de mensagens trocadas
            </p>
          </div>

          {/* Total */}
          <div className="rounded-2xl p-6 text-center" style={{ background: 'rgba(160, 107, 200, 0.15)', border: '1px solid rgba(160, 107, 200, 0.3)' }}>
            <p className="text-3xl font-display text-text-primary mb-1">
              {formatUSD(totalGeral)}
            </p>
            <p className="text-mauve text-sm mb-1">
              {formatBRL(totalGeral, cotacao)}
            </p>
            <p className="text-text-muted text-xs font-label tracking-widest uppercase">
              Total
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
