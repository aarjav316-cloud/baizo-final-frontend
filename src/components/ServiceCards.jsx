import React, { useState, useEffect } from 'react'

/**
 * Shared Service Card Components
 * Reusable across Services, Saved, Dashboard, and any other page.
 * Each card accepts its data item + optional onClick/onBookmark callbacks.
 */

const FONT_FAMILY = "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"

// Reusable Instagram-style verified badge
const VerifiedBadge = ({ size = 22, color = '#1d9bf0', style = {} }) => (
  <div style={{
    width: size,
    height: size,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    ...style
  }}>
    <svg
      viewBox="0 0 24 24"
      width="100%"
      height="100%"
      style={{ overflow: 'visible', filter: 'drop-shadow(0 1.5px 2px rgba(0,0,0,0.4))' }}
    >
      {/* Perfect rosette background */}
      <path
        fill={color}
        d="M23 12l-2.44-2.78.34-3.68-3.61-.82-1.89-3.18L12 3 8.6 1.54 6.71 4.72l-3.61.81.34 3.68L1 12l2.44 2.78-.34 3.69 3.61.82 1.89 3.18L12 21l3.4 1.46 1.89-3.18 3.61-.82-.34-3.68z"
      />
      {/* Perfect check mark shape */}
      <path
        fill="#ffffff"
        d="M10 17l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"
      />
    </svg>
  </div>
)

// ─── Shared style tokens ────────────────────────────────────────────
const shared = {
  ratingBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '4px 8px',
    background: '#00b207',
    borderRadius: '6px'
  },
  ratingText: {
    fontSize: '13px',
    fontWeight: '700',
    color: '#ffffff',
    fontFamily: FONT_FAMILY
  },
  googleBadge: {
    fontSize: '10px',
    fontWeight: '600',
    color: '#ffffff',
    fontFamily: FONT_FAMILY,
    background: 'rgba(0, 0, 0, 0.3)',
    padding: '2px 6px',
    borderRadius: '4px'
  },
  bookmarkButton: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    background: 'rgba(0, 0, 0, 0.55)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    zIndex: 2,
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.25)'
  },
  bookmarkIcon: {
    width: '20px',
    height: '20px',
    fill: 'none',
    stroke: '#ffffff',
    strokeWidth: '2',
    strokeLinecap: 'round',
    strokeLinejoin: 'round'
  },
  locationText: {
    fontSize: '11px',
    color: '#999999',
    fontFamily: FONT_FAMILY
  }
}

// ═══════════════════════════════════════════════════════════════════
// 1. HOSTEL CARD
// ═══════════════════════════════════════════════════════════════════
const hostelStyles = {
  card: {
    background: 'rgba(40, 40, 40, 0.95)',
    borderRadius: '16px',
    overflow: 'hidden',
    marginBottom: '16px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    cursor: 'pointer'
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: '240px',
    overflow: 'hidden'
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  offerBadge: {
    position: 'absolute',
    bottom: '0',
    left: '0',
    right: '0',
    width: '100%',
    background: 'linear-gradient(135deg, #1a0a2e 0%, #2d1b69 35%, #1a0a2e 65%, #0a0a0a 100%)',
    color: '#ffffff',
    padding: '4px 16px',
    fontSize: '12px',
    fontWeight: '700',
    fontFamily: FONT_FAMILY,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    zIndex: 2,
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
    boxShadow: '0 -4px 20px rgba(45, 27, 105, 0.4)',
    borderTop: '1px solid rgba(124, 110, 245, 0.25)',
    boxSizing: 'border-box'
  },
  offerIcon: {
    fontSize: '14px',
    filter: 'drop-shadow(0 0 4px rgba(124, 110, 245, 0.6))'
  },
  content: {
    padding: '12px 14px'
  },
  name: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#ffffff',
    fontFamily: FONT_FAMILY,
    margin: '0 0 6px 0',
    lineHeight: '1.3',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical'
  },
  infoRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
    marginBottom: '6px'
  },
  distance: {
    fontSize: '12px',
    color: '#999999',
    fontFamily: FONT_FAMILY,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  priceRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  price: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#ffffff',
    fontFamily: FONT_FAMILY,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    flex: 1,
    marginRight: '8px'
  },
  reviews: {
    fontSize: '11px',
    color: '#999999',
    fontFamily: FONT_FAMILY
  }
}

