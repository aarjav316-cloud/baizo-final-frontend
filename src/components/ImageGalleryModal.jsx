import { useState, useEffect } from 'react'

const ImageGalleryModal = ({ isOpen, onClose, images = [], initialIndex = 0 }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const [isClosing, setIsClosing] = useState(false)

  useEffect(() => {
    setCurrentIndex(initialIndex)
  }, [initialIndex])

  // Lock background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'auto'
    }
    return () => {
      document.body.style.overflow = 'auto'
    }
  }, [isOpen])

  const handleClose = () => {
    setIsClosing(true)
    setTimeout(() => {
      onClose()
      setIsClosing(false)
    }, 300)
  }

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length)
  }

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  if (!isOpen && !isClosing) return null

  const styles = {
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.95)',
      zIndex: 10000,
      display: 'flex',
      flexDirection: 'column',
      opacity: isClosing ? 0 : 1,
      transition: 'opacity 0.3s ease'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '16px',
      position: 'relative',
      zIndex: 2
    },
    counter: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    closeButton: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      background: 'rgba(255, 255, 255, 0.1)',
      border: 'none',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    },
    closeIcon: {
      width: '20px',
      height: '20px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2.5',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    imageContainer: {
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      padding: '0 16px',
      transform: isClosing ? 'translateY(100%)' : 'translateY(0)',
      transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
    },
    mainImage: {
      maxWidth: '100%',
      maxHeight: '100%',
      objectFit: 'contain',
      borderRadius: '8px'
    },
    navButton: {
      position: 'absolute',
      top: '50%',
      transform: 'translateY(-50%)',
      width: '36px',
      height: '36px',
      borderRadius: '50%',
      background: 'rgba(255, 255, 255, 0.15)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      zIndex: 2
    },
    navIcon: {
      width: '18px',
      height: '18px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2.5',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    thumbnailContainer: {
      display: 'flex',
      gap: '12px',
      padding: '16px',
      overflowX: 'auto',
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      justifyContent: 'center',
      transform: isClosing ? 'translateY(100%)' : 'translateY(0)',
      transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      background: 'rgba(0, 0, 0, 0.5)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      position: 'relative',
      zIndex: 3
    },
    thumbnail: {
      width: '70px',
      height: '70px',
      borderRadius: '8px',
      objectFit: 'cover',
      cursor: 'pointer',
      border: '3px solid transparent',
      transition: 'all 0.2s ease',
      flexShrink: 0,
      pointerEvents: 'auto'
    },
    thumbnailActive: {
      border: '3px solid #ffffff',
      opacity: 1,
      transform: 'scale(1.05)'
    },
    thumbnailInactive: {
      opacity: 0.6
    }
  }

  return (
    <div style={styles.overlay} onClick={handleClose}>
      <div style={styles.header}>
        <div style={styles.counter}>
          {currentIndex + 1} / {images.length}
        </div>
        <button 
          style={styles.closeButton}
          onClick={handleClose}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'
          }}
        >
          <svg style={styles.closeIcon} viewBox="0 0 24 24">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div style={styles.imageContainer} onClick={(e) => e.stopPropagation()}>
        {images.length > 1 && (
          <>
            <button
              style={{ ...styles.navButton, left: '16px' }}
              onClick={goToPrev}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.25)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'
              }}
            >
              <svg style={styles.navIcon} viewBox="0 0 24 24">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <button
              style={{ ...styles.navButton, right: '16px' }}
              onClick={goToNext}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.25)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'
              }}
            >
              <svg style={styles.navIcon} viewBox="0 0 24 24">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </>
        )}
        <img 
          src={images[currentIndex]} 
          alt={`Gallery ${currentIndex + 1}`}
          style={styles.mainImage}
        />
      </div>

      {images.length > 1 && (
        <div style={styles.thumbnailContainer} className="hide-scrollbar">
          {images.map((img, idx) => (
            <img
              key={idx}
              src={img}
              alt={`Thumbnail ${idx + 1}`}
              style={{
                ...styles.thumbnail,
                ...(idx === currentIndex ? styles.thumbnailActive : styles.thumbnailInactive)
              }}
              onClick={(e) => {
                e.stopPropagation()
                setCurrentIndex(idx)
              }}
              onMouseEnter={(e) => {
                if (idx !== currentIndex) {
                  e.currentTarget.style.opacity = '1'
                  e.currentTarget.style.transform = 'scale(1.05)'
                }
              }}
              onMouseLeave={(e) => {
                if (idx !== currentIndex) {
                  e.currentTarget.style.opacity = '0.6'
                  e.currentTarget.style.transform = 'scale(1)'
                }
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default ImageGalleryModal
