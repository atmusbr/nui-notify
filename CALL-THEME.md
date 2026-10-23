# Personalização dos chamados

O tema padrão fica em `Config.CallTheme["default"]`, em `../shared/shared.lua`.
O segundo argumento de `NotifyPush` seleciona um preset pelo nome;
nomes ausentes ou desconhecidos usam `default`.
Cada `NotifyPush` também pode enviar `Data.Theme` para sobrescrever apenas
os campos desejados. Sem configuração, a borda e o código seguem a cor
central do VRP. O tema é mantido no histórico de cada chamado.

```lua
TriggerClientEvent("NotifyPush", source, {
    Code = "10-50",
    Title = "Acidente de trânsito",
    Coords = { x = 215.7, y = -810.2, z = 30.7 },
    Color = 5, -- Cor do blip (comportamento existente).
    Theme = {
        background = "linear-gradient(120deg, #282018f2, #111315f2)",
        border = "linear-gradient(120deg, #fda84f, #fda84f22)",
        title = "#ffffff",
        text = "#d1d1d1",
        tag = { background = "#fda84f18", color = "#fda84f" },
        actions = { background = "#fda84f12", color = "#fda84f" },
    }
})
```

`background`, `border`, `tag.background` e `actions.background` aceitam
cores CSS, transparência e gradientes. `title`, `text`, `tag.color` e
`actions.color` recebem cores CSS. Campos internos de `tag` e `actions`
são mesclados com o padrão individualmente.

## Contrato NUI

`Action = "Call"`, `Payload = { Call = Data, Total = Amount, Theme = Config.CallTheme }`.
`Call.Theme` é opcional e tem prioridade sobre `Payload.Theme`.
O payload antigo `{ Call, Total }` continua aceito.

As ações continuam usando `Waypoint { Coords }`, `Phone { Phone }` e `Close {}`,
no resource atual. O tema central continua vindo de `Theme {}` via VRP.

## Mock

Abra `/?calls` no servidor de desenvolvimento ou execute `nui.previewCalls()`
no console. Para um caso personalizado:

```js
nui.call({
  Title: "Chamado personalizado",
  Theme: {
    background: "#15171bf2",
    border: "linear-gradient(90deg, #38bdf8, #818cf8)",
    tag: { color: "#38bdf8" },
  },
});
nui.openCalls();
```

Escape fecha a consulta. Marcar local e ligar disparam os callbacks e encerram
a consulta. O mock apenas registra essas ações no console.
