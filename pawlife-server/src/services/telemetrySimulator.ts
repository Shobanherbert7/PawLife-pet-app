import { WebSocketServer, WebSocket } from 'ws';
import { prisma } from '../lib/prisma';

export interface CollarTelemetryFrame {
  type: 'COLLAR_TELEMETRY';
  petId: number;
  bpm: number;
  bodyTemp: number;
  steps: number;
  battery: number;
  latitude: number;
  longitude: number;
  isSafe: boolean;
  timestamp: string;
}

export function startTelemetrySimulator(wss: WebSocketServer): () => void {
  if (process.env.ENABLE_TELEMETRY_SIMULATOR === 'false') {
    console.log('[TelemetrySimulator] Disabled via ENABLE_TELEMETRY_SIMULATOR=false.');
    return () => {};
  }

  let stepCounter = 2840;
  let batteryLevel = 94;
  let tickCount = 0;

  console.log('[TelemetrySimulator] Collar IoT beacon service initialized.');

  const timer = setInterval(async () => {
    if (wss.clients.size === 0) return;
    tickCount += 1;

    const baseBpm = 82;
    const pulseVariation =
      Math.floor(Math.sin(Date.now() / 5000) * 12) + (Math.random() > 0.7 ? 6 : -4);
    const bpm = Math.max(68, Math.min(115, baseBpm + pulseVariation));

    const bodyTemp = parseFloat((38.5 + (Math.random() * 0.4 - 0.2)).toFixed(1));
    stepCounter += Math.floor(Math.random() * 4) + 1;
    if (tickCount % 60 === 0 && batteryLevel > 15) {
      batteryLevel -= 1;
    }

    const latOffset = (Math.random() - 0.5) * 0.0004;
    const lngOffset = (Math.random() - 0.5) * 0.0004;
    const latitude = parseFloat((13.0827 + latOffset).toFixed(6));
    const longitude = parseFloat((80.2707 + lngOffset).toFixed(6));

    const frame: CollarTelemetryFrame = {
      type: 'COLLAR_TELEMETRY',
      petId: 1,
      bpm,
      bodyTemp,
      steps: stepCounter,
      battery: batteryLevel,
      latitude,
      longitude,
      isSafe: true,
      timestamp: new Date().toISOString(),
    };

    const payload = JSON.stringify(frame);
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });

    // Persist a telemetry snapshot roughly every 12 seconds if Pet #1 exists
    if (tickCount % 4 === 0) {
      try {
        const primaryPet = await prisma.pet.findFirst({
          where: { isActive: true },
          select: { id: true },
          orderBy: { id: 'asc' },
        });
        if (primaryPet) {
          await prisma.telemetryLog.create({
            data: {
              petId: primaryPet.id,
              bpm,
              bodyTemp,
              steps: stepCounter,
              battery: batteryLevel,
              latitude,
              longitude,
              isSafe: true,
            },
          });
        }
      } catch (err) {
        console.warn('[TelemetrySimulator] Snapshot skipped:', err instanceof Error ? err.message : err);
      }
    }
  }, 3000);

  return () => clearInterval(timer);
}
