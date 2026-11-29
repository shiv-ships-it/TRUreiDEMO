import { useEffect, useRef, useState } from 'react'
import { Mic, Square } from 'lucide-react'

interface Rec {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  abort(): void
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}
type RecCtor = new () => Rec

const getCtor = (): RecCtor | undefined => {
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

let active: { stop: () => void } | null = null

const ERRORS: Record<string, string> = {
  'not-allowed': 'Microphone access is blocked. Allow it in your browser’s site settings and try again.',
  'service-not-allowed': 'Microphone access is blocked. Allow it in your browser’s site settings and try again.',
  'no-speech': 'We didn’t hear anything. Try again.',
  'audio-capture': 'No microphone was found.',
  network: 'Voice input needs an internet connection.',
}

/* A text field or textarea with a microphone button that dictates into it. */
export function VoiceField({
  id,
  value,
  onChange,
  multiline,
  placeholder,
  invalid,
  describedBy,
  label,
  autoFocus,
  required,
}: {
  id: string
  value: string
  onChange: (v: string) => void
  multiline?: boolean
  placeholder?: string
  invalid?: boolean
  describedBy?: string
  label: string
  autoFocus?: boolean
  required?: boolean
}) {
  const [listening, setListening] = useState(false)
  const [message, setMessage] = useState('')
  const rec = useRef<Rec | null>(null)
  const latest = useRef(value)
  latest.current = value

  const stop = () => {
    rec.current?.stop()
  }
  const handle = useRef({ stop })
  handle.current = { stop }

  useEffect(
    () => () => {
      rec.current?.abort()
      if (active === handle.current) active = null
    },
    [],
  )

  const start = () => {
    const Ctor = getCtor()
    if (!Ctor) {
      setMessage('Voice input isn’t supported in this browser. Try Chrome or Edge.')
      return
    }
    active?.stop()
    setMessage('')
    const r = new Ctor()
    r.continuous = true
    r.interimResults = true
    r.lang = navigator.language || 'en-US'
    const base = latest.current.trim() ? latest.current.replace(/\s*$/, ' ') : ''
    let finalText = ''
    r.onresult = (e) => {
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i]
        if (res.isFinal) finalText += res[0].transcript
        else interim += res[0].transcript
      }
      onChange((base + finalText + interim).replace(/\s+/g, ' ').replace(/^\s+/, ''))
    }
    r.onerror = (e) => setMessage(ERRORS[e.error] ?? 'Voice input stopped. Try again.')
    r.onend = () => {
      setListening(false)
      if (active === handle.current) active = null
    }
    rec.current = r
    active = handle.current
    try {
      r.start()
      setListening(true)
    } catch {
      setMessage('Voice input couldn’t start. Try again.')
    }
  }

  const common = {
    id,
    className: multiline ? 'textarea' : 'input',
    value,
    placeholder,
    autoFocus,
    'aria-required': required || undefined,
    'aria-invalid': invalid || undefined,
    'aria-describedby': describedBy,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  }

  return (
    <div className="voice">
      <div className={`mic-wrap ${multiline ? 'is-area' : ''}`}>
        {multiline ? <textarea {...common} /> : <input type="text" {...common} />}
        <button
          type="button"
          className="mic"
          aria-pressed={listening}
          aria-label={listening ? `Stop dictating ${label}` : `Dictate ${label}`}
          onClick={listening ? stop : start}
        >
          {listening ? <Square size={16} aria-hidden="true" /> : <Mic size={18} aria-hidden="true" />}
        </button>
      </div>
      <p className={`mic-status ${message ? 'is-err' : ''}`} role="status" aria-live="polite">
        {listening ? 'Listening… tap stop when you are done. Your browser’s speech service transcribes the audio; in Chrome that is Google.' : message}
      </p>
    </div>
  )
}
