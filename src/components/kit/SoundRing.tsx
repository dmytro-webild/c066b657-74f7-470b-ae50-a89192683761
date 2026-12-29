"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { mountShaderStage } from "./shaderStage";

const VERTEX = `
varying vec2 vAt;
void main() {
  vAt = position.xy * 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const FRAGMENT = `
uniform float uTime, uCalm, uPlaying;
uniform vec3 uPointer;
varying vec2 vAt;
vec3 grad(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
  return fract(sin(p) * 43758.5453) * 2.0 - 1.0;
}
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec2 k = vec2(0.0, 1.0);
  return mix(
    mix(mix(dot(grad(i), f), dot(grad(i + k.yxx), f - k.yxx), u.x), mix(dot(grad(i + k.xyx), f - k.xyx), dot(grad(i + k.yyx), f - k.yyx), u.x), u.y),
    mix(mix(dot(grad(i + k.xxy), f - k.xxy), dot(grad(i + k.yxy), f - k.yxy), u.x), mix(dot(grad(i + k.xyy), f - k.xyy), dot(grad(i + k.yyy), f - k.yyy), u.x), u.y), u.z);
}
float line(float d, float wide) { d /= wide; return exp(-d * d); }
float strand(vec3 p, float sharp) { return pow(max(0.0, 1.0 - abs(noise(p)) * 2.4), sharp); }
vec3 spectrum(float w) {
  vec3 blush = vec3(1.0, 0.39, 0.51);
  vec3 applePink = vec3(1.0, 0.22, 0.37);
  vec3 appleRed = vec3(0.98, 0.14, 0.24);
  vec3 berry = vec3(0.72, 0.14, 0.35);
  if (w < 0.33) return mix(blush, applePink, w / 0.33);
  if (w < 0.68) return mix(applePink, appleRed, (w - 0.33) / 0.35);
  return mix(appleRed, berry, (w - 0.68) / 0.32);
}
void main() {
  float r = length(vAt);
  if (r < 0.28 || r > 0.5) discard;
  vec2 dir = vAt / r;
  float turn = atan(dir.y, dir.x);
  float near = exp(-dot(vAt - uPointer.xy, vAt - uPointer.xy) * 32.0) * uPointer.z;
  float lobe = smoothstep(-0.15, 0.5, noise(vec3(dir * 1.5, uTime * 0.24)));
  float burst = smoothstep(0.0, 0.55, noise(vec3(dir * 4.2 + 9.0, uTime * 0.55)));
  float power = mix(1.32, 0.92, uCalm) * (1.0 + uPlaying * 0.38);
  float reach = 0.01 + (0.024 * lobe + 0.068 * burst * (0.3 + lobe)) * power + near * 0.085;
  float bend = (noise(vec3(dir * 3.0, uTime * 0.42)) * 0.004 + noise(vec3(dir * 13.0, uTime * 0.95)) * 0.0024 * burst) * power;
  float d = r - 0.342 - bend;
  float out_ = max(d, 0.0);

  vec2 lean = dir + vec2(-dir.y, dir.x) * out_ * 0.5 * noise(vec3(dir * 2.0, 4.0 + uTime * 0.15));
  float fine = strand(vec3(lean * 30.0, out_ * 10.0 + uTime * 0.72), 2.5);
  float hair = strand(vec3(lean * 84.0, out_ * 18.0 + uTime * 1.15), 3.5);
  float silk = mix(0.75, 0.12 + 1.15 * fine + 0.85 * hair * (0.4 + fine), smoothstep(0.0, 0.022, out_));

  vec3 color = vec3(0.0);
  vec3 whole = vec3(0.0);
  for (int i = 0; i < 12; i++) {
    float w = (float(i) + 0.5) / 12.0;
    vec3 tone = spectrum(w);
    float shift = w - 0.5;
    float plume = exp(-out_ / (reach * (0.55 + 0.95 * w)) * 1.75) * smoothstep(-0.006, 0.003, d - shift * 0.005) * silk * 0.75;
    float rim = line(d - shift * 0.0085, 0.0024) * (1.85 + uPlaying * 0.45) + line(d - shift * 0.02, 0.013) * 0.2;
    float inner = line(r - 0.326 - shift * 0.0014, 0.0009) * (0.12 + 0.9 * pow(0.5 + 0.5 * cos(turn - uTime * 0.35), 3.0));
    inner += line(r - 0.31 - shift * 0.0012, 0.0008) * (0.08 + 0.65 * pow(0.5 + 0.5 * cos(turn + uTime * 0.27 + 2.0), 4.0));
    inner += line(r - 0.294 - shift * 0.001, 0.0007) * (0.05 + 0.48 * pow(0.5 + 0.5 * cos(turn - uTime * 0.2 + 4.0), 5.0));
    color += tone * (plume + rim + inner);
    whole += tone;
  }
  color /= whole;
  color *= 0.78 + 0.35 * noise(vec3(dir * 1.2, uTime * 0.3 + 5.0));
  color = 1.0 - exp(-color * 1.65);
  color *= 1.0 - smoothstep(0.435, 0.495, r);
  color = max(vec3(0.0), color + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 180.0 * step(0.002, color.b));
  gl_FragColor = vec4(color, max(color.r, max(color.g, color.b)));
}`;

type SoundRingProps = {
  isPlaying?: boolean;
};

const SoundRing = ({ isPlaying = false }: SoundRingProps) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const playingRef = useRef(isPlaying);

  useEffect(() => {
    playingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const uniforms = {
      uTime: { value: 4 },
      uCalm: { value: 0 },
      uPlaying: { value: 0 },
      uPointer: { value: new THREE.Vector3() },
    };
    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms, blending: THREE.NoBlending, depthTest: false, depthWrite: false });
    let smoothPlay = 0;
    let accumulated = 0;
    const stop = mountShaderStage(host, new THREE.Mesh(geometry, material), 2, ({ delta, width, height, pointer }) => {
      if (calm) return;
      const rect = host.getBoundingClientRect();
      smoothPlay += ((playingRef.current ? 1 : 0) - smoothPlay) * Math.min(1, delta * 4);
      accumulated += delta * (1 + smoothPlay * 0.25);
      uniforms.uTime.value = 4 + accumulated;
      uniforms.uPlaying.value = smoothPlay;
      uniforms.uCalm.value = Math.min(1, Math.max(0, 1 - (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight));
      uniforms.uPointer.value.set(pointer.x / width - 0.5, 0.5 - pointer.y / height, pointer.on);
    });
    return () => {
      stop?.();
      geometry.dispose();
      material.dispose();
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" className="pointer-events-none absolute inset-0" />;
};

export default SoundRing;
