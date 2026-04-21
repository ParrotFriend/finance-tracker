import React, { useState } from 'react'
import { Plus, Users, TruckIcon, Wallet } from 'lucide-react'
import { useData } from '../hooks/useData'
import { useSuggestions } from '../hooks/useSuggestions'
import { Modal } from '../components/Modal'
import { Input } from '../components/Input'
import { Select } from '../components/Select'
import { Table } from '../components/Table'
import { formatCurrency, formatDate, getCurrentDate } from '../utils/format'

export const Resellers = () => {
  const { data: resellers, insert: insertReseller, update: updateReseller, remove: removeReseller } = useData('resellers')
  const { data: shipments, insert: insertShipment, remove: removeShipment } = useData('shipments')
  const { data: remittances, insert: insertRemittance, remove: removeRemittance } = useData('remittances')
  const { data: accounts } = useData('accounts')
  const { insert: insertTransaction, remove: removeTransaction } = useData('transactions')
  
  const itemSuggestions = useSuggestions('shipments', 'items_description')
  
  const [isResellerModalOpen, setIsResellerModalOpen] = useState(false)
  const [isShipmentModalOpen, setIsShipmentModalOpen] = useState(false)
  const [isRemittanceModalOpen, setIsRemittanceModalOpen] = useState(false)
  
  const [resellerFormData, setResellerFormData] = useState({
    name: '',
    initial_balance: '',
  })
  
  const [shipmentFormData, setShipmentFormData] = useState({
    reseller_id: '',
    date: getCurrentDate(),
    items_description: '',
    amount: '',
  })
  
  const [remittanceFormData, setRemittanceFormData] = useState({
    reseller_id: '',
    date: getCurrentDate(),
    amount: '',
    transfer_fee: '',
    account_id: '',
  })

  const handleResellerSubmit = async (e) => {
    e.preventDefault()
    try {
      await insertReseller({
        name: resellerFormData.name,
        initial_balance: parseFloat(resellerFormData.initial_balance),
        current_balance: parseFloat(resellerFormData.initial_balance),
      })
      setIsResellerModalOpen(false)
      setResellerFormData({ name: '', initial_balance: '' })
    } catch (error) {
      alert('Error adding reseller: ' + error.message)
    }
  }

  const handleShipmentSubmit = async (e) => {
    e.preventDefault()
    try {
      const amount = parseFloat(shipmentFormData.amount)
      await insertShipment({
        ...shipmentFormData,
        amount,
      })
      
      // Update reseller balance
      const reseller = resellers.find(r => r.id === shipmentFormData.reseller_id)
      if (reseller) {
        await updateReseller(reseller.id, {
          current_balance: parseFloat(reseller.current_balance) + amount
        })
      }
      
      setIsShipmentModalOpen(false)
      setShipmentFormData({
        reseller_id: '',
        date: getCurrentDate(),
        items_description: '',
        amount: '',
      })
    } catch (error) {
      alert('Error adding shipment: ' + error.message)
    }
  }

  const handleRemittanceSubmit = async (e) => {
    e.preventDefault()
    try {
      const amount = parseFloat(remittanceFormData.amount)
      const transferFee = parseFloat(remittanceFormData.transfer_fee || 0)
      const netSales = amount - transferFee
      
      const resellerName = resellers.find(r => r.id === remittanceFormData.reseller_id)?.name || 'Reseller'
      
      // Create sales transaction (net amount that goes to account)
      const salesTransactionData = await insertTransaction({
        account_id: remittanceFormData.account_id,
        date: remittanceFormData.date,
        type: 'sale',
        amount: netSales,
        description: `Remittance from ${resellerName}`,
        customer_name: resellerName,
        is_transfer_fee: false,
      })
      
      // Create expense transaction if there's a transfer fee
      // This will show in Sales & Expenses but WON'T affect account balance
      let expenseTransactionData = null
      if (transferFee > 0) {
        expenseTransactionData = await insertTransaction({
          account_id: remittanceFormData.account_id,
          date: remittanceFormData.date,
          type: 'expense',
          amount: transferFee,
          description: `Transfer fee for remittance from ${resellerName}`,
          customer_name: '',
          is_transfer_fee: true,
        })
      }
      
      // Create remittance record with transaction references
      await insertRemittance({
        reseller_id: remittanceFormData.reseller_id,
        account_id: remittanceFormData.account_id,
        date: remittanceFormData.date,
        amount: amount,
        transfer_fee: transferFee,
        sales_transaction_id: salesTransactionData[0]?.id || null,
        expense_transaction_id: expenseTransactionData ? (expenseTransactionData[0]?.id || null) : null,
      })
      
      // Update reseller balance (subtract remittance amount)
      const reseller = resellers.find(r => r.id === remittanceFormData.reseller_id)
      if (reseller) {
        await updateReseller(reseller.id, {
          current_balance: parseFloat(reseller.current_balance) - amount
        })
      }
      
      setIsRemittanceModalOpen(false)
      setRemittanceFormData({
        reseller_id: '',
        date: getCurrentDate(),
        amount: '',
        transfer_fee: '',
        account_id: '',
      })
    } catch (error) {
      alert('Error adding remittance: ' + error.message)
    }
  }

  const handleDeleteReseller = async (reseller) => {
    if (confirm('Are you sure you want to delete this reseller? This will also delete all associated shipments and remittances.')) {
      try {
        await removeReseller(reseller.id)
      } catch (error) {
        alert('Error deleting reseller: ' + error.message)
      }
    }
  }

  const handleDeleteRemittance = async (remittance) => {
    if (confirm('Delete this remittance? This will also remove the associated sales and expense transactions.')) {
      try {
        // Delete associated sales transaction
        if (remittance.sales_transaction_id) {
          await removeTransaction(remittance.sales_transaction_id)
        }
        
        // Delete associated expense transaction if exists
        if (remittance.expense_transaction_id) {
          await removeTransaction(remittance.expense_transaction_id)
        }
        
        // Restore reseller balance
        const reseller = resellers.find(r => r.id === remittance.reseller_id)
        if (reseller) {
          await updateReseller(reseller.id, {
            current_balance: parseFloat(reseller.current_balance) + parseFloat(remittance.amount)
          })
        }
        
        // Delete remittance
        await removeRemittance(remittance.id)
      } catch (error) {
        alert('Error deleting remittance: ' + error.message)
      }
    }
  }

  const resellerColumns = [
    { label: 'Name', key: 'name' },
    { label: 'Initial Balance', key: 'initial_balance', render: (val) => formatCurrency(val) },
    { label: 'Current Balance', key: 'current_balance', render: (val) => (
      <span className={parseFloat(val) < 0 ? 'text-danger-600 font-semibold' : 'text-success-600 font-semibold'}>
        {formatCurrency(val)}
      </span>
    )},
  ]

  const shipmentColumns = [
    { label: 'Date', key: 'date', render: (val) => formatDate(val) },
    { label: 'Reseller', key: 'reseller_id', render: (val) => {
      const reseller = resellers.find(r => r.id === val)
      return reseller?.name || 'Unknown'
    }},
    { label: 'Items', key: 'items_description' },
    { label: 'Amount', key: 'amount', render: (val) => formatCurrency(val) },
  ]

  const remittanceColumns = [
    { label: 'Date', key: 'date', render: (val) => formatDate(val) },
    { label: 'Reseller', key: 'reseller_id', render: (val) => {
      const reseller = resellers.find(r => r.id === val)
      return reseller?.name || 'Unknown'
    }},
    { label: 'Amount', key: 'amount', render: (val) => formatCurrency(val) },
    { label: 'Transfer Fee', key: 'transfer_fee', render: (val) => formatCurrency(val || 0) },
    { label: 'Net Sales', key: 'amount', render: (val, row) => formatCurrency(parseFloat(val) - parseFloat(row.transfer_fee || 0)) },
    { label: 'Account', key: 'account_id', render: (val) => {
      const account = accounts.find(a => a.id === val)
      return account?.name || 'Unknown'
    }},
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-display font-bold text-slate-900">Resellers</h1>
        <div className="flex gap-3">
          <button
            onClick={() => setIsResellerModalOpen(true)}
            className="btn btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Reseller
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="stat-card from-purple-500 to-purple-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Total Resellers</p>
              <h3 className="text-3xl font-display font-bold mt-1">{resellers.length}</h3>
            </div>
            <Users className="w-12 h-12 text-purple-100" />
          </div>
        </div>

        <div className="stat-card from-blue-500 to-blue-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Shipments</p>
              <h3 className="text-3xl font-display font-bold mt-1">{shipments.length}</h3>
            </div>
            <TruckIcon className="w-12 h-12 text-blue-100" />
          </div>
        </div>

        <div className="stat-card from-teal-500 to-teal-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-teal-100 text-sm font-medium">Total Remittances</p>
              <h3 className="text-3xl font-display font-bold mt-1">{remittances.length}</h3>
            </div>
            <Wallet className="w-12 h-12 text-teal-100" />
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-display font-semibold text-slate-900 mb-4">Reseller List</h2>
        <Table
          columns={resellerColumns}
          data={resellers}
          onDelete={handleDeleteReseller}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-display font-semibold text-slate-900">Shipments</h2>
            <button
              onClick={() => setIsShipmentModalOpen(true)}
              className="btn btn-primary btn-sm flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Shipment
            </button>
          </div>
          <Table
            columns={shipmentColumns}
            data={shipments}
            onDelete={(s) => {
              if (confirm('Delete this shipment?')) removeShipment(s.id)
            }}
          />
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-display font-semibold text-slate-900">Remittances</h2>
            <button
              onClick={() => setIsRemittanceModalOpen(true)}
              className="btn btn-primary btn-sm flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Remittance
            </button>
          </div>
          <Table
            columns={remittanceColumns}
            data={remittances}
            onDelete={handleDeleteRemittance}
          />
        </div>
      </div>

      {/* Reseller Modal */}
      <Modal isOpen={isResellerModalOpen} onClose={() => setIsResellerModalOpen(false)} title="Add Reseller">
        <form onSubmit={handleResellerSubmit} className="space-y-4">
          <Input
            label="Reseller Name"
            value={resellerFormData.name}
            onChange={(e) => setResellerFormData({ ...resellerFormData, name: e.target.value })}
            placeholder="Enter reseller name"
            required
          />
          <Input
            label="Initial Balance"
            type="number"
            step="0.01"
            value={resellerFormData.initial_balance}
            onChange={(e) => setResellerFormData({ ...resellerFormData, initial_balance: e.target.value })}
            placeholder="0.00"
            required
          />
          <div className="flex gap-3 pt-4">
            <button type="submit" className="btn btn-primary flex-1">Add Reseller</button>
            <button type="button" onClick={() => setIsResellerModalOpen(false)} className="btn btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </Modal>

      {/* Shipment Modal */}
      <Modal isOpen={isShipmentModalOpen} onClose={() => setIsShipmentModalOpen(false)} title="Add Shipment">
        <form onSubmit={handleShipmentSubmit} className="space-y-4">
          <Select
            label="Reseller"
            value={shipmentFormData.reseller_id}
            onChange={(e) => setShipmentFormData({ ...shipmentFormData, reseller_id: e.target.value })}
            options={resellers.map(r => ({ value: r.id, label: r.name }))}
            required
          />
          <Input
            label="Date"
            type="date"
            value={shipmentFormData.date}
            onChange={(e) => setShipmentFormData({ ...shipmentFormData, date: e.target.value })}
            required
          />
          <Input
            label="Items Description"
            value={shipmentFormData.items_description}
            onChange={(e) => setShipmentFormData({ ...shipmentFormData, items_description: e.target.value })}
            suggestions={itemSuggestions}
            placeholder="What items are being shipped?"
            required
          />
          <Input
            label="Amount"
            type="number"
            step="0.01"
            value={shipmentFormData.amount}
            onChange={(e) => setShipmentFormData({ ...shipmentFormData, amount: e.target.value })}
            placeholder="0.00"
            required
          />
          <div className="flex gap-3 pt-4">
            <button type="submit" className="btn btn-primary flex-1">Add Shipment</button>
            <button type="button" onClick={() => setIsShipmentModalOpen(false)} className="btn btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </Modal>

      {/* Remittance Modal */}
      <Modal isOpen={isRemittanceModalOpen} onClose={() => setIsRemittanceModalOpen(false)} title="Add Remittance">
        <form onSubmit={handleRemittanceSubmit} className="space-y-4">
          <Select
            label="Reseller"
            value={remittanceFormData.reseller_id}
            onChange={(e) => setRemittanceFormData({ ...remittanceFormData, reseller_id: e.target.value })}
            options={resellers.map(r => ({ value: r.id, label: r.name }))}
            required
          />
          <Input
            label="Date"
            type="date"
            value={remittanceFormData.date}
            onChange={(e) => setRemittanceFormData({ ...remittanceFormData, date: e.target.value })}
            required
          />
          <Input
            label="Amount"
            type="number"
            step="0.01"
            value={remittanceFormData.amount}
            onChange={(e) => setRemittanceFormData({ ...remittanceFormData, amount: e.target.value })}
            placeholder="0.00"
            required
          />
          <Input
            label="Transfer Fee (Optional)"
            type="number"
            step="0.01"
            value={remittanceFormData.transfer_fee}
            onChange={(e) => setRemittanceFormData({ ...remittanceFormData, transfer_fee: e.target.value })}
            placeholder="0.00"
          />
          <Select
            label="Payment Account"
            value={remittanceFormData.account_id}
            onChange={(e) => setRemittanceFormData({ ...remittanceFormData, account_id: e.target.value })}
            options={accounts.map(a => ({ value: a.id, label: a.name }))}
            required
          />
          <div className="flex gap-3 pt-4">
            <button type="submit" className="btn btn-primary flex-1">Add Remittance</button>
            <button type="button" onClick={() => setIsRemittanceModalOpen(false)} className="btn btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}