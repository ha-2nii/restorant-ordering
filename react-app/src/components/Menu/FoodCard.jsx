import React from 'react'

export default function FoodCard({ dish, onQuickAdd, onCustomize }) {
  let badge = null
  if (dish.isChefPick) {
    badge = (
      <span className="badge-tag chef">
        <i className="fa-solid fa-crown"></i> Chef's Pick
      </span>
    )
  } else if (dish.isPopular) {
    badge = (
      <span className="badge-tag popular">
        <i className="fa-solid fa-fire"></i> Best Seller
      </span>
    )
  }

  return (
    <article className="food-card" data-id={dish.id}>
      <div className="food-card-media">
        <img src={dish.image} alt={dish.name} className="food-img" loading="lazy" />
        <div className="food-card-badges">
          {badge}
        </div>
        <div className="food-prep-tag">
          <i className="fa-regular fa-clock"></i> {dish.prepTime}
        </div>
      </div>
      <div className="food-card-body">
        <div className="food-header-row">
          <span className="food-category-pill">{dish.cuisine}</span>
          <span className="food-rating-pill">
            <i className="fa-solid fa-star"></i> {dish.rating.toFixed(1)}
            <small style={{ color: 'var(--text-subtle)', fontWeight: 500 }}>({dish.reviews})</small>
          </span>
        </div>
        <h3 className="food-title">
          {dish.name}
          {dish.isSpicy && <i className="fa-solid fa-pepper-hot" title="Spicy" style={{ color: '#f25430', marginLeft: 6 }}></i>}
          {dish.isVegetarian && <i className="fa-solid fa-leaf" title="Vegetarian" style={{ color: '#22c55e', marginLeft: 4 }}></i>}
        </h3>
        <p className="food-desc">{dish.description}</p>
        <div className="food-card-footer">
          <span className="food-price">{dish.price.toFixed(2)} Birr</span>
          <div className="card-action-btns">
            <button
              className="btn-customize-dish"
              onClick={() => onCustomize(dish)}
              title={`Customize ${dish.name}`}
              aria-label={`Customize ${dish.name}`}
            >
              <i className="fa-solid fa-sliders"></i>
            </button>
            <button
              className="btn-card-add-food"
              onClick={() => onQuickAdd(dish)}
              aria-label={`Add ${dish.name} to order`}
            >
              <i className="fa-solid fa-plus"></i> Add
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
