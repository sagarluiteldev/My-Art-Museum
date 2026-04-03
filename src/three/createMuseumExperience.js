import * as THREE from 'three';
import floorPattern from '../../assets/floor_pattern.jpg';
import wallPattern from '../../assets/wall_pattern.jpg';
import { floorArtworks, wallArtworks } from '../data/museumData';
import { gsap, ScrollTrigger } from '../lib/gsap';

const CONFIG = {
  colors: {
    bg: 0x1a1714,
    wall: 0xffffff,
    floor: 0xffffff,
    skirting: 0x17120f,
    ambientSky: 0xfff5e6,
    ambientGround: 0x3a3028,
    spotlight: 0xffecd0,
    glow: 0xd89f45,
  },
};

const NOOP = () => {};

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

/* ── 3D Museum wall label (nameplate below paintings) ── */
function createMuseumLabel(artwork) {
  const labelGroup = new THREE.Group();
  labelGroup.visible = false; // hidden by default, shown on hover

  const labelWidth = Math.min(artwork.width * 0.85, 2.2);
  const labelHeight = 0.45;

  // Canvas for label text
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Background
    ctx.fillStyle = '#f5f0e8';
    ctx.fillRect(0, 0, 512, 128);

    // Top accent line
    ctx.fillStyle = '#9B5B2D';
    ctx.fillRect(0, 0, 512, 3);

    // Title
    ctx.fillStyle = '#1a1612';
    ctx.font = '600 32px Georgia, serif';
    ctx.fillText(artwork.title, 20, 42, 470);

    // Location / Chapter
    ctx.fillStyle = '#6b6055';
    ctx.font = '300 20px Arial, sans-serif';
    const subtitle = [artwork.location, artwork.chapter].filter(Boolean).join('  ·  ');
    ctx.fillText(subtitle, 20, 76, 470);

    // Bottom thin line
    ctx.fillStyle = 'rgba(26, 22, 18, 0.08)';
    ctx.fillRect(20, 100, 472, 1);
  }

  const labelTex = new THREE.CanvasTexture(canvas);
  labelTex.colorSpace = THREE.SRGBColorSpace;

  // Label plate (sits below the painting)
  const plateMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    roughness: 0.7,
    metalness: 0.0,
  });
  const plateGeo = new THREE.PlaneGeometry(labelWidth, labelHeight);
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.position.set(0, -(artwork.height / 2) - 0.15 - labelHeight / 2, 0.08);
  labelGroup.add(plate);

  // Thin accent bracket lines on either side of the label
  const bracketMat = new THREE.MeshBasicMaterial({ color: 0x9B5B2D });
  const bracketGeo = new THREE.PlaneGeometry(0.02, labelHeight + 0.1);

  const leftBracket = new THREE.Mesh(bracketGeo, bracketMat);
  leftBracket.position.set(-labelWidth / 2 - 0.04, plate.position.y, 0.082);
  labelGroup.add(leftBracket);

  const rightBracket = new THREE.Mesh(bracketGeo, bracketMat);
  rightBracket.position.set(labelWidth / 2 + 0.04, plate.position.y, 0.082);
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

function createTexture(loader, renderer, url, repeatX, repeatY, rotation = 0) {
  const texture = loader.load(url);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.center.set(0.5, 0.5);
  texture.repeat.set(repeatX, repeatY);
  texture.rotation = rotation;
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/* ── Procedural wood-toned ceiling texture (matches walls) ── */
function createCeilingTexture(width = 1024, height = 1024) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Warm wood base — matches wall tonality
  ctx.fillStyle = '#8b7355';
  ctx.fillRect(0, 0, width, height);

  // Warm wood gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, 'rgba(139, 115, 85, 0.9)');
  grad.addColorStop(0.5, 'rgba(120, 95, 65, 0.7)');
  grad.addColorStop(1, 'rgba(105, 82, 55, 0.8)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Wood grain lines
  ctx.strokeStyle = 'rgba(80, 60, 35, 0.12)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 120; i++) {
    const y = (i / 120) * height + (Math.random() - 0.5) * 8;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x < width; x += 20) {
      ctx.lineTo(x, y + (Math.random() - 0.5) * 3);
    }
    ctx.stroke();
  }

  // Subtle knot marks
  for (let i = 0; i < 8; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = 8 + Math.random() * 15;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(70, 50, 30, 0.06)';
    ctx.fill();
  }

  // Fine noise / texture
  for (let i = 0; i < 40000; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const shade = 90 + Math.random() * 50;
    const alpha = 0.02 + Math.random() * 0.04;
    ctx.fillStyle = `rgba(${shade}, ${shade - 10}, ${shade - 20}, ${alpha})`;
    ctx.fillRect(x, y, 1, 1);
  }

  // Panel lines (plank seams)
  ctx.strokeStyle = 'rgba(50, 35, 20, 0.1)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < width; x += width / 5) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 12);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/* ── 3D Track light fixtures along corridor ceiling ── */
