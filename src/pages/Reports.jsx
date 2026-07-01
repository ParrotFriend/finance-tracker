import React, { useState, useMemo, useEffect } from 'react'
import { Calendar, TrendingUp, TrendingDown, DollarSign, Download, FileText } from 'lucide-react'
import { useData } from '../hooks/useData'
import { formatCurrency, formatDate } from '../utils/format'

export const Reports = () => {
  const { data: transactions } = useData('transactions')
  
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1
  
  const [selectedYear, setSelectedYear] = useState(currentYear)
  const [selectedMonth, setSelectedMonth] = useState('')
  const [selectedDay, setSelectedDay] = useState('')

  // Get available years from transactions
  const availableYears = useMemo(() => {
    const years = new Set()
    transactions.forEach(t => {
      const year = new Date(t.date).getFullYear()
      years.add(year)
    })
    const yearArray = Array.from(years).sort((a, b) => b - a)
    return yearArray.length > 0 ? yearArray : [currentYear]
  }, [transactions, currentYear])

  // Days in the selected month (defaults to 31 when no month is selected)
  const daysInSelectedMonth = useMemo(() => {
    if (selectedMonth) {
      return new Date(selectedYear, parseInt(selectedMonth), 0).getDate()
    }
    return 31
  }, [selectedYear, selectedMonth])

  const dayOptions = useMemo(() => {
    const days = [{ value: '', label: 'All Days' }]
    for (let d = 1; d <= daysInSelectedMonth; d++) {
      days.push({ value: String(d), label: String(d) })
    }
    return days
  }, [daysInSelectedMonth])

  // Reset day if it no longer exists in the newly selected month
  useEffect(() => {
    if (selectedDay && parseInt(selectedDay) > daysInSelectedMonth) {
      setSelectedDay('')
    }
  }, [daysInSelectedMonth, selectedDay])

  // Calculate monthly data
  const monthlyData = useMemo(() => {
    const months = {}
    
    transactions.forEach(transaction => {
      const date = new Date(transaction.date)
      const year = date.getFullYear()
      const month = date.getMonth() + 1 // 1-12
      const monthKey = `${year}-${String(month).padStart(2, '0')}`
      
      if (!months[monthKey]) {
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                           'July', 'August', 'September', 'October', 'November', 'December']
        months[monthKey] = {
          year,
          month,
          monthName: `${monthNames[month - 1]} ${year}`,
          sales: 0,
          expenses: 0,
          profit: 0,
          salesCount: 0,
          expensesCount: 0,
        }
      }
      
      const amount = parseFloat(transaction.amount || 0)
      if (transaction.type === 'sale') {
        months[monthKey].sales += amount
        months[monthKey].salesCount++
      } else if (transaction.type === 'expense') {
        months[monthKey].expenses += amount
        months[monthKey].expensesCount++
      }
      
      months[monthKey].profit = months[monthKey].sales - months[monthKey].expenses
    })
    
    return Object.values(months).sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year
      return b.month - a.month
    })
  }, [transactions])

  // Filter by selected year and month
  const filteredMonthlyData = useMemo(() => {
    let filtered = monthlyData
    
    if (selectedYear) {
      filtered = filtered.filter(m => m.year === parseInt(selectedYear))
    }
    
    if (selectedMonth) {
      filtered = filtered.filter(m => m.month === parseInt(selectedMonth))
    }
    
    return filtered
  }, [monthlyData, selectedYear, selectedMonth])

  // Get transactions for selected period
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const date = new Date(t.date)
      const year = date.getFullYear()
      const month = date.getMonth() + 1
      const day = date.getDate()
      
      let matches = true
      if (selectedYear) matches = matches && year === parseInt(selectedYear)
      if (selectedMonth) matches = matches && month === parseInt(selectedMonth)
      if (selectedDay) matches = matches && day === parseInt(selectedDay)
      
      return matches
    })
  }, [transactions, selectedYear, selectedMonth, selectedDay])

  // Calculate daily data (grouped by day, respects year/month filters but not day)
  const dailyData = useMemo(() => {
    const days = {}

    transactions.forEach(transaction => {
      const date = new Date(transaction.date)
      const year = date.getFullYear()
      const month = date.getMonth() + 1
      const day = date.getDate()

      if (selectedYear && year !== parseInt(selectedYear)) return
      if (selectedMonth && month !== parseInt(selectedMonth)) return

      const dayKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`

      if (!days[dayKey]) {
        days[dayKey] = {
          year,
          month,
          day,
          dateLabel: formatDate(transaction.date),
          sales: 0,
          expenses: 0,
          profit: 0,
          salesCount: 0,
          expensesCount: 0,
        }
      }

      const amount = parseFloat(transaction.amount || 0)
      if (transaction.type === 'sale') {
        days[dayKey].sales += amount
        days[dayKey].salesCount++
      } else if (transaction.type === 'expense') {
        days[dayKey].expenses += amount
        days[dayKey].expensesCount++
      }

      days[dayKey].profit = days[dayKey].sales - days[dayKey].expenses
    })

    return Object.values(days).sort((a, b) => {
      return new Date(b.year, b.month - 1, b.day) - new Date(a.year, a.month - 1, a.day)
    })
  }, [transactions, selectedYear, selectedMonth])

  // Filter daily data by selected day
  const filteredDailyData = useMemo(() => {
    if (!selectedDay) return dailyData
    return dailyData.filter(d => d.day === parseInt(selectedDay))
  }, [dailyData, selectedDay])

  // Show daily breakdown whenever a specific month is chosen, otherwise show monthly
  const showDailyView = Boolean(selectedMonth)

  // Calculate totals for selected period
  const periodTotals = useMemo(() => {
    const sales = filteredTransactions
      .filter(t => t.type === 'sale')
      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)
    
    const expenses = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)
    
    return {
      sales,
      expenses,
      profit: sales - expenses,
      salesCount: filteredTransactions.filter(t => t.type === 'sale').length,
      expensesCount: filteredTransactions.filter(t => t.type === 'expense').length,
    }
  }, [filteredTransactions])

  const handleReset = () => {
    setSelectedYear(currentYear)
    setSelectedMonth('')
    setSelectedDay('')
  }

  const exportToCSV = () => {
    const csvRows = showDailyView
      ? [
          ['Date', 'Sales', 'Expenses', 'Profit', 'Sales Count', 'Expenses Count'],
          ...filteredDailyData.map(d => [
            d.dateLabel,
            d.sales.toFixed(2),
            d.expenses.toFixed(2),
            d.profit.toFixed(2),
            d.salesCount,
            d.expensesCount,
          ])
        ]
      : [
          ['Month', 'Sales', 'Expenses', 'Profit', 'Sales Count', 'Expenses Count'],
          ...filteredMonthlyData.map(m => [
            m.monthName,
            m.sales.toFixed(2),
            m.expenses.toFixed(2),
            m.profit.toFixed(2),
            m.salesCount,
            m.expensesCount,
          ])
        ]
    
    const csvContent = csvRows.map(row => row.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `financial-report-${selectedYear || 'all'}-${selectedMonth || 'all'}-${selectedDay || 'all'}.csv`
    a.click()
  }

  const months = [
    { value: '', label: 'All Months' },
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ]

  const periodLabel = useMemo(() => {
    const monthLabel = months.find(m => m.value === selectedMonth)?.label
    if (selectedDay && monthLabel) return `${monthLabel} ${selectedDay}`
    if (monthLabel) return monthLabel
    return 'Total'
  }, [selectedMonth, selectedDay])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-display font-bold text-slate-900">Financial Reports</h1>
        <button
          onClick={exportToCSV}
          className="btn btn-primary flex items-center gap-2"
          disabled={filteredMonthlyData.length === 0}
        >
          <Download className="w-5 h-5" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Filter by Period
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="label">Year</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value ? parseInt(e.target.value) : currentYear)}
              className="input"
            >
              {availableYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Month</label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="input"
            >
              {months.map(month => (
                <option key={month.value} value={month.value}>{month.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Day</label>
            <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="input"
            >
              {dayOptions.map(day => (
                <option key={day.value} value={day.value}>{day.label}</option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleReset}
              className="btn btn-secondary w-full"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Period Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="stat-card from-success-500 to-success-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-success-100 text-sm font-medium mb-1">
                {periodLabel} Sales
              </p>
              <h3 className="text-3xl font-display font-bold">
                {formatCurrency(periodTotals.sales)}
              </h3>
              <p className="text-success-100 text-sm mt-2">
                {periodTotals.salesCount} transactions
              </p>
            </div>
            <TrendingUp className="w-12 h-12 text-success-100" />
          </div>
        </div>

        <div className="stat-card from-danger-500 to-danger-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-danger-100 text-sm font-medium mb-1">
                {periodLabel} Expenses
              </p>
              <h3 className="text-3xl font-display font-bold">
                {formatCurrency(periodTotals.expenses)}
              </h3>
              <p className="text-danger-100 text-sm mt-2">
                {periodTotals.expensesCount} transactions
              </p>
            </div>
            <TrendingDown className="w-12 h-12 text-danger-100" />
          </div>
        </div>

        <div className={`stat-card ${periodTotals.profit >= 0 ? 'from-primary-500 to-primary-600' : 'from-amber-500 to-amber-600'}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${periodTotals.profit >= 0 ? 'text-primary-100' : 'text-amber-100'} text-sm font-medium mb-1`}>
                {periodLabel} Profit
              </p>
              <h3 className="text-3xl font-display font-bold">
                {formatCurrency(periodTotals.profit)}
              </h3>
              <p className={`${periodTotals.profit >= 0 ? 'text-primary-100' : 'text-amber-100'} text-sm mt-2`}>
                Sales - Expenses
              </p>
            </div>
            <DollarSign className={`w-12 h-12 ${periodTotals.profit >= 0 ? 'text-primary-100' : 'text-amber-100'}`} />
          </div>
        </div>
      </div>

      {/* Breakdown Table */}
      <div className="card">
        <h2 className="text-xl font-display font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5" />
          {showDailyView ? 'Daily Breakdown' : 'Monthly Breakdown'}
        </h2>
        
        {showDailyView ? (
          filteredDailyData.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <FileText className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <p className="text-lg font-medium">No data for selected period</p>
              <p className="text-sm">Try selecting a different day or month</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Date</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">Sales</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">Expenses</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">Profit</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-slate-700">Transactions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDailyData.map((day, index) => (
                    <tr 
                      key={index}
                      className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">
                        {day.dateLabel}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-semibold text-success-600">
                        {formatCurrency(day.sales)}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-semibold text-danger-600">
                        {formatCurrency(day.expenses)}
                      </td>
                      <td className={`px-4 py-3 text-right text-sm font-bold ${
                        day.profit >= 0 ? 'text-primary-600' : 'text-amber-600'
                      }`}>
                        {formatCurrency(day.profit)}
                      </td>
                      <td className="px-4 py-3 text-center text-sm text-slate-600">
                        <span className="text-success-600 font-medium">{day.salesCount}</span>
                        {' / '}
                        <span className="text-danger-600 font-medium">{day.expensesCount}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50 border-t-2 border-slate-300">
                    <td className="px-4 py-3 text-sm font-bold text-slate-900">TOTAL</td>
                    <td className="px-4 py-3 text-right text-sm font-bold text-success-700">
                      {formatCurrency(periodTotals.sales)}
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-bold text-danger-700">
                      {formatCurrency(periodTotals.expenses)}
                    </td>
                    <td className={`px-4 py-3 text-right text-sm font-bold ${
                      periodTotals.profit >= 0 ? 'text-primary-700' : 'text-amber-700'
                    }`}>
                      {formatCurrency(periodTotals.profit)}
                    </td>
                    <td className="px-4 py-3 text-center text-sm text-slate-700">
                      <span className="text-success-700 font-bold">{periodTotals.salesCount}</span>
                      {' / '}
                      <span className="text-danger-700 font-bold">{periodTotals.expensesCount}</span>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )
        ) : (
          filteredMonthlyData.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <FileText className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <p className="text-lg font-medium">No data for selected period</p>
              <p className="text-sm">Try selecting a different month or year</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Month</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">Sales</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">Expenses</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">Profit</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-slate-700">Transactions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMonthlyData.map((month, index) => (
                    <tr 
                      key={index}
                      className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">
                        {month.monthName}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-semibold text-success-600">
                        {formatCurrency(month.sales)}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-semibold text-danger-600">
                        {formatCurrency(month.expenses)}
                      </td>
                      <td className={`px-4 py-3 text-right text-sm font-bold ${
                        month.profit >= 0 ? 'text-primary-600' : 'text-amber-600'
                      }`}>
                        {formatCurrency(month.profit)}
                      </td>
                      <td className="px-4 py-3 text-center text-sm text-slate-600">
                        <span className="text-success-600 font-medium">{month.salesCount}</span>
                        {' / '}
                        <span className="text-danger-600 font-medium">{month.expensesCount}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50 border-t-2 border-slate-300">
                    <td className="px-4 py-3 text-sm font-bold text-slate-900">TOTAL</td>
                    <td className="px-4 py-3 text-right text-sm font-bold text-success-700">
                      {formatCurrency(periodTotals.sales)}
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-bold text-danger-700">
                      {formatCurrency(periodTotals.expenses)}
                    </td>
                    <td className={`px-4 py-3 text-right text-sm font-bold ${
                      periodTotals.profit >= 0 ? 'text-primary-700' : 'text-amber-700'
                    }`}>
                      {formatCurrency(periodTotals.profit)}
                    </td>
                    <td className="px-4 py-3 text-center text-sm text-slate-700">
                      <span className="text-success-700 font-bold">{periodTotals.salesCount}</span>
                      {' / '}
                      <span className="text-danger-700 font-bold">{periodTotals.expensesCount}</span>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )
        )}
      </div>
    </div>
  )
}