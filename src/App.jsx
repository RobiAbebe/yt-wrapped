import React, { useState } from 'react'
import Uploader from './components/Uploader.jsx'
import StoryViewer from './components/StoryViewer.jsx'

export default function App() {
  const [stats, setStats] = useState(null)

  if (!stats) {
    return <Uploader onUploadComplete={setStats} />
  }

  return <StoryViewer stats={stats} onRestart={function () { setStats(null) }} />
}
