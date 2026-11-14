import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useTheme } from '../../context/ThemeContext';
import { EffectStrength } from '../../types';

interface Hero3DSceneProps {
  strength?: EffectStrength;
}

function readThemeSceneColors(): { accent: string; glow2: string; isDark: boolean } {
  if (typeof window === 'undefined') {
    return { accent: '#E53935', glow2: '#FFB8B0', isDark: false };
  }
  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue('--accent').trim() || '#E53935';
  const glow2 = styles.getPropertyValue('--glow-2').trim() || '#FFB8B0';
  const isDark = document.documentElement.classList.contains('dark');
  return { accent, glow2, isDark };
}

/**
 * 3D extruded `< />` coding emblem constructed from sleek geometric bars.
 */
const CodeBrackets3D: React.FC<{
  accent: string;
  glow2: string;
  position: [number, number, number];
  floatMult: number;
}> = ({ accent, glow2, position, floatMult }) => {
  const bracketRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (bracketRef.current) {
      bracketRef.current.rotation.y += dt * 0.42 * floatMult;
      bracketRef.current.rotation.z = Math.sin(performance.now() * 0.0012) * 0.12;
    }
  });

  return (
    <Float speed={1.7 * floatMult} rotationIntensity={0.3} floatIntensity={0.55 * floatMult}>
      <group ref={bracketRef} position={position} scale={0.76}>
        {/* Left bracket '<' */}
        <mesh position={[-0.62, 0.18, 0]} rotation={[0, 0, -0.78]}>
          <capsuleGeometry args={[0.07, 0.42, 8, 16]} />
          <meshStandardMaterial color={accent} roughness={0.25} metalness={0.3} />
        </mesh>
        <mesh position={[-0.62, -0.18, 0]} rotation={[0, 0, 0.78]}>
          <capsuleGeometry args={[0.07, 0.42, 8, 16]} />
          <meshStandardMaterial color={accent} roughness={0.25} metalness={0.3} />
        </mesh>

        {/* Center slash '/' */}
        <mesh position={[0, 0, 0.04]} rotation={[0, 0, -0.34]}>
          <capsuleGeometry args={[0.065, 0.75, 8, 16]} />
          <meshPhysicalMaterial
            color={glow2}
            roughness={0.18}
            metalness={0.15}
            clearcoat={0.8}
          />
        </mesh>

        {/* Right bracket '>' */}
        <mesh position={[0.62, 0.18, 0]} rotation={[0, 0, 0.78]}>
          <capsuleGeometry args={[0.07, 0.42, 8, 16]} />
          <meshStandardMaterial color={accent} roughness={0.25} metalness={0.3} />
        </mesh>
        <mesh position={[0.62, -0.18, 0]} rotation={[0, 0, -0.78]}>
          <capsuleGeometry args={[0.07, 0.42, 8, 16]} />
          <meshStandardMaterial color={accent} roughness={0.25} metalness={0.3} />
        </mesh>
      </group>
    </Float>
  );
};

interface FloatingClusterProps {
  accent: string;
  glow2: string;
  isDark: boolean;
  strength: EffectStrength;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}

