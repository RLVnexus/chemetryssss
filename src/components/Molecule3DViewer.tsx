import React, { useRef, useEffect, useState } from 'react';
import { Box, Layers, RotateCw, Image as ImageIcon, Sparkles, ZoomIn, Eye } from 'lucide-react';

interface Molecule3DViewerProps {
  formula: string;
  name: string;
  imageUrl?: string;
  structure3D?: string;
  hinglishMode?: boolean;
}

// Simple pre-configured 3D atom positions for common chemical formulas
const MOLECULAR_STRUCTURES_3D: Record<
  string,
  { atoms: { x: number; y: number; z: number; color: string; radius: number; element: string }[]; bonds: [number, number][] }
> = {
  H2O: {
    atoms: [
      { x: 0, y: 0, z: 0, color: '#EF4444', radius: 18, element: 'O' }, // Oxygen
      { x: -28, y: 22, z: 10, color: '#F8FAFC', radius: 12, element: 'H' }, // Hydrogen
      { x: 28, y: 22, z: -10, color: '#F8FAFC', radius: 12, element: 'H' }, // Hydrogen
    ],
    bonds: [
      [0, 1],
      [0, 2],
    ],
  },
  HCl: {
    atoms: [
      { x: -20, y: 0, z: 0, color: '#10B981', radius: 22, element: 'Cl' },
      { x: 25, y: 0, z: 0, color: '#F8FAFC', radius: 12, element: 'H' },
    ],
    bonds: [[0, 1]],
  },
  H2SO4: {
    atoms: [
      { x: 0, y: 0, z: 0, color: '#F59E0B', radius: 20, element: 'S' }, // Sulfur
      { x: 0, y: -35, z: 0, color: '#EF4444', radius: 16, element: 'O' },
      { x: 0, y: 35, z: 0, color: '#EF4444', radius: 16, element: 'O' },
      { x: -35, y: 0, z: 15, color: '#EF4444', radius: 16, element: 'O' },
      { x: 35, y: 0, z: -15, color: '#EF4444', radius: 16, element: 'O' },
      { x: -50, y: 20, z: 20, color: '#F8FAFC', radius: 10, element: 'H' },
      { x: 50, y: -20, z: -20, color: '#F8FAFC', radius: 10, element: 'H' },
    ],
    bonds: [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [3, 5],
      [4, 6],
    ],
  },
  HNO3: {
    atoms: [
      { x: 0, y: 0, z: 0, color: '#3B82F6', radius: 18, element: 'N' },
      { x: -28, y: -18, z: 0, color: '#EF4444', radius: 15, element: 'O' },
      { x: 28, y: -18, z: 0, color: '#EF4444', radius: 15, element: 'O' },
      { x: 0, y: 32, z: 0, color: '#EF4444', radius: 15, element: 'O' },
      { x: 0, y: 52, z: 12, color: '#F8FAFC', radius: 10, element: 'H' },
    ],
    bonds: [
      [0, 1],
      [0, 2],
      [0, 3],
      [3, 4],
    ],
  },
  NaOH: {
    atoms: [
      { x: -25, y: 0, z: 0, color: '#8B5CF6', radius: 20, element: 'Na' },
      { x: 10, y: 0, z: 0, color: '#EF4444', radius: 16, element: 'O' },
      { x: 35, y: 0, z: 0, color: '#F8FAFC', radius: 11, element: 'H' },
    ],
    bonds: [
      [0, 1],
      [1, 2],
    ],
  },
  NaCl: {
    atoms: [
      { x: -20, y: -15, z: -15, color: '#8B5CF6', radius: 18, element: 'Na+' },
      { x: 20, y: 15, z: 15, color: '#10B981', radius: 22, element: 'Cl-' },
    ],
    bonds: [[0, 1]],
  },
  CuSO4: {
    atoms: [
      { x: -30, y: 0, z: 0, color: '#06B6D4', radius: 20, element: 'Cu' },
      { x: 20, y: 0, z: 0, color: '#F59E0B', radius: 18, element: 'S' },
      { x: 20, y: -30, z: 0, color: '#EF4444', radius: 14, element: 'O' },
      { x: 20, y: 30, z: 0, color: '#EF4444', radius: 14, element: 'O' },
      { x: 45, y: 0, z: 15, color: '#EF4444', radius: 14, element: 'O' },
      { x: -5, y: 0, z: -15, color: '#EF4444', radius: 14, element: 'O' },
    ],
    bonds: [
      [0, 5],
      [1, 2],
      [1, 3],
      [1, 4],
      [1, 5],
    ],
  },
  AgNO3: {
    atoms: [
      { x: -35, y: 0, z: 0, color: '#E2E8F0', radius: 20, element: 'Ag' },
      { x: 15, y: 0, z: 0, color: '#3B82F6', radius: 16, element: 'N' },
      { x: 15, y: -25, z: 0, color: '#EF4444', radius: 14, element: 'O' },
      { x: 15, y: 25, z: 0, color: '#EF4444', radius: 14, element: 'O' },
      { x: 38, y: 0, z: 0, color: '#EF4444', radius: 14, element: 'O' },
    ],
    bonds: [
      [0, 1],
      [1, 2],
      [1, 3],
      [1, 4],
    ],
  },
  CH3COOH: {
    atoms: [
      { x: -30, y: 0, z: 0, color: '#64748B', radius: 18, element: 'C' },
      { x: 15, y: 0, z: 0, color: '#64748B', radius: 18, element: 'C' },
      { x: 25, y: -25, z: 0, color: '#EF4444', radius: 15, element: 'O' },
      { x: 30, y: 25, z: 0, color: '#EF4444', radius: 15, element: 'O' },
      { x: 50, y: 25, z: 0, color: '#F8FAFC', radius: 10, element: 'H' },
      { x: -45, y: -20, z: 10, color: '#F8FAFC', radius: 10, element: 'H' },
      { x: -45, y: 20, z: 10, color: '#F8FAFC', radius: 10, element: 'H' },
      { x: -30, y: 0, z: -25, color: '#F8FAFC', radius: 10, element: 'H' },
    ],
    bonds: [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
      [0, 5],
      [0, 6],
      [0, 7],
    ],
  },
  NH3: {
    atoms: [
      { x: 0, y: -10, z: 0, color: '#3B82F6', radius: 20, element: 'N' },
      { x: -25, y: 20, z: 15, color: '#F8FAFC', radius: 11, element: 'H' },
      { x: 25, y: 20, z: 15, color: '#F8FAFC', radius: 11, element: 'H' },
      { x: 0, y: 20, z: -25, color: '#F8FAFC', radius: 11, element: 'H' },
    ],
    bonds: [
      [0, 1],
      [0, 2],
      [0, 3],
    ],
  },
};

