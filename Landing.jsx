import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

export default function Landing() {
  const [email, setEmail]       = useState('')
  const [submitted, setSubmit]  = useState(false)
  const [count, setCount]       = useState(2400)
  const revealRefs              = useRef([])

  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.style.opacity = '1'; e.target.style.transform = 'translateY(0)'; } })
    }, { threshold: 0.1 })
    revealRefs.current.forEach(el => el && obs.observe(el))
    return () => obs.disconnect()
  }, [])

  const addRef = (el) => { if (el && !revealRefs.current.includes(el)) revealRefs.current.push(el) }

  const handleWaitlist = (e) => {
    e.preventDefault()
    if (!email.includes('@')) return
    // TODO: POST to /api/waitlist or Firebase
    setSubmit(true)
    setCount(c => c + 1)
  }

  const R = ({ children, delay = 0, style = {} }) => (
    <div ref={addRef} style={{ opacity: 0, transform: 'translateY(24px)', transition: `opacity 0.55s ease ${delay}s, transform 0.55s ease ${delay}s`, ...style }}>
      {children}
    </div>
  )

  return (
    <div style={{ fontFamily: 'var(--font-body)', background: 'var(--bg)', color: 'var(--text)' }}>
      <style>{`
        .lnd-btn-primary {
          display:inline-flex;align-items:center;justify-content:center;
          background:var(--green);color:#04060d;font-family:var(--font-body);
          font-weight:800;border:none;cursor:pointer;padding:14px 32px;
          border-radius:99px;font-size:15px;transition:all 0.2s;text-decoration:none;
        }
        .lnd-btn-primary:hover { background:#2de887; transform:translateY(-2px); box-shadow:0 10px 30px var(--green-glow); }
        .lnd-btn-outline {
          display:inline-flex;align-items:center;justify-content:center;
          background:transparent;color:var(--text);font-family:var(--font-body);
          font-weight:700;cursor:pointer;padding:13px 28px;
          border-radius:99px;font-size:15px;transition:all 0.2s;
          border:1px solid var(--border);text-decoration:none;
        }
        .lnd-btn-outline:hover { border-color:rgba(255,255,255,0.25); }
        .lnd-step { padding:32px 26px;border-radius:22px;background:var(--surface);border:1px solid var(--border);transition:border-color 0.3s,transform 0.3s; }
        .lnd-step:hover { border-color:rgba(34,211,122,0.3);transform:translateY(-4px); }
        .lnd-feat { padding:28px 24px;border-radius:18px;background:var(--surface);border:1px solid var(--border);transition:border-color 0.2s; }
        .lnd-feat:hover { border-color:rgba(255,255,255,0.14); }
        .lnd-quote { padding:22px;border-radius:16px;background:var(--surface);border:1px solid var(--border); }
        .lnd-input { flex:1;padding:14px 18px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid var(--border);color:#fff;font-family:var(--font-body);font-size:14px;outline:none;transition:border-color 0.2s; }
        .lnd-input:focus { border-color:rgba(34,211,122,0.4); }
        .lnd-input::placeholder { color:rgba(255,255,255,0.25); }
        @keyframes breathe { 0%,100%{opacity:0.5;transform:translate(-50%,-55%) scale(1)} 50%{opacity:0.9;transform:translate(-50%,-55%) scale(1.12)} }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes phoneRing { 0%{transform:scale(0.85);opacity:0.7} 100%{transform:scale(1.15);opacity:0} }
        @media(max-width:700px){
          .lnd-grid-3{grid-template-columns:1fr !important}
          .lnd-grid-2{grid-template-columns:1fr !important}
          .lnd-form-row{flex-direction:column !important}
          .lnd-hide-mobile{display:none !important}
          .lnd-hero-title{font-size:clamp(52px,14vw,80px) !important}
        }
      `}</style>

      {/* NAV */}
      <nav style={{ position:'fixed',top:0,left:0,right:0,zIndex:100,display:'flex',alignItems:'center',justifyContent:'space-between',padding:'18px 40px',backdropFilter:'blur(20px)',background:'rgba(4,6,13,0.75)',borderBottom:'1px solid var(--border)' }}>
        <div style={{ fontFamily:'var(--font-display)',fontSize:24,letterSpacing:'0.06em' }}>Now<span style={{color:'var(--green)'}}>Chat</span></div>
        <div className="lnd-hide-mobile" style={{ display:'flex',gap:28 }}>
          {['#how','#features','#waitlist'].map((h,i) => (
            <a key={h} href={h} style={{ fontSize:13,fontWeight:600,color:'var(--muted)',textDecoration:'none' }}>{['How it works','Features','Join Beta'][i]}</a>
          ))}
        </div>
        <div style={{ display:'flex',gap:10,alignItems:'center' }}>
          <Link to="/login"  className="lnd-btn-outline" style={{ fontSize:13,padding:'8px 18px' }}>Log in</Link>
          <Link to="/signup" className="lnd-btn-primary" style={{ fontSize:13,padding:'8px 18px' }}>Get Access</Link>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',textAlign:'center',padding:'120px 24px 60px',position:'relative',overflow:'hidden' }}>
        <div style={{ position:'absolute',width:600,height:600,borderRadius:'50%',background:'radial-gradient(circle,rgba(34,211,122,0.1) 0%,transparent 70%)',top:'50%',left:'50%',animation:'breathe 4s ease-in-out infinite',pointerEvents:'none' }} />

        <div style={{ display:'inline-flex',alignItems:'center',gap:8,padding:'5px 16px',borderRadius:99,background:'rgba(34,211,122,0.1)',border:'1px solid rgba(34,211,122,0.25)',fontSize:12,fontWeight:700,color:'var(--green)',letterSpacing:'0.06em',textTransform:'uppercase',marginBottom:30,animation:'fadeIn 0.5s ease' }}>
          <div style={{ width:6,height:6,borderRadius:'50%',background:'var(--green)',animation:'blink 1.5s ease-in-out infinite' }} />
          {count.toLocaleString()} people on the waitlist
        </div>

        <h1 className="lnd-hero-title" style={{ fontFamily:'var(--font-display)',fontSize:'clamp(56px,10vw,118px)',lineHeight:0.9,letterSpacing:'0.02em',marginBottom:26,position:'relative',zIndex:1,animation:'fadeUp 0.6s ease 0.1s both' }}>
          Stop Asking<br/><span style={{color:'var(--green)'}}>When Are<br/>You Free?</span>
        </h1>
        <p style={{ fontSize:'clamp(15px,2vw,19px)',color:'var(--muted)',maxWidth:500,lineHeight:1.75,marginBottom:44,animation:'fadeUp 0.6s ease 0.2s both' }}>
          One tap tells your people you're available. No scheduling. No back-and-forth. Just real spontaneous connection, instantly.
        </p>
        <div style={{ display:'flex',gap:14,flexWrap:'wrap',justifyContent:'center',animation:'fadeUp 0.6s ease 0.3s both' }}>
          <a href="#waitlist" className="lnd-btn-primary" style={{ padding:'16px 38px',fontSize:16 }}>Join the Waitlist →</a>
          <a href="#how" className="lnd-btn-outline" style={{ padding:'16px 30px',fontSize:16 }}>See how it works</a>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" style={{ padding:'100px 40px',maxWidth:1060,margin:'0 auto' }}>
        <R><div style={{ fontSize:11,fontWeight:800,letterSpacing:'0.12em',color:'var(--green)',textTransform:'uppercase',marginBottom:10 }}>How It Works</div></R>
        <R delay={0.05}><h2 style={{ fontFamily:'var(--font-display)',fontSize:'clamp(36px,5vw,64px)',letterSpacing:'0.02em',marginBottom:50 }}>Three taps.<br/>Real connection.</h2></R>
        <div className="lnd-grid-3" style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:20 }}>
          {[
            ['⬡','Build your circles','Add close friends. Control who sees when you\'re free — circles keep it personal, not a public status.'],
            ['🟢',"Tap \"I'm Free\"",'One tap broadcasts your availability. Auto-expires in 30 minutes so you\'re never stuck "available."'],
            ['📞','Connect instantly','Friends who are free get a ping. Jump into voice or video in one tap. No links. No rooms. No friction.'],
          ].map(([icon,title,desc],i) => (
            <R key={title} delay={i*0.1}>
              <div className="lnd-step">
                <div style={{ fontFamily:'var(--font-display)',fontSize:60,lineHeight:1,color:'rgba(255,255,255,0.05)',marginBottom:8 }}>0{i+1}</div>
                <div style={{ fontSize:32,marginBottom:12 }}>{icon}</div>
                <div style={{ fontSize:17,fontWeight:800,marginBottom:8 }}>{title}</div>
                <p style={{ fontSize:14,color:'var(--muted)',lineHeight:1.65 }}>{desc}</p>
              </div>
            </R>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" style={{ padding:'100px 40px',maxWidth:1060,margin:'0 auto' }}>
        <R><div style={{ fontSize:11,fontWeight:800,letterSpacing:'0.12em',color:'var(--green)',textTransform:'uppercase',marginBottom:10 }}>Features</div></R>
        <R delay={0.05}><h2 style={{ fontFamily:'var(--font-display)',fontSize:'clamp(36px,5vw,64px)',letterSpacing:'0.02em',marginBottom:50 }}>Everything you need.<br/>Nothing you don't.</h2></R>
        <div className="lnd-grid-2" style={{ display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:16 }}>
          {[
            ['🔔','Instant notifications','When a circle friend goes free, you get a soft ping — not a flood of group messages.','Real-time'],
            ['⏱','30-min auto-expiry','Your free status disappears automatically. No awkward "still available?" moments.','Smart'],
            ['🎭','Mood emoji status','Add a vibe when you go free — deep talk, quick laugh, gaming session. Let them know.','Personal'],
            ['🔒','Private circles only','Not a public feed. Only the people in your circles can see your availability. Full control.','Private'],
          ].map(([icon,title,desc,tag],i) => (
            <R key={title} delay={i*0.08}>
              <div className="lnd-feat">
                <div style={{ fontSize:28,marginBottom:14 }}>{icon}</div>
                <div style={{ fontSize:17,fontWeight:800,marginBottom:7 }}>{title}</div>
                <p style={{ fontSize:14,color:'var(--muted)',lineHeight:1.65,marginBottom:14 }}>{desc}</p>
                <span style={{ fontSize:10,fontWeight:800,padding:'3px 10px',borderRadius:99,background:'rgba(34,211,122,0.1)',color:'var(--green)',border:'1px solid rgba(34,211,122,0.2)',letterSpacing:'0.04em' }}>{tag}</span>
              </div>
            </R>
          ))}
        </div>
      </section>

      {/* SOCIAL PROOF */}
      <section style={{ padding:'100px 40px',maxWidth:1060,margin:'0 auto',textAlign:'center',background:'rgba(255,255,255,0.015)',borderTop:'1px solid var(--border)',borderBottom:'1px solid var(--border)' }}>
        <R><h2 style={{ fontFamily:'var(--font-display)',fontSize:'clamp(32px,5vw,60px)',letterSpacing:'0.02em',marginBottom:50 }}>People already love it</h2></R>
        <R delay={0.1}><div style={{ display:'flex',justifyContent:'center',gap:'clamp(24px,5vw,60px)',flexWrap:'wrap',marginBottom:60 }}>
          {[['2,400+','On waitlist'],['38min','Saved weekly'],['4.9★','Beta rating'],['92%','Would recommend']].map(([n,l]) => (
            <div key={l}>
              <div style={{ fontFamily:'var(--font-display)',fontSize:'clamp(40px,6vw,62px)',color:'var(--green)',lineHeight:1 }}>{n}</div>
              <div style={{ fontSize:13,color:'var(--muted)',fontWeight:600,marginTop:4 }}>{l}</div>
            </div>
          ))}
        </div></R>
        <div className="lnd-grid-3" style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16 }}>
          {[
            ['"I finally called my best friend after 3 months of \'we should catch up soon.\' NowChat made it happen in 10 seconds."','Amara O.','Lagos, Nigeria','AO'],
            ['"We use it at work for quick syncs. Instead of \'let\'s schedule a meeting\' we just tap free. Saved us hours weekly."','Marcus L.','London, UK','ML'],
            ['"My family is spread across 4 countries. This is the only app that\'s made us actually talk again. No jokes."','Zara K.','Toronto, Canada','ZK'],
          ].map(([q,n,loc,av],i) => (
            <R key={n} delay={i*0.1}>
              <div className="lnd-quote" style={{ textAlign:'left' }}>
                <p style={{ fontSize:14,color:'rgba(255,255,255,0.7)',lineHeight:1.65,marginBottom:16,fontStyle:'italic' }}>{q}</p>
                <div style={{ display:'flex',alignItems:'center',gap:10 }}>
                  <div style={{ width:34,height:34,borderRadius:10,background:`hsl(${i*80+120},45%,20%)`,border:`1px solid hsl(${i*80+120},45%,35%)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:800,color:`hsl(${i*80+120},60%,65%)` }}>{av}</div>
                  <div><div style={{ fontSize:13,fontWeight:700 }}>{n}</div><div style={{ fontSize:11,color:'var(--muted)' }}>{loc}</div></div>
                </div>
              </div>
            </R>
          ))}
        </div>
      </section>

      {/* WAITLIST */}
      <section id="waitlist" style={{ padding:'120px 40px',textAlign:'center',position:'relative',overflow:'hidden' }}>
        <div style={{ position:'absolute',inset:0,background:'radial-gradient(ellipse at center,rgba(34,211,122,0.05) 0%,transparent 65%)',pointerEvents:'none' }} />
        <div style={{ maxWidth:560,margin:'0 auto',position:'relative',zIndex:1 }}>
          <R><div style={{ fontSize:11,fontWeight:800,letterSpacing:'0.12em',color:'var(--green)',textTransform:'uppercase',marginBottom:12 }}>Early Access</div></R>
          <R delay={0.1}><h2 style={{ fontFamily:'var(--font-display)',fontSize:'clamp(40px,7vw,78px)',lineHeight:0.95,letterSpacing:'0.02em',marginBottom:18 }}>Be first when<br/><span style={{color:'var(--green)'}}>we go live</span></h2></R>
          <R delay={0.15}><p style={{ fontSize:16,color:'var(--muted)',lineHeight:1.75,marginBottom:42 }}>Join {count.toLocaleString()}+ people on the waitlist. First 500 get lifetime free premium. Drop your email and we'll ping you on launch day.</p></R>
          <R delay={0.2}>
            {!submitted ? (
              <form onSubmit={handleWaitlist}>
                <div className="lnd-form-row" style={{ display:'flex',gap:10,maxWidth:480,margin:'0 auto' }}>
                  <input className="lnd-input" type="email" placeholder="your@email.com" value={email} onChange={e=>setEmail(e.target.value)} required />
                  <button type="submit" className="lnd-btn-primary" style={{ borderRadius:12,whiteSpace:'nowrap',padding:'14px 22px' }}>Get Early Access</button>
                </div>
                <p style={{ fontSize:12,color:'rgba(255,255,255,0.2)',marginTop:12 }}>No spam. No credit card. Unsubscribe anytime.</p>
              </form>
            ) : (
              <div style={{ padding:'18px 28px',borderRadius:16,background:'rgba(34,211,122,0.08)',border:'1px solid rgba(34,211,122,0.25)',color:'var(--green)',fontWeight:700,fontSize:16 }}>
                🎉 You're on the list! We'll email you on launch day.
              </div>
            )}
          </R>
          <R delay={0.25} style={{ marginTop:44 }}>
            <div style={{ display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap' }}>
              {[['🍎','App Store'],['🤖','Google Play']].map(([ic,lbl]) => (
                <div key={lbl} style={{ padding:'11px 20px',borderRadius:12,background:'var(--surface)',border:'1px solid var(--border)',display:'flex',alignItems:'center',gap:9,fontSize:13,fontWeight:700 }}>
                  <span style={{fontSize:18}}>{ic}</span>{lbl} — Coming Soon
                </div>
              ))}
            </div>
          </R>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ padding:'32px 40px',borderTop:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:16 }}>
        <div style={{ fontFamily:'var(--font-display)',fontSize:22,letterSpacing:'0.06em' }}>Now<span style={{color:'var(--green)'}}>Chat</span></div>
        <p style={{ fontSize:13,color:'rgba(255,255,255,0.2)' }}>© 2026 NowChat. Built for real human connection.</p>
        <div style={{ display:'flex',gap:22 }}>
          {['Privacy','Terms','Twitter','Contact'].map(l => (
            <a key={l} href="#" style={{ fontSize:13,color:'rgba(255,255,255,0.25)',textDecoration:'none' }}>{l}</a>
          ))}
        </div>
      </footer>

      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
      `}</style>
    </div>
  )
}
