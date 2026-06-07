import { useEffect, useMemo, useRef, useState } from 'react'
import { readImageFileAsDataUrl } from '../utils/imageUpload.js'

const FRAME_WIDTH = 320
const FRAME_HEIGHT = 280
const OUTPUT_WIDTH = 960
const OUTPUT_HEIGHT = 840

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

const FeaturedImageCropModal = ({ isOpen, sourceFile, sourceImage, onClose, onConfirm, title = 'Main Dashboard Image' }) => {
  const [imageSrc, setImageSrc] = useState('')
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 })
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const dragStateRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return

    let active = true
    async function prepareSource() {
      if (sourceFile) {
        const dataUrl = await readImageFileAsDataUrl(sourceFile)
        if (active) setImageSrc(dataUrl)
        return
      }
      if (sourceImage && active) {
        setImageSrc(sourceImage)
      }
    }

    prepareSource().catch((error) => {
      console.error('Failed to open cropper:', error)
    })

    return () => {
      active = false
    }
  }, [isOpen, sourceFile, sourceImage])

  useEffect(() => {
    if (!imageSrc) return

    const image = new Image()
    image.onload = () => {
      setNaturalSize({ width: image.width, height: image.height })
      setZoom(1)
      setOffset({ x: 0, y: 0 })
    }
    image.src = imageSrc
  }, [imageSrc])

  const baseSize = useMemo(() => {
    if (!naturalSize.width || !naturalSize.height) {
      return { width: FRAME_WIDTH, height: FRAME_HEIGHT }
    }

    const scale = Math.max(FRAME_WIDTH / naturalSize.width, FRAME_HEIGHT / naturalSize.height)
    return {
      width: naturalSize.width * scale,
      height: naturalSize.height * scale
    }
  }, [naturalSize])

  const maxOffset = useMemo(() => {
    return {
      x: Math.max(0, (baseSize.width * zoom - FRAME_WIDTH) / 2),
      y: Math.max(0, (baseSize.height * zoom - FRAME_HEIGHT) / 2)
    }
  }, [baseSize, zoom])

  const updateOffset = (nextOffset) => {
    setOffset({
      x: clamp(nextOffset.x, -maxOffset.x, maxOffset.x),
      y: clamp(nextOffset.y, -maxOffset.y, maxOffset.y)
    })
  }

  const handlePointerDown = (event) => {
    dragStateRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: offset.x,
      originY: offset.y
    }
  }

  const handlePointerMove = (event) => {
    if (!dragStateRef.current) return

    const dx = event.clientX - dragStateRef.current.startX
    const dy = event.clientY - dragStateRef.current.startY

    updateOffset({
      x: dragStateRef.current.originX + dx,
      y: dragStateRef.current.originY + dy
    })
  }

  const clearDrag = () => {
    dragStateRef.current = null
  }

  useEffect(() => {
    if (!isOpen) return

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', clearDrag)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', clearDrag)
    }
  })

  const handleZoomChange = (event) => {
    const nextZoom = Number(event.target.value)
    setZoom(nextZoom)
    setOffset((current) => ({
      x: clamp(current.x, -Math.max(0, (baseSize.width * nextZoom - FRAME_WIDTH) / 2), Math.max(0, (baseSize.width * nextZoom - FRAME_WIDTH) / 2)),
      y: clamp(current.y, -Math.max(0, (baseSize.height * nextZoom - FRAME_HEIGHT) / 2), Math.max(0, (baseSize.height * nextZoom - FRAME_HEIGHT) / 2))
    }))
  }

  const handleConfirm = async () => {
    if (!imageSrc) return

    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = OUTPUT_WIDTH
      canvas.height = OUTPUT_HEIGHT

      const context = canvas.getContext('2d')
      if (!context) {
        alert('Unable to prepare cropped image')
        return
      }

      const scaleOutput = OUTPUT_WIDTH / FRAME_WIDTH
      const drawWidth = baseSize.width * zoom * scaleOutput
      const drawHeight = baseSize.height * zoom * scaleOutput
      const drawX = OUTPUT_WIDTH / 2 - drawWidth / 2 + offset.x * scaleOutput
      const drawY = OUTPUT_HEIGHT / 2 - drawHeight / 2 + offset.y * scaleOutput

      context.drawImage(image, drawX, drawY, drawWidth, drawHeight)
      onConfirm(canvas.toDataURL('image/jpeg', 0.9))
    }
    image.src = imageSrc
  }

  if (!isOpen) return null

  const styles = {
    overlay: {
      position: 'fixed',
      inset: 0,
      background: 'rgba(0, 0, 0, 0.7)',
      backdropFilter: 'blur(12px)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px'
    },
    modal: {
      width: '100%',
      maxWidth: '420px',
      background: '#111111',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '20px',
      padding: '18px',
      boxSizing: 'border-box',
      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.45)'
    },
    title: {
      fontSize: '18px',
      fontWeight: '700',
      color: '#ffffff',
      marginBottom: '6px',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    subtitle: {
      fontSize: '12px',
      color: '#a3a3a3',
      marginBottom: '14px',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    frame: {
      width: `${FRAME_WIDTH}px`,
      height: `${FRAME_HEIGHT}px`,
      maxWidth: '100%',
      margin: '0 auto',
      borderRadius: '20px',
      overflow: 'hidden',
      position: 'relative',
      background: '#1b1b1b',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      boxShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.04)'
    },
    image: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      width: `${baseSize.width}px`,
      height: `${baseSize.height}px`,
      transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scale(${zoom})`,
      transformOrigin: 'center center',
      objectFit: 'cover',
      cursor: dragStateRef.current ? 'grabbing' : 'grab',
      userSelect: 'none',
      touchAction: 'none'
    },
    badge: {
      position: 'absolute',
      top: '14px',
      left: '14px',
      background: 'rgba(17, 17, 17, 0.82)',
      color: '#ffffff',
      borderRadius: '10px',
      padding: '6px 10px',
      fontSize: '11px',
      fontWeight: '700',
      letterSpacing: '0.5px',
      border: '1px solid rgba(255, 255, 255, 0.12)'
    },
    overlayInfo: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      padding: '18px',
      background: 'linear-gradient(to top, rgba(0,0,0,0.82) 0%, transparent 100%)'
    },
    overlayLabel: {
      fontSize: '12px',
      color: '#d4d4d4',
      marginBottom: '6px',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    overlayTitle: {
      fontSize: '20px',
      color: '#ffffff',
      fontWeight: '700',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    sliderWrap: {
      marginTop: '16px'
    },
    sliderLabel: {
      fontSize: '12px',
      color: '#b3b3b3',
      marginBottom: '8px',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    slider: {
      width: '100%'
    },
    actions: {
      display: 'flex',
      gap: '10px',
      marginTop: '16px'
    },
    button: {
      flex: 1,
      borderRadius: '12px',
      padding: '12px 14px',
      fontSize: '14px',
      fontWeight: '600',
      border: 'none',
      cursor: 'pointer',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    secondary: {
      background: 'rgba(255,255,255,0.08)',
      color: '#ffffff',
      border: '1px solid rgba(255,255,255,0.08)'
    },
    primary: {
      background: '#ffffff',
      color: '#111111'
    }
  }

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.title}>{title}</div>
        <div style={styles.subtitle}>Drag to reposition and use zoom for the exact dashboard crop.</div>

        <div style={styles.frame} onPointerDown={handlePointerDown}>
          {imageSrc && <img src={imageSrc} alt="Crop preview" style={styles.image} draggable={false} />}
          <div style={styles.badge}>FEATURED</div>
          <div style={styles.overlayInfo}>
            <div style={styles.overlayLabel}>Main Dashboard Image</div>
            <div style={styles.overlayTitle}>This crop is used in the featured section</div>
          </div>
        </div>

        <div style={styles.sliderWrap}>
          <div style={styles.sliderLabel}>Zoom</div>
          <input type="range" min="1" max="2.4" step="0.01" value={zoom} onChange={handleZoomChange} style={styles.slider} />
        </div>

        <div style={styles.actions}>
          <button style={{ ...styles.button, ...styles.secondary }} onClick={onClose}>Cancel</button>
          <button style={{ ...styles.button, ...styles.primary }} onClick={handleConfirm}>Use This Crop</button>
        </div>
      </div>
    </div>
  )
}

export default FeaturedImageCropModal
