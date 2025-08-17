import NumerologyCalculator from '@/components/numerology-calculator';
import { Sparkles } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-grow">
        <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(hsl(var(--muted))_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="container mx-auto px-4 py-12 sm:py-16 lg:py-24">
          <header className="text-center mb-12">
            <h1 className="font-headline text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-primary flex items-center justify-center gap-3">
              <Sparkles className="w-8 h-8 lg:w-12 lg:h-12 text-accent" />
              NumberSight
            </h1>
            <p className="mt-4 text-lg text-foreground/80 max-w-2xl mx-auto font-body">
              Unlock the mystical secrets of your name and birth date. Discover your core numbers and what they reveal about your life's path.
            </p>
          </header>
          <NumerologyCalculator />
        </div>
      </main>
      <footer className="text-center py-6 text-sm text-muted-foreground font-body">
        <p>&copy; {new Date().getFullYear()} NumberSight. All rights reserved.</p>
      </footer>
    </div>
  );
}
