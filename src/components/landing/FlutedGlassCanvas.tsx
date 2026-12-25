import { useEffect, useRef } from 'react';

interface FlutedGlassCanvasProps {
  className?: string;
  ribCount?: number;
}

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

// Sculpted Liquid Metal with subtle glacial-blue & warm champagne-pearl iridescence
// refracted behind light-mode vertical architectural fluted glass panels
const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 v_uv;

  uniform vec2 u_res;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_ribs;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  // Smooth molten liquid-metal heightfield
  float liquidHeight(vec2 p, float t, vec2 mouse) {
    vec2 q = p;

    // Gentle liquid ripple around pointer
    vec2 dm = p - mouse;
    float md = length(dm);
    float ripple = exp(-md * 4.5) * 0.14 * sin(md * 16.0 - t * 3.2);

    // Domain-warped organic mercury waves
    float wx = sin(q.y * 2.9 - t * 0.44) * 0.36 + cos(q.x * 2.1 + t * 0.36) * 0.22;
    float wy = cos(q.x * 3.1 + t * 0.40) * 0.34 + sin(q.y * 2.3 - t * 0.31) * 0.24;
    vec2 warped = q + vec2(wx, wy) * 0.48;

    float h = 0.0;
    h += sin(warped.x * 3.4 + warped.y * 2.2 + t * 0.55) * 0.38;
    h += cos(warped.x * 2.3 - warped.y * 3.7 - t * 0.42) * 0.30;
    h += (noise(warped * 2.8 + vec2(t * 0.16, -t * 0.12)) - 0.5) * 0.42;
    h += sin((warped.x - warped.y) * 5.2 + t * 0.68) * 0.11;
    return h + ripple;
  }

  float sq(float x) {
    return x * x;
  }

  // Studio environment map for liquid chrome + subtle iridescent blue/champagne tint
  vec3 sampleLiquidMetal(vec2 p, float t, vec2 mouse) {
    vec2 eps = vec2(0.014, 0.0);
    float h0 = liquidHeight(p, t, mouse);
    float hx = liquidHeight(p + eps.xy, t, mouse) - h0;
    float hy = liquidHeight(p + eps.yx, t, mouse) - h0;

    vec3 N = normalize(vec3(-hx * 8.5, -hy * 8.5, 1.0));
    vec3 V = vec3(0.0, 0.0, 1.0);
    vec3 R = reflect(-V, N);

    // Fresnel grazing factor drives subtle metallic edge iridescence
    float fresnel = pow(max(0.0001, 1.0 - clamp(dot(N, V), 0.0, 0.999)), 2.4);

    // Sculpted chrome reflection bands (smooth dark-silver troughs -> razor-bright specular crests)
    float band1 = smoothstep(-0.35, 0.55, R.y * 0.9 + R.x * 0.45);
    float band2 = exp(-sq((R.y - 0.28 + sin(p.x * 2.2 + t * 0.35) * 0.18) * 4.2));
    float band3 = exp(-sq((R.x + 0.32 - cos(p.y * 2.5 - t * 0.30) * 0.2) * 4.8));
    float ridge = exp(-sq((R.y + R.x * 0.6 - 0.08) * 7.5));

    // Palette: liquid platinum-silver, glacial sapphire-blue, warm champagne-peach, smoked slate chrome
    vec3 slateChrome = vec3(0.56, 0.60, 0.69);
    vec3 liquidSilver = vec3(0.91, 0.92, 0.95);
    vec3 pureSpecular = vec3(1.00, 1.00, 1.00);
    vec3 glacialBlue  = vec3(0.50, 0.69, 0.95);
    vec3 champagne    = vec3(0.94, 0.77, 0.66);
    vec3 coolLilac    = vec3(0.72, 0.73, 0.89);

    vec3 col = mix(slateChrome, liquidSilver, band1);

    // Flowing subtle color ribbons carried inside the molten metal reflection
    float blueFlow  = smoothstep(-0.2, 0.8, sin(p.x * 2.6 - p.y * 1.4 + t * 0.35 + R.x * 2.0));
    float peachFlow = smoothstep(-0.1, 0.9, cos(p.x * 2.2 + p.y * 1.8 - t * 0.30 + R.y * 2.2));

    col = mix(col, glacialBlue, band2 * blueFlow * 0.56);
    col = mix(col, champagne,   band3 * peachFlow * 0.54);
    col = mix(col, coolLilac,   fresnel * 0.38);

    // Crisp liquid-chrome specular crest
    col = mix(col, pureSpecular, clamp(ridge * 0.88 + pow(max(0.0, R.z), 4.0) * 0.25, 0.0, 0.96));

    // Keep overall key bright & airy so #18181B hero ink stays effortlessly readable
    vec3 alabaster = vec3(0.961, 0.961, 0.957); // #F5F5F4
    col = mix(alabaster, col, 0.64);

    return col;
  }

  void main() {
    vec2 uv = v_uv;
    float t = u_time;

    float ribs = u_ribs;
    float ribIndex = floor(uv.x * ribs);
    float localX = fract(uv.x * ribs);

    // Vertical fluted architectural glass lens normal (-1..1)
    float nx = (localX - 0.5) * 2.0;

    // Physical-inspired optical refraction across each vertical glass rib
    float curve = sin(nx * 1.5707963);
    float edgeBend = sign(nx) * pow(abs(nx), 3.0) * 0.085;
    float refractX = curve * 0.095 + edgeBend;
    float refractY = (1.0 - abs(nx)) * 0.022 * sin(ribIndex * 1.4 + t * 0.35);
    float ribStepY = sin(ribIndex * 1.9 + t * 0.22) * 0.032;

    vec2 baseSample = vec2(
      uv.x - refractX,
      uv.y + refractY + ribStepY
    );

    // Subtle prism chromatic dispersion through the fluted glass
    float disp = 0.010 * (0.35 + 0.65 * abs(nx));
    float r = sampleLiquidMetal(baseSample + vec2(disp, 0.003), t, u_mouse).r;
    float g = sampleLiquidMetal(baseSample, t, u_mouse).g;
    float b = sampleLiquidMetal(baseSample - vec2(disp, -0.003), t, u_mouse).b;
    vec3 col = vec3(r, g, b);

    // Tactile glass rib bevels (crisp white catchlight left, subtle architectural shadow right)
    float bevelLight  = exp(-sq((localX - 0.055) * 26.0)) * 0.10;
    float bevelShadow = exp(-sq((1.0 - localX) * 30.0)) * 0.085;
    col = col * (0.97 + 0.035 * cos(nx * 1.5707963)) + bevelLight - bevelShadow;

    // Fine vertical glass panel seam
    float seam = smoothstep(0.0, 0.018, localX) * smoothstep(0.0, 0.018, 1.0 - localX);
    col = mix(col * 0.89, col, seam);

    // Melt smoothly into #F5F5F4 paper at bottom edge of hero
    vec3 paperBg = vec3(0.961, 0.961, 0.957);
    float bottomFade = smoothstep(0.0, 0.24, uv.y);
    col = mix(paperBg, col, bottomFade);

    // Micro optical grain (zero banding)
    float grain = (hash(uv * u_res + fract(t) * 100.0) - 0.5) * 0.016;
    col = clamp(col + grain, 0.0, 1.0);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function FlutedGlassCanvas({
  className = '',
  ribCount = 13,
}: FlutedGlassCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl =
      canvas.getContext('webgl', {
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      }) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    if (!gl) {
      canvas.setAttribute('data-webgl', 'fallback');
      return;
    }

    const compile = (type: number, src: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    const resLoc = gl.getUniformLocation(program, 'u_res');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse');
    const ribsLoc = gl.getUniformLocation(program, 'u_ribs');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mouseTarget = { x: 0.5, y: 0.5 };
    const mouseCurrent = { x: 0.5, y: 0.5 };
    let staticRenderCount = 0;

    canvas.setAttribute('data-webgl', 'ready');

    let rafId = 0;
    let visible = true;
    const start = performance.now();

    const drawFrame = (now: number) => {
      const elapsed = reducedMotion ? 2.4 : (now - start) * 0.001 + 2.2;
      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.05;
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.05;

      const responsiveRibs =
        window.innerWidth < 640 ? Math.max(7, Math.round(ribCount * 0.55)) : ribCount;

      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, elapsed);
      gl.uniform2f(mouseLoc, mouseCurrent.x, mouseCurrent.y);
      gl.uniform1f(ribsLoc, responsiveRibs);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (reducedMotion) {
        staticRenderCount += 1;
        canvas.setAttribute('data-static-renders', String(staticRenderCount));
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      const changed = canvas.width !== w || canvas.height !== h;
      if (changed) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      if (reducedMotion && changed && staticRenderCount > 0) {
        drawFrame(0);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      mouseTarget.x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      mouseTarget.y = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
    };

    const render = (now: number) => {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }
      drawFrame(now);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (visible && !rafId && !reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !document.hidden && !rafId && !reducedMotion) {
          rafId = window.requestAnimationFrame(render);
        }
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    if (reducedMotion) {
      drawFrame(0);
    } else {
      rafId = window.requestAnimationFrame(render);
    }

    return () => {
      io.disconnect();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [ribCount]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="fluted-glass-canvas"
      aria-hidden="true"
      className={`block h-full w-full ${className}`}
    />
  );
}
