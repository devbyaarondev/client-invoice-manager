export default function StatusBadge({ status }) {
  const cls = {
    Draft: 'status-draft',
    Sent: 'status-sent',
    Paid: 'status-paid',
    Overdue: 'status-overdue',
  }
  return <span className={cls[status] ?? 'status-draft'}>{status}</span>
}
