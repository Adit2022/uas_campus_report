export const STATUS_LABEL = {
  submitted: 'Laporan dikirim',
  received: 'Laporan diterima',
  in_progress: 'Dalam proses',
  done: 'Selesai',
}

export function statusBadgeClass(s) {
  if (s === 'done') return 'text-bg-success'
  if (s === 'in_progress') return 'text-bg-warning'
  if (s === 'received') return 'text-bg-primary'
  return 'text-bg-secondary'
}
