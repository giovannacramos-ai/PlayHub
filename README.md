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

## Funcionalidades

- Catálogo de 300 registros de jogos, busca, filtros, ordenação, paginação, destaques e carrossel.
- Fichas com capas, descrições, plataformas, informações técnicas e fontes, quando disponíveis.
- Cadastro, login, logout, reCAPTCHA v2, recuperação de senha por e-mail e alteração de senha pelo perfil.
- Perfil com avatar, foto e biografia; favoritos vinculados à conta; avaliações e comentários.
- Dashboard com estatísticas e conquistas baseadas na atividade do jogador.
- Temas claro e escuro, controles de acessibilidade e layout adaptável a computadores, tablets e celulares.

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
