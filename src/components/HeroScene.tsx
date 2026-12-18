import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

function Chip({ position, scale = 1, rotation = [0, 0, 0], color = '#e7ad4e' }: { position: [number, number, number]; scale?: number; rotation?: [number, number, number]; color?: string }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.35, -0.65);
    shape.bezierCurveTo(-0.65, -1.02, 0.65, -0.95, 1.38, -0.42);
    shape.bezierCurveTo(0.88, 0.08, 0.82, 0.72, 1.22, 1.02);
    shape.bezierCurveTo(0.25, 0.76, -0.72, 1.08, -1.32, 0.52);
    shape.bezierCurveTo(-0.82, -0.02, -0.88, -0.42, -1.35, -0.65);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.07,
      bevelThickness: 0.05,
      curveSegments: 28,
    });
    geo.center();
    const positions = geo.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      positions.setZ(i, positions.getZ(i) + 0.24 * (x * x - y * y));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <mesh geometry={geometry} position={position} scale={scale} rotation={rotation} castShadow>
      <meshStandardMaterial color={color} roughness={0.58} metalness={0.02} side={THREE.DoubleSide} />
    </mesh>
  );
}

function BrandSculpture() {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.12 + 0.25;
      group.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.3) * 0.05 - 0.12;
    }
  });
  return (
    <group ref={group}>
      <Float speed={1.25} rotationIntensity={0.18} floatIntensity={0.45}>
        <mesh rotation={[0, 0, Math.PI / 6]} castShadow>
          <torusGeometry args={[1.7, 0.105, 8, 6]} />
          <meshStandardMaterial color="#12b8c4" roughness={0.24} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0, -0.12]} rotation={[0, 0, Math.PI / 6]} castShadow>
          <torusGeometry args={[1.25, 0.16, 8, 6]} />
          <meshStandardMaterial color="#087a46" roughness={0.3} metalness={0.18} />
        </mesh>
        <Chip position={[0.1, 0.05, 0.65]} scale={0.92} rotation={[0.25, -0.25, -0.18]} color="#efbd5d" />
      </Float>
      <Float speed={1.8} rotationIntensity={0.7} floatIntensity={1.1}>
        <Chip position={[-2.25, 1.15, -0.2]} scale={0.48} rotation={[0.7, 0.25, 0.55]} color="#d99a38" />
      </Float>
      <Float speed={1.5} rotationIntensity={0.6} floatIntensity={0.9}>
        <Chip position={[2.2, -1.05, 0.25]} scale={0.55} rotation={[-0.45, 0.4, -0.65]} color="#f2c66d" />
      </Float>
      <Float speed={2} rotationIntensity={0.8} floatIntensity={1.2}>
        <Chip position={[2.05, 1.45, -0.6]} scale={0.32} rotation={[0.4, -0.5, 0.2]} color="#e5a943" />
      </Float>
      <Float speed={1.7} rotationIntensity={0.7} floatIntensity={1}>
        <Chip position={[-2.1, -1.35, -0.4]} scale={0.35} rotation={[-0.3, 0.6, -0.4]} color="#f0bd59" />
      </Float>
    </group>
  );
}

export default function HeroScene() {
  const container = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);
  const [reducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    if (!container.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { rootMargin: '120px' });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={container} className="hero-scene" aria-label="مجسم ثلاثي الأبعاد تفاعلي مستوحى من شعار سورياكو ورقائق الشيبس">
      <div className="hero-scene__orb hero-scene__orb--one" />
      <div className="hero-scene__orb hero-scene__orb--two" />
      <Canvas frameloop={active && !reducedMotion ? 'always' : 'demand'} camera={{ position: [0, 0.1, 7.2], fov: 43 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}>
        <ambientLight intensity={1.65} />
        <directionalLight position={[4, 5, 6]} intensity={3.2} color="#fff7e8" />
        <directionalLight position={[-4, -1, 4]} intensity={1.4} color="#8df4ef" />
        <pointLight position={[0, 2, 3]} intensity={16} color="#ffffff" distance={8} />
        <Suspense fallback={null}>
          <BrandSculpture />
          <ContactShadows position={[0, -2.35, 0]} opacity={0.22} scale={9} blur={2.8} far={4.5} color="#075d50" />
        </Suspense>
        <OrbitControls makeDefault enablePan={false} enableZoom={false} autoRotate={!reducedMotion} autoRotateSpeed={0.45} minPolarAngle={Math.PI / 2.7} maxPolarAngle={Math.PI / 1.7} />
      </Canvas>
      <div className="hero-scene__hint"><span className="mouse-icon" /> اسحب لتدوير المجسم</div>
    </div>
  );
}
