export function getPublicVerificationUrl() {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/?passport=1`;
  }
  return 'https://pawlife.app/?passport=1';
}

export function getInitialPets() {
  return [
    {
      id: 1,
      name: 'Max',
      species: 'Dog',
      breed: 'Golden Retriever',
      age: '3 yrs',
      weight: 25.5,
      healthScore: 94,
      avatar: '🐕',
      photoUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=400&q=80',
      status: 'Healthy & Active'
    },
    {
      id: 2,
      name: 'Luna',
      species: 'Cat',
      breed: 'Persian Longhair',
      age: '2 yrs',
      weight: 4.2,
      healthScore: 98,
      avatar: '🐈',
      photoUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=400&q=80',
      status: 'Resting'
    },
    {
      id: 3,
      name: 'Rocky',
      species: 'Dog',
      breed: 'French Bulldog',
      age: '1.5 yrs',
      weight: 12.0,
      healthScore: 89,
      avatar: '🐶',
      photoUrl: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=400&q=80',
      status: 'Playful'
    }
  ];
}

export function getInitialMeals() {
  const now = Date.now();
  return [
    { id: 'm1', petId: 1, name: 'Premium Royal Canin Kibble', portion: 120, calories: 420, time: 'Today, 8:30 AM', fedAt: now - 36000000 },
    { id: 'm2', petId: 1, name: 'Salmon Oil & Veggie Topper', portion: 50, calories: 150, time: 'Yesterday, 7:00 PM', fedAt: now - 86400000 },
    { id: 'm3', petId: 2, name: 'Whiskas Tuna & Gravy', portion: 85, calories: 95, time: 'Today, 9:00 AM', fedAt: now - 30000000 }
  ];
}

export function getInitialAppointments() {
  return [
    { id: 'a1', petId: 1, clinic: 'Anna Nagar Pet Hospital', purpose: 'Annual Rabies Booster', date: 'Tomorrow, 10:30 AM', status: 'Confirmed', doctor: 'Dr. Priya Sharma' },
    { id: 'a2', petId: 2, clinic: 'Happy Paws Clinic - T Nagar', purpose: 'Dental Hygiene Checkup', date: 'Nov 2, 2:00 PM', status: 'Scheduled', doctor: 'Dr. K. Raman' }
  ];
}

export function getInitialWeights() {
  const now = Date.now();
  return [
    { id: 'w1', petId: 1, weight: 24.8, date: 'Aug 15', notes: 'Healthy baseline', recordedAt: now - 5000000000 },
    { id: 'w2', petId: 1, weight: 25.1, date: 'Sep 15', notes: 'Normal weight gain', recordedAt: now - 2500000000 },
    { id: 'w3', petId: 1, weight: 25.5, date: 'Oct 15', notes: 'Active & muscular', recordedAt: now }
  ];
}

export function getInitialCollarTelemetry() {
  return {
    collarId: 'PL-PRO-8841',
    isConnected: true,
    heartRateBpm: 84,
    temperature: 38.6,
    stepCount: 3420,
    batteryLevel: 92,
    latitude: 13.0827,
    longitude: 80.2707,
    updatedAt: Date.now()
  };
}

export function getInitialActiveWalk() {
  return {
    petId: 1,
    isActive: false,
    durationSeconds: 1540,
    distanceMeters: 2450,
    latitude: 13.0827,
    longitude: 80.2707,
    routePoints: [
      '13.0827,80.2707', '13.0835,80.2715', '13.0848,80.2728', '13.0856,80.2740'
    ],
    updatedAt: Date.now()
  };
}

export function getInitialWalkHistory() {
  return [
    { id: 'w1', petId: 1, date: 'Today, 7:15 AM', distanceMeters: 2450, durationSeconds: 1540, calories: 122 },
    { id: 'w2', petId: 1, date: 'Yesterday, 6:00 PM', distanceMeters: 3100, durationSeconds: 1980, calories: 155 },
    { id: 'w3', petId: 1, date: 'Oct 15, 7:00 AM', distanceMeters: 1800, durationSeconds: 1200, calories: 90 }
  ];
}

export function getInitialGeofenceStatus() {
  return {
    isBreached: false,
    distanceFromHome: 38,
    safeRadiusMeters: 150,
    latitude: 13.0827,
    longitude: 80.2707,
    updatedAt: Date.now()
  };
}

export function getInitialAiTriageReports() {
  return [
    {
      id: 'r1',
      petName: 'Max',
      symptoms: 'Mild redness around left ear and frequent scratching',
      findings: 'Otitis externa or mild seasonal contact allergy. Auricular canal shows mild localized erythema without deep purulent discharge. Clean canal with veterinary antiseptic solution; schedule clinic visit if head-shaking persists > 48h.',
      urgency: 'MODERATE',
      timestamp: Date.now() - 28000000
    }
  ];
}

export function getInitialFamilyTasks() {
  return [
    { id: 't1', title: 'Feed Max (Morning Kibble - 120g)', time: '08:30 AM', assignee: 'You', isCompleted: true },
    { id: 't2', title: 'Administer Monthly Flea / Tick Chew', time: '10:00 AM', assignee: 'Sarah (Co-Parent)', isCompleted: false },
    { id: 't3', title: 'Evening 2.5 km Park Walk', time: '06:00 PM', assignee: 'Alex (Walker)', isCompleted: false },
    { id: 't4', title: 'Brush Coat & Dental Plaque Chew', time: '08:30 PM', assignee: 'Unassigned', isCompleted: false }
  ];
}

export const CO_PARENT_TEAM = [
  { name: 'You (Shoban)', role: 'Primary Owner', avatar: '👑', status: 'Active' },
  { name: 'Sarah', role: 'Co-Parent', avatar: '👩', status: 'Online' },
  { name: 'Alex', role: 'Dog Walker', avatar: '🐕', status: 'Active' },
  { name: 'Dr. Priya Sharma', role: 'Attending Vet', avatar: '🩺', status: 'Available' }
];

export const MARKETPLACE_ITEMS = [
  { id: 'p1', name: 'Royal Canin Adult Kibble (3 kg)', price: 1850, category: 'Food', rating: 4.9, icon: '🍲', desc: 'Breed-tailored formula for optimal cardiac and joint health.' },
  { id: 'p2', name: 'Wild Alaskan Salmon Oil (500ml)', price: 890, category: 'Supplements', rating: 4.8, icon: '🐟', desc: 'Omega-3 EPA & DHA for shiny coat and reduced shedding.' },
  { id: 'p3', name: 'PawLife Smart Collar Replacement Band', price: 650, category: 'Wearables', rating: 5.0, icon: '⌚', desc: 'Waterproof antimicrobial silicone strap with safety clasp.' },
  { id: 'p4', name: 'Organic Calming Hemp Bites (60 chews)', price: 780, category: 'Treats', rating: 4.7, icon: '🌿', desc: 'Chamomile & L-theanine formula for anxiety and fireworks.' },
  { id: 'p5', name: 'Enzymatic Dental Care Chews', price: 450, category: 'Dental', rating: 4.8, icon: '🦷', desc: 'Veterinarian-approved plaque and tartar prevention chews.' }
];

export const NEARBY_PLACES = [
  {
    id: 'p1',
    name: 'Anna Nagar 24/7 Veterinary Hospital',
    category: 'Emergency Vet',
    distanceKm: 1.4,
    address: '2nd Avenue, Anna Nagar, Chennai',
    phone: '+91 98401 22334',
    rating: 4.9,
    is24Hours: true,
    openTime: 'Open 24 Hours • Emergency Critical Care',
    queryAddress: 'Anna Nagar Veterinary Hospital Chennai'
  },
  {
    id: 'p2',
    name: 'Semmozhi Poonga Dog Trail & Botanical Park',
    category: 'Dog Park',
    distanceKm: 2.8,
    address: 'Cathedral Road, Teynampet, Chennai',
    phone: '+91 98401 55667',
    rating: 4.8,
    is24Hours: false,
    openTime: '06:00 AM - 08:30 PM • Off-Leash Mornings',
    queryAddress: 'Semmozhi Poonga Chennai'
  },
  {
    id: 'p3',
    name: 'Barking Deer Pet Cafe & Play Arena',
    category: 'Pet Cafe',
    distanceKm: 3.2,
    address: 'Khadar Nawaz Khan Rd, Nungambakkam, Chennai',
    phone: '+91 98401 88990',
    rating: 4.7,
    is24Hours: false,
    openTime: '11:00 AM - 10:00 PM • Canine Treat Menu',
    queryAddress: 'Pet Cafe Nungambakkam Chennai'
  },
  {
    id: 'p4',
    name: 'Madras Veterinary College Emergency Trauma Center',
    category: 'Emergency Vet',
    distanceKm: 4.1,
    address: 'Vepery High Road, Vepery, Chennai',
    phone: '+91 44 2530 4000',
    rating: 4.9,
    is24Hours: true,
    openTime: 'Open 24 Hours • ICU & Surgical Suites',
    queryAddress: 'Madras Veterinary College Vepery Chennai'
  },
  {
    id: 'p5',
    name: 'Besant Nagar Beach Coastal Dog Run',
    category: 'Dog Park',
    distanceKm: 7.5,
    address: "6th Avenue, Elliot's Beach, Besant Nagar, Chennai",
    phone: '+91 98401 99112',
    rating: 4.8,
    is24Hours: false,
    openTime: 'Sunrise to Sunset • Wide Sand Run',
    queryAddress: 'Elliots Beach Besant Nagar Chennai'
  }
];

export const WELLNESS_TRENDS = [
  { day: 'Mon', walkKm: 2.1, calories: 520, restingBpm: 82, weight: 25.4 },
  { day: 'Tue', walkKm: 3.4, calories: 590, restingBpm: 80, weight: 25.4 },
  { day: 'Wed', walkKm: 1.8, calories: 480, restingBpm: 84, weight: 25.5 },
  { day: 'Thu', walkKm: 2.9, calories: 550, restingBpm: 81, weight: 25.5 },
  { day: 'Fri', walkKm: 2.5, calories: 540, restingBpm: 83, weight: 25.5 },
  { day: 'Sat', walkKm: 4.2, calories: 680, restingBpm: 79, weight: 25.4 },
  { day: 'Sun', walkKm: 3.1, calories: 570, restingBpm: 82, weight: 25.5 }
];

export function getInitialPetPassport() {
  return {
    passportId: 'PAW-IN-2026-98514',
    petName: 'Max',
    species: 'Canine',
    breed: 'Golden Retriever',
    gender: 'Male (Intact)',
    birthDate: '14 Oct 2023',
    microchipId: '985141002348123',
    microchipStandard: 'ISO 11784/11785 FDX-B (134.2 kHz)',
    officialRegistry: 'Kennel Club of India (KCI) & PawLife Global',
    guardianName: 'Shoban Herbert',
    guardianContact: '+91 98401 23456',
    guardianCity: 'Chennai, Tamil Nadu, India',
    rabiesCertificateNo: 'RAB-TN-2025-4491',
    immunityStatus: 'FULLY VACCINATED',
    publicVerificationUrl: getPublicVerificationUrl()
  };
}

export function getInitialVaccinations() {
  const now = Date.now();
  return [
    {
      id: 'v1',
      vaccineName: 'Rabies 3-Year Inactivated Booster',
      category: 'Core Canine',
      administeredDate: '15 Oct 2024',
      expiryDate: '14 Oct 2027',
      batchLotNumber: 'RAB-8812-DEF',
      clinicName: 'Anna Nagar Pet Hospital',
      doctorName: 'Dr. Priya Sharma, BVSc',
      status: 'VALID',
      timestamp: now - 31536000000
    },
    {
      id: 'v2',
      vaccineName: 'Canine DHPPi (5-in-1 Distemper & Parvo)',
      category: 'Core Canine',
      administeredDate: '02 Sep 2024',
      expiryDate: '01 Sep 2027',
      batchLotNumber: 'NOV-4401-DH',
      clinicName: 'Anna Nagar Pet Hospital',
      doctorName: 'Dr. Priya Sharma, BVSc',
      status: 'VALID',
      timestamp: now - 35000000000
    },
    {
      id: 'v3',
      vaccineName: 'Bordetella Bronchiseptica (Kennel Cough)',
      category: 'Lifestyle / Boarding',
      administeredDate: '20 Apr 2026',
      expiryDate: '19 Apr 2027',
      batchLotNumber: 'BOR-1092-KC',
      clinicName: 'Madras Veterinary College Trauma Center',
      doctorName: 'Dr. K. Raman, MVSc',
      status: 'VALID',
      timestamp: now - 15000000000
    },
    {
      id: 'v4',
      vaccineName: 'Broad-Spectrum Deworming (Praziquantel)',
      category: 'Preventive Parasite',
      administeredDate: '01 Oct 2026',
      expiryDate: '01 Jan 2027',
      batchLotNumber: 'DWM-3310-Z',
      clinicName: 'Anna Nagar Pet Hospital',
      doctorName: 'Dr. Priya Sharma, BVSc',
      status: 'VALID',
      timestamp: now - 1400000000
    }
  ];
}

export function getInitialDogParks() {
  return [
    {
      id: 'semmozhi_poonga',
      name: 'Semmozhi Poonga Dog Trail & Botanical Arena',
      location: 'Cathedral Road, Teynampet, Chennai',
      distanceKm: 2.8,
      rating: 4.8,
      isOpen: true,
      openHours: '06:00 AM - 08:30 PM',
      totalDogsActive: 3,
      amenities: ['Water Stations', 'Fenced Agility Track', 'Waste Stations', 'Shaded Benches'],
      activeDogs: [
        { id: 'd1', name: 'Cooper', breed: 'Golden Retriever', age: '2 yrs', avatar: '🐕', ownerName: 'Vikram R.' },
        { id: 'd2', name: 'Bella', breed: 'Beagle', age: '1.5 yrs', avatar: '🐶', ownerName: 'Meera K.' },
        { id: 'd3', name: 'Simba', breed: 'Shih Tzu', age: '3 yrs', avatar: '🐩', ownerName: 'Arun S.' }
      ]
    },
    {
      id: 'besant_nagar',
      name: 'Besant Nagar Beach Coastal Dog Run',
      location: "6th Avenue, Elliot's Beach, Besant Nagar, Chennai",
      distanceKm: 7.5,
      rating: 4.9,
      isOpen: true,
      openHours: 'Sunrise to Sunset',
      totalDogsActive: 5,
      amenities: ['Open Sand Agility', 'Salt Water Rinse', 'Pet Cafe Nearby', 'Off-Leash Zone'],
      activeDogs: [
        { id: 'd4', name: 'Bruno', breed: 'German Shepherd', age: '3 yrs', avatar: '🐕', ownerName: 'Karthik N.' },
        { id: 'd5', name: 'Coco', breed: 'Labrador', age: '4 yrs', avatar: '🦮', ownerName: 'Pooja D.' },
        { id: 'd6', name: 'Milo', breed: 'Indie Dog', age: '2 yrs', avatar: '🐕', ownerName: 'Divya T.' }
      ]
    },
    {
      id: 'tower_park',
      name: 'Anna Nagar Tower Park Canine Meadow',
      location: '3rd Main Road, Anna Nagar, Chennai',
      distanceKm: 1.4,
      rating: 4.7,
      isOpen: true,
      openHours: '05:30 AM - 08:00 PM',
      totalDogsActive: 2,
      amenities: ['Grass Lawn', 'Agility Hurdles', 'Drinking Fountains', 'CCTV Secured'],
      activeDogs: [
        { id: 'd7', name: 'Leo', breed: 'French Bulldog', age: '1 yr', avatar: '🐶', ownerName: 'Siddharth J.' },
        { id: 'd8', name: 'Daisy', breed: 'Pomeranian', age: '2.5 yrs', avatar: '🐕', ownerName: 'Ananya M.' }
      ]
    }
  ];
}

export const PLAYDATE_CANDIDATES = [
  {
    id: 'pd1',
    name: 'Cooper',
    breed: 'Golden Retriever',
    age: '2 yrs',
    avatar: '🐕',
    energyLevel: 'High',
    compatibilityScore: 96,
    distanceKm: 1.2,
    bio: 'Super friendly, ball obsessed, loves swimming & chasing tennis balls at Semmozhi Poonga!',
    ownerName: 'Vikram R.',
    status: 'Available for Playdate'
  },
  {
    id: 'pd2',
    name: 'Bella',
    breed: 'Beagle',
    age: '1.5 yrs',
    avatar: '🐶',
    energyLevel: 'Moderate',
    compatibilityScore: 89,
    distanceKm: 2.4,
    bio: 'Gentle sniffer, loves group pack walks and playing tug-of-war. Very friendly.',
    ownerName: 'Meera K.',
    status: 'Available for Playdate'
  },
  {
    id: 'pd3',
    name: 'Bruno',
    breed: 'German Shepherd',
    age: '3 yrs',
    avatar: '🐕',
    energyLevel: 'High',
    compatibilityScore: 84,
    distanceKm: 4.1,
    bio: "Agility trained, loves fetch and active beach runs at Elliot's Beach on weekends.",
    ownerName: 'Karthik N.',
    status: 'Available for Playdate'
  },
  {
    id: 'pd4',
    name: 'Luna',
    breed: 'Cocker Spaniel',
    age: '2 yrs',
    avatar: '🐩',
    energyLevel: 'Calm',
    compatibilityScore: 92,
    distanceKm: 1.8,
    bio: 'Sweet and calm temperament. Enjoys relaxing grassy park sessions and gentle trots.',
    ownerName: 'Sangeetha V.',
    status: 'Available for Playdate'
  }
];

export function getInitialCommunityPosts() {
  const now = Date.now();
  return [
    {
      id: 'cp1',
      authorName: 'Vikram & Cooper',
      authorRole: 'Golden Parent • Teynampet',
      content: 'Sunny morning at Semmozhi Poonga! Cooper made 3 new friends on the agility track today. The grass is freshly mowed and water stations are fully stocked! 🐾✨',
      likesCount: 18,
      isLiked: false,
      timestamp: now - 3600000,
      badge: 'Dog Park Check-in',
      location: 'Semmozhi Poonga Dog Trail'
    },
    {
      id: 'cp2',
      authorName: 'Dr. Priya Sharma',
      authorRole: 'Attending Vet • Anna Nagar',
      content: 'Reminder for Chennai pet parents: With humidity rising, ensure your dogs are hydrated during park playdates. Avoid midday asphalt walks to protect paw pads from burns! 🩺💧',
      likesCount: 34,
      isLiked: true,
      timestamp: now - 14400000,
      badge: 'Vet Tip',
      location: 'Anna Nagar Pet Hospital'
    },
    {
      id: 'cp3',
      authorName: 'Karthik & Bruno',
      authorRole: 'GSD Parent • Besant Nagar',
      content: "Coastal run at Elliot's Beach was incredible this morning! Bruno chased Frisbees in the shallows. Anyone up for an evening pack run tomorrow around 5 PM?",
      likesCount: 22,
      isLiked: false,
      timestamp: now - 28800000,
      badge: 'Pack Run',
      location: 'Besant Nagar Beach'
    }
  ];
}

export function getInitialPlacedObstacles() {
  return [
    { id: 'obs-1', type: 'HURDLE', label: 'Hurdle Leap', x: 25, y: 35, cleared: false, icon: '🚧' },
    { id: 'obs-2', type: 'CONE', label: 'Slalom Weave', x: 50, y: 55, cleared: false, icon: '🔻' },
    { id: 'obs-3', type: 'TUNNEL', label: 'Speed Tunnel', x: 75, y: 38, cleared: false, icon: '🌀' },
    { id: 'obs-4', type: 'HOOP', label: 'Tire Hoop Jump', x: 50, y: 80, cleared: false, icon: '⭕' }
  ];
}

export function getInitialActiveTrick() {
  return {
    id: 'sit',
    name: 'Sit & Hold',
    cueWord: 'SIT',
    difficulty: 'Basic',
    description: 'Hold a treat above nose level, angle backward until hips touch the floor, then immediately mark behavior with clicker.',
    repsCompleted: 4,
    repsTarget: 5,
    xpReward: 30
  };
}

export function getInitialAgilitySessions() {
  const now = Date.now();
  return [
    { id: 's1', petName: 'Max', obstacleCourse: 'Living Room 4-Obstacle Course', durationSec: 320, obstaclesCleared: 4, xpEarned: 80, timestamp: now - 3600000 },
    { id: 's2', petName: 'Max', obstacleCourse: 'Slalom Cones & Hoop Practice', durationSec: 240, obstaclesCleared: 3, xpEarned: 60, timestamp: now - 86400000 },
    { id: 's3', petName: 'Max', obstacleCourse: 'Novice Hurdle Drill', durationSec: 180, obstaclesCleared: 2, xpEarned: 40, timestamp: now - 172800000 }
  ];
}

export function getInitialTrickCurriculum() {
  return [
    { id: 'sit', name: 'Sit & Hold', cue: 'SIT', level: 'Basic', reps: 5, targetReps: 5, xp: 30, mastered: true, tip: 'Reward immediately upon rump touch.' },
    { id: 'stay', name: 'Stay & Release', cue: 'STAY', level: 'Novice', reps: 3, targetReps: 5, xp: 45, mastered: false, tip: 'Take 2 steps back, return and reward.' },
    { id: 'paw', name: 'High Paw Shake', cue: 'PAW', level: 'Basic', reps: 5, targetReps: 5, xp: 30, mastered: true, tip: 'Gently lift wrist while saying cue.' },
    { id: 'spin', name: '360° Spin Circle', cue: 'SPIN', level: 'Intermediate', reps: 2, targetReps: 5, xp: 60, mastered: false, tip: 'Lure in a complete 360 loop.' },
    { id: 'hurdle', name: 'Virtual Hurdle Leap', cue: 'OVER', level: 'Advanced', reps: 1, targetReps: 5, xp: 75, mastered: false, tip: 'Guide pet with target stick over hurdle.' }
  ];
}

export function getInitialAcousticEpisode() {
  return {
    id: 'ep-init',
    petName: 'Max',
    moodState: 'PLAYFUL',
    moodLabel: 'Playful & Joyful',
    emoji: '🎾',
    confidenceScore: 0.94,
    peakDecibels: 78,
    fundamentalPitchHz: 520,
    collarHeartRateBpm: 94,
    stressIndex: 28,
    summary: 'Bouncy high pitch with playful pause. Engage in interactive play or agility training.',
    timestamp: Date.now() - 120000
  };
}

export function getInitialAcousticEvents() {
  const now = Date.now();
  return [
    {
      id: 'ep-1',
      petName: 'Max',
      moodState: 'PLAYFUL',
      moodLabel: 'Playful & Joyful',
      emoji: '🎾',
      confidenceScore: 0.94,
      peakDecibels: 78,
      fundamentalPitchHz: 520,
      collarHeartRateBpm: 94,
      stressIndex: 28,
      summary: 'Bouncy high pitch with playful pause.',
      timestamp: now - 180000
    },
    {
      id: 'ep-2',
      petName: 'Max',
      moodState: 'ALERT',
      moodLabel: 'Alert & Territorial',
      emoji: '🚨',
      confidenceScore: 0.89,
      peakDecibels: 84,
      fundamentalPitchHz: 360,
      collarHeartRateBpm: 112,
      stressIndex: 74,
      summary: 'Territorial alert bark triggered by delivery arrival.',
      timestamp: now - 3600000
    },
    {
      id: 'ep-3',
      petName: 'Max',
      moodState: 'ANXIETY',
      moodLabel: 'Separation Anxiety',
      emoji: '🥺',
      confidenceScore: 0.91,
      peakDecibels: 68,
      fundamentalPitchHz: 710,
      collarHeartRateBpm: 104,
      stressIndex: 65,
      summary: 'Ascending whines during mid-morning alone time.',
      timestamp: now - 14400000
    }
  ];
}

export function getInitialPantryLevel() {
  return {
    foodName: 'Royal Canin Golden Retriever Adult',
    totalCapacityGrams: 5000,
    remainingGrams: 900,
    daysLeft: 3
  };
}

export function getInitialAiFoodState() {
  return {
    name: 'Royal Canin Golden Retriever Adult Kibble',
    category: 'Dry Extruded Kibble',
    kcalPer100g: 365,
    proteinPercent: 26,
    fatPercent: 14,
    portionGrams: 120,
    confidencePercent: 95,
    icon: '🍲'
  };
}
