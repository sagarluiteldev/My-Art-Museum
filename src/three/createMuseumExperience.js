import * as THREE from 'three';
import { floorArtworks, wallArtworks } from '../data/museumData';
import { gsap } from '../lib/gsap';

const SCALE = 3.5;
const INNER_RADIUS = 7.4 * SCALE; // 25.90
const OUTER_RADIUS = 12.0 * SCALE; // 42.00
const CENTER_RADIUS = 9.7 * SCALE; // 33.95
const WALL_HEIGHT = 3.6 * SCALE; // 12.60
const FLOOR_OVERHANG = 0.2 * SCALE; // 0.70
const EYE_HEIGHT = 1.55 * SCALE; // 5.425
const LOOK_HEIGHT = 1.5 * SCALE; // 5.25
const TWO_PI = Math.PI * 2;

const THEMES = {
  dark: {
    bg: 0x11151f,
    outerWall: 0xdddad2,
    innerWall: 0xd5d2ca,
    floor: 0x2a2a2e,
    lampOpacity: 0.78,
    poolOpacity: 0.22,
  },
  light: {
    bg: 0xf0efeb,
    outerWall: 0xf2f1ec,
    innerWall: 0xeae9e3,
    floor: 0xd3d1cb,
    lampOpacity: 0.5,
    poolOpacity: 0.09,
  },
};

// Distribute all 7 wall paintings around the full 360° rounded corridor so every
// outer-wall gap stays <= 72° (well within the ~92° forward horizon) with zero empty stretches.
const WALL_BAY_LAYOUT = [
  { artworkIndex: 3, angle: 0.55, side: 'outer', labelLocation: 'Outer wall' }, // Ocean's Form
  { artworkIndex: 0, angle: 1.18, side: 'inner', labelLocation: 'Inner wall' }, // The Loyal Watcher
  { artworkIndex: 1, angle: 1.80, side: 'outer', labelLocation: 'Outer wall' }, // Mist in the Valley
  { artworkIndex: 4, angle: 3.05, side: 'outer', labelLocation: 'Outer wall' }, // Coastal Stones
  { artworkIndex: 2, angle: 3.68, side: 'inner', labelLocation: 'Inner wall' }, // River's Edge
  { artworkIndex: 5, angle: 4.30, side: 'outer', labelLocation: 'Outer wall' }, // Canyon Echoes
  { artworkIndex: 6, angle: 5.55, side: 'outer', labelLocation: 'Finale bay' }, // The Finale
];

// Interleave all 6 floor archive paintings cleanly along the curved floor
const FLOOR_BAY_LAYOUT = [
  { artworkIndex: 0, angle: 0.90, radialOffset: -3.2 }, // Stored Memory
  { artworkIndex: 1, angle: 2.35, radialOffset: 3.2 }, // Flight
  { artworkIndex: 2, angle: 3.38, radialOffset: -3.2 }, // Bear
  { artworkIndex: 3, angle: 4.00, radialOffset: 3.2 }, // Void
  { artworkIndex: 4, angle: 4.92, radialOffset: -3.2 }, // Clouds
  { artworkIndex: 5, angle: 6.00, radialOffset: 3.2 }, // Bear II
];

const NOOP = () => {};

