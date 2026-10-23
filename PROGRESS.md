# Modos de progresso

As notificações aceitam `bar`, `circle` e `icon`.

- `bar`: barra abaixo da mensagem.
- `circle`: círculo no canto superior direito.
- `icon`: contorno do ícone que esvazia de cima para baixo até a notificação desaparecer.

O padrão global fica em `Config.Mode`, em `../shared/shared.lua`.
Valores desconhecidos no frontend continuam usando `bar`.

## Lua

O sexto argumento do evento existente `Notify` define o modo:

```lua
TriggerEvent("Notify", "Atenção", "Área restrita.", "amarelo", 6000, "middle-right", "icon")
```

## NUI e mock

`Action = "Notify"` recebe `Payload.Progress = "icon"`.
O client já encaminha o argumento `Mode` para `Progress`, sem mudança na assinatura.

```js
nui.notify('amarelo', 'Atenção', 'Área restrita.', {
  Timer: 6000,
  Progress: 'icon',
});
```

As cores do contorno usam `theme.progress.color` e `theme.progress.background`
(cores CSS). O tamanho acompanha `theme.icon.size`, preservando o espaço do ícone.
O modo `icon` substitui a barra e o círculo; não adiciona um segundo timer.
`nui.preview()` inclui os três modos para comparação.
