import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { 
  ComponentPlacement, 
  ComponentSpec, 
  DisplayMode, 
  HelmetViewMode, 
  SafetyTelemetry,
  HelmetSafetyThresholds,
  DEFAULT_SAFETY_THRESHOLDS
} from '../../types/helmet';
import { createHelmetGroup } from './HelmetModel';
import { createComponentMesh } from './Component3D';
import { createWiringMeshGroup, createExplodedLeaderLines } from './WiringMesh';
import { getComponentLiveTelemetry, ComponentLiveTelemetry } from '../../utils/componentTelemetry';
import { Activity, AlertTriangle, ShieldCheck, Zap, Layers, Sparkles } from 'lucide-react';

export interface ScreenLabelData {
  id: string;
  componentId: number;
  name: string;
  x: number;
  y: number;
  visible: boolean;
  isSelected: boolean;
  status: 'safe' | 'caution' | 'danger';
  metricLabel: string;
  metricValue: string;
  metricUnit: string;
  statusText: string;
  safetyRole: string;
  secondarySnippet: string;
  thresholdPct?: number;
}

interface HelmetCanvasProps {
  placements: ComponentPlacement[];
  specs: ComponentSpec[];
  selectedComponentId: number | null;
  displayMode: DisplayMode;
  viewMode: HelmetViewMode;
  showLabels: boolean;
  isAutoRotating: boolean;
  telemetry: SafetyTelemetry;
  thresholds?: HelmetSafetyThresholds;
  onSelectComponent: (componentId: number | null) => void;
  onUpdatePlacement?: (placement: ComponentPlacement) => void;
}

