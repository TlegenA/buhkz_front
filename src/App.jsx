import { BrowserRouter, NavLink, Routes, Route, Navigate } from "react-router-dom";
import { CalendarDays, Calculator, BookOpen, BarChart3, Briefcase, FileSpreadsheet, Info, Send, Mail, HeartHandshake } from "lucide-react";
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
  { to: "/calendar",    label: "Календарь",    icon: CalendarDays      },
  { to: "/calculator",  label: "Калькулятор",  icon: Calculator        },
  { to: "/ip",          label: "ИП",           icon: Briefcase         },
  { to: "/payroll",     label: "Ведомость",    icon: FileSpreadsheet   },
  { to: "/rates",       label: "Ставки",       icon: BookOpen          },
  { to: "/benefits",    label: "Пособия",      icon: HeartHandshake    },
  { to: "/about",       label: "О проекте",    icon: Info              },
];

function NavItem({ to, label, icon: Icon }) {
  return (
    <NavLink
      to={to}
      aria-label={label}
      title={label}
      className={({ isActive }) =>
        cn(
          "flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
          isActive
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:text-foreground hover:bg-accent"
        )
      }
    >
      <Icon className="h-4 w-4" />
      <span className="hidden sm:inline">{label}</span>
    </NavLink>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background">
        {/* Шапка */}
        <header className="border-b sticky top-0 z-10 bg-background/95 backdrop-blur">
          <div className="max-w-6xl mx-auto px-4 min-h-14 flex items-center gap-3">
            <div className="flex shrink-0 items-center gap-2 font-bold text-lg">
              <BarChart3 className="h-5 w-5 text-primary" />
              <span>BuhBase</span>
              <span className="text-xs font-normal text-muted-foreground hidden sm:inline">
                — сервис для бухгалтеров Казахстана
              </span>
            </div>

            <nav
              aria-label="Основная навигация"
              className="ml-auto flex min-w-0 items-center gap-1 overflow-x-auto overscroll-x-contain"
            >
              {NAV_ITEMS.map((item) => (
                <NavItem key={item.to} {...item} />
              ))}
            </nav>
          </div>
        </header>

        {/* Контент */}
        <main className="max-w-6xl mx-auto px-4 py-6 sm:py-8">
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

        {/* Футер */}
        <footer className="border-t mt-auto">
          <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <span>© {new Date().getFullYear()} BuhBase</span>
            <div className="flex items-center gap-4 flex-wrap">
              <NavLink to="/privacy" className="hover:text-foreground transition-colors text-xs">
                Политика конфиденциальности
              </NavLink>
              <NavLink to="/terms" className="hover:text-foreground transition-colors text-xs">
                Соглашение
              </NavLink>
              <a
                href={`https://t.me/${TG_USERNAME}`}
                target="_blank"
                rel="noopener noreferrer"
                title="Написать в Telegram"
                aria-label="Написать в Telegram"
                className="hover:text-foreground transition-colors"
              >
                <Send className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                title={CONTACT_EMAIL}
                aria-label={`Написать на ${CONTACT_EMAIL}`}
                className="hover:text-foreground transition-colors"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
        </footer>
        <CookieBanner />
      </div>
    </BrowserRouter>
  );
}
