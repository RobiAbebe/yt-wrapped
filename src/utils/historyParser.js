import { unzipSync, strFromU8 } from 'fflate'

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

function computeAnalytics(records) {
  const totalWatched = records.length
  const channelCounts = new Map()
  const monthCounts = new Array(12).fill(0)
  let lateNightCount = 0

  records.forEach(function (record) {
    if (record.channel) {
      const current = channelCounts.get(record.channel) || 0
      channelCounts.set(record.channel, current + 1)
    }
    if (record.date instanceof Date && !isNaN(record.date.getTime())) {
      const hour = record.date.getHours()
      if (hour >= 0 && hour < 5) {
        lateNightCount += 1
      }
      monthCounts[record.date.getMonth()] += 1
    }
  })

  const topChannels = Array.from(channelCounts.entries())
    .sort(function (a, b) { return b[1] - a[1] })
    .slice(0, 5)

  let peakMonth = 'N/A'
  let highest = 0
  for (let i = 0; i < monthCounts.length; i++) {
    if (monthCounts[i] > highest) {
      highest = monthCounts[i]
      peakMonth = MONTH_NAMES[i]
    }
  }

  return {
    totalWatched: totalWatched,
    topChannels: topChannels,
    lateNightCount: lateNightCount,
    peakMonth: peakMonth
  }
}

function recordsFromTakeoutJson(jsonText) {
  const data = JSON.parse(jsonText)
  const entries = Array.isArray(data) ? data : []
  return entries.map(function (entry) {
    let channel = null
    if (entry.subtitles && entry.subtitles[0] && entry.subtitles[0].name) {
      channel = entry.subtitles[0].name
    }
    let date = null
    if (entry.time) {
      const parsed = new Date(entry.time)
      if (!isNaN(parsed.getTime())) {
        date = parsed
      }
    }
    return { channel: channel, date: date }
  })
}

function recordsFromZip(buffer) {
  const files = unzipSync(new Uint8Array(buffer))
  let targetPath = null
  for (const filePath in files) {
    if (filePath.toLowerCase().endsWith('watch-history.json')) {
      targetPath = filePath
      break
    }
  }
  if (!targetPath) {
    throw new Error('Could not find watch-history.json inside the uploaded archive.')
  }
  const jsonText = strFromU8(files[targetPath])
  return recordsFromTakeoutJson(jsonText)
}

const DATE_PATTERN = /[A-Za-z]{3,9}\s\d{1,2},\s\d{4},?\s\d{1,2}:\d{2}:\d{2}\s?(AM|PM)/

function recordsFromHtml(htmlText) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(htmlText, 'text/html')
  const cells = Array.from(doc.querySelectorAll('.content-cell'))

  const records = []
  cells.forEach(function (cell) {
    const text = (cell.textContent || '').trim()
    if (!text.startsWith('Watched')) {
      return
    }

    const links = cell.querySelectorAll('a')
    let channel = null
    if (links.length >= 2) {
      channel = links[1].textContent.trim()
    }

    let date = null
    const match = text.match(DATE_PATTERN)
    if (match) {
      const parsed = new Date(match[0])
      if (!isNaN(parsed.getTime())) {
        date = parsed
      }
    }

    records.push({ channel: channel, date: date })
  })

  return records
}

export function parseWatchHistory(file) {
  return new Promise(function (resolve, reject) {
    const name = (file.name || '').toLowerCase()
    const reader = new FileReader()

    reader.onerror = function () {
      reject(new Error('Could not read the selected file.'))
    }

    if (name.endsWith('.zip')) {
      reader.onload = function () {
        try {
          const records = recordsFromZip(reader.result)
          resolve(computeAnalytics(records))
        } catch (err) {
          reject(err)
        }
      }
      reader.readAsArrayBuffer(file)
      return
    }

    if (name.endsWith('.json')) {
      reader.onload = function () {
        try {
          const records = recordsFromTakeoutJson(reader.result)
          resolve(computeAnalytics(records))
        } catch (err) {
          reject(err)
        }
      }
      reader.readAsText(file)
      return
    }

    if (name.endsWith('.html') || name.endsWith('.htm')) {
      reader.onload = function () {
        try {
          const records = recordsFromHtml(reader.result)
          resolve(computeAnalytics(records))
        } catch (err) {
          reject(err)
        }
      }
      reader.readAsText(file)
      return
    }

    reject(new Error('Unsupported file type. Please upload a .zip, .json, or .html file.'))
  })
}
