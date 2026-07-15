import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

export default function GarageScene({ activeSection, activePlateStyle, text, isLoaded, setIsLoaded }) {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const carRef = useRef(null); // Reference to the loaded Ferrari Group
  const plateTextureRef = useRef(null); // Reference to the active canvas texture object
  const tailLightRef = useRef(null); // Taillight material reference
  const redPointLightRef = useRef(null); // Glowing taillight pointlight

  // Store target coordinates for camera lerping
  const targetCamPos = useRef(new THREE.Vector3(0, 1.6, 9.5));
  const targetCamLook = useRef(new THREE.Vector3(0, 0.7, 0));
  const targetCamUp = useRef(new THREE.Vector3(0, 1, 0));

  // Front and rear plate position offsets (tuned for Ferrari SF90 bumper dimensions)
  const plateConfig = {
    frontPos: new THREE.Vector3(0, 0.22, 2.36),
    rearPos: new THREE.Vector3(0, 0.35, -2.36),
    scale: new THREE.Vector3(0.6, 0.6, 0.6)
  };

  // Helper to draw license plates dynamically onto canvas context
  const drawPlateOnCanvas = (ctx, textStr, brandIndex) => {
    const width = 512;
    const height = 256;
    ctx.clearRect(0, 0, width, height);

    const activeText = textStr || "PLATELAB";

    if (brandIndex === 2) {
      // PORSCHE STYLE: Satin Carbon
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(20, 25, width - 40, 6);
      ctx.fillRect(20, height - 31, width - 40, 6);
      ctx.font = '700 24px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PORSCHE', width / 2, 60);

      ctx.font = '800 90px "Outfit", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';

      const spacing = -6;
      let chars = activeText.split('');
      let totalWidth = 0;
      chars.forEach((c) => {
        totalWidth += ctx.measureText(c).width + spacing;
      });
      totalWidth -= spacing;

      let currentX = (width - totalWidth) / 2;
      chars.forEach((c) => {
        ctx.fillText(c, currentX + ctx.measureText(c).width / 2, height / 2 + 35);
        currentX += ctx.measureText(c).width + spacing;
      });

    } else if (brandIndex === 3) {
      // BMW STYLE: Platinum Silver
      ctx.fillStyle = '#e8e8e8';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#444444';
      const drawBolt = (x, y) => {
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 6, y);
        ctx.lineTo(x + 6, y);
        ctx.stroke();
      };
      drawBolt(30, 30);
      drawBolt(width - 30, 30);
      drawBolt(30, height - 30);
      drawBolt(width - 30, height - 30);

      ctx.save();
      ctx.translate(width / 2, height / 2 + 25);
      ctx.scale(1.2, 1.0);
      ctx.font = '900 80px "Space Grotesk", sans-serif';
      ctx.fillStyle = '#000000';
      ctx.textAlign = 'center';
      ctx.fillText(activeText, 0, 0);
      ctx.restore();

    } else if (brandIndex === 1) {
      // ASTON MARTIN STYLE: Vintage Cream
      ctx.fillStyle = '#fbf9f0';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 4;
      ctx.strokeRect(12, 12, width - 24, height - 24);
      ctx.strokeStyle = '#aaaaaa';
      ctx.lineWidth = 1;
      ctx.strokeRect(20, 20, width - 40, height - 40);

      ctx.font = 'italic 400 32px "Cinzel", serif';
      ctx.fillStyle = '#7a1212';
      ctx.textAlign = 'center';
      ctx.fillText('California', width / 2, 55);

      ctx.font = '700 85px "Cinzel", serif';
      ctx.fillStyle = '#111111';
      ctx.textAlign = 'center';
      ctx.fillText(activeText, width / 2, height / 2 + 40);

    } else if (brandIndex === 0) {
      // FERRARI STYLE: Obsidian Black
      ctx.fillStyle = '#0f0f0f';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 3;
      ctx.strokeRect(10, 10, width - 20, height - 20);

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      const len = 30;
      ctx.beginPath(); ctx.moveTo(10, 10 + len); ctx.lineTo(10, 10); ctx.lineTo(10 + len, 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(width - 10, 10 + len); ctx.lineTo(width - 10, 10); ctx.lineTo(width - 10 - len, 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, height - 10 - len); ctx.lineTo(10, height - 10); ctx.lineTo(10 + len, height - 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(width - 10, height - 10 - len); ctx.lineTo(width - 10, height - 10); ctx.lineTo(width - 10 - len, height - 10); ctx.stroke();

      ctx.font = '800 20px "Syncopate", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText('MARANELLO', width / 2, 45);

      ctx.font = 'italic 900 80px "Outfit", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(activeText, width / 2, height / 2 + 35);

    } else {
      // LAMBORGHINI STYLE: Stealth Bull
      ctx.fillStyle = '#181818';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#222222';
      ctx.lineWidth = 2;
      for (let i = 0; i < width; i += 8) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, height); ctx.stroke();
      }
      for (let j = 0; j < height; j += 8) {
        ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(width, j); ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 2;
      ctx.strokeRect(15, 15, width - 30, height - 30);

      ctx.font = '700 16px "Syncopate", sans-serif';
      ctx.fillStyle = '#777777';
      ctx.textAlign = 'left';
      ctx.fillText('LP-744', 35, 45);
      ctx.textAlign = 'right';
      ctx.fillText('BULL.IND', width - 35, 45);

      ctx.font = '800 85px "Syncopate", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(activeText, width / 2, height / 2 + 35);
    }
  };

  // Redraw canvas dynamic plate texture whenever state text or style index changes
  useEffect(() => {
    if (plateTextureRef.current) {
      const { canvas, texture, material } = plateTextureRef.current;
      const ctx = canvas.getContext('2d');
      drawPlateOnCanvas(ctx, text, activePlateStyle);
      texture.needsUpdate = true;
      if (material) {
        material.needsUpdate = true;
      }
    }
  }, [text, activePlateStyle, isLoaded]);

  // Calculate and update camera targets based on scroll section index and mobile aspect ratios
  const updateCameraTargets = () => {
    const isMobile = window.innerWidth < 768;
    const aspect = window.innerWidth / window.innerHeight;

    if (cameraRef.current) {
      cameraRef.current.fov = isMobile ? 45 : 55; // Narrow FOV on mobile to eliminate wide angle warping
      cameraRef.current.updateProjectionMatrix();
    }

    if (activeSection === 0) {
      // Section 1: Hero
      const targetZ = isMobile ? (3.3 / aspect) : 2.9;
      const targetX = isMobile ? (1.3 * aspect) : 1.35;
      targetCamPos.current.set(targetX, isMobile ? 0.50 : 0.45, targetZ);
      targetCamLook.current.set(0.0, 0.22, 2.1);
      targetCamUp.current.set(0, 1, 0);
    } else if (activeSection === 1) {
      // Section 2: Customizer - Front license plate focus
      if (isMobile) {
        // Dynamically scale Z distance and Y offsets based on aspect ratio to prevent clipping / over-zooming
        const targetZ = 2.36 + (1.2 / aspect);
        const targetY = 0.35 + (0.08 / aspect);
        const lookAtY = 0.22 + (0.05 / aspect);
        targetCamPos.current.set(0, targetY, targetZ);
        targetCamLook.current.set(0, lookAtY, 2.36);
        targetCamUp.current.set(0, 1, 0);
      } else {
        // Centered camera focused on the front bumper plate, fitting nicely in the center gap between left and right sidebar cards
        targetCamPos.current.set(0.0, 0.55, 3.8);
        targetCamLook.current.set(0.0, 0.35, 2.36);
        targetCamUp.current.set(0, 1, 0);
      }
    } else if (activeSection === 2) {
      // Section 3: Specs - Three-quarter front high angle
      if (isMobile) {
        // Scale both X and Z components by aspect ratio to preserve the 42-degree perspective angle
        const factor = 0.85 / aspect;
        targetCamPos.current.set(3.4 * factor, 2.2, 3.8 * factor);
        targetCamLook.current.set(0, 0.4, 0.8);
        targetCamUp.current.set(0, 1, 0);
      } else {
        targetCamPos.current.set(3.4, 2.2, 3.8);
        targetCamLook.current.set(0, 0.4, 0.8);
        targetCamUp.current.set(0, 1, 0);
      }
    } else if (activeSection === 3) {
      // Section 4: Reviews - Flank view showing silhouette reflections
      if (isMobile) {
        // Scale both X and Z components by aspect ratio to preserve the flank perspective angle
        const factor = 0.85 / aspect;
        targetCamPos.current.set(2.9 * factor, 0.9, 2.9 * factor);
        targetCamLook.current.set(-0.2, 0.3, 0);
        targetCamUp.current.set(0, 1, 0);
      } else {
        targetCamPos.current.set(2.9, 0.9, 2.9);
        targetCamLook.current.set(-0.2, 0.3, 0);
        targetCamUp.current.set(0, 1, 0);
      }
    } else if (activeSection === 4) {
      // Section 5: Footer - Rear bumper license plate focus
      if (isMobile) {
        // Dynamically scale Z distance and Y offsets based on aspect ratio to prevent clipping / over-zooming on rear plate focus
        const targetZ = -2.36 - (1.2 / aspect);
        const targetY = 0.35 + (0.08 / aspect);
        const lookAtY = 0.22 + (0.05 / aspect);
        targetCamPos.current.set(0, targetY, targetZ);
        targetCamLook.current.set(0, lookAtY, -2.36);
        targetCamUp.current.set(0, 1, 0);
      } else {
        targetCamPos.current.set(0, 1.75, -5.0);
        targetCamLook.current.set(0, 0.35, -2.36);
        targetCamUp.current.set(0, 1, 0);
      }
    }
  };

  // Re-run camera targeting updates when active section changes
  useEffect(() => {
    if (!isLoaded || !carRef.current) return;
    updateCameraTargets();
  }, [activeSection, activePlateStyle, isLoaded]);

  // Main setup effect - handles mounting lifecycle, Draco loader loading, envmaps, and lighting
  useEffect(() => {
    let isMounted = true;
    
    // Clear out refs on mount to guarantee a clean state (fixes Strict Mode double mount race condition)
    carRef.current = null;
    plateTextureRef.current = null;
    tailLightRef.current = null;
    redPointLightRef.current = null;

    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth || 800;
    const height = container.clientHeight || window.innerHeight || 600;

    // 1. SCENE CREATION & VOLUMETRIC FOG
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x040406);
    scene.fog = new THREE.FogExp2(0x040406, 0.08); // Volumetric foggy atmosphere
    sceneRef.current = scene;

    // 2. CAMERA INITIALIZATION
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    camera.position.set(0, 14, 23);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // 3. RENDERER SETUP WITH OPTIMIZATIONS
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, precision: 'mediump', powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); // Cap pixel ratio to save framerate
    renderer.shadowMap.enabled = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.8; // Moody dark-theme physical exposure
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. LOW-INTENSITY STUDIO SOFTBOX ENVIRONMENT MAP GENERATOR
    // Emits outlines and edge highlights without overilluminating the car body panels
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    const emissiveMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });

    // Large overhead softbox card
    const topSoftbox = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), emissiveMat);
    topSoftbox.rotation.x = Math.PI / 2;
    topSoftbox.position.set(0, 12, 0);
    envScene.add(topSoftbox);

    // Left flank glowing strip panel
    const leftSoftbox = new THREE.Mesh(new THREE.PlaneGeometry(6, 24), emissiveMat);
    leftSoftbox.position.set(-12, 5, 0);
    leftSoftbox.rotation.y = Math.PI / 2;
    envScene.add(leftSoftbox);

    // Right flank glowing strip panel
    const rightSoftbox = leftSoftbox.clone();
    rightSoftbox.position.set(12, 5, 0);
    rightSoftbox.rotation.y = -Math.PI / 2;
    envScene.add(rightSoftbox);

    // Bumper softbox front
    const frontSoftbox = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), emissiveMat);
    frontSoftbox.position.set(0, 4, 15);
    frontSoftbox.rotation.y = Math.PI;
    envScene.add(frontSoftbox);

    // Bumper softbox rear
    const rearSoftbox = frontSoftbox.clone();
    rearSoftbox.position.set(0, 4, -15);
    rearSoftbox.rotation.y = 0;
    envScene.add(rearSoftbox);

    const envTarget = pmremGenerator.fromScene(envScene);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.12; // Dim environment reflections globally (0.05 - 0.15)
    pmremGenerator.dispose();

    // 5. CINEMATIC WAREHOUSE SURROUNDINGS
    // Procedural noise concrete wall texture
    const createConcreteTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(0, 0, 512, 512);
      // Generate noise specs
      for (let i = 0; i < 8000; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const size = Math.random() * 1.5;
        const gray = Math.floor(Math.random() * 8) + 6;
        ctx.fillStyle = `rgb(${gray}, ${gray}, ${gray})`;
        ctx.fillRect(x, y, size, size);
      }
      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(16, 8);
      return texture;
    };

    const wallTex = createConcreteTexture();
    const warehouseGeo = new THREE.BoxGeometry(40, 16, 40);
    const warehouseMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.95,
      metalness: 0.05,
      side: THREE.BackSide
    });
    const warehouse = new THREE.Mesh(warehouseGeo, warehouseMat);
    warehouse.position.set(0, 8, 0);
    scene.add(warehouse);

    // GLOSSY CONCRETE FLOOR: highly reflective dark plane catching spotlight reflections
    const floorGeo = new THREE.PlaneGeometry(50, 50);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x030305, // Dark obsidian floor
      roughness: 0.15, // Smooth reflections
      metalness: 0.9   // High metalness reflections
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.01;
    scene.add(floor);

    // 6. LOW INTENSITY AMBIENT LIGHTS
    const ambientLight = new THREE.AmbientLight(0x0a0c10, 0.1); // Drastically dim ambient light
    scene.add(ambientLight);

    const topSoftLight = new THREE.DirectionalLight(0xcfd7e3, 0.06); // Subtle overhead fill
    topSoftLight.position.set(0, 18, 0);
    scene.add(topSoftLight);

    // 7. KEY SPOTLIGHT SETUP
    const frontSpotLight = new THREE.SpotLight(0xffffff, 85.0, 9, Math.PI / 6, 0.85, 2.0);
    frontSpotLight.position.set(1.2, 3.0, 3.8); // Bumper spotlight front-right
    frontSpotLight.penumbra = 0.85;
    frontSpotLight.decay = 2.0;
    frontSpotLight.target.position.set(0, 0.25, 2.36);
    scene.add(frontSpotLight);
    scene.add(frontSpotLight.target);

    // Overhead spotlights (Highly dimmed for cinematic contrast)
    const overheadSpot = new THREE.SpotLight(0xffffff, 2.0, 15, Math.PI / 3, 0.6, 2.0);
    overheadSpot.position.set(0, 9.0, 0);
    overheadSpot.target.position.set(0, 0.4, 0);
    scene.add(overheadSpot);
    scene.add(overheadSpot.target);

    // 8. GLTF + DRACO LOADING PIPELINE
    const initScene = async () => {
      const gltfLoader = new GLTFLoader();
      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
      gltfLoader.setDRACOLoader(dracoLoader);

      const modelPath = '/models/ferrari.glb';

      try {
        const gltf = await gltfLoader.loadAsync(modelPath);
        
        // Prevent setting state if double-mount lifecycle disposed this scene already
        if (!isMounted) {
          dracoLoader.dispose();
          return;
        }

        const loadedCar = gltf.scene;
        loadedCar.scale.set(1.0, 1.0, 1.0);

        // Delete hidden internal chassis components to optimize WebGL pipeline
        const internalKeywords = [
          'interior', 'seat', 'steering', 'dashboard', 'engine', 'suspension',
          'undercarriage', 'pedal', 'gear', 'console', 'panel_inner',
          'upholstery', 'caliper', 'disc_brake', 'wiper', 'exhaust_inner'
        ];
        const toRemove = [];

        loadedCar.traverse((child) => {
          if (child.isMesh) {
            const nameLower = child.name.toLowerCase();
            const isInternal = internalKeywords.some((kw) => nameLower.includes(kw));

            if (isInternal) {
              toRemove.push(child);
            } else {
              child.castShadow = false;
              child.receiveShadow = false;
              child.visible = true;
              if (child.material) {
                // Outlines & edge highlights on paint materials
                child.material.envMapIntensity = 0.12;
              }
            }
          }
        });

        toRemove.forEach((child) => {
          if (child.parent) {
            child.parent.remove(child);
          }
        });

        const carGroup = new THREE.Group();
        carGroup.add(loadedCar);

        // Cheap Drop Shadow plane
        const shadowMat = new THREE.MeshBasicMaterial({
          color: 0x000000,
          transparent: true,
          opacity: 0.65,
          depthWrite: false
        });
        const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 4.5), shadowMat);
        shadowMesh.rotation.x = -Math.PI / 2;
        shadowMesh.position.set(0, 0.015, 0);
        carGroup.add(shadowMesh);

        // ATTACH REAL-TIME DYNAMIC LICENSE PLATES
        const plateWidth = 0.75;
        const plateHeight = 0.375;

        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        drawPlateOnCanvas(ctx, text, activePlateStyle);

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;

        const plateMat = new THREE.MeshStandardMaterial({
          map: texture,
          roughness: 0.16,
          metalness: 0.85,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
          envMapIntensity: 0.12
        });

        const plateGeo = new THREE.PlaneGeometry(plateWidth, plateHeight);

        // Front License Plate
        const frontPlate = new THREE.Mesh(plateGeo, plateMat);
        frontPlate.position.copy(plateConfig.frontPos);
        frontPlate.scale.copy(plateConfig.scale);
        carGroup.add(frontPlate);

        // Rear License Plate
        const rearPlate = new THREE.Mesh(plateGeo, plateMat);
        rearPlate.position.copy(plateConfig.rearPos);
        rearPlate.scale.copy(plateConfig.scale);
        rearPlate.rotation.y = Math.PI;
        carGroup.add(rearPlate);

        // Keep reference of the texture and canvas object to update on text typing
        plateTextureRef.current = { canvas, texture, material: plateMat };



        // Subtle rear red point light
        const redLight = new THREE.PointLight(0xff0000, 0.05, 6, 1.2);
        redLight.position.set(0, 0.42, -2.6);
        carGroup.add(redLight);
        redPointLightRef.current = redLight;

        scene.add(carGroup);
        carRef.current = carGroup;

        setIsLoaded(true);
        updateCameraTargets();

      } catch (err) {
        console.error("Failed to load glb model, rendering premium procedural fallback:", err);

        if (!isMounted) {
          dracoLoader.dispose();
          return;
        }

        // PROCEDURAL FALLBACK CAR MODEL (Sleek sports car chassis shell, not blocky boxes)
        const carGroup = new THREE.Group();

        // Sleek metallic red paint shell
        const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xd1001c, metalness: 0.95, roughness: 0.15, clearcoat: 1.0, envMapIntensity: 0.12 });
        const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x050505, roughness: 0.05, transmission: 0.9, transparent: true, opacity: 0.5, envMapIntensity: 0.12 });

        // Base Chassis
        const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.35, 4.4), bodyMat);
        chassis.position.y = 0.32;
        carGroup.add(chassis);

        // Cabin Dome
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.45, 2.1), glassMat);
        cabin.position.set(0, 0.70, -0.1);
        carGroup.add(cabin);

        // Wheels
        const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.3, 16);
        const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.8 });
        const addWheel = (x, z) => {
          const w = new THREE.Mesh(wheelGeo, wheelMat);
          w.rotation.z = Math.PI / 2;
          w.position.set(x, 0.38, z);
          carGroup.add(w);
        };
        addWheel(-0.95, 1.4);
        addWheel(0.95, 1.4);
        addWheel(-0.95, -1.4);
        addWheel(0.95, -1.4);

        // Attach dynamic plates to fallback
        const plateWidth = 0.75;
        const plateHeight = 0.375;
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        drawPlateOnCanvas(ctx, text, activePlateStyle);
        const texture = new THREE.CanvasTexture(canvas);
        const plateMat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.16, metalness: 0.85, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, envMapIntensity: 0.12 });
        const plateGeo = new THREE.PlaneGeometry(plateWidth, plateHeight);

        const frontPlate = new THREE.Mesh(plateGeo, plateMat);
        frontPlate.position.copy(plateConfig.frontPos);
        frontPlate.scale.copy(plateConfig.scale);
        carGroup.add(frontPlate);

        const rearPlate = new THREE.Mesh(plateGeo, plateMat);
        rearPlate.position.copy(plateConfig.rearPos);
        rearPlate.scale.copy(plateConfig.scale);
        rearPlate.rotation.y = Math.PI;
        carGroup.add(rearPlate);

        plateTextureRef.current = { canvas, texture, material: plateMat };

        scene.add(carGroup);
        carRef.current = carGroup;

        setIsLoaded(true);
        updateCameraTargets();
      } finally {
        dracoLoader.dispose();
      }
    };

    initScene();

    // RESIZE EVENT HANDLER
    const handleResize = () => {
      if (!isMounted) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      updateCameraTargets(); // Shift targets dynamically on viewport resize
    };
    window.addEventListener('resize', handleResize);

    // ANIMATION & RENDERING LOOP
    let animationFrameId;
    const currentCamPos = new THREE.Vector3().copy(camera.position);
    const currentCamLook = new THREE.Vector3(0, 0, 0);
    const currentCamUp = new THREE.Vector3(0, 1, 0);

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Camera coordinates LERP updates (snappy cinematic transitions)
      const lerpSpeed = 0.08;

      if (currentCamPos.distanceTo(targetCamPos.current) > 0.002) {
        currentCamPos.lerp(targetCamPos.current, lerpSpeed);
      } else {
        currentCamPos.copy(targetCamPos.current);
      }

      if (currentCamLook.distanceTo(targetCamLook.current) > 0.002) {
        currentCamLook.lerp(targetCamLook.current, lerpSpeed);
      } else {
        currentCamLook.copy(targetCamLook.current);
      }

      if (currentCamUp.distanceTo(targetCamUp.current) > 0.002) {
        currentCamUp.lerp(targetCamUp.current, lerpSpeed);
      } else {
        currentCamUp.copy(targetCamUp.current);
      }

      camera.position.copy(currentCamPos);
      camera.up.copy(currentCamUp);
      camera.lookAt(currentCamLook);

      // Dynamic light intensity changes when moving to active sections
      const lightsIntensity = activeSection === 4 ? 6.5 : 0.05;
      const tailLightColor = activeSection === 4 ? new THREE.Color(16, 0, 0) : new THREE.Color(0.18, 0, 0);

      const ambientIntensity = activeSection === 4 ? 0.08 : 0.1;
      const topLightIntensity = activeSection === 4 ? 0.03 : 0.06;

      ambientLight.intensity = THREE.MathUtils.lerp(ambientLight.intensity, ambientIntensity, 0.08);
      topSoftLight.intensity = THREE.MathUtils.lerp(topSoftLight.intensity, topLightIntensity, 0.08);

      if (tailLightRef.current) {
        tailLightRef.current.color.copy(tailLightColor);
      }

      if (redPointLightRef.current) {
        redPointLightRef.current.intensity = THREE.MathUtils.lerp(redPointLightRef.current.intensity, lightsIntensity, 0.08);
      }

      renderer.render(scene, camera);
    };
    animate();

    // UNMOUNT CLEANUP
    return () => {
      isMounted = false;
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      
      if (rendererRef.current && rendererRef.current.domElement) {
        container.removeChild(rendererRef.current.domElement);
      }

      // Dispose all geometry and materials to free up VRAM
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((mat) => mat.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
    };
  }, []); // Empty dependencies ensures this only runs ONCE on mounting

  return <div ref={containerRef} className="webgl-canvas" />;
}
