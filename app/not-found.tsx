import Link from 'next/link';
import { GlassButton } from '@/components/ui/glass-button';

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-[var(--accent-text)]">404</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--fg)] sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 text-sm text-[var(--fg-muted)]">
        The page you are looking for does not exist or may have moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/">
          <GlassButton variant="primary">Go home</GlassButton>
        </Link>
        <Link href="/build">
          <GlassButton variant="secondary">Open Builder</GlassButton>
        </Link>
      </div>
    </section>
  );
}
