interface TopBarProps {
  title: string
  right?: React.ReactNode
}

export default function TopBar({ title, right }: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-gray-100">
      <div className="max-w-md mx-auto flex items-center justify-between px-4 h-14">
        <h1 className="text-lg font-bold text-gray-900">{title}</h1>
        {right && <div>{right}</div>}
      </div>
    </header>
  )
}
