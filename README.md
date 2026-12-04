<p align="center">
  <img src="assets/playhub-logo.png" alt="Logotipo PlayHub" width="128">
</p>

<h1 align="center">🎮 PlayHub — Dark Premium</h1>

<p align="center"><strong>Seu próximo universo começa aqui.</strong></p>

<p align="center">
  Descubra novos jogos, explore diferentes estilos e personalize sua jornada gamer.
</p>

<p align="center">
  <a href="https://github.com/giovannacramos-ai/PlayHub/releases/tag/v1.0.0"><strong>Public Edition v1.0.0</strong></a> ·
  <a href="#funcionalidades">Funcionalidades</a> ·
  <a href="#instalação-local-no-windows">Instalação</a> ·
  <a href="FONTES-CATALOGO.md">Fontes do catálogo</a>
</p>

---

## Sobre o projeto

O **PlayHub** é uma plataforma web acadêmica dedicada à descoberta de jogos digitais. Desenvolvida na disciplina de Desenvolvimento de Interfaces (2026), a aplicação combina uma identidade visual Dark Premium com recursos de pesquisa, interação e personalização da experiência do jogador.

Mais do que um catálogo, o projeto integra frontend, backend e banco de dados para permitir que os usuários explorem títulos, organizem seus favoritos, registrem avaliações e acompanhem sua evolução em um dashboard personalizado. A interface foi construída com atenção à responsividade, à usabilidade e às diretrizes de acessibilidade WCAG, sem alegar conformidade integral.

| Catálogo | Identidade visual | Experiência |
| :---: | :---: | :---: |
| **300 registros** de jogos | **303 artes** ilustrativas locais | **10 conquistas** calculadas pela atividade |
| **6 categorias** para explorar | Temas claro e escuro | Perfil, favoritos e avaliações |

### Tecnologias em destaque

**HTML5 · CSS3 · JavaScript · PHP · MySQL/MariaDB · PDO · PHPMailer · Google reCAPTCHA**

A edição pública foi preparada com descrições em português redigidas com assistência de IA, artes ilustrativas não oficiais e referências individuais para os jogos, preservando a identidade do projeto e documentando conteúdos de terceiros.

> **Projeto acadêmico independente.** O GitHub disponibiliza o código-fonte; para executar todas as funcionalidades, é necessário configurar um servidor PHP, o banco de dados e os serviços externos. A release v1.0.0 está disponível no repositório.

## Objetivo e público-alvo

O PlayHub foi desenvolvido para pessoas que desejam descobrir novos jogos, comparar informações e organizar seus títulos preferidos em uma interface única. A proposta é facilitar a escolha de um próximo jogo, seja por gênero, interesse, requisitos técnicos ou avaliações da comunidade.

No contexto acadêmico, o projeto demonstra a aplicação prática de desenvolvimento de interfaces, design visual, programação web, persistência de dados, acessibilidade e controle de versões.

O PlayHub é um **catálogo informativo e interativo**: não é uma loja, não comercializa jogos e não permite jogar ou baixar os títulos diretamente. Os links de referência encaminham para páginas externas.

## Funcionalidades

### 🏠 Página inicial e navegação

- Cabeçalho com identidade visual, atalhos de navegação e acesso à conta.
- Seção de apresentação com chamada para explorar o catálogo.
- Carrossel com três destaques ilustrativos, setas laterais e indicadores de seleção.
- Alternância automática dos destaques a cada 6,5 segundos, respeitando a preferência de movimento reduzido; pausa durante a interação por foco ou passagem do ponteiro.
- Seção Sobre, formulário de contato demonstrativo e rodapé com atalhos.

O formulário de contato valida nome, e-mail, assunto e mensagem no navegador, mas não transmite mensagens a um servidor.

### 🎮 Catálogo e descoberta de jogos

O catálogo contém **300 registros identificados individualmente**, organizados em seis categorias:

| Categoria | Tipo de experiência |
|---|---|
| Ação | Combate, desafios e reflexos |
| RPG | Progressão, personagens e exploração |
| FPS | Jogos de tiro em primeira pessoa |
| Indie | Produções independentes e propostas variadas |
| Corrida | Velocidade e competições automobilísticas |
| Aventura | Exploração, descobertas e narrativas |

O visitante pode pesquisar por nome, combinar pesquisa e filtros, ordenar de A a Z ou de Z a A, visualizar os melhores avaliados e navegar entre páginas com até 24 registros. A opção de favoritos permite restringir os resultados aos jogos salvos.

