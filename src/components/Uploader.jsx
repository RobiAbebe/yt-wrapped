import React, { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { parseWatchHistory } from '../utils/historyParser.js'

export default function Uploader(props) {
  const onUploadComplete = props.onUploadComplete
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const inputRef = useRef(null)

  function handleFile(file) {
    if (!file) return
    setError(null)
    setIsLoading(true)
    parseWatchHistory(file)
      .then(function (stats) {
        setIsLoading(false)
        onUploadComplete(stats)
      })
      .catch(function (err) {
        setIsLoading(false)
        setError(err.message || 'Something went wrong while reading that file.')
      })
  }

  function handleDrop(e) {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files && e.dataTransfer.files[0]
    handleFile(file)
  }

  function handleInputChange(e) {
    const file = e.target.files && e.target.files[0]
    handleFile(file)
  }

  return (
    <div className="min-h-screen w-full bg-neutral-950 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-xl"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-widest uppercase text-red-500/90 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            REC
          </div>
          <h1 className="font-display text-5xl sm:text-6xl text-white tracking-tighter leading-none">
            YOUTUBE WRAPPED
          </h1>
          <p className="text-neutral-400 mt-3 text-sm">
            Load your Google Takeout export and rewind your year.
          </p>
        </div>

        <div
          onDragOver={function (e) { e.preventDefault(); setIsDragging(true) }}
          onDragLeave={function () { setIsDragging(false) }}
          onDrop={handleDrop}
          onClick={function () { inputRef.current && inputRef.current.click() }}
          className={
            'relative rounded-2xl border-2 border-dashed p-12 text-center cursor-pointer transition-colors ' +
            (isDragging ? 'border-red-500 bg-red-500/5' : 'border-neutral-800 bg-neutral-900/40 hover:border-neutral-600')
          }
        >
          <input
            ref={inputRef}
            type="file"
            accept=".zip,.json,.html,.htm"
            className="hidden"
            onChange={handleInputChange}
          />

          {isLoading ? (
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="w-8 h-8 rounded-full border-2 border-neutral-700 border-t-red-500 animate-spin" />
              <p className="font-mono text-xs tracking-widest uppercase text-neutral-400">
                Reading tape…
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 py-4">
              <p className="text-white font-semibold">
                Drop your watch history here
              </p>
              <p className="text-neutral-500 text-sm">
                or click to browse — .zip, .json, or .html
              </p>
            </div>
          )}
        </div>

        {error && (
          <p className="text-red-400 text-sm text-center mt-4 font-mono">
            {error}
          </p>
        )}

        <p className="text-center text-neutral-500 text-xs font-mono tracking-wide mt-6">
          100% Client-Side: Your data never leaves your local machine.
        </p>
      </motion.div>
    </div>
  )
}
