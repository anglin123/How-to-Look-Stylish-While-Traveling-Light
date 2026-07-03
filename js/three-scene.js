/**
 * Lustre Style 3D Scene Initialization
 * Built using Three.js and WebGL
 */

let scene, camera, renderer, controls;
let suitcaseGroup, sunglassesGroup, particles;
let floatingItems = [];

// Mouse tracking for parallax
let targetMouseX = 0;
let targetMouseY = 0;
let mouseX = 0;
let mouseY = 0;

const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

// Colors
const colors = {
  gold: 0xC5A880,
  darkGold: 0xA88F68,
  leather: 0x8E6F54,
  darkBrown: 0x4A3525,
  cream: 0xEFECE6,
  charcoal: 0x1C1B1A,
  ivory: 0xFDFBF7
};

function init3D() {
  const canvas = document.getElementById('three-canvas');
  if (!canvas) return;

  // 1. Create Scene & Camera
  scene = new THREE.Scene();
  // Set background to match theme (transparent or soft ivory/charcoal gradient)
  scene.fog = new THREE.FogExp2(0xFDFBF7, 0.08);

  camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 8);

  // 2. Create Renderer
  renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance"
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // 3. Add Orbit Controls (with limited freedom for elegant UX)
  if (typeof THREE.OrbitControls !== 'undefined') {
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = false; // Disable zoom to avoid breaking layout
    controls.enablePan = false;  // Disable pan
    controls.minPolarAngle = Math.PI / 3; // Limit vertical orbit
    controls.maxPolarAngle = Math.PI / 1.8;
    controls.minAzimuthAngle = -Math.PI / 6; // Limit horizontal rotation
    controls.maxAzimuthAngle = Math.PI / 6;
  }

  // 4. Lighting System
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
  mainLight.position.set(5, 8, 5);
  mainLight.castShadow = true;
  mainLight.shadow.mapSize.width = 1024;
  mainLight.shadow.mapSize.height = 1024;
  mainLight.shadow.bias = -0.001;
  scene.add(mainLight);

  // Soft rim light
  const rimLight = new THREE.DirectionalLight(colors.gold, 0.5);
  rimLight.position.set(-5, 3, -5);
  scene.add(rimLight);

  // Studio center glow point light
  const studioGlow = new THREE.PointLight(colors.gold, 1.2, 10);
  studioGlow.position.set(0, 0, 1);
  scene.add(studioGlow);

  // 5. Build Scene Content Group
  const masterGroup = new THREE.Group();
  scene.add(masterGroup);

  // A. Create Suitcase
  suitcaseGroup = createSuitcase();
  suitcaseGroup.position.set(-1.2, -0.5, 0);
  suitcaseGroup.rotation.set(0.1, 0.6, -0.05);
  masterGroup.add(suitcaseGroup);

  // B. Create Sunglasses
  sunglassesGroup = createSunglasses();
  sunglassesGroup.position.set(1.5, 0.8, 0.5);
  sunglassesGroup.rotation.set(0.2, -0.4, 0.1);
  masterGroup.add(sunglassesGroup);

  // C. Create Floating Accessories
  createFloatingAccessories(masterGroup);

  // D. Create Particle Dust Field
  createGoldDust();

  // 6. Event Listeners
  window.addEventListener('resize', onWindowResize);
  document.addEventListener('mousemove', onMouseMove);

  // Update theme colors initially
  updateSceneTheme();

  // 7. Start Animation Loop
  animate();
}

/**
 * Creates a procedural 3D vintage leather suitcase model
 */
