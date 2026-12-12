package com.pawlife.app.core.data.repository

import com.google.ai.client.generativeai.GenerativeModel
import com.google.ai.client.generativeai.type.content
import com.google.ai.client.generativeai.type.generationConfig
import com.pawlife.app.BuildConfig
import com.pawlife.app.core.data.db.entity.PetEntity
import com.pawlife.app.core.domain.repository.AppPreferencesRepository
import com.pawlife.app.core.domain.repository.GenerativeAiRepository
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.firstOrNull
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class GenerativeAiRepositoryImpl @Inject constructor(
    private val preferencesRepository: AppPreferencesRepository
) : GenerativeAiRepository {

    private suspend fun resolveApiKey(): String? {
        val savedKey = preferencesRepository.geminiApiKey.firstOrNull()?.trim()
        if (!savedKey.isNullOrBlank()) return savedKey
        val buildKey = BuildConfig.GEMINI_API_KEY.trim()
        if (buildKey.isNotBlank() && buildKey != "dummy_gemini_key") return buildKey
        return null
    }

    private fun createModel(apiKey: String): GenerativeModel {
        return GenerativeModel(
            modelName = "gemini-2.5-flash",
            apiKey = apiKey,
            generationConfig = generationConfig {
                temperature = 0.4f
            },
            systemInstruction = content {
                text(
                    "You are the PawLife AI Health Twin. Provide helpful triage, nutrition, and care suggestions tailored to the pet's profile. Never claim an absolute medical diagnosis, and always recommend consulting a veterinarian for concerning or persistent symptoms. Keep responses concise and well formatted."
                )
            }
        )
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
                "Hey there! 🐾 I'm ready to help with **$petName** (${pet.breed}, ${pet.weight} kg).\n\n" +
                    "You can ask about:\n" +
                    "• Symptoms like coughing, vomiting, limping, or fatigue\n" +
                    "• Daily nutrition, portion sizes, or unsafe foods\n" +
                    "• Ticks, skin rashes, or vaccination schedules"
            }

            lower.contains("chocolate") || lower.contains("grape") || lower.contains("raisin") || lower.contains("onion") || lower.contains("poison") || lower.contains("toxin") -> {
                "⚠️ **Urgent Toxin Guidance for $petName**\n\n" +
                    "• **Chocolate, grapes/raisins, xylitol, and onions** are toxic to pets.\n" +
                    "• **Action:** Contact an emergency veterinarian immediately—especially if ingested within the last 2 hours. Do not induce vomiting unless a vet instructs you to.\n" +
                    "• Note estimated amount eaten, time of ingestion, and $petName's weight (${pet.weight} kg).\n\n" +
                    "_Offline Veterinary Guide • Tap 🔑 above to connect live Gemini AI._"
            }

            lower.contains("cough") || lower.contains("sneez") || lower.contains("breath") || lower.contains("wheez") -> {
                "**Respiratory Care Guidance for $petName**\n\n" +
                    "• Common triggers include kennel cough, airway irritation, allergies, or heart/lung strain.\n" +
                    "• **Home care:** Keep $petName resting calmly, avoid collar pressure (switch to a harness on walks), and monitor resting breathing rate (< 30 breaths/min asleep).\n" +
                    "• **When to see a vet:** Persistent coughing > 48h, fever, lethargy, or pale/blue gums.\n" +
                    "• **Questions for your vet:** Should we check for kennel cough (Bordetella) or chest auscultation?\n\n" +
                    "_Offline Veterinary Guide • Tap 🔑 above to connect live Gemini AI._"
            }

            lower.contains("vomit") || lower.contains("diarrhea") || lower.contains("stomach") || lower.contains("poop") || lower.contains("not eating") -> {
                "**Digestive Care Guidance for $petName**\n\n" +
                    "• Ensure hydration: offer small, frequent sips of fresh water.\n" +
                    "• Avoid sudden diet changes or treats for 24h; bland boiled chicken & plain white rice works gently once vomiting settles.\n" +
                    "• **See a vet urgently** if you notice blood, repeated vomiting (> 3x in 12h), bloat, or extreme lethargy.\n\n" +
                    "_Offline Veterinary Guide • Tap 🔑 above to connect live Gemini AI._"
            }

            lower.contains("eat") || lower.contains("food") || lower.contains("diet") || lower.contains("kibble") || lower.contains("feed") -> {
                "**Nutrition Plan for $petName (${pet.breed}, ${pet.weight} kg)**\n\n" +
                    "• For a ${pet.weight} kg ${pet.species.lowercase()}, aim for **2 balanced meals/day** measured strictly to activity level.\n" +
                    "• Keep fresh water available at all times and limit treats to **< 10%** of daily calories.\n" +
                    "• Use **AI Food Scanner** (camera button above) to inspect kibble ingredients and calorie density.\n\n" +
                    "_Offline Care Guide • Tap 🔑 above to connect live Gemini AI._"
            }

            else -> {
                "**Care Summary for $petName (${pet.breed}, ${pet.weight} kg)**\n\n" +
                    "• Regarding _\"$query\"_: monitor appetite, hydration, energy level, and gum color (should stay healthy pink).\n" +
                    "• Track changes in **Collar Vitals** or **Feeding Tracker** so your vet has a clear timeline.\n" +
                    "• If discomfort, fever, or behavior changes persist beyond 24 hours, schedule a Tele-Vet checkup.\n\n" +
                    "_Offline Care Guide • Tap 🔑 above to connect live Gemini AI._"
            }
        }
    }

    override fun generateHealthTriageStream(pet: PetEntity, symptoms: String): Flow<String> = flow {
        if (isCasualGreeting(symptoms)) {
            delay(200)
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

        var emitted = false
        try {
            createModel(apiKey).generateContentStream(prompt).collect { response ->
                val text = response.text ?: ""
                if (text.isNotEmpty()) {
                    emitted = true
                    emit(text)
                }
            }
        } catch (_: Exception) {
            if (!emitted) {
                emit(buildOfflineGuidance(pet, symptoms))
            }
        }
    }

    override fun analyzePetImage(bitmap: android.graphics.Bitmap): Flow<String> = flow {
        val apiKey = resolveApiKey()
        if (apiKey == null) {
            delay(300)
            emit(
                "**Visual Check Ready (Offline Mode)**\n\n" +
                    "• Image captured cleanly for inspection.\n" +
                    "• Look closely for redness, swelling, ticks, discharge, or asymmetric posture.\n" +
                    "• Tap the **🔑** icon in the top bar to add your Gemini API key for live AI vision analysis."
            )
            return@flow
        }

        val prompt = "Analyze this image of a pet. Identify the likely breed, any visible skin/coat/eye/posture observations, and practical care tips."
        var emitted = false
        try {
            createModel(apiKey).generateContentStream(
                content {
                    image(bitmap)
                    text(prompt)
                }
            ).collect { response ->
                val text = response.text ?: ""
                if (text.isNotEmpty()) {
                    emitted = true
                    emit(text)
                }
            }
        } catch (e: Exception) {
            if (!emitted) {
                emit("Unable to run cloud image analysis (${e.localizedMessage ?: "network error"}). Inspect visible symptoms carefully and consult a vet if irritation or injury persists.")
            }
        }
    }

    override fun simulateWhatIfScenario(scenario: String): Flow<String> = flow {
        val apiKey = resolveApiKey()
        if (apiKey == null) {
            delay(250)
            emit(
                "**What-If Simulation (Offline Estimate)**\n\n" +
                    "• Scenario: _\"$scenario\"_\n" +
                    "• Gradual adjustments over 2–4 weeks minimize digestive upset and joint stress.\n" +
                    "• Track BPM, steps, and weight weekly in Analytics.\n\n" +
                    "_Tap 🔑 in PawLife AI to enable full Gemini AI predictions._"
            )
            return@flow
        }

        val prompt = """
            You are a veterinary AI simulator. Analyze the short-term and long-term impacts on weight, energy, and health risks for this pet scenario:

            Scenario: $scenario
        """.trimIndent()

        var emitted = false
        try {
            createModel(apiKey).generateContentStream(prompt).collect { response ->
                val text = response.text ?: ""
                if (text.isNotEmpty()) {
                    emitted = true
                    emit(text)
                }
            }
        } catch (_: Exception) {
            if (!emitted) {
                emit("Could not reach Gemini AI right now. Introduce changes gradually and monitor weight and energy trends.")
            }
        }
    }

    override fun parseVetRecord(bitmap: android.graphics.Bitmap): Flow<String> = flow {
        val apiKey = resolveApiKey()
        if (apiKey == null) {
            delay(250)
            emit("Offline mode: Add a Gemini API key in PawLife AI (🔑 button) to automatically OCR & extract vaccinations and prescriptions from vet documents.")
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

        try {
            createModel(apiKey).generateContentStream(
                content {
                    image(bitmap)
                    text(prompt)
                }
            ).collect { response ->
                val text = response.text ?: ""
                if (text.isNotEmpty()) emit(text)
            }
        } catch (e: Exception) {
            emit("Could not parse record automatically (${e.localizedMessage ?: "error"}).")
        }
    }
}
