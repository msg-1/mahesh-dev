'use client'

import { useEffect, useState } from 'react'

// Standard Gamepad mapping.
const A = 0
const B = 1
const REPEAT_MS = 220
const AXIS = 0.55
const DIRECTIONS: Record<number, string> = { 12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight' }

function sendKey(key: string) {
  const target = document.activeElement instanceof HTMLElement ? document.activeElement : document.body
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
}

/**
 * Controller input through the Gamepad API. Directions and Back become the same key events the
 * keyboard sends, so one set of page handlers serves both. Polls only while a pad is connected.
 */
export function useGamepad() {
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const onConnect = () => setConnected(true)
    const onDisconnect = () => setConnected(navigator.getGamepads().some(Boolean))
    window.addEventListener('gamepadconnected', onConnect)
    window.addEventListener('gamepaddisconnected', onDisconnect)
    return () => {
      window.removeEventListener('gamepadconnected', onConnect)
      window.removeEventListener('gamepaddisconnected', onDisconnect)
    }
  }, [])

  useEffect(() => {
    if (!connected) return
    let frame = 0
    const wasDown = new Set<number>()
    let nextRepeat = 0

    const press = (button: number) => {
      if (button === A) {
        if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) document.activeElement.click()
        else sendKey('Enter')
      } else if (button === B) {
        const dialog = document.querySelector('dialog[open]')
        if (dialog) dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
        else sendKey('Escape')
      } else {
        sendKey(DIRECTIONS[button])
      }
    }

    const poll = (now: number) => {
      frame = requestAnimationFrame(poll)
      const pad = navigator.getGamepads().find(Boolean)
      if (!pad) return
      const held = new Set<number>()
      for (const b of [A, B, 12, 13, 14, 15]) if (pad.buttons[b]?.pressed) held.add(b)
      if ((pad.axes[0] ?? 0) > AXIS) held.add(15)
      if ((pad.axes[0] ?? 0) < -AXIS) held.add(14)
      if ((pad.axes[1] ?? 0) > AXIS) held.add(13)
      if ((pad.axes[1] ?? 0) < -AXIS) held.add(12)

      for (const b of held) {
        if (!wasDown.has(b)) {
          press(b)
          nextRepeat = now + REPEAT_MS * 2
        }
      }
      // Holding left or right keeps moving through a row, as on a console.
      if (now >= nextRepeat && (held.has(14) || held.has(15)) && wasDown.size) {
        press(held.has(15) ? 15 : 14)
        nextRepeat = now + REPEAT_MS
      }
      wasDown.clear()
      held.forEach((b) => wasDown.add(b))
    }
    frame = requestAnimationFrame(poll)
    return () => cancelAnimationFrame(frame)
  }, [connected])

  return connected
}
