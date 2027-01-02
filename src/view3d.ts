// The 3D construction: sphere, equator plane with the stereogram, symmetry elements, objects in general or special
// position, poles and projection rays. World coordinates = Cartesian frame of the drawings (x down, y to the right, z up): that of the crystal (z ∥ c, b
// to the right; x ∥ a where a is ⊥ c), with another projection direction the crystal turned in it.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { det, dot, mulVec, sameLine } from './vectors.ts';
import { RADIUS, SIZE } from './stereogram.ts';
import { hmHTML } from './text.ts';

import type { PointGroup, Pole } from './core.ts';
import type { Face } from './crystal.ts';
import type { Vec3 } from './vectors.ts';

/** Colours of the 3D construction (CSS variables of the shared styles). */
export type Colors3d = {
  paper: string, ink: string, muted: string, net: string, accent: string, accent2: string, upper: string, ray: string,
  mirror: string, dir: string[], pick: string,
  /** the colours of the forms of an example crystal */
  forms: string[],
  /** faces of a crystal form, faces that only close it, edges */
  crystal: string, crystal2: string, edge: string,
};

export type Content = {
  group: PointGroup,
  /** starting pole and its images; null: no objects */
  orbit: { start: Vec3, poles: Pole[] } | null,
  /** the body of a crystal form and the normals of its faces; null: no crystal */
  crystal: { faces: Face[] } | null,
  axisLabels: { name: string, dir: Vec3 }[],
  elements: boolean,
  poles: boolean,
  /** indices (hkl) at the face poles of a crystal */
  indices: boolean,
  rays: boolean,
  sphere: boolean,
  globe: boolean,
  plane: boolean,
  /** triangles on the sphere to be tinted: the asymmetric face unit; null: none */
  faceUnit?: { triangles: Vec3[][], color: string } | null,
  dirColors: boolean,
  hidden: ReadonlySet<number>,
  /** the direction whose elements are picked out, the others faded; null: none */
  mark: Vec3 | null,
  /** zones: their circles and axes; the current one is drawn thicker */
  zones?: { axis: Vec3, color: string, current: boolean }[],
  /** the angle between two face normals, with its value */
  arc?: { from: Vec3, to: Vec3, color: string, text: string } | null,
  /** faces of the crystal, as 'h,k,l', that keep their full colour while the others are paled; not set: all alike */
  lit?: ReadonlySet<string> | null,
  /** the faces of a zone whose common edges, parallel to its axis, are drawn thick; not set: none */
  parallelEdges?: { faces: ReadonlySet<string>, color: string } | null,
  /** faces of the crystal, as 'h,k,l', picked out in a colour */
  tinted?: ReadonlyMap<string, string>,
  /** faces named by their indices where the poles are not drawn */
  named?: ReadonlySet<string>,
  /** faces whose normals, poles and indices are drawn in any case; not set: none */
  normals?: { faces: Set<string>, color: string } | null,
  /** the normals of all faces, drawn with the face poles; not set: drawn */
  faceNormals?: boolean,
  /** the indices of a face as they are written; not set: as they are */
  written?: (hkl: readonly number[]) => readonly number[],
  /** triangles on the faces that show their symmetry; not set: none */
  pattern?: readonly (readonly Vec3[])[] | null,
};

/** The indices (hkl) at a face pole, the minus sign as a bar above the digit; only numbers go into the markup. */
const indicesLabel = (hkl: readonly number[], at: Vec3) => {
  const object = label('lbl-hkl', '');
  object.element.innerHTML = `(${hkl.map((v) => hmHTML(String(v))).join('')})`;
  object.position.set(...at).multiplyScalar(1.13); // beyond the pole, outside the sphere
  return object;
};

