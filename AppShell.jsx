import { useState, useEffect, useRef } from 'react'
import { useAuth }     from '../hooks/useAuth'
import { usePresence } from '../hooks/usePresence'
import { useFriends, useCircles, useCallHistory } from '../hooks/useData'

const NAV = [
  { id: 'home',    icon: '◎',  label: 'Home'    },
  { id: 'free',    icon: '👥', label: "Who's Free" },
  { id: 'circles', icon: '⬡',  label: 'Circles' },
  { id: 'history', icon: '↺',  label: 'History' },
]

export default function AppShell() {
  const { user, logOut }                         = useAuth()
  const { isFree, secondsLeft, toggle }          = usePresence(user?.uid)
  const { friends, freeFriends }                 = useFriends(user?.uid)
  const { circles, createCircle, inviteFriend }  = useCircles(user?.uid)
  const { history, logCall }                     = useCallHistory(user?.uid)

  const [screen,     setScreen]     = useState('home')
  const [callTarget, setCallTarget] = useState(null)
  const [callType,   setCallType]   = useState('voice')
  const [callSecs,   setCallSecs]   = useState(0)
  const callRef = useRef(null)

  useEffect(() => {
    if (callTarget) {
      callRef.current = setInterval(() => setCallSecs(s => s + 1), 1000)
    } else {
      clearInterval(callRef.current)
      setCallSecs(0)
    }
    return () => clearInterval(callRef.current)
  }, [callTarget])

  const fmt = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  const startCall = (friend, type) => {
    setCallTarget(friend)
    setCallType(type)
    setScreen('call')
  }

  const endCall = () => {
    if (callTarget) {
      logCall({ callType, participants: [user.uid, callTarget.uid], durationSeconds: callSecs })
    }
    setCallTarget(null)
    setScreen('free')
  }

  const name = user?.name || user?.displayName || 'You'
  const avatar = user?.avatar || name.slice(0, 2).toUpperCase()

  return (
    <div style={{
      fontFamily: 'var(--font-body)',
      background: 'var(--bg)',
      minHeight: '100vh',
      display: 'flex', flexDirection: 'column',
      maxWidth: 430, margin: '0 auto',
      position: 'relative',
    }}>
      <style>{`
        .nc-card {
          display: flex; align-items: center; gap: 12px;
          padding: 14px 16px; border-radius: 16px;
          background: var(--surface); border: 1px solid var(--border);
          margin-bottom: 10px; cursor: pointer;
          transition: background 0.15s, border-color 0.15s;
        }
        .nc-card:hover { background: rgba(255,255,255,0.07); border-color: rgba(255,255,255,0.14); }
        .nc-avatar {
          width: 44px; height: 44px; border-radius: 14px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          font-size: 12px; font-weight: 800;
        }
        .nc-nav { display: flex; justify-content: space-around; padding: 12px 0 22px;
          background: rgba(4,6,13,0.96); border-top: 1px solid var(--border);
          position: sticky; bottom: 0; backdrop-filter: blur(20px); }
        .nc-nav-btn {
          display: flex; flex-direction: column; align-items: center; gap: 4px;
          background: none; border: none; color: rgba(255,255,255,0.3);
          cursor: pointer; padding: 6px 14px; border-radius: 12px;
          transition: color 0.15s, background 0.15s; font-family: inherit;
        }
        .nc-nav-btn:hover { background: rgba(255,255,255,0.04); }
        .nc-nav-btn.active { color: var(--green); }
        .nc-screen { animation: ncFade 0.22s ease forwards; }
        @keyframes ncFade { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        @keyframes ncRing {
          0% { transform: scale(1); opacity: 0.7; }
          100% { transform: scale(1.65); opacity: 0; }
        }
      `}</style>

      {/* ── HOME ── */}
      {screen === 'home' && (
        <div className="nc-screen" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '52px 24px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.08em', marginBottom: 4 }}>NOWCHAT</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 34, letterSpacing: '0.02em' }}>Hey, {name.split(' ')[0]} 👋</div>
            </div>
            <button onClick={logOut} style={{
              background: 'none', border: '1px solid var(--border)', color: 'var(--muted)',
              padding: '6px 14px', borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: 'pointer',
            }}>Sign out</button>
          </div>

          {/* Status pill */}
          <div style={{ padding: '0 24px 28px' }}>
            <div style={{
              padding: '11px 16px', borderRadius: 14,
              background: isFree ? 'rgba(34,211,122,0.07)' : 'var(--surface)',
              border: `1px solid ${isFree ? 'rgba(34,211,122,0.25)' : 'var(--border)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <span style={{ fontSize: 13, color: isFree ? 'var(--green)' : 'var(--muted)' }}>
                {isFree ? `🟢 Visible to circles · ${fmt(secondsLeft)} left` : '🔴 Invisible · tap to go free'}
              </span>
              {isFree && <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--green)', background: 'rgba(34,211,122,0.1)', padding: '2px 8px', borderRadius: 99 }}>LIVE</span>}
            </div>
          </div>

          {/* Big button */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36, paddingBottom: 24 }}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {isFree && [1,2,3].map(i => (
                <div key={i} style={{
                  position: 'absolute',
                  width: 200 + i*60, height: 200 + i*60,
                  borderRadius: '50%', border: '1.5px solid rgba(34,211,122,0.18)',
                  animation: `ncRing 2.4s ease-out ${i*0.55}s infinite`,
                  pointerEvents: 'none',
                }} />
              ))}
              <button
                onClick={() => toggle()}
                style={{
                  width: 200, height: 200, borderRadius: '50%', border: 'none',
                  cursor: 'pointer', display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: 8,
                  position: 'relative', zIndex: 2, transition: 'transform 0.15s',
                  background: isFree
                    ? 'linear-gradient(145deg, #22d37a, #0fa854)'
                    : 'linear-gradient(145deg, #1a2035, #0d1525)',
                  boxShadow: isFree
                    ? '0 0 60px rgba(34,211,122,0.4), 0 20px 60px rgba(0,0,0,0.5)'
                    : '0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.07)',
                }}
              >
                <span style={{ fontSize: 44 }}>{isFree ? '🟢' : '💤'}</span>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, letterSpacing: '0.05em', color: isFree ? '#fff' : 'rgba(255,255,255,0.45)' }}>
                  {isFree ? "I'M FREE" : 'TAP TO GO FREE'}
                </span>
                {isFree && <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', fontWeight: 600 }}>Expires in {fmt(secondsLeft)}</span>}
              </button>
            </div>

            {/* Free friends preview */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', fontWeight: 700, letterSpacing: '0.06em', marginBottom: 12 }}>FREE RIGHT NOW</div>
              {freeFriends.length === 0 ? (
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>No one free yet — invite friends!</div>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    {freeFriends.slice(0, 5).map((f, i) => (
                      <div key={f.uid} style={{
                        width: 38, height: 38, borderRadius: 12,
                        background: `hsl(${i*60},55%,32%)`, border: '2px solid var(--bg)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 10, fontWeight: 800, color: '#fff',
                        marginLeft: i > 0 ? -10 : 0, position: 'relative', zIndex: 10 - i,
                      }}>{f.avatar}</div>
                    ))}
                  </div>
                  <div onClick={() => setScreen('free')} style={{ fontSize: 13, color: 'var(--green)', fontWeight: 600, marginTop: 10, cursor: 'pointer' }}>
                    {freeFriends.length} friend{freeFriends.length > 1 ? 's' : ''} available → See who
                  </div>
                </>
              )}
            </div>
          </div>

          <nav className="nc-nav">
            {NAV.map(n => (
              <button key={n.id} className={`nc-nav-btn ${screen === n.id ? 'active' : ''}`} onClick={() => setScreen(n.id)}>
                <span style={{ fontSize: 18 }}>{n.icon}</span>
                <span style={{ fontSize: 10, fontWeight: 700 }}>{n.label}</span>
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* ── WHO'S FREE ── */}
      {screen === 'free' && (
        <div className="nc-screen" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '52px 24px 18px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.08em', marginBottom: 6 }}>LIVE NOW</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 34, letterSpacing: '0.02em' }}>Who's Free</div>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>{freeFriends.length} friend{freeFriends.length !== 1 ? 's' : ''} available</div>
          </div>

          <div style={{ flex: 1, padding: '0 20px', overflowY: 'auto' }}>
            {freeFriends.length > 0 && <>
              <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--green)', letterSpacing: '0.08em', marginBottom: 10 }}>● FREE NOW</div>
              {freeFriends.map(f => (
                <div key={f.uid} className="nc-card">
                  <div className="nc-avatar" style={{ background: 'rgba(34,211,122,0.12)', border: '1px solid rgba(34,211,122,0.3)', color: 'var(--green)' }}>{f.avatar}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>{f.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{f.mood}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => startCall(f, 'voice')} style={{ width: 36, height: 36, borderRadius: 10, border: 'none', background: 'rgba(34,211,122,0.1)', color: 'var(--green)', cursor: 'pointer', fontSize: 16 }}>📞</button>
                    <button onClick={() => startCall(f, 'video')} style={{ width: 36, height: 36, borderRadius: 10, border: 'none', background: 'rgba(99,179,237,0.1)', color: '#63b3ed', cursor: 'pointer', fontSize: 16 }}>📹</button>
                  </div>
                </div>
              ))}
            </>}

            {friends.filter(f => f.status !== 'free').length > 0 && <>
              <div style={{ fontSize: 10, fontWeight: 800, color: 'rgba(255,255,255,0.2)', letterSpacing: '0.08em', margin: '18px 0 10px' }}>○ BUSY</div>
              {friends.filter(f => f.status !== 'free').map(f => (
                <div key={f.uid} className="nc-card" style={{ opacity: 0.45, cursor: 'default' }}>
                  <div className="nc-avatar" style={{ background: 'var(--surface)', color: 'var(--muted)' }}>{f.avatar}</div>
                  <div><div style={{ fontWeight: 700, fontSize: 15 }}>{f.name}</div><div style={{ fontSize: 12, color: 'rgba(255,255,255,0.2)', marginTop: 2 }}>Not available {f.mood}</div></div>
                </div>
              ))}
            </>}

            {friends.length === 0 && (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--muted)' }}>
                <div style={{ fontSize: 40, marginBottom: 14 }}>👥</div>
                <div style={{ fontWeight: 700, marginBottom: 6 }}>No friends yet</div>
                <div style={{ fontSize: 13 }}>Create a circle and invite people to join NowChat</div>
              </div>
            )}
          </div>

          <nav className="nc-nav">
            {NAV.map(n => (
              <button key={n.id} className={`nc-nav-btn ${screen === n.id ? 'active' : ''}`} onClick={() => setScreen(n.id)}>
                <span style={{ fontSize: 18 }}>{n.icon}</span>
                <span style={{ fontSize: 10, fontWeight: 700 }}>{n.label}</span>
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* ── ACTIVE CALL ── */}
      {screen === 'call' && callTarget && (
        <div className="nc-screen" style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'space-between',
          background: 'linear-gradient(180deg, #0a1f12 0%, var(--bg) 60%)',
          padding: '80px 32px 60px',
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: 100, height: 100, borderRadius: 28, margin: '0 auto 20px',
              background: 'rgba(34,211,122,0.1)', border: '2px solid rgba(34,211,122,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22, fontWeight: 800, color: 'var(--green)',
            }}>{callTarget.avatar}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, letterSpacing: '0.04em', marginBottom: 4 }}>{callTarget.name}</div>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 10 }}>{callType === 'video' ? 'Video call' : 'Voice call'}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 52, color: 'var(--green)', letterSpacing: '0.04em' }}>{fmt(callSecs)}</div>
          </div>

          <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end', height: 36 }}>
            {[14,22,30,18,28,12,24,20,16].map((h, i) => (
              <div key={i} style={{ width: 4, height: h, borderRadius: 2, background: 'var(--green)', opacity: 0.7 + (i % 3) * 0.1 }} />
            ))}
          </div>

          <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
            {[['🔇', 'rgba(255,255,255,0.07)', 56], ['🔊', 'rgba(255,255,255,0.07)', 56], ['📵', '#ef4444', 68], ['📷', 'rgba(255,255,255,0.07)', 56]].map(([icon, bg, size]) => (
              <button key={icon} onClick={icon === '📵' ? endCall : undefined} style={{
                width: size, height: size, borderRadius: '50%', border: 'none',
                background: bg, fontSize: size === 68 ? 26 : 20, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>{icon}</button>
            ))}
          </div>
        </div>
      )}

      {/* ── CIRCLES ── */}
      {screen === 'circles' && (
        <div className="nc-screen" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '52px 24px 18px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.08em', marginBottom: 6 }}>GROUPS</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 34, letterSpacing: '0.02em' }}>Your Circles</div>
          </div>

          <div style={{ flex: 1, padding: '0 20px', overflowY: 'auto' }}>
            {circles.map((c, i) => (
              <div key={c.id} className="nc-card" style={{ cursor: 'default' }}>
                <div style={{
                  width: 46, height: 46, borderRadius: 14, flexShrink: 0,
                  background: `hsl(${i*90+120},45%,18%)`, border: `1px solid hsl(${i*90+120},45%,32%)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
                }}>{c.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{c.members?.length || 0} members</div>
                </div>
              </div>
            ))}

            <button
              onClick={() => {
                const name = prompt('Circle name?')
                const emoji = prompt('Pick an emoji')
                if (name) createCircle({ name, emoji: emoji || '🔵' })
              }}
              style={{
                width: '100%', padding: 16, borderRadius: 16, border: '1px dashed rgba(255,255,255,0.1)',
                background: 'none', color: 'rgba(255,255,255,0.3)', fontSize: 14, fontWeight: 700,
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 4,
              }}
            >+ New Circle</button>

            <div style={{
              marginTop: 20, padding: '14px 16px', borderRadius: 14,
              background: 'rgba(34,211,122,0.04)', border: '1px solid rgba(34,211,122,0.12)',
            }}>
              <div style={{ fontSize: 12, color: 'var(--green)', fontWeight: 700, marginBottom: 4 }}>💡 How circles work</div>
              <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.6 }}>
                When you go free, only circle members get notified. Share your invite link to add friends.
              </div>
            </div>
          </div>

          <nav className="nc-nav">
            {NAV.map(n => (
              <button key={n.id} className={`nc-nav-btn ${screen === n.id ? 'active' : ''}`} onClick={() => setScreen(n.id)}>
                <span style={{ fontSize: 18 }}>{n.icon}</span>
                <span style={{ fontSize: 10, fontWeight: 700 }}>{n.label}</span>
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* ── HISTORY ── */}
      {screen === 'history' && (
        <div className="nc-screen" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '52px 24px 18px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.08em', marginBottom: 6 }}>RECENT</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 34, letterSpacing: '0.02em' }}>Your Calls</div>
          </div>

          <div style={{ flex: 1, padding: '0 24px', overflowY: 'auto' }}>
            {history.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--muted)' }}>
                <div style={{ fontSize: 40, marginBottom: 14 }}>📞</div>
                <div style={{ fontWeight: 700, marginBottom: 6 }}>No calls yet</div>
                <div style={{ fontSize: 13 }}>Go free and see who joins!</div>
              </div>
            ) : (
              history.map((h, i) => (
                <div key={h.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 0', borderBottom: '1px solid var(--border)',
                }}>
                  <div className="nc-avatar" style={{ background: `hsl(${i*70},50%,18%)`, color: `hsl(${i*70},60%,65%)`, border: `1px solid hsl(${i*70},50%,30%)` }}>
                    {h.participants?.find(p => p !== user?.uid)?.slice(0, 2).toUpperCase() || '??'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{h.callType === 'video' ? '📹' : '📞'} {h.callType} call</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                      {h.startedAt?.toDate?.()?.toLocaleString?.() || 'Recent'}
                    </div>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: h.callType === 'video' ? '#63b3ed' : 'var(--green)' }}>
                    {Math.floor((h.durationSeconds || 0) / 60)}m {(h.durationSeconds || 0) % 60}s
                  </div>
                </div>
              ))
            )}
          </div>

          <nav className="nc-nav">
            {NAV.map(n => (
              <button key={n.id} className={`nc-nav-btn ${screen === n.id ? 'active' : ''}`} onClick={() => setScreen(n.id)}>
                <span style={{ fontSize: 18 }}>{n.icon}</span>
                <span style={{ fontSize: 10, fontWeight: 700 }}>{n.label}</span>
              </button>
            ))}
          </nav>
        </div>
      )}
    </div>
  )
}
