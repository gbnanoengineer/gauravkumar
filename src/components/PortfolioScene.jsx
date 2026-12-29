'use client'

import { useEffect, useRef } from 'react'

export default function PortfolioScene({index}) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    let disposed = false, release
    import('./portfolioModels').then(({display}) => {
      if (!disposed) release = display(el, index)
    }).catch(() => { if (!disposed) el.hidden = true })
    return () => { disposed = true; release?.() }
  }, [index])
  return <div ref={ref} aria-hidden="true" className={'pf-scene model-'+index} />
}