function createSuitcase() {
  const suitcase = new THREE.Group();

  // Main body
  const bodyGeom = new THREE.BoxGeometry(2.4, 1.7, 0.8);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: colors.leather,
    roughness: 0.7,
    metalness: 0.15,
    bumpScale: 0.05
  });
  const bodyMesh = new THREE.Mesh(bodyGeom, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  suitcase.add(bodyMesh);

  // Leather Straps (Left and Right)
  const strapGeom = new THREE.BoxGeometry(0.1, 1.75, 0.83);
  const strapMat = new THREE.MeshStandardMaterial({
    color: colors.darkBrown,
    roughness: 0.8,
    metalness: 0.0
  });

  const strapLeft = new THREE.Mesh(strapGeom, strapMat);
  strapLeft.position.set(-0.7, 0, 0);
  strapLeft.castShadow = true;
  suitcase.add(strapLeft);

  const strapRight = strapLeft.clone();
  strapRight.position.set(0.7, 0, 0);
  suitcase.add(strapRight);

  // Corner Reinforcements (Metallic Gold caps)
  const cornerMat = new THREE.MeshStandardMaterial({
    color: colors.gold,
    roughness: 0.2,
    metalness: 0.95
  });
  const cornerGeom = new THREE.BoxGeometry(0.2, 0.2, 0.2);

  const positions = [
    [-1.2, -0.85, -0.4], [-1.2, -0.85, 0.4],
    [-1.2, 0.85, -0.4], [-1.2, 0.85, 0.4],
    [1.2, -0.85, -0.4], [1.2, -0.85, 0.4],
    [1.2, 0.85, -0.4], [1.2, 0.85, 0.4]
  ];

  positions.forEach(pos => {
    const corner = new THREE.Mesh(cornerGeom, cornerMat);
    corner.position.set(pos[0], pos[1], pos[2]);
    suitcase.add(corner);
  });

  // Handle (Gold mount + leather handle)
  const handleMountMat = new THREE.MeshStandardMaterial({
    color: colors.gold,
    metalness: 0.9,
    roughness: 0.2
  });
  
  const handleMountGeom = new THREE.BoxGeometry(0.1, 0.1, 0.15);
  const mountL = new THREE.Mesh(handleMountGeom, handleMountMat);
  mountL.position.set(-0.25, 0.9, 0);
  suitcase.add(mountL);

  const mountR = mountL.clone();
  mountR.position.set(0.25, 0.9, 0);
  suitcase.add(mountR);

  // Handle grip
  const handleGripGeom = new THREE.BoxGeometry(0.5, 0.06, 0.08);
  const handleGripMat = new THREE.MeshStandardMaterial({
    color: colors.darkBrown,
    roughness: 0.8
  });
  const handleGrip = new THREE.Mesh(handleGripGeom, handleGripMat);
  handleGrip.position.set(0, 0.95, 0);
  suitcase.add(handleGrip);

  // Gold Latches
  const latchGeom = new THREE.BoxGeometry(0.12, 0.12, 0.05);
  const latchL = new THREE.Mesh(latchGeom, cornerMat);
  latchL.position.set(-0.7, 0.1, 0.41);
  suitcase.add(latchL);

  const latchR = latchL.clone();
  latchR.position.set(0.7, 0.1, 0.41);
  suitcase.add(latchR);

  return suitcase;
}

/**
 * Creates a procedural 3D sunglasses model
 */
function createSunglasses() {
  const sunglasses = new THREE.Group();

  const metalMat = new THREE.MeshStandardMaterial({
    color: colors.gold,
    metalness: 0.95,
    roughness: 0.15
  });

  const lensMat = new THREE.MeshStandardMaterial({
    color: colors.charcoal,
    roughness: 0.1,
    metalness: 0.8,
    transparent: true,
    opacity: 0.85
  });

  // Lens 1 (Left)
  const lensGeom = new THREE.CylinderGeometry(0.35, 0.35, 0.05, 32);
  lensGeom.rotateX(Math.PI / 2);
  const lensL = new THREE.Mesh(lensGeom, lensMat);
  lensL.position.set(-0.4, 0, 0);
  sunglasses.add(lensL);

  // Lens 2 (Right)
  const lensR = lensL.clone();
  lensR.position.set(0.4, 0, 0);
  sunglasses.add(lensR);

  // Gold Rim L
  const rimGeom = new THREE.TorusGeometry(0.36, 0.02, 16, 100);
  const rimL = new THREE.Mesh(rimGeom, metalMat);
  rimL.position.set(-0.4, 0, 0.02);
  sunglasses.add(rimL);

  // Gold Rim R
  const rimR = rimL.clone();
  rimR.position.set(0.4, 0, 0.02);
  sunglasses.add(rimR);

  // Bridge
  const bridgeGeom = new THREE.CylinderGeometry(0.015, 0.015, 0.15, 8);
  bridgeGeom.rotateZ(Math.PI / 2);
  const bridge = new THREE.Mesh(bridgeGeom, metalMat);
  bridge.position.set(0, 0.08, 0.02);
  sunglasses.add(bridge);

  // Temples (Sides)
  const templeGeom = new THREE.CylinderGeometry(0.01, 0.01, 0.8, 8);
  templeGeom.rotateX(Math.PI / 2);
  
  const templeL = new THREE.Mesh(templeGeom, metalMat);
  templeL.position.set(-0.76, 0, -0.38);
  templeL.rotation.y = 0.05;
  sunglasses.add(templeL);

  const templeR = templeL.clone();
  templeR.position.set(0.76, 0, -0.38);
  templeR.rotation.y = -0.05;
  sunglasses.add(templeR);

  return sunglasses;
}

