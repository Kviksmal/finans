package ru.dcm.data

import java.security.MessageDigest

/**
 * Client for the DCM Directory Server API.
 *
 * Handles registration, contact lookup, and key exchange.
 */
class DirectoryClient(
    private val baseUrl: String = "https://your-server.example.com/api/v1"
) {

    /**
     * Hash a phone number with SHA-256.
     * Raw phone number never leaves the device.
     */
    fun hashPhone(phone: String): String {
        val normalized = phone.trim().replace(" ", "").replace("-", "")
        val digest = MessageDigest.getInstance("SHA-256")
        val hash = digest.digest(normalized.toByteArray(Charsets.UTF_8))
        return hash.joinToString("") { "%02x".format(it) }
    }

    /**
     * Request SMS verification code for registration.
     */
    suspend fun requestCode(phoneHash: String): Boolean {
        // TODO: POST /auth/request-code { "phone_hash": "..." }
        return false
    }

    /**
     * Verify code and register with public key.
     */
    suspend fun verify(
        phoneHash: String,
        code: String,
        publicKey: String,
        maxUserId: String? = null,
        email: String? = null,
    ): String? {
        // TODO: POST /auth/verify { ... } → returns JWT token
        return null
    }

    /**
     * Look up contacts — find which phone contacts are registered.
     *
     * @param phoneHashes List of SHA-256 hashed phone numbers
     * @return List of registered contacts with their public keys
     */
    suspend fun lookupContacts(phoneHashes: List<String>): List<Contact> {
        // TODO: POST /directory/lookup { "phone_hashes": [...] }
        return emptyList()
    }

    data class Contact(
        val phoneHash: String,
        val publicKey: String,
        val maxUserId: String?,
        val email: String?,
    )
}
