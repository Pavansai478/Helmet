import { SafetyTelemetry, HelmetSafetyThresholds } from '../types/helmet';

export interface ComponentLiveTelemetry {
  componentId: number;
  name: string;
  category: string;
  primaryMetric: {
    label: string;
    value: string;
    numericValue?: number;
    unit: string;
  };
  secondaryMetrics: Array<{
    label: string;
    value: string;
    isWarning?: boolean;
  }>;
  status: 'safe' | 'caution' | 'danger';
  statusText: string;
  safetyRole: string;
  thresholdComparison?: {
    current: number;
    cautionLimit: number;
    dangerLimit: number;
    unit: string;
    percentage: number;
    isBreached: boolean;
  };
  diagnosticInfo: {
    protocol: string;
    samplingRate: string;
    busAddress: string;
    operatingState: string;
  };
}

/**
 * Calculates real-time telemetry metrics and safety condition for each of the 15 hardware components
 */
export function getComponentLiveTelemetry(
  componentId: number,
  telemetry: SafetyTelemetry,
  thresholds: HelmetSafetyThresholds
): ComponentLiveTelemetry {
  const temp = telemetry.temperature ?? 28.4;
  const hum = telemetry.humidity ?? 58.2;
  const pm25 = telemetry.pm25 ?? 18.2;
  const pm10 = telemetry.pm10 ?? 32.6;
  const gasCo = telemetry.gasCoPpm ?? 4.2;
  const gasComb = telemetry.gasMethanePpm ?? 84.0;
  const hr = telemetry.heartRate ?? 76;
  const spo2 = telemetry.spo2 ?? 98.4;
  const impact = telemetry.impactG ?? 1.02;
  const isFall = telemetry.isFallAlert ?? false;
  const batPct = telemetry.batteryPercent ?? 88;
  const batVolt = telemetry.batteryVoltage ?? 4.12;

  switch (componentId) {
    case 1: { // ESP32-WROOM-32U Microcontroller
      const isHighTemp = temp > thresholds.tempCautionMax;
      const isLowBat = batPct < thresholds.batteryCautionMin;
      const status = isLowBat || isHighTemp ? 'caution' : 'safe';

      return {
        componentId: 1,
        name: 'ESP32-WROOM-32U Microcontroller',
        category: 'Microcontroller',
        primaryMetric: {
          label: 'CPU Core Clock',
          value: '240 MHz',
          unit: 'Dual Xtensa LX6'
        },
        secondaryMetrics: [
          { label: 'Die Temp', value: `${(temp + 8.2).toFixed(1)}°C` },
          { label: 'Free Heap', value: '184 KB' },
          { label: 'RTOS Task Loop', value: '100 Hz Nominal' },
          { label: 'Watchdog', value: 'ARMED OK' }
        ],
        status,
        statusText: status === 'caution' ? 'LOAD CAUTION' : 'SYSTEM HEALTHY',
        safetyRole: 'Central Edge Processing & Real-Time RTOS Sensor Fusion Engine',
        diagnosticInfo: {
          protocol: 'I2C + UART + SPI Bus Master',
          samplingRate: '100 Hz RTOS Task Tick',
          busAddress: 'Core Host 0x00',
          operatingState: 'FreeRTOS Multi-threaded Sensor Pipeline Active'
        }
      };
    }

    case 2: { // PMS5003 Laser Dust & Particulate Matter
      const isDanger = pm25 >= thresholds.pm25DangerMax;
      const isCaution = pm25 >= thresholds.pm25CautionMax;
      const status = isDanger ? 'danger' : isCaution ? 'caution' : 'safe';
      const pct = Math.min(100, Math.max(0, (pm25 / thresholds.pm25DangerMax) * 100));

      return {
        componentId: 2,
        name: 'PMS5003 Laser Dust Sensor',
        category: 'Environmental',
        primaryMetric: {
          label: 'PM2.5 Coal Dust',
          value: `${pm25.toFixed(1)}`,
          numericValue: pm25,
          unit: 'µg/m³'
        },
        secondaryMetrics: [
          { label: 'PM10 Density', value: `${pm10.toFixed(1)} µg/m³`, isWarning: pm10 > thresholds.pm10CautionMax },
          { label: 'PM1.0 Fine', value: `${(pm25 * 0.52).toFixed(1)} µg/m³` },
          { label: 'Laser Chamber', value: 'Laser Diode 650nm Active' },
          { label: 'Threshold Limit', value: `< ${thresholds.pm25CautionMax} µg/m³` }
        ],
        status,
        statusText: isDanger ? 'DUST HAZARD (MASKS REQUIRED)' : isCaution ? 'CAUTION: ELEVATED PARTICLES' : 'AIR QUALITY SAFE',
        safetyRole: 'Continuous Coal Dust, Fly Ash & Respirable Particulate Detection',
        thresholdComparison: {
          current: pm25,
          cautionLimit: thresholds.pm25CautionMax,
          dangerLimit: thresholds.pm25DangerMax,
          unit: 'µg/m³',
          percentage: pct,
          isBreached: isCaution || isDanger
        },
        diagnosticInfo: {
          protocol: 'UART (9600 Baud 8N1)',
          samplingRate: '1.0 Hz Active Laser Scattering',
          busAddress: 'ESP32 Serial1 (RX: GPIO16)',
          operatingState: 'Constant Flow Laser Chamber Stable'
        }
      };
    }

    case 3: { // MQ-2 Flammable Gas & Smoke Sensor
      const isCaution = gasComb > 300;
      const isDanger = gasComb > 600;
      const status = isDanger ? 'danger' : isCaution ? 'caution' : 'safe';

      return {
        componentId: 3,
        name: 'MQ-2 Flammable Gas & Smoke Sensor',
        category: 'Environmental',
        primaryMetric: {
          label: 'Combustible Hydrocarbons',
          value: `${gasComb.toFixed(0)}`,
          numericValue: gasComb,
          unit: 'PPM'
        },
        secondaryMetrics: [
          { label: 'LEL %', value: `${(gasComb / 100).toFixed(2)}% LEL` },
          { label: 'Heater Temp', value: '350°C Regulated' },
          { label: 'Smoke Index', value: gasComb > 200 ? 'ELEVATED' : 'CLEAR' }
        ],
        status,
        statusText: isDanger ? 'EXPLOSION / SMOKE RISK' : isCaution ? 'CAUTION: TRACE GAS' : 'GAS LEVEL NORMAL',
        safetyRole: 'Flammable Hydrocarbons, LPG, Methane & Smoke Pre-Ignition Alert',
        thresholdComparison: {
          current: gasComb,
          cautionLimit: 300,
          dangerLimit: 600,
          unit: 'PPM',
          percentage: Math.min(100, (gasComb / 600) * 100),
          isBreached: isCaution || isDanger
        },
        diagnosticInfo: {
          protocol: 'Analog ADC (12-bit Resolution)',
          samplingRate: '10 Hz Averaged ADC Sampling',
          busAddress: 'ADC1_CH0 (GPIO36)',
          operatingState: 'SnO2 Heating Element Active'
        }
      };
    }

    case 4: { // MQ-7 Carbon Monoxide Sensor
      const isDanger = gasCo >= thresholds.gasCoDangerMax;
      const isCaution = gasCo >= thresholds.gasCoCautionMax;
      const status = isDanger ? 'danger' : isCaution ? 'caution' : 'safe';
      const pct = Math.min(100, Math.max(0, (gasCo / thresholds.gasCoDangerMax) * 100));

      return {
        componentId: 4,
        name: 'MQ-7 Toxic Carbon Monoxide Sensor',
        category: 'Environmental',
        primaryMetric: {
          label: 'Toxic Carbon Monoxide',
          value: `${gasCo.toFixed(1)}`,
          numericValue: gasCo,
          unit: 'PPM'
        },
        secondaryMetrics: [
          { label: 'OSHA PEL (8h)', value: '50 PPM Limit' },
          { label: 'Thermal Cycle', value: 'High/Low Cycle 60s' },
          { label: 'Flue Gas Risk', value: isDanger ? 'CRITICAL EVACUATION' : isCaution ? 'WARNING' : 'ZERO DETECTED' }
        ],
        status,
        statusText: isDanger ? 'TOXIC CO LEAK (EVACUATE)' : isCaution ? 'CO GAS WARNING' : 'ATMOSPHERE BREATHABLE',
        safetyRole: 'Toxic Colorless & Odorless Carbon Monoxide Detection in Boiler Ducts',
        thresholdComparison: {
          current: gasCo,
          cautionLimit: thresholds.gasCoCautionMax,
          dangerLimit: thresholds.gasCoDangerMax,
          unit: 'PPM',
          percentage: pct,
          isBreached: isCaution || isDanger
        },
        diagnosticInfo: {
          protocol: 'Analog ADC + High/Low PWM Cycle',
          samplingRate: 'Continuous Dual-Voltage Cycling',
          busAddress: 'ADC1_CH3 (GPIO39)',
          operatingState: 'High-Temperature Cleaning / Low-Temp Sensing'
        }
      };
    }

    case 5: { // DHT22 / AM2302 Precision Temp & Humidity
      const isDanger = temp >= thresholds.tempDangerMax || hum >= thresholds.humidityDangerMax;
      const isCaution = temp >= thresholds.tempCautionMax || hum >= thresholds.humidityCautionMax;
      const status = isDanger ? 'danger' : isCaution ? 'caution' : 'safe';
      const heatIndex = temp + (0.5555 * ((6.11 * Math.exp(5417.7530 * (1/273.16 - 1/(273.15 + temp)))) * (hum/100) - 10));

      return {
        componentId: 5,
        name: 'DHT22 Temp & Humidity Sensor',
        category: 'Environmental',
        primaryMetric: {
          label: 'Ambient Temperature',
          value: `${temp.toFixed(1)}°C`,
          numericValue: temp,
          unit: '°C'
        },
        secondaryMetrics: [
          { label: 'Relative Humidity', value: `${hum.toFixed(1)}% RH`, isWarning: hum > thresholds.humidityCautionMax },
          { label: 'Apparent Heat Index', value: `${heatIndex.toFixed(1)}°C`, isWarning: heatIndex > 40 },
          { label: 'Dew Point', value: `${(temp - ((100 - hum) / 5)).toFixed(1)}°C` }
        ],
        status,
        statusText: isDanger ? 'EXTREME THERMAL STRESS' : isCaution ? 'HIGH HEAT CAUTION' : 'THERMAL COMFORT NORMAL',
        safetyRole: 'Turbine Hall & Boiler Room Ambient Heat Stress & Humidity Monitoring',
        thresholdComparison: {
          current: temp,
          cautionLimit: thresholds.tempCautionMax,
          dangerLimit: thresholds.tempDangerMax,
          unit: '°C',
          percentage: Math.min(100, (temp / thresholds.tempDangerMax) * 100),
          isBreached: isCaution || isDanger
        },
        diagnosticInfo: {
          protocol: 'Single-Bus Digital Proprietary',
          samplingRate: '0.5 Hz (Every 2 Seconds)',
          busAddress: 'Digital Pin GPIO4',
          operatingState: 'Capacitive Humidity & NTC Thermistor Calibrated'
        }
      };
    }

    case 6: { // MAX30102 Pulse Oximeter & Heart Rate
      const isHighHR = hr > thresholds.heartRateDangerMax;
      const isLowHR = hr < thresholds.heartRateCautionMin;
      const isLowSpo2 = spo2 < thresholds.spo2DangerMin;
      const isWarnSpo2 = spo2 < thresholds.spo2CautionMin;
      const isDanger = isHighHR || isLowHR || isLowSpo2;
      const isCaution = hr > thresholds.heartRateCautionMax || isWarnSpo2;
      const status = isDanger ? 'danger' : isCaution ? 'caution' : 'safe';

      return {
        componentId: 6,
        name: 'MAX30102 Pulse Oximeter & Heart Rate Sensor',
        category: 'Physiological',
        primaryMetric: {
          label: 'Worker Heart Rate',
          value: `${hr}`,
          numericValue: hr,
          unit: 'BPM'
        },
        secondaryMetrics: [
          { label: 'Blood Oxygen (SpO2)', value: `${spo2.toFixed(1)}%`, isWarning: isWarnSpo2 || isLowSpo2 },
          { label: 'Perfusion Index', value: '1.82% Good' },
          { label: 'Forehead Skin Contact', value: 'OPTICAL LOCK OK' },
          { label: 'Hydration Fatigue', value: isCaution || isDanger ? 'REST REQUIRED' : 'NOMINAL' }
        ],
        status,
        statusText: isDanger ? 'CARDIAC / HYPOXIA EMERGENCY' : isCaution ? 'ELEVATED PULSE (HYDRATE)' : 'VITALS NORMAL',
        safetyRole: 'Continuous Temporal Arterial PPG Heart Rate & Blood Oxygen Saturation Monitoring',
        thresholdComparison: {
          current: hr,
          cautionLimit: thresholds.heartRateCautionMax,
          dangerLimit: thresholds.heartRateDangerMax,
          unit: 'BPM',
          percentage: Math.min(100, (hr / thresholds.heartRateDangerMax) * 100),
          isBreached: isCaution || isDanger
        },
        diagnosticInfo: {
          protocol: 'I2C (Fast Mode 400kHz)',
          samplingRate: '50 Hz Photoplethysmogram (PPG)',
          busAddress: '0x57',
          operatingState: 'Dual Red (660nm) & Infrared (880nm) LEDs Active'
        }
      };
    }

    case 7: { // ADXL345 3-Axis Digital Accelerometer
      const isDanger = isFall || impact >= thresholds.impactGDangerMax;
      const isCaution = impact >= thresholds.impactGCautionMax;
      const status = isDanger ? 'danger' : isCaution ? 'caution' : 'safe';

      return {
        componentId: 7,
        name: 'ADXL345 3-Axis Accelerometer',
        category: 'Environmental',
        primaryMetric: {
          label: 'Impact G-Force',
          value: `${impact.toFixed(2)}`,
          numericValue: impact,
          unit: 'G'
        },
        secondaryMetrics: [
          { label: 'Fall Status', value: isFall ? 'MAN DOWN DETECTED' : 'STABLE NO FALL', isWarning: isFall },
          { label: 'Head Angle Pitch/Roll', value: 'Pitch 4° | Roll 2°' },
          { label: 'Motion Vector', value: '[0.02, 0.98, 0.18] G' },
          { label: 'Threshold Limit', value: `< ${thresholds.impactGDangerMax}G Alarm` }
        ],
        status,
        statusText: isDanger ? 'FALL / IMPACT EMERGENCY' : isCaution ? 'HIGH IMPACT DETECTED' : 'WORKER UPRIGHT & STABLE',
        safetyRole: 'Worker Fall Detection, High-G Mechanical Impacts & Man-Down Emergency Inactivity',
        thresholdComparison: {
          current: impact,
          cautionLimit: thresholds.impactGCautionMax,
          dangerLimit: thresholds.impactGDangerMax,
          unit: 'G',
          percentage: Math.min(100, (impact / thresholds.impactGDangerMax) * 100),
          isBreached: isCaution || isDanger
        },
        diagnosticInfo: {
          protocol: 'I2C Bus (0x53) / Hardware INT1 Interrupt',
          samplingRate: '100 Hz Freefall & Activity Interrupt Engine',
          busAddress: '0x53 (Alt: 0x1D)',
          operatingState: '±16g Ultra-low Power Motion Tap Engine'
        }
      };
    }

    case 8: { // SX1278 433/868MHz Long-Range LoRa Transceiver
      const status = 'safe';

      return {
        componentId: 8,
        name: 'SX1278 Long-Range LoRa Transceiver',
        category: 'Wireless & Telemetry',
        primaryMetric: {
          label: 'Signal Strength (RSSI)',
          value: '-78',
          numericValue: -78,
          unit: 'dBm'
        },
        secondaryMetrics: [
          { label: 'Signal-to-Noise (SNR)', value: '+9.4 dB' },
          { label: 'Carrier Frequency', value: '868.100 MHz' },
          { label: 'Spreading Factor', value: 'SF7 / BW 125kHz' },
          { label: 'SCADA Mesh Gateway', value: 'GATEWAY_AP_04 (CONNECTED)' }
        ],
        status,
        statusText: 'MESH LINK STRONG (100% PACKETS)',
        safetyRole: 'Long-Range Penetrating Wireless Telemetry & Immediate SOS Transmission in Dense Steel Infrastructure',
        diagnosticInfo: {
          protocol: 'High-Speed SPI Bus (10MHz)',
          samplingRate: '5.0s Periodic SCADA Burst / Event Driven Instant SOS',
          busAddress: 'SPI CS: GPIO5 | IRQ: GPIO2',
          operatingState: '+20dBm Power Amp with 1/4 Wave Helical Antenna'
        }
      };
    }

    case 9: { // DFPlayer Mini MP3 Audio Voice Warning Module
      const status = 'safe';

      return {
        componentId: 9,
        name: 'DFPlayer Mini MP3 Voice Module',
        category: 'Audio & Display',
        primaryMetric: {
          label: 'Voice Engine Output',
          value: 'ACTIVE',
          unit: '3W Mono Amp'
        },
        secondaryMetrics: [
          { label: 'Voice Language', value: 'TE-AP (ఆంధ్రప్రదేశ్)' },
          { label: 'Storage Bank', value: 'SD:/03_TELUGU_AP/' },
          { label: 'DAC Resolution', value: '24-bit 48kHz Stereo DAC' },
          { label: 'Alert Latency', value: '< 80 ms Instant Playback' }
        ],
        status,
        statusText: 'VOICE BROADCAST SYSTEM READY',
        safetyRole: 'High-Decibel Multilingual Spoken Voice Evacuation & Safety Alerts inside Worker Earflaps',
        diagnosticInfo: {
          protocol: 'UART Serial (9600 Baud 8N1)',
          samplingRate: 'Hardware MP3/WAV Decoder',
          busAddress: 'ESP32 Serial2 (TX: GPIO17, RX: GPIO16)',
          operatingState: 'MicroSD Flash Memory Active with Class 10 Card'
        }
      };
    }

    case 10: { // Dual-Tone Alarm Piezo Buzzer
      const status = (telemetry.overallHazardLevel === 'danger' || telemetry.overallHazardLevel === 'emergency') ? 'danger' : 'safe';

      return {
        componentId: 10,
        name: 'Dual-Tone Alarm Piezo Buzzer',
        category: 'Audio & Display',
        primaryMetric: {
          label: 'Acoustic Sound Pressure',
          value: '85',
          numericValue: 85,
          unit: 'dB @ 10cm'
        },
        secondaryMetrics: [
          { label: 'Resonant Frequency', value: '2,400 Hz Dual Sweep' },
          { label: 'PWM Duty Cycle', value: status === 'danger' ? '100% PULSING' : '0% STANDBY' },
          { label: 'Alert Tone Profile', value: 'OSHA High-Pitch Hazard Sweep' }
        ],
        status,
        statusText: status === 'danger' ? 'ALARM SIREN ACTIVE (85dB)' : 'BUZZER ARMED (STANDBY)',
        safetyRole: 'Immediate Ultrasonic/Acoustic Critical Danger Alarm to Cut Through Heavy Plant Noise',
        diagnosticInfo: {
          protocol: 'Hardware PWM Timer Channel (LEDC)',
          samplingRate: 'Real-time Tone Frequency Modulation',
          busAddress: 'GPIO25 (PWM DAC Output)',
          operatingState: 'Piezoelectric Ceramic Resonator Driver'
        }
      };
    }

    case 11: { // SSD1306 0.96" I2C OLED Heads-Up Display
      const status = 'safe';

      return {
        componentId: 11,
        name: 'SSD1306 0.96" I2C OLED HUD Display',
        category: 'Audio & Display',
        primaryMetric: {
          label: 'HUD Refresh Rate',
          value: '30',
          numericValue: 30,
          unit: 'FPS'
        },
        secondaryMetrics: [
          { label: 'Display Resolution', value: '128 x 64 Monochrome' },
          { label: 'Active Page', value: 'PAGE 1: LIVE GAS & DUST HUD' },
          { label: 'I2C Speed', value: '400 kHz Fast-Mode' },
          { label: 'Visibility Contrast', value: '10,000:1 Self-Emissive' }
        ],
        status,
        statusText: 'HUD DISPLAY ACTIVE & CLEAR',
        safetyRole: 'Glanceable Field-of-View Visual Telemetry, Active Hazards & Worker Vital Stats',
        diagnosticInfo: {
          protocol: 'I2C Bus (Fast Mode 400kHz)',
          samplingRate: '30 FPS Frame Buffer Refresh',
          busAddress: '0x3C',
          operatingState: 'Monochrome OLED Driver with Internal Charge Pump'
        }
      };
    }

    case 12: { // TP4056 1A Li-Ion Battery Charger & BMS
      const isCaution = batPct < thresholds.batteryCautionMin;
      const status = isCaution ? 'caution' : 'safe';

      return {
        componentId: 12,
        name: 'TP4056 1A Li-Ion Battery Charger & BMS',
        category: 'Power Management',
        primaryMetric: {
          label: 'Charge Controller Current',
          value: '1000',
          numericValue: 1000,
          unit: 'mA'
        },
        secondaryMetrics: [
          { label: 'USB-C Input Voltage', value: '5.0 V DC' },
          { label: 'Battery Health Status', value: '99% EXCELLENT' },
          { label: 'Low-Voltage Cutoff', value: '3.0 V Armed' },
          { label: 'Thermal Protection', value: 'NTC Thermistor Active' }
        ],
        status,
        statusText: isCaution ? 'BATTERY DOCKING RECOMMENDED' : 'POWER MANAGEMENT NOMINAL',
        safetyRole: 'Constant-Current / Constant-Voltage Battery Charging & Deep-Discharge Prevention',
        diagnosticInfo: {
          protocol: 'Hardware Autonomous CC/CV BMS',
          samplingRate: 'Continuous Hardware Voltage Sensing',
          busAddress: 'Analog Battery Tap (ADC1_CH7)',
          operatingState: 'Dual LED Status Indication (Red Charging / Blue Full)'
        }
      };
    }

    case 13: { // 3.7V 3000mAh 18650 Protected Li-Ion Battery Pack
      const isDanger = batPct <= thresholds.batteryDangerMin;
      const isCaution = batPct <= thresholds.batteryCautionMin;
      const status = isDanger ? 'danger' : isCaution ? 'caution' : 'safe';

      return {
        componentId: 13,
        name: '3.7V 3000mAh 18650 Battery Pack',
        category: 'Power Management',
        primaryMetric: {
          label: 'State of Charge',
          value: `${batPct}`,
          numericValue: batPct,
          unit: '%'
        },
        secondaryMetrics: [
          { label: 'Terminal Voltage', value: `${batVolt.toFixed(2)} V` },
          { label: 'Estimated Shift Runtime', value: `${((batPct / 100) * 16.5).toFixed(1)} Hours` },
          { label: 'Current Draw', value: '185 mA Avg' },
          { label: 'Cell Chemistry', value: 'Li-Ion INR18650-30Q' }
        ],
        status,
        statusText: isDanger ? 'CRITICAL BATTERY LOW (<10%)' : isCaution ? 'BATTERY CAUTION (<20%)' : 'FULL SHIFT POWER OK',
        thresholdComparison: {
          current: batPct,
          cautionLimit: thresholds.batteryCautionMin,
          dangerLimit: thresholds.batteryDangerMin,
          unit: '%',
          percentage: batPct,
          isBreached: isCaution || isDanger
        },
        safetyRole: 'Explosion-Proof High-Capacity Power Storage for 16-Hour Extended Industrial Shifts',
        diagnosticInfo: {
          protocol: 'Precision Resistor Divider ADC',
          samplingRate: '0.1 Hz Battery Voltage Monitoring',
          busAddress: 'ADC1_CH7 (GPIO35)',
          operatingState: 'Built-in Seiko Protection IC (Over-current & Short Circuit)'
        }
      };
    }

    case 14: { // Dual 3.3V & 5.0V Low-Noise Buck-Boost Power Regulator
      const status = 'safe';

      return {
        componentId: 14,
        name: 'Dual 3.3V & 5.0V Buck-Boost Regulator',
        category: 'Power Management',
        primaryMetric: {
          label: 'Power Efficiency',
          value: '94.2',
          numericValue: 94.2,
          unit: '%'
        },
        secondaryMetrics: [
          { label: '3.3V System Rail', value: '3.31 V @ 120mA' },
          { label: '5.0V Sensor Rail', value: '5.02 V @ 65mA' },
          { label: 'Ripple Voltage', value: '< 15 mV Peak-to-Peak' },
          { label: 'Thermal Temp', value: `${(temp + 3.8).toFixed(1)}°C Cool` }
        ],
        status,
        statusText: 'VOLTAGE RAILS STABILIZED',
        safetyRole: 'Ultra-Low Noise Dual-Rail DC-DC Power Conversion for Analog Sensors & Digital Logic',
        diagnosticInfo: {
          protocol: 'Synchronous Buck-Boost PWM Controller',
          samplingRate: '1.5 MHz Switching Frequency',
          busAddress: 'Hardware Power Distribution Bus',
          operatingState: 'Low-Dropout LDO + Buck-Boost Dual Topology'
        }
      };
    }

    case 15: { // High-Intensity Multi-Color Hazard Strobe & Illumination LED
      const isDanger = telemetry.overallHazardLevel === 'danger' || telemetry.overallHazardLevel === 'emergency';
      const isCaution = telemetry.overallHazardLevel === 'caution';
      const status = isDanger ? 'danger' : isCaution ? 'caution' : 'safe';

      return {
        componentId: 15,
        name: 'Multi-Color Hazard Strobe & Illumination LED',
        category: 'Audio & Display',
        primaryMetric: {
          label: 'Optical Luminous Output',
          value: isDanger ? '350' : '120',
          numericValue: isDanger ? 350 : 120,
          unit: 'Lumens'
        },
        secondaryMetrics: [
          { label: 'Active Visual Beacon', value: isDanger ? 'RED EMERGENCY STROBE (4 Hz)' : isCaution ? 'AMBER WARNING FLASH' : 'GREEN SAFE BEACON' },
          { label: 'Perimeter Visibility', value: '360° Omnidirectional' },
          { label: 'Night Shift Beam', value: '6000K Neutral White LED' }
        ],
        status,
        statusText: isDanger ? 'VISUAL EMERGENCY STROBE ACTIVE' : isCaution ? 'VISUAL WARNING ACTIVE' : 'BEACON GREEN (NORMAL)',
        safetyRole: '360° Visual Hazard Warning Beacon & Heavy Machinery Operator Alert',
        diagnosticInfo: {
          protocol: 'RGBW High-Current MOSFET Driver',
          samplingRate: 'Synchronized Hazard Pulse Modulation',
          busAddress: 'GPIO12 / GPIO13 / GPIO14',
          operatingState: 'CREE High-Flux 3W LED Array'
        }
      };
    }

    default: {
      return {
        componentId,
        name: `Component #${componentId}`,
        category: 'System',
        primaryMetric: {
          label: 'Live Operating State',
          value: 'ONLINE',
          unit: 'Nominal'
        },
        secondaryMetrics: [
          { label: 'Bus State', value: 'Connected' }
        ],
        status: 'safe',
        statusText: 'OPERATIONAL',
        safetyRole: 'Integrated Hardware Safety Module',
        diagnosticInfo: {
          protocol: 'Internal Bus',
          samplingRate: 'Continuous',
          busAddress: `0x${componentId.toString(16)}`,
          operatingState: 'Active'
        }
      };
    }
  }
}