export const HostelCard = ({ item, onClick, onBookmark, initialSaved = false, compact = false, style = {} }) => {
  const [isSaved, setIsSaved] = useState(initialSaved)
  useEffect(() => { setIsSaved(initialSaved) }, [initialSaved])

  return (
    <div style={{ ...hostelStyles.card, ...style }} onClick={() => onClick?.(item)}>
      <div style={{ ...hostelStyles.imageContainer, height: compact ? '160px' : '240px' }}>
        <img src={item.featuredImage || item.image || (item.images && item.images[0]) || ''} alt={item.name} style={hostelStyles.image} onError={(e) => { e.target.style.display = 'none' }} />

        {!compact && item.images && (
          <div className="image-dots">
            {item.images.map((_, idx) => (
              <div key={idx} className={`image-dot ${idx === 0 ? 'active' : ''}`} />
            ))}
          </div>
        )}

        {!compact && item.offer && (
          <div style={hostelStyles.offerBadge}>
            <span style={hostelStyles.offerIcon}>⚡</span>
            {item.offer}
          </div>
        )}

        <button
          style={{
            ...shared.bookmarkButton,
            background: isSaved ? 'rgba(95, 77, 238, 0.2)' : 'rgba(0, 0, 0, 0.45)',
            border: isSaved ? '1px solid rgba(95, 77, 238, 0.4)' : '1px solid rgba(255, 255, 255, 0.15)',
            transition: 'all 0.2s ease'
          }}
          onClick={(e) => {
            e.stopPropagation()
            setIsSaved(!isSaved)
            onBookmark?.(item)
          }}
        >
          <svg
            style={{
              ...shared.bookmarkIcon,
              fill: isSaved ? '#5f4dee' : 'none',
              stroke: isSaved ? '#5f4dee' : '#ffffff',
              transition: 'all 0.2s ease'
            }}
            viewBox="0 0 24 24"
          >
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
        </button>
      </div>

      <div style={hostelStyles.content}>
        <h3 style={hostelStyles.name}>{item.name}</h3>
        <div style={{ marginBottom: '6px', overflow: 'hidden' }}>
          <span style={hostelStyles.distance}>{item.location}</span>
        </div>
        <div style={{ ...hostelStyles.priceRow, paddingTop: '10px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
          <span style={hostelStyles.price}>₹{item.rent || item.price}/mo</span>
          <div style={{ ...shared.ratingBadge, flexShrink: 0 }}>
            <span style={{ ...shared.ratingText, fontSize: '12px' }}>{item.gender || 'co-ed'}</span>
            <span style={shared.googleBadge}>Google</span>
          </div>
        </div>
      </div>
    </div>
  )
}


// ═══════════════════════════════════════════════════════════════════
// 2. MAID CARD
// ═══════════════════════════════════════════════════════════════════
const maidStyles = {
  card: {
    background: 'rgba(40, 40, 40, 0.95)',
    borderRadius: '12px',
    overflow: 'hidden',
    marginBottom: '12px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    cursor: 'pointer',
    padding: '12px',
  },
  imageContainer: {
    position: 'relative',
    width: '70px',
    height: '70px',
    flexShrink: 0
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    borderRadius: '10px'
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: '-3px',
    right: '-3px',
    width: '20px',
    height: '20px',
    background: '#00b207',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '2px solid #1a1a1a'
  },
  verifiedIcon: { fontSize: '10px', color: '#ffffff' },
  info: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  name: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#ffffff',
    fontFamily: FONT_FAMILY,
    marginBottom: '2px'
  },
  meta: {
    fontSize: '11px',
    color: '#999999',
    fontFamily: FONT_FAMILY
  },
  ratingBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '3px',
    padding: '3px 6px',
    background: '#2196f3',
    borderRadius: '5px',
    height: 'fit-content',
    flexShrink: 0,
    whiteSpace: 'nowrap'
  },
  skillsContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px'
  },
  skillBadge: {
    padding: '3px 8px',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '5px',
    fontSize: '10px',
    fontWeight: '500',
    color: '#ffffff',
    fontFamily: FONT_FAMILY,
    border: '1px solid rgba(255, 255, 255, 0.15)'
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '10px',
    marginTop: '10px',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)'
  },
  price: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#ffffff',
    fontFamily: FONT_FAMILY
  }
}

