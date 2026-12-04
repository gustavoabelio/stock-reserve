# Contexto e orientações do projeto

## Objetivo

Sistema web de gerenciamento de produtos, clientes, pedidos, reservas e estoque, desenvolvido para a disciplina Laboratório de Banco de Dados da UNESP. O nome adotado anteriormente foi StockReserve; uma troca foi discutida, mas não houve escolha de outro nome nesta conversa.

A prioridade são os requisitos da disciplina. O mesmo projeto foi reaproveitado no desafio DIO "Explorando Padrões de Projetos na Prática com Java". Não ampliar o escopo para demonstrar padrões.

## Antes de trabalhar

Leia o código, a configuração, os testes e a documentação presentes no repositório. O histórico abaixo não comprova o estado atual. Identifique o que já existe antes de propor ou implementar algo.

Confira os enunciados e as modelagens quando disponíveis. Se faltarem requisitos indispensáveis da disciplina, peça especificamente o material necessário; não invente exigências.

## Domínio e regras combinadas

- Uma loja e um único estoque.
- Entidades: Cliente, Produto, Pedido, ItemPedido, MovimentacaoEstoque e Usuario.
- ItemPedido associa pedido e produto; um produto aparece uma vez por pedido, com sua quantidade.
- Todo pedido começa PENDENTE e contém pelo menos um item.
- O preço unitário é copiado do produto ao criar o pedido; alterações posteriores no produto não mudam esse preço.
- Saldo físico = entradas menos saídas.
- Reservado = soma das quantidades dos itens de pedidos PENDENTES.
- Disponível = saldo físico menos reservado.
- A reserva é representada pelos itens dos pedidos pendentes, sem entidade separada.
- Criar pedido exige disponibilidade de todos os itens. Uma falha não pode deixar reservas parciais.
- Confirmar pedido pendente gera uma SAIDA por item e altera o status para CONFIRMADO, atomicamente.
- Cancelar pedido pendente libera a reserva, altera o status para CANCELADO e não gera movimentação.
- Pedidos confirmados e cancelados são finais; repetir confirmação não pode duplicar saídas.
- ENTRADA de reposição não tem pedido/item associado. SAIDA está vinculada ao item confirmado.
- Cada movimentação registra o usuário autenticado responsável.
- A concorrência não pode permitir reservar a mesma última unidade duas vezes.

## Acesso e interface

Usuarios são funcionários; clientes representam compradores e não tinham login no escopo inicial.

Perfis combinados:
- ADMIN: administra usuários e produtos, registra entradas e também opera clientes e pedidos.
- OPERADOR: consulta dados e estoque, cadastra clientes, cria, confirma e cancela pedidos.

O professor solicitou administrador/superusuário. Diferencie perfil administrativo do sistema de conta administrativa do SGBD.

O projeto é desenvolvimento web e precisa de interface no navegador, integrada à API, para login, produtos, clientes, estoque e pedidos. Preserve a tecnologia de frontend existente; não assuma que ela já foi implementada.

## Histórico técnico confirmado em outubro de 2026

- Backend Java, Maven e Spring Boot 3.5.16, inicialmente com Java 17 como alvo; executado pelo usuário em Java 21.
- API REST com validações, tratamento de erros, autenticação Bearer e permissões.
- Persistência inicial por coleções em memória; dados perdidos ao encerrar.
- Contratos DadosLoja e UnidadeTrabalho, implementação MemoriaDadosLoja e regras em LojaService.
- Configuração por application.yml; senha inicial via APP_ADMIN_PASSWORD, sem senha fixa no código.
- Foram executados 22 testes automatizados com sucesso. O usuário também validou login, cadastros, entrada, reserva, confirmação e cancelamento.
- Frontend e integração com banco ainda estavam pendentes nessa etapa.
- O modelo físico original foi desenhado para MySQL. Confirme requisitos e implementação atuais antes de escolher ou trocar o SGBD.
- A etapa inicial sem banco não significa proibição permanente de implementar persistência.
- O README foi retirado por escolha do usuário enquanto o projeto estava em andamento.
- Nome do pacote após a padronização: br.com.stockreserve; classe principal: StockReserveApplication.

Não atribua JPA, Hibernate, PostgreSQL, H2, Lombok, JWT ou frontend ao projeto sem encontrá-los nos arquivos atuais. Não confunda este projeto com Database2Work1, de mitologia grega.

## Forma de desenvolver

- Responda em português brasileiro, de forma direta.
- Faça apenas o solicitado, com código simples, coerente com a modelagem e fácil de explicar.
- Evite overengineering, abstrações sem necessidade, funcionalidades extras e padrões artificiais.
- Para a DIO, identifique padrões efetivamente demonstráveis no código. Usar Spring não comprova automaticamente todos os padrões.
- O histórico permite explicar Singleton no escopo dos beans Spring e o contrato de armazenamento no estilo Repository. Não confunda esse Singleton com uma instância global por JVM.
- Rode as verificações apropriadas e informe o resultado real. No projeto Maven inicial: ./mvnw test no Linux/WSL e .\mvnw.cmd test no PowerShell.
- Se código e planejamento divergirem materialmente, explique a divergência antes de alterar o escopo.
- Não renomeie o projeto nem acrescente banco, frontend ou outras funcionalidades apenas por ler este contexto; siga a tarefa atual do usuário.
- Não faça commit ou push sem pedido. Mensagens de commit em inglês no estilo Conventional Commits; não acrescente atribuição de coautoria à IA.

