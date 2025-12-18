"use client"

import { forwardRef, useEffect, useRef, useImperativeHandle } from "react"

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  life: number
  decay: number
}

interface ConfettiCanvasRef {
  fire: () => void
}

const ConfettiCanvas = forwardRef<ConfettiCanvasRef>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const animationFrameRef = useRef<number | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const handleResize = () => {
      if (canvas) {
        canvas.width = window.innerWidth
        canvas.height = window.innerHeight
      }
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  const fireConfetti = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const particles: Particle[] = []
    for (let i = 0; i < 150; i++) {
      particles.push({
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
        vx: (Math.random() - 0.5) * 20,
        vy: (Math.random() - 0.5) * 20 - 5,
        size: Math.random() * 8 + 4,
        color: Math.random() > 0.5 ? "#F9A826" : "#FFFFFF",
        life: 1,
        decay: 0.01 + Math.random() * 0.02,
      })
    }

    particlesRef.current = particles
    animateLoop()
  }

  const animateLoop = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    if (particlesRef.current.length === 0) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      return
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    for (let i = particlesRef.current.length - 1; i >= 0; i--) {
      const p = particlesRef.current[i]
      p.x += p.vx
      p.y += p.vy
      p.vy += 0.5
      p.vx *= 0.95
      p.life -= p.decay

      if (p.life <= 0) {
        particlesRef.current.splice(i, 1)
        continue
      }

      ctx.globalAlpha = p.life
      ctx.fillStyle = p.color
      ctx.fillRect(p.x, p.y, p.size, p.size)
    }

    ctx.globalAlpha = 1

    if (particlesRef.current.length > 0) {
      animationFrameRef.current = requestAnimationFrame(animateLoop)
    }
  }

  useImperativeHandle(ref, () => ({
    fire: fireConfetti,
  }))

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-40" />
})

ConfettiCanvas.displayName = "ConfettiCanvas"

export default ConfettiCanvas
