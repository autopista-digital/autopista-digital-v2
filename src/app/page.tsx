
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, BarChart, Bot, BrainCircuit, Check, Drama, FlaskConical, Rocket, ShieldCheck, Target, Globe, Eye, Heart, GitCommit, Search } from 'lucide-react';
import Logo from '@/components/logo';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useState } from 'react';
import { translations } from '@/lib/translations';

type Language = 'ES' | 'EN';

export default function MarketingPage() {
  const teamMember1 = PlaceHolderImages.find(img => img.id === 'team-member-1');
  const landingHeroImage = PlaceHolderImages.find(img => img.id === 'landing-hero-image');

  const [language, setLanguage] = useState<Language>('ES');
  const t = translations[language];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Logo />
          <nav className="hidden md:flex gap-6 text-sm font-medium">
            <Link href="#soluciones" className="text-muted-foreground transition-colors hover:text-foreground">{t.nav.solutions}</Link>
            <Link href="#como-funciona" className="text-muted-foreground transition-colors hover:text-foreground">{t.nav.howItWorks}</Link>
            <Link href="/pricing" className="text-muted-foreground transition-colors hover:text-foreground">{t.nav.pricing}</Link>
            <Link href="#nosotros" className="text-muted-foreground transition-colors hover:text-foreground">{t.nav.aboutUs}</Link>
          </nav>
          <div className="flex items-center gap-2">
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-1">
                  {language}
                  <Globe className="h-5 w-5" />
                  <span className="sr-only">Seleccionar idioma</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setLanguage('EN')}>
                  <span>English</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage('ES')}>
                  <span>Español</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
             <Button variant="ghost" asChild>
                <Link href="/login">{t.nav.login}</Link>
            </Button>
            <Button asChild>
              <Link href="/register">{t.nav.requestDemo}</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="container grid lg:grid-cols-2 gap-12 items-center pt-12 pb-20 md:pt-20 md:pb-24">
          <div className="flex flex-col gap-6">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-headline tracking-tighter">
              {t.hero.title}
            </h1>
            <p className="max-w-2xl text-lg text-muted-foreground">
              {t.hero.subtitle}
            </p>
            <div className="mt-4 flex flex-col gap-4">
               <Button size="lg" className="h-12 text-lg w-fit" asChild>
                <Link href="/register">{t.hero.cta} <ArrowRight className="ml-2 h-5 w-5"/></Link>
              </Button>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="flex -space-x-2">
                  <Avatar className="h-6 w-6 border-2 border-background"><AvatarImage src="https://picsum.photos/seed/c1/100/100" /></Avatar>
                  <Avatar className="h-6 w-6 border-2 border-background"><AvatarImage src="https://picsum.photos/seed/c2/100/100" /></Avatar>
                  <Avatar className="h-6 w-6 border-2 border-background"><AvatarImage src="https://picsum.photos/seed/c3/100/100" /></Avatar>
                </div>
                <span>{t.hero.socialProof}</span>
              </div>
            </div>
          </div>
          <div className="relative h-full w-full group">
            {landingHeroImage && (
              <>
                <Image 
                  src={landingHeroImage.imageUrl}
                  alt={landingHeroImage.description}
                  width={1200}
                  height={800}
                  className="rounded-lg shadow-2xl border w-full h-auto max-h-[450px] object-cover object-center"
                  data-ai-hint={landingHeroImage.imageHint}
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/20 via-transparent to-transparent rounded-lg"></div>
                <div className="absolute inset-0 rounded-lg ring-1 ring-inset ring-primary/10 group-hover:ring-primary/20 transition-all"></div>
              </>
            )}
          </div>
        </section>

        {/* Value Proposition */}
        <section id="soluciones" className="bg-muted py-20">
          <div className="container text-center">
            <h2 className="text-3xl md:text-4xl font-bold font-headline">{t.valueProp.title}</h2>
            <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
              {t.valueProp.subtitle}
            </p>
            <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-4 gap-8 text-left">
              {t.valueProp.cards.map((card, index) => (
                <Card key={index}>
                  <CardHeader>
                    {index === 0 && <Rocket className="h-8 w-8 mb-2 text-primary" />}
                    {index === 1 && <Bot className="h-8 w-8 mb-2 text-primary" />}
                    {index === 2 && <BarChart className="h-8 w-8 mb-2 text-primary" />}
                    {index === 3 && <ShieldCheck className="h-8 w-8 mb-2 text-primary" />}
                    <CardTitle>{card.title}</CardTitle>
                  </CardHeader>
                  <CardContent>{card.content}</CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="como-funciona" className="py-20">
            <div className="container">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold font-headline">{t.howItWorks.title}</h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">{t.howItWorks.subtitle}</p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12 relative">
                    {/* Dashed line connecting steps */}
                    <div className="hidden lg:block absolute top-8 left-0 w-full h-px bg-border -translate-y-px"></div>
                    
                    {t.howItWorks.steps.map((step, index) => (
                      <div key={index} className="flex flex-col items-center text-center gap-4 z-10">
                          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary text-primary-foreground font-bold text-2xl border-4 border-background">{index + 1}</div>
                          <h3 className="font-bold text-xl">{step.title}</h3>
                          <p className="text-muted-foreground">{step.description}</p>
                      </div>
                    ))}
                </div>
            </div>
        </section>

        {/* Features Section */}
        <section id="features" className="bg-muted py-20">
          <div className="container grid md:grid-cols-2 gap-12 items-center">
            <div className="flex flex-col gap-4">
              <h2 className="text-3xl md:text-4xl font-bold font-headline">{t.features.title}</h2>
              <p className="text-lg text-muted-foreground">
                {t.features.subtitle}
              </p>
              <ul className="mt-4 space-y-4 text-lg">
                {t.features.list.map((item, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <Check className="h-6 w-6 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-4">
                {t.features.cards.map((feature, i) => (
                    <Card key={i} className="p-6 flex flex-col items-center text-center gap-2 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all">
                        {i === 0 && <Target className="h-8 w-8 text-primary" />}
                        {i === 1 && <FlaskConical className="h-8 w-8 text-primary" />}
                        {i === 2 && <Drama className="h-8 w-8 text-primary" />}
                        {i === 3 && <BrainCircuit className="h-8 w-8 text-primary" />}
                        <h4 className="font-semibold">{feature.title}</h4>
                    </Card>
                ))}
            </div>
          </div>
        </section>

        {/* Testimonial */}
        <section className="py-20">
            <div className="container text-center">
                <blockquote className="max-w-4xl mx-auto">
                    <p className="text-2xl md:text-3xl font-medium italic">“{t.testimonial.quote}”</p>
                    <footer className="mt-8">
                        <p className="font-bold">{t.testimonial.author}</p>
                        <p className="text-muted-foreground">{t.testimonial.authorRole}</p>
                    </footer>
                </blockquote>
            </div>
        </section>

        {/* About Us Section */}
        <section id="nosotros" className="bg-muted py-20">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold font-headline">{t.about.title}</h2>
              <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
                {t.about.subtitle}
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-10 items-center mb-16">
              <div>
                <h3 className="text-2xl font-bold font-headline mb-4 flex items-center gap-3"><Eye className="h-8 w-8 text-primary" />{t.about.visionTitle}</h3>
                <p className="text-muted-foreground text-lg">{t.about.visionText}</p>
              </div>
              <div>
                <h3 className="text-2xl font-bold font-headline mb-4 flex items-center gap-3"><Heart className="h-8 w-8 text-primary" />{t.about.valuesTitle}</h3>
                <div className="space-y-4">
                  {t.about.values.map((value, index) => (
                    <div key={index} className="flex gap-4">
                      {index === 0 && <Rocket className="h-6 w-6 text-primary mt-1" />}
                      {index === 1 && <ShieldCheck className="h-6 w-6 text-primary mt-1" />}
                      {index === 2 && <GitCommit className="h-6 w-6 text-primary mt-1" />}
                      <div>
                        <h4 className="font-semibold">{value.title}</h4>
                        <p className="text-muted-foreground text-sm">{value.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 justify-center">
              {t.about.team.map((member, index) => (
                <Card key={index} className="flex flex-col items-center text-center p-6 md:col-start-2">
                  {(index === 0 && teamMember1) && <Avatar className="w-24 h-24 mb-4 border-2 border-primary"><AvatarImage src={teamMember1.imageUrl} data-ai-hint={teamMember1.imageHint} /><AvatarFallback>{member.fallback}</AvatarFallback></Avatar>}
                  <h3 className="font-bold text-xl">{member.name}</h3>
                  <p className="text-primary font-medium">{member.role}</p>
                  <p className="mt-2 text-muted-foreground text-sm">{member.bio}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-primary text-primary-foreground py-20">
          <div className="container text-center flex flex-col items-center gap-6">
            <h2 className="text-3xl md:text-4xl font-bold font-headline">{t.finalCta.title}</h2>
            <p className="max-w-2xl text-lg opacity-90">{t.finalCta.subtitle}</p>
            <Button size="lg" variant="secondary" className="h-14 text-xl" asChild>
              <Link href="/register">{t.finalCta.cta} <ArrowRight className="ml-2 h-5 w-5"/></Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="bg-background border-t">
        <div className="container py-8 flex flex-col md:flex-row justify-between items-center gap-6">
            <Logo />
            <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} {t.footer.copy}</p>
            <div className="flex gap-4">
                <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">{t.footer.terms}</Link>
                <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">{t.footer.privacy}</Link>
                <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">{t.footer.contact}</Link>
            </div>
        </div>
      </footer>
    </div>
  );
}
