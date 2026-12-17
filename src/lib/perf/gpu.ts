/**
 * What graphics hardware this tab renders with, and whether the browser is using it (graphics acceleration).
 * Read once per page load: it briefly creates a WebGL context and asks WebGPU for an adapter.
 */
export interface GpuInfo {
  /** "on": a hardware GPU renders the page. "off": software rendering (acceleration off, blocked, or no driver). */
  accel: "on" | "off" | "unknown";
  why: string;
  webgl: "webgl2" | "webgl" | "none";
  vendor: string;
  renderer: string;
  /** Creating a context with failIfMajorPerformanceCaveat failed: the browser says WebGL here is slow (software). */
  majorCaveat: boolean;
  maxTexture: number;
  webgpu: "available" | "fallback" | "none";
  webgpuAdapter: string;
}

const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic|mesa offscreen/i;

let cached: Promise<GpuInfo> | null = null;

export function getGpuInfo(): Promise<GpuInfo> {
  cached ??= detect();
  return cached;
}

function webgl(caveat: boolean) {
  const canvas = document.createElement("canvas");
  canvas.dataset.perfOwn = "1";
  const opts = { failIfMajorPerformanceCaveat: caveat, powerPreference: "high-performance" } as WebGLContextAttributes;
  const gl2 = canvas.getContext("webgl2", opts);
  const gl = gl2 ?? (canvas.getContext("webgl", opts) as WebGLRenderingContext | null);
  return { gl, kind: gl2 ? ("webgl2" as const) : gl ? ("webgl" as const) : ("none" as const) };
}

async function detect(): Promise<GpuInfo> {
  const info: GpuInfo = { accel: "unknown", why: "", webgl: "none", vendor: "", renderer: "", majorCaveat: false, maxTexture: 0, webgpu: "none", webgpuAdapter: "" };
  try {
    const { gl, kind } = webgl(false);
    info.webgl = kind;
    if (gl) {
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      info.vendor = String(gl.getParameter(dbg ? dbg.UNMASKED_VENDOR_WEBGL : gl.VENDOR) ?? "");
      info.renderer = String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
      info.maxTexture = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 0;
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      const strict = webgl(true);
      info.majorCaveat = !strict.gl;
      strict.gl?.getExtension("WEBGL_lose_context")?.loseContext();
    }
  } catch {
    /* WebGL blocked */
  }

  try {
    const gpu = (navigator as Navigator & { gpu?: { requestAdapter: () => Promise<GpuAdapter | null> } }).gpu;
    const adapter = gpu ? await gpu.requestAdapter() : null;
    if (adapter) {
      const ai = adapter.info ?? (await adapter.requestAdapterInfo?.()) ?? {};
      const fallback = ai.isFallbackAdapter ?? adapter.isFallbackAdapter ?? false;
      info.webgpu = fallback ? "fallback" : "available";
      info.webgpuAdapter = [ai.vendor, ai.architecture, ai.description].filter(Boolean).join(" · ");
    }
  } catch {
    /* WebGPU unavailable */
  }

  if (info.webgl === "none") {
    info.accel = "off";
    info.why = "WebGL is unavailable: graphics acceleration is off or blocked for this browser.";
  } else if (SOFTWARE.test(info.renderer)) {
    info.accel = "off";
    info.why = "The renderer is a software rasteriser. Turn on “Use graphics acceleration when available” in browser settings.";
  } else if (info.majorCaveat) {
    info.accel = "off";
    info.why = "The browser reports a major performance caveat: WebGL runs in software here.";
  } else {
    info.accel = "on";
    info.why = "A hardware GPU renders this tab.";
  }
  return info;
}

interface GpuAdapterInfo {
  vendor?: string;
  architecture?: string;
  description?: string;
  isFallbackAdapter?: boolean;
}
interface GpuAdapter {
  info?: GpuAdapterInfo;
  isFallbackAdapter?: boolean;
  requestAdapterInfo?: () => Promise<GpuAdapterInfo>;
}
