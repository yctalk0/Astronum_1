'use client';

import * as React from 'react';
import { useFormStatus } from 'react-dom';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, Gem, Loader2, Sparkles, Star, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto" size="lg">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Calculating...
        </>
      ) : (
        <>
          <Sparkles className="mr-2 h-4 w-4" />
          Reveal My Numbers
        </>
      )}
    </Button>
  );
}

function ResultCard({ icon, title, number, description }: { icon: React.ReactNode, title: string, number: number, description: string }) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="text-center">
        <div className="mx-auto bg-primary/10 text-primary p-3 rounded-full w-fit">
          {icon}
        </div>
        <CardTitle className="font-headline text-2xl mt-4">{title}</CardTitle>
        <p className="text-5xl font-bold text-primary font-headline">{number}</p>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-foreground/80 font-body">{description}</p>
      </CardContent>
    </Card>
  )
}

type FormState = {
  message: string | null;
  data: {
    lifePathNumber: number;
    expressionNumber: number;
    personalityNumber: number;
    lifePathInsight: string;
    expressionInsight: string;
    personalityInsight: string;
  } | null;
  errors?: {
    name?: string[];
    birthDate?: string[];
  };
};

const initialState: FormState = { message: null, data: null, errors: {} };

export default function NumerologyCalculator() {
  const [state, setState] = React.useState<FormState>(initialState);
  const [birthDate, setBirthDate] = React.useState<Date | undefined>();
  const { toast } = useToast();
  const formRef = React.useRef<HTMLFormElement>(null);
  const [pending, setPending] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    const formData = new FormData(event.currentTarget);
    const name = formData.get('name');
    const birthDateValue = birthDate;

    try {
      const response = await fetch('/api/numerology', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, birthDate: birthDateValue }),
      });

      const result = await response.json();

      if (!response.ok) {
        toast({
          variant: 'destructive',
          title: 'Oops! Something went wrong.',
          description: result.message || 'Please check your inputs and try again.',
        });
        setState({ ...initialState, errors: result.errors });
      } else {
        setState(result);
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Oops! Something went wrong.',
        description: 'An unexpected error occurred. Please try again later.',
      });
    } finally {
      setPending(false);
    }
  };

  const handleDateSelect = (date: Date | undefined) => {
    setBirthDate(date);
  }

  return (
    <div>
      <Card className="max-w-2xl mx-auto p-6 md:p-8">
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-lg font-headline">Your Full Name</Label>
            <Input id="name" name="name" placeholder="e.g., Jane Marie Doe" required />
            {state.errors?.name && <p className="text-sm text-destructive">{state.errors.name[0]}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="birthDate" className="text-lg font-headline">Your Date of Birth</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !birthDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {birthDate ? format(birthDate, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={birthDate}
                  onSelect={handleDateSelect}
                  initialFocus
                  captionLayout="dropdown-buttons"
                  fromYear={1900}
                  toYear={new Date().getFullYear()}
                />
              </PopoverContent>
            </Popover>
            <input type="hidden" name="birthDate" value={birthDate?.toISOString() || ''} />
            {state.errors?.birthDate && <p className="text-sm text-destructive">{state.errors.birthDate[0]}</p>}
          </div>

          <div className="flex justify-center">
            <Button type="submit" disabled={pending} className="w-full sm:w-auto" size="lg">
              {pending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Calculating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Reveal My Numbers
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>

      {state.data && (
        <section key={state.data.lifePathInsight} className="mt-16 animate-in fade-in slide-in-from-bottom-12 duration-500">
          <h2 className="font-headline text-3xl sm:text-4xl font-bold text-center mb-8 text-primary">Your Numerology Report</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <ResultCard 
              icon={<Sun className="w-8 h-8"/>}
              title="Life Path Number"
              number={state.data.lifePathNumber}
              description={state.data.lifePathInsight}
            />
            <ResultCard 
              icon={<Star className="w-8 h-8"/>}
              title="Expression Number"
              number={state.data.expressionNumber}
              description={state.data.expressionInsight}
            />
            <ResultCard 
              icon={<Gem className="w-8 h-8"/>}
              title="Personality Number"
              number={state.data.personalityNumber}
              description={state.data.personalityInsight}
            />
          </div>
        </section>
      )}
    </div>
  );
}
