"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CAMPAIGN_MEDIA, getLiquidHexForMood } from "@/lib/editorialMedia";
import { cn } from "@/lib/utils";

interface PerfumeBottle3DProps {
  name?: string;
  subtitle?: string;
  volume?: string;
  atmosphere?: string;
  collectionSlug?: string;
  className?: string;
  interactive?: boolean;
  labelVariant?: "dark" | "ivory";
}

function createEtchedLabelTexture(
  THREE: typeof import("three"),
  name: string,
  subtitle: string,
  volume: string,
  labelVariant: "dark" | "ivory",
  logoImg?: HTMLImageElement | null
) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const isDark = labelVariant === "dark";
  ctx.clearRect(0, 0, 512, 640);

  // Authentic oval medallion silhouette matching the real LÉVANIA bottle label
  const cx = 256;
  const cy = 320;
  const rx = 216;
  const ry = 276;

  // Paper medallion fill
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = isDark ? "rgba(14, 12, 10, 0.96)" : "rgba(248, 244, 236, 0.97)";
  ctx.fill();
  ctx.clip();

  // Subtle concentric oxblood / antique brass double border rings
  ctx.strokeStyle = isDark ? "rgba(196, 164, 106, 0.88)" : "rgba(106, 29, 46, 0.8)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx - 10, ry - 10, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = isDark ? "rgba(196, 164, 106, 0.42)" : "rgba(148, 118, 64, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx - 22, ry - 22, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Top ornate emblem
  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, 178, 68, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(logoImg, cx - 72, 106, 144, 144);
    ctx.restore();
    ctx.strokeStyle = isDark ? "rgba(196, 164, 106, 0.55)" : "rgba(106, 29, 46, 0.3)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, 178, 70, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = isDark ? "#C4A46A" : "#6A1D2E";
    ctx.font = "400 58px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("L S", cx, 200);
  }

  // House wordmark
  ctx.fillStyle = isDark ? "#F4F0E8" : "#6A1D2E";
  ctx.font = "500 50px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("LÉVANIA", cx, 310);

  // Subtle ornament hairline
  ctx.strokeStyle = isDark ? "rgba(196, 164, 106, 0.6)" : "rgba(148, 118, 64, 0.65)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 88, 334);
  ctx.lineTo(cx + 88, 334);
  ctx.stroke();

  // Fragrance Name — auto-fit & smartly wrap so long titles never clip mid-word
  const rawName = (name || "Onde d'Or").trim();
  ctx.fillStyle = isDark ? "#DEC694" : "#1D1715";
  const maxWidth = 310;
  let fontSize = 32;
  ctx.font = `italic ${fontSize}px Georgia, serif`;
  if (ctx.measureText(rawName).width <= maxWidth) {
    ctx.fillText(rawName, cx, 386);
  } else {
    const words = rawName.split(/\s+/);
    let line1 = "";
    let line2 = "";
    for (const w of words) {
      if (!line2 && ctx.measureText((line1 ? line1 + " " : "") + w).width <= maxWidth) {
        line1 = line1 ? line1 + " " + w : w;
      } else {
        line2 = line2 ? line2 + " " + w : w;
      }
    }
    fontSize = 25;
    ctx.font = `italic ${fontSize}px Georgia, serif`;
    if (ctx.measureText(line1).width > maxWidth || ctx.measureText(line2).width > maxWidth) {
      fontSize = 21;
      ctx.font = `italic ${fontSize}px Georgia, serif`;
    }
    if (line2) {
      ctx.fillText(line1, cx, 376);
      ctx.fillText(line2.length > 24 ? line2.slice(0, 22) + "…" : line2, cx, 406);
    } else {
      ctx.fillText(line1.slice(0, 24), cx, 386);
    }
  }

  // Subtitle
  const cleanSub = (subtitle || "Extrait de Parfum").slice(0, 28);
  ctx.fillStyle = isDark ? "rgba(244, 240, 232, 0.72)" : "rgba(75, 68, 61, 0.85)";
  ctx.font = "400 15px sans-serif";
  ctx.fillText(cleanSub, cx, 444);

  // Origin & volume
  ctx.fillStyle = isDark ? "rgba(196, 164, 106, 0.9)" : "rgba(106, 29, 46, 0.85)";
  ctx.font = "600 14px sans-serif";
  ctx.fillText(`PARFUMS  •  ${volume}`, cx, 488);

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function PerfumeBottle3D({
  name = "Onde d'Or",
  subtitle = "Extrait de Parfum",
  volume = "100 ml",
  atmosphere = "LUXE",
  collectionSlug = "signature",
  className,
  interactive = true,
  labelVariant = "ivory",
}: PerfumeBottle3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // Refs to smoothly interpolate mood color changes without tearing down WebGL context
  const liquidMatRef = useRef<any>(null);
  const rimLightRef = useRef<any>(null);
  const labelMatRef = useRef<any>(null);
  const threeRef = useRef<typeof import("three") | null>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const triggerSprayRef = useRef<(() => void) | null>(null);
  const [isSpraying, setIsSpraying] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let disposed = false;
    let rafId = 0;
    let renderer: any;
    let cleanupEvents = () => {};

    const init = async () => {
      try {
        const THREE = await import("three");
        if (disposed || !containerRef.current) return;
        threeRef.current = THREE;

        // Check WebGL capability
        const testCanvas = document.createElement("canvas");
        const gl =
          testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
        if (!gl) {
          setWebglFailed(true);
          return;
        }

        const width = container.clientWidth || 420;
        const height = container.clientHeight || 540;

        const isMobileTouch =
          window.innerWidth < 1024 ||
          window.matchMedia("(pointer: coarse)").matches;

        renderer = new THREE.WebGLRenderer({
          antialias: !isMobileTouch,
          alpha: true,
          powerPreference: isMobileTouch ? "low-power" : "high-performance",
        });
        renderer.setSize(width, height);
        renderer.setPixelRatio(
          Math.min(window.devicePixelRatio || 1, isMobileTouch ? 1.25 : 2)
        );
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.18;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        container.innerHTML = "";
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();

        // Procedural Studio Softbox Environment (zero external network fetches)
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envScene = new THREE.Scene();
        envScene.background = new THREE.Color(0x090807);

        const addSoftbox = (
          x: number,
          y: number,
          z: number,
          w: number,
          h: number,
          color: number,
          intensity: number
        ) => {
          const mat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(color).multiplyScalar(intensity),
            side: THREE.DoubleSide,
          });
          const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
          mesh.position.set(x, y, z);
          mesh.lookAt(0, 0, 0);
          envScene.add(mesh);
        };

        addSoftbox(-5, 3, 4, 2.2, 8, 0xfff3dc, 3.2);
        addSoftbox(5, 2, 3, 1.4, 7, 0xd8c398, 2.6);
        addSoftbox(0, 7, 1, 8, 3, 0xffffff, 2.2);
        addSoftbox(0, -1, -6, 6, 8, 0xc4a46a, 1.8);
        addSoftbox(0, -5, 2, 10, 4, 0x443222, 1.0);

        const envRT = pmrem.fromScene(envScene, 0.04);
        scene.environment = envRT.texture;
        pmrem.dispose();

        const aspect = width / height;
        const camera = new THREE.PerspectiveCamera(30, aspect, 0.1, 100);
        const fitDistance = aspect < 0.85 ? 10.6 : aspect < 1.15 ? 9.6 : 9.1;
        camera.position.set(0, 0.14, fitDistance);

        // Lights
        const ambient = new THREE.AmbientLight(0xfff5e4, 0.45);
        scene.add(ambient);

        const keyLight = new THREE.DirectionalLight(0xffe9c7, 2.4);
        keyLight.position.set(4, 5, 5);
        scene.add(keyLight);

        const mood = getLiquidHexForMood(atmosphere, collectionSlug);
        const rimLight = new THREE.PointLight(new THREE.Color(mood.rim), 18, 20);
        rimLight.position.set(-3.8, 1.2, -2.5);
        scene.add(rimLight);
        rimLightRef.current = rimLight;

        const warmFill = new THREE.PointLight(0xd4a45a, 9, 14);
        warmFill.position.set(2.5, -2.2, 3);
        scene.add(warmFill);

        // Bottle Root Group
        const bottleGroup = new THREE.Group();
        bottleGroup.position.set(0, -0.04, 0);
        scene.add(bottleGroup);

        // 1. Iconic Louis Vuitton Imagination / Marc Newson Apothecary Cylinder Profile
        // Slender straight cylinder + heavy flat glass base + smooth domed shoulder + narrow neck
        const glassPoints = [
          // Heavy solid flat base with crisp slight bevel
          new THREE.Vector2(0.0, -1.78),
          new THREE.Vector2(0.76, -1.78),
          new THREE.Vector2(0.84, -1.73),
          new THREE.Vector2(0.87, -1.64),
          // Tall clean vertical cylinder wall
          new THREE.Vector2(0.88, -1.45),
          new THREE.Vector2(0.88, 0.18),
          // Smooth domed apothecary shoulder curve (LV Imagination signature)
          new THREE.Vector2(0.865, 0.36),
          new THREE.Vector2(0.81, 0.54),
          new THREE.Vector2(0.71, 0.70),
          new THREE.Vector2(0.57, 0.82),
          new THREE.Vector2(0.41, 0.90),
          new THREE.Vector2(0.32, 0.96),
          // Narrow crisp vertical glass neck
          new THREE.Vector2(0.31, 1.06),
          new THREE.Vector2(0.31, 1.28),
          // Inner neck & wall thickness returning down to heavy base punt
          new THREE.Vector2(0.25, 1.28),
          new THREE.Vector2(0.25, 0.98),
          new THREE.Vector2(0.35, 0.84),
          new THREE.Vector2(0.55, 0.70),
          new THREE.Vector2(0.71, 0.48),
          new THREE.Vector2(0.78, 0.18),
          new THREE.Vector2(0.78, -1.26),
          new THREE.Vector2(0.74, -1.36),
          new THREE.Vector2(0.62, -1.42),
          // Subtle concave optical punt
          new THREE.Vector2(0.0, -1.40),
        ];

        const glassGeo = new THREE.LatheGeometry(glassPoints, 84);
        // Crystal-clear studio glass using Fresnel-like clearcoat + envMap reflections
        // so the nested liquid core, meniscus wave, and dip tube shine through clearly
        const glassMat = new THREE.MeshPhysicalMaterial({
          color: 0xf7f3eb,
          metalness: 0.06,
          roughness: 0.035,
          ior: 1.54,
          reflectivity: 1.0,
          clearcoat: 1.0,
          clearcoatRoughness: 0.025,
          transparent: true,
          opacity: 0.24,
          depthWrite: false,
          side: THREE.FrontSide,
          envMapIntensity: 2.35,
        });
        const glassMesh = new THREE.Mesh(glassGeo, glassMat);
        glassMesh.renderOrder = 3;
        bottleGroup.add(glassMesh);

        // Crisp subtle rim highlight on heavy flat glass base & shoulder contour
        const glassInnerMat = new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          metalness: 0.1,
          roughness: 0.08,
          transparent: true,
          opacity: 0.12,
          depthWrite: false,
          side: THREE.BackSide,
          envMapIntensity: 1.5,
        });
        const glassBackMesh = new THREE.Mesh(glassGeo, glassInnerMat);
        glassBackMesh.renderOrder = 0;
        bottleGroup.add(glassBackMesh);

        // Optical thick glass base block giving iconic LV Imagination heavy bottom glow
        const baseBlockMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(mood.liquid).lerp(new THREE.Color(0xffffff), 0.18),
          metalness: 0.08,
          roughness: 0.05,
          clearcoat: 1.0,
          transparent: true,
          opacity: 0.28,
          depthWrite: false,
          envMapIntensity: 2.1,
        });
        const baseBlock = new THREE.Mesh(
          new THREE.CylinderGeometry(0.80, 0.76, 0.30, 72),
          baseBlockMat
        );
        baseBlock.position.y = -1.58;
        baseBlock.renderOrder = 1;
        bottleGroup.add(baseBlock);

        // 2. Water-clear Jewel-Toned Liquid Perfume Core (zero milky haze!)
        const liquidPoints = [
          new THREE.Vector2(0.0, -1.37),
          new THREE.Vector2(0.62, -1.39),
          new THREE.Vector2(0.72, -1.33),
          new THREE.Vector2(0.765, -1.22),
          new THREE.Vector2(0.765, 0.18),
          new THREE.Vector2(0.74, 0.36),
          new THREE.Vector2(0.68, 0.50),
          new THREE.Vector2(0.0, 0.50),
        ];
        const liquidGeo = new THREE.LatheGeometry(liquidPoints, 72);
        const basePosAttr = liquidGeo.attributes.position;
        const baseY = new Float32Array(basePosAttr.count);
        for (let i = 0; i < basePosAttr.count; i++) {
          baseY[i] = basePosAttr.getY(i);
        }

        const liquidMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(mood.liquid).multiplyScalar(0.82),
          emissive: new THREE.Color(mood.liquid),
          emissiveIntensity: 0.14,
          metalness: 0.06,
          roughness: 0.04,
          clearcoat: 1.0,
          clearcoatRoughness: 0.03,
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
          envMapIntensity: 1.9,
        });
        const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
        liquidMesh.renderOrder = 2;
        bottleGroup.add(liquidMesh);
        liquidMatRef.current = liquidMat;

        // Luminous waterline meniscus ring catching studio softbox light
        const meniscusRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.68, 0.011, 12, 72),
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(mood.liquid).lerp(new THREE.Color(0xfff8e6), 0.65),
            transparent: true,
            opacity: 0.52,
            depthWrite: false,
          })
        );
        meniscusRing.rotation.x = Math.PI / 2;
        meniscusRing.position.y = 0.50;
        meniscusRing.renderOrder = 3;
        bottleGroup.add(meniscusRing);

        // 3. Almost-straight ultra-slender glass dip tube (crystal visible end-to-end!)
        const tubeCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 1.15, 0),
          new THREE.Vector3(0.01, 0.35, 0.01),
          new THREE.Vector3(0.05, -0.55, 0.02),
          new THREE.Vector3(0.16, -1.34, 0.03),
        ]);
        const tubeGeo = new THREE.TubeGeometry(tubeCurve, 24, 0.02, 12, false);
        const tubeMat = new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.58,
          roughness: 0.08,
          depthWrite: false,
        });
        const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
        tubeMesh.renderOrder = 1;
        bottleGroup.add(tubeMesh);

        // 4. Stepped Obsidian Atomizer Collar + Signature Clear Flange Ring (matches LV Imagination & LÉVANIA photo!)
        const innerNeckMat = new THREE.MeshStandardMaterial({
          color: 0x161413,
          metalness: 0.9,
          roughness: 0.22,
        });

        // Lower dark atomizer sleeve wrapping glass neck
        const collarMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.41, 0.42, 0.34, 72),
          innerNeckMat
        );
        collarMesh.position.y = 1.15;
        bottleGroup.add(collarMesh);

        // Signature stepped clear glass/acrylic shoulder flange collar (seen on real bottle!)
        const flangeMat = new THREE.MeshPhysicalMaterial({
          color: 0xf4f0e8,
          metalness: 0.12,
          roughness: 0.05,
          clearcoat: 1.0,
          transparent: true,
          opacity: 0.56,
          envMapIntensity: 2.0,
        });
        const flangeOuter = new THREE.Mesh(
          new THREE.CylinderGeometry(0.55, 0.54, 0.10, 72),
          flangeMat
        );
        flangeOuter.position.y = 1.33;
        flangeOuter.renderOrder = 3;
        bottleGroup.add(flangeOuter);

        // Narrow dark waist recessed beneath the flat magnetic cap
        const waistMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.39, 0.39, 0.22, 72),
          innerNeckMat
        );
        waistMesh.position.y = 1.49;
        bottleGroup.add(waistMesh);

        // Subtle antique brass hairline seal ring
        const ringGeo = new THREE.TorusGeometry(0.405, 0.011, 16, 72);
        const ringMat = new THREE.MeshStandardMaterial({
          color: 0xc4a46a,
          metalness: 0.94,
          roughness: 0.2,
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2;
        ringMesh.position.y = 1.38;
        bottleGroup.add(ringMesh);

        // Brushed dark atomizer sprayer nozzle concealed beneath magnetic cap
        const nozzle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.19, 0.21, 0.24, 36),
          new THREE.MeshStandardMaterial({
            color: 0xc4a46a,
            metalness: 0.92,
            roughness: 0.22,
          })
        );
        nozzle.position.y = 1.66;
        bottleGroup.add(nozzle);

        // 5. Iconic Wide Flat Glossy-Satin Black Magnetic Cap inside movable group
        const capGroup = new THREE.Group();
        bottleGroup.add(capGroup);

        const capMat = new THREE.MeshPhysicalMaterial({
          color: 0x121110,
          metalness: 0.72,
          roughness: 0.22,
          clearcoat: 0.85,
          clearcoatRoughness: 0.14,
        });
        const capProfile = [
          new THREE.Vector2(0.0, 1.56),
          new THREE.Vector2(0.51, 1.56),
          new THREE.Vector2(0.54, 1.58),
          new THREE.Vector2(0.55, 1.62),
          new THREE.Vector2(0.55, 1.79),
          new THREE.Vector2(0.535, 1.82),
          new THREE.Vector2(0.48, 1.835),
          new THREE.Vector2(0.0, 1.835),
        ];
        const capMesh = new THREE.Mesh(new THREE.LatheGeometry(capProfile, 72), capMat);
        capGroup.add(capMesh);

        // Engraved circular hairline brass ring on flat top crown of magnetic cap
        const crownRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.32, 0.008, 12, 64),
          ringMat
        );
        crownRing.rotation.x = Math.PI / 2;
        crownRing.position.y = 1.838;
        capGroup.add(crownRing);

        // 5b. Interactive Micro-Mist Spray Particle Burst (soft radial sprite + forward-angled cone!)
        const mistTexCanvas = document.createElement("canvas");
        mistTexCanvas.width = 128;
        mistTexCanvas.height = 128;
        const mctx = mistTexCanvas.getContext("2d");
        if (mctx) {
          const mg = mctx.createRadialGradient(64, 64, 2, 64, 64, 62);
          mg.addColorStop(0, "rgba(255, 248, 232, 0.95)");
          mg.addColorStop(0.32, "rgba(244, 230, 198, 0.45)");
          mg.addColorStop(0.68, "rgba(196, 164, 106, 0.14)");
          mg.addColorStop(1, "rgba(196, 164, 106, 0)");
          mctx.fillStyle = mg;
          mctx.fillRect(0, 0, 128, 128);
        }
        const mistSpriteTex = new THREE.CanvasTexture(mistTexCanvas);

        const mistCount = 180;
        const mistPositions = new Float32Array(mistCount * 3);
        const mistVelocities: Array<{ x: number; y: number; z: number; life: number }> = [];
        for (let i = 0; i < mistCount; i++) {
          mistPositions[i * 3] = 0;
          mistPositions[i * 3 + 1] = -99;
          mistPositions[i * 3 + 2] = 0;
          mistVelocities.push({ x: 0, y: 0, z: 0, life: 0 });
        }
        const mistGeo = new THREE.BufferGeometry();
        mistGeo.setAttribute("position", new THREE.BufferAttribute(mistPositions, 3));
        const mistMat = new THREE.PointsMaterial({
          map: mistSpriteTex,
          color: 0xfff5e0,
          size: 0.44,
          sizeAttenuation: true,
          transparent: true,
          opacity: 0.0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const mistPoints = new THREE.Points(mistGeo, mistMat);
        mistPoints.renderOrder = 6;
        mistPoints.frustumCulled = false;
        bottleGroup.add(mistPoints);

        // Glowing puff cloud expanding directly from atomizer nozzle
        const puffMat = new THREE.SpriteMaterial({
          map: mistSpriteTex,
          color: 0xfff4da,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const puffSprite = new THREE.Sprite(puffMat);
        puffSprite.position.set(0.32, 1.66, 0.22);
        puffSprite.scale.set(0.2, 0.2, 1);
        puffSprite.renderOrder = 6;
        bottleGroup.add(puffSprite);

        let sprayPhase = 0; // 0 idle, >0 elapsed seconds
        triggerSprayRef.current = () => {
          // Always trigger on explicit user click regardless of OS motion setting
          sprayPhase = 0.001;
          setIsSpraying(true);
          for (let i = 0; i < mistCount; i++) {
            const spread = 0.35 + Math.random() * 1.15;
            const angle = Math.random() * Math.PI * 2;
            mistPositions[i * 3] = 0.17 + (Math.random() - 0.5) * 0.03;
            mistPositions[i * 3 + 1] = 1.67 + (Math.random() - 0.5) * 0.03;
            mistPositions[i * 3 + 2] = 0.08 + (Math.random() - 0.5) * 0.03;
            const speed = 1.55 + Math.random() * 2.1;
            mistVelocities[i] = {
              x: speed * 0.92,
              y: Math.sin(angle) * spread * 0.52 + 0.32,
              z: Math.cos(angle) * spread * 0.55 + 0.72,
              life: 0.7 + Math.random() * 0.5,
            };
          }
          mistGeo.attributes.position.needsUpdate = true;
        };

        // 6. Curved Oval Medallion Label wrapped cleanly across straight cylinder body
        const labelGeo = new THREE.CylinderGeometry(
          0.892,
          0.892,
          1.34,
          64,
          1,
          true,
          -0.59,
          1.18
        );
        const initialTex = createEtchedLabelTexture(
          THREE,
          name,
          subtitle,
          volume,
          labelVariant,
          null
        );
        const labelMat = new THREE.MeshStandardMaterial({
          map: initialTex,
          roughness: 0.68,
          metalness: 0.05,
          transparent: true,
        });
        const labelMesh = new THREE.Mesh(labelGeo, labelMat);
        labelMesh.position.y = -0.64;
        labelMesh.renderOrder = 4;
        bottleGroup.add(labelMesh);
        labelMatRef.current = labelMat;

        // Load real LÉVANIA emblem asynchronously to draw inside label
        const emblemImg = new window.Image();
        emblemImg.crossOrigin = "anonymous";
        emblemImg.onload = () => {
          logoImgRef.current = emblemImg;
          if (!disposed && labelMatRef.current && threeRef.current) {
            const updatedTex = createEtchedLabelTexture(
              threeRef.current,
              name,
              subtitle,
              volume,
              labelVariant,
              emblemImg
            );
            if (updatedTex) {
              labelMatRef.current.map?.dispose();
              labelMatRef.current.map = updatedTex;
              labelMatRef.current.needsUpdate = true;
            }
          }
        };
        emblemImg.src = CAMPAIGN_MEDIA.emblem;

        // 7. Soft Reflective Ground Shadow Disc
        const shadowCanvas = document.createElement("canvas");
        shadowCanvas.width = 256;
        shadowCanvas.height = 256;
        const sctx = shadowCanvas.getContext("2d");
        if (sctx) {
          const grad = sctx.createRadialGradient(128, 128, 12, 128, 128, 118);
          grad.addColorStop(0, "rgba(0,0,0,0.58)");
          grad.addColorStop(0.55, "rgba(196,164,106,0.08)");
          grad.addColorStop(1, "rgba(0,0,0,0)");
          sctx.fillStyle = grad;
          sctx.fillRect(0, 0, 256, 256);
        }
        const shadowTex = new THREE.CanvasTexture(shadowCanvas);
        const shadowPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(3.2, 3.2),
          new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
        );
        shadowPlane.rotation.x = -Math.PI / 2;
        shadowPlane.position.y = -1.9;
        scene.add(shadowPlane);

        // Pointer / Orbit Controls
        let isDragging = false;
        let lastX = 0;
        let targetRotY = -0.22;
        let currentRotY = -0.22;
        let targetRotX = 0.04;
        let currentRotX = 0.04;
        let pointerTilt = 0;
        let velocity = 0;

        const onPointerDown = (e: PointerEvent) => {
          if (!interactive) return;
          isDragging = true;
          lastX = e.clientX;
          velocity = 0;
        };
        const onPointerMove = (e: PointerEvent) => {
          // Never force layout reflows during native touch scrolling on mobile
          if (e.pointerType !== "mouse" && !isDragging) return;
          const rect = container.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
          if (interactive && isDragging) {
            const dx = e.clientX - lastX;
            lastX = e.clientX;
            targetRotY += dx * 0.0085;
            velocity = dx * 0.004;
          } else {
            pointerTilt = nx * 0.14;
            targetRotX = Math.max(-0.18, Math.min(0.22, ny * 0.11 + 0.03));
          }
        };
        const onPointerUp = () => {
          isDragging = false;
        };
        const onResize = () => {
          if (!containerRef.current || disposed) return;
          const w = containerRef.current.clientWidth || 420;
          const h = containerRef.current.clientHeight || 540;
          const newAspect = w / h;
          camera.aspect = newAspect;
          camera.position.z = newAspect < 0.85 ? 10.6 : newAspect < 1.15 ? 9.6 : 9.1;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        };

        const el = renderer.domElement;
        el.style.cursor = interactive ? "grab" : "default";
        el.style.touchAction = "pan-y";
        el.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("pointerup", onPointerUp);
        window.addEventListener("resize", onResize);

        let isInViewport = true;
        const io =
          typeof IntersectionObserver !== "undefined"
            ? new IntersectionObserver(
                (entries) => {
                  isInViewport = entries.some((entry) => entry.isIntersecting);
                },
                { rootMargin: "120px" }
              )
            : null;
        if (io) io.observe(container);

        cleanupEvents = () => {
          if (io) io.disconnect();
          el.removeEventListener("pointerdown", onPointerDown);
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("pointerup", onPointerUp);
          window.removeEventListener("resize", onResize);
        };

        setIsReady(true);

        const clock = new THREE.Clock();
        let prevTime = 0;
        const animate = () => {
          if (disposed) return;
          rafId = requestAnimationFrame(animate);
          // Pause WebGL shading completely when scrolled off-screen or tab is hidden
          if (!isInViewport || document.hidden) {
            prevTime = clock.getElapsedTime();
            return;
          }
          const t = clock.getElapsedTime();
          const dt = Math.min(0.05, Math.max(0.001, t - prevTime));
          prevTime = t;

          // Gentle float + idle sway
          if (!prefersReducedMotion) {
            bottleGroup.position.y = -0.04 + Math.sin(t * 0.85) * 0.05;
            if (!isDragging) {
              targetRotY += velocity;
              velocity *= 0.94;
              // Slow museum showcase drift
              targetRotY += Math.sin(t * 0.25) * 0.0005;
            }
          }

          currentRotY += (targetRotY + pointerTilt - currentRotY) * 0.06;
          currentRotX += (targetRotX - currentRotX) * 0.06;
          bottleGroup.rotation.y = currentRotY;
          bottleGroup.rotation.x = currentRotX;

          // Subtle harmonic liquid-wave ripple along top meniscus vertices
          // Skip heavy CPU vertex normal recomputation on mobile/touch while keeping meniscus float smooth
          if (!prefersReducedMotion) {
            if (!isMobileTouch) {
              const pos = liquidGeo.attributes.position;
              const tiltOffset = Math.sin(currentRotY) * 0.018;
              for (let i = 0; i < pos.count; i++) {
                const by = baseY[i];
                if (by > 0.34) {
                  const vx = pos.getX(i);
                  const vz = pos.getZ(i);
                  const wave =
                    Math.sin(vx * 3.8 + t * 2.1) * 0.018 +
                    Math.cos(vz * 3.6 + t * 1.7) * 0.014 +
                    vx * tiltOffset;
                  pos.setY(i, by + wave);
                }
              }
              pos.needsUpdate = true;
              liquidGeo.computeVertexNormals();
            }
            meniscusRing.rotation.y = Math.sin(t * 1.1) * 0.025;
            meniscusRing.position.y = 0.50 + Math.sin(t * 2.0) * 0.008;
          }

          // Magnetic Cap Lift, Nozzle Press & Micro-Mist Aerosol Animation (delta-time driven!)
          if (sprayPhase > 0) {
            sprayPhase += dt;
            // Lift cap cleanly (0–0.42s), hold open while spraying (0.42–1.65s), magnetic close (1.65–2.2s)
            let lift = 0;
            if (sprayPhase < 0.42) {
              const p = sprayPhase / 0.42;
              lift = 1.04 * (1 - Math.pow(1 - p, 3));
            } else if (sprayPhase < 1.65) {
              lift = 1.04;
            } else if (sprayPhase < 2.2) {
              const p = (sprayPhase - 1.65) / 0.55;
              lift = 1.04 * (1 - p * p);
            }
            capGroup.position.y = lift;

            // Subtle nozzle depression + bottle micro-recoil right as aerosol fires
            const isPressing = sprayPhase >= 0.40 && sprayPhase <= 0.62;
            nozzle.position.y = isPressing ? 1.61 : 1.66;
            if (isPressing) {
              bottleGroup.position.y -= 0.015;
            }

            // Spray cloud + 180 drifting luminous mist droplets
            if (sprayPhase >= 0.36 && sprayPhase < 2.0) {
              const mp = mistGeo.attributes.position as any;
              for (let i = 0; i < mistCount; i++) {
                const v = mistVelocities[i];
                if (v.life > 0) {
                  mp.array[i * 3] += v.x * dt;
                  mp.array[i * 3 + 1] += v.y * dt;
                  mp.array[i * 3 + 2] += v.z * dt;
                  const drag = Math.pow(0.18, dt);
                  v.x *= drag;
                  v.y = v.y * drag + 0.08 * dt;
                  v.z *= drag;
                  v.life -= dt * 0.62;
                }
              }
              mp.needsUpdate = true;

              const sprayElapsed = sprayPhase - 0.36;
              const fade =
                sprayElapsed < 0.18
                  ? sprayElapsed / 0.18
                  : Math.max(0, 1 - (sprayElapsed - 0.18) / 1.46);
              mistMat.opacity = fade * 0.92;

              // Expanding volumetric aerosol puff cone
              const puffScale = 0.25 + sprayElapsed * 2.15;
              puffSprite.position.set(
                0.28 + sprayElapsed * 0.95,
                1.68 + sprayElapsed * 0.18,
                0.18 + sprayElapsed * 0.45
              );
              puffSprite.scale.set(puffScale * 1.35, puffScale * 0.9, 1);
              puffMat.opacity = fade * 0.42;
            } else {
              mistMat.opacity = 0;
              puffMat.opacity = 0;
            }

            if (sprayPhase >= 2.25) {
              sprayPhase = 0;
              capGroup.position.y = 0;
              nozzle.position.y = 1.66;
              mistMat.opacity = 0;
              puffMat.opacity = 0;
              setIsSpraying(false);
            }
          }

          renderer.render(scene, camera);
        };
        animate();
      } catch {
        setWebglFailed(true);
      }
    };

    init();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cleanupEvents();
      if (renderer) {
        renderer.dispose();
      }
    };
  }, [interactive]);

  // Smoothly update liquid mood color & label when switching active fragrance
  useEffect(() => {
    const THREE = threeRef.current;
    if (!THREE) return;
    const mood = getLiquidHexForMood(atmosphere, collectionSlug);

    if (liquidMatRef.current) {
      liquidMatRef.current.color.set(mood.liquid);
      liquidMatRef.current.emissive.set(mood.liquid);
      liquidMatRef.current.needsUpdate = true;
    }
    if (rimLightRef.current) {
      rimLightRef.current.color.set(mood.rim);
    }
    if (labelMatRef.current) {
      const updatedTex = createEtchedLabelTexture(
        THREE,
        name,
        subtitle,
        volume,
        labelVariant,
        logoImgRef.current
      );
      if (updatedTex) {
        labelMatRef.current.map?.dispose();
        labelMatRef.current.map = updatedTex;
        labelMatRef.current.needsUpdate = true;
      }
    }
  }, [name, subtitle, volume, atmosphere, collectionSlug, labelVariant]);

  if (webglFailed) {
    return (
      <div className={cn("relative w-full h-full overflow-hidden", className)}>
        <Image
          src={CAMPAIGN_MEDIA.heroBottle}
          alt={name}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      onDoubleClick={() => triggerSprayRef.current?.()}
      className={cn("relative w-full h-full select-none group/bottle", className)}
    >
      {/* Seamless campaign fallback shown while WebGL warms up */}
      {!isReady && (
        <Image
          src={CAMPAIGN_MEDIA.heroBottle}
          alt={name}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="object-cover opacity-85 transition-opacity duration-700"
        />
      )}
      <div
        ref={containerRef}
        className={cn(
          "w-full h-full transition-opacity duration-700",
          isReady ? "opacity-100" : "opacity-0"
        )}
        aria-label={`Flacon 3D interactif ${name}`}
        role="img"
      />
      {interactive && isReady && (
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            triggerSprayRef.current?.();
          }}
          disabled={isSpraying}
          className="absolute top-3 right-3 z-30 px-3.5 py-2 text-[10px] uppercase tracking-[0.16em] border border-[rgba(196,164,106,0.55)] bg-[#0B0A09]/75 backdrop-blur-md text-[#DEC694] hover:bg-[#C4A46A] hover:text-[#0B0A09] transition-colors cursor-pointer disabled:opacity-60"
          aria-label="Ouvrir le capot et vaporiser"
        >
          {isSpraying ? "Diffusion…" : "Vaporiser"}
        </button>
      )}
    </div>
  );
}
