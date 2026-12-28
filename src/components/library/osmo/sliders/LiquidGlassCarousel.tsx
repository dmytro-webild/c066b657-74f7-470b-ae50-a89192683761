"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import * as THREE from "three";
import { ExternalLink, Pause, Play } from "lucide-react";
import { createRenderer, releaseRenderer } from "@/components/kit/webgl";
import LaunchfolioTwoTone from "@/components/kit/LaunchfolioTwoTone";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export interface LiquidGlassItem {
  image: string;
  title: string;
  subtitle?: string;
  mood?: string;
  accent?: string;
  alt?: string;
  href?: string;
  hrefLabel?: string;
  source?: "youtube" | "spotify";
  playLabel?: string;
}

interface LiquidGlassCarouselProps {
  titleQuiet?: string;
  title?: string;
  description?: string;
  items: LiquidGlassItem[];
  wheel?: "horizontal" | "all" | "off";
  lensColor?: string;
  activeTrackIndex?: number;
  isPlaying?: boolean;
  onPlayItem?: (index: number) => void;
  filterSlot?: ReactNode;
  footerSlot?: ReactNode;
  className?: string;
}

const vertexShader = `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const fragmentShader = `
  #define PI 3.14159265
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTex;
  uniform vec2  uCenter;
  uniform float uSizeX;
  uniform float uSizeY;
  uniform float uAspect;
  uniform float uZoom;
  uniform float uDispersion;
  uniform float uGlow;
  uniform float uWhiteGlow;
  uniform float uNovaSize;
  uniform float uBlueRing;
  uniform float uRingRadius;
  uniform float uRingWidth;
  uniform float uShimmer;
  uniform float uShimmerFreq;
  uniform float uShimmerSpeed;
  uniform float uShimmerDepth;
  uniform float uTime;
  uniform float uRimStart;
  uniform float uRimTangential;
  uniform float uRimFreq1;
  uniform float uRimFreq2;
  uniform vec3  uBlueColor;
  uniform float uRimLine;
  uniform float uRimLinePos;
  uniform float uRimLineWidth;
  uniform float uVignette;
  uniform float uVignetteSize;
  uniform float uRotation;
  uniform int   uSamples;
  uniform float uInner;
  const int MAX_SAMPLES = 16;
  vec3 scene(vec2 at) { return texture2D(uTex, vec2((at.x - 0.5) * uInner + 0.5, at.y)).rgb; }
  vec3 discLens(vec2 center, float aspectCorrect, out float outA) {
    vec2 p = (vUv - center);
    p.x *= aspectCorrect;
    float ca = cos(uRotation), sa = sin(uRotation);
    p = mat2(ca, -sa, sa, ca) * p;
    vec2 halfSize = vec2(uSizeX, uSizeY);
    float dist = length(p / halfSize);
    outA = 0.0;
    float maskND = dist;
    if (maskND > 1.0) return vec3(0.0);
    float shapeND = clamp(maskND, 0.0, 1.0);
    float nd = clamp(dist, 0.0, 1.0);
    vec2  offset = vUv - center;
    vec2  radialDir = normalize(offset + 1e-6);
    vec2  tangentDir = vec2(-radialDir.y, radialDir.x);
    float angle = atan(p.y, p.x);
    float pull = uZoom * 0.30 * (nd * nd);
    float rimStrength = smoothstep(uRimStart, 1.0, nd);
    float fluidWave = sin(angle * uRimFreq1) * 0.55 + sin(angle * uRimFreq2) * 0.25;
    float rScreen = (uSizeX + uSizeY) * 0.5;
    vec2  rimOff = tangentDir * fluidWave * rimStrength * rScreen * uRimTangential;
    vec2 baseUV = center + offset * (1.0 - pull) + rimOff;
    float rimMask = smoothstep(0.55, 1.0, nd);
    vec2  dispDir = offset * uDispersion * 0.004 * rimMask;
    int N = uSamples;
    if (N < 2) N = 2;
    if (N > MAX_SAMPLES) N = MAX_SAMPLES;
    vec3 col = vec3(0.0);
    vec3 caW = vec3(0.0);
    for (int i = 0; i < MAX_SAMPLES; i++) {
      if (i >= N) break;
      float t = float(i) / float(N - 1);
      vec2 sUV = baseUV + dispDir * (t - 0.5);
      vec3 s = scene(sUV);
      vec3 w = vec3(
        exp(-pow((t - 0.00) / 0.38, 2.0)),
        exp(-pow((t - 0.50) / 0.38, 2.0)),
        exp(-pow((t - 1.00) / 0.38, 2.0))
      );
      col += s * w;
      caW += w;
    }
    col /= max(caW, vec3(0.001));
    col *= mix(0.91, 1.0, smoothstep(0.0, 0.38, shapeND));
    float r2 = shapeND * shapeND * 0.25;
    float gs = max(uNovaSize * uGlow * 0.003, 0.004);
    float nova = exp(-r2 / gs) + exp(-r2 / (gs * 7.0)) * 0.18;
    nova *= uWhiteGlow * (uGlow / 17.0) * 1.15;
    col += vec3(nova);
    float dC = shapeND * 0.5;
    float tR = clamp(uRingRadius, 0.1, 0.49);
    float rW = max(uRingWidth, 0.003);
    float ring = exp(-pow((dC - tR) / rW, 2.0));
    ring *= uBlueRing * (uGlow / 17.0) * 1.8;
    if (uShimmer > 0.5) ring *= sin(angle * uShimmerFreq + uTime * uShimmerSpeed) * uShimmerDepth + (1.0 - uShimmerDepth);
    float ringAura = exp(-pow((dC - tR) / (rW * 6.0), 2.0)) * 0.28 * uBlueRing * (uGlow / 17.0);
    col += uBlueColor * (ring + ringAura);
    col += vec3(exp(-pow((dC - uRimLinePos) / max(uRimLineWidth, 0.0001), 2.0)) * uRimLine);
    outA = smoothstep(1.0, 0.93, maskND);
    return col;
  }
  void main(){
    vec3 base = scene(vUv);
    vec3 outc = base;
    float a = 0.0;
    vec3 c = discLens(uCenter, uAspect, a);
    outc = mix(outc, c, a);
    if (uVignette > 0.001) {
      vec2 vc = vUv - 0.5;
      vc.x *= uAspect;
      float d = length(vc) / max(uVignetteSize, 0.0001);
      float vig = 1.0 - uVignette * smoothstep(0.5, 1.0, d);
      outc *= clamp(vig, 0.0, 1.0);
    }
    gl_FragColor = vec4(outc, 1.0);
    #include <colorspace_fragment>
  }
