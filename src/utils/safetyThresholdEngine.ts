import { HelmetSafetyThresholds, SafetyTelemetry, HazardLevel } from '../types/helmet';

export interface ComponentThresholdParam {
  key: keyof HelmetSafetyThresholds;
  label: string;
  unit: string;
  currentTelemetryValue: number;
  thresholdValue: number;
  levelType: 'max_danger' | 'max_caution' | 'min_danger' | 'min_caution' | 'config';
  step: number;
  min: number;
  max: number;
  description: string;
  oshaStandardNote: string;
}

export interface ComponentThresholdInfo {
  componentId: number;
  componentName: string;
  hasThresholds: boolean;
  telemetrySummary: string;
  status: 'safe' | 'caution' | 'danger' | 'offline';
  params: ComponentThresholdParam[];
  simulatedScenarioId?: string;
  presetPresets?: { name: string; values: Partial<HelmetSafetyThresholds> }[];
}

/**
 * Standard Presets for Safety Thresholds
 */
export const SAFETY_PRESETS = [
  {
    id: 'osha_standard',
    name: 'OSHA 1910 Industrial Standard',
    description: 'Compliant with OSHA General Industry standard PELs & ACGIH guidelines.',
    thresholds: {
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
      heartRateCautionMax: 120,
      heartRateDangerMax: 140,
      heartRateCautionMin: 50,
      spo2CautionMin: 95,
      spo2DangerMin: 90,
      impactGCautionMax: 2.5,
      impactGDangerMax: 3.5,
      batteryCautionMin: 20,
      batteryDangerMin: 10
    }
  },
  {
    id: 'strict_mining',
    name: 'Strict Mining & Coal Silo Protocol (MSHA)',
    description: 'Tighter particle and gas thresholds for underground galleries and pulverizer bays.',
    thresholds: {
      tempCautionMax: 32,
      tempDangerMax: 42,
      humidityCautionMax: 70,
      humidityDangerMax: 80,
      pm25CautionMax: 20,
      pm25DangerMax: 45,
      pm10CautionMax: 80,
      pm10DangerMax: 150,
      gasCoCautionMax: 15,
      gasCoDangerMax: 35,
      heartRateCautionMax: 110,
      heartRateDangerMax: 130,
      heartRateCautionMin: 52,
      spo2CautionMin: 96,
      spo2DangerMin: 92,
      impactGCautionMax: 2.0,
      impactGDangerMax: 3.0,
      batteryCautionMin: 25,
      batteryDangerMin: 15
    }
  },
  {
    id: 'high_heat_boiler',
    name: 'High-Heat Boiler Deck Mode',
    description: 'Calibrated for elevated ambient steam temperatures with strict cardiac stress monitoring.',
    thresholds: {
      tempCautionMax: 42,
      tempDangerMax: 52,
      humidityCautionMax: 80,
      humidityDangerMax: 90,
      pm25CautionMax: 40,
      pm25DangerMax: 85,
      pm10CautionMax: 160,
      pm10DangerMax: 280,
      gasCoCautionMax: 25,
      gasCoDangerMax: 50,
      heartRateCautionMax: 125,
      heartRateDangerMax: 145,
      heartRateCautionMin: 50,
      spo2CautionMin: 94,
      spo2DangerMin: 89,
      impactGCautionMax: 2.5,
      impactGDangerMax: 3.5,
      batteryCautionMin: 20,
      batteryDangerMin: 10
    }
  }
];

/**
 * Returns dynamic component threshold configurations for the inspector modal
 */
