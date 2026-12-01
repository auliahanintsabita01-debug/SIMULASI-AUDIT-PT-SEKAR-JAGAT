import * as THREE from 'three';
import type { ProceduralTextures } from './textures';

export interface SharedMaterials {
  steelDark: THREE.MeshStandardMaterial;
  steelBrushed: THREE.MeshStandardMaterial;
  rackOrange: THREE.MeshStandardMaterial;
  mahoganyGood: THREE.MeshStandardMaterial;
  mahoganyDamaged: THREE.MeshStandardMaterial;
  oakLight: THREE.MeshStandardMaterial;
  teakFinished: THREE.MeshPhysicalMaterial;
  paintCanBlue: THREE.MeshStandardMaterial;
  paintCanRed: THREE.MeshStandardMaterial;
  thinnerDrum: THREE.MeshStandardMaterial;
  glassPanel: THREE.MeshPhysicalMaterial;
  tireRubber: THREE.MeshStandardMaterial;
  truckWhite: THREE.MeshStandardMaterial;
  truckAmber: THREE.MeshStandardMaterial;
  truckNavy: THREE.MeshStandardMaterial;
  cardboard: THREE.MeshStandardMaterial;
  paperWhite: THREE.MeshStandardMaterial;
  folderRed: THREE.MeshStandardMaterial;
  safetyYellow: THREE.MeshStandardMaterial;
  skinTone: THREE.MeshStandardMaterial;
  shirtBlue: THREE.MeshStandardMaterial;
  vestOrange: THREE.MeshStandardMaterial;
  pantsDark: THREE.MeshStandardMaterial;
  contactShadowMat: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createSharedMaterials(
  textures: ProceduralTextures,
  isSoftwareGl: boolean,
): SharedMaterials {
  const all: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T): T => {
    all.push(m);
    return m;
  };

  const steelDark = reg(
    new THREE.MeshStandardMaterial({
      color: 0x26313f,
      roughness: 0.42,
      metalness: 0.78,
    }),
  );

  const steelBrushed = reg(
    new THREE.MeshStandardMaterial({
      color: 0xb8c4d0,
      roughness: 0.28,
      metalness: 0.85,
    }),
  );

  const rackOrange = reg(
    new THREE.MeshStandardMaterial({
      color: 0xd95f18,
      roughness: 0.45,
      metalness: 0.35,
    }),
  );

  const mahoganyGood = reg(
    new THREE.MeshStandardMaterial({
      map: textures.mahoganyWood,
      roughness: 0.72,
      metalness: 0.04,
    }),
  );

  const mahoganyDamaged = reg(
    new THREE.MeshStandardMaterial({
      map: textures.damagedWood,
      roughness: 0.94,
      metalness: 0.02,
    }),
  );

  const oakLight = reg(
    new THREE.MeshStandardMaterial({
      color: 0xc99c6b,
      roughness: 0.68,
      metalness: 0.04,
    }),
  );

  const teakFinished = reg(
    new THREE.MeshPhysicalMaterial({
      map: textures.mahoganyWood,
      color: 0xa15a32,
      roughness: 0.24,
      metalness: 0.05,
      clearcoat: 0.75,
      clearcoatRoughness: 0.18,
    }),
  );

  const paintCanBlue = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.3,
      metalness: 0.72,
    }),
  );

  const paintCanRed = reg(
    new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.32,
      metalness: 0.68,
    }),
  );

  const thinnerDrum = reg(
    new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      roughness: 0.38,
      metalness: 0.65,
    }),
  );

  const glassPanel = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      roughness: 0.08,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: isSoftwareGl ? 0.36 : 0.62,
      depthWrite: false,
      ior: 1.5,
    }),
  );

  const tireRubber = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1c2026,
      roughness: 0.88,
      metalness: 0.05,
    }),
  );

  const truckWhite = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.32,
      metalness: 0.18,
    }),
  );

  const truckAmber = reg(
    new THREE.MeshStandardMaterial({
      color: 0xc27022,
      roughness: 0.38,
      metalness: 0.25,
    }),
  );

  const truckNavy = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1e3a5f,
      roughness: 0.36,
      metalness: 0.28,
    }),
  );

  const cardboard = reg(
    new THREE.MeshStandardMaterial({
      color: 0xb88b5a,
      roughness: 0.86,
      metalness: 0.0,
    }),
  );

  const paperWhite = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.82,
      metalness: 0.0,
    }),
  );

  const folderRed = reg(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.62,
      metalness: 0.05,
    }),
  );

  const safetyYellow = reg(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.36,
      metalness: 0.12,
    }),
  );

  const skinTone = reg(
    new THREE.MeshStandardMaterial({
      color: 0xe3b18d,
      roughness: 0.72,
      metalness: 0.02,
    }),
  );

  const shirtBlue = reg(
    new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      roughness: 0.76,
      metalness: 0.04,
    }),
  );

  const vestOrange = reg(
    new THREE.MeshStandardMaterial({
      color: 0xea580c,
      roughness: 0.68,
      metalness: 0.04,
    }),
  );

  const pantsDark = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.85,
      metalness: 0.02,
    }),
  );

  const contactShadowMat = reg(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.48,
    }),
  );

  return {
    steelDark,
    steelBrushed,
    rackOrange,
    mahoganyGood,
    mahoganyDamaged,
    oakLight,
    teakFinished,
    paintCanBlue,
    paintCanRed,
    thinnerDrum,
    glassPanel,
    tireRubber,
    truckWhite,
    truckAmber,
    truckNavy,
    cardboard,
    paperWhite,
    folderRed,
    safetyYellow,
    skinTone,
    shirtBlue,
    vestOrange,
    pantsDark,
    contactShadowMat,
    dispose: () => {
      all.forEach((m) => m.dispose());
    },
  };
}

