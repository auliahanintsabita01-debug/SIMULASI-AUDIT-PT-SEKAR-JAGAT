import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { CameraZoneId, HotspotId, InfoObjectId } from '../data/auditData';
import { createProceduralTextures, type ProceduralTextures } from './textures';
import {
  buildAssemblingStationGroup,
  buildCharacterGroup,
  buildClipboardStandGroup,
  buildFinishedGoodsCluster,
  buildLogisticsDeskGroup,
  buildLumberRackGroup,
  buildOfficeDeskGroup,
  buildPaintRackGroup,
  buildSprayBoothGroup,
  buildTableSawGroup,
  buildTruckGroup,
  buildWardrobeJob105Group,
  buildWarehouseDeskGroup,
  createSharedMaterials,
  type SharedMaterials,
} from './props';

export interface SceneCallbacks {
  onSelectHotspot: (id: HotspotId) => void;
  onSelectInfoObject: (id: InfoObjectId) => void;
  onHoverChange?: (label: string | null) => void;
  onContextLost?: (lost: boolean) => void;
}

interface CameraPreset {
  target: THREE.Vector3;
  offset: THREE.Vector3;
  zoom: number;
}

const CAMERA_PRESETS: Record<CameraZoneId, CameraPreset> = {
  overview: {
    target: new THREE.Vector3(0.5, 0.8, 0.5),
    offset: new THREE.Vector3(26, 23, 26),
    zoom: 0.92,
  },
  office: {
    target: new THREE.Vector3(-12.5, 1.0, -5.8),
    offset: new THREE.Vector3(16, 15, 16),
    zoom: 1.75,
  },
  'raw-materials': {
    target: new THREE.Vector3(-11.4, 1.0, 3.6),
    offset: new THREE.Vector3(18, 16, 18),
    zoom: 1.48,
  },
  production: {
    target: new THREE.Vector3(2.4, 1.1, -1.2),
    offset: new THREE.Vector3(19, 17, 19),
    zoom: 1.42,
  },
  'finished-goods': {
    target: new THREE.Vector3(14.0, 1.0, 2.2),
    offset: new THREE.Vector3(18, 16, 18),
    zoom: 1.5,
  },
};

export interface HotspotMeta {
  id: HotspotId;
  label: string;
  anchor: THREE.Vector3;
}

export const HOTSPOT_METAS: HotspotMeta[] = [
  { id: 'office-desk', label: 'Meja Kepala Akuntansi', anchor: new THREE.Vector3(-12.6, 2.5, -5.8) },
  { id: 'raw-wood-rack', label: 'Rak Kayu Mahoni (Cek Fisik)', anchor: new THREE.Vector3(-13.2, 3.7, 2.6) },
  { id: 'stock-clipboard', label: 'Papan Klip Kartu Stok', anchor: new THREE.Vector3(-10.1, 2.3, 2.9) },
  { id: 'warehouse-desk', label: 'Meja Kepala Gudang', anchor: new THREE.Vector3(-8.2, 2.2, 6.8) },
  { id: 'wip-wardrobe', label: 'Lemari WIP #JOB-105', anchor: new THREE.Vector3(5.6, 3.2, -4.4) },
  { id: 'finishing-foreman', label: 'Mandor Finishing', anchor: new THREE.Vector3(2.8, 2.6, -1.3) },
  { id: 'logistics-desk', label: 'Meja Petugas Logistik', anchor: new THREE.Vector3(13.6, 2.4, 6.2) },
];

