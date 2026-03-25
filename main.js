// Initialize Lucide icons
lucide.createIcons();

// --- Three.js Setup ---
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

// High End Studio Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 2); // Soft overall lighting
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 5);
directionalLight.position.set(5, 10, 7);
scene.add(directionalLight);

const rimLight = new THREE.DirectionalLight(0xe0f2fe, 4); // icy blue rim light
rimLight.position.set(-5, 5, -10);
scene.add(rimLight);

const fillLight = new THREE.DirectionalLight(0xffedd6, 2); // warm fill
fillLight.position.set(-5, -2, 5);
scene.add(fillLight);

// Camera
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 8);

// Renderer
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, logarithmicDepthBuffer: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// --- Advanced Realistic Drone Model ---
const droneContainer = new THREE.Group(); // Handles Scroll Triggers
const droneGroup = new THREE.Group();    // Handles Hover Bobbing
droneContainer.add(droneGroup);
scene.add(droneContainer);

// === Materials ===
const carbonMaterial = new THREE.MeshPhysicalMaterial({ 
    color: 0x111111,
    metalness: 0.7,
    roughness: 0.4,
    clearcoat: 0.8,
    clearcoatRoughness: 0.2
});

const anodizedMaterial = new THREE.MeshPhysicalMaterial({ 
    color: 0xeb5c20, // DJI Orange/Red Accent
    metalness: 0.9,
    roughness: 0.2,
    clearcoat: 1.0
});

const silverMaterial = new THREE.MeshStandardMaterial({
    color: 0xe0e0e0,
    metalness: 1.0,
    roughness: 0.3
});

const electronicsMaterial = new THREE.MeshStandardMaterial({
    color: 0x050505,
    metalness: 0.8,
    roughness: 0.6
});

// === Frame Construction ===
// 1. Bottom Plate (X-Shape Core)
const bottomPlateGeo = new THREE.BoxGeometry(0.8, 0.05, 2.0);
const bottomPlate = new THREE.Mesh(bottomPlateGeo, carbonMaterial);
droneGroup.add(bottomPlate);

// 2. Top Plate
const topPlateGeo = new THREE.BoxGeometry(0.7, 0.04, 1.4);
const topPlate = new THREE.Mesh(topPlateGeo, carbonMaterial);
topPlate.position.y = 0.35;
topPlate.position.z = -0.1;
droneGroup.add(topPlate);

// 3. Standoffs (Aluminum Pillars)
const createStandoff = (x, z) => {
    const geo = new THREE.CylinderGeometry(0.04, 0.04, 0.35, 16);
    const mesh = new THREE.Mesh(geo, anodizedMaterial);
    mesh.position.set(x, 0.175, z);
    return mesh;
};
droneGroup.add(createStandoff(0.25, 0.4));
droneGroup.add(createStandoff(-0.25, 0.4));
droneGroup.add(createStandoff(0.25, -0.6));
droneGroup.add(createStandoff(-0.25, -0.6));

// 4. Central Stack (Flight Controller / ESC)
const stackGeo = new THREE.BoxGeometry(0.4, 0.25, 0.4);
const stack = new THREE.Mesh(stackGeo, electronicsMaterial);
stack.position.set(0, 0.15, -0.1);
droneGroup.add(stack);

// 5. Battery (Top mounted)
const batteryGeo = new THREE.BoxGeometry(0.6, 0.3, 1.0);
const batteryMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.8 });
const battery = new THREE.Mesh(batteryGeo, batteryMat);
battery.position.set(0, 0.52, -0.1);
droneGroup.add(battery);

// Battery Strap
const strapGeo = new THREE.BoxGeometry(0.62, 0.32, 0.2);
const strapMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.9 });
const strap = new THREE.Mesh(strapGeo, strapMat);
strap.position.set(0, 0.52, -0.1);
droneGroup.add(strap);

// 6. Camera Assembly
// Side plates
const camSideGeo = new THREE.BoxGeometry(0.04, 0.4, 0.3);
const camSideL = new THREE.Mesh(camSideGeo, carbonMaterial);
camSideL.position.set(0.25, 0.2, 0.85);
const camSideR = new THREE.Mesh(camSideGeo, carbonMaterial);
camSideR.position.set(-0.25, 0.2, 0.85);
droneGroup.add(camSideL, camSideR);

