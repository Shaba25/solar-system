const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(0, 200, 900);

const container = document.getElementById('renderer-container');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

const labelRenderer = new THREE.CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0';
labelRenderer.domElement.style.left = '0';
labelRenderer.domElement.style.pointerEvents = 'none';
container.appendChild(labelRenderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 80;
controls.maxDistance = 1500;
controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
controls.target.set(0, 0, 0);

const ambientLight = new THREE.AmbientLight(0x404060);
scene.add(ambientLight);

const sunLight = new THREE.PointLight(0xffffff, 2, 1000);
sunLight.position.set(0, 0, 0);
scene.add(sunLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
dirLight.position.set(1, 1, 1);
scene.add(dirLight);

const starCount = 3000;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const r = 800 + Math.random() * 400;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPos[i * 3 + 1] = r * Math.cos(phi);
  starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 1.2,
  transparent: true,
  opacity: 0.8,
  sizeAttenuation: true
});
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

const sunGeo = new THREE.SphereGeometry(25, 32, 32);
const sunMat = new THREE.MeshBasicMaterial({ color: 0xffdd44 });
const sun = new THREE.Mesh(sunGeo, sunMat);
scene.add(sun);

const glowCanvas = document.createElement('canvas');
glowCanvas.width = 256;
glowCanvas.height = 256;
const gctx = glowCanvas.getContext('2d');
const grad = gctx.createRadialGradient(128, 128, 0, 128, 128, 128);
grad.addColorStop(0, 'rgba(255,220,50,1)');
grad.addColorStop(0.2, 'rgba(255,180,20,0.6)');
grad.addColorStop(0.5, 'rgba(255,120,0,0.2)');
grad.addColorStop(1, 'rgba(255,120,0,0)');
gctx.fillStyle = grad;
gctx.fillRect(0, 0, 256, 256);
const glowTexture = new THREE.CanvasTexture(glowCanvas);
const glowMat = new THREE.SpriteMaterial({
  map: glowTexture,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const glow = new THREE.Sprite(glowMat);
glow.scale.set(180, 180, 1);
scene.add(glow);

const planetsData = [
  {name:"Mercury", orbitRadius:90, size:4, color:0xb5b5b5, speed:0.047, tilt:0.03, realMoonCount:0},
  {name:"Venus", orbitRadius:130, size:7, color:0xe8cda0, speed:0.035, tilt:0.05, realMoonCount:0},
  {name:"Earth", orbitRadius:175, size:8, color:0x4fa3e0, speed:0.029, tilt:0.41, realMoonCount:1},
  {name:"Mars", orbitRadius:220, size:6, color:0xc1440e, speed:0.024, tilt:0.44, realMoonCount:2},
  {name:"Jupiter", orbitRadius:310, size:22, color:0xc88b3a, speed:0.013, tilt:0.05, realMoonCount:95},
  {name:"Saturn", orbitRadius:390, size:18, color:0xe4d191, speed:0.009, tilt:0.47, realMoonCount:146},
  {name:"Uranus", orbitRadius:450, size:13, color:0x7de8e8, speed:0.006, tilt:1.71, realMoonCount:28},
  {name:"Neptune", orbitRadius:500, size:12, color:0x3f54ba, speed:0.005, tilt:0.49, realMoonCount:16}
];

const planets = planetsData.map(p => {
  const geo = new THREE.SphereGeometry(p.size, 32, 32);
  const mat = new THREE.MeshPhongMaterial({ color: p.color, shininess: 15 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.z = p.tilt;
  mesh.position.x = Math.cos(0) * p.orbitRadius;
  mesh.position.z = Math.sin(0) * p.orbitRadius;
  scene.add(mesh);

  const ringPoints = [];
  for (let j = 0; j <= 128; j++) {
    const t = (j / 128) * Math.PI * 2;
    ringPoints.push(Math.cos(t) * p.orbitRadius, 0, Math.sin(t) * p.orbitRadius);
  }
  const ringGeo = new THREE.BufferGeometry();
  ringGeo.setAttribute('position', new THREE.Float32BufferAttribute(ringPoints, 3));
  const ringMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.07
  });
  const ring = new THREE.LineLoop(ringGeo, ringMat);
  scene.add(ring);

  let saturnRing = null;
  if (p.name === 'Saturn') {
    const ringGeo2 = new THREE.RingGeometry(20, 38, 64);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0xc8a96e,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75
    });
    saturnRing = new THREE.Mesh(ringGeo2, ringMat2);
    saturnRing.rotation.x = -Math.PI / 2.5;
    mesh.add(saturnRing);
  }

  const div = document.createElement('div');
  div.className = 'planet-label';
  div.textContent = p.name;
  const label = new THREE.CSS2DObject(div);
  label.position.set(0, p.size + 5, 0);
  mesh.add(label);

  return {
    ...p,
    angle: Math.random() * Math.PI * 2,
    mesh,
    saturnRing,
    moons: []
  };
});

