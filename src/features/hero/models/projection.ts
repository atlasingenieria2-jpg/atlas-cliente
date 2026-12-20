// Orthographic axonometric camera for the hero models (T1.2). Like the views of the
// analysis software on the cover, it has no perspective: parallel lines stay parallel.
import { add, dot, normalize, scale, sub, type Camera, type Vec3 } from "./geometry";

export type Projected = {
  /** Screen coordinates in meters, y pointing down as in SVG */
  x: number;
  y: number;
  /** Distance along the view direction: larger is farther from the viewer */
  depth: number;
};

export type View = {
  project: (point: Vec3) => Projected;
  /** Direction the camera looks at, in world coordinates */
  direction: Vec3;
  /** Unit vector toward the light, in world coordinates */
  toLight: Vec3;
};

// Light from the upper left and mostly in front, in camera space (screen right, screen up,
// toward the viewer): fixed to the view, so the three models are lit alike whatever their yaw
const LIGHT_IN_VIEW: Vec3 = [-0.4, 0.55, 0.73];
/** Exponent of the specular highlight (Blinn-Phong): higher is a smaller, sharper spot */
const SHININESS = 7;

export function createView({ yaw, pitch }: Camera): View {
  const a = (yaw * Math.PI) / 180;
  const e = (pitch * Math.PI) / 180;
  const [cosA, sinA, cosE, sinE] = [Math.cos(a), Math.sin(a), Math.cos(e), Math.sin(e)];
  const right: Vec3 = [cosA, -sinA, 0];
  const up: Vec3 = [sinE * sinA, sinE * cosA, cosE];
  const direction: Vec3 = [cosE * sinA, cosE * cosA, -sinE];
  const [lx, ly, lz] = LIGHT_IN_VIEW;
  const toLight = normalize(add(add(scale(right, lx), scale(up, ly)), scale(direction, -lz)));
  return {
    project: ([x, y, z]) => {
      const right = x * cosA - y * sinA;
      const forward = x * sinA + y * cosA;
      return { x: right, y: -(z * cosE + forward * sinE), depth: forward * cosE - z * sinE };
    },
    direction,
    toLight,
  };
}

/** A face is visible when its outward normal points toward the camera */
export const isFacingCamera = (normal: Vec3, view: View) => dot(normal, view.direction) < 0;

/** Lambert term (0–1) of a surface normal under the fixed light */
export const lightOn = (normal: Vec3, view: View) => Math.max(0, dot(normalize(normal), view.toLight));

/** Specular term (0–1) of a surface normal: the gloss of the render on the cover */
export function specularOn(normal: Vec3, view: View) {
  const half = normalize(sub(view.toLight, view.direction));
  return Math.pow(Math.max(0, dot(normalize(normal), half)), SHININESS);
}

/**
 * Normal of the visible side of a bar: the direction toward the camera, minus its
 * component along the bar. Lights a bar like the cylinder or prism it stands for.
 */
export function barNormal(a: Vec3, b: Vec3, view: View): Vec3 {
  const axis = normalize(sub(b, a));
  const toCamera = scale(view.direction, -1);
  return sub(toCamera, scale(axis, dot(toCamera, axis)));
}
