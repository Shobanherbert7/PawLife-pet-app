package com.pawlife.app.feature.settings.presentation

import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.google.android.gms.auth.api.signin.GoogleSignIn
import com.google.android.gms.auth.api.signin.GoogleSignInOptions
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.messaging.FirebaseMessaging
import com.pawlife.app.R
import com.pawlife.app.core.domain.repository.AppPreferencesRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class SettingsViewModel @Inject constructor(
    private val preferencesRepository: AppPreferencesRepository,
    @ApplicationContext private val appContext: Context
) : ViewModel() {

    val darkModeEnabled: StateFlow<Boolean> = preferencesRepository.darkModeEnabled
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), true)

    val pushNotificationsEnabled: StateFlow<Boolean> = preferencesRepository.pushNotificationsEnabled
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), true)

    private val _navigationEvent = MutableSharedFlow<String>()
    val navigationEvent: SharedFlow<String> = _navigationEvent

    fun setDarkMode(enabled: Boolean) {
        viewModelScope.launch {
            preferencesRepository.setDarkMode(enabled)
        }
    }

    fun setPushNotifications(enabled: Boolean) {
        viewModelScope.launch {
            preferencesRepository.setPushNotifications(enabled)
            if (enabled) {
                FirebaseMessaging.getInstance().subscribeToTopic("general")
            } else {
                FirebaseMessaging.getInstance().unsubscribeFromTopic("general")
            }
        }
    }

    fun logout() {
        FirebaseAuth.getInstance().signOut()
        try {
            val gso = GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
                .requestIdToken(appContext.getString(R.string.default_web_client_id))
                .requestEmail()
                .build()
            GoogleSignIn.getClient(appContext, gso).signOut()
        } catch (_: Exception) {
            // Ignore Google client cleanup errors
        }
        viewModelScope.launch {
            preferencesRepository.setUserLoggedIn(false)
            _navigationEvent.emit("login")
        }
    }

    fun deleteAccount() {
        val user = FirebaseAuth.getInstance().currentUser
        user?.delete()?.addOnCompleteListener {
            logout()
        } ?: logout()
    }
}
