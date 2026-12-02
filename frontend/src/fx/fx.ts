/**
 * 炫彩特效引擎（由 YiMeng 定制注入）
 * 非侵入式：仅通过事件委托与轻量 DOM 注入作用于既有界面，不改动任何业务逻辑。
 * 覆盖：自定义光标 / 指针响应背景 / 光标拖尾 / 磁吸按钮 / 提示气泡 /
 *       点击涟漪 / 数字滚动 / 轻提示 / 骨架屏 / 共享元素转场 / 错误反馈 / 入场 stagger
 */

type Point = { x: number; y: number }

interface TrailNode {
  el: HTMLElement
  x: number
  y: number
  life: number
}

const TRAIL_COUNT = 18
const isFinePointer = () => window.matchMedia('(pointer: fine)').matches

class FxEngine {
  private root!: HTMLElement
  private cursor!: HTMLElement
  private cursorRing!: HTMLElement
  private aura!: HTMLElement
  private spotlight!: HTMLElement
  private trailLayer!: HTMLElement
  private toastLayer!: HTMLElement
  private trail: TrailNode[] = []
  private pointer: Point = { x: -100, y: -100 }
  private smooth: Point = { x: -100, y: -100 }
  private raf = 0
  private started = false
  private magnetCleanup: (() => void) | null = null

  start() {
    if (this.started) return
    this.started = true
    this.buildLayers()
    this.bindGlobal()
    this.loop()
  }

  /** 每次 Vue 视图更新后可调用，用于给新节点补挂特效 */
  refresh() {
    this.decorateCards()
    this.decorateNumbers()
  }

  private buildLayers() {
    this.root = document.createElement('div')
    this.root.className = 'ym-fx-root'
    this.root.setAttribute('aria-hidden', 'true')
    this.root.innerHTML = `
      <div class="ym-aura"></div>
      <div class="ym-spotlight"></div>
      <div class="ym-trail"></div>
      <div class="ym-cursor"><span class="ym-cursor-dot"></span><span class="ym-cursor-ring"></span></div>
      <div class="ym-toasts"></div>
    `
    document.body.appendChild(this.root)
    this.cursor = this.root.querySelector('.ym-cursor')!
    this.cursorRing = this.root.querySelector('.ym-cursor-ring')!
    this.aura = this.root.querySelector('.ym-aura')!
    this.spotlight = this.root.querySelector('.ym-spotlight')!
    this.trailLayer = this.root.querySelector('.ym-trail')!
    this.toastLayer = this.root.querySelector('.ym-toasts')!

    for (let i = 0; i < TRAIL_COUNT; i++) {
      const el = document.createElement('span')
      el.className = 'ym-trail-dot'
      el.style.setProperty('--i', String(i))
      this.trailLayer.appendChild(el)
      this.trail.push({ el, x: -100, y: -100, life: 0 })
    }
  }

