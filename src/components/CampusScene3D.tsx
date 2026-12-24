"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Eye, EyeOff } from "lucide-react";
import type { CampusLocationId } from "@/types/campaign";

export type HotspotAction =
  | "folder"
  | "terminal"
  | "gossip"
  | "encounter"
  | "sidequest"
  | "map";

export interface SceneHotspot {
  id: string;
  label: string;
  action: HotspotAction;
  worldPos: THREE.Vector3;
  badgeCount?: number;
}

interface ProjectedHotspot {
  id: string;
  label: string;
  action: HotspotAction;
  x: number;
  y: number;
  visible: boolean;
  badgeCount?: number;
}

interface CampusScene3DProps {
  location: CampusLocationId;
  onSelectAction: (action: HotspotAction) => void;
  badges: {
    folderUnread: number;
    terminalUnread: number;
    gossipUnread: number;
    encountersOpen: number;
    sideQuestsOpen: number;
  };
}

function makeCanvasTexture(
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  w = 512,
  h = 256
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPersonMesh(shirtColor: number, accentColor: number): THREE.Group {
  const g = new THREE.Group();
  const matBody = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
  const matHead = new THREE.MeshStandardMaterial({ color: 0xf1c7a5, roughness: 0.6 });
  const matHair = new THREE.MeshStandardMaterial({ color: 0x2b211a, roughness: 0.85 });
  const matPants = new THREE.MeshStandardMaterial({ color: 0x263238, roughness: 0.8 });
  const matAccent = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.45 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.76, 0.2), matPants);
  leftLeg.position.set(-0.11, 0.38, 0);
  leftLeg.castShadow = true;
  g.add(leftLeg);

  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.76, 0.2), matPants);
  rightLeg.position.set(0.11, 0.38, 0);
  rightLeg.castShadow = true;
  g.add(rightLeg);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.66, 0.26), matBody);
  torso.position.y = 1.09;
  torso.castShadow = true;
  g.add(torso);

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.56, 0.14), matBody);
  leftArm.position.set(-0.32, 1.05, 0.04);
  leftArm.rotation.z = 0.12;
  g.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.56, 0.14), matBody);
  rightArm.position.set(0.32, 1.05, 0.04);
  rightArm.rotation.z = -0.12;
  g.add(rightArm);

  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.13, 0.02), matAccent);
  badge.position.set(0.12, 1.15, 0.14);
  g.add(badge);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 18), matHead);
  head.position.y = 1.64;
  head.castShadow = true;
  g.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    matHair
  );
  hair.position.y = 1.67;
  g.add(hair);

  return g;
}

function createPottedPlant(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24 * scale, 0.18 * scale, 0.36 * scale, 12),
    new THREE.MeshStandardMaterial({ color: 0xb86b43, roughness: 0.8 })
  );
  pot.position.y = 0.18 * scale;
  pot.castShadow = true;
  g.add(pot);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22 * scale, 0.22 * scale, 0.04 * scale, 12),
    new THREE.MeshStandardMaterial({ color: 0x3e2723 })
  );
  soil.position.y = 0.35 * scale;
  g.add(soil);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f7d4e, roughness: 0.7 });
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.14 * scale, 0.52 * scale, 6),
      leafMat
    );
    leaf.position.set(Math.cos(angle) * 0.14 * scale, 0.58 * scale, Math.sin(angle) * 0.14 * scale);
    leaf.rotation.z = Math.cos(angle) * 0.38;
    leaf.rotation.x = Math.sin(angle) * 0.38;
    g.add(leaf);
  }
  return g;
}

function createOfficeChair(color = 0x1e293b): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.6 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.3 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.06, 12), metal);
  base.position.y = 0.06;
  g.add(base);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 10), metal);
  stem.position.y = 0.3;
  g.add(stem);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.58), mat);
  seat.position.y = 0.56;
  seat.castShadow = true;
  g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.78, 0.1), mat);
  back.position.set(0, 0.98, 0.25);
  back.castShadow = true;
  g.add(back);
  return g;
}

function createTreeMesh(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12 * scale, 0.18 * scale, 1.1 * scale, 8),
    new THREE.MeshStandardMaterial({ color: 0x6b4f3a, roughness: 0.9 })
  );
  trunk.position.y = 0.55 * scale;
  trunk.castShadow = true;
  g.add(trunk);

  const foliage1 = new THREE.Mesh(
    new THREE.ConeGeometry(0.78 * scale, 1.45 * scale, 8),
    new THREE.MeshStandardMaterial({ color: 0x2e7d52, roughness: 0.8 })
  );
  foliage1.position.y = 1.55 * scale;
  foliage1.castShadow = true;
  g.add(foliage1);

  const foliage2 = new THREE.Mesh(
    new THREE.ConeGeometry(0.56 * scale, 1.15 * scale, 8),
    new THREE.MeshStandardMaterial({ color: 0x3b9464, roughness: 0.75 })
  );
  foliage2.position.y = 2.28 * scale;
  foliage2.castShadow = true;
  g.add(foliage2);

  return g;
}

// Per-room camera presets: close enough for rich detail, with enough breathing room so every pin stays cleanly on screen!
const CAMERA_PRESETS: Record<
  CampusLocationId,
  { radius: number; height: number; lookY: number; lookZ: number }
> = {
  office: { radius: 5.05, height: 2.75, lookY: 1.5, lookZ: -0.45 },
  security_lab: { radius: 5.75, height: 2.85, lookY: 1.55, lookZ: -0.5 },
  math_lab: { radius: 5.85, height: 2.95, lookY: 1.65, lookZ: -0.6 },
  watercooler: { radius: 5.6, height: 2.65, lookY: 1.4, lookZ: -0.9 },
  cafeteria: { radius: 6.8, height: 3.3, lookY: 1.35, lookZ: -0.5 },
  park: { radius: 7.9, height: 3.85, lookY: 1.15, lookZ: -0.3 },
  boardroom: { radius: 6.25, height: 3.0, lookY: 1.55, lookZ: -0.6 },
  chem_lab: { radius: 5.75, height: 2.85, lookY: 1.55, lookZ: -0.5 },
  bio_greenhouse: { radius: 6.05, height: 2.9, lookY: 1.5, lookZ: -0.6 },
  design_studio: { radius: 5.55, height: 2.75, lookY: 1.55, lookZ: -0.5 },
};