/** Direction towards the camera of the oblique view. */
export const OBLIQUE: Vec3 = [3.4, 1.7, 2.9];
const DISTANCE = 5.2;
/** Field of view over the shorter side of the picture. */
const FIELD = 32;
const MIN_DISTANCE = 2.5;
/** Opacity of the elements beside a marked direction. */
const FADED = 0.12;
/**
 * Drawn after the equator plane, which then does not cover it: a marked element shows in both directions. Its material
 * is `transparent` for that, although opaque.
 */
const OVER_PLANE = 2;
const MAX_DISTANCE = 12;

const vector = (p: Vec3) => new THREE.Vector3(p[0], p[1], p[2]);
const label = (className: string, text: string) => {
  const el = document.createElement('div');
  el.className = `lbl3d ${className}`;
  el.textContent = text;
  return new CSS2DObject(el);
};

export class View3D {
  private readonly container: HTMLElement;
  private readonly transparent: boolean;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly labels: CSS2DRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FIELD, 1, 0.1, 50);
  private readonly controls: OrbitControls;
  private readonly base = new THREE.Group();
  private readonly content = new THREE.Group();
  private readonly canvas = document.createElement('canvas');
  private readonly texture: THREE.CanvasTexture;
  private readonly planeMaterial: THREE.MeshBasicMaterial;
  private readonly observer: ResizeObserver;
  private frame: number | null = null;
  private textureToken = 0;
  /** the faces of the crystal and the index labels with their poles: a label is hidden while the body hides its pole */
  private body: THREE.Mesh[] = [];
  private indexLabels: { object: CSS2DObject, pole: THREE.Vector3 }[] = [];
  /** the indices of the faces of `body`, in its order; null: a face that only closes the body */
  private bodyFaces: (Vec3 | null)[] = [];
  private readonly ray = new THREE.Raycaster();
  private destroyed = false;

  /** transparent: no background (image export). Throws where the browser offers no WebGL. */
  constructor(container: HTMLElement, { transparent = false } = {}) {
    this.container = container;
    this.transparent = transparent;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: transparent });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.labels = new CSS2DRenderer();
    this.labels.domElement.className = 'labels3d';
    container.append(this.renderer.domElement, this.labels.domElement);

    this.camera.up.set(0, 0, 1);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.enablePan = false;
    this.controls.minDistance = MIN_DISTANCE;
    this.controls.maxDistance = MAX_DISTANCE;
    this.controls.addEventListener('change', () => this.requestRender());

    this.scene.add(new THREE.AmbientLight(0xffffff, 1.6));
    for (const [intensity, x, y, z] of [[1.8, 3, 2, 5], [0.6, -3, -2, -4]]) {
      const light = new THREE.DirectionalLight(0xffffff, intensity);
      light.position.set(x, y, z);
      this.scene.add(light);
    }
    this.scene.add(this.base, this.content);

    this.canvas.width = this.canvas.height = 1024;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;
    this.planeMaterial = new THREE.MeshBasicMaterial({ map: this.texture, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: 0.9 });

    this.setViewDir(OBLIQUE);
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(container);
    this.resize();
  }

  /** Call `f` when the camera turns or zooms. */
  onCamera(f: () => void) {
    this.controls.addEventListener('change', f);
  }

  /**
   * View along a direction of the world, at the starting distance. Nearly along z: from above with x downwards and y to
   * the right, as in the stereogram.
   */
  setViewDir(dir: Vec3) {
    const v = vector(dir).normalize();
    // the controls cannot look exactly along their up axis
    if (Math.abs(v.z) > 0.999) v.set(Math.sin(1e-3), 0, Math.sign(v.z) * Math.cos(1e-3));
    this.camera.position.copy(v.multiplyScalar(DISTANCE));
    this.controls.target.set(0, 0, 0);
    this.controls.update();
    this.requestRender();
  }

  /** Direction from the centre to the camera (unit vector). */
  viewDir(): Vec3 {
    return this.camera.position.clone().sub(this.controls.target).normalize().toArray();
  }

  /** factor > 1 closer, < 1 farther. */
  zoom(factor: number) {
    const away = this.camera.position.clone().sub(this.controls.target);
    const d = Math.min(MAX_DISTANCE, Math.max(MIN_DISTANCE, away.length() / factor));
    this.camera.position.copy(this.controls.target).add(away.setLength(d));
    this.controls.update();
    this.requestRender();
  }

  /** Back to the starting distance, the direction stays. */
  fit() {
    this.zoom(1 / this.magnification());
  }

  /** 1 at the starting distance, larger when closer. */
  magnification(): number {
    return DISTANCE / this.camera.position.distanceTo(this.controls.target);
  }

  canZoom(): { closer: boolean, farther: boolean } {
    const d = this.camera.position.distanceTo(this.controls.target);
    return { closer: d > MIN_DISTANCE + 1e-6, farther: d < MAX_DISTANCE - 1e-6 };
  }

  /** Take over the camera of another view (image export). */
  copyCamera(other: View3D) {
    this.camera.position.copy(other.camera.position);
    this.controls.target.copy(other.controls.target);
    this.controls.update();
  }

  private resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = `${w}px`;
    this.renderer.domElement.style.height = `${h}px`;
    this.labels.setSize(w, h);
    this.camera.aspect = w / h;
    // a narrow picture would cut the sphere at the sides: there the field of view holds for the width
    this.camera.fov = w >= h ? FIELD : (2 * Math.atan(Math.tan((FIELD * Math.PI) / 360) * (h / w)) * 180) / Math.PI;
    this.camera.updateProjectionMatrix();
    this.requestRender();
  }

  private requestRender() {
    if (this.frame !== null || this.destroyed) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = null;
      const moving = this.controls.update();
      this.draw();
      if (moving) this.requestRender();
    });
  }

  private draw() {
    this.renderer.render(this.scene, this.camera);
    for (const { object, pole } of this.indexLabels) object.visible = !this.hiddenByBody(pole);
    this.labels.render(this.scene, this.camera);
  }

  private hiddenByBody(point: THREE.Vector3): boolean {
    const way = point.clone().sub(this.camera.position), distance = way.length();
    this.ray.set(this.camera.position, way.divideScalar(distance));
    const [hit] = this.ray.intersectObjects(this.body, false);
    return !!hit && hit.distance < distance - 0.01;
  }

  destroy() {
    this.destroyed = true;
    this.textureToken++;
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.observer.disconnect();
    this.controls.dispose();
    this.clear(this.base);
    this.clear(this.content);
    this.planeMaterial.dispose();
    this.texture.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.container.replaceChildren();
  }

  private clear(group: THREE.Group) {
    group.traverse((object) => {
      const o = object as THREE.Mesh;
      o.geometry?.dispose();
      if (o.material && o.material !== this.planeMaterial) for (const m of [o.material].flat()) m.dispose();
      if (object instanceof CSS2DObject) object.element.remove();
    });
    group.clear();
  }

  /** The stereogram (a complete SVG) for the equator plane; resolves when it is drawn. */
  setStereogram(svg: string): Promise<void> {
    const token = ++this.textureToken;
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const ctx = this.canvas.getContext('2d');
        if (token === this.textureToken && ctx) {
          ctx.clearRect(0, 0, 1024, 1024);
          ctx.drawImage(img, 0, 0, 1024, 1024);
          this.texture.needsUpdate = true;
          this.requestRender();
        }
        resolve();
      };
      img.onerror = () => resolve();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    });
  }

  show(content: Content, col: Colors3d) {
    this.clear(this.base);
    this.clear(this.content);
    this.body = [];
    this.bodyFaces = [];
    this.indexLabels = [];
    this.renderer.setClearColor(new THREE.Color(col.paper), this.transparent ? 0 : 1);
    this.planeMaterial.opacity = content.crystal ? 0.55 : 0.9; // a crystal lies half below the plane
    this.buildSphere(content, col);
    this.addFaceUnit(content);
    if (content.elements || content.mark) this.addElements(content, col);
    if (content.orbit) this.addObjects(content, content.orbit, col);
    if (content.crystal) this.addCrystal(content, content.crystal, col);
    this.addZones(content);
    this.addArc(content);
    this.addAxisLabels(content.axisLabels, col);
    this.requestRender();
  }

  private lines(points: number[], color: string, opacity: number) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity }));
  }

  private ball(radius: number, color: string, at: Vec3) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(color) }));
    m.position.set(...at);
    return m;
  }

  /** Sphere with grid, equator plane with the stereogram, equator with north and south pole. */
  private buildSphere(content: Content, col: Colors3d) {
    if (content.sphere) {
      this.base.add(new THREE.Mesh(
        new THREE.SphereGeometry(1, 64, 40),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(col.muted), transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide }),
      ));
      const points: number[] = [];
      const segments = 96;
      const circle = (at: (t: number) => Vec3) => {
        for (let i = 0; i < segments; i++) points.push(...at((i * 2 * Math.PI) / segments), ...at(((i + 1) * 2 * Math.PI) / segments));
      };
      for (let lon = 0; lon < 180; lon += 30) {
        const a = (lon * Math.PI) / 180;
        circle((t) => [Math.cos(a) * Math.sin(t), Math.sin(a) * Math.sin(t), Math.cos(t)]);
      }
      for (const lat of [-60, -30, 30, 60]) {
        const z = Math.sin((lat * Math.PI) / 180), r = Math.cos((lat * Math.PI) / 180);
        circle((t) => [r * Math.cos(t), r * Math.sin(t), z]);
      }
      this.base.add(this.lines(points, col.net, 0.45));
    }
    if (content.plane) {
      const width = SIZE / RADIUS;
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, width), this.planeMaterial);
      plane.rotation.z = Math.PI / 2; // local x → world +y, local y → world −x
      plane.renderOrder = 1;
      this.base.add(plane);
    }
    if (content.globe) {
      this.base.add(new THREE.Mesh(new THREE.TorusGeometry(1, 0.006, 6, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(col.ink) })));
      for (const [z, name] of [[1, 'N'], [-1, 'S']] as const) {
        this.base.add(this.ball(0.03, col.ink, [0, 0, z]));
        const l = label('lbl-pole', name);
        l.position.set(0, 0, z * 1.12);
        this.base.add(l);
      }
    }
  }

  /** The asymmetric face unit as a tinted part of the sphere. */
  private addFaceUnit({ faceUnit }: Content) {
    if (!faceUnit) return;
    const steps = 24;
    const points: number[] = [];
    for (const [a, b, c] of faceUnit.triangles) {
      const at = (i: number, j: number) => vector(a).multiplyScalar(steps - i - j).addScaledVector(vector(b), i).addScaledVector(vector(c), j).setLength(1.002).toArray();
      for (let i = 0; i < steps; i++) for (let j = 0; i + j < steps; j++) {
        points.push(...at(i, j), ...at(i + 1, j), ...at(i, j + 1));
        if (i + j < steps - 1) points.push(...at(i + 1, j), ...at(i + 1, j + 1), ...at(i, j + 1));
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    const patch = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(faceUnit.color), transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }));
    patch.renderOrder = OVER_PLANE;
    this.content.add(patch);
  }

  /** Mirror planes as discs, rotation axes with their symbols at both ends, the inversion centre. */
  private addElements(content: Content, col: Colors3d) {
    const { group, hidden, dirColors, mark } = content;
    const marked = (dir: Vec3) => !!mark && sameLine(dir, mark);
    // the marked direction is drawn whatever is switched off
    const drawn = (dir: Vec3, position: number) => marked(dir) || (content.elements && !hidden.has(position));
    for (const m of group.mirrors) {
      if (!drawn(m.normal, m.position)) continue;
      const strong = marked(m.normal), faded = !!mark && !strong;
      const color = new THREE.Color(dirColors ? col.dir[m.position] : col.mirror);
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(1, 96),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: strong ? 0.22 : faded ? 0.02 : dirColors ? 0.14 : 0.1, side: THREE.DoubleSide, depthWrite: false }),
      );
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1, strong ? 0.018 : 0.008, 6, 160), new THREE.MeshBasicMaterial({ color, transparent: faded || strong, opacity: faded ? FADED : 1, depthWrite: !faded }));
      if (strong) disc.renderOrder = ring.renderOrder = OVER_PLANE;
      disc.lookAt(vector(m.normal));
      ring.lookAt(vector(m.normal));
      this.content.add(disc, ring);
    }
    for (const axis of group.axes) {
      if (!drawn(axis.dir, axis.position)) continue;
      const strong = marked(axis.dir), faded = !!mark && !strong;
      const see = { transparent: faded || strong, opacity: faded ? FADED : 1, depthWrite: !faded };
      const d = vector(axis.dir).normalize();
      const n = Math.abs(Number(axis.symbol));
      const color = new THREE.Color(dirColors ? col.dir[axis.position] : col.ink);
      const radius = strong ? 0.022 : 0.009;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 2.5, 8), new THREE.MeshBasicMaterial({ color, ...see }));
      rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      if (strong) rod.renderOrder = OVER_PLANE;
      this.content.add(rod);
      for (const side of [1, -1]) {
        const shape = new THREE.Shape();
        const corners = n === 2 ? 64 : n;
        for (let i = 0; i <= corners; i++) {
          const a = (i / corners) * Math.PI * 2;
          const x = 0.07 * Math.cos(a), y = (n === 2 ? 0.035 : 0.07) * Math.sin(a);
          if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
        }
        // rotoinversion axes are lighter
        const inversion = axis.symbol.startsWith('-');
        const head = new THREE.Mesh(
          new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false }),
          new THREE.MeshStandardMaterial({ color, roughness: 0.6, emissive: new THREE.Color(inversion ? '#ffffff' : '#000000'), emissiveIntensity: inversion ? 0.35 : 0, ...see }),
        );
        head.position.copy(d.clone().multiplyScalar(1.25 * side));
        if (strong) head.scale.setScalar(1.4);
        if (strong) head.renderOrder = OVER_PLANE;
        head.lookAt(d.clone().multiplyScalar(3 * side));
        this.content.add(head);
      }
    }
    if (content.elements && group.centrosymmetric) {
      this.content.add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshStandardMaterial({ color: new THREE.Color(col.paper), roughness: 0.4 })));
    }
  }

  /** A flag without symmetry of its own at the starting pole, mapped by every operation; poles and projection rays. */
  private addObjects(content: Content, orbit: { start: Vec3, poles: Pole[] }, col: Colors3d) {
    const p = vector(orbit.start).normalize();
    const t1 = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 0, 1), p);
    if (t1.lengthSq() < 1e-6) t1.set(0, 1, 0);
    t1.normalize();
    const t2 = new THREE.Vector3().crossVectors(p, t1).normalize();
    const flat = [p.clone(), p.clone().addScaledVector(t1, 0.13), p.clone().addScaledVector(t2, 0.07)];
    const corners = [...flat, ...flat.map((b) => b.clone().addScaledVector(p, 0.05))].map((v) => v.toArray() as Vec3);
    const faces = [0, 1, 2, 3, 5, 4, 0, 3, 4, 0, 4, 1, 1, 4, 5, 1, 5, 2, 2, 5, 3, 2, 3, 0];
    const color = (determinant: number) => new THREE.Color(determinant > 0 ? col.upper : col.accent2);
    for (const pole of orbit.poles) {
      for (const k of pole.operations) {
        const m = content.group.operations[k];
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(corners.flatMap((c) => mulVec(m, c)), 3));
        g.setIndex(faces);
        g.computeVertexNormals();
        this.content.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: color(det(m)), side: THREE.DoubleSide, roughness: 0.55, flatShading: true })));
      }
      if (!content.poles) continue;
      const dot = pole.operations.includes(0) ? col.accent : pole.mixed ? col.muted : pole.proper ? col.upper : col.accent2;
      this.content.add(this.ball(0.022, dot, pole.p));
    }
    if (content.rays && content.poles) this.addRays(orbit.poles.map((pole) => pole.p), col);
  }

  /** The crystal: faces of the form, faces that only close it in grey, edges, face normals, poles and rays. */
  private addCrystal(content: Content, crystal: NonNullable<Content['crystal']>, col: Colors3d) {
    const edges: number[] = [], normals: number[] = [];
    // the faces of an example have the colour of their form, mixed with the paper so that the edges stay visible
    const formColor = (i: number) => col.forms[i % col.forms.length];
    for (const { verts, closing, normal, form, hkl } of crystal.faces) {
      const tint = closing ? undefined : content.tinted?.get(hkl.join(','));
      const triangles: number[] = [];
      for (let i = 1; i < verts.length - 1; i++) triangles.push(...verts[0], ...verts[i], ...verts[i + 1]);
      verts.forEach((a, i) => edges.push(...a, ...verts[(i + 1) % verts.length]));
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(triangles, 3));
      g.computeVertexNormals();
      // the colour of the face, paler by this share of the paper; faces that are lit are told from the rest by it alone
      const lit = content.lit && !closing && content.lit.has(hkl.join(','));
      const base = form === undefined ? closing ? col.crystal2 : col.crystal : formColor(form);
      const pale = lit ? form === undefined ? 0 : 0.08 : content.lit ? form === undefined ? 0.65 : 0.72 : form === undefined ? 0 : 0.38;
      const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
        color: tint ? new THREE.Color(tint).lerp(new THREE.Color(col.paper), 0.2) : new THREE.Color(base).lerp(new THREE.Color(col.paper), pale), side: THREE.DoubleSide, roughness: 0.45, metalness: 0,
        polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
      }));
      mesh.renderOrder = 2; // after the equator plane, which it pierces
      this.content.add(mesh);
      this.body.push(mesh);
      this.bodyFaces.push(closing ? null : hkl);
      if (!content.poles && !closing && content.named?.has(hkl.join(',')) && !content.normals?.faces.has(hkl.join(','))) {
        // at the middle of the face, a little in front of it
        const middle = verts.reduce((sum, v) => sum.add(vector(v)), new THREE.Vector3()).divideScalar(verts.length);
        const object = indicesLabel(content.written?.(hkl) ?? hkl, normal);
        object.position.copy(middle);
        this.indexLabels.push({ object, pole: middle });
        this.content.add(object);
      }
      // the normal from the foot of the perpendicular on the face to the face pole
      const d = dot(normal, verts[0]);
      if (!closing) normals.push(normal[0] * d, normal[1] * d, normal[2] * d, ...normal);
    }
    this.content.add(this.lines(edges, col.edge, 1));
    this.addPattern(content, col);
    this.addFaceNormals(content, crystal);
    this.addParallelEdges(content, crystal);
    if (!content.poles) return;
    const own = crystal.faces.filter((f) => !f.closing), poles = own.map((f) => f.normal);
    if (content.faceNormals !== false) this.content.add(this.lines(normals, col.muted, 0.8));
    for (const f of own) this.content.add(this.ball(0.022, f.form === undefined ? col.upper : formColor(f.form), f.normal));
    for (const f of content.indices ? own : []) {
      if (content.normals?.faces.has(f.hkl.join(','))) continue;
      const object = indicesLabel(content.written?.(f.hkl) ?? f.hkl, f.normal);
      this.indexLabels.push({ object, pole: vector(f.normal) });
      this.content.add(object);
    }
    if (content.rays) this.addRays(poles, col);
  }

  private addPattern({ pattern }: Content, col: Colors3d) {
    if (!pattern?.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pattern.flat(2), 3));
    const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(col.edge), side: THREE.DoubleSide }));
    mesh.renderOrder = 3;
    this.content.add(mesh);
  }

  /** The normals of some faces of the crystal, each with its pole and its indices. */
  private addFaceNormals({ normals, poles, written }: Content, crystal: NonNullable<Content['crystal']>) {
    if (!normals) return;
    const lines: number[] = [];
    for (const { verts, closing, normal, hkl } of crystal.faces) {
      if (closing || !normals.faces.has(hkl.join(','))) continue;
      const d = dot(normal, verts[0]);
      lines.push(normal[0] * d, normal[1] * d, normal[2] * d, ...normal);
      // larger than the ball of the pole in grey or its colour, which it covers
      this.content.add(this.ball(poles ? 0.032 : 0.028, normals.color, normal));
      const object = indicesLabel(written?.(hkl) ?? hkl, normal);
      this.indexLabels.push({ object, pole: vector(normal) });
      this.content.add(object);
    }
    this.content.add(this.lines(lines, normals.color, 1));
  }

  /** The edges in which two faces of the zone meet: they are parallel to its axis. */
  private addParallelEdges({ parallelEdges }: Content, crystal: NonNullable<Content['crystal']>) {
    if (!parallelEdges) return;
    const up = new THREE.Vector3(0, 1, 0);
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(parallelEdges.color) });
    const faces = crystal.faces.filter((f) => !f.closing && parallelEdges.faces.has(f.hkl.join(','))).map((f) => f.verts.map(vector));
    faces.forEach((face, i) => {
      for (const other of faces.slice(i + 1)) {
        // two faces of a convex solid have two corners in common only if they meet in an edge
        const shared = face.filter((p) => other.some((q) => p.distanceTo(q) < 1e-5));
        if (shared.length !== 2) continue;
        const along = shared[1].clone().sub(shared[0]), length = along.length();
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, length, 10), material);
        rod.quaternion.setFromUnitVectors(up, along.normalize());
        rod.position.copy(shared[0]).addScaledVector(along, length / 2);
        this.content.add(rod);
      }
    });
  }

  /** Zones: for each the circle in the plane of its face normals, and its axis. */
  private addZones({ zones }: Content) {
    for (const zone of zones ?? []) {
      const material = () => new THREE.MeshBasicMaterial({ color: new THREE.Color(zone.color) });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1, zone.current ? 0.012 : 0.006, 8, 160), material());
      ring.lookAt(vector(zone.axis));
      const radius = zone.current ? 0.01 : 0.005;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 2.9, 8), material());
      rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vector(zone.axis).normalize());
      this.content.add(ring, rod);
    }
  }

  /** The two face normals and the arc between them on the unit sphere. */
  private addArc({ arc }: Content) {
    if (!arc) return;
    const a = vector(arc.from).normalize(), b = vector(arc.to).normalize();
    const omega = a.angleTo(b), n = new THREE.Vector3().crossVectors(a, b);
    this.content.add(this.lines([0, 0, 0, ...a.toArray(), 0, 0, 0, ...b.toArray()], arc.color, 1));
    for (const end of [a, b]) this.content.add(this.ball(0.03, arc.color, end.toArray()));
    // opposite normals lie on many great circles: no arc and no value
    if (n.lengthSq() < 1e-12) return;
    n.normalize();
    const points = Array.from({ length: 49 }, (_, i) => a.clone().applyAxisAngle(n, (omega * i) / 48));
    const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 96, 0.014, 8);
    this.content.add(new THREE.Mesh(tube, new THREE.MeshBasicMaterial({ color: new THREE.Color(arc.color) })));
    const value = label('lbl-angle', arc.text);
    value.position.copy(a.clone().applyAxisAngle(n, omega / 2).multiplyScalar(1.16));
    this.content.add(value);
  }

  /** The indices of the face of the crystal under a point of the window; null: none, or a face that only closes it. */
  pickFace(x: number, y: number): Vec3 | null {
    const box = this.renderer.domElement.getBoundingClientRect();
    if (!box.width || !box.height) return null;
    this.ray.setFromCamera(new THREE.Vector2(((x - box.left) / box.width) * 2 - 1, 1 - ((y - box.top) / box.height) * 2), this.camera);
    const [hit] = this.ray.intersectObjects(this.body, false);
    return hit ? this.bodyFaces[this.body.indexOf(hit.object as THREE.Mesh)] : null;
  }

  /** Projection rays: upper poles to the south pole, lower ones to the north pole; their points in the equator plane. */
  private addRays(points: Vec3[], col: Colors3d) {
    const segments: number[] = [];
    for (const p of points) {
      const upper = p[2] >= -1e-9;
      segments.push(...p, 0, 0, upper ? -1 : 1);
      const d = upper ? 1 + p[2] : 1 - p[2];
      this.content.add(this.ball(0.016, col.ray, [p[0] / d, p[1] / d, 0.002]));
    }
    this.content.add(this.lines(segments, col.ray, 0.6));
  }

  private addAxisLabels(axes: { name: string, dir: Vec3 }[], col: Colors3d) {
    for (const a of axes) {
      const d = vector(a.dir).normalize();
      const l = label('lbl-axis', a.name);
      l.position.copy(d.clone().multiplyScalar(1.42));
      this.content.add(new THREE.ArrowHelper(d, new THREE.Vector3(), 1.32, new THREE.Color(col.muted), 0.07, 0.04), l);
    }
  }

  /** The view as PNG, about `width` pixels wide, with the labels (HTML elements above the WebGL picture). */
  snapshot(width = 2048): Promise<Blob> {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    if (!w || !h) return Promise.reject(new Error('view not visible'));
    const ratio = this.renderer.getPixelRatio();
    this.renderer.setPixelRatio(Math.min(4, Math.max(1, width / w)));
    this.renderer.setSize(w, h, false);
    this.controls.update();
    this.draw();
    const out = document.createElement('canvas');
    out.width = this.renderer.domElement.width;
    out.height = this.renderer.domElement.height;
    const ctx = out.getContext('2d') as CanvasRenderingContext2D;
    ctx.drawImage(this.renderer.domElement, 0, 0); // in the same task as draw(): the buffer is still there
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.requestRender();
    const sx = out.width / w, sy = out.height / h;
    const origin = this.labels.domElement.getBoundingClientRect();
    for (const el of this.labels.domElement.querySelectorAll<HTMLElement>('.lbl3d')) {
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      const css = getComputedStyle(el);
      ctx.font = `${css.fontStyle} ${css.fontWeight} ${parseFloat(css.fontSize) * sy}px ${css.fontFamily}`;
      ctx.fillStyle = css.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const x = (r.left - origin.left + r.width / 2) * sx;
      // the halo of the indices, so that they stay readable over edges and symmetry elements
      if (el.classList.contains('lbl-hkl') || el.classList.contains('lbl-angle')) {
        ctx.strokeStyle = css.getPropertyValue('--paper');
        ctx.lineWidth = 3 * sy;
        ctx.lineJoin = 'round';
        ctx.strokeText(el.textContent ?? '', x, (r.top - origin.top + r.height / 2) * sy);
      }
      ctx.fillText(el.textContent ?? '', x, (r.top - origin.top + r.height / 2) * sy);
      // the bars above negative indices are drawn by CSS, not by the text
      for (const bar of el.querySelectorAll<HTMLElement>('.ov')) {
        const b = bar.getBoundingClientRect();
        ctx.fillRect((b.left - origin.left + 0.06 * b.width) * sx, (r.top - origin.top + 0.08 * r.height) * sy, 0.88 * b.width * sx, Math.max(1, 0.08 * r.height * sy));
      }
    }
    return new Promise((resolve, reject) => out.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG failed'))), 'image/png'));
  }
}
