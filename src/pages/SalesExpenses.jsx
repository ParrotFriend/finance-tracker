import React, { useState } from 'react'
import { Plus, TrendingUp, TrendingDown } from 'lucide-react'
import { useData } from '../hooks/useData'
import { useSuggestions } from '../hooks/useSuggestions'
import { Modal } from '../components/Modal'
import { Input } from '../components/Input'
import { Select } from '../components/Select'
import { Table } from '../components/Table'
import { formatCurrency, formatDate, getCurrentDate } from '../utils/format'

export const SalesExpenses = () => {
  const { data: transactions, insert, remove } = useData('transactions')
  const { data: accounts } = useData('accounts')
  
  const customerSuggestions = useSuggestions('transactions', 'customer_name')
  const descriptionSuggestions = useSuggestions('transactions', 'description')
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    date: getCurrentDate(),
    type: 'sale',
    account_id: '',
    amount: '',
    description: '',
    customer_name: '',
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
        console.log("SAVING:", {
        ...formData,
        amount: parseFloat(formData.amount),
      })
      await insert({
        ...formData,
        amount: parseFloat(formData.amount),
      })
      setIsModalOpen(false)
      setFormData({
        date: getCurrentDate(),
        type: 'sale',
        account_id: '',
        amount: '',
        description: '',
        customer_name: '',
      })
    } catch (error) {
      alert('Error adding transaction: ' + error.message)
    }
  }

  const handleDelete = async (transaction) => {
    if (confirm('Are you sure you want to delete this transaction?')) {
      try {
        await remove(transaction.id)
      } catch (error) {
        alert('Error deleting transaction: ' + error.message)
      }
    }
  }

  const sales = transactions.filter(t => t.type === 'sale')
  const expenses = transactions.filter(t => t.type === 'expense')
  const totalSales = sales.reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)
  const totalExpenses = expenses.reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)

  const columns = [
    { label: 'Date', key: 'date', render: (val) => formatDate(val) },
    { label: 'Type', key: 'type', render: (val) => (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
        val === 'sale' 
          ? 'bg-success-100 text-success-700' 
          : 'bg-danger-100 text-danger-700'
      }`}>
        {val === 'sale' ? 'Sale' : 'Expense'}
      </span>
    )},
    { label: 'Account', key: 'account_id', render: (val) => {
      const account = accounts.find(a => a.id === val)
      return account?.name || 'Unknown'
    }},
    { label: 'Amount', key: 'amount', render: (val) => formatCurrency(val) },
    { label: 'Description', key: 'description' },
    { label: 'Customer', key: 'customer_name' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-display font-bold text-slate-900">Sales & Expenses</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Transaction
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="stat-card from-success-500 to-success-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-success-100 text-sm font-medium">Total Sales</p>
              <h3 className="text-3xl font-display font-bold mt-1">{formatCurrency(totalSales)}</h3>
              <p className="text-success-100 text-sm mt-1">{sales.length} transactions</p>
            </div>
            <TrendingUp className="w-12 h-12 text-success-100" />
          </div>
        </div>

        <div className="stat-card from-danger-500 to-danger-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-danger-100 text-sm font-medium">Total Expenses</p>
              <h3 className="text-3xl font-display font-bold mt-1">{formatCurrency(totalExpenses)}</h3>
              <p className="text-danger-100 text-sm mt-1">{expenses.length} transactions</p>
            </div>
            <TrendingDown className="w-12 h-12 text-danger-100" />
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-display font-semibold text-slate-900 mb-4">Transaction History</h2>
        <Table
          columns={columns}
          data={transactions}
          onDelete={handleDelete}
        />
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Transaction"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Date"
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />

          <Select
            label="Type"
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            options={[
              { value: 'sale', label: 'Sale' },
              { value: 'expense', label: 'Expense' },
            ]}
            required
          />

          <Select
            label="Account"
            value={formData.account_id}
            onChange={(e) => setFormData({ ...formData, account_id: e.target.value })}
            options={accounts.map(a => ({ value: a.id, label: a.name }))}
            required
          />

          <Input
            label="Amount"
            type="number"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            placeholder="0.00"
            required
          />

          <Input
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            suggestions={descriptionSuggestions}
            placeholder="What was this for?"
            required
          />

          <Input
            label="Customer Name"
            value={formData.customer_name}
            onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
            suggestions={customerSuggestions}
            placeholder="Customer or vendor name"
          />

          <div className="flex gap-3 pt-4">
            <button type="submit" className="btn btn-primary flex-1">
              Add Transaction
            </button>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="btn btn-secondary flex-1"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
