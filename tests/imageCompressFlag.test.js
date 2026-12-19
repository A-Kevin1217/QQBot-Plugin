import test from 'node:test'
import assert from 'node:assert/strict'
import { isImageCompressAllowed } from '../lib/imageCompressFlag.js'

test('未标记的图片段默认允许压缩', () => {
  assert.equal(isImageCompressAllowed({ type: 'image', file: 'a.png' }), true)
  assert.equal(isImageCompressAllowed({ type: 'image', file: 'a.png', data: { summary: '卡片' } }), true)
})

test('段上 compress: false 关闭压缩', () => {
  assert.equal(isImageCompressAllowed({ type: 'image', file: 'a.png', compress: false }), false)
})

test('data.compress: false 关闭压缩', () => {
  assert.equal(isImageCompressAllowed({ type: 'image', file: 'a.png', data: { compress: false } }), false)
})

test('显式 true 仍允许压缩', () => {
  assert.equal(isImageCompressAllowed({ type: 'image', file: 'a.png', compress: true }), true)
  assert.equal(isImageCompressAllowed({ type: 'image', file: 'a.png', data: { compress: true } }), true)
})

test('非对象或空输入按允许处理', () => {
  assert.equal(isImageCompressAllowed(null), true)
  assert.equal(isImageCompressAllowed('a.png'), true)
  assert.equal(isImageCompressAllowed(Buffer.from('x')), true)
})
