import * as THREE from 'three';

export interface HelmetModelProps {
  displayMode: 'standard' | 'transparent' | 'exploded' | 'wiring';
  explodedProgress: number; // 0 (assembled) to 1 (fully exploded)
}

/**
 * Procedural texture generator for the perforated cushion brow headband
 */
function createPerforatedHeadbandTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Base dark grey/black background
    ctx.fillStyle = '#1c1d21';
    ctx.fillRect(0, 0, 512, 128);

    // Subtle leather/fabric grain
    ctx.fillStyle = '#26282e';
    for (let i = 0; i < 2000; i++) {
      const rx = Math.random() * 512;
      const ry = Math.random() * 128;
      ctx.fillRect(rx, ry, 1.5, 1.5);
    }

    // Grid of perforated ventilation dots
    ctx.fillStyle = '#0d0e10';
    const dotSpacingX = 14;
    const dotSpacingY = 12;
    for (let x = 10; x < 500; x += dotSpacingX) {
      for (let y = 14; y < 115; y += dotSpacingY) {
        // Offset alternate rows for realistic honeycomb ventilation look
        const offsetX = (Math.floor(y / dotSpacingY) % 2) * (dotSpacingX / 2);
        ctx.beginPath();
        ctx.arc(x + offsetX, y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Inner shadow/depth
        ctx.fillStyle = '#050507';
        ctx.beginPath();
        ctx.arc(x + offsetX + 0.3, y + 0.3, 1.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0d0e10';
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(2, 1);
  return texture;
}

/**
 * Procedural texture generator for woven nylon webbing chin strap
 */
function createWovenStrapTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#111215';
    ctx.fillRect(0, 0, 256, 256);

    // Diagonal twill herringbone weave pattern
    ctx.strokeStyle = '#22252a';
    ctx.lineWidth = 2;
    for (let i = -256; i < 512; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 256, 256);
      ctx.stroke();
    }
    ctx.strokeStyle = '#18191d';
    ctx.lineWidth = 1.5;
    for (let i = -256; i < 512; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 256);
      ctx.lineTo(i + 256, 0);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 16);
  return texture;
}

/**
 * Creates and returns the high-fidelity 3D Industrial Safety Helmet matching the uploaded reference image
 */