export function getComponentThresholds(
  componentId: number,
  thresholds: HelmetSafetyThresholds,
  telemetry: SafetyTelemetry
): ComponentThresholdInfo {
  switch (componentId) {
    case 2: { // PMS5003 Laser Dust
      const currentPm25 = telemetry.pm25 ?? 18.2;
      const isDanger = currentPm25 >= thresholds.pm25DangerMax;
      const isCaution = currentPm25 >= thresholds.pm25CautionMax;

      return {
        componentId: 2,
        componentName: 'PMS5003 Laser Dust Sensor',
        hasThresholds: true,
        telemetrySummary: `Live PM2.5: ${currentPm25.toFixed(1)} µg/m³ (PM10: ${(telemetry.pm10 ?? 32.6).toFixed(1)} µg/m³)`,
        status: isDanger ? 'danger' : isCaution ? 'caution' : 'safe',
        simulatedScenarioId: 'dust_hazard',
        params: [
          {
            key: 'pm25CautionMax',
            label: 'PM2.5 Caution Threshold (Respirator Recommended)',
            unit: 'µg/m³',
            currentTelemetryValue: currentPm25,
            thresholdValue: thresholds.pm25CautionMax,
            levelType: 'max_caution',
            step: 5,
            min: 10,
            max: 100,
            description: 'Triggers Yellow HUD indicator advising worker to prepare particulate filtration.',
            oshaStandardNote: 'WHO 24h Guideline is 15 µg/m³, OSHA Action Level ~35 µg/m³.'
          },
          {
            key: 'pm25DangerMax',
            label: 'PM2.5 Hazard Alarm Threshold (Mandatory P100 Mask)',
            unit: 'µg/m³',
            currentTelemetryValue: currentPm25,
            thresholdValue: thresholds.pm25DangerMax,
            levelType: 'max_danger',
            step: 5,
            min: 30,
            max: 250,
            description: 'Triggers continuous audio siren, Telugu/Hindi voice alert, and red LED strobe.',
            oshaStandardNote: 'OSHA PEL Respirable Dust threshold > 75-150 µg/m³.'
          },
          {
            key: 'pm10DangerMax',
            label: 'PM10 Coarse Fly Ash Threshold',
            unit: 'µg/m³',
            currentTelemetryValue: telemetry.pm10 ?? 32.6,
            thresholdValue: thresholds.pm10DangerMax,
            levelType: 'max_danger',
            step: 10,
            min: 50,
            max: 500,
            description: 'Detects heavy airborne ash clouds in coal hopper and conveyor transfer towers.',
            oshaStandardNote: 'OSHA PEL Total Dust 250 µg/m³.'
          }
        ]
      };
    }

    case 3: { // MQ Gas Sensor
      const currentCo = telemetry.gasCoPpm ?? 4.2;
      const isDanger = currentCo >= thresholds.gasCoDangerMax;
      const isCaution = currentCo >= thresholds.gasCoCautionMax;

      return {
        componentId: 3,
        componentName: 'MQ Gas Sensor (CO / Methane / Flue Gas)',
        hasThresholds: true,
        telemetrySummary: `Live CO: ${currentCo.toFixed(1)} PPM | Methane: ${(telemetry.gasMethanePpm ?? 12).toFixed(1)} PPM`,
        status: isDanger ? 'danger' : isCaution ? 'caution' : 'safe',
        simulatedScenarioId: 'gas_leak',
        params: [
          {
            key: 'gasCoCautionMax',
            label: 'CO Caution Pre-Alarm Level',
            unit: 'PPM',
            currentTelemetryValue: currentCo,
            thresholdValue: thresholds.gasCoCautionMax,
            levelType: 'max_caution',
            step: 5,
            min: 10,
            max: 50,
            description: 'Early acoustic chime alerting worker to slow flue gas seepage or ventilation drop.',
            oshaStandardNote: 'NIOSH REL is 35 PPM TWA.'
          },
          {
            key: 'gasCoDangerMax',
            label: 'CO Critical Evacuation Threshold',
            unit: 'PPM',
            currentTelemetryValue: currentCo,
            thresholdValue: thresholds.gasCoDangerMax,
            levelType: 'max_danger',
            step: 5,
            min: 25,
            max: 150,
            description: 'Emergency multi-lingual voice broadcast: "Warning: High Toxic Gas! Evacuate Boiler!".',
            oshaStandardNote: 'OSHA 8-hour Permissible Exposure Limit (PEL) is strictly 50 PPM.'
          },
          {
            key: 'gasMethaneMax',
            label: 'Combustible Gas (Methane / Coal Gas) Limit',
            unit: 'PPM',
            currentTelemetryValue: telemetry.gasMethanePpm ?? 12,
            thresholdValue: thresholds.gasMethaneMax,
            levelType: 'max_danger',
            step: 50,
            min: 100,
            max: 2000,
            description: 'Explosion hazard prevention near coal silos and pulverizer feed shoots.',
            oshaStandardNote: 'LEL standard 1000 PPM (10% LEL trigger).'
          }
        ]
      };
    }

    case 4: { // DHT22 Temp & Humidity
      const currentTemp = telemetry.temperature ?? 34.5;
      const currentHumidity = telemetry.humidity ?? 48.0;
      const isDanger = currentTemp >= thresholds.tempDangerMax || currentHumidity >= thresholds.humidityDangerMax;
      const isCaution = currentTemp >= thresholds.tempCautionMax || currentHumidity >= thresholds.humidityCautionMax;

      return {
        componentId: 4,
        componentName: 'DHT22 Temperature & Humidity Sensor',
        hasThresholds: true,
        telemetrySummary: `Live Temp: ${currentTemp.toFixed(1)}°C | Humidity: ${currentHumidity.toFixed(1)}% RH`,
        status: isDanger ? 'danger' : isCaution ? 'caution' : 'safe',
        simulatedScenarioId: 'heat_stress',
        params: [
          {
            key: 'tempCautionMax',
            label: 'Ambient Temperature Caution (Heat Stress Warning)',
            unit: '°C',
            currentTelemetryValue: currentTemp,
            thresholdValue: thresholds.tempCautionMax,
            levelType: 'max_caution',
            step: 1,
            min: 28,
            max: 48,
            description: 'Alerts worker to initiate mandatory 15-minute hydration and rest breaks.',
            oshaStandardNote: 'OSHA Heat Index Caution starts at 38°C (100°F).'
          },
          {
            key: 'tempDangerMax',
            label: 'Extreme Heat Danger (Immediate Evacuation)',
            unit: '°C',
            currentTelemetryValue: currentTemp,
            thresholdValue: thresholds.tempDangerMax,
            levelType: 'max_danger',
            step: 1,
            min: 40,
            max: 65,
            description: 'Broadcasts urgent voice prompt to prevent hyperthermia and thermal collapse.',
            oshaStandardNote: 'OSHA Danger Level begins at 46°C-50°C in high-pressure steam galleries.'
          },
          {
            key: 'humidityDangerMax',
            label: 'Relative Humidity Steam Ceiling',
            unit: '%',
            currentTelemetryValue: currentHumidity,
            thresholdValue: thresholds.humidityDangerMax,
            levelType: 'max_danger',
            step: 5,
            min: 60,
            max: 98,
            description: 'Detects superheated steam valve or packing seal rupture in turbine galleries.',
            oshaStandardNote: 'Suppresses human evaporative cooling when >80% RH at high temperatures.'
          }
        ]
      };
    }

    case 5: { // MAX30102 Heart Rate & SpO2
      const currentHr = telemetry.heartRate ?? 78;
      const currentSpo2 = telemetry.spo2 ?? 98;
      const isDanger = currentHr >= thresholds.heartRateDangerMax || currentSpo2 <= thresholds.spo2DangerMin;
      const isCaution = currentHr >= thresholds.heartRateCautionMax || currentHr <= thresholds.heartRateCautionMin || currentSpo2 <= thresholds.spo2CautionMin;

      return {
        componentId: 5,
        componentName: 'MAX30102 Heart-Rate & Pulse Oximeter',
        hasThresholds: true,
        telemetrySummary: `Live HR: ${currentHr} BPM | SpO2: ${currentSpo2}%`,
        status: isDanger ? 'danger' : isCaution ? 'caution' : 'safe',
        simulatedScenarioId: 'heat_stress',
        params: [
          {
            key: 'heartRateCautionMax',
            label: 'Elevated Pulse Rate (Physical Strain)',
            unit: 'BPM',
            currentTelemetryValue: currentHr,
            thresholdValue: thresholds.heartRateCautionMax,
            levelType: 'max_caution',
            step: 5,
            min: 90,
            max: 150,
            description: 'Monitors sustained cardiovascular strain while ascending boiler catwalks.',
            oshaStandardNote: 'ACGIH recommendation: Heart rate should not exceed 110-120 BPM continuously.'
          },
          {
            key: 'heartRateDangerMax',
            label: 'Tachycardia / Heat Exhaustion Alarm',
            unit: 'BPM',
            currentTelemetryValue: currentHr,
            thresholdValue: thresholds.heartRateDangerMax,
            levelType: 'max_danger',
            step: 5,
            min: 120,
            max: 180,
            description: 'Critical pulse alert signaling impending heat stroke or cardiac distress.',
            oshaStandardNote: 'Medical emergency threshold for industrial physical labor is >140 BPM.'
          },
          {
            key: 'spo2DangerMin',
            label: 'SpO2 Hypoxia / Asphyxiation Alarm',
            unit: '%',
            currentTelemetryValue: currentSpo2,
            thresholdValue: thresholds.spo2DangerMin,
            levelType: 'min_danger',
            step: 1,
            min: 80,
            max: 95,
            description: 'Detects blood oxygen desaturation caused by confined space gas inhalation.',
            oshaStandardNote: 'Normal SpO2 is 95-100%; clinical hypoxia is <90%.'
          }
        ]
      };
    }

    case 6: { // MPU6050 Accelerometer / Gyroscope
      const currentG = telemetry.impactG ?? 1.02;
      const isDanger = telemetry.isFallAlert || currentG >= thresholds.impactGDangerMax;
      const isCaution = currentG >= thresholds.impactGCautionMax;

      return {
        componentId: 6,
        componentName: 'MPU6050 6-Axis IMU & Motion Tracker',
        hasThresholds: true,
        telemetrySummary: `Live Acceleration: ${currentG.toFixed(2)} G | Motion: ${telemetry.motionState}`,
        status: isDanger ? 'danger' : isCaution ? 'caution' : 'safe',
        simulatedScenarioId: 'fall_emergency',
        params: [
          {
            key: 'impactGCautionMax',
            label: 'Minor Impact / Hard Bump Threshold',
            unit: 'G',
            currentTelemetryValue: currentG,
            thresholdValue: thresholds.impactGCautionMax,
            levelType: 'max_caution',
            step: 0.2,
            min: 1.5,
            max: 4.0,
            description: 'Records structural head impacts against scaffolding pipes or low beams.',
            oshaStandardNote: 'ANSI Z89.1 Hard hat impact attenuation calibration.'
          },
          {
            key: 'impactGDangerMax',
            label: 'Severe Fall / Free-Fall Impact Alarm',
            unit: 'G',
            currentTelemetryValue: currentG,
            thresholdValue: thresholds.impactGDangerMax,
            levelType: 'max_danger',
            step: 0.2,
            min: 2.5,
            max: 8.0,
            description: 'Detects free-fall acceleration followed by high-g strike and triggers SOS transmission.',
            oshaStandardNote: 'Severe concussive head deceleration threshold >3.5G.'
          },
          {
            key: 'immobilityTimeoutSec',
            label: 'Man-Down Post-Impact Immobility Timeout',
            unit: 'Sec',
            currentTelemetryValue: 15,
            thresholdValue: thresholds.immobilityTimeoutSec,
            levelType: 'config',
            step: 5,
            min: 5,
            max: 60,
            description: 'Seconds of zero worker motion required after an impact before dispatching emergency rescue.',
            oshaStandardNote: 'Standard industrial Lone Worker Man-Down timeout is 15-30 seconds.'
          }
        ]
      };
    }

    case 11:
    case 12: { // Battery & Charger
      const currentBatt = telemetry.batteryPercent ?? 88;
      const isDanger = currentBatt <= thresholds.batteryDangerMin;
      const isCaution = currentBatt <= thresholds.batteryCautionMin;

      return {
        componentId,
        componentName: '18650 Power Subsystem & TP4056 Charger',
        hasThresholds: true,
        telemetrySummary: `Battery: ${currentBatt}% | Voltage: ${(telemetry.batteryVoltage ?? 3.98).toFixed(2)}V`,
        status: isDanger ? 'danger' : isCaution ? 'caution' : 'safe',
        params: [
          {
            key: 'batteryCautionMin',
            label: 'Low Battery Pre-Warning Level',
            unit: '%',
            currentTelemetryValue: currentBatt,
            thresholdValue: thresholds.batteryCautionMin,
            levelType: 'min_caution',
            step: 5,
            min: 10,
            max: 40,
            description: 'Prompts worker that 2 hours of telemetry shift operating time remain.',
            oshaStandardNote: 'Ensures safety sensors do not unexpectedly power down during active shifts.'
          },
          {
            key: 'batteryDangerMin',
            label: 'Critical Battery Cutoff Alarm',
            unit: '%',
            currentTelemetryValue: currentBatt,
            thresholdValue: thresholds.batteryDangerMin,
            levelType: 'min_danger',
            step: 2,
            min: 5,
            max: 20,
            description: 'Triggers local voice reminder: "Battery Low. Replace helmet battery pack immediately".',
            oshaStandardNote: 'Lithium-ion DW01A hardware protection cutoff is 3.0V - 3.2V.'
          }
        ]
      };
    }

    case 10: { // LoRa / GSM Module
      return {
        componentId: 10,
        componentName: 'LoRa / GSM Long-Range Telemetry Node',
        hasThresholds: true,
        telemetrySummary: `LoRa RSSI: ${telemetry.loraRssi ?? -72} dBm | SNR: ${telemetry.loraSnr ?? 9.2} dB | Mesh: Active`,
        status: (telemetry.loraRssi ?? -72) < thresholds.loraRssiMin ? 'caution' : 'safe',
        params: [
          {
            key: 'loraRssiMin',
            label: 'Minimum Radio Link RSSI Sensitivity',
            unit: 'dBm',
            currentTelemetryValue: telemetry.loraRssi ?? -72,
            thresholdValue: thresholds.loraRssiMin,
            levelType: 'min_caution',
            step: 5,
            min: -120,
            max: -70,
            description: 'Switches automatically to cellular GSM SMS fallback if LoRa link drops below threshold.',
            oshaStandardNote: 'SX1278 receiver sensitivity limit is -136 dBm at SF12.'
          }
        ]
      };
    }

    case 1: { // ESP32 MCU
      return {
        componentId: 1,
        componentName: 'ESP32 Central Multi-Sensor Fusion Core',
        hasThresholds: true,
        telemetrySummary: 'Global Edge-AI Threshold Controller • Polling Cycle: 500ms',
        status: telemetry.overallHazardLevel === 'emergency' ? 'danger' : telemetry.overallHazardLevel === 'danger' ? 'danger' : telemetry.overallHazardLevel === 'caution' ? 'caution' : 'safe',
        params: [
          {
            key: 'speakerVolumeLevel',
            label: 'Acoustic Speaker Output Volume',
            unit: '/30',
            currentTelemetryValue: thresholds.speakerVolumeLevel,
            thresholdValue: thresholds.speakerVolumeLevel,
            levelType: 'config',
            step: 1,
            min: 10,
            max: 30,
            description: 'Master gain for the DFPlayer Mini onboard 8Ω 1W voice speaker.',
            oshaStandardNote: 'Calibrated to pierce 85-95 dBA ambient turbine room noise.'
          },
          {
            key: 'buzzerToneFreqHz',
            label: 'Emergency Siren Pitch Frequency',
            unit: 'Hz',
            currentTelemetryValue: thresholds.buzzerToneFreqHz,
            thresholdValue: thresholds.buzzerToneFreqHz,
            levelType: 'config',
            step: 100,
            min: 600,
            max: 3000,
            description: 'Frequency of the piercing dual-tone piezoelectric alarm chime.',
            oshaStandardNote: '1200-2400 Hz is optimized for high auditory human attention.'
          }
        ]
      };
    }

    default:
      return {
        componentId,
        componentName: 'Hardware Subsystem',
        hasThresholds: false,
        telemetrySummary: 'Nominal Hardware Rail',
        status: 'safe',
        params: []
      };
  }
}

