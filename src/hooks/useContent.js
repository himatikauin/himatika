import { useState, useEffect } from 'react'
import { fetchSiteContent } from '../lib/himatikaApi'

export default function useContent() {
  const [data, setData] = useState(null)
  useEffect(() => {
    let live = true
    fetchSiteContent().then((value) => {
      if (live) setData(value)
    })
    return () => {
      live = false
    }
  }, [])
  return data
}
