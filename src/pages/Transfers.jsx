import React, { useState } from 'react'
import { Plus, ArrowRightLeft } from 'lucide-react'
import { useData } from '../hooks/useData'
import { useSuggestions } from '../hooks/useSuggestions'
import { Modal } from '../components/Modal'
import { Input } from '../components/Input'
import { Select } from '../components/Select'
import { Table } from '../components/Table'
import { formatCurrency, formatDate, getCurrentDate } from '../utils/format'

export const Transfers = () => {
  const { data: transfers, insert, remove } = useData('transfers')
  const { data: accounts } = useData('accounts')
  
  const descriptionSuggestions = useSuggestions('transfers', 'description')
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    date: getCurrentDate(),
    from_account_id: '',
    to_account_id: '',
    amount: '',
    description: '',
    reference_number: '',
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (formData.from_account_id === formData.to_account_id) {
      alert('Cannot transfer to the same account')
      return
    }
    
    try {
      await insert({
        ...formData,
        amount: parseFloat(formData.amount),
      })
      
      setIsModalOpen(false)
      setFormData({
        date: getCurrentDate(),
        from_account_id: '',
        to_account_id: '',
        amount: '',
        description: '',
        reference_number: '',
      })
    } catch (error) {
      alert('Error adding transfer: ' + error.message)
    }
  }

  const handleDelete = async (transfer) => {
    if (confirm('Are you sure you want to delete this transfer?')) {
      try {
        await remove(transfer.id)
      } catch (error) {
        alert('Error deleting transfer: ' + error.message)
      }
    }
  }

  const totalTransferred = transfers.reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)

  const columns = [
    { label: 'Date', key: 'date', render: (val) => formatDate(val) },
    { label: 'From Account', key: 'from_account_id', render: (val) => {
      const account = accounts.find(a => a.id === val)
      return account?.name || 'Unknown'
    }},
    { label: 'To Account', key: 'to_account_id', render: (val) => {
      const account = accounts.find(a => a.id === val)
      return account?.name || 'Unknown'
    }},
    { label: 'Amount', key: 'amount', render: (val) => formatCurrency(val) },
    { label: 'Description', key: 'description' },
    { label: 'Reference #', key: 'reference_number' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-display font-bold text-slate-900">Transfers</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Transfer
        </button>
      </div>

      <div className="stat-card from-indigo-500 to-indigo-600">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-indigo-100 text-sm font-medium">Total Transferred</p>
            <h3 className="text-3xl font-display font-bold mt-1">{formatCurrency(totalTransferred)}</h3>
            <p className="text-indigo-100 text-sm mt-1">{transfers.length} transfers</p>
          </div>
          <ArrowRightLeft className="w-12 h-12 text-indigo-100" />
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-display font-semibold text-slate-900 mb-4">Transfer History</h2>
        <Table
          columns={columns}
          data={transfers}
          onDelete={handleDelete}
        />
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Transfer"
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
            label="From Account"
            value={formData.from_account_id}
            onChange={(e) => setFormData({ ...formData, from_account_id: e.target.value })}
            options={accounts.map(a => ({ value: a.id, label: a.name }))}
            placeholder="Select source account"
            required
          />

          <Select
            label="To Account"
            value={formData.to_account_id}
            onChange={(e) => setFormData({ ...formData, to_account_id: e.target.value })}
            options={accounts.map(a => ({ value: a.id, label: a.name }))}
            placeholder="Select destination account"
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
            placeholder="Why are you transferring?"
            required
          />

          <Input
            label="Reference Number"
            value={formData.reference_number}
            onChange={(e) => setFormData({ ...formData, reference_number: e.target.value })}
            placeholder="Optional reference number"
          />

          <div className="flex gap-3 pt-4">
            <button type="submit" className="btn btn-primary flex-1">
              Add Transfer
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
