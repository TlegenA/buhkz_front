import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Briefcase, AlertCircle, TrendingUp, ShieldAlert } from "lucide-react";
import { api } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

const MRP_2027 = 4_693;
const NDS_THRESHOLD = 10_000 * MRP_2027; // 46 930 000 тг (снижен с 20 000 МРП с 2026 г.)

function fmt(n) {
  return n?.toLocaleString("ru-KZ") + " ₸";
}

function pctColor(pct) {
  if (pct >= 100) return "bg-red-500";
  if (pct >= 85) return "bg-orange-400";
  if (pct >= 60) return "bg-yellow-400";
  return "bg-green-500";
}

// ─── ИП калькулятор ────────────────────────────────────────────────────────────

function IpTaxForm() {
  const [income, setIncome] = useState("5000000");
  const mode = "simplified";
  const [year, setYear] = useState("2027");
  const [social, setSocial] = useState("110000");
  const [prior, setPrior] = useState("0");
  const [rate, setRate] = useState("4");
  const [months, setMonths] = useState("6");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    const val = Number(income);
    if (income === "" || !Number.isFinite(val) || val < 0) {
      setError("Введите корректную сумму дохода");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setResult(await api.calcIp({ income: val, mode, months: Number(months), year: Number(year), social_income: Number(social), prior_income: Number(prior), rate: Number(rate) }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const limitPct = result ? Math.min(100, ((result.income + Number(prior)) / result.income_limit) * 100) : 0;
  const isOverLimit = result && result.income + Number(prior) > result.income_limit;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5" />
            Параметры расчёта
          </CardTitle>
          <CardDescription>
            Расчёт налогов ИП по НК РК 2026–2027 гг.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="space-y-2">
              <Label>Год — упрощённая декларация (910.00)</Label>
              <Select value={year} onValueChange={v => {setYear(v); setResult(null);}}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="2026">2026</SelectItem><SelectItem value="2027">2027</SelectItem></SelectContent></Select>
              <Label>Ставка по решению маслихата, % (2–6; базовая 4)</Label>
              <Input type="number" min="2" max="6" step="0.1" value={rate} onChange={e => {setRate(e.target.value); setResult(null);}}/>
              <Label>Доход с начала года до выбранного периода</Label>
              <Input type="number" min="0" value={prior} onChange={e => {setPrior(e.target.value); setResult(null);}}/>
              <Label>Заявленный месячный доход для социальных платежей</Label>
              <Input type="number" min="0" value={social} onChange={e => {setSocial(e.target.value); setResult(null);}}/>
              <p className="text-xs text-muted-foreground">СО рассчитаны с заявленного дохода без вычета ОПВ; уточните применимое разъяснение КГД. Только действующий ИП без льгот.</p>
            </div>
            <div className="space-y-1.5">
              <Label>Период (месяцев)</Label>
              <Select value={months} onValueChange={(v) => { setMonths(v); setResult(null); }}>
                <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {mode === "simplified"
                    ? <>
                        <SelectItem value="6">6 мес. (полугодие)</SelectItem>
                      </>
                    : [1,2,3,4,5,6,7,8,9,10,11,12].map(m => (
                        <SelectItem key={m} value={String(m)}>{m} мес.</SelectItem>
                      ))
                  }
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {mode === "simplified"
                  ? "Упрощёнка сдаётся дважды в год — за каждое полугодие"
                  : "Патент можно купить от 1 до 12 месяцев"}
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ip-income">Доход за период (тенге)</Label>
              <Input
                id="ip-income"
                type="number" min="0" step="1"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                placeholder="5 000 000"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-destructive text-sm">
                <AlertCircle className="h-4 w-4" />{error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Считаем..." : "Рассчитать"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {result ? (
        <div className="space-y-4">
          {isOverLimit && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0" />
              <span>
                Доход превышает лимит {fmt(result.income_limit)} для{" "}
                {result.mode === "simplified" ? "упрощёнки" : "патента"}.
                Необходимо перейти на другой режим налогообложения.
              </span>
            </div>
          )}

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4 text-orange-500" />
                Налоги к уплате за {result.period_months} мес.
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Статья</TableHead>
                    <TableHead className="text-right">Сумма</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="text-muted-foreground">
                      {result.mode === "simplified" ? "Налог по выбранной ставке" : "Стоимость патента (1%)"}
                    </TableCell>
                    <TableCell className="text-right font-mono text-orange-600">{fmt(result.ip_tax)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-muted-foreground">ОПВ за себя (10%, мин. 1 МЗП)</TableCell>
                    <TableCell className="text-right font-mono text-orange-600">{fmt(result.opv)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-muted-foreground">ОПВР за себя</TableCell>
                    <TableCell className="text-right font-mono text-orange-600">{fmt(result.opvr)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-muted-foreground">ВОСМС за себя (5% от 1.4 МЗП)</TableCell>
                    <TableCell className="text-right font-mono text-orange-600">{fmt(result.osms)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-muted-foreground">СО за себя (5% от заявленной базы)</TableCell>
                    <TableCell className="text-right font-mono text-orange-600">{fmt(result.so)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-semibold">Итого к уплате</TableCell>
                    <TableCell className="text-right font-mono font-bold text-base">{fmt(result.total)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-muted-foreground text-sm">Доход за период</TableCell>
                    <TableCell className="text-right font-mono text-sm">{fmt(result.income)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="text-muted-foreground text-sm">Налоговая нагрузка</TableCell>
                    <TableCell className="text-right font-mono text-sm">
                      {result.income > 0 ? ((result.total / result.income) * 100).toFixed(1) : 0}%
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Годовой лимит дохода</span>
                <span className="font-mono">{fmt(result.income_limit)}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${pctColor(limitPct)}`}
                  style={{ width: `${limitPct}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{limitPct.toFixed(1)}% использовано</span>
                <span>
                  {isOverLimit
                    ? <span className="text-red-600 font-medium">Лимит превышен на {fmt(result.income + Number(prior) - result.income_limit)}</span>
                    : <>Остаток: {fmt(result.income_remaining)}</>}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="flex items-center justify-center rounded-xl border border-dashed text-muted-foreground min-h-48">
          <div className="text-center space-y-2">
            <Briefcase className="h-10 w-10 mx-auto opacity-25" />
            <p className="text-sm">Введите данные и нажмите «Рассчитать»</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Порог НДС ─────────────────────────────────────────────────────────────────

function NdsThresholdCalc() {
  const [turnover, setTurnover] = useState("");
  const amount = Number(turnover) || 0;
  const pct = Math.min(100, (amount / NDS_THRESHOLD) * 100);
  const remaining = Math.max(0, NDS_THRESHOLD - amount);
  const exceeded = amount > NDS_THRESHOLD;

  return (
    <div className="max-w-xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5" />
            Контроль порога НДС
          </CardTitle>
          <CardDescription>
            На общеустановленном режиме за 2027 год: при превышении 10 000 МРП ({fmt(NDS_THRESHOLD)}) в год необходима постановка на учёт по НДС
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <p className="text-sm text-muted-foreground">Не применяется к плательщикам СНР на упрощённой декларации; импорт и НДС за нерезидента рассматриваются отдельно.</p>
          <div className="space-y-1.5">
            <Label htmlFor="turnover">Годовой оборот (тенге)</Label>
            <Input
              id="turnover"
              type="number" min="0" step="1"
              value={turnover}
              onChange={(e) => setTurnover(e.target.value)}
              placeholder="50 000 000"
            />
          </div>

          {amount > 0 && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Использовано от лимита</span>
                  <span className="font-mono font-medium">{pct.toFixed(1)}%</span>
                </div>
                <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${pctColor(pct)}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="rounded-lg border p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Текущий оборот</span>
                  <span className="font-mono">{fmt(amount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Порог НДС (10 000 МРП)</span>
                  <span className="font-mono">{fmt(NDS_THRESHOLD)}</span>
                </div>
                <div className="flex justify-between text-sm font-medium border-t pt-3">
                  {exceeded ? (
                    <>
                      <span className="text-red-600">Превышение</span>
                      <span className="font-mono text-red-600">{fmt(amount - NDS_THRESHOLD)}</span>
                    </>
                  ) : (
                    <>
                      <span className="text-muted-foreground">Запас до порога</span>
                      <span className="font-mono text-green-700">{fmt(remaining)}</span>
                    </>
                  )}
                </div>
              </div>

              {exceeded ? (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>
                    Порог превышен. Необходимо встать на учёт по НДС в течение 5 рабочих дней; если превышение известно заранее — до сделки. Ставка НДС — 16%.
                  </span>
                </div>
              ) : pct >= 85 ? (
                <div className="flex items-start gap-2 rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm text-orange-700">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>
                    Оборот приближается к порогу. Рекомендуется заранее подготовиться к постановке на учёт по НДС.
                  </span>
                </div>
              ) : (
                <div className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                  <Badge variant="success" className="mt-0.5 shrink-0 h-fit">OK</Badge>
                  <span>Оборот в пределах нормы. Постановка на учёт по НДС не требуется.</span>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Страница ──────────────────────────────────────────────────────────────────

export default function IpCalculatorPage() {
  return (
    <div className="space-y-6">
      <Helmet>
        <title>Калькулятор налогов ИП Казахстан | BuhBase</title>
        <meta name="description" content="Расчёт налогов для ИП Казахстана: упрощённая декларация, региональная ставка с учётом ОПВ, ОПВР, СО и ОСМС. Актуальные ставки 2027." />
        <link rel="canonical" href="https://www.buhbase.kz/ip" />
      </Helmet>
      <div>
        <h1 className="page-heading">Инструменты для ИП</h1>
        <p className="page-description">
          Расчёт налогов ИП и контроль порога НДС на {new Date().getFullYear()} год
        </p>
      </div>

      <Tabs defaultValue="tax">
        <TabsList className="w-full overflow-x-auto justify-start sm:justify-center sm:w-auto">
          <TabsTrigger value="tax" className="flex items-center gap-1.5 shrink-0">
            <Briefcase className="h-4 w-4" />
            <span className="hidden sm:inline">Налоги ИП</span>
          </TabsTrigger>
          <TabsTrigger value="nds" className="flex items-center gap-1.5 shrink-0">
            <ShieldAlert className="h-4 w-4" />
            <span className="hidden sm:inline">Порог НДС</span>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="tax"><IpTaxForm /></TabsContent>
        <TabsContent value="nds"><NdsThresholdCalc /></TabsContent>
      </Tabs>
    </div>
  );
}
