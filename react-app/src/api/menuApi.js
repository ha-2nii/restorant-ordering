const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80'

function mapItem(item) {
  return {
    id: String(item.id),
    name: item.name,
    cuisine: item.category || 'Habesha',
    price: parseFloat(item.price),
    prepTime: '20-30m',
    rating: 5.0,
    reviews: 1,
    isPopular: false,
    isChefPick: false,
    isSpicy: false,
    isVegetarian: false,
    image: item.image || FALLBACK_IMAGE,
    description: item.description || '',
    addons: [],
  }
}

export async function fetchMenu() {
  const res = await fetch('/api/menu/get_menu.php')
  if (!res.ok) throw new Error('API unavailable')
  const data = await res.json()
  if (!data.success || !Array.isArray(data.items)) throw new Error('Invalid response')
  return data.items.map(mapItem)
}

export { mapItem }
