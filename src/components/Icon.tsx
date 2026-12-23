const paths = {
  kembali: 'M15 5l-7 7 7 7',
  petunjuk: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
  kirim: 'M4 12l16-8-6 16-3-7z',
  kunci: 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5z',
  centang: 'M5 12.5l4.5 4.5L19 7.5',
  lokasi: 'M12 21s7-6.1 7-11a7 7 0 0 0-14 0c0 4.9 7 11 7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  orang: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c.7-4 3.9-6 8-6s7.3 2 8 6',
  berkas: 'M4 6h6l2 3h8v10H4z',
  catatan: 'M7 3h11v18H7zM4 7h3M4 12h3M4 17h3M11 8h4M11 12h4',
  tutup: 'M6 6l12 12M18 6L6 18',
  laporan: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7',
} as const

export type IconName = keyof typeof paths

export const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d={paths[name]} />
  </svg>
)
