import { hh, camAt, shotAt } from "../src/videos/kelinci/story";

const f = 2337;
const id = shotAt(f).id;
const cam = camAt(id, f);
const cx = 57.8, cz = 9.5, spread = 1.5, seed = 3, n = 10;
console.log("shot", id, "cam", cam.pos.map((v) => +v.toFixed(2)), "look", cam.look.map((v) => +v.toFixed(2)), "fov", cam.fov.toFixed(1));
for (let i = 0; i < n; i++) {
  const a = hh(i + seed, 2) * Math.PI * 2, r = Math.sqrt(hh(i + seed, 4)) * spread;
  const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r * 0.7;
  const d = Math.hypot(x - cam.pos[0], z - cam.pos[2]);
  const near = 1 - Math.min(1, d / 8);
  console.log(i, "x", x.toFixed(2), "z", z.toFixed(2), "dist", d.toFixed(2), "scale", (0.75 + 0.55 * hh(i, 7) + 0.9 * near).toFixed(2));
}