/**
 * Re-evaluates live telemetry against the active user-configured thresholds
 */
export function evaluateTelemetryAgainstThresholds(
  telemetry: SafetyTelemetry,
  thresholds: HelmetSafetyThresholds
): {
  overallHazardLevel: HazardLevel;
  activeAlerts: string[];
  safetyStatusTitle: string;
  safetyStatusMessage: string;
  voiceScenario: string;
} {
  const alerts: string[] = [];
  let highestLevel: HazardLevel = 'safe';
  let voiceScenario = 'normal';

  // Fall / Impact Check (Critical Emergency)
  if (telemetry.isFallAlert || (telemetry.impactG ?? 1.0) >= thresholds.impactGDangerMax) {
    alerts.push(`MAN-DOWN / HIGH IMPACT (${(telemetry.impactG ?? 1.0).toFixed(2)}G >= ${thresholds.impactGDangerMax}G)`);
    highestLevel = 'emergency';
    voiceScenario = 'fall_emergency';
  } else if ((telemetry.impactG ?? 1.0) >= thresholds.impactGCautionMax) {
    alerts.push(`Impact Warning (${(telemetry.impactG ?? 1.0).toFixed(2)}G)`);
    if (highestLevel === 'safe') highestLevel = 'caution';
  }

  // Gas / CO Check
  const co = telemetry.gasCoPpm ?? 4.2;
  if (co >= thresholds.gasCoDangerMax) {
    alerts.push(`TOXIC CO LEVEL (${co.toFixed(1)} PPM >= ${thresholds.gasCoDangerMax} PPM OSHA LIMIT)`);
    if (highestLevel !== 'emergency') highestLevel = 'danger';
    if (voiceScenario === 'normal') voiceScenario = 'gas_leak';
  } else if (co >= thresholds.gasCoCautionMax) {
    alerts.push(`Elevated CO Gas (${co.toFixed(1)} PPM >= ${thresholds.gasCoCautionMax} PPM)`);
    if (highestLevel === 'safe') highestLevel = 'caution';
  }

  // PM2.5 Dust Check
  const pm25 = telemetry.pm25 ?? 18.2;
  if (pm25 >= thresholds.pm25DangerMax) {
    alerts.push(`CRITICAL COAL DUST PM2.5 (${pm25.toFixed(1)} µg/m³ >= ${thresholds.pm25DangerMax} µg/m³)`);
    if (highestLevel !== 'emergency') highestLevel = 'danger';
    if (voiceScenario === 'normal') voiceScenario = 'dust_hazard';
  } else if (pm25 >= thresholds.pm25CautionMax) {
    alerts.push(`Elevated Dust PM2.5 (${pm25.toFixed(1)} µg/m³ >= ${thresholds.pm25CautionMax} µg/m³)`);
    if (highestLevel === 'safe') highestLevel = 'caution';
  }

  // Temperature Check
  const temp = telemetry.temperature ?? 34.5;
  if (temp >= thresholds.tempDangerMax) {
    alerts.push(`EXTREME THERMAL HEAT (${temp.toFixed(1)}°C >= ${thresholds.tempDangerMax}°C)`);
    if (highestLevel !== 'emergency') highestLevel = 'danger';
    if (voiceScenario === 'normal') voiceScenario = 'heat_stress';
  } else if (temp >= thresholds.tempCautionMax) {
    alerts.push(`Elevated Heat (${temp.toFixed(1)}°C >= ${thresholds.tempCautionMax}°C)`);
    if (highestLevel === 'safe') highestLevel = 'caution';
  }

  // Heart Rate Check
  const hr = telemetry.heartRate ?? 78;
  if (hr >= thresholds.heartRateDangerMax) {
    alerts.push(`TACHYCARDIA / STRESS (${hr} BPM >= ${thresholds.heartRateDangerMax} BPM)`);
    if (highestLevel !== 'emergency') highestLevel = 'danger';
    if (voiceScenario === 'normal') voiceScenario = 'heat_stress';
  } else if (hr >= thresholds.heartRateCautionMax || hr <= thresholds.heartRateCautionMin) {
    alerts.push(`Abnormal Pulse (${hr} BPM)`);
    if (highestLevel === 'safe') highestLevel = 'caution';
  }

  // SpO2 Check
  const spo2 = telemetry.spo2 ?? 98;
  if (spo2 <= thresholds.spo2DangerMin) {
    alerts.push(`HYPOXIA DESATURATION (${spo2}% <= ${thresholds.spo2DangerMin}%)`);
    if (highestLevel !== 'emergency') highestLevel = 'danger';
  }

  // Battery Check
  const batt = telemetry.batteryPercent ?? 88;
  if (batt <= thresholds.batteryDangerMin) {
    alerts.push(`BATTERY CRITICAL (${batt}% <= ${thresholds.batteryDangerMin}%)`);
    if (highestLevel === 'safe') highestLevel = 'caution';
  }

  let safetyStatusTitle = 'All Safety Parameters Nominal';
  let safetyStatusMessage = 'Edge AI hard hat actively monitoring environmental & physiological safety thresholds.';

  if (highestLevel === 'emergency') {
    safetyStatusTitle = 'CRITICAL EMERGENCY: WORKER MAN-DOWN';
    safetyStatusMessage = 'Catastrophic fall/impact detected. Immediate audible beacon & LoRa emergency dispatch active.';
  } else if (highestLevel === 'danger') {
    safetyStatusTitle = 'DANGER: SAFETY THRESHOLD BREACH';
    safetyStatusMessage = `${alerts[0] || 'Hazard threshold exceeded'}. Immediate worker evacuation and PPE intervention mandatory.`;
  } else if (highestLevel === 'caution') {
    safetyStatusTitle = 'CAUTION: ELEVATED RISK DETECTED';
    safetyStatusMessage = `${alerts[0] || 'Caution limits exceeded'}. Worker advised to monitor local conditions.`;
  }

  return {
    overallHazardLevel: highestLevel,
    activeAlerts: alerts,
    safetyStatusTitle,
    safetyStatusMessage,
    voiceScenario
  };
}
