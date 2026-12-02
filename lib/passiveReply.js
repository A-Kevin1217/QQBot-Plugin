/**
 * 被动回复上下文缓存（官方 2026-11-21 更新适配）。
 *
 * 官方规则（2026-11-21 版发送消息接口文档）：
 * - 群消息的 msg_id 现在也可用于单聊消息接口（POST /v2/users/{user_openid}/messages），
 *   即私聊回复该群消息的发送者，要求该用户与机器人为好友关系；
 * - 群消息被动回复有效期 60 分钟、每条最多 5 次；机器人开发者（机器人账号的管理员）
 *   为群主或管理员时提升至 50 次（群内回复与私聊回复共用次数上限）；
 * - 单聊消息被动回复 60 分钟、每条最多 4 次（接口头部口径，见下方常量注释）。
 *
 * 实现思路：按「机器人:用户 openid」缓存该用户最近一条消息的 msg_id 与来源类型，
 * 私聊发送（sendFriendMsg）没有自带被动上下文时回填，把主动发送升级为被动回复；
 * 平台校验失败（次数用尽、非好友等）时沿用 sendRegularMessage 的兜底逻辑，
 * 摘掉上下文转主动消息重发。
 */

/** 群消息被动回复有效期（官方 2026-11-21：5 分钟 → 60 分钟，群内与私聊均适用） */
export const GROUP_PASSIVE_REPLY_TTL_MS = 60 * 60 * 1000

/**
 * 单聊消息被动回复有效期。
 * 单聊接口文档头部明确「被动消息有效时间 60 分钟，每个消息最多回复 4 次」，
 * 与群消息接口同口径；msg_id 字段描述里「5 分钟内有效」是残留旧文案。
 * 即使平台实际仍按 5 分钟校验，过期失败（304103/40034005）也会走兜底转主动重发，安全降级。
 */
export const FRIEND_PASSIVE_REPLY_TTL_MS = 60 * 60 * 1000

/** 按消息来源取被动回复有效期 */
export function passiveReplyTtl(kind) {
  return kind === 'friend' ? FRIEND_PASSIVE_REPLY_TTL_MS : GROUP_PASSIVE_REPLY_TTL_MS
}

/** 缓存键：机器人号:用户 openid */
export function passiveReplyKey(selfId, userId) {
  return `${selfId}:${userId}`
}

/**
 * 记录用户最近一条消息的 msg_id，作为后续私聊被动回复的上下文。
 * 同一用户后到的新消息覆盖旧消息（最新的一条才是合法的被动回复锚点）。
 */
export function rememberPassiveMsgId(cache, { selfId, userId, msgId, kind = 'group', now = Date.now() }) {
  if (!selfId || !userId || !msgId) return null
  const entry = {
    msgId: String(msgId),
    kind,
    time: Number(now) || Date.now(),
    ttl: passiveReplyTtl(kind)
  }
  cache.set(passiveReplyKey(selfId, userId), entry)
  return entry
}

/**
 * 取用户最近一条可用于被动回复的 msg_id；已过有效期则顺手淘汰并返回 undefined。
 * 淘汰走惰性删除，不设定时器。
 */
export function pickPassiveMsgId(cache, { selfId, userId, now = Date.now() }) {
  const entry = cache.get(passiveReplyKey(selfId, userId))
  if (!entry) return undefined
  if (Number(now) - entry.time >= entry.ttl) {
    cache.delete(passiveReplyKey(selfId, userId))
    return undefined
  }
  return entry.msgId
}
