# PlayHub — Dark Premium

Projeto acadêmico de Desenvolvimento de Interfaces com catálogo de jogos, autenticação PHP/MySQL e interface responsiva.

## Recursos
- Catálogo com 300 jogos, pesquisa, filtros, paginação e favoritos locais.
- Carrossel com setas laterais e indicadores clicáveis.
- Login e cadastro com PHP, MySQL, sessões, CSRF e `password_hash`.
- Fluxo de recuperação de senha por token com validade de 30 minutos. O envio depende de SMTP/`mail()` configurado no servidor.
- Capas da Steam para títulos com App ID cadastrado e capa alternativa local quando a imagem externa falhar ou não existir.
- Ficha detalhada: dados específicos são exibidos quando foram cadastrados; campos sem fonte confirmada aparecem como não informados.
- Tema escuro/claro, acessibilidade e layout responsivo.

## Requisitos
- PHP 8+ com PDO e `pdo_mysql`.
- MySQL/MariaDB.
- Apache ou servidor equivalente com suporte a PHP.

## Instalação local (XAMPP)
1. Extraia `PlayHub_Dark_Premium_Pro` em `C:\xampp\htdocs\PlayHub`.
2. Inicie Apache e MySQL pelo XAMPP.
3. Abra `http://localhost/phpmyadmin`, importe `database.sql`.
4. Confira as variáveis de conexão em `config.php` (padrão local do XAMPP: `root` sem senha, se não foi alterado).
5. Acesse `http://localhost/PlayHub/`. O PHP não funciona pelo Live Server nem abrindo HTML com duplo clique.
6. Entre em `login.php`, crie uma conta e teste o login.

## Recuperação de senha
A tabela `password_resets` é criada pelo `database.sql`. Para enviar e-mails de recuperação, configure no servidor `PLAYHUB_BASE_URL`, `PLAYHUB_MAIL_FROM` e um serviço SMTP/`mail()` funcional. No XAMPP local, o envio de e-mail geralmente não vem configurado. Sem SMTP, o sistema não consegue entregar o link; não há senha temporária nem link exposto na tela.

## Publicar no GitHub
1. Crie um repositório público chamado `playhub`.
2. Não envie `.env`, senhas, tokens, dados de usuários ou cópias do banco real. O `.gitignore` já bloqueia arquivos locais comuns.
3. Envie o conteúdo desta pasta para o repositório (incluindo `database.sql`, que contém apenas a estrutura inicial).
4. O GitHub Pages não executa PHP/MySQL. O repositório público serve para compartilhar o código; para disponibilizar login online, hospede o projeto em serviço compatível com PHP e banco de dados e configure HTTPS e SMTP.

### Envio pelo Git (terminal)
```bash
git init
git add .
git commit -m "Publica projeto PlayHub Dark Premium"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/playhub.git
git push -u origin main
```
Substitua `SEU-USUARIO` pelo seu usuário do GitHub. Se o repositório já tiver commits, siga a orientação do GitHub para evitar sobrescrever o histórico.

## Dados do catálogo
Os 300 títulos estão em `js/games-data.js`. As informações específicas são preenchidas apenas para jogos cujos dados foram cadastrados no projeto. Os demais mostram claramente os campos ainda não informados. As capas da Steam dependem de internet e da disponibilidade do App ID; a arte local é usada como fallback, não como capa oficial.
