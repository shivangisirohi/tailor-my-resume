import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function PasswordInput({ id, ...props }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="input-wrap">
      <input id={id} className="input" type={visible ? 'text' : 'password'} {...props} />
      <button
        type="button"
        className="icon-btn"
        aria-label={visible ? 'Hide password' : 'Show password'}
        onClick={() => setVisible((v) => !v)}
      >
        {visible ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  )
}
