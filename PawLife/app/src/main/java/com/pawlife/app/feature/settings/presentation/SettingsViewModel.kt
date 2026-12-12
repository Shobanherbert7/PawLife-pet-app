package com.pawlife.app.feature.settings.presentation

import android.content.ContentValues
import android.content.Context
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.google.android.gms.auth.api.signin.GoogleSignIn
import com.google.android.gms.auth.api.signin.GoogleSignInOptions
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.messaging.FirebaseMessaging
import com.pawlife.app.R
import com.pawlife.app.core.domain.repository.AppPreferencesRepository
import com.pawlife.app.core.domain.repository.PetRepository
import com.pawlife.app.core.domain.repository.VetAppointmentRepository
import com.pawlife.app.core.domain.repository.WeightRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.firstOrNull
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import javax.inject.Inject

data class SettingsUserProfile(
    val displayName: String,
    val email: String,
    val photoUrl: String? = null,
    val accountBadge: String = "PawLife Account"
)

data class ExportSummary(
    val fileName: String,
    val locationLabel: String,
    val recordCount: Int
)

@HiltViewModel
class SettingsViewModel @Inject constructor(
    private val preferencesRepository: AppPreferencesRepository,
    private val petRepository: PetRepository,
    private val weightRepository: WeightRepository,
    private val vetAppointmentRepository: VetAppointmentRepository,
    @ApplicationContext private val appContext: Context
) : ViewModel() {

    val darkModeEnabled: StateFlow<Boolean> = preferencesRepository.darkModeEnabled
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), true)

    val pushNotificationsEnabled: StateFlow<Boolean> = preferencesRepository.pushNotificationsEnabled
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), true)

    val userProfile: StateFlow<SettingsUserProfile> = combine(
        preferencesRepository.userName,
        preferencesRepository.userEmail
    ) { savedName, savedEmail ->
        val firebaseUser = FirebaseAuth.getInstance().currentUser
        val isGuest = firebaseUser == null || firebaseUser.isAnonymous

        val resolvedName = firebaseUser?.displayName?.takeIf { it.isNotBlank() }
            ?: savedName?.takeIf { it.isNotBlank() }
            ?: if (isGuest) "Pet Parent (Guest)" else "Pet Parent"

        val resolvedEmail = firebaseUser?.email?.takeIf { it.isNotBlank() }
            ?: savedEmail?.takeIf { it.isNotBlank() }
            ?: if (isGuest) "Sign in with Google to sync cloud records" else "Synced PawLife Account"

        val badge = when {
            firebaseUser != null && !firebaseUser.isAnonymous &&
                firebaseUser.providerData.any { it.providerId == "google.com" } -> "Google Account Verified"
            firebaseUser != null && !firebaseUser.isAnonymous -> "Verified Account"
            else -> "Local Guest Session"
        }

        SettingsUserProfile(
            displayName = resolvedName,
            email = resolvedEmail,
            photoUrl = firebaseUser?.photoUrl?.toString(),
            accountBadge = badge
        )
    }.stateIn(
        viewModelScope,
        SharingStarted.WhileSubscribed(5000),
        SettingsUserProfile("Pet Parent", "Loading account...")
    )

    private val _navigationEvent = MutableSharedFlow<String>()
    val navigationEvent: SharedFlow<String> = _navigationEvent

    private val _exportSummary = MutableStateFlow<ExportSummary?>(null)
    val exportSummary: StateFlow<ExportSummary?> = _exportSummary.asStateFlow()

    fun clearExportSummary() {
        _exportSummary.value = null
    }

    fun setDarkMode(enabled: Boolean) {
        viewModelScope.launch {
            preferencesRepository.setDarkMode(enabled)
        }
    }

    fun setPushNotifications(enabled: Boolean) {
        viewModelScope.launch {
            preferencesRepository.setPushNotifications(enabled)
            try {
                if (enabled) {
                    FirebaseMessaging.getInstance().subscribeToTopic("general")
                } else {
                    FirebaseMessaging.getInstance().unsubscribeFromTopic("general")
                }
            } catch (_: Exception) {
                // Non-fatal if messaging service is unavailable
            }
        }
    }

    fun exportMedicalRecords(onError: (String) -> Unit) {
        viewModelScope.launch {
            try {
                val summary = withContext(Dispatchers.IO) {
                    val pets = petRepository.getAllPets().firstOrNull().orEmpty()
                    val dateFormat = SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.getDefault())
                    val csv = StringBuilder()
                    csv.appendLine("RecordType,PetName,Species,Breed,Detail1,Detail2,Date,StatusOrNotes")
                    var count = 0

                    for (pet in pets) {
                        csv.appendLine(
                            listOf(
                                "PetProfile",
                                escapeCsv(pet.name),
                                escapeCsv(pet.species),
                                escapeCsv(pet.breed),
                                "${pet.weight} kg",
                                escapeCsv(pet.microchipId ?: "No Microchip"),
                                dateFormat.format(Date(pet.createdAt)),
                                escapeCsv(pet.gender)
                            ).joinToString(",")
                        )
                        count++

                        val weights = weightRepository.getWeightHistory(pet.id).firstOrNull().orEmpty()
                        for (w in weights) {
                            csv.appendLine(
                                listOf(
                                    "WeightRecord",
                                    escapeCsv(pet.name),
                                    escapeCsv(pet.species),
                                    escapeCsv(pet.breed),
                                    "${w.weightKg} kg",
                                    "",
                                    dateFormat.format(Date(w.recordedAt)),
                                    escapeCsv(w.notes ?: "")
                                ).joinToString(",")
                            )
                            count++
                        }

                        val visits = vetAppointmentRepository.getAppointmentsForPet(pet.id).firstOrNull().orEmpty()
                        for (v in visits) {
                            csv.appendLine(
                                listOf(
                                    "VetAppointment",
                                    escapeCsv(pet.name),
                                    escapeCsv(pet.species),
                                    escapeCsv(pet.breed),
                                    escapeCsv(v.clinicName),
                                    escapeCsv(v.purpose),
                                    dateFormat.format(Date(v.appointmentTime)),
                                    escapeCsv(v.status)
                                ).joinToString(",")
                            )
                            count++
                        }
                    }

                    val fileName = "PawLife_Medical_Records_${System.currentTimeMillis()}.csv"
                    val contentBytes = csv.toString().toByteArray(Charsets.UTF_8)
                    val location = writeCsvToDownloads(fileName, contentBytes)
                    ExportSummary(fileName = fileName, locationLabel = location, recordCount = count)
                }
                _exportSummary.value = summary
            } catch (e: Exception) {
                onError("Export failed: ${e.localizedMessage ?: "unknown error"}")
            }
        }
    }

    private fun escapeCsv(raw: String): String {
        val clean = raw.replace("\"", "\"\"")
        return "\"$clean\""
    }

    private fun writeCsvToDownloads(fileName: String, bytes: ByteArray): String {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val values = ContentValues().apply {
                put(MediaStore.Downloads.DISPLAY_NAME, fileName)
                put(MediaStore.Downloads.MIME_TYPE, "text/csv")
                put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
            }
            val uri = appContext.contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
            if (uri != null) {
                appContext.contentResolver.openOutputStream(uri)?.use { it.write(bytes) }
                return "Downloads/$fileName"
            }
        }
        val dir = appContext.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS) ?: appContext.filesDir
        val outFile = File(dir, fileName)
        outFile.writeBytes(bytes)
        return outFile.absolutePath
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
