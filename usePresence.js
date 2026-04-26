import { useEffect, useState, useCallback } from 'react'
import { ref, set, onValue, onDisconnect, serverTimestamp } from 'firebase/database'
import { rtdb } from '../firebase'

const FREE_MS = 30 * 60 * 1000 // 30 minutes

export function usePresence(userId) {
  const [isFree,     setIsFree]     = useState(false)
  const [expiresAt,  setExpiresAt]  = useState(null)
  const [mood,       setMoodState]  = useState('😄')

  const presRef = userId ? ref(rtdb, `presence/${userId}`) : null

  // Listen to own presence
  useEffect(() => {
    if (!presRef) return
    const unsub = onValue(presRef, (snap) => {
      const data = snap.val()
      const live = data?.status === 'free' && data?.expiresAt > Date.now()
      setIsFree(live)
      setExpiresAt(live ? data.expiresAt : null)
      setMoodState(data?.mood || '😄')
    })
    return unsub
  }, [userId])

  const goFree = useCallback(async (selectedMood = '😄') => {
    if (!presRef) return
    const expires = Date.now() + FREE_MS
    await set(presRef, {
      status: 'free',
      mood: selectedMood,
      expiresAt: expires,
      updatedAt: serverTimestamp(),
    })
    // Auto-clear if user closes app
    onDisconnect(presRef).set({ status: 'offline', expiresAt: 0 })
  }, [userId])

  const goOffline = useCallback(async () => {
    if (!presRef) return
    await set(presRef, { status: 'offline', expiresAt: 0 })
  }, [userId])

  const toggle = (m) => isFree ? goOffline() : goFree(m)

  const secondsLeft = expiresAt ? Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)) : 0

  return { isFree, secondsLeft, mood, toggle, goFree, goOffline }
}