function addContactShadow(
  parent: THREE.Group,
  mats: SharedMaterials,
  w: number,
  d: number,
): void {
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    mats.contactShadowMat,
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  parent.add(shadow);
}

function enableShadows(group: THREE.Object3D): void {
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      if (mesh.material && (mesh.material as THREE.MeshBasicMaterial).depthWrite !== false) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    }
  });
}

/** Composite Executive Desk + Monitor + Lamp + Binders + Swivel Chair (Accounting Office) */
export function buildOfficeDeskGroup(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.6, 2.4);

  // Tabletop (beveled feel via layered trim)
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 1.3), mats.teakFinished);
  top.position.set(0, 0.82, 0);
  g.add(top);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.04, 1.34), mats.steelDark);
  trim.position.set(0, 0.77, 0);
  g.add(trim);

  // Left & Right Drawer Pedestals
  const pedGeo = new THREE.BoxGeometry(0.62, 0.75, 1.12);
  const leftPed = new THREE.Mesh(pedGeo, mats.mahoganyGood);
  leftPed.position.set(-0.92, 0.375, 0);
  const rightPed = new THREE.Mesh(pedGeo, mats.mahoganyGood);
  rightPed.position.set(0.92, 0.375, 0);
  g.add(leftPed, rightPed);

  // Brushed drawer handles
  const handleGeo = new THREE.BoxGeometry(0.24, 0.03, 0.05);
  [-0.92, 0.92].forEach((px) => {
    [0.24, 0.52].forEach((py) => {
      const h = new THREE.Mesh(handleGeo, mats.steelBrushed);
      h.position.set(px, py, 0.58);
      g.add(h);
    });
  });

  // Desktop Computer Monitor (stand, frame, glowing screen)
  const standBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.04, 0.24),
    mats.steelDark,
  );
  standBase.position.set(-0.2, 0.89, -0.2);
  const standNeck = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.24, 0.06),
    mats.steelDark,
  );
  standNeck.position.set(-0.2, 1.02, -0.25);
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.46, 0.05),
    mats.steelDark,
  );
  bezel.position.set(-0.2, 1.24, -0.2);
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.38), screenMat);
  screen.position.set(-0.2, 1.24, -0.17);
  g.add(standBase, standNeck, bezel, screen);

  // Stacked Audit Binders (KKP) & Brass Desk Lamp
  const binder1 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.48), mats.truckNavy);
  binder1.position.set(0.76, 0.91, -0.1);
  binder1.rotation.y = 0.14;
  const binder2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.46), mats.folderRed);
  binder2.position.set(0.78, 0.985, -0.08);
  binder2.rotation.y = -0.08;
  g.add(binder1, binder2);

  // Desk lamp
  const lampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.13, 0.05, 16),
    mats.steelDark,
  );
  lampBase.position.set(-0.96, 0.895, -0.34);
  const lampStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.46, 10),
    mats.steelBrushed,
  );
  lampStem.position.set(-0.96, 1.12, -0.34);
  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.16, 16),
    mats.safetyYellow,
  );
  lampShade.position.set(-0.88, 1.36, -0.28);
  lampShade.rotation.z = -0.35;
  g.add(lampBase, lampStem, lampShade);

  // Swivel Chair behind desk
  const chairBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.32, 0.08, 12),
    mats.steelDark,
  );
  chairBase.position.set(0, 0.08, -1.05);
  const chairPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.42, 10),
    mats.steelBrushed,
  );
  chairPole.position.set(0, 0.31, -1.05);
  const chairSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.1, 0.56),
    mats.pantsDark,
  );
  chairSeat.position.set(0, 0.54, -1.05);
  const chairBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.64, 0.1),
    mats.pantsDark,
  );
  chairBack.position.set(0, 0.88, -1.3);
  g.add(chairBase, chairPole, chairSeat, chairBack);

  enableShadows(g);
  return g;
}

