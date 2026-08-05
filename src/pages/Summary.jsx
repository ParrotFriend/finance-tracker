import React, { useState, useEffect } from 'react'
import { Plus, Wallet, TrendingUp, TrendingDown, Package, DollarSign } from 'lucide-react'
import { useData } from '../hooks/useData'
import { Modal } from '../components/Modal'
import { Input } from '../components/Input'
import { Table } from '../components/Table'
import { formatCurrency, formatDate } from '../utils/format'

export const Summary = () => {
  const { data: accounts, insert: insertAccount, update: updateAccount, remove: removeAccount } = useData('accounts')
  const { data: transactions } = useData('transactions')
  const { data: transfers } = useData('transfers')
  const { data: orders } = useData('orders')
  const { data: remittances } = useData('remittances')

    console.log("SUMMARY TRANSACTIONS:", transactions)
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAccount, setEditingAccount] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    initial_balance: '',
  })
  
  const [accountBalances, setAccountBalances] = useState({})

  // Calculate account balances based on all transactions
  useEffect(() => {
    const balances = {}
    
    // Initialize with initial balances
    accounts.forEach(account => {
      balances[account.id] = parseFloat(account.initial_balance || 0)
    })
    
    // Add sales and subtract expenses (but skip transfer fee expenses)
    transactions.forEach(transaction => {
      if (balances[transaction.account_id] !== undefined) {
        const amount = parseFloat(transaction.amount || 0)
        if (transaction.type === 'sale') {
          balances[transaction.account_id] += amount
        } else if (transaction.type === 'expense' && !transaction.is_transfer_fee) {
          // Only deduct regular expenses, skip transfer fees
          balances[transaction.account_id] -= amount
        }
      }
    })
    
    // Handle transfers
    transfers.forEach(transfer => {
      const amount = parseFloat(transfer.amount || 0)
      if (balances[transfer.from_account_id] !== undefined) {
        balances[transfer.from_account_id] -= amount
      }
      if (balances[transfer.to_account_id] !== undefined) {
        balances[transfer.to_account_id] += amount
      }
    })
    
    // Add OLD remittances to accounts (remittances without linked transactions)
    remittances.forEach(remittance => {
      // Only add if it's an OLD remittance (no sales_transaction_id)
      if (!remittance.sales_transaction_id && balances[remittance.account_id] !== undefined) {
        balances[remittance.account_id] += parseFloat(remittance.amount || 0)
      }
    })
    
    setAccountBalances(balances)
  }, [accounts, transactions, transfers, remittances])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingAccount) {
        await updateAccount(editingAccount.id, {
          name: formData.name,
          initial_balance: parseFloat(formData.initial_balance),
        })
      } else {
        await insertAccount({
          name: formData.name,
          initial_balance: parseFloat(formData.initial_balance),
        })
      }
      closeModal()
    } catch (error) {
      alert('Error saving account: ' + error.message)
    }
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingAccount(null)
    setFormData({ name: '', initial_balance: '' })
  }

  const handleEdit = (account) => {
    setEditingAccount(account)
    setFormData({
      name: account.name,
      initial_balance: account.initial_balance.toString(),
    })
    setIsModalOpen(true)
  }

  const handleDelete = async (account) => {
    if (confirm('Are you sure you want to delete this account?')) {
      try {
        await removeAccount(account.id)
      } catch (error) {
        alert('Error deleting account: ' + error.message)
      }
    }
  }

  // Calculate totals
  const totalCashOnHand = Object.values(accountBalances).reduce((sum, balance) => sum + balance, 0)
  const totalSales = transactions
    .filter(t => t.type === 'sale')
    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)
  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)
  const pendingOrders = orders.filter(o => o.status === 'pending')
  const totalPendingOrders = pendingOrders.reduce((sum, o) => sum + parseFloat(o.amount || 0), 0)

  const accountColumns = [
    { label: 'Account Name', key: 'name' },
    { label: 'Initial Balance', key: 'initial_balance', render: (val) => formatCurrency(val) },
    { label: 'Current Balance', key: 'id', render: (val) => {
      const balance = accountBalances[val] || 0
      return (
        <span className={`font-semibold ${balance < 0 ? 'text-danger-600' : 'text-success-600'}`}>
          {formatCurrency(balance)}
        </span>
      )
    }},
    { label: 'Change', key: 'id', render: (val, row) => {
      const currentBalance = accountBalances[val] || 0
      const initialBalance = parseFloat(row.initial_balance || 0)
      const change = currentBalance - initialBalance
      return (
        <span className={change >= 0 ? 'text-success-600' : 'text-danger-600'}>
          {change >= 0 ? '+' : ''}{formatCurrency(change)}
        </span>
      )
    }},
  ]

  const pendingOrderColumns = [
    { label: 'Date', key: 'date', render: (val) => formatDate(val) },
    { label: 'Description', key: 'description' },
    { label: 'Supplier', key: 'supplier_name' },
    { label: 'Amount', key: 'amount', render: (val) => formatCurrency(val) },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-display font-bold text-slate-900">Summary Dashboard</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Account
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stat-card from-emerald-500 to-emerald-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100 text-sm font-medium">Total Cash on Hand</p>
              <h3 className="text-3xl font-display font-bold mt-1">{formatCurrency(totalCashOnHand)}</h3>
            </div>
            <DollarSign className="w-12 h-12 text-emerald-100" />
          </div>
        </div>

        <div className="stat-card from-success-500 to-success-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-success-100 text-sm font-medium">Total Sales</p>
              <h3 className="text-3xl font-display font-bold mt-1">{formatCurrency(totalSales)}</h3>
            </div>
            <TrendingUp className="w-12 h-12 text-success-100" />
          </div>
        </div>

        <div className="stat-card from-danger-500 to-danger-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-danger-100 text-sm font-medium">Total Expenses</p>
              <h3 className="text-3xl font-display font-bold mt-1">{formatCurrency(totalExpenses)}</h3>
            </div>
            <TrendingDown className="w-12 h-12 text-danger-100" />
          </div>
        </div>

        <div className="stat-card from-amber-500 to-amber-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-amber-100 text-sm font-medium">Net Profit</p>
              <h3 className="text-3xl font-display font-bold mt-1">
                {formatCurrency(totalSales - totalExpenses)}
              </h3>
            </div>
            <Wallet className="w-12 h-12 text-amber-100" />
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-display font-semibold text-slate-900 mb-4">
          Accounts Overview
        </h2>
        <Table
          columns={accountColumns}
          data={accounts}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      {pendingOrders.length > 0 && (
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Package className="w-6 h-6 text-amber-600" />
            <div>
              <h2 className="text-xl font-display font-semibold text-slate-900">
                Pending Orders
              </h2>
              <p className="text-sm text-slate-600">
                Total: {formatCurrency(totalPendingOrders)}
              </p>
            </div>
          </div>
          <Table
            columns={pendingOrderColumns}
            data={pendingOrders}
          />
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingAccount ? 'Edit Account' : 'Add Account'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Account Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Cash, GCash, Bank Account"
            required
          />

          <Input
            label="Initial Balance"
            type="number"
            step="0.01"
            value={formData.initial_balance}
            onChange={(e) => setFormData({ ...formData, initial_balance: e.target.value })}
            placeholder="0.00"
            required
          />

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-700">
            <strong>Note:</strong> The current balance will be automatically calculated based on all your transactions, transfers, and remittances.
          </div>

          <div className="flex gap-3 pt-4">
            <button type="submit" className="btn btn-primary flex-1">
              {editingAccount ? 'Update Account' : 'Add Account'}
            </button>
            <button
              type="button"
              onClick={closeModal}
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