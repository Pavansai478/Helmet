import * as THREE from 'three';
import { ComponentPlacement, ComponentSpec } from '../../types/helmet';
import { createOledTexture } from '../../utils/componentTextures';

export interface Component3DProps {
  placement: ComponentPlacement;
  spec: ComponentSpec;
  isSelected: boolean;
  isHovered: boolean;
  displayMode: 'standard' | 'transparent' | 'exploded' | 'wiring';
  explodedProgress: number;
  liveTelemetry?: { pm25: number; temp: number; hr: number };
}

/**
 * Procedural 3D Mesh generator for all 15 hardware modules
 */
export function createComponentMesh(
  spec: ComponentSpec,
  placement: ComponentPlacement,
  liveTelemetry = { pm25: 18.2, temp: 31.5, hr: 76 }
): THREE.Group {
  const group = new THREE.Group();
  group.name = `Comp_${spec.id}_${spec.shortName}`;
  group.userData = { componentId: spec.id, instanceId: placement.id };

  // Common Materials
  const blackPcbMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.2 });
  const bluePcbMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45, metalness: 0.25 });
  const greenPcbMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45, metalness: 0.25 });
  const nickelShieldMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.2, metalness: 0.85 });
  const goldPinMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.9 });
  const silverMetalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.8 });
  const chipMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.6, metalness: 0.1 });
  const wireRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
  const wireBlackMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.5 });

  const s = 0.01; // Base conversion scale from mm to 3D world units

  switch (spec.id) {
    case 1: { // ESP32 Microcontroller (51.5 x 28.5 x 12 mm)
      // Main Black PCB
      const pcbGeo = new THREE.BoxGeometry(28.5 * s, 3.0 * s, 51.5 * s);
      const pcb = new THREE.Mesh(pcbGeo, blackPcbMat);
      group.add(pcb);

      // Nickel Shielding Can (ESP-WROOM-32)
      const canGeo = new THREE.BoxGeometry(18.0 * s, 3.2 * s, 25.0 * s);
      const can = new THREE.Mesh(canGeo, nickelShieldMat);
      can.position.set(0, 3.0 * s, -8.0 * s);
      group.add(can);

      // Dual Row Pin Headers (Left & Right)
      const pinRowGeo = new THREE.BoxGeometry(2.5 * s, 8.5 * s, 48.0 * s);
      const leftPins = new THREE.Mesh(pinRowGeo, blackPcbMat);
      leftPins.position.set(-12.5 * s, -3.5 * s, 0);
      group.add(leftPins);

      const rightPins = new THREE.Mesh(pinRowGeo, blackPcbMat);
      rightPins.position.set(12.5 * s, -3.5 * s, 0);
      group.add(rightPins);

      // Gold Pin Tips
      const goldPinsGeo = new THREE.BoxGeometry(1.0 * s, 12.0 * s, 46.0 * s);
      const goldLeft = new THREE.Mesh(goldPinsGeo, goldPinMat);
      goldLeft.position.set(-12.5 * s, -4.5 * s, 0);
      group.add(goldLeft);

      const goldRight = new THREE.Mesh(goldPinsGeo, goldPinMat);
      goldRight.position.set(12.5 * s, -4.5 * s, 0);
      group.add(goldRight);

      // Micro-USB Port on Edge
      const usbGeo = new THREE.BoxGeometry(7.5 * s, 3.2 * s, 5.5 * s);
      const usb = new THREE.Mesh(usbGeo, silverMetalMat);
      usb.position.set(0, 2.0 * s, 25.0 * s);
      group.add(usb);

      // Tactile Buttons (EN & BOOT)
      const btnGeo = new THREE.BoxGeometry(3.5 * s, 2.5 * s, 3.5 * s);
      const btn1 = new THREE.Mesh(btnGeo, silverMetalMat);
      btn1.position.set(-8.0 * s, 2.0 * s, 20.0 * s);
      group.add(btn1);
      const btn2 = new THREE.Mesh(btnGeo, silverMetalMat);
      btn2.position.set(8.0 * s, 2.0 * s, 20.0 * s);
      group.add(btn2);
      break;
    }

    case 2: { // PMS5003 Laser Dust Sensor (50 x 38 x 21 mm)
      // Black Base Casing
      const baseGeo = new THREE.BoxGeometry(38.0 * s, 5.0 * s, 50.0 * s);
      const base = new THREE.Mesh(baseGeo, blackPcbMat);
      group.add(base);

      // Metallic Top Housing Shield
      const metalGeo = new THREE.BoxGeometry(36.0 * s, 16.0 * s, 48.0 * s);
      const metal = new THREE.Mesh(metalGeo, silverMetalMat);
      metal.position.set(0, 10.0 * s, 0);
      group.add(metal);

      // Stepped Air Intake / Exhaust Cylinders
      const intakeGeo = new THREE.CylinderGeometry(6.0 * s, 6.0 * s, 4.0 * s, 16);
      const intake = new THREE.Mesh(intakeGeo, blackPcbMat);
      intake.position.set(-8.0 * s, 18.5 * s, -10.0 * s);
      group.add(intake);

      const exhaust = new THREE.Mesh(intakeGeo, blackPcbMat);
      exhaust.position.set(8.0 * s, 18.5 * s, 10.0 * s);
      group.add(exhaust);

      // Side 8-pin Connector
      const jstGeo = new THREE.BoxGeometry(6.0 * s, 8.0 * s, 18.0 * s);
      const jst = new THREE.Mesh(jstGeo, new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
      jst.position.set(19.0 * s, 8.0 * s, 0);
      group.add(jst);
      break;
    }

    case 3: { // MQ Gas Sensor (35 x 22 x 20 mm)
      // Blue PCB Base
      const pcbGeo = new THREE.BoxGeometry(22.0 * s, 2.0 * s, 35.0 * s);
      const pcb = new THREE.Mesh(pcbGeo, bluePcbMat);
      group.add(pcb);

      // Stainless Steel Wire-Mesh Dome (Cylinder + Hemisphere cap)
      const meshBaseGeo = new THREE.CylinderGeometry(8.5 * s, 8.5 * s, 12.0 * s, 24);
      const wireMeshMat = new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        roughness: 0.35,
        metalness: 0.9,
        wireframe: false
      });
      const meshBase = new THREE.Mesh(meshBaseGeo, wireMeshMat);
      meshBase.position.set(0, 7.0 * s, 5.0 * s);
      group.add(meshBase);

      const domeCapGeo = new THREE.SphereGeometry(8.5 * s, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5);
      const domeCap = new THREE.Mesh(domeCapGeo, wireMeshMat);
      domeCap.position.set(0, 13.0 * s, 5.0 * s);
      group.add(domeCap);

      // Blue Trimmer Potentiometer
      const potGeo = new THREE.BoxGeometry(6.0 * s, 6.0 * s, 6.0 * s);
      const pot = new THREE.Mesh(potGeo, bluePcbMat);
      pot.position.set(0, 4.0 * s, -10.0 * s);
      group.add(pot);

      // 4-Pin Right Angle Header
      const headerGeo = new THREE.BoxGeometry(2.5 * s, 6.0 * s, 10.0 * s);
      const header = new THREE.Mesh(headerGeo, blackPcbMat);
      header.position.set(-10.0 * s, -1.0 * s, -10.0 * s);
      group.add(header);
      break;
    }

    case 4: { // DHT22 Temperature & Humidity Sensor (27 x 15 x 7.7 mm)
      // White Plastic Slotted Housing
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
      const bodyGeo = new THREE.BoxGeometry(15.0 * s, 7.7 * s, 25.0 * s);
      const body = new THREE.Mesh(bodyGeo, whiteMat);
      group.add(body);

      // Top Mounting Eyelet
      const tabGeo = new THREE.BoxGeometry(10.0 * s, 3.0 * s, 6.0 * s);
      const tab = new THREE.Mesh(tabGeo, whiteMat);
      tab.position.set(0, 0, -14.0 * s);
      group.add(tab);

      // 4 Metal Lead Pins
      for (let i = 0; i < 4; i++) {
        const pinGeo = new THREE.CylinderGeometry(0.4 * s, 0.4 * s, 12.0 * s, 8);
        const pin = new THREE.Mesh(pinGeo, silverMetalMat);
        pin.position.set((-4.5 + i * 3.0) * s, 0, 18.0 * s);
        pin.rotation.x = Math.PI / 2;
        group.add(pin);
      }
      break;
    }

    case 5: { // MAX30102 Heart Rate Sensor (14 x 14 x 3 mm)
      // Dark Green PCB
      const pcbGeo = new THREE.BoxGeometry(14.0 * s, 1.6 * s, 14.0 * s);
      const pcb = new THREE.Mesh(pcbGeo, greenPcbMat);
      group.add(pcb);

      // Center Optical Sensor Package
      const optGeo = new THREE.BoxGeometry(5.6 * s, 1.8 * s, 5.6 * s);
      const opt = new THREE.Mesh(optGeo, chipMat);
      opt.position.set(0, 1.4 * s, 0);
      group.add(opt);

      // Red & IR Dual Optical Lens Windows
      const lensRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      const lensIrMat = new THREE.MeshBasicMaterial({ color: 0x7f1d1d });
      const lensGeo = new THREE.CylinderGeometry(0.9 * s, 0.9 * s, 0.4 * s, 12);

      const lensRed = new THREE.Mesh(lensGeo, lensRedMat);
      lensRed.position.set(-1.4 * s, 2.3 * s, 0);
      group.add(lensRed);

      const lensIr = new THREE.Mesh(lensGeo, lensIrMat);
      lensIr.position.set(1.4 * s, 2.3 * s, 0);
      group.add(lensIr);
      break;
    }

    case 6: { // MPU6050 Accelerometer / Gyroscope (21 x 16 x 3 mm)
      // Blue PCB
      const pcbGeo = new THREE.BoxGeometry(16.0 * s, 1.6 * s, 21.0 * s);
      const pcb = new THREE.Mesh(pcbGeo, bluePcbMat);
      group.add(pcb);

      // MPU-6050 QFN IC Chip
      const icGeo = new THREE.BoxGeometry(6.0 * s, 1.2 * s, 6.0 * s);
      const ic = new THREE.Mesh(icGeo, chipMat);
      ic.position.set(0, 1.4 * s, 2.0 * s);
      group.add(ic);

      // 8-Pin Header Strip
      const hdrGeo = new THREE.BoxGeometry(14.0 * s, 4.0 * s, 2.5 * s);
      const hdr = new THREE.Mesh(hdrGeo, blackPcbMat);
      hdr.position.set(0, 2.5 * s, -8.5 * s);
      group.add(hdr);

      const pinTipGeo = new THREE.BoxGeometry(12.0 * s, 7.0 * s, 1.0 * s);
      const pinTip = new THREE.Mesh(pinTipGeo, goldPinMat);
      pinTip.position.set(0, 3.5 * s, -8.5 * s);
      group.add(pinTip);
      break;
    }

    case 7: { // 0.96" I2C OLED Display (27.3 x 27.8 x 4 mm)
      // Blue Base PCB
      const pcbGeo = new THREE.BoxGeometry(27.3 * s, 1.6 * s, 27.8 * s);
      const pcb = new THREE.Mesh(pcbGeo, bluePcbMat);
      group.add(pcb);

      // Active OLED Screen Glass with Live Canvas Texture
      const oledTexture = createOledTexture(liveTelemetry.pm25, liveTelemetry.temp, liveTelemetry.hr);
      const screenMat = new THREE.MeshBasicMaterial({
        map: oledTexture
      });
      const screenGeo = new THREE.BoxGeometry(22.0 * s, 1.2 * s, 18.0 * s);
      const screen = new THREE.Mesh(screenGeo, screenMat);
      screen.position.set(0, 1.4 * s, 2.5 * s);
      group.add(screen);

      // 4 Pin Header on Top
      const hdrGeo = new THREE.BoxGeometry(10.0 * s, 4.0 * s, 2.5 * s);
      const hdr = new THREE.Mesh(hdrGeo, blackPcbMat);
      hdr.position.set(0, 2.5 * s, -11.5 * s);
      group.add(hdr);
      break;
    }

    case 8: { // DFPlayer Mini Audio Module (20 x 20 x 11.5 mm)
      // Black PCB
      const pcbGeo = new THREE.BoxGeometry(20.0 * s, 2.0 * s, 20.0 * s);
      const pcb = new THREE.Mesh(pcbGeo, blackPcbMat);
      group.add(pcb);

      // Silver MicroSD Card Slot
      const tfGeo = new THREE.BoxGeometry(14.0 * s, 3.0 * s, 14.0 * s);
      const tf = new THREE.Mesh(tfGeo, silverMetalMat);
      tf.position.set(0, 2.5 * s, 0);
      group.add(tf);

      // DIP Pins Left & Right
      const pinRowGeo = new THREE.BoxGeometry(2.0 * s, 6.0 * s, 18.0 * s);
      const pinL = new THREE.Mesh(pinRowGeo, goldPinMat);
      pinL.position.set(-8.5 * s, -2.5 * s, 0);
      group.add(pinL);

      const pinR = new THREE.Mesh(pinRowGeo, goldPinMat);
      pinR.position.set(8.5 * s, -2.5 * s, 0);
      group.add(pinR);
      break;
    }

    case 9: { // Speaker 8Ω / 1W (30mm Diameter x 5mm)
      // Outer Rim Chassis
      const rimGeo = new THREE.CylinderGeometry(15.0 * s, 15.0 * s, 3.0 * s, 32);
      const rim = new THREE.Mesh(rimGeo, silverMetalMat);
      group.add(rim);

      // Mylar Black Cone
      const coneGeo = new THREE.ConeGeometry(12.0 * s, 4.0 * s, 24);
      coneGeo.rotateX(Math.PI);
      const cone = new THREE.Mesh(coneGeo, blackPcbMat);
      cone.position.set(0, 1.0 * s, 0);
      group.add(cone);

      // Center Dust Dome
      const capGeo = new THREE.SphereGeometry(4.5 * s, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5);
      const cap = new THREE.Mesh(capGeo, blackPcbMat);
      cap.position.set(0, 1.5 * s, 0);
      group.add(cap);

      // Red & Black Lead Wires
      const wireGeo = new THREE.CylinderGeometry(0.6 * s, 0.6 * s, 16.0 * s, 8);
      const wireR = new THREE.Mesh(wireGeo, wireRedMat);
      wireR.position.set(3.0 * s, -2.0 * s, 10.0 * s);
      wireR.rotation.x = 0.8;
      group.add(wireR);

      const wireB = new THREE.Mesh(wireGeo, wireBlackMat);
      wireB.position.set(-3.0 * s, -2.0 * s, 10.0 * s);
      wireB.rotation.x = 0.8;
      group.add(wireB);
      break;
    }

    case 10: { // LoRa / GSM Module (42 x 24 x 14 mm + 55mm antenna)
      // Blue PCB
      const pcbGeo = new THREE.BoxGeometry(24.0 * s, 2.0 * s, 42.0 * s);
      const pcb = new THREE.Mesh(pcbGeo, bluePcbMat);
      group.add(pcb);

      // Silver RF Shielding Can
      const canGeo = new THREE.BoxGeometry(16.0 * s, 3.5 * s, 20.0 * s);
      const can = new THREE.Mesh(canGeo, nickelShieldMat);
      can.position.set(0, 2.5 * s, 6.0 * s);
      group.add(can);

      // Gold SMA Connector
      const smaGeo = new THREE.CylinderGeometry(3.0 * s, 3.0 * s, 6.0 * s, 16);
      const sma = new THREE.Mesh(smaGeo, goldPinMat);
      sma.position.set(0, 3.0 * s, -18.0 * s);
      group.add(sma);

      // Black Whip Antenna
      const antGeo = new THREE.CylinderGeometry(2.0 * s, 1.5 * s, 55.0 * s, 16);
      const ant = new THREE.Mesh(antGeo, blackPcbMat);
      ant.position.set(0, 30.0 * s, -18.0 * s);
      group.add(ant);
      break;
    }

    case 11: { // 3.7V Li-ion 18650 Battery (65.2 x 18.4 mm)
      // Lilac / Pink Samsung SDI Sleeve
      const lilacMat = new THREE.MeshStandardMaterial({
        color: 0xc084fc,
        roughness: 0.35,
        metalness: 0.15
      });
      const battGeo = new THREE.CylinderGeometry(9.2 * s, 9.2 * s, 65.0 * s, 32);
      const batt = new THREE.Mesh(battGeo, lilacMat);
      group.add(batt);

      // Positive Button Nipple (+ Left)
      const posGeo = new THREE.CylinderGeometry(3.5 * s, 3.5 * s, 2.5 * s, 16);
      const pos = new THREE.Mesh(posGeo, silverMetalMat);
      pos.position.set(0, 33.5 * s, 0);
      group.add(pos);

      // Negative Flat Base (- Right)
      const negGeo = new THREE.CylinderGeometry(8.5 * s, 8.5 * s, 1.0 * s, 16);
      const neg = new THREE.Mesh(negGeo, silverMetalMat);
      neg.position.set(0, -32.8 * s, 0);
      group.add(neg);
      break;
    }

    case 12: { // TP4056 Charger (28 x 17 x 4 mm)
      // Blue PCB
      const pcbGeo = new THREE.BoxGeometry(17.0 * s, 1.6 * s, 28.0 * s);
      const pcb = new THREE.Mesh(pcbGeo, bluePcbMat);
      group.add(pcb);

      // Micro-USB Jack
      const usbGeo = new THREE.BoxGeometry(7.5 * s, 3.2 * s, 6.0 * s);
      const usb = new THREE.Mesh(usbGeo, silverMetalMat);
      usb.position.set(0, 2.0 * s, -13.0 * s);
      group.add(usb);

      // ICs
      const ic1Geo = new THREE.BoxGeometry(4.0 * s, 1.5 * s, 5.0 * s);
      const ic1 = new THREE.Mesh(ic1Geo, chipMat);
      ic1.position.set(0, 1.5 * s, 2.0 * s);
      group.add(ic1);
      break;
    }

    case 13: { // Power Rocker Switch (15 x 10.5 x 16 mm)
      // Black Snap-in Outer Bezel
      const bezelGeo = new THREE.BoxGeometry(10.5 * s, 12.0 * s, 15.0 * s);
      const bezel = new THREE.Mesh(bezelGeo, blackPcbMat);
      group.add(bezel);

      // Rocker Actuator (Angled with O / -)
      const rockGeo = new THREE.BoxGeometry(8.5 * s, 4.0 * s, 12.0 * s);
      const rock = new THREE.Mesh(rockGeo, new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 }));
      rock.position.set(0, 6.5 * s, 0);
      rock.rotation.x = 0.2;
      group.add(rock);

      // Bottom Solder Lugs
      const lugGeo = new THREE.BoxGeometry(1.5 * s, 8.0 * s, 3.5 * s);
      const lug1 = new THREE.Mesh(lugGeo, silverMetalMat);
      lug1.position.set(0, -9.0 * s, -4.0 * s);
      group.add(lug1);

      const lug2 = new THREE.Mesh(lugGeo, silverMetalMat);
      lug2.position.set(0, -9.0 * s, 4.0 * s);
      group.add(lug2);
      break;
    }

    case 14: { // 5V Boost Converter (36 x 17 x 14 mm)
      // Blue PCB
      const pcbGeo = new THREE.BoxGeometry(17.0 * s, 1.6 * s, 36.0 * s);
      const pcb = new THREE.Mesh(pcbGeo, bluePcbMat);
      group.add(pcb);

      // Black Toroidal Inductor (Square with rounded core)
      const indGeo = new THREE.BoxGeometry(12.0 * s, 8.0 * s, 12.0 * s);
      const ind = new THREE.Mesh(indGeo, blackPcbMat);
      ind.position.set(0, 4.8 * s, 3.0 * s);
      group.add(ind);

      // Blue Potentiometer with Brass Adjustment Screw
      const potGeo = new THREE.BoxGeometry(5.0 * s, 7.0 * s, 10.0 * s);
      const pot = new THREE.Mesh(potGeo, bluePcbMat);
      pot.position.set(-4.0 * s, 4.2 * s, -10.0 * s);
      group.add(pot);

      const screwGeo = new THREE.CylinderGeometry(1.2 * s, 1.2 * s, 1.5 * s, 12);
      const screw = new THREE.Mesh(screwGeo, goldPinMat);
      screw.position.set(-4.0 * s, 8.0 * s, -10.0 * s);
      group.add(screw);
      break;
    }

    case 15: { // 3.3V AMS1117 Regulator (25 x 12 x 5 mm)
      // Blue PCB
      const pcbGeo = new THREE.BoxGeometry(12.0 * s, 1.6 * s, 25.0 * s);
      const pcb = new THREE.Mesh(pcbGeo, bluePcbMat);
      group.add(pcb);

      // SOT-223 AMS1117 IC with Metal Heat Tab
      const icGeo = new THREE.BoxGeometry(6.5 * s, 1.8 * s, 7.0 * s);
      const ic = new THREE.Mesh(icGeo, chipMat);
      ic.position.set(0, 1.6 * s, 0);
      group.add(ic);

      const tabGeo = new THREE.BoxGeometry(3.5 * s, 0.4 * s, 6.0 * s);
      const tab = new THREE.Mesh(tabGeo, silverMetalMat);
      tab.position.set(-3.5 * s, 1.4 * s, 0);
      group.add(tab);

      // 4 Pin Header
      const hdrGeo = new THREE.BoxGeometry(2.5 * s, 6.0 * s, 16.0 * s);
      const hdr = new THREE.Mesh(hdrGeo, goldPinMat);
      hdr.position.set(4.5 * s, 1.5 * s, 0);
      group.add(hdr);
      break;
    }

    default: {
      const defaultGeo = new THREE.BoxGeometry(15.0 * s, 4.0 * s, 15.0 * s);
      const defaultMesh = new THREE.Mesh(defaultGeo, blackPcbMat);
      group.add(defaultMesh);
    }
  }

  // Selection Glow Halo (Invisible by default, turned on when selected)
  const haloGeo = new THREE.SphereGeometry(0.22, 16, 12);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.25,
    wireframe: true
  });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  halo.name = 'SelectionHalo';
  halo.visible = false;
  group.add(halo);

  return group;
}
