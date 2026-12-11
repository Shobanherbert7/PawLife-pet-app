package com.pawlife.app.feature.community.presentation

import android.content.Context
import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.storage.FirebaseStorage
import com.pawlife.app.core.data.db.entity.CommentEntity
import com.pawlife.app.core.data.db.entity.CommunityPostEntity
import com.pawlife.app.core.domain.repository.CommunityRepository
import com.pawlife.app.feature.community.domain.ActiveParkDog
import com.pawlife.app.feature.community.domain.ParkLocation
import com.pawlife.app.feature.community.domain.PlaydateCandidate
import com.pawlife.app.feature.community.domain.PlaydateInviteRecord
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.UUID
import javax.inject.Inject

@HiltViewModel
class CommunityViewModel @Inject constructor(
    private val repository: CommunityRepository,
    @ApplicationContext private val appContext: Context
) : ViewModel() {

    private val prefs by lazy {
        appContext.getSharedPreferences("pawlife_community_prefs", Context.MODE_PRIVATE)
    }

    private val _localPosts = MutableStateFlow<List<CommunityPostEntity>>(emptyList())

    // 1. Social Posts Feed (merges cloud Firestore posts with local fallback posts)
    val posts: StateFlow<List<CommunityPostEntity>> = combine(
        repository.getAllPosts().catch { emit(emptyList()) },
        _localPosts
    ) { remote, local ->
        val merged = LinkedHashMap<String, CommunityPostEntity>()
        local.forEach { merged[it.id] = it }
        remote.forEach { merged[it.id] = it }
        merged.values.sortedByDescending { it.createdAt }
    }.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5_000),
        initialValue = emptyList()
    )

    // 2. Sub-Tab Selection (0 = Parks, 1 = Playdates, 2 = Social Feed)
    private val _selectedTab = MutableStateFlow(0)
    val selectedTab: StateFlow<Int> = _selectedTab.asStateFlow()

    // 3. Playdate Energy Filter
    private val _energyFilter = MutableStateFlow("All")
    val energyFilter: StateFlow<String> = _energyFilter.asStateFlow()

    // 4. Toast / UI Event Stream
    private val _eventFlow = MutableSharedFlow<String>(extraBufferCapacity = 8)
    val eventFlow = _eventFlow.asSharedFlow()

    // 5. Initial Dog Parks in Chennai
    private val initialParks = listOf(
        ParkLocation(
            id = "park_semmozhi",
            name = "Semmozhi Poonga Dog Trail",
            address = "Cathedral Road, Teynampet, Chennai",
            distanceKm = 2.8,
            totalCheckedIn = 3,
            activeDogs = listOf(
                ActiveParkDog("Rocky", "French Bulldog", "🐶", "15m ago", "Rahul K."),
                ActiveParkDog("Bella", "Beagle", "🐕", "35m ago", "Sneha R."),
                ActiveParkDog("Oscar", "Standard Poodle", "🐩", "50m ago", "Vikram D.")
            ),
            bestTimeToVisit = "Mornings 06:30 - 08:30 AM",
            isOffLeash = true,
            isUserCheckedIn = false
        ),
        ParkLocation(
            id = "park_besant_beach",
            name = "Besant Nagar Beach Coastal Dog Run",
            address = "6th Avenue, Elliot's Beach, Chennai",
            distanceKm = 7.5,
            totalCheckedIn = 4,
            activeDogs = listOf(
                ActiveParkDog("Bruno", "German Shepherd", "🦮", "10m ago", "Karthik"),
                ActiveParkDog("Milo", "Labrador", "🐕", "25m ago", "Arun M."),
                ActiveParkDog("Coco", "Golden Retriever", "🐕", "40m ago", "Divya T."),
                ActiveParkDog("Leo", "Siberian Husky", "🐺", "1h ago", "Gautam")
            ),
            bestTimeToVisit = "Sunrises & Cool Evenings (5-7 PM)",
            isOffLeash = true,
            isUserCheckedIn = false
        ),
        ParkLocation(
            id = "park_tower",
            name = "Anna Nagar Tower Park Agility Trail",
            address = "3rd Main Road, Anna Nagar, Chennai",
            distanceKm = 1.4,
            totalCheckedIn = 2,
            activeDogs = listOf(
                ActiveParkDog("Simba", "Golden Retriever", "🦮", "20m ago", "Anand S."),
                ActiveParkDog("Daisy", "Pug", "🐶", "45m ago", "Pooja V.")
            ),
            bestTimeToVisit = "07:00 - 09:00 AM",
            isOffLeash = false,
            isUserCheckedIn = false
        )
    )

    private val _parks = MutableStateFlow<List<ParkLocation>>(initialParks)
    val parks: StateFlow<List<ParkLocation>> = _parks.asStateFlow()

    // 6. Playdate Candidates Directory
    private val initialPlaydates = listOf(
        PlaydateCandidate(
            id = "play_1",
            petName = "Rocky",
            breed = "French Bulldog",
            size = "Medium",
            energyLevel = "Moderate",
            playStyle = "Ball Fetcher & Wrestler",
            compatibilityPercent = 96,
            distanceKm = 1.2,
            ownerName = "Rahul K. (Anna Nagar)",
            avatarEmoji = "🐶",
            isVerifiedVaccinated = true
        ),
        PlaydateCandidate(
            id = "play_2",
            petName = "Bruno",
            breed = "German Shepherd",
            size = "Large",
            energyLevel = "High",
            playStyle = "Rough & Tumble Runner",
            compatibilityPercent = 88,
            distanceKm = 2.4,
            ownerName = "Karthik (Kilpauk)",
            avatarEmoji = "🦮",
            isVerifiedVaccinated = true
        ),
        PlaydateCandidate(
            id = "play_3",
            petName = "Bella",
            breed = "Beagle",
            size = "Medium",
            energyLevel = "High",
            playStyle = "Gentle Chaser & Sniffer",
            compatibilityPercent = 94,
            distanceKm = 3.1,
            ownerName = "Sneha R. (T Nagar)",
            avatarEmoji = "🐕",
            isVerifiedVaccinated = true
        ),
        PlaydateCandidate(
            id = "play_4",
            petName = "Simba",
            breed = "Shih Tzu",
            size = "Small",
            energyLevel = "Calm",
            playStyle = "Sunbather & Slow Walker",
            compatibilityPercent = 82,
            distanceKm = 1.8,
            ownerName = "Pooja V. (Shenoy Nagar)",
            avatarEmoji = "🐩",
            isVerifiedVaccinated = true
        )
    )

    private val _playdates = MutableStateFlow<List<PlaydateCandidate>>(initialPlaydates)
    val playdates: StateFlow<List<PlaydateCandidate>> = _playdates.asStateFlow()

    // 7. Tracked Playdate Invites (persisted locally + synced to Firestore when authenticated)
    private val _sentInvites = MutableStateFlow<Map<String, PlaydateInviteRecord>>(emptyMap())
    val sentInvites: StateFlow<Map<String, PlaydateInviteRecord>> = _sentInvites.asStateFlow()

    init {
        loadSavedPlaydateInvites()
        viewModelScope.launch {
            try {
                val currentPosts = repository.getAllPosts().first()
                if (currentPosts.isEmpty()) {
                    seedMockData()
                }
            } catch (_: Exception) {
                seedMockData()
            }
        }
        listenToFirestoreParkCheckIns()
        listenToFirestorePlaydateInvites()
    }

    private fun loadSavedPlaydateInvites() {
        try {
            val raw = prefs.getString("sent_playdate_invites", null) ?: return
            val arr = JSONArray(raw)
            val restored = LinkedHashMap<String, PlaydateInviteRecord>()
            for (i in 0 until arr.length()) {
                val obj = arr.getJSONObject(i)
                val record = PlaydateInviteRecord(
                    id = obj.optString("id"),
                    candidateId = obj.optString("candidateId"),
                    petName = obj.optString("petName"),
                    breed = obj.optString("breed"),
                    ownerName = obj.optString("ownerName"),
                    avatarEmoji = obj.optString("avatarEmoji", "🐶"),
                    status = obj.optString("status", "Saved on Device"),
                    sentAtMillis = obj.optLong("sentAtMillis", System.currentTimeMillis())
                )
                if (record.candidateId.isNotBlank()) {
                    restored[record.candidateId] = record
                }
            }
            _sentInvites.value = restored
        } catch (_: Exception) {
            // Ignore corrupted cache
        }
    }

    private fun persistPlaydateInvitesLocally(invites: Map<String, PlaydateInviteRecord>) {
        try {
            val arr = JSONArray()
            invites.values.forEach { rec ->
                arr.put(
                    JSONObject().apply {
                        put("id", rec.id)
                        put("candidateId", rec.candidateId)
                        put("petName", rec.petName)
                        put("breed", rec.breed)
                        put("ownerName", rec.ownerName)
                        put("avatarEmoji", rec.avatarEmoji)
                        put("status", rec.status)
                        put("sentAtMillis", rec.sentAtMillis)
                    }
                )
            }
            prefs.edit().putString("sent_playdate_invites", arr.toString()).apply()
        } catch (_: Exception) {
            // Ignore cache write errors
        }
    }

    private fun listenToFirestoreParkCheckIns() {
        try {
            val db = FirebaseFirestore.getInstance()
            db.collection("park_checkins")
                .addSnapshotListener { snapshot, error ->
                    if (error != null) return@addSnapshotListener
                    if (snapshot != null && !snapshot.isEmpty) {
                        val checkinMap = snapshot.documents.associate { doc ->
                            doc.id to ((doc.get("isCheckedIn") as? Boolean) ?: false)
                        }
                        _parks.update { list ->
                            list.map { park ->
                                val isChecked = checkinMap[park.id] ?: park.isUserCheckedIn
                                park.copy(isUserCheckedIn = isChecked)
                            }
                        }
                    }
                }
        } catch (_: Exception) {
            // Offline / unauthenticated fallback
        }
    }

    private fun listenToFirestorePlaydateInvites() {
        try {
            val uid = FirebaseAuth.getInstance().currentUser?.uid ?: return
            FirebaseFirestore.getInstance()
                .collection("playdate_invites")
                .whereEqualTo("senderUid", uid)
                .addSnapshotListener { snapshot, error ->
                    if (error != null || snapshot == null) return@addSnapshotListener
                    val cloudMap = LinkedHashMap<String, PlaydateInviteRecord>(_sentInvites.value)
                    snapshot.documents.forEach { doc ->
                        val cid = doc.getString("candidateId") ?: return@forEach
                        cloudMap[cid] = PlaydateInviteRecord(
                            id = doc.id,
                            candidateId = cid,
                            petName = doc.getString("petName") ?: "",
                            breed = doc.getString("breed") ?: "",
                            ownerName = doc.getString("ownerName") ?: "",
                            avatarEmoji = doc.getString("avatarEmoji") ?: "🐶",
                            status = doc.getString("status") ?: "Cloud Synced",
                            sentAtMillis = doc.getLong("sentAtMillis") ?: System.currentTimeMillis()
                        )
                    }
                    _sentInvites.value = cloudMap
                    persistPlaydateInvitesLocally(cloudMap)
                }
        } catch (_: Exception) {
            // Offline fallback
        }
    }

    fun selectTab(index: Int) {
        _selectedTab.value = index
    }

    fun setEnergyFilter(filter: String) {
        _energyFilter.value = filter
    }

    fun toggleParkCheckIn(parkId: String, petName: String = "Max") {
        viewModelScope.launch {
            val currentPark = _parks.value.find { it.id == parkId } ?: return@launch
            val nextState = !currentPark.isUserCheckedIn

            _parks.update { list ->
                list.map { p ->
                    if (p.id == parkId) {
                        val updatedDogs = if (nextState) {
                            listOf(ActiveParkDog(petName, "Golden Retriever", "🐕", "Just now", "You (Shoban)")) + p.activeDogs
                        } else {
                            p.activeDogs.filter { it.ownerName != "You (Shoban)" }
                        }
                        p.copy(
                            isUserCheckedIn = nextState,
                            totalCheckedIn = if (nextState) p.totalCheckedIn + 1 else maxOf(0, p.totalCheckedIn - 1),
                            activeDogs = updatedDogs
                        )
                    } else p
                }
            }

            val msg = if (nextState) "Checked in at ${currentPark.name}! Other owners can now see Max." else "Checked out from ${currentPark.name}."
            _eventFlow.emit(msg)

            try {
                FirebaseFirestore.getInstance()
                    .collection("park_checkins")
                    .document(parkId)
                    .set(
                        mapOf(
                            "parkId" to parkId,
                            "parkName" to currentPark.name,
                            "isCheckedIn" to nextState,
                            "checkedInPet" to petName,
                            "updatedAt" to System.currentTimeMillis()
                        )
                    )
                    .await()
            } catch (_: Exception) {
                // Keep local state without crashing
            }
        }
    }

    fun sendPlaydateInvite(candidate: PlaydateCandidate) {
        viewModelScope.launch {
            val now = System.currentTimeMillis()
            val inviteId = "invite_${candidate.id}_$now"
            val initialRecord = PlaydateInviteRecord(
                id = inviteId,
                candidateId = candidate.id,
                petName = candidate.petName,
                breed = candidate.breed,
                ownerName = candidate.ownerName,
                avatarEmoji = candidate.avatarEmoji,
                status = "Sending...",
                sentAtMillis = now
            )

            _sentInvites.update { current ->
                current + (candidate.id to initialRecord)
            }

            val firebaseUser = FirebaseAuth.getInstance().currentUser
            var syncedToCloud = false
            if (firebaseUser != null) {
                try {
                    val docId = "${firebaseUser.uid}_${candidate.id}"
                    FirebaseFirestore.getInstance()
                        .collection("playdate_invites")
                        .document(docId)
                        .set(
                            mapOf(
                                "id" to docId,
                                "candidateId" to candidate.id,
                                "petName" to candidate.petName,
                                "breed" to candidate.breed,
                                "ownerName" to candidate.ownerName,
                                "avatarEmoji" to candidate.avatarEmoji,
                                "senderUid" to firebaseUser.uid,
                                "senderName" to (firebaseUser.displayName ?: "Shoban"),
                                "status" to "Cloud Synced",
                                "sentAtMillis" to now
                            )
                        )
                        .await()
                    syncedToCloud = true
                } catch (_: Exception) {
                    syncedToCloud = false
                }
            }

            val finalStatus = if (syncedToCloud) "Cloud Synced" else "Saved on Device"
            val confirmedRecord = initialRecord.copy(status = finalStatus)
            _sentInvites.update { current ->
                val updated = current + (candidate.id to confirmedRecord)
                persistPlaydateInvitesLocally(updated)
                updated
            }

            val toastMsg = if (syncedToCloud) {
                "Verified: Playdate invite sent & synced for ${candidate.petName}! ✓"
            } else {
                "Playdate invite saved for ${candidate.petName} (sign in for cloud delivery)."
            }
            _eventFlow.emit(toastMsg)
        }
    }

    fun withdrawPlaydateInvite(candidateId: String) {
        viewModelScope.launch {
            val existing = _sentInvites.value[candidateId] ?: return@launch
            _sentInvites.update { current ->
                val updated = current - candidateId
                persistPlaydateInvitesLocally(updated)
                updated
            }
            _eventFlow.emit("Withdrew playdate invite for ${existing.petName}.")

            val firebaseUser = FirebaseAuth.getInstance().currentUser
            if (firebaseUser != null) {
                try {
                    val docId = "${firebaseUser.uid}_$candidateId"
                    FirebaseFirestore.getInstance()
                        .collection("playdate_invites")
                        .document(docId)
                        .delete()
                        .await()
                } catch (_: Exception) {
                    // Already removed locally
                }
            }
        }
    }

    private suspend fun seedMockData() {
        val mocks = listOf(
            CommunityPostEntity(
                id = "seed_post_1",
                authorId = "user_1",
                authorName = "Sarah Jenkins",
                authorAvatarUrl = "https://images.unsplash.com/photo-1438761681033-6461ffad8d80",
                content = "Great morning run at Semmozhi Poonga Dog Trail! Max had so much fun with Rocky the Frenchie. 🐶❤️",
                imageUrls = "https://images.unsplash.com/photo-1552053831-71594a27632d",
                petId = null,
                likes = 124,
                commentsCount = 12,
                tags = "ParkMeetup,GoldenRetriever",
                createdAt = System.currentTimeMillis() - 3600000,
                isLikedByMe = false
            ),
            CommunityPostEntity(
                id = "seed_post_2",
                authorId = "user_2",
                authorName = "David Smith",
                authorAvatarUrl = "https://images.unsplash.com/photo-1500648767791-00dcc994a43e",
                content = "Beach walk at Elliot's Besant Nagar. Gentle ocean breeze and plenty of off-leash sand to sprint on! 🌊🐕",
                imageUrls = "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba",
                petId = null,
                likes = 89,
                commentsCount = 5,
                tags = "BeachRun,HappyPaws",
                createdAt = System.currentTimeMillis() - 7200000,
                isLikedByMe = false
            ),
            CommunityPostEntity(
                id = "seed_post_3",
                authorId = "user_3",
                authorName = "Emily Chen",
                authorAvatarUrl = "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
                content = "First agility obstacle course completed at Anna Nagar Tower Park! Practice makes perfect.",
                imageUrls = "https://images.unsplash.com/photo-1548199973-03cce0bbc87b",
                petId = null,
                likes = 210,
                commentsCount = 34,
                tags = "AgilityTraining,DogLife",
                createdAt = System.currentTimeMillis() - 86400000,
                isLikedByMe = true
            )
        )

        _localPosts.update { current ->
            if (current.isEmpty()) mocks else current
        }

        if (FirebaseAuth.getInstance().currentUser != null) {
            try {
                repository.insertPosts(mocks)
            } catch (_: Exception) {
                // Local posts already populated safely
            }
        }
    }

    fun toggleLike(postId: String, isLiked: Boolean) {
        viewModelScope.launch {
            val amount = if (isLiked) -1 else 1
            _localPosts.update { list ->
                list.map { post ->
                    if (post.id == postId) {
                        post.copy(likes = maxOf(0, post.likes + amount), isLikedByMe = !isLiked)
                    } else post
                }
            }
            try {
                repository.updateLike(postId, amount, !isLiked)
            } catch (_: Exception) {
                // Keep UI responsive without crashing if offline or permission-restricted
            }
        }
    }

    private suspend fun copyPhotoLocally(sourceUri: Uri): String? = withContext(Dispatchers.IO) {
        try {
            val photosDir = File(appContext.filesDir, "community_photos").apply { mkdirs() }
            val destFile = File(photosDir, "${UUID.randomUUID()}.jpg")
            appContext.contentResolver.openInputStream(sourceUri)?.use { input ->
                destFile.outputStream().use { output ->
                    input.copyTo(output)
                }
            } ?: return@withContext null
            Uri.fromFile(destFile).toString()
        } catch (_: Exception) {
            null
        }
    }

    fun addPost(content: String, imageUri: Uri? = null) {
        viewModelScope.launch {
            val firebaseUser = FirebaseAuth.getInstance().currentUser
            var resolvedImageUrl: String? = null

            if (imageUri != null) {
                // Always copy locally first so temporary Photo Picker permissions never fail
                val localCopyUri = copyPhotoLocally(imageUri)
                resolvedImageUrl = localCopyUri ?: imageUri.toString()

                if (firebaseUser != null) {
                    try {
                        val ref = FirebaseStorage.getInstance().reference
                            .child("community_posts/${firebaseUser.uid}/${UUID.randomUUID()}.jpg")
                        ref.putFile(imageUri).await()
                        resolvedImageUrl = ref.downloadUrl.await().toString()
                    } catch (_: Exception) {
                        // Fall back cleanly to the persistent local image copy
                    }
                }
            }

            val newPost = CommunityPostEntity(
                id = UUID.randomUUID().toString(),
                authorId = firebaseUser?.uid ?: "local_user",
                authorName = firebaseUser?.displayName?.takeIf { it.isNotBlank() } ?: "Shoban",
                authorAvatarUrl = firebaseUser?.photoUrl?.toString(),
                content = content.ifBlank { "Shared a pet moment!" },
                imageUrls = resolvedImageUrl,
                petId = null,
                likes = 0,
                commentsCount = 0,
                tags = "Community",
                createdAt = System.currentTimeMillis(),
                isLikedByMe = false
            )

            _localPosts.update { current -> listOf(newPost) + current }

            var syncedToCloud = false
            if (firebaseUser != null) {
                try {
                    repository.insertPosts(listOf(newPost))
                    syncedToCloud = true
                } catch (_: Exception) {
                    syncedToCloud = false
                }
            }

            val toastMsg = when {
                syncedToCloud -> "Posted to BarkConnect Social Feed! 🐾"
                firebaseUser == null -> "Posted on device! Sign in with Google/Email for cloud sync."
                else -> "Posted on device (offline/cloud rules pending)."
            }
            _eventFlow.emit(toastMsg)
        }
    }

    fun getCommentsForPost(postId: String): Flow<List<CommentEntity>> {
        return repository.getCommentsForPost(postId).catch { emit(emptyList()) }
    }

    fun addComment(postId: String, text: String) {
        viewModelScope.launch {
            val firebaseUser = FirebaseAuth.getInstance().currentUser
            val comment = CommentEntity(
                postId = postId,
                authorId = firebaseUser?.uid ?: "local_user",
                authorName = firebaseUser?.displayName?.takeIf { it.isNotBlank() } ?: "Shoban",
                text = text
            )
            try {
                repository.addComment(comment)
            } catch (_: Exception) {
                _eventFlow.emit("Could not sync comment (sign in with Google/Email first).")
            }
        }
    }
}
