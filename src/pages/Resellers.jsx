import React, { useState } from 'react'
import { Plus, Users, TruckIcon, Wallet, X, ChevronRight, Trash2, AlertTriangle } from 'lucide-react'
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
  const { data: damages, insert: insertDamage, remove: removeDamage } = useData('damages')
  const { data: accounts } = useData('accounts')
  const { insert: insertTransaction, remove: removeTransaction } = useData('transactions')

  const itemSuggestions = useSuggestions('shipments', 'items_description')
  const [selectedReseller, setSelectedReseller] = useState(null)
  const [isResellerModalOpen, setIsResellerModalOpen] = useState(false)
  const [resellerFormData, setResellerFormData] = useState({ name: '', initial_balance: '' })
  const [shipmentFormData, setShipmentFormData] = useState({ reseller_id: '', date: getCurrentDate(), items_description: '', amount: '' })
  const [remittanceFormData, setRemittanceFormData] = useState({ reseller_id: '', date: getCurrentDate(), amount: '', transfer_fee: '', account_id: '' })
  const [damageFormData, setDamageFormData] = useState({ reseller_id: '', date: getCurrentDate(), amount: '', description: '' })

  const handleResellerSubmit = async (e) => {
    e.preventDefault()
    try {
      await insertReseller({ name: resellerFormData.name, initial_balance: parseFloat(resellerFormData.initial_balance), current_balance: parseFloat(resellerFormData.initial_balance) })
      setIsResellerModalOpen(false)
      setResellerFormData({ name: '', initial_balance: '' })
    } catch (error) { alert('Error adding reseller: ' + error.message) }
  }

  const handleShipmentSubmit = async (e) => {
    e.preventDefault()
    try {
      const amount = parseFloat(shipmentFormData.amount)
      await insertShipment({ ...shipmentFormData, amount })
      const reseller = resellers.find(r => r.id === shipmentFormData.reseller_id)
      if (reseller) {
        const newBalance = parseFloat(reseller.current_balance) + amount
        await updateReseller(reseller.id, { current_balance: newBalance })
        if (selectedReseller?.id === reseller.id) setSelectedReseller({ ...reseller, current_balance: newBalance })
      }
      setShipmentFormData({ reseller_id: '', date: getCurrentDate(), items_description: '', amount: '' })
      alert('Shipment added successfully!')
    } catch (error) { alert('Error adding shipment: ' + error.message) }
  }

  const handleRemittanceSubmit = async (e) => {
    e.preventDefault()
    try {
      const amount = parseFloat(remittanceFormData.amount)
      const transferFee = parseFloat(remittanceFormData.transfer_fee || 0)
      const netSales = amount - transferFee
      const resellerName = resellers.find(r => r.id === remittanceFormData.reseller_id)?.name || 'Reseller'
      const salesTransactionData = await insertTransaction({ account_id: remittanceFormData.account_id, date: remittanceFormData.date, type: 'sale', amount: netSales, description: `Remittance from ${resellerName}`, customer_name: resellerName, is_transfer_fee: false })
      let expenseTransactionData = null
      if (transferFee > 0) {
        expenseTransactionData = await insertTransaction({ account_id: remittanceFormData.account_id, date: remittanceFormData.date, type: 'expense', amount: transferFee, description: `Transfer fee for remittance from ${resellerName}`, customer_name: '', is_transfer_fee: true })
      }
      await insertRemittance({ reseller_id: remittanceFormData.reseller_id, account_id: remittanceFormData.account_id, date: remittanceFormData.date, amount, transfer_fee: transferFee, sales_transaction_id: salesTransactionData[0]?.id || null, expense_transaction_id: expenseTransactionData ? (expenseTransactionData[0]?.id || null) : null })
      const reseller = resellers.find(r => r.id === remittanceFormData.reseller_id)
      if (reseller) {
        const newBalance = parseFloat(reseller.current_balance) - amount
        await updateReseller(reseller.id, { current_balance: newBalance })
        if (selectedReseller?.id === reseller.id) setSelectedReseller({ ...reseller, current_balance: newBalance })
      }
      setRemittanceFormData({ reseller_id: '', date: getCurrentDate(), amount: '', transfer_fee: '', account_id: '' })
      alert('Remittance added successfully!')
    } catch (error) { alert('Error adding remittance: ' + error.message) }
  }

  const handleDamageSubmit = async (e) => {
    e.preventDefault()
    try {
      const amount = parseFloat(damageFormData.amount)
      await insertDamage({ reseller_id: damageFormData.reseller_id, date: damageFormData.date, amount, description: damageFormData.description })
      const reseller = resellers.find(r => r.id === damageFormData.reseller_id)
      if (reseller) {
        const newBalance = parseFloat(reseller.current_balance) - amount
        await updateReseller(reseller.id, { current_balance: newBalance })
        if (selectedReseller?.id === reseller.id) setSelectedReseller({ ...reseller, current_balance: newBalance })
      }
      setDamageFormData({ reseller_id: '', date: getCurrentDate(), amount: '', description: '' })
      alert('Damage recorded successfully!')
    } catch (error) { alert('Error recording damage: ' + error.message) }
  }

  const handleDeleteReseller = async (reseller) => {
    if (confirm('Are you sure you want to delete this reseller? This will also delete all associated records.')) {
      try {
        await removeReseller(reseller.id)
        if (selectedReseller?.id === reseller.id) setSelectedReseller(null)
      } catch (error) { alert('Error deleting reseller: ' + error.message) }
    }
  }

  const handleDeleteRemittance = async (remittance) => {
    if (confirm('Delete this remittance? This will also remove the associated transactions.')) {
      try {
        if (remittance.sales_transaction_id) await removeTransaction(remittance.sales_transaction_id)
        if (remittance.expense_transaction_id) await removeTransaction(remittance.expense_transaction_id)
        const reseller = resellers.find(r => r.id === remittance.reseller_id)
        if (reseller) await updateReseller(reseller.id, { current_balance: parseFloat(reseller.current_balance) + parseFloat(remittance.amount) })
        await removeRemittance(remittance.id)
      } catch (error) { alert('Error deleting remittance: ' + error.message) }
    }
  }

  const handleDeleteDamage = async (damage) => {
    if (confirm('Delete this damage record? This will restore the amount to the reseller balance.')) {
      try {
        const reseller = resellers.find(r => r.id === damage.reseller_id)
        if (reseller) {
          const newBalance = parseFloat(reseller.current_balance) + parseFloat(damage.amount)
          await updateReseller(reseller.id, { current_balance: newBalance })
          if (selectedReseller?.id === reseller.id) setSelectedReseller({ ...reseller, current_balance: newBalance })
        }
        await removeDamage(damage.id)
      } catch (error) { alert('Error deleting damage: ' + error.message) }
    }
  }

  const getAllShipments = (resellerId) => shipments.filter(s => s.reseller_id === resellerId).sort((a, b) => new Date(b.date) - new Date(a.date))
  const getAllRemittances = (resellerId) => remittances.filter(r => r.reseller_id === resellerId).sort((a, b) => new Date(b.date) - new Date(a.date))
  const getAllDamages = (resellerId) => damages.filter(d => d.reseller_id === resellerId).sort((a, b) => new Date(b.date) - new Date(a.date))

  const totalDamageAmount = damages.reduce((sum, d) => sum + parseFloat(d.amount || 0), 0)

  const shipmentColumns = [
    { label: 'Date', key: 'date', render: (val) => formatDate(val) },
    { label: 'Items', key: 'items_description' },
    { label: 'Amount', key: 'amount', render: (val) => formatCurrency(val) },
  ]
  const remittanceColumns = [
    { label: 'Date', key: 'date', render: (val) => formatDate(val) },
    { label: 'Amount', key: 'amount', render: (val) => formatCurrency(val) },
    { label: 'Transfer Fee', key: 'transfer_fee', render: (val) => formatCurrency(val || 0) },
    { label: 'Net Sales', key: 'amount', render: (val, row) => formatCurrency(parseFloat(val) - parseFloat(row.transfer_fee || 0)) },
    { label: 'Account', key: 'account_id', render: (val) => accounts.find(a => a.id === val)?.name || 'Unknown' },
  ]
  const damageColumns = [
    { label: 'Date', key: 'date', render: (val) => formatDate(val) },
    { label: 'Description', key: 'description' },
    { label: 'Amount', key: 'amount', render: (val) => <span className="text-red-600 font-semibold">- {formatCurrency(val)}</span> },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-display font-bold text-slate-900">Resellers</h1>
        <button onClick={() => setIsResellerModalOpen(true)} className="btn btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" /> Add Reseller
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="stat-card from-purple-500 to-purple-600">
          <div className="flex items-center justify-between">
            <div><p className="text-purple-100 text-sm font-medium">Total Resellers</p><h3 className="text-3xl font-display font-bold mt-1">{resellers.length}</h3></div>
            <Users className="w-12 h-12 text-purple-100" />
          </div>
        </div>
        <div className="stat-card from-blue-500 to-blue-600">
          <div className="flex items-center justify-between">
            <div><p className="text-blue-100 text-sm font-medium">Total Shipments</p><h3 className="text-3xl font-display font-bold mt-1">{shipments.length}</h3></div>
            <TruckIcon className="w-12 h-12 text-blue-100" />
          </div>
        </div>
        <div className="stat-card from-teal-500 to-teal-600">
          <div className="flex items-center justify-between">
            <div><p className="text-teal-100 text-sm font-medium">Total Remittances</p><h3 className="text-3xl font-display font-bold mt-1">{remittances.length}</h3></div>
            <Wallet className="w-12 h-12 text-teal-100" />
          </div>
        </div>
        <div className="stat-card from-red-500 to-red-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm font-medium">Total Damages</p>
              <div className="flex items-baseline gap-2 mt-1">
                <h3 className="text-3xl font-display font-bold">{damages.length}</h3>
                <span className="text-red-200 text-sm font-medium">records</span>
              </div>
              <p className="text-red-200 text-sm font-semibold mt-1">{formatCurrency(totalDamageAmount)}</p>
            </div>
            <AlertTriangle className="w-12 h-12 text-red-100" />
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-display font-semibold text-slate-900 mb-4">Reseller List</h2>
        {resellers.length === 0 ? (
          <p className="text-center text-slate-500 py-8">No resellers yet. Click "Add Reseller" to get started.</p>
        ) : (
          <div className="overflow-x-auto">
            <div className="grid grid-cols-12 px-4 py-2 border-b border-slate-200 bg-slate-50 rounded-t-lg">
              <div className="col-span-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Name</div>
              <div className="col-span-3 text-xs font-semibold text-slate-500 uppercase tracking-wide text-right">Initial Amount</div>
              <div className="col-span-3 text-xs font-semibold text-slate-500 uppercase tracking-wide text-right">Current Balance</div>
              <div className="col-span-3 text-xs font-semibold text-slate-500 uppercase tracking-wide text-right">Actions</div>
            </div>
            <div className="divide-y divide-slate-100">
              {resellers.map((reseller) => (
                <div key={reseller.id} onClick={() => setSelectedReseller(reseller)}
                  className={`grid grid-cols-12 items-center px-4 py-3 cursor-pointer transition-all ${selectedReseller?.id === reseller.id ? 'bg-primary-50' : 'hover:bg-slate-50'}`}>
                  <div className="col-span-2 flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${selectedReseller?.id === reseller.id ? 'bg-primary-500' : 'bg-slate-300'}`} />
                    <div>
                      <span className="font-semibold text-slate-800">{reseller.name}</span>
                      
                    </div>
                  </div>
                  <div className="col-span-3 text-right">
                    <span className="text-sm font-medium text-slate-700">{formatCurrency(reseller.initial_balance)}</span>
                  </div>
                  <div className="col-span-3 text-right">
                    <span className={`text-sm font-bold ${parseFloat(reseller.current_balance) < 0 ? 'text-red-600' : 'text-green-600'}`}>{formatCurrency(reseller.current_balance)}</span>
                  </div>
                  <div className="col-span-3 flex items-center justify-end">
                    <button onClick={(e) => { e.stopPropagation(); handleDeleteReseller(reseller) }} className="p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card">
          <h2 className="text-xl font-display font-semibold text-slate-900 mb-4 flex items-center gap-2"><TruckIcon className="w-5 h-5 text-blue-500" />Add Shipment</h2>
          <form onSubmit={handleShipmentSubmit} className="space-y-4">
            <Select label="Reseller" value={shipmentFormData.reseller_id} onChange={(e) => setShipmentFormData({ ...shipmentFormData, reseller_id: e.target.value })} options={resellers.map(r => ({ value: r.id, label: r.name }))} required />
            <Input label="Date" type="date" value={shipmentFormData.date} onChange={(e) => setShipmentFormData({ ...shipmentFormData, date: e.target.value })} required />
            <Input label="Items Description" value={shipmentFormData.items_description} onChange={(e) => setShipmentFormData({ ...shipmentFormData, items_description: e.target.value })} suggestions={itemSuggestions} placeholder="What items are being shipped?" required />
            <Input label="Amount" type="number" step="0.01" value={shipmentFormData.amount} onChange={(e) => setShipmentFormData({ ...shipmentFormData, amount: e.target.value })} placeholder="0.00" required />
            <button type="submit" className="btn btn-primary w-full flex items-center justify-center gap-2"><Plus className="w-4 h-4" /> Add Shipment</button>
          </form>
        </div>
        <div className="card">
          <h2 className="text-xl font-display font-semibold text-slate-900 mb-4 flex items-center gap-2"><Wallet className="w-5 h-5 text-teal-500" />Add Remittance</h2>
          <form onSubmit={handleRemittanceSubmit} className="space-y-4">
            <Select label="Reseller" value={remittanceFormData.reseller_id} onChange={(e) => setRemittanceFormData({ ...remittanceFormData, reseller_id: e.target.value })} options={resellers.map(r => ({ value: r.id, label: r.name }))} required />
            <Input label="Date" type="date" value={remittanceFormData.date} onChange={(e) => setRemittanceFormData({ ...remittanceFormData, date: e.target.value })} required />
            <Input label="Amount" type="number" step="0.01" value={remittanceFormData.amount} onChange={(e) => setRemittanceFormData({ ...remittanceFormData, amount: e.target.value })} placeholder="0.00" required />
            <Input label="Transfer Fee (Optional)" type="number" step="0.01" value={remittanceFormData.transfer_fee} onChange={(e) => setRemittanceFormData({ ...remittanceFormData, transfer_fee: e.target.value })} placeholder="0.00" />
            <Select label="Payment Account" value={remittanceFormData.account_id} onChange={(e) => setRemittanceFormData({ ...remittanceFormData, account_id: e.target.value })} options={accounts.map(a => ({ value: a.id, label: a.name }))} required />
            <button type="submit" className="btn btn-primary w-full flex items-center justify-center gap-2"><Plus className="w-4 h-4" /> Add Remittance</button>
          </form>
        </div>
        <div className="card border-red-100">
          <h2 className="text-xl font-display font-semibold text-slate-900 mb-4 flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-red-500" />Record Damage</h2>
          <form onSubmit={handleDamageSubmit} className="space-y-4">
            <Select label="Reseller" value={damageFormData.reseller_id} onChange={(e) => setDamageFormData({ ...damageFormData, reseller_id: e.target.value })} options={resellers.map(r => ({ value: r.id, label: r.name }))} required />
            <Input label="Date" type="date" value={damageFormData.date} onChange={(e) => setDamageFormData({ ...damageFormData, date: e.target.value })} required />
            <Input label="Amount" type="number" step="0.01" value={damageFormData.amount} onChange={(e) => setDamageFormData({ ...damageFormData, amount: e.target.value })} placeholder="0.00" required />
            <Input label="Description" value={damageFormData.description} onChange={(e) => setDamageFormData({ ...damageFormData, description: e.target.value })} placeholder="Describe the damage..." required />
            <button type="submit" className="w-full py-2 px-4 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"><Plus className="w-4 h-4" /> Record Damage</button>
          </form>
        </div>
      </div>

      {selectedReseller && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={() => setSelectedReseller(null)} />
          <div className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl max-h-[85vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white flex-shrink-0">
              <div><h2 className="text-xl font-display font-bold">{selectedReseller.name}</h2><p className="text-primary-200 text-sm mt-0.5">Reseller History</p></div>
              <button onClick={() => setSelectedReseller(null)} className="p-2 hover:bg-white/20 rounded-lg transition-colors"><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-4 px-6 py-4 bg-slate-50 border-b border-slate-200 flex-shrink-0">
              <div className="text-center">
                <p className="text-xs text-slate-500 uppercase tracking-wide">Initial Balance</p>
                <p className="text-lg font-bold text-slate-700 mt-1">{formatCurrency(selectedReseller.initial_balance)}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-slate-500 uppercase tracking-wide">Current Balance</p>
                <p className={`text-lg font-bold mt-1 ${parseFloat(selectedReseller.current_balance) < 0 ? 'text-red-600' : 'text-green-600'}`}>{formatCurrency(selectedReseller.current_balance)}</p>
              </div>
            </div>
            <div className="overflow-y-auto flex-1 p-6 space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-3"><TruckIcon className="w-4 h-4 text-blue-500" /><h3 className="font-semibold text-slate-700">Shipments <span className="text-xs font-normal text-slate-400">({getAllShipments(selectedReseller.id).length} records)</span></h3></div>
                <Table columns={shipmentColumns} data={getAllShipments(selectedReseller.id)} onDelete={(s) => { if (confirm('Delete this shipment?')) removeShipment(s.id) }} />
              </div>
              <div className="border-t border-slate-100" />
              <div>
                <div className="flex items-center gap-2 mb-3"><Wallet className="w-4 h-4 text-teal-500" /><h3 className="font-semibold text-slate-700">Remittances <span className="text-xs font-normal text-slate-400">({getAllRemittances(selectedReseller.id).length} records)</span></h3></div>
                <Table columns={remittanceColumns} data={getAllRemittances(selectedReseller.id)} onDelete={handleDeleteRemittance} />
              </div>
              <div className="border-t border-slate-100" />
              <div>
                <div className="flex items-center gap-2 mb-3"><AlertTriangle className="w-4 h-4 text-red-500" /><h3 className="font-semibold text-slate-700">Damages <span className="text-xs font-normal text-slate-400">({getAllDamages(selectedReseller.id).length} records)</span></h3></div>
                <Table columns={damageColumns} data={getAllDamages(selectedReseller.id)} onDelete={handleDeleteDamage} />
              </div>
            </div>
          </div>
        </>
      )}

      <Modal isOpen={isResellerModalOpen} onClose={() => setIsResellerModalOpen(false)} title="Add Reseller">
        <form onSubmit={handleResellerSubmit} className="space-y-4">
          <Input label="Reseller Name" value={resellerFormData.name} onChange={(e) => setResellerFormData({ ...resellerFormData, name: e.target.value })} placeholder="Enter reseller name" required />
          <Input label="Initial Balance" type="number" step="0.01" value={resellerFormData.initial_balance} onChange={(e) => setResellerFormData({ ...resellerFormData, initial_balance: e.target.value })} placeholder="0.00" required />
          <div className="flex gap-3 pt-4">
            <button type="submit" className="btn btn-primary flex-1">Add Reseller</button>
            <button type="button" onClick={() => setIsResellerModalOpen(false)} className="btn btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}