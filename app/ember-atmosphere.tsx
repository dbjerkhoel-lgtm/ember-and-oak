"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import "./ember-atmosphere.css";

type EmberParticle = [
  position: number,
  rise: number,
  drift: number,
  period: number,
  offset: number,
];

const emberPlanes: { name: string; particles: EmberParticle[] }[] = [
  {
    name: "far",
    particles: [
      [5, 72, 27, 16, 3],
      [14, 64, -22, 19, 13],
      [23, 87, 29, 24, 21],
      [37, 68, -16, 20, 17],
      [48, 90, 35, 23, 6],
      [57, 69, -28, 20, 19],
      [72, 89, 28, 22, 14],
      [84, 76, -32, 26, 9],
      [95, 70, 11, 19, 12],
    ],
  },
  {
    name: "middle",
    particles: [
      [10, 80, 34, 17, 6],
      [28, 74, -35, 19, 12],
      [39, 83, 57, 15, 13],
      [59, 96, 46, 20, 3],
      [76, 65, -53, 16, 9],
      [87, 85, -32, 19, 17],
    ],
  },
  {
    name: "near",
    particles: [
      [16, 91, 60, 14, 12],
      [31, 65, -75, 17, 5],
      [64, 86, 73, 13, 7],
      [94, 71, -62, 18, 14],
    ],
  },
];

export function EmberAtmosphere({
  className = "",
  density = "full",
}: {
  className?: string;
  density?: "low" | "full";
}) {
  const field = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = field.current;
    if (!element || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      element.toggleAttribute("data-idle", !entry.isIntersecting);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <span
      className={`ember-atmosphere ${className}`}
      data-density={density}
      ref={field}
      aria-hidden="true"
    >
      <span className="ember-atmosphere__glow" />
      {emberPlanes.map(({ name, particles }) => (
        <span className={`ember-plane ember-plane--${name}`} key={name}>
          {particles
            .slice(
              0,
              density === "low"
                ? Math.ceil(particles.length / 2)
                : particles.length,
            )
            .map(([position, rise, drift, period, offset]) => (
              <i
                className="ember-particle"
                key={position}
                style={
                  {
                    "--ember-position": `${position}%`,
                    "--ember-rise": `${rise}cqh`,
                    "--ember-drift": `${drift}px`,
                    "--ember-period": `${period}s`,
                    "--ember-offset": `${-offset}s`,
                  } as CSSProperties
                }
              />
            ))}
        </span>
      ))}
    </span>
  );
}

const vertexSource = `
attribute vec2 point;
varying vec2 position;
void main() {
  gl_Position = vec4(point, 0.0, 1.0);
  position = vec2((point.x + 1.0) * 0.5, (1.0 - point.y) * 0.5);
}`;

const fragmentSource = `
precision mediump float;
uniform sampler2D photo;
uniform vec2 imageScale;
uniform vec2 imageOffset;
uniform vec2 heatOrigin;
uniform vec2 dimensions;
uniform float time;
varying vec2 position;

void main() {
  vec2 delta = position - heatOrigin;
  vec2 plume = delta / vec2(0.30 + clamp(-delta.y * 0.32, 0.0, 0.12), 0.38);
  float heat = 1.0 - smoothstep(0.18, 0.99, length(plume));
  heat *= smoothstep(-0.018, 0.09, -delta.y + 0.13);
  heat *= smoothstep(0.005, 0.10, min(position.x, 1.0 - position.x));
  heat *= smoothstep(0.005, 0.08, position.y);
  if (heat < 0.012) {
    gl_FragColor = vec4(0.0);
    return;
  }

  // Advect several ripples upwards at different speeds, as hot air bends light.
  float lift = position.y + time * 0.15;
  float warp = sin(position.x * 21.0 + lift * 29.0)
    + 0.44 * sin(-position.x * 47.0 + lift * 58.0 + time * 0.7)
    + 0.24 * cos(position.x * 72.0 + position.y * 93.0 + time * 4.6);
  float swell = sin(position.x * 29.0 - lift * 34.0 + warp);
  vec2 displacement = vec2(warp * 8.0, swell * 4.0) * heat / dimensions;
  vec2 uv = imageOffset + (position + displacement) * imageScale;
  vec4 refracted = texture2D(photo, clamp(uv, 0.0, 1.0));
  gl_FragColor = vec4(refracted.rgb, refracted.a * heat * 0.98);
}`;