export const MaidCard = ({ item, onClick, onBookmark, initialSaved = false, compact = false, style = {} }) => {
  const [isSaved, setIsSaved] = useState(initialSaved)
  useEffect(() => { setIsSaved(initialSaved) }, [initialSaved])

  return (
    <div style={{ ...maidStyles.card, ...style }} onClick={() => onClick?.(item)}>
      <div style={{ display: 'flex', flexDirection: 'row', gap: '12px' }}>
        <div style={maidStyles.imageContainer}>
          <img src={item.image || ''} alt={item.name} style={maidStyles.image} onError={(e) => { e.target.style.display = 'none' }} />
          {(item.verified !== false) && (
            <VerifiedBadge
              size={18}
              color="#2196f3"
              style={{ position: 'absolute', bottom: '-4px', right: '-4px' }}
            />
          )}
        </div>
        <div style={maidStyles.info}>
          <div style={maidStyles.header}>
            <div>
              <h3 style={maidStyles.name}>{item.name}</h3>
              <div style={maidStyles.meta}>
                {item.age ? `${item.age} yrs • ` : ''}{item.experience || 0}yr exp
              </div>
            </div>
            <div style={maidStyles.ratingBadge}>
              <span style={{ ...shared.ratingText, fontSize: '11px', whiteSpace: 'nowrap' }}>{item.cookingType || 'veg'}</span>
            </div>
          </div>
          <div style={maidStyles.skillsContainer}>
            {(item.skills || []).map((skill, idx) => (
              <span key={idx} style={maidStyles.skillBadge}>{skill}</span>
            ))}
          </div>
        </div>
      </div>
      <div style={maidStyles.footer}>
        <div>
          <div style={maidStyles.price}>₹{item.price}/mo</div>
          <div style={shared.locationText}>{item.location}</div>
        </div>
        {onBookmark && (
          <button
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: isSaved ? 'rgba(33, 150, 243, 0.15)' : 'rgba(0, 0, 0, 0.45)',
              border: isSaved ? '1px solid rgba(33, 150, 243, 0.3)' : '1px solid rgba(255, 255, 255, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onClick={(e) => {
              e.stopPropagation()
              setIsSaved(!isSaved)
              onBookmark?.(item)
            }}
          >
            <svg
              style={{
                ...shared.bookmarkIcon,
                width: '16px',
                height: '16px',
                fill: isSaved ? '#2196f3' : 'none',
                stroke: isSaved ? '#2196f3' : '#ffffff',
                transition: 'all 0.2s ease'
              }}
              viewBox="0 0 24 24"
            >
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}


// ═══════════════════════════════════════════════════════════════════
// 3. CHEF CARD (Horizontal layout like Maid Card)
// ═══════════════════════════════════════════════════════════════════
const chefStyles = {
  card: {
    background: 'rgba(40, 40, 40, 0.95)',
    borderRadius: '12px',
    overflow: 'hidden',
    marginBottom: '12px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    cursor: 'pointer',
    padding: '12px',
  },
  imageContainer: {
    position: 'relative',
    width: '70px',
    height: '70px',
    flexShrink: 0
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    borderRadius: '10px'
  },
  info: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  name: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#ffffff',
    fontFamily: FONT_FAMILY,
    marginBottom: '2px'
  },
  meta: {
    fontSize: '11px',
    color: '#999999',
    fontFamily: FONT_FAMILY
  },
  ratingBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '3px',
    padding: '3px 6px',
    background: '#4caf50',
    borderRadius: '5px',
    height: 'fit-content',
    flexShrink: 0,
    whiteSpace: 'nowrap'
  },
  specialtiesContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px'
  },
  specialtyBadge: {
    padding: '3px 8px',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '5px',
    fontSize: '10px',
    fontWeight: '500',
    color: '#ffffff',
    fontFamily: FONT_FAMILY,
    border: '1px solid rgba(255, 255, 255, 0.15)'
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '10px',
    marginTop: '10px',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)'
  },
  price: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#ffffff',
    fontFamily: FONT_FAMILY
  }
}