const moonData = {
  Earth: [{name:"Luna", orbitRadius:18, size:3, color:0xcccccc, speed:0.05}],
  Mars: [{name:"Phobos", orbitRadius:13, size:2, color:0xaaaaaa, speed:0.09}, {name:"Deimos", orbitRadius:20, size:1.5, color:0x999999, speed:0.05}],
  Jupiter: [
    {name:"Metis",     orbitRadius:19, size:1.0, color:0x905030, speed:0.140},
    {name:"Thebe",     orbitRadius:25, size:1.2, color:0x906040, speed:0.110},
    {name:"Amalthea",  orbitRadius:22, size:1.5, color:0x884422, speed:0.120},
    {name:"Io",        orbitRadius:30, size:3.5, color:0xe8c840, speed:0.080},
    {name:"Europa",    orbitRadius:38, size:3.0, color:0xc8d4e0, speed:0.064},
    {name:"Ganymede",  orbitRadius:48, size:4.2, color:0xa09080, speed:0.045},
    {name:"Callisto",  orbitRadius:60, size:3.8, color:0x706050, speed:0.030},
    {name:"Lysithea",  orbitRadius:84, size:0.9, color:0x807878, speed:0.015},
    {name:"Elara",     orbitRadius:80, size:1.0, color:0x807878, speed:0.017},
    {name:"Ananke",    orbitRadius:88, size:0.8, color:0x686060, speed:0.014},
    {name:"Carme",     orbitRadius:93, size:1.0, color:0x706868, speed:0.013},
    {name:"Pasiphae",  orbitRadius:90, size:1.0, color:0x787070, speed:0.013},
    {name:"Sinope",    orbitRadius:97, size:0.9, color:0x706868, speed:0.012},
    {name:"Himalia",   orbitRadius:72, size:1.2, color:0x888880, speed:0.020}
  ],
  Saturn: [
    {name:"Prometheus", orbitRadius:17, size:0.8, color:0x989890, speed:0.190},
    {name:"Pandora",    orbitRadius:17, size:0.8, color:0x909088, speed:0.188},
    {name:"Janus",      orbitRadius:19, size:1.0, color:0xa8a8a0, speed:0.170},
    {name:"Epimetheus", orbitRadius:19, size:0.9, color:0xa0a098, speed:0.169},
    {name:"Mimas",      orbitRadius:22, size:1.5, color:0xb8b8b0, speed:0.140},
    {name:"Enceladus",  orbitRadius:27, size:1.8, color:0xe8e8f0, speed:0.110},
    {name:"Tethys",     orbitRadius:32, size:2.3, color:0xd0d0c8, speed:0.085},
    {name:"Dione",      orbitRadius:38, size:2.4, color:0xc0c0b8, speed:0.068},
    {name:"Rhea",       orbitRadius:45, size:2.8, color:0xc8c8c0, speed:0.055},
    {name:"Titan",      orbitRadius:55, size:4.5, color:0xd4a050, speed:0.040},
    {name:"Hyperion",   orbitRadius:62, size:1.4, color:0xa09070, speed:0.033},
    {name:"Iapetus",    orbitRadius:80, size:2.6, color:0x908070, speed:0.020},
    {name:"Phoebe",     orbitRadius:95, size:1.2, color:0x504840, speed:0.014}
  ],
  Uranus: [
    {name:"Juliet",     orbitRadius:11, size:0.8, color:0x888880, speed:0.210},
    {name:"Portia",     orbitRadius:12, size:0.9, color:0x909088, speed:0.200},
    {name:"Puck",       orbitRadius:13, size:1.0, color:0x888880, speed:0.190},
    {name:"Miranda",    orbitRadius:16, size:1.5, color:0xa0a098, speed:0.140},
    {name:"Ariel",      orbitRadius:23, size:2.2, color:0xb0b0a8, speed:0.090},
    {name:"Umbriel",    orbitRadius:30, size:2.2, color:0x585858, speed:0.068},
    {name:"Titania",    orbitRadius:38, size:2.8, color:0xb0c0c8, speed:0.050},
    {name:"Oberon",     orbitRadius:46, size:2.6, color:0x908888, speed:0.038},
    {name:"Caliban",    orbitRadius:58, size:0.9, color:0x706868, speed:0.025},
    {name:"Sycorax",    orbitRadius:68, size:1.0, color:0x786868, speed:0.019}
  ],
  Neptune: [
    {name:"Despina",    orbitRadius:11, size:0.8, color:0x606060, speed:0.200},
    {name:"Galatea",    orbitRadius:13, size:0.9, color:0x686868, speed:0.170},
    {name:"Larissa",    orbitRadius:16, size:1.0, color:0x707070, speed:0.130},
    {name:"Proteus",    orbitRadius:20, size:1.5, color:0x787878, speed:0.090},
    {name:"Triton",     orbitRadius:30, size:3.0, color:0xa0b8c8, speed:0.045},
    {name:"Nereid",     orbitRadius:55, size:1.2, color:0x888880, speed:0.018}
  ]
};