/** Composite Industrial Lumber Rack with 112 Healthy Mahogany Planks + 8 Termite-Damaged Planks at bottom */
export function buildLumberRackGroup(mats: SharedMaterials): {
  group: THREE.Group;
  scanLaser: THREE.Mesh;
} {
  const g = new THREE.Group();
  addContactShadow(g, mats, 5.2, 2.4);

  const width = 4.6;
  const height = 3.2;
  const depth = 1.6;

  // 4 Steel Uprights + Cross Bracing
  const postGeo = new THREE.BoxGeometry(0.14, height, 0.14);
  const postPositions = [
    [-width / 2, height / 2, -depth / 2],
    [width / 2, height / 2, -depth / 2],
    [-width / 2, height / 2, depth / 2],
    [width / 2, height / 2, depth / 2],
  ];
  postPositions.forEach(([x, y, z]) => {
    const post = new THREE.Mesh(postGeo, mats.steelDark);
    post.position.set(x, y, z);
    g.add(post);
  });

  // 3 Shelf Levels (Orange Pallet Beams)
  const shelfHeights = [0.22, 1.32, 2.38];
  const beamGeo = new THREE.BoxGeometry(width + 0.06, 0.12, 0.1);
  const sideGeo = new THREE.BoxGeometry(0.1, 0.12, depth);

  shelfHeights.forEach((sy) => {
    const frontBeam = new THREE.Mesh(beamGeo, mats.rackOrange);
    frontBeam.position.set(0, sy, depth / 2);
    const backBeam = new THREE.Mesh(beamGeo, mats.rackOrange);
    backBeam.position.set(0, sy, -depth / 2);
    const leftSide = new THREE.Mesh(sideGeo, mats.steelDark);
    leftSide.position.set(-width / 2, sy, 0);
    const rightSide = new THREE.Mesh(sideGeo, mats.steelDark);
    rightSide.position.set(width / 2, sy, 0);
    g.add(frontBeam, backBeam, leftSide, rightSide);
  });

  // Bottom Shelf: 8 Termite-Damaged / Moisture-Ruined Planks (darker, slightly crooked)
  const plankGeo = new THREE.BoxGeometry(4.1, 0.14, 0.24);
  for (let i = 0; i < 8; i++) {
    const row = Math.floor(i / 4);
    const col = i % 4;
    const plank = new THREE.Mesh(plankGeo, mats.mahoganyDamaged);
    plank.position.set(
      (i % 2 === 0 ? -0.04 : 0.05),
      0.36 + row * 0.16,
      -0.44 + col * 0.29,
    );
    plank.rotation.y = (i % 3 - 1) * 0.025;
    g.add(plank);
  }

  // Middle & Top Shelves: Healthy Grade-A Mahogany Planks stacked neatly
  [1.46, 2.52].forEach((baseY) => {
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const plank = new THREE.Mesh(plankGeo, mats.mahoganyGood);
        plank.position.set(0, baseY + row * 0.165, -0.45 + col * 0.3);
        g.add(plank);
      }
    }
  });

  // Animated Stock Opname Scan Plane (hidden until scanning)
  const scanMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const scanLaser = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 1.9), scanMat);
  scanLaser.rotation.x = -Math.PI / 2;
  scanLaser.position.set(0, 0.5, 0);
  g.add(scanLaser);

  enableShadows(g);
  return { group: g, scanLaser };
}

/** Mounted Clipboard Stand beside Wood Rack (Dokumen 3: Kartu Stok RM-KY01) */
export function buildClipboardStandGroup(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 0.9, 0.9);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.32, 0.08, 16),
    mats.steelDark,
  );
  base.position.y = 0.04;
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 1.32, 12),
    mats.steelBrushed,
  );
  pole.position.y = 0.7;

  const board = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.05), mats.mahoganyGood);
  board.position.set(0, 1.38, 0.06);
  board.rotation.x = -0.32;

  const paper = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.6, 0.02), mats.paperWhite);
  paper.position.set(0, 1.39, 0.095);
  paper.rotation.x = -0.32;

  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.07, 0.06), mats.steelBrushed);
  clip.position.set(0, 1.7, 0.01);
  clip.rotation.x = -0.32;

  g.add(base, pole, board, paper, clip);
  enableShadows(g);
  return g;
}

