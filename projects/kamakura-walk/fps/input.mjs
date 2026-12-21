// A lock is preferred for unlimited turns. Some file viewers reject it, resolve
// without locking, or impose a short retry cooldown after pressing Escape.
export function input(surface, config, handlers) {
  const keys = new Set()
  let held = false, aim = false, tap = false, previous = null
  let live = false, acquired = false, pending = false, lastTry = -Infinity
  const active = () => live && handlers.enabled()
  const locked = () => document.pointerLockElement === surface
  const down = key => keys.has(key)
  const clear = () => {
    keys.clear()
    tap = aim = held = false
    previous = null
  }
  function tryLock(force = false) {
    if (!active() || locked() || pending || (!force && performance.now()-lastTry<650)) return
    lastTry = performance.now()
    pending = true
    const fail = () => { pending = false }
    try {
      const promise = surface.requestPointerLock?.()
      if (promise) promise.then(fail, fail)
      else fail()
    } catch { fail() }
  }
  document.addEventListener('pointerlockerror', () => { pending = false })
  document.addEventListener('pointerlockchange', () => {
    pending = false
    previous = null
    if (locked()) {
      if (!active()) document.exitPointerLock?.()
      else acquired = true
    } else if (acquired) {
      acquired = false
      if (active()) handlers.pause()
    }
  })
  window.addEventListener('mousemove', e => {
    if (!active()) return
    // Use client coordinates in fallback mode. No buttons or focus drag required.
    const cursor = [e.clientX,e.clientY]
    const dx = locked() || !previous ? e.movementX : cursor[0]-previous[0]
    const dy = locked() || !previous ? e.movementY : cursor[1]-previous[1]
    previous = cursor
    if (!Number.isFinite(dx+dy) || Math.abs(dx)+Math.abs(dy)>1700) return
    handlers.turn(dx * config.sensitivity, dy * config.sensitivity * (config.invert?-1:1))
  })
  surface.addEventListener('mouseleave', () => { previous = null })
  surface.addEventListener('mousedown', e => {
    if (!active()) return
    e.preventDefault()
    tryLock()
    if (e.button===0) tap=held=true
    if (e.button===2) aim=config.toggleADS?!aim:true
    if (e.button===1) handlers.action('KeyQ')
  })
  window.addEventListener('mouseup', e => {
    if (e.button===0) held=false
    if (e.button===2 && !config.toggleADS) aim=false
  })
  surface.addEventListener('wheel',e=>{
    if(active()){e.preventDefault();handlers.action('Wheel')}
  },{passive:false})
  window.addEventListener('contextmenu',e=>{ if (active()) e.preventDefault() })
  window.addEventListener('keydown',e=>{
    if (!active()) {
      if(!e.repeat) handlers.ui(e.code)
      return
    }
    if (e.ctrlKey && !['ControlLeft','ControlRight'].includes(e.code)) return
    if (['Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','AltLeft'].includes(e.code)) e.preventDefault()
    if (e.repeat) return
    keys.add(e.code)
    if (e.code==='Escape') handlers.pause()
    else if (e.code==='KeyL') tryLock(true)
    else handlers.action(e.code)
  })
  window.addEventListener('keyup', e=>keys.delete(e.code))
  function suspend(){
    clear()
    if (active()) handlers.pause()
  }
  window.addEventListener('blur',suspend)
  document.addEventListener('visibilitychange',()=>{ if(document.hidden)suspend() })
  return {
    down, locked, clear,
    get aim(){return aim},
    get firing(){return held||tap},
    consumed(){tap=false},
    get keys(){return keys},
    enter(){clear();live=true;surface.focus({preventScroll:true});tryLock(true)},
    leave(){live=acquired=pending=false;clear();if(locked())document.exitPointerLock?.()}
  }
}

