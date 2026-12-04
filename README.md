# 🎮 PlayHub — Dark Premium

**Um catálogo de jogos com interface moderna, responsiva e tema Dark Premium.**

O PlayHub é um projeto acadêmico desenvolvido na disciplina de Desenvolvimento de Interfaces. Seu objetivo é apresentar uma plataforma de jogos com navegação intuitiva, recursos de pesquisa, filtros, favoritos e sistema de autenticação.

🔗 **Repositório:** https://github.com/giovannacramos-ai/PlayHub

---

## 📌 Funcionalidades

- **Catálogo de jogos:** reúne 300 títulos.
- **Pesquisa:** permite localizar jogos pelo catálogo.
- **Filtros e paginação:** facilitam a navegação entre os jogos.
- **Favoritos:** permite salvar jogos localmente.
- **Carrossel:** possui setas laterais e indicadores clicáveis.
- **Autenticação:** cadastro, login e gerenciamento de sessão.
- **Recuperação de senha:** utiliza tokens com validade de 30 minutos.
- **Detalhes dos jogos:** apresenta informações específicas quando disponíveis no catálogo.
- **Capas dos jogos:** utiliza imagens da Steam quando disponíveis e uma arte alternativa quando necessário.
- **Tema escuro e claro:** permite alternar a aparência da interface.
- **Design responsivo:** adapta o layout a diferentes tamanhos de tela.

## 🛠️ Tecnologias utilizadas

| Tecnologia | Aplicação |
|---|---|
| HTML5 | Estrutura das páginas |
| CSS3 | Estilização e responsividade |
| JavaScript | Interatividade e catálogo |
| PHP | Autenticação e processamento |
| MySQL | Armazenamento de dados |

## 📂 Organização do projeto

```text
PlayHub/
│
├── api/
│   └── Endpoints de autenticação
│
├── assets/
│   └── Imagens e recursos visuais
│
├── css/
│   └── Arquivos de estilo
│
├── js/
│   └── Scripts e dados dos jogos
│
├── config.php
├── database.sql
├── index.html
├── login.html
├── login.php
├── reset-password.php
└── README.md
```

## 💻 Requisitos para execução

Para executar o projeto localmente, são necessários:

- Windows ou outro sistema compatível;
- XAMPP ou servidor equivalente;
- PHP 8 ou superior;
- MySQL ou MariaDB;
- Extensões PDO e `pdo_mysql` habilitadas;
- Navegador atualizado.

## 🚀 Como executar localmente

1. Instale e abra o XAMPP.
2. Coloque a pasta do projeto em `C:\xampp\htdocs\PlayHub`.
3. Inicie os serviços Apache e MySQL.
4. Acesse o phpMyAdmin pelo endereço `http://localhost/phpmyadmin`.
5. Crie ou selecione o banco de dados e importe o arquivo `database.sql`.
6. Confira as configurações de conexão no arquivo `config.php`.
7. Abra o projeto no navegador:

   `http://localhost/PlayHub/`

8. Acesse a tela de login, crie uma conta e teste a autenticação.

**Importante:** o projeto utiliza PHP e MySQL. Por isso, não funciona corretamente abrindo os arquivos HTML diretamente ou utilizando apenas o Live Server do VS Code.

## 🔐 Segurança e recuperação de senha

O sistema de autenticação utiliza:

- Sessões PHP;
- Proteção CSRF;
- Criptografia de senhas com `password_hash`;
- Tokens de recuperação de senha;
- Validade de 30 minutos para os tokens;
- Uso único dos tokens de recuperação.

O envio do link de recuperação depende da configuração de SMTP ou de uma função `mail()` funcional no servidor.

No XAMPP, o envio de e-mails normalmente exige configuração adicional.

## 🗃️ Banco de dados

O arquivo `database.sql` contém a estrutura inicial do banco de dados utilizado pelo sistema.

Ele inclui as tabelas necessárias para o funcionamento da autenticação e da recuperação de senha.

Não publique senhas reais, dados pessoais de usuários ou cópias de bancos de dados com informações privadas.

## 🌐 Publicação e hospedagem

O código-fonte está disponível publicamente no GitHub:

https://github.com/giovannacramos-ai/PlayHub

**Atenção:** o GitHub Pages não executa PHP nem MySQL. Para disponibilizar o sistema completo na internet, será necessário utilizar uma hospedagem compatível com PHP e banco de dados.

Também será necessário configurar HTTPS, conexão com o banco de dados e serviço de envio de e-mails.

## 🖼️ Imagens e informações dos jogos

As capas externas dependem da disponibilidade das imagens e dos respectivos identificadores da Steam.

Quando uma imagem não está disponível, o projeto utiliza uma arte alternativa local.

O catálogo possui 300 jogos, mas nem todos têm todas as informações detalhadas cadastradas. Os campos sem dados confirmados são apresentados como não informados.

## 🎓 Sobre o projeto

O PlayHub foi desenvolvido como atividade acadêmica com o propósito de aplicar conhecimentos de desenvolvimento web, organização de arquivos, criação de interfaces, responsividade, interatividade e integração com banco de dados.

**Projeto:** PlayHub — Dark Premium  
**Categoria:** Desenvolvimento de Interfaces  
**Repositório:** GitHub público

---

*Desenvolvido para fins acadêmicos e de aprendizado.*