// Lens Barrel
const lensBarrelGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.3, 32);
const lensBarrel = new THREE.Mesh(lensBarrelGeo, silverMaterial);
lensBarrel.rotation.x = Math.PI / 2;
lensBarrel.position.set(0, 0.2, 0.9);
droneGroup.add(lensBarrel);

// Glass Lens element
const glassGeo = new THREE.SphereGeometry(0.16, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.5);
const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x050511,
    metalness: 0.9,
    roughness: 0.05,
    envMapIntensity: 2.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    transparent: true,
    opacity: 0.9
});
const frontGlass = new THREE.Mesh(glassGeo, glassMat);
frontGlass.position.set(0, 0.2, 1.02);
frontGlass.rotation.x = Math.PI / 2;
droneGroup.add(frontGlass);

// === Arms & Motors ===
const createArmAndMotor = (x, z) => {
    const armGroup = new THREE.Group();
    
    // Arm carbon fiber stick (45 degree angled from center)
    const armGeo = new THREE.BoxGeometry(0.2, 0.05, 1.8);
    const arm = new THREE.Mesh(armGeo, carbonMaterial);
    
    const angle = (x > 0 ? -1 : 1) * (z > 0 ? 1 : -1) * (Math.PI / 4);
    arm.rotation.y = angle;
    // Position arm halfway between center and edge
    arm.position.set(x > 0 ? 0.55 : -0.55, 0.025, z > 0 ? 0.55 : -0.55);
    armGroup.add(arm);

    // Assembly End Coordinates (approximate motor position)
    const motorX = x > 0 ? 1.05 : -1.05;
    const motorZ = z > 0 ? 1.05 : -1.05;

    // Motor Base
    const motorBaseGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.08, 32);
    const motorBase = new THREE.Mesh(motorBaseGeo, carbonMaterial);
    
    // Motor Bell (The rotating silver part)
    const motorBellGeo = new THREE.CylinderGeometry(0.25, 0.24, 0.18, 32);
    const motorBell = new THREE.Mesh(motorBellGeo, silverMaterial);
    motorBell.position.y = 0.13;
    
    // Motor Stator (Orange accent inside)
    const statorGeo = new THREE.CylinderGeometry(0.23, 0.23, 0.15, 16);
    const stator = new THREE.Mesh(statorGeo, anodizedMaterial);
    stator.position.y = 0.08;

    const motorAssembly = new THREE.Group();
    motorAssembly.add(motorBase, stator, motorBell);
    motorAssembly.position.set(motorX, 0.06, motorZ);
    armGroup.add(motorAssembly);

    // Propellers (3 blades + motion blur disc)
    const propGroup = new THREE.Group();
    
    // Motion blur disc
    const blurGeo = new THREE.CylinderGeometry(0.9, 0.9, 0.005, 32);
    const blurMat = new THREE.MeshPhysicalMaterial({ 
        color: 0x111111, 
        transparent: true, 
        opacity: 0.15,
        transmission: 0.5,
        roughness: 0.1
    });
    const blurDisc = new THREE.Mesh(blurGeo, blurMat);
    propGroup.add(blurDisc);

    // Physical Blades
    const bladeGeo = new THREE.BoxGeometry(0.08, 0.01, 1.8);
    const bladeMat = new THREE.MeshPhysicalMaterial({
        color: 0x111111,
        transparent: true,
        opacity: 0.85,
        metalness: 0.4,
        roughness: 0.3
    });
    
    const blades = 3;
    for(let i=0; i<blades; i++) {
        const blade = new THREE.Mesh(bladeGeo, bladeMat);
        blade.rotation.y = (i * Math.PI * 2) / blades;
        blade.rotation.x = 0.1; // Pitch the blade for realism
        propGroup.add(blade);
    }
    
    // Mount propeller on top of the motor
    propGroup.position.set(motorX, 0.25, motorZ);
    armGroup.add(propGroup);

    return { group: armGroup, prop: propGroup };
};

