import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { CalendarDays, AlertCircle, Clock } from "lucide-react";
import { api } from "@/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const MONTHS = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
];

function urgencyVariant(daysLeft) {
  if (daysLeft < 0) return "destructive";
  if (daysLeft <= 7) return "destructive";
  if (daysLeft <= 14) return "warning";
  return "success";
}

function urgencyLabel(daysLeft) {
  if (daysLeft < 0) return "Срок истёк";
  if (daysLeft === 0) return "Сегодня!";
  return `${daysLeft} дн.`;
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("ru-KZ", { day: "numeric", month: "long", year: "numeric" });
}

function DeadlineCard({ deadline }) {
  const daysLeft = deadline.days_left;
  return (
    <Card className={daysLeft <= 7 ? "overflow-hidden border-rose-200 bg-gradient-to-br from-white to-rose-50/70" : "overflow-hidden"}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-snug">{deadline.title}</CardTitle>
          <Badge variant={urgencyVariant(daysLeft)} className="shrink-0">
            {urgencyLabel(daysLeft)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2 mb-3">
          {deadline.form_code && (
            <Badge variant="outline">Форма {deadline.form_code}</Badge>
          )}
          {deadline.tax_type && (
            <Badge variant="secondary">{deadline.tax_type}</Badge>
          )}
          {deadline.entity_type && (
            <Badge variant="secondary">{deadline.entity_type}</Badge>
          )}
          {deadline.tax_regime && (
            <Badge variant="outline">{deadline.tax_regime}</Badge>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarDays className="h-4 w-4" />
          <span>{formatDate(deadline.due_date)}</span>
        </div>
        {deadline.description && (
          <p className="mt-2 text-sm text-muted-foreground">{deadline.description}</p>
        )}
        {daysLeft < 0 && deadline.entity_type === "ФЛ" && (
          <p className="mt-2 text-sm text-muted-foreground">Это не означает наличие задолженности: сайт не проверяет факт оплаты.</p>
        )}
        {deadline.source_url?.startsWith("https://") && (
          <a href={deadline.source_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-primary underline">Официальный источник</a>
        )}
      </CardContent>
    </Card>
  );
}

export default function Calendar() {
  const now = new Date();
  const [year, setYear] = useState(String(now.getFullYear()));
  const [month, setMonth] = useState(String(now.getMonth() + 1).padStart(2, "0"));
  const [entityType, setEntityType] = useState("all");
  const [taxRegime, setTaxRegime] = useState("all");
  const [deadlines, setDeadlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reminders, setReminders] = useState([]);
  const [reminderError, setReminderError] = useState(false);

  // Без месяца и бизнес-фильтров: API возвращает ближайшие сроки от сегодня.
  useEffect(() => {
    let active = true;
    const refresh = () => api.getDeadlines({ entity_type: "ФЛ" })
      .then((items) => {
        if (!active) return;
        setReminders(items.filter((item) => item.days_left >= 0 && item.days_left <= 30));
        setReminderError(false);
      })
      .catch(() => {
        if (!active) return;
        setReminders([]);
        setReminderError(true);
      });
    refresh();
    const timer = setInterval(refresh, 60_000);
    return () => { active = false; clearInterval(timer); };
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .getDeadlines({
        month: `${year}-${month}`,
        entity_type: entityType === "all" ? "" : entityType,
        tax_regime: entityType === "ФЛ" || taxRegime === "all" ? "" : taxRegime,
      })
      .then(setDeadlines)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [year, month, entityType, taxRegime]);

  const years = ["2025", "2026", "2027"];

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Налоговый календарь 2027 | BuhBase</title>
        <meta name="description" content="Календарь сроков сдачи отчётности и уплаты налогов в Казахстане на 2027 год. КПН, ИПН, НДС, СН, ОПВ, ВОСМС, ОСМС." />
        <link rel="canonical" href="https://www.buhbase.kz/calendar" />
      </Helmet>
      <div>
        <h1 className="page-heading">Налоговый календарь</h1>
        <p className="page-description">Дедлайны по сдаче отчётности и уплате налогов</p>
      </div>

      {reminderError && (
        <p role="status" className="text-sm text-muted-foreground">Не удалось загрузить ближайшие сроки для физических лиц. Попробуем обновить автоматически.</p>
      )}
      {reminders.map((deadline) => (
        <section key={deadline.id} aria-label="Напоминание об уплате налога" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-slate-900">
          <p className="text-sm font-medium">Физическим лицам · {urgencyLabel(deadline.days_left)}</p>
          <h2 className="mt-1 font-semibold">{deadline.title}</h2>
          <p className="mt-1 text-sm">Не позднее {formatDate(deadline.due_date)}</p>
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer font-medium underline">Подробнее</summary>
            <p className="mt-2">{deadline.description}</p>
            <p className="mt-2">Если налог уже уплачен, повторная оплата не требуется. Сайт не проверяет ваши начисления и платежи.</p>
            {deadline.source_url?.startsWith("https://") && (
              <a href={deadline.source_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block underline">Официальный источник</a>
            )}
          </details>
        </section>
      ))}

      {/* Фильтры */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm min-[480px]:grid-cols-2 sm:flex sm:flex-wrap sm:p-5">
        <div className="space-y-1.5">
          <Label>Месяц</Label>
          <Select value={month} onValueChange={setMonth}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((name, i) => (
                <SelectItem key={i} value={String(i + 1).padStart(2, "0")}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Год</Label>
          <Select value={year} onValueChange={setYear}>
            <SelectTrigger className="w-full sm:w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map((y) => (
                <SelectItem key={y} value={y}>{y}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Налогоплательщик</Label>
          <Select value={entityType} onValueChange={setEntityType}>
            <SelectTrigger className="w-full sm:w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все</SelectItem>
              <SelectItem value="ТОО">ТОО</SelectItem>
              <SelectItem value="ИП">ИП</SelectItem>
              <SelectItem value="ФЛ">Физ. лицо</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Режим налогообложения</Label>
          <Select value={entityType === "ФЛ" ? "all" : taxRegime} onValueChange={setTaxRegime} disabled={entityType === "ФЛ"}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все режимы</SelectItem>
              <SelectItem value="Общий">Общий</SelectItem>
              <SelectItem value="УСН">УСН</SelectItem>
              <SelectItem value="СНР">СНР</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Контент */}
      {loading && (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white/60 py-16 text-muted-foreground">
          <Clock className="h-5 w-5 animate-spin" />
          <span>Загрузка...</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-destructive py-6">
          <AlertCircle className="h-5 w-5" />
          <span>Ошибка: {error}</span>
        </div>
      )}

      {!loading && !error && deadlines.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 py-16 text-center text-muted-foreground">
          <CalendarDays className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>В выбранном периоде дедлайнов нет</p>
        </div>
      )}

      {!loading && !error && deadlines.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {deadlines.map((d) => (
            <DeadlineCard key={d.id} deadline={d} />
          ))}
        </div>
      )}
    </div>
  );
}
