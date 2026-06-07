import React, { useState, useEffect } from 'react';
import { fetchReviews, submitReview } from '../services/api';

const ReviewSection = ({ itemId, type }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadReviews();
  }, [itemId, type]);

  const loadReviews = async () => {
    setLoading(true);
    const data = await fetchReviews(type, itemId);
    if (data && data.reviews) {
      setReviews(data.reviews);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Please select a rating');
      return;
    }
    if (comment.length < 10) {
      setError('Review must be at least 10 characters long');
      return;
    }

    setSubmitting(true);
    setError('');

    const res = await submitReview(type, itemId, rating, comment);
    
    setSubmitting(false);

    if (res && res.success) {
      setShowForm(false);
      setRating(0);
      setComment('');
      // Reload reviews
      loadReviews();
    } else {
      setError(res?.message || 'Failed to submit review');
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div style={{ marginTop: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{
          fontSize: '16px',
          fontWeight: '600',
          color: '#ffffff',
          fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
        }}>
          Customer Reviews ({reviews.length})
        </div>
        {!showForm && (
          <button 
            onClick={() => setShowForm(true)}
            style={{
              background: 'transparent',
              border: '1px solid #ffc107',
              color: '#ffc107',
              padding: '6px 12px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              fontFamily: "'Okra', sans-serif"
            }}
          >
            Write a Review
          </button>
        )}
      </div>

      {showForm && (
        <div style={{
          background: 'rgba(40, 40, 40, 0.8)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '20px'
        }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#fff', fontFamily: "'Okra', sans-serif" }}>Write your review</h3>
          
          {error && (
            <div style={{ color: '#ff5252', fontSize: '12px', marginBottom: '10px', fontFamily: "'Okra', sans-serif" }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: '4px', marginBottom: '16px' }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <span 
                key={star}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
                style={{ 
                  cursor: 'pointer', 
                  fontSize: '24px', 
                  color: (hoverRating || rating) >= star ? '#ffc107' : '#555',
                  transition: 'color 0.2s'
                }}
              >
                ★
              </span>
            ))}
          </div>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us about your experience... (min 10 characters)"
            style={{
              width: '100%',
              minHeight: '80px',
              background: 'rgba(0, 0, 0, 0.2)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '8px',
              padding: '12px',
              color: '#fff',
              fontSize: '13px',
              fontFamily: "'Okra', sans-serif",
              resize: 'vertical',
              marginBottom: '12px',
              boxSizing: 'border-box'
            }}
          />

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button 
              onClick={() => setShowForm(false)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#999',
                fontSize: '13px',
                cursor: 'pointer',
                fontFamily: "'Okra', sans-serif"
              }}
            >
              Cancel
            </button>
            <button 
              onClick={handleSubmit}
              disabled={submitting}
              style={{
                background: '#ffc107',
                border: 'none',
                color: '#000',
                padding: '8px 16px',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: '600',
                cursor: submitting ? 'not-allowed' : 'pointer',
                opacity: submitting ? 0.7 : 1,
                fontFamily: "'Okra', sans-serif"
              }}
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div style={{ color: '#999', fontSize: '13px', textAlign: 'center', padding: '20px', fontFamily: "'Okra', sans-serif" }}>
          Loading reviews...
        </div>
      ) : reviews.length === 0 ? (
        <div style={{ color: '#999', fontSize: '13px', textAlign: 'center', padding: '20px', fontFamily: "'Okra', sans-serif", background: 'rgba(40,40,40,0.4)', borderRadius: '12px' }}>
          No reviews yet. Be the first to review!
        </div>
      ) : (
        <div style={{ maxHeight: '400px', overflowY: 'auto', paddingRight: '4px' }}>
          {reviews.map((review) => (
            <div 
              key={review._id}
              style={{
                background: 'rgba(40, 40, 40, 0.8)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '12px',
                padding: '14px',
                marginBottom: '10px'
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '10px'
              }}>
                <div>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#ffffff',
                    fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                    marginBottom: '2px'
                  }}>
                    {review.userId?.name || 'Anonymous User'}
                  </div>
                  <div style={{
                    fontSize: '11px',
                    color: '#999999',
                    fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
                  }}>
                    {formatDate(review.createdAt)}
                  </div>
                </div>
                <div style={{
                  padding: '4px 10px',
                  background: '#ffc107',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#000000',
                  fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
                }}>
                  {review.rating} ★
                </div>
              </div>
              <div style={{
                fontSize: '13px',
                color: '#cccccc',
                fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                lineHeight: '1.5'
              }}>
                {review.comment}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReviewSection;
