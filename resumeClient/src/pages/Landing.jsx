import { Link } from 'react-router-dom'
import { ArrowUp, FileUp, Sparkles, Target } from 'lucide-react'
import Logo from '../components/Logo.jsx'
import { PATHS } from '../routes/paths.js'

const STEPS = [
  { icon: FileUp, title: 'Upload your resume', text: 'Start from the resume you already have. PDF or Word.' },
  { icon: Target, title: 'Paste the job description', text: 'Drop in any role you want to apply for.' },
  { icon: Sparkles, title: 'Get a tailored version', text: 'Your experience, rewritten to match what they are looking for.' },
]

export default function Landing() {
  return (
    <div className="landing">
      <header className="landing-header">
        <Logo />
        <nav>
          <Link to={PATHS.LOGIN} className="btn btn-ghost">Log in</Link>
          <Link to={PATHS.REGISTER} className="btn btn-dark">Sign up</Link>
        </nav>
      </header>

      <section className="landing-hero fade-in">
        <h1 className="serif">One resume.<br />Tailored to every job.</h1>
        <p className="landing-sub muted">
          Upload your resume once, paste a job description, and get a version written for that role.
        </p>

        <div className="landing-preview" aria-hidden="true">
          <div className="composer composer-static">
            <div className="composer-text faint">Senior Frontend Engineer at a fintech startup. React, TypeScript, design systems…</div>
            <div className="composer-bar">
              <span className="chip"><FileUp size={14} /> my-resume.pdf</span>
              <span className="send-btn"><ArrowUp size={17} /></span>
            </div>
          </div>
        </div>

        <div className="landing-cta">
          <Link to={PATHS.REGISTER} className="btn btn-primary btn-lg">Get started free</Link>
          <Link to={PATHS.LOGIN} className="btn btn-outline btn-lg">I have an account</Link>
        </div>
      </section>

      <section className="landing-steps">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <div key={title} className="step-card">
            <span className="step-num">{i + 1}</span>
            <Icon size={20} className="step-icon" />
            <h3>{title}</h3>
            <p className="muted">{text}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
