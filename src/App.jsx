import React, { useMemo, useState } from 'react'

function formatRub(value) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0)
}

function formatAxisRub(value) {
  const abs = Math.abs(value)
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1)} млн`
  if (abs >= 1_000) return `${Math.round(value / 1000)} тыс`
  return `${Math.round(value)}`
}

const GOALS = [
  { label: 'Связь', value: 1000 },
  { label: 'Еда', value: 30000 },
  { label: 'Аренда', value: 50000 },
  { label: 'Жизнь', value: 150000 },
]

export default function App() {
  const [target, setTarget] = useState(50000)
  const [yieldRate, setYieldRate] = useState(13)
  const [taxRate, setTaxRate] = useState(13)
  const [years, setYears] = useState(5)
  const [monthlyAdd, setMonthlyAdd] = useState(10000)

  const netYield = useMemo(() => (yieldRate / 100) * (1 - taxRate / 100), [yieldRate, taxRate])

  const capitalNeeded = useMemo(() => {
    if (netYield <= 0) return 0
    return (target * 12) / netYield
  }, [target, netYield])

  const monthlyIncome = useMemo(() => {
    return capitalNeeded * netYield / 12
  }, [capitalNeeded, netYield])

  const accumulationPerMonth = useMemo(() => {
    const months = Math.max(1, years * 12)
    return capitalNeeded / months
  }, [capitalNeeded, years])

  const projection = useMemo(() => {
    const data = []
    let capital = capitalNeeded || 0
    const monthlyRate = netYield / 12

    for (let i = 1; i <= years * 12; i++) {
      capital += capital * monthlyRate + monthlyAdd
      data.push({
        month: i,
        year: Math.ceil(i / 12),
        capital,
      })
    }
    return data
  }, [capitalNeeded, netYield, years, monthlyAdd])

  const finalCapital = projection.length ? projection[projection.length - 1].capital : capitalNeeded

  return (
    <div className="page">
      <div className="container">
        <section className="hero">
          <div className="hero-badge">Калькулятор пассивного дохода</div>
          <h1>Собери свой пассивный доход</h1>
          <p>Показывает, сколько нужно вложить в облигации, какой будет доход и как растёт капитал со временем.</p>
        </section>

        <section className="grid">
          <div className="card">
            <div className="card-title">Параметры расчёта</div>

            <div className="field">
              <label>Цель по пассивному доходу в месяц</label>
              <div className="pills">
                {GOALS.map((goal) => (
                  <button key={goal.label} className="pill" onClick={() => setTarget(goal.value)}>
                    {goal.label} — {formatRub(goal.value)}
                  </button>
                ))}
              </div>
              <input
                type="number"
                value={target}
                onChange={(e) => setTarget(Number(e.target.value) || 0)}
              />
            </div>

            <div className="two">
              <div className="field">
                <label>Доходность, % годовых</label>
                <input
                  type="number"
                  value={yieldRate}
                  onChange={(e) => setYieldRate(Number(e.target.value) || 0)}
                />
              </div>

              <div className="field">
                <label>Налог, %</label>
                <input
                  type="number"
                  value={taxRate}
                  onChange={(e) => setTaxRate(Number(e.target.value) || 0)}
                />
              </div>
            </div>

            <div className="two">
              <div className="field">
                <label>Срок накопления, лет</label>
                <input
                  type="number"
                  value={years}
                  onChange={(e) => setYears(Math.max(1, Number(e.target.value) || 1))}
                />
              </div>

              <div className="field">
                <label>Доп. пополнения в месяц</label>
                <input
                  type="number"
                  value={monthlyAdd}
                  onChange={(e) => setMonthlyAdd(Math.max(0, Number(e.target.value) || 0))}
                />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Результат</div>

            <div className="result-box">
              <div className="result-label">Нужно вложить</div>
              <div className="result-value">{formatRub(capitalNeeded)}</div>
              <div className="result-note">Чтобы получать около {formatRub(monthlyIncome)} в месяц</div>
            </div>

            <div className="stats">
              <div className="stat">
                <div className="stat-label">Чистая доходность</div>
                <div className="stat-value">{netYield > 0 ? `${(netYield * 100).toFixed(1)}%` : '0%'}</div>
              </div>
              <div className="stat">
                <div className="stat-label">Нужно откладывать</div>
                <div className="stat-value">{formatRub(accumulationPerMonth)} / мес.</div>
              </div>
              <div className="stat">
                <div className="stat-label">Капитал через {years} лет</div>
                <div className="stat-value">{formatRub(finalCapital)}</div>
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-title">Рост капитала</div>
          <div className="hint">Упрощённая модель: купоны и дополнительные пополнения каждый месяц увеличивают капитал.</div>

          <div className="chart">
            <div className="chart-grid">
              {projection.slice(0, 12).map((point) => (
                <div key={point.month} className="bar-wrap">
                  <div
                    className="bar"
                    style={{
                      height: `${Math.max(8, (point.capital / finalCapital) * 180)}px`,
                    }}
                    title={`${point.month} мес. — ${formatRub(point.capital)}`}
                  />
                  <div className="bar-label">{point.month}</div>
                </div>
              ))}
            </div>
            <div className="chart-axis">
              <span>0</span>
              <span>{formatAxisRub(finalCapital / 2)}</span>
              <span>{formatAxisRub(finalCapital)}</span>
            </div>
          </div>
        </section>

        <section className="warning">
          Важно: расчёты в калькуляторе носят ознакомительный характер и не являются индивидуальной инвестиционной рекомендацией.
        </section>
      </div>
    </div>
  )
}
