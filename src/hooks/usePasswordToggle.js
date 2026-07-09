import { useState } from 'react'

export function usePasswordToggle() {
  const [showPassword, setShowPassword] = useState(false)

  const togglePassword = () => setShowPassword((prev) => !prev)
  const inputType = showPassword ? 'text' : 'password'

  return { showPassword, togglePassword, inputType }
}