export default function CampusScene3D({
  location,
  onSelectAction,
  badges,
}: CampusScene3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [projected, setProjected] = useState<ProjectedHotspot[]>([]);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [showPins, setShowPins] = useState(true);
  const onSelectRef = useRef(onSelectAction);
  onSelectRef.current = onSelectAction;

  const badgesRef = useRef(badges);
  badgesRef.current = badges;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;
    const preset = CAMERA_PRESETS[location];

    const scene = new THREE.Scene();
    const isOutdoor = location === "park";
    const isSoc = location === "security_lab";

    scene.background = new THREE.Color(
      isOutdoor ? 0xd7efe6 : isSoc ? 0xcfdbe6 : 0xe9e4d9
    );
    scene.fog = new THREE.Fog(
      isOutdoor ? 0xd7efe6 : isSoc ? 0xcfdbe6 : 0xe9e4d9,
      14,
      32
    );

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    const lookTarget = new THREE.Vector3(0, preset.lookY, preset.lookZ);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Bright, crisp architectural lighting for ALL rooms (including Security SOC!)
    const hemi = new THREE.HemisphereLight(
      isSoc ? 0xf0f9ff : 0xfffcf5,
      isOutdoor ? 0x4b7c59 : isSoc ? 0x64748b : 0x9c9282,
      1.15
    );
    scene.add(hemi);

    const dirLight = new THREE.DirectionalLight(
      isSoc ? 0xe0f2fe : 0xfff7e8,
      1.35
    );
    dirLight.position.set(4.5, 8.5, 6.0);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0xeef6ff, 0.45);
    fillLight.position.set(-5, 4, 4);
    scene.add(fillLight);

    const roomGroup = new THREE.Group();
    scene.add(roomGroup);

    const clickableMeshes: {
      mesh: THREE.Object3D;
      action: HotspotAction;
      label: string;
    }[] = [];
    const hotspots: SceneHotspot[] = [];
    const animatedObjects: ((t: number) => void)[] = [];

    const registerHotspot = (
      obj: THREE.Object3D,
      id: string,
      label: string,
      action: HotspotAction,
      worldPos: THREE.Vector3,
      badgeCount?: number
    ) => {
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          clickableMeshes.push({ mesh: child, action, label });
        }
      });

      // Subtle glowing pulse marker directly above the object (doesn't cover it!)
      const beacon = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.085, 0),
        new THREE.MeshStandardMaterial({
          color: 0x10b981,
          emissive: 0x059669,
          emissiveIntensity: 0.65,
          roughness: 0.2,
        })
      );
      beacon.position.set(worldPos.x, worldPos.y - 0.18, worldPos.z);
      roomGroup.add(beacon);
      animatedObjects.push((t) => {
        beacon.rotation.y = t * 2.2;
        beacon.position.y = worldPos.y - 0.18 + Math.sin(t * 3.2) * 0.04;
      });

      hotspots.push({ id, label, action, worldPos, badgeCount });
    };

    const buildIndoorShell = (
      floorColor: number,
      wallColor: number,
      trimColor: number,
      baseboardColor = 0x52525b
    ) => {
      const floor = new THREE.Mesh(
        new THREE.BoxGeometry(11, 0.24, 8.6),
        new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.82 })
      );
      floor.position.y = -0.12;
      floor.receiveShadow = true;
      roomGroup.add(floor);

      const backWall = new THREE.Mesh(
        new THREE.BoxGeometry(11, 4.8, 0.2),
        new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.88 })
      );
      backWall.position.set(0, 2.3, -3.6);
      backWall.receiveShadow = true;
      roomGroup.add(backWall);

      const baseboard = new THREE.Mesh(
        new THREE.BoxGeometry(11, 0.16, 0.24),
        new THREE.MeshStandardMaterial({ color: baseboardColor, roughness: 0.7 })
      );
      baseboard.position.set(0, 0.08, -3.58);
      roomGroup.add(baseboard);

      const leftWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 4.8, 8.6),
        new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.88 })
      );
      leftWall.position.set(-5.4, 2.3, 0.6);
      leftWall.receiveShadow = true;
      roomGroup.add(leftWall);

      const rightWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 4.8, 8.6),
        new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.88 })
      );
      rightWall.position.set(5.4, 2.3, 0.6);
      rightWall.receiveShadow = true;
      roomGroup.add(rightWall);
    };

    const b = badgesRef.current;

    // ===================== 1. OFFICE DESK (CLOSE-UP & DETAILED) =====================
    if (location === "office") {
      buildIndoorShell(0xcbbba2, 0xf4f0e6, 0xe8e2d4, 0x3b4841);

      // Warm area rug under desk
      const rug = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 0.02, 3.2),
        new THREE.MeshStandardMaterial({ color: 0x3d5e50, roughness: 0.95 })
      );
      rug.position.set(0, 0.01, -0.2);
      rug.receiveShadow = true;
      roomGroup.add(rug);

      // Framed Window with mullions + warm sunlit sky
      const winFrame = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 2.0, 0.12),
        new THREE.MeshStandardMaterial({ color: 0x2f3b35, roughness: 0.5 })
      );
      winFrame.position.set(1.9, 2.55, -3.48);
      roomGroup.add(winFrame);
      const winGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(3.16, 1.76),
        new THREE.MeshBasicMaterial({ color: 0xc5e7f7 })
      );
      winGlass.position.set(1.9, 2.55, -3.41);
      roomGroup.add(winGlass);
      const mullion = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 1.8, 0.04),
        new THREE.MeshStandardMaterial({ color: 0x2f3b35 })
      );
      mullion.position.set(1.9, 2.55, -3.4);
      roomGroup.add(mullion);

      // Executive Wood Desk (richer grain feel + drawers)
      const deskTop = new THREE.Mesh(
        new THREE.BoxGeometry(4.0, 0.14, 1.8),
        new THREE.MeshStandardMaterial({ color: 0x8a5832, roughness: 0.45 })
      );
      deskTop.position.set(0, 1.12, -0.4);
      deskTop.castShadow = true;
      deskTop.receiveShadow = true;
      roomGroup.add(deskTop);

      // Side drawer pedestal
      const drawerUnit = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 1.05, 1.55),
        new THREE.MeshStandardMaterial({ color: 0x6e4425, roughness: 0.6 })
      );
      drawerUnit.position.set(1.45, 0.525, -0.4);
      drawerUnit.castShadow = true;
      roomGroup.add(drawerUnit);

      const leftLeg = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 1.05, 1.55),
        new THREE.MeshStandardMaterial({ color: 0x24302b, roughness: 0.5 })
      );
      leftLeg.position.set(-1.82, 0.525, -0.4);
      leftLeg.castShadow = true;
      roomGroup.add(leftLeg);

      // Keyboard & Mouse
      const keyboard = new THREE.Mesh(
        new THREE.BoxGeometry(0.82, 0.03, 0.28),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
      );
      keyboard.position.set(0.05, 1.205, -0.08);
      roomGroup.add(keyboard);

      const mouse = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.03, 0.16),
        new THREE.MeshStandardMaterial({ color: 0x334155 })
      );
      mouse.position.set(0.62, 1.205, -0.08);
      roomGroup.add(mouse);

      // Desk Lamp with warm glow
      const lampBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.18, 0.06, 16),
        new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.6, roughness: 0.3 })
      );
      lampBase.position.set(-1.62, 1.22, -0.95);
      roomGroup.add(lampBase);
      const lampArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.65, 8),
        new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.6 })
      );
      lampArm.position.set(-1.62, 1.54, -0.95);
      roomGroup.add(lampArm);
      const lampShade = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 0.22, 16),
        new THREE.MeshStandardMaterial({ color: 0x1d4d3a, roughness: 0.4 })
      );
      lampShade.position.set(-1.48, 1.85, -0.88);
      lampShade.rotation.z = -0.35;
      roomGroup.add(lampShade);

      // Coffee Mug with animated rising steam!
      const mug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.075, 0.18, 16),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35 })
      );
      mug.position.set(-0.72, 1.28, -0.82);
      roomGroup.add(mug);
      const steam = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 })
      );
      steam.position.set(-0.72, 1.48, -0.82);
      roomGroup.add(steam);
      animatedObjects.push((t) => {
        steam.position.y = 1.44 + ((t * 0.25) % 0.35);
        steam.scale.setScalar(0.7 + ((t * 0.25) % 0.35) * 1.6);
      });

      // Potted Plant in corner
      const plant = createPottedPlant(1.3);
      plant.position.set(-2.9, 0, -2.5);
      roomGroup.add(plant);

      // Interactive 1: Manila Case Folder (clear, visible on left of desk!)
      const folderGroup = new THREE.Group();
      const folderBase = new THREE.Mesh(
        new THREE.BoxGeometry(0.88, 0.045, 0.66),
        new THREE.MeshStandardMaterial({ color: 0xe6be6d, roughness: 0.65 })
      );
      folderGroup.add(folderBase);
      const folderTab = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.045, 0.1),
        new THREE.MeshStandardMaterial({ color: 0xe6be6d, roughness: 0.65 })
      );
      folderTab.position.set(-0.24, 0, -0.36);
      folderGroup.add(folderTab);
      const paperSheet = new THREE.Mesh(
        new THREE.BoxGeometry(0.78, 0.02, 0.56),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 })
      );
      paperSheet.position.set(0.02, 0.032, 0.01);
      paperSheet.rotation.y = 0.06;
      folderGroup.add(paperSheet);
      const stamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.012, 0.09),
        new THREE.MeshStandardMaterial({ color: 0xc22727, roughness: 0.5 })
      );
      stamp.position.set(-0.14, 0.045, -0.1);
      folderGroup.add(stamp);
      folderGroup.position.set(-1.22, 1.21, 0.02);
      folderGroup.rotation.y = 0.18;
      roomGroup.add(folderGroup);
      registerHotspot(
        folderGroup,
        "hs-folder",
        "Case Folder",
        "folder",
        new THREE.Vector3(-1.22, 1.56, 0.02),
        b.folderUnread
      );

      // Interactive 2: Workstation Monitor
      const monitorGroup = new THREE.Group();
      const stand = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.34, 0.2),
        new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.45 })
      );
      stand.position.y = 0.17;
      monitorGroup.add(stand);

      const bezel = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.92, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35 })
      );
      bezel.position.y = 0.72;
      bezel.castShadow = true;
      monitorGroup.add(bezel);

      const screenTex = makeCanvasTexture((ctx, w, h) => {
        ctx.fillStyle = "#0a1914";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#34d399";
        ctx.font = "bold 24px monospace";
        ctx.fillText("HELIOS_OS // TERMINAL", 24, 46);
        ctx.fillStyle = "#a7f3d0";
        ctx.font = "18px monospace";
        ctx.fillText("> [02:14:09] Re=9000 SPIKE", 24, 96);
        ctx.fillText("> [02:14:51] VAULT 4.2GB", 24, 132);
        ctx.fillText("> SRC_IP: 10.44.8.19 [!]", 24, 168);
        ctx.fillStyle = "#fbbf24";
        ctx.fillText("> CLICK MONITOR TO OPEN_", 24, 218);
      });
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.38, 0.8),
        new THREE.MeshBasicMaterial({ map: screenTex })
      );
      screen.position.set(0, 0.72, 0.045);
      monitorGroup.add(screen);
      monitorGroup.position.set(0.08, 1.19, -0.78);
      roomGroup.add(monitorGroup);
      registerHotspot(
        monitorGroup,
        "hs-terminal",
        "Terminal",
        "terminal",
        new THREE.Vector3(0.08, 2.38, -0.78),
        b.terminalUnread
      );

      // Interactive 3: Triage Clipboard
      const clipGroup = new THREE.Group();
      const clipBoard = new THREE.Mesh(
        new THREE.BoxGeometry(0.58, 0.04, 0.76),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 })
      );
      clipGroup.add(clipBoard);
      const metalClip = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.05, 0.08),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.2 })
      );
      metalClip.position.set(0, 0.035, -0.32);
      clipGroup.add(metalClip);
      const clipPaper = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.015, 0.62),
        new THREE.MeshStandardMaterial({ color: 0xecfdf5, roughness: 0.8 })
      );
      clipPaper.position.y = 0.028;
      clipGroup.add(clipPaper);
      clipGroup.position.set(1.32, 1.21, 0.05);
      clipGroup.rotation.y = -0.22;
      roomGroup.add(clipGroup);
      registerHotspot(
        clipGroup,
        "hs-encounter",
        "Triage Task",
        "encounter",
        new THREE.Vector3(1.32, 1.56, 0.05),
        b.encountersOpen
      );

      // Interactive 4: Framed Campus Map on back wall
      const mapTex = makeCanvasTexture((ctx, w, h) => {
        ctx.fillStyle = "#f8f6f0";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#2d624d";
        ctx.lineWidth = 8;
        ctx.strokeRect(12, 12, w - 24, h - 24);
        ctx.fillStyle = "#14261f";
        ctx.font = "bold 24px sans-serif";
        ctx.fillText("HELIOS CAMPUS MAP", 34, 58);
        ctx.fillStyle = "#2d624d";
        ctx.fillRect(42, 88, 115, 62);
        ctx.fillStyle = "#b91c1c";
        ctx.fillRect(195, 88, 115, 62);
        ctx.fillStyle = "#6d28d9";
        ctx.fillRect(348, 88, 115, 62);
        ctx.fillStyle = "#15803d";
        ctx.fillRect(150, 174, 210, 50);
      });
      const wallMap = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 1.05, 0.07),
        new THREE.MeshStandardMaterial({ map: mapTex, roughness: 0.55 })
      );
      wallMap.position.set(-1.65, 2.5, -3.48);
      roomGroup.add(wallMap);
      registerHotspot(
        wallMap,
        "hs-map",
        "Campus Map",
        "map",
        new THREE.Vector3(-1.65, 3.22, -3.48)
      );
    }

    // ===================== 2. SECURITY SOC & SERVER ROOM (BRIGHT & MODERN!) =====================
    else if (location === "security_lab") {
      buildIndoorShell(0x94a3b8, 0xe2e8f0, 0xcbd5e1, 0x334155);

      // Bright Overhead Architectural LED Strip
      const ledStrip = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 0.08, 0.35),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
      );
      ledStrip.position.set(0, 4.1, -0.8);
      roomGroup.add(ledStrip);

      // 4 Modern Glass-Front Server Racks with blinking LED rows
      [-2.8, -1.65, 1.65, 2.8].forEach((x, idx) => {
        const rack = new THREE.Mesh(
          new THREE.BoxGeometry(0.88, 2.8, 0.85),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.45 })
        );
        rack.position.set(x, 1.4, -2.35);
        rack.castShadow = true;
        roomGroup.add(rack);

        // Multiple LED bars per rack
        [0.8, 1.35, 1.9, 2.4].forEach((ly, j) => {
          const color = (idx + j) % 3 === 0 ? 0xef4444 : (idx + j) % 2 === 0 ? 0x22c55e : 0x38bdf8;
          const led = new THREE.Mesh(
            new THREE.BoxGeometry(0.66, 0.06, 0.04),
            new THREE.MeshBasicMaterial({ color })
          );
          led.position.set(x, ly, -1.9);
          roomGroup.add(led);
          animatedObjects.push((t) => {
            led.visible = Math.sin(t * 3.5 + idx * 1.2 + j * 0.9) > -0.45;
          });
        });
      });

      // Central SOC Command Desk + Chair
      const consoleDesk = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.12, 1.35),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 })
      );
      consoleDesk.position.set(0, 1.02, -0.15);
      consoleDesk.castShadow = true;
      roomGroup.add(consoleDesk);

      const deskBase = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.96, 1.0),
        new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5 })
      );
      deskBase.position.set(0, 0.48, -0.15);
      roomGroup.add(deskBase);

      const socChair = createOfficeChair(0x0f172a);
      socChair.position.set(0.3, 0, 1.15);
      roomGroup.add(socChair);

      // Dual SOC Monitors
      const socTex = makeCanvasTexture((ctx, w, h) => {
        ctx.fillStyle = "#0b1523";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#f87171";
        ctx.font = "bold 22px monospace";
        ctx.fillText("SOC VAULT // RSA & TIMING", 22, 46);
        ctx.fillStyle = "#38bdf8";
        ctx.font = "17px monospace";
        ctx.fillText("gcd(221, 299) = 13  [MATCH!]", 22, 98);
        ctx.fillText("TIMING: 4.1ms -> 19.8ms", 22, 138);
        ctx.fillStyle = "#4ade80";
        ctx.fillText("> CLICK FOR FORENSICS", 22, 202);
      });
      const leftMonitor = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.95, 0.08),
        new THREE.MeshStandardMaterial({ map: socTex, roughness: 0.25 })
      );
      leftMonitor.position.set(-0.75, 1.62, -0.45);
      leftMonitor.rotation.y = 0.14;
      roomGroup.add(leftMonitor);

      const rightTex = makeCanvasTexture((ctx, w, h) => {
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#fbbf24";
        ctx.font = "bold 22px monospace";
        ctx.fillText("THREAT CHALLENGES", 26, 48);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "17px monospace";
        ctx.fillText("• Batch-GCD Prime Collapse", 26, 102);
        ctx.fillText("• Prime Density Check", 26, 138);
        ctx.fillText("• Timing Side-Channel", 26, 174);
      });
      const rightMonitor = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.95, 0.08),
        new THREE.MeshStandardMaterial({ map: rightTex, roughness: 0.25 })
      );
      rightMonitor.position.set(0.82, 1.62, -0.45);
      rightMonitor.rotation.y = -0.14;
      roomGroup.add(rightMonitor);

      registerHotspot(
        leftMonitor,
        "hs-soc-term",
        "SOC Logs",
        "terminal",
        new THREE.Vector3(-0.75, 2.34, -0.45),
        b.terminalUnread
      );
      registerHotspot(
        rightMonitor,
        "hs-soc-enc",
        "SOC Puzzles",
        "encounter",
        new THREE.Vector3(0.82, 2.34, -0.45),
        b.encountersOpen
      );
    }

    // ===================== 3. APPLIED MATH LAB (CLOSER + DESK & CHAIR!) =====================
    else if (location === "math_lab") {
      buildIndoorShell(0xd6d9e2, 0xf6f5fb, 0xe8e6f4, 0x4c1d95);

      // Giant Glass Equation Whiteboard
      const eqTex = makeCanvasTexture((ctx, w, h) => {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#6d28d9";
        ctx.lineWidth = 6;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        ctx.fillStyle = "#3b0764";
        ctx.font = "bold 24px Georgia, serif";
        ctx.fillText("ζ(s) = Σ 1 / nˢ     |     Re = (ρ · v · D) / μ", 28, 66);
        ctx.fillStyle = "#1e293b";
        ctx.font = "18px monospace";
        ctx.fillText("Laminar: Re < 2,300   |   Turbulent: Re > 4,000", 28, 120);
        ctx.fillText("Hydraulic Power Law:  P ∝ v³  (4.5³ ≈ 91×)", 28, 166);
        ctx.fillStyle = "#6d28d9";
        ctx.fillText("CLICK BOARD FOR MATH PROOFS", 28, 218);
      });
      const whiteboard = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 1.95, 0.1),
        new THREE.MeshStandardMaterial({ map: eqTex, roughness: 0.25 })
      );
      whiteboard.position.set(0, 2.5, -3.45);
      roomGroup.add(whiteboard);
      registerHotspot(
        whiteboard,
        "hs-math-enc",
        "Math Board",
        "encounter",
        new THREE.Vector3(0, 3.62, -3.45),
        b.encountersOpen
      );

      // Animated 3D Fluid Vortex Hologram on Pedestal
      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.58, 0.7, 0.95, 20),
        new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.35 })
      );
      pedestal.position.set(-1.55, 0.475, -0.35);
      pedestal.castShadow = true;
      roomGroup.add(pedestal);

      const vortex = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.38, 0.1, 80, 12),
        new THREE.MeshStandardMaterial({
          color: 0x8b5cf6,
          emissive: 0x4c1d95,
          roughness: 0.2,
          metalness: 0.55,
        })
      );
      vortex.position.set(-1.55, 1.6, -0.35);
      roomGroup.add(vortex);
      animatedObjects.push((t) => {
        vortex.rotation.x = t * 0.7;
        vortex.rotation.y = t * 1.1;
      });
      registerHotspot(
        vortex,
        "hs-math-term",
        "Fluid Model",
        "terminal",
        new THREE.Vector3(-1.55, 2.28, -0.35),
        b.terminalUnread
      );

      // Research Desk + Executive Chair + Books + Folder
      const mathDesk = new THREE.Mesh(
        new THREE.BoxGeometry(2.3, 0.12, 1.15),
        new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.5 })
      );
      mathDesk.position.set(1.25, 1.02, -0.2);
      mathDesk.castShadow = true;
      roomGroup.add(mathDesk);

      [-0.95, 0.95].forEach((dx) => {
        const leg = new THREE.Mesh(
          new THREE.BoxGeometry(0.1, 0.96, 0.95),
          new THREE.MeshStandardMaterial({ color: 0x334155 })
        );
        leg.position.set(1.25 + dx, 0.48, -0.2);
        roomGroup.add(leg);
      });

      const mathChair = createOfficeChair(0x4c1d95);
      mathChair.position.set(1.25, 0, 0.85);
      roomGroup.add(mathChair);

      const notebook = new THREE.Mesh(
        new THREE.BoxGeometry(0.74, 0.06, 0.56),
        new THREE.MeshStandardMaterial({ color: 0xe6be6d, roughness: 0.65 })
      );
      notebook.position.set(1.25, 1.11, -0.15);
      notebook.rotation.y = -0.12;
      roomGroup.add(notebook);
      registerHotspot(
        notebook,
        "hs-math-folder",
        "Case Folder",
        "folder",
        new THREE.Vector3(1.25, 1.48, -0.15),
        b.folderUnread
      );

      const plant = createPottedPlant(1.1);
      plant.position.set(2.85, 0, -2.5);
      roomGroup.add(plant);
    }

    // ===================== 4. WATER COOLER LOUNGE (ZOOMED IN + RICH DETAILS!) =====================
    else if (location === "watercooler") {
      buildIndoorShell(0xd4dce2, 0xf2f6fa, 0xe2e8f0, 0x334155);

      // Cozy rug
      const rug = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 0.02, 3.0),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.95 })
      );
      rug.position.set(0.2, 0.01, -0.9);
      roomGroup.add(rug);

      // Water Cooler Dispenser with animated rising bubble!
      const coolerBase = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 1.18, 0.7),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
      );
      coolerBase.position.set(-1.5, 0.59, -1.65);
      coolerBase.castShadow = true;
      roomGroup.add(coolerBase);

      const jug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.26, 0.68, 18),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.65,
          roughness: 0.15,
        })
      );
      jug.position.set(-1.5, 1.52, -1.65);
      roomGroup.add(jug);

      const bubble = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
      );
      bubble.position.set(-1.5, 1.35, -1.65);
      roomGroup.add(bubble);
      animatedObjects.push((t) => {
        bubble.position.y = 1.28 + ((t * 0.35) % 0.48);
      });

      // Lounge Couch + Coffee Table
      const couchMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.78 });
      const couchSeat = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.44, 0.92), couchMat);
      couchSeat.position.set(1.6, 0.32, -1.5);
      couchSeat.castShadow = true;
      roomGroup.add(couchSeat);
      const couchBack = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.85, 0.22), couchMat);
      couchBack.position.set(1.6, 0.8, -1.88);
      roomGroup.add(couchBack);

      const sideTable = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 0.5, 16),
        new THREE.MeshStandardMaterial({ color: 0x8a5832, roughness: 0.5 })
      );
      sideTable.position.set(1.6, 0.25, -0.35);
      roomGroup.add(sideTable);

      // Animated Coworker NPCs chatting
      const tessa = createPersonMesh(0x2563eb, 0xfbbf24);
      tessa.position.set(-0.55, 0, -0.85);
      tessa.rotation.y = 0.45;
      roomGroup.add(tessa);

      const greg = createPersonMesh(0x64748b, 0x94a3b8);
      greg.position.set(0.35, 0, -0.75);
      greg.rotation.y = -0.55;
      roomGroup.add(greg);

      animatedObjects.push((t) => {
        tessa.rotation.y = 0.45 + Math.sin(t * 1.4) * 0.08;
        greg.rotation.y = -0.55 + Math.cos(t * 1.2) * 0.08;
      });

      registerHotspot(
        tessa,
        "hs-wc-gossip",
        "Office Gossip",
        "gossip",
        new THREE.Vector3(-0.1, 2.15, -0.8),
        b.gossipUnread
      );

      // Cork Bulletin Board with colorful sticky notes
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 1.2, 0.08),
        new THREE.MeshStandardMaterial({ color: 0xb07d4f, roughness: 0.88 })
      );
      board.position.set(-1.1, 2.45, -3.45);
      roomGroup.add(board);
      [
        [-1.55, 2.55, 0xfef08a],
        [-1.05, 2.42, 0xfecdd3],
        [-0.58, 2.58, 0xbfdbfe],
      ].forEach(([nx, ny, col]) => {
        const note = new THREE.Mesh(
          new THREE.BoxGeometry(0.36, 0.34, 0.03),
          new THREE.MeshStandardMaterial({ color: col })
        );
        note.position.set(nx, ny, -3.39);
        roomGroup.add(note);
      });
      registerHotspot(
        board,
        "hs-wc-sq",
        "Badge Quest",
        "sidequest",
        new THREE.Vector3(-1.1, 3.25, -3.45),
        b.sideQuestsOpen
      );

      const plant = createPottedPlant(1.15);
      plant.position.set(2.9, 0, -2.5);
      roomGroup.add(plant);
    }

    // ===================== 5. CAFETERIA (LIVELY TABLES, MENU BOARD & ANIMATIONS!) =====================
    else if (location === "cafeteria") {
      buildIndoorShell(0xe4d4be, 0xfbf5ea, 0xf1e5d2, 0x78350f);

      // Chalkboard Menu on Back Wall
      const menuTex = makeCanvasTexture((ctx, w, h) => {
        ctx.fillStyle = "#1c241f";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#d97706";
        ctx.lineWidth = 8;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        ctx.fillStyle = "#fde68a";
        ctx.font = "bold 26px Georgia, serif";
        ctx.fillText("HELIOS ESPRESSO BAR", 95, 62);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "18px sans-serif";
        ctx.fillText("Cortado ...... $3.50   Matcha Latte .. $4.25", 45, 122);
        ctx.fillText("Cold Brew .... $3.75   Croissant ..... $3.00", 45, 162);
        ctx.fillStyle = "#34d399";
        ctx.fillText("Official Wi-Fi: Helios_Corp_Secure (NO Guest 5G!)", 40, 212);
      });
      const menuBoard = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 1.35, 0.08),
        new THREE.MeshStandardMaterial({ map: menuTex, roughness: 0.7 })
      );
      menuBoard.position.set(-1.3, 2.65, -3.45);
      roomGroup.add(menuBoard);

      // Espresso Counter + Pastry Case + Espresso Machine
      const counter = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 1.12, 1.05),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 })
      );
      counter.position.set(-1.3, 0.56, -2.1);
      counter.castShadow = true;
      roomGroup.add(counter);

      const espressoMachine = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.6, 0.52),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.2 })
      );
      espressoMachine.position.set(-2.3, 1.42, -2.1);
      roomGroup.add(espressoMachine);

      const pastryCase = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.55, 0.65),
        new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.45 })
      );
      pastryCase.position.set(-0.2, 1.4, -2.1);
      roomGroup.add(pastryCase);

      // Barista Maya (animated subtle sway)
      const maya = createPersonMesh(0xd97706, 0x14532d);
      maya.position.set(-1.2, 0, -2.9);
      roomGroup.add(maya);
      animatedObjects.push((t) => {
        maya.rotation.y = Math.sin(t * 1.1) * 0.15;
      });
      registerHotspot(
        maya,
        "hs-cafe-gossip",
        "Maya & Gossip",
        "gossip",
        new THREE.Vector3(-1.2, 2.15, -2.7),
        b.gossipUnread
      );

      // Multiple Cafe Tables & Chairs for lively campus atmosphere!
      const tablePositions: [number, number][] = [
        [-2.2, 0.45],
        [0.0, 0.65],
        [2.0, 0.15],
      ];
      tablePositions.forEach(([tx, tz]) => {
        const top = new THREE.Mesh(
          new THREE.CylinderGeometry(0.68, 0.68, 0.07, 20),
          new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 })
        );
        top.position.set(tx, 0.88, tz);
        top.castShadow = true;
        roomGroup.add(top);

        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.07, 0.12, 0.88, 12),
          new THREE.MeshStandardMaterial({ color: 0x334155 })
        );
        leg.position.set(tx, 0.44, tz);
        roomGroup.add(leg);

        // Two stools/chairs per table
        [-0.78, 0.78].forEach((ox) => {
          const stool = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.22, 0.52, 12),
            new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 })
          );
          stool.position.set(tx + ox, 0.26, tz);
          roomGroup.add(stool);
        });
      });

      // Background lunch coworker at left table
      const colleague = createPersonMesh(0x4f46e5, 0x38bdf8);
      colleague.position.set(-2.95, 0, 0.45);
      colleague.rotation.y = 1.4;
      roomGroup.add(colleague);

      // Wi-Fi Capture Laptop on center table
      const laptop = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.04, 0.38),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5 })
      );
      laptop.position.set(0.0, 0.94, 0.65);
      roomGroup.add(laptop);
      const laptopLid = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.34, 0.03),
        new THREE.MeshStandardMaterial({ color: 0x0f172a })
      );
      laptopLid.position.set(0.0, 1.11, 0.47);
      laptopLid.rotation.x = -0.2;
      roomGroup.add(laptopLid);
      registerHotspot(
        laptop,
        "hs-cafe-term",
        "Wi-Fi Capture",
        "terminal",
        new THREE.Vector3(0.0, 1.56, 0.65),
        b.terminalUnread
      );

      // Devon at right table
      const devon = createPersonMesh(0x0f766e, 0xfef08a);
      devon.position.set(2.75, 0, 0.15);
      devon.rotation.y = -1.2;
      roomGroup.add(devon);
      animatedObjects.push((t) => {
        devon.position.y = Math.abs(Math.sin(t * 2.0)) * 0.03;
      });
      registerHotspot(
        devon,
        "hs-cafe-sq",
        "Evil Twin Quest",
        "sidequest",
        new THREE.Vector3(2.75, 2.18, 0.15),
        b.sideQuestsOpen
      );

      const plant = createPottedPlant(1.2);
      plant.position.set(3.2, 0, -2.5);
      roomGroup.add(plant);
    }

    // ===================== 6. CAMPUS PARK & COURTYARD =====================
    else if (location === "park") {
      const lawn = new THREE.Mesh(
        new THREE.BoxGeometry(16, 0.3, 14),
        new THREE.MeshStandardMaterial({ color: 0x5ca46a, roughness: 0.95 })
      );
      lawn.position.y = -0.15;
      lawn.receiveShadow = true;
      roomGroup.add(lawn);

      const path = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.05, 14),
        new THREE.MeshStandardMaterial({ color: 0xd9d5ca, roughness: 0.9 })
      );
      path.position.y = 0.025;
      roomGroup.add(path);

      // Sleek Tech Campus Glass Building Silhouette in Background
      const bldg = new THREE.Mesh(
        new THREE.BoxGeometry(7.5, 4.2, 1.6),
        new THREE.MeshStandardMaterial({ color: 0x94b8c9, roughness: 0.25, metalness: 0.3 })
      );
      bldg.position.set(0, 2.1, -5.8);
      roomGroup.add(bldg);

      // Animated Central Fountain with rising water droplets!
      const basin = new THREE.Mesh(
        new THREE.CylinderGeometry(1.35, 1.5, 0.45, 24),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })
      );
      basin.position.set(0, 0.22, -1.0);
      roomGroup.add(basin);

      const water = new THREE.Mesh(
        new THREE.CylinderGeometry(1.18, 1.18, 0.08, 24),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.25 })
      );
      water.position.set(0, 0.43, -1.0);
      roomGroup.add(water);

      const jet = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 1.15, 12),
        new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.72 })
      );
      jet.position.set(0, 0.96, -1.0);
      roomGroup.add(jet);
      animatedObjects.push((t) => {
        jet.scale.y = 0.88 + Math.sin(t * 5.2) * 0.16;
      });

      // Swaying Trees
      [
        [-3.8, -2.5, 1.15],
        [3.7, -2.2, 1.2],
        [-4.2, 1.2, 0.95],
        [4.1, 1.4, 1.0],
      ].forEach(([x, z, s], idx) => {
        const tree = createTreeMesh(s);
        tree.position.set(x, 0, z);
        roomGroup.add(tree);
        animatedObjects.push((t) => {
          tree.rotation.z = Math.sin(t * 1.1 + idx) * 0.025;
        });
      });

      // Park Bench + Prof. Aris Thorne
      const bench = new THREE.Mesh(
        new THREE.BoxGeometry(1.85, 0.44, 0.62),
        new THREE.MeshStandardMaterial({ color: 0x7c4a2a, roughness: 0.8 })
      );
      bench.position.set(-2.35, 0.24, 0.55);
      bench.rotation.y = 0.4;
      roomGroup.add(bench);

      const prof = createPersonMesh(0x7c3aed, 0xfde047);
      prof.position.set(-2.15, 0, 0.05);
      prof.rotation.y = 0.6;
      roomGroup.add(prof);
      registerHotspot(
        prof,
        "hs-park-gossip",
        "Prof. Thorne",
        "gossip",
        new THREE.Vector3(-2.15, 2.15, 0.05),
        b.gossipUnread
      );

      registerHotspot(
        basin,
        "hs-park-sq",
        "Paradox Quest",
        "sidequest",
        new THREE.Vector3(0, 1.72, -1.0),
        b.sideQuestsOpen
      );

      // Campus Wayfinder Sign
      const signPost = new THREE.Mesh(
        new THREE.BoxGeometry(1.35, 1.55, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x14261f, roughness: 0.45 })
      );
      signPost.position.set(2.45, 0.82, 0.75);
      signPost.rotation.y = -0.35;
      roomGroup.add(signPost);
      registerHotspot(
        signPost,
        "hs-park-map",
        "Campus Map",
        "map",
        new THREE.Vector3(2.45, 1.92, 0.75)
      );
    }

    // ===================== 7. EXECUTIVE BOARDROOM (ENHANCED & CRISP!) =====================
    else if (location === "boardroom") {
      buildIndoorShell(0x4b4238, 0xf2efe7, 0xe2ddd0, 0x262626);

      // Executive Glass Window Panel
      const skyline = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 2.0),
        new THREE.MeshBasicMaterial({ color: 0xcbe8f6 })
      );
      skyline.position.set(-3.4, 2.5, -3.48);
      roomGroup.add(skyline);

      // Sleek Conference Table with brass inlay
      const table = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 0.14, 1.95),
        new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.35 })
      );
      table.position.set(0, 1.02, -0.2);
      table.castShadow = true;
      table.receiveShadow = true;
      roomGroup.add(table);

      const pedestal = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.95, 0.65),
        new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.65 })
      );
      pedestal.position.set(0, 0.48, -0.2);
      roomGroup.add(pedestal);

      // Executive Chairs around table
      [-1.55, 0, 1.55].forEach((x) => {
        [-1.35, 0.95].forEach((z) => {
          const ch = createOfficeChair(0x1e293b);
          ch.position.set(x, 0, z);
          ch.rotation.y = z < 0 ? Math.PI : 0;
          roomGroup.add(ch);
        });
      });

      // Presentation Screen on back wall
      const presTex = makeCanvasTexture((ctx, w, h) => {
        ctx.fillStyle = "#14261f";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#f59e0b";
        ctx.font = "bold 24px sans-serif";
        ctx.fillText("EXECUTIVE BOARDROOM DEFENSE", 44, 66);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "18px sans-serif";
        ctx.fillText("Present converged evidence from:", 44, 118);
        ctx.fillText("• Security SOC  • Math Lab  • Campus Interviews", 44, 152);
        ctx.fillStyle = "#34d399";
        ctx.fillText("CLICK TO BEGIN FINAL DEFENSE", 44, 210);
      });
      const presScreen = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 1.85, 0.1),
        new THREE.MeshStandardMaterial({ map: presTex, roughness: 0.3 })
      );
      presScreen.position.set(0.45, 2.55, -3.46);
      roomGroup.add(presScreen);
      registerHotspot(
        presScreen,
        "hs-boss",
        "Board Defense",
        "encounter",
        new THREE.Vector3(0.45, 3.65, -3.46),
        b.encountersOpen
      );

      // Executive Binder on table
      const binder = new THREE.Mesh(
        new THREE.BoxGeometry(0.82, 0.06, 0.62),
        new THREE.MeshStandardMaterial({ color: 0xe6be6d, roughness: 0.6 })
      );
      binder.position.set(-1.1, 1.13, 0.05);
      roomGroup.add(binder);
      registerHotspot(
        binder,
        "hs-folder-board",
        "Case Folder",
        "folder",
        new THREE.Vector3(-1.1, 1.48, 0.05),
        b.folderUnread
      );

      const plant = createPottedPlant(1.25);
      plant.position.set(3.1, 0, -2.6);
      roomGroup.add(plant);
    }

    // ===================== 8. PHYSICS & CHEMISTRY WET LAB =====================
    else if (location === "chem_lab") {
      buildIndoorShell(0xdbe4ea, 0xf4f8fb, 0xe4eef4, 0x0369a1);

      // Periodic Table & Optical Diagram Wall Chart
      const chartTex = makeCanvasTexture((ctx, w, h) => {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 6;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        ctx.fillStyle = "#0c4a6e";
        ctx.font = "bold 22px sans-serif";
        ctx.fillText("PERIODIC TABLE & LAB CONSTANTS", 36, 52);
        const colors = ["#bae6fd", "#fde68a", "#bbf7d0", "#fecdd3", "#ddd6fe"];
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 10; c++) {
            ctx.fillStyle = colors[(r + c) % colors.length];
            ctx.fillRect(36 + c * 44, 74 + r * 32, 38, 26);
          }
        }
        ctx.fillStyle = "#0369a1";
        ctx.font = "bold 16px monospace";
        ctx.fillText("PV = nRT (K)  |  pH = -log[H+]  |  n1 sin(θ1) = n2 sin(θ2)", 34, 224);
      });
      const chart = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 1.85, 0.08),
        new THREE.MeshStandardMaterial({ map: chartTex, roughness: 0.35 })
      );
      chart.position.set(0, 2.55, -3.45);
      roomGroup.add(chart);
      registerHotspot(
        chart,
        "hs-chem-enc",
        "Lab Bench Puzzles",
        "encounter",
        new THREE.Vector3(0, 3.65, -3.45),
        b.encountersOpen
      );

      // Stainless-Steel Chemical Lab Bench
      const benchTop = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 0.14, 1.55),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.45 })
      );
      benchTop.position.set(0, 1.05, -0.35);
      benchTop.castShadow = true;
      roomGroup.add(benchTop);

      const benchCabinet = new THREE.Mesh(
        new THREE.BoxGeometry(4.1, 0.98, 1.35),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 })
      );
      benchCabinet.position.set(0, 0.49, -0.35);
      roomGroup.add(benchCabinet);

      // Glowing Glass Flasks & Beakers with Animated Rising Bubbles!
      const flaskColors = [0x10b981, 0x38bdf8, 0xf59e0b];
      flaskColors.forEach((col, i) => {
        const fx = -1.35 + i * 0.52;
        const flask = new THREE.Mesh(
          new THREE.ConeGeometry(0.18, 0.42, 16),
          new THREE.MeshStandardMaterial({
            color: col,
            transparent: true,
            opacity: 0.78,
            roughness: 0.15,
            emissive: col,
            emissiveIntensity: 0.2,
          })
        );
        flask.position.set(fx, 1.33, -0.45);
        roomGroup.add(flask);

        const neck = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.06, 0.22, 12),
          new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55 })
        );
        neck.position.set(fx, 1.6, -0.45);
        roomGroup.add(neck);

        const vapor = new THREE.Mesh(
          new THREE.SphereGeometry(0.045, 8, 8),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.5 })
        );
        vapor.position.set(fx, 1.8, -0.45);
        roomGroup.add(vapor);
        animatedObjects.push((t) => {
          vapor.position.y = 1.75 + ((t * 0.35 + i * 0.3) % 0.45);
        });
      });

      // Lab Sensor Monitor on right of bench
      const chemScreenTex = makeCanvasTexture((ctx, w, h) => {
        ctx.fillStyle = "#082f49";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 22px monospace";
        ctx.fillText("QUANTUM LAB TELEMETRY", 24, 48);
        ctx.fillStyle = "#bae6fd";
        ctx.font = "17px monospace";
        ctx.fillText("PRESSURE: 5.0 atm | pH: 7.0", 24, 102);
        ctx.fillText("OPTICAL LOSS: -0.2 dB [OK]", 24, 142);
        ctx.fillStyle = "#4ade80";
        ctx.fillText("> CLICK TO INSPECT LOGS", 24, 204);
      });
      const chemMonitor = new THREE.Mesh(
        new THREE.BoxGeometry(1.35, 0.85, 0.08),
        new THREE.MeshStandardMaterial({ map: chemScreenTex, roughness: 0.25 })
      );
      chemMonitor.position.set(1.15, 1.62, -0.65);
      chemMonitor.rotation.y = -0.18;
      roomGroup.add(chemMonitor);
      registerHotspot(
        chemMonitor,
        "hs-chem-term",
        "Lab Telemetry",
        "terminal",
        new THREE.Vector3(1.15, 2.25, -0.65),
        b.terminalUnread
      );

      // Lab Folder on front-left of bench
      const labFolder = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.05, 0.58),
        new THREE.MeshStandardMaterial({ color: 0xe6be6d, roughness: 0.65 })
      );
      labFolder.position.set(-0.95, 1.15, 0.1);
      labFolder.rotation.y = 0.14;
      roomGroup.add(labFolder);
      registerHotspot(
        labFolder,
        "hs-chem-folder",
        "Lab Folder",
        "folder",
        new THREE.Vector3(-0.95, 1.52, 0.1),
        b.folderUnread
      );
    }

    // ===================== 9. BIOLOGY & ECOLOGY GREENHOUSE =====================
    else if (location === "bio_greenhouse") {
      buildIndoorShell(0xc6d6c3, 0xe8f5e9, 0xd8ecda, 0x166534);

      // Sunlit Conservatory Glass Skylight Wall
      const glassPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(8.2, 2.6),
        new THREE.MeshBasicMaterial({ color: 0xd1fae5 })
      );
      glassPanel.position.set(0, 2.65, -3.45);
      roomGroup.add(glassPanel);

      // Arched Greenhouse Frame Ribs
      [-3.2, -1.6, 0, 1.6, 3.2].forEach((rx) => {
        const rib = new THREE.Mesh(
          new THREE.BoxGeometry(0.1, 3.8, 0.1),
          new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.5 })
        );
        rib.position.set(rx, 2.0, -3.42);
        roomGroup.add(rib);
      });

      // Glowing Cylindrical Algae Bioreactor (Animated Rising Bubbles!)
      const reactorBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.62, 0.55, 20),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.3 })
      );
      reactorBase.position.set(-1.55, 0.275, -0.65);
      roomGroup.add(reactorBase);

      const reactorGlass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.46, 1.65, 20),
        new THREE.MeshStandardMaterial({
          color: 0x22c55e,
          transparent: true,
          opacity: 0.62,
          emissive: 0x15803d,
          emissiveIntensity: 0.35,
          roughness: 0.15,
        })
      );
      reactorGlass.position.set(-1.55, 1.38, -0.65);
      roomGroup.add(reactorGlass);

      for (let i = 0; i < 4; i++) {
        const bbl = new THREE.Mesh(
          new THREE.SphereGeometry(0.06, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xbbf7d0 })
        );
        bbl.position.set(-1.55 + (i - 1.5) * 0.12, 0.8, -0.65);
        roomGroup.add(bbl);
        animatedObjects.push((t) => {
          bbl.position.y = 0.72 + ((t * 0.45 + i * 0.35) % 1.35);
        });
      }
      registerHotspot(
        reactorGlass,
        "hs-bio-term",
        "Bioreactor Logs",
        "terminal",
        new THREE.Vector3(-1.55, 2.45, -0.65),
        b.terminalUnread
      );

      // Raised Botanical Specimen Planter Bed with Lush Plants
      const planter = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.78, 1.35),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 })
      );
      planter.position.set(1.35, 0.39, -0.55);
      planter.castShadow = true;
      roomGroup.add(planter);

      const soilBed = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.08, 1.15),
        new THREE.MeshStandardMaterial({ color: 0x3e2723 })
      );
      soilBed.position.set(1.35, 0.79, -0.55);
      roomGroup.add(soilBed);

      [0.55, 1.35, 2.15].forEach((px, idx) => {
        const p = createPottedPlant(0.95);
        p.position.set(px, 0.78, -0.55);
        roomGroup.add(p);
        animatedObjects.push((t) => {
          p.rotation.z = Math.sin(t * 1.3 + idx) * 0.04;
        });
      });
      registerHotspot(
        planter,
        "hs-bio-enc",
        "Ecology Lab",
        "encounter",
        new THREE.Vector3(1.35, 1.85, -0.55),
        b.encountersOpen
      );

      // Greenhouse Field Folder on side table
      const bioTable = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.85, 0.8),
        new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.6 })
      );
      bioTable.position.set(0, 0.425, 0.85);
      roomGroup.add(bioTable);
      const bioFolder = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 0.05, 0.56),
        new THREE.MeshStandardMaterial({ color: 0xe6be6d, roughness: 0.65 })
      );
      bioFolder.position.set(0, 0.88, 0.85);
      roomGroup.add(bioFolder);
      registerHotspot(
        bioFolder,
        "hs-bio-folder",
        "Field Dossier",
        "folder",
        new THREE.Vector3(0, 1.28, 0.85),
        b.folderUnread
      );
    }

    // ===================== 10. VIBECODER DESIGN & SHIP STUDIO =====================
    else if (location === "design_studio") {
      buildIndoorShell(0xd6d1c7, 0xf8f5f0, 0xede8df, 0x1e293b);

      // Warm Creative Studio Rug
      const studioRug = new THREE.Mesh(
        new THREE.BoxGeometry(5.0, 0.02, 3.0),
        new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.95 })
      );
      studioRug.position.set(0, 0.01, -0.2);
      roomGroup.add(studioRug);

      // Color Swatch & Wireframe Moodboard on Back Wall
      const moodTex = makeCanvasTexture((ctx, w, h) => {
        ctx.fillStyle = "#18181b";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#f472b6";
        ctx.font = "bold 22px sans-serif";
        ctx.fillText("PRISM VIBECODER STUDIO // UI SYSTEM", 28, 48);
        const swatches = ["#ec4899", "#8b5cf6", "#10b981", "#f59e0b", "#38bdf8"];
        swatches.forEach((hex, idx) => {
          ctx.fillStyle = hex;
          ctx.fillRect(32 + idx * 88, 76, 72, 64);
        });
        ctx.fillStyle = "#e4e4e7";
        ctx.font = "16px monospace";
        ctx.fillText("LCP < 1.8s  |  CLS < 0.05  |  PWA READY", 32, 186);
        ctx.fillStyle = "#34d399";
        ctx.fillText("CLICK BOARD TO SOLVE SHIP CHALLENGES", 32, 220);
      });
      const moodboard = new THREE.Mesh(
        new THREE.BoxGeometry(4.0, 1.75, 0.08),
        new THREE.MeshStandardMaterial({ map: moodTex, roughness: 0.3 })
      );
      moodboard.position.set(0, 2.55, -3.45);
      roomGroup.add(moodboard);
      registerHotspot(
        moodboard,
        "hs-vibe-enc",
        "Ship Challenges",
        "encounter",
        new THREE.Vector3(0, 3.28, -3.45),
        b.encountersOpen
      );

      // Sleek Standing Desk + Studio Chair
      const vibeDesk = new THREE.Mesh(
        new THREE.BoxGeometry(4.1, 0.12, 1.6),
        new THREE.MeshStandardMaterial({ color: 0xfafaf9, roughness: 0.35 })
      );
      vibeDesk.position.set(0, 1.08, -0.35);
      vibeDesk.castShadow = true;
      roomGroup.add(vibeDesk);

      [-1.8, 1.8].forEach((lx) => {
        const leg = new THREE.Mesh(
          new THREE.BoxGeometry(0.12, 1.04, 1.2),
          new THREE.MeshStandardMaterial({ color: 0x18181b })
        );
        leg.position.set(lx, 0.52, -0.35);
        roomGroup.add(leg);
      });

      const vibeChair = createOfficeChair(0xdb2777);
      vibeChair.position.set(0.2, 0, 1.05);
      roomGroup.add(vibeChair);

      // Ultrawide Curved VibeCoder Display
      const codeTex = makeCanvasTexture((ctx, w, h) => {
        ctx.fillStyle = "#09090b";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#a855f7";
        ctx.font = "bold 20px monospace";
        ctx.fillText("AI AGENT // LIVE PREVIEW BUILD", 22, 42);
        ctx.fillStyle = "#38bdf8";
        ctx.font = "16px monospace";
        ctx.fillText("✓ Next.js + Tailwind + Static PWA", 22, 86);
        ctx.fillText("✓ Zero Server Secrets Exposed", 22, 118);
        ctx.fillText("✓ Lighthouse Score: 99 / 100", 22, 150);
        ctx.fillStyle = "#f472b6";
        ctx.fillText("> CLICK DISPLAY TO AUDIT CODE_", 22, 204);
      });
      const ultrawide = new THREE.Mesh(
        new THREE.BoxGeometry(2.15, 0.95, 0.08),
        new THREE.MeshStandardMaterial({ map: codeTex, roughness: 0.2 })
      );
      ultrawide.position.set(0.1, 1.7, -0.7);
      roomGroup.add(ultrawide);
      registerHotspot(
        ultrawide,
        "hs-vibe-term",
        "Code & Audit",
        "terminal",
        new THREE.Vector3(0.1, 2.38, -0.7),
        b.terminalUnread
      );

      // Tablet Mockup Stand on Right
      const tabletStand = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.72, 0.05),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5 })
      );
      tabletStand.position.set(1.5, 1.48, -0.35);
      tabletStand.rotation.y = -0.35;
      tabletStand.rotation.x = -0.15;
      roomGroup.add(tabletStand);

      // Glowing Neon Accent Strip behind desk
      const neonBar = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 0.06, 0.06),
        new THREE.MeshBasicMaterial({ color: 0xec4899 })
      );
      neonBar.position.set(0, 1.15, -1.16);
      roomGroup.add(neonBar);
      animatedObjects.push((t) => {
        neonBar.scale.x = 0.96 + Math.sin(t * 2.4) * 0.04;
      });

      // Product Spec Folder on Left
      const specFolder = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.05, 0.6),
        new THREE.MeshStandardMaterial({ color: 0xe6be6d, roughness: 0.65 })
      );
      specFolder.position.set(-1.35, 1.16, 0.05);
      specFolder.rotation.y = 0.16;
      roomGroup.add(specFolder);
      registerHotspot(
        specFolder,
        "hs-vibe-folder",
        "Product Brief",
        "folder",
        new THREE.Vector3(-1.35, 1.54, 0.05),
        b.folderUnread
      );

      const plant = createPottedPlant(1.2);
      plant.position.set(-2.9, 0, -2.5);
      roomGroup.add(plant);
    }

    // Orbit drag + Raycasting
    let isDragging = false;
    let pointerDownX = 0;
    let pointerDownY = 0;
    let movedDist = 0;
    let targetYaw = 0;
    let currentYaw = 0;
    let targetPitch = 0;
    let currentPitch = 0;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const getPointerNDC = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
      movedDist = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - pointerDownX;
        const dy = e.clientY - pointerDownY;
        movedDist += Math.hypot(dx, dy);
        pointerDownX = e.clientX;
        pointerDownY = e.clientY;
        targetYaw = THREE.MathUtils.clamp(targetYaw - dx * 0.0055, -0.58, 0.58);
        targetPitch = THREE.MathUtils.clamp(targetPitch + dy * 0.0035, -0.22, 0.3);
      } else {
        getPointerNDC(e.clientX, e.clientY);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(clickableMeshes.map((c) => c.mesh), false);
        if (hits.length > 0) {
          const hitObj = hits[0].object;
          const match = clickableMeshes.find((c) => c.mesh === hitObj);
          renderer.domElement.style.cursor = "pointer";
          setHoveredLabel(match ? match.label : null);
        } else {
          renderer.domElement.style.cursor = "grab";
          setHoveredLabel(null);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasClick = movedDist < 8;
      isDragging = false;
      if (!wasClick) return;

      getPointerNDC(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes.map((c) => c.mesh), false);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        const match = clickableMeshes.find((c) => c.mesh === hitObj);
        if (match) onSelectRef.current(match.action);
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let animId = 0;
    const clock = new THREE.Clock();
    let frameCount = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      frameCount++;

      currentYaw += (targetYaw - currentYaw) * 0.08;
      currentPitch += (targetPitch - currentPitch) * 0.08;

      const introFactor = Math.min(1, t / 0.65);
      const easeOut = 1 - Math.pow(1 - introFactor, 3);
      const radius = preset.radius + (1 - easeOut) * 0.8;

      camera.position.x = Math.sin(currentYaw) * radius;
      camera.position.z = preset.lookZ + Math.cos(currentYaw) * radius;
      camera.position.y = preset.height + currentPitch * 2.2 + Math.sin(t * 0.8) * 0.025;
      camera.lookAt(lookTarget);

      for (const fn of animatedObjects) fn(t);
      renderer.render(scene, camera);

      if (frameCount % 2 === 0 && container) {
        const w = container.clientWidth || 800;
        const h = container.clientHeight || 500;
        const nextProjected: ProjectedHotspot[] = hotspots.map((hs) => {
          const v = hs.worldPos.clone().project(camera);
          const x = THREE.MathUtils.clamp((v.x * 0.5 + 0.5) * w, 56, w - 56);
          const y = THREE.MathUtils.clamp((-v.y * 0.5 + 0.5) * h, 34, h - 24);
          const visible = v.z < 1;
          return {
            id: hs.id,
            label: hs.label,
            action: hs.action,
            x,
            y,
            visible,
            badgeCount: hs.badgeCount,
          };
        });
        setProjected(nextProjected);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [
    location,
    badges.folderUnread,
    badges.terminalUnread,
    badges.gossipUnread,
    badges.encountersOpen,
    badges.sideQuestsOpen,
  ]);

  return (
    <div className="relative w-full h-full min-h-[380px] select-none overflow-hidden rounded-xl border border-[var(--border-hairline)] shadow-lg">
      <div ref={containerRef} className="w-full h-full touch-none" />

      {/* Compact, Unobtrusive Micro-Pins positioned cleanly ABOVE each 3D item */}
      {showPins && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {projected.map(
            (hs) =>
              hs.visible && (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => onSelectAction(hs.action)}
                  style={{
                    transform: `translate(-50%, -100%) translate(${hs.x}px, ${hs.y}px)`,
                  }}
                  className="pointer-events-auto absolute left-0 top-0 inline-flex items-center gap-1.5 rounded-md border border-white/30 bg-[#14261f]/82 px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm backdrop-blur-sm transition hover:scale-105 hover:bg-[#2d624d]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="whitespace-nowrap">{hs.label}</span>
                  {typeof hs.badgeCount === "number" && hs.badgeCount > 0 && (
                    <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                      {hs.badgeCount}
                    </span>
                  )}
                </button>
              )
          )}
        </div>
      )}

      {/* Top-Right Compact Pin Visibility Toggle */}
      <button
        type="button"
        onClick={() => setShowPins((s) => !s)}
        className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm hover:bg-black/75"
      >
        {showPins ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
        <span>{showPins ? "Hide Labels" : "Show Labels"}</span>
      </button>

      {/* Bottom-Right Interaction Tip (won't collide with Next.js dev badge) */}
      <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
        <span>Drag to orbit · Tap 3D objects</span>
        {hoveredLabel && (
          <span className="border-l border-white/30 pl-2 font-bold text-emerald-300">
            {hoveredLabel}
          </span>
        )}
      </div>
    </div>
  );
}