export const ChefCard = ({ item, onClick, onBookmark, initialSaved = false, compact = false, style = {} }) => {
  const [isSaved, setIsSaved] = useState(initialSaved)
  useEffect(() => { setIsSaved(initialSaved) }, [initialSaved])

  return (
    <div style={{ ...chefStyles.card, ...style }} onClick={() => onClick?.(item)}>
      <div style={{ display: 'flex', flexDirection: 'row', gap: '12px' }}>
        <div style={chefStyles.imageContainer}>
          <img src={item.image || ''} alt={item.name} style={chefStyles.image} onError={(e) => { e.target.style.display = 'none' }} />
          {(item.verified !== false) && (
            <VerifiedBadge
              size={18}
              color="#4caf50"
              style={{ position: 'absolute', bottom: '-4px', right: '-4px' }}
            />
          )}
        </div>
        <div style={chefStyles.info}>
          <div style={chefStyles.header}>
            <div>
              <h3 style={chefStyles.name}>{item.name}</h3>
              <div style={chefStyles.meta}>
                {item.experience || 0}yr exp • {item.cuisine || 'multi-cuisine'}
              </div>
            </div>
            <div style={chefStyles.ratingBadge}>
              <span style={{ ...shared.ratingText, fontSize: '11px', whiteSpace: 'nowrap' }}>{item.cuisine || ''}</span>
            </div>
          </div>
          <div style={chefStyles.specialtiesContainer}>
            {(item.specialties || []).map((specialty, idx) => (
              <span key={idx} style={chefStyles.specialtyBadge}>{specialty}</span>
            ))}
          </div>
        </div>
      </div>
      <div style={chefStyles.footer}>
        <div>
          <div style={chefStyles.price}>₹{item.price}/mo</div>
          <div style={shared.locationText}>{item.location}</div>
        </div>
        {onBookmark && (
          <button
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: isSaved ? 'rgba(76, 175, 80, 0.15)' : 'rgba(0, 0, 0, 0.45)',
              border: isSaved ? '1px solid rgba(76, 175, 80, 0.3)' : '1px solid rgba(255, 255, 255, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onClick={(e) => {
              e.stopPropagation()
              setIsSaved(!isSaved)
              onBookmark?.(item)
            }}
          >
            <svg
              style={{
                ...shared.bookmarkIcon,
                width: '16px',
                height: '16px',
                fill: isSaved ? '#4caf50' : 'none',
                stroke: isSaved ? '#4caf50' : '#ffffff',
                transition: 'all 0.2s ease'
              }}
              viewBox="0 0 24 24"
            >
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}


// ═══════════════════════════════════════════════════════════════════
// 4. TIFFIN CARD
// ═══════════════════════════════════════════════════════════════════
const tiffinStyles = {
  card: {
    background: 'rgba(40, 40, 40, 0.95)',
    borderRadius: '14px',
    overflow: 'hidden',
    marginBottom: '14px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    cursor: 'pointer'
  },
  imageWrapper: {
    position: 'relative',
    width: '100%',
    height: '200px',
    overflow: 'hidden'
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  trialBadge: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)',
    color: '#000000',
    padding: '4px 10px',
    borderRadius: '6px',
    fontSize: '10px',
    fontWeight: '700',
    fontFamily: FONT_FAMILY,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)'
  },
  deliveryBadge: {
    position: 'absolute',
    bottom: '12px',
    left: '12px',
    background: 'rgba(0, 0, 0, 0.75)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    padding: '4px 10px',
    borderRadius: '8px',
    fontSize: '11px',
    fontWeight: '600',
    color: '#ffffff',
    fontFamily: FONT_FAMILY,
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  content: { padding: '14px' },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '8px'
  },
  name: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#ffffff',
    fontFamily: FONT_FAMILY,
    marginBottom: '3px',
    flex: 1
  },
  type: {
    fontSize: '11px',
    color: '#ffc107',
    fontFamily: FONT_FAMILY,
    fontWeight: '600',
    background: 'rgba(255, 193, 7, 0.15)',
    padding: '3px 8px',
    borderRadius: '4px',
    border: '1px solid rgba(255, 193, 7, 0.3)'
  },
  mealsRow: {
    display: 'flex',
    gap: '6px',
    marginBottom: '8px'
  },
  mealBadge: {
    padding: '4px 10px',
    background: 'rgba(255, 193, 7, 0.1)',
    borderRadius: '6px',
    fontSize: '11px',
    fontWeight: '500',
    color: '#ffc107',
    fontFamily: FONT_FAMILY,
    border: '1px solid rgba(255, 193, 7, 0.2)'
  },
  cuisineRow: {
    display: 'flex',
    gap: '6px',
    marginBottom: '10px',
    flexWrap: 'wrap'
  },
  cuisineBadge: {
    padding: '3px 8px',
    background: 'rgba(255, 255, 255, 0.08)',
    borderRadius: '5px',
    fontSize: '10px',
    fontWeight: '500',
    color: '#cccccc',
    fontFamily: FONT_FAMILY
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '10px',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)'
  },
  priceSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  },
  price: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#ffffff',
    fontFamily: FONT_FAMILY
  },
  pricePerMeal: {
    fontSize: '10px',
    color: '#999999',
    fontFamily: FONT_FAMILY
  },
  ratingLocation: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '3px'
  }
}