function createTrackLights(scene, roomGroup) {
  const trackMat = new THREE.MeshStandardMaterial({
    color: 0x2a2622,
    roughness: 0.3,
    metalness: 0.7,
  });

  const housingMat = new THREE.MeshStandardMaterial({
    color: 0x1a1815,
    roughness: 0.25,
    metalness: 0.8,
  });

  const lensOnMat = new THREE.MeshStandardMaterial({
    color: 0xfff8ee,
    roughness: 0.05,
    metalness: 0.0,
    emissive: 0xffecd0,
    emissiveIntensity: 1.5,
  });

  const fixtureLights = [];
  const lensRefs = [];

  // Two parallel tracks
  const trackPositions = [-5, 5];
  const trackLength = 90;

  trackPositions.forEach((xPos) => {
    // Track rail
    const trackGeo = new THREE.BoxGeometry(0.12, 0.06, trackLength);
    const track = new THREE.Mesh(trackGeo, trackMat);
    track.position.set(xPos, 14.92, -40);
    roomGroup.add(track);

    // Fewer fixtures — every 20 units
    const fixtureSpacing = 20;
    const startZ = 0;
    const endZ = -80;

    for (let z = startZ; z >= endZ; z -= fixtureSpacing) {
      const fixtureGroup = new THREE.Group();
      fixtureGroup.position.set(xPos, 14.85, z);

      // Housing
      const housingGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.4, 8);
      const housing = new THREE.Mesh(housingGeo, housingMat);
      housing.position.y = -0.12;
      fixtureGroup.add(housing);

      // Glowing lens
      const lensGeo = new THREE.CircleGeometry(0.16, 12);
      const lens = new THREE.Mesh(lensGeo, lensOnMat.clone());
      lens.rotation.x = Math.PI / 2;
      lens.position.y = -0.33;
      fixtureGroup.add(lens);
      lensRefs.push(lens);

      // Stem
      const stemGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.15, 6);
      const stem = new THREE.Mesh(stemGeo, trackMat);
      stem.position.y = 0.12;
      fixtureGroup.add(stem);

      // Actual PointLight from each fixture
      const bulbLight = new THREE.PointLight(0xffecd0, 2.0, 18, 1.5);
      bulbLight.position.set(0, -0.5, 0);
      bulbLight.castShadow = false;
      fixtureGroup.add(bulbLight);
      fixtureLights.push(bulbLight);

      roomGroup.add(fixtureGroup);
    }
  });

  return { fixtureLights, lensRefs };
}