const props = [];
const am1 = createArmAndMotor(1, 1);
const am2 = createArmAndMotor(-1, 1);
const am3 = createArmAndMotor(1, -1);
const am4 = createArmAndMotor(-1, -1);

droneGroup.add(am1.group, am2.group, am3.group, am4.group);
props.push(am1.prop, am2.prop, am3.prop, am4.prop);

// Tilt drone slightly for an aggressive "ready to fly" posture
droneGroup.rotation.x = 0.15;

// Initial drone positioning via container
droneContainer.position.set(3, 0, 0); 
droneContainer.rotation.y = -Math.PI / 6;
droneContainer.rotation.x = 0.1;
droneContainer.rotation.z = -0.05;

// --- GSAP Scroll Animations ---
gsap.registerPlugin(ScrollTrigger);

// 1. Text reveals
gsap.utils.toArray('.reveal-up').forEach((elem) => {
    let dly = 0;
    if(elem.classList.contains('delay-1')) dly = 0.2;
    if(elem.classList.contains('delay-2')) dly = 0.4;
    
    gsap.fromTo(elem, 
        { y: 60, autoAlpha: 0 }, 
        {
            y: 0,
            autoAlpha: 1,
            duration: 1.2,
            delay: dly,
            ease: "power3.out",
            scrollTrigger: {
                trigger: elem,
                start: "top 85%",
                toggleActions: "play none none reverse"
            }
        }
    );
});

// 2. Drone Scroll Sequence (SINGLE TIMELINE FOR SMOOTHNESS)
const droneTl = gsap.timeline({
    scrollTrigger: {
        trigger: "body",
        start: "top top",
        end: "bottom bottom",
        scrub: 1.5 // smooth interpolation
    }
});

droneTl
  // Phase 1 (Hero -> Features)
  .to(droneContainer.position, { x: -3.0, y: 0, z: 1.5, ease: "power1.inOut" }, "p1")
  .to(droneContainer.rotation, { x: 0.2, y: Math.PI / 4, z: 0.4, ease: "power1.inOut" }, "p1")
  
  // Phase 2 (Features -> Camera)
  .to(droneContainer.position, { x: 3.0, y: 0.2, z: 2.5, ease: "power1.inOut" }, "p2")
  .to(droneContainer.rotation, { x: -0.1, y: -Math.PI / 4, z: Math.PI / 6, ease: "power1.inOut" }, "p2")
  
  // Phase 3 (Camera -> Sensing)
  .to(droneContainer.position, { x: -2.5, y: -0.5, z: 1.5, ease: "power1.inOut" }, "p3")
  .to(droneContainer.rotation, { x: 0.3, y: Math.PI / 1.5, z: -0.1, ease: "power1.inOut" }, "p3")
  
  // Phase 4 (Sensing -> Transmission)
  .to(droneContainer.position, { x: 0, y: 1.5, z: -1, ease: "power1.inOut" }, "p4")
  .to(droneContainer.rotation, { x: -0.3, y: 0, z: 0.2, ease: "power1.inOut" }, "p4")
  
  // Phase 5 (Transmission -> Specs)
  .to(droneContainer.position, { x: 2.0, y: 0.5, z: 1, ease: "power1.inOut" }, "p5")
  .to(droneContainer.rotation, { x: 0.1, y: -Math.PI / 4, z: 0.1, ease: "power1.inOut" }, "p5")

  // Phase 6 (Services -> Specs)
  .to(droneContainer.position, { x: 0, y: 0, z: -1, ease: "power1.inOut" }, "p6")
  .to(droneContainer.rotation, { x: Math.PI / 2.2, y: 0, z: 0, ease: "power1.inOut" }, "p6");

// Animation Loop
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const time = clock.getElapsedTime();

    // Bobbing motion for hovering effect 
    droneGroup.position.y = Math.sin(time * 3) * 0.08;

    // Spin propellers extremely fast
    props.forEach((prop, index) => {
        // opposite spin directions
        const speed = index % 2 === 0 ? 1.2 : -1.2;
        prop.rotation.y += speed;
    });

    renderer.render(scene, camera);
}
animate();

// Resize handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
