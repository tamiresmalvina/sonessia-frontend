# SONESSIA FRONTEND

<p align="center">Repositório do frontend da Sonessia, responsável pela interface web e pela experiência de interação dos usuários com a plataforma.</p>

<p align="center">
  <a href="https://sonessia.com.br/">Acessar a plataforma</a>
  &nbsp;
  <img src="public/images/sonessia-logo.svg" width="25" alt="Sonessia" valign="middle">
  &nbsp;
  <a href="https://github.com/tamiresmalvina/sonessia-api">Acessar o backend</a>
</p>

## Sobre o projeto

A Sonessia é uma plataforma web gratuita para criação e reprodução de ambientes sonoros personalizados. A proposta é permitir que cada pessoa combine sons de acordo com diferentes momentos e preferências, criando experiências para atividades como foco, descanso e relaxamento.

Este repositório contém o frontend da plataforma, responsável pela interface e pela experiência de interação. É nele que o usuário explora os sons disponíveis, controla a reprodução, personaliza ambientes sonoros e gerencia suas atividades na plataforma.

A aplicação se comunica com a API da Sonessia para acessar os dados e executar operações que dependem do backend.

## Funcionalidades

A interface oferece recursos para:

- Explorar sons e ambientes sonoros predefinidos;
- Reproduzir e combinar faixas, com controles individuais de volume e volume geral;
- Criar, editar e organizar ambientes sonoros personalizados;
- Criar coleções, organizar ambientes e reproduzi-los em sequência;
- Utilizar um temporizador para encerrar a reprodução ou configurar ciclos de reprodução e pausa;
- Criar uma conta, confirmar o e-mail, entrar, recuperar o acesso e gerenciar dados do perfil;
- Consultar o histórico de reprodução e retomar ambientes recentes;
- Alternar entre os temas claro e escuro;
- Acessar áreas administrativas para gerenciar áudios, ambientes, categorias e configurações.

O player, a mixagem de áudio e o temporizador são implementados no frontend, utilizando recursos do navegador. Já operações como autenticação, persistência de ambientes e coleções, gerenciamento do catálogo e registro do histórico são processadas pela API do backend.

## Tecnologias utilizadas

| Tecnologia              | Papel no frontend                                                             |
| ----------------------- | ----------------------------------------------------------------------------- |
| **React**               | Construção da interface por meio de componentes e gerenciamento de estado.    |
| **JavaScript**          | Linguagem utilizada na implementação da aplicação.                            |
| **Vite**                | Ferramenta de desenvolvimento e build da aplicação.                           |
| **React Router**        | Navegação entre páginas e áreas públicas, de usuário e administrativas.       |
| **Tailwind CSS 4**      | Estilização da interface por meio de classes utilitárias.                     |
| **Lucide React**        | Biblioteca de ícones utilizados na interface.                                 |
| **Fetch API**           | Comunicação HTTP com o backend por meio de um serviço centralizado.           |
| **Web Audio API**       | Reprodução, mixagem e controle de ganho das faixas no navegador.              |
| **Node.js test runner** | Execução dos testes automatizados com `node:test` e `node:assert`.            |
| **ESLint**              | Análise estática e aplicação das regras de qualidade configuradas no projeto. |

## Arquitetura e organização do frontend

A aplicação é inicializada em `src/main.jsx`, que conecta a interface ao componente principal e ao sistema de rotas. A navegação organiza as áreas públicas, de autenticação, de usuário e administrativas.

A interface é estruturada em componentes reutilizáveis, enquanto contextos e hooks permitem compartilhar estados relacionados à autenticação, ao tema e à reprodução. Os serviços concentram a comunicação com a API e a lógica de reprodução de áudio.

| Diretório         | Responsabilidade                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------ |
| `src/pages/`      | Páginas públicas, de autenticação, da área de usuário e da administração.                                    |
| `src/components/` | Componentes reutilizáveis, player, controles, temporizador e elementos das áreas de usuário e administração. |
| `src/layouts/`    | Estruturas visuais das áreas de usuário e administrativa.                                                    |
| `src/routes/`     | Rotas da aplicação e proteção de acesso por perfil.                                                          |
| `src/contexts/`   | Estado compartilhado de autenticação e reprodução.                                                           |
| `src/hooks/`      | Hooks reutilizáveis, incluindo funcionalidades relacionadas ao tema e ao player.                             |
| `src/services/`   | Cliente HTTP, serviços de domínio e controlador de reprodução de áudio.                                      |
| `src/styles/`     | Estilos complementares à configuração do Tailwind CSS.                                                       |
| `src/utils/`      | Funções auxiliares de validação, catálogo e fluxos da interface.                                             |
| `src/data/`       | Dados locais utilizados pela interface, como ícones de áudio.                                                |
| `src/tests/`      | Testes de serviços, autenticação, reprodução, temporizador e fluxos da interface.                            |
| `public/`         | Arquivos estáticos, incluindo o favicon SVG e recursos visuais.                                              |

## Integração com o backend

O frontend se comunica com a API da Sonessia por meio de requisições HTTP, utilizando o cliente centralizado em `src/services/api.js`. Os serviços da interface organizam as operações relacionadas à autenticação, áudios, ambientes, categorias, coleções, dashboard e histórico de reprodução.

A validação das informações, as regras de autorização e a persistência dos dados são responsabilidades do backend, enquanto o frontend apresenta os resultados e atualiza a interface de acordo com as respostas recebidas.

## Infraestrutura e implantação

A aplicação frontend é disponibilizada por meio da Vercel, responsável pela hospedagem e publicação da interface web. A plataforma pode ser acessada em [sonessia.com.br](https://sonessia.com.br/).

## Testes

O projeto utiliza o test runner nativo do Node.js, com `node:test` e `node:assert`, para executar testes automatizados.

A suíte contempla verificações de serviços, autenticação, reprodução de áudio, temporizador e fluxos da interface, contribuindo para a validação do comportamento da aplicação.

## Licença

Todos os direitos são reservados. Conforme o arquivo [LICENSE.md](LICENSE.md), o código-fonte está disponibilizado publicamente apenas para consulta e visualização. A disponibilização pública não concede licença ou autorização para uso, reprodução, modificação ou distribuição do código.