/* ── 3D Power socket/switch on wall ── */
function createPowerSwitch(scene, roomGroup) {
  const switchGroup = new THREE.Group();
  // Position on right wall, near entrance, at hand height
  switchGroup.position.set(9.75, 2.5, 5);
  switchGroup.rotation.y = -Math.PI / 2;

  // Wall plate
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0xe8e0d0,
    roughness: 0.5,
    metalness: 0.05,
  });
  const plateGeo = new THREE.BoxGeometry(0.4, 0.6, 0.04);
  const plate = new THREE.Mesh(plateGeo, plateMat);
  switchGroup.add(plate);

  // Button
  const buttonMat = new THREE.MeshStandardMaterial({
    color: 0xcc4444,
    roughness: 0.3,
    metalness: 0.15,
    emissive: 0xff3333,
    emissiveIntensity: 0.3,
  });
  const buttonGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.05, 16);
  const button = new THREE.Mesh(buttonGeo, buttonMat);
  button.rotation.x = Math.PI / 2;
  button.position.z = 0.035;
  button.userData.isPowerSwitch = true;
  switchGroup.add(button);

  // Small indicator LED (green = on)
  const ledMat = new THREE.MeshStandardMaterial({
    color: 0x00ff00,
    emissive: 0x00ff00,
    emissiveIntensity: 0.8,
    roughness: 0.1,
  });
  const ledGeo = new THREE.SphereGeometry(0.025, 8, 8);
  const led = new THREE.Mesh(ledGeo, ledMat);
  led.position.set(0, -0.2, 0.03);
  switchGroup.add(led);

  roomGroup.add(switchGroup);

  return { button, led, buttonMat };
}