/** Paint & Thinner Rack (Bahan Penolong) */
export function buildPaintRackGroup(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 4.0, 1.8);

  const width = 3.5;
  const height = 2.6;
  const depth = 1.25;

  const postGeo = new THREE.BoxGeometry(0.11, height, 0.11);
  [
    [-width / 2, height / 2, -depth / 2],
    [width / 2, height / 2, -depth / 2],
    [-width / 2, height / 2, depth / 2],
    [width / 2, height / 2, depth / 2],
  ].forEach(([x, y, z]) => {
    const p = new THREE.Mesh(postGeo, mats.steelDark);
    p.position.set(x, y, z);
    g.add(p);
  });

  [0.18, 1.22, 2.08].forEach((sy) => {
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.08, depth),
      mats.steelBrushed,
    );
    shelf.position.set(0, sy, 0);
    g.add(shelf);
  });

  // Bottom shelf: 20L Thinner Drums
  const drumGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.68, 16);
  const capGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.06, 10);
  for (let i = 0; i < 5; i++) {
    const dx = -1.2 + i * 0.6;
    const drum = new THREE.Mesh(drumGeo, mats.thinnerDrum);
    drum.position.set(dx, 0.56, 0);
    const cap = new THREE.Mesh(capGeo, mats.safetyYellow);
    cap.position.set(dx + 0.08, 0.92, 0.05);
    g.add(drum, cap);
  }

  // Upper shelves: Melamine Paint Cans (Blue & Red metallic tins)
  const canGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.38, 14);
  const lidGeo = new THREE.CylinderGeometry(0.165, 0.165, 0.04, 14);
  [1.45, 2.31].forEach((cy, lvl) => {
    for (let i = 0; i < 6; i++) {
      const cx = -1.25 + i * 0.5;
      const can = new THREE.Mesh(
        canGeo,
        (i + lvl) % 2 === 0 ? mats.paintCanBlue : mats.paintCanRed,
      );
      can.position.set(cx, cy, -0.22);
      const lid = new THREE.Mesh(lidGeo, mats.steelBrushed);
      lid.position.set(cx, cy + 0.2, -0.22);
      g.add(can, lid);

      const can2 = new THREE.Mesh(
        canGeo,
        (i + lvl) % 2 === 1 ? mats.paintCanBlue : mats.paintCanRed,
      );
      can2.position.set(cx, cy, 0.24);
      const lid2 = new THREE.Mesh(lidGeo, mats.steelBrushed);
      lid2.position.set(cx, cy + 0.2, 0.24);
      g.add(can2, lid2);
    }
  });

  enableShadows(g);
  return g;
}

/** Warehouse Supervisor Desk with Tucked Red BKK-12/44 Folder */
export function buildWarehouseDeskGroup(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 2.4, 1.6);

  // Steel frame legs
  const legGeo = new THREE.BoxGeometry(0.08, 0.78, 0.08);
  [
    [-0.85, 0.39, -0.45],
    [0.85, 0.39, -0.45],
    [-0.85, 0.39, 0.45],
    [0.85, 0.39, 0.45],
  ].forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeo, mats.steelDark);
    leg.position.set(x, y, z);
    g.add(leg);
  });

  // Oak tabletop
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 1.05), mats.oakLight);
  top.position.set(0, 0.82, 0);
  g.add(top);

  // Tucked Red Folder (BKK-12/44 Cash Voucher) slightly protruding at corner
  const folder = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.36), mats.folderRed);
  folder.position.set(0.42, 0.885, 0.16);
  folder.rotation.y = 0.24;
  const receipt = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.015, 0.26),
    mats.paperWhite,
  );
  receipt.position.set(0.5, 0.915, 0.22);
  receipt.rotation.y = 0.38;
  g.add(folder, receipt);

  // Industrial monitor & barcode scanner dock
  const mon = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.38, 0.06), mats.steelDark);
  mon.position.set(-0.42, 1.12, -0.22);
  const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.12), mats.steelDark);
  monStand.position.set(-0.42, 0.95, -0.24);
  g.add(mon, monStand);

  enableShadows(g);
  return g;
}

/** Stasiun A: Industrial Table Saw (Cutting) with Animated Spinning Saw Blade */
export function buildTableSawGroup(mats: SharedMaterials): {
  group: THREE.Group;
  blade: THREE.Mesh;
} {
  const g = new THREE.Group();
  addContactShadow(g, mats, 3.0, 2.2);

  // Heavy cast-iron cabinet base
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.82, 1.25), mats.truckNavy);
  base.position.set(0, 0.41, 0);
  g.add(base);

  // Brushed cast-steel tabletop
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.09, 1.55), mats.steelBrushed);
  table.position.set(0, 0.86, 0);
  g.add(table);

  // Rip fence guide rail
  const fence = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 1.58), mats.rackOrange);
  fence.position.set(0.52, 0.96, 0);
  g.add(fence);

  // Spinning Circular Saw Blade
  const blade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.03, 24),
    mats.steelBrushed,
  );
  blade.rotation.z = Math.PI / 2;
  blade.position.set(-0.1, 0.95, 0);
  g.add(blade);

  // Yellow Safety Blade Guard
  const guard = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.14, 0.56),
    mats.safetyYellow,
  );
  guard.position.set(-0.1, 1.18, 0.06);
  g.add(guard);

  // Mahogany Plank currently being cut
  const plank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 1.75), mats.mahoganyGood);
  plank.position.set(0.18, 0.95, 0.05);
  g.add(plank);

  // Sawdust Exhaust Tube (TubeGeometry)
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.85, 0.45, -0.35),
    new THREE.Vector3(-1.35, 0.55, -0.55),
    new THREE.Vector3(-1.55, 1.35, -0.55),
    new THREE.Vector3(-1.55, 2.1, -0.55),
  ]);
  const duct = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 20, 0.11, 10, false),
    mats.steelDark,
  );
  g.add(duct);

  enableShadows(g);
  return { group: g, blade };
}

