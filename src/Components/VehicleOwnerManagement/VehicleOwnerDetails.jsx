import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FaTruck, FaPhone, FaEnvelope, FaMapMarkerAlt, FaArrowLeft, FaFileAlt, FaShieldAlt, FaCalendar } from 'react-icons/fa'
import { useVehicleOwners, VEHICLE_OWNER_STATUS } from '../../context/VehicleOwnersContext'
import { formatDate } from '../../utils/formatDate'

function formatStatusLabel(status) {
  if (!status) return 'Unknown'
  return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

function getStatusBadgeClass(status) {
  const map = {
    [VEHICLE_OWNER_STATUS.PENDING]: 'bg-gray-100 text-gray-700',
    [VEHICLE_OWNER_STATUS.PENDING_VERIFICATION]: 'bg-amber-50 text-amber-700',
    [VEHICLE_OWNER_STATUS.VERIFIED]: 'bg-blue-50 text-blue-700',
    [VEHICLE_OWNER_STATUS.ACTIVE]: 'bg-green-50 text-green-700',
    [VEHICLE_OWNER_STATUS.SUSPENDED]: 'bg-amber-50 text-amber-700',
    [VEHICLE_OWNER_STATUS.REJECTED]: 'bg-red-50 text-red-700',
    [VEHICLE_OWNER_STATUS.EXPIRED]: 'bg-orange-50 text-orange-700',
    [VEHICLE_OWNER_STATUS.INACTIVE]: 'bg-gray-100 text-gray-600',
  }
  return map[status] || 'bg-gray-100 text-gray-700'
}

export default function VehicleOwnerDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getVehicleOwnerById } = useVehicleOwners()
  const owner = getVehicleOwnerById(id)

  if (!owner) {
    return (
      <div className="p-6">
        <button onClick={() => navigate('/vehicle-owners')} className="text-sm text-green-600 hover:text-green-700 flex items-center gap-2 mb-4">
          <FaArrowLeft /> Back to Vehicle Owners
        </button>
        <p className="text-gray-600">Vehicle owner not found.</p>
      </div>
    )
  }

  const name = owner.legalName || owner.contactPerson

  return (
    <div className="p-6 lg:p-8">
      <button
        onClick={() => navigate('/vehicle-owners')}
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 mb-6 transition-colors"
      >
        <FaArrowLeft className="text-xs" />
        Back to Vehicle Owners
      </button>

      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-3 mb-2">
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{name}</h1>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeClass(owner.status)}`}>
            {formatStatusLabel(owner.status)}
          </span>
        </div>
        <p className="text-gray-500">{owner.id} · {owner.type === 'organization' ? 'Organization' : 'Individual'}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/80">
              <h2 className="text-base font-semibold text-gray-900">Contact & address</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <FaEnvelope className="text-gray-400" />
                <span className="text-gray-900">{owner.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <FaPhone className="text-gray-400" />
                <span className="text-gray-900">{owner.phone}</span>
              </div>
              <div className="flex items-start gap-3">
                <FaMapMarkerAlt className="text-gray-400 mt-0.5" />
                <span className="text-gray-900">{owner.address}</span>
              </div>
              {owner.contactPerson && owner.type === 'organization' && (
                <p className="text-sm text-gray-500">Contact person: {owner.contactPerson}</p>
              )}
              {owner.registrationNumber && (
                <p className="text-sm text-gray-500">Registration: {owner.registrationNumber}</p>
              )}
              {owner.fleetName && (
                <p className="text-sm text-gray-500">Fleet name: {owner.fleetName}</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/80 flex items-center gap-2">
              <FaTruck className="text-green-600" />
              <h2 className="text-base font-semibold text-gray-900">Vehicles ({owner.vehicles?.length ?? 0})</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {(!owner.vehicles || owner.vehicles.length === 0) ? (
                <div className="p-6 text-center text-gray-500 text-sm">No vehicles registered</div>
              ) : (
                owner.vehicles.map((v) => (
                  <div key={v.id} className="p-6 hover:bg-gray-50/50">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-medium text-gray-900">{v.plate}</p>
                        <p className="text-sm text-gray-500">{v.type} · {v.capacity}</p>
                        {v.tankerDetails && <p className="text-xs text-gray-400 mt-0.5">{v.tankerDetails}</p>}
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${v.status === 'active' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {v.status === 'active' ? 'Active' : 'Pending'}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-1.5">
                        <FaShieldAlt className="text-gray-400" />
                        <span>Insurance: {formatDate(v.insuranceExpiry)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <FaCalendar className="text-gray-400" />
                        <span>Fitness: {formatDate(v.fitnessExpiry)}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/80 flex items-center gap-2">
              <FaFileAlt className="text-gray-500" />
              <h2 className="text-base font-semibold text-gray-900">Documents</h2>
            </div>
            <ul className="divide-y divide-gray-100">
              {(!owner.documents || owner.documents.length === 0) ? (
                <li className="p-6 text-center text-gray-500 text-sm">No documents</li>
              ) : (
                owner.documents.map((d, i) => (
                  <li key={i} className="px-6 py-3 flex items-center justify-between">
                    <span className="text-sm text-gray-900">{d.label}</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${d.verified ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                      {d.verified ? 'Verified' : 'Pending'}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>

          <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-600">
            <p><strong>Created:</strong> {formatDate(owner.createdAt)}</p>
            <p className="mt-1"><strong>Updated:</strong> {formatDate(owner.updatedAt)}</p>
            {owner.verificationNotes && (
              <p className="mt-2 text-amber-700">{owner.verificationNotes}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
