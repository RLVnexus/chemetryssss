import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { VesselContentsItem, VesselType, ReactionResult } from '../types';
import { Activity, Thermometer, Scale, Sparkles, Flame, RotateCw, Play, Pause, RefreshCw, Hand } from 'lucide-react';
import { labAudio } from '../utils/audio';

interface Lab3DVesselProps {
  vesselType: VesselType;
  contents: VesselContentsItem[];
  temperature: number;
  pH: number;
  isHeating: boolean;
  isStirring: boolean;
  reaction: ReactionResult | null;
  hinglishMode: boolean;
  onDropChemical?: (chemicalData: any) => void;
}

export const Lab3DVessel: React.FC<Lab3DVesselProps> = ({
  vesselType,
  contents,
  temperature,
  pH,
  isHeating,
  isStirring,
  reaction,
  hinglishMode,
  onDropChemical,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [isPointerDown, setIsPointerDown] = useState<boolean>(false);
  
  // Rotation state refs for continuous interaction without re-mounting Three scene
  const rotYRef = useRef<number>(0);
  const rotXRef = useRef<number>(0.2);
  const pointerStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const prevContentsCountRef = useRef<number>(contents.length);
  const dropAnimTimerRef = useRef<number | null>(null);

  // Total volume calculation
  const totalVolume = contents.reduce((sum, item) => sum + (item.amount || 0), 0);
  const maxVolume = vesselType === 'beaker_500' ? 500 : vesselType === 'beaker_250' ? 250 : vesselType === 'flask_erlenmeyer' ? 300 : 100;
  const fillPercentage = Math.min(1.0, Math.max(0.08, totalVolume / maxVolume));

  // Determine liquid color
  let liquidHex = '#38BDF8';
  if (reaction && reaction.visuals && reaction.visuals.liquidColor) {
    liquidHex = reaction.visuals.liquidColor;
  } else if (contents.length > 0) {
    const coloredItem = contents.find((c) => c.color && c.color !== '#F8FAFC' && c.color !== '#FFFFFF' && c.color !== '#E0F2FE');
    if (coloredItem) liquidHex = coloredItem.color;
  }

  // Flame color
  let flameHex = 0x3b82f6;
  if (reaction?.visuals?.flameColor) {
    const f = reaction.visuals.flameColor.toLowerCase();
    if (f.includes('yellow')) flameHex = 0xfacc15;
    else if (f.includes('crimson') || f.includes('red')) flameHex = 0xef4444;
    else if (f.includes('green')) flameHex = 0x22c55e;
    else if (f.includes('violet') || f.includes('purple')) flameHex = 0xa855f7;
    else if (f.includes('white')) flameHex = 0xf8fafc;
  }

  // pH labels
  const getPhColor = (val: number) => {
    if (val < 3) return 'bg-rose-600 border-rose-400 text-rose-100';
    if (val < 6) return 'bg-amber-500 border-amber-300 text-amber-950';
    if (val >= 6.5 && val <= 7.5) return 'bg-emerald-500 border-emerald-300 text-emerald-950';
    if (val < 11) return 'bg-cyan-600 border-cyan-400 text-cyan-100';
    return 'bg-purple-700 border-purple-400 text-purple-100';
  };

  const getPhLabel = (val: number) => {
    if (val < 3) return hinglishMode ? 'Teekshna Acid' : 'Strong Acid';
    if (val < 6) return hinglishMode ? 'Halka Acid' : 'Weak Acid';
    if (val >= 6.5 && val <= 7.5) return hinglishMode ? 'Neutral' : 'Neutral';
    if (val < 11) return hinglishMode ? 'Halka Kshar' : 'Weak Base';
    return hinglishMode ? 'Prabal Kshar' : 'Strong Alkali';
  };

  // Detect when chemical is added/dropped for INSTANT reaction & pour effects ("dalte hi")
  useEffect(() => {
    if (contents.length > prevContentsCountRef.current) {
      // Chemical newly added!
      labAudio.playPourLiquid();
      labAudio.playGlassClink();

      if (reaction && reaction.occurs) {
        if (reaction.visuals.isExplosive) {
          labAudio.playExplosion();
        } else {
          labAudio.playBubbling();
        }
      }
    }
    prevContentsCountRef.current = contents.length;
  }, [contents.length, reaction]);

  // THREE.js Scene Setup & Animation Loop
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 500;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030712); // slate-950

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 3.2, 7.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Create Main Rotatable Scene Group (Allows 360 degree drag rotation)
    const sceneGroup = new THREE.Group();
    scene.add(sceneGroup);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    sceneGroup.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.3);
    dirLight.position.set(5, 10, 7);
    dirLight.castShadow = true;
    sceneGroup.add(dirLight);

    const pointLight = new THREE.PointLight(liquidHex, 2.0, 10);
    pointLight.position.set(0, 1, 0);
    sceneGroup.add(pointLight);

    // Lab Table Surface
    const tableGeo = new THREE.CylinderGeometry(4.5, 4.8, 0.3, 64);
    const tableMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.3,
      metalness: 0.8,
    });
    const table = new THREE.Mesh(tableGeo, tableMat);
    table.position.y = -1.65;
    table.receiveShadow = true;
    sceneGroup.add(table);

    // Hot Plate Base
    const plateGeo = new THREE.CylinderGeometry(1.6, 1.8, 0.25, 32);
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.2,
      metalness: 0.9,
    });
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.y = -1.35;
    sceneGroup.add(plate);

    // Glass Vessel Geometry
    let vesselGeo: THREE.BufferGeometry;
    let liquidGeo: THREE.BufferGeometry;
    const vesselRadius = 1.1;
    const vesselHeight = 2.4;

    if (vesselType === 'flask_erlenmeyer') {
      vesselGeo = new THREE.CylinderGeometry(0.5, 1.3, vesselHeight, 32, 1, true);
      liquidGeo = new THREE.CylinderGeometry(0.48, 1.25 * fillPercentage, vesselHeight * fillPercentage, 32);
    } else if (vesselType === 'test_tube') {
      vesselGeo = new THREE.CylinderGeometry(0.4, 0.4, 2.5, 32, 1, true);
      liquidGeo = new THREE.CylinderGeometry(0.38, 0.38, 2.3 * fillPercentage, 32);
    } else {
      // Beaker
      vesselGeo = new THREE.CylinderGeometry(vesselRadius, vesselRadius, vesselHeight, 32, 1, true);
      liquidGeo = new THREE.CylinderGeometry(vesselRadius - 0.05, vesselRadius - 0.05, vesselHeight * fillPercentage, 32);
    }

    // Glass Material
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.35,
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.9,
      ior: 1.5,
      thickness: 0.2,
      side: THREE.DoubleSide,
    });

    const vesselMesh = new THREE.Mesh(vesselGeo, glassMat);
    vesselMesh.position.y = -0.1;
    sceneGroup.add(vesselMesh);

    // Glass Bottom Base
    const bottomGeo = new THREE.CylinderGeometry(vesselRadius, vesselRadius, 0.08, 32);
    const bottomMesh = new THREE.Mesh(bottomGeo, glassMat);
    bottomMesh.position.y = -0.1 - vesselHeight / 2;
    sceneGroup.add(bottomMesh);

    // Liquid Mesh
    let liquidMesh: THREE.Mesh | null = null;
    if (totalVolume > 0) {
      const liquidMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(liquidHex),
        transparent: true,
        opacity: 0.85,
        roughness: 0.2,
        transmission: 0.5,
        clearcoat: 1.0,
      });
      liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
      liquidMesh.position.y = -0.1 - vesselHeight / 2 + (vesselHeight * fillPercentage) / 2;
      sceneGroup.add(liquidMesh);
    }

    // Precipitate Layer
    let precipitateMesh: THREE.Mesh | null = null;
    if (reaction?.visuals?.precipitateHex) {
      const precGeo = new THREE.CylinderGeometry(vesselRadius - 0.08, vesselRadius - 0.08, 0.2, 32);
      const precMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(reaction.visuals.precipitateHex),
        roughness: 0.9,
      });
      precipitateMesh = new THREE.Mesh(precGeo, precMat);
      precipitateMesh.position.y = -0.1 - vesselHeight / 2 + 0.1;
      sceneGroup.add(precipitateMesh);
    }

    // Stirring Magnet Bar
    const stirBarGeo = new THREE.BoxGeometry(0.6, 0.1, 0.1);
    const stirBarMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1 });
    const stirBar = new THREE.Mesh(stirBarGeo, stirBarMat);
    stirBar.position.y = -0.1 - vesselHeight / 2 + 0.15;
    sceneGroup.add(stirBar);

    // Bunsen Flame
    let flameMesh: THREE.Mesh | null = null;
    if (isHeating) {
      const flameGeo = new THREE.ConeGeometry(0.4, 1.2, 16);
      const flameMat = new THREE.MeshBasicMaterial({
        color: flameHex,
        transparent: true,
        opacity: 0.85,
      });
      flameMesh = new THREE.Mesh(flameGeo, flameMat);
      flameMesh.position.y = -2.1;
      sceneGroup.add(flameMesh);
    }

    // Bubbles Particles Group
    const bubblesGroup = new THREE.Group();
    const bubbleCount = (reaction?.visuals?.hasBubbles ? 35 : 0) + (isHeating ? 20 : 0);
    if (bubbleCount > 0 && totalVolume > 0) {
      for (let i = 0; i < bubbleCount; i++) {
        const pGeo = new THREE.SphereGeometry(0.03 + Math.random() * 0.04, 8, 8);
        const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 });
        const pMesh = new THREE.Mesh(pGeo, pMat);
        pMesh.position.set(
          (Math.random() - 0.5) * (vesselRadius * 1.3),
          -0.1 - vesselHeight / 2 + Math.random() * (vesselHeight * fillPercentage),
          (Math.random() - 0.5) * (vesselRadius * 1.3)
        );
        bubblesGroup.add(pMesh);
      }
      sceneGroup.add(bubblesGroup);
    }

    // Steam / Smoke Particles Group
    const smokeGroup = new THREE.Group();
    const smokeLevel = (reaction?.visuals?.smokeLevel || 0) + (temperature > 80 ? 2 : 0);
    if (smokeLevel > 0) {
      for (let i = 0; i < smokeLevel * 12; i++) {
        const sGeo = new THREE.SphereGeometry(0.06 + Math.random() * 0.08, 8, 8);
        const sMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.35 });
        const sMesh = new THREE.Mesh(sGeo, sMat);
        sMesh.position.set(
          (Math.random() - 0.5) * 0.8,
          -0.1 + (vesselHeight * fillPercentage) / 2 + Math.random() * 0.5,
          (Math.random() - 0.5) * 0.8
        );
        smokeGroup.add(sMesh);
      }
      sceneGroup.add(smokeGroup);
    }

    // Instant Drop Particle Stream Animation Group (Triggered when chemical added)
    const pourStreamGroup = new THREE.Group();
    for (let i = 0; i < 20; i++) {
      const dropGeo = new THREE.SphereGeometry(0.04, 8, 8);
      const dropMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(liquidHex), transparent: true, opacity: 0.9 });
      const dropMesh = new THREE.Mesh(dropGeo, dropMat);
      dropMesh.position.set(
        (Math.random() - 0.5) * 0.2,
        2.5 + Math.random() * 1.5,
        (Math.random() - 0.5) * 0.2
      );
      pourStreamGroup.add(dropMesh);
    }
    sceneGroup.add(pourStreamGroup);

    // Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Continuous 360 degree rotation logic
      if (autoRotate && !isPointerDown) {
        rotYRef.current += 0.008;
      }

      // Apply rotations to scene group
      sceneGroup.rotation.y = rotYRef.current;
      sceneGroup.rotation.x = rotXRef.current;

      // Stirring animation
      if (isStirring) {
        stirBar.rotation.y += 0.35;
      }

      // Flame pulse animation
      if (flameMesh) {
        flameMesh.scale.set(
          1 + Math.sin(elapsedTime * 15) * 0.12,
          1 + Math.cos(elapsedTime * 12) * 0.18,
          1 + Math.sin(elapsedTime * 15) * 0.12
        );
      }

      // Bubbles rising animation
      if (bubblesGroup.children.length > 0) {
        bubblesGroup.children.forEach((bubble) => {
          bubble.position.y += 0.025;
          if (bubble.position.y > -0.1 - vesselHeight / 2 + vesselHeight * fillPercentage) {
            bubble.position.y = -0.1 - vesselHeight / 2;
            bubble.position.x = (Math.random() - 0.5) * (vesselRadius * 1.3);
            bubble.position.z = (Math.random() - 0.5) * (vesselRadius * 1.3);
          }
        });
      }

      // Smoke / Steam rising animation
      if (smokeGroup.children.length > 0) {
        smokeGroup.children.forEach((s) => {
          s.position.y += 0.018;
          s.scale.multiplyScalar(1.008);
          if (s.position.y > 2.2) {
            s.position.y = -0.1 + (vesselHeight * fillPercentage) / 2;
            s.scale.set(1, 1, 1);
            s.position.x = (Math.random() - 0.5) * 0.8;
            s.position.z = (Math.random() - 0.5) * 0.8;
          }
        });
      }

      // Pour Stream animation
      pourStreamGroup.children.forEach((drop) => {
        drop.position.y -= 0.08;
        if (drop.position.y < -0.1 - vesselHeight / 2 + vesselHeight * fillPercentage) {
          drop.position.y = 2.5 + Math.random() * 0.5;
        }
      });

      renderer.render(scene, camera);
    };

    animate();

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (container) container.innerHTML = '';
      renderer.dispose();
    };
  }, [vesselType, contents, fillPercentage, liquidHex, isHeating, isStirring, reaction, flameHex, autoRotate, temperature, totalVolume]);

  // Orbit Drag Pointer Handlers (Allows 360 degree rotatable view)
  const handlePointerDown = (e: React.PointerEvent) => {
    setIsPointerDown(true);
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isPointerDown) return;
    const deltaX = e.clientX - pointerStartRef.current.x;
    const deltaY = e.clientY - pointerStartRef.current.y;

    rotYRef.current += deltaX * 0.008;
    rotXRef.current = Math.max(-0.6, Math.min(1.0, rotXRef.current + deltaY * 0.008));

    pointerStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = () => {
    setIsPointerDown(false);
  };

  // Drag and drop event handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    try {
      const dataStr = e.dataTransfer.getData('application/json');
      if (dataStr) {
        const parsed = JSON.parse(dataStr);
        if (onDropChemical) {
          onDropChemical(parsed);
        }
      }
    } catch (err) {
      console.warn('Drop error:', err);
    }
  };

  const handleResetView = () => {
    rotYRef.current = 0;
    rotXRef.current = 0.2;
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative w-full h-[460px] sm:h-[500px] bg-slate-950 rounded-3xl border ${
        isDragOver ? 'border-cyan-400 ring-4 ring-cyan-500/30 scale-[1.01]' : 'border-slate-800'
      } p-4 flex flex-col items-center justify-center overflow-hidden shadow-2xl transition-all duration-300 group`}
    >
      {/* 3D Canvas Mount Point with Interactive Pointer Drag Orbit Controls */}
      <div
        ref={mountRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing z-0 touch-none"
      />

      {/* DRAG & DROP PROMPT OVERLAY */}
      {isDragOver && (
        <div className="absolute inset-0 bg-cyan-950/80 backdrop-blur-md z-40 flex flex-col items-center justify-center pointer-events-none border-2 border-dashed border-cyan-400 rounded-3xl animate-in fade-in">
          <Sparkles className="w-12 h-12 text-cyan-300 animate-bounce mb-2" />
          <h3 className="text-base font-extrabold text-white uppercase tracking-wider">
            {hinglishMode ? 'Chemical Yahan Drop Karein!' : 'Drop Chemical Into 3D Vessel!'}
          </h3>
          <p className="text-xs text-cyan-200 mt-1 font-medium">
            {hinglishMode ? 'Beaker me turant mix ho jayega' : 'Instantly dispenses into the 3D lab solution'}
          </p>
        </div>
      )}

      {/* TOP DIAGNOSTIC READOUT BAR */}
      <div className="absolute top-4 inset-x-4 flex items-center justify-between z-20 gap-2 pointer-events-none">
        {/* pH Probe Display */}
        <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-2xl border backdrop-blur-md shadow-lg transition-all ${getPhColor(pH)}`}>
          <Activity className="w-4 h-4 animate-pulse" />
          <div className="text-left">
            <div className="text-[10px] font-bold tracking-wider uppercase opacity-80">pH Level</div>
            <div className="text-sm font-extrabold flex items-center space-x-1">
              <span>{pH.toFixed(1)}</span>
              <span className="text-[10px] font-medium opacity-90">({getPhLabel(pH)})</span>
            </div>
          </div>
        </div>

        {/* Temperature Probe Display */}
        <div
          className={`flex items-center space-x-2 px-3 py-1.5 rounded-2xl border backdrop-blur-md shadow-lg transition-all ${
            temperature > 80
              ? 'bg-rose-950/80 border-rose-500 text-rose-300'
              : temperature > 40
              ? 'bg-amber-950/80 border-amber-500 text-amber-300'
              : 'bg-slate-900/80 border-slate-700 text-cyan-300'
          }`}
        >
          <Thermometer className={`w-4 h-4 ${temperature > 60 ? 'animate-bounce text-rose-400' : ''}`} />
          <div className="text-left">
            <div className="text-[10px] font-bold tracking-wider uppercase opacity-80">Temp</div>
            <div className="text-sm font-extrabold">{temperature.toFixed(1)}°C</div>
          </div>
        </div>

        {/* Mass Balance Display */}
        <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-2xl border border-slate-700 bg-slate-900/80 text-slate-300 backdrop-blur-md shadow-lg">
          <Scale className="w-4 h-4 text-emerald-400" />
          <div className="text-left">
            <div className="text-[10px] font-bold tracking-wider uppercase text-slate-400">Total Vol</div>
            <div className="text-sm font-bold text-emerald-400">{totalVolume} mL</div>
          </div>
        </div>
      </div>

      {/* 3D ROTATION CONTROL FLOATING BADGE */}
      <div className="absolute top-16 left-4 z-20 flex items-center space-x-2 bg-slate-900/80 border border-slate-700/80 p-1.5 rounded-2xl backdrop-blur-md shadow-xl">
        <button
          onClick={() => setAutoRotate(!autoRotate)}
          className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
            autoRotate ? 'bg-cyan-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:text-white'
          }`}
          title="Toggle 360 Auto Rotation"
        >
          {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{autoRotate ? (hinglishMode ? 'Auto 360° On' : '360° Auto') : (hinglishMode ? 'Manual' : 'Pause')}</span>
        </button>

        <button
          onClick={handleResetView}
          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition-all"
          title="Reset 3D View"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* DRAG TO ROTATE 360 INSTRUCTION BADGE */}
      <div className="absolute bottom-16 right-4 z-20 pointer-events-none hidden sm:flex items-center space-x-2 bg-slate-900/90 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-2xl text-[11px] font-semibold backdrop-blur-md shadow-lg">
        <Hand className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
        <span>{hinglishMode ? '3D View: Drag karke 360° Ghumayein!' : '3D Orbit: Click & Drag anywhere to rotate view!'}</span>
      </div>

      {/* REACTION STATUS OVERLAY BANNER */}
      {reaction && reaction.occurs && (
        <div className="absolute bottom-4 inset-x-4 bg-slate-900/90 border border-cyan-500/50 rounded-2xl p-3 backdrop-blur-md z-30 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800">
              <Sparkles className="w-4 h-4 animate-spin" />
            </div>
            <div>
              <div className="text-xs font-bold text-cyan-300 flex items-center space-x-2">
                <span>{reaction.reactionType}</span>
                <span className="text-[10px] bg-cyan-900 text-cyan-200 px-2 py-0.5 rounded-full border border-cyan-700">
                  Active
                </span>
              </div>
              <div className="text-xs font-mono text-slate-200 font-semibold tracking-wide">
                {reaction.balancedEquation}
              </div>
            </div>
          </div>

          <div className="text-right text-[11px] font-medium text-slate-300 hidden md:block max-w-sm truncate">
            {hinglishMode ? reaction.hinglishExplanation : reaction.explanation}
          </div>
        </div>
      )}
    </div>
  );
};

