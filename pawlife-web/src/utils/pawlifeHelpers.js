export const ACOUSTIC_MOODS = {
  ALERT: {
    label: 'Alert & Territorial',
    emoji: '🚨',
    pitch: 340,
    bpm: 116,
    stress: 78,
    db: 84,
    advice: 'Pet detects something outside. Redirect focus calmly with positive reinforcement.'
  },
  ANXIETY: {
    label: 'Separation Anxiety',
    emoji: '🥺',
    pitch: 740,
    bpm: 108,
    stress: 82,
    db: 70,
    advice: 'Pet feels isolated or stressed. Activating anti-anxiety sound therapy.'
  },
  PLAYFUL: {
    label: 'Playful & Joyful',
    emoji: '🎾',
    pitch: 540,
    bpm: 96,
    stress: 28,
    db: 76,
    advice: 'High excitement! Engage in interactive play, fetch, or agility training.'
  },
  PAIN: {
    label: 'Pain / Distress',
    emoji: '🩹',
    pitch: 820,
    bpm: 124,
    stress: 95,
    db: 86,
    advice: 'Potential physical discomfort detected. Check paws/joints and consult tele-vet.'
  }
};

export const FOOD_PRESETS = [
  {
    name: 'Royal Canin Golden Retriever Adult Kibble',
    category: 'Dry Extruded Kibble',
    kcalPer100g: 365,
    proteinPercent: 26,
    fatPercent: 14,
    icon: '🍲'
  },
  {
    name: 'Pedigree Tender Chicken Gravy Wet Food',
    category: 'Canned Gravy Loaf',
    kcalPer100g: 115,
    proteinPercent: 9.5,
    fatPercent: 5.0,
    icon: '🥣'
  },
  {
    name: 'Fresh Lean Beef & Sweet Potato',
    category: 'Raw / Cooked Fresh Meal',
    kcalPer100g: 175,
    proteinPercent: 21,
    fatPercent: 8.5,
    icon: '🥩'
  },
  {
    name: 'Wild Alaskan Salmon & Pumpkin Puree',
    category: 'Nutritional Digestive Topper',
    kcalPer100g: 95,
    proteinPercent: 8,
    fatPercent: 4,
    icon: '🐟'
  }
];

export function buildAcousticEpisode(moodKey, petName) {
  const m = ACOUSTIC_MOODS[moodKey] || ACOUSTIC_MOODS.ALERT;
  const now = Date.now();
  return {
    moodMeta: m,
    bars: Array.from({ length: 24 }, () => 0.6 + Math.random() * 0.4),
    episode: {
      id: `ep-${now}`,
      petName: petName || 'Max',
      moodState: moodKey,
      moodLabel: m.label,
      emoji: m.emoji,
      confidenceScore: +(0.92 + Math.random() * 0.06).toFixed(2),
      peakDecibels: m.db,
      fundamentalPitchHz: m.pitch,
      collarHeartRateBpm: m.bpm,
      stressIndex: m.stress,
      summary: `Classified as ${m.label}. ${m.advice}`,
      timestamp: now
    }
  };
}

export function buildObstacleItem(type) {
  const obstacleMeta = {
    HURDLE: { label: 'Hurdle Leap', icon: '🚧' },
    CONE: { label: 'Slalom Cones', icon: '🔻' },
    TUNNEL: { label: 'Agility Tunnel', icon: '🌀' },
    HOOP: { label: 'Tire Hoop', icon: '⭕' }
  }[type] || { label: 'Obstacle', icon: '🚩' };

  return {
    id: `obs-${Date.now()}`,
    type,
    label: obstacleMeta.label,
    icon: obstacleMeta.icon,
    x: Math.floor(20 + Math.random() * 60),
    y: Math.floor(20 + Math.random() * 60),
    cleared: false
  };
}

export function buildFoodScanResult(preset) {
  const selected = preset || FOOD_PRESETS[Math.floor(Math.random() * FOOD_PRESETS.length)];
  return {
    ...selected,
    confidencePercent: 92 + Math.floor(Math.random() * 7)
  };
}

export function buildAiTriageReport(petName, symptoms) {
  const lower = symptoms.toLowerCase();
  let urgency = 'MODERATE';
  let findings = 'Mild localized inflammation or allergic response observed. Clean the affected area with veterinary antiseptic solution; schedule a routine clinical exam if symptoms persist > 48h.';
  if (lower.includes('bleed') || lower.includes('seizure') || lower.includes('toxic') || lower.includes('vomit') || lower.includes('breath')) {
    urgency = 'EMERGENCY';
    findings = 'Critical respiratory distress or acute toxic ingestion risk detected. Vitals require immediate stabilization. Transport pet immediately to nearest emergency animal hospital.';
  } else if (lower.includes('itch') || lower.includes('rash') || lower.includes('clean') || lower.includes('wax') || lower.includes('mild')) {
    urgency = 'MILD';
    findings = 'Benign superficial irritation or dry skin. Auricular canal and dermis appear intact. Continue regular monitoring and wipe with veterinary antiseptic wipes.';
  }
  const now = Date.now();
  return {
    id: `r_${now}`,
    reportRef: `PL-${now.toString().slice(-6)}`,
    petName,
    symptoms,
    findings,
    urgency,
    timestamp: now
  };
}

export function currentTimestampMs() {
  return Date.now();
}
