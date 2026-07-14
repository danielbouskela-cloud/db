import Link from 'next/link';
import {
  Bot,
  Terminal,
  ArrowRight,
  Database,
  Layout,
  Shield,
  Sparkles,
  Zap,
  Cpu,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Logo } from '@/components/ui/logo';
import { Banner } from '@/components/ui/banner';

export default function Home() {
  const missingEnvVars =
    !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-[#f77583]/30">
      {/* Background Grid & Effects */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
        <div className="absolute top-0 right-0 left-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-[#f77583] opacity-20 blur-[100px]" />
        <div className="absolute right-0 bottom-0 -z-10 h-[310px] w-[310px] rounded-full bg-[#17274f] opacity-20 blur-[100px]" />
      </div>

      <main>
        {/* Env Var Warning */}
        {missingEnvVars && (
          <div className="sticky top-0 z-[100] w-full bg-[#050505]/95 py-2 backdrop-blur-sm">
            <div className="mx-auto max-w-5xl px-6">
              <Banner variant="critical-dark" title="Configuração Necessária">
                <div className="flex flex-col gap-2">
                  <p className="text-sm">Para começar, pergunte ao Cursor:</p>

                  <div className="overflow-x-auto rounded-md border border-white/10 bg-black/50 p-3 font-mono text-xs">
                    <div className="flex items-start gap-2">
                      <span className="flex-shrink-0 text-[#f77583]">➤</span>
                      <span className="text-gray-300">Faça o setup do repositório</span>
                    </div>
                  </div>
                </div>
              </Banner>
            </div>
          </div>
        )}

        {/* Hero Section */}
        <section className={`relative ${missingEnvVars ? 'pt-12' : 'pt-32'} z-10 px-6 pb-20`}>
          <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
            <div className="animate-fade-in mb-8">
              <Badge
                variant="default"
                strong
                className="rounded-full border border-[#f77583]/20 bg-[#f77583]/10 px-4 py-1 text-sm text-[#f77583]"
              >
                <Sparkles className="mr-2 h-3 w-3" />
                v1.0.0 Available Now
              </Badge>
            </div>

            <div className="mb-10 transform transition-transform duration-500 hover:scale-105">
              <Logo type="Logotype" inverse={true} className="h-[66px] w-[220px]" />
            </div>

            <h1 className="sr-only">Vibe Coding Template</h1>

            <p className="mx-auto mb-12 max-w-3xl text-xl leading-relaxed font-light text-gray-400 md:text-3xl">
              Acelerando o desenvolvimento com{' '}
              <span className="font-medium text-[#f77583]">Inteligência Artificial</span>.
              <br className="hidden md:block" /> Do prompt ao deploy em tempo recorde.
            </p>

            <div className="flex flex-col items-center justify-center gap-6 sm:flex-row">
              <Button
                asChild
                variant="default"
                size="lg"
                className="h-14 rounded-lg border border-[#f77583]/20 bg-[#17274f] px-8 text-lg text-white shadow-[0_0_20px_-5px_#17274f] transition-all duration-300 hover:bg-[#17274f]/80 hover:shadow-[0_0_30px_-5px_#f77583/30]"
              >
                <Link href="#getting-started">
                  Começar Agora <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-14 rounded-lg border-white/10 bg-transparent px-8 text-lg text-gray-300 hover:border-white/20 hover:bg-white/5 hover:text-white"
              >
                <a
                  href="https://github.com/yanmendes/vibe-coding-template-repo"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Terminal className="mr-2 h-5 w-5" />
                  Documentação
                </a>
              </Button>
            </div>
          </div>
        </section>

        {/* Getting Started Section */}
        <section id="getting-started" className="relative z-10 px-6 py-24">
          <div className="mx-auto max-w-6xl">
            <div className="mb-16 flex items-center justify-center gap-4">
              <div className="h-px w-12 bg-gradient-to-r from-transparent to-[#f77583]/50" />
              <h2 className="text-center text-3xl font-bold">Workflow Híbrido</h2>
              <div className="h-px w-12 bg-gradient-to-l from-transparent to-[#f77583]/50" />
            </div>

            <div className="grid gap-8 md:grid-cols-2">
              {/* Agentic Mode */}
              <div className="group relative rounded-2xl bg-gradient-to-b from-white/10 to-white/5 p-1 transition-all duration-500 hover:from-[#f77583]/40 hover:to-[#f77583]/10">
                <div className="absolute inset-0 bg-[#f77583]/5 opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-100" />
                <div className="relative h-full rounded-xl border border-white/5 bg-[#0A0A0B] p-8 transition-colors group-hover:border-transparent">
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-lg bg-[#f77583]/10 transition-colors group-hover:bg-[#f77583]/20">
                    <Bot className="h-7 w-7 text-[#f77583]" />
                  </div>

                  <h3 className="mb-3 text-2xl font-bold text-white">Modo Agêntico</h3>
                  <p className="mb-8 leading-relaxed text-gray-400">
                    Automação total. Deixe a IA configurar o ambiente, criar componentes e gerenciar
                    o estado.
                  </p>

                  <div className="rounded-lg border border-white/10 bg-black p-4 font-mono text-sm text-gray-400 transition-colors group-hover:border-[#f77583]/30">
                    <span className="mr-2 text-[#f77583]">$</span>
                    <span className="typing-effect">Me autentica no GitHub e cria um app...</span>
                  </div>
                </div>
              </div>

              {/* Manual Mode */}
              <div className="group relative rounded-2xl bg-gradient-to-b from-white/10 to-white/5 p-1 transition-all duration-500 hover:from-[#17274f]/60 hover:to-[#17274f]/20">
                <div className="absolute inset-0 bg-[#17274f]/20 opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-100" />
                <div className="relative h-full rounded-xl border border-white/5 bg-[#0A0A0B] p-8 transition-colors group-hover:border-transparent">
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-lg bg-[#17274f]/30 transition-colors group-hover:bg-[#17274f]/50">
                    <Terminal className="h-7 w-7 text-blue-400" />
                  </div>

                  <h3 className="mb-3 text-2xl font-bold text-white">Modo Manual</h3>
                  <p className="mb-8 leading-relaxed text-gray-400">
                    Controle granular. Scripts otimizados e arquitetura limpa para quem prefere
                    colocar a mão na massa.
                  </p>

                  <div className="rounded-lg border border-white/10 bg-black p-4 font-mono text-sm text-gray-400 transition-colors group-hover:border-blue-500/30">
                    <div className="mb-2">
                      <span className="mr-2 text-blue-400">$</span>npm run setup
                    </div>
                    <div>
                      <span className="mr-2 text-blue-400">$</span>npm run start-feature
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="relative z-10 px-6 py-24">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  icon: Shield,
                  title: 'Guardrails',
                  desc: 'Verificações de segurança e linting pré-commit.',
                },
                {
                  icon: Database,
                  title: 'Supabase Ready',
                  desc: 'Postgres, Auth e Storage pré-configurados.',
                },
                {
                  icon: Layout,
                  title: 'Design System',
                  desc: 'Componentes Cayena UI prontos para uso.',
                },
                {
                  icon: Zap,
                  title: 'Turbo Pack',
                  desc: 'Builds ultra-rápidos com Next.js 15 e Turbopack.',
                },
                {
                  icon: Cpu,
                  title: 'AI Native',
                  desc: 'Estrutura otimizada para geração de código por LLMs.',
                },
                {
                  icon: Bot,
                  title: 'Agent Rules',
                  desc: 'Contexto e regras pré-definidas para o Agente.',
                },
              ].map((feature, i) => (
                <div
                  key={i}
                  className="group rounded-xl border border-white/5 bg-white/[0.02] p-6 transition-all duration-300 hover:border-[#f77583]/20 hover:bg-white/[0.04]"
                >
                  <feature.icon className="mb-4 h-8 w-8 text-gray-500 transition-colors group-hover:text-[#f77583]" />
                  <h4 className="mb-2 text-lg font-bold text-gray-200 transition-colors group-hover:text-white">
                    {feature.title}
                  </h4>
                  <p className="text-sm text-gray-500 transition-colors group-hover:text-gray-400">
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Tech Stack */}
        <section className="relative z-10 border-t border-white/5 bg-[#050505] px-6 py-20">
          <div className="mx-auto max-w-4xl text-center">
            <p className="mb-10 text-xs font-semibold tracking-[0.2em] text-[#f77583] uppercase">
              Technology Stack
            </p>
            <div className="flex flex-wrap justify-center gap-8 opacity-40 grayscale transition-all duration-700 hover:grayscale-0 md:gap-16">
              <span className="cursor-default text-xl font-bold transition-colors hover:text-white">
                Next.js 16
              </span>
              <span className="cursor-default text-xl font-bold transition-colors hover:text-sky-400">
                Tailwind 4
              </span>
              <span className="cursor-default text-xl font-bold transition-colors hover:text-green-400">
                Supabase
              </span>
              <span className="cursor-default text-xl font-bold transition-colors hover:text-white">
                Vercel
              </span>
              <span className="cursor-default text-xl font-bold transition-colors hover:text-[#f77583]">
                Playwright
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 bg-[#050505] px-6 py-12 text-center">
        <div className="mb-8 flex items-center justify-center opacity-50 transition-opacity hover:opacity-100">
          <Logo type="Symbol" inverse={true} className="h-8 w-8" />
        </div>
        <p className="text-sm text-gray-600">
          © 2024 Vibe Coding Template. <br className="md:hidden" /> Built for the future.
        </p>
      </footer>
    </div>
  );
}
