export async function createOrder(payload) {
  const res = await fetch('/api/orders/create.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await res.json()
  return data
}

export async function getUserOrders(userId) {
  const res = await fetch(`/api/orders/get_orders.php?user_id=${userId}`)
  const data = await res.json()
  return data
}
