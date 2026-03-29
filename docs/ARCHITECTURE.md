# DCM Architecture

## Components

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  Android App    │────▶│  Directory Server │◀────│  Android App    │
│  (Sender)       │     │  (FastAPI)        │     │  (Receiver)     │
│                 │     └──────────────────┘     │                 │
│  ┌───────────┐  │                               │  ┌───────────┐  │
│  │ Crypto    │  │     ┌──────────────────┐     │  │ Crypto    │  │
│  │ (OpenPGP) │  │────▶│  MAX Bot API     │────▶│  │ (OpenPGP) │  │
│  └───────────┘  │     │  (Transport)     │     │  └───────────┘  │
│                 │     └──────────────────┘     │                 │
│  ┌───────────┐  │                               │  ┌───────────┐  │
│  │ Delta Chat│  │     ┌──────────────────┐     │  │ Delta Chat│  │
│  │ Core      │  │────▶│  Email (IMAP)    │────▶│  │ Core      │  │
│  │ (Fallback)│  │     │  (Fallback)      │     │  │ (Fallback)│  │
│  └───────────┘  │     └──────────────────┘     │  └───────────┘  │
└─────────────────┘                               └─────────────────┘
```

## Message Flow

### Sending a message

1. User types message in the app
2. App looks up recipient's public key (local cache → directory server)
3. Message is encrypted with recipient's OpenPGP public key
4. Encrypted blob is base64-encoded
5. Sent via MAX Bot API (primary) or email (fallback)

### Receiving a message

1. App receives notification via MAX bot webhook / long-poll
2. Extracts base64-encoded ciphertext
3. Decrypts with local private key
4. Displays message in chat UI

## Directory Server API

| Endpoint                    | Method | Description                    |
|-----------------------------|--------|--------------------------------|
| `/api/v1/auth/request-code` | POST   | Request SMS verification code  |
| `/api/v1/auth/verify`       | POST   | Verify code, register, get JWT |
| `/api/v1/directory/lookup`  | POST   | Look up contacts by phone hash |
| `/api/v1/relay/send`        | POST   | Relay encrypted message via MAX|
| `/health`                   | GET    | Health check                   |

## Evolution Stages

### Stage 1: Centralized (MVP)
- Single directory server
- MAX Bot API as primary transport
- Email as fallback

### Stage 2: Federated
- Multiple directory nodes that sync
- Anyone can run a node
- Block one → others still work

### Stage 3: Fully Decentralized
- DHT-based directory (no servers needed)
- Mesh networking (Bluetooth/Wi-Fi Direct)
- Each device is a network node
