import React, { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

export function CarModel({ path, color, position, rotation }) {
  const { scene } = useGLTF(path);

  // Clone the scene and apply clean procedural optimization and PBR material injection
  const clonedScene = useMemo(() => {
    const clone = scene.clone();

    const internalKeywords = [
      'interior', 'seat', 'steering', 'dashboard', 'engine', 'suspension',
      'undercarriage', 'pedal', 'gear', 'console', 'panel_inner',
      'upholstery', 'caliper', 'disc_brake', 'wiper', 'exhaust_inner'
    ];

    const toRemove = [];

    // Traverse and optimize meshes fail-safely
    clone.traverse((child) => {
      if (child.isMesh) {
        try {
          const name = child.name.toLowerCase();
          const isInternal = internalKeywords.some((kw) => name.includes(kw));

          if (isInternal) {
            toRemove.push(child);
          } else {
            child.castShadow = false;
            child.receiveShadow = false;
            child.visible = true;

            const isExcluded = name.includes('glass') || name.includes('window') || name.includes('windshield') || 
                               name.includes('tire') || name.includes('rubber') || name.includes('wheel') || 
                               name.includes('light') || name.includes('led') || name.includes('lamp') || name.includes('lens') ||
                               name.includes('rim') || name.includes('spoke') || name.includes('rotor') || name.includes('brake') || name.includes('caliper');

            const isExplicitPaint = name.includes('paint') || name.includes('body') || name.includes('carpaint') || 
                                    name.includes('chassis') || name.includes('bumper') || name.includes('hood') || 
                                    name.includes('door') || name.includes('fender') || name.includes('spoiler') || 
                                    name.includes('trunk') || name.includes('wing') || name.includes('mirror') ||
                                    name.includes('shell') || name.includes('exterior');

            // Force dynamic physical paint material to the car body panel meshes (highly glossy PBR)
            if (!isExcluded && (isExplicitPaint || (!name.includes('metal') && !name.includes('chrome') && !name.includes('silver')))) {
              child.material = new THREE.MeshPhysicalMaterial({
                color: new THREE.Color(color),
                metalness: 0.6,
                roughness: 0.1,
                clearcoat: 1.0,
                clearcoatRoughness: 0.1,
                transparent: false,
                opacity: 1.0,
                depthWrite: true
              });
            }

            // Force glowing emissive headlight and taillight materials
            if (name.includes('light') || name.includes('led') || name.includes('lamp') || name.includes('lens')) {
              const glowColor = name.includes('tail') ? '#ff0000' : '#ffffff';
              child.material = new THREE.MeshStandardMaterial({
                color: new THREE.Color(glowColor),
                emissive: new THREE.Color(glowColor),
                emissiveIntensity: 5.0,
                transparent: false,
                opacity: 1.0
              });
            }

            // Ensure glass and windows are transparent and physical
            if (name.includes('glass') || name.includes('window') || name.includes('windshield')) {
              child.material = new THREE.MeshPhysicalMaterial({
                color: 0x050505,
                roughness: 0.05,
                metalness: 0.9,
                transmission: 0.9,
                transparent: true,
                opacity: 0.45,
                depthWrite: true
              });
            }

            // Shared tire material mapping
            if (name.includes('tire') || name.includes('rubber') || name.includes('wheel')) {
              child.material = new THREE.MeshStandardMaterial({
                color: 0x0f0f10,
                roughness: 0.82,
                metalness: 0.05,
                transparent: false,
                opacity: 1.0
              });
            }

            // Shared rim material mapping
            if (name.includes('rim') || name.includes('spoke') || name.includes('brake') || name.includes('rotor')) {
              child.material = new THREE.MeshStandardMaterial({
                color: 0x8f9092,
                roughness: 0.18,
                metalness: 0.95,
                transparent: false,
                opacity: 1.0
              });
            }

            // Shared chrome and exhaust metals
            if (name.includes('chrome') || name.includes('metal') || name.includes('silver') || name.includes('exhaust')) {
              child.material = new THREE.MeshStandardMaterial({
                color: 0xcccccc,
                metalness: 0.95,
                roughness: 0.15,
                transparent: false,
                opacity: 1.0
              });
            }
          }
        } catch (nodeErr) {
          console.warn('Skipped node in CarModel clone:', child.name, nodeErr);
        }
      }
    });

    // Strip hidden meshes to keep 60 FPS performance
    toRemove.forEach((child) => {
      if (child.parent) {
        child.parent.remove(child);
      }
    });

    return clone;
  }, [scene, color]);

  return (
    <primitive 
      object={clonedScene} 
      position={position} 
      rotation={rotation} 
      scale={[1, 1, 1]} 
    />
  );
}

// Preload models at the bottom to optimize asynchronous canvas streaming
useGLTF.preload('/models/ferrari.glb');
useGLTF.preload('/models/aston-martin.glb');
useGLTF.preload('/models/porsche.glb');
useGLTF.preload('/models/bmw.glb');
useGLTF.preload('/models/lamborghini.glb');
