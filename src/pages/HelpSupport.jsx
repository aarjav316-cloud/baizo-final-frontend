import { useState } from 'react'

const HelpSupport = ({ onBack }) => {
  const [expandedFaq, setExpandedFaq] = useState(null)

  const faqs = [
    { 
      q: "How do I cancel a booking?", 
      a: "Go to 'My Bookings', select the booking you want to cancel, and click on 'Cancel Booking'. Refunds will be processed as per our cancellation policy." 
    },
    { 
      q: "How to list my property on Baiso?", 
      a: "Navigate to 'Work with Baiso' section in your profile and select the appropriate option (Give room on rent, List Your Flat, etc.). Fill in the required details and submit." 
    },
    { 
      q: "Is there any refund policy?", 
      a: "Yes, refunds are available based on the cancellation timeline. Cancellations made 24 hours before check-in receive full refund, while later cancellations may have deductions." 
    },
    { 
      q: "How can I change my payment method?", 
      a: "Go to Profile > Payment Methods. You can add, remove, or set a default payment method from there." 
    }
  ]

  const styles = {
    container: { minHeight: '100vh', background: '#1a1a1a', display: 'flex', flexDirection: 'column' },
    header: {padding: '16px', display: 'flex', alignItems: 'center', gap: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' },
    backButton: { width: '40px', height: '40px', borderRadius: '50%', background: 'transparent', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
    backIcon: { width: '24px', height: '24px', fill: 'none', stroke: '#ffffff', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round' },
    headerTitle: { fontSize: '20px', fontWeight: '600', color: '#ffffff', fontFamily: "'Okra', sans-serif" },
    content: { padding: '20px 16px', flex: 1, overflowY: 'auto' },
    heroTitle: { fontSize: '20px', fontWeight: '700', color: '#fff', marginBottom: '6px', fontFamily: "'Okra', sans-serif" },
    heroSubtitle: { fontSize: '13px', color: '#999', marginBottom: '20px', fontFamily: "'Okra', sans-serif" },
    
    contactGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '12px',
      marginBottom: '24px'
    },
    contactCard: { 
      background: 'rgba(40,40,40,0.6)', 
      border: '1px solid rgba(255, 255, 255, 0.08)', 
      borderRadius: '12px', 
      padding: '16px', 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center',
      gap: '10px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      minHeight: '110px',
      justifyContent: 'center'
    },
    contactIconWrapper: { 
      width: '44px', 
      height: '44px', 
      borderRadius: '10px', 
      background: 'rgba(95, 77, 238, 0.15)', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      border: '1px solid rgba(95, 77, 238, 0.3)'
    },
    contactIcon: {
      width: '22px',
      height: '22px',
      fill: 'none',
      stroke: '#5f4dee',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    contactTitle: { fontSize: '14px', fontWeight: '600', color: '#fff', fontFamily: "'Okra', sans-serif", textAlign: 'center' },
    contactSubtitle: { fontSize: '11px', color: '#999', fontFamily: "'Okra', sans-serif", textAlign: 'center', lineHeight: '1.3' },
    
    sectionTitle: { fontSize: '16px', fontWeight: '700', color: '#fff', marginBottom: '12px', fontFamily: "'Okra', sans-serif" },
    
    faqItem: { 
      background: 'rgba(40,40,40,0.6)', 
      padding: '14px 16px', 
      borderRadius: '12px', 
      marginBottom: '10px', 
      border: '1px solid rgba(255,255,255,0.08)',
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    },
    faqHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '12px'
    },
    faqQ: { 
      fontSize: '14px', 
      fontWeight: '600', 
      color: '#fff', 
      fontFamily: "'Okra', sans-serif",
      flex: 1
    },
    faqIcon: {
      width: '18px',
      height: '18px',
      fill: 'none',
      stroke: '#999',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      transition: 'transform 0.2s ease',
      flexShrink: 0
    },
    faqA: {
      fontSize: '13px',
      color: '#aaa',
      fontFamily: "'Okra', sans-serif",
      lineHeight: '1.5',
      marginTop: '10px',
      paddingTop: '10px',
      borderTop: '1px solid rgba(255, 255, 255, 0.05)'
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button style={styles.backButton} onClick={onBack}>
          <svg style={styles.backIcon} viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
        </button>
        <div style={styles.headerTitle}>Help & Support</div>
      </div>

      <div style={styles.content}>
        <div style={styles.heroTitle}>How can we help you?</div>
        <div style={styles.heroSubtitle}>Get in touch with our team or browse FAQs</div>

        <div style={styles.contactGrid}>
          <div 
            style={styles.contactCard}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(50,50,50,0.8)'
              e.currentTarget.style.borderColor = 'rgba(95, 77, 238, 0.3)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(40,40,40,0.6)'
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'
            }}
          >
            <div style={styles.contactIconWrapper}>
              <svg style={styles.contactIcon} viewBox="0 0 24 24">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
            </div>
            <div style={styles.contactTitle}>Live Chat</div>
            <div style={styles.contactSubtitle}>Reply in 2 mins</div>
          </div>

          <div 
            style={styles.contactCard}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(50,50,50,0.8)'
              e.currentTarget.style.borderColor = 'rgba(95, 77, 238, 0.3)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(40,40,40,0.6)'
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'
            }}
          >
            <div style={styles.contactIconWrapper}>
              <svg style={styles.contactIcon} viewBox="0 0 24 24">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
            </div>
            <div style={styles.contactTitle}>Call Us</div>
            <div style={styles.contactSubtitle}>1800-123-4567</div>
          </div>

          <div 
            style={styles.contactCard}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(50,50,50,0.8)'
              e.currentTarget.style.borderColor = 'rgba(95, 77, 238, 0.3)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(40,40,40,0.6)'
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'
            }}
          >
            <div style={styles.contactIconWrapper}>
              <svg style={styles.contactIcon} viewBox="0 0 24 24">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
            </div>
            <div style={styles.contactTitle}>Email</div>
            <div style={styles.contactSubtitle}>support@baiso.com</div>
          </div>

          <div 
            style={styles.contactCard}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(50,50,50,0.8)'
              e.currentTarget.style.borderColor = 'rgba(95, 77, 238, 0.3)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(40,40,40,0.6)'
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'
            }}
          >
            <div style={styles.contactIconWrapper}>
              <svg style={styles.contactIcon} viewBox="0 0 24 24">
                <path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/>
                <path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z"/>
              </svg>
            </div>
            <div style={styles.contactTitle}>Visit Us</div>
            <div style={styles.contactSubtitle}>Find office</div>
          </div>
        </div>

        <div style={styles.sectionTitle}>Frequently Asked Questions</div>
        
        {faqs.map((faq, i) => (
          <div 
            key={i} 
            style={styles.faqItem}
            onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(50,50,50,0.8)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(40,40,40,0.6)'
            }}
          >
            <div style={styles.faqHeader}>
              <div style={styles.faqQ}>{faq.q}</div>
              <svg 
                style={{
                  ...styles.faqIcon,
                  transform: expandedFaq === i ? 'rotate(180deg)' : 'rotate(0deg)'
                }} 
                viewBox="0 0 24 24"
              >
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </div>
            {expandedFaq === i && (
              <div style={styles.faqA}>{faq.a}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default HelpSupport