/** Stasiun B: Assembly Workbench & Partial Furniture Frame (WIP Area) */
export function buildAssemblingStationGroup(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 4.4, 3.2);

  // Heavy Timber Workbench
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 1.45), mats.oakLight);
  top.position.set(0, 0.84, 0);
  g.add(top);

  const legGeo = new THREE.BoxGeometry(0.14, 0.82, 0.14);
  [
    [-1.4, 0.41, -0.58],
    [1.4, 0.41, -0.58],
    [-1.4, 0.41, 0.58],
    [1.4, 0.41, 0.58],
  ].forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeo, mats.steelDark);
    leg.position.set(x, y, z);
    g.add(leg);
  });

  // Lower Tool Shelf
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.06, 1.15), mats.mahoganyGood);
  shelf.position.set(0, 0.25, 0);
  g.add(shelf);

  // Partially Assembled Chair/Cabinet Frame on top of Workbench
  const frameGroup = new THREE.Group();
  frameGroup.position.set(-0.4, 0.9, 0);
  const fPostGeo = new THREE.BoxGeometry(0.08, 0.85, 0.08);
  [
    [-0.35, 0.425, -0.25],
    [0.35, 0.425, -0.25],
    [-0.35, 0.425, 0.25],
    [0.35, 0.425, 0.25],
  ].forEach(([x, y, z]) => {
    const p = new THREE.Mesh(fPostGeo, mats.mahoganyGood);
    p.position.set(x, y, z);
    frameGroup.add(p);
  });
  const rail1 = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.07, 0.07), mats.mahoganyGood);
  rail1.position.set(0, 0.82, -0.25);
  const rail2 = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.07, 0.07), mats.mahoganyGood);
  rail2.position.set(0, 0.82, 0.25);
  const clampBar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.05), mats.rackOrange);
  clampBar.position.set(0, 0.6, 0.31);
  frameGroup.add(rail1, rail2, clampBar);
  g.add(frameGroup);

  // Stack of cut WIP wood panels on pallet next to bench
  const pallet = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 1.2), mats.oakLight);
  pallet.position.set(0.7, 0.07, 1.55);
  g.add(pallet);
  for (let i = 0; i < 4; i++) {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.08, 0.95),
      mats.mahoganyGood,
    );
    panel.position.set(0.7, 0.19 + i * 0.1, 1.55);
    panel.rotation.y = (i % 2) * 0.04;
    g.add(panel);
  }

  enableShadows(g);
  return g;
}

/** Stasiun C: Industrial Spray Booth Enclosure (Finishing) */
export function buildSprayBoothGroup(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const w = 5.4;
  const h = 3.1;
  const d = 4.4;

  // Steel Corner Columns & Top Frame
  const colGeo = new THREE.BoxGeometry(0.14, h, 0.14);
  [
    [-w / 2, h / 2, -d / 2],
    [w / 2, h / 2, -d / 2],
    [-w / 2, h / 2, d / 2],
    [w / 2, h / 2, d / 2],
  ].forEach(([x, y, z]) => {
    const col = new THREE.Mesh(colGeo, mats.steelDark);
    col.position.set(x, y, z);
    g.add(col);
  });

  // Back Filter Wall (metallic louvers)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.14), mats.steelBrushed);
  backWall.position.set(0, h / 2, -d / 2);
  g.add(backWall);

  // Side Glass Panels (allows crystal clear isometric view of #JOB-105 inside!)
  const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, h - 0.3, d - 0.2), mats.glassPanel);
  leftGlass.position.set(-w / 2, h / 2, 0);
  const rightGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, h - 0.3, d - 0.2),
    mats.glassPanel,
  );
  rightGlass.position.set(w / 2, h / 2, 0);
  g.add(leftGlass, rightGlass);

  // Top Header Beams & Exhaust Vent Hood
  const topBeamF = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.18, 0.16), mats.rackOrange);
  topBeamF.position.set(0, h, d / 2);
  const topBeamB = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.18, 0.16), mats.steelDark);
  topBeamB.position.set(0, h, -d / 2);
  const topBeamL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, d), mats.steelDark);
  topBeamL.position.set(-w / 2, h, 0);
  const topBeamR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, d), mats.steelDark);
  topBeamR.position.set(w / 2, h, 0);
  const exhaustStack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.45, 0.9, 16),
    mats.steelBrushed,
  );
  exhaustStack.position.set(0, h + 0.45, -d / 2 + 0.5);
  g.add(topBeamF, topBeamB, topBeamL, topBeamR, exhaustStack);

  // Air Compressor Tank inside corner
  const compTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.9, 16),
    mats.paintCanRed,
  );
  compTank.rotation.z = Math.PI / 2;
  compTank.position.set(-1.8, 0.38, -1.5);
  g.add(compTank);

  // Melamine paint cans & thinner buckets used for #JOB-105
  const tinGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.34, 14);
  for (let i = 0; i < 3; i++) {
    const tin = new THREE.Mesh(tinGeo, i === 2 ? mats.thinnerDrum : mats.paintCanBlue);
    tin.position.set(1.75, 0.17, -1.35 + i * 0.42);
    g.add(tin);
  }

  enableShadows(g);
  return g;
}

