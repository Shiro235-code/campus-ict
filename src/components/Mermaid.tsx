import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'

type MermaidApi = (typeof import('mermaid'))['default']
let api: Promise<MermaidApi> | null = null
const load = () => (api ??= import('mermaid').then((m) => m.default))
let counter = 0

const palette = {
  dark: {
    primaryColor: '#15322a', primaryTextColor: '#F2EFE6', primaryBorderColor: '#3FD8A0', lineColor: '#E9B949',
    secondaryColor: '#1d2f28', tertiaryColor: '#0c1d16', background: '#0c1d16', mainBkg: '#15322a',
    nodeBorder: '#3FD8A0', clusterBkg: '#102620', clusterBorder: '#3b5a4e', titleColor: '#F2EFE6',
    edgeLabelBackground: '#0c1d16', noteBkgColor: '#2a2a14', noteTextColor: '#F2EFE6', noteBorderColor: '#E9B949',
    actorBkg: '#15322a', actorBorder: '#3FD8A0', actorTextColor: '#F2EFE6', signalColor: '#F2EFE6', signalTextColor: '#F2EFE6',
    labelBoxBkgColor: '#15322a', labelTextColor: '#F2EFE6', loopTextColor: '#F2EFE6', activationBkgColor: '#3b5a4e',
    attributeBackgroundColorOdd: '#102620', attributeBackgroundColorEven: '#15322a',
  },
  light: {
    primaryColor: '#E6F4EC', primaryTextColor: '#0e2018', primaryBorderColor: '#0E9F70', lineColor: '#B8860B',
    secondaryColor: '#F6EBD0', tertiaryColor: '#F6F3EA', background: '#FFFFFF', mainBkg: '#E6F4EC',
    nodeBorder: '#0E9F70', clusterBkg: '#F6F3EA', clusterBorder: '#b9c9bf', titleColor: '#0e2018',
    edgeLabelBackground: '#FFFFFF', noteBkgColor: '#FFF4D6', noteTextColor: '#0e2018', noteBorderColor: '#B8860B',
    actorBkg: '#E6F4EC', actorBorder: '#0E9F70', actorTextColor: '#0e2018', signalColor: '#0e2018', signalTextColor: '#0e2018',
    labelBoxBkgColor: '#E6F4EC', labelTextColor: '#0e2018', loopTextColor: '#0e2018', activationBkgColor: '#cfe6da',
    attributeBackgroundColorOdd: '#F6F3EA', attributeBackgroundColorEven: '#E6F4EC',
  },
}

const FONT = "'Bricolage Grotesque', system-ui, -apple-system, 'Segoe UI', sans-serif"

/** Rend un schéma Mermaid en SVG, aux couleurs du thème courant. La source reste du texte, donc modifiable. */
export function Mermaid({ src }: { src: string }) {
  const { theme } = useStore()
  const [svg, setSvg] = useState('')
  const [error, setError] = useState('')
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    setError('')
    const fontsReady = (document.fonts?.ready ?? Promise.resolve()).catch(() => undefined)
    Promise.all([load(), fontsReady])
      .then(async ([m]) => {
        m.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          fontFamily: FONT,
          themeVariables: { ...palette[theme], fontFamily: FONT, fontSize: '15px' },
          flowchart: { curve: 'basis', htmlLabels: true, padding: 18, wrappingWidth: 220 },
          sequence: { actorMargin: 40, mirrorActors: false },
        })
        const out = await m.render(`mmd-${++counter}`, src)
        if (alive.current) setSvg(out.svg)
      })
      .catch((e: unknown) => alive.current && setError(e instanceof Error ? e.message : String(e)))
    return () => {
      alive.current = false
    }
  }, [src, theme])

  if (error) return <pre className="diagram-error">{error}</pre>
  if (!svg) return <div className="diagram-loading" aria-busy />
  return <div className="diagram-svg" dangerouslySetInnerHTML={{ __html: svg }} />
}
