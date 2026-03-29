# DCM — Decentralized Chat over MAX

Защищённый мессенджер с E2E шифрованием, использующий MAX как транспорт.

## Архитектура

- **`/server`** — Сервер-справочник (FastAPI + PostgreSQL)
- **`/android`** — Android-приложение (Kotlin, Delta Chat Core)
- **`/proto`** — Спецификация протокола шифрования
- **`/docs`** — Архитектурная документация

## Быстрый старт (сервер)

```bash
# Скопировать конфиг
cp server/.env.example server/.env

# Запустить всё через Docker
docker-compose up -d

# Сервер доступен на http://localhost:8000
# Документация API: http://localhost:8000/docs
```

## Как это работает

1. Приложение генерирует OpenPGP-ключи на устройстве
2. Публичный ключ + хеш номера телефона регистрируются на сервере-справочнике
3. Сообщения шифруются публичным ключом получателя
4. Зашифрованные данные передаются через MAX Bot API
5. MAX видит только зашифрованный мусор — прочитать не может

## Транспорты

| Приоритет | Транспорт | Статус |
|-----------|-----------|--------|
| 1 | MAX Bot API | Основной — всегда в белом списке |
| 2 | Email (IMAP) | Запасной — через Яндекс/Mail.ru |
| 3 | P2P (mesh) | Будущее — Bluetooth/Wi-Fi Direct |

## Стек

- **Сервер**: Python 3.12, FastAPI, PostgreSQL, Redis, Docker
- **Android**: Kotlin, Delta Chat Core (Rust), OpenPGP
- **Протокол**: Autocrypt, OpenPGP (Ed25519 + X25519)

## Лицензия

GPLv3
