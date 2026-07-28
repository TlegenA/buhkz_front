import { BrowserRouter, NavLink, Routes, Route, Navigate } from "react-router-dom";
import { CalendarDays, Calculator, BookOpen, BarChart3, Briefcase, FileSpreadsheet, Info, Send, Mail, HeartHandshake, ArrowUpRight, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import Calendar from "@/pages/Calendar";
import CalculatorPage from "@/pages/Calculator";
import Rates from "@/pages/Rates";
import IpCalculatorPage from "@/pages/IpCalculator";
import PayrollPage from "@/pages/Payroll";
import AboutPage from "@/pages/About";
import BenefitsPage from "@/pages/Benefits";
import PrivacyPage from "@/pages/Privacy";
import TermsPage from "@/pages/Terms";
import { CookieBanner } from "@/components/CookieBanner";

const TG_USERNAME = "Tlegenabd";
const CONTACT_EMAIL = "tlegen2011@gmail.com";

const NAV_ITEMS = [
  { to: "/calendar", label: "Календарь", icon: CalendarDays },
  { to: "/calculator", label: "Калькулятор", icon: Calculator },
  { to: "/ip", label: "ИП", icon: Briefcase },
  { to: "/payroll", label: "Ведомость", icon: FileSpreadsheet },
  { to: "/rates", label: "Ставки", icon: BookOpen },
  { to: "/benefits", label: "Пособия", icon: HeartHandshake },
  { to: "/about", label: "О проекте", icon: Info },
];

function NavItem({ to, label, icon: Icon }) {
  return (
    <NavLink
      to={to}
      aria-label={label}
      title={label}
      className={({ isActive }) =>
        cn(
          "group flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-all lg:justify-start",
          isActive
            ? "bg-white text-slate-950 shadow-sm lg:bg-white/10 lg:text-white lg:ring-1 lg:ring-white/10"
            : "text-slate-500 hover:bg-white hover:text-slate-950 lg:text-slate-400 lg:hover:bg-white/5 lg:hover:text-white"
        )
      }
    >
      <Icon className="h-[18px] w-[18px] transition-transform group-hover:scale-105" />
      <span className="hidden sm:inline lg:inline">{label}</span>
    </NavLink>
  );
}

function Footer() {
  return (
    <footer className="border-t border-slate-200/70 bg-white/60">
      <div className="mx-auto flex w-full max-w-[1480px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm text-muted-foreground sm:px-6 lg:px-10">
        <span>© {new Date().getFullYear()} BuhBase</span>
        <div className="flex flex-wrap items-center gap-4">
          <NavLink to="/privacy" className="text-xs transition-colors hover:text-foreground">Политика конфиденциальности</NavLink>
          <NavLink to="/terms" className="text-xs transition-colors hover:text-foreground">Соглашение</NavLink>
          <a href={`https://t.me/${TG_USERNAME}`} target="_blank" rel="noopener noreferrer" title="Написать в Telegram" aria-label="Написать в Telegram" className="transition-colors hover:text-foreground">
            <Send className="h-4 w-4" />
          </a>
          <a href={`mailto:${CONTACT_EMAIL}`} title={CONTACT_EMAIL} aria-label={`Написать на ${CONTACT_EMAIL}`} className="transition-colors hover:text-foreground">
            <Mail className="h-4 w-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background text-foreground">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col overflow-hidden bg-slate-950 px-5 py-6 text-white lg:flex">
          <NavLink to="/calendar" className="flex items-center gap-3 px-2">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-lg shadow-cyan-500/20">
              <BarChart3 className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-lg font-black tracking-tight">BuhBase</span>
              <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">Finance workspace</span>
            </span>
          </NavLink>

          <div className="mt-10 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">Инструменты</div>
          <nav aria-label="Основная навигация" className="mt-3 flex flex-1 flex-col gap-1.5">
            {NAV_ITEMS.map((item) => <NavItem key={item.to} {...item} />)}
          </nav>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-4 w-4" /> Данные обновлены
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">Налоговые ставки и показатели на 2026 год.</p>
          </div>
        </aside>

        <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl lg:hidden">
          <div className="flex min-h-16 items-center gap-3 px-4">
            <NavLink to="/calendar" className="flex shrink-0 items-center gap-2 font-black tracking-tight">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-md shadow-blue-500/20">
                <BarChart3 className="h-[18px] w-[18px]" />
              </span>
              <span>BuhBase</span>
            </NavLink>
            <span className="ml-auto rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">2026</span>
          </div>
          <nav aria-label="Основная навигация" className="scrollbar-none flex gap-1 overflow-x-auto px-3 pb-3">
            {NAV_ITEMS.map((item) => <NavItem key={item.to} {...item} />)}
          </nav>
        </header>

        <div className="flex min-h-screen flex-col lg:pl-72">
          <div className="hidden h-16 items-center justify-between border-b border-slate-200/70 bg-white/70 px-8 backdrop-blur-xl lg:flex">
            <p className="text-sm font-medium text-slate-500">Сервис для бухгалтеров и предпринимателей Казахстана</p>
            <NavLink to="/about" className="group flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary">
              Поддержка <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </NavLink>
          </div>

          <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-7 sm:px-6 sm:py-9 lg:px-10 lg:py-10">
            <Routes>
              <Route path="/" element={<Navigate to="/calendar" replace />} />
              <Route path="/calendar" element={<Calendar />} />
              <Route path="/calculator" element={<CalculatorPage />} />
              <Route path="/ip" element={<IpCalculatorPage />} />
              <Route path="/payroll" element={<PayrollPage />} />
              <Route path="/rates" element={<Rates />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/benefits" element={<BenefitsPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
        <CookieBanner />
      </div>
    </BrowserRouter>
  );
}