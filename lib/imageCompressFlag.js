/**
 * 图片段上的「允许压缩」标记。
 *
 * 默认允许压缩（保持既有行为）；发送方插件可以按图片 opt-out：
 *   { type: 'image', file, data: { compress: false } }
 * 也可以直接写在段上：
 *   { type: 'image', file, compress: false }
 *
 * 两处任一处显式为 false 即视为不允许压缩；其余取值（未设置 / true）都按允许处理，
 * 这样老插件不写标记时行为完全不变。
 */
export function isImageCompressAllowed (segment) {
  if (!segment || typeof segment !== 'object') return true
  const data = segment.data && typeof segment.data === 'object' ? segment.data : null
  return data?.compress !== false && segment.compress !== false
}
