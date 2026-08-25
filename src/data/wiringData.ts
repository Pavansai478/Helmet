import { WireConnection } from '../types/helmet';

export const WIRING_CONNECTIONS: WireConnection[] = [
  // Battery & Power System
  {
    id: 'w-bat-pos',
    fromComponentId: 11, // 18650 Battery
    fromPin: 'BAT+',
    toComponentId: 12, // TP4056 Charger
    toPin: 'BAT+',
    signalType: 'BATTERY',
    color: '#a855f7',
    description: '3.7V - 4.2V Raw Li-ion Positive Feed'
  },
  {
    id: 'w-bat-neg',
    fromComponentId: 11, // 18650 Battery
    fromPin: 'BAT-',
    toComponentId: 12, // TP4056 Charger
    toPin: 'BAT-',
    signalType: 'GND',
    color: '#000000',
    description: 'Li-ion Negative Ground Connection'
  },
  {
    id: 'w-tp-switch',
    fromComponentId: 12, // TP4056 Charger
    fromPin: 'OUT+',
    toComponentId: 13, // Power Switch
    toPin: 'Term 1',
    signalType: 'BATTERY',
    color: '#ef4444',
    description: 'Protected Battery Positive to Master Rocker'
  },
  {
    id: 'w-switch-boost',
    fromComponentId: 13, // Power Switch
    fromPin: 'Term 2',
    toComponentId: 14, // 5V Boost Converter
    toPin: 'VIN+',
    signalType: 'BATTERY',
    color: '#ef4444',
    description: 'Switched V_BATT to Step-Up DC-DC'
  },
  {
    id: 'w-boost-ams',
    fromComponentId: 14, // 5V Boost Converter
    fromPin: 'VOUT+',
    toComponentId: 15, // AMS1117 3.3V LDO
    toPin: 'VIN',
    signalType: 'VCC',
    color: '#f97316',
    description: '5.0V Boost Rail to 3.3V Linear LDO Input'
  },

  // 5V Power Distribution
  {
    id: 'w-5v-pms',
    fromComponentId: 14, // 5V Boost
    fromPin: 'VOUT+',
    toComponentId: 2, // PMS5003
    toPin: 'Pin 1 (VCC)',
    signalType: 'VCC',
    color: '#f97316',
    description: 'Regulated 5.0V DC to PMS5003 Laser Diode & Blower'
  },
  {
    id: 'w-5v-mq',
    fromComponentId: 14, // 5V Boost
    fromPin: 'VOUT+',
    toComponentId: 3, // MQ Gas Sensor
    toPin: 'VCC',
    signalType: 'VCC',
    color: '#f97316',
    description: '5.0V DC to MQ Internal SnO2 Heater Coil'
  },
  {
    id: 'w-5v-dfplayer',
    fromComponentId: 14, // 5V Boost
    fromPin: 'VOUT+',
    toComponentId: 8, // DFPlayer Mini
    toPin: 'VCC',
    signalType: 'VCC',
    color: '#f97316',
    description: '5.0V DC to DFPlayer 3W Audio Amplifier'
  },

  // 3.3V Power Distribution
  {
    id: 'w-3v3-esp32',
    fromComponentId: 15, // AMS1117
    fromPin: 'VOUT',
    toComponentId: 1, // ESP32
    toPin: '3V3',
    signalType: 'VCC',
    color: '#ef4444',
    description: 'Ultra-low Ripple 3.30V DC to ESP32 Dual Core SoC'
  },
  {
    id: 'w-3v3-oled',
    fromComponentId: 15, // AMS1117
    fromPin: 'VOUT',
    toComponentId: 7, // OLED
    toPin: 'VCC',
    signalType: 'VCC',
    color: '#ef4444',
    description: '3.3V DC to SSD1306 OLED Controller'
  },
  {
    id: 'w-3v3-mpu',
    fromComponentId: 15, // AMS1117
    fromPin: 'VOUT',
    toComponentId: 6, // MPU6050
    toPin: 'VCC',
    signalType: 'VCC',
    color: '#ef4444',
    description: '3.3V DC to MPU6050 6-Axis Motion Sensor'
  },
  {
    id: 'w-3v3-max',
    fromComponentId: 15, // AMS1117
    fromPin: 'VOUT',
    toComponentId: 5, // MAX30102
    toPin: 'VIN',
    signalType: 'VCC',
    color: '#ef4444',
    description: '3.3V DC to MAX30102 Optical Biometric Biosensor'
  },
  {
    id: 'w-3v3-dht',
    fromComponentId: 15, // AMS1117
    fromPin: 'VOUT',
    toComponentId: 4, // DHT22
    toPin: 'Pin 1 (VDD)',
    signalType: 'VCC',
    color: '#ef4444',
    description: '3.3V DC to DHT22 Temperature / RH Sensor'
  },
  {
    id: 'w-3v3-lora',
    fromComponentId: 15, // AMS1117
    fromPin: 'VOUT',
    toComponentId: 10, // LoRa / GSM
    toPin: '3.3V',
    signalType: 'VCC',
    color: '#ef4444',
    description: '3.3V DC to SX1278 LoRa RF Transceiver'
  },

  // Common Ground Network
  {
    id: 'w-gnd-esp32',
    fromComponentId: 15,
    fromPin: 'GND',
    toComponentId: 1,
    toPin: 'GND',
    signalType: 'GND',
    color: '#000000',
    description: 'Common System Ground Reference to ESP32'
  },
  {
    id: 'w-gnd-pms',
    fromComponentId: 1,
    fromPin: 'GND',
    toComponentId: 2,
    toPin: 'Pin 2 (GND)',
    signalType: 'GND',
    color: '#000000',
    description: 'Ground Reference to PMS5003'
  },
  {
    id: 'w-gnd-mq',
    fromComponentId: 1,
    fromPin: 'GND',
    toComponentId: 3,
    toPin: 'GND',
    signalType: 'GND',
    color: '#000000',
    description: 'Ground Reference to MQ Gas Sensor'
  },
  {
    id: 'w-gnd-oled',
    fromComponentId: 1,
    fromPin: 'GND',
    toComponentId: 7,
    toPin: 'GND',
    signalType: 'GND',
    color: '#000000',
    description: 'Ground Reference to 0.96" OLED'
  },
  {
    id: 'w-gnd-mpu',
    fromComponentId: 1,
    fromPin: 'GND',
    toComponentId: 6,
    toPin: 'GND',
    signalType: 'GND',
    color: '#000000',
    description: 'Ground Reference to MPU6050'
  },
  {
    id: 'w-gnd-max',
    fromComponentId: 1,
    fromPin: 'GND',
    toComponentId: 5,
    toPin: 'GND',
    signalType: 'GND',
    color: '#000000',
    description: 'Ground Reference to MAX30102 PPG Sensor'
  },

  // I2C Shared Bus (SDA / SCL)
  {
    id: 'w-i2c-sda-oled',
    fromComponentId: 1,
    fromPin: 'GPIO21 (SDA)',
    toComponentId: 7,
    toPin: 'SDA',
    signalType: 'I2C',
    color: '#3b82f6',
    description: 'I2C Serial Data Bus to 0.96" OLED (0x3C)'
  },
  {
    id: 'w-i2c-scl-oled',
    fromComponentId: 1,
    fromPin: 'GPIO22 (SCL)',
    toComponentId: 7,
    toPin: 'SCL',
    signalType: 'I2C',
    color: '#eab308',
    description: 'I2C Serial Clock Bus to 0.96" OLED (0x3C)'
  },
  {
    id: 'w-i2c-sda-mpu',
    fromComponentId: 1,
    fromPin: 'GPIO21 (SDA)',
    toComponentId: 6,
    toPin: 'SDA',
    signalType: 'I2C',
    color: '#3b82f6',
    description: 'I2C Serial Data Bus to MPU6050 6-Axis IMU (0x68)'
  },
  {
    id: 'w-i2c-scl-mpu',
    fromComponentId: 1,
    fromPin: 'GPIO22 (SCL)',
    toComponentId: 6,
    toPin: 'SCL',
    signalType: 'I2C',
    color: '#eab308',
    description: 'I2C Serial Clock Bus to MPU6050 6-Axis IMU (0x68)'
  },
  {
    id: 'w-i2c-sda-max',
    fromComponentId: 1,
    fromPin: 'GPIO21 (SDA)',
    toComponentId: 5,
    toPin: 'SDA',
    signalType: 'I2C',
    color: '#3b82f6',
    description: 'I2C Serial Data Bus to MAX30102 Heart Rate Sensor (0x57)'
  },
  {
    id: 'w-i2c-scl-max',
    fromComponentId: 1,
    fromPin: 'GPIO22 (SCL)',
    toComponentId: 5,
    toPin: 'SCL',
    signalType: 'I2C',
    color: '#eab308',
    description: 'I2C Serial Clock Bus to MAX30102 Heart Rate Sensor (0x57)'
  },

  // UART Serial Communication
  {
    id: 'w-uart-pms-tx',
    fromComponentId: 2,
    fromPin: 'Pin 5 (TXD)',
    toComponentId: 1,
    toPin: 'GPIO16 (RX2)',
    signalType: 'UART',
    color: '#22c55e',
    description: 'PMS5003 Dust Sensor 9600-baud Packet Output to ESP32'
  },
  {
    id: 'w-uart-dfp-tx',
    fromComponentId: 1,
    fromPin: 'GPIO26 (TX)',
    toComponentId: 8,
    toPin: 'RX',
    signalType: 'UART',
    color: '#10b981',
    description: 'ESP32 Audio Track Command Serial Line to DFPlayer'
  },

  // 1-Wire & Analog Sensor Pins
  {
    id: 'w-dht-data',
    fromComponentId: 4,
    fromPin: 'Pin 2 (DATA)',
    toComponentId: 1,
    toPin: 'GPIO4',
    signalType: 'GPIO',
    color: '#06b6d4',
    description: 'DHT22 1-Wire Bidirectional Temperature/Humidity Stream'
  },
  {
    id: 'w-mq-analog',
    fromComponentId: 3,
    fromPin: 'AOUT',
    toComponentId: 1,
    toPin: 'GPIO34 (ADC1)',
    signalType: 'GPIO',
    color: '#8b5cf6',
    description: 'MQ Gas Sensor 0-3.3V Analog Concentration Signal'
  },

  // SPI Bus for LoRa
  {
    id: 'w-lora-spi',
    fromComponentId: 1,
    fromPin: 'GPIO18/19/23 (SPI)',
    toComponentId: 10,
    toPin: 'SCK/MISO/MOSI',
    signalType: 'GPIO',
    color: '#38bdf8',
    description: 'High-speed SPI Bus to SX1278 LoRa Transceiver'
  },

  // Audio Out to Speaker
  {
    id: 'w-spk-pos',
    fromComponentId: 8,
    fromPin: 'SPK_1',
    toComponentId: 9,
    toPin: 'Positive (+ Red)',
    signalType: 'AUDIO',
    color: '#dc2626',
    description: 'DFPlayer 3W Audio Amplifier Positive Lead (+)'
  },
  {
    id: 'w-spk-neg',
    fromComponentId: 8,
    fromPin: 'SPK_2',
    toComponentId: 9,
    toPin: 'Negative (- Black)',
    signalType: 'AUDIO',
    color: '#171717',
    description: 'DFPlayer 3W Audio Amplifier Negative Lead (-)'
  }
];