const getMealIcon = (meal) => {
  if (meal === 'Breakfast') return '🌅'
  if (meal === 'Lunch') return '🍱'
  return '🌙'
}

export const TiffinCard = ({ item, onClick, onBookmark, initialSaved = false, compact = false, style = {} }) => {
  const [isSaved, setIsSaved] = useState(initialSaved)
  useEffect(() => { setIsSaved(initialSaved) }, [initialSaved])

  return (
    <div style={{ ...tiffinStyles.card, ...style }} onClick={() => onClick?.(item)}>
      <div style={{ ...tiffinStyles.imageWrapper, height: compact ? '140px' : '200px' }}>
        <img src={item.featuredImage || item.image || ''} alt={item.name} style={tiffinStyles.image} onError={(e) => { e.target.style.display = 'none' }} />
        <div style={tiffinStyles.deliveryBadge}>
          <span>🚚</span> {item.delivery || 'Free'}
        </div>
        <button
          style={{
            ...shared.bookmarkButton,
            background: isSaved ? 'rgba(255, 193, 7, 0.2)' : 'rgba(0, 0, 0, 0.45)',
            border: isSaved ? '1px solid rgba(255, 193, 7, 0.4)' : '1px solid rgba(255, 255, 255, 0.15)',
            transition: 'all 0.2s ease'
          }}
          onClick={(e) => {
            e.stopPropagation()
            setIsSaved(!isSaved)
            onBookmark?.(item)
          }}
        >
          <svg
            style={{
              ...shared.bookmarkIcon,
              fill: isSaved ? '#ffc107' : 'none',
              stroke: isSaved ? '#ffc107' : '#ffffff',
              transition: 'all 0.2s ease'
            }}
            viewBox="0 0 24 24"
          >
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
        </button>
      </div>
      <div style={tiffinStyles.content}>
        <div style={tiffinStyles.header}>
          <div style={{ flex: 1 }}>
            <h3 style={tiffinStyles.name}>{item.name}</h3>
          </div>
          <div style={tiffinStyles.type}>{item.type}</div>
        </div>
        {!compact && (item.cuisines || []).length > 0 && (
          <div style={tiffinStyles.cuisineRow}>
            {item.cuisines.map((cuisine, idx) => (
              <span key={idx} style={tiffinStyles.cuisineBadge}>{cuisine}</span>
            ))}
          </div>
        )}
        <div style={tiffinStyles.footer}>
          <div style={tiffinStyles.priceSection}>
            <div style={tiffinStyles.price}>₹{item.price}/mo</div>
            {item.pricePerMeal && (
              <div style={tiffinStyles.pricePerMeal}>{item.pricePerMeal}</div>
            )}
          </div>
          <div style={tiffinStyles.ratingLocation}>
            <div style={{ ...shared.ratingBadge, background: '#ffc107', padding: '3px 8px' }}>
              <span style={{ ...shared.ratingText, fontSize: '11px', color: '#000000' }}>
                {item.foodType || 'Veg'}
              </span>
            </div>
            <div style={shared.locationText}>{item.location}</div>
          </div>
        </div>
      </div>
    </div>
  )
}


