import * as THREE from 'three';

// Cache for generated textures to prevent memory leaks and re-renders
const textureCache: Record<string, THREE.CanvasTexture> = {};
const dataUrlCache: Record<number, string> = {};

/**
 * Generate a dynamic texture for the 0.96-inch OLED display showing live readings
 */
export function createOledTexture(pm25: number, temp: number, hr: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // OLED Deep Black Background
  ctx.fillStyle = '#05070a';
  ctx.fillRect(0, 0, 512, 256);

  // Outer bezel edge & header pin area
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(0, 0, 512, 36);

  // Header pins on PCB
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  const pins = ['GND', 'VCC', 'SCL', 'SDA'];
  pins.forEach((pin, i) => {
    ctx.fillText(pin, 70 + i * 124, 24);
  });

  // Active OLED Blue/Yellow Emissive Matrix Area
  ctx.fillStyle = '#090d16';
  ctx.fillRect(20, 48, 472, 196);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 48, 472, 196);

  // Status Top Bar in Cyan
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('SMARTSHIELD v2.4', 36, 76);
  ctx.textAlign = 'right';
  ctx.fillText('⚡ LORA OK', 476, 76);

  // Divider
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(36, 86);
  ctx.lineTo(476, 86);
  ctx.stroke();

  // Metric 1: PM2.5
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 24px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('PM2.5', 40, 126);
  ctx.fillStyle = pm25 > 150 ? '#ef4444' : pm25 > 50 ? '#f59e0b' : '#38bdf8';
  ctx.textAlign = 'right';
  ctx.fillText(`${pm25.toFixed(1)} µg/m³`, 472, 126);

  // Metric 2: Temp
  ctx.fillStyle = '#38bdf8';
  ctx.textAlign = 'left';
  ctx.fillText('Temp.', 40, 166);
  ctx.fillStyle = temp > 45 ? '#ef4444' : '#38bdf8';
  ctx.textAlign = 'right';
  ctx.fillText(`${temp.toFixed(1)} °C`, 472, 166);

  // Metric 3: Heart Rate
  ctx.fillStyle = '#38bdf8';
  ctx.textAlign = 'left';
  ctx.fillText('HR', 40, 206);
  ctx.fillStyle = hr > 120 ? '#ef4444' : '#38bdf8';
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(hr)} bpm`, 472, 206);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generate 2D Canvas Image representations matching the exact physical component photo grid
 */
export function getComponentDataUrl(componentId: number): string {
  if (dataUrlCache[componentId]) {
    return dataUrlCache[componentId];
  }

  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 280;
  const ctx = canvas.getContext('2d')!;

  // Smooth background with soft studio vignette
  const bgGrad = ctx.createRadialGradient(200, 140, 30, 200, 140, 220);
  bgGrad.addColorStop(0, '#f8fafc');
  bgGrad.addColorStop(1, '#e2e8f0');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 400, 280);

  // Soft drop shadow underneath component
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.beginPath();
  ctx.ellipse(200, 235, 140, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();

  switch (componentId) {
    case 1: // ESP32 Microcontroller
      drawEsp32(ctx);
      break;
    case 2: // PMS5003 Dust Sensor
      drawPms5003(ctx);
      break;
    case 3: // MQ Gas Sensor
      drawMqSensor(ctx);
      break;
    case 4: // DHT22 Temp/Humidity
      drawDht22(ctx);
      break;
    case 5: // MAX30102 Heart Rate
      drawMax30102(ctx);
      break;
    case 6: // MPU6050 Accelerometer
      drawMpu6050(ctx);
      break;
    case 7: // 0.96" OLED Display
      drawOled(ctx);
      break;
    case 8: // DFPlayer Mini
      drawDfPlayer(ctx);
      break;
    case 9: // Speaker 8Ω / 1W
      drawSpeaker(ctx);
      break;
    case 10: // LoRa / GSM Module
      drawLora(ctx);
      break;
    case 11: // 18650 Battery
      draw18650(ctx);
      break;
    case 12: // TP4056 Charger
      drawTp4056(ctx);
      break;
    case 13: // Power Switch
      drawPowerSwitch(ctx);
      break;
    case 14: // 5V Boost Converter
      drawBoost(ctx);
      break;
    case 15: // 3.3V AMS1117
      drawAms1117(ctx);
      break;
    default:
      drawGenericPcb(ctx);
  }

  ctx.restore();

  const dataUrl = canvas.toDataURL('image/png');
  dataUrlCache[componentId] = dataUrl;
  return dataUrl;
}

// 1. ESP32 NodeMCU
function drawEsp32(ctx: CanvasRenderingContext2D) {
  // Black PCB board
  ctx.fillStyle = '#0f172a';
  roundRect(ctx, 80, 50, 240, 160, 10);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Dual Row Pin Headers (Left & Right)
  ctx.fillStyle = '#1e293b';
  for (let y = 60; y <= 190; y += 10) {
    // Left pins
    ctx.fillRect(84, y, 12, 6);
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(87, y + 1, 6, 4);
    ctx.fillStyle = '#1e293b';

    // Right pins
    ctx.fillRect(304, y, 12, 6);
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(307, y + 1, 6, 4);
    ctx.fillStyle = '#1e293b';
  }

  // ESP-WROOM-32 Shielding Can (Nickel/Silver)
  const metalGrad = ctx.createLinearGradient(120, 60, 280, 150);
  metalGrad.addColorStop(0, '#e2e8f0');
  metalGrad.addColorStop(0.5, '#cbd5e1');
  metalGrad.addColorStop(1, '#94a3b8');
  ctx.fillStyle = metalGrad;
  roundRect(ctx, 120, 65, 160, 100, 6);
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.stroke();

  // PCB Antenna Meander on Top of Can
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(145, 70, 110, 22);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(150, 81);
  for (let x = 160; x <= 245; x += 12) {
    ctx.lineTo(x, 74);
    ctx.lineTo(x + 6, 88);
  }
  ctx.stroke();

  // Silkscreen Text
  ctx.fillStyle = '#334155';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ESP-WROOM-32', 200, 115);
  ctx.font = '9px monospace';
  ctx.fillText('FCC ID: 2AC7Z-ESPWROOM32', 200, 130);

  // Micro-USB Port on Bottom
  ctx.fillStyle = '#94a3b8';
  roundRect(ctx, 175, 195, 50, 18, 3);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(185, 202, 30, 8);

  // EN and BOOT tactile buttons
  ctx.fillStyle = '#64748b';
  ctx.fillRect(110, 180, 18, 14);
  ctx.fillRect(272, 180, 18, 14);
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(119, 187, 4, 0, Math.PI * 2);
  ctx.arc(281, 187, 4, 0, Math.PI * 2);
  ctx.fill();
}

// 2. PMS5003 Dust Sensor
function drawPms5003(ctx: CanvasRenderingContext2D) {
  // Black base casing
  ctx.fillStyle = '#0f172a';
  roundRect(ctx, 75, 45, 250, 180, 8);
  ctx.fill();

  // Silver metal top shield
  const metal = ctx.createLinearGradient(85, 55, 315, 215);
  metal.addColorStop(0, '#f8fafc');
  metal.addColorStop(0.3, '#e2e8f0');
  metal.addColorStop(0.8, '#94a3b8');
  metal.addColorStop(1, '#64748b');
  ctx.fillStyle = metal;
  roundRect(ctx, 85, 55, 230, 155, 6);
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.stroke();

  // Airflow intake stepped grill / fan intake
  ctx.fillStyle = '#1e293b';
  roundRect(ctx, 100, 75, 75, 65, 4);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(137, 107, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Plantower Label & Laser Warning
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('PLANTOWER', 190, 90);
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('PMS5003', 190, 114);
  ctx.fillStyle = '#dc2626';
  ctx.font = 'bold 10px monospace';
  ctx.fillText('▲ LASER CLASS 1', 190, 132);

  // 8-pin JST-XH connector on side
  ctx.fillStyle = '#f8fafc';
  roundRect(ctx, 305, 110, 22, 60, 3);
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.stroke();
  for (let y = 118; y <= 160; y += 6) {
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(312, y, 10, 2);
  }
}

// 3. MQ Gas Sensor
function drawMqSensor(ctx: CanvasRenderingContext2D) {
  // Blue breakout PCB
  ctx.fillStyle = '#1d4ed8';
  roundRect(ctx, 80, 70, 240, 140, 8);
  ctx.fill();
  ctx.strokeStyle = '#1e40af';
  ctx.stroke();

  // Potentiometer & LM393 chip
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(100, 140, 28, 20); // LM393
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(100, 95, 30, 30); // Blue pot
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(115, 110, 6, 0, Math.PI * 2);
  ctx.fill();

  // Center Stainless Steel Mesh Round Sensor
  const meshGrad = ctx.createRadialGradient(230, 135, 10, 230, 135, 65);
  meshGrad.addColorStop(0, '#f1f5f9');
  meshGrad.addColorStop(0.7, '#cbd5e1');
  meshGrad.addColorStop(1, '#64748b');
  ctx.fillStyle = meshGrad;
  ctx.beginPath();
  ctx.arc(230, 135, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner mesh ring and texture
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.4)';
  ctx.lineWidth = 1;
  for (let r = 10; r <= 55; r += 8) {
    ctx.beginPath();
    ctx.arc(230, 135, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 4-pin header
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(68, 110, 14, 60);
  for (let y = 116; y <= 160; y += 14) {
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(52, y, 20, 4);
  }
}

// 4. DHT22 Sensor
function drawDht22(ctx: CanvasRenderingContext2D) {
  // White plastic slotted housing
  const whiteGrad = ctx.createLinearGradient(120, 50, 280, 200);
  whiteGrad.addColorStop(0, '#ffffff');
  whiteGrad.addColorStop(1, '#e2e8f0');
  ctx.fillStyle = whiteGrad;
  roundRect(ctx, 120, 50, 160, 150, 12);
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top mounting hole
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.arc(200, 72, 8, 0, Math.PI * 2);
  ctx.fill();

  // Slotted Ventilation Grid
  ctx.fillStyle = '#64748b';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      roundRect(ctx, 145 + col * 28, 98 + row * 22, 18, 12, 3);
      ctx.fill();
    }
  }

  // 4 silver pins protruding from bottom
  for (let i = 0; i < 4; i++) {
    const pinX = 155 + i * 30;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(pinX, 200, 6, 40);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(pinX + 4, 200, 2, 40);
  }
}

// 5. MAX30102 Heart Rate Sensor
function drawMax30102(ctx: CanvasRenderingContext2D) {
  // Dark Green PCB
  ctx.fillStyle = '#15803d';
  roundRect(ctx, 110, 50, 180, 180, 10);
  ctx.fill();
  ctx.strokeStyle = '#166534';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Gold pads along edges
  ctx.fillStyle = '#d4af37';
  for (let y = 70; y <= 210; y += 22) {
    ctx.fillRect(116, y, 14, 10);
    ctx.fillRect(250, y, 14, 10);
  }

  // Center optical sensor package
  ctx.fillStyle = '#0f172a';
  roundRect(ctx, 160, 100, 80, 80, 6);
  ctx.fill();

  // Dual optical windows (Red LED & IR Detector)
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(185, 140, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  ctx.arc(215, 140, 12, 0, Math.PI * 2);
  ctx.fill();

  // Text
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('MAX30102', 200, 85);
  ctx.font = '10px monospace';
  ctx.fillText('PULSE & SPO2', 200, 200);
}

// 6. MPU6050 Accelerometer
function drawMpu6050(ctx: CanvasRenderingContext2D) {
  // Blue PCB
  ctx.fillStyle = '#0284c7';
  roundRect(ctx, 90, 50, 220, 180, 8);
  ctx.fill();
  ctx.strokeStyle = '#0369a1';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 8-pin Header on Top
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(100, 54, 200, 22);
  const labels = ['VCC', 'GND', 'SCL', 'SDA', 'XDA', 'XCL', 'AD0', 'INT'];
  labels.forEach((lbl, i) => {
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(108 + i * 24, 60, 12, 10);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(lbl, 114 + i * 24, 88);
  });

  // MPU-6050 QFN IC Chip
  ctx.fillStyle = '#0f172a';
  roundRect(ctx, 160, 110, 80, 80, 4);
  ctx.fill();

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MPU-6050', 200, 145);
  ctx.font = '8px monospace';
  ctx.fillText('INVENSENSE', 200, 160);

  // Gold Mounting Hole
  ctx.fillStyle = '#d4af37';
  ctx.beginPath();
  ctx.arc(120, 150, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(120, 150, 8, 0, Math.PI * 2);
  ctx.fill();
}

// 7. 0.96" OLED
function drawOled(ctx: CanvasRenderingContext2D) {
  // Blue Top PCB
  ctx.fillStyle = '#1d4ed8';
  roundRect(ctx, 90, 40, 220, 200, 8);
  ctx.fill();

  // 4 Pins on top
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(140, 44, 120, 18);
  ['VCC', 'GND', 'SCL', 'SDA'].forEach((p, i) => {
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(148 + i * 28, 48, 12, 10);
  });

  // Black Glass Display
  ctx.fillStyle = '#05070a';
  roundRect(ctx, 105, 75, 190, 145, 6);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.stroke();

  // Emissive Blue Text
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('PM2.5', 120, 110);
  ctx.textAlign = 'right';
  ctx.fillText('18 µg/m³', 280, 110);

  ctx.textAlign = 'left';
  ctx.fillText('Temp.', 120, 145);
  ctx.textAlign = 'right';
  ctx.fillText('28.4 °C', 280, 145);

  ctx.textAlign = 'left';
  ctx.fillText('HR', 120, 180);
  ctx.textAlign = 'right';
  ctx.fillText('78 bpm', 280, 180);
}

// 8. DFPlayer Mini
function drawDfPlayer(ctx: CanvasRenderingContext2D) {
  // Black PCB
  ctx.fillStyle = '#0f172a';
  roundRect(ctx, 100, 50, 200, 180, 8);
  ctx.fill();

  // DIP Pins Left & Right
  ctx.fillStyle = '#1e293b';
  for (let y = 60; y <= 210; y += 18) {
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(92, y, 12, 6);
    ctx.fillRect(296, y, 12, 6);
  }

  // Silver MicroSD Card Slot on Top
  const metal = ctx.createLinearGradient(130, 80, 270, 180);
  metal.addColorStop(0, '#f1f5f9');
  metal.addColorStop(1, '#94a3b8');
  ctx.fillStyle = metal;
  roundRect(ctx, 130, 75, 140, 130, 6);
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.stroke();

  // SD card entry notch
  ctx.fillStyle = '#334155';
  ctx.fillRect(150, 75, 100, 15);

  // Silkscreen
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DFPLAYER MINI', 200, 140);
  ctx.font = '10px monospace';
  ctx.fillText('TF / MP3 DECODER', 200, 160);
}

// 9. Speaker 8Ω / 1W
function drawSpeaker(ctx: CanvasRenderingContext2D) {
  // Black outer chassis ring
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(200, 130, 85, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Metal mounting tabs
  ctx.fillStyle = '#64748b';
  ctx.fillRect(100, 120, 20, 20);
  ctx.fillRect(280, 120, 20, 20);

  // Mylar Black Cone
  const coneGrad = ctx.createRadialGradient(200, 130, 15, 200, 130, 75);
  coneGrad.addColorStop(0, '#0f172a');
  coneGrad.addColorStop(0.6, '#334155');
  coneGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.arc(200, 130, 70, 0, Math.PI * 2);
  ctx.fill();

  // Center Dust Dome
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(200, 130, 28, 0, Math.PI * 2);
  ctx.fill();

  // Red & Black Lead Wires
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(185, 210);
  ctx.bezierCurveTo(185, 240, 240, 250, 260, 260);
  ctx.stroke();

  ctx.strokeStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(215, 210);
  ctx.bezierCurveTo(215, 240, 260, 245, 280, 255);
  ctx.stroke();
}

// 10. LoRa / GSM Module
function drawLora(ctx: CanvasRenderingContext2D) {
  // Blue PCB
  ctx.fillStyle = '#0284c7';
  roundRect(ctx, 80, 70, 200, 140, 8);
  ctx.fill();
  ctx.strokeStyle = '#0369a1';
  ctx.stroke();

  // Silver RF Shielding Can
  ctx.fillStyle = '#cbd5e1';
  roundRect(ctx, 95, 85, 110, 110, 4);
  ctx.fill();
  ctx.fillStyle = '#334155';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SX1278', 150, 135);
  ctx.font = '9px monospace';
  ctx.fillText('LoRa 868/915M', 150, 152);

  // Gold SMA Connector
  ctx.fillStyle = '#d4af37';
  roundRect(ctx, 275, 120, 25, 30, 3);
  ctx.fill();

  // Black Rubber Whip Antenna
  ctx.fillStyle = '#0f172a';
  roundRect(ctx, 298, 40, 20, 180, 8);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.stroke();
}

// 11. 18650 Battery
function draw18650(ctx: CanvasRenderingContext2D) {
  // Purple/Lilac Cylindrical Sleeve
  const tubeGrad = ctx.createLinearGradient(60, 100, 60, 180);
  tubeGrad.addColorStop(0, '#e9d5ff');
  tubeGrad.addColorStop(0.3, '#c084fc');
  tubeGrad.addColorStop(0.7, '#a855f7');
  tubeGrad.addColorStop(1, '#6b21a8');
  ctx.fillStyle = tubeGrad;
  roundRect(ctx, 80, 100, 240, 80, 10);
  ctx.fill();

  // Positive Terminal (Silver Button on Left)
  ctx.fillStyle = '#e2e8f0';
  roundRect(ctx, 64, 125, 18, 30, 3);
  ctx.fill();

  // Negative Terminal (Silver Base on Right)
  ctx.fillStyle = '#94a3b8';
  roundRect(ctx, 318, 106, 10, 68, 2);
  ctx.fill();

  // Printed Ink Markings
  ctx.fillStyle = '#1e1b4b';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ICR18650-26F', 200, 136);
  ctx.font = '12px monospace';
  ctx.fillText('SAMSUNG SDI  2F31', 200, 155);
}

// 12. TP4056 Charger
function drawTp4056(ctx: CanvasRenderingContext2D) {
  // Blue PCB
  ctx.fillStyle = '#1d4ed8';
  roundRect(ctx, 80, 60, 240, 160, 8);
  ctx.fill();

  // Micro-USB Port on Left
  ctx.fillStyle = '#cbd5e1';
  roundRect(ctx, 70, 115, 30, 50, 4);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(72, 128, 14, 24);

  // TP4056 IC & DW01 Protection Chips
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(140, 100, 36, 40);
  ctx.fillRect(190, 100, 26, 26);

  // Solder Pads (IN+, IN-, BAT+, BAT-, OUT+, OUT-)
  ctx.fillStyle = '#d4af37';
  const pads = [
    { x: 90, y: 70, t: 'IN+' },
    { x: 90, y: 190, t: 'IN-' },
    { x: 290, y: 70, t: 'OUT+' },
    { x: 290, y: 190, t: 'OUT-' },
    { x: 250, y: 90, t: 'B+' },
    { x: 250, y: 170, t: 'B-' }
  ];
  pads.forEach(p => {
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(p.x, p.y, 18, 16);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(p.t, p.x + 9, p.y + 12);
  });
}

// 13. Power Switch
function drawPowerSwitch(ctx: CanvasRenderingContext2D) {
  // Black outer snap-in bezel
  ctx.fillStyle = '#0f172a';
  roundRect(ctx, 120, 60, 160, 140, 6);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Rocker body with 3D bevel
  const rockGrad = ctx.createLinearGradient(135, 75, 265, 185);
  rockGrad.addColorStop(0, '#334155');
  rockGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = rockGrad;
  roundRect(ctx, 135, 75, 130, 110, 4);
  ctx.fill();

  // Crisp White "O" and "—" markings
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('—', 200, 115);
  ctx.fillText('O', 200, 160);

  // Bottom Spade Terminals
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(150, 200, 16, 30);
  ctx.fillRect(234, 200, 16, 30);
}

// 14. 5V Boost Converter
function drawBoost(ctx: CanvasRenderingContext2D) {
  // Blue PCB
  ctx.fillStyle = '#1d4ed8';
  roundRect(ctx, 80, 60, 240, 160, 8);
  ctx.fill();

  // Large Toroidal Inductor (Black square with round core)
  ctx.fillStyle = '#0f172a';
  roundRect(ctx, 145, 90, 75, 75, 8);
  ctx.fill();
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(182, 127, 24, 0, Math.PI * 2);
  ctx.fill();

  // Blue Multiturn Trimmer Potentiometer with Brass Screw
  ctx.fillStyle = '#2563eb';
  roundRect(ctx, 140, 70, 50, 20, 3);
  ctx.fill();
  ctx.fillStyle = '#d4af37';
  ctx.beginPath();
  ctx.arc(180, 80, 5, 0, Math.PI * 2);
  ctx.fill();

  // Terminal pads
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(90, 75, 16, 16);
  ctx.fillRect(90, 170, 16, 16);
  ctx.fillRect(294, 75, 16, 16);
  ctx.fillRect(294, 170, 16, 16);
}

// 15. 3.3V AMS1117
function drawAms1117(ctx: CanvasRenderingContext2D) {
  // Blue PCB
  ctx.fillStyle = '#1d4ed8';
  roundRect(ctx, 90, 70, 220, 140, 8);
  ctx.fill();

  // AMS1117 SOT-223 IC
  ctx.fillStyle = '#0f172a';
  roundRect(ctx, 160, 100, 80, 60, 4);
  ctx.fill();
  // Tab heat sink
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(175, 92, 50, 10);

  // Silkscreen
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AMS1117', 200, 130);
  ctx.font = '9px monospace';
  ctx.fillText('3.3V LDO', 200, 145);

  // Pins on Left (VIN, GND, GND, VOUT)
  const pinNames = ['VIN', 'GND', 'GND', 'VOUT'];
  pinNames.forEach((name, i) => {
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(100, 82 + i * 28, 16, 14);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(name, 124, 93 + i * 28);
  });
}

function drawGenericPcb(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#1e293b';
  roundRect(ctx, 80, 60, 240, 160, 8);
  ctx.fill();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