function smoothstep(value, edge0, edge1) {
  const t = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function disposeMaterial(material) {
  if (!material) {
    return;
  }

  Object.values(material).forEach((value) => {
    if (value?.isTexture) {
      value.dispose();
    }
  });

  material.dispose();
}

/**
 * Conforms segmented planar/box geometry smoothly onto the cylindrical wall radius
 * so artworks sit flush along curved walls without overhanging corners.
 */
function curveGeometryToWall(geometry, radius, isInner, zShift = 0) {
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const lx = pos.getX(i);
    const lz = pos.getZ(i) + zShift;
    const theta = lx / radius;

    if (isInner) {
      const r = radius + lz;
      pos.setX(i, r * Math.sin(theta));
      pos.setZ(i, r * Math.cos(theta) - radius);
    } else {
      const r = radius - lz;
      pos.setX(i, r * Math.sin(theta));
      pos.setZ(i, radius - r * Math.cos(theta));
    }
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

/* ── Procedural radial spotlight wash for gallery walls (#fff6e3) ── */
function createWallLampTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.save();
    ctx.translate(128, 118);
    ctx.scale(0.9, 1.05);
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 122);
    grad.addColorStop(0, 'rgba(255, 248, 230, 1)');
    grad.addColorStop(0.28, 'rgba(255, 242, 214, 0.72)');
    grad.addColorStop(0.62, 'rgba(255, 238, 204, 0.25)');
    grad.addColorStop(1, 'rgba(255, 238, 204, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(-145, -145, 290, 290);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ── Procedural elliptical light pool for corridor floor (#ffe8c2) ── */
function createFloorPoolTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.save();
    ctx.translate(128, 128);
    ctx.scale(1, 0.78);
    const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, 124);
    grad.addColorStop(0, 'rgba(255, 232, 194, 1)');
    grad.addColorStop(0.42, 'rgba(255, 232, 194, 0.45)');
    grad.addColorStop(0.78, 'rgba(255, 232, 194, 0.1)');
    grad.addColorStop(1, 'rgba(255, 232, 194, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(-128, -165, 256, 330);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ── 3D Museum wall label (nameplate below paintings) ── */
function createMuseumLabel(artwork, displayLocation) {
  const labelGroup = new THREE.Group();
  labelGroup.visible = false;

  const labelWidth = Math.min(artwork.width * 0.85, 2.2);
  const labelHeight = 0.45;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f5f0e8';
    ctx.fillRect(0, 0, 512, 128);

    ctx.fillStyle = '#9B5B2D';
    ctx.fillRect(0, 0, 512, 3);

    ctx.fillStyle = '#1a1612';
    ctx.font = '600 32px Georgia, serif';
    ctx.fillText(artwork.title, 20, 42, 470);

    ctx.fillStyle = '#6b6055';
    ctx.font = '300 20px Arial, sans-serif';
    const subtitle = [displayLocation, artwork.chapter].filter(Boolean).join('  ·  ');
    ctx.fillText(subtitle, 20, 76, 470);

    ctx.fillStyle = 'rgba(26, 22, 18, 0.08)';
    ctx.fillRect(20, 100, 472, 1);
  }

  const labelTex = new THREE.CanvasTexture(canvas);
  labelTex.colorSpace = THREE.SRGBColorSpace;

  const plateMat = new THREE.MeshBasicMaterial({
    map: labelTex,
    toneMapped: false,
  });
  const plateGeo = new THREE.PlaneGeometry(labelWidth, labelHeight);
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.position.set(0, -(artwork.height / 2) - 0.15 - labelHeight / 2, 0.16);
  labelGroup.add(plate);

  const bracketMat = new THREE.MeshBasicMaterial({ color: 0x9b5b2d, toneMapped: false });
  const bracketGeo = new THREE.PlaneGeometry(0.02, labelHeight + 0.1);

  const leftBracket = new THREE.Mesh(bracketGeo, bracketMat);
  leftBracket.position.set(-labelWidth / 2 - 0.04, plate.position.y, 0.162);
  labelGroup.add(leftBracket);

  const rightBracket = new THREE.Mesh(bracketGeo, bracketMat);
  rightBracket.position.set(labelWidth / 2 + 0.04, plate.position.y, 0.162);
  labelGroup.add(rightBracket);

  return labelGroup;
}

function createFallbackTexture(title) {
  const surface = document.createElement('canvas');
  surface.width = 1024;
  surface.height = 1024;

  const context = surface.getContext('2d');
  if (!context) {
    return null;
  }

  const gradient = context.createLinearGradient(0, 0, 1024, 1024);
  gradient.addColorStop(0, '#2a2117');
  gradient.addColorStop(1, '#0f0c09');

  context.fillStyle = gradient;
  context.fillRect(0, 0, 1024, 1024);
  context.strokeStyle = 'rgba(255, 234, 203, 0.22)';
  context.lineWidth = 12;
  context.strokeRect(72, 72, 880, 880);
  context.fillStyle = '#f7e9d0';
  context.font = '700 88px "Bodoni Moda", Georgia, serif';
  context.fillText(title.toUpperCase(), 110, 210, 804);
  context.fillStyle = 'rgba(247, 233, 208, 0.7)';
  context.font = '500 34px "Instrument Sans", Arial, sans-serif';
  context.fillText('Archive transfer / image unavailable', 112, 270, 680);

  for (let index = 0; index < 1200; index += 1) {
    const alpha = Math.random() * 0.08;
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const radius = Math.random() * 2 + 0.5;
    context.fillStyle = `rgba(255, 248, 235, ${alpha})`;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  const texture = new THREE.CanvasTexture(surface);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Creates the continuous 360-degree rounded gallery corridor matching shutabug.com,
 * preserving all existing wall and floor paintings with scroll/drag/keyboard walk behavior.
 */
export function createMuseumExperience({
  canvas,
  initialTheme = 'dark',
  onLoadingProgress = NOOP,
  onLoaded = NOOP,
  onArtworkChange = NOOP,
  onNavigationChange = NOOP,
  reducedMotion = false,
}) {
  let currentTheme = THEMES[initialTheme] ? initialTheme : 'dark';
  const palette = THEMES[currentTheme];

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(palette.bg);
  scene.fog = null;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = false;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const aspect = window.innerWidth / window.innerHeight;
  const camera = new THREE.PerspectiveCamera(aspect < 1 ? 65 : 48, aspect, 0.1, 220);

  let isDestroyed = false;
  let hoveredPainting = null;
  let focusedArt = null;
  let frameId = null;

  const focusGoalPos = new THREE.Vector3();
  const focusGoalLook = new THREE.Vector3();

  const pointer = new THREE.Vector2(10, 10);
  const lookPointer = new THREE.Vector2(0, 0);
  const raycaster = new THREE.Raycaster();
  const paintings = [];
  const innerFadeMaterials = [];
  const lampMaterials = [];
  const poolMaterials = [];

  const loadingManager = new THREE.LoadingManager();
  loadingManager.onProgress = (_url, loaded, total) => {
    onLoadingProgress(total === 0 ? 0 : loaded / total);
  };

  let loadedFired = false;
  const walk = {
    phase: reducedMotion ? 'walk' : 'wait',
    flyElapsed: 0,
    flyDuration: 4.5,
    flyFrom: -5.0,
    flyTo: 0,
    at: reducedMotion ? 0 : -5.0,
    target: 0,
    velocity: 0,
    hasInteracted: false,
  };

  const triggerLoaded = () => {
    if (isDestroyed || loadedFired) {
      return;
    }
    loadedFired = true;
    onLoadingProgress(1);
    onLoaded();
    if (!reducedMotion && walk.phase === 'wait') {
      walk.phase = 'flyin';
      walk.flyElapsed = 0;
    }
  };

  loadingManager.onLoad = triggerLoaded;
  const loadFallbackTimer = window.setTimeout(triggerLoaded, 6000);

  const artworkLoader = new THREE.TextureLoader(loadingManager);
  artworkLoader.setCrossOrigin('anonymous');

  /* ── Rounded Circular Corridor Architecture (no custom walls or ceiling) ── */
  const roomGroup = new THREE.Group();

  const outerWallMat = new THREE.MeshBasicMaterial({
    color: palette.outerWall,
    side: THREE.BackSide,
    toneMapped: false,
  });
  const outerWall = new THREE.Mesh(
    new THREE.CylinderGeometry(OUTER_RADIUS, OUTER_RADIUS, WALL_HEIGHT, 160, 1, true),
    outerWallMat,
  );
  outerWall.position.y = WALL_HEIGHT / 2;
  roomGroup.add(outerWall);

  const innerWallMat = new THREE.MeshBasicMaterial({
    color: palette.innerWall,
    side: THREE.FrontSide,
    transparent: true,
    opacity: reducedMotion ? 1 : 0,
    toneMapped: false,
  });
  innerFadeMaterials.push(innerWallMat);
  const innerWall = new THREE.Mesh(
    new THREE.CylinderGeometry(INNER_RADIUS, INNER_RADIUS, WALL_HEIGHT, 120, 1, true),
    innerWallMat,
  );
  innerWall.position.y = WALL_HEIGHT / 2;
  roomGroup.add(innerWall);

  const floorMat = new THREE.MeshBasicMaterial({
    color: palette.floor,
    toneMapped: false,
  });
  const floor = new THREE.Mesh(
    new THREE.RingGeometry(INNER_RADIUS - FLOOR_OVERHANG, OUTER_RADIUS + FLOOR_OVERHANG, 160),
    floorMat,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  roomGroup.add(floor);

  scene.add(roomGroup);

  /* ── Soft uniform fill light only for 3D painting frames/mats ── */
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
  scene.add(ambientLight);
  const hemiLight = new THREE.HemisphereLight(0xfffaf0, 0xd8d3c9, 0.9);
  scene.add(hemiLight);

  const wallLampTexture = createWallLampTexture();
  const floorPoolTexture = createFloorPoolTexture();

  const addWallLightWash = (artwork, angle, side, centerY) => {
    const isOuter = side === 'outer';
    const radius = isOuter ? OUTER_RADIUS - 0.04 : INNER_RADIUS + 0.04;
    const haloWidth = Math.max(9.0, artwork.width * 1.85);
    const haloHeight = Math.min(WALL_HEIGHT - 0.4, Math.max(9.5, artwork.height + 3.8));
    const thetaLength = haloWidth / radius;
    const thetaStart = angle - thetaLength / 2;

    const lampGeo = new THREE.CylinderGeometry(
      radius,
      radius,
      haloHeight,
      24,
      1,
      true,
      thetaStart,
      thetaLength,
    );
    const lampMat = new THREE.MeshBasicMaterial({
      map: wallLampTexture,
      transparent: true,
      opacity: palette.lampOpacity,
      side: isOuter ? THREE.BackSide : THREE.FrontSide,
      depthWrite: false,
      toneMapped: false,
    });
    lampMaterials.push(lampMat);
    if (!isOuter) {
      innerFadeMaterials.push(lampMat);
    }

    const clampedY = Math.max(
      haloHeight / 2 + 0.2,
      Math.min(WALL_HEIGHT - haloHeight / 2 - 0.2, centerY + 0.35),
    );
    const lampMesh = new THREE.Mesh(lampGeo, lampMat);
    lampMesh.position.y = clampedY;
    lampMesh.renderOrder = isOuter ? 1 : 2;
    roomGroup.add(lampMesh);

    if (isOuter) {
      const poolGroup = new THREE.Group();
      const poolRadius = OUTER_RADIUS - 3.6;
      poolGroup.position.set(
        poolRadius * Math.sin(angle),
        0.02,
        poolRadius * Math.cos(angle),
      );
      poolGroup.rotation.y = angle + Math.PI;

      const poolMat = new THREE.MeshBasicMaterial({
        map: floorPoolTexture,
        transparent: true,
        opacity: palette.poolOpacity,
        depthWrite: false,
        toneMapped: false,
      });
      poolMaterials.push(poolMat);

      const poolMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(Math.max(8.5, artwork.width * 1.55), 6.5),
        poolMat,
      );
      poolMesh.rotation.x = -Math.PI / 2;
      poolMesh.renderOrder = 1;
      poolGroup.add(poolMesh);
      roomGroup.add(poolGroup);
    }
  };

  const createPainting = (artwork, placement) => {
    const { angle, side, radialOffset = 0, labelLocation } = placement;
    const isFloor = side === 'floor';
    const isInner = side === 'inner';
    const displayLocation = labelLocation || artwork.location;

    const group = new THREE.Group();

    if (isFloor) {
      const floorRadius = CENTER_RADIUS + radialOffset;
      group.position.set(
        floorRadius * Math.sin(angle),
        0.09,
        floorRadius * Math.cos(angle),
      );
      group.rotation.order = 'YXZ';
      group.rotation.set(-Math.PI / 2, angle - Math.PI / 2, 0);
    } else {
      const centerY = artwork.height > 6 ? 5.55 : 5.3;

      if (isInner) {
        group.position.set(
          INNER_RADIUS * Math.sin(angle),
          centerY,
          INNER_RADIUS * Math.cos(angle),
        );
        group.rotation.set(0, angle, 0);
      } else {
        group.position.set(
          OUTER_RADIUS * Math.sin(angle),
          centerY,
          OUTER_RADIUS * Math.cos(angle),
        );
        group.rotation.set(0, angle + Math.PI, 0);
      }

      addWallLightWash(artwork, angle, side, centerY);
    }

    const frameBorder = 0.2;
    const wallRadius = isInner ? INNER_RADIUS : OUTER_RADIUS;

    const frameGeo = new THREE.BoxGeometry(
      artwork.width + frameBorder * 2,
      artwork.height + frameBorder * 2,
      0.14,
      isFloor ? 1 : 16,
      1,
      1,
    );
    if (!isFloor) {
      curveGeometryToWall(frameGeo, wallRadius, isInner, 0.08);
    }

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x171311,
      roughness: 0.25,
      metalness: 0.2,
      transparent: isInner,
      opacity: isInner && !reducedMotion ? 0 : 1,
    });
    const frame = new THREE.Mesh(frameGeo, frameMat);
    group.add(frame);

    const mountGeo = new THREE.PlaneGeometry(
      artwork.width + 0.08,
      artwork.height + 0.08,
      isFloor ? 1 : 16,
      1,
    );
    if (!isFloor) {
      curveGeometryToWall(mountGeo, wallRadius, isInner, 0.153);
    }

    const mountMat = new THREE.MeshStandardMaterial({
      color: 0xe7ddcd,
      roughness: 0.78,
      metalness: 0.02,
      transparent: isInner,
      opacity: isInner && !reducedMotion ? 0 : 1,
    });
    const mount = new THREE.Mesh(mountGeo, mountMat);
    if (isFloor) {
      mount.position.z = 0.072;
    }
    mount.renderOrder = 1;
    group.add(mount);

    const artGeo = new THREE.PlaneGeometry(
      artwork.width,
      artwork.height,
      isFloor ? 1 : 16,
      1,
    );
    if (!isFloor) {
      curveGeometryToWall(artGeo, wallRadius, isInner, 0.16);
    }

    const artMat = new THREE.MeshBasicMaterial({
      color: 0x302821,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      transparent: isInner,
      opacity: isInner && !reducedMotion ? 0 : 1,
    });
    const artMesh = new THREE.Mesh(artGeo, artMat);
    if (isFloor) {
      artMesh.position.z = 0.08;
    }
    artMesh.renderOrder = 2;
    artMesh.userData = {
      ...artwork,
      location: displayLocation,
      isArt: true,
      parentGroup: group,
      isFloor,
      angle,
    };
    group.add(artMesh);
    paintings.push(artMesh);

    if (isInner) {
      innerFadeMaterials.push(frameMat, mountMat, artMat);
    }

    if (!isFloor) {
      const label = createMuseumLabel(artwork, displayLocation);
      group.add(label);
      group.userData.label = label;
    }

    artworkLoader.load(
      artwork.url,
      (texture) => {
        if (isDestroyed) {
          texture.dispose();
          return;
        }

        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
        artMesh.material.map = texture;
        artMesh.material.color.setHex(0xffffff);
        artMesh.material.needsUpdate = true;
      },
      undefined,
      () => {
        if (isDestroyed) {
          return;
        }

        const fallback = createFallbackTexture(artwork.title);
        if (fallback) {
          artMesh.material.map = fallback;
          artMesh.material.color.setHex(0xffffff);
          artMesh.material.needsUpdate = true;
        }
      },
    );

    scene.add(group);
  };

  WALL_BAY_LAYOUT.forEach((layout) => {
    const artwork = wallArtworks[layout.artworkIndex];
    if (artwork) {
      createPainting(artwork, layout);
    }
  });

  FLOOR_BAY_LAYOUT.forEach((layout) => {
    const artwork = floorArtworks[layout.artworkIndex];
    if (artwork) {
      createPainting(artwork, { ...layout, side: 'floor', labelLocation: artwork.location });
    }
  });

  /* ── Interaction, Walk & Camera Control (shutabug.com behavior) ── */
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let lastDragX = 0;
  let lastDragY = 0;
  let dragDistance = 0;

  const markUserInteracted = () => {
    if (walk.phase !== 'walk') {
      walk.phase = 'walk';
      walk.target = walk.at;
    }
    walk.hasInteracted = true;
  };

  const showLabel = (group) => {
    const label = group?.userData?.label;
    if (!label || label.visible) {
      return;
    }
    label.visible = true;
    label.position.y = -0.1;
    label.children.forEach((child) => {
      if (child.material) {
        child.material.transparent = true;
        child.material.opacity = 0;
      }
    });
    gsap.to(label.position, {
      y: 0,
      duration: 0.4,
      ease: 'power2.out',
    });
    label.children.forEach((child) => {
      if (child.material) {
        gsap.to(child.material, { opacity: 1, duration: 0.35, delay: 0.05 });
      }
    });
  };

  const hideLabel = (group) => {
    const label = group?.userData?.label;
    if (!label || !label.visible) {
      return;
    }
    gsap.to(label.position, {
      y: -0.1,
      duration: 0.25,
      ease: 'power2.in',
      onComplete: () => {
        label.visible = false;
      },
    });
    label.children.forEach((child) => {
      if (child.material) {
        gsap.to(child.material, { opacity: 0, duration: 0.2 });
      }
    });
  };

  const emitArtworkInfo = (artMesh) => {
    if (!artMesh) {
      onArtworkChange(null);
      return;
    }
    onArtworkChange({
      title: artMesh.userData.title,
      desc: artMesh.userData.desc,
      chapter: artMesh.userData.chapter,
      location: artMesh.userData.location,
    });
  };

  const clearHover = () => {
    if (!hoveredPainting) {
      return;
    }

    const prevArt = hoveredPainting;
    const group = prevArt.userData.parentGroup;

    if (!focusedArt || focusedArt !== prevArt) {
      gsap.to(group.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.35,
        ease: 'power2.out',
      });
      hideLabel(group);
    }

    hoveredPainting = null;
    if (focusedArt) {
      emitArtworkInfo(focusedArt);
    } else {
      onArtworkChange(null);
    }
    document.body.style.cursor = isDragging ? 'grabbing' : 'grab';
  };

  const focusOnPainting = (artMesh) => {
    if (focusedArt && focusedArt !== artMesh) {
      const prevGroup = focusedArt.userData.parentGroup;
      if (prevGroup !== hoveredPainting?.userData?.parentGroup) {
        hideLabel(prevGroup);
      }
    }

    focusedArt = artMesh;
    const group = artMesh.userData.parentGroup;
    gsap.to(group.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 0.35,
      ease: 'power2.out',
    });
    showLabel(group);
    emitArtworkInfo(artMesh);

    const artWidth = artMesh.userData.width || 2;
    const artHeight = artMesh.userData.height || 1.5;
    const fovRad = (camera.fov * Math.PI) / 180;
    const totalW = artWidth + 0.8;
    const totalH = artHeight + (artMesh.userData.isFloor ? 0.6 : 1.5);
    const distH = totalH / 0.72 / (2 * Math.tan(fovRad / 2));
    const distW = totalW / 0.76 / (2 * Math.tan(fovRad / 2) * camera.aspect);
    const maxCorridorSpan = OUTER_RADIUS - INNER_RADIUS - 2.0;
    const dist = Math.min(maxCorridorSpan, Math.max(distH, distW));

    const worldPos = new THREE.Vector3();
    group.getWorldPosition(worldPos);

    if (artMesh.userData.isFloor) {
      const a = artMesh.userData.angle;
      const tangentX = Math.cos(a);
      const tangentZ = -Math.sin(a);
      focusGoalLook.copy(worldPos);
      focusGoalPos.set(
        worldPos.x - tangentX * (dist * 0.42),
        worldPos.y + dist * 0.92,
        worldPos.z - tangentZ * (dist * 0.42),
      );
    } else {
      const worldQuat = new THREE.Quaternion();
      group.getWorldQuaternion(worldQuat);
      const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(worldQuat).normalize();
      focusGoalLook.set(worldPos.x, worldPos.y - 0.35, worldPos.z);
      focusGoalPos.copy(worldPos).addScaledVector(normal, dist);
      focusGoalPos.y = Math.max(EYE_HEIGHT * 0.85, worldPos.y - 0.15);
    }
  };

  const closeFocus = () => {
    if (!focusedArt) {
      return;
    }
    const prevArt = focusedArt;
    focusedArt = null;
    if (hoveredPainting !== prevArt) {
      hideLabel(prevArt.userData.parentGroup);
    }
    if (hoveredPainting) {
      emitArtworkInfo(hoveredPainting);
    } else {
      onArtworkChange(null);
    }
  };

  const handlePointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') {
      return;
    }
    if (event.target instanceof Element && event.target.closest('[data-ui-lock]')) {
      return;
    }

    isDragging = true;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    lastDragX = event.clientX;
    lastDragY = event.clientY;
    dragDistance = 0;
    document.body.style.cursor = 'grabbing';
  };

  const handlePointerMove = (event) => {
    const normX = (event.clientX / window.innerWidth) * 2 - 1;
    const normY = -(event.clientY / window.innerHeight) * 2 + 1;

    lookPointer.set(normX, normY);

    if (isDragging) {
      const dx = event.clientX - lastDragX;
      const dy = event.clientY - lastDragY;
      lastDragX = event.clientX;
      lastDragY = event.clientY;
      dragDistance = Math.hypot(event.clientX - dragStartX, event.clientY - dragStartY);

      if (dragDistance > 4) {
        markUserInteracted();
        if (focusedArt) {
          closeFocus();
        }
        walk.target += -dx * 0.0028 - dy * 0.0018;
      }
      return;
    }

    if (event.target instanceof Element && event.target.closest('[data-ui-lock]')) {
      pointer.set(10, 10);
      return;
    }

    pointer.set(normX, normY);
  };

  const handlePointerUp = () => {
    if (!isDragging) {
      return;
    }
    isDragging = false;
    document.body.style.cursor = hoveredPainting ? 'pointer' : 'grab';
  };

  const handleWheel = (event) => {
    if (event.target instanceof Element && event.target.closest('[data-ui-lock]')) {
      return;
    }

    event.preventDefault();
    markUserInteracted();

    if (focusedArt) {
      closeFocus();
    }

    let delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    if (event.deltaMode === 1) {
      delta *= 32;
    } else if (event.deltaMode === 2) {
      delta *= window.innerHeight;
    }

    const clamped = Math.max(-240, Math.min(240, delta));
    walk.target += clamped * 0.0012;
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape' && focusedArt) {
      closeFocus();
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      markUserInteracted();
      if (focusedArt) {
        closeFocus();
      }
      walk.target += 0.18;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      markUserInteracted();
      if (focusedArt) {
        closeFocus();
      }
      walk.target -= 0.18;
    }
  };

  const handleClick = (event) => {
    if (dragDistance > 6) {
      dragDistance = 0;
      return;
    }
    if (!(event.target instanceof Element) || event.target.closest('[data-ui-lock]')) {
      return;
    }

    if (!hoveredPainting) {
      if (focusedArt) {
        closeFocus();
      }
      return;
    }

    if (focusedArt === hoveredPainting) {
      closeFocus();
      return;
    }

    focusOnPainting(hoveredPainting);
  };

  const handleResize = () => {
    const nextAspect = window.innerWidth / window.innerHeight;
    camera.aspect = nextAspect;
    camera.fov = nextAspect < 1 ? 65 : 48;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  };

  // Set initial camera coordinates at center of rotunda (or centerline if reducedMotion)
  const initialR = reducedMotion ? CENTER_RADIUS : CENTER_RADIUS / Math.sqrt(10);
  const initialAngle = reducedMotion ? 0 : -Math.atan(3);
  camera.position.set(
    initialR * Math.sin(initialAngle),
    EYE_HEIGHT,
    initialR * Math.cos(initialAngle),
  );

  const goalPos = new THREE.Vector3();
  const goalLook = new THREE.Vector3();
  const smoothedLook = new THREE.Vector3(
    CENTER_RADIUS * Math.sin(0.32),
    LOOK_HEIGHT,
    CENTER_RADIUS * Math.cos(0.32),
  );
  camera.lookAt(smoothedLook);

  let lastTime = performance.now();
  let lastProgressEmit = -1;
  let lastMovingEmit = false;
  let lastInteractedEmit = false;
  let innerMaterialsSolid = reducedMotion;

  document.body.style.cursor = 'grab';

  const animate = () => {
    if (isDestroyed) {
      return;
    }

    frameId = requestAnimationFrame(animate);

    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
    const elapsed = now * 0.001;
    lastTime = now;

    // ── Walk & Fly-In Camera Kinematics ──
    const damp = Math.min(1, dt * (reducedMotion ? 20 : 2.4));

    if (focusedArt) {
      const focusDamp = Math.min(1, dt * (reducedMotion ? 20 : 3.6));
      camera.position.lerp(focusGoalPos, focusDamp);
      smoothedLook.lerp(focusGoalLook, focusDamp);
      camera.lookAt(smoothedLook);
    } else if (walk.phase === 'wait') {
      walk.at = walk.flyFrom;
      goalPos.set(
        (CENTER_RADIUS / Math.sqrt(10)) * Math.sin(walk.flyTo - Math.atan(3)),
        EYE_HEIGHT,
        (CENTER_RADIUS / Math.sqrt(10)) * Math.cos(walk.flyTo - Math.atan(3)),
      );
      goalLook.set(
        CENTER_RADIUS * Math.sin(walk.at + 0.32),
        LOOK_HEIGHT,
        CENTER_RADIUS * Math.cos(walk.at + 0.32),
      );
      camera.position.copy(goalPos);
      smoothedLook.copy(goalLook);
      camera.lookAt(smoothedLook);
    } else if (walk.phase === 'flyin') {
      walk.flyElapsed += dt;
      const t = Math.min(1, walk.flyElapsed / walk.flyDuration);
      const eased = 1 - Math.pow(1 - t, 3);
      walk.at = walk.flyFrom + (walk.flyTo - walk.flyFrom) * eased;

      const bob = 0.012 * SCALE * Math.sin(1.4 * elapsed);
      goalPos.set(
        CENTER_RADIUS * Math.sin(walk.at),
        EYE_HEIGHT + bob,
        CENTER_RADIUS * Math.cos(walk.at),
      );
      const lookAngle = walk.at + 0.32 + 0.25 * lookPointer.x;
      const lookY = LOOK_HEIGHT + 0.25 * SCALE * lookPointer.y;
      goalLook.set(
        CENTER_RADIUS * Math.sin(lookAngle),
        lookY,
        CENTER_RADIUS * Math.cos(lookAngle),
      );

      camera.position.lerp(goalPos, damp);
      smoothedLook.lerp(goalLook, damp);
      camera.lookAt(smoothedLook);

      if (t >= 1) {
        walk.phase = 'walk';
        walk.target = walk.at;
      }
    } else {
      if (!isDragging && !reducedMotion) {
        walk.target += 0.0075 * dt;
      }
      const prevAt = walk.at;
      walk.at += (walk.target - walk.at) * damp;
      walk.velocity = (walk.at - prevAt) / dt;

      const bob = reducedMotion ? 0 : 0.012 * SCALE * Math.sin(1.4 * elapsed);
      goalPos.set(
        CENTER_RADIUS * Math.sin(walk.at),
        EYE_HEIGHT + bob,
        CENTER_RADIUS * Math.cos(walk.at),
      );

      const lookAngle = walk.at + 0.32 + (reducedMotion ? 0 : 0.25 * lookPointer.x);
      const lookY = LOOK_HEIGHT + (reducedMotion ? 0 : 0.25 * SCALE * lookPointer.y);
      goalLook.set(
        CENTER_RADIUS * Math.sin(lookAngle),
        lookY,
        CENTER_RADIUS * Math.cos(lookAngle),
      );

      camera.position.lerp(goalPos, damp);
      smoothedLook.lerp(goalLook, damp);
      camera.lookAt(smoothedLook);
    }

    // ── Smooth Inner-Wall Fade During Rotunda Fly-In ──
    const radialDist = Math.hypot(camera.position.x, camera.position.z);
    const fadeFactor = smoothstep(
      radialDist,
      INNER_RADIUS + 0.2 * SCALE,
      INNER_RADIUS + 1.8 * SCALE,
    );

    if (!innerMaterialsSolid || fadeFactor < 0.999) {
      innerWallMat.opacity = fadeFactor;
      for (let i = 0; i < innerFadeMaterials.length; i += 1) {
        const mat = innerFadeMaterials[i];
        if (mat !== innerWallMat) {
          mat.opacity = lampMaterials.includes(mat)
            ? THEMES[currentTheme].lampOpacity * fadeFactor
            : fadeFactor;
        }
      }
      if (fadeFactor >= 0.999 && walk.phase === 'walk') {
        innerMaterialsSolid = true;
      }
    }

    // ── Emit Normalized Loop Progress to HUD ──
    if (walk.phase === 'walk') {
      const normalizedProgress = (((walk.at % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
      const isMoving = Math.abs(walk.target - walk.at) > 0.015;
      if (
        Math.abs(normalizedProgress - lastProgressEmit) > 0.005 ||
        isMoving !== lastMovingEmit ||
        walk.hasInteracted !== lastInteractedEmit
      ) {
        lastProgressEmit = normalizedProgress;
        lastMovingEmit = isMoving;
        lastInteractedEmit = walk.hasInteracted;
        onNavigationChange({
          progress: normalizedProgress,
          velocity: walk.velocity,
          isMoving,
          hasInteracted: walk.hasInteracted,
        });
      }
    }

    // ── Painting Hover Raycast ──
    if (!isDragging) {
      raycaster.setFromCamera(pointer, camera);
      const intersections = raycaster.intersectObjects(paintings);

      if (intersections.length > 0) {
        const nextPainting = intersections[0].object;

        if (hoveredPainting !== nextPainting) {
          clearHover();
          hoveredPainting = nextPainting;
          document.body.style.cursor = 'pointer';

          const parentGroup = hoveredPainting.userData.parentGroup;

          if (focusedArt !== hoveredPainting) {
            gsap.to(parentGroup.scale, {
              x: 1.02,
              y: 1.02,
              z: 1.02,
              duration: 0.4,
              ease: 'power2.out',
            });
          }

          showLabel(parentGroup);
          if (!focusedArt) {
            emitArtworkInfo(hoveredPainting);
          }
        }
      } else {
        clearHover();
      }
    }

    renderer.render(scene, camera);
  };

  window.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);
  window.addEventListener('wheel', handleWheel, { passive: false });
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('click', handleClick);
  window.addEventListener('resize', handleResize);

  animate();

  return {
    setTheme(nextTheme) {
      if (!THEMES[nextTheme]) {
        return;
      }
      currentTheme = nextTheme;
      const nextPalette = THEMES[nextTheme];
      scene.background.setHex(nextPalette.bg);
      outerWallMat.color.setHex(nextPalette.outerWall);
      innerWallMat.color.setHex(nextPalette.innerWall);
      floorMat.color.setHex(nextPalette.floor);
      lampMaterials.forEach((mat) => {
        mat.opacity =
          nextPalette.lampOpacity * (innerFadeMaterials.includes(mat) ? innerWallMat.opacity : 1);
      });
      poolMaterials.forEach((mat) => {
        mat.opacity = nextPalette.poolOpacity;
      });
    },
    stepAngle(deltaRad) {
      markUserInteracted();
      if (focusedArt) {
        closeFocus();
      }
      walk.target += deltaRad;
    },
    destroy() {
      isDestroyed = true;
      window.clearTimeout(loadFallbackTimer);

      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('click', handleClick);
      window.removeEventListener('resize', handleResize);

      document.body.style.cursor = '';

      if (frameId) {
        cancelAnimationFrame(frameId);
      }

      clearHover();

      scene.traverse((object) => {
        if (object.geometry) {
          object.geometry.dispose();
        }

        if (Array.isArray(object.material)) {
          object.material.forEach(disposeMaterial);
        } else if (object.material) {
          disposeMaterial(object.material);
        }
      });

      wallLampTexture.dispose();
      floorPoolTexture.dispose();
      renderer.dispose();
    },
  };
}