function createDustField() {
  const count = 260;
  const positions = new Float32Array(count * 3);
  const geometry = new THREE.BufferGeometry();

  for (let index = 0; index < count; index += 1) {
    positions[index * 3] = (Math.random() - 0.5) * 18;
    positions[index * 3 + 1] = Math.random() * 12 + 1.2;
    positions[index * 3 + 2] = -Math.random() * 92 + 2;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0xf7d7a1,
    size: 0.08,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  return new THREE.Points(geometry, material);
}

export function createMuseumExperience({
  canvas,
  scrollRoot,
  onLoadingProgress = NOOP,
  onLoaded = NOOP,
  onArtworkChange = NOOP,
  onLightToggle = NOOP,
  reducedMotion = false,
}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(CONFIG.colors.bg);
  scene.fog = new THREE.FogExp2(CONFIG.colors.bg, reducedMotion ? 0.016 : 0.018);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.65;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 3.8, 12);

  let isDestroyed = false;
  let hoveredPainting = null;
  let focusedGroup = null;
  let frameId = null;

  const pointer = new THREE.Vector2(10, 10);
  const raycaster = new THREE.Raycaster();
  const paintings = [];

  const loadingManager = new THREE.LoadingManager();
  loadingManager.onProgress = (_url, loaded, total) => {
    onLoadingProgress(total === 0 ? 0 : loaded / total);
  };
  loadingManager.onLoad = () => {
    if (isDestroyed) {
      return;
    }

    onLoadingProgress(1);
    onLoaded();
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  const textureLoader = new THREE.TextureLoader(loadingManager);
  const artworkLoader = new THREE.TextureLoader(loadingManager);
  artworkLoader.setCrossOrigin('anonymous');

  const roomGroup = new THREE.Group();
  const dustField = createDustField();

  const floorTex = createTexture(textureLoader, renderer, floorPattern, 6, 24, Math.PI / 2);
  const wallTex = createTexture(textureLoader, renderer, wallPattern, 2, 1);
  const backWallTex = createTexture(textureLoader, renderer, wallPattern, 1.2, 2);

  // Procedural wood-toned ceiling texture
  const ceilingWoodTex = createCeilingTexture();

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    color: CONFIG.colors.floor,
    roughness: 0.28,
    metalness: 0.05,
    envMapIntensity: 1.1,
  });

  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTex,
    color: CONFIG.colors.wall,
    roughness: 0.62,
    metalness: 0,
  });

  const backWallMat = new THREE.MeshStandardMaterial({
    map: backWallTex,
    color: CONFIG.colors.wall,
    roughness: 0.62,
    metalness: 0,
  });

  const ceilingMat = new THREE.MeshStandardMaterial({
    map: ceilingWoodTex,
    color: 0xc4a882,
    roughness: 0.6,
    metalness: 0.04,
  });

  const skirtingMat = new THREE.MeshStandardMaterial({
    color: CONFIG.colors.skirting,
    roughness: 0.32,
    metalness: 0.16,
  });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 100), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = -40;
  floor.receiveShadow = true;
  roomGroup.add(floor);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(100, 15), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-10, 7.5, -40);
  leftWall.receiveShadow = true;
  roomGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(100, 15), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(10, 7.5, -40);
  rightWall.receiveShadow = true;
  roomGroup.add(rightWall);

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(20, 15), backWallMat);
  backWall.position.set(0, 7.5, -90);
  backWall.receiveShadow = true;
  roomGroup.add(backWall);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(30, 100), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 15, -40);
  roomGroup.add(ceiling);

  // Add 3D track light fixtures to the ceiling
  const { fixtureLights, lensRefs } = createTrackLights(scene, roomGroup);

  // Add power switch to the wall
  const powerSwitch = createPowerSwitch(scene, roomGroup);
  let lightsOn = true;

  // Store original light intensities for toggling
  const originalIntensities = new Map();

  const createSkirting = (width, x, z, rotationY = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, 0.4, 0.1), skirtingMat);
    mesh.position.set(x, 0.2, z);
    mesh.rotation.y = rotationY;
    mesh.receiveShadow = true;
    roomGroup.add(mesh);
  };

  createSkirting(100, -10, -40, Math.PI / 2);
  createSkirting(100, 10, -40, Math.PI / 2);
  createSkirting(20, 0, -90);

  const allSceneLights = [];

  const hemisphere = new THREE.HemisphereLight(
    CONFIG.colors.ambientSky,
    CONFIG.colors.ambientGround,
    2.8,
  );
  scene.add(hemisphere);
  allSceneLights.push(hemisphere);

  // General ambient fill so the room never goes black
  const ambientFill = new THREE.AmbientLight(0xfff5e6, 0.6);
  scene.add(ambientFill);
  allSceneLights.push(ambientFill);

  const atmosphereLight = new THREE.PointLight(0xdfc89a, 3.0, 100, 1.2);
  atmosphereLight.position.set(0, 12, -44);
  atmosphereLight.castShadow = false;
  scene.add(atmosphereLight);
  allSceneLights.push(atmosphereLight);

  // Extra fill lights along the corridor for even illumination
  const fillPositions = [
    [0, 13, -10],
    [0, 13, -25],
    [0, 13, -55],
    [0, 13, -75],
  ];
  fillPositions.forEach((pos) => {
    const fill = new THREE.PointLight(0xffecd0, 1.8, 40, 1.4);
    fill.position.set(...pos);
    fill.castShadow = false;
    scene.add(fill);
    allSceneLights.push(fill);
  });

  [
    { position: [0, 18, -10], target: [0, 0, -10] },
    { position: [0, 18, -30], target: [0, 0, -30] },
    { position: [0, 18, -50], target: [0, 0, -50] },
    { position: [0, 18, -70], target: [0, 0, -70] },
  ].forEach(({ position, target }, idx) => {
    const light = new THREE.SpotLight(0xeef4ff, 1.8, 50, 1.0, 0.8, 0.9);
    light.position.set(...position);
    light.target.position.set(...target);
    light.castShadow = idx === 0 || idx === 3;
    if (light.castShadow) {
      light.shadow.bias = -0.0003;
      light.shadow.mapSize.set(512, 512);
    }
    scene.add(light);
    scene.add(light.target);
    allSceneLights.push(light);
  });

  // Store original intensities after all lights are created
  allSceneLights.forEach((l) => originalIntensities.set(l, l.intensity));
  fixtureLights.forEach((l) => originalIntensities.set(l, l.intensity));

  const createPainting = (artwork, onFloor = false) => {
    const group = new THREE.Group();
    group.position.set(...artwork.position);
    group.rotation.set(...artwork.rotation);
    group.userData.originalPos = group.position.clone();
    group.userData.originalRot = group.rotation.clone();
    group.userData.originalScale = new THREE.Vector3(1, 1, 1);

    // Consistent frame border (0.2 on each side)
    const frameBorder = 0.2;
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(artwork.width + frameBorder * 2, artwork.height + frameBorder * 2, 0.14),
      new THREE.MeshStandardMaterial({
        color: 0x171311,
        roughness: 0.22,
        metalness: 0.24,
      }),
    );
    frame.castShadow = true;
    frame.receiveShadow = true;
    group.add(frame);

    // Mount (mat border)
    const mount = new THREE.Mesh(
      new THREE.PlaneGeometry(artwork.width + 0.08, artwork.height + 0.08),
      new THREE.MeshStandardMaterial({
        color: 0xe7ddcd,
        roughness: 0.78,
        metalness: 0.02,
      }),
    );
    mount.position.z = 0.072;
    mount.renderOrder = 1;
    group.add(mount);

    // Art canvas
    const artMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(artwork.width, artwork.height),
      new THREE.MeshStandardMaterial({
        color: 0x302821,
        roughness: 0.48,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    artMesh.position.z = 0.08;
    artMesh.renderOrder = 2;
    artMesh.castShadow = false;
    artMesh.receiveShadow = false;
    artMesh.userData = {
      ...artwork,
      isArt: true,
      parentGroup: group,
      isFloor: onFloor,
    };
    group.add(artMesh);
    paintings.push(artMesh);

    // 3D museum label (nameplate below painting)
    if (!onFloor) {
      const label = createMuseumLabel(artwork);
      group.add(label);
      group.userData.label = label;
    }

    if (!onFloor) {
      const spotlight = new THREE.SpotLight(CONFIG.colors.spotlight, 6, 28, 0.6, 0.6, 0.9);
      const lightOffset = new THREE.Vector3(0, 2.2, 4);
      lightOffset.applyEuler(group.rotation);
      spotlight.position.copy(group.position.clone().add(lightOffset));
      spotlight.target = artMesh;
      spotlight.castShadow = false;
      scene.add(spotlight);
      allSceneLights.push(spotlight);
      originalIntensities.set(spotlight, spotlight.intensity);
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

  wallArtworks.forEach((artwork) => createPainting(artwork, false));
  floorArtworks.forEach((artwork) => createPainting(artwork, true));

  scene.add(roomGroup);
  scene.add(dustField);

  const updatePointer = (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const isUiElement = Boolean(event.target.closest('[data-ui-lock]'));
    if (isUiElement) {
      pointer.set(10, 10);
      return;
    }

    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  };

  const clearHover = () => {
    if (!hoveredPainting) {
      return;
    }

    const group = hoveredPainting.userData.parentGroup;

    if (!focusedGroup || focusedGroup !== group) {
      // Scale the whole group back (frame + art + label)
      gsap.to(group.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.35,
        ease: 'power2.out',
      });
    }

    // Hide 3D label
    if (group.userData.label) {
      gsap.to(group.userData.label.position, {
        y: -0.1,
        duration: 0.25,
        ease: 'power2.in',
        onComplete: () => { group.userData.label.visible = false; },
      });
      group.userData.label.children.forEach((child) => {
        if (child.material) {
          gsap.to(child.material, { opacity: 0, duration: 0.2 });
        }
      });
    }

    hoveredPainting = null;
    onArtworkChange(null);
    document.body.style.cursor = '';
  };

  const focusOnPainting = (group) => {
    focusedGroup = group;

    // Calculate position to perfectly center painting on screen
    const artData = group.children.find((c) => c.userData?.isArt)?.userData;
    const artWidth = artData?.width || 2;
    const artHeight = artData?.height || 1.5;

    // Determine distance needed so painting fills ~60% of viewport height
    const fovRad = (camera.fov * Math.PI) / 180;
    const viewportFraction = 0.55;
    const distForHeight = (artHeight / viewportFraction) / (2 * Math.tan(fovRad / 2));
    const distForWidth = (artWidth / viewportFraction) / (2 * Math.tan(fovRad / 2) * camera.aspect);
    const dist = Math.max(distForHeight, distForWidth);

    // Target: directly in front of camera center, but avoid floor clipping
    const cameraDir = new THREE.Vector3();
    camera.getWorldDirection(cameraDir);
    const targetPos = camera.position.clone().add(cameraDir.multiplyScalar(dist));

    // Ensure bottom of artwork (including frame and label buffer) clears the floor (y=0)
    const frameBorder = 0.2;
    const labelHeight = 0.45;
    const floorPadding = 0.6; // Keep it safely above the floor texture
    const minCenterY = (artHeight / 2) + frameBorder + labelHeight + floorPadding;

    // Rotation: face the camera perfectly
    const targetRot = new THREE.Euler(
      camera.rotation.x,
      camera.rotation.y,
      camera.rotation.z,
    );

    gsap.to(group.position, {
      x: targetPos.x,
      y: Math.max(targetPos.y, minCenterY),
      z: targetPos.z,
      duration: 1.0,
      ease: 'museum-reveal',
    });

    gsap.to(group.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 1.0,
      ease: 'museum-reveal',
    });

    gsap.to(group.rotation, {
      x: targetRot.x,
      y: targetRot.y,
      z: targetRot.z,
      duration: 1.0,
      ease: 'museum-reveal',
    });
  };

  const closePainting = (group) => {
    if (!group?.userData?.originalPos || !group?.userData?.originalRot) {
      return;
    }

    gsap.to(group.position, {
      x: group.userData.originalPos.x,
      y: group.userData.originalPos.y,
      z: group.userData.originalPos.z,
      duration: 0.85,
      ease: 'power2.inOut',
    });

    gsap.to(group.rotation, {
      x: group.userData.originalRot.x,
      y: group.userData.originalRot.y,
      z: group.userData.originalRot.z,
      duration: 0.85,
      ease: 'power2.inOut',
    });

    gsap.to(group.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 0.85,
      ease: 'power2.inOut',
    });

    focusedGroup = null;
  };

  // Toggle lights function
  const toggleLights = () => {
    lightsOn = !lightsOn;
    const factor = lightsOn ? 1.0 : 0.4; // off = 60% darker

    allSceneLights.forEach((light) => {
      const orig = originalIntensities.get(light);
      if (orig !== undefined) {
        gsap.to(light, { intensity: orig * factor, duration: 0.6, ease: 'power2.inOut' });
      }
    });

    fixtureLights.forEach((light) => {
      const orig = originalIntensities.get(light);
      if (orig !== undefined) {
        gsap.to(light, { intensity: orig * factor, duration: 0.6, ease: 'power2.inOut' });
      }
    });

    // Toggle lens emissive
    lensRefs.forEach((lens) => {
      gsap.to(lens.material, {
        emissiveIntensity: lightsOn ? 1.5 : 0.1,
        duration: 0.4,
      });
    });

    // Toggle LED color
    const ledColor = lightsOn ? 0x00ff00 : 0xff0000;
    powerSwitch.led.material.color.setHex(ledColor);
    powerSwitch.led.material.emissive.setHex(ledColor);

    // Toggle button color
    gsap.to(powerSwitch.buttonMat, {
      emissiveIntensity: lightsOn ? 0.3 : 0.1,
      duration: 0.3,
    });

    // Update tone mapping for darker feel
    gsap.to(renderer, {
      toneMappingExposure: lightsOn ? 1.65 : 0.7,
      duration: 0.8,
      ease: 'power2.inOut',
    });

    onLightToggle(lightsOn);
  };

  const handleClick = (event) => {
    if (!(event.target instanceof Element) || event.target.closest('[data-ui-lock]')) {
      return;
    }

    // Check if clicked on power switch
    raycaster.setFromCamera(pointer, camera);
    const switchHits = raycaster.intersectObject(powerSwitch.button);
    if (switchHits.length > 0) {
      toggleLights();
      // Animate button press
      gsap.to(powerSwitch.button.position, {
        z: 0.015,
        duration: 0.1,
        yoyo: true,
        repeat: 1,
        ease: 'power2.inOut',
      });
      return;
    }

    if (!hoveredPainting) {
      if (focusedGroup) {
        closePainting(focusedGroup);
      }
      return;
    }

    const { parentGroup } = hoveredPainting.userData;

    if (focusedGroup && focusedGroup !== parentGroup) {
      closePainting(focusedGroup);
    }

    if (focusedGroup === parentGroup) {
      closePainting(parentGroup);
      return;
    }

    focusOnPainting(parentGroup);
  };

  const handleScroll = () => {
    if (focusedGroup) {
      closePainting(focusedGroup);
    }
  };

  const masterTimeline = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: {
      trigger: scrollRoot,
      start: 'top top',
      end: 'bottom bottom',
      scrub: reducedMotion ? false : 1.4,
      invalidateOnRefresh: true,
    },
  });

  masterTimeline
    .to(camera.position, { x: -4, y: 3.8, z: -8, duration: 4 }, 0)
    .to(camera.rotation, { y: -0.48, duration: 3 }, 0)
    .to(camera.position, { x: 4, y: 3.8, z: -12, duration: 4 }, 4)
    .to(camera.rotation, { y: 0.48, duration: 3 }, 4)
    .to(camera.position, { x: -4, y: 3.8, z: -20, duration: 4 }, 8)
    .to(camera.rotation, { y: -0.48, duration: 3 }, 8)
    .to(camera.position, { x: 4, y: 3.8, z: -28, duration: 4 }, 12)
    .to(camera.rotation, { y: 0.48, duration: 3 }, 12)
    .to(camera.position, { x: -4, y: 3.8, z: -35, duration: 4 }, 16)
    .to(camera.rotation, { y: -0.48, duration: 3 }, 16)
    .to(camera.position, { x: 4, y: 3.8, z: -45, duration: 4 }, 20)
    .to(camera.rotation, { y: 0.48, duration: 3 }, 20)
    .to(camera.rotation, { y: 0, duration: 2 }, 24)
    .to(camera.position, { x: 0, y: 3.8, z: -84, duration: 5, ease: 'power1.out' }, 24);

  const handleResize = () => {
    const aspect = window.innerWidth / window.innerHeight;
    camera.aspect = aspect;

    // Adjust FOV for mobile (portrait) to keep the gallery corridor feeling spacious
    if (aspect < 1) {
      camera.fov = 65; // Wider field for narrow screens
    } else {
      camera.fov = 48; // Standard cinematic field for landscape
    }

    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    ScrollTrigger.refresh();
  };

  const animate = () => {
    if (isDestroyed) {
      return;
    }

    frameId = requestAnimationFrame(animate);

    raycaster.setFromCamera(pointer, camera);

    // Check power switch hover
    const switchHits = raycaster.intersectObject(powerSwitch.button);
    const intersections = raycaster.intersectObjects(paintings);

    if (switchHits.length > 0) {
      document.body.style.cursor = 'pointer';
      if (hoveredPainting) clearHover();
    } else if (intersections.length > 0) {
      const nextPainting = intersections[0].object;

      if (hoveredPainting !== nextPainting) {
        clearHover();
        hoveredPainting = nextPainting;
        document.body.style.cursor = 'pointer';

        const parentGroup = hoveredPainting.userData.parentGroup;

        if (focusedGroup !== parentGroup) {
          // Subtle hover zoom on the whole frame group
          gsap.to(parentGroup.scale, {
            x: 1.02,
            y: 1.02,
            z: 1.02,
            duration: 0.4,
            ease: 'power2.out',
          });
        }

        // Show 3D museum label
        if (parentGroup.userData.label) {
          const label = parentGroup.userData.label;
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
        }

        onArtworkChange({
          title: hoveredPainting.userData.title,
          desc: hoveredPainting.userData.desc,
          chapter: hoveredPainting.userData.chapter,
          location: hoveredPainting.userData.location,
        });
      }
    } else {
      clearHover();
    }

    const time = performance.now() * 0.001;

    // Slow gentle dust drift only — no light or glow animation to prevent flicker
    dustField.rotation.y += 0.0004;
    dustField.position.y = Math.sin(time * 0.5) * 0.05;
    renderer.render(scene, camera);
  };

  window.addEventListener('pointermove', updatePointer);
  window.addEventListener('click', handleClick);
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', handleResize);

  animate();

  return () => {
    isDestroyed = true;

    window.removeEventListener('pointermove', updatePointer);
    window.removeEventListener('click', handleClick);
    window.removeEventListener('scroll', handleScroll);
    window.removeEventListener('resize', handleResize);

    if (frameId) {
      cancelAnimationFrame(frameId);
    }

    masterTimeline.scrollTrigger?.kill();
    masterTimeline.kill();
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

    renderer.dispose();
  };
}
