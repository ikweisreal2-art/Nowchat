import { useState, useEffect } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../firebase'

export function useAuth() {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  // Watch auth state on mount
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const snap = await getDoc(doc(db, 'users', fbUser.uid))
        setUser({ uid: fbUser.uid, email: fbUser.email, ...snap.data() })
      } else {
        setUser(null)
      }
      setLoading(false)
    })
    return unsub
  }, [])

  const signUp = async ({ name, email, password }) => {
    setError(null)
    try {
      const { user: fbUser } = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(fbUser, { displayName: name })

      const avatar = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
      await setDoc(doc(db, 'users', fbUser.uid), {
        uid: fbUser.uid,
        name,
        email,
        avatar,
        circles: [],
        createdAt: serverTimestamp(),
      })
      return { ok: true }
    } catch (err) {
      setError(err.message)
      return { ok: false, error: err.message }
    }
  }

  const logIn = async ({ email, password }) => {
    setError(null)
    try {
      await signInWithEmailAndPassword(auth, email, password)
      return { ok: true }
    } catch (err) {
      setError(err.message)
      return { ok: false, error: err.message }
    }
  }

  const logOut = () => signOut(auth)

  return { user, loading, error, signUp, logIn, logOut }
}
