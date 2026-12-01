import * as THREE from 'three';

export interface ProceduralTextures {
  factoryFloor: THREE.CanvasTexture;
  officeParquet: THREE.CanvasTexture;
  mahoganyWood: THREE.CanvasTexture;
  damagedWood: THREE.CanvasTexture;
  corrugatedMetal: THREE.CanvasTexture;
  asphaltRoad: THREE.CanvasTexture;
  hazardStripes: THREE.CanvasTexture;
  whiteboard: THREE.CanvasTexture;
  jobTag105: THREE.CanvasTexture;
  signBoardMain: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  const created: THREE.Texture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    created.push(t);
    return t;
  };

  // 1. Factory Epoxy Floor with painted safety zones, walkways, and production arrows
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = 2048;
  floorCanvas.height = 1024;
  const fctx = floorCanvas.getContext('2d')!;

  // Base polished concrete
  fctx.fillStyle = '#c8ced4';
  fctx.fillRect(0, 0, 2048, 1024);

  // Subtle concrete tile grid & speckle noise
  fctx.strokeStyle = 'rgba(71, 85, 105, 0.14)';
  fctx.lineWidth = 2;
  for (let x = 0; x <= 2048; x += 64) {
    fctx.beginPath();
    fctx.moveTo(x, 0);
    fctx.lineTo(x, 1024);
    fctx.stroke();
  }
  for (let y = 0; y <= 1024; y += 64) {
    fctx.beginPath();
    fctx.moveTo(0, y);
    fctx.lineTo(2048, y);
    fctx.stroke();
  }

  // Zone color washes (subtle architectural floor epoxy coding)
  // Coordinates map X: -17..17 -> 0..2048 (60.235 px/unit), Z: -10..10 -> 0..1024 (51.2 px/unit)
  const toX = (wx: number) => ((wx + 17) / 34) * 2048;
  const toY = (wz: number) => ((wz + 10) / 20) * 1024;

  // Zona 1: Gudang Bahan Mentah (X: -16.8 to -5.5, Z: -1.5 to 9.6)
  fctx.fillStyle = 'rgba(180, 140, 96, 0.14)';
  fctx.fillRect(toX(-16.6), toY(-1.5), toX(-5.5) - toX(-16.6), toY(9.6) - toY(-1.5));

  // Zona 2: Lantai Produksi (X: -5.2 to 9.2, Z: -9.6 to 9.6)
  fctx.fillStyle = 'rgba(56, 102, 130, 0.13)';
  fctx.fillRect(toX(-5.2), toY(-9.6), toX(9.2) - toX(-5.2), toY(9.6) - toY(-9.6));

  // Area WIP highlight rectangle inside Production
  fctx.fillStyle = 'rgba(217, 119, 6, 0.12)';
  fctx.fillRect(toX(-4.6), toY(0.5), toX(3.8) - toX(-4.6), toY(8.4) - toY(0.5));
  fctx.strokeStyle = '#d97706';
  fctx.lineWidth = 6;
  fctx.setLineDash([18, 12]);
  fctx.strokeRect(toX(-4.6), toY(0.5), toX(3.8) - toX(-4.6), toY(8.4) - toY(0.5));
  fctx.setLineDash([]);

  // Zona 3: Barang Jadi & Loading Dock (X: 9.5 to 16.6, Z: -9.6 to 9.6)
  fctx.fillStyle = 'rgba(16, 120, 90, 0.11)';
  fctx.fillRect(toX(9.5), toY(-9.6), toX(16.6) - toX(9.5), toY(9.6) - toY(-9.6));

  // Safety walkway borders (industrial safety yellow)
  fctx.strokeStyle = '#eab308';
  fctx.lineWidth = 7;
  fctx.strokeRect(toX(-16.4), toY(-1.3), toX(-5.7) - toX(-16.4), toY(9.3) - toY(-1.3));
  fctx.strokeRect(toX(9.7), toY(-9.2), toX(16.3) - toX(9.7), toY(9.3) - toY(-9.2));

  // Painted floor workflow arrows (Linear Left -> Right production flow)
  const drawFloorArrow = (wx1: number, wz1: number, wx2: number, wz2: number, color: string) => {
    const x1 = toX(wx1);
    const y1 = toY(wz1);
    const x2 = toX(wx2);
    const y2 = toY(wz2);
    const angle = Math.atan2(y2 - y1, x2 - x1);
    fctx.save();
    fctx.strokeStyle = color;
    fctx.fillStyle = color;
    fctx.lineWidth = 10;
    fctx.beginPath();
    fctx.moveTo(x1, y1);
    fctx.lineTo(x2, y2);
    fctx.stroke();
    fctx.translate(x2, y2);
    fctx.rotate(angle);
    fctx.beginPath();
    fctx.moveTo(0, 0);
    fctx.lineTo(-24, -14);
    fctx.lineTo(-24, 14);
    fctx.closePath();
    fctx.fill();
    fctx.restore();
  };

  drawFloorArrow(-7.0, 2.0, -4.6, -3.5, 'rgba(217, 119, 6, 0.72)');
  drawFloorArrow(-2.2, -1.8, -1.6, 2.2, 'rgba(30, 64, 175, 0.62)');
  drawFloorArrow(1.5, 3.6, 5.2, -1.8, 'rgba(30, 64, 175, 0.62)');
  drawFloorArrow(7.8, -3.0, 11.0, -3.0, 'rgba(5, 150, 105, 0.72)');
  drawFloorArrow(13.0, -1.0, 13.0, 4.5, 'rgba(5, 150, 105, 0.72)');

  // Stenciled Zone Floor Labels
  fctx.fillStyle = 'rgba(30, 41, 59, 0.52)';
  fctx.font = '700 28px sans-serif';
  fctx.textAlign = 'center';
  fctx.fillText('ZONA 1 · GUDANG BAHAN MENTAH', toX(-11.2), toY(8.8));
  fctx.fillText('STASIUN A · CUTTING', toX(-2.5), toY(-8.6));
  fctx.fillText('STASIUN B · ASSEMBLING & AREA WIP', toX(-0.5), toY(8.9));
  fctx.fillText('STASIUN C · FINISHING', toX(5.6), toY(-8.6));
  fctx.fillText('ZONA 3 · BARANG JADI & DOCK', toX(13.0), toY(8.8));

  const factoryFloor = track(finalizeColorTexture(floorCanvas, maxAnisotropy));

  // 2. Warm Oak Parquet for Accounting Office
  const parquetCanvas = document.createElement('canvas');
  parquetCanvas.width = 512;
  parquetCanvas.height = 512;
  const pctx = parquetCanvas.getContext('2d')!;
  pctx.fillStyle = '#c49a6c';
  pctx.fillRect(0, 0, 512, 512);
  const plankH = 32;
  for (let row = 0; row < 16; row++) {
    const offset = (row % 2) * 64;
    for (let col = -1; col < 5; col++) {
      const shade = 175 + ((row * 17 + col * 31) % 28);
      pctx.fillStyle = `rgb(${shade}, ${Math.round(shade * 0.77)}, ${Math.round(shade * 0.52)})`;
      pctx.fillRect(col * 128 + offset, row * plankH, 126, plankH - 2);
      // Subtle grain lines
      pctx.strokeStyle = 'rgba(92, 58, 30, 0.18)';
      pctx.lineWidth = 1;
      for (let g = 4; g < plankH - 4; g += 7) {
        pctx.beginPath();
        pctx.moveTo(col * 128 + offset, row * plankH + g);
        pctx.lineTo(col * 128 + offset + 126, row * plankH + g);
        pctx.stroke();
      }
    }
  }
  const officeParquet = track(finalizeColorTexture(parquetCanvas, maxAnisotropy, 3, 2));

  // 3. Mahogany Wood Grain (Healthy Grade A)
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 512;
  woodCanvas.height = 256;
  const wctx = woodCanvas.getContext('2d')!;
  wctx.fillStyle = '#8b4a2b';
  wctx.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 3) {
    const v = Math.sin(y * 0.14) * 14 + Math.cos(y * 0.05) * 8;
    wctx.fillStyle = `rgb(${135 + v}, ${72 + v * 0.55}, ${42 + v * 0.3})`;
    wctx.fillRect(0, y, 512, 3);
  }
  const mahoganyWood = track(finalizeColorTexture(woodCanvas, maxAnisotropy));

  // 4. Termite-Damaged / Moisture-Weathered Wood Grain (8 damaged planks)
  const dmgCanvas = document.createElement('canvas');
  dmgCanvas.width = 512;
  dmgCanvas.height = 256;
  const dctx = dmgCanvas.getContext('2d')!;
  dctx.fillStyle = '#47362b';
  dctx.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 4) {
    const v = Math.sin(y * 0.2) * 10;
    dctx.fillStyle = `rgb(${68 + v}, ${54 + v * 0.7}, ${44 + v * 0.6})`;
    dctx.fillRect(0, y, 512, 4);
  }
  // Dark moisture patches & termite boreholes
  for (let i = 0; i < 45; i++) {
    const rx = (i * 97) % 512;
    const ry = (i * 53) % 256;
    dctx.fillStyle = i % 3 === 0 ? 'rgba(30, 48, 32, 0.45)' : 'rgba(20, 14, 10, 0.75)';
    dctx.beginPath();
    dctx.arc(rx, ry, i % 3 === 0 ? 18 : 4, 0, Math.PI * 2);
    dctx.fill();
  }
  const damagedWood = track(finalizeColorTexture(dmgCanvas, maxAnisotropy));

  // 5. Corrugated Industrial Metal Wall/Roof
  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = 512;
  metalCanvas.height = 512;
  const mctx = metalCanvas.getContext('2d')!;
  for (let x = 0; x < 512; x += 16) {
    const grad = mctx.createLinearGradient(x, 0, x + 16, 0);
    grad.addColorStop(0, '#cfd6df');
    grad.addColorStop(0.5, '#e8edf2');
    grad.addColorStop(1, '#aeb8c4');
    mctx.fillStyle = grad;
    mctx.fillRect(x, 0, 16, 512);
  }
  const corrugatedMetal = track(finalizeColorTexture(metalCanvas, maxAnisotropy, 4, 2));

  // 6. Asphalt Road with Crisp Dashed Divider
  const asphaltCanvas = document.createElement('canvas');
  asphaltCanvas.width = 512;
  asphaltCanvas.height = 512;
  const actx = asphaltCanvas.getContext('2d')!;
  actx.fillStyle = '#3c434d';
  actx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4000; i++) {
    const gx = (i * 73) % 512;
    const gy = (i * 137) % 512;
    const shade = 52 + (i % 24);
    actx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 8})`;
    actx.fillRect(gx, gy, 2, 2);
  }
  actx.fillStyle = '#e2e8f0';
  actx.fillRect(14, 0, 10, 512);
  actx.fillRect(488, 0, 10, 512);
  actx.fillStyle = '#facc15';
  for (let y = 20; y < 512; y += 96) {
    actx.fillRect(250, y, 12, 52);
  }
  const asphaltRoad = track(finalizeColorTexture(asphaltCanvas, maxAnisotropy, 1, 5));

  // 7. Loading Dock Hazard Stripes
  const hazCanvas = document.createElement('canvas');
  hazCanvas.width = 256;
  hazCanvas.height = 64;
  const hctx = hazCanvas.getContext('2d')!;
  hctx.fillStyle = '#f59e0b';
  hctx.fillRect(0, 0, 256, 64);
  hctx.fillStyle = '#1e293b';
  for (let x = -64; x < 320; x += 48) {
    hctx.beginPath();
    hctx.moveTo(x, 0);
    hctx.lineTo(x + 24, 0);
    hctx.lineTo(x + 56, 64);
    hctx.lineTo(x + 32, 64);
    hctx.closePath();
    hctx.fill();
  }
  const hazardStripes = track(finalizeColorTexture(hazCanvas, maxAnisotropy, 3, 1));

  // 8. Accounting Office Whiteboard
  const wbCanvas = document.createElement('canvas');
  wbCanvas.width = 512;
  wbCanvas.height = 256;
  const wbctx = wbCanvas.getContext('2d')!;
  wbctx.fillStyle = '#f8fafc';
  wbctx.fillRect(0, 0, 512, 256);
  wbctx.strokeStyle = '#cbd5e1';
  wbctx.lineWidth = 10;
  wbctx.strokeRect(5, 5, 502, 246);
  wbctx.fillStyle = '#0f172a';
  wbctx.font = '700 24px sans-serif';
  wbctx.fillText('PT. SEKAR JAGAD — AUDIT 31 DES 2026', 26, 48);
  wbctx.fillStyle = '#1e3a8a';
  wbctx.font = '600 18px monospace';
  wbctx.fillText('JOB ORDER COSTING | PERPETUAL INV.', 26, 84);
  wbctx.fillStyle = '#334155';
  wbctx.font = '500 17px monospace';
  wbctx.fillText('1103 Pers. Bahan Baku   Rp144.000.000', 26, 126);
  wbctx.fillText('1104 Pers. WIP (#105)    Rp32.500.000', 26, 156);
  wbctx.fillText('1105 Pers. Barang Jadi   Rp95.000.000', 26, 186);
  wbctx.fillStyle = '#b91c1c';
  wbctx.fillText('FOB DESTINATION · CUT-OFF 31/12/2026', 26, 224);
  const whiteboard = track(finalizeColorTexture(wbCanvas, maxAnisotropy));

  // 9. Hanging Tag #JOB-105
  const tagCanvas = document.createElement('canvas');
  tagCanvas.width = 256;
  tagCanvas.height = 128;
  const tctx = tagCanvas.getContext('2d')!;
  tctx.fillStyle = '#fef08a';
  tctx.fillRect(0, 0, 256, 128);
  tctx.strokeStyle = '#b45309';
  tctx.lineWidth = 8;
  tctx.strokeRect(6, 6, 244, 116);
  tctx.fillStyle = '#78350f';
  tctx.font = '800 40px monospace';
  tctx.textAlign = 'center';
  tctx.fillText('#JOB-105', 128, 66);
  tctx.font = '700 19px sans-serif';
  tctx.fillText('WIP · FINISHING', 128, 102);
  const jobTag105 = track(finalizeColorTexture(tagCanvas, maxAnisotropy));

  // 10. Main Factory Facade Signboard
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 1024;
  signCanvas.height = 192;
  const sctx = signCanvas.getContext('2d')!;
  sctx.fillStyle = '#1b2634';
  sctx.fillRect(0, 0, 1024, 192);
  sctx.fillStyle = '#d97706';
  sctx.fillRect(0, 168, 1024, 24);
  sctx.fillStyle = '#f8fafc';
  sctx.font = '800 66px sans-serif';
  sctx.textAlign = 'center';
  sctx.fillText('PT. SEKAR JAGAD', 512, 86);
  sctx.fillStyle = '#cbd5e1';
  sctx.font = '600 28px sans-serif';
  sctx.fillText('MANUFAKTUR MEBEL KAYU · JOB ORDER COSTING', 512, 138);
  const signBoardMain = track(finalizeColorTexture(signCanvas, maxAnisotropy));

  // 11. Radial Soft Contact Shadow Texture
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const shctx = shadowCanvas.getContext('2d')!;
  const rad = shctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  rad.addColorStop(0, 'rgba(15, 23, 42, 0.52)');
  rad.addColorStop(0.55, 'rgba(15, 23, 42, 0.22)');
  rad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  shctx.fillStyle = rad;
  shctx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);
  contactShadow.needsUpdate = true;
  created.push(contactShadow);

  return {
    factoryFloor,
    officeParquet,
    mahoganyWood,
    damagedWood,
    corrugatedMetal,
    asphaltRoad,
    hazardStripes,
    whiteboard,
    jobTag105,
    signBoardMain,
    contactShadow,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}
