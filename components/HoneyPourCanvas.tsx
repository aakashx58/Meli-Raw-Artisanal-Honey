'use client';

import { useEffect, useRef } from 'react';
import { HONEY_VIDEO_URL, HoneyVariety } from '@/lib/varieties';

interface HoneyPourCanvasProps {
  variety: HoneyVariety;
  onBackgroundSampled?: (cssColor: string) => void;
}

const VERTEX_SHADER_SOURCE = `
attribute vec2 aPos;
varying vec2 vScreenPos;

void main() {
  vScreenPos = vec2(aPos.x * 0.5 + 0.5, 1.0 - (aPos.y * 0.5 + 0.5));
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SOURCE = `
precision highp float;

varying vec2 vScreenPos;

uniform sampler2D uVideoTex;
uniform vec2 uViewport;
uniform vec4 uVideoRect;
uniform vec2 uVideoSize;
uniform vec3 uBgColor;
uniform float uHasFrame;

uniform float uGamma;
uniform vec3 uMultiply;
uniform float uDesaturate;

void main() {
  if (uHasFrame < 0.5) {
    gl_FragColor = vec4(uBgColor, 1.0);
    return;
  }

  vec2 px = vScreenPos * uViewport;
  vec2 uv = (px - uVideoRect.xy) / uVideoRect.zw;
  float rawV = uv.y;

  vec2 halfTexel = 0.5 / max(uVideoSize, vec2(1.0));
  vec2 clampedUV = clamp(uv, halfTexel, 1.0 - halfTexel);

  vec3 col = texture2D(uVideoTex, clampedUV).rgb;

  // Honey mask: saturation in [0.2, 0.52] * warmth (r - b) in [0.0, 0.12]
  float maxC = max(col.r, max(col.g, col.b));
  float minC = min(col.r, min(col.g, col.b));
  float sat = maxC > 0.0001 ? (maxC - minC) / maxC : 0.0;
  float mask = smoothstep(0.2, 0.52, sat) * smoothstep(0.0, 0.12, col.r - col.b);

  vec3 recolored = pow(max(col, vec3(0.0001)), vec3(uGamma)) * uMultiply;
  float luma = dot(recolored, vec3(0.2126, 0.7152, 0.0722));
  recolored = mix(recolored, vec3(luma), uDesaturate);
  recolored = clamp(recolored, 0.0, 1.0);

  vec3 honeyCol = mix(col, recolored, mask);

  // Below the video, blend the extended floor into the page background colour over 22% of video height
  float floorFade = smoothstep(0.0, 0.22, max(0.0, rawV - 1.0));
  vec3 finalCol = mix(honeyCol, uBgColor, floorFade);

  gl_FragColor = vec4(finalCol, 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function HoneyPourCanvas({
  variety,
  onBackgroundSampled,
}: HoneyPourCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const onBgSampledRef = useRef(onBackgroundSampled);

  useEffect(() => {
    onBgSampledRef.current = onBackgroundSampled;
  }, [onBackgroundSampled]);

  const targetRef = useRef({
    gamma: variety.gamma,
    multiply: [...variety.multiply] as [number, number, number],
    desaturate: variety.desaturate,
  });

  const wakeRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    targetRef.current = {
      gamma: variety.gamma,
      multiply: [...variety.multiply] as [number, number, number],
      desaturate: variety.desaturate,
    };
    wakeRenderRef.current?.();
  }, [variety]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl =
      (canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
      }) as WebGLRenderingContext | null) ||
      (canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
      }) as WebGLRenderingContext | null);

    if (!gl) return;

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
    if (!vert || !frag) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const posLoc = gl.getAttribLocation(program, 'aPos');
    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const videoTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, videoTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([242, 232, 216, 255])
    );

    const uVideoTex = gl.getUniformLocation(program, 'uVideoTex');
    const uViewport = gl.getUniformLocation(program, 'uViewport');
    const uVideoRect = gl.getUniformLocation(program, 'uVideoRect');
    const uVideoSize = gl.getUniformLocation(program, 'uVideoSize');
    const uBgColor = gl.getUniformLocation(program, 'uBgColor');
    const uHasFrame = gl.getUniformLocation(program, 'uHasFrame');
    const uGamma = gl.getUniformLocation(program, 'uGamma');
    const uMultiply = gl.getUniformLocation(program, 'uMultiply');
    const uDesaturate = gl.getUniformLocation(program, 'uDesaturate');

    gl.uniform1i(uVideoTex, 0);

    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = false;
    video.preload = 'auto';
    video.setAttribute('playsinline', '');
    video.setAttribute('muted', '');
    video.style.position = 'fixed';
    video.style.width = '1px';
    video.style.height = '1px';
    video.style.opacity = '0';
    video.style.pointerEvents = 'none';
    video.style.left = '-9999px';
    document.body.appendChild(video);
    videoRef.current = video;

    const current = {
      gamma: targetRef.current.gamma,
      multiply: [...targetRef.current.multiply] as [number, number, number],
      desaturate: targetRef.current.desaturate,
    };

    const bgRgb: [number, number, number] = [242 / 255, 232 / 255, 216 / 255];
    let bgSampled = false;
    let hasFrame = false;
    let hasStartedPlayback = false;
    let rafId = 0;
    let lastTime = performance.now();
    let lastVideoTime = -1;

    const sampleBackground = () => {
      if (bgSampled || video.videoWidth <= 0 || video.readyState < 2) return;
      try {
        const sampleCanvas = document.createElement('canvas');
        sampleCanvas.width = 1;
        sampleCanvas.height = 1;
        const ctx = sampleCanvas.getContext('2d');
        if (!ctx) return;
        const sx = Math.floor(video.videoWidth * 0.93);
        const sy = Math.floor(video.videoHeight * 0.3);
        ctx.drawImage(video, sx, sy, 1, 1, 0, 0, 1, 1);
        const data = ctx.getImageData(0, 0, 1, 1).data;
        if (data[3] > 0) {
          bgRgb[0] = data[0] / 255;
          bgRgb[1] = data[1] / 255;
          bgRgb[2] = data[2] / 255;
          const css = `rgb(${data[0]}, ${data[1]}, ${data[2]})`;
          document.documentElement.style.setProperty('--meli-bg', css);
          document.body.style.backgroundColor = css;
          onBgSampledRef.current?.(css);
          bgSampled = true;
        }
      } catch {
        // Keep default rgb(242, 232, 216) if CORS pixel readback is restricted
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(window.innerWidth * dpr));
      const h = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    const tryPlayOnce = () => {
      if (hasStartedPlayback || video.ended) return;
      hasStartedPlayback = true;
      const p = video.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          hasStartedPlayback = false;
        });
      }
    };

    const renderFrame = (now: number) => {
      rafId = 0;
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const ease = 1 - Math.exp(-3.2 * dt);
      const tgt = targetRef.current;
      current.gamma += (tgt.gamma - current.gamma) * ease;
      current.multiply[0] += (tgt.multiply[0] - current.multiply[0]) * ease;
      current.multiply[1] += (tgt.multiply[1] - current.multiply[1]) * ease;
      current.multiply[2] += (tgt.multiply[2] - current.multiply[2]) * ease;
      current.desaturate += (tgt.desaturate - current.desaturate) * ease;

      if (video.readyState >= 2 && video.videoWidth > 0) {
        if (!hasFrame || video.currentTime !== lastVideoTime) {
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, videoTex);
          try {
            gl.texImage2D(
              gl.TEXTURE_2D,
              0,
              gl.RGBA,
              gl.RGBA,
              gl.UNSIGNED_BYTE,
              video
            );
            hasFrame = true;
            lastVideoTime = video.currentTime;
            sampleBackground();
          } catch {
            // Ignore transient frame upload error
          }
        }
      }

      const vw = canvas.width;
      const vh = canvas.height;
      const vidW = video.videoWidth || 1920;
      const vidH = video.videoHeight || 1080;
      const isPortrait = vw / vh < 1.1;

      let scale: number;
      let drawW: number;
      let drawH: number;
      let centerX: number;
      let rectTop: number;

      if (isPortrait) {
        scale = Math.max(vw / vidW, (0.6 * vh) / vidH);
        drawW = vidW * scale;
        drawH = vidH * scale;
        centerX = 0.5 * vw;
        rectTop = 0;
      } else {
        scale = Math.min(vw / vidW, (1.12 * vh) / vidH);
        drawW = vidW * scale;
        drawH = vidH * scale;
        centerX = 0.275 * vw;
        rectTop = (vh - drawH) * 0.5;
      }

      const rectLeft = centerX - drawW * 0.5;

      gl.uniform2f(uViewport, vw, vh);
      gl.uniform4f(uVideoRect, rectLeft, rectTop, drawW, drawH);
      gl.uniform2f(uVideoSize, vidW, vidH);
      gl.uniform3f(uBgColor, bgRgb[0], bgRgb[1], bgRgb[2]);
      gl.uniform1f(uHasFrame, hasFrame ? 1.0 : 0.0);
      gl.uniform1f(uGamma, current.gamma);
      gl.uniform3f(
        uMultiply,
        current.multiply[0],
        current.multiply[1],
        current.multiply[2]
      );
      gl.uniform1f(uDesaturate, current.desaturate);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      const isAnimatingColor =
        Math.abs(tgt.gamma - current.gamma) > 0.0005 ||
        Math.abs(tgt.multiply[0] - current.multiply[0]) > 0.0005 ||
        Math.abs(tgt.multiply[1] - current.multiply[1]) > 0.0005 ||
        Math.abs(tgt.multiply[2] - current.multiply[2]) > 0.0005 ||
        Math.abs(tgt.desaturate - current.desaturate) > 0.0005;

      const isPlaying = !video.paused && !video.ended;

      if (isPlaying || isAnimatingColor) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const scheduleRender = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    wakeRenderRef.current = scheduleRender;

    const handleLoadedData = () => {
      sampleBackground();
      scheduleRender();
    };

    const handleCanPlayThrough = () => {
      tryPlayOnce();
      scheduleRender();
    };

    const handlePlay = () => {
      scheduleRender();
    };

    const handleEnded = () => {
      scheduleRender();
    };

    const handleResize = () => {
      resize();
      scheduleRender();
    };

    const handleFirstInteraction = () => {
      if (!hasStartedPlayback && !video.ended) {
        tryPlayOnce();
        scheduleRender();
      }
    };

    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('canplaythrough', handleCanPlayThrough);
    video.addEventListener('play', handlePlay);
    video.addEventListener('ended', handleEnded);
    window.addEventListener('resize', handleResize);
    window.addEventListener('pointerdown', handleFirstInteraction, { once: true });
    window.addEventListener('keydown', handleFirstInteraction, { once: true });

    video.src = HONEY_VIDEO_URL;
    video.load();
    resize();
    scheduleRender();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('canplaythrough', handleCanPlayThrough);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('ended', handleEnded);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
      gl.deleteTexture(videoTex);
      gl.deleteBuffer(quadBuf);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 block h-full w-full select-none"
    />
  );
}