/** Hero WIP 3-Door Mahogany Wardrobe (#JOB-105) with Visible Hanging Job Tag */
export function buildWardrobeJob105Group(
  mats: SharedMaterials,
  textures: ProceduralTextures,
): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 2.8, 1.5);

  // Plinth base
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.85), mats.mahoganyGood);
  plinth.position.set(0, 0.07, 0);
  g.add(plinth);

  // Main Wardrobe Cabinet Carcass (back + sides + top)
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.16, 2.05, 0.08), mats.mahoganyGood);
  back.position.set(0, 1.16, -0.38);
  const leftSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.05, 0.84), mats.teakFinished);
  leftSide.position.set(-1.06, 1.16, 0);
  const rightSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.05, 0.84), mats.mahoganyGood);
  rightSide.position.set(1.06, 1.16, 0);
  const crown = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 0.94), mats.teakFinished);
  crown.position.set(0, 2.22, 0);
  g.add(back, leftSide, rightSide, crown);

  // Interior shelves (visible because right door is ajar in WIP stage)
  for (let i = 0; i < 3; i++) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.05, 0.72), mats.oakLight);
    sh.position.set(0, 0.65 + i * 0.5, -0.02);
    g.add(sh);
  }

  // 3 Doors (Left & Center varnished/closed, Right door raw wood swung open 35 deg!)
  const doorGeo = new THREE.BoxGeometry(0.68, 1.98, 0.06);
  const doorL = new THREE.Mesh(doorGeo, mats.teakFinished);
  doorL.position.set(-0.69, 1.16, 0.41);
  const doorM = new THREE.Mesh(doorGeo, mats.teakFinished);
  doorM.position.set(0, 1.16, 0.41);

  const doorRPivot = new THREE.Group();
  doorRPivot.position.set(1.02, 1.16, 0.41);
  doorRPivot.rotation.y = 0.62;
  const doorR = new THREE.Mesh(doorGeo, mats.mahoganyGood);
  doorR.position.set(-0.34, 0, 0);
  doorRPivot.add(doorR);
  g.add(doorL, doorM, doorRPivot);

  // Brass door handles
  const handleGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.24, 8);
  [-0.42, 0.28].forEach((hx) => {
    const h = new THREE.Mesh(handleGeo, mats.safetyYellow);
    h.position.set(hx, 1.15, 0.46);
    g.add(h);
  });

  // Prominent Yellow Hanging Job Tag "#JOB-105"
  const tagMat = new THREE.MeshStandardMaterial({
    map: textures.jobTag105,
    roughness: 0.45,
    metalness: 0.05,
  });
  const tagBoard = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.42, 0.03), tagMat);
  tagBoard.position.set(-0.2, 1.65, 0.47);
  g.add(tagBoard);

  enableShadows(g);
  return g;
}

