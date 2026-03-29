# Результаты исследования — Март 2026

## Delta Chat Core

### JSON-RPC API
- Repo: `github.com/chatmail/core` (ранее `deltachat/deltachat-core-rust`)
- API: ~176 методов через JSON-RPC 2.0 over stdio
- Бинарник: `deltachat-rpc-server`
- Клиенты: Python (`deltachat-rpc-client` на PyPI), TypeScript (`@deltachat/jsonrpc-client`)
- CFFI deprecated — новые проекты только JSON-RPC

### Шифрование
- **rPGP** — чистый Rust OpenPGP
- **Autocrypt Level 1** — автообмен ключами через email-заголовки
- **SecureJoin** — верификация через QR-код
- Ключи: EdDSA (подпись) + ECDH (шифрование)

### Кастомные транспорты — КРИТИЧНО
- Транспортный слой Delta Chat **жёстко привязан к email** (IMAP/SMTP)
- Нет plugin-интерфейса для подключения альтернативных транспортов
- Есть P2P через **Iroh** (peer channels), но только для WebXDC realtime
- **Вывод**: Нельзя просто "подключить" MAX Bot API как транспорт в Delta Chat Core

### Решение для нашего проекта
Два варианта:
1. **Standalone крипто** — использовать OpenPGP напрямую (pgpainless/Bouncy Castle для Android), MAX как транспорт, Delta Chat Core только для email-fallback
2. **Прокси email** — маршрутизировать сообщения MAX через локальный email-сервер, который Delta Chat Core умеет обрабатывать

**Выбран вариант 1** — проще, чище, меньше зависимостей.

## MAX Bot API

### Базовая информация
- **URL**: `https://platform-api.max.ru`
- **Авторизация**: Header `Authorization: <token>` (query param deprecated с Oct 2025)
- **Документация**: https://dev.max.ru/docs-api
- **GitHub**: https://github.com/max-messenger

### Лимиты
| Параметр | Лимит |
|----------|-------|
| Rate limit | 30 запросов/секунду |
| Длина текста | 4000 символов |
| Загрузка файлов | до 4 ГБ |
| Редактирование/удаление | 24 часа |
| Ботов на организацию | 5 |

### Регистрация бота — КРИТИЧНО
- **Требуется верифицированное юрлицо РФ**
- ИП, самозанятые, физлица, нерезиденты — НЕ допускаются
- Ник бота: `id{ИНН}_bot` (нельзя сменить)
- Модерация перед публикацией

### SDK
- Python: `maxapi` на PyPI
- TypeScript: `@maxhub/max-bot-api`
- Go, Java, .NET — есть

### Основные эндпоинты для нас
- `GET /me` — проверка токена
- `POST /messages?chat_id={id}` — отправка сообщения
- `GET /updates` — long polling для получения сообщений
- `POST /subscriptions` — webhook (HTTPS, порт 443)

### Известные проблемы
- Webhook payload отличается от документации (обёрнут в meta-контейнер)
- Webhook автоматически отключается после 8 часов без 200 OK