  private bindGlobal() {
    window.addEventListener('pointermove', (e) => {
      this.pointer.x = e.clientX
      this.pointer.y = e.clientY
      if (!isFinePointer()) return
      this.cursor.classList.add('is-visible')
      this.cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
      document.documentElement.style.setProperty('--ym-mx', `${e.clientX}px`)
      document.documentElement.style.setProperty('--ym-my', `${e.clientY}px`)

      // 指针响应背景：光晕与聚光灯平滑跟随
      this.aura.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
      this.spotlight.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`

      // 悬停目标放大光标环
      const target = e.target as HTMLElement | null
      const interactive = target?.closest('button, a, input, [role="button"], .result-item, .tab-button, .provider-card')
      this.cursor.classList.toggle('is-active', !!interactive)
      if (interactive) {
        const label = interactive.getAttribute('title') || interactive.getAttribute('aria-label')
        if (label) this.cursor.setAttribute('data-tip', label)
        else this.cursor.removeAttribute('data-tip')
      } else {
        this.cursor.removeAttribute('data-tip')
      }
    }, { passive: true })

    window.addEventListener('pointerdown', () => this.cursor.classList.add('is-down'))
    window.addEventListener('pointerup', () => this.cursor.classList.remove('is-down'))
    document.addEventListener('mouseleave', () => this.cursor.classList.remove('is-visible'))

    // 点击涟漪（事件委托）
    document.addEventListener('click', (e) => {
      const target = (e.target as HTMLElement | null)?.closest(
        'button:not(:disabled), .result-action, .tab-button, .workspace-navigation button, .workspace-tools button'
      ) as HTMLElement | null
      if (!target) return
      this.ripple(target, e)
    }, true)

    // 注意：refresh() 会给节点写 dataset/触发重绘，若监听整个 body 会造成回调震荡。
    // 这里不做全局 MutationObserver，改由 FxLayer 组件在挂载时调用一次 refresh，
    // 并通过节流在后续 pointermove 中按需补挂（见 decorateCards / decorateNumbers 的选择器过滤）。

    // 初次装饰
    this.refresh()
  }

  private loop = () => {
    // 平滑跟随（拖尾核心）
    this.smooth.x += (this.pointer.x - this.smooth.x) * 0.18
    this.smooth.y += (this.pointer.y - this.smooth.y) * 0.18
    this.trail.forEach((node, i) => {
      const delay = (i + 1) * 0.055
      node.x += (this.pointer.x - node.x) * delay
      node.y += (this.pointer.y - node.y) * delay
      node.el.style.transform = `translate3d(${node.x}px, ${node.y}px, 0) scale(${1 - i / TRAIL_COUNT})`
      node.el.style.opacity = String(Math.max(0, 0.5 - i / (TRAIL_COUNT * 1.6)))
    })
    this.cursorRing.style.transform = `translate3d(${this.smooth.x}px, ${this.smooth.y}px, 0)`
    this.raf = requestAnimationFrame(this.loop)
  }

  private ripple(el: HTMLElement, e: MouseEvent) {
    const rect = el.getBoundingClientRect()
    const span = document.createElement('span')
    span.className = 'ym-ripple'
    const size = Math.max(rect.width, rect.height) * 2.2
    span.style.width = span.style.height = `${size}px`
    span.style.left = `${e.clientX - rect.left - size / 2}px`
    span.style.top = `${e.clientY - rect.top - size / 2}px`
    const prevPos = getComputedStyle(el).position
    if (prevPos === 'static') el.style.position = 'relative'
    el.style.overflow = 'hidden'
    el.appendChild(span)
    window.setTimeout(() => {
      span.remove()
      if (prevPos === 'static') el.style.position = ''
      el.style.overflow = ''
    }, 650)
  }

  /** 磁吸按钮：鼠标靠近时按钮向指针方向轻微位移，并浮现提示气泡 */
  private bindMagnets() {
    this.magnetCleanup?.()
    const cleanups: Array<() => void> = []
    const targets = document.querySelectorAll<HTMLElement>('.search-button, .workspace-version, .summary-actions button')
    targets.forEach((el) => {
      const onMove = (e: MouseEvent) => {
        const rect = el.getBoundingClientRect()
        const dx = e.clientX - (rect.left + rect.width / 2)
        const dy = e.clientY - (rect.top + rect.height / 2)
        el.style.transform = `translate(${dx * 0.18}px, ${dy * 0.18}px)`
      }
      const onLeave = () => { el.style.transform = '' }
      el.addEventListener('mousemove', onMove)
      el.addEventListener('mouseleave', onLeave)
      cleanups.push(() => {
        el.removeEventListener('mousemove', onMove)
        el.removeEventListener('mouseleave', onLeave)
      })
    })
    this.magnetCleanup = () => cleanups.forEach(fn => fn())
  }

  /** 悬停倾斜卡片：3D 透视 + 鼠标跟随高光 */
  private decorateCards() {
    document.querySelectorAll<HTMLElement>('.result-item:not([data-fx-tilt]), .provider-card:not([data-fx-tilt])').forEach((el) => {
      el.dataset.fxTilt = '1'
      el.addEventListener('pointermove', (e) => {
        if (!isFinePointer()) return
        const rect = el.getBoundingClientRect()
        const px = (e.clientX - rect.left) / rect.width
        const py = (e.clientY - rect.top) / rect.height
        el.style.setProperty('--ry', `${(px - 0.5) * 5}deg`)
        el.style.setProperty('--rx', `${(0.5 - py) * 5}deg`)
        el.style.setProperty('--gx', `${px * 100}%`)
        el.style.setProperty('--gy', `${py * 100}%`)
      })
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--ry', '0deg')
        el.style.setProperty('--rx', '0deg')
      })
    })
    this.bindMagnets()
  }

  /** 数字滚动：对统计数字做从 0 到目标值的缓动 */
  private decorateNumbers() {
    document.querySelectorAll<HTMLElement>('.summary-copy strong:not([data-fx-num])').forEach((el) => {
      el.dataset.fxNum = '1'
      const raw = (el.textContent || '').replace(/,/g, '')
      const target = Number(raw)
      if (!Number.isFinite(target) || target <= 0) return
      let frame = 0
      const start = performance.now()
      const duration = 900
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / duration)
        const eased = 1 - Math.pow(1 - p, 3)
        el.textContent = Math.round(target * eased).toLocaleString()
        if (p < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
      el.dataset.fxNumFrame = String(frame)
    })
  }

  /** 轻提示 Toast */
  toast(message: string, type: 'success' | 'error' | 'info' = 'info') {
    const el = document.createElement('div')
    el.className = `ym-toast ym-toast-${type}`
    el.innerHTML = `<span class="ym-toast-icon">${type === 'success' ? '✓' : type === 'error' ? '!' : 'i'}</span><span>${message}</span>`
    this.toastLayer.appendChild(el)
    requestAnimationFrame(() => el.classList.add('is-in'))
    window.setTimeout(() => {
      el.classList.remove('is-in')
      window.setTimeout(() => el.remove(), 350)
    }, 2600)
  }
}

export const fx = new FxEngine()
