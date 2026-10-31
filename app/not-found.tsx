import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="grid min-h-svh place-items-center px-4 lg:pl-28">
      <div className="text-center">
        <p className="eyebrow mb-3">404</p>
        <h1 className="text-4xl font-bold tracking-tight">This page does not exist.</h1>
        <Link href="/" className="btn btn-primary mt-6">Back to Home</Link>
      </div>
    </div>
  )
}
