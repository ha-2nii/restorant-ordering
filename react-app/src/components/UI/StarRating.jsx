import React from 'react'

export default function StarRating({ rating, max = 5 }) {
  return (
    <span className="star-rating-row">
      {Array.from({ length: max }, (_, i) => (
        <i
          key={i}
          className={`fa-${i < Math.floor(rating) ? 'solid' : i < rating ? 'solid' : 'regular'} fa-star`}
          style={{ color: 'var(--star)', fontSize: '0.75rem' }}
        ></i>
      ))}
    </span>
  )
}
