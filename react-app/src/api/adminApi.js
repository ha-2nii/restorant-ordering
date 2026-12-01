export async function fetchStats() {
  const res = await fetch('/api/admin/stats.php')
  return res.json()
}

export async function fetchAdminOrders() {
  const res = await fetch('/api/admin/get_orders.php')
  return res.json()
}

export async function fetchAdminMenu() {
  const res = await fetch('/api/admin/manage_menu.php')
  return res.json()
}

export async function fetchCustomers() {
  const res = await fetch('/api/admin/customers.php')
  return res.json()
}

export async function updateOrderStatus(orderId, status) {
  const res = await fetch('/api/admin/update_order_status.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ order_id: orderId, status }),
  })
  return res.json()
}

export async function saveDish(dish) {
  const method = dish.id ? 'PUT' : 'POST'
  const res = await fetch('/api/admin/manage_menu.php', {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dish),
  })
  return res.json()
}

export async function deleteDish(id) {
  const res = await fetch(`/api/admin/manage_menu.php?id=${id}`, {
    method: 'DELETE',
  })
  return res.json()
}

export async function toggleDish(id, available) {
  const res = await fetch('/api/admin/manage_menu.php', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, is_available: available }),
  })
  return res.json()
}
