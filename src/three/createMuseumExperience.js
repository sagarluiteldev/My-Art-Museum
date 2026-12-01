import * as THREE from 'three';
import {
  extraGalleryFrames,
  floorArtworks,
  galleryCollections,
  wallArtworks,
} from '../data/museumData';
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

// Build a dense 360° circular gallery ring:
// All paintings (including the 6 former floor archive works) hang upright on the curved walls
// alongside reserved studio frames (~25 outer bays + 13 inner bays = 38 upright wall frames).
function buildCorridorLayout() {
  const outerItems = [
    wallArtworks[3], // Ocean's Form
    extraGalleryFrames[0],
    floorArtworks[0], // Stored Memory (upright gallery wall scale)
    extraGalleryFrames[1],
    wallArtworks[1], // Mist in the Valley
    extraGalleryFrames[3],
    floorArtworks[1], // Flight
    extraGalleryFrames[4],
    extraGalleryFrames[6],
    wallArtworks[4], // Coastal Stones
    extraGalleryFrames[7],
    floorArtworks[2], // Bear
    extraGalleryFrames[8],
    extraGalleryFrames[10],
    wallArtworks[5], // Canyon Echoes
    extraGalleryFrames[11],
    floorArtworks[3], // Void
    extraGalleryFrames[12],
    wallArtworks[6], // The Finale
    extraGalleryFrames[14],
    floorArtworks[4], // Clouds
    extraGalleryFrames[15],
    extraGalleryFrames[16],
    extraGalleryFrames[17],
    extraGalleryFrames[18],
  ];

  const innerItems = [
    wallArtworks[0], // The Loyal Watcher
    extraGalleryFrames[2],
    extraGalleryFrames[5],
    extraGalleryFrames[19],
    wallArtworks[2], // River's Edge
    extraGalleryFrames[9],
    floorArtworks[5], // Bear II
    extraGalleryFrames[13],
    extraGalleryFrames[20],
    extraGalleryFrames[21],
    extraGalleryFrames[22],
    extraGalleryFrames[23],
    extraGalleryFrames[24],
  ];

  const wallPlacements = [];

  outerItems.forEach((artwork, idx) => {
    if (!artwork) return;
    const angle = 0.28 + idx * (TWO_PI / outerItems.length);
    wallPlacements.push({ artwork, angle, side: 'outer' });
  });

  innerItems.forEach((artwork, idx) => {
    if (!artwork) return;
    const angle = 0.42 + idx * (TWO_PI / innerItems.length);
    wallPlacements.push({ artwork, angle, side: 'inner' });
  });

  return { wallPlacements };
}

const NOOP = () => {};

function normalizeAngle(rad) {
  return ((rad % TWO_PI) + TWO_PI) % TWO_PI;
}

function angularDistance(a, b) {
  const diff = Math.abs(normalizeAngle(a) - normalizeAngle(b));
  return Math.min(diff, TWO_PI - diff);
}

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

/* ── Clean minimalist gallery study texture for extra frames & CORS fallback ── */
function createStudioStudyTexture(artwork, seedIndex = 0) {
  const surface = document.createElement('canvas');
  surface.width = 512;
  surface.height = 512;

  const ctx = surface.getContext('2d');
  if (!ctx) {
    return null;
  }

  const palette = artwork.palette || ['#262320', '#a98761', '#efeae0'];
  const [darkTone, midTone, lightTone] = palette;

  const bgGrad = ctx.createLinearGradient(0, 0, 512, 512);
  bgGrad.addColorStop(0, lightTone);
  bgGrad.addColorStop(1, '#e4ddd1');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle geometric studio composition (different layout per frame seed)
  const variant = seedIndex % 3;
  if (variant === 0) {
    ctx.fillStyle = darkTone;
    ctx.fillRect(58, 64, 396, 240);
    ctx.fillStyle = midTone;
    ctx.beginPath();
    ctx.arc(256, 324, 98, 0, Math.PI * 2);
    ctx.fill();
  } else if (variant === 1) {
    ctx.fillStyle = midTone;
    ctx.fillRect(54, 54, 404, 404);
    ctx.fillStyle = darkTone;
    ctx.beginPath();
    ctx.moveTo(54, 458);
    ctx.quadraticCurveTo(256, 140, 458, 340);
    ctx.lineTo(458, 458);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = darkTone;
    ctx.fillRect(70, 70, 178, 372);
    ctx.fillStyle = midTone;
    ctx.fillRect(268, 120, 174, 322);
  }

  // Subtle linen grain
  ctx.fillStyle = 'rgba(20, 18, 16, 0.035)';
  for (let i = 0; i < 650; i += 1) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    ctx.fillRect(x, y, 2, 2);
  }

  const texture = new THREE.CanvasTexture(surface);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Creates the dense 360-degree rounded painting gallery corridor matching shutabug.com,
 * with no preloader block and no hover/click wall nameplates below paintings.
 */
