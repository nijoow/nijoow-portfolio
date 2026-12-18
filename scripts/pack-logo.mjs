// The particle sampler needs only triangle positions. Keep the source GLB intact.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const source = readFileSync('public/3D/nijoowPurple.glb');
const end = 20 + source.readUInt32LE(12);
const { accessors, bufferViews, meshes } = JSON.parse(
  source.toString('utf8', 20, end),
);
const primitive = meshes[0].primitives[0];
function attribute(index, componentType, type, ArrayType, size) {
  const accessor = accessors[index];
  const view = bufferViews[accessor.bufferView];
  if (
    accessor.componentType !== componentType ||
    accessor.type !== type ||
    view.byteStride
  ) {
    throw new Error('Unexpected logo vertex format');
  }
  const start =
    source.byteOffset +
    end +
    8 +
    (view.byteOffset ?? 0) +
    (accessor.byteOffset ?? 0);
  return new ArrayType(source.buffer, start, accessor.count * size);
}
const positions = attribute(
  primitive.attributes.POSITION,
  5126,
  'VEC3',
  Float32Array,
  3,
);
const triangles = attribute(primitive.indices, 5123, 'SCALAR', Uint16Array, 1);
const vertices = new Map();
const unique = [];
const indices = triangles.map((index) => {
  const xyz = positions.slice(index * 3, index * 3 + 3);
  const key = xyz.join(',');
  if (!vertices.has(key)) {
    vertices.set(key, vertices.size);
    unique.push(...xyz);
  }
  return vertices.get(key);
});
const bytes = Buffer.concat([
  Buffer.from(new Uint32Array([unique.length]).buffer),
  Buffer.from(new Float32Array(unique).buffer),
  Buffer.from(indices.buffer),
]);
const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
const name = 'nijoow-' + hash + '.bin';
writeFileSync('public/3D/' + name, bytes);
console.log(name, bytes.length);
