import React, { useState, useEffect, Suspense, lazy } from 'react';
import {
  Sparkles, Activity, Video, Users, Clock,
  AlertTriangle, Mic, Award, Share2, Shield,
  Compass, MapPin, BarChart3, ShoppingBag,
  Volume2, VolumeX, Play, LogOut, ChevronDown, Database
} from 'lucide-react';
import {
  auth,
  db,
  collection,
  doc,
  setDoc,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  onAuthStateChanged
} from './firebase';
import {
  API_BASE_URL,
  WS_BASE_URL,
  fetchServerHealth,
  subscribeToTelemetryWebSocket
} from './services/api';
import {
  CO_PARENT_TEAM,
  MARKETPLACE_ITEMS,
  NEARBY_PLACES,
  PLAYDATE_CANDIDATES,
  WELLNESS_TRENDS,
  getInitialPets,
  getInitialMeals,
  getInitialAppointments,
  getInitialWeights,
  getInitialCollarTelemetry,
  getInitialActiveWalk,
  getInitialWalkHistory,
  getInitialGeofenceStatus,
  getInitialAiTriageReports,
  getInitialFamilyTasks,
  getInitialPantryLevel,
  getInitialAiFoodState,
  getInitialPetPassport,
  getInitialVaccinations,
  getInitialDogParks,
  getInitialCommunityPosts,
  getInitialPlacedObstacles,
  getInitialActiveTrick,
  getInitialAgilitySessions,
  getInitialTrickCurriculum,
  getInitialAcousticEpisode,
  getInitialAcousticEvents
} from './data/initialData';
import {
  buildAcousticEpisode,
  buildAiTriageReport,
  buildFoodScanResult,
  buildObstacleItem,
  currentTimestampMs
} from './utils/pawlifeHelpers';
import './App.css';

const AuthScreen = lazy(() => import('./AuthScreen'));
const PublicPassportView = lazy(() => import('./components/PublicPassportView'));
const DatabaseExplorerView = lazy(() => import('./components/DatabaseExplorerView'));
const OverviewTab = lazy(() => import('./components/tabs/OverviewTab'));
const PassportTab = lazy(() => import('./components/tabs/PassportTab'));
const AcousticsTab = lazy(() => import('./components/tabs/AcousticsTab'));
const BarkConnectTab = lazy(() => import('./components/tabs/BarkConnectTab'));
const ArCoachTab = lazy(() => import('./components/tabs/ArCoachTab'));
const FeedingTab = lazy(() => import('./components/tabs/FeedingTab'));
const WeightTab = lazy(() => import('./components/tabs/WeightTab'));
const VetTab = lazy(() => import('./components/tabs/VetTab'));
const LostPetTab = lazy(() => import('./components/tabs/LostPetTab'));
const CollarTab = lazy(() => import('./components/tabs/CollarTab'));
const AiTriageTab = lazy(() => import('./components/tabs/AiTriageTab'));
const FamilyTab = lazy(() => import('./components/tabs/FamilyTab'));
const MarketplaceTab = lazy(() => import('./components/tabs/MarketplaceTab'));
const NearbyMapTab = lazy(() => import('./components/tabs/NearbyMapTab'));
const AnalyticsTab = lazy(() => import('./components/tabs/AnalyticsTab'));
const MealModal = lazy(() => import('./components/modals/MealModal'));
const WeightModal = lazy(() => import('./components/modals/WeightModal'));
const VetModal = lazy(() => import('./components/modals/VetModal'));
const TeleVetCallModal = lazy(() => import('./components/modals/TeleVetCallModal'));
const VetReportModal = lazy(() => import('./components/modals/VetReportModal'));
const CartModal = lazy(() => import('./components/modals/CartModal'));
const AiFoodModal = lazy(() => import('./components/modals/AiFoodModal'));
const QrModal = lazy(() => import('./components/modals/QrModal'));
const AddVaccineModal = lazy(() => import('./components/modals/AddVaccineModal'));
const NewPostModal = lazy(() => import('./components/modals/NewPostModal'));
const PetSetupModal = lazy(() => import('./components/modals/PetSetupModal'));

const DEMO_SWITCH_PERSONAS = [
  { id: 'shoban', name: 'Shoban', role: 'Primary Pet Parent', avatar: '🐕', email: 'shoban@pawlife.app', badge: 'Owner of Max & Rocky', color: '#10B981' },
  { id: 'priya', name: 'Dr. Priya Sharma', role: 'Attending Veterinarian', avatar: '🩺', email: 'vet.priya@pawlife.app', badge: 'BVSc • Anna Nagar Pet Hospital', color: '#0EA5E9' },
  { id: 'sarah', name: 'Sarah', role: 'Family Co-Parent', avatar: '👨‍👩‍👧', email: 'sarah@pawlife.app', badge: 'Dog Walker & Family Hub', color: '#F59E0B' }
];

const NAV_TABS = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'acoustics', label: 'PawAcoustics AI', icon: Mic },
  { id: 'bark_connect', label: 'BarkConnect Social', icon: Share2 },
  { id: 'ar_coach', label: 'AR Agility Coach', icon: Play },
  { id: 'passport', label: 'Pet Passport & QR', icon: Shield },
  { id: 'collar', label: 'Collar & Walk GPS', icon: Compass },
  { id: 'nearby_map', label: 'Parks & 24/7 Vets', icon: MapPin },
  { id: 'analytics', label: 'Health Trends & Vitals', icon: BarChart3 },
  { id: 'ai_triage', label: 'AI Health Triage', icon: Sparkles },
  { id: 'family', label: 'Family Hub', icon: Users },
  { id: 'marketplace', label: 'Store & Pantry', icon: ShoppingBag },
  { id: 'feeding', label: 'Feeding Tracker', icon: Clock },
  { id: 'weight', label: 'Weight & Growth', icon: Award },
  { id: 'vet', label: 'Tele-Vet & Booking', icon: Video },
  { id: 'lostpet', label: 'Lost Pet Mode', icon: AlertTriangle }
];

