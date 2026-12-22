import * as THREE from 'three';

const canvas = document.querySelector('#hero-canvas');
if (canvas) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 8);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const group = new THREE.Group();
  scene.add(group);

  const geometry = new THREE.BoxGeometry(2.35, 2.35, 2.35, 1, 1, 1);
  const materials = [
    new THREE.MeshStandardMaterial({ color: 0xe7e7e2, roughness: .28, metalness: .18 }),
    new THREE.MeshStandardMaterial({ color: 0xff443a, roughness: .24, metalness: .2 }),
    new THREE.MeshStandardMaterial({ color: 0x777773, roughness: .4, metalness: .25 }),
    new THREE.MeshStandardMaterial({ color: 0x171717, roughness: .2, metalness: .35 }),
    new THREE.MeshStandardMaterial({ color: 0xc8c8c2, roughness: .3, metalness: .2 }),
    new THREE.MeshStandardMaterial({ color: 0xa90000, roughness: .25, metalness: .15 })
  ];
  const cube = new THREE.Mesh(geometry, materials);
  group.add(cube);

  const innerGeo = new THREE.TorusGeometry(.48, .13, 24, 80);
  const innerMat = new THREE.MeshStandardMaterial({ color: 0xff443a, metalness: .45, roughness: .2, emissive: 0x3b0502 });
  const ring = new THREE.Mesh(innerGeo, innerMat);
  ring.position.set(.1, -.05, 1.22);
  group.add(ring);

  const smallGeo = new THREE.SphereGeometry(.16, 32, 32);
  const orb = new THREE.Mesh(smallGeo, new THREE.MeshStandardMaterial({ color: 0xf5f5f2, metalness: .7, roughness: .15 }));
  orb.position.set(-1.65, 1.35, .2);
  group.add(orb);

  scene.add(new THREE.AmbientLight(0xffffff, 1.25));
  const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
  keyLight.position.set(4, 5, 6);
  scene.add(keyLight);
  const redLight = new THREE.PointLight(0xff3025, 24, 12);
  redLight.position.set(-3, -1, 3);
  scene.add(redLight);
  const rimLight = new THREE.PointLight(0xffffff, 9, 10);
  rimLight.position.set(1, 3, -3);
  scene.add(rimLight);

  let pointerX = 0, pointerY = 0, targetX = 0, targetY = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.addEventListener('pointermove', (event) => {
    pointerX = (event.clientX / window.innerWidth - .5) * .7;
    pointerY = (event.clientY / window.innerHeight - .5) * .45;
  }, { passive: true });

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    targetX += (pointerY - targetX) * .035;
    targetY += (pointerX - targetY) * .035;
    if (!reducedMotion) {
      group.rotation.y = t * .16 + targetY;
      group.rotation.x = Math.sin(t * .35) * .09 + targetX;
      group.position.y = Math.sin(t * .6) * .08;
      ring.rotation.z = t * .22;
      orb.position.y = 1.35 + Math.sin(t * .8) * .08;
    }
    renderer.render(scene, camera);
  }
  animate();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) renderer.setAnimationLoop(null);
    else renderer.setAnimationLoop(() => renderer.render(scene, camera));
  });
}

const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
menuButton?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
}));

const revealTargets = document.querySelectorAll('.project, .skill, .service-list > div, .about-text');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  revealTargets.forEach(el => {
    el.classList.add('reveal');
    revealObserver.observe(el);
  });
}
