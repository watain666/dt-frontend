// User profiles use circleID in the API. Chores and internal scope objects
// use circleId. Accept the older cached alias without changing the wire DTO.
export const getUserProfileScope = profile => {
  const userId = Number(profile?.id)
  const circleId = Number(profile?.circleID ?? profile?.circleId)
  return Number.isSafeInteger(userId) &&
    userId > 0 &&
    Number.isSafeInteger(circleId) &&
    circleId > 0
    ? { userId, circleId, key: `${userId}:${circleId}` }
    : null
}
