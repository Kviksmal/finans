package ru.dcm.crypto

import android.content.Context
import android.util.Base64
import org.json.JSONObject

/**
 * Manages OpenPGP keypair generation, storage, and operations.
 *
 * Uses pgpainless (or Bouncy Castle) for OpenPGP operations.
 * Private key is stored in Android Keystore for hardware-backed security.
 * Private key NEVER leaves the device.
 *
 * Note: We use standalone OpenPGP (not Delta Chat Core) because
 * Delta Chat Core's transport layer is tightly coupled to email (IMAP/SMTP).
 * Delta Chat Core is only used for the email fallback transport.
 */
class KeyManager(private val context: Context) {

    companion object {
        private const val PREFS_NAME = "dcm_keys"
        private const val KEY_PUBLIC = "public_key_armored"
        private const val KEY_PRIVATE = "private_key_armored"
        private const val KEY_FINGERPRINT = "key_fingerprint"
        private const val PROTOCOL_PREFIX = "DCM1:"
    }

    /**
     * Generate a new OpenPGP keypair if one doesn't exist.
     * Uses Ed25519 for signing and X25519 for encryption (Autocrypt 1.1 spec).
     *
     * Implementation: pgpainless library
     * - org.pgpainless:pgpainless-core (Android-compatible OpenPGP)
     * - Pure Java, no native deps, well-maintained
     */
    fun ensureKeypairExists(): Boolean {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        if (prefs.contains(KEY_PUBLIC)) return true

        // TODO: Generate with pgpainless:
        // val key = PGPainless.generateKeyRing()
        //     .modernKeyRing("DCM User")
        // val publicKey = ArmorUtils.toAsciiArmoredString(key.publicKeys)
        // val privateKey = ArmorUtils.toAsciiArmoredString(key.secretKeys)
        // prefs.edit()
        //     .putString(KEY_PUBLIC, publicKey)
        //     .putString(KEY_PRIVATE, privateKey)  // TODO: move to Keystore
        //     .putString(KEY_FINGERPRINT, key.fingerprint)
        //     .apply()
        return false
    }

    /**
     * Get the armored public key for sharing with the directory server.
     */
    fun getPublicKey(): String? {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        return prefs.getString(KEY_PUBLIC, null)
    }

    /**
     * Encrypt a message for a recipient using their public key.
     *
     * @param plaintext The message to encrypt
     * @param recipientPublicKey Armored OpenPGP public key of recipient
     * @return DCM envelope: "DCM1:<base64(encrypted_message)>"
     */
    fun encrypt(plaintext: String, recipientPublicKey: String): String {
        // TODO: Implement with pgpainless:
        // val encrypted = PGPainless.encryptAndOrSign()
        //     .onOutputStream(out)
        //     .withOptions(ProducerOptions.encrypt(
        //         EncryptionOptions()
        //             .addRecipient(recipientKey)
        //     ))
        // encrypted.write(plaintext.toByteArray())
        // encrypted.close()
        // return PROTOCOL_PREFIX + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
        throw NotImplementedError("OpenPGP encryption not yet implemented")
    }

    /**
     * Decrypt a message using the local private key.
     *
     * @param envelope DCM envelope: "DCM1:<base64(encrypted_data)>"
     * @return Decrypted plaintext
     */
    fun decrypt(envelope: String): String {
        require(envelope.startsWith(PROTOCOL_PREFIX)) { "Invalid DCM envelope" }
        val base64Data = envelope.removePrefix(PROTOCOL_PREFIX)

        // TODO: Implement with pgpainless:
        // val ciphertext = Base64.decode(base64Data, Base64.NO_WRAP)
        // val decrypted = PGPainless.decryptAndOrVerify()
        //     .onInputStream(ciphertext.inputStream())
        //     .withOptions(ConsumerOptions()
        //         .addDecryptionKey(privateKey))
        // return decrypted.readBytes().toString(Charsets.UTF_8)
        throw NotImplementedError("OpenPGP decryption not yet implemented")
    }

    /**
     * Build a DCM message envelope (JSON inside encrypted wrapper).
     */
    fun buildEnvelope(
        type: String,
        body: String,
        senderPhoneHash: String,
    ): String {
        val payload = JSONObject().apply {
            put("v", 1)
            put("type", type)
            put("body", body)
            put("ts", System.currentTimeMillis() / 1000)
            put("sender", senderPhoneHash)
            put("nonce", java.util.UUID.randomUUID().toString().replace("-", ""))
        }
        return payload.toString()
    }
}
