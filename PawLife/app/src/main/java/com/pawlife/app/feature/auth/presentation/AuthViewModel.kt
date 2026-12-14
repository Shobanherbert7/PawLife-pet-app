package com.pawlife.app.feature.auth.presentation

import android.util.Patterns
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.google.firebase.auth.FirebaseAuthException
import com.google.firebase.auth.FirebaseUser
import com.pawlife.app.core.domain.repository.AppPreferencesRepository
import com.pawlife.app.core.domain.repository.AuthRepository
import com.pawlife.app.core.domain.repository.PetRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.firstOrNull
import kotlinx.coroutines.launch
import javax.inject.Inject

sealed class AuthState {
    object Idle : AuthState()
    object Loading : AuthState()
    data class Success(val hasProfile: Boolean) : AuthState()
    data class Info(val message: String) : AuthState()
    data class Error(val message: String) : AuthState()
}

@HiltViewModel
class AuthViewModel @Inject constructor(
    private val authRepository: AuthRepository,
    private val preferencesRepository: AppPreferencesRepository,
    private val petRepository: PetRepository
) : ViewModel() {

    private val _authState = MutableStateFlow<AuthState>(AuthState.Idle)
    val authState: StateFlow<AuthState> = _authState.asStateFlow()

    private fun resolveDisplayName(user: FirebaseUser?): String {
        val raw = user?.displayName?.takeIf { it.isNotBlank() }
            ?: user?.email?.substringBefore("@")?.takeIf { it.isNotBlank() }
            ?: "Pet Parent"
        return raw.replaceFirstChar { it.uppercase() }
    }

    private fun formatAuthError(error: Throwable, fallback: String): String {
        val code = (error as? FirebaseAuthException)?.errorCode
        return when (code) {
            "ERROR_INVALID_EMAIL" -> "Please enter a valid email address."
            "ERROR_WRONG_PASSWORD", "ERROR_INVALID_CREDENTIAL" -> "Incorrect email or password."
            "ERROR_USER_NOT_FOUND" -> "No account found for that email. Tap Sign Up to create one."
            "ERROR_EMAIL_ALREADY_IN_USE" -> "An account with this email already exists. Try Log In instead."
            "ERROR_WEAK_PASSWORD" -> "Password must be at least 6 characters."
            "ERROR_TOO_MANY_REQUESTS" -> "Too many attempts. Please try again in a moment."
            "ERROR_NETWORK_REQUEST_FAILED" -> "Network error. Check your internet connection."
            else -> error.localizedMessage ?: fallback
        }
    }

    private suspend fun onAuthSuccess(user: FirebaseUser?) {
        val uid = user?.uid ?: "local_guest"
        val email = user?.email
        val name = resolveDisplayName(user)

        preferencesRepository.setUserLoggedIn(true, email, name)
        petRepository.claimAnonymousPets(uid)

        val hasPets = petRepository.hasAnyPets()
        val onboardingDone = preferencesRepository.hasCompletedOnboarding(uid).firstOrNull() ?: false
        val hasProfile = hasPets || onboardingDone

        if (hasProfile) {
            preferencesRepository.setOnboardingCompleted(uid, true)
        }

        _authState.value = AuthState.Success(hasProfile = hasProfile)
    }

    fun clearMessage() {
        if (_authState.value is AuthState.Error || _authState.value is AuthState.Info) {
            _authState.value = AuthState.Idle
        }
    }

    fun setAuthLoading() {
        _authState.value = AuthState.Loading
    }

    fun setAuthError(message: String) {
        _authState.value = AuthState.Error(message)
    }

    fun completeOAuthSignIn(user: FirebaseUser?) {
        viewModelScope.launch {
            onAuthSuccess(user)
        }
    }

    fun handleGoogleSignInResult(idToken: String?, errorMessage: String? = null) {
        viewModelScope.launch {
            if (idToken.isNullOrBlank()) {
                _authState.value = AuthState.Error(
                    errorMessage ?: "Google Sign-In was cancelled or failed."
                )
                return@launch
            }

            _authState.value = AuthState.Loading
            val result = authRepository.signInWithGoogle(idToken)
            result.onSuccess { user ->
                onAuthSuccess(user)
            }.onFailure { e ->
                _authState.value = AuthState.Error(
                    formatAuthError(e, "Google Sign-In failed. Please try again.")
                )
            }
        }
    }

    fun signUpWithEmail(email: String, password: String) {
        val trimmedEmail = email.trim()
        if (trimmedEmail.isEmpty() || !Patterns.EMAIL_ADDRESS.matcher(trimmedEmail).matches()) {
            _authState.value = AuthState.Error("Please enter a valid email address.")
            return
        }
        if (password.length < 6) {
            _authState.value = AuthState.Error("Password must be at least 6 characters.")
            return
        }

        viewModelScope.launch {
            _authState.value = AuthState.Loading
            val result = authRepository.signUpWithEmail(trimmedEmail, password)
            result.onSuccess { user ->
                onAuthSuccess(user)
            }.onFailure { e ->
                _authState.value = AuthState.Error(formatAuthError(e, "Sign up failed."))
            }
        }
    }

    fun signInWithEmail(email: String, password: String) {
        val trimmedEmail = email.trim()
        if (trimmedEmail.isEmpty() || !Patterns.EMAIL_ADDRESS.matcher(trimmedEmail).matches()) {
            _authState.value = AuthState.Error("Please enter a valid email address.")
            return
        }
        if (password.isBlank()) {
            _authState.value = AuthState.Error("Please enter your password.")
            return
        }

        viewModelScope.launch {
            _authState.value = AuthState.Loading
            val result = authRepository.signInWithEmail(trimmedEmail, password)
            result.onSuccess { user ->
                onAuthSuccess(user)
            }.onFailure { e ->
                _authState.value = AuthState.Error(formatAuthError(e, "Login failed."))
            }
        }
    }

    fun sendPasswordReset(email: String) {
        val trimmedEmail = email.trim()
        if (trimmedEmail.isEmpty() || !Patterns.EMAIL_ADDRESS.matcher(trimmedEmail).matches()) {
            _authState.value = AuthState.Error("Enter your email above to receive a password reset link.")
            return
        }

        viewModelScope.launch {
            _authState.value = AuthState.Loading
            val result = authRepository.sendPasswordReset(trimmedEmail)
            result.onSuccess {
                _authState.value = AuthState.Info("Password reset email sent to $trimmedEmail.")
            }.onFailure { e ->
                _authState.value = AuthState.Error(formatAuthError(e, "Unable to send reset email."))
            }
        }
    }

    fun continueAsGuest() {
        viewModelScope.launch {
            _authState.value = AuthState.Loading
            val anonResult = authRepository.signInAnonymously()
            anonResult.onSuccess { user ->
                onAuthSuccess(user)
            }.onFailure {
                onAuthSuccess(null)
            }
        }
    }
}