for (const p of planets) {
  const list = moonData[p.name];
  if (!list) continue;
  p.moons = list.map(m => {
    const geo = new THREE.SphereGeometry(m.size, 16, 16);
    const mat = new THREE.MeshPhongMaterial({ color: m.color });
    const moonMesh = new THREE.Mesh(geo, mat);
    moonMesh.visible = false;
    p.mesh.add(moonMesh);

    const pts = [];
    for (let j = 0; j <= 64; j++) {
      const t = (j / 64) * Math.PI * 2;
      pts.push(Math.cos(t) * m.orbitRadius, 0, Math.sin(t) * m.orbitRadius);
    }
    const oGeo = new THREE.BufferGeometry();
    oGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const oMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12 });
    const orbitLine = new THREE.LineLoop(oGeo, oMat);
    orbitLine.visible = false;
    p.mesh.add(orbitLine);

    return {
      ...m,
      angle: Math.random() * Math.PI * 2,
      mesh: moonMesh,
      orbitLine
    };
  });
}

let showMoons = false;
document.getElementById('moonToggle').addEventListener('click', () => {
  showMoons = !showMoons;
  document.getElementById('moonToggle').textContent = showMoons ? '\u{1F319} Hide Moons' : '\u{1F319} Show Moons';
  for (const p of planets) {
    for (const m of p.moons) {
      m.mesh.visible = showMoons;
      m.orbitLine.visible = showMoons;
    }
  }
});

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2(-9999, -9999);
let lastMouseX = 0, lastMouseY = 0;
let focusTarget = null;

function pointerMove(clientX, clientY) {
  mouse.x = (clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(clientY / window.innerHeight) * 2 + 1;
  lastMouseX = clientX;
  lastMouseY = clientY;
}

window.addEventListener('mousemove', (e) => pointerMove(e.clientX, e.clientY));
window.addEventListener('touchmove', (e) => {
  if (e.touches.length === 1) pointerMove(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: true });

window.addEventListener('click', (e) => {
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(planets.map(p => p.mesh));
  if (intersects.length > 0) {
    const planet = planets.find(p => p.mesh === intersects[0].object);
    if (planet) focusTarget = planet;
  }
});

document.getElementById('resetCamera').addEventListener('click', () => {
  focusTarget = null;
  camera.position.set(0, 200, 900);
  controls.target.set(0, 0, 0);
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);

  const speedMul = parseFloat(document.getElementById('speedSlider').value);
  document.getElementById('speedLabel').textContent = 'Speed: ' + speedMul.toFixed(1) + 'x';

  for (const p of planets) {
    p.angle += p.speed * speedMul;
    p.mesh.position.x = Math.cos(p.angle) * p.orbitRadius;
    p.mesh.position.z = Math.sin(p.angle) * p.orbitRadius;
    p.mesh.rotation.y += p.speed * 5 * speedMul;

    for (const m of p.moons) {
      m.angle += m.speed * speedMul;
      m.mesh.position.x = Math.cos(m.angle) * m.orbitRadius;
      m.mesh.position.z = Math.sin(m.angle) * m.orbitRadius;
    }
  }

  sun.rotation.y += 0.002 * speedMul;

  raycaster.setFromCamera(mouse, camera);
  const planetMeshes = planets.map(p => p.mesh);
  const intersects = raycaster.intersectObjects(planetMeshes);
  const tooltip = document.getElementById('tooltip');
  if (intersects.length > 0) {
    const hit = intersects[0].object;
    const planet = planets.find(p => p.mesh === hit);
    if (planet) {
      tooltip.style.display = 'block';
      tooltip.style.left = (lastMouseX + 16) + 'px';
      tooltip.style.top = (lastMouseY - 50) + 'px';
      const moonCount = planet.moons.length;
      const moonText = moonCount === 0 ? 'No moons' : (moonCount === planet.realMoonCount ? moonCount + ' moon' + (moonCount !== 1 ? 's' : '') : moonCount + ' of ' + planet.realMoonCount + ' moons shown');
      tooltip.innerHTML = '<b>' + planet.name + '</b><br>' + moonText + '<br>Orbit: ' + planet.orbitRadius + ' units';
      planets.forEach(p => p.mesh.material.emissive.set(0x000000));
      hit.material.emissive.set(new THREE.Color(planet.color).multiplyScalar(0.3));
    }
  } else {
    tooltip.style.display = 'none';
    planets.forEach(p => p.mesh.material.emissive.set(0x000000));
  }

  if (focusTarget) {
    const worldPos = new THREE.Vector3();
    focusTarget.mesh.getWorldPosition(worldPos);
    const targetPos = worldPos.clone().add(new THREE.Vector3(0, focusTarget.size * 3, focusTarget.size * 8));
    camera.position.lerp(targetPos, 0.05);
    controls.target.lerp(worldPos, 0.05);
  }

  controls.update();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}

animate();
