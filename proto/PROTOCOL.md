# DCM Protocol v0.1

## Overview

DCM (Decentralized Chat over MAX) uses end-to-end encryption with OpenPGP keys.
Messages are transported via MAX Bot API as base64-encoded ciphertext.

## Key Exchange

1. On first launch, the app generates an OpenPGP keypair (Ed25519 + X25519)
2. Private key is stored ONLY on the device (Android Keystore)
3. Public key is uploaded to the directory server along with `SHA-256(phone_number)`
4. To message someone, the app fetches their public key from the directory

## Message Format

### Envelope (sent via MAX Bot API)

```
DCM1:<base64(encrypted_message)>
```

Prefix `DCM1:` identifies the protocol version. The rest is base64-encoded OpenPGP encrypted data.

### Encrypted Payload (after decryption)

```json
{
  "v": 1,
  "type": "text",
  "body": "Hello!",
  "ts": 1711700000,
  "sender": "<phone_hash>",
  "nonce": "<random_hex>"
}
```

### Message Types

| type    | body contains                |
|---------|------------------------------|
| text    | Plain text message           |
| file    | Base64-encoded file + metadata |
| key     | Key exchange / rotation      |
| ack     | Delivery acknowledgement     |

## Transport Priority

1. **MAX Bot API** (primary) — always available under whitelist
2. **Email/IMAP** (fallback) — via Delta Chat Core, uses Yandex/Mail.ru
3. **Direct P2P** (future) — Bluetooth/Wi-Fi Direct for local mesh

## Security Properties

- **Confidentiality**: Messages encrypted with recipient's public key
- **Integrity**: OpenPGP signatures verify sender
- **Forward secrecy**: Planned for v0.2 (Double Ratchet over OpenPGP)
- **Metadata**: MAX sees sender/recipient MAX IDs and message size, but NOT content