/**
 * Creates floating travel/fashion elements
 */
function createFloatingAccessories(parentGroup) {
  const goldMat = new THREE.MeshStandardMaterial({
    color: colors.gold,
    metalness: 0.95,
    roughness: 0.15
  });

  const sandMat = new THREE.MeshStandardMaterial({
    color: colors.cream,
    roughness: 0.8
  });

  // 1. Straw Hat
  const hatGroup = new THREE.Group();
  const brimGeom = new THREE.CylinderGeometry(0.5, 0.5, 0.01, 32);
  const brim = new THREE.Mesh(brimGeom, sandMat);
  hatGroup.add(brim);

  const crownGeom = new THREE.CylinderGeometry(0.25, 0.28, 0.18, 32);
  crownGeom.translate(0, 0.09, 0);
  const crown = new THREE.Mesh(crownGeom, sandMat);
  hatGroup.add(crown);

  // Hat band
  const bandGeom = new THREE.CylinderGeometry(0.29, 0.29, 0.04, 32);
  bandGeom.translate(0, 0.02, 0);
  const bandMat = new THREE.MeshStandardMaterial({ color: colors.darkBrown });
  const band = new THREE.Mesh(bandGeom, bandMat);
  hatGroup.add(band);

  hatGroup.position.set(-0.2, 1.2, -1.0);
  hatGroup.rotation.set(0.3, -0.2, -0.4);
  parentGroup.add(hatGroup);
  floatingItems.push({ mesh: hatGroup, speed: 0.001, offset: 0, amp: 0.12 });

  // 2. Gold Ring (Accessory)
  const ringGeom = new THREE.TorusGeometry(0.12, 0.015, 8, 32);
  const ring = new THREE.Mesh(ringGeom, goldMat);
  ring.position.set(0.8, -1.1, 0.8);
  ring.rotation.set(0.5, 0.1, 0.8);
  parentGroup.add(ring);
  floatingItems.push({ mesh: ring, speed: 0.002, offset: Math.PI / 4, amp: 0.08 });

  // 3. Gold Bangle (Accessory)
  const bangleGeom = new THREE.TorusGeometry(0.22, 0.01, 8, 32);
  const bangle = new THREE.Mesh(bangleGeom, goldMat);
  bangle.position.set(-2.0, 1.0, 0.2);
  bangle.rotation.set(-0.4, 0.5, 0.2);
  parentGroup.add(bangle);
  floatingItems.push({ mesh: bangle, speed: 0.0015, offset: Math.PI / 2, amp: 0.1 });

  // 4. Folded Top (Cream square sheet representation)
  const clothGeom = new THREE.BoxGeometry(0.4, 0.05, 0.4);
  const cloth = new THREE.Mesh(clothGeom, sandMat);
  cloth.position.set(2.2, -0.8, -0.5);
  cloth.rotation.set(0.2, -0.5, 0.1);
  parentGroup.add(cloth);
  floatingItems.push({ mesh: cloth, speed: 0.001, offset: Math.PI, amp: 0.05 });
}

/**
 * Creates luxury gold dust particle simulation
 */