/** Articulated Stylized Composite Worker / Officer Character (Grounded at y=0) */
export function buildCharacterGroup(
  mats: SharedMaterials,
  role: 'accountant' | 'foreman' | 'logistics' | 'warehouse',
): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 0.95, 0.95);

  // Legs
  const legGeo = new THREE.CylinderGeometry(0.095, 0.085, 0.74, 10);
  const leftLeg = new THREE.Mesh(legGeo, mats.pantsDark);
  leftLeg.position.set(-0.13, 0.37, 0);
  const rightLeg = new THREE.Mesh(legGeo, mats.pantsDark);
  rightLeg.position.set(0.13, 0.37, 0);
  g.add(leftLeg, rightLeg);

  // Torso (shirt or safety vest depending on role)
  const torsoMat =
    role === 'foreman'
      ? mats.vestOrange
      : role === 'logistics'
        ? mats.truckNavy
        : role === 'warehouse'
          ? mats.thinnerDrum
          : mats.shirtBlue;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.26), torsoMat);
  torso.position.set(0, 1.02, 0);
  g.add(torso);

  // Arms
  const armGeo = new THREE.CylinderGeometry(0.075, 0.065, 0.5, 10);
  const leftArm = new THREE.Mesh(armGeo, torsoMat);
  leftArm.position.set(-0.31, 0.99, 0.05);
  leftArm.rotation.x = -0.35;
  const rightArm = new THREE.Mesh(armGeo, torsoMat);
  rightArm.position.set(0.31, 0.99, 0.14);
  rightArm.rotation.x = -0.85;
  g.add(leftArm, rightArm);

  // Clipboard held in right hand (for foreman & logistics)
  if (role === 'foreman' || role === 'logistics') {
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.32), mats.mahoganyGood);
    clip.position.set(0.28, 0.96, 0.34);
    clip.rotation.x = 0.25;
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.015, 0.26), mats.paperWhite);
    sheet.position.set(0.28, 0.985, 0.34);
    sheet.rotation.x = 0.25;
    g.add(clip, sheet);
  }

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), mats.skinTone);
  head.position.set(0, 1.5, 0);
  g.add(head);

  // Hardhat for industrial roles or hair cap for office
  if (role !== 'accountant') {
    const helmetMat =
      role === 'foreman'
        ? mats.safetyYellow
        : role === 'logistics'
          ? mats.truckWhite
          : mats.rackOrange;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.205, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      helmetMat,
    );
    dome.position.set(0, 1.54, 0);
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.24, 0.03, 16),
      helmetMat,
    );
    brim.position.set(0, 1.54, 0.03);
    g.add(dome, brim);
  } else {
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      mats.pantsDark,
    );
    hair.position.set(0, 1.53, -0.01);
    g.add(hair);
  }

  enableShadows(g);
  return g;
}

/** Finished Goods Furniture Set (Classic Teak Dining Table + Chairs + Wrapped Crates) */
export function buildFinishedGoodsCluster(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 4.6, 4.2);

  // Classic Teak Dining Table (displaying finished #JOB-104 product style)
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.09, 1.15), mats.teakFinished);
  tableTop.position.set(-0.7, 0.8, -0.8);
  g.add(tableTop);
  const legGeo = new THREE.BoxGeometry(0.09, 0.78, 0.09);
  [
    [-1.62, 0.39, -1.28],
    [0.22, 0.39, -1.28],
    [-1.62, 0.39, -0.32],
    [0.22, 0.39, -0.32],
  ].forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeo, mats.teakFinished);
    leg.position.set(x, y, z);
    g.add(leg);
  });

  // Two Finished Chairs alongside the table
  [-1.15, -0.25].forEach((cx) => {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.45), mats.teakFinished);
    seat.position.set(cx, 0.46, -0.05);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.52, 0.06), mats.teakFinished);
    back.position.set(cx, 0.74, 0.16);
    const cLeg = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.38), mats.mahoganyGood);
    cLeg.position.set(cx, 0.22, -0.05);
    g.add(seat, back, cLeg);
  });

  // Packed Export Cardboard Crates on Pallets
  const cratePositions = [
    [1.2, 0.0, -0.9],
    [1.2, 0.0, 0.7],
    [-0.7, 0.0, 1.25],
  ];
  cratePositions.forEach(([x, , z], idx) => {
    const pallet = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 1.25), mats.oakLight);
    pallet.position.set(x, 0.07, z);
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 1.1), mats.cardboard);
    box.position.set(x, 0.69, z);
    const tape = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 0.14), mats.safetyYellow);
    tape.position.set(x, 1.22, z);
    g.add(pallet, box, tape);
    if (idx === 0) {
      const boxTop = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.75, 0.95), mats.cardboard);
      boxTop.position.set(x, 1.62, z);
      g.add(boxTop);
    }
  });

  enableShadows(g);
  return g;
}

/** Logistics Dispatch Counter at Loading Dock (SI-2026/104 & DO-104) */
export function buildLogisticsDeskGroup(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats, 2.6, 1.6);

  // Counter body
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.96, 0.92), mats.truckNavy);
  body.position.set(0, 0.48, 0);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.08, 1.04), mats.steelBrushed);
  top.position.set(0, 0.98, 0);
  g.add(body, top);

  // Stacked Shipping Manifests & Sales Invoices
  const stack1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.34), mats.paperWhite);
  stack1.position.set(-0.45, 1.09, 0.05);
  const stack2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.32), mats.safetyYellow);
  stack2.position.set(0.15, 1.07, -0.05);
  stack2.rotation.y = 0.12;
  const stamp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.08, 0.14, 12),
    mats.folderRed,
  );
  stamp.position.set(0.68, 1.09, 0.12);
  g.add(stack1, stack2, stamp);

  enableShadows(g);
  return g;
}