// Reusable module-scope scratch objects to guarantee zero GC pressure in RAF loop
const _vec3 = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _proj = new THREE.Vector3();
const _mouse = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class FactoryScene {
  private container: HTMLElement;
  private markersContainer: HTMLElement | null = null;
  private callbacks: SceneCallbacks;
  private isSoftwareGl: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.OrthographicCamera;
  private controls: OrbitControls;
  private textures: ProceduralTextures;
  private mats: SharedMaterials;
  private envRT: THREE.WebGLRenderTarget | null = null;

  private frustumSize = 29;
  private frameId = 0;
  private disposed = false;
  private lastTime = performance.now();
  private elapsed = 0;

  // Interactive & animated references
  private raycaster = new THREE.Raycaster();
  private pickables: THREE.Object3D[] = [];
  private hoveredObj: THREE.Object3D | null = null;
  private pointerDownPos = { x: 0, y: 0 };
  private lastHoverCheck = 0;

  private sawBlade: THREE.Mesh | null = null;
  private scanLaser: THREE.Mesh | null = null;
  private scanTimer = 0;
  private characters: { group: THREE.Group; phase: number; baseY: number }[] = [];
  private sawdustPoints: THREE.Points | null = null;
  private sawdustPositions: Float32Array | null = null;
  private expeditionTruck: THREE.Group | null = null;

  // Roof cutaway animation state
  private roofGroup = new THREE.Group();
  private roofVisibleTarget = false;
  private roofLiftProgress = 1; // 1 = lifted/hidden (cutaway), 0 = closed exterior

  // Camera transition state
  private mode: 'title' | 'playing' = 'title';
  private transitionActive = false;
  private goalTarget = new THREE.Vector3(0.5, 0.8, 0.5);
  private goalCameraPos = new THREE.Vector3(26, 23, 26);
  private goalZoom = 0.92;

  // Active target beacon rings for guided hotspots
  private beaconMap = new Map<
    HotspotId,
    { ring: THREE.Mesh; chevron: THREE.Mesh; baseAnchor: THREE.Vector3 }
  >();
  private activeTargets = new Set<HotspotId>(['office-desk']);
  private completedTargets = new Set<HotspotId>();

  constructor(
    container: HTMLElement,
    callbacks: SceneCallbacks,
    markersContainer?: HTMLElement | null,
  ) {
    this.container = container;
    this.markersContainer = markersContainer ?? null;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    // 1. Renderer setup (Three.js r160+ PBR standard)
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    container.appendChild(this.renderer.domElement);

    // 2. Scene, Sky & Horizon-Matched Fog
    this.scene = new THREE.Scene();
    const skyColor = new THREE.Color(0xdbe6f2);
    this.scene.background = skyColor;
    this.scene.fog = new THREE.FogExp2(0xdbe6f2, 0.0058);

    // 3. Mandatory Studio Environment Reflections (RoomEnvironment + PMREMGenerator)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    pmrem.dispose();

    // 4. Orthographic Isometric Camera
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    const aspect = w / Math.max(h, 1);
    this.camera = new THREE.OrthographicCamera(
      (-this.frustumSize * aspect) / 2,
      (this.frustumSize * aspect) / 2,
      this.frustumSize / 2,
      -this.frustumSize / 2,
      -80,
      240,
    );
    this.camera.position.set(28, 24, 28);
    this.camera.zoom = 0.88;
    this.camera.updateProjectionMatrix();

    // 5. OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.minZoom = 0.55;
    this.controls.maxZoom = 2.4;
    this.controls.minPolarAngle = 0.25;
    this.controls.maxPolarAngle = Math.PI / 2.25;
    this.controls.target.set(0.5, 0.8, 0.5);
    this.controls.addEventListener('start', () => {
      // Cancel scripted camera transition when user interacts manually
      this.transitionActive = false;
    });

    // 6. Procedural Textures & Shared Materials
    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    this.textures = createProceduralTextures(maxAniso);
    this.mats = createSharedMaterials(this.textures, this.isSoftwareGl);

    // 7. Build Lighting, Ground Campus, Factory Architecture, Props & Beacons
    this.setupLighting();
    this.buildOutdoorCampus();
    this.buildFactoryStructure();
    this.populateFactoryInteriorAndVehicles();
    this.buildTargetBeacons();
    this.buildSawdustParticles();

    // Pre-warm shaders on hardware GPUs
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // 8. Bind DOM Events
    this.bindEvents();

    // 9. Start animation loop
    this.lastTime = performance.now();
    this.tick();
  }

  public setMarkersContainer(el: HTMLElement | null): void {
    this.markersContainer = el;
  }

  public setMode(mode: 'title' | 'playing'): void {
    this.mode = mode;
    this.controls.enabled = mode === 'playing';
    if (mode === 'playing') {
      this.focusZone('office');
    }
  }

  public focusZone(zone: CameraZoneId): void {
    const preset = CAMERA_PRESETS[zone];
    this.goalTarget.copy(preset.target);
    this.goalCameraPos.copy(preset.target).add(preset.offset);
    this.goalZoom = preset.zoom;
    this.transitionActive = true;
  }

  public setShowRoof(show: boolean): void {
    this.roofVisibleTarget = show;
  }

  public updateHotspotStates(active: HotspotId[], completed: HotspotId[]): void {
    this.activeTargets = new Set(active);
    this.completedTargets = new Set(completed);
  }

  public triggerStockOpnameScan(): void {
    this.scanTimer = 1.7;
  }

  private setupLighting(): void {
    // Cool Sky / Warm Earth Hemisphere Fill
    const hemi = new THREE.HemisphereLight(0xdceeff, 0x7c6f60, 0.85);
    hemi.position.set(0, 40, 0);
    this.scene.add(hemi);

    // Warm Sunlight Directional Key Light with tight shadow frustum
    const sun = new THREE.DirectionalLight(0xfff4e0, 1.95);
    sun.position.set(24, 34, 18);
    sun.castShadow = !this.isSoftwareGl;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 5;
    sun.shadow.camera.far = 95;
    const d = 28;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.025;
    this.scene.add(sun);

    // Cool Rim / Backlight to separate architectural edges & wood grain
    const rim = new THREE.DirectionalLight(0x93c5fd, 0.55);
    rim.position.set(-25, 18, -22);
    this.scene.add(rim);
  }

  private buildOutdoorCampus(): void {
    // Expansive soft-green natural terrain extending into fog
    const grassMat = new THREE.MeshStandardMaterial({
      color: 0x7c9872,
      roughness: 0.94,
      metalness: 0.0,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), grassMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Concrete Industrial Courtyard Apron
    const apronMat = new THREE.MeshStandardMaterial({
      color: 0xb9c0c7,
      roughness: 0.88,
      metalness: 0.04,
    });
    const apron = new THREE.Mesh(new THREE.BoxGeometry(56, 0.08, 34), apronMat);
    apron.position.set(0, 0.02, 0.5);
    apron.receiveShadow = true;
    this.scene.add(apron);

    // Paved Asphalt Access Roads (Left Receiving Lane, Right Expedition Lane, Front Connector)
    const roadMat = new THREE.MeshStandardMaterial({
      map: this.textures.asphaltRoad,
      roughness: 0.86,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const leftRoad = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 48), roadMat);
    leftRoad.rotation.x = -Math.PI / 2;
    leftRoad.position.set(-22.5, 0.07, 4);
    leftRoad.receiveShadow = true;

    const rightRoad = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 48), roadMat);
    rightRoad.rotation.x = -Math.PI / 2;
    rightRoad.position.set(22.5, 0.07, 4);
    rightRoad.receiveShadow = true;

    const frontRoad = new THREE.Mesh(new THREE.PlaneGeometry(90, 7.5), roadMat);
    frontRoad.rotation.x = -Math.PI / 2;
    frontRoad.rotation.z = Math.PI / 2;
    frontRoad.position.set(0, 0.065, 19.5);
    frontRoad.receiveShadow = true;

    this.scene.add(leftRoad, rightRoad, frontRoad);

    // Perimeter Steel Fence along back & sides
    const fenceMat = this.mats.steelDark;
    const postGeo = new THREE.BoxGeometry(0.14, 1.8, 0.14);
    const railGeo = new THREE.BoxGeometry(4.0, 0.08, 0.06);
    for (let x = -28; x <= 28; x += 4) {
      const p = new THREE.Mesh(postGeo, fenceMat);
      p.position.set(x, 0.9, -16.2);
      p.castShadow = true;
      this.scene.add(p);
      if (x < 28) {
        const r1 = new THREE.Mesh(railGeo, fenceMat);
        r1.position.set(x + 2, 1.45, -16.2);
        const r2 = new THREE.Mesh(railGeo, fenceMat);
        r2.position.set(x + 2, 0.75, -16.2);
        this.scene.add(r1, r2);
      }
    }

    // Instanced Perimeter Trees (>32 stylized composite trees: trunk + layered foliage)
    const treeCoords: [number, number][] = [];
    for (let x = -34; x <= 34; x += 6.2) {
      treeCoords.push([x + ((x * 7) % 2) * 0.8, -19.5 - (Math.abs(x) % 3)]);
    }
    for (let z = -14; z <= 14; z += 5.8) {
      treeCoords.push([-30.5 - (Math.abs(z) % 2), z]);
      treeCoords.push([30.5 + (Math.abs(z) % 2), z]);
    }
    for (let x = -28; x <= 28; x += 8.5) {
      if (Math.abs(x) > 5) {
        treeCoords.push([x, 26.5]);
      }
    }

    const count = treeCoords.length;
    const trunkGeo = new THREE.CylinderGeometry(0.16, 0.24, 1.8, 8);
    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x6b4423,
      roughness: 0.9,
    });
    const canopyGeo = new THREE.DodecahedronGeometry(1.45, 1);
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.82,
    });

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
    const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, count);
    trunks.castShadow = !this.isSoftwareGl;
    canopies.castShadow = !this.isSoftwareGl;
    canopies.receiveShadow = true;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    treeCoords.forEach(([tx, tz], i) => {
      const s = 0.85 + ((i * 37) % 30) / 100; // +-15% scale variation
      dummy.position.set(tx, 0.9 * s, tz);
      dummy.scale.set(s, s, s);
      dummy.rotation.y = i * 1.1;
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tx, 2.35 * s, tz);
      dummy.scale.set(s * 1.05, s * 0.95, s * 1.05);
      dummy.updateMatrix();
      canopies.setMatrixAt(i, dummy.matrix);

      // Natural foliage tint variation
      const hue = 0.28 + ((i * 19) % 10) * 0.006;
      const sat = 0.36 + ((i * 13) % 10) * 0.015;
      const lit = 0.32 + ((i * 11) % 10) * 0.014;
      color.setHSL(hue, sat, lit);
      canopies.setColorAt(i, color);
    });
    trunks.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
    trunks.computeBoundingSphere();
    canopies.computeBoundingSphere();

    this.scene.add(trunks, canopies);
  }

  private buildFactoryStructure(): void {
    const floorY = 0.36;

    // 1. Concrete Foundation Plinth (34 x 20)
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.88,
      metalness: 0.05,
    });
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(34.4, floorY, 20.4), plinthMat);
    plinth.position.set(0, floorY / 2, 0);
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    this.scene.add(plinth);

    // 2. Main Factory Epoxy Floor Plane (Offset +0.01 above plinth to avoid Z-fighting)
    const floorMat = new THREE.MeshStandardMaterial({
      map: this.textures.factoryFloor,
      roughness: 0.62,
      metalness: 0.06,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const factoryFloor = new THREE.Mesh(new THREE.PlaneGeometry(34, 20), floorMat);
    factoryFloor.rotation.x = -Math.PI / 2;
    factoryFloor.position.set(0, floorY + 0.01, 0);
    factoryFloor.receiveShadow = true;
    this.scene.add(factoryFloor);

    // 3. Accounting Office Warm Oak Parquet Floor (Top-Left Corner: X -16.8..-7.5, Z -9.8..-1.8)
    const parquetMat = new THREE.MeshStandardMaterial({
      map: this.textures.officeParquet,
      roughness: 0.52,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const officeFloor = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 8.0), parquetMat);
    officeFloor.rotation.x = -Math.PI / 2;
    officeFloor.position.set(-12.1, floorY + 0.028, -5.8);
    officeFloor.receiveShadow = true;
    this.scene.add(officeFloor);

    // 4. Exterior Cutaway Walls (Back Wall Z = -10, Left Wall X = -17)
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.82,
      metalness: 0.04,
    });
    const wallLowerMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.72,
      metalness: 0.18,
    });

    // Back Wall (with dado rail & architectural I-beam columns)
    const backWallLower = new THREE.Mesh(new THREE.BoxGeometry(34.2, 1.3, 0.35), wallLowerMat);
    backWallLower.position.set(0, floorY + 0.65, -10.0);
    backWallLower.castShadow = true;
    backWallLower.receiveShadow = true;
    const backWallUpper = new THREE.Mesh(new THREE.BoxGeometry(34.2, 3.3, 0.3), wallMat);
    backWallUpper.position.set(0, floorY + 2.95, -10.0);
    backWallUpper.castShadow = true;
    backWallUpper.receiveShadow = true;
    this.scene.add(backWallLower, backWallUpper);

    // Left Wall (with wide receiving bay opening for raw material trucks!)
    const leftWallOffice = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.6, 8.6), wallMat);
    leftWallOffice.position.set(-17.0, floorY + 2.3, -5.7);
    leftWallOffice.castShadow = true;
    leftWallOffice.receiveShadow = true;

    const leftWallPierFront = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.6, 2.2), wallLowerMat);
    leftWallPierFront.position.set(-17.0, floorY + 2.3, 8.9);
    leftWallPierFront.castShadow = true;

    const leftHeader = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.15, 9.6), wallLowerMat);
    leftHeader.position.set(-17.0, floorY + 4.02, 3.2);
    leftHeader.castShadow = true;
    this.scene.add(leftWallOffice, leftWallPierFront, leftHeader);

    // Structural Steel I-Beam Columns along back wall & zone dividers
    const colGeo = new THREE.BoxGeometry(0.32, 4.75, 0.32);
    for (let x = -17; x <= 17; x += 8.5) {
      const col = new THREE.Mesh(colGeo, this.mats.steelDark);
      col.position.set(x, floorY + 2.375, -9.85);
      col.castShadow = true;
      this.scene.add(col);
    }

    // Main Signboard "PT. SEKAR JAGAD" mounted high on back facade
    const signMat = new THREE.MeshStandardMaterial({
      map: this.textures.signBoardMain,
      roughness: 0.42,
      metalness: 0.15,
    });
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.1, 0.22), signMat);
    signBoard.position.set(0.5, floorY + 5.7, -9.95);
    signBoard.castShadow = true;
    this.scene.add(signBoard);

    // Interior Cutaway Partition Walls (Low architectural height = 2.4 so interior never obscures!)
    // Office Glass Partition (separating Accounting Office from Raw Materials & Cutting)
    const officeGlassFront = new THREE.Mesh(
      new THREE.BoxGeometry(9.4, 2.4, 0.1),
      this.mats.glassPanel,
    );
    officeGlassFront.position.set(-12.1, floorY + 1.2, -1.8);
    const officeFrameFront = new THREE.Mesh(
      new THREE.BoxGeometry(9.5, 0.12, 0.16),
      this.mats.steelDark,
    );
    officeFrameFront.position.set(-12.1, floorY + 2.42, -1.8);

    const officeGlassRight = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 2.4, 8.0),
      this.mats.glassPanel,
    );
    officeGlassRight.position.set(-7.4, floorY + 1.2, -5.8);
    const officeFrameRight = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.12, 8.1),
      this.mats.steelDark,
    );
    officeFrameRight.position.set(-7.4, floorY + 2.42, -5.8);
    this.scene.add(officeGlassFront, officeFrameFront, officeGlassRight, officeFrameRight);

    // Low Partition separating Raw Materials Warehouse (X = -5.4) from Production Floor (with wide doorway)
    const div1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.2, 5.2), wallMat);
    div1.position.set(-5.4, floorY + 1.1, 7.2);
    div1.castShadow = true;
    div1.receiveShadow = true;
    this.scene.add(div1);

    // Low Partition separating Production Floor (X = 9.4) from Finished Goods Warehouse (with wide pass-through)
    const div2Back = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.2, 4.4), wallMat);
    div2Back.position.set(9.4, floorY + 1.1, -7.6);
    div2Back.castShadow = true;
    const div2Front = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.2, 4.4), wallMat);
    div2Front.position.set(9.4, floorY + 1.1, 7.6);
    div2Front.castShadow = true;
    this.scene.add(div2Back, div2Front);

    // Loading Dock Edge Hazard Bumper & Ramp on Right Side (X = 17.0, Z = 2..8.5)
    const hazMat = new THREE.MeshStandardMaterial({
      map: this.textures.hazardStripes,
      roughness: 0.65,
    });
    const dockBumper = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 7.2), hazMat);
    dockBumper.position.set(17.15, floorY - 0.12, 4.2);
    this.scene.add(dockBumper);

    const dockPlatform = new THREE.Mesh(new THREE.BoxGeometry(2.2, floorY, 7.4), plinthMat);
    dockPlatform.position.set(18.1, floorY / 2, 4.2);
    dockPlatform.receiveShadow = true;
    this.scene.add(dockPlatform);

    // Accounting Office Whiteboard mounted on back wall
    const wbMat = new THREE.MeshStandardMaterial({
      map: this.textures.whiteboard,
      roughness: 0.35,
    });
    const whiteboard = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.85, 0.08), wbMat);
    whiteboard.position.set(-12.4, floorY + 2.35, -9.78);
    this.scene.add(whiteboard);

    // 5. Toggleable Industrial Sawtooth Roof (Exterior Showcase Mode)
    const roofMat = new THREE.MeshStandardMaterial({
      map: this.textures.corrugatedMetal,
      roughness: 0.46,
      metalness: 0.55,
      transparent: true,
      opacity: 0.96,
    });
    const skylightMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.55,
    });

    for (let i = 0; i < 4; i++) {
      const bayX = -12.75 + i * 8.5;
      const slope = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.18, 20.6), roofMat);
      slope.position.set(bayX, floorY + 5.45, 0);
      slope.rotation.z = -0.22;
      slope.castShadow = true;

      const glassBay = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.95, 20.4), skylightMat);
      glassBay.position.set(bayX - 4.25, floorY + 5.55, 0);
      this.roofGroup.add(slope, glassBay);
    }

    this.roofGroup.position.y = 14;
    this.roofGroup.visible = false;
    this.scene.add(this.roofGroup);
  }

  private registerInteractive(
    root: THREE.Object3D,
    kind: 'hotspot' | 'info',
    id: HotspotId | InfoObjectId,
    label: string,
    proxySize: [number, number, number],
    proxyOffset: [number, number, number] = [0, 1.2, 0],
  ): void {
    const proxy = new THREE.Mesh(
      new THREE.BoxGeometry(proxySize[0], proxySize[1], proxySize[2]),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    proxy.position.set(proxyOffset[0], proxyOffset[1], proxyOffset[2]);
    proxy.userData = { kind, id, label, root };
    root.add(proxy);
    this.pickables.push(proxy);
  }

  private populateFactoryInteriorAndVehicles(): void {
    const y0 = 0.37;

    // --- ZONA 0: RUANG KANTOR AKUNTANSI ---
    const officeDesk = buildOfficeDeskGroup(this.mats);
    officeDesk.position.set(-12.6, y0, -5.8);
    this.scene.add(officeDesk);
    this.registerInteractive(
      officeDesk,
      'hotspot',
      'office-desk',
      'Meja Kepala Akuntansi — Kebijakan & KKP',
      [3.2, 2.0, 2.2],
      [0, 1.0, -0.2],
    );

    // Kepala Akuntansi seated/standing behind desk
    const accountant = buildCharacterGroup(this.mats, 'accountant');
    accountant.position.set(-10.1, y0, -7.2);
    accountant.rotation.y = -0.45;
    this.scene.add(accountant);
    this.characters.push({ group: accountant, phase: 0.4, baseY: y0 });

    // Office Filing Cabinets along left wall
    const cabGeo = new THREE.BoxGeometry(0.75, 1.65, 0.72);
    for (let i = 0; i < 3; i++) {
      const cab = new THREE.Mesh(cabGeo, this.mats.steelBrushed);
      cab.position.set(-16.1, y0 + 0.825, -8.3 + i * 0.9);
      cab.castShadow = true;
      cab.receiveShadow = true;
      this.scene.add(cab);
    }

    // --- ZONA 1: GUDANG BAHAN MENTAH & PENERIMAAN ---
    // Interactive #2: Rak Kayu Mahoni (112 good + 8 termite-damaged at bottom)
    const { group: lumberRack, scanLaser } = buildLumberRackGroup(this.mats);
    lumberRack.position.set(-13.2, y0, 2.6);
    this.scene.add(lumberRack);
    this.scanLaser = scanLaser;
    this.registerInteractive(
      lumberRack,
      'hotspot',
      'raw-wood-rack',
      'Rak Kayu Mahoni — Klik untuk Stock Opname Fisik',
      [5.0, 3.4, 2.0],
      [0, 1.7, 0],
    );

    // Interactive #3: Papan Klip Kartu Stok Perpetual (RM-KY01)
    const clipboard = buildClipboardStandGroup(this.mats);
    clipboard.position.set(-10.1, y0, 2.9);
    clipboard.rotation.y = 0.45;
    this.scene.add(clipboard);
    this.registerInteractive(
      clipboard,
      'hotspot',
      'stock-clipboard',
      'Papan Klip — Kartu Stok Perpetual (RM-KY01)',
      [1.2, 2.1, 1.2],
      [0, 1.05, 0],
    );

    // Paint & Thinner Rack (Info interactive)
    const paintRack = buildPaintRackGroup(this.mats);
    paintRack.position.set(-13.4, y0, 6.8);
    this.scene.add(paintRack);
    this.registerInteractive(
      paintRack,
      'info',
      'paint-rack',
      'Rak Bahan Penolong (Cat Melamine & Thinner)',
      [3.8, 2.8, 1.6],
      [0, 1.4, 0],
    );

    // Interactive #4: Meja Kepala Gudang (BKK-12/44 tucked red folder)
    const warehouseDesk = buildWarehouseDeskGroup(this.mats);
    warehouseDesk.position.set(-8.2, y0, 6.8);
    warehouseDesk.rotation.y = -0.35;
    this.scene.add(warehouseDesk);
    this.registerInteractive(
      warehouseDesk,
      'hotspot',
      'warehouse-desk',
      'Meja Kepala Gudang — Nota Kontan & BKK-12/44',
      [2.4, 1.8, 1.5],
      [0, 0.9, 0],
    );

    const warehouseChief = buildCharacterGroup(this.mats, 'warehouse');
    warehouseChief.position.set(-7.1, y0, 5.5);
    warehouseChief.rotation.y = -2.4;
    this.scene.add(warehouseChief);
    this.characters.push({ group: warehouseChief, phase: 1.7, baseY: y0 });

    // Exterior Receiving Vehicles (Left Road)
    const timberTruck = buildTruckGroup(this.mats, 'timber-credit');
    timberTruck.position.set(-22.2, 0.08, 1.8);
    timberTruck.rotation.y = Math.PI / 2;
    this.scene.add(timberTruck);
    this.registerInteractive(
      timberTruck,
      'info',
      'credit-truck',
      'Truk Pemasok Kayu (Jalur Pembelian Kredit)',
      [6.4, 2.6, 2.6],
      [0, 1.3, 0],
    );

    const cashVan = buildTruckGroup(this.mats, 'van-cash');
    cashVan.position.set(-22.2, 0.08, 8.4);
    cashVan.rotation.y = Math.PI / 2;
    this.scene.add(cashVan);
    this.registerInteractive(
      cashVan,
      'info',
      'cash-van',
      'Mobil Box Bahan Penolong (Jalur Pembelian Tunai)',
      [4.8, 2.5, 2.4],
      [0, 1.25, 0],
    );

    // --- ZONA 2: LANTAI PRODUKSI (3 STASIUN KERJA + AREA WIP) ---
    // Stasiun A: Cutting Table Saw
    const { group: tableSaw, blade } = buildTableSawGroup(this.mats);
    tableSaw.position.set(-2.4, y0, -5.2);
    this.scene.add(tableSaw);
    this.sawBlade = blade;
    this.registerInteractive(
      tableSaw,
      'info',
      'cutting-station',
      'Stasiun A: Pemotongan Kayu (Cutting)',
      [3.0, 2.0, 2.2],
      [0, 1.0, 0],
    );

    // Stasiun B: Assembling & WIP Area
    const assembling = buildAssemblingStationGroup(this.mats);
    assembling.position.set(-0.6, y0, 4.0);
    this.scene.add(assembling);
    this.registerInteractive(
      assembling,
      'info',
      'assembling-station',
      'Stasiun B: Perakitan & Area WIP (Assembling)',
      [4.0, 2.2, 3.6],
      [0, 1.1, 0.6],
    );

    // Stasiun C: Spray Booth Enclosure
    const sprayBooth = buildSprayBoothGroup(this.mats);
    sprayBooth.position.set(5.6, y0, -4.6);
    this.scene.add(sprayBooth);

    // Interactive #5: Lemari Setengah Jadi #JOB-105 inside Spray Booth
    const wardrobe105 = buildWardrobeJob105Group(this.mats, this.textures);
    wardrobe105.position.set(5.6, y0, -4.4);
    this.scene.add(wardrobe105);
    this.registerInteractive(
      wardrobe105,
      'hotspot',
      'wip-wardrobe',
      'Lemari Setengah Jadi #JOB-105 — Job Cost Sheet',
      [2.8, 2.6, 1.6],
      [0, 1.3, 0],
    );

    // Interactive #6: Mandor Ruang Finishing standing right outside Spray Booth
    const foreman = buildCharacterGroup(this.mats, 'foreman');
    foreman.position.set(2.8, y0, -1.3);
    foreman.rotation.y = 0.55;
    this.scene.add(foreman);
    this.characters.push({ group: foreman, phase: 2.9, baseY: y0 });
    this.registerInteractive(
      foreman,
      'hotspot',
      'finishing-foreman',
      'Mandor Ruang Finishing — Bukti Permintaan Bahan (MRF-105)',
      [1.4, 2.2, 1.4],
      [0, 1.1, 0],
    );

    // --- ZONA 3: GUDANG BARANG JADI & EKSPEDISI (LOADING DOCK) ---
    const finishedGoods = buildFinishedGoodsCluster(this.mats);
    finishedGoods.position.set(13.0, y0, -3.2);
    this.scene.add(finishedGoods);
    this.registerInteractive(
      finishedGoods,
      'info',
      'finished-crates',
      'Gudang Barang Jadi (Produk Lolos QC & Kemasan)',
      [4.6, 2.2, 4.4],
      [0, 1.1, 0],
    );

    // Interactive #7: Meja Petugas Logistik + Officer at Loading Dock
    const logisticsDesk = buildLogisticsDeskGroup(this.mats);
    logisticsDesk.position.set(13.6, y0, 6.2);
    this.scene.add(logisticsDesk);
    this.registerInteractive(
      logisticsDesk,
      'hotspot',
      'logistics-desk',
      'Meja Petugas Logistik — Faktur SI-2026/104 & Surat Jalan DO-104',
      [2.8, 2.2, 2.2],
      [0, 1.1, 0],
    );

    const logisticsOfficer = buildCharacterGroup(this.mats, 'logistics');
    logisticsOfficer.position.set(13.6, y0, 4.8);
    logisticsOfficer.rotation.y = 0.1;
    this.scene.add(logisticsOfficer);
    this.characters.push({ group: logisticsOfficer, phase: 4.1, baseY: y0 });

    // Exterior Expedition Truck B-9021-SJ at Loading Dock (FOB Destination)
    const expTruck = buildTruckGroup(this.mats, 'expedition-fob');
    expTruck.position.set(22.2, 0.08, 4.4);
    expTruck.rotation.y = -Math.PI / 2;
    this.scene.add(expTruck);
    this.expeditionTruck = expTruck;
    this.registerInteractive(
      expTruck,
      'info',
      'expedition-truck',
      'Truk Ekspedisi B-9021-SJ (Pengiriman #JOB-104 FOB Destination)',
      [6.4, 3.1, 2.6],
      [0, 1.5, 0],
    );
  }

  private buildTargetBeacons(): void {
    const ringGeo = new THREE.RingGeometry(1.15, 1.45, 32);
    const chevronGeo = new THREE.ConeGeometry(0.32, 0.56, 4);

    HOTSPOT_METAS.forEach((meta) => {
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(meta.anchor.x, 0.43, meta.anchor.z);

      const chevronMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.65,
        roughness: 0.25,
      });
      const chevron = new THREE.Mesh(chevronGeo, chevronMat);
      chevron.rotation.x = Math.PI;
      chevron.position.set(meta.anchor.x, meta.anchor.y + 0.6, meta.anchor.z);

      this.scene.add(ring, chevron);
      this.beaconMap.set(meta.id, {
        ring,
        chevron,
        baseAnchor: meta.anchor.clone(),
      });
    });
  }

  private buildSawdustParticles(): void {
    const count = 42;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = -2.4 + (Math.random() - 0.5) * 1.4;
      positions[i * 3 + 1] = 1.3 + Math.random() * 1.2;
      positions[i * 3 + 2] = -5.2 + (Math.random() - 0.5) * 1.4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xe6c391,
      size: 0.14,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const pts = new THREE.Points(geo, mat);
    this.sawdustPoints = pts;
    this.sawdustPositions = positions;
    this.scene.add(pts);
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;

    window.addEventListener('resize', this.onResize);
    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('pointermove', this.onPointerMove);
    dom.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('webglcontextlost', this.onContextLost);
    dom.addEventListener('webglcontextrestored', this.onContextRestored);
  }

  private onResize = (): void => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const aspect = w / Math.max(h, 1);
    this.camera.left = (-this.frustumSize * aspect) / 2;
    this.camera.right = (this.frustumSize * aspect) / 2;
    this.camera.top = this.frustumSize / 2;
    this.camera.bottom = -this.frustumSize / 2;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private updateNormalizedMouse(e: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private onPointerDown = (e: PointerEvent): void => {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (this.mode !== 'playing') return;
    const now = performance.now();
    if (now - this.lastHoverCheck < 45) return; // Throttled hover raycast
    this.lastHoverCheck = now;

    this.updateNormalizedMouse(e);
    this.raycaster.setFromCamera(_mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickables, false);

    if (hits.length > 0) {
      const hitObj = hits[0].object;
      if (this.hoveredObj !== hitObj) {
        this.hoveredObj = hitObj;
        this.renderer.domElement.style.cursor = 'pointer';
        this.callbacks.onHoverChange?.(hitObj.userData.label as string);
      }
    } else if (this.hoveredObj) {
      this.hoveredObj = null;
      this.renderer.domElement.style.cursor = 'grab';
      this.callbacks.onHoverChange?.(null);
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (this.mode !== 'playing') return;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    // Ignore orbit/pan drags
    if (Math.hypot(dx, dy) > 7) return;

    this.updateNormalizedMouse(e);
    this.raycaster.setFromCamera(_mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickables, false);
    if (hits.length > 0) {
      const data = hits[0].object.userData;
      if (data.kind === 'hotspot') {
        this.callbacks.onSelectHotspot(data.id as HotspotId);
      } else if (data.kind === 'info') {
        this.callbacks.onSelectInfoObject(data.id as InfoObjectId);
      }
    }
  };

  private onContextLost = (e: Event): void => {
    e.preventDefault();
    this.callbacks.onContextLost?.(true);
  };

  private onContextRestored = (): void => {
    this.callbacks.onContextLost?.(false);
  };

  private updateProjectedMarkers(): void {
    if (!this.markersContainer) return;
    const showMarkers = this.mode === 'playing' && !this.roofVisibleTarget;
    this.markersContainer.style.opacity = showMarkers ? '1' : '0';
    if (!showMarkers) return;

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    const children = this.markersContainer.children;
    for (let i = 0; i < children.length; i++) {
      const el = children[i] as HTMLElement;
      const id = el.dataset.hotspotId as HotspotId | undefined;
      if (!id) continue;
      const meta = HOTSPOT_METAS.find((m) => m.id === id);
      if (!meta) continue;

      _proj.copy(meta.anchor);
      _proj.project(this.camera);

      const sx = ((_proj.x + 1) * 0.5) * width;
      const sy = ((-_proj.y + 1) * 0.5) * height;

      const inBounds = sx > 40 && sx < width - 40 && sy > 55 && sy < height - 95;
      el.style.visibility = inBounds ? 'visible' : 'hidden';
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || !gl.fenceSync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed) return;

    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.elapsed += dt;

    // 1. Title screen atmospheric camera orbit vs Playing damped transitions
    if (this.mode === 'title') {
      const angle = this.elapsed * 0.14 + Math.PI / 4;
      const radius = 36;
      this.camera.position.set(
        Math.cos(angle) * radius,
        24 + Math.sin(this.elapsed * 0.35) * 1.2,
        Math.sin(angle) * radius,
      );
      this.controls.target.set(0.5, 0.8, 0.5);
      this.camera.zoom = THREE.MathUtils.damp(this.camera.zoom, 0.88, 3, dt);
      this.camera.lookAt(this.controls.target);
      this.camera.updateProjectionMatrix();
    } else {
      if (this.transitionActive) {
        const lambda = 5.5;
        _targetPos.copy(this.controls.target);
        _targetPos.x = THREE.MathUtils.damp(_targetPos.x, this.goalTarget.x, lambda, dt);
        _targetPos.y = THREE.MathUtils.damp(_targetPos.y, this.goalTarget.y, lambda, dt);
        _targetPos.z = THREE.MathUtils.damp(_targetPos.z, this.goalTarget.z, lambda, dt);
        this.controls.target.copy(_targetPos);

        _camGoal.copy(this.camera.position);
        _camGoal.x = THREE.MathUtils.damp(_camGoal.x, this.goalCameraPos.x, lambda, dt);
        _camGoal.y = THREE.MathUtils.damp(_camGoal.y, this.goalCameraPos.y, lambda, dt);
        _camGoal.z = THREE.MathUtils.damp(_camGoal.z, this.goalCameraPos.z, lambda, dt);
        this.camera.position.copy(_camGoal);

        this.camera.zoom = THREE.MathUtils.damp(this.camera.zoom, this.goalZoom, lambda, dt);
        this.camera.updateProjectionMatrix();

        if (
          this.controls.target.distanceTo(this.goalTarget) < 0.05 &&
          this.camera.position.distanceTo(this.goalCameraPos) < 0.08 &&
          Math.abs(this.camera.zoom - this.goalZoom) < 0.01
        ) {
          this.transitionActive = false;
        }
      }
      this.controls.update();
    }

    // 2. Smooth Industrial Roof Cutaway Lift
    const targetRoofProgress = this.roofVisibleTarget ? 0 : 1;
    this.roofLiftProgress = THREE.MathUtils.damp(
      this.roofLiftProgress,
      targetRoofProgress,
      6.5,
      dt,
    );
    this.roofGroup.position.y = this.roofLiftProgress * 12;
    this.roofGroup.visible = this.roofLiftProgress < 0.96;

    // 3. Ambient Industrial Animations
    if (this.sawBlade) {
      this.sawBlade.rotation.x += dt * 14;
    }

    if (this.sawdustPoints && this.sawdustPositions) {
      const posAttr = this.sawdustPoints.geometry.attributes
        .position as THREE.BufferAttribute;
      for (let i = 0; i < 42; i++) {
        let py = this.sawdustPositions[i * 3 + 1] + dt * 0.42;
        if (py > 2.6) py = 1.25;
        this.sawdustPositions[i * 3 + 1] = py;
      }
      posAttr.needsUpdate = true;
    }

    for (let i = 0; i < this.characters.length; i++) {
      const c = this.characters[i];
      c.group.position.y = c.baseY + Math.sin(this.elapsed * 2.2 + c.phase) * 0.025;
    }

    if (this.expeditionTruck) {
      // Subtle idling vibration on engine
      this.expeditionTruck.position.y = 0.08 + Math.sin(this.elapsed * 22) * 0.008;
    }

    // 4. Stock Opname Laser Scan Sweep Animation
    if (this.scanLaser) {
      const mat = this.scanLaser.material as THREE.MeshBasicMaterial;
      if (this.scanTimer > 0) {
        this.scanTimer = Math.max(0, this.scanTimer - dt);
        const p = 1 - this.scanTimer / 1.7;
        this.scanLaser.position.y = 0.25 + Math.sin(p * Math.PI * 2) * 1.4 + 1.4;
        mat.opacity = 0.55 * Math.sin(p * Math.PI);
      } else {
        mat.opacity = 0;
      }
    }

    // 5. Guided Target Beacons (Golden active beacon / Emerald completed / Subtle standby)
    this.beaconMap.forEach((b, id) => {
      const isActive = this.activeTargets.has(id);
      const isDone = this.completedTargets.has(id);
      const ringMat = b.ring.material as THREE.MeshBasicMaterial;
      const chevMat = b.chevron.material as THREE.MeshStandardMaterial;

      if (this.mode === 'title' || this.roofVisibleTarget) {
        b.ring.visible = false;
        b.chevron.visible = false;
        return;
      }

      if (isActive && !isDone) {
        b.ring.visible = true;
        b.chevron.visible = true;
        ringMat.color.setHex(0xf59e0b);
        const s = 1 + Math.sin(this.elapsed * 4.2) * 0.14;
        b.ring.scale.set(s, s, 1);
        ringMat.opacity = 0.72 + Math.sin(this.elapsed * 4.2) * 0.22;

        b.chevron.position.y = b.baseAnchor.y + 0.55 + Math.sin(this.elapsed * 4.2) * 0.22;
        b.chevron.rotation.y += dt * 2.1;
        chevMat.color.setHex(0xfbbf24);
        chevMat.emissive.setHex(0xd97706);
      } else if (isDone) {
        b.ring.visible = true;
        b.chevron.visible = false;
        ringMat.color.setHex(0x10b981);
        b.ring.scale.set(0.85, 0.85, 1);
        ringMat.opacity = 0.42;
      } else {
        b.ring.visible = false;
        b.chevron.visible = false;
      }
    });

    // 6. Render & sync projected HTML labels
    this.renderer.render(this.scene, this.camera);
    this.updateProjectedMarkers();

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    const dom = this.renderer.domElement;
    window.removeEventListener('resize', this.onResize);
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointermove', this.onPointerMove);
    dom.removeEventListener('pointerup', this.onPointerUp);
    dom.removeEventListener('webglcontextlost', this.onContextLost);
    dom.removeEventListener('webglcontextrestored', this.onContextRestored);

    this.controls.dispose();
    this.textures.dispose();
    this.mats.dispose();
    this.envRT?.dispose();

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
      }
    });

    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
