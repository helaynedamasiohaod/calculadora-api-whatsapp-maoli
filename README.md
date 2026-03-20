# Calculadora de Custos — API WhatsApp Business Maoli

Ferramenta web para estimar os custos mensais de uso da API WhatsApp Business, considerando disparos de mensagens (Utilitário e Marketing) e mensagens trocadas.

**URL em produção:** [calculadora.maoliai.com](https://calculadora.maoliai.com)

---

## O que faz

- Calcula o custo de **disparos de mensagens** por modelo (Utilitário ou Marketing)
- Calcula o custo de **mensagens trocadas** (conversas iniciadas pelo usuário)
- Exibe os totais em **USD e BRL** com cotação atualizada em tempo real
- Permite adicionar múltiplas linhas de disparo (diferentes réguas/campanhas)
- Busca a cotação USD/BRL automaticamente via API pública

---

## Tabela de preços (API WhatsApp Business — Brasil)

| Modelo | Custo por mensagem |
|--------|-------------------|
| Utilitário | US$ 0,0068 |
| Marketing | US$ 0,0625 |

**Utilitário:** mensagens transacionais — confirmações, notificações de pedido, alertas, OTP. Iniciadas pela empresa após opt-in do usuário.

**Marketing:** mensagens promocionais, ofertas, campanhas de engajamento. Iniciadas pela empresa para divulgação de produtos e serviços.

> Os templates são criados e gerenciados na plataforma Maoli.

---

## Stack

| Tecnologia | Versão | Função |
|-----------|--------|--------|
| React | 19 | UI |
| TypeScript | 5 | Tipagem |
| Vite | 6 | Build e dev server |
| Tailwind CSS | 4 | Estilização |
| Lucide React | — | Ícones |

---

## Estrutura do projeto

```
calculadora-api-whatsapp-maoli/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── components/
│   │   └── CalculadoraWhatsApp.tsx   # Componente principal com toda a lógica
│   ├── assets/
│   │   └── hero.png
│   ├── App.tsx                        # Entrada da aplicação
│   ├── main.tsx                       # Bootstrap React
│   └── index.css                      # Estilos globais e tema
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

---

## Como rodar localmente

**Pré-requisitos:** Node.js 18+

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev
```

Acesse `http://localhost:5173`

```bash
# Build para produção
npm run build

# Preview do build
npm run preview
```

---

## Deploy

O projeto está hospedado na **Vercel** com deploy automático a cada push na branch `master`.

| Item | Valor |
|------|-------|
| Plataforma | Vercel (Hobby) |
| Repositório | [github.com/helaynedamasiohaod/calculadora-api-whatsapp-maoli](https://github.com/helaynedamasiohaod/calculadora-api-whatsapp-maoli) |
| URL Vercel | calculadora-api-whatsapp-maoli.vercel.app |
| URL customizada | calculadora.maoliai.com |

### Configuração de domínio customizado

O domínio `maoliai.com` está registrado no **Cloudflare**. A configuração DNS utiliza:

| Tipo | Nome | Valor | Proxy |
|------|------|-------|-------|
| CNAME | `calculadora` | `fcb24ee806e7dd0d.vercel-dns-017.com` | DNS only (cinza) |

> O proxy do Cloudflare deve ficar **desativado** (nuvem cinza). Se ativado, a Vercel não consegue verificar o domínio.

---

## API de cotação

A cotação USD/BRL é buscada da API pública [AwesomeAPI](https://economia.awesomeapi.com.br):

```
GET https://economia.awesomeapi.com.br/json/last/USD-BRL
```

Em caso de falha na requisição, a cotação padrão `5.26` é mantida sem interromper o funcionamento da calculadora.

---

## Lógica de cálculo

```
Custo de envio     = Σ (quantidade_disparo × custo_por_modelo)
Custo trocadas     = quantidade_trocadas × US$ 0,0068
Total USD          = custo_envio + custo_trocadas
Total BRL          = total_USD × cotacao_atual
```