function createGoldDust() {
  const pCount = 180;
  const geom = new THREE.BufferGeometry();
  const positions = new Float32Array(pCount * 3);

  for (let i = 0; i < pCount * 3; i += 3) {
    // Random position in bounding box
    positions[i] = (Math.random() - 0.5) * 8;     // X
    positions[i + 1] = (Math.random() - 0.5) * 6; // Y
    positions[i + 2] = (Math.random() - 0.5) * 5; // Z
  }

  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color: colors.gold,
    size: 0.035,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });

  particles = new THREE.Points(geom, mat);
  scene.add(particles);
}

/**
 * Sync fog & lighting colors with Light/Dark Mode
 */
function updateSceneTheme() {
  if (!scene) return;
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

  if (isDark) {
    scene.fog.color.setHex(0x121212);
  } else {
    scene.fog.color.setHex(0xFDFBF7);
  }
}

/**
 * Mouse Move handler to tilt camera or rotate objects
 */
function onMouseMove(event) {
  targetMouseX = (event.clientX - windowHalfX) / 1000;
  targetMouseY = (event.clientY - windowHalfY) / 1000;
}

/**
 * Window resize handler
 */
function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

/**
 * Animation loop
 */
function animate(time) {
  requestAnimationFrame(animate);

  const t = time || performance.now();

  // Smooth mouse lerping
  mouseX += (targetMouseX - mouseX) * 0.05;
  mouseY += (targetMouseY - mouseY) * 0.05;

  // Orbit controls damping update
  if (controls) {
    controls.update();
  } else {
    // Basic mouse camera orbit if controls are missing
    camera.position.x = mouseX * 2;
    camera.position.y = -mouseY * 2;
    camera.lookAt(scene.position);
  }

  // Apply subtle tilt/shift to suitcase and sunglasses groups
  if (suitcaseGroup) {
    suitcaseGroup.rotation.y = 0.6 + mouseX * 0.15;
    suitcaseGroup.rotation.x = 0.1 + mouseY * 0.15;
    
    // Slow float
    suitcaseGroup.position.y = -0.5 + Math.sin(t * 0.001) * 0.05;
  }

  if (sunglassesGroup) {
    sunglassesGroup.rotation.y = -0.4 + mouseX * 0.3;
    sunglassesGroup.rotation.x = 0.2 + mouseY * 0.3;
    sunglassesGroup.rotation.z += 0.003; // Spin slowly
    
    // Float
    sunglassesGroup.position.y = 0.8 + Math.sin(t * 0.0015) * 0.07;
  }

  // Animate other floating accessories
  floatingItems.forEach(item => {
    item.mesh.position.y += Math.sin(t * item.speed + item.offset) * 0.001 * item.amp * 10;
    item.mesh.rotation.y += 0.002;
    item.mesh.rotation.z += 0.001;
  });

  // Slow drift of gold dust particles
  if (particles) {
    const pos = particles.geometry.attributes.position.array;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] -= 0.002; // Move downwards slowly
      
      // Reset particle if it falls too low
      if (pos[i] < -3) {
        pos[i] = 3;
      }
      
      // Drift horizontally
      pos[i - 1] += Math.sin(t * 0.0005 + i) * 0.0005;
    }
    particles.geometry.attributes.position.needsUpdate = true;
    particles.rotation.y += 0.0004;
  }

  renderer.render(scene, camera);
}

// Global hook so app.js can trigger theme changes
window.updateSceneTheme = updateSceneTheme;

// Wait for resources to load before booting WebGL
window.addEventListener('load', () => {
  // Let preloader script report loader percentage in index.html
  let percent = 0;
  const interval = setInterval(() => {
    percent += Math.floor(Math.random() * 15) + 5;
    if (percent >= 100) {
      percent = 100;
      clearInterval(interval);
      
      const loaderPercent = document.getElementById('loader-percent');
      if (loaderPercent) loaderPercent.innerText = "100%";
      
      setTimeout(() => {
        const preloader = document.getElementById('preloader');
        if (preloader) {
          preloader.style.opacity = '0';
          preloader.style.visibility = 'hidden';
        }
        init3D();
      }, 500);
    } else {
      const loaderPercent = document.getElementById('loader-percent');
      if (loaderPercent) loaderPercent.innerText = percent + "%";
    }
  }, 80);
});
