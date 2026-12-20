export default function Avatar({ email = '', size = 32 }) {
  const letter = (email.trim()[0] || '?').toUpperCase()
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">
      {letter}
    </span>
  )
}
