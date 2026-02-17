# TradingView -> Telegram (MVP)

## 1) Crear el bot de Telegram
1. En Telegram busca `@BotFather`.
2. Escribe `/newbot` y sigue los pasos.
3. Guarda el `TOKEN` que te da (algo como `123456:ABCDEF`).

## 2) Crear el grupo y obtener el chat_id
1. Crea tu grupo.
2. Agrega el bot al grupo.
3. En el grupo, escribe cualquier mensaje.
4. En el navegador abre:
   `https://api.telegram.org/bot<TU_TOKEN>/getUpdates`
5. Busca `chat":{"id":-100...}` y copia ese número (es el `chat_id`).

## 3) Configurar variables
Copia `.env.example` a `.env` y completa:
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`
- `WEBHOOK_SECRET` (opcional)

## 4) Deploy rápido en Render (gratis)
1. Crea cuenta en Render.
2. New -> Web Service -> conecta repo con este código.
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Variables de entorno: pon las del `.env`.
6. Render te dará una URL tipo `https://xxxx.onrender.com`.

## 5) Configurar la alerta en TradingView
En el mensaje de la alerta, usa JSON como este:

```json
{
  "action": "BUY",
  "symbol": "EURUSD",
  "price": "1.20998",
  "sl": "1.20500",
  "tp": "1.21500",
  "timeframe": "15m",
  "strategy": "TuIndicador"
}
```

Webhook URL:
`https://TU-URL-RENDER/webhook`

Si usas `WEBHOOK_SECRET`, agrega un header:
- Key: `x-webhook-secret`
- Value: tu secreto

## 6) Probar local
```bash
npm install
npm start
```
Luego envía un POST de prueba:
```bash
curl -X POST http://localhost:3000/webhook \
  -H "Content-Type: application/json" \
  -d '{"action":"BUY","symbol":"EURUSD","price":"1.20998","sl":"1.20500","tp":"1.21500"}'
```

