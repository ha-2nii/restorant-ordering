export async function login({ email, password }) {
  const res = await fetch('/api/auth/login.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const data = await res.json()
  if (!data.success) throw new Error(data.message || 'Login failed')
  return data
}

export async function register({ name, email, password, phone }) {
  const res = await fetch('/api/auth/register.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, phone }),
  })
  const data = await res.json()
  if (!data.success) throw new Error(data.message || 'Registration failed')
  return data
}

export async function logout() {
  try {
    await fetch('/api/auth/logout.php')
  } catch (_) {}
}

export async function getMe(userId) {
  const res = await fetch(`/api/auth/me.php?user_id=${userId}`)
  const data = await res.json()
  return data
}
