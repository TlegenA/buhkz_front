import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Calculator, TrendingDown, TrendingUp, AlertCircle, RotateCcw, Umbrella, Stethoscope, Car } from "lucide-react";
import TransportCalculator from "@/components/TransportCalculator";
import { api } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

function fmt(n) {
  return n?.toLocaleString("ru-KZ") + " ₸";
}

function ResultRow({ label, value, variant = "default" }) {
  const colorClass =
    variant === "deduction" ? "text-red-600" :
    variant === "net" ? "text-green-700 font-bold text-base" :
    variant === "total" ? "font-bold text-base" :
    variant === "employer" ? "text-orange-600" : "";
  return (
    <TableRow>
      <TableCell className="text-muted-foreground">{label}</TableCell>
      <TableCell className={`text-right font-mono ${colorClass}`}>{fmt(value)}</TableCell>
    </TableRow>
  );
}

function EmptyState() {
  return (
    <div className="flex items-center justify-center rounded-xl border border-dashed text-muted-foreground min-h-48">
      <div className="text-center space-y-2">
        <Calculator className="h-10 w-10 mx-auto opacity-25" />
        <p className="text-sm">Введите данные и нажмите «Рассчитать»</p>
      </div>
    </div>
  );
}

function SalaryResults({ result }) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <TrendingDown className="h-4 w-4 text-red-500" />
            Удержания с сотрудника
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
              <ResultRow label="Оклад (gross)" value={result.gross} />
              <ResultRow label="− ОПВ (10%)" value={result.opv} variant="deduction" />
              <ResultRow label="− ВОСМС работника (2%)" value={result.osms_employee} variant="deduction" />
              <ResultRow label="  База ИПН" value={result.ipn_base} />
              <ResultRow label="− ИПН (годовая шкала 10%/15%)" value={result.ipn} variant="deduction" />
              <ResultRow label="На руки (net)" value={result.net_salary} variant="net" />
              {(result.alimony > 0 || result.executor_fee > 0) && (
                <>
                  {result.alimony > 0 && (
                    <ResultRow label={`− Алименты (${Math.round(result.alimony_rate * 100)}%)`} value={result.alimony} variant="deduction" />
                  )}
                  {result.executor_fee > 0 && (
                    <ResultRow label="− Вознаграждение суд. исполнителя" value={result.executor_fee} variant="deduction" />
                  )}
                  <ResultRow label="К выдаче сотруднику" value={result.salary_after_alimony} variant="net" />
                </>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <TrendingUp className="h-4 w-4 text-orange-500" />
            Дополнительные расходы работодателя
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
              <ResultRow label="Оклад" value={result.gross} />
              <ResultRow label="+ ОПВР" value={result.employer.opvr} variant="employer" />
              <ResultRow label="+ СО (5%)" value={result.employer.so} variant="employer" />
              <ResultRow label="+ ООСМС работодателя (3%)" value={result.employer.osms_employer} variant="employer" />
              <ResultRow label="+ СН (6%)" value={result.employer.sn} variant="employer" />
              <ResultRow label="Итого расход на сотрудника" value={result.employer.total_cost} variant="total" />
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function SalaryForm({ mode }) {
  const isReverse = mode === "reverse";
  const [value, setValue] = useState("200000");
  const [year, setYear] = useState("2027");
  const [ytd, setYtd] = useState("0");
  const [deduction, setDeduction] = useState("0");
  const [opvrExempt, setOpvrExempt] = useState(false);
  const [baseDeduction, setBaseDeduction] = useState(true);
  const [partial, setPartial] = useState(false);
  const [hasAlimony, setHasAlimony] = useState(false);
  const [alimonyChildren, setAlimonyChildren] = useState("1");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    const val = Number(value);
    if (!value || val <= 0 || !Number.isFinite(val)) {
      setError("Введите корректную сумму больше нуля");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const payload = {
        year: Number(year), taxable_ytd: Number(ytd), social_deduction: Number(deduction),
        opvr_exempt: opvrExempt, apply_base_deduction: baseDeduction, sn_partial_month: partial,
        alimony_children: hasAlimony ? Number(alimonyChildren) : 0,
      };
      const data = isReverse
        ? await api.calcReverse({ net_salary: val, ...payload })
        : await api.calcSalary({ gross_salary: val, ...payload });
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {isReverse ? <RotateCcw className="h-5 w-5" /> : <Calculator className="h-5 w-5" />}
            Параметры расчёта
          </CardTitle>
          <CardDescription>
            {isReverse ? "Введите желаемую сумму «на руки»" : "Введите оклад до вычета налогов"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor={`val-${mode}`}>
                {isReverse ? "Сумма на руки (тенге)" : "Оклад (тенге)"}
              </Label>
              <Input
                id={`val-${mode}`}
                type="number" min="0" step="1"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="200 000"
              />
            </div>

            <div className="space-y-2">
              <Label>Налоговый год (работник ТОО на ОУР)</Label>
              <Select value={year} onValueChange={(v) => { setYear(v); setResult(null); }}>
                <SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                  <SelectItem value="2026">2026</SelectItem><SelectItem value="2027">2027</SelectItem>
                </SelectContent>
              </Select>
              <Label>Облагаемый доход с начала года до текущего месяца</Label>
              <Input type="number" min="0" value={ytd} onChange={e => setYtd(e.target.value)} />
              <Label>Подтверждённый дополнительный социальный вычет в тенге</Label>
              <Input type="number" min="0" value={deduction} onChange={e => setDeduction(e.target.value)} />
              <Label className="flex items-center gap-2"><Checkbox checked={baseDeduction} onCheckedChange={setBaseDeduction}/>Применить базовый вычет 30 МРП</Label>
              <Label className="flex items-center gap-2"><Checkbox checked={opvrExempt} onCheckedChange={setOpvrExempt}/>Работник освобождён от ОПВР</Label>
              <Label className="flex items-center gap-2"><Checkbox checked={partial} onCheckedChange={setPartial}/>Месяц приёма или увольнения (без минимальной базы СН)</Label>
              <p className="text-xs text-muted-foreground">Обычный случай, без иных льгот по ОПВ и ОСМС. Введите ИПН-базу прошлых месяцев, а не сумму окладов.</p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Checkbox id={`hasAlimony-${mode}`} checked={hasAlimony} onCheckedChange={setHasAlimony} />
                <Label htmlFor={`hasAlimony-${mode}`} className="cursor-pointer">
                  Удержание алиментов
                </Label>
              </div>
              {hasAlimony && (
                <div className="ml-6 space-y-1.5">
                  <Label>Количество детей</Label>
                  <Select value={alimonyChildren} onValueChange={setAlimonyChildren}>
                    <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 ребёнок — 25%</SelectItem>
                      <SelectItem value="2">2 детей — 1/3</SelectItem>
                      <SelectItem value="3">3 и более — 50%</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Удерживается с суммы «на руки» (ст. 139 Кодекса о браке и семье РК)
                  </p>
                </div>
              )}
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

      {result ? <SalaryResults result={result} /> : <EmptyState />}
    </div>
  );
}

function VacationForm() {
  const [gross, setGross] = useState("2400000");
  const [worked, setWorked] = useState("247");
  const [days, setDays] = useState("24");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    const grossVal = Number(gross);
    const daysVal = Number(days);
    if (!grossVal || grossVal <= 0 || !daysVal || daysVal <= 0) {
      setError("Введите корректные значения");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setResult(await api.calcVacation({ earnings: grossVal, worked_days: Number(worked), vacation_days: daysVal }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Umbrella className="h-5 w-5" />
            Параметры расчёта
          </CardTitle>
          <CardDescription>По правилам исчисления средней заработной платы</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="vac-gross">Учитываемый заработок за расчётный период (тенге)</Label>
              <Input
                id="vac-gross"
                type="number" min="0" step="1"
                value={gross}
                onChange={(e) => setGross(e.target.value)}
                placeholder="200 000"
              />
            </div>
            <div className="space-y-1.5"><Label>Фактически отработанные дни расчётного периода (12 месяцев или фактический период)</Label>
              <Input type="number" min="1" max="366" value={worked} onChange={e => setWorked(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="vac-days">Рабочие дни, приходящиеся на отпуск</Label>
              <Input
                id="vac-days"
                type="number" min="1" max="365" step="1"
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className="w-32"
              />
              <p className="text-xs text-muted-foreground">Оплате подлежат рабочие дни по графику в период отпуска.</p>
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
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Umbrella className="h-4 w-4 text-blue-500" />
              Расчёт отпускных
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Показатель</TableHead>
                  <TableHead className="text-right">Значение</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <ResultRow label="Заработок за период" value={result.gross_monthly} />
                <TableRow>
                  <TableCell className="text-muted-foreground">Среднедневной заработок</TableCell>
                  <TableCell className="text-right font-mono">{fmt(result.avg_daily)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="text-muted-foreground">Дней отпуска</TableCell>
                  <TableCell className="text-right font-mono">{result.vacation_days} дн.</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-semibold">Сумма отпускных</TableCell>
                  <TableCell className="text-right font-mono font-bold text-green-700 text-base">{fmt(result.vacation_pay)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : <EmptyState />}
    </div>
  );
}

function SickLeaveForm() {
  const [gross, setGross] = useState("2400000");
  const [worked, setWorked] = useState("247");
  const [days, setDays] = useState("10");
  const [year, setYear] = useState("2027");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    const grossVal = Number(gross);
    const daysVal = Number(days);
    if (!grossVal || grossVal <= 0 || !daysVal || daysVal <= 0) {
      setError("Введите корректные значения");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setResult(await api.calcSickLeave({
        earnings: grossVal, worked_days: Number(worked),
        sick_days: daysVal, year: Number(year),
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Stethoscope className="h-5 w-5" />
            Параметры расчёта
          </CardTitle>
          <CardDescription>Общий случай: ст. 133 ТК РК; лимит 25 МРП в месяц. Исключения не охвачены.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="sick-gross">Учитываемый заработок за расчётный период (тенге)</Label>
              <Input
                id="sick-gross"
                type="number" min="0" step="1"
                value={gross}
                onChange={(e) => setGross(e.target.value)}
                placeholder="200 000"
              />
            </div>
            <div className="space-y-1.5"><Label>Фактически отработанные дни расчётного периода (12 месяцев или фактический период)</Label>
              <Input type="number" min="1" max="366" value={worked} onChange={e => setWorked(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sick-days">Рабочих дней нетрудоспособности в одном месяце</Label>
              <Input
                id="sick-days"
                type="number" min="1" max="365" step="1"
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className="w-32"
              />
            </div>
            <div className="space-y-1.5"><Label>Год</Label>
              <Select value={year} onValueChange={setYear}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                <SelectItem value="2026">2026</SelectItem><SelectItem value="2027">2027</SelectItem>
              </SelectContent></Select>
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
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Stethoscope className="h-4 w-4 text-purple-500" />
              Расчёт больничных
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Показатель</TableHead>
                  <TableHead className="text-right">Значение</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <ResultRow label="Заработок за период" value={result.gross_monthly} />
                <TableRow>
                  <TableCell className="text-muted-foreground">Среднедневной заработок</TableCell>
                  <TableCell className="text-right font-mono">{fmt(result.avg_daily)}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="text-muted-foreground">Рабочих дней нетрудоспособности в одном месяце</TableCell>
                  <TableCell className="text-right font-mono">{result.sick_days} дн.</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="text-muted-foreground">Стаж</TableCell>
                  <TableCell className="text-right font-mono">{result.seniority_label}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="text-muted-foreground">Коэффициент</TableCell>
                  <TableCell className="text-right font-mono">{Math.round(result.coefficient * 100)}%</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-semibold">Сумма пособия</TableCell>
                  <TableCell className="text-right font-mono font-bold text-green-700 text-base">{fmt(result.sick_pay)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : <EmptyState />}
    </div>
  );
}

export default function CalculatorPage() {
  return (
    <div className="space-y-6">
      <Helmet>
        <title>Калькулятор зарплаты и налога на транспорт | BuhBase</title>
        <meta name="description" content="Расчёт зарплаты, отпускных, больничных и налога на транспорт в Казахстане. Транспортный налог за 2025–2027 годы с учётом льгот и периода владения." />
        <link rel="canonical" href="https://www.buhbase.kz/calculator" />
      </Helmet>
      <div>
        <h1 className="page-heading">Калькулятор</h1>
        <p className="page-description">
          Расчёт зарплаты, отпускных, больничных и налога на транспорт
        </p>
      </div>

      <Tabs defaultValue="salary">
        <TabsList className="flex w-full flex-wrap justify-start gap-1">
          <TabsTrigger value="salary" className="flex items-center gap-1.5 shrink-0">
            <Calculator className="h-4 w-4" />
            <span className="hidden sm:inline">Зарплата</span>
          </TabsTrigger>
          <TabsTrigger value="reverse" className="flex items-center gap-1.5 shrink-0">
            <RotateCcw className="h-4 w-4" />
            <span className="hidden sm:inline">Обратный расчёт</span>
          </TabsTrigger>
          <TabsTrigger value="vacation" className="flex items-center gap-1.5 shrink-0">
            <Umbrella className="h-4 w-4" />
            <span className="hidden sm:inline">Отпускные</span>
          </TabsTrigger>
          <TabsTrigger value="sick" className="flex items-center gap-1.5 shrink-0">
            <Stethoscope className="h-4 w-4" />
            <span className="hidden sm:inline">Больничные</span>
          </TabsTrigger>
          <TabsTrigger value="transport" className="flex items-center gap-1.5 shrink-0" aria-label="Налог на транспорт">
            <Car className="h-4 w-4" />
            <span>Транспорт</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="salary">
          <SalaryForm mode="salary" />
        </TabsContent>
        <TabsContent value="reverse">
          <SalaryForm mode="reverse" />
        </TabsContent>
        <TabsContent value="vacation">
          <VacationForm />
        </TabsContent>
        <TabsContent value="sick">
          <SickLeaveForm />
        </TabsContent>
        <TabsContent value="transport">
          <TransportCalculator />
        </TabsContent>
      </Tabs>
    </div>
  );
}
