# Cuida+ 💚

**Saúde pública na palma da mão.** Um site que reúne, em um só lugar, ferramentas simples para cuidar da saúde no dia a dia e usar melhor os serviços do SUS.

🔗 **Acesse:** https://thayssabragadossanto1797377674423.1200090.meusitehostgator.com.br

Projeto criado para o **Hackathon Tech Girls** (dezembro de 2026), com o tema **Saúde Pública**.

---

## O problema

- Muita gente não sabe se deve procurar a **UBS**, a **UPA** ou a **emergência**, e acaba lotando a unidade errada.
- É comum **esquecer o horário dos medicamentos** e perder doses de **vacinas**.
- Todo verão, a **dengue** volta a ser um problema no Rio de Janeiro, e cada foco parado faz diferença.
- As informações de saúde ficam espalhadas: papel, caderneta, aplicativos diferentes.

## A solução

O Cuida+ junta tudo isso em um site leve, que funciona no computador e no celular.

| Aba | O que faz |
|---|---|
| 🏠 **Início** | Carrossel **"Onde ir?"**, que explica quando procurar a UBS, a UPA 24h, a emergência (192) ou a Farmácia Popular, e atalhos para as outras abas. |
| 🦟 **Alerta Dengue** | Mapa colaborativo para marcar focos do mosquito, checklist semanal de prevenção e sinais de alerta da doença. |
| 💊 **Medicamentos** | Lembretes com horário e aviso na tela (e notificação do navegador) na hora de cada dose. |
| 💉 **Vacinas** | Caderneta digital: a pessoa informa a idade e vê as vacinas indicadas, marcando as que já tomou. |
| 📋 **Exames** | Agendamento com tipo de exame, unidade, data e horário, protocolo e acompanhamento ("Agendado" ou "Realizado"). |

### Conta e dados na nuvem
- Login com **Google** ou com **e-mail e senha**.
- Os dados ficam salvos com segurança e aparecem em qualquer aparelho.
- Também dá para **usar sem conta**: os dados ficam guardados só no navegador.
- No primeiro login, o que a pessoa já tinha cadastrado sem conta vai junto para a nuvem.

## Acessibilidade

Um site de saúde pública precisa funcionar para todo mundo, inclusive para idosos e pessoas com baixa visão:

- Fonte **Atkinson Hyperlegible**, criada para facilitar a leitura de pessoas com baixa visão.
- Cores com **contraste adequado** (padrão WCAG), conferido em cada slide do carrossel.
- A gravidade de cada serviço aparece **em texto** ("Sem urgência", "Risco de vida"), não só pela cor, o que ajuda pessoas daltônicas.
- Tags semânticas (`header`, `nav`, `main`, `section`) e textos para **leitores de tela** (`aria-label`, `aria-live`).
- Tamanhos de texto em `rem`, que acompanham o zoom do navegador.
- Layout **responsivo**, com menu adaptado para celular.

## Tecnologias

- **HTML5, CSS3 e JavaScript** (sem frameworks de JavaScript)
- **Bootstrap 5** e **Bootstrap Icons**: layout responsivo, componentes e ícones
- **Leaflet** com **OpenStreetMap**: mapa da aba Alerta Dengue
- **Firebase Authentication**: login com Google e com e-mail e senha
- **Cloud Firestore**: banco de dados na nuvem
- **localStorage**: dados no navegador para quem usa sem conta
- **HostGator**: hospedagem
- **Figma**: protótipo das telas

## Estrutura do projeto

```
cuidamais/
├── index.html   → estrutura das 5 abas e da tela de login
├── style.css    → cores, carrossel, ajustes de acessibilidade e de celular
├── script.js    → abas, medicamentos, exames, vacinas, mapa e checklist
└── login.js     → login, sincronização com o Firestore e saída da conta
```

## Segurança dos dados

Cada pessoa tem a própria pasta no banco de dados (`usuarios/{id}`), e uma regra do Firestore garante que **só a dona da conta consegue ler e alterar os próprios dados**:

```
match /usuarios/{uid}/{document=**} {
  allow read, write: if request.auth != null && request.auth.uid == uid;
}
```

Ao sair da conta, os dados também são apagados do navegador, para a próxima pessoa que usar o aparelho não vê-los.

## Como rodar no seu computador

1. Baixe ou clone este repositório.
2. Abra a pasta no **VS Code** e use a extensão **Live Server** (botão direito no `index.html` → *Open with Live Server*).
3. O login funciona em `127.0.0.1` porque esse endereço está autorizado no Firebase. Para usar o seu próprio projeto Firebase, troque o `firebaseConfig` no início do `login.js`.

## Próximos passos

- **Perfis da família:** cuidar dos medicamentos e vacinas de filhos e pais na mesma conta.
- **Unidades de saúde reais** no agendamento e no mapa, com endereço e horário.
- **Status do pedido de exame** (solicitado, confirmado, realizado), parecido com o acompanhamento da fila de regulação.
- Botão para **aumentar a fonte**.
- Transformar em **PWA**, para instalar como aplicativo no celular.

> ⚠️ O Cuida+ é um protótipo criado em um hackathon. Ele não substitui orientação médica, e as unidades de saúde do agendamento são fictícias. Em emergências, ligue **192 (SAMU)**.

---

## Autora

**Thayssa Braga dos Santos**
Estudante de Análise e Desenvolvimento de Sistemas (SENAC) e estagiária de desenvolvimento.

- GitHub: https://github.com/SEU-USUARIO
- LinkedIn: https://www.linkedin.com/in/SEU-PERFIL
- E-mail: thayssa.braga00@gmail.com
