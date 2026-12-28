import * as THREE from "three";
import { finishes, lathe, useParts } from "@/components/kit/codeModel";

type VinylDiscModelProps = {
  accent?: string;
};

const DISC_R = 1.65;
const LABEL_R = 0.56;
const SPINDLE_R = 0.08;
const GROOVE_COUNT = 10;

const discProfile = (): [number, number][] => {
  const pts: [number, number][] = [
    [SPINDLE_R, -0.055],
    [DISC_R - 0.03, -0.055],
    [DISC_R, -0.035],
    [DISC_R, 0.035],
    [DISC_R - 0.03, 0.055],
  ];
  const inner = LABEL_R + 0.08;
  const outer = DISC_R - 0.09;
  for (let i = GROOVE_COUNT; i >= 0; i--) {
    const t = i / GROOVE_COUNT;
    const r = inner + (outer - inner) * t;
    const y = i % 2 === 0 ? 0.055 : 0.038;
    pts.push([r, y]);
  }
  pts.push([LABEL_R + 0.02, 0.056]);
  pts.push([SPINDLE_R, 0.056]);
  pts.push([SPINDLE_R, -0.055]);
  return pts;
};

const labelProfile = (): [number, number][] => [
  [SPINDLE_R, -0.062],
  [LABEL_R, -0.062],
  [LABEL_R, 0.062],
  [SPINDLE_R, 0.062],
  [SPINDLE_R, -0.062],
];

const spindleProfile = (): [number, number][] => [
  [0, -0.14],
  [0.06, -0.14],
  [0.075, -0.07],
  [0.075, 0.07],
  [0.06, 0.14],
  [0.02, 0.19],
  [0, 0.2],
];

const tonearmCurve = () =>
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.55, 1.05, 0.22),
    new THREE.Vector3(1.42, 0.65, 0.24),
    new THREE.Vector3(1.18, 0.18, 0.22),
    new THREE.Vector3(0.84, -0.16, 0.18),
  ]);

export default function VinylDiscModel({
  accent = "rgb(225, 45, 69)",
}: VinylDiscModelProps) {
  const f = useParts(() => finishes(accent), [accent]);
  const g = useParts(
    () => ({
      disc: lathe(discProfile(), 96),
      label: lathe(labelProfile(), 72),
      spindle: lathe(spindleProfile(), 40),
      outerRim: new THREE.TorusGeometry(DISC_R + 0.03, 0.028, 24, 96),
      orbitHalo: new THREE.TorusGeometry(DISC_R + 0.24, 0.012, 16, 128),
      innerRing: new THREE.TorusGeometry(LABEL_R + 0.01, 0.014, 16, 72),
      labelGroove: new THREE.TorusGeometry(LABEL_R * 0.62, 0.008, 12, 64),
      tonearm: new THREE.TubeGeometry(tonearmCurve(), 48, 0.032, 16, false),
      pivot: new THREE.CylinderGeometry(0.16, 0.18, 0.18, 36),
      pivotCap: new THREE.CylinderGeometry(0.08, 0.08, 0.22, 28),
      headshell: new THREE.BoxGeometry(0.14, 0.26, 0.1),
      stylus: new THREE.SphereGeometry(0.038, 16, 16),
      accentTick: new THREE.BoxGeometry(0.03, 0.22, 0.03),
    }),
    [],
  );

  return (
    <group name="vinyl-disc-model" rotation={[0.18, -0.25, 0.08]}>
      <group name="part-vinyl" rotation={[Math.PI / 2, 0, 0]}>
        <mesh name="vinyl-record" geometry={g.disc} material={f.glass} />
        <mesh name="center-label" geometry={g.label} material={f.paint} />
        <mesh name="spindle" geometry={g.spindle} material={f.chrome} />
        <mesh
          name="outer-rim"
          geometry={g.outerRim}
          material={f.chrome}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <mesh
          name="label-ring-front"
          geometry={g.innerRing}
          material={f.chrome}
          position={[0, 0.062, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <mesh
          name="label-ring-back"
          geometry={g.innerRing}
          material={f.chrome}
          position={[0, -0.062, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <mesh
          name="label-groove-front"
          geometry={g.labelGroove}
          material={f.signal}
          position={[0, 0.065, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <mesh
          name="label-groove-back"
          geometry={g.labelGroove}
          material={f.signal}
          position={[0, -0.065, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      </group>

      <group name="part-halo" rotation={[0.32, 0.22, -0.18]}>
        <mesh name="acoustic-halo" geometry={g.orbitHalo} material={f.paint} />
        {[0, 1, 2, 3].map((idx) => {
          const angle = (idx * Math.PI) / 2;
          const r = DISC_R + 0.24;
          return (
            <mesh
              key={idx}
              name={`halo-tick-${idx}`}
              geometry={g.accentTick}
              material={f.chrome}
              position={[Math.cos(angle) * r, Math.sin(angle) * r, 0]}
              rotation={[0, 0, angle + Math.PI / 2]}
            />
          );
        })}
      </group>

      <group name="part-tonearm">
        <mesh name="tonearm-shaft" geometry={g.tonearm} material={f.chrome} />
        <mesh
          name="tonearm-pivot"
          geometry={g.pivot}
          material={f.trim}
          position={[1.55, 1.05, 0.2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <mesh
          name="tonearm-cap"
          geometry={g.pivotCap}
          material={f.paint}
          position={[1.55, 1.05, 0.2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <mesh
          name="headshell"
          geometry={g.headshell}
          material={f.trim}
          position={[0.78, -0.22, 0.16]}
          rotation={[0, 0, -0.68]}
        />
        <mesh
          name="stylus-glow"
          geometry={g.stylus}
          material={f.signal}
          position={[0.72, -0.28, 0.11]}
        />
      </group>
    </group>
  );
}
