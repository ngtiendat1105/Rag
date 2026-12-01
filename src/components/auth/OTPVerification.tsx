'use client'

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type MouseEvent } from 'react'
import { AlertCircle, ArrowLeft, Check, Clock3, Loader2, MailCheck, RotateCcw } from 'lucide-react'
import theme from '@/components/tuan/ui/theme.module.css'
import styles from './auth-form.module.css'

interface OTPVerificationProps {
  email: string
  onVerify: (otp: string) => Promise<void>
  onResendCode: () => Promise<void>
  onBack: () => void
}

type Feedback = { kind: 'code-error' | 'resend-error' | 'sent'; message: string }

const codeLength = 6
const slots = Array.from({ length: codeLength }, (_, index) => index)

function maskEmail(email: string) {
  const [name, domain] = email.split('@')
  if (!name || !domain) return email
  return `${name[0]}${'*'.repeat(Math.max(1, name.length - 2))}${name.length > 1 ? name.slice(-1) : ''}@${domain}`
}

export default function OTPVerification({ email, onVerify, onResendCode, onBack }: OTPVerificationProps) {
  const input = useRef<HTMLInputElement>(null)
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [countdown, setCountdown] = useState(60)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [complete, setComplete] = useState(false)
  const [[selectionStart, selectionEnd], setSelection] = useState<[number, number]>([0, 0])
  const activeDigit = selectionStart === selectionEnd ? Math.min(selectionStart, codeLength - 1) : -1
  const codeError = feedback?.kind === 'code-error'
  const remaining = [Math.floor(countdown / 60), countdown % 60].map(value => String(value).padStart(2, '0')).join(':')

  useEffect(() => { input.current?.focus() }, [])
  useEffect(() => {
    if (feedback?.kind === 'code-error') input.current?.focus()
  }, [feedback])

  useEffect(() => {
    if (countdown === 0) return
    const timer = setTimeout(() => setCountdown(value => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  function updateSelection(field: HTMLInputElement) {
    const start = field.selectionStart ?? field.value.length
    setSelection([start, field.selectionEnd ?? start])
  }

  function changeCode(event: ChangeEvent<HTMLInputElement>) {
    const field = event.currentTarget
    const nextCode = field.value.replace(/\D/g, '').slice(0, codeLength)
    if (field.value !== nextCode) {
      const prefix = field.value.slice(0, field.selectionStart ?? field.value.length)
      const caret = Math.min(nextCode.length, prefix.replace(/\D/g, '').length)
      field.value = nextCode
      field.setSelectionRange(caret, caret)
    }
    setOtp(nextCode)
    updateSelection(field)
    setFeedback(null)
  }

  function placeCaret(event: MouseEvent<HTMLInputElement>) {
    const field = event.currentTarget
    if (event.detail !== 1 || event.shiftKey || field.selectionStart !== field.selectionEnd) return
    const { left, width } = field.getBoundingClientRect()
    const position = Math.round((event.clientX - left) * codeLength / width)
    const caret = Math.max(0, Math.min(otp.length, position))
    field.setSelectionRange(caret, caret)
    updateSelection(field)
  }

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading || resending || complete) return
    if (otp.length !== codeLength) {
      setFeedback({ kind: 'code-error', message: 'Vui lòng nhập đủ 6 số OTP.' })
      return
    }
    setLoading(true)
    setFeedback(null)
    try {
      await onVerify(otp)
      setComplete(true)
    } catch (cause) {
      setFeedback({ kind: 'code-error', message: cause instanceof Error ? cause.message : 'Không thể xác thực mã OTP.' })
    } finally {
      setLoading(false)
    }
  }

  async function resend() {
    if (countdown > 0 || resending || loading || complete) return
    setResending(true)
    setFeedback(null)
    try {
      await onResendCode()
      setCountdown(60)
      setOtp('')
      input.current?.focus()
      setSelection([0, 0])
      setFeedback({ kind: 'sent', message: 'Mã mới đã được gửi. Kiểm tra email của bạn.' })
    } catch (cause) {
      setFeedback({ kind: 'resend-error', message: cause instanceof Error ? cause.message : 'Không thể gửi lại mã.' })
    } finally {
      setResending(false)
    }
  }

  return (
    <form className={`${styles.form} ${styles.otpForm}`} onSubmit={verify} aria-labelledby="authentication-title">
      <div className={styles.heading}>
        <h1 id="authentication-title">Xác thực email</h1>
        <p id="otp-destination">Mã 6 số đã được gửi đến <strong>{maskEmail(email)}</strong>.</p>
      </div>
      <div className={`${styles.field} ${styles.otpField}`}>
        <label htmlFor="login-otp">Mã xác thực</label>
        <div className={styles.otpEntry} dir="ltr" data-invalid={codeError || undefined} data-complete={complete || undefined}>
          <input ref={input} id="login-otp" name="otp" className={styles.otpInput} type="text"
            inputMode="numeric" autoComplete="one-time-code" spellCheck={false} value={otp} onChange={changeCode}
            onSelect={event => updateSelection(event.currentTarget)} onClick={placeCaret}
            aria-invalid={codeError || undefined} aria-describedby={`otp-destination otp-validity${codeError ? ' otp-feedback' : ''}`}
            disabled={loading || complete} />
          <div className={styles.otpSlots} aria-hidden="true">
            {slots.map(index => (
              <span key={index} className={styles.otpSlot} data-filled={Boolean(otp[index]) || undefined}
                data-active={index === activeDigit || undefined}
                data-selected={(index >= selectionStart && index < selectionEnd) || undefined}>
                {otp[index]}
              </span>
            ))}
          </div>
        </div>
        <div className={styles.otpMessage}>
          <p id="otp-validity" className={feedback ? 'sr-only' : `${styles.hint} ${styles.otpHint}`}>
            <Clock3 size={15} aria-hidden="true" /> Mã có hiệu lực trong 5 phút.
          </p>
          {feedback && (
            <p id="otp-feedback" className={`${styles.otpFeedback} ${feedback.kind === 'sent' ? styles.otpSent : styles.error}`}
              role={feedback.kind === 'sent' ? 'status' : 'alert'}>
              {feedback.kind === 'sent' ? <MailCheck size={17} aria-hidden="true" /> : <AlertCircle size={17} aria-hidden="true" />}
              {feedback.message}
            </p>
          )}
        </div>
      </div>
      <button type="submit" className={`${theme.primaryButton} ${styles.submit} ${styles.otpSubmit}`}
        disabled={loading || resending || complete} aria-busy={loading} data-complete={complete || undefined}>
        {loading ? <><Loader2 className={styles.spinner} size={18} aria-hidden="true" /> Đang xác thực…</>
          : complete ? <><Check size={18} aria-hidden="true" /> Đã xác thực</>
            : <>Xác thực <span className={styles.submitGlyph}><Check size={17} aria-hidden="true" /></span></>}
      </button>
      <div className={styles.otpActions}>
        <button type="button" className={theme.actionButton} disabled={loading || resending || complete} onClick={onBack}
          aria-label="Quay lại đăng nhập"><ArrowLeft size={16} aria-hidden="true" /> Quay lại</button>
        <button type="button" className={theme.actionButton} disabled={countdown > 0 || resending || loading || complete} onClick={() => void resend()}>
          <RotateCcw size={15} aria-hidden="true" />
          {resending ? 'Đang gửi…' : countdown > 0 ? <span>Gửi lại sau <span className={styles.otpTimer}>{remaining}</span></span> : 'Gửi lại mã'}
        </button>
      </div>
    </form>
  )
}