/** Composite Commercial Truck Builder (Flatbed Timber Truck, Cash Box Van, or Expedition Box Truck) */
export function buildTruckGroup(
  mats: SharedMaterials,
  variant: 'timber-credit' | 'van-cash' | 'expedition-fob',
): THREE.Group {
  const g = new THREE.Group();
  const isVan = variant === 'van-cash';
  const length = isVan ? 4.4 : 6.0;
  addContactShadow(g, mats, length + 0.8, 2.8);

  // Chassis frame
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.24, 1.75),
    mats.steelDark,
  );
  chassis.position.set(0, 0.56, 0);
  g.add(chassis);

  // Wheels (4 for van, 6 for heavy trucks) with metallic hubcaps
  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.32, 18);
  const hubGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.34, 12);
  const wheelXs = isVan ? [-1.35, 1.35] : [-2.05, -0.95, 1.95];
  wheelXs.forEach((wx) => {
    [-0.92, 0.92].forEach((wz) => {
      const tire = new THREE.Mesh(wheelGeo, mats.tireRubber);
      tire.rotation.x = Math.PI / 2;
      tire.position.set(wx, 0.42, wz);
      const hub = new THREE.Mesh(hubGeo, mats.steelBrushed);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(wx, 0.42, wz);
      g.add(tire, hub);
    });
  });

  // Front Cab
  const cabMat =
    variant === 'timber-credit'
      ? mats.truckAmber
      : variant === 'van-cash'
        ? mats.truckWhite
        : mats.truckNavy;
  const cabX = isVan ? 1.45 : 2.15;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.55, 1.95), cabMat);
  cab.position.set(cabX, 1.45, 0);
  g.add(cab);

  // Windshield & Side Windows
  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.68, 1.65),
    mats.glassPanel,
  );
  windshield.position.set(cabX + 0.76, 1.72, 0);
  const bumper = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.28, 2.04),
    mats.steelBrushed,
  );
  bumper.position.set(cabX + 0.84, 0.72, 0);
  g.add(windshield, bumper);

  // Headlights
  const hlMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 0.7,
    roughness: 0.2,
  });
  [-0.68, 0.68].forEach((hz) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.28), hlMat);
    hl.position.set(cabX + 0.78, 1.0, hz);
    g.add(hl);
  });

  // Cargo Section
  if (variant === 'timber-credit') {
    // Flatbed with mahogany logs strapped down
    const bed = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.16, 2.05), mats.oakLight);
    bed.position.set(-0.85, 0.76, 0);
    g.add(bed);
    const logGeo = new THREE.CylinderGeometry(0.18, 0.18, 3.85, 12);
    for (let row = 0; row < 3; row++) {
      const count = 4 - (row % 2);
      for (let i = 0; i < count; i++) {
        const log = new THREE.Mesh(logGeo, mats.mahoganyGood);
        log.rotation.z = Math.PI / 2;
        log.position.set(
          -0.85,
          1.02 + row * 0.31,
          -((count - 1) * 0.42) / 2 + i * 0.42,
        );
        g.add(log);
      }
    }
    // Side stanchions
    [-2.4, -0.85, 0.7].forEach((sx) => {
      [-0.98, 0.98].forEach((sz) => {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 0.08), mats.steelDark);
        st.position.set(sx, 1.38, sz);
        g.add(st);
      });
    });
  } else if (variant === 'van-cash') {
    // White Box Cargo with Blue Paint-Supply Stripe
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.75, 2.02), mats.truckWhite);
    box.position.set(-0.78, 1.56, 0);
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(2.78, 0.28, 2.05),
      mats.paintCanBlue,
    );
    stripe.position.set(-0.78, 1.48, 0);
    g.add(box, stripe);
  } else {
    // Expedition Box Truck B-9021-SJ (White Cargo Box + Amber Company Stripe)
    const box = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.25, 2.12), mats.truckWhite);
    box.position.set(-0.85, 1.82, 0);
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(4.24, 0.32, 2.15),
      mats.rackOrange,
    );
    stripe.position.set(-0.85, 1.38, 0);
    const trimTop = new THREE.Mesh(
      new THREE.BoxGeometry(4.24, 0.12, 2.15),
      mats.truckNavy,
    );
    trimTop.position.set(-0.85, 2.9, 0);
    g.add(box, stripe, trimTop);
  }

  enableShadows(g);
  return g;
}
