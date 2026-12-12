package com.pawlife.app.feature.ai.presentation

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.pawlife.app.BuildConfig
import com.pawlife.app.core.data.db.entity.PetEntity
import com.pawlife.app.core.domain.repository.AppPreferencesRepository
import com.pawlife.app.core.domain.repository.GenerativeAiRepository
import com.pawlife.app.core.domain.repository.PetRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.firstOrNull
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject

data class ChatMessage(
    val text: String,
    val isUser: Boolean,
    val urgency: String? = null,
    val isDiagnostic: Boolean = false,
    val timestamp: Long = System.currentTimeMillis()
)

@HiltViewModel
class AIAnalyzerViewModel @Inject constructor(
    private val generativeAiRepository: GenerativeAiRepository,
    private val petRepository: PetRepository,
    private val preferencesRepository: AppPreferencesRepository
) : ViewModel() {

    private val _chatHistory = MutableStateFlow<List<ChatMessage>>(
        listOf(
            ChatMessage(
                text = "Hi! I'm your PawLife AI Health Twin. Ask about symptoms, nutrition, or upload a pet photo for clinical guidance.",
                isUser = false,
                isDiagnostic = false
            )
        )
    )
    val chatHistory: StateFlow<List<ChatMessage>> = _chatHistory.asStateFlow()

    private val _isAnalyzing = MutableStateFlow(false)
    val isAnalyzing: StateFlow<Boolean> = _isAnalyzing.asStateFlow()

    val selectedPet: StateFlow<PetEntity?> = petRepository.getAllPets()
        .map { it.firstOrNull() }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), null)

    private val defaultKeyConfigured =
        BuildConfig.GEMINI_API_KEY.isNotBlank() && BuildConfig.GEMINI_API_KEY != "dummy_gemini_key"

    val hasLiveGeminiKey: StateFlow<Boolean> = preferencesRepository.geminiApiKey
        .map { saved ->
            val clean = saved?.trim().orEmpty()
            (clean.isNotEmpty() && isValidApiKeyFormat(clean)) || defaultKeyConfigured
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), defaultKeyConfigured)

    private fun isGreetingOrSmallTalk(input: String): Boolean {
        val cleaned = input.trim().lowercase().replace(Regex("[^a-z0-9\\s]"), "")
        return cleaned in setOf(
            "hi", "hii", "hiii", "hello", "hey", "heyy",
            "good morning", "good afternoon", "good evening",
            "thanks", "thank you", "ok", "okay", "yo", "sup"
        )
    }

    private fun detectUrgency(symptoms: String, response: String): String {
        val combined = "$symptoms $response".lowercase()
        return when {
            combined.contains("emergency") ||
                combined.contains("immediate") ||
                combined.contains("poison") ||
                combined.contains("toxin") ||
                combined.contains("chocolate") ||
                combined.contains("grape") ||
                combined.contains("unconscious") ||
                combined.contains("bloat") ||
                combined.contains("seizure") -> "EMERGENCY"

            combined.contains("fever") ||
                combined.contains("vomit") ||
                combined.contains("diarrhea") ||
                combined.contains("cough") ||
                combined.contains("infection") ||
                combined.contains("bleeding") ||
                combined.contains("pain") ||
                combined.contains("swelling") ||
                combined.contains("letharg") -> "MODERATE"

            else -> "MILD"
        }
    }

    private fun syncReportToFirestore(symptoms: String, response: String, urgency: String) {
        try {
            val db = com.google.firebase.firestore.FirebaseFirestore.getInstance()
            val pet = selectedPet.value
            val reportData = hashMapOf(
                "petId" to (pet?.id ?: 1L),
                "petName" to (pet?.name ?: "Max"),
                "symptoms" to symptoms,
                "findings" to response,
                "urgency" to urgency,
                "timestamp" to System.currentTimeMillis()
            )
            db.collection("diagnostic_reports").add(reportData)
        } catch (_: Exception) {
            // Non-fatal when guest or offline
        }
    }

    private fun isValidApiKeyFormat(key: String): Boolean {
        return key.length >= 20 &&
            !key.any { it.isWhitespace() } &&
            (key.startsWith("AIza") || key.startsWith("AQ."))
    }

    fun saveGeminiApiKey(key: String) {
        val trimmed = key.trim()
        viewModelScope.launch {
            if (trimmed.isEmpty() || isValidApiKeyFormat(trimmed)) {
                preferencesRepository.setGeminiApiKey(trimmed)
            }
        }
    }

    fun clearChat() {
        _chatHistory.value = listOf(
            ChatMessage(
                text = "Chat cleared! Ask about your pet's symptoms, diet, or upload a photo anytime.",
                isUser = false,
                isDiagnostic = false
            )
        )
    }

    fun analyzeSymptoms(symptoms: String) {
        val trimmed = symptoms.trim()
        if (trimmed.isEmpty()) return

        val greeting = isGreetingOrSmallTalk(trimmed)
        val userMsg = ChatMessage(trimmed, isUser = true)
        _chatHistory.value = _chatHistory.value + userMsg
        _isAnalyzing.value = true

        viewModelScope.launch {
            val pets = petRepository.getAllPets().firstOrNull()
            val pet = pets?.firstOrNull() ?: PetEntity(
                id = 1L,
                name = "Max",
                species = "Dog",
                breed = "Golden Retriever",
                dateOfBirth = System.currentTimeMillis(),
                gender = "Male",
                weight = 25.0f,
                photoUri = null,
                microchipId = null,
                adoptionDate = null
            )

            val aiMessageIndex = _chatHistory.value.size
            _chatHistory.value = _chatHistory.value + ChatMessage("", isUser = false)

            var fullResponse = ""
            generativeAiRepository.generateHealthTriageStream(pet, trimmed)
                .catch { e ->
                    _isAnalyzing.value = false
                    val updated = _chatHistory.value.toMutableList()
                    updated[aiMessageIndex] = ChatMessage(
                        text = "Notice: ${e.message ?: "Unable to reach AI right now. Monitor symptoms closely and consult a vet if needed."}",
                        isUser = false,
                        urgency = "MILD",
                        isDiagnostic = !greeting
                    )
                    _chatHistory.value = updated
                }
                .collect { chunk ->
                    fullResponse += chunk
                    val urgency = if (greeting) null else detectUrgency(trimmed, fullResponse)
                    val updated = _chatHistory.value.toMutableList()
                    updated[aiMessageIndex] = ChatMessage(
                        text = fullResponse,
                        isUser = false,
                        urgency = urgency,
                        isDiagnostic = !greeting
                    )
                    _chatHistory.value = updated
                    _isAnalyzing.value = false
                }

            if (fullResponse.isNotBlank() && !greeting) {
                val finalUrgency = detectUrgency(trimmed, fullResponse)
                syncReportToFirestore(trimmed, fullResponse, finalUrgency)
            }
        }
    }

    fun analyzeImage(bitmap: android.graphics.Bitmap) {
        val userMsg = ChatMessage("[Diagnostic Photo Uploaded]", isUser = true)
        _chatHistory.value = _chatHistory.value + userMsg
        _isAnalyzing.value = true

        viewModelScope.launch {
            val aiMessageIndex = _chatHistory.value.size
            _chatHistory.value = _chatHistory.value + ChatMessage("", isUser = false)

            var fullResponse = ""
            generativeAiRepository.analyzePetImage(bitmap)
                .catch {
                    _isAnalyzing.value = false
                    val updated = _chatHistory.value.toMutableList()
                    updated[aiMessageIndex] = ChatMessage(
                        text = "Image captured. Observe skin, coat, eyes, and posture closely and consult a vet if irritation persists.",
                        isUser = false,
                        urgency = "MILD",
                        isDiagnostic = true
                    )
                    _chatHistory.value = updated
                }
                .collect { chunk ->
                    fullResponse += chunk
                    val urgency = detectUrgency("image scan", fullResponse)
                    val updated = _chatHistory.value.toMutableList()
                    updated[aiMessageIndex] = ChatMessage(
                        text = fullResponse,
                        isUser = false,
                        urgency = urgency,
                        isDiagnostic = true
                    )
                    _chatHistory.value = updated
                    _isAnalyzing.value = false
                }

            if (fullResponse.isNotBlank()) {
                val finalUrgency = detectUrgency("image scan", fullResponse)
                syncReportToFirestore("Photo Diagnostic Scan", fullResponse, finalUrgency)
            }
        }
    }
}
