'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function BackgroundScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cleanup: (() => void) | null = null;
    let cancelled = false;

    (() => {
      if (cancelled || !canvasRef.current) return;

      const canvas = canvasRef.current;

      const COLORS = {
        pink: new THREE.Color('#ff5fa8'),
        pinkSoft: new THREE.Color('#ffa3cd'),
        pinkDeep: new THREE.Color('#c93780'),
        rose: new THREE.Color('#ffd1e6'),
        paper: new THREE.Color('#fff5f9'),
        alert: new THREE.Color('#ff5959'),
      };

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x0a0410, 0.025);

      const camera = new THREE.PerspectiveCamera(
        48,
        window.innerWidth / window.innerHeight,
        0.1,
        200,
      );
      camera.position.set(0, 0, 28);

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x000000, 0);

      const PARTICLE_COUNT = 240;
      const particles: THREE.Mesh[] = [];
      const pGeom = new THREE.SphereGeometry(0.08, 10, 10);
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const isAccent = Math.random() < 0.25;
        const color = isAccent ? COLORS.pink.clone() : COLORS.pinkSoft.clone();
        const mat = new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.7,
          blending: THREE.AdditiveBlending,
        });
        const m = new THREE.Mesh(pGeom, mat);

        const r = 8 + Math.random() * 14;
        const theta = Math.random() * Math.PI * 2;
        const phi = (Math.random() - 0.5) * Math.PI * 0.8;
        const cloudPos = new THREE.Vector3(
          r * Math.cos(theta) * Math.cos(phi),
          r * Math.sin(phi) * 1.3,
          r * Math.sin(theta) * Math.cos(phi) - 8,
        );

        const gx = ((i % 16) - 8) * 1.8;
        const gz = (Math.floor(i / 16) - 7) * 1.8 - 4;
        const gridPos = new THREE.Vector3(gx, -3 + Math.random() * 0.4, gz);

        const ringR = 6 + (i % 4) * 2;
        const ringA = (i / PARTICLE_COUNT) * Math.PI * 4;
        const ringPos = new THREE.Vector3(
          Math.cos(ringA) * ringR,
          Math.sin(ringA * 0.5) * 2,
          Math.sin(ringA) * ringR - 4,
        );

        const convA = Math.random() * Math.PI * 2;
        const convR = 4 + Math.random() * 10;
        const convPos = new THREE.Vector3(
          Math.cos(convA) * convR,
          Math.sin(convA) * convR * 0.4,
          -2,
        );

        m.position.copy(cloudPos);
        m.userData = {
          cloudPos,
          gridPos,
          ringPos,
          convPos,
          phase: Math.random() * Math.PI * 2,
          speed: 0.5 + Math.random() * 0.7,
          isAccent,
          ringA,
        };
        scene.add(m);
        particles.push(m);
      }

      const linesGeom = new THREE.BufferGeometry();
      const linesMat = new THREE.LineBasicMaterial({
        color: COLORS.pink,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      });
      const linesPositions = new Float32Array(PARTICLE_COUNT * 4 * 3);
      linesGeom.setAttribute('position', new THREE.BufferAttribute(linesPositions, 3));
      const lines = new THREE.LineSegments(linesGeom, linesMat);
      scene.add(lines);

      const orbGeom = new THREE.SphereGeometry(2.2, 32, 32);
      const orbMat = new THREE.MeshBasicMaterial({
        color: COLORS.pinkDeep,
        transparent: true,
        opacity: 0.15,
        blending: THREE.AdditiveBlending,
      });
      const orb = new THREE.Mesh(orbGeom, orbMat);
      orb.position.set(0, 0, -8);
      scene.add(orb);

      const coreGeom = new THREE.IcosahedronGeometry(1.4, 1);
      const coreMat = new THREE.MeshBasicMaterial({
        color: COLORS.pink,
        wireframe: true,
        transparent: true,
        opacity: 0.4,
      });
      const core = new THREE.Mesh(coreGeom, coreMat);
      core.position.set(0, 0, -6);
      scene.add(core);

      let scrollProgress = 0;
      const updateScroll = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        scrollProgress = Math.min(1, Math.max(0, window.scrollY / Math.max(1, max)));
      };
      window.addEventListener('scroll', updateScroll, { passive: true });
      updateScroll();

      const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
      const onMouse = (e: MouseEvent) => {
        mouse.tx = e.clientX / window.innerWidth - 0.5;
        mouse.ty = e.clientY / window.innerHeight - 0.5;
      };
      window.addEventListener('mousemove', onMouse);

      const onResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener('resize', onResize);

      const smoothstep = (a: number, b: number, t: number) => {
        const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
        return x * x * (3 - 2 * x);
      };

      const tmp = new THREE.Vector3();
      const tmp2 = new THREE.Vector3();
      const clock = new THREE.Clock();
      let raf = 0;

      const tick = () => {
        const t = clock.getElapsedTime();
        mouse.x += (mouse.tx - mouse.x) * 0.05;
        mouse.y += (mouse.ty - mouse.y) * 0.05;

        const p = scrollProgress;
        const wCloud = 1 - smoothstep(0.1, 0.25, p);
        const wGrid = smoothstep(0.1, 0.3, p) * (1 - smoothstep(0.4, 0.55, p));
        const wRing = smoothstep(0.4, 0.55, p) * (1 - smoothstep(0.65, 0.8, p));
        const wConv = smoothstep(0.65, 0.85, p);

        camera.position.x = mouse.x * 1.5;
        camera.position.y = mouse.y * 1.2;
        camera.position.z = 28 - p * 4;
        camera.lookAt(0, 0, -4);

        particles.forEach((m) => {
          const u = m.userData as {
            cloudPos: THREE.Vector3;
            gridPos: THREE.Vector3;
            ringPos: THREE.Vector3;
            convPos: THREE.Vector3;
            phase: number;
            speed: number;
            isAccent: boolean;
            ringA: number;
          };

          tmp.set(0, 0, 0);
          tmp2.copy(u.cloudPos).multiplyScalar(wCloud);
          tmp.add(tmp2);
          tmp2.copy(u.gridPos).multiplyScalar(wGrid);
          tmp.add(tmp2);

          const ringBreathe = 1 + Math.sin(t * 1.6 - u.ringA) * 0.4;
          tmp2
            .set(
              u.ringPos.x * ringBreathe,
              u.ringPos.y + Math.sin(t * 2 + u.phase) * 0.4,
              u.ringPos.z * ringBreathe,
            )
            .multiplyScalar(wRing);
          tmp.add(tmp2);

          tmp2.copy(u.convPos).multiplyScalar(wConv);
          tmp.add(tmp2);

          tmp.x += Math.sin(t * u.speed + u.phase) * 0.15;
          tmp.y += Math.cos(t * u.speed * 0.8 + u.phase) * 0.15;

          m.position.copy(tmp);

          const mat = m.material as THREE.MeshBasicMaterial;
          if (wConv > 0.3) {
            mat.color.copy(COLORS.pink);
          } else if (wRing > 0.3) {
            mat.color.copy(COLORS.alert).lerp(COLORS.pink, 0.5);
          } else {
            mat.color.copy(u.isAccent ? COLORS.pink : COLORS.pinkSoft);
          }

          const baseOp = u.isAccent ? 0.85 : 0.55;
          mat.opacity = baseOp * (0.5 + 0.5 * Math.abs(Math.sin(t * 1.2 + u.phase)));
        });

        let li = 0;
        const showLines = wCloud > 0.3 || wGrid > 0.3;
        if (showLines) {
          for (let i = 0; i < PARTICLE_COUNT && li < PARTICLE_COUNT * 4; i++) {
            const pa = particles[i];
            const pb = particles[(i + 7) % PARTICLE_COUNT];
            if (!pa || !pb) continue;
            const a = pa.position;
            const b = pb.position;
            if (a.distanceTo(b) < 5) {
              linesPositions[li * 6 + 0] = a.x;
              linesPositions[li * 6 + 1] = a.y;
              linesPositions[li * 6 + 2] = a.z;
              linesPositions[li * 6 + 3] = b.x;
              linesPositions[li * 6 + 4] = b.y;
              linesPositions[li * 6 + 5] = b.z;
              li++;
            }
          }
        }
        for (let k = li; k < PARTICLE_COUNT * 2; k++) {
          linesPositions[k * 6 + 0] = 0;
          linesPositions[k * 6 + 1] = 0;
          linesPositions[k * 6 + 2] = 0;
          linesPositions[k * 6 + 3] = 0;
          linesPositions[k * 6 + 4] = 0;
          linesPositions[k * 6 + 5] = 0;
        }
        const posAttr = linesGeom.attributes.position;
        if (posAttr) posAttr.needsUpdate = true;
        linesMat.opacity = wCloud * 0.18 + wGrid * 0.25 + wConv * 0.3;

        orb.scale.setScalar(1 + wRing * 1.4 + wConv * 0.8);
        orbMat.opacity = 0.15 + wRing * 0.25 + wConv * 0.15;
        orbMat.color.copy(wRing > 0.3 ? COLORS.alert : COLORS.pinkDeep).lerp(COLORS.pink, 0.4);

        core.rotation.x = t * 0.2;
        core.rotation.y = t * 0.3;
        core.scale.setScalar(0.6 + wConv * 1.2 + Math.sin(t * 1.5) * 0.05);
        coreMat.opacity = 0.4 + wConv * 0.4;

        renderer.render(scene, camera);
        raf = requestAnimationFrame(tick);
      };
      tick();

      cleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('scroll', updateScroll);
        window.removeEventListener('mousemove', onMouse);
        window.removeEventListener('resize', onResize);
        particles.forEach((m) => {
          (m.material as THREE.MeshBasicMaterial).dispose();
        });
        pGeom.dispose();
        linesGeom.dispose();
        linesMat.dispose();
        orbGeom.dispose();
        orbMat.dispose();
        coreGeom.dispose();
        coreMat.dispose();
        renderer.dispose();
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}
      aria-hidden
    />
  );
}