export function createHelmetGroup(displayMode: 'standard' | 'transparent' | 'exploded' | 'wiring'): THREE.Group {
  const helmetGroup = new THREE.Group();
  helmetGroup.name = 'SmartShieldHelmet';

  const isTransparent = displayMode === 'transparent' || displayMode === 'wiring';

  // -------------------------------------------------------------
  // MATERIALS CONFIGURATION
  // -------------------------------------------------------------

  // 1. High-Gloss White HDPE Hard Hat Shell Material
  const shellMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(isTransparent ? 0xe2e8f0 : 0xffffff),
    roughness: isTransparent ? 0.2 : 0.15,
    metalness: 0.02,
    clearcoat: 0.95,
    clearcoatRoughness: 0.1,
    transmission: isTransparent ? 0.82 : 0.0,
    opacity: isTransparent ? 0.35 : 1.0,
    transparent: isTransparent,
    side: THREE.DoubleSide,
    depthWrite: !isTransparent,
    reflectivity: 0.9
  });

  // 2. Interior Shell Lining / Inner Plastic Material
  const innerShellMaterial = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.4,
    metalness: 0.05,
    side: THREE.BackSide
  });

  // 3. Black Molded Polyoxymethylene / Nylon Trim & Brackets
  const blackPlasticMaterial = new THREE.MeshStandardMaterial({
    color: 0x111317,
    roughness: 0.4,
    metalness: 0.15,
    side: THREE.DoubleSide
  });

  // 4. Glossy Molded Side Slot Mounts (Matches Shell White with crisp seam)
  const slotMountMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(isTransparent ? 0xe2e8f0 : 0xffffff),
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 0.9,
    clearcoatRoughness: 0.15,
    side: THREE.DoubleSide
  });

  // 5. Perforated Brow Headband Material
  const headbandTex = createPerforatedHeadbandTexture();
  const perforatedBandMaterial = new THREE.MeshStandardMaterial({
    map: headbandTex,
    color: 0x1c1d22,
    roughness: 0.8,
    metalness: 0.05,
    side: THREE.DoubleSide
  });

  // 6. Chin Strap Woven Webbing Material
  const strapTex = createWovenStrapTexture();
  const strapMaterial = new THREE.MeshStandardMaterial({
    map: strapTex,
    color: 0x121418,
    roughness: 0.85,
    metalness: 0.05,
    side: THREE.DoubleSide
  });

  // 7. Buckle & Adjustment Hardware (Matte Black POM Plastic with silver accents)
  const buckleMaterial = new THREE.MeshStandardMaterial({
    color: 0x090a0d,
    roughness: 0.3,
    metalness: 0.35
  });

  const metalHardwareMaterial = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.25,
    metalness: 0.85
  });

  // 8. Overhead Suspension Straps
  const suspensionStrapMaterial = new THREE.MeshStandardMaterial({
    color: 0x1e2229,
    roughness: 0.8,
    metalness: 0.05,
    side: THREE.DoubleSide
  });

  // -------------------------------------------------------------
  // 1. OUTER SHELL GROUP (Exploded Layer 1)
  // -------------------------------------------------------------
  const outerShellGroup = new THREE.Group();
  outerShellGroup.name = 'Layer_OuterShell';

  // --- A. Main Contoured Hard Hat Dome ---
  // A realistic industrial hard hat is slightly elongated oval, with a steeper rear slope and pronounced crown.
  const domeGeo = new THREE.SphereGeometry(1.22, 64, 48, 0, Math.PI * 2, 0, Math.PI * 0.54);
  domeGeo.scale(1.02, 0.78, 1.28);
  const domeMesh = new THREE.Mesh(domeGeo, shellMaterial);
  domeMesh.castShadow = true;
  domeMesh.receiveShadow = true;
  outerShellGroup.add(domeMesh);

  // Inner shell lining for depth
  const innerDomeGeo = new THREE.SphereGeometry(1.20, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.53);
  innerDomeGeo.scale(1.0, 0.77, 1.26);
  const innerDomeMesh = new THREE.Mesh(innerDomeGeo, innerShellMaterial);
  outerShellGroup.add(innerDomeMesh);

  // --- B. Distinctive Crown Sculpting: Center Ridge & Twin Side Structural Ribs ---
  // Central longitudinal crown spine
  const centerRidgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.35, 1.18),
    new THREE.Vector3(0, 0.76, 0.7),
    new THREE.Vector3(0, 0.94, 0.0),
    new THREE.Vector3(0, 0.88, -0.6),
    new THREE.Vector3(0, 0.38, -1.22)
  ]);
  const centerRidgeGeo = new THREE.TubeGeometry(centerRidgeCurve, 48, 0.052, 16, false);
  const centerRidge = new THREE.Mesh(centerRidgeGeo, shellMaterial);
  centerRidge.castShadow = true;
  outerShellGroup.add(centerRidge);

  // Crest flat top cap transition
  const crestCapGeo = new THREE.BoxGeometry(0.16, 0.038, 1.9);
  crestCapGeo.scale(1.0, 1.0, 1.0);
  const crestCap = new THREE.Mesh(crestCapGeo, shellMaterial);
  crestCap.position.set(0, 0.89, -0.05);
  outerShellGroup.add(crestCap);

  // Right structural aerodynamic flute / ridge (sweeps outwards and backwards)
  const rightRidgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.24, 0.28, 1.05),
    new THREE.Vector3(0.38, 0.65, 0.5),
    new THREE.Vector3(0.42, 0.82, -0.1),
    new THREE.Vector3(0.36, 0.72, -0.65),
    new THREE.Vector3(0.22, 0.32, -1.15)
  ]);
  const rightRidgeGeo = new THREE.TubeGeometry(rightRidgeCurve, 48, 0.042, 16, false);
  const rightRidge = new THREE.Mesh(rightRidgeGeo, shellMaterial);
  rightRidge.castShadow = true;
  outerShellGroup.add(rightRidge);

  // Left structural aerodynamic flute / ridge (mirrored)
  const leftRidgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.24, 0.28, 1.05),
    new THREE.Vector3(-0.38, 0.65, 0.5),
    new THREE.Vector3(-0.42, 0.82, -0.1),
    new THREE.Vector3(-0.36, 0.72, -0.65),
    new THREE.Vector3(-0.22, 0.32, -1.15)
  ]);
  const leftRidgeGeo = new THREE.TubeGeometry(leftRidgeCurve, 48, 0.042, 16, false);
  const leftRidge = new THREE.Mesh(leftRidgeGeo, shellMaterial);
  leftRidge.castShadow = true;
  outerShellGroup.add(leftRidge);

  // Crown upper shelf step (horizontal tier contour across upper dome)
  const upperShelfGeo = new THREE.TorusGeometry(0.68, 0.032, 12, 48, Math.PI * 1.6);
  upperShelfGeo.scale(0.85, 0.5, 1.15);
  upperShelfGeo.rotateX(Math.PI / 2);
  const upperShelf = new THREE.Mesh(upperShelfGeo, shellMaterial);
  upperShelf.position.set(0, 0.72, 0.02);
  outerShellGroup.add(upperShelf);

  // --- C. Front Peak / Sun Visor ---
  // Molded sun peak with downward slope and aerodynamic edge
  const visorShape = new THREE.Shape();
  visorShape.moveTo(-0.92, 0);
  visorShape.quadraticCurveTo(-0.45, 0.42, 0, 0.48);
  visorShape.quadraticCurveTo(0.45, 0.42, 0.92, 0);
  visorShape.quadraticCurveTo(0.5, -0.22, 0, -0.26);
  visorShape.quadraticCurveTo(-0.5, -0.22, -0.92, 0);

  const visorExtrudeSettings = {
    depth: 0.038,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.02,
    bevelThickness: 0.02
  };
  const visorGeo = new THREE.ExtrudeGeometry(visorShape, visorExtrudeSettings);
  visorGeo.rotateX(Math.PI / 2);
  const visor = new THREE.Mesh(visorGeo, shellMaterial);
  visor.position.set(0, -0.06, 1.25);
  visor.rotation.x = 0.24; // Downward rake angle matching reference image
  visor.castShadow = true;
  outerShellGroup.add(visor);

  // Visor reinforced center lip bead
  const visorLipCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.90, -0.08, 1.16),
    new THREE.Vector3(-0.48, -0.16, 1.54),
    new THREE.Vector3(0, -0.19, 1.68),
    new THREE.Vector3(0.48, -0.16, 1.54),
    new THREE.Vector3(0.90, -0.08, 1.16)
  ]);
  const visorLipGeo = new THREE.TubeGeometry(visorLipCurve, 32, 0.022, 12, false);
  const visorLip = new THREE.Mesh(visorLipGeo, shellMaterial);
  outerShellGroup.add(visorLip);

  // --- D. Continuous Full Perimeter Rolled Rim & Rain Gutter ---
  const rimCurve = new THREE.EllipseCurve(
    0, 0,
    1.18, 1.44,
    0, 2 * Math.PI,
    false,
    0
  );
  const rimPoints = rimCurve.getPoints(64).map(p => {
    // Dip lower at the rear nape to protect the neck
    const yOffset = p.y < -0.3 ? -0.12 * Math.abs(p.y / 1.44) : -0.04;
    return new THREE.Vector3(p.x, yOffset, p.y);
  });
  const rimSpline = new THREE.CatmullRomCurve3(rimPoints, true);
  const rimGeo = new THREE.TubeGeometry(rimSpline, 64, 0.038, 16, true);
  const rimMesh = new THREE.Mesh(rimGeo, shellMaterial);
  rimMesh.castShadow = true;
  outerShellGroup.add(rimMesh);

  // Rear Extended Nape Skirt Flange
  const rearNapeGeo = new THREE.CylinderGeometry(1.18, 1.28, 0.22, 32, 1, true, Math.PI * 0.75, Math.PI * 1.5);
  rearNapeGeo.scale(0.92, 1.0, 1.12);
  const rearNape = new THREE.Mesh(rearNapeGeo, shellMaterial);
  rearNape.position.set(0, -0.16, -0.22);
  rearNape.castShadow = true;
  outerShellGroup.add(rearNape);

  // --- E. Universal Side Accessory Slot Mounts (Left & Right) ---
  // Exactly matching the molded rectangular blocks on the sides of the hard hat in the photo
  function createAccessorySlotBracket(isLeft: boolean): THREE.Group {
    const slotGroup = new THREE.Group();
    const sign = isLeft ? -1 : 1;

    // Main molded housing block
    const blockShape = new THREE.Shape();
    blockShape.moveTo(0, -0.1);
    blockShape.lineTo(0.32, -0.08);
    blockShape.lineTo(0.30, 0.12);
    blockShape.lineTo(0, 0.14);
    blockShape.closePath();

    const blockExtrude = new THREE.ExtrudeGeometry(blockShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.015,
      bevelThickness: 0.015
    });
    blockExtrude.center();
    const blockMesh = new THREE.Mesh(blockExtrude, slotMountMaterial);
    blockMesh.castShadow = true;
    slotGroup.add(blockMesh);

    // Vertical universal attachment pass-through keyway
    const keywayGeo = new THREE.BoxGeometry(0.04, 0.18, 0.14);
    const keyway = new THREE.Mesh(keywayGeo, blackPlasticMaterial);
    keyway.position.set(0.06 * sign, 0, 0.01);
    slotGroup.add(keyway);

    // Mounting clip retainer tabs
    const tabGeo = new THREE.BoxGeometry(0.08, 0.03, 0.13);
    const tabTop = new THREE.Mesh(tabGeo, blackPlasticMaterial);
    tabTop.position.set(0, 0.09, 0);
    slotGroup.add(tabTop);

    const tabBottom = new THREE.Mesh(tabGeo, blackPlasticMaterial);
    tabBottom.position.set(0, -0.07, 0);
    slotGroup.add(tabBottom);

    slotGroup.position.set(sign * 1.21, 0.04, 0.08);
    slotGroup.rotation.y = sign * (Math.PI / 2);
    slotGroup.rotation.z = sign * -0.06;

    return slotGroup;
  }

  outerShellGroup.add(createAccessorySlotBracket(true));  // Left slot
  outerShellGroup.add(createAccessorySlotBracket(false)); // Right slot

  // Side reinforcement step bosses (front and rear side lugs)
  const sideLugGeo = new THREE.BoxGeometry(0.18, 0.12, 0.08);
  const leftFrontLug = new THREE.Mesh(sideLugGeo, slotMountMaterial);
  leftFrontLug.position.set(-1.16, 0.06, 0.42);
  leftFrontLug.rotation.y = -0.35;
  outerShellGroup.add(leftFrontLug);

  const rightFrontLug = new THREE.Mesh(sideLugGeo, slotMountMaterial);
  rightFrontLug.position.set(1.16, 0.06, 0.42);
  rightFrontLug.rotation.y = 0.35;
  outerShellGroup.add(rightFrontLug);

  helmetGroup.add(outerShellGroup);

  // -------------------------------------------------------------
  // 2. INNER SUSPENSION SYSTEM & COMFORT HEADBAND (Layer 2)
  // -------------------------------------------------------------
  const suspensionGroup = new THREE.Group();
  suspensionGroup.name = 'Layer_Suspension';

  // --- A. 6-Point Suspension Overhead Webbing Straps ---
  const overheadWebbingWidth = 0.09;
  const overheadWebbingThick = 0.012;

  // Center Front-to-Back Strap
  const strapFBGeo = new THREE.BoxGeometry(overheadWebbingWidth, overheadWebbingThick, 2.0);
  const strapFB = new THREE.Mesh(strapFBGeo, suspensionStrapMaterial);
  strapFB.position.set(0, 0.42, 0);
  suspensionGroup.add(strapFB);

  // Diagonal Webbing 1 (Left-Front to Right-Rear)
  const strapDiag1Geo = new THREE.BoxGeometry(overheadWebbingWidth, overheadWebbingThick, 1.95);
  const strapDiag1 = new THREE.Mesh(strapDiag1Geo, suspensionStrapMaterial);
  strapDiag1.position.set(0, 0.42, 0);
  strapDiag1.rotation.y = Math.PI / 3;
  suspensionGroup.add(strapDiag1);

  // Diagonal Webbing 2 (Right-Front to Left-Rear)
  const strapDiag2 = new THREE.Mesh(strapDiag1Geo, suspensionStrapMaterial);
  strapDiag2.position.set(0, 0.42, 0);
  strapDiag2.rotation.y = -Math.PI / 3;
  suspensionGroup.add(strapDiag2);

  // Overhead Crown Shock Pad (Central junction disc)
  const crownPadGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.024, 24);
  const crownPad = new THREE.Mesh(crownPadGeo, blackPlasticMaterial);
  crownPad.position.set(0, 0.43, 0);
  suspensionGroup.add(crownPad);

  // 6 Internal Shell Mounting Anchor Keys (Clips into helmet shell)
  const anchorAngles = [0.35, 1.57, 2.79, 3.49, 4.71, 5.93];
  anchorAngles.forEach((ang) => {
    const anchorGroup = new THREE.Group();
    const anchorGeo = new THREE.BoxGeometry(0.08, 0.16, 0.04);
    const anchorMesh = new THREE.Mesh(anchorGeo, blackPlasticMaterial);
    anchorGroup.add(anchorMesh);

    const radX = Math.cos(ang) * 1.08;
    const radZ = Math.sin(ang) * 1.30;
    anchorGroup.position.set(radX, 0.08, radZ);
    anchorGroup.rotation.y = -ang + Math.PI / 2;
    suspensionGroup.add(anchorGroup);
  });

  // --- B. Perforated Brow Headband & Sweatband (Visible Underneath Brim) ---
  // Headband ring with accurate human head oval shape
  const headbandRingGeo = new THREE.TorusGeometry(0.92, 0.042, 16, 48);
  headbandRingGeo.scale(0.88, 1.0, 1.16);
  headbandRingGeo.rotateX(Math.PI / 2);
  const headbandRing = new THREE.Mesh(headbandRingGeo, blackPlasticMaterial);
  headbandRing.position.set(0, -0.06, 0.04);
  suspensionGroup.add(headbandRing);

  // Perforated Brow Cushion (Curved front section with breathable dot matrix)
  const browCushionGeo = new THREE.CylinderGeometry(
    0.91, 0.91, 0.16, 32, 1, true, Math.PI * 0.18, Math.PI * 0.64
  );
  browCushionGeo.scale(0.88, 1.0, 1.16);
  const browCushion = new THREE.Mesh(browCushionGeo, perforatedBandMaterial);
  browCushion.position.set(0, -0.06, 0.04);
  suspensionGroup.add(browCushion);

  // --- C. Rear Nape Ratchet Knob & Cradle Assembly ---
  const ratchetHousingGeo = new THREE.BoxGeometry(0.36, 0.14, 0.08);
  const ratchetHousing = new THREE.Mesh(ratchetHousingGeo, blackPlasticMaterial);
  ratchetHousing.position.set(0, -0.08, -1.08);
  suspensionGroup.add(ratchetHousing);

  // Rotating adjustment knob
  const ratchetKnobGeo = new THREE.CylinderGeometry(0.10, 0.10, 0.05, 24);
  ratchetKnobGeo.rotateX(Math.PI / 2);
  const ratchetKnob = new THREE.Mesh(ratchetKnobGeo, blackPlasticMaterial);
  ratchetKnob.position.set(0, -0.08, -1.13);
  suspensionGroup.add(ratchetKnob);

  // Metallic center dial screw
  const screwGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.06, 16);
  screwGeo.rotateX(Math.PI / 2);
  const screw = new THREE.Mesh(screwGeo, metalHardwareMaterial);
  screw.position.set(0, -0.08, -1.14);
  suspensionGroup.add(screw);

  // Nape comfort cradle pad
  const napePadGeo = new THREE.CylinderGeometry(
    0.92, 0.92, 0.14, 24, 1, true, Math.PI * 1.25, Math.PI * 0.5
  );
  napePadGeo.scale(0.88, 1.0, 1.16);
  const napePad = new THREE.Mesh(napePadGeo, perforatedBandMaterial);
  napePad.position.set(0, -0.08, 0.04);
  suspensionGroup.add(napePad);

  helmetGroup.add(suspensionGroup);

  // -------------------------------------------------------------
  // 3. CHIN STRAP ASSEMBLY (Prominently visible in uploaded image)
  // -------------------------------------------------------------
  const chinStrapGroup = new THREE.Group();
  chinStrapGroup.name = 'Layer_ChinStrap';

  // --- A. Left Y-Split Nylon Webbing ---
  // Left Front branch from helmet rim
  const leftFrontStrapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.95, -0.05, 0.38),
    new THREE.Vector3(-0.82, -0.28, 0.22),
    new THREE.Vector3(-0.68, -0.45, 0.12)
  ]);
  const leftFrontStrapGeo = new THREE.TubeGeometry(leftFrontStrapCurve, 20, 0.016, 8, false);
  const leftFrontStrap = new THREE.Mesh(leftFrontStrapGeo, strapMaterial);
  leftFrontStrap.castShadow = true;
  chinStrapGroup.add(leftFrontStrap);

  // Left Rear branch from helmet rim
  const leftRearStrapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.92, -0.06, -0.32),
    new THREE.Vector3(-0.80, -0.28, -0.10),
    new THREE.Vector3(-0.68, -0.45, 0.12)
  ]);
  const leftRearStrapGeo = new THREE.TubeGeometry(leftRearStrapCurve, 20, 0.016, 8, false);
  const leftRearStrap = new THREE.Mesh(leftRearStrapGeo, strapMaterial);
  leftRearStrap.castShadow = true;
  chinStrapGroup.add(leftRearStrap);

  // --- B. Right Y-Split Nylon Webbing ---
  // Right Front branch from helmet rim
  const rightFrontStrapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.95, -0.05, 0.38),
    new THREE.Vector3(0.82, -0.28, 0.22),
    new THREE.Vector3(0.68, -0.45, 0.12)
  ]);
  const rightFrontStrapGeo = new THREE.TubeGeometry(rightFrontStrapCurve, 20, 0.016, 8, false);
  const rightFrontStrap = new THREE.Mesh(rightFrontStrapGeo, strapMaterial);
  rightFrontStrap.castShadow = true;
  chinStrapGroup.add(rightFrontStrap);

  // Right Rear branch from helmet rim
  const rightRearStrapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.92, -0.06, -0.32),
    new THREE.Vector3(0.80, -0.28, -0.10),
    new THREE.Vector3(0.68, -0.45, 0.12)
  ]);
  const rightRearStrapGeo = new THREE.TubeGeometry(rightRearStrapCurve, 20, 0.016, 8, false);
  const rightRearStrap = new THREE.Mesh(rightRearStrapGeo, strapMaterial);
  rightRearStrap.castShadow = true;
  chinStrapGroup.add(rightRearStrap);

  // Left & Right Y-Junction Sliders (Tri-glide plastic connectors)
  const triGlideGeo = new THREE.BoxGeometry(0.04, 0.07, 0.08);
  const leftTriGlide = new THREE.Mesh(triGlideGeo, buckleMaterial);
  leftTriGlide.position.set(-0.68, -0.45, 0.12);
  leftTriGlide.rotation.z = 0.25;
  chinStrapGroup.add(leftTriGlide);

  const rightTriGlide = new THREE.Mesh(triGlideGeo, buckleMaterial);
  rightTriGlide.position.set(0.68, -0.45, 0.12);
  rightTriGlide.rotation.z = -0.25;
  chinStrapGroup.add(rightTriGlide);

  // --- C. Lower Under-Jaw Webbing Loop with Buckle Clasp ---
  // Left Lower Strap leading to Quick-Release Buckle
  const leftLowerStrapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.68, -0.45, 0.12),
    new THREE.Vector3(-0.42, -0.70, 0.18),
    new THREE.Vector3(-0.16, -0.80, 0.20)
  ]);
  const leftLowerStrapGeo = new THREE.TubeGeometry(leftLowerStrapCurve, 20, 0.016, 8, false);
  const leftLowerStrap = new THREE.Mesh(leftLowerStrapGeo, strapMaterial);
  leftLowerStrap.castShadow = true;
  chinStrapGroup.add(leftLowerStrap);

  // Right Lower Strap leading from Buckle to Chin Pad
  const rightLowerStrapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.68, -0.45, 0.12),
    new THREE.Vector3(0.42, -0.70, 0.18),
    new THREE.Vector3(0.16, -0.80, 0.20)
  ]);
  const rightLowerStrapGeo = new THREE.TubeGeometry(rightLowerStrapCurve, 20, 0.016, 8, false);
  const rightLowerStrap = new THREE.Mesh(rightLowerStrapGeo, strapMaterial);
  rightLowerStrap.castShadow = true;
  chinStrapGroup.add(rightLowerStrap);

  // Quick-Release Snap Buckle Clasp (Interlocking male/female plastic clip)
  const buckleGroup = new THREE.Group();
  
  // Female buckle body
  const buckleBodyGeo = new THREE.BoxGeometry(0.14, 0.07, 0.06);
  const buckleBody = new THREE.Mesh(buckleBodyGeo, buckleMaterial);
  buckleGroup.add(buckleBody);

  // Male prong inserts / release latch windows
  const prongWindowGeo = new THREE.BoxGeometry(0.04, 0.03, 0.065);
  const prongWindow = new THREE.Mesh(prongWindowGeo, metalHardwareMaterial);
  prongWindow.position.set(-0.02, 0, 0);
  buckleGroup.add(prongWindow);

  // Webbing retention keeper loop
  const keeperGeo = new THREE.BoxGeometry(0.05, 0.08, 0.068);
  const keeper = new THREE.Mesh(keeperGeo, blackPlasticMaterial);
  keeper.position.set(0.09, 0, 0);
  buckleGroup.add(keeper);

  buckleGroup.position.set(-0.08, -0.78, 0.20);
  buckleGroup.rotation.z = -0.15;
  buckleGroup.rotation.x = 0.2;
  chinStrapGroup.add(buckleGroup);

  // Ergonomic Chin Cup / Padded Cradle
  const chinCupShape = new THREE.Shape();
  chinCupShape.moveTo(-0.16, -0.04);
  chinCupShape.quadraticCurveTo(0, -0.08, 0.16, -0.04);
  chinCupShape.quadraticCurveTo(0.18, 0.05, 0.14, 0.06);
  chinCupShape.quadraticCurveTo(0, 0.08, -0.14, 0.06);
  chinCupShape.quadraticCurveTo(-0.18, 0.05, -0.16, -0.04);

  const chinCupExtrude = new THREE.ExtrudeGeometry(chinCupShape, {
    depth: 0.025,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.01,
    bevelThickness: 0.01
  });
  chinCupExtrude.center();
  const chinCup = new THREE.Mesh(chinCupExtrude, blackPlasticMaterial);
  chinCup.position.set(0.06, -0.81, 0.21);
  chinCup.rotation.x = 0.25;
  chinStrapGroup.add(chinCup);

  // Elastic strap tail loops on left and right
  const loopGeo = new THREE.TorusGeometry(0.025, 0.008, 8, 16);
  const leftLoop = new THREE.Mesh(loopGeo, blackPlasticMaterial);
  leftLoop.position.set(-0.35, -0.62, 0.17);
  chinStrapGroup.add(leftLoop);

  const rightLoop = new THREE.Mesh(loopGeo, blackPlasticMaterial);
  rightLoop.position.set(0.35, -0.62, 0.17);
  chinStrapGroup.add(rightLoop);

  helmetGroup.add(chinStrapGroup);

  // -------------------------------------------------------------
  // 4. INTERNAL ELECTRONICS TRAY & CHASSIS (Layer 4)
  // -------------------------------------------------------------
  const trayGroup = new THREE.Group();
  trayGroup.name = 'Layer_ElectronicsTray';

  // Sub-tray mounting baseplate for ESP32 and sensor bus
  const trayPlateGeo = new THREE.BoxGeometry(1.2, 0.03, 0.9);
  const trayPlate = new THREE.Mesh(trayPlateGeo, blackPlasticMaterial);
  trayPlate.position.set(0, 0.32, -0.35);
  trayPlate.rotation.x = -0.15;
  trayGroup.add(trayPlate);

  // Battery enclosure bay at rear nape
  const batteryBayGeo = new THREE.BoxGeometry(0.8, 0.22, 0.32);
  const batteryBay = new THREE.Mesh(batteryBayGeo, blackPlasticMaterial);
  batteryBay.position.set(0, -0.12, -0.85);
  trayGroup.add(batteryBay);

  helmetGroup.add(trayGroup);

  return helmetGroup;
}