export const Molecule3DViewer: React.FC<Molecule3DViewerProps> = ({
  formula,
  name,
  imageUrl,
  structure3D,
  hinglishMode = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [viewMode, setViewMode] = useState<'3d' | 'real' | 'wikipedia'>('3d');
  const [rotX, setRotX] = useState<number>(0.3);
  const [rotY, setRotY] = useState<number>(0.5);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Fallback molecular 3D model generator if formula not in predefined list
  const getStructure = () => {
    if (MOLECULAR_STRUCTURES_3D[formula]) {
      return MOLECULAR_STRUCTURES_3D[formula];
    }
    // Generic cluster model
    return {
      atoms: [
        { x: 0, y: 0, z: 0, color: '#3B82F6', radius: 22, element: formula.slice(0, 2) },
        { x: -28, y: -20, z: 15, color: '#EF4444', radius: 15, element: 'O' },
        { x: 28, y: -20, z: -15, color: '#F59E0B', radius: 15, element: 'S' },
        { x: 0, y: 32, z: 0, color: '#F8FAFC', radius: 12, element: 'H' },
      ],
      bonds: [
        [0, 1],
        [0, 2],
        [0, 3],
      ],
    };
  };

  // Render 3D molecule onto Canvas
  useEffect(() => {
    if (viewMode !== '3d' || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let autoAngle = rotY;

    const render = () => {
      if (!isDragging) {
        autoAngle += 0.008;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const struct = getStructure();

      const radX = rotX;
      const radY = autoAngle;

      // Rotate coordinates in 3D space
      const projectedAtoms = struct.atoms.map((atom) => {
        // Rotate around Y axis
        let x1 = atom.x * Math.cos(radY) - atom.z * Math.sin(radY);
        let z1 = atom.x * Math.sin(radY) + atom.z * Math.cos(radY);

        // Rotate around X axis
        let y2 = atom.y * Math.cos(radX) - z1 * Math.sin(radX);
        let z2 = atom.y * Math.sin(radX) + z1 * Math.cos(radX);

        // Perspective scale factor
        const perspective = 300;
        const scale = perspective / (perspective + z2);

        return {
          ...atom,
          projX: centerX + x1 * scale,
          projY: centerY + y2 * scale,
          scale,
          z2,
        };
      });

      // Sort atoms by depth (z2) for 3D painter's algorithm
      projectedAtoms.sort((a, b) => a.z2 - b.z2);

      // Draw 3D bonds (cylinders)
      struct.bonds.forEach(([i1, i2]) => {
        const a1 = projectedAtoms.find((a) => a === projectedAtoms[i1]) || projectedAtoms[i1];
        const a2 = projectedAtoms.find((a) => a === projectedAtoms[i2]) || projectedAtoms[i2];

        if (a1 && a2) {
          ctx.beginPath();
          ctx.moveTo(a1.projX, a1.projY);
          ctx.lineTo(a2.projX, a2.projY);
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 6 * ((a1.scale + a2.scale) / 2);
          ctx.stroke();

          // Highlight center of bond
          ctx.beginPath();
          ctx.moveTo(a1.projX, a1.projY);
          ctx.lineTo(a2.projX, a2.projY);
          ctx.strokeStyle = '#94A3B8';
          ctx.lineWidth = 2 * ((a1.scale + a2.scale) / 2);
          ctx.stroke();
        }
      });

      // Draw 3D atom spheres with specular highlight
      projectedAtoms.forEach((atom) => {
        const radius = atom.radius * atom.scale;

        // Radial gradient for 3D sphere illusion
        const grad = ctx.createRadialGradient(
          atom.projX - radius * 0.3,
          atom.projY - radius * 0.3,
          radius * 0.1,
          atom.projX,
          atom.projY,
          radius
        );
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.3, atom.color);
        grad.addColorStop(1, '#090D16');

        ctx.beginPath();
        ctx.arc(atom.projX, atom.projY, radius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Atom Symbol Label
        ctx.fillStyle = atom.color === '#F8FAFC' || atom.color === '#E2E8F0' ? '#0F172A' : '#FFFFFF';
        ctx.font = `bold ${Math.max(10, Math.floor(12 * atom.scale))}px monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(atom.element, atom.projX, atom.projY);
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animId);
  }, [viewMode, rotX, rotY, isDragging, formula]);

  // Pointer / Mouse / Touch Drag Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;
    setRotY((prev) => prev + deltaX * 0.01);
    setRotX((prev) => prev + deltaY * 0.01);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    const deltaX = e.touches[0].clientX - dragStart.x;
    const deltaY = e.touches[0].clientY - dragStart.y;
    setRotY((prev) => prev + deltaX * 0.01);
    setRotX((prev) => prev + deltaY * 0.01);
    setDragStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3 flex flex-col space-y-3 relative overflow-hidden group">
      {/* Header & Mode Selector */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 rounded-lg bg-cyan-950 border border-cyan-700 flex items-center justify-center text-cyan-400">
            <Box className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-white uppercase tracking-wider">{formula}</span>
            <span className="text-[10px] text-slate-400 block font-mono">{name}</span>
          </div>
        </div>

        {/* Mode Toggle Buttons */}
        <div className="flex items-center space-x-1 bg-slate-900 border border-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setViewMode('3d')}
            className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center space-x-1 transition-all ${
              viewMode === '3d' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <RotateCw className="w-3 h-3" />
            <span>3D Model</span>
          </button>

          {imageUrl && (
            <button
              onClick={() => setViewMode('real')}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center space-x-1 transition-all ${
                viewMode === 'real' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              <ImageIcon className="w-3 h-3" />
              <span>Wikipedia Photo</span>
            </button>
          )}

          {structure3D && (
            <button
              onClick={() => setViewMode('wikipedia')}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center space-x-1 transition-all ${
                viewMode === 'wikipedia' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>3D Wiki</span>
            </button>
          )}
        </div>
      </div>

      {/* DISPLAY AREA */}
      <div
        className="w-full h-44 bg-slate-900/90 rounded-xl border border-slate-800 flex items-center justify-center relative overflow-hidden cursor-grab active:cursor-grabbing touch-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUp}
      >
        {viewMode === '3d' && (
          <>
            <canvas ref={canvasRef} width={280} height={176} className="w-full h-full object-contain" />
            <div className="absolute bottom-2 right-2 text-[9px] text-slate-300 bg-slate-950/90 px-2 py-0.5 rounded-full border border-slate-800 pointer-events-none font-mono flex items-center space-x-1">
              <span>🖱️ Drag to rotate 3D</span>
            </div>
          </>
        )}

        {viewMode === 'real' && imageUrl && (
          <div className="relative w-full h-full group">
            <img
              src={imageUrl}
              alt={name}
              className="w-full h-full object-cover rounded-xl transition-transform duration-300 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
            <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center text-[10px] text-slate-200">
              <span className="font-bold bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800">
                Wikipedia Real Sample
              </span>
              <span className="text-amber-400 font-mono font-bold">Original Image</span>
            </div>
          </div>
        )}

        {viewMode === 'wikipedia' && structure3D && (
          <div className="relative w-full h-full flex items-center justify-center p-2 bg-slate-950">
            <img
              src={structure3D}
              alt={`${formula} 3D structure`}
              className="max-h-full max-w-full object-contain filter drop-shadow-[0_0_12px_rgba(59,130,246,0.3)]"
              referrerPolicy="no-referrer"
            />
            <div className="absolute bottom-2 left-2 text-[10px] text-purple-300 font-bold bg-purple-950/80 px-2 py-0.5 rounded border border-purple-800">
              Wikimedia 3D Molecular Structure
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
