package com.pawlife.app.core.data.repository

import android.graphics.Bitmap
import android.util.Base64
import android.util.Log
import com.pawlife.app.BuildConfig
import com.pawlife.app.core.data.db.entity.PetEntity
import com.pawlife.app.core.domain.repository.AppPreferencesRepository
import com.pawlife.app.core.domain.repository.GenerativeAiRepository
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.firstOrNull
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.util.concurrent.TimeUnit
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class GenerativeAiRepositoryImpl @Inject constructor(
    private val preferencesRepository: AppPreferencesRepository
) : GenerativeAiRepository {

    private val client: OkHttpClient by lazy {
        OkHttpClient.Builder()
            .connectTimeout(20, TimeUnit.SECONDS)
            .readTimeout(45, TimeUnit.SECONDS)
            .writeTimeout(30, TimeUnit.SECONDS)
            .build()
    }

    private val modelPriority = listOf(
        "gemini-3.5-flash",
        "gemini-flash-latest",
        "gemini-3.5-flash-lite"
    )

    private val systemPrompt =
        "You are the PawLife AI Health Twin. Provide helpful triage, nutrition, and care suggestions tailored to the pet's profile. Never claim an absolute medical diagnosis, and always recommend consulting a veterinarian for concerning or persistent symptoms. Keep responses concise, plain-text readable (avoid raw markdown asterisks), and clearly bulleted."

    private fun isValidApiKeyFormat(key: String): Boolean {
        return key.length >= 20 &&
            !key.any { it.isWhitespace() } &&
            (key.startsWith("AIza") || key.startsWith("AQ."))
    }

    private suspend fun resolveApiKey(): String? {
        val savedKey = preferencesRepository.geminiApiKey.firstOrNull()?.trim()
        if (!savedKey.isNullOrBlank()) {
            if (isValidApiKeyFormat(savedKey)) return savedKey
            preferencesRepository.setGeminiApiKey("")
        }
        val buildKey = BuildConfig.GEMINI_API_KEY.trim()
        if (buildKey.isNotBlank() && buildKey != "dummy_gemini_key") return buildKey
        return null
    }

    private fun cleanDisplayText(text: String): String {
        return text
            .replace(Regex("\\*\\*(.*?)\\*\\*"), "$1")
            .replace(Regex("__(.*?)__"), "$1")
            .trim()
    }

    private suspend fun callGemini(
        apiKey: String,
        prompt: String,
        bitmap: Bitmap? = null
    ): Result<String> = withContext(Dispatchers.IO) {
        val partsArray = JSONArray().apply {
            if (bitmap != null) {
                val stream = ByteArrayOutputStream()
                bitmap.compress(Bitmap.CompressFormat.JPEG, 82, stream)
                val encoded = Base64.encodeToString(stream.toByteArray(), Base64.NO_WRAP)
                put(
                    JSONObject().put(
                        "inlineData",
                        JSONObject()
                            .put("mimeType", "image/jpeg")
                            .put("data", encoded)
                    )
                )
            }
            put(JSONObject().put("text", prompt))
        }

        val payloadBase = JSONObject()
            .put(
                "systemInstruction",
                JSONObject().put(
                    "parts",
                    JSONArray().put(JSONObject().put("text", systemPrompt))
                )
            )
            .put(
                "contents",
                JSONArray().put(JSONObject().put("parts", partsArray))
            )

        var lastError: Exception? = null
        val jsonMediaType = "application/json; charset=utf-8".toMediaType()

        for (model in modelPriority) {
            try {
                val genConfig = JSONObject()
                    .put("temperature", 0.4)
                    .put("maxOutputTokens", 2048)
                if (model == "gemini-3.5-flash") {
                    genConfig.put("thinkingConfig", JSONObject().put("thinkingBudget", 0))
                }
                val payload = JSONObject(payloadBase.toString())
                    .put("generationConfig", genConfig)
                    .toString()

                val url = "https://generativelanguage.googleapis.com/v1beta/models/$model:generateContent"
                val request = Request.Builder()
                    .url(url)
                    .addHeader("Content-Type", "application/json")
                    .addHeader("x-goog-api-key", apiKey)
                    .post(payload.toRequestBody(jsonMediaType))
                    .build()

                client.newCall(request).execute().use { response ->
                    val rawBody = response.body?.string().orEmpty()
                    if (!response.isSuccessful) {
                        lastError = IllegalStateException("HTTP ${response.code}: ${rawBody.take(180)}")
                        Log.w("PawLifeAI", "Model $model failed: ${lastError?.message}")
                        return@use
                    }

                    val root = JSONObject(rawBody)
                    val candidates = root.optJSONArray("candidates") ?: return@use
                    if (candidates.length() == 0) return@use
                    val parts = candidates.getJSONObject(0)
                        .optJSONObject("content")
                        ?.optJSONArray("parts") ?: return@use

                    val builder = StringBuilder()
                    for (i in 0 until parts.length()) {
                        val partText = parts.optJSONObject(i)?.optString("text", "").orEmpty()
                        if (partText.isNotEmpty()) {
                            builder.append(partText)
                        }
                    }

                    val finalText = cleanDisplayText(builder.toString())
                    if (finalText.isNotBlank()) {
                        return@withContext Result.success(finalText)
                    } else {
                        Log.w("PawLifeAI", "Model $model returned empty text")
                    }
                }
            } catch (e: Exception) {
                lastError = e
                Log.w("PawLifeAI", "Model $model threw exception", e)
            }
        }

        Result.failure(lastError ?: IllegalStateException("No Gemini response received"))
    }

    private fun isCasualGreeting(input: String): Boolean {
        val cleaned = input.trim().lowercase().replace(Regex("[^a-z0-9\\s]"), "")
        return cleaned in setOf(
            "hi", "hii", "hiii", "hello", "hey", "heyy",
            "good morning", "good afternoon", "good evening",
            "thanks", "thank you", "ok", "okay", "yo", "sup"
        )
    }

    private fun buildOfflineGuidance(pet: PetEntity, query: String): String {
        val petName = pet.name.trim().ifEmpty { "Max" }.replaceFirstChar { it.uppercase() }
        val lower = query.lowercase()

        return when {
            isCasualGreeting(query) -> {
                "Hey there! I'm ready to help with $petName (${pet.breed}, ${pet.weight} kg).\n\n" +
                    "You can ask about:\n" +
                    "• Symptoms like coughing, vomiting, limping, or fatigue\n" +
                    "• Daily nutrition, portion sizes, or unsafe foods\n" +
                    "• Ticks, skin rashes, or vaccination schedules"
            }

            lower.contains("chocolate") || lower.contains("grape") || lower.contains("raisin") || lower.contains("onion") || lower.contains("poison") || lower.contains("toxin") -> {
                "Urgent Toxin Guidance for $petName\n\n" +
                    "• Chocolate, grapes/raisins, xylitol, and onions are toxic to pets.\n" +
                    "• Action: Contact an emergency veterinarian immediately—especially if ingested within the last 2 hours. Do not induce vomiting unless a vet instructs you to.\n" +
                    "• Note estimated amount eaten, time of ingestion, and $petName's weight (${pet.weight} kg).\n\n" +
                    "Offline Veterinary Guide • Tap key icon above to update your Gemini API key."
            }

            lower.contains("cough") || lower.contains("sneez") || lower.contains("breath") || lower.contains("wheez") -> {
                "Respiratory Care Guidance for $petName\n\n" +
                    "• Common triggers include kennel cough, airway irritation, allergies, or heart/lung strain.\n" +
                    "• Home care: Keep $petName resting calmly, avoid collar pressure (switch to a harness on walks), and monitor resting breathing rate (< 30 breaths/min asleep).\n" +
                    "• When to see a vet: Persistent coughing > 48h, fever, lethargy, or pale/blue gums.\n" +
                    "• Questions for your vet: Should we check for kennel cough (Bordetella) or chest auscultation?\n\n" +
                    "Offline Veterinary Guide • Tap key icon above to update your Gemini API key."
            }

            lower.contains("vomit") || lower.contains("diarrhea") || lower.contains("stomach") || lower.contains("poop") || lower.contains("not eating") -> {
                "Digestive Care Guidance for $petName\n\n" +
                    "• Ensure hydration: offer small, frequent sips of fresh water.\n" +
                    "• Avoid sudden diet changes or treats for 24h; bland boiled chicken & plain white rice works gently once vomiting settles.\n" +
                    "• See a vet urgently if you notice blood, repeated vomiting (> 3x in 12h), bloat, or extreme lethargy.\n\n" +
                    "Offline Veterinary Guide • Tap key icon above to update your Gemini API key."
            }

            lower.contains("eat") || lower.contains("food") || lower.contains("diet") || lower.contains("kibble") || lower.contains("feed") -> {
                "Nutrition Plan for $petName (${pet.breed}, ${pet.weight} kg)\n\n" +
                    "• For a ${pet.weight} kg ${pet.species.lowercase()}, aim for 2 balanced meals/day measured strictly to activity level.\n" +
                    "• Keep fresh water available at all times and limit treats to < 10% of daily calories.\n" +
                    "• Use AI Food Scanner (camera button above) to inspect kibble ingredients and calorie density.\n\n" +
                    "Offline Care Guide • Tap key icon above to update your Gemini API key."
            }

            else -> {
                "Care Summary for $petName (${pet.breed}, ${pet.weight} kg)\n\n" +
                    "• Regarding \"$query\": monitor appetite, hydration, energy level, and gum color (should stay healthy pink).\n" +
                    "• Track changes in Collar Vitals or Feeding Tracker so your vet has a clear timeline.\n" +
                    "• If discomfort, fever, or behavior changes persist beyond 24 hours, schedule a Tele-Vet checkup.\n\n" +
                    "Offline Care Guide • Tap key icon above to update your Gemini API key."
            }
        }
    }

    override fun generateHealthTriageStream(pet: PetEntity, symptoms: String): Flow<String> = flow {
        if (isCasualGreeting(symptoms)) {
            delay(180)
            emit(buildOfflineGuidance(pet, symptoms))
            return@flow
        }

        val apiKey = resolveApiKey()
        if (apiKey == null) {
            delay(250)
            emit(buildOfflineGuidance(pet, symptoms))
            return@flow
        }

        val prompt = """
            Analyze the following symptoms or question for my pet and provide concise triage/care guidance plus 3 recommended questions to ask a veterinarian.

            Pet Context:
            - Name: ${pet.name}
            - Species: ${pet.species}
            - Breed: ${pet.breed}
            - Gender: ${pet.gender}
            - Weight: ${pet.weight} kg

            Question / Symptoms:
            $symptoms
        """.trimIndent()

        val result = callGemini(apiKey, prompt)
        emit(result.getOrElse { buildOfflineGuidance(pet, symptoms) })
    }

    override fun analyzePetImage(bitmap: Bitmap): Flow<String> = flow {
        val apiKey = resolveApiKey()
        if (apiKey == null) {
            delay(300)
            emit(
                "Visual Check Ready (Offline Mode)\n\n" +
                    "• Image captured cleanly for inspection.\n" +
                    "• Look closely for redness, swelling, ticks, discharge, or asymmetric posture.\n" +
                    "• Tap the key icon in the top bar to add your Gemini API key for live AI vision analysis."
            )
            return@flow
        }

        val prompt = "Analyze this image of a pet. Identify the likely breed, any visible skin/coat/eye/posture observations, and practical care tips."
        val result = callGemini(apiKey, prompt, bitmap)
        emit(
            result.getOrElse { err ->
                val hint = if (err.message?.contains("401") == true || err.message?.contains("403") == true) {
                    "Gemini API key was rejected. Tap the key button above to update it."
                } else {
                    "Could not reach cloud AI right now."
                }
                "Unable to run cloud image analysis ($hint) Inspect visible skin, coat, eyes, and posture closely and consult a vet if irritation persists."
            }
        )
    }

    override fun simulateWhatIfScenario(scenario: String): Flow<String> = flow {
        val apiKey = resolveApiKey()
        if (apiKey == null) {
            delay(250)
            emit(
                "What-If Simulation (Offline Estimate)\n\n" +
                    "• Scenario: \"$scenario\"\n" +
                    "• Gradual adjustments over 2–4 weeks minimize digestive upset and joint stress.\n" +
                    "• Track BPM, steps, and weight weekly in Analytics."
            )
            return@flow
        }

        val prompt = """
            You are a veterinary AI simulator. Analyze the short-term and long-term impacts on weight, energy, and health risks for this pet scenario:

            Scenario: $scenario
        """.trimIndent()

        val result = callGemini(apiKey, prompt)
        emit(
            result.getOrElse {
                "Could not reach Gemini AI right now. Introduce changes gradually and monitor weight and energy trends."
            }
        )
    }

    override fun parseVetRecord(bitmap: Bitmap): Flow<String> = flow {
        val apiKey = resolveApiKey()
        if (apiKey == null) {
            delay(250)
            emit("Offline mode: Add a Gemini API key in PawLife AI (key button) to automatically OCR & extract vaccinations and prescriptions from vet documents.")
            return@flow
        }

        val prompt = """
            Parse this veterinary record or pet document image and summarize:
            - Dates of Visit
            - Diagnoses or observations
            - Vaccinations given and due dates
            - Medications prescribed
            - Recommended follow-ups
        """.trimIndent()

        val result = callGemini(apiKey, prompt, bitmap)
        emit(
            result.getOrElse { err ->
                val hint = if (err.message?.contains("401") == true || err.message?.contains("403") == true) {
                    "Gemini API key was rejected — check the key icon in PawLife AI."
                } else {
                    "network or document read issue"
                }
                "Could not parse record automatically ($hint)."
            }
        )
    }
}
