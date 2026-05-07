import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaTruck, FaPlus, FaFilter } from 'react-icons/fa'
import { useVehicleOwners, VEHICLE_OWNER_STATUS } from '../../context/VehicleOwnersContext'

function StatCard({ title, value, subtitle, color }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">{title}</p>
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
          <FaTruck className="text-white" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold text-gray-900">{value}</p>
      {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
    </div>
  )
}

function getStatusBadgeClass(status) {
  const map = {
    [VEHICLE_OWNER_STATUS.PENDING]: 'bg-gray-100 text-gray-700 border-gray-200',
    [VEHICLE_OWNER_STATUS.PENDING_VERIFICATION]: 'bg-amber-50 text-amber-700 border-amber-200',
    [VEHICLE_OWNER_STATUS.VERIFIED]: 'bg-blue-50 text-blue-700 border-blue-200',
    [VEHICLE_OWNER_STATUS.ACTIVE]: 'bg-green-50 text-green-700 border-green-200',
    [VEHICLE_OWNER_STATUS.SUSPENDED]: 'bg-amber-50 text-amber-700 border-amber-200',
    [VEHICLE_OWNER_STATUS.REJECTED]: 'bg-red-50 text-red-700 border-red-200',
    [VEHICLE_OWNER_STATUS.EXPIRED]: 'bg-orange-50 text-orange-700 border-orange-200',
    [VEHICLE_OWNER_STATUS.INACTIVE]: 'bg-gray-100 text-gray-600 border-gray-200',
  }
  return map[status] || 'bg-gray-100 text-gray-700 border-gray-200'
}

function formatStatusLabel(status) {
  if (!status) return 'Unknown'
  return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

function VehicleOwnerRow({ owner, onViewClick }) {
  const name = owner.legalName || owner.contactPerson
  const vehicleCount = owner.vehicles?.length ?? 0
  return (
    <div className="bg-white border-b border-gray-100 p-3 hover:bg-gray-50">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
            <FaTruck className="text-green-600" />
          </div>
          <div className="flex-1 grid grid-cols-1 gap-3 min-w-0 md:grid-cols-4">
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{name}</p>
              <p className="text-xs text-gray-500 truncate">{owner.id} · {vehicleCount} vehicle{vehicleCount !== 1 ? 's' : ''}</p>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-800 truncate">{owner.email}</p>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-800 truncate">{owner.phone}</p>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-800 truncate">{owner.address}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={`text-xs px-1.5 py-0.5 rounded-full border ${getStatusBadgeClass(owner.status)}`}>
            {formatStatusLabel(owner.status)}
          </span>
          <button onClick={() => onViewClick && onViewClick(owner)} className="px-2 py-1 text-xs rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800">
            View
          </button>
        </div>
      </div>
    </div>
  )
}

export default function VehicleOwnerManagement() {
  const navigate = useNavigate()
  const { vehicleOwners } = useVehicleOwners()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const filtered = useMemo(() => {
    let list = vehicleOwners
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (o) =>
          (o.legalName || '').toLowerCase().includes(q) ||
          (o.contactPerson || '').toLowerCase().includes(q) ||
          (o.email || '').toLowerCase().includes(q) ||
          (o.id || '').toLowerCase().includes(q) ||
          (o.vehicles?.some((v) => (v.plate || '').toLowerCase().includes(q)))
      )
    }
    if (statusFilter) list = list.filter((o) => o.status === statusFilter)
    return list
  }, [vehicleOwners, search, statusFilter])

  const handleView = (owner) => {
    navigate(`/vehicle-owners/${owner.id}`, { state: { owner } })
  }

  const activeCount = vehicleOwners.filter((o) => o.status === VEHICLE_OWNER_STATUS.ACTIVE).length

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vehicle Owners Management</h1>
          <p className="text-sm text-gray-500">Onboarding, fleet registration, and lifecycle management</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/vehicle-owners/register')}
            className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 shadow-lg shadow-green-500/30 transition-all transform hover:-translate-y-0.5"
          >
            <FaPlus size={14} />
            Register Vehicle Owner
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Vehicle Owners" value={vehicleOwners.length} subtitle="All registered" color="bg-orange-500" />
        <StatCard title="Active" value={activeCount} subtitle="Fully operational" color="bg-green-500" />
        <StatCard title="Total Vehicles" value={vehicleOwners.reduce((s, o) => s + (o.vehicles?.length ?? 0), 0)} subtitle="Across fleets" color="bg-blue-500" />
        <StatCard title="Suspended / Inactive" value={vehicleOwners.filter((o) => o.status === VEHICLE_OWNER_STATUS.SUSPENDED || o.status === VEHICLE_OWNER_STATUS.INACTIVE).length} subtitle="Lifecycle status" color="bg-red-500" />
      </div>

      <div className="bg-white border border-gray-100 rounded-xl p-4 mb-6">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex-1 min-w-[200px]">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, ID, plate..."
              className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <FaFilter className="text-gray-500" />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-green-500 text-sm">
              <option value="">All statuses</option>
              {Object.values(VEHICLE_OWNER_STATUS).map((s) => (
                <option key={s} value={s}>{formatStatusLabel(s)}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gray-50 border-b border-gray-100 p-3">
          <div className="flex items-center gap-3">
            <div className="w-6"></div>
            <div className="flex-1 grid grid-cols-1 gap-3 md:grid-cols-4">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">Name / ID</div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">Email</div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">Phone</div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">Address</div>
            </div>
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">Status / Actions</div>
          </div>
        </div>
        {filtered.length === 0 ? (
          <div className="text-center text-gray-600 text-sm py-8">No vehicle owners found</div>
        ) : (
          filtered.map((owner) => <VehicleOwnerRow key={owner.id} owner={owner} onViewClick={handleView} />)
        )}
      </div>
    </div>
  )
}
