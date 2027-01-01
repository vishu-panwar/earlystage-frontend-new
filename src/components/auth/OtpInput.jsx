import { useEffect, useRef } from 'react'

export function OtpInput({
  value = '',
  onChange,
  onComplete,
  disabled = false,
  error = false,
  autoFocus = true,
  idPrefix = 'otp',
}) {
  const inputRefs = useRef([])
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '')

  useEffect(() => {
    if (autoFocus && !disabled) {
      inputRefs.current[0]?.focus()
    }
  }, [autoFocus, disabled])

  const emit = (nextDigits) => {
    const joined = nextDigits.join('').replace(/\D/g, '').slice(0, 6)
    onChange(joined)
    if (joined.length === 6 && onComplete) {
      onComplete(joined)
    }
  }

  const handleChange = (index, rawValue) => {
    const cleaned = rawValue.replace(/\D/g, '')
    if (!cleaned) {
      const next = [...digits]
      next[index] = ''
      emit(next)
      return
    }
    const next = [...digits]
    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, 6 - index).split('')
      chars.forEach((ch, offset) => {
        next[index + offset] = ch
      })
      const focusIdx = Math.min(5, index + chars.length)
      inputRefs.current[focusIdx]?.focus()
      emit(next)
      return
    }
    next[index] = cleaned[0]
    emit(next)
    if (index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        const next = [...digits]
        next[index - 1] = ''
        emit(next)
        inputRefs.current[index - 1]?.focus()
        e.preventDefault()
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus()
      e.preventDefault()
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus()
      e.preventDefault()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = (e.clipboardData?.getData('text') || '')
      .replace(/\D/g, '')
      .slice(0, 6)
    if (!pasted) return
    const next = Array.from({ length: 6 }, (_, i) => pasted[i] || '')
    emit(next)
    const focusIdx = Math.min(5, pasted.length - 1)
    inputRefs.current[Math.max(0, focusIdx)]?.focus()
  }

  return (
    <div
      className={`otp-box-row ${error ? 'has-error' : ''}`}
      role="group"
      aria-label="6-digit verification code"
      onPaste={handlePaste}
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el
          }}
          id={`${idPrefix}-${index}`}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={6}
          disabled={disabled}
          value={digit}
          aria-label={`Digit ${index + 1}`}
          className={`otp-digit ${digit ? 'filled' : ''}`}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  )
}
