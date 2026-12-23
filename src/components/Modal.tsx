import { useEffect, useRef, type ReactNode } from 'react'
import { Icon } from './Icon.tsx'

/** Memakai <dialog> bawaan: fokus terkunci di dalam, Escape menutup, fokus kembali ke tombol asal. */
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className="modal" aria-label={title} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      {open && (
        <div className="modal-body">
          <header>
            <h2>{title}</h2>
            <button className="icon-button" onClick={onClose} aria-label="Tutup"><Icon name="tutup" /></button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  )
}
