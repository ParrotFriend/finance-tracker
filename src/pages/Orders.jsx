import React, { useState } from 'react'
import { Plus, Package } from 'lucide-react'
import { useData } from '../hooks/useData'
import { useSuggestions } from '../hooks/useSuggestions'
import { Modal } from '../components/Modal'
import { Input } from '../components/Input'
import { Select } from '../components/Select'
import { Table } from '../components/Table'
import { formatCurrency, formatDate, getCurrentDate } from '../utils/format'

export const Orders = () => {
  const { data: orders, insert, update, remove } = useData('orders')
  const supplierSuggestions = useSuggestions('orders', 'supplier_name')
  const descriptionSuggestions = useSuggestions('orders', 'description')
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingOrder, setEditingOrder] = useState(null)
  const [formData, setFormData] = useState({
    date: getCurrentDate(),
    description: '',
    amount: '',
    supplier_name: '',
    transaction_number: '',
    status: 'pending',
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingOrder) {
        await update(editingOrder.id, {
          ...formData,
          amount: parseFloat(formData.amount),
        })
      } else {
        await insert({
          ...formData,
          amount: parseFloat(formData.amount),
        })
      }
      closeModal()
    } catch (error) {
      alert('Error saving order: ' + error.message)
    }
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingOrder(null)
    setFormData({
      date: getCurrentDate(),
      description: '',
      amount: '',
      supplier_name: '',
      transaction_number: '',
      status: 'pending',
    })
  }

  const handleEdit = (order) => {
    setEditingOrder(order)
    setFormData({
      date: order.date,
      description: order.description,
      amount: order.amount.toString(),
      supplier_name: order.supplier_name,
      transaction_number: order.transaction_number || '',
      status: order.status,
    })
    setIsModalOpen(true)
  }

  const handleDelete = async (order) => {
    if (confirm('Are you sure you want to delete this order?')) {
      try {
        await remove(order.id)
      } catch (error) {
        alert('Error deleting order: ' + error.message)
      }
    }
  }

  const pendingOrders = orders.filter(o => o.status === 'pending')
  const totalPending = pendingOrders.reduce((sum, o) => sum + parseFloat(o.amount || 0), 0)

  const columns = [
    { label: 'Date', key: 'date', render: (val) => formatDate(val) },
    { label: 'Description', key: 'description' },
    { label: 'Amount', key: 'amount', render: (val) => formatCurrency(val) },
    { label: 'Supplier', key: 'supplier_name' },
    { label: 'Transaction #', key: 'transaction_number' },
    { label: 'Status', key: 'status', render: (val) => (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
        val === 'pending' 
          ? 'bg-amber-100 text-amber-700' 
          : val === 'completed'
          ? 'bg-success-100 text-success-700'
          : 'bg-slate-100 text-slate-700'
      }`}>
        {val.charAt(0).toUpperCase() + val.slice(1)}
      </span>
    )},
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-display font-bold text-slate-900">Orders</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Order
        </button>
      </div>

      <div className="stat-card from-amber-500 to-amber-600">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-amber-100 text-sm font-medium">Pending Orders</p>
            <h3 className="text-3xl font-display font-bold mt-1">{formatCurrency(totalPending)}</h3>
            <p className="text-amber-100 text-sm mt-1">{pendingOrders.length} orders</p>
          </div>
          <Package className="w-12 h-12 text-amber-100" />
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-display font-semibold text-slate-900 mb-4">Order History</h2>
        <Table
          columns={columns}
          data={orders}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingOrder ? 'Edit Order' : 'Add Order'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Date"
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />

          <Input
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            suggestions={descriptionSuggestions}
            placeholder="What are you ordering?"
            required
          />

          <Input
            label="Amount to Pay"
            type="number"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            placeholder="0.00"
            required
          />

          <Input
            label="Supplier Name"
            value={formData.supplier_name}
            onChange={(e) => setFormData({ ...formData, supplier_name: e.target.value })}
            suggestions={supplierSuggestions}
            placeholder="Supplier or vendor"
            required
          />

          <Input
            label="Transaction Number"
            value={formData.transaction_number}
            onChange={(e) => setFormData({ ...formData, transaction_number: e.target.value })}
            placeholder="Optional reference number"
          />

          <Select
            label="Status"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            options={[
              { value: 'pending', label: 'Pending' },
              { value: 'completed', label: 'Completed' },
              { value: 'cancelled', label: 'Cancelled' },
            ]}
            required
          />

          <div className="flex gap-3 pt-4">
            <button type="submit" className="btn btn-primary flex-1">
              {editingOrder ? 'Update Order' : 'Add Order'}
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
