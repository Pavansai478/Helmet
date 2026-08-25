export type HelmetViewMode = 
  | 'front' 
  | 'rear' 
  | 'left' 
  | 'right' 
  | 'top' 
  | 'bottom' 
  | 'inside' 
  | 'isometric';

export type DisplayMode = 'standard' | 'transparent' | 'exploded' | 'wiring';

export type HazardLevel = 'safe' | 'caution' | 'danger' | 'emergency';

export type AudioLanguage = 'en' | 'hi' | 'te';

export interface ComponentPlacement {
  id: string; // instance id
  componentId: number; // 1 to 15
  name: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  visible: boolean;
  isRecommendedPosition: boolean;
  mountedZone: string;
  explodedOffset: [number, number, number];
  layer: 'outer_shell' | 'sensors' | 'core_mcu' | 'audio_ui' | 'power_system' | 'suspension';
}

export interface ComponentSpec {
  id: number;
  name: string;
  shortName: string;
  category: 'Microcontroller' | 'Environmental' | 'Physiological' | 'Audio & Display' | 'Wireless & Telemetry' | 'Power Management';
  modelCode: string;
  purpose: string;
  recommendedPosition: string;
  positionJustification: string;
  inputVoltage: string;
  connectionType: string;
  roleInHelmet: string;
  thermalPlantHazard: string;
  dimensionsMm: string;
  pinout: { pin: string; function: string; connectedTo: string }[];
  defaultPosition: [number, number, number];
  defaultRotation: [number, number, number];
  defaultScale: [number, number, number];
  defaultExplodedOffset: [number, number, number];
  defaultLayer: 'outer_shell' | 'sensors' | 'core_mcu' | 'audio_ui' | 'power_system' | 'suspension';
  colorHex: string;
}

export interface WireConnection {
  id: string;
  fromComponentId: number;
  fromPin: string;
  toComponentId: number;
  toPin: string;
  signalType: 'VCC' | 'GND' | 'I2C' | 'UART' | 'GPIO' | 'AUDIO' | 'BATTERY';
  color: string;
  description: string;
}

export interface HelmetSafetyThresholds {
  // DHT22 Environmental
  tempCautionMax: number; // °C (default 38)
  tempDangerMax: number; // °C (default 48)
  humidityCautionMax: number; // % (default 75)
  humidityDangerMax: number; // % (default 85)

  // PMS5003 Laser Dust
  pm25CautionMax: number; // µg/m³ (default 35)
  pm25DangerMax: number; // µg/m³ (default 75)
  pm10CautionMax: number; // µg/m³ (default 150)
  pm10DangerMax: number; // µg/m³ (default 250)

  // MQ Gas Sensor
  gasCoCautionMax: number; // PPM (default 25)
  gasCoDangerMax: number; // PPM (default 50 - OSHA PEL)
  gasMethaneMax: number; // PPM (default 500)
  gasH2sMax: number; // PPM (default 10)

  // MAX30102 Physiological
  heartRateCautionMax: number; // BPM (default 120)
  heartRateDangerMax: number; // BPM (default 140)
  heartRateCautionMin: number; // BPM (default 50)
  spo2CautionMin: number; // % (default 95)
  spo2DangerMin: number; // % (default 90)

  // MPU6050 Motion & Impact
  impactGCautionMax: number; // G (default 2.5)
  impactGDangerMax: number; // G (default 3.5)
  immobilityTimeoutSec: number; // s (default 15)

  // Power & Battery
  batteryCautionMin: number; // % (default 20)
  batteryDangerMin: number; // % (default 10)
  batteryCutoffVolt: number; // V (default 3.3)

  // Wireless & Telemetry
  loraRssiMin: number; // dBm (default -105)

  // Audio & UI
  speakerVolumeLevel: number; // 0-30 (default 26)
  buzzerToneFreqHz: number; // Hz (default 1200)
}

export const DEFAULT_SAFETY_THRESHOLDS: HelmetSafetyThresholds = {
  tempCautionMax: 38,
  tempDangerMax: 48,
  humidityCautionMax: 75,
  humidityDangerMax: 85,
  pm25CautionMax: 35,
  pm25DangerMax: 75,
  pm10CautionMax: 150,
  pm10DangerMax: 250,
  gasCoCautionMax: 25,
  gasCoDangerMax: 50,
  gasMethaneMax: 500,
  gasH2sMax: 10,
  heartRateCautionMax: 120,
  heartRateDangerMax: 140,
  heartRateCautionMin: 50,
  spo2CautionMin: 95,
  spo2DangerMin: 90,
  impactGCautionMax: 2.5,
  impactGDangerMax: 3.5,
  immobilityTimeoutSec: 15,
  batteryCautionMin: 20,
  batteryDangerMin: 10,
  batteryCutoffVolt: 3.3,
  loraRssiMin: -105,
  speakerVolumeLevel: 26,
  buzzerToneFreqHz: 1200
};

export interface SafetyTelemetry {
  timestamp: string;
  temperature: number; // °C
  humidity: number; // %
  pm25: number; // µg/m³
  pm10: number; // µg/m³
  gasCoPpm: number; // PPM
  gasMethanePpm: number; // PPM
  gasH2sPpm: number; // PPM
  heartRate: number; // BPM
  spo2: number; // %
  motionState: 'Normal Motion' | 'Stationary' | 'Ascending Ladder' | 'Impact Warning' | 'FALL DETECTED';
  impactG: number; // G-force
  isFallAlert: boolean;
  batteryVoltage: number; // V
  batteryPercent: number; // %
  batteryCurrentMa: number; // mA
  loraRssi: number; // dBm
  loraSnr: number; // dB
  gsmSignalPercent: number; // %
  transmissionStatus: 'Active Connected' | 'Retrying Packet' | 'Offline Mesh';
  overallHazardLevel: HazardLevel;
  safetyStatusTitle: string;
  safetyStatusMessage: string;
  activeAlerts: string[];
}

export interface HazardScenario {
  id: string;
  name: string;
  location: string;
  description: string;
  telemetry: Partial<SafetyTelemetry>;
}

export interface PresentationStep {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  cameraView?: HelmetViewMode;
  displayMode: DisplayMode;
  highlightedComponentId?: number;
  highlightComponentIds?: number[];
  showLabels: boolean;
  bulletPoints: string[];
}

