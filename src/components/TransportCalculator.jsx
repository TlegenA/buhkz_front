import { useState } from "react";
import { api } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const selectClass = "flex min-h-11 w-full min-w-0 rounded-xl border border-input bg-white px-3 py-2 text-sm";
const money = (value) => new Intl.NumberFormat("ru-KZ", { maximumFractionDigits: 2 }).format(value) + " ₸";
const initial = {
  tax_year: "2027", engine_cc: "", manufacture_year: "", acquired_on: "", disposed_on: "",
  post_2013_import_or_production: "", exemption: "none", exemption_vehicle_confirmed: false,
  exemption_from: "", exemption_to: "",
};

export default function TransportCalculator() {
  const [form, setForm] = useState(initial);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const change = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setResult(null);
    setError("");
  };
  const numeric = (name, value) => { if (/^\d*$/.test(value)) change(name, value); };
  const hasExemption = form.exemption !== "none";
  const needsImport = form.tax_year === "2025" && Number(form.engine_cc) > 3000;

  async function submit(event) {
    event.preventDefault();
    setError("");
    setResult(null);
    const year = Number(form.tax_year);
    const cc = Number(form.engine_cc);
    const manufactured = Number(form.manufacture_year);
    if (!Number.isInteger(cc) || cc < 1 || cc > 20000 || !Number.isInteger(manufactured) || manufactured < 1900 || manufactured > year) {
      setError("Введите целый объём двигателя от 1 до 20 000 см³ и год выпуска от 1900 до налогового года.");
      return;
    }
    if (!form.acquired_on || (hasExemption && (!form.exemption_from || !form.exemption_vehicle_confirmed)) || (needsImport && form.post_2013_import_or_production === "")) {
      setError("Заполните дату регистрации собственности и необходимые сведения о ввозе и льготе.");
      return;
    }
    setBusy(true);
    try {
      setResult(await api.calcTransport({
        tax_year: year, engine_cc: cc, manufacture_year: manufactured,
        acquired_on: form.acquired_on, disposed_on: form.disposed_on || null,
        post_2013_import_or_production: needsImport ? form.post_2013_import_or_production === "yes" : null,
        exemption: form.exemption,
        exemption_vehicle_confirmed: hasExemption && form.exemption_vehicle_confirmed,
        exemption_from: hasExemption ? form.exemption_from : null,
        exemption_to: hasExemption ? form.exemption_to || null : null,
      }));
    } catch (e) {
      setError(e.message || "Не удалось выполнить расчёт. Попробуйте ещё раз.");
    } finally { setBusy(false); }
  }

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-2">
      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Налог на транспорт</CardTitle>
          <CardDescription>Для физических лиц — владельцев обычных легковых автомобилей с ДВС, включая гибриды. Выберите год, за который начисляется налог, а не год оплаты.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit}>
            <fieldset disabled={busy} className="min-w-0 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="transport-year">Налог за год</Label>
                <select id="transport-year" className={selectClass} value={form.tax_year} onChange={(e) => change("tax_year", e.target.value)}>
                  <option value="2025">2025 — уплата в 2026 году</option>
                  <option value="2026">2026 — уплата в 2027 году</option>
                  <option value="2027">2027 — уплата в 2028 году</option>
                </select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="transport-cc">Объём двигателя, см³</Label>
                  <Input id="transport-cc" inputMode="numeric" pattern="[0-9]+" required value={form.engine_cc} onChange={(e) => numeric("engine_cc", e.target.value)} placeholder="Например, 1998" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="transport-built">Год выпуска по техпаспорту</Label>
                  <Input id="transport-built" inputMode="numeric" pattern="[0-9]{4}" required value={form.manufacture_year} onChange={(e) => numeric("manufacture_year", e.target.value)} placeholder="Например, 2015" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="transport-acquired">Дата регистрации права собственности на вас</Label>
                <Input id="transport-acquired" type="date" required max={`${form.tax_year}-12-31`} value={form.acquired_on} onChange={(e) => change("acquired_on", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="transport-disposed">Дата прекращения права собственности, если продан</Label>
                <Input id="transport-disposed" type="date" min={form.acquired_on || undefined} value={form.disposed_on} onChange={(e) => change("disposed_on", e.target.value)} />
                <p className="text-sm text-muted-foreground">Месяц приобретения учитывается, месяц продажи — нет. Если покупка и продажа в одном месяце, расчёт за этот месяц равен нулю.</p>
              </div>
              {needsImport && (
                <div className="space-y-2">
                  <Label htmlFor="transport-import">Ввезён или произведён в Казахстане после 31.12.2013?</Label>
                  <select id="transport-import" required className={selectClass} value={form.post_2013_import_or_production} onChange={(e) => change("post_2013_import_or_production", e.target.value)}>
                    <option value="">Выберите</option><option value="yes">Да</option><option value="no">Нет</option>
                  </select>
                  <p className="text-sm text-muted-foreground">Для ввезённой машины используется дата первичной госрегистрации в РК, а не дата покупки вами. В 2025 году это влияет на ставку для объёма свыше 3 000 см³.</p>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="transport-relief">Льготная категория</Label>
                <select id="transport-relief" className={selectClass} value={form.exemption} onChange={(e) => change("exemption", e.target.value)}>
                  <option value="none">Без льготы</option>
                  <option value="disability">Лицо с инвалидностью</option>
                  <option value="veteran">Ветеран / труженик тыла из перечня НК</option>
                  <option value="awards">Герой / награждённый из перечня НК</option>
                  <option value="mother">Мать-героиня / Алтын алқа / Күміс алқа</option>
                </select>
              </div>
              {hasExemption && (
                <div className="space-y-4 rounded-xl border p-3">
                  <p className="text-sm">Льгота применяется к одному автомобилю с наибольшей суммой налога. Для объёма свыше 4 000 см³ при смене собственника после 31.12.2013 льгота исключена.</p>
                  <label className="flex items-start gap-2 text-sm">
                    <input type="checkbox" required className="mt-1" checked={form.exemption_vehicle_confirmed} onChange={(e) => change("exemption_vehicle_confirmed", e.target.checked)} />
                    Подтверждаю право на выбранную льготу и что она применяется именно к этому автомобилю (единственному либо с наибольшим налогом).
                  </label>
                  <div className="space-y-2">
                    <Label htmlFor="transport-relief-from">Дата возникновения права на льготу</Label>
                    <Input id="transport-relief-from" type="date" required value={form.exemption_from} onChange={(e) => change("exemption_from", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="transport-relief-to">Дата прекращения льготы, если прекратилась</Label>
                    <Input id="transport-relief-to" type="date" min={form.exemption_from || undefined} value={form.exemption_to} onChange={(e) => change("exemption_to", e.target.value)} />
                  </div>
                  <p className="text-sm text-muted-foreground">Месяц возникновения льготы включается, месяц прекращения — исключается.</p>
                </div>
              )}
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full">{busy ? "Расчёт…" : "Рассчитать налог"}</Button>
            </fieldset>
          </form>
        </CardContent>
      </Card>
      <div className="min-w-0 space-y-4">
        {result && (
          <Card aria-live="polite">
            <CardHeader><CardTitle>Предварительный расчёт за {result.tax_year} год</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <p className="text-3xl font-bold text-primary">{money(result.tax)}</p>
              <dl className="space-y-2 text-sm">
                {[
                  ["МРП налогового года", money(result.mrp)], ["Ставка", `${result.rate_mrp} МРП`],
                  ["Доплата за объём", money(result.supplement)], ["Возраст по году выпуска", `${result.age} лет`],
                  ["Возрастной коэффициент", result.coefficient], ["Годовая сумма до льготы", money(result.annual_tax)],
                  ["Месяцев владения", result.ownership_months], ["Месяцев освобождения", result.exempt_months],
                  ["Месяцев к начислению", result.taxable_months],
                ].map(([label, value]) => <div key={label} className="flex justify-between gap-3"><dt className="text-muted-foreground">{label}</dt><dd className="shrink-0 font-medium">{value}</dd></div>)}
              </dl>
              <p className="break-words rounded-lg bg-muted p-3 text-sm">{result.formula} = {money(result.tax)} (округлено до тенге)</p>
              <p className="text-sm">Срок уплаты — не позднее 1 апреля {result.tax_year + 1} года.</p>
              {result.warnings.map((warning) => <p key={warning} role="status" className="text-sm text-amber-800">{warning}</p>)}
              <p className="text-sm text-muted-foreground">Это расчёт налога, а не задолженности. Уже внесённые платежи и пеня не учитываются. Сверьте начисление в e-Salyq Azamat или приложении банка.</p>
              <a href={result.source_url} target="_blank" rel="noopener noreferrer" className="inline-block text-sm text-primary underline">Налоговый кодекс — официальный источник</a>
            </CardContent>
          </Card>
        )}
        <Card>
          <CardHeader><CardTitle className="text-base">Правила и ограничения</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>За 2025 год — МРП 3 932 ₸, без возрастной скидки. За 2026 год — МРП 4 325 ₸, за 2027 — 4 693 ₸. С 2026 года: до 10 лет включительно коэффициент 1; свыше 10 до 20 лет включительно — 0,7; свыше 20 — 0,5.</p>
            <p>Доплата 7 ₸ за каждый см³ сверх нижней границы диапазона применяется при объёме свыше 1 500 см³. Коэффициент применяется к сумме ставки и доплаты.</p>
            <p>Расчёт не предназначен для электромобилей без ДВС, грузовиков, автобусов, специального транспорта, льгот КФХ и периода угона. Для них необходим отдельный расчёт по сведениям КГД. Гибриды рассчитываются по объёму ДВС.</p>
            <details>
              <summary className="cursor-pointer font-medium text-foreground">Кто относится к льготным категориям</summary>
              <p className="mt-2">Лица с инвалидностью; ветераны ВОВ, приравненные к ним по льготам, ветераны боевых действий в других государствах; награждённые за труд и службу в тылу ВОВ либо проработавшие/прослужившие в тылу не менее шести месяцев с 22.06.1941 по 09.05.1945.</p>
              <p className="mt-2">Герои СССР и Социалистического Труда, обладатели званий «Халық қаһарманы», «Қазақстанның Еңбек Ері», награждённые орденом «Отан» и предусмотренным кодексом орденом Славы трёх степеней; матери со званием «Мать-героиня» или подвесками «Алтын алқа», «Күміс алқа». Сам по себе пенсионный возраст или многодетность льготу не подтверждает.</p>
              <p className="mt-2">Точный перечень: статья 490 НК за 2025 год, статья 563 НК за 2026 год. Применимость льготы определяется документами и сведениями КГД.</p>
            </details>
            <p><a className="underline" href="https://adilet.zan.kz/rus/docs/K1700000120" target="_blank" rel="noopener noreferrer">НК за 2025: статьи 490, 492–494</a></p>
            <p><a className="underline" href="https://adilet.zan.kz/rus/docs/K2500000214" target="_blank" rel="noopener noreferrer">НК за 2026: статьи 563, 565–567</a></p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
