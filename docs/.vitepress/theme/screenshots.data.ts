// Build-time data for <Screenshot>: the size of each image in docs/public/screenshots/, and whether it has a dark version.
import { readFileSync } from 'node:fs'
import { basename } from 'node:path'

export interface Size {
  width: number
  height: number
}
export interface ScreenshotInfo extends Size {
  dark?: Size
}

declare const data: Record<string, ScreenshotInfo>
export { data }

/** Pixel size from a PNG's header. */
function size(file: string): Size {
  const png = readFileSync(file)
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) }
}

export default {
  watch: ['../../public/screenshots/*.png'],
  load(files: string[]): Record<string, ScreenshotInfo> {
    const shots: Record<string, ScreenshotInfo> = {}
    for (const file of files.filter((f) => !f.endsWith('.dark.png')).sort()) shots[basename(file, '.png')] = size(file)
    for (const file of files.filter((f) => f.endsWith('.dark.png'))) {
      const id = basename(file, '.dark.png')
      if (shots[id]) shots[id].dark = size(file)
    }
    return shots
  },
}
