package com.pawlife.app.feature.notifications.presentation

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.pawlife.app.core.domain.repository.AppPreferencesRepository
import com.pawlife.app.core.domain.repository.FeedingRepository
import com.pawlife.app.core.domain.repository.PetRepository
import com.pawlife.app.core.domain.repository.VetAppointmentRepository
import com.pawlife.app.core.util.PawLifeNotificationManager
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import javax.inject.Inject

enum class NotificationCategory {
    ALL,
    HEALTH,
    FEEDING,
    SOCIAL
}

data class PawNotificationItem(
    val id: String,
    val title: String,
    val message: String,
    val timeLabel: String,
    val category: NotificationCategory,
    val isUrgent: Boolean = false
)

@OptIn(ExperimentalCoroutinesApi::class)
@HiltViewModel
class NotificationsViewModel @Inject constructor(
    petRepository: PetRepository,
    private val feedingRepository: FeedingRepository,
    private val vetAppointmentRepository: VetAppointmentRepository,
    private val preferencesRepository: AppPreferencesRepository,
    private val notificationManager: PawLifeNotificationManager
) : ViewModel() {

    private val _selectedCategory = MutableStateFlow(NotificationCategory.ALL)
    val selectedCategory: StateFlow<NotificationCategory> = _selectedCategory.asStateFlow()

    private val _readIds = MutableStateFlow<Set<String>>(emptySet())
    val readIds: StateFlow<Set<String>> = _readIds.asStateFlow()

    private val _dismissedIds = MutableStateFlow<Set<String>>(emptySet())

    val pushEnabled: StateFlow<Boolean> = preferencesRepository.pushNotificationsEnabled
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), true)

    private val activePet = petRepository.getAllPets()
        .map { it.firstOrNull() }

    private val feedingSchedules = activePet.flatMapLatest { pet ->
        if (pet == null) flowOf(emptyList()) else feedingRepository.getFeedingSchedules(pet.id)
    }

    private val vetAppointments = activePet.flatMapLatest { pet ->
        if (pet == null) flowOf(emptyList()) else vetAppointmentRepository.getAppointmentsForPet(pet.id)
    }

    val notifications: StateFlow<List<PawNotificationItem>> = combine(
        activePet,
        feedingSchedules,
        vetAppointments,
        _dismissedIds
    ) { pet, schedules, appointments, dismissed ->
        val petName = pet?.name?.trim()?.ifEmpty { "Max" }?.replaceFirstChar { it.uppercase() } ?: "Max"
        val items = mutableListOf<PawNotificationItem>()

        items.add(
            PawNotificationItem(
                id = "pantry_low_stock",
                title = "Smart Pantry Alert • $petName",
                message = "Kibble stock is running low (~18% remaining). Reorder soon or scan a new bag in Food Scanner.",
                timeLabel = "Today",
                category = NotificationCategory.FEEDING,
                isUrgent = true
            )
        )

        schedules.take(4).forEach { schedule ->
            val hour = (schedule.timeMinutes / 60).coerceIn(0, 23)
            val minute = (schedule.timeMinutes % 60).coerceIn(0, 59)
            val timeFormatted = String.format(Locale.getDefault(), "%02d:%02d", hour, minute)
            items.add(
                PawNotificationItem(
                    id = "feed_${schedule.id}",
                    title = "${schedule.mealName} Reminder • $petName",
                    message = "${schedule.portionGrams.toInt()}g of ${schedule.foodName} scheduled at $timeFormatted.",
                    timeLabel = timeFormatted,
                    category = NotificationCategory.FEEDING
                )
            )
        }

        val dateFormat = SimpleDateFormat("MMM d, h:mm a", Locale.getDefault())
        appointments.take(4).forEach { appt ->
            items.add(
                PawNotificationItem(
                    id = "vet_${appt.id}",
                    title = "Vet Visit: ${appt.purpose}",
                    message = "${appt.clinicName} (${appt.vetName}) — ${dateFormat.format(Date(appt.appointmentTime))}.",
                    timeLabel = appt.status.replaceFirstChar { it.uppercase() },
                    category = NotificationCategory.HEALTH,
                    isUrgent = appt.status.equals("scheduled", ignoreCase = true)
                )
            )
        }

        items.add(
            PawNotificationItem(
                id = "vaccine_pass_status",
                title = "Digital Vaccine Passport Ready",
                message = "$petName's Rabies & DHPP records are synced for travel and dog park check-ins.",
                timeLabel = "Verified",
                category = NotificationCategory.HEALTH
            )
        )

        items.add(
            PawNotificationItem(
                id = "playdate_activity",
                title = "Playdate Meetup Invites",
                message = "View sent invitations and nearby verified playdate companions under Community → Playdates.",
                timeLabel = "Active",
                category = NotificationCategory.SOCIAL
            )
        )

        items.filterNot { it.id in dismissed }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun selectCategory(category: NotificationCategory) {
        _selectedCategory.value = category
    }

    fun markAsRead(id: String) {
        _readIds.value = _readIds.value + id
    }

    fun markAllRead() {
        _readIds.value = _readIds.value + notifications.value.map { it.id }
    }

    fun dismissNotification(id: String) {
        _dismissedIds.value = _dismissedIds.value + id
    }

    fun togglePushNotifications(enabled: Boolean) {
        viewModelScope.launch {
            preferencesRepository.setPushNotifications(enabled)
        }
    }

    fun sendTestFeedingNotification() {
        val currentPetName = "Max"
        notificationManager.showFeedingReminder(
            petName = currentPetName,
            mealName = "Evening Meal",
            foodName = "Balanced Kibble",
            portionGrams = 180f
        )
    }
}