// ═══════════════════════════════════════════════════════════════════
// 5. FLAT CARD
// ═══════════════════════════════════════════════════════════════════
const flatStyles = {
  card: {
    background: 'rgba(30, 30, 30, 0.9)',
    borderRadius: '16px',
    overflow: 'hidden',
    marginBottom: '16px',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    cursor: 'pointer'
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: '240px',
    overflow: 'hidden'
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  bhkBadge: {
    position: 'absolute',
    top: '12px',
    left: '12px',
    background: 'rgba(255, 87, 34, 0.9)',
    padding: '4px 10px',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: '700',
    color: '#ffffff',
    fontFamily: FONT_FAMILY
  },
  furnishingBadge: {
    position: 'absolute',
    bottom: '12px',
    left: '12px',
    background: 'rgba(0, 0, 0, 0.75)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    padding: '4px 10px',
    borderRadius: '8px',
    fontSize: '11px',
    fontWeight: '600',
    color: '#ffffff',
    fontFamily: FONT_FAMILY
  },
  availableBadge: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    background: 'rgba(76, 175, 80, 0.85)',
    padding: '4px 10px',
    borderRadius: '8px',
    fontSize: '11px',
    fontWeight: '600',
    color: '#ffffff',
    fontFamily: FONT_FAMILY
  },
  content: { padding: '14px' },
  nameRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '8px'
  },
  name: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#ffffff',
    fontFamily: FONT_FAMILY,
    margin: 0,
    flex: 1,
    lineHeight: '1.3'
  },
  ratingBadge: {
    background: '#00a000',
    padding: '3px 8px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '700',
    color: '#ffffff',
    marginLeft: '8px',
    flexShrink: 0,
    fontFamily: FONT_FAMILY
  },
  meta: {
    fontSize: '13px',
    color: '#999999',
    fontFamily: FONT_FAMILY,
    marginBottom: '10px'
  },
  amenitiesRow: {
    display: 'flex',
    gap: '4px',
    flexWrap: 'wrap',
    marginBottom: '12px'
  },
  amenityBadge: {
    padding: '3px 8px',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '5px',
    fontSize: '10px',
    fontWeight: '500',
    color: '#ffffff',
    fontFamily: FONT_FAMILY,
    border: '1px solid rgba(255, 255, 255, 0.15)'
  },
  priceRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  price: {
    fontSize: '17px',
    fontWeight: '700',
    color: '#ffffff',
    fontFamily: FONT_FAMILY
  },
  deposit: {
    fontSize: '12px',
    color: '#999999',
    fontFamily: FONT_FAMILY
  },
  reviews: {
    fontSize: '12px',
    color: '#999999',
    fontFamily: FONT_FAMILY
  }
}

