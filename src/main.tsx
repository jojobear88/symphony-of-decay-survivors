import { createRoot } from 'react-dom/client'
import '@fontsource/alegreya/vietnamese-500.css'
import '@fontsource/alegreya/latin-500.css'
import '@fontsource/alegreya/vietnamese-500-italic.css'
import '@fontsource/alegreya/latin-500-italic.css'
import '@fontsource/alegreya/vietnamese-800.css'
import '@fontsource/alegreya/latin-800.css'
import '@fontsource/alegreya-sans/vietnamese-400.css'
import '@fontsource/alegreya-sans/latin-400.css'
import '@fontsource/alegreya-sans/vietnamese-700.css'
import '@fontsource/alegreya-sans/latin-700.css'
import './style.css'
import { App } from './ui/App.tsx'
import { unlockAudio } from './audio.ts'
import { sync } from './store.ts'

addEventListener('pointerdown', unlockAudio, { once: true }); addEventListener('keydown', unlockAudio, { once: true })
createRoot(document.getElementById('root')!).render(<App />)
if (import.meta.env.DEV) void import('./dev.ts')
sync()