As fichas apresentam, conforme disponibilidade, descrição em português, desenvolvedora, distribuidora, lançamento, plataformas, modos de jogo, requisitos mínimos e recomendados, premiações e fonte de referência. Informações técnicas e datas devem ser confirmadas nas páginas oficiais.

<p align="center">
  <img src="assets/catalogo/destaque-1.svg" alt="Exemplo de arte geométrica de destaque do catálogo público PlayHub" width="720">
</p>
<p align="center"><em>Arte ilustrativa da Public Edition; não é uma capa oficial nem uma captura da interface.</em></p>

Os cartões são gerados dinamicamente em JavaScript a partir de `games-data.js` e `ultimate-data.js`. Os identificadores são mantidos entre versões para preservar a associação com favoritos e avaliações. Existem registros legados/duplicados; a quantidade representa fichas de catálogo, não necessariamente títulos distintos.

### 👤 Conta e perfil do jogador

O sistema permite cadastrar uma conta, entrar e sair de uma sessão e acessar uma área personalizada. No perfil, o jogador pode alterar o nome de exibição, selecionar um avatar, adicionar ou remover uma foto e escrever uma biografia de até 500 caracteres.

As fotos são validadas no servidor (JPG, PNG ou WebP, até 2 MB e 4096 pixels por lado). A autenticação utiliza PHP, sessões e senhas armazenadas como hash, além de verificação reCAPTCHA.

A recuperação de senha utiliza um link temporário enviado por e-mail via PHPMailer/SMTP, válido por 30 minutos. O envio e o acesso ao link dependem da configuração privada do SMTP, da conectividade e do endereço correto do servidor. A alteração de senha pelo perfil exige a senha atual.

### ❤️ Favoritos e biblioteca pessoal

- Visitantes podem salvar favoritos no armazenamento local do navegador.
- Para contas autenticadas, os favoritos ficam vinculados ao usuário no banco de dados.
- É possível adicionar e remover jogos pelo catálogo, consultar a biblioteca no perfil e filtrar os cartões pelos títulos salvos.

### ⭐ Avaliações e comentários

Usuários autenticados podem atribuir uma nota de 1 a 5 estrelas e escrever um comentário opcional de até 1.000 caracteres. Cada conta possui uma avaliação por registro de jogo, que pode ser atualizada ou excluída.

A API calcula a média e a quantidade de avaliações da comunidade. A ficha do jogo mostra comentários recentes, e o perfil reúne o histórico de avaliações do jogador.

### 🏆 Dashboard, níveis e conquistas

O dashboard apresenta quantidade de favoritos, jogos avaliados, média das notas dadas, comentários e distribuição de favoritos por categoria.

O nível é calculado a partir da atividade atual do jogador:

```js
const nivel = 1 + Math.floor((favoritos + avaliacoes) / 10);
```

Por exemplo, 23 favoritos e 12 avaliações resultam no nível 4.

| Conquista | Critério |
|---|---|
| Player One | Acessar o dashboard autenticado |
| Primeiro favorito | 1 favorito |
| Primeira avaliação | 1 avaliação |
| Voz da comunidade | 5 comentários |
| Explorador | Favoritos em 6 categorias |
| Colecionador | 25 favoritos |
| Crítico gamer | 25 avaliações |
| Mestre gamer | 50 avaliações |
| Lenda PlayHub | 100 avaliações |
| Colecionador supremo | 100 favoritos |

As conquistas refletem os dados atuais e não constituem prêmios comerciais. Remover favoritos ou avaliações pode alterar o nível e o progresso.

## Identidade visual e experiência do usuário

A identidade **Dark Premium** utiliza superfícies escuras, destaques em roxo e cores complementares para criar uma linguagem visual associada ao universo gamer. A paleta foi centralizada em variáveis CSS, favorecendo a consistência e a manutenção.

| Cor | Hexadecimal (tema escuro) | Aplicação |
|---|---|---|
| Fundo | `#101018` | Base da interface |
| Superfície | `#181822` | Painéis e cartões |
| Roxo | `#A78BFA` | Identidade, ações e destaques |
| Rosa | `#F472B6` | Cor complementar |
| Turquesa | `#5EEAD4` | Acentos e feedback visual |
| Texto principal | `#F5F4FA` | Legibilidade |

O design utiliza hierarquia visual, agrupamento de informações, componentes reutilizáveis e mensagens de retorno para apoiar a usabilidade. A responsividade combina CSS Grid, Flexbox e media queries: o catálogo se adapta de três para duas e, em telas estreitas, uma coluna.

