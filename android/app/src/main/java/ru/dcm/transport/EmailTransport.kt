package ru.dcm.transport

/**
 * Email transport (fallback) — powered by Delta Chat Core.
 *
 * Uses IMAP/SMTP through Yandex or Mail.ru (both in Russia's whitelist).
 * Delta Chat Core handles all email protocol details and Autocrypt encryption.
 *
 * This is the fallback transport when MAX Bot API is unavailable.
 */
class EmailTransport {

    /**
     * Initialize Delta Chat Core with email credentials.
     *
     * TODO: Integrate deltachat-core-rust via JNI/JSON-RPC
     * Delta Chat Core provides:
     * - IMAP/SMTP connection management
     * - Autocrypt key exchange
     * - Message encryption/decryption
     * - Offline message queuing
     */
    fun initialize(email: String, password: String) {
        // TODO: Initialize Delta Chat Core JSON-RPC client
        // See: https://github.com/nickvdp/dc-json-rpc
    }

    /**
     * Send a message via email (Delta Chat protocol).
     */
    suspend fun sendMessage(recipientEmail: String, encryptedPayload: String): Boolean {
        // TODO: Use Delta Chat Core to send
        return false
    }

    /**
     * Check for new messages via IMAP.
     */
    suspend fun checkMessages(): List<MaxTransport.EncryptedMessage> {
        // TODO: Use Delta Chat Core to fetch
        return emptyList()
    }
}