const FloatingCluster: React.FC<FloatingClusterProps> = ({
  accent,
  glow2,
  isDark,
  strength,
  mouseRef,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const icosaRef = useRef<THREE.Mesh>(null);
  const orbitRingRef = useRef<THREE.Mesh>(null);
  const cubeRef = useRef<THREE.Mesh>(null);
  const graphRef = useRef<THREE.Group>(null);

  const floatMult = strength === 'high' ? 1.35 : strength === 'low' ? 0.55 : 0.95;
  const followRange = strength === 'high' ? 0.38 : strength === 'low' ? 0.12 : 0.24;

  // Data-structure graph node edge line geometry
  const graphLineGeo = useMemo(() => {
    const pts = [
      new THREE.Vector3(-0.38, 0.28, 0),
      new THREE.Vector3(0.32, 0.12, 0.22),
      new THREE.Vector3(0.32, 0.12, 0.22),
      new THREE.Vector3(-0.08, -0.36, -0.12),
      new THREE.Vector3(-0.08, -0.36, -0.12),
      new THREE.Vector3(-0.38, 0.28, 0),
    ];
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  useEffect(() => {
    return () => {
      graphLineGeo.dispose();
    };
  }, [graphLineGeo]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (groupRef.current) {
      const targetRotY = mouseRef.current.x * followRange;
      const targetRotX = -mouseRef.current.y * (followRange * 0.75);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        dt * 3.0
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        dt * 3.0
      );
    }

    if (icosaRef.current) {
      icosaRef.current.rotation.y += dt * 0.32 * floatMult;
      icosaRef.current.rotation.x += dt * 0.18 * floatMult;
    }
    if (orbitRingRef.current) {
      orbitRingRef.current.rotation.z += dt * 0.22 * floatMult;
    }
    if (cubeRef.current) {
      cubeRef.current.rotation.x += dt * 0.24 * floatMult;
      cubeRef.current.rotation.y -= dt * 0.28 * floatMult;
    }
    if (graphRef.current) {
      graphRef.current.rotation.y -= dt * 0.3 * floatMult;
      graphRef.current.rotation.z += dt * 0.12 * floatMult;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* 1. Large subtle tilted orbital ring framing the photo */}
      <mesh ref={orbitRingRef} position={[0, 0, -0.8]} rotation={[1.18, -0.36, 0.2]}>
        <torusGeometry args={[2.15, 0.032, 16, 84]} />
        <meshStandardMaterial
          color={accent}
          roughness={0.3}
          metalness={0.35}
          transparent
          opacity={isDark ? 0.55 : 0.42}
        />
      </mesh>

      {/* 2. Top-left: 3D Coding Brackets < /> */}
      <CodeBrackets3D
        accent={accent}
        glow2={glow2}
        position={[-1.92, 1.55, 0.25]}
        floatMult={floatMult}
      />

      {/* 3. Top-right: Wireframe Algorithm Polyhedron */}
      <Float speed={1.5 * floatMult} rotationIntensity={0.4} floatIntensity={0.45 * floatMult}>
        <mesh ref={icosaRef} position={[1.95, 1.48, -0.15]}>
          <icosahedronGeometry args={[0.62, 0]} />
          <meshStandardMaterial
            color={accent}
            wireframe
            transparent
            opacity={isDark ? 0.72 : 0.62}
            roughness={0.28}
            metalness={0.22}
          />
        </mesh>
      </Float>

      {/* 4. Bottom-right: Frosted 3D Rounded Code Block Cube */}
      <Float speed={1.6 * floatMult} rotationIntensity={0.45} floatIntensity={0.48 * floatMult}>
        <RoundedBox
          ref={cubeRef}
          args={[0.72, 0.72, 0.72]}
          radius={0.16}
          smoothness={3}
          position={[1.98, -1.38, 0.15]}
        >
          <meshPhysicalMaterial
            color={glow2}
            roughness={0.2}
            metalness={0.1}
            clearcoat={0.75}
            clearcoatRoughness={0.18}
            transparent
            opacity={isDark ? 0.8 : 0.75}
          />
        </RoundedBox>
      </Float>

      {/* 5. Bottom-left: Floating DSA Graph Triad (nodes + edges) */}
      <Float speed={1.85 * floatMult} rotationIntensity={0.35} floatIntensity={0.5 * floatMult}>
        <group ref={graphRef} position={[-1.92, -1.32, 0.25]}>
          <lineSegments geometry={graphLineGeo}>
            <lineBasicMaterial color={accent} transparent opacity={0.65} />
          </lineSegments>
          <mesh position={[-0.38, 0.28, 0]}>
            <sphereGeometry args={[0.16, 20, 20]} />
            <meshStandardMaterial color={accent} roughness={0.25} metalness={0.2} />
          </mesh>
          <mesh position={[0.32, 0.12, 0.22]}>
            <sphereGeometry args={[0.13, 18, 18]} />
            <meshStandardMaterial color={glow2} roughness={0.25} metalness={0.2} />
          </mesh>
          <mesh position={[-0.08, -0.36, -0.12]}>
            <sphereGeometry args={[0.14, 18, 18]} />
            <meshStandardMaterial color={accent} roughness={0.25} metalness={0.2} />
          </mesh>
        </group>
      </Float>
    </group>
  );
};

const Hero3DScene: React.FC<Hero3DSceneProps> = ({ strength = 'medium' }) => {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document !== 'undefined' ? !document.hidden : true
  );
  const [contextLost, setContextLost] = useState(false);
  const [colors, setColors] = useState(() => readThemeSceneColors());

  useEffect(() => {
    const sync = () => setColors(readThemeSceneColors());
    const raf = requestAnimationFrame(sync);

    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'class'],
    });

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [theme]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisChange = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      mouseRef.current.x = Math.max(-1, Math.min(1, nx));
      mouseRef.current.y = Math.max(-1, Math.min(1, ny));
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  if (contextLost) return null;

  const isLoopActive = inView && tabVisible;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-testid="hero-3d-scene"
      className="pointer-events-none absolute -inset-24 z-0 select-none"
    >
      <Canvas
        dpr={[1, 1.5]}
        frameloop={isLoopActive ? 'always' : 'never'}
        camera={{ position: [0, 0, 7.2], fov: 42 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none', background: 'transparent' }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          const handleLost = (e: Event) => {
            e.preventDefault();
            setContextLost(true);
          };
          dom.addEventListener('webglcontextlost', handleLost, false);
        }}
      >
        <ambientLight intensity={colors.isDark ? 0.65 : 0.85} />
        <directionalLight position={[4, 5, 6]} intensity={1.2} color="#ffffff" />
        <directionalLight position={[-4, -3, 3]} intensity={0.75} color={colors.glow2} />

        <Environment resolution={64}>
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#ffffff"
            position={[3, 4, 4]}
            scale={[5, 5, 1]}
          />
          <Lightformer
            form="circle"
            intensity={1.5}
            color={colors.glow2}
            position={[-4, -2, 3]}
            scale={[4, 4, 1]}
          />
        </Environment>

        <FloatingCluster
          accent={colors.accent}
          glow2={colors.glow2}
          isDark={colors.isDark}
          strength={strength}
          mouseRef={mouseRef}
        />
      </Canvas>
    </div>
  );
};

export default Hero3DScene;
