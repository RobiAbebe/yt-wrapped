import React, { useRef, useState } from 'react'
import html2canvas from 'html2canvas'

export default function StoryCard(props) {
  const background = props.background || 'bg-gradient-to-br from-fuchsia-600 via-purple-600 to-indigo-700'
  const label = props.label
  const children = props.children
  const cardRef = useRef(null)
  const [isExporting, setIsExporting] = useState(false)

  function handleExport(e) {
    e.stopPropagation()
    if (!cardRef.current || isExporting) return
    setIsExporting(true)
    html2canvas(cardRef.current, { backgroundColor: null, scale: 2, useCORS: true })
      .then(function (canvas) {
        const link = document.createElement('a')
        link.download = 'my-youtube-wrapped.png'
        link.href = canvas.toDataURL('image/png')
        link.click()
      })
      .catch(function (err) {
        console.error('Export failed', err)
      })
      .finally(function () {
        setIsExporting(false)
      })
  }

  return (
    <div
      ref={cardRef}
      className={'max-w-md h-[800px] w-full relative rounded-3xl overflow-hidden pointer-events-none flex flex-col p-8 ' + background}
    >
      <div className="scanlines pointer-events-none absolute inset-0 opacity-10 mix-blend-overlay" />

      {label && (
        <div className="relative z-10 font-mono text-[11px] tracking-widest text-white/70 uppercase flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-white/80" />
          {label}
        </div>
      )}

      <div className="relative z-10 flex-1 flex flex-col justify-center">
        {children}
      </div>

      <button
        onClick={handleExport}
        disabled={isExporting}
        className="relative z-10 pointer-events-auto self-center px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-xs font-mono tracking-wider uppercase border border-white/20 transition disabled:opacity-50"
      >
        {isExporting ? 'Exporting…' : 'Save as PNG'}
      </button>
    </div>
  )
}