export const HelmetCanvas: React.FC<HelmetCanvasProps> = ({
  placements,
  specs,
  selectedComponentId,
  displayMode,
  viewMode,
  showLabels,
  isAutoRotating,
  telemetry,
  thresholds = DEFAULT_SAFETY_THRESHOLDS,
  onSelectComponent,
  onUpdatePlacement
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Sync state refs for animation loop
  const placementsRef = useRef(placements);
  const telemetryRef = useRef(telemetry);
  const thresholdsRef = useRef(thresholds);
  const selectedComponentIdRef = useRef(selectedComponentId);
  const showLabelsRef = useRef(showLabels);

  useEffect(() => {
    placementsRef.current = placements;
    telemetryRef.current = telemetry;
    thresholdsRef.current = thresholds;
    selectedComponentIdRef.current = selectedComponentId;
    showLabelsRef.current = showLabels;
  }, [placements, telemetry, thresholds, selectedComponentId, showLabels]);

  // Three.js internal references
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const helmetGroupRef = useRef<THREE.Group | null>(null);
  const componentsGroupRef = useRef<THREE.Group | null>(null);
  const wiringGroupRef = useRef<THREE.Group | null>(null);
  const leaderLinesGroupRef = useRef<THREE.Group | null>(null);

  // Animation & Interaction state
  const explodedProgressRef = useRef<number>(displayMode === 'exploded' ? 1 : 0);
  const targetExplodedProgressRef = useRef<number>(displayMode === 'exploded' ? 1 : 0);
  const cameraTargetPosRef = useRef<THREE.Vector3>(new THREE.Vector3(2.4, 1.8, 2.4));
  const cameraLookAtRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0.2, 0));
  const currentLookAtRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0.2, 0));

  // Pointer drag controls state
  const isDraggingRef = useRef(false);
  const isPanningRef = useRef(false);
  const prevPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const sphericalRef = useRef<THREE.Spherical>(new THREE.Spherical(3.8, Math.PI / 3, Math.PI / 4));
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const pointerRef = useRef<THREE.Vector2>(new THREE.Vector2());

  // Screen label projection coordinates state
  const [screenLabels, setScreenLabels] = useState<ScreenLabelData[]>([]);
  const [hoveredLabelId, setHoveredLabelId] = useState<number | null>(null);

  // -------------------------------------------------------------
  // CAMERA VIEW PRESETS
  // -------------------------------------------------------------
  const setCameraView = useCallback((mode: HelmetViewMode) => {
    if (!cameraRef.current) return;

    let targetRadius = 3.8;
    let targetPhi = Math.PI / 3;
    let targetTheta = Math.PI / 4;
    let targetCenter = new THREE.Vector3(0, 0.2, 0);

    switch (mode) {
      case 'front':
        targetPhi = Math.PI / 2.05;
        targetTheta = 0;
        targetCenter.set(0, 0.1, 0);
        break;
      case 'rear':
        targetPhi = Math.PI / 2.05;
        targetTheta = Math.PI;
        targetCenter.set(0, 0.1, 0);
        break;
      case 'left':
        targetPhi = Math.PI / 2.05;
        targetTheta = -Math.PI / 2;
        targetCenter.set(0, 0.1, 0);
        break;
      case 'right':
        targetPhi = Math.PI / 2.05;
        targetTheta = Math.PI / 2;
        targetCenter.set(0, 0.1, 0);
        break;
      case 'top':
        targetPhi = 0.02;
        targetTheta = 0;
        targetCenter.set(0, 0, 0);
        break;
      case 'bottom':
        targetPhi = Math.PI - 0.05;
        targetTheta = 0;
        targetCenter.set(0, 0, 0);
        break;
      case 'inside':
        targetRadius = 2.4;
        targetPhi = Math.PI * 0.75;
        targetTheta = Math.PI * 0.2;
        targetCenter.set(0, 0.35, 0);
        break;
      case 'isometric':
      default:
        targetRadius = 3.8;
        targetPhi = Math.PI / 3;
        targetTheta = Math.PI / 4;
        targetCenter.set(0, 0.2, 0);
        break;
    }

    sphericalRef.current.radius = targetRadius;
    sphericalRef.current.phi = targetPhi;
    sphericalRef.current.theta = targetTheta;
    cameraLookAtRef.current.copy(targetCenter);
  }, []);

  // Update camera on viewMode prop change
  useEffect(() => {
    setCameraView(viewMode);
  }, [viewMode, setCameraView]);

  // Update target exploded progress
  useEffect(() => {
    targetExplodedProgressRef.current = displayMode === 'exploded' ? 1.0 : 0.0;
  }, [displayMode]);

  // -------------------------------------------------------------
  // INITIALIZE THREE.JS SCENE
  // -------------------------------------------------------------
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = null; // Transparent background to blend with modern dark/light CSS canvas

    // Camera
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.setFromSpherical(sphericalRef.current);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    rendererRef.current = renderer;

    // Studio Lighting for High-Gloss White Helmet Presentation
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    // Key Light for crisp highlights on the top ridges and white HDPE shell
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
    keyLight.position.set(4, 9, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.bias = -0.0001;
    scene.add(keyLight);

    // Front-Fill Light
    const frontFillLight = new THREE.DirectionalLight(0xf1f5f9, 1.6);
    frontFillLight.position.set(0, 3, 6);
    scene.add(frontFillLight);

    // Lateral Fill Light for specular gloss on side ridges and accessory slots
    const fillLight = new THREE.DirectionalLight(0xbae6fd, 1.2);
    fillLight.position.set(-6, 4, -3);
    scene.add(fillLight);

    // Top Specular Highlight Spot
    const topSpot = new THREE.SpotLight(0xffffff, 3.2, 20, Math.PI / 4, 0.4);
    topSpot.position.set(0, 8, 2);
    scene.add(topSpot);

    // Rim Light
    const rimLight = new THREE.DirectionalLight(0xe0f2fe, 1.8);
    rimLight.position.set(0, -4, -5);
    scene.add(rimLight);

    // Subtle Under-Brim Glow to illuminate chin strap and suspension webbing
    const underLight = new THREE.PointLight(0xffffff, 1.0, 8);
    underLight.position.set(0, -1.0, 0.2);
    scene.add(underLight);

    // Shadow Catcher Ground Plane
    const shadowPlaneGeo = new THREE.PlaneGeometry(8, 8);
    const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.25 });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.4;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Groups Container
    const componentsGroup = new THREE.Group();
    componentsGroup.name = 'AllComponents';
    scene.add(componentsGroup);
    componentsGroupRef.current = componentsGroup;

    // Render loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Auto rotation
      if (isAutoRotating && !isDraggingRef.current) {
        sphericalRef.current.theta += 0.005;
      }

      // Smooth camera position interpolation
      const targetPos = new THREE.Vector3().setFromSpherical(sphericalRef.current).add(cameraLookAtRef.current);
      camera.position.lerp(targetPos, 0.08);
      currentLookAtRef.current.lerp(cameraLookAtRef.current, 0.08);
      camera.lookAt(currentLookAtRef.current);

      // Smooth exploded progress interpolation
      const explodedDelta = (targetExplodedProgressRef.current - explodedProgressRef.current) * 0.08;
      explodedProgressRef.current += explodedDelta;

      // Update exploded positions for helmet shell layers
      if (helmetGroupRef.current) {
        const outerShell = helmetGroupRef.current.getObjectByName('Layer_OuterShell');
        const suspension = helmetGroupRef.current.getObjectByName('Layer_Suspension');
        const chinStrap = helmetGroupRef.current.getObjectByName('Layer_ChinStrap');
        const tray = helmetGroupRef.current.getObjectByName('Layer_ElectronicsTray');

        if (outerShell) outerShell.position.y = explodedProgressRef.current * 0.9;
        if (suspension) suspension.position.y = -explodedProgressRef.current * 0.65;
        if (chinStrap) chinStrap.position.y = -explodedProgressRef.current * 0.95;
        if (tray) tray.position.y = explodedProgressRef.current * 0.2;
      }

      // Update exploded positions for component models
      if (componentsGroupRef.current) {
        componentsGroupRef.current.children.forEach((child) => {
          const compId = child.userData.componentId;
          const placement = placements.find(p => p.componentId === compId);
          if (placement) {
            const basePos = new THREE.Vector3(...placement.position);
            const offsetVec = new THREE.Vector3(...placement.explodedOffset).multiplyScalar(explodedProgressRef.current);
            child.position.copy(basePos.add(offsetVec));
          }
        });
      }

      // Project 3D labels to 2D screen coordinates with LIVE SAFETY TELEMETRY
      if (showLabelsRef.current && cameraRef.current && containerRef.current) {
        const labels: ScreenLabelData[] = [];
        const contW = containerRef.current.clientWidth;
        const contH = containerRef.current.clientHeight;

        placementsRef.current.forEach(p => {
          if (!p.visible) return;
          const basePos = new THREE.Vector3(...p.position);
          const offsetVec = new THREE.Vector3(...p.explodedOffset).multiplyScalar(explodedProgressRef.current);
          const worldPos = basePos.add(offsetVec);

          // Project to Normalized Device Coordinates (-1 to +1)
          const ndc = worldPos.clone().project(camera);

          // Check if in front of camera
          if (ndc.z < 1.0) {
            const screenX = (ndc.x * 0.5 + 0.5) * contW;
            const screenY = (-(ndc.y * 0.5) + 0.5) * contH;
            const liveTel = getComponentLiveTelemetry(p.componentId, telemetryRef.current, thresholdsRef.current);

            labels.push({
              id: p.id,
              componentId: p.componentId,
              name: p.name,
              x: screenX,
              y: screenY,
              visible: true,
              isSelected: selectedComponentIdRef.current === p.componentId,
              status: liveTel.status,
              metricLabel: liveTel.primaryMetric.label,
              metricValue: liveTel.primaryMetric.value,
              metricUnit: liveTel.primaryMetric.unit,
              statusText: liveTel.statusText,
              safetyRole: liveTel.safetyRole,
              secondarySnippet: liveTel.secondaryMetrics[0] ? `${liveTel.secondaryMetrics[0].label}: ${liveTel.secondaryMetrics[0].value}` : '',
              thresholdPct: liveTel.thresholdComparison?.percentage
            });
          }
        });
        setScreenLabels(labels);
      } else {
        setScreenLabels([]);
      }

      renderer.render(scene, camera);
    };

    animate();

    // Resize observer
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(containerRef.current);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      renderer.dispose();
    };
  }, []);

  // -------------------------------------------------------------
  // UPDATE HELMET MODEL AND DISPLAY MODES
  // -------------------------------------------------------------
  useEffect(() => {
    if (!sceneRef.current) return;

    // Remove existing helmet if present
    if (helmetGroupRef.current) {
      sceneRef.current.remove(helmetGroupRef.current);
    }

    const helmetGroup = createHelmetGroup(displayMode);
    sceneRef.current.add(helmetGroup);
    helmetGroupRef.current = helmetGroup;
  }, [displayMode]);

  // -------------------------------------------------------------
  // REBUILD PLACED COMPONENTS IN 3D
  // -------------------------------------------------------------
  useEffect(() => {
    if (!sceneRef.current || !componentsGroupRef.current) return;

    // Clear existing component meshes
    while (componentsGroupRef.current.children.length > 0) {
      componentsGroupRef.current.remove(componentsGroupRef.current.children[0]);
    }

    placements.forEach((placement) => {
      if (!placement.visible) return;

      const spec = specs.find(s => s.id === placement.componentId);
      if (!spec) return;

      const compMesh = createComponentMesh(spec, placement, {
        pm25: telemetry.pm25,
        temp: telemetry.temperature,
        hr: telemetry.heartRate
      });

      compMesh.position.set(placement.position[0], placement.position[1], placement.position[2]);
      compMesh.rotation.set(placement.rotation[0], placement.rotation[1], placement.rotation[2]);
      compMesh.scale.set(placement.scale[0], placement.scale[1], placement.scale[2]);

      // Highlight halo if selected
      const halo = compMesh.getObjectByName('SelectionHalo');
      if (halo) {
        halo.visible = selectedComponentId === placement.componentId;
      }

      componentsGroupRef.current?.add(compMesh);
    });
  }, [placements, specs, selectedComponentId, telemetry]);

  // -------------------------------------------------------------
  // REBUILD WIRING & LEADER LINES
  // -------------------------------------------------------------
  useEffect(() => {
    if (!sceneRef.current) return;

    if (wiringGroupRef.current) {
      sceneRef.current.remove(wiringGroupRef.current);
      wiringGroupRef.current = null;
    }

    if (leaderLinesGroupRef.current) {
      sceneRef.current.remove(leaderLinesGroupRef.current);
      leaderLinesGroupRef.current = null;
    }

    if (displayMode === 'wiring') {
      const wiringGroup = createWiringMeshGroup(placements, explodedProgressRef.current);
      sceneRef.current.add(wiringGroup);
      wiringGroupRef.current = wiringGroup;
    }

    if (displayMode === 'exploded') {
      const leaderLines = createExplodedLeaderLines(placements, 1.0);
      sceneRef.current.add(leaderLines);
      leaderLinesGroupRef.current = leaderLines;
    }
  }, [displayMode, placements]);

  // -------------------------------------------------------------
  // MOUSE & TOUCH EVENT HANDLERS (ORBIT, PAN, ZOOM, RAYCAST)
  // -------------------------------------------------------------
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true;
    isPanningRef.current = e.button === 2 || e.shiftKey; // Right click or shift-click for pan
    prevPointerRef.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;

    const deltaX = e.clientX - prevPointerRef.current.x;
    const deltaY = e.clientY - prevPointerRef.current.y;
    prevPointerRef.current = { x: e.clientX, y: e.clientY };

    if (isPanningRef.current) {
      // Pan camera target
      const panSpeed = 0.003 * sphericalRef.current.radius;
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cameraRef.current?.quaternion || new THREE.Quaternion());
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cameraRef.current?.quaternion || new THREE.Quaternion());

      cameraLookAtRef.current.addScaledVector(right, -deltaX * panSpeed);
      cameraLookAtRef.current.addScaledVector(up, deltaY * panSpeed);
    } else {
      // Orbit rotation
      const rotateSpeed = 0.005;
      sphericalRef.current.theta -= deltaX * rotateSpeed;
      sphericalRef.current.phi = Math.max(0.05, Math.min(Math.PI - 0.05, sphericalRef.current.phi - deltaY * rotateSpeed));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = false;
    isPanningRef.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const zoomSpeed = 0.0015;
    sphericalRef.current.radius = Math.max(1.2, Math.min(10.0, sphericalRef.current.radius + e.deltaY * zoomSpeed));
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!containerRef.current || !cameraRef.current || !componentsGroupRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerRef.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycasterRef.current.setFromCamera(pointerRef.current, cameraRef.current);
    const intersects = raycasterRef.current.intersectObjects(componentsGroupRef.current.children, true);

    if (intersects.length > 0) {
      let targetObj: THREE.Object3D | null = intersects[0].object;
      while (targetObj && !targetObj.userData.componentId) {
        targetObj = targetObj.parent;
      }
      if (targetObj && targetObj.userData.componentId) {
        onSelectComponent(targetObj.userData.componentId);
        return;
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full select-none overflow-hidden bg-radial from-slate-900 via-slate-950 to-[#05070a]"
      id="viewport-3d-container"
    >
      {/* Three.js WebGL Canvas */}
      <canvas
        ref={canvasRef}
        id="smartshield-webgl-canvas"
        className="w-full h-full cursor-grab active:cursor-grabbing block touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
        onClick={handleClick}
        onContextMenu={(e) => e.preventDefault()}
      />

      {/* 3D Dynamic Floating Labels & Live Telemetry Overlay */}
      {showLabels && screenLabels.map((lbl) => {
        const isHovered = hoveredLabelId === lbl.componentId;
        const isFocus = lbl.isSelected || isHovered;

        const statusBg = lbl.status === 'danger'
          ? 'bg-red-950/90 text-red-300 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]'
          : lbl.status === 'caution'
          ? 'bg-amber-950/90 text-amber-300 border-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.4)]'
          : lbl.isSelected
          ? 'bg-[#1c1e22] text-[#f27d26] border-[#f27d26] shadow-[0_0_15px_rgba(242,125,38,0.4)]'
          : 'bg-[#121417]/90 text-gray-200 border-[#2a2d32] hover:border-[#f27d26] hover:bg-[#1a1d22]';

        const dotColor = lbl.status === 'danger'
          ? 'bg-red-500 animate-ping'
          : lbl.status === 'caution'
          ? 'bg-amber-400 animate-pulse'
          : 'bg-emerald-400';

        return (
          <div
            key={lbl.id}
            id={`label-pin-container-${lbl.componentId}`}
            style={{
              transform: `translate(${lbl.x}px, ${lbl.y}px) translate(-50%, -100%)`,
              transition: 'transform 0.04s linear'
            }}
            className="absolute pointer-events-auto z-20 flex flex-col items-center"
            onMouseEnter={() => setHoveredLabelId(lbl.componentId)}
            onMouseLeave={() => setHoveredLabelId(null)}
          >
            {/* Expanded 3D Telemetry HUD on Selection/Hover */}
            {isFocus && (
              <div 
                id={`hud-expanded-${lbl.componentId}`}
                className="mb-1.5 p-2 rounded-lg bg-[#0e1013]/95 border border-[#3a3f48] shadow-2xl backdrop-blur-md w-52 text-[10px] font-mono text-gray-200 pointer-events-auto animate-in fade-in zoom-in-95 duration-150"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b border-[#242830] pb-1 mb-1.5">
                  <div className="flex items-center gap-1 font-bold text-white uppercase truncate">
                    <span className="text-[#f27d26]">#{lbl.componentId}</span>
                    <span className="truncate">{lbl.name}</span>
                  </div>
                  <span className={`text-[8px] font-bold px-1 py-0.2 rounded border ${
                    lbl.status === 'danger' 
                      ? 'bg-red-900/60 text-red-300 border-red-700' 
                      : lbl.status === 'caution' 
                      ? 'bg-amber-900/60 text-amber-300 border-amber-700' 
                      : 'bg-emerald-900/40 text-emerald-300 border-emerald-700'
                  }`}>
                    {lbl.status.toUpperCase()}
                  </span>
                </div>

                {/* Primary Metric Reading */}
                <div className="flex items-center justify-between py-1 px-1.5 bg-[#17191e] rounded border border-[#262a32] mb-1.5">
                  <span className="text-gray-400 text-[9px] uppercase">{lbl.metricLabel}</span>
                  <span className="text-sm font-bold text-white font-mono">
                    {lbl.metricValue} <span className="text-[10px] text-gray-400 font-normal">{lbl.metricUnit !== 'Nominal' ? lbl.metricUnit : ''}</span>
                  </span>
                </div>

                {/* Threshold Gauge Bar if numeric */}
                {lbl.thresholdPct !== undefined && (
                  <div className="mb-1.5">
                    <div className="flex justify-between text-[8px] text-gray-400 mb-0.5">
                      <span>Condition: <strong className={lbl.status === 'danger' ? 'text-red-400' : lbl.status === 'caution' ? 'text-amber-400' : 'text-emerald-400'}>{lbl.statusText}</strong></span>
                      <span>{Math.round(lbl.thresholdPct)}%</span>
                    </div>
                    <div className="w-full bg-[#1e2229] h-1.5 rounded-full overflow-hidden border border-[#2c313a]">
                      <div 
                        className={`h-full transition-all duration-300 ${
                          lbl.status === 'danger' ? 'bg-red-500' : lbl.status === 'caution' ? 'bg-amber-400' : 'bg-emerald-400'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(8, lbl.thresholdPct))}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Secondary Telemetry Snippet */}
                {lbl.secondarySnippet && (
                  <div className="text-[8.5px] text-gray-400 bg-[#14161a] px-1.5 py-0.5 rounded border border-[#23272f] truncate">
                    {lbl.secondarySnippet}
                  </div>
                )}
              </div>
            )}

            {/* Main Interactive Floating Pin Button */}
            <button
              id={`label-pin-${lbl.componentId}`}
              onClick={(e) => {
                e.stopPropagation();
                onSelectComponent(lbl.componentId);
              }}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium border shadow-lg backdrop-blur-md transition-all ${statusBg} ${
                lbl.isSelected ? 'scale-110 ring-2 ring-[#f27d26] ring-offset-2 ring-offset-[#0c0d0f]' : 'hover:scale-105'
              }`}
            >
              {/* Pulsing Status Dot */}
              <span className="relative flex h-2 w-2 shrink-0">
                <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${dotColor}`} />
                <span className={`relative inline-flex rounded-full h-2 w-2 ${lbl.status === 'danger' ? 'bg-red-500' : lbl.status === 'caution' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
              </span>

              {/* Pin Name & Telemetry Value */}
              <span className="font-bold shrink-0">#{lbl.componentId}</span>
              <span className="truncate max-w-[80px] text-gray-300">{lbl.name.split(' ')[0]}</span>
              <span className="px-1 py-0.2 rounded-xs bg-black/40 text-white font-bold border border-white/10 shrink-0">
                {lbl.metricValue}
              </span>
            </button>
          </div>
        );
      })}

      {/* Axis & Navigation Orientation Widget (Bottom Left) */}
      <div className="absolute bottom-4 left-4 pointer-events-none flex flex-col gap-1 text-[11px] font-mono text-slate-400 bg-slate-900/80 backdrop-blur-md px-3 py-2 rounded-lg border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-slate-200">SmartShield 3D Engine</span>
        </div>
        <div className="text-[10px] text-slate-500">
          Rotate: Left Drag | Pan: Right Drag | Zoom: Scroll
        </div>
      </div>
    </div>
  );
};
