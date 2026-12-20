// Shows an AI reply: paragraphs, "- " and "1." lists and **bold**. Text only, so nothing
// in a reply can run as HTML.
function inline(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4
      ? <strong key={i}>{part.slice(2, -2)}</strong>
      : part)
}

const BULLET = /^\s*[-*•]\s+/
const NUMBER = /^\s*\d+[.)]\s+/
const FENCE = /^\s*```[a-z]*\s*|\s*```\s*$/gi

function toBlocks(text) {
  const blocks = []
  for (const line of text.split('\n')) {
    const type = BULLET.test(line) ? 'ul' : NUMBER.test(line) ? 'ol' : 'p'
    const last = blocks[blocks.length - 1]
    if (!line.trim()) blocks.push({ type: 'gap', lines: [] })
    else if (last?.type === type) last.lines.push(line)
    else blocks.push({ type, lines: [line] })
  }
  return blocks.filter((b) => b.type !== 'gap')
}

export default function MessageText({ text }) {
  // Replies from before the saveResume tool were whole HTML pages. The empty sandbox blocks scripts.
  const html = text.replace(FENCE, '')
  if (/^\s*<(!doctype|html)/i.test(html)) {
    return <iframe className="message-html" sandbox="" srcDoc={html} title="Resume preview" />
  }
  return toBlocks(text).map(({ type, lines }, i) => {
    if (type === 'p') return <p key={i}>{inline(lines.join('\n'))}</p>
    const List = type
    return (
      <List key={i}>
        {lines.map((l, j) => <li key={j}>{inline(l.replace(type === 'ul' ? BULLET : NUMBER, ''))}</li>)}
      </List>
    )
  })
}