`;

const toColor = (css: string, fallback: string) => {
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = 1;
  const ctx = c.getContext("2d");
  if (!ctx) return new THREE.Color(fallback);
  ctx.fillStyle = fallback;
  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
};

const backgroundOf = (element: HTMLElement) => {
  let node: HTMLElement | null = element;
  while (node && node !== document.documentElement) {
    const color = getComputedStyle(node).backgroundColor;
    if (color && color !== "transparent" && color !== "rgba(0, 0, 0, 0)") return color;
    node = node.parentElement;
  }
  return "#0a0507";
};

const createFallbackSleeveTexture = (item: LiquidGlassItem) => {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(200, 180, 40, 320, 320, 520);
    grad.addColorStop(0, item.accent ?? "#e12d45");
    grad.addColorStop(0.55, "#1a0a10");
    grad.addColorStop(1, "#070305");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 640);

    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1.5;
    for (let r = 84; r <= 270; r += 26) {
      ctx.beginPath();
      ctx.arc(320, 320, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.beginPath();
    ctx.arc(320, 320, 52, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.font = "600 18px sans-serif";
    ctx.textAlign = "center";
    const sourceText = item.source === "spotify" ? "SPOTIFY AUDIO" : "OFFICIAL RELEASE";
    ctx.fillText(sourceText, 320, 224);

    ctx.fillStyle = "rgba(255,255,255,0.96)";
    ctx.font = "700 42px sans-serif";
    const words = item.title.split(" ");
    const lines: string[] = [];
    let current = "";
    for (const w of words) {
      const next = current ? `${current} ${w}` : w;
      if (next.length > 16 && current) {
        lines.push(current);
        current = w;
      } else {
        current = next;
      }
    }
    if (current) lines.push(current);
    const startY = 318 - (lines.length - 1) * 26;
    lines.slice(0, 3).forEach((line, idx) => {
      ctx.fillText(line, 320, startY + idx * 52);
    });

    if (item.mood) {
      ctx.fillStyle = "rgba(255,255,255,0.68)";
      ctx.font = "500 20px sans-serif";
      ctx.fillText(item.mood.toUpperCase(), 320, 446);
    }

    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 592, 592);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
};

const LiquidGlassCarousel = ({
  titleQuiet = "01 / Official Releases",
  title = "Spin the Catalogue",
  description = "Drag, scroll, or step through the glass lens. Click the center sleeve to play the official track right here.",
  items,
  wheel = "horizontal",
  lensColor,
  activeTrackIndex,
  isPlaying = false,
  onPlayItem,
  filterSlot,
  footerSlot,
  className,
}: LiquidGlassCarouselProps) => {
  const wrapperRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const goRef = useRef<(step: number) => void>(() => {});
  const onPlayRef = useRef(onPlayItem);
  const itemsRef = useRef<LiquidGlassItem[]>(items);
  const swapItemsRef = useRef<(nextItems: LiquidGlassItem[]) => void>(() => {});
  const activeRef = useRef(0);
  const [canvasOn, setCanvasOn] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    onPlayRef.current = onPlayItem;
  }, [onPlayItem]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const mount = canvasRef.current;
    if (!wrapper || !mount) return;

    const sideRoom = 0.25;
    const panelHeight = 0.56;
    const panelGap = 40;
    const lensWidth = 0.92;
    const lensHeight = 0.58;
    const lensRotation = 90;
    const lensWidthNarrow = 0.92;
    const lensHeightNarrow = 0.72;
    const lensRotationNarrow = 90;
    const textureDetail = 1.5;
    const panelWidthMax = 0.76;
    const narrowBreakpoint = 768;
    const repeats = 4;
    const ease = 0.09;
    const wheelSpeed = 1.4;
    const dragSpeed = 1.6;
    const touchSpeed = 1;
    const touchEase = 0.22;
    const friction = 0.865;
    const snapIdle = 120;
    const snapEase = 0.05;
    const shrinkMax = 60;
    const shrinkAttack = 0.25;
    const shrinkDecay = 0.06;
    const clickSlop = 6;
    const touchClickSlop = 12;
    const flickIdle = 90;

    const setup = () => {
      let currentItems: LiquidGlassItem[] = itemsRef.current;
      let total = currentItems.length;
      let lastAppliedItems: LiquidGlassItem[] | null = null;
      let W = Math.max(1, mount.clientWidth);
      let H = Math.max(1, mount.clientHeight);
      let narrow = W < narrowBreakpoint;
      let panelH = 0;
      const renderer = createRenderer({ antialias: true, alpha: false, canvas: mount });
      if (!renderer) return undefined;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(W, H, false);
      renderer.setClearColor(toColor(backgroundOf(wrapper), "#0a0507"), 1);
      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, -100, 100);
      camera.position.z = 10;
      const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
      const textureCache = new Map<string, { tex: THREE.Texture; aspect: number }>();
      let sources: { tex: THREE.Texture | null; aspect: number }[] = [];
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin("anonymous");
      let disposed = false;
      let swapGen = 0;

      const cacheKeyFor = (item: LiquidGlassItem) =>
        item.image ? `img:${item.image}` : `fallback:${item.source ?? ""}:${item.title}:${item.accent ?? ""}:${item.mood ?? ""}`;

      const measurePanel = () => {
        let widest = 1;
        for (let i = 0; i < sources.length; i++) widest = Math.max(widest, sources[i].aspect);
        panelH = Math.min(H * panelHeight, (W * panelWidthMax) / widest);
      };

      const fitToPanel = (image: HTMLImageElement) => {
        const cap = Math.round(panelH * Math.min(window.devicePixelRatio || 1, 2) * textureDetail);
        const height = image.naturalHeight || image.height;
        const width = image.naturalWidth || image.width;
        if (!height || height <= cap) return image;
        const scaled = document.createElement("canvas");
        scaled.width = Math.max(1, Math.round(width * (cap / height)));
        scaled.height = cap;
        scaled.getContext("2d")?.drawImage(image, 0, 0, scaled.width, scaled.height);
        return scaled;
      };

      const slotWidth = (index: number) => (sources[index]?.aspect ?? 4 / 3) * panelH + panelGap;
      let offsets: number[] = [];
      let totalWidth = 0;
      const recomputeTotal = () => {
        offsets = [];
        let acc = 0;
        for (let i = 0; i < sources.length; i++) {
          offsets.push(acc);
          acc += slotWidth(i);
        }
        totalWidth = acc;
      };
      const slotCenter = (index: number) => (offsets[index] ?? 0) + slotWidth(index) / 2 - panelGap / 2;
      const centerForIndex = (index: number) => {
        if (!total) return 0;
        const loop = Math.floor(index / total);
        const s = ((index % total) + total) % total;
        return slotCenter(s) + loop * totalWidth;
      };
      const nearestIndex = (value: number) => {
        if (!totalWidth || !total) return 0;
        let best = 0;
        let bestDist = Infinity;
        for (let i = 0; i < total; i++) {
          const center = slotCenter(i);
          const k = Math.round((value - center) / totalWidth);
          const dist = Math.abs(center + k * totalWidth - value);
          if (dist < bestDist) {
            bestDist = dist;
            best = i + k * total;
          }
        }
        return best;
      };
      const sourceIndex = (value: number) => (total ? ((nearestIndex(value) % total) + total) % total : 0);

      let scroll = 0;
      let target = 0;
      let userInteracted = false;
      let velocity = 0;
      let prevScroll = 0;
      let scrollEnergy = 0;
      let lastInput = performance.now();
      let snapped = false;
      let lastCenter = -1;

      const panelGeometry = new THREE.PlaneGeometry(1, 1);
      const pool: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; boundTex: THREE.Texture | null }[] = [];
      const ensurePoolSize = (needed: number) => {
        while (pool.length < needed) {
          const mat = new THREE.MeshBasicMaterial({ color: 0x241219, transparent: true });
          const mesh = new THREE.Mesh(panelGeometry, mat);
          mesh.visible = false;
          scene.add(mesh);
          pool.push({ mesh, mat, boundTex: null });
        }
      };

      const applyItems = (nextItems: LiquidGlassItem[]) => {
        if (nextItems === lastAppliedItems) return;
        lastAppliedItems = nextItems;
        const gen = ++swapGen;
        currentItems = nextItems;
        total = nextItems.length;
        sources = nextItems.map((item) => {
          const cached = textureCache.get(cacheKeyFor(item));
          return cached ? { tex: cached.tex, aspect: cached.aspect } : { tex: null, aspect: 4 / 3 };
        });
        ensurePoolSize(repeats * total);
        for (let pIdx = 0; pIdx < pool.length; pIdx++) {
          pool[pIdx].mesh.visible = false;
        }
        measurePanel();
        recomputeTotal();
        userInteracted = false;
        velocity = 0;
        scrollEnergy = 0;
        scroll = centerForIndex(0);
        target = scroll;
        prevScroll = scroll;
        lastCenter = -1;
        snapped = true;
        activeRef.current = 0;
        setActive(0);

        nextItems.forEach((item, i) => {
          const key = cacheKeyFor(item);
          if (textureCache.has(key)) return;
          if (!item.image) {
            const fallback = createFallbackSleeveTexture(item);
            textureCache.set(key, { tex: fallback, aspect: 1 });
            if (gen === swapGen && sources[i]) {
              sources[i].aspect = 1;
              sources[i].tex = fallback;
              measurePanel();
              recomputeTotal();
              if (!userInteracted) {
                scroll = centerForIndex(0);
                target = scroll;
              }
            }
            return;
          }
          loader.load(
            item.image,
            (tex) => {
              if (disposed) {
                tex.dispose();
                return;
              }
              const img = tex.image as HTMLImageElement;
              if (!img.naturalWidth || !img.naturalHeight) {
                tex.dispose();
                const fallback = createFallbackSleeveTexture(item);
                textureCache.set(key, { tex: fallback, aspect: 1 });
                if (gen === swapGen && sources[i]) {
                  sources[i].aspect = 1;
                  sources[i].tex = fallback;
                  measurePanel();
                  recomputeTotal();
                }
                return;
              }
              const aspect = img.naturalWidth / img.naturalHeight;
              tex.image = fitToPanel(img) as HTMLImageElement;
              tex.minFilter = THREE.LinearMipmapLinearFilter;
              tex.magFilter = THREE.LinearFilter;
              tex.generateMipmaps = true;
              tex.anisotropy = maxAnisotropy;
              tex.colorSpace = THREE.SRGBColorSpace;
              tex.needsUpdate = true;
              textureCache.set(key, { tex, aspect });
              if (gen === swapGen && sources[i]) {
                sources[i].aspect = aspect;
                sources[i].tex = tex;
                measurePanel();
                recomputeTotal();
                if (!userInteracted) {
                  scroll = centerForIndex(0);
                  target = scroll;
                }
              }
            },
            undefined,
            () => {
              if (disposed) return;
              const fallback = createFallbackSleeveTexture(item);
              textureCache.set(key, { tex: fallback, aspect: 1 });
              if (gen === swapGen && sources[i]) {
                sources[i].aspect = 1;
                sources[i].tex = fallback;
                measurePanel();
                recomputeTotal();
              }
            },
          );
        });
      };

      applyItems(currentItems);
      swapItemsRef.current = applyItems;

      const dpr = renderer.getPixelRatio() || 1;
      const bufferW = () => Math.max(1, Math.round(W * dpr));
      const bufferH = () => Math.max(1, Math.round(H * dpr));
      const wideW = () => bufferW() + 2 * Math.ceil(bufferW() * sideRoom);
      const rt = new THREE.WebGLRenderTarget(wideW(), bufferH());
      const widenCamera = () => {
        const reach = (W / 2) * (wideW() / bufferW());
        camera.left = -reach;
        camera.right = reach;
        camera.top = H / 2;
        camera.bottom = -H / 2;
        camera.updateProjectionMatrix();
      };
      widenCamera();
      const lensScene = new THREE.Scene();
      const lensCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const ringColor =
        lensColor ?? getComputedStyle(wrapper).getPropertyValue("--background-accent").trim();
      const lensUniforms = {
        uTex: { value: rt.texture },
        uInner: { value: bufferW() / wideW() },
        uCenter: { value: new THREE.Vector2(0.5, 0.5) },
        uSizeX: { value: (narrow ? lensWidthNarrow : lensWidth) * (W / H) },
        uSizeY: { value: (narrow ? lensHeightNarrow : lensHeight) * (W / H) },
        uRotation: { value: ((narrow ? lensRotationNarrow : lensRotation) * Math.PI) / 180 },
        uAspect: { value: W / H },
        uZoom: { value: 0.42 },
        uDispersion: { value: 14 },
        uGlow: { value: 5.5 },
        uWhiteGlow: { value: 0.14 },
        uNovaSize: { value: 12 },
        uBlueRing: { value: 1.2 },
        uRingRadius: { value: 0.49 },
        uRingWidth: { value: 0.012 },
        uShimmer: { value: 1 },
        uShimmerFreq: { value: 12 },
        uShimmerSpeed: { value: 3.5 },
        uShimmerDepth: { value: 0.15 },
        uTime: { value: 0 },
        uRimStart: { value: 0.578 },
        uRimTangential: { value: 0.3 },
        uRimFreq1: { value: 2 },
        uRimFreq2: { value: 1 },
        uBlueColor: { value: toColor(ringColor || "#f0445a", "#f0445a") },
        uRimLine: { value: 1 },
        uRimLinePos: { value: 0.488 },
        uRimLineWidth: { value: 0.0035 },
        uVignette: { value: 0.18 },
        uVignetteSize: { value: 0.65 },
        uSamples: { value: 16 },
      };
      const lensMat = new THREE.ShaderMaterial({ uniforms: lensUniforms, vertexShader, fragmentShader });
      const lensQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lensMat);
      lensScene.add(lensQuad);

      const applyLook = () => {
        renderer.setClearColor(toColor(backgroundOf(wrapper), "#0a0507"), 1);
        const current = sourceIndex(scroll);
        measurePanel();
        recomputeTotal();
        scroll = centerForIndex(current);
        target = scroll;
        lensUniforms.uAspect.value = W / H;
        lensUniforms.uSizeX.value = (narrow ? lensWidthNarrow : lensWidth) * (W / H);
        lensUniforms.uSizeY.value = (narrow ? lensHeightNarrow : lensHeight) * (W / H);
        lensUniforms.uRotation.value = ((narrow ? lensRotationNarrow : lensRotation) * Math.PI) / 180;
      };

      type PanelRect = {
        left: number;
        right: number;
        top: number;
        bottom: number;
        poolIdx: number;
        srcIndex: number;
        centerX: number;
      };
      let panelRects: PanelRect[] = [];
      let centeredPanel: { srcIndex: number; poolIdx: number } | null = null;
      const layout = () => {
        panelRects = [];
        centeredPanel = null;
        if (!total || !totalWidth) return;
        let centeredDist = Infinity;
        const half = W * (0.5 + sideRoom);
        const activePoolCount = repeats * total;
        for (let poolIdx = 0; poolIdx < pool.length; poolIdx++) {
          const p = pool[poolIdx];
          if (poolIdx >= activePoolCount) {
            p.mesh.visible = false;
            continue;
          }
          const rep = Math.floor(poolIdx / total);
          const i = poolIdx % total;
          const src = sources[i];
          if (!src) {
            p.mesh.visible = false;
            continue;
          }
          let x = slotCenter(i) - scroll;
          x = ((x % totalWidth) + totalWidth) % totalWidth;
          x += (rep - Math.floor(repeats / 2)) * totalWidth;
          if (x > half + totalWidth) x -= totalWidth * repeats;
          const centerX = x;
          if (Math.abs(centerX) > half + slotWidth(i)) {
            p.mesh.visible = false;
            continue;
          }
          const shrink = 1 - 0.25 * scrollEnergy;
          const h = panelH * shrink;
          const w = src.aspect * panelH * shrink;
          if (p.boundTex !== src.tex) {
            p.mat.map = src.tex;
            p.mat.color.set(src.tex ? 0xffffff : 0x241219);
            p.mat.needsUpdate = true;
            p.boundTex = src.tex;
          }
          p.mesh.visible = true;
          p.mesh.position.set(centerX, 0, 0);
          p.mesh.scale.set(w, h, 1);
          const sx = centerX + W / 2;
          const sy = H / 2;
          panelRects.push({
            left: sx - w / 2,
            right: sx + w / 2,
            top: sy - h / 2,
            bottom: sy + h / 2,
            poolIdx,
            srcIndex: i,
            centerX,
          });
          if (Math.abs(centerX) < centeredDist) {
            centeredDist = Math.abs(centerX);
            centeredPanel = { srcIndex: i, poolIdx };
          }
        }
      };

      const el = mount;
      el.style.touchAction = wheel === "all" ? "none" : "pan-y";
      const rectOf = (px: number, py: number) => {
        const bounds = el.getBoundingClientRect();
        const x = px - bounds.left;
        const y = py - bounds.top;
        for (let i = 0; i < panelRects.length; i++) {
          const r = panelRects[i];
          if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return r;
        }
        return null;
      };

      let dragging = false;
      let dragPointerId: number | null = null;
      let dragLastX = 0;
      let dragDist = 0;
      let dragVel = 0;
      let dragMoveT = 0;
      let suppressClick = false;
      let dragPointerType = "mouse";
      let lastPointerX = NaN;
      let lastPointerY = NaN;
      let pointerInside = false;
      let lastPointerType = "mouse";
      const setHover = (on: boolean) => {
        el.style.cursor = dragging ? "grabbing" : on ? "grab" : "";
      };
      const refreshHover = () => {
        if (!pointerInside || lastPointerType !== "mouse") return;
        if (!Number.isFinite(lastPointerX)) return;
        setHover(rectOf(lastPointerX, lastPointerY) !== null);
      };
      const onWheel = (e: WheelEvent) => {
        if (wheel === "off") return;
        const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
        if (wheel === "horizontal" && !sideways) return;
        e.preventDefault();
        userInteracted = true;
        target += (sideways ? e.deltaX : e.deltaY) * wheelSpeed;
        lastInput = performance.now();
        snapped = false;
      };
      const onPointerDown = (e: PointerEvent) => {
        suppressClick = false;
        if (dragging) return;
        if (e.button !== 0 && e.pointerType === "mouse") return;
        dragging = true;
        dragPointerId = e.pointerId;
        dragPointerType = e.pointerType || "mouse";
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          dragPointerId = e.pointerId;
        }
        dragLastX = e.clientX;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        dragDist = 0;
        dragVel = 0;
        dragMoveT = performance.now();
        setHover(false);
        velocity = 0;
        userInteracted = true;
        snapped = false;
        lastInput = dragMoveT;
      };
      const onPointerMove = (e: PointerEvent) => {
        if (dragging && e.pointerId === dragPointerId) {
          const sens = dragPointerType === "mouse" ? dragSpeed : touchSpeed;
          const dx = e.clientX - dragLastX;
          dragLastX = e.clientX;
          dragDist += Math.abs(dx);
          target -= dx * sens;
          dragVel = dragVel * 0.6 + -dx * sens * 0.4;
          dragMoveT = performance.now();
          lastInput = dragMoveT;
          snapped = false;
        }
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        lastPointerType = e.pointerType || "mouse";
        pointerInside = true;
        if (e.pointerType !== "mouse") return;
        setHover(rectOf(e.clientX, e.clientY) !== null);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (!dragging) return;
        if (dragPointerId !== null && e.pointerId !== dragPointerId) return;
        dragging = false;
        if (dragPointerId !== null) {
          if (el.hasPointerCapture(dragPointerId)) el.releasePointerCapture(dragPointerId);
          dragPointerId = null;
        }
        velocity = performance.now() - dragMoveT > flickIdle ? 0 : dragVel;
        dragVel = 0;
        lastInput = performance.now();
        snapped = false;
        suppressClick = dragDist > (dragPointerType === "mouse" ? clickSlop : touchClickSlop);
        if (dragPointerType === "mouse") setHover(rectOf(lastPointerX, lastPointerY) !== null);
        else setHover(false);
      };
      const onEnter = (e: PointerEvent) => {
        pointerInside = true;
        lastPointerType = e.pointerType || "mouse";
      };
      const onLeave = () => {
        pointerInside = false;
        setHover(false);
      };
      const followAction = (srcIndex: number, e: MouseEvent) => {
        if (onPlayRef.current) {
          onPlayRef.current(srcIndex);
          return;
        }
        const node = itemRefs.current[srcIndex];
        if (!(node instanceof HTMLAnchorElement) || !node.href) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || node.target === "_blank") {
          window.open(node.href, node.target || "_blank", "noopener");
          return;
        }
        node.click();
      };
      const onClick = (e: MouseEvent) => {
        if (suppressClick) {
          suppressClick = false;
          return;
        }
        const hit = rectOf(e.clientX, e.clientY);
        if (!hit) return;
        if (centeredPanel && hit.poolIdx === centeredPanel.poolIdx) {
          followAction(hit.srcIndex, e);
          return;
        }
        userInteracted = true;
        velocity = 0;
        target = centerForIndex(nearestIndex(scroll + hit.centerX));
        snapped = true;
        setHover(false);
      };

      goRef.current = (step) => {
        userInteracted = true;
        velocity = 0;
        target = centerForIndex(nearestIndex(target) + step);
        snapped = true;
      };

      el.addEventListener("wheel", onWheel, { passive: false });
      el.addEventListener("pointerdown", onPointerDown);
      el.addEventListener("pointermove", onPointerMove);
      el.addEventListener("pointerup", onPointerUp);
      el.addEventListener("pointercancel", onPointerUp);
      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointerleave", onLeave);
      el.addEventListener("click", onClick);

      let raf = 0;
      let visible = true;
      const tick = () => {
        if (!dragging) {
          target += velocity;
          velocity *= friction;
          if (Math.abs(velocity) < 0.05) velocity = 0;
          if (!snapped && performance.now() - lastInput > snapIdle) {
            target = centerForIndex(nearestIndex(scroll));
            snapped = true;
          }
        }
        const follow = dragging && dragPointerType !== "mouse" ? touchEase : snapped ? snapEase : ease;
        scroll += (target - scroll) * follow;
        const ci = sourceIndex(scroll);
        if (ci !== lastCenter) {
          lastCenter = ci;
          setActive(ci);
        }
        const rawSpeed = scroll - prevScroll;
        prevScroll = scroll;
        const norm = Math.min(1, Math.abs(rawSpeed) / Math.max(1, shrinkMax));
        const k = norm > scrollEnergy ? shrinkAttack : shrinkDecay;
        scrollEnergy += (norm - scrollEnergy) * k;
        layout();
        refreshHover();
        lensUniforms.uTime.value = performance.now() * 0.001;
        renderer.setRenderTarget(rt);
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        renderer.render(lensScene, lensCam);
        raf = visible ? requestAnimationFrame(tick) : 0;
      };

      const viewObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) tick();
      });
      viewObserver.observe(mount);

      const onResize = () => {
        const nextW = mount.clientWidth;
        const nextH = mount.clientHeight;
        if (!nextW || !nextH) return;
        W = nextW;
        H = nextH;
        renderer.setSize(W, H, false);
        widenCamera();
        rt.setSize(wideW(), bufferH());
        lensUniforms.uInner.value = bufferW() / wideW();
        narrow = W < narrowBreakpoint;
        applyLook();
      };
      const resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(mount);
      setCanvasOn(true);
      tick();

      return () => {
        disposed = true;
        swapItemsRef.current = () => {};
        cancelAnimationFrame(raf);
        resizeObserver.disconnect();
        viewObserver.disconnect();
        el.removeEventListener("wheel", onWheel);
        el.removeEventListener("pointerdown", onPointerDown);
        el.removeEventListener("pointermove", onPointerMove);
        el.removeEventListener("pointerup", onPointerUp);
        el.removeEventListener("pointercancel", onPointerUp);
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("pointerleave", onLeave);
        el.removeEventListener("click", onClick);
        el.style.cursor = "";
        releaseRenderer(renderer);
        rt.dispose();
        lensQuad.geometry.dispose();
        lensMat.dispose();
        panelGeometry.dispose();
        pool.forEach((p) => p.mat.dispose());
        textureCache.forEach((entry) => entry.tex.dispose());
        textureCache.clear();
        setCanvasOn(false);
      };
    };

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => setup());
    return () => mm.revert();
  }, [wheel, lensColor]);

  useEffect(() => {
    if (canvasOn) {
      swapItemsRef.current(items);
    } else {
      activeRef.current = 0;
      setActive(0);
      fallbackRef.current?.scrollTo({ left: 0, behavior: "auto" });
    }
  }, [items, canvasOn]);

  useEffect(() => {
    if (canvasOn || !items.length) return;
    goRef.current = (step: number) => {
      const next = (activeRef.current + step + items.length) % items.length;
      const el = fallbackRef.current;
      const targetNode = itemRefs.current[next];
      if (!el || !targetNode) return;
      const elRect = el.getBoundingClientRect();
      const nodeRect = targetNode.getBoundingClientRect();
      const delta = nodeRect.left + nodeRect.width / 2 - (elRect.left + elRect.width / 2);
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollBy({ left: delta, behavior: reduceMotion ? "auto" : "smooth" });
      activeRef.current = next;
      setActive(next);
    };
  }, [canvasOn, items.length]);

  const handleFallbackScroll = () => {
    if (canvasOn) return;
    const el = fallbackRef.current;
    if (!el || !items.length) return;
    let best = 0;
    if (el.scrollLeft <= 2) {
      best = 0;
    } else if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 2) {
      best = items.length - 1;
    } else {
      const elRect = el.getBoundingClientRect();
      const center = elRect.left + elRect.width / 2;
      let bestDist = Infinity;
      for (let i = 0; i < items.length; i++) {
        const node = itemRefs.current[i];
        if (!node) continue;
        const r = node.getBoundingClientRect();
        const dist = Math.abs(r.left + r.width / 2 - center);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      }
    }
    if (best !== activeRef.current) {
      activeRef.current = best;
      setActive(best);
    }
  };

  useEffect(() => {
    const el = captionRef.current;
    if (!el || !canvasOn) return;
    const tween = gsap.fromTo(
      el,
      { yPercent: 20, autoAlpha: 0 },
      { yPercent: 0, autoAlpha: 1, duration: 0.4, ease: "power3.out" },
    );
    return () => {
      tween.kill();
    };
  }, [active, canvasOn]);

  const current = items[active] ?? items[0];
  const isCurrentPlaying =
    isPlaying && activeTrackIndex === active && current?.source !== "spotify";

  return (
    <section
      ref={wrapperRef}
      aria-label={[titleQuiet, title].filter(Boolean).join(" ")}
      className={cn(
        "relative w-full overflow-x-clip border-b border-border bg-transparent py-[var(--section-space)] text-foreground",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 h-[32rem] -translate-y-1/2 bg-[radial-gradient(ellipse_at_50%_50%,color-mix(in_srgb,var(--accent)_18%,transparent),transparent_68%)]"
      />

      <div className="relative mx-auto flex w-[var(--container)] flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <LaunchfolioTwoTone
          quiet={titleQuiet}
          strong={title}
          className="max-w-[14em] text-[length:var(--text-h2)] leading-[1] tracking-[var(--heading-tracking)]"
        />
        {description && (
          <p className="max-w-[26rem] text-[length:var(--text-small)] leading-[1.6] text-muted-foreground">
            {description}
          </p>
        )}
      </div>

      {filterSlot && (
        <div className="relative mx-auto mt-[clamp(1.25rem,2.2vw,1.75rem)] flex w-[var(--container)] flex-wrap items-center gap-2">
          {filterSlot}
        </div>
      )}

      <div
        ref={stageRef}
        className="relative mt-[clamp(1.25rem,2.6vw,2rem)] h-[clamp(22rem,52svh,34rem)] w-full overflow-clip [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_90%,transparent)]"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={cn(
            "block size-full select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]",
            !canvasOn && "invisible",
          )}
        />
        <div
          ref={fallbackRef}
          onScroll={handleFallbackScroll}
          className={cn(
            "absolute inset-0 flex snap-x snap-mandatory items-center justify-start gap-6 overflow-x-auto px-[max(var(--gutter),calc(50%-11rem))]",
            canvasOn && "sr-only",
          )}
        >
          {items.map((item, i) => (
            <button
              key={`${i}-${item.title}`}
              type="button"
              ref={(node) => {
                itemRefs.current[i] = node;
              }}
              onClick={() => {
                activeRef.current = i;
                setActive(i);
                onPlayItem?.(i);
              }}
              className="group flex-none snap-center text-left"
            >
              <div className="overflow-hidden rounded-[var(--radius-image)] border border-border bg-card">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.alt ?? item.title}
                    crossOrigin="anonymous"
                    draggable={false}
                    className="block h-[clamp(14rem,32svh,20rem)] w-auto object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div
                    style={{
                      background: `radial-gradient(circle at 28% 24%, ${item.accent ?? "#e12d45"}, #1a0a10 58%, #070305 100%)`,
                    }}
                    className="flex aspect-square h-[clamp(14rem,32svh,20rem)] w-auto flex-col items-center justify-center p-6 text-center transition-transform duration-500 group-hover:scale-[1.03]"
                  >
                    <span className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-white/70">
                      {item.source === "spotify" ? "Spotify Audio" : "Official Release"}
                    </span>
                    <span className="mt-2 font-[family-name:var(--font-heading)] text-lg font-semibold leading-tight text-white">
                      {item.title}
                    </span>
                    {item.mood && (
                      <span className="mt-2 text-[0.7rem] uppercase tracking-[0.12em] text-white/65">
                        {item.mood}
                      </span>
                    )}
                  </div>
                )}
              </div>
              <div className="mt-3">
                <p className="text-[length:var(--text-body)] font-semibold leading-tight text-foreground">
                  {item.title}
                </p>
                {item.subtitle && (
                  <p className="mt-0.5 text-[length:var(--text-label)] text-muted-foreground">
                    {item.subtitle}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {current && (
        <div className="relative mx-auto mt-[clamp(1.25rem,2.4vw,2rem)] flex w-[var(--container)] flex-col items-center gap-6 text-center">
          <div ref={captionRef} aria-live="polite" className="flex flex-col items-center gap-1.5">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {current.source && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-3 py-1 text-[length:var(--text-label)] font-semibold text-foreground backdrop-blur-md">
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      current.source === "spotify" ? "bg-[#1db954]" : "bg-accent",
                    )}
                    aria-hidden="true"
                  />
                  {current.source === "spotify" ? "Spotify Audio" : "YouTube Video"}
                </span>
              )}
              {current.mood && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/80 px-3 py-1 text-[length:var(--text-label)] font-semibold text-accent backdrop-blur-md">
                  {current.mood}
                </span>
              )}
            </div>
            <h3 className="text-[length:calc(var(--text-h3)*0.9)] leading-[1.15] tracking-[var(--heading-tracking)] text-foreground">
              {current.title}
            </h3>
            {current.subtitle && (
              <p className="text-[length:var(--text-small)] text-muted-foreground">
                {current.subtitle}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              aria-label="Previous release"
              onClick={() => goRef.current(-1)}
              className="btn-secondary size-11 !min-h-0 !rounded-full !p-0"
            >
              <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="size-4 -scale-x-100">
                <path
                  d="M2 9h13M10 4l5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {onPlayItem && (
              <button
                type="button"
                onClick={() => onPlayItem(active)}
                className="btn-primary min-w-[10.5rem]"
              >
                {isCurrentPlaying ? (
                  <>
                    <Pause className="size-4 fill-current" aria-hidden="true" />
                    Playing Now
                  </>
                ) : current.source === "spotify" ? (
                  <>
                    <ExternalLink className="size-4" aria-hidden="true" />
                    {current.playLabel ?? "Open in Spotify"}
                  </>
                ) : (
                  <>
                    <Play className="ml-0.5 size-4 fill-current" aria-hidden="true" />
                    {current.playLabel ?? "Play Video"}
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              aria-label="Next release"
              onClick={() => goRef.current(1)}
              className="btn-secondary size-11 !min-h-0 !rounded-full !p-0"
            >
              <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="size-4">
                <path
                  d="M2 9h13M10 4l5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[length:var(--text-label)] text-muted-foreground">
            <span className="tabular-nums font-semibold text-foreground">
              {String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
            </span>
            {current.href && (
              <a
                href={current.href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-link text-[length:var(--text-label)] underline decoration-border underline-offset-4 hover:decoration-current"
              >
                {current.hrefLabel ?? (current.source === "spotify" ? "Open on Spotify" : "Open on YouTube")}
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      )}

      {footerSlot && (
        <div className="relative mx-auto mt-[clamp(2.5rem,4.5vw,3.5rem)] w-[var(--container)]">
          {footerSlot}
        </div>
      )}
    </section>
  );
};

export default LiquidGlassCarousel;