export const FlatCard = ({ item, onClick, onBookmark, initialSaved = false, compact = false, style = {} }) => {
  const [isSaved, setIsSaved] = useState(initialSaved)
  useEffect(() => { setIsSaved(initialSaved) }, [initialSaved])

  return (
    <div style={{ ...flatStyles.card, ...style }} onClick={() => onClick?.(item)}>
      <div style={flatStyles.imageContainer}>
        <img src={item.featuredImage || (item.images && item.images[0]) || item.image || ''} alt={item.name} style={flatStyles.image} onError={(e) => { e.target.style.display = 'none' }} />
        {item.bhk && <div style={flatStyles.bhkBadge}>{item.bhk}</div>}
        {item.furnishing && <div style={flatStyles.furnishingBadge}>{item.furnishing}</div>}
        {!item.bhk && item.type && (
          <div style={{
            position: 'absolute',
            bottom: '12px',
            left: '12px',
            background: 'linear-gradient(135deg, #ff5722 0%, #e64a19 50%, #d84315 100%)',
            color: '#ffffff',
            padding: '6px 12px',
            borderRadius: '6px',
            fontSize: '12px',
            fontWeight: '700',
            fontFamily: FONT_FAMILY,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            zIndex: 2,
            boxShadow: '0 2px 8px rgba(255, 87, 34, 0.4)'
          }}>
            <span style={{ fontSize: '14px' }}>🏠</span>
            {item.type}
          </div>
        )}
        <button
          style={{
            ...shared.bookmarkButton,
            background: isSaved ? 'rgba(255, 87, 34, 0.2)' : 'rgba(0, 0, 0, 0.45)',
            border: isSaved ? '1px solid rgba(255, 87, 34, 0.4)' : '1px solid rgba(255, 255, 255, 0.15)',
            transition: 'all 0.2s ease'
          }}
          onClick={(e) => {
            e.stopPropagation()
            setIsSaved(!isSaved)
            onBookmark?.(item)
          }}
        >
          <svg
            style={{
              ...shared.bookmarkIcon,
              fill: isSaved ? '#ff5722' : 'none',
              stroke: isSaved ? '#ff5722' : '#ffffff',
              transition: 'all 0.2s ease'
            }}
            viewBox="0 0 24 24"
          >
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
        </button>
      </div>

      <div style={flatStyles.content}>
        <h3 style={{ ...flatStyles.name, marginBottom: '4px' }}>{item.name}</h3>
        <div style={flatStyles.meta}>
          {item.location}{item.floor ? ` • ${item.floor}` : ''}
        </div>
        {!compact && (item.amenities || []).length > 0 && (
          <div style={flatStyles.amenitiesRow}>
            {item.amenities.map((amenity, idx) => (
              <span key={idx} style={flatStyles.amenityBadge}>{amenity}</span>
            ))}
          </div>
        )}
        <div style={{ ...flatStyles.priceRow, paddingTop: '10px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
          <div>
            <div style={flatStyles.price}>₹{item.rent || item.price}/mo</div>
            {!compact && item.deposit && <div style={flatStyles.deposit}>Deposit: {item.deposit}</div>}
          </div>
          <div style={{ ...shared.ratingBadge, flexShrink: 0 }}>
            <span style={{ ...shared.ratingText, fontSize: '12px' }}>{item.bhk || '1 BHK'}</span>
            <span style={shared.googleBadge}>Google</span>
          </div>
        </div>
      </div>
    </div>
  )
}
