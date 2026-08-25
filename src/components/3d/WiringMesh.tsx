import * as THREE from 'three';
import { ComponentPlacement } from '../../types/helmet';
import { WIRING_CONNECTIONS } from '../../data/wiringData';

export function createWiringMeshGroup(
  placements: ComponentPlacement[],
  explodedProgress = 0
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'WiringSystem';

  // Map of componentId to its current effective 3D position
  const compPosMap: Record<number, THREE.Vector3> = {};
  placements.forEach(p => {
    if (p.visible) {
      const basePos = new THREE.Vector3(...p.position);
      const explodedVec = new THREE.Vector3(...p.explodedOffset).multiplyScalar(explodedProgress);
      compPosMap[p.componentId] = basePos.add(explodedVec);
    }
  });

  WIRING_CONNECTIONS.forEach((conn) => {
    const fromPos = compPosMap[conn.fromComponentId];
    const toPos = compPosMap[conn.toComponentId];

    if (!fromPos || !toPos) return;

    // Calculate natural curved sag/routing spline between points
    const midPoint = new THREE.Vector3().addVectors(fromPos, toPos).multiplyScalar(0.5);
    // Slight downward or inward routing sag
    midPoint.y -= 0.08;

    const curve = new THREE.CatmullRomCurve3([
      fromPos.clone(),
      midPoint,
      toPos.clone()
    ]);

    const tubeGeo = new THREE.TubeGeometry(curve, 20, 0.012, 8, false);
    const wireMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(conn.color),
      roughness: 0.4,
      metalness: 0.2,
      emissive: new THREE.Color(conn.color),
      emissiveIntensity: 0.35
    });

    const wireMesh = new THREE.Mesh(tubeGeo, wireMat);
    wireMesh.userData = {
      wireId: conn.id,
      description: conn.description,
      signalType: conn.signalType,
      color: conn.color
    };
    group.add(wireMesh);

    // Terminal Solder Joint Beads
    const beadGeo = new THREE.SphereGeometry(0.02, 10, 8);
    const beadMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });

    const bead1 = new THREE.Mesh(beadGeo, beadMat);
    bead1.position.copy(fromPos);
    group.add(bead1);

    const bead2 = new THREE.Mesh(beadGeo, beadMat);
    bead2.position.copy(toPos);
    group.add(bead2);
  });

  return group;
}

/**
 * Creates dashed exploded leader lines connecting disassembled layers to their home positions
 */
export function createExplodedLeaderLines(
  placements: ComponentPlacement[],
  progress: number
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'ExplodedLeaderLines';

  if (progress < 0.05) return group;

  const lineMat = new THREE.LineDashedMaterial({
    color: 0x38bdf8,
    dashSize: 0.05,
    gapSize: 0.03,
    linewidth: 1,
    transparent: true,
    opacity: Math.min(progress * 1.5, 0.85)
  });

  placements.forEach(p => {
    if (!p.visible) return;

    const origin = new THREE.Vector3(...p.position);
    const current = origin.clone().add(new THREE.Vector3(...p.explodedOffset).multiplyScalar(progress));

    const points = [origin, current];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(geometry, lineMat);
    line.computeLineDistances();
    group.add(line);

    // Anchor Point Sphere
    const anchorGeo = new THREE.SphereGeometry(0.015, 8, 8);
    const anchorMat = new THREE.MeshBasicMaterial({ color: 0x0284c7 });
    const anchor = new THREE.Mesh(anchorGeo, anchorMat);
    anchor.position.copy(origin);
    group.add(anchor);
  });

  return group;
}
