export default function ComingSoon({ icon: Icon, title, phase, children }) {
  return (
    <div className="space-y-3 rounded-2xl bg-white p-6 text-center shadow-sm">
      <Icon className="mx-auto size-10 text-brand-600" />
      <h2 className="text-xl font-bold text-gray-900">{title}</h2>
      <p className="text-sm text-gray-500">{children}</p>
      <span className="inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
        Coming in Phase {phase}
      </span>
    </div>
  )
}
