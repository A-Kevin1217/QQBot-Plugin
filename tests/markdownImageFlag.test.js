import test from 'node:test'
import assert from 'node:assert/strict'
import { prepareMarkdownImages } from '../Model/markdownImage.js'

function captureAdapter () {
  const calls = []
  return {
    calls,
    async makeMarkdownImage (data, input, summary, options) {
      calls.push({ input, options })
      return { des: '', url: '' }
    }
  }
}

test('图片段标记 compress: false 会传给 makeMarkdownImage', async () => {
  const adapter = captureAdapter()
  const image = { type: 'image', file: Buffer.from('x'), data: { compress: false } }
  await prepareMarkdownImages(adapter, { self_id: '1' }, [image])
  assert.equal(adapter.calls.length, 1)
  assert.equal(adapter.calls[0].options.compress, false)
})

test('未标记时 options.compress 为 true', async () => {
  const adapter = captureAdapter()
  const image = { type: 'image', file: Buffer.from('x') }
  await prepareMarkdownImages(adapter, { self_id: '1' }, [image])
  assert.equal(adapter.calls[0].options.compress, true)
})

test('data-only 段上的 compress: false 也不会被丢掉', async () => {
  const adapter = captureAdapter()
  const image = { type: 'image', data: { file: 'a.png', compress: false } }
  await prepareMarkdownImages(adapter, { self_id: '1' }, [image])
  assert.equal(adapter.calls[0].options.compress, false)
})
