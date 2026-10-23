# Pilha de notificações

## Durante o jogo

Notify e chamados compartilham até cinco vagas por posição. Como os chamados
usam `middle-right`, com a configuração padrão há uma única coluna à direita,
com até cinco cards somando os dois tipos. VehicleLock continua separado,
substituindo o aviso anterior no rodapé.

A notify define `SetNuiZindex(99998)` ao iniciar o resource, ficando acima da
HUD durante o jogo. A margem lateral padrão continua em `1.5rem`, sem reservar
posição fixa para os indicadores personalizáveis da HUD.

Os popups de chamados mostram código, horário, título e local de forma compacta.
Nome, veículo e ações ficam na consulta pelo F2. O histórico mantém o `Total`
enviado pelo client (atualmente 10; frontend aceita de 1 a 100).

## Fila

- O timer começa somente ao exibir o card.
- Notify mantém a ordem de chegada. Um chamado pendente tem prioridade na próxima
  vaga, sem interromper cards visíveis.
- Até 50 pendentes por posição, somando notify e chamados. Acima disso, sai o
  pendente mais antigo; cards já visíveis terminam normalmente.
- Quando um chamado sai do histórico, seu popup ativo ou pendente também é removido.
- O contador mostra os avisos esperando. Textos extremos têm rolagem interna.
- Timers de cards removidos são cancelados imediatamente.

Os limites ficam em `STACK_LIMIT` e `QUEUE_LIMIT`, em `src/stores/notifications.js`.

## Consulta de chamados

O F2 abre a lista completa, com rolagem e ações. A consulta começa no primeiro
item, limpa popups de chamados ativos e pendentes e não os restaura ao fechar.
Somente durante essa consulta as notify da direita se afastam do painel, já que
o jogador está usando o mouse para consultar os detalhes.

## Teste no navegador

Abra `/?stress` para uma rajada intercalada de 60 notify e 30 chamados, ou
`/?stress&history` para a consulta completa. No console:

```js
nui.stress({ notifications: 60, calls: 30, timer: 12000 });
nui.stress({ notifications: 0, calls: 100, history: true });
```

Cada execução acrescenta mensagens. Recarregue a página para começar do zero.
O mock limita cada rajada a 1.000 eventos de cada tipo.
