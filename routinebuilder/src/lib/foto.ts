import { useEffect, useState } from 'react'
import type { Storage } from '../storage/types'
import { uniekeNaam } from './audioFile'

/** Verkleint een afbeelding tot max 800 px en slaat hem op als jpg in foto/. Geeft de bestandsnaam. */
export async function saveFoto(storage: Storage, file: File, basis: string): Promise<string> {
  const bmp = await createImageBitmap(file)
  const schaal = Math.min(1, 800 / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * schaal); c.height = Math.round(bmp.height * schaal)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  const blob = await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Afbeelding omzetten mislukt'))), 'image/jpeg', 0.85))
  const naam = await uniekeNaam(storage, 'foto', `${basis}.jpg`)
  await storage.writeFile(`foto/${naam}`, blob)
  return naam
}

export function useFotoUrl(storage: Storage, foto?: string): string {
  const [url, setUrl] = useState('')
  useEffect(() => {
    setUrl('')
    if (!foto) return
    let u = '', alive = true
    void storage.readFile(`foto/${foto}`).then((b) => { if (b && alive) { u = URL.createObjectURL(b); setUrl(u) } })
    return () => { alive = false; if (u) URL.revokeObjectURL(u) }
  }, [storage, foto])
  return url
}
