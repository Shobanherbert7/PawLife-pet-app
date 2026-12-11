package com.pawlife.app.core.data.repository

import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.GoogleAuthProvider
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.SetOptions
import com.pawlife.app.core.domain.repository.AuthRepository
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class AuthRepositoryImpl @Inject constructor(
    private val auth: FirebaseAuth,
    private val firestore: FirebaseFirestore
) : AuthRepository {

    override val currentUser: Flow<FirebaseUser?> = callbackFlow {
        val listener = FirebaseAuth.AuthStateListener {
            trySend(it.currentUser)
        }
        auth.addAuthStateListener(listener)
        trySend(auth.currentUser)
        awaitClose { auth.removeAuthStateListener(listener) }
    }

    private suspend fun upsertUserProfileSafely(user: FirebaseUser, extra: Map<String, Any?> = emptyMap()) {
        try {
            val fallbackName = user.displayName?.takeIf { it.isNotBlank() }
                ?: user.email?.substringBefore("@")?.replaceFirstChar { it.uppercase() }
                ?: "Pet Parent"
            val userData = hashMapOf<String, Any?>(
                "uid" to user.uid,
                "displayName" to fallbackName,
                "email" to user.email,
                "photoUrl" to user.photoUrl?.toString(),
                "lastLoginAt" to System.currentTimeMillis()
            )
            userData.putAll(extra)
            firestore.collection("users").document(user.uid)
                .set(userData, SetOptions.merge())
                .await()
        } catch (_: Exception) {
            // Firebase Auth succeeded; don't block login if Firestore profile sync hits offline/rules
        }
    }

    override suspend fun signInWithGoogle(idToken: String): Result<FirebaseUser> {
        return try {
            val credential = GoogleAuthProvider.getCredential(idToken, null)
            val authResult = auth.signInWithCredential(credential).await()
            val user = authResult.user ?: throw Exception("Google sign-in failed: no user returned.")
            upsertUserProfileSafely(user)
            Result.success(user)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun signInAnonymously(): Result<FirebaseUser> {
        return try {
            val authResult = auth.signInAnonymously().await()
            val user = authResult.user ?: throw Exception("Anonymous login failed.")
            upsertUserProfileSafely(
                user,
                mapOf("displayName" to "Guest PawParent", "isAnonymous" to true)
            )
            Result.success(user)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun signUpWithEmail(email: String, password: String): Result<FirebaseUser> {
        return try {
            val trimmedEmail = email.trim()
            val authResult = auth.createUserWithEmailAndPassword(trimmedEmail, password).await()
            val user = authResult.user ?: throw Exception("Signup failed: no user returned.")
            upsertUserProfileSafely(user)
            Result.success(user)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun signInWithEmail(email: String, password: String): Result<FirebaseUser> {
        return try {
            val trimmedEmail = email.trim()
            val authResult = auth.signInWithEmailAndPassword(trimmedEmail, password).await()
            val user = authResult.user ?: throw Exception("Login failed: no user returned.")
            // Use SetOptions.merge() instead of update() so web-created accounts succeed seamlessly
            upsertUserProfileSafely(user)
            Result.success(user)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun sendPasswordReset(email: String): Result<Unit> {
        return try {
            auth.sendPasswordResetEmail(email.trim()).await()
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun signOut() {
        auth.signOut()
    }
}
