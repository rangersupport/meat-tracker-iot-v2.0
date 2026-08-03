"use client"

import { useState } from 'react'

export default function TestPage() {
  const [result, setResult] = useState("")
  const [loading, setLoading] = useState(false)

  const sendWeight = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/weight', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': 'test-key'
        },
        body: JSON.stringify({
          weight: 250.5,
          scaleId: 'SCALE_001',
          type: 'IN'
        })
      })
      const data = await response.json()
      setResult(JSON.stringify(data, null, 2))
    } catch (error) {
      setResult(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h2>Test ESP32 POST</h2>
      <button onClick={sendWeight} disabled={loading}>
        {loading ? 'Sending...' : 'Send Test Weight'}
      </button>
      <pre>{result}</pre>
    </div>
  )
}