function safeLoadStorage(key, fallbackFactory) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallbackFactory();
  } catch {
    return fallbackFactory();
  }
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => safeLoadStorage('pawlife_auth_user', () => null));
  const [firebaseUser, setFirebaseUser] = useState(() => auth.currentUser);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [serverStatus, setServerStatus] = useState({ online: false, database: 'Connecting...', wsActive: false });

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
    });
    return () => unsubAuth();
  }, []);

  const handleLogout = async () => {
    try {
      await auth.signOut();
    } catch {
      // Ignore Firebase sign-out cleanup errors
    }
    localStorage.removeItem('pawlife_auth_user');
    setCurrentUser(null);
    setShowProfileMenu(false);
  };

  const handleSwitchPersona = (persona) => {
    const authUser = {
      uid: `demo_${persona.id}`,
      displayName: persona.name,
      email: persona.email,
      role: persona.role,
      avatar: persona.avatar,
      badge: persona.badge,
      color: persona.color
    };
    localStorage.setItem('pawlife_auth_user', JSON.stringify(authUser));
    setCurrentUser(authUser);
    setShowProfileMenu(false);
  };

  const [activeTab, setActiveTab] = useState('overview');
  const [pets, setPets] = useState(() => safeLoadStorage('pawlife_pets', getInitialPets));
  const [activePetId, setActivePetId] = useState(1);
  const activePet = pets.find(p => p.id === activePetId) || pets[0];
  const [meals, setMeals] = useState(() => safeLoadStorage('pawlife_meals', getInitialMeals));
  const [appointments, setAppointments] = useState(() => safeLoadStorage('pawlife_appts', getInitialAppointments));
  const [weights, setWeights] = useState(() => safeLoadStorage('pawlife_weights', getInitialWeights));
  const [collarTelemetry, setCollarTelemetry] = useState(() => safeLoadStorage('pawlife_collar', getInitialCollarTelemetry));
  const [activeWalk, setActiveWalk] = useState(() => safeLoadStorage('pawlife_walk', getInitialActiveWalk));
  const [walkHistory, setWalkHistory] = useState(getInitialWalkHistory);
  const [simulatingWalk, setSimulatingWalk] = useState(false);

  const [geofenceStatus, setGeofenceStatus] = useState(getInitialGeofenceStatus);
  const [sirenMuted, setSirenMuted] = useState(false);

  const [aiTriageReports, setAiTriageReports] = useState(getInitialAiTriageReports);
  const [currentAiReport, setCurrentAiReport] = useState(null);
  const [showVetReportModal, setShowVetReportModal] = useState(false);
  const [selectedSymptom, setSelectedSymptom] = useState('Persistent dry cough after morning exercise');
  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);

  const [familyTasks, setFamilyTasks] = useState(getInitialFamilyTasks);
  const [newChoreTitle, setNewChoreTitle] = useState('');
  const [newChoreAssignee, setNewChoreAssignee] = useState('You');
  const [coParentTeam] = useState(CO_PARENT_TEAM);

  const [pantryLevel, setPantryLevel] = useState(getInitialPantryLevel);
  const [marketplaceItems] = useState(MARKETPLACE_ITEMS);
  const [cart, setCart] = useState([]);
  const [showCartModal, setShowCartModal] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const [nearbyPlaces] = useState(NEARBY_PLACES);
  const [nearbyFilter, setNearbyFilter] = useState('All');

  const [showAiFoodModal, setShowAiFoodModal] = useState(false);
  const [aiFoodState, setAiFoodState] = useState(getInitialAiFoodState);
  const [isScanningFood, setIsScanningFood] = useState(false);

  const [wellnessTrends] = useState(WELLNESS_TRENDS);

  const [petPassport] = useState(getInitialPetPassport);
  const [vaccinations, setVaccinations] = useState(getInitialVaccinations);
  const [showQrModal, setShowQrModal] = useState(false);
  const [showAddVaccineModal, setShowAddVaccineModal] = useState(false);
  const [newVaccineName, setNewVaccineName] = useState('');
  const [newVaccineCategory, setNewVaccineCategory] = useState('Core Canine');
  const [newVaccineLot, setNewVaccineLot] = useState('LOT-2026-X8');
  const [newVaccineClinic, setNewVaccineClinic] = useState('Anna Nagar Pet Hospital');
  const [newVaccineExpiry, setNewVaccineExpiry] = useState('1 Year Valid');
  const [isPublicPassportView, setIsPublicPassportView] = useState(() => (
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('passport') !== null
  ));
  const [isDatabaseView, setIsDatabaseView] = useState(() => (
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('db') !== null
  ));

  const [dogParks, setDogParks] = useState(getInitialDogParks);
  const [userCheckedInParkId, setUserCheckedInParkId] = useState(null);
  const [playdateCandidates] = useState(PLAYDATE_CANDIDATES);
  const [playdateFilter, setPlaydateFilter] = useState('All');
  const [invitedPlaydates, setInvitedPlaydates] = useState({});
  const [communityPosts, setCommunityPosts] = useState(getInitialCommunityPosts);
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostLocation, setNewPostLocation] = useState('Semmozhi Poonga Dog Trail');
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [communitySubTab, setCommunitySubTab] = useState('parks');

  const [agilityXp, setAgilityXp] = useState(480);
  const [agilityMasteryLevel, setAgilityMasteryLevel] = useState('Novice Agility');
  const [placedObstacles, setPlacedObstacles] = useState(getInitialPlacedObstacles);
  const [activeTrick, setActiveTrick] = useState(getInitialActiveTrick);
  const [clickerCount, setClickerCount] = useState(0);
  const [isClickingAnim, setIsClickingAnim] = useState(false);
  const [agilitySubTab, setAgilitySubTab] = useState('arena');
  const [agilitySessions, setAgilitySessions] = useState(getInitialAgilitySessions);
  const [trickCurriculum, setTrickCurriculum] = useState(getInitialTrickCurriculum);

  const [syncConnected, setSyncConnected] = useState(false);

  const [isMicListening, setIsMicListening] = useState(true);
  const [ambientDecibels, setAmbientDecibels] = useState(44);
  const [spectrogramBars, setSpectrogramBars] = useState(() =>
    Array.from({ length: 24 }, (_, i) => 0.15 + 0.65 * Math.sin((i / 24) * Math.PI))
  );
  const [latestAcousticEpisode, setLatestAcousticEpisode] = useState(getInitialAcousticEpisode);
  const [acousticEvents, setAcousticEvents] = useState(getInitialAcousticEvents);
  const [activeTherapyTrackId, setActiveTherapyTrackId] = useState(null);
  const [activeOscillator, setActiveOscillator] = useState(null);

  const [showMealModal, setShowMealModal] = useState(false);
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [showVetModal, setShowVetModal] = useState(false);
  const [showVideoCall, setShowVideoCall] = useState(false);
  const [showPetSetupModal, setShowPetSetupModal] = useState(() => {
    const saved = safeLoadStorage('pawlife_auth_user', () => null);
    return Boolean(
      saved &&
      !saved.uid?.startsWith('demo_') &&
      saved.isNewUser &&
      typeof window !== 'undefined' &&
      localStorage.getItem(`pawlife_onboarding_${saved.uid}`) !== 'done'
    );
  });

  const [newMealName, setNewMealName] = useState('');
  const [newMealPortion, setNewMealPortion] = useState(100);
  const [newMealCalories, setNewMealCalories] = useState(350);

  const [newWeight, setNewWeight] = useState('');
  const [newWeightNotes, setNewWeightNotes] = useState('');

  const [newClinic, setNewClinic] = useState('Anna Nagar Pet Hospital');
  const [newPurpose, setNewPurpose] = useState('Routine Wellness Exam');

  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  const openVideoCall = () => {
    setCallDuration(0);
    setShowVideoCall(true);
  };

  const closeVideoCall = () => {
    setShowVideoCall(false);
    setCallDuration(0);
  };

  // Dedicated pawlife-server & WebSocket Live Collar Telemetry
  useEffect(() => {
    let isMounted = true;
    fetchServerHealth().then(res => {
      if (isMounted && res && res.status === 'healthy') {
        setServerStatus({
          online: true,
          database: res.database || 'SQLite / Prisma',
          wsActive: false
        });
      }
    });

    const unsubscribeWs = subscribeToTelemetryWebSocket((telemetryMsg) => {
      if (isMounted && telemetryMsg && telemetryMsg.data) {
        const d = telemetryMsg.data;
        if (telemetryMsg.type === 'NEW_WALK') {
          setWalkHistory(prev => [d, ...prev.filter(item => item.id !== d.id)]);
        } else if (telemetryMsg.type === 'NEW_FEEDING') {
          setMeals(prev => [d, ...prev.filter(item => item.id !== d.id)]);
        } else {
          setCollarTelemetry(prev => ({
            ...prev,
            heartRateBpm: d.heartRateBpm ?? prev.heartRateBpm,
            stepCount: d.stepCount ?? prev.stepCount,
            batteryLevel: d.batteryLevel ?? prev.batteryLevel,
            temperature: d.temperature ?? prev.temperature,
            latitude: d.latitude ?? prev.latitude,
            longitude: d.longitude ?? prev.longitude,
            updatedAt: currentTimestampMs()
          }));
          setServerStatus(s => ({
            ...s,
            online: true,
            wsActive: true
          }));
        }
      }
    });

    return () => {
      isMounted = false;
      if (unsubscribeWs) unsubscribeWs();
    };
  }, []);

  // Firestore listeners are attached only when authenticated with Firebase Auth
  useEffect(() => {
    if (!firebaseUser) return undefined;
    try {
      const q = query(collection(db, 'feeding_logs'), orderBy('fedAt', 'desc'), limit(50));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        if (!snapshot.empty) {
          const cloudMeals = snapshot.docs.map(d => {
            const data = d.data();
            const fedAtMs = data.fedAt || currentTimestampMs();
            return {
              id: d.id,
              petId: Number(data.petId) || 1,
              name: data.foodName || data.name || 'Logged Food',
              portion: Number(data.portionGrams || data.portion || 100),
              calories: Number(data.calories || 350),
              time: new Date(fedAtMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' }),
              fedAt: fedAtMs
            };
          });
          setMeals(cloudMeals);
          setSyncConnected(true);
        }
      }, (err) => {
        if (err?.code !== 'permission-denied') {
          console.warn('Firestore feeding_logs listener notice:', err.message);
        }
      });
      return () => unsubscribe();
    } catch {
      return undefined;
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (!firebaseUser) return undefined;
    try {
      const q = query(collection(db, 'weight_records'), orderBy('recordedAt', 'asc'), limit(50));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        if (!snapshot.empty) {
          const cloudWeights = snapshot.docs.map(d => {
            const data = d.data();
            const recordedAtMs = data.recordedAt || currentTimestampMs();
            return {
              id: d.id,
              petId: Number(data.petId) || 1,
              weight: parseFloat(data.weightKg || data.weight || 0),
              date: new Date(recordedAtMs).toLocaleDateString([], { month: 'short', day: 'numeric' }),
              notes: data.notes || 'Recorded via Cloud Sync',
              recordedAt: recordedAtMs
            };
          });
          setWeights(cloudWeights);
          setSyncConnected(true);
        }
      }, (err) => {
        if (err?.code !== 'permission-denied') {
          console.warn('Firestore weight_records listener notice:', err.message);
        }
      });
      return () => unsubscribe();
    } catch {
      return undefined;
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (!firebaseUser) return undefined;
    try {
      const unsubCollar = onSnapshot(doc(db, 'collar_telemetry', 'current'), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setCollarTelemetry(prev => ({
            ...prev,
            ...data,
            updatedAt: data.updatedAt || currentTimestampMs()
          }));
          setSyncConnected(true);
        }
      }, (err) => {
        if (err?.code !== 'permission-denied') {
          console.warn('Collar telemetry listener notice:', err.message);
        }
      });
      return () => unsubCollar();
    } catch {
      return undefined;
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (!firebaseUser) return undefined;
    try {
      const unsubWalk = onSnapshot(doc(db, 'active_walk', 'current'), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setActiveWalk(prev => ({
            ...prev,
            ...data,
            updatedAt: data.updatedAt || currentTimestampMs()
          }));
          if (data.heartRateBpm) {
            setCollarTelemetry(c => ({
              ...c,
              heartRateBpm: data.heartRateBpm,
              stepCount: data.stepCount || c.stepCount,
              batteryLevel: data.batteryLevel || c.batteryLevel
            }));
          }
          setSyncConnected(true);
        }
      }, (err) => {
        if (err?.code !== 'permission-denied') {
          console.warn('Active walk listener notice:', err.message);
        }
      });
      return () => unsubWalk();
    } catch {
      return undefined;
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (!firebaseUser) return undefined;
    try {
      const q = query(collection(db, 'walk_history'), orderBy('endTime', 'desc'), limit(15));
      const unsubHistory = onSnapshot(q, (snapshot) => {
        if (!snapshot.empty) {
          const cloudWalks = snapshot.docs.map(d => {
            const data = d.data();
            const dur = Math.round(((data.endTime || 0) - (data.startTime || 0)) / 1000) || 1200;
            return {
              id: d.id,
              petId: Number(data.petId) || 1,
              date: new Date(data.startTime || currentTimestampMs()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' }),
              distanceMeters: Math.round(data.distanceMeters || 0),
              durationSeconds: dur,
              calories: Math.round((data.distanceMeters || 0) * 0.05)
            };
          });
          setWalkHistory(cloudWalks);
          setSyncConnected(true);
        }
      }, (err) => {
        if (err?.code !== 'permission-denied') {
          console.warn('Walk history listener notice:', err.message);
        }
      });
      return () => unsubHistory();
    } catch {
      return undefined;
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (!firebaseUser) return undefined;
    try {
      const unsubGeofence = onSnapshot(doc(db, 'geofence_status', 'current'), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setGeofenceStatus(prev => ({ ...prev, ...data }));
        }
      }, (err) => {
        if (err?.code !== 'permission-denied') {
          console.warn('Geofence listener notice:', err.message);
        }
      });
      return () => unsubGeofence();
    } catch {
      return undefined;
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (!firebaseUser) return undefined;
    try {
      const unsubTasks = onSnapshot(collection(db, 'family_tasks'), (snapshot) => {
        if (!snapshot.empty) {
          const cloudTasks = snapshot.docs.map(d => {
            const data = d.data();
            return {
              id: d.id,
              title: data.title || 'Task',
              time: data.time || 'Today',
              assignee: data.assignee || 'Unassigned',
              isCompleted: data.isCompleted || false
            };
          });
          setFamilyTasks(cloudTasks);
        }
      }, (err) => {
        if (err?.code !== 'permission-denied') {
          console.warn('Family tasks listener notice:', err.message);
        }
      });
      return () => unsubTasks();
    } catch {
      return undefined;
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (!firebaseUser) return undefined;
    try {
      const q = query(collection(db, 'diagnostic_reports'), orderBy('timestamp', 'desc'), limit(10));
      const unsubReports = onSnapshot(q, (snapshot) => {
        if (!snapshot.empty) {
          const reports = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
          setAiTriageReports(reports);
        }
      }, (err) => {
        if (err?.code !== 'permission-denied') {
          console.warn('Diagnostic reports listener notice:', err.message);
        }
      });
      return () => unsubReports();
    } catch {
      return undefined;
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (!firebaseUser) return undefined;
    try {
      const q = query(collection(db, 'vaccinations'), orderBy('timestamp', 'desc'), limit(50));
      const unsubVaccines = onSnapshot(q, (snapshot) => {
        if (!snapshot.empty) {
          const cloudVaxes = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
          setVaccinations(prev => {
            const combined = [...cloudVaxes, ...prev];
            return combined.filter((v, idx, arr) => arr.findIndex(t => t.id === v.id || t.vaccineName === v.vaccineName) === idx);
          });
        }
      }, (err) => {
        if (err?.code !== 'permission-denied') {
          console.warn('Vaccinations listener notice:', err.message);
        }
      });
      return () => unsubVaccines();
    } catch {
      return undefined;
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (!firebaseUser) return undefined;
    try {
      const unsubParks = onSnapshot(collection(db, 'park_checkins'), (snapshot) => {
        if (!snapshot.empty) {
          const checkins = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
          const myCheckin = checkins.find(c => c.checkedIn && (c.id === 'user_current' || c.petName === activePet.name || c.id === c.parkId));
          if (myCheckin && myCheckin.checkedIn) {
            setUserCheckedInParkId(myCheckin.parkId);
          } else {
            setUserCheckedInParkId(null);
          }

          setDogParks(prev => prev.map(park => {
            const liveParkAttendees = checkins.filter(c => c.parkId === park.id && c.checkedIn);
            if (liveParkAttendees.length > 0) {
              const attendees = liveParkAttendees.map((c, i) => ({
                id: c.id || `live_${i}`,
                name: c.petName || 'PawBuddy',
                breed: c.breed || 'Dog',
                age: '2 yrs',
                avatar: '🐕',
                ownerName: c.ownerName || 'Pet Parent'
              }));
              const merged = [...attendees, ...park.activeDogs.filter(d => !attendees.some(a => a.name === d.name))];
              return {
                ...park,
                totalDogsActive: merged.length,
                activeDogs: merged
              };
            }
            return park;
          }));
          setSyncConnected(true);
        }
      }, (err) => {
        if (err?.code !== 'permission-denied') {
          console.warn('Park checkins listener notice:', err.message);
        }
      });
      return () => unsubParks();
    } catch {
      return undefined;
    }
  }, [firebaseUser, activePet.name]);

  useEffect(() => {
    if (!firebaseUser) return undefined;
    try {
      const q = query(collection(db, 'ar_agility_sessions'), orderBy('timestamp', 'desc'), limit(20));
      const unsubAgility = onSnapshot(q, (snapshot) => {
        if (!snapshot.empty) {
          const sessions = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
          setAgilitySessions(sessions);
          setSyncConnected(true);
        }
      }, (err) => {
        if (err?.code !== 'permission-denied') {
          console.warn('Agility sessions listener notice:', err.message);
        }
      });
      return () => unsubAgility();
    } catch {
      return undefined;
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (!firebaseUser) return undefined;
    try {
      const unsubMastery = onSnapshot(doc(db, 'pet_trick_mastery', 'active'), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.totalAgilityXp) setAgilityXp(data.totalAgilityXp);
          if (data.masteryLevel) setAgilityMasteryLevel(data.masteryLevel);
        }
      }, (err) => {
        if (err?.code !== 'permission-denied') {
          console.warn('Trick mastery listener notice:', err.message);
        }
      });
      return () => unsubMastery();
    } catch {
      return undefined;
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (!isMicListening) return undefined;
    const interval = setInterval(() => {
      const baseDb = activeTherapyTrackId ? 38 : 44;
      const jitter = Math.floor(Math.random() * 8) - 3;
      setAmbientDecibels(Math.max(30, Math.min(95, baseDb + jitter)));

      setSpectrogramBars(Array.from({ length: 24 }, (_, i) => {
        const factor = Math.sin((i / 24) * Math.PI);
        const noise = Math.random() * 0.35;
        return Math.min(1.0, Math.max(0.1, factor * 0.65 + noise));
      }));
    }, 140);
    return () => clearInterval(interval);
  }, [isMicListening, activeTherapyTrackId]);

  useEffect(() => {
    if (!firebaseUser) return undefined;
    try {
      const q = query(collection(db, 'acoustic_mood_events'), orderBy('timestamp', 'desc'), limit(20));
      const unsub = onSnapshot(q, (snapshot) => {
        if (!snapshot.empty) {
          const events = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
          setAcousticEvents(events);
          if (events.length > 0) {
            setLatestAcousticEpisode(events[0]);
          }
          setSyncConnected(true);
        }
      }, (err) => {
        if (err?.code !== 'permission-denied') {
          console.warn('Acoustic events notice:', err.message);
        }
      });
      return () => unsub();
    } catch {
      return undefined;
    }
  }, [firebaseUser]);

  const stopTherapyTone = () => {
    if (activeOscillator) {
      try {
        activeOscillator.osc.stop();
        activeOscillator.ctx.close();
      } catch {
        // Ignore already stopped audio context
      }
      setActiveOscillator(null);
    }
    setActiveTherapyTrackId(null);
  };

  const playTherapyTone = (track) => {
    stopTherapyTone();
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(track.freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      setActiveTherapyTrackId(track.id);
      setActiveOscillator({ ctx, osc, gain });
    } catch (e) {
      console.warn('Audio therapy error:', e);
    }
  };

  const handleSimulateBark = async (moodKey) => {
    const { moodMeta, bars, episode } = buildAcousticEpisode(moodKey, activePet.name);
    setAmbientDecibels(moodMeta.db);
    setSpectrogramBars(bars);
    setLatestAcousticEpisode(episode);
    setAcousticEvents(prev => [episode, ...prev.slice(0, 15)]);

    if (moodKey === 'ANXIETY') {
      playTherapyTone({ id: 'delta', title: 'Delta-Wave 432Hz', freq: 432 });
    }

    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'acoustic_mood_events', episode.id), episode);
      } catch {
        // Offline / local fallback
      }
    }
  };

  const playWebClickerSound = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(750, ctx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.045);
    } catch (e) {
      console.warn('Web audio error:', e);
    }
  };

  const handleMarkClicker = async () => {
    playWebClickerSound();
    setIsClickingAnim(true);
    setTimeout(() => setIsClickingAnim(false), 300);
    setClickerCount(c => c + 1);

    const updatedReps = Math.min(activeTrick.repsTarget, activeTrick.repsCompleted + 1);
    const addedXp = updatedReps >= activeTrick.repsTarget ? activeTrick.xpReward : 5;
    const newTotalXp = agilityXp + addedXp;
    setAgilityXp(newTotalXp);

    const updatedActiveTrick = { ...activeTrick, repsCompleted: updatedReps };
    setActiveTrick(updatedActiveTrick);

    setTrickCurriculum(prev => prev.map(t => {
      if (t.id === activeTrick.id) {
        const nextReps = Math.min(t.targetReps, t.reps + 1);
        return { ...t, reps: nextReps, mastered: nextReps >= t.targetReps };
      }
      return t;
    }));

    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'pet_trick_mastery', 'active'), {
          petId: activePetId,
          petName: activePet.name,
          totalAgilityXp: newTotalXp,
          masteryLevel: newTotalXp > 800 ? 'Grand Champion' : newTotalXp > 400 ? 'Park Prodigy' : 'Novice Agility',
          lastTrickPracticed: activeTrick.name,
          updatedAt: currentTimestampMs()
        }, { merge: true });
      } catch (err) {
        console.warn('Error updating trick mastery:', err);
      }
    }
  };

  const handleToggleObstacle = (id) => {
    playWebClickerSound();
    setPlacedObstacles(prev => prev.map(obs => {
      if (obs.id === id) {
        const nowCleared = !obs.cleared;
        if (nowCleared) {
          setAgilityXp(xp => xp + 20);
        }
        return { ...obs, cleared: nowCleared };
      }
      return obs;
    }));
  };

  const handleAddObstacle = (type) => {
    setPlacedObstacles(prev => [...prev, buildObstacleItem(type)]);
  };

  const handleResetCourse = () => {
    setPlacedObstacles(prev => prev.map(o => ({ ...o, cleared: false })));
  };

  const handleSaveAgilitySession = async () => {
    const clearedCount = placedObstacles.filter(o => o.cleared).length;
    const now = currentTimestampMs();
    const sessionDoc = {
      petId: activePetId,
      petName: activePet.name,
      obstacleCourse: `${placedObstacles.length}-Obstacle Custom AR Arena`,
      durationSec: 240,
      obstaclesCleared: clearedCount,
      xpEarned: clearedCount * 25 + 30,
      timestamp: now
    };
    if (firebaseUser) {
      try {
        const ref = await addDoc(collection(db, 'ar_agility_sessions'), sessionDoc);
        setAgilitySessions(prev => [{ id: ref.id, ...sessionDoc }, ...prev]);
        alert('Agility training session recorded and synced to mobile PawLife app!');
        return;
      } catch (err) {
        console.warn('Error saving session:', err);
      }
    }
    setAgilitySessions(prev => [{ id: `s_${now}`, ...sessionDoc }, ...prev]);
    alert('Agility training session recorded locally!');
  };

  const handleAddVaccine = async (e) => {
    e.preventDefault();
    if (!newVaccineName.trim()) return;
    const now = currentTimestampMs();
    const newRecord = {
      id: `v_${now}`,
      petId: activePetId,
      vaccineName: newVaccineName.trim(),
      category: newVaccineCategory || 'Core Canine',
      administeredDate: 'Today',
      expiryDate: newVaccineExpiry || '1 Year Valid',
      batchLotNumber: newVaccineLot || 'LOT-2026-X8',
      clinicName: newVaccineClinic || 'Anna Nagar Pet Hospital',
      doctorName: 'Dr. Priya Sharma, BVSc',
      status: 'VALID',
      timestamp: now
    };
    setVaccinations(prev => [newRecord, ...prev]);
    setShowAddVaccineModal(false);
    setNewVaccineName('');

    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'vaccinations', newRecord.id), newRecord);
        setSyncConnected(true);
      } catch (err) {
        console.warn('Vaccine sync notice:', err);
      }
    }
  };

  useEffect(() => {
    if (!simulatingWalk) return undefined;
    const interval = setInterval(() => {
      const now = currentTimestampMs();
      setActiveWalk(w => {
        const nextDur = (w.durationSeconds || 0) + 2;
        const nextDist = (w.distanceMeters || 0) + 5;
        const nextLat = (w.latitude || 13.0827) + 0.00005;
        const nextLng = (w.longitude || 80.2707) + 0.00007;
        const newPoint = `${nextLat.toFixed(5)},${nextLng.toFixed(5)}`;
        const pts = [...(w.routePoints || []), newPoint].slice(-40);
        return {
          ...w,
          isActive: true,
          durationSeconds: nextDur,
          distanceMeters: nextDist,
          latitude: nextLat,
          longitude: nextLng,
          routePoints: pts,
          updatedAt: now
        };
      });

      setCollarTelemetry(c => ({
        ...c,
        isConnected: true,
        stepCount: (c.stepCount || 1420) + 4,
        heartRateBpm: 112 + Math.floor(Math.random() * 16),
        updatedAt: now
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, [simulatingWalk]);

  // Sync per-user Pet Profiles with Firestore (`users/{uid}/pets`) & trigger onboarding for new accounts
  useEffect(() => {
    if (!currentUser || currentUser.uid?.startsWith('demo_')) return undefined;
    const onboardingKey = `pawlife_onboarding_${currentUser.uid}`;
    if (!firebaseUser) return undefined;
    try {
      const petsRef = collection(db, 'users', firebaseUser.uid, 'pets');
      const unsubPets = onSnapshot(petsRef, (snapshot) => {
        if (!snapshot.empty) {
          const remotePets = snapshot.docs.map((d) => {
            const data = d.data();
            const species = data.species || 'Dog';
            const defaultAvatar = species === 'Cat' ? '🐈' : species === 'Bird' ? '🦜' : species === 'Rabbit' ? '🐇' : '🐕';
            return {
              id: Number(data.id) || d.id,
              name: data.name || 'My Pet',
              species,
              breed: data.breed || 'Mixed Breed',
              age: data.age || '1 yr',
              weight: Number(data.weight || 10),
              healthScore: 95,
              avatar: data.avatar || defaultAvatar,
              photoUrl: data.photoUri || data.photoUrl || 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=400&q=80',
              status: 'Healthy & Active',
              isUserOwned: true
            };
          });
          setPets((prev) => {
            const existingIds = new Set(remotePets.map((p) => String(p.id)));
            const base = prev.filter((p) => !existingIds.has(String(p.id)));
            return [...remotePets, ...base];
          });
          setActivePetId((prevId) => (remotePets.some((p) => String(p.id) === String(prevId)) ? prevId : remotePets[0].id));
          localStorage.setItem(onboardingKey, 'done');
          setShowPetSetupModal(false);
          setSyncConnected(true);
        } else if (localStorage.getItem(onboardingKey) !== 'done') {
          setShowPetSetupModal(true);
        }
      }, () => {
        // Ignore permission-denied before auth settles
      });
      return () => unsubPets();
    } catch {
      return undefined;
    }
  }, [currentUser, firebaseUser]);

  const handleSavePetProfile = async ({ ownerName, pet }) => {
    const newId = currentTimestampMs();
    const newPet = {
      id: newId,
      name: pet.name,
      species: pet.species,
      breed: pet.breed,
      age: pet.age,
      weight: pet.weight,
      healthScore: 95,
      avatar: pet.avatar || '🐕',
      photoUrl: pet.species === 'Cat'
        ? 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=400&q=80'
        : 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=400&q=80',
      status: 'Healthy & Active',
      isUserOwned: true
    };
    setPets((prev) => [newPet, ...prev]);
    setActivePetId(newId);

    if (currentUser) {
      const updatedUser = { ...currentUser, displayName: ownerName, isNewUser: false };
      setCurrentUser(updatedUser);
      localStorage.setItem('pawlife_auth_user', JSON.stringify(updatedUser));
      localStorage.setItem(`pawlife_onboarding_${currentUser.uid}`, 'done');
    }
    setShowPetSetupModal(false);

    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'users', firebaseUser.uid, 'pets', String(newId)), {
          id: newId,
          ownerId: firebaseUser.uid,
          name: newPet.name,
          species: newPet.species,
          breed: newPet.breed,
          age: newPet.age,
          weight: newPet.weight,
          avatar: newPet.avatar,
          photoUri: newPet.photoUrl,
          gender: 'Unknown',
          dateOfBirth: newId - 31536000000,
          isActive: true,
          createdAt: newId
        });
      } catch (err) {
        console.warn('Firestore pet sync failed:', err.message);
      }
    }
  };

  const handleSkipPetSetup = () => {
    if (currentUser) {
      const updatedUser = { ...currentUser, isNewUser: false };
      setCurrentUser(updatedUser);
      localStorage.setItem('pawlife_auth_user', JSON.stringify(updatedUser));
      localStorage.setItem(`pawlife_onboarding_${currentUser.uid}`, 'done');
    }
    setShowPetSetupModal(false);
  };

  useEffect(() => {
    localStorage.setItem('pawlife_pets', JSON.stringify(pets));
    localStorage.setItem('pawlife_meals', JSON.stringify(meals));
    localStorage.setItem('pawlife_appts', JSON.stringify(appointments));
    localStorage.setItem('pawlife_weights', JSON.stringify(weights));
    localStorage.setItem('pawlife_collar', JSON.stringify(collarTelemetry));
    localStorage.setItem('pawlife_walk', JSON.stringify(activeWalk));
  }, [pets, meals, appointments, weights, collarTelemetry, activeWalk]);

  useEffect(() => {
    if (!showVideoCall) return undefined;
    const timer = setInterval(() => setCallDuration(c => c + 1), 1000);
    return () => clearInterval(timer);
  }, [showVideoCall]);

  const petMeals = meals.filter(m => m.petId === activePetId);
  const petWeights = weights.filter(w => w.petId === activePetId);
  const petAppts = appointments.filter(a => a.petId === activePetId);

  const handleLogMeal = async (e) => {
    e.preventDefault();
    if (!newMealName) return;
    const now = currentTimestampMs();
    const item = {
      id: `m_${now}`,
      petId: activePetId,
      name: newMealName,
      portion: Number(newMealPortion),
      calories: Number(newMealCalories),
      time: 'Just now',
      fedAt: now
    };
    setMeals([item, ...meals]);
    setNewMealName('');
    setShowMealModal(false);

    if (firebaseUser) {
      try {
        await addDoc(collection(db, 'feeding_logs'), {
          petId: activePetId,
          foodName: newMealName,
          portionGrams: Number(newMealPortion),
          calories: Number(newMealCalories),
          fedAt: now,
          notes: 'Logged from Web Dashboard',
          createdAt: now
        });
        setSyncConnected(true);
      } catch (err) {
        console.warn('Cloud meal upload notice:', err.message);
      }
    }
  };

  const handleLogWeight = async (e) => {
    e.preventDefault();
    const val = parseFloat(newWeight);
    if (!val || val <= 0) return;
    const now = currentTimestampMs();
    const entry = {
      id: `w_${now}`,
      petId: activePetId,
      weight: val,
      date: 'Today',
      notes: newWeightNotes || 'Routine weight check',
      recordedAt: now
    };
    setWeights([...weights, entry]);
    setPets(pets.map(p => p.id === activePetId ? { ...p, weight: val } : p));
    setNewWeight('');
    setNewWeightNotes('');
    setShowWeightModal(false);

    if (firebaseUser) {
      try {
        await addDoc(collection(db, 'weight_records'), {
          petId: activePetId,
          weightKg: val,
          recordedAt: now,
          notes: newWeightNotes || 'Logged from Web Dashboard'
        });
        setSyncConnected(true);
      } catch (err) {
        console.warn('Cloud weight upload notice:', err.message);
      }
    }
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    const now = currentTimestampMs();
    const appt = {
      id: `a_${now}`,
      petId: activePetId,
      clinic: newClinic,
      purpose: newPurpose,
      date: 'In 2 Days, 11:00 AM',
      status: 'Confirmed',
      doctor: 'Dr. Priya Sharma'
    };
    setAppointments([appt, ...appointments]);
    setShowVetModal(false);

    if (firebaseUser) {
      try {
        await addDoc(collection(db, 'vet_appointments'), {
          petId: activePetId,
          clinicName: newClinic,
          purpose: newPurpose,
          appointmentTime: now + 172800000,
          doctor: 'Dr. Priya Sharma',
          status: 'Confirmed'
        });
      } catch (err) {
        console.warn('Cloud appointment notice:', err.message);
      }
    }
  };

  const handleRunAiTriage = async (symptomOverride) => {
    const text = symptomOverride || selectedSymptom;
    if (!text) return;
    setIsAnalyzingAi(true);

    setTimeout(async () => {
      const reportObj = buildAiTriageReport(activePet.name, text);
      if (firebaseUser) {
        try {
          const docRef = await addDoc(collection(db, 'diagnostic_reports'), reportObj);
          reportObj.id = docRef.id;
        } catch {
          // Keep generated local id
        }
      }

      setAiTriageReports(prev => [reportObj, ...prev]);
      setCurrentAiReport(reportObj);
      setIsAnalyzingAi(false);
    }, 1000);
  };

  const handleOpenVetReport = (report) => {
    setCurrentAiReport(report || aiTriageReports[0] || buildAiTriageReport(activePet.name, selectedSymptom));
    setShowVetReportModal(true);
  };

  const handleToggleFamilyTask = async (task) => {
    const newStatus = !task.isCompleted;
    setFamilyTasks(prev => prev.map(t => t.id === task.id ? { ...t, isCompleted: newStatus } : t));
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'family_tasks', task.id), {
          title: task.title,
          time: task.time,
          assignee: task.assignee,
          isCompleted: newStatus,
          updatedAt: currentTimestampMs()
        }, { merge: true });
      } catch (e) {
        console.warn('Family task update notice:', e);
      }
    }
  };

  const handleAddFamilyTask = async (e) => {
    e.preventDefault();
    if (!newChoreTitle.trim()) return;
    const now = currentTimestampMs();
    const newTask = {
      id: `t_${now}`,
      title: newChoreTitle.trim(),
      assignee: newChoreAssignee || 'You',
      time: 'Today',
      isCompleted: false,
      createdAt: now
    };
    if (firebaseUser) {
      try {
        const docRef = await addDoc(collection(db, 'family_tasks'), newTask);
        newTask.id = docRef.id;
      } catch {
        // Keep generated local id
      }
    }
    setFamilyTasks(prev => [...prev, newTask]);
    setNewChoreTitle('');
  };

  const handleAddToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...item, qty: 1 }];
    });
    setShowCartModal(true);
  };

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === 'PAWFIRST' || promoCode.trim().toUpperCase() === 'SAVE20') {
      setDiscountPercent(20);
    } else {
      alert("Invalid code. Try 'PAWFIRST' for 20% discount!");
    }
  };

  const handleCheckout = () => {
    setPantryLevel(prev => ({
      ...prev,
      remainingGrams: prev.totalCapacityGrams,
      daysLeft: 24
    }));
    setOrderSuccess(true);
    setCart([]);
    setTimeout(() => {
      setOrderSuccess(false);
      setShowCartModal(false);
    }, 2000);
  };

  const handleSimulateGeofence = async (breached) => {
    const updated = {
      isBreached: breached,
      distanceFromHome: breached ? 192 : 36,
      safeRadiusMeters: 150,
      latitude: breached ? 13.0855 : 13.0827,
      longitude: breached ? 80.2735 : 80.2707,
      updatedAt: currentTimestampMs()
    };
    setGeofenceStatus(updated);
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'geofence_status', 'current'), updated);
      } catch (err) {
        console.warn('Geofence update notice:', err);
      }
    }
  };

  const handleRunAiFoodScan = (preset) => {
    setIsScanningFood(true);
    setTimeout(() => {
      const result = buildFoodScanResult(preset);
      setAiFoodState(prev => ({
        ...prev,
        ...result
      }));
      setIsScanningFood(false);
    }, 1200);
  };

  const handleLogAiFood = async () => {
    const calories = Math.round((aiFoodState.portionGrams * aiFoodState.kcalPer100g) / 100);
    const now = currentTimestampMs();
    const item = {
      id: `m_${now}`,
      petId: activePetId,
      name: `${aiFoodState.name} (AI Vision)`,
      portion: Number(aiFoodState.portionGrams),
      calories,
      time: 'Just now',
      fedAt: now
    };

    setMeals([item, ...meals]);
    setPantryLevel(prev => ({
      ...prev,
      remainingGrams: Math.max(0, prev.remainingGrams - Number(aiFoodState.portionGrams))
    }));
    setShowAiFoodModal(false);

    if (firebaseUser) {
      try {
        await addDoc(collection(db, 'feeding_logs'), {
          petId: activePetId,
          foodName: aiFoodState.name,
          portionGrams: Number(aiFoodState.portionGrams),
          calories,
          fedAt: now,
          notes: `AI Vision Scan: ${aiFoodState.category} (${aiFoodState.confidencePercent}% confidence)`,
          createdAt: now
        });
        setSyncConnected(true);
      } catch (err) {
        console.warn('AI Food log sync notice:', err.message);
      }
    }
  };

  const handleToggleParkCheckIn = async (parkId) => {
    const isCurrentlyCheckedIn = userCheckedInParkId === parkId;
    const nextStatus = !isCurrentlyCheckedIn;
    setUserCheckedInParkId(nextStatus ? parkId : null);

    if (firebaseUser) {
      const now = currentTimestampMs();
      try {
        await setDoc(doc(db, 'park_checkins', parkId), {
          parkId,
          checkedIn: nextStatus,
          petName: activePet.name,
          breed: activePet.breed,
          ownerName: 'You (Shoban)',
          timestamp: now
        }, { merge: true });

        await setDoc(doc(db, 'park_checkins', 'user_current'), {
          parkId,
          checkedIn: nextStatus,
          petName: activePet.name,
          breed: activePet.breed,
          ownerName: 'You (Shoban)',
          timestamp: now
        }, { merge: true });
        setSyncConnected(true);
      } catch (e) {
        console.warn('Park check-in Firestore sync notice:', e);
      }
    }
  };

  const handleSendPlaydateInvite = (candidate) => {
    setInvitedPlaydates(prev => ({ ...prev, [candidate.id]: true }));
    alert(`🎉 Playdate meetup invitation sent to ${candidate.ownerName} & ${candidate.name}! You'll receive a confirmation notice.`);
  };

  const handleTogglePostLike = (postId) => {
    setCommunityPosts(prev => prev.map(p => (
      p.id === postId
        ? { ...p, isLiked: !p.isLiked, likesCount: p.isLiked ? p.likesCount - 1 : p.likesCount + 1 }
        : p
    )));
  };

  const handleCreateCommunityPost = async (e) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;
    const now = currentTimestampMs();
    const newPost = {
      id: `cp_${now}`,
      authorName: `You & ${activePet.name}`,
      authorRole: `${activePet.breed} Parent • Chennai`,
      content: newPostContent.trim(),
      likesCount: 1,
      isLiked: true,
      timestamp: now,
      badge: 'Community Post',
      location: newPostLocation
    };
    if (firebaseUser) {
      try {
        const docRef = await addDoc(collection(db, 'community_posts'), newPost);
        newPost.id = docRef.id;
        setSyncConnected(true);
      } catch {
        // Keep generated local id
      }
    }
    setCommunityPosts(prev => [newPost, ...prev]);
    setNewPostContent('');
    setShowNewPostModal(false);
  };

  const lazyFallback = (
    <div style={{ minHeight: '40vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
      Loading PawLife view...
    </div>
  );

  if (isPublicPassportView) {
    return (
      <Suspense fallback={lazyFallback}>
        <PublicPassportView
          petPassport={petPassport}
          vaccinations={vaccinations}
          setIsPublicPassportView={setIsPublicPassportView}
        />
      </Suspense>
    );
  }

  if (isDatabaseView) {
    return (
      <Suspense fallback={lazyFallback}>
        <DatabaseExplorerView onBack={() => setIsDatabaseView(false)} />
      </Suspense>
    );
  }

  if (!currentUser) {
    return (
      <Suspense fallback={lazyFallback}>
        <AuthScreen
          onLogin={(user) => {
            setCurrentUser(user);
            if (
              user &&
              !user.uid?.startsWith('demo_') &&
              user.isNewUser &&
              localStorage.getItem(`pawlife_onboarding_${user.uid}`) !== 'done'
            ) {
              setShowPetSetupModal(true);
            }
          }}
        />
      </Suspense>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg-dark)', color: 'var(--color-text-primary)' }}>
      {/* Top Navbar */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 36px',
        background: 'rgba(11, 15, 25, 0.85)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--color-card-border)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            background: 'var(--color-primary)',
            borderRadius: '12px',
            width: '42px',
            height: '42px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Sparkles color="#000" size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 style={{ fontSize: '22px', margin: 0, letterSpacing: '-0.03em' }}>PawLife</h2>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '11px',
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: '8px',
                background: syncConnected ? 'rgba(16, 185, 129, 0.2)' : 'rgba(251, 191, 36, 0.2)',
                color: syncConnected ? 'var(--color-primary)' : 'var(--color-warning)',
                border: `1px solid ${syncConnected ? 'rgba(16, 185, 129, 0.4)' : 'rgba(251, 191, 36, 0.4)'}`
              }}>
                <span style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: syncConnected ? 'var(--color-primary)' : 'var(--color-warning)',
                  animation: 'pulse 1.5s infinite'
                }} />
                {syncConnected ? 'LIVE CLOUD SYNC ACTIVE' : 'CLOUD READY'}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-text-secondary)' }}>Connected with your mobile phone app</p>
          </div>
        </div>

        {/* Pet Switcher Bar */}
        <div style={{ display: 'flex', gap: '8px', background: 'rgba(255, 255, 255, 0.05)', padding: '6px', borderRadius: '16px', border: '1px solid var(--color-card-border)' }}>
          {pets.map(pet => (
            <button
              key={pet.id}
              onClick={() => setActivePetId(pet.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '12px',
                background: activePetId === pet.id ? 'var(--color-primary)' : 'transparent',
                color: activePetId === pet.id ? '#000' : 'var(--color-text-secondary)',
                fontWeight: activePetId === pet.id ? 700 : 500,
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <span>{pet.avatar}</span>
              <span>{pet.name}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowPetSetupModal(true)}
            title="Add New Pet Profile"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '8px 12px',
              borderRadius: '12px',
              background: 'rgba(16, 185, 129, 0.14)',
              color: 'var(--color-primary)',
              fontWeight: 700,
              fontSize: '12px',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              cursor: 'pointer'
            }}
          >
            + Add Pet
          </button>
        </div>

        {/* Quick Actions & Live Tele-Vet */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            onClick={() => setIsDatabaseView(true)}
            title={`Open Live Database UI | ${serverStatus.database} | REST API: ${API_BASE_URL} | WS: ${WS_BASE_URL}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: serverStatus.online ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
              border: `1px solid ${serverStatus.online ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
              padding: '7px 14px',
              borderRadius: '12px',
              fontSize: '12px',
              color: serverStatus.online ? '#34D399' : '#F87171',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: serverStatus.online ? '#10B981' : '#EF4444',
              display: 'inline-block',
              boxShadow: serverStatus.online ? '0 0 10px #10B981' : 'none'
            }} />
            <span>{serverStatus.online ? 'DB UI • Live' : 'DB UI'}</span>
            {serverStatus.wsActive && (
              <span style={{
                fontSize: '10px',
                background: 'rgba(16, 185, 129, 0.25)',
                color: '#6EE7B7',
                padding: '2px 6px',
                borderRadius: '6px',
                fontWeight: 700,
                letterSpacing: '0.5px'
              }}>
                WS IOT
              </span>
            )}
          </button>

          <button
            onClick={openVideoCall}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'linear-gradient(135deg, #0EA5E9, #0284C7)',
              color: '#FFF',
              border: 'none',
              borderRadius: '12px',
              padding: '10px 18px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(14, 165, 233, 0.3)'
            }}
          >
            <Video size={18} />
            <span>Tele-Vet Live</span>
          </button>

          {/* User Profile Badge & Dropdown */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                padding: '6px 14px 6px 8px',
                borderRadius: '16px',
                cursor: 'pointer',
                color: '#FFF',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'rgba(16, 185, 129, 0.2)',
                border: '2px solid var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '18px',
                overflow: 'hidden'
              }}>
                {currentUser?.photoURL ? (
                  <img src={currentUser.photoURL} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  currentUser?.avatar || '🐕'
                )}
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#FFF', lineHeight: 1.2 }}>
                  {currentUser?.displayName || 'Shoban'}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 600 }}>
                  {currentUser?.role || 'Pet Parent'}
                </div>
              </div>
              <ChevronDown size={14} color="#94A3B8" />
            </button>

            {showProfileMenu && (
              <div style={{
                position: 'absolute',
                top: '52px',
                right: 0,
                width: '280px',
                background: 'rgba(15, 23, 42, 0.96)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '18px',
                padding: '16px',
                boxShadow: '0 16px 40px rgba(0, 0, 0, 0.6), 0 0 20px rgba(16, 185, 129, 0.15)',
                zIndex: 100,
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                <div style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      background: 'rgba(16, 185, 129, 0.2)',
                      border: '2px solid var(--color-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '22px',
                      overflow: 'hidden',
                      flexShrink: 0
                    }}>
                      {currentUser?.photoURL ? (
                        <img src={currentUser.photoURL} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        currentUser?.avatar || '🐕'
                      )}
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '14px', color: '#FFF' }}>
                        {currentUser?.displayName}
                      </div>
                      <div style={{ fontSize: '12px', color: '#94A3B8' }}>
                        {currentUser?.email}
                      </div>
                    </div>
                  </div>
                  <div style={{
                    marginTop: '8px',
                    display: 'inline-block',
                    background: 'rgba(16, 185, 129, 0.15)',
                    color: 'var(--color-primary)',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '8px'
                  }}>
                    ✓ {currentUser?.badge || 'Authenticated'}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.5px' }}>
                    Switch Demo Persona
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {DEMO_SWITCH_PERSONAS.filter(p => p.email !== currentUser?.email).map(p => (
                      <button
                        key={p.id}
                        onClick={() => handleSwitchPersona(p)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          background: 'rgba(255, 255, 255, 0.04)',
                          border: 'none',
                          color: '#FFF',
                          cursor: 'pointer',
                          fontSize: '12px',
                          textAlign: 'left'
                        }}
                      >
                        <span style={{ fontSize: '16px' }}>{p.avatar}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600 }}>{p.name}</div>
                          <div style={{ fontSize: '10px', color: '#94A3B8' }}>{p.role}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      setIsDatabaseView(true);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      padding: '10px',
                      borderRadius: '10px',
                      border: '1px solid rgba(16, 185, 129, 0.35)',
                      background: 'rgba(16, 185, 129, 0.12)',
                      color: '#34D399',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: '13px'
                    }}
                  >
                    <Database size={15} />
                    <span>Live Database UI</span>
                  </button>
                  <button
                    onClick={handleLogout}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      padding: '10px',
                      borderRadius: '10px',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      background: 'rgba(239, 68, 68, 0.12)',
                      color: '#F87171',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: '13px',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <LogOut size={15} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div style={{ display: 'flex', minHeight: 'calc(100vh - 75px)' }}>
        <aside style={{
          width: '240px',
          padding: '24px 16px',
          borderRight: '1px solid var(--color-card-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          {NAV_TABS.map(tab => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px 16px',
                  borderRadius: '14px',
                  background: isSelected ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
                  color: isSelected ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  fontWeight: isSelected ? 700 : 500,
                  border: isSelected ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid transparent',
                  cursor: 'pointer',
                  textAlign: 'left',
                  width: '100%',
                  transition: 'all 0.2s ease'
                }}
              >
                <Icon size={20} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Content Area */}
        <main style={{ flex: 1, padding: '36px', overflowY: 'auto' }}>
          {geofenceStatus.isBreached && (
            <div style={{
              margin: '0 0 28px 0',
              padding: '18px 24px',
              background: 'linear-gradient(90deg, #DC2626, #991B1B)',
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 8px 32px rgba(220, 38, 38, 0.45)',
              border: '1px solid rgba(254, 202, 202, 0.4)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <AlertTriangle size={24} color="#FFF" />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '16px', color: '#FFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>🚨 PERIMETER BREACH DETECTED: {activePet.name} EXITED SAFE ZONE!</span>
                    {!sirenMuted && <span style={{ fontSize: '11px', background: '#FEE2E2', color: '#DC2626', padding: '2px 8px', borderRadius: '8px', fontWeight: 700 }}>SIREN ACTIVE</span>}
                  </div>
                  <div style={{ fontSize: '13px', color: '#FEE2E2', marginTop: '3px' }}>
                    Current Distance: <strong>{geofenceStatus.distanceFromHome || 192}m from Home</strong> (Perimeter: {geofenceStatus.safeRadiusMeters || 150}m) • Collar GPS Streaming Live
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button
                  onClick={() => setSirenMuted(!sirenMuted)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    color: '#FFF',
                    border: 'none',
                    padding: '8px 14px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontWeight: 600,
                    fontSize: '13px'
                  }}
                >
                  {sirenMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  <span>{sirenMuted ? 'Muted' : 'Mute'}</span>
                </button>
                <button
                  onClick={() => setActiveTab('lostpet')}
                  style={{
                    background: '#FFF',
                    color: '#DC2626',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontWeight: 800,
                    fontSize: '13px'
                  }}
                >
                  Lost Pet Map & Poster
                </button>
                <button
                  onClick={() => handleSimulateGeofence(false)}
                  style={{
                    background: 'rgba(0, 0, 0, 0.35)',
                    color: '#FFF',
                    border: '1px solid rgba(255,255,255,0.2)',
                    padding: '8px 12px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  Reset Safe Zone
                </button>
              </div>
            </div>
          )}

          <Suspense fallback={lazyFallback}>
          {activeTab === 'overview' && (
            <OverviewTab
              activePet={activePet}
              setActiveTab={setActiveTab}
              petMeals={petMeals}
              petAppts={petAppts}
              collarTelemetry={collarTelemetry}
              activeWalk={activeWalk}
              aiTriageReports={aiTriageReports}
              handleOpenVetReport={handleOpenVetReport}
              pantryLevel={pantryLevel}
              marketplaceItems={marketplaceItems}
              handleAddToCart={handleAddToCart}
              setShowMealModal={setShowMealModal}
            />
          )}

          {activeTab === 'passport' && (
            <PassportTab
              petPassport={petPassport}
              vaccinations={vaccinations}
              setShowQrModal={setShowQrModal}
              setShowAddVaccineModal={setShowAddVaccineModal}
            />
          )}

          {activeTab === 'acoustics' && (
            <AcousticsTab
              isMicListening={isMicListening}
              setIsMicListening={setIsMicListening}
              ambientDecibels={ambientDecibels}
              spectrogramBars={spectrogramBars}
              latestAcousticEpisode={latestAcousticEpisode}
              acousticEvents={acousticEvents}
              activeTherapyTrackId={activeTherapyTrackId}
              playTherapyTone={playTherapyTone}
              stopTherapyTone={stopTherapyTone}
              handleSimulateBark={handleSimulateBark}
            />
          )}

          {activeTab === 'bark_connect' && (
            <BarkConnectTab
              activePet={activePet}
              dogParks={dogParks}
              userCheckedInParkId={userCheckedInParkId}
              handleToggleParkCheckIn={handleToggleParkCheckIn}
              playdateCandidates={playdateCandidates}
              playdateFilter={playdateFilter}
              setPlaydateFilter={setPlaydateFilter}
              invitedPlaydates={invitedPlaydates}
              handleSendPlaydateInvite={handleSendPlaydateInvite}
              communityPosts={communityPosts}
              setShowNewPostModal={setShowNewPostModal}
              communitySubTab={communitySubTab}
              setCommunitySubTab={setCommunitySubTab}
              handleTogglePostLike={handleTogglePostLike}
            />
          )}

          {activeTab === 'ar_coach' && (
            <ArCoachTab
              activePet={activePet}
              agilityXp={agilityXp}
              agilityMasteryLevel={agilityMasteryLevel}
              placedObstacles={placedObstacles}
              activeTrick={activeTrick}
              setActiveTrick={setActiveTrick}
              clickerCount={clickerCount}
              isClickingAnim={isClickingAnim}
              agilitySubTab={agilitySubTab}
              setAgilitySubTab={setAgilitySubTab}
              agilitySessions={agilitySessions}
              trickCurriculum={trickCurriculum}
              handleMarkClicker={handleMarkClicker}
              handleToggleObstacle={handleToggleObstacle}
              handleAddObstacle={handleAddObstacle}
              handleResetCourse={handleResetCourse}
              handleSaveAgilitySession={handleSaveAgilitySession}
            />
          )}

          {activeTab === 'feeding' && (
            <FeedingTab
              activePet={activePet}
              petMeals={petMeals}
              setShowAiFoodModal={setShowAiFoodModal}
              handleRunAiFoodScan={handleRunAiFoodScan}
              setShowMealModal={setShowMealModal}
            />
          )}

          {activeTab === 'weight' && (
            <WeightTab
              activePet={activePet}
              petWeights={petWeights}
              setShowWeightModal={setShowWeightModal}
            />
          )}

          {activeTab === 'vet' && (
            <VetTab
              activePet={activePet}
              petAppts={petAppts}
              setShowVetModal={setShowVetModal}
              openVideoCall={openVideoCall}
            />
          )}

          {activeTab === 'lostpet' && (
            <LostPetTab activePet={activePet} />
          )}

          {activeTab === 'collar' && (
            <CollarTab
              activePet={activePet}
              collarTelemetry={collarTelemetry}
              activeWalk={activeWalk}
              walkHistory={walkHistory}
              simulatingWalk={simulatingWalk}
              setSimulatingWalk={setSimulatingWalk}
            />
          )}

          {activeTab === 'ai_triage' && (
            <AiTriageTab
              activePet={activePet}
              setActiveTab={setActiveTab}
              collarTelemetry={collarTelemetry}
              aiTriageReports={aiTriageReports}
              selectedSymptom={selectedSymptom}
              setSelectedSymptom={setSelectedSymptom}
              isAnalyzingAi={isAnalyzingAi}
              handleRunAiTriage={handleRunAiTriage}
              handleOpenVetReport={handleOpenVetReport}
            />
          )}

          {activeTab === 'family' && (
            <FamilyTab
              familyTasks={familyTasks}
              newChoreTitle={newChoreTitle}
              setNewChoreTitle={setNewChoreTitle}
              newChoreAssignee={newChoreAssignee}
              setNewChoreAssignee={setNewChoreAssignee}
              coParentTeam={coParentTeam}
              handleToggleFamilyTask={handleToggleFamilyTask}
              handleAddFamilyTask={handleAddFamilyTask}
            />
          )}

          {activeTab === 'marketplace' && (
            <MarketplaceTab
              pantryLevel={pantryLevel}
              marketplaceItems={marketplaceItems}
              cart={cart}
              setShowCartModal={setShowCartModal}
              handleAddToCart={handleAddToCart}
            />
          )}

          {activeTab === 'nearby_map' && (
            <NearbyMapTab
              nearbyPlaces={nearbyPlaces}
              nearbyFilter={nearbyFilter}
              setNearbyFilter={setNearbyFilter}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsTab
              activePet={activePet}
              setActiveTab={setActiveTab}
              wellnessTrends={wellnessTrends}
            />
          )}
          </Suspense>
        </main>
      </div>

      <Suspense fallback={null}>
      {showMealModal && (
        <MealModal
          activePet={activePet}
          setShowMealModal={setShowMealModal}
          newMealName={newMealName}
          setNewMealName={setNewMealName}
          newMealPortion={newMealPortion}
          setNewMealPortion={setNewMealPortion}
          newMealCalories={newMealCalories}
          setNewMealCalories={setNewMealCalories}
          handleLogMeal={handleLogMeal}
        />
      )}

      {showWeightModal && (
        <WeightModal
          activePet={activePet}
          setShowWeightModal={setShowWeightModal}
          newWeight={newWeight}
          setNewWeight={setNewWeight}
          newWeightNotes={newWeightNotes}
          setNewWeightNotes={setNewWeightNotes}
          handleLogWeight={handleLogWeight}
        />
      )}

      {showVetModal && (
        <VetModal
          setShowVetModal={setShowVetModal}
          newClinic={newClinic}
          setNewClinic={setNewClinic}
          newPurpose={newPurpose}
          setNewPurpose={setNewPurpose}
          handleBookAppointment={handleBookAppointment}
        />
      )}

      {showVideoCall && (
        <TeleVetCallModal
          activePet={activePet}
          closeVideoCall={closeVideoCall}
          isMuted={isMuted}
          setIsMuted={setIsMuted}
          isVideoOff={isVideoOff}
          setIsVideoOff={setIsVideoOff}
          callDuration={callDuration}
        />
      )}

      {showVetReportModal && currentAiReport && (
        <VetReportModal
          activePet={activePet}
          petMeals={petMeals}
          collarTelemetry={collarTelemetry}
          activeWalk={activeWalk}
          currentAiReport={currentAiReport}
          setShowVetReportModal={setShowVetReportModal}
          pantryLevel={pantryLevel}
        />
      )}

      {showCartModal && (
        <CartModal
          cart={cart}
          setShowCartModal={setShowCartModal}
          promoCode={promoCode}
          setPromoCode={setPromoCode}
          discountPercent={discountPercent}
          orderSuccess={orderSuccess}
          handleApplyPromo={handleApplyPromo}
          handleCheckout={handleCheckout}
        />
      )}

      {showAiFoodModal && (
        <AiFoodModal
          setShowAiFoodModal={setShowAiFoodModal}
          aiFoodState={aiFoodState}
          setAiFoodState={setAiFoodState}
          isScanningFood={isScanningFood}
          handleRunAiFoodScan={handleRunAiFoodScan}
          handleLogAiFood={handleLogAiFood}
        />
      )}

      {showQrModal && (
        <QrModal petPassport={petPassport} setShowQrModal={setShowQrModal} />
      )}

      {showAddVaccineModal && (
        <AddVaccineModal
          setShowAddVaccineModal={setShowAddVaccineModal}
          newVaccineName={newVaccineName}
          setNewVaccineName={setNewVaccineName}
          newVaccineCategory={newVaccineCategory}
          setNewVaccineCategory={setNewVaccineCategory}
          newVaccineLot={newVaccineLot}
          setNewVaccineLot={setNewVaccineLot}
          newVaccineClinic={newVaccineClinic}
          setNewVaccineClinic={setNewVaccineClinic}
          newVaccineExpiry={newVaccineExpiry}
          setNewVaccineExpiry={setNewVaccineExpiry}
          handleAddVaccine={handleAddVaccine}
        />
      )}

      {showNewPostModal && (
        <NewPostModal
          activePet={activePet}
          newPostContent={newPostContent}
          setNewPostContent={setNewPostContent}
          newPostLocation={newPostLocation}
          setNewPostLocation={setNewPostLocation}
          setShowNewPostModal={setShowNewPostModal}
          handleCreateCommunityPost={handleCreateCommunityPost}
        />
      )}

      {showPetSetupModal && (
        <PetSetupModal
          currentUser={currentUser}
          onSavePetProfile={handleSavePetProfile}
          onSkip={handleSkipPetSetup}
        />
      )}
      </Suspense>
    </div>
  );
}