const heatOrigins = {
  "upper-left": [0.3, 0.4],
  "upper-center": [0.5, 0.39],
  "upper-right": [0.71, 0.4],
} as const;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function createRefraction(gl: WebGLRenderingContext, photo: HTMLImageElement) {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  const points = gl.createBuffer();
  const texture = gl.createTexture();

  function dispose() {
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    gl.deleteProgram(program);
    gl.deleteBuffer(points);
    gl.deleteTexture(texture);
  }

  if (!vertex || !fragment || !program || !points || !texture) {
    dispose();
    return null;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose();
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, points);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const point = gl.getAttribLocation(program, "point");
  gl.enableVertexAttribArray(point);
  gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  // For externally hosted CMS images, an unavailable CORS texture falls back to the photo.
  try {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
  } catch {
    dispose();
    return null;
  }
  if (gl.getError() !== gl.NO_ERROR) {
    dispose();
    return null;
  }

  const scaleUniform = gl.getUniformLocation(program, "imageScale");
  const offsetUniform = gl.getUniformLocation(program, "imageOffset");
  const dimensionsUniform = gl.getUniformLocation(program, "dimensions");
  const originUniform = gl.getUniformLocation(program, "heatOrigin");
  const timeUniform = gl.getUniformLocation(program, "time");

  return {
    resize(
      width: number,
      height: number,
      anchorX: number,
      anchorY: number,
      origin: readonly [number, number],
    ) {
      const scale = Math.max(
        width / photo.naturalWidth,
        height / photo.naturalHeight,
      );
      const scaleX = width / (photo.naturalWidth * scale);
      const scaleY = height / (photo.naturalHeight * scale);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform2f(scaleUniform, scaleX, scaleY);
      gl.uniform2f(
        offsetUniform,
        (1 - scaleX) * anchorX,
        (1 - scaleY) * anchorY,
      );
      gl.uniform2f(dimensionsUniform, width, height);
      gl.uniform2f(originUniform, ...origin);
    },
    draw(seconds: number) {
      gl.uniform1f(timeUniform, seconds);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose,
  };
}

function imageAnchor(position: string) {
  const [horizontal, vertical] = position.split(/\s+/);
  const percent = (part: string | undefined) => {
    if (!part?.endsWith("%")) return 0.5;
    const value = Number.parseFloat(part);
    return Number.isFinite(value) ? value / 100 : 0.5;
  };
  return [percent(horizontal), percent(vertical)] as const;
}

export function HeatShimmer({
  src,
  alt,
  focus = "upper-right",
  className = "",
  style,
}: {
  src: string;
  alt: string;
  focus?: keyof typeof heatOrigins;
  className?: string;
  style?: CSSProperties;
}) {
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const image = imageRef.current;
    const canvas = canvasRef.current;
    if (!image || !canvas) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = !window.IntersectionObserver;
    let animation = 0;
    let lastFrame = 0;
    let elapsed = 0;
    let failed = false;
    let refraction: ReturnType<typeof createRefraction> = null;

    function resize() {
      if (!canvas || !image || !refraction) return;
      const { width, height } = image.getBoundingClientRect();
      if (!width || !height) return;
      const resolution = Math.min(1, 580 / width, 390 / height);
      const renderWidth = Math.max(1, Math.round(width * resolution));
      const renderHeight = Math.max(1, Math.round(height * resolution));
      if (canvas.width !== renderWidth) canvas.width = renderWidth;
      if (canvas.height !== renderHeight) canvas.height = renderHeight;
      refraction.resize(
        width,
        height,
        ...imageAnchor(getComputedStyle(image).objectPosition),
        heatOrigins[focus],
      );
    }

    function draw(frame: number) {
      if (lastFrame === 0 || frame - lastFrame >= 40) {
        if (lastFrame) elapsed += Math.min(90, frame - lastFrame);
        refraction?.draw(elapsed / 1000);
        lastFrame = frame;
      }
      animation = requestAnimationFrame(draw);
    }

    function pause() {
      cancelAnimationFrame(animation);
      animation = 0;
      lastFrame = 0;
    }

    function sync() {
      if (!canvas || !image) return;
      if (!visible || motion.matches || document.hidden || failed) {
        pause();
        canvas.toggleAttribute("data-refraction", false);
        return;
      }
      if (!image.complete || !image.naturalWidth || animation) return;
      if (!refraction) {
        const gl = canvas.getContext("webgl", {
          alpha: true,
          antialias: false,
          depth: false,
          stencil: false,
          premultipliedAlpha: false,
          powerPreference: "low-power",
        });
        refraction = gl && createRefraction(gl, image);
        if (!refraction) {
          failed = true;
          return;
        }
      }
      resize();
      canvas.toggleAttribute("data-refraction", true);
      animation = requestAnimationFrame(draw);
    }

    function onContextLost(event: Event) {
      event.preventDefault();
      pause();
      failed = true;
      canvas?.removeAttribute("data-refraction");
      refraction = null;
    }

    function onContextRestored() {
      failed = false;
      sync();
    }

    const intersection =
      window.IntersectionObserver &&
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
    const size = window.ResizeObserver && new ResizeObserver(resize);
    intersection?.observe(image);
    size?.observe(image);
    image.addEventListener("load", sync);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      pause();
      refraction?.dispose();
      canvas.removeAttribute("data-refraction");
      intersection?.disconnect();
      size?.disconnect();
      image.removeEventListener("load", sync);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [src, focus, style?.objectPosition]);

  return (
    <span className={`heat-shimmer ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imageRef}
        src={src}
        alt={alt}
        style={style}
        loading="lazy"
        decoding="async"
      />
      <canvas
        ref={canvasRef}
        className="heat-shimmer__canvas"
        aria-hidden="true"
      />
    </span>
  );
}