### Acessibilidade

O projeto inclui:

- Alternância entre temas claro e escuro e opção de alto contraste.
- Ajuste de tamanho de fonte e restauração das preferências.
- Indicadores de foco, link para pular ao conteúdo principal e atributos ARIA em componentes interativos.
- Suporte à preferência de movimento reduzido e mensagens de estado em regiões dinâmicas.

A implementação toma as [WCAG 2.2](https://www.w3.org/TR/WCAG22/) como referência. O contraste e a navegação precisam de avaliação contínua; esses recursos não representam certificação de conformidade integral.

## Como o sistema funciona

```mermaid
flowchart TD
    A["Navegador - HTML, CSS e JavaScript"]
    B["API PHP - regras e validacoes"]
    C["MySQL / MariaDB - dados da conta"]
    D["Catalogo local - arquivos JS e SVG"]
    E["Google reCAPTCHA e SMTP"]
    A --> D
    A <-->|HTTP / JSON| B
    B <-->|PDO / SQL| C
    B <-->|Servicos externos| E
```

A interface é executada no navegador; as operações de conta são processadas no servidor. O catálogo e suas artes são distribuídos como arquivos locais, enquanto o banco persiste os dados de usuário e suas interações.

### Banco de dados

O script `database-install.sql` cria oito tabelas:

| Tabela | Finalidade |
|---|---|
| `users` | Cadastro e hash das senhas |
| `player_profiles` | Avatar |
| `player_customization` | Biografia e foto |
| `player_favorites` | Jogos favoritos por conta |
| `player_reviews` | Notas e comentários |
| `password_resets` | Tokens de recuperação, validade e uso |
| `password_change_limits` | Limites de tentativas de alteração de senha |
| `playhub_rate_limits` | Limitação de requisições em operações protegidas |

## Desenvolvimento e validação

O PlayHub evoluiu de uma interface estática para uma aplicação integrada com autenticação, persistência, personalização, avaliações e recursos de acessibilidade. A Public Edition foi preparada separadamente da instalação original.

| Validação | Resultado informado no desenvolvimento |
|---|---|
| Sintaxe PHP | 22 arquivos aprovados na verificação |
| Instalação limpa | 19/19 testes funcionais |
| Public Edition | 15/15 testes funcionais |
| Security Pro | 15 testes funcionais aprovados |
| Responsive Pro | 18 testes funcionais aprovados |

Esses resultados correspondem às verificações realizadas durante o desenvolvimento e não garantem funcionamento em todos os ambientes. A recuperação por e-mail não foi validada separadamente na Public Edition; a instalação original apresentou falhas posteriores de configuração/conectividade em investigação.

### Próximas evoluções

- Revisão individual das fichas e eliminação planejada de registros duplicados.
- Testes mais abrangentes de acessibilidade, segurança e compatibilidade.
- Melhorias na recuperação de senha e na configuração para implantação.
- Possível hospedagem com HTTPS e administração dinâmica do catálogo.
- Integração futura do formulário de contato com um serviço de mensagens.


## Tecnologias e requisitos

HTML5, CSS3, JavaScript, PHP, MySQL/MariaDB, PDO, PHPMailer e Google reCAPTCHA. Utilize uma versão suportada do PHP compatível com as dependências (o ambiente de testes informado utilizou PHP 8.5.13 e PHPMailer 7.3.0). Habilite `pdo_mysql`, `mbstring`, `curl`, `fileinfo` e `openssl`. É necessário um servidor PHP, como Apache no XAMPP, e conexão com a internet para serviços externos (as artes do catálogo público são locais).

## Instalação local no Windows

1. Baixe ou clone este repositório.
2. Coloque os arquivos na pasta `C:\xampp\htdocs\PlayHubWeb` (ajuste ao caminho do seu XAMPP). Não coloque arquivos privados ou backups nessa pasta.
3. Inicie Apache e MySQL no XAMPP.
4. Em uma instalação nova, importe **`database-install.sql`** pelo phpMyAdmin (`http://localhost/phpmyadmin`). O script cria o banco `playhub` e oito tabelas, sem dados pessoais. `database.sql` é a estrutura inicial antiga e não basta para todos os recursos. Não importe sobre uma base importante sem backup; `CREATE TABLE IF NOT EXISTS` não é uma migração de esquemas incompatíveis.
5. Configure a conexão conforme `config.php`. As variáveis `PLAYHUB_DB_HOST`, `PLAYHUB_DB_NAME`, `PLAYHUB_DB_USER` e `PLAYHUB_DB_PASS` devem ser definidas no ambiente do servidor, quando necessário. `.env.example` é apenas documentação e não é carregado automaticamente. Não utilize os valores fictícios como credenciais reais.
6. Configure reCAPTCHA e SMTP como descrito abaixo. Confira a existência de `PHPMailer/src/` e da licença original da biblioteca.
7. Abra `http://localhost/PlayHubWeb/index.html` no navegador e teste as funcionalidades com uma conta de demonstração.

### Configuração privada (fora do repositório)

Crie a pasta `C:\xampp\playhub_private` fora de `htdocs`. Os dois arquivos PHP descritos abaixo devem retornar arrays associativos PHP. Use seus próprios valores, mantenha permissões de acesso restritas e nunca publique esses arquivos.

| Arquivo privado | Chaves esperadas |
|---|---|
| `recaptcha.php` | `site_key`, `secret_key` |
| `smtp.php` | `host`, `port`, `username`, `password`, `from_name`, `base_url` |

- reCAPTCHA: configure chaves v2 do tipo checkbox para `localhost`. A implementação atual verifica esse hostname no servidor; a configuração deve ser adaptada para outro domínio.
- SMTP: utilize um provedor autorizado; por exemplo, Gmail com STARTTLS, porta 587 e senha de aplicativo, quando disponível. Mantenha a verificação TLS habilitada. Para execução local, `base_url` deve corresponder a `http://localhost/PlayHubWeb`. Um link de recuperação com localhost funciona apenas na máquina que hospeda o site.

## Estrutura do projeto

| Caminho | Responsabilidade |
|---|---|
| `index.html` | Página inicial e catálogo |
| `login.php`, `reset-password.php` | Autenticação e recuperação |
| `profile.php`, `photo.php` | Perfil do jogador e foto |
| `api/` | Endpoints PHP e validações no servidor |
| `assets/` | Identidade visual e recursos locais |
| `css/` | Estilos, temas e responsividade |
| `js/` | Interações, catálogo e dashboard |
| `PHPMailer/` | Biblioteca de e-mail e licença original |
| `config.php` | Conexão ao banco e sessões |
| `database-install.sql` | Estrutura SQL para instalações novas |
| `.gitignore`, `.htaccess` | Exclusões do Git e regras do Apache |

## Segurança e privacidade

O projeto utiliza consultas parametrizadas, hashes de senhas, tokens de recuperação com expiração e uso único, validação CSRF, reCAPTCHA, limites de tentativas, controles de sessão e validação de fotos. Os testes funcionais de Security Pro (15) e Responsive Pro (18) foram reportados como aprovados no ambiente local. A triagem de publicação inclui sintaxe PHP, verificações HTTP e busca heurística de possíveis segredos nos arquivos e no histórico Git disponível. Esses controles e testes não constituem certificação de segurança nem substituem testes de integração, auditoria de dependências ou revisão para produção.

Não inclua senhas, chaves secretas, arquivos de configuração privada, exportações com dados de usuários, fotos pessoais, logs ou backups no Git. Em hospedagem real, utilize HTTPS, conta de banco com privilégios mínimos e configurações próprias de SMTP e reCAPTCHA. A demonstração local não deve ser exposta diretamente à internet.

## Catálogo, imagens e direitos

Esta edição pública mantém 300 IDs de catálogo, incluindo registros legados/duplicados de Outer Wilds e Hitman. As descrições são textos novos em português redigidos com assistência de IA. As capas e os destaques são artes tipográficas e geométricas locais, não oficiais, sem reproduzir as capas de terceiros. Os requisitos são resumos de campos técnicos; confirme os dados nas fontes. As datas de referência podem corresponder à edição da loja, não ao lançamento original. Não há afiliação com as marcas citadas.

Veja [créditos e direitos de terceiros](THIRD_PARTY_NOTICES.md) e [fontes por jogo](FONTES-CATALOGO.md). Não há autorização geral para redistribuir capas oficiais. O aviso de créditos não é uma licença do código nem uma certificação de conformidade jurídica.

## Publicação

O GitHub é utilizado para compartilhar o código-fonte e seu histórico. GitHub Pages não executa PHP nem MySQL; a experiência completa deve ser executada em um ambiente PHP configurado. Uma implantação pública exige revisão e configuração adicionais.

---

Projeto acadêmico de Desenvolvimento de Interfaces.
