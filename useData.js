// ─── useFriends ────────────────────────────────────────────────
import { useEffect, useState } from 'react'
import { ref, onValue } from 'firebase/database'
import { collection, query, where, getDocs } from 'firebase/firestore'
import { rtdb, db } from '../firebase'

export function useFriends(userId) {
  const [friends,     setFriends]     = useState([])
  const [freeFriends, setFreeFriends] = useState([])

  useEffect(() => {
    if (!userId) return
    let presenceUnsubs = []

    const load = async () => {
      // 1. Find all circles this user is in
      const q = query(collection(db, 'circles'), where('members', 'array-contains', userId))
      const circlesSnap = await getDocs(q)

      const memberIds = new Set()
      circlesSnap.forEach(d => d.data().members.forEach(uid => {
        if (uid !== userId) memberIds.add(uid)
      }))

      if (!memberIds.size) return

      // 2. Fetch profiles
      const profiles = {}
      for (const uid of memberIds) {
        const snap = await getDocs(query(collection(db, 'users'), where('uid', '==', uid)))
        snap.forEach(d => (profiles[uid] = d.data()))
      }

      // 3. Subscribe to real-time presence for each
      const liveData = {}
      for (const uid of memberIds) {
        const r = ref(rtdb, `presence/${uid}`)
        const unsub = onValue(r, (snap) => {
          const data = snap.val()
          const free = data?.status === 'free' && data?.expiresAt > Date.now()
          liveData[uid] = {
            ...profiles[uid],
            status: free ? 'free' : 'offline',
            mood:      data?.mood || '🙂',
            expiresAt: data?.expiresAt || 0,
          }
          const all = Object.values(liveData)
          setFriends(all)
          setFreeFriends(all.filter(f => f.status === 'free'))
        })
        presenceUnsubs.push(unsub)
      }
    }

    load()
    return () => presenceUnsubs.forEach(u => u())
  }, [userId])

  return { friends, freeFriends }
}

// ─── useCircles ────────────────────────────────────────────────
import { onSnapshot, addDoc, updateDoc, doc, arrayUnion } from 'firebase/firestore'

export function useCircles(userId) {
  const [circles, setCircles] = useState([])

  useEffect(() => {
    if (!userId) return
    const q = query(collection(db, 'circles'), where('members', 'array-contains', userId))
    const unsub = onSnapshot(q, snap =>
      setCircles(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    )
    return unsub
  }, [userId])

  const createCircle = ({ name, emoji }) =>
    addDoc(collection(db, 'circles'), {
      name, emoji,
      ownerId: userId,
      members: [userId],
      createdAt: new Date(),
    })

  const inviteFriend = (circleId, friendUid) =>
    updateDoc(doc(db, 'circles', circleId), { members: arrayUnion(friendUid) })

  return { circles, createCircle, inviteFriend }
}

// ─── useCallHistory ────────────────────────────────────────────
import { orderBy } from 'firebase/firestore'

export function useCallHistory(userId) {
  const [history, setHistory] = useState([])

  useEffect(() => {
    if (!userId) return
    const q = query(
      collection(db, 'calls'),
      where('participants', 'array-contains', userId),
      orderBy('startedAt', 'desc')
    )
    const unsub = onSnapshot(q, snap =>
      setHistory(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    )
    return unsub
  }, [userId])

  const logCall = ({ callType, participants, durationSeconds }) =>
    addDoc(collection(db, 'calls'), {
      callType, participants, durationSeconds,
      startedAt: new Date(),
    })

  return { history, logCall }
}
