import { useSyncExternalStore } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { isSoundEnabled, setSoundEnabled, subscribeSound } from '../lib/sound'

export default function SoundToggle({ className = '' }: { className?: string }) {
  const enabled = useSyncExternalStore(subscribeSound, isSoundEnabled, () => true)
  return (
    <button
      type="button"
      className={`sound-toggle ${enabled ? 'is-on' : 'is-off'} ${className}`.trim()}
      aria-label={enabled ? '关闭声音' : '开启声音'}
      aria-pressed={enabled}
      title={enabled ? '声音已开启 · 点击静音' : '声音已关闭 · 点击开启'}
      onClick={(event) => {
        event.stopPropagation()
        setSoundEnabled(!enabled)
      }}
    >
      {enabled ? (
        <Volume2 size={18} strokeWidth={1.65} aria-hidden="true" />
      ) : (
        <VolumeX size={18} strokeWidth={1.65} aria-hidden="true" />
      )}
    </button>
  )
}