export function createMuseumExperience({
  canvas,
  initialTheme = 'dark',
  onHoverChange = NOOP,
  onOpenArtwork = NOOP,
  onActiveCollectionChange = NOOP,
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

  const getCorridorFraming = (nextAspect) => {
    if (nextAspect >= 1.05) {
      return {
        fov: 48,
        camRadius: CENTER_RADIUS,
        yawInward: 0.16,
      };
    }

    // Keep portrait horizontal FOV wide enough and gently lean the camera lane + gaze
    // toward the corridor center-left so both the left (inner) and right (outer) walls
    // and their paintings remain clearly visible and tappable on mobile screens.
    const portraitBlend = Math.min(1, Math.max(0, (1.05 - nextAspect) / 0.4));
    const targetHfovRad = THREE.MathUtils.degToRad(48);
    const computedVfov = THREE.MathUtils.radToDeg(
      2 * Math.atan(Math.tan(targetHfovRad / 2) / Math.max(0.35, nextAspect)),
    );

    return {
      fov: Math.min(84, Math.max(48, computedVfov)),
      camRadius: THREE.MathUtils.lerp(CENTER_RADIUS, INNER_RADIUS + 5.5, portraitBlend),
      yawInward: THREE.MathUtils.lerp(0.16, 0.415, portraitBlend),
    };
  };

  let corridorFraming = getCorridorFraming(window.innerWidth / window.innerHeight);
  const camera = new THREE.PerspectiveCamera(
    corridorFraming.fov,
    window.innerWidth / window.innerHeight,
    0.1,
    220,
  );

  let isDestroyed = false;
  let hoveredPainting = null;
  let focusedArt = null;
  let frameId = null;

  const focusGoalPos = new THREE.Vector3();
  const focusGoalLook = new THREE.Vector3();

  const pointer = new THREE.Vector2(10, 10);
  const clientPointer = { x: 0, y: 0 };
  const lookPointer = new THREE.Vector2(0, 0);
  const zeroPointer = new THREE.Vector2(0, 0);
  const raycaster = new THREE.Raycaster();
  const paintings = [];
  const innerFadeMaterials = [];
  const lampMaterials = [];
  const poolMaterials = [];

  // Start immediately with smooth fly-in (no preloader hold)
  const walk = {
    phase: reducedMotion ? 'walk' : 'flyin',
    flyElapsed: 0,
    flyDuration: 4.2,
    flyFrom: -4.2,
    flyTo: 0,
    at: reducedMotion ? 0 : -4.2,
    target: 0,
    velocity: 0,
    hasInteracted: false,
  };

  const artworkLoader = new THREE.TextureLoader();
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

  /* ── Soft uniform fill light only for thin frame bevel depth ── */
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
  scene.add(ambientLight);
  const hemiLight = new THREE.HemisphereLight(0xfffaf0, 0xd8d3c9, 0.9);
  scene.add(hemiLight);

  const wallLampTexture = createWallLampTexture();
  const floorPoolTexture = createFloorPoolTexture();

  const addWallLightWash = (artwork, angle, side, centerY) => {
    const isOuter = side === 'outer';
    const radius = isOuter ? OUTER_RADIUS - 0.04 : INNER_RADIUS + 0.04;
    const haloWidth = Math.max(8.2, artwork.width * 1.7);
    const haloHeight = Math.min(WALL_HEIGHT - 0.4, Math.max(9.0, artwork.height + 3.4));
    const thetaLength = haloWidth / radius;
    const thetaStart = angle - thetaLength / 2;

    const lampGeo = new THREE.CylinderGeometry(
      radius,
      radius,
      haloHeight,
      20,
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
        new THREE.PlaneGeometry(Math.max(8.0, artwork.width * 1.45), 6.2),
        poolMat,
      );
      poolMesh.rotation.x = -Math.PI / 2;
      poolMesh.renderOrder = 1;
      poolGroup.add(poolMesh);
      roomGroup.add(poolGroup);
    }
  };

  const { wallPlacements } = buildCorridorLayout();

  const createPainting = (artwork, placement, seedIndex) => {
    const { angle, side } = placement;
    const isInner = side === 'inner';

    // Scale compact 2x3 works harmoniously for upright gallery wall hanging
    const wallWidth = artwork.width < 3 ? artwork.width * 1.8 : artwork.width;
    const wallHeight = artwork.height < 3.5 ? artwork.height * 1.8 : artwork.height;

    const group = new THREE.Group();
    const centerY = wallHeight > 6 ? 5.55 : 5.3;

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

    addWallLightWash({ ...artwork, width: wallWidth, height: wallHeight }, angle, side, centerY);

    const frameBorder = 0.16;
    const wallRadius = isInner ? INNER_RADIUS : OUTER_RADIUS;

    const frameGeo = new THREE.BoxGeometry(
      wallWidth + frameBorder * 2,
      wallHeight + frameBorder * 2,
      0.13,
      16,
      1,
      1,
    );
    curveGeometryToWall(frameGeo, wallRadius, isInner, 0.075);

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x171311,
      roughness: 0.25,
      metalness: 0.2,
      transparent: isInner,
      opacity: isInner && !reducedMotion ? 0 : 1,
    });
    const frame = new THREE.Mesh(frameGeo, frameMat);
    group.add(frame);

    const mountGeo = new THREE.PlaneGeometry(wallWidth + 0.07, wallHeight + 0.07, 16, 1);
    curveGeometryToWall(mountGeo, wallRadius, isInner, 0.143);

    const mountMat = new THREE.MeshStandardMaterial({
      color: 0xe7ddcd,
      roughness: 0.78,
      metalness: 0.02,
      transparent: isInner,
      opacity: isInner && !reducedMotion ? 0 : 1,
    });
    const mount = new THREE.Mesh(mountGeo, mountMat);
    mount.renderOrder = 1;
    group.add(mount);

    const artGeo = new THREE.PlaneGeometry(wallWidth, wallHeight, 16, 1);
    curveGeometryToWall(artGeo, wallRadius, isInner, 0.15);

    const artMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      transparent: isInner,
      opacity: isInner && !reducedMotion ? 0 : 1,
    });
    const artMesh = new THREE.Mesh(artGeo, artMat);
    artMesh.renderOrder = 2;
    artMesh.userData = {
      ...artwork,
      width: wallWidth,
      height: wallHeight,
      isArt: true,
      parentGroup: group,
      angle,
    };
    group.add(artMesh);
    paintings.push(artMesh);

    if (isInner) {
      innerFadeMaterials.push(frameMat, mountMat, artMat);
    }

    if (artwork.url) {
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
          artMesh.material.needsUpdate = true;
        },
        undefined,
        () => {
          if (isDestroyed) {
            return;
          }
          const studyTex = createStudioStudyTexture(artwork, seedIndex);
          if (studyTex) {
            artMesh.material.map = studyTex;
            artMesh.material.needsUpdate = true;
          }
        },
      );
    } else {
      const studyTex = createStudioStudyTexture(artwork, seedIndex);
      if (studyTex) {
        artMesh.material.map = studyTex;
        artMesh.material.needsUpdate = true;
      }
    }

    scene.add(group);
  };

  wallPlacements.forEach((placement, idx) => {
    createPainting(placement.artwork, placement, idx);
  });

  /* ── Interaction, Walk & Camera Control (Desktop + Mobile Touch) ── */
  let isDragging = false;
  let activePointerId = null;
  let activePointerType = 'mouse';
  let dragStartX = 0;
  let dragStartY = 0;
  let lastDragX = 0;
  let lastDragY = 0;
  let dragDistance = 0;
  let lastMoveTime = 0;
  let swipeVelocity = 0;

  const markUserInteracted = () => {
    if (walk.phase !== 'walk') {
      walk.phase = 'walk';
      walk.target = walk.at;
    }
    walk.hasInteracted = true;
  };

  const emitHoverState = (artMesh) => {
    if (!artMesh) {
      onHoverChange(null);
      return;
    }
    const isFocused = focusedArt === artMesh;
    onHoverChange({
      artwork: artMesh.userData,
      focused: isFocused,
      cursorLabel: isFocused
        ? artMesh.userData.isPlaceholder
          ? 'View studio frame'
          : 'Open the print'
        : 'Look closer',
      x: activePointerType === 'mouse' ? clientPointer.x : -1,
      y: activePointerType === 'mouse' ? clientPointer.y : -1,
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
    }

    hoveredPainting = null;
    if (!focusedArt) {
      onHoverChange(null);
    }
    document.body.style.cursor = isDragging ? 'grabbing' : 'grab';
  };

  const focusOnPainting = (artMesh) => {
    markUserInteracted();
    focusedArt = artMesh;
    const group = artMesh.userData.parentGroup;
    gsap.to(group.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 0.35,
      ease: 'power2.out',
    });

    const artWidth = artMesh.userData.width || 2;
    const artHeight = artMesh.userData.height || 1.5;
    const fovRad = (camera.fov * Math.PI) / 180;
    const totalW = artWidth + 0.8;
    const totalH = artHeight + 0.8;
    const distH = totalH / 0.7 / (2 * Math.tan(fovRad / 2));
    const distW = totalW / 0.76 / (2 * Math.tan(fovRad / 2) * camera.aspect);
    const maxCorridorSpan = OUTER_RADIUS - INNER_RADIUS - 2.0;
    const dist = Math.min(maxCorridorSpan, Math.max(distH, distW));

    const worldPos = new THREE.Vector3();
    group.getWorldPosition(worldPos);

    const worldQuat = new THREE.Quaternion();
    group.getWorldQuaternion(worldQuat);
    const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(worldQuat).normalize();
    focusGoalLook.set(worldPos.x, worldPos.y, worldPos.z);
    focusGoalPos.copy(worldPos).addScaledVector(normal, dist);
    focusGoalPos.y = Math.max(EYE_HEIGHT * 0.85, worldPos.y);

    emitHoverState(artMesh);
  };

  const closeFocus = () => {
    if (!focusedArt) {
      return;
    }
    focusedArt = null;
    if (hoveredPainting && activePointerType === 'mouse') {
      emitHoverState(hoveredPainting);
    } else {
      onHoverChange(null);
    }
  };

  const raycastAtClientPoint = (clientX, clientY) => {
    const ndc = new THREE.Vector2(
      (clientX / window.innerWidth) * 2 - 1,
      -(clientY / window.innerHeight) * 2 + 1,
    );
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(paintings);
    return hits.length > 0 ? hits[0].object : null;
  };

  const handlePointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') {
      return;
    }
    if (event.target instanceof Element && event.target.closest('[data-ui-lock]')) {
      return;
    }

    activePointerId = event.pointerId;
    activePointerType = event.pointerType || 'mouse';
    isDragging = true;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    lastDragX = event.clientX;
    lastDragY = event.clientY;
    dragDistance = 0;
    swipeVelocity = 0;
    lastMoveTime = performance.now();
    document.body.style.cursor = 'grabbing';

    if (event.target === canvas && canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Ignore capture failure on synthetic events
      }
    }
  };

  const handlePointerMove = (event) => {
    const isTouch = event.pointerType && event.pointerType !== 'mouse';
    activePointerType = event.pointerType || 'mouse';
    clientPointer.x = event.clientX;
    clientPointer.y = event.clientY;

    const normX = (event.clientX / window.innerWidth) * 2 - 1;
    const normY = -(event.clientY / window.innerHeight) * 2 + 1;

    // Only apply hover look parallax for mouse pointers; keep touch camera centered down corridor
    if (!isTouch) {
      lookPointer.set(normX, normY);
    }

    if (isDragging && (activePointerId === null || event.pointerId === activePointerId)) {
      const now = performance.now();
      const dtMs = Math.max(8, now - lastMoveTime);
      const dx = event.clientX - lastDragX;
      const dy = event.clientY - lastDragY;
      lastDragX = event.clientX;
      lastDragY = event.clientY;
      lastMoveTime = now;
      dragDistance = Math.hypot(event.clientX - dragStartX, event.clientY - dragStartY);

      const tapSlop = isTouch ? 12 : 4;
      if (dragDistance > tapSlop) {
        markUserInteracted();
        if (focusedArt) {
          closeFocus();
        }
        // Support both sideways swipe (-dx) and vertical up/down swipe (-dy) cleanly
        const dominantDelta = Math.abs(dy) >= Math.abs(dx) ? -dy : -dx;
        const sensitivity = isTouch ? 0.0058 : 0.0032;
        const angleStep = dominantDelta * sensitivity;
        walk.target += angleStep;
        swipeVelocity = angleStep / (dtMs * 0.001);
      }
      return;
    }

    if (isTouch) {
      return;
    }

    if (event.target instanceof Element && event.target.closest('[data-ui-lock]')) {
      pointer.set(10, 10);
      return;
    }

    pointer.set(normX, normY);
    if (hoveredPainting) {
      emitHoverState(hoveredPainting);
    }
  };

  const handlePointerUp = (event) => {
    if (!isDragging || (activePointerId !== null && event.pointerId !== activePointerId)) {
      return;
    }

    const isTouch = event.pointerType && event.pointerType !== 'mouse';
    const tapSlop = isTouch ? 14 : 6;
    const wasTap = dragDistance <= tapSlop;

    isDragging = false;
    activePointerId = null;

    if (canvas.hasPointerCapture?.(event.pointerId)) {
      try {
        canvas.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    if (wasTap) {
      if (event.target instanceof Element && event.target.closest('[data-ui-lock]')) {
        return;
      }

      const tappedPainting = raycastAtClientPoint(event.clientX, event.clientY);
      if (!tappedPainting) {
        if (focusedArt) {
          closeFocus();
        }
      } else if (focusedArt === tappedPainting) {
        onOpenArtwork(tappedPainting.userData);
      } else {
        focusOnPainting(tappedPainting);
      }
    } else if (isTouch && Math.abs(swipeVelocity) > 0.15) {
      // Natural inertial glide on touch swipe release
      const momentum = Math.max(-1.6, Math.min(1.6, swipeVelocity * 0.22));
      walk.target += momentum;
    }

    swipeVelocity = 0;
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

  const handleResize = () => {
    const nextAspect = window.innerWidth / window.innerHeight;
    corridorFraming = getCorridorFraming(nextAspect);
    camera.aspect = nextAspect;
    camera.fov = corridorFraming.fov;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  };

  // Set initial camera coordinates for smooth rotunda fly-in
  const initialR = reducedMotion
    ? corridorFraming.camRadius
    : corridorFraming.camRadius / Math.sqrt(10);
  const initialAngle = reducedMotion ? 0 : -Math.atan(3);
  camera.position.set(
    initialR * Math.sin(initialAngle),
    EYE_HEIGHT,
    initialR * Math.cos(initialAngle),
  );

  const goalPos = new THREE.Vector3();
  const goalLook = new THREE.Vector3();
  const computeCorridorCameraTarget = (angle, bobOffset, lookOffsetX, lookOffsetY) => {
    const { camRadius, yawInward } = corridorFraming;
    const camX = camRadius * Math.sin(angle);
    const camZ = camRadius * Math.cos(angle);
    goalPos.set(camX, EYE_HEIGHT + bobOffset, camZ);

    const tx = Math.cos(angle);
    const tz = -Math.sin(angle);
    const nx = -Math.sin(angle);
    const nz = -Math.cos(angle);
    const yaw = yawInward + (reducedMotion ? 0 : 0.25 * lookOffsetX);
    const dirX = tx * Math.cos(yaw) + nx * Math.sin(yaw);
    const dirZ = tz * Math.cos(yaw) + nz * Math.sin(yaw);
    const lookY = LOOK_HEIGHT + (reducedMotion ? 0 : 0.25 * SCALE * lookOffsetY);
    goalLook.set(camX + dirX * 14, lookY, camZ + dirZ * 14);
  };

  computeCorridorCameraTarget(0, 0, 0, 0);
  const smoothedLook = goalLook.clone();
  camera.lookAt(smoothedLook);

  let lastTime = performance.now();
  let lastProgressEmit = -1;
  let lastMovingEmit = false;
  let lastInteractedEmit = false;
  let lastCollectionSlug = '';
  let innerMaterialsSolid = reducedMotion;

  document.body.style.cursor = 'grab';

  const findActiveCollection = (angle) => {
    const targetAngle = normalizeAngle(angle + 0.25);
    let nearest = wallPlacements[0];
    let bestDist = Infinity;

    for (let i = 0; i < wallPlacements.length; i += 1) {
      const dist = angularDistance(wallPlacements[i].angle, targetAngle);
      if (dist < bestDist) {
        bestDist = dist;
        nearest = wallPlacements[i];
      }
    }

    const slug = nearest?.artwork?.collectionSlug || galleryCollections[0].slug;
    return galleryCollections.find((c) => c.slug === slug) || galleryCollections[0];
  };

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
    } else if (walk.phase === 'flyin') {
      walk.flyElapsed += dt;
      const t = Math.min(1, walk.flyElapsed / walk.flyDuration);
      const eased = 1 - Math.pow(1 - t, 3);
      walk.at = walk.flyFrom + (walk.flyTo - walk.flyFrom) * eased;

      const bob = 0.012 * SCALE * Math.sin(1.4 * elapsed);
      computeCorridorCameraTarget(walk.at, bob, lookPointer.x, lookPointer.y);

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
      computeCorridorCameraTarget(walk.at, bob, lookPointer.x, lookPointer.y);

      camera.position.lerp(goalPos, damp);
      smoothedLook.lerp(goalLook, damp);
      camera.lookAt(smoothedLook);
    }

    // ── Smooth Inner-Wall Fade During Rotunda Fly-In ──
    const radialDist = Math.hypot(camera.position.x, camera.position.z);
    const fadeFactor = smoothstep(
      radialDist,
      INNER_RADIUS + 0.2 * SCALE,
      INNER_RADIUS + 1.15 * SCALE,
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

    // ── Emit Normalized Loop Progress & Active Collection ──
    const normalizedProgress = normalizeAngle(walk.at) / TWO_PI;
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

    const activeCollection = findActiveCollection(walk.at);
    if (activeCollection && activeCollection.slug !== lastCollectionSlug) {
      lastCollectionSlug = activeCollection.slug;
      onActiveCollectionChange(activeCollection);
    }

    // ── Painting Hover Raycast (mouse only; touch taps raycast on pointerup) ──
    if (!isDragging && activePointerType === 'mouse') {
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

          emitHoverState(hoveredPainting);
        }
      } else {
        clearHover();
      }
    }

    // Gently re-center look parallax when on touch devices
    if (activePointerType !== 'mouse') {
      lookPointer.lerp(zeroPointer, Math.min(1, dt * 6));
    }

    renderer.render(scene, camera);
  };

  window.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);
  window.addEventListener('wheel', handleWheel, { passive: false });
  window.addEventListener('keydown', handleKeyDown);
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
    closeFocus() {
      closeFocus();
    },
    destroy() {
      isDestroyed = true;

      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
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
