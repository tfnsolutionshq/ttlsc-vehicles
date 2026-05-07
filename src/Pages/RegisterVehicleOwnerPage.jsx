import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaArrowLeft,
  FaCheck,
  FaUpload,
  FaTruck,
  FaFileAlt,
  FaBuilding,
} from 'react-icons/fa'
import DashboardLayout from '../Components/DashboardLayout/DashboardLayout'
import { useVehicleOwners, VEHICLE_OWNER_STATUS } from '../context/VehicleOwnersContext'
import { formatDate } from '../utils/formatDate'

const DOC_TYPES = [
  { id: 'incorporation', label: 'Certificate of Incorporation', description: 'For organizations' },
  { id: 'vehicle_registration', label: 'Vehicle Registration', description: 'Proof of registration' },
  { id: 'insurance', label: 'Insurance Certificate', description: 'Valid insurance' },
  { id: 'fitness', label: 'Fitness Certificate', description: 'Vehicle fitness' },
]

const STEPS = [
  { num: 1, title: 'Owner & contact', short: 'Owner' },
  { num: 2, title: 'Vehicles', short: 'Vehicles' },
  { num: 3, title: 'Documents', short: 'Documents' },
]

const INITIAL_FORM = {
  type: 'organization',
  legalName: '',
  registrationNumber: '',
  taxId: '',
  address: '',
  phone: '',
  email: '',
  contactPerson: '',
  fleetName: '',
  vehicles: [{ plate: '', type: 'Tanker Truck', capacity: '33,000L', tankerDetails: '', insuranceExpiry: '', fitnessExpiry: '' }],
  documents: [],
}

const inputBase =
  'w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-all'

export default function RegisterVehicleOwnerPage() {
  const navigate = useNavigate()
  const { addVehicleOwner } = useVehicleOwners()
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState(INITIAL_FORM)
  const [documentUploads, setDocumentUploads] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const addVehicle = () => {
    setFormData((prev) => ({
      ...prev,
      vehicles: [...(prev.vehicles || []), { plate: '', type: 'Tanker Truck', capacity: '33,000L', tankerDetails: '', insuranceExpiry: '', fitnessExpiry: '' }],
    }))
  }

  const updateVehicle = (index, field, value) => {
    setFormData((prev) => {
      const vehicles = [...(prev.vehicles || [])]
      vehicles[index] = { ...vehicles[index], [field]: value }
      return { ...prev, vehicles }
    })
  }

  const removeVehicle = (index) => {
    if (formData.vehicles?.length <= 1) return
    setFormData((prev) => ({ ...prev, vehicles: prev.vehicles.filter((_, i) => i !== index) }))
  }

  const handleDocUpload = (docType, e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const uploadedAt = new Date().toISOString().split('T')[0]
    const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : null
    setDocumentUploads((prev) => {
      if (prev[docType]?.previewUrl) URL.revokeObjectURL(prev[docType].previewUrl)
      return { ...prev, [docType]: { fileName: file.name, previewUrl, uploadedAt } }
    })
    setFormData((prev) => ({
      ...prev,
      documents: [
        ...(prev.documents || []).filter((d) => d.type !== docType),
        { type: docType, label: DOC_TYPES.find((x) => x.id === docType)?.label || docType, uploadedAt, verified: false },
      ],
    }))
  }

  const removeDocument = (docType) => {
    setDocumentUploads((prev) => {
      if (prev[docType]?.previewUrl) URL.revokeObjectURL(prev[docType].previewUrl)
      const next = { ...prev }
      delete next[docType]
      return next
    })
    setFormData((prev) => ({
      ...prev,
      documents: (prev.documents || []).filter((d) => d.type !== docType),
    }))
  }

  const goNext = (e) => {
    e?.preventDefault()
    setStep((s) => Math.min(3, s + 1))
  }

  const goBack = () => setStep((s) => Math.max(1, s - 1))

  const handleSubmit = (e) => {
    e.preventDefault()
    const owner = {
      ...formData,
      status: VEHICLE_OWNER_STATUS.ACTIVE,
      vehicles: (formData.vehicles || []).map((v, i) => ({
        ...v,
        id: `VH-${Date.now()}-${i}`,
        status: 'pending',
      })),
    }
    const newOwner = addVehicleOwner(owner)
    navigate(`/vehicle-owners/${newOwner.id}`)
  }

  const canProceedStep1 = formData.legalName && formData.email && formData.phone && formData.address
  const canProceedStep2 = formData.vehicles?.length > 0 && formData.vehicles.every((v) => v.plate && v.insuranceExpiry && v.fitnessExpiry)

  return (
    <DashboardLayout activeMenuItem="vehicle-owners">
      <div className="min-h-full bg-gradient-to-b from-gray-50/80 to-white">
        <div className="p-6 lg:p-8 w-full">
          <div className="mb-8">
            <button
              type="button"
              onClick={() => (step > 1 ? goBack() : navigate('/vehicle-owners'))}
              className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 mb-4 transition-colors"
            >
              <FaArrowLeft className="text-xs" />
              {step > 1 ? 'Back' : 'Back to Vehicle Owners'}
            </button>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Register Vehicle Owner</h1>
            <p className="mt-1 text-gray-500">Complete the steps to onboard a vehicle owner and their fleet. All fields marked with * are required.</p>
          </div>

          <div className="mb-8">
            <div className="flex items-center justify-between">
              {STEPS.map((s, i) => (
                <React.Fragment key={s.num}>
                  <button
                    type="button"
                    onClick={() => setStep(s.num)}
                    className={`flex flex-col items-center gap-2 group ${step === s.num ? 'cursor-default' : 'cursor-pointer'}`}
                  >
                    <span
                      className={`flex items-center justify-center w-10 h-10 rounded-full text-sm font-semibold transition-all ${
                        step === s.num ? 'bg-green-500 text-white shadow-lg shadow-green-500/30' : step > s.num ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400 group-hover:bg-gray-200'
                      }`}
                    >
                      {step > s.num ? <FaCheck className="text-xs" /> : s.num}
                    </span>
                    <span className={`text-xs font-medium hidden sm:block ${step === s.num ? 'text-green-600' : 'text-gray-500'}`}>{s.short}</span>
                  </button>
                  {i < STEPS.length - 1 && (
                    <div className={`flex-1 h-1 mx-1 rounded-full transition-colors ${step > s.num ? 'bg-green-200' : 'bg-gray-200'}`} />
                  )}
                </React.Fragment>
              ))}
            </div>
            <p className="text-center text-sm text-gray-500 mt-3 sm:hidden">Step {step} of 3: {STEPS[step - 1].title}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {step === 1 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-gray-50/80 border-b border-gray-100">
                  <h2 className="text-base font-semibold text-gray-900">Owner & contact</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Legal name and contact details</p>
                </div>
                <div className="p-6 space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Type</label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="type" value="organization" checked={formData.type === 'organization'} onChange={handleChange} className="text-green-500" />
                        <FaBuilding className="text-gray-500" />
                        <span>Organization</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="type" value="person" checked={formData.type === 'person'} onChange={handleChange} className="text-green-500" />
                        <FaUser className="text-gray-500" />
                        <span>Individual</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Legal name / Full name *</label>
                    <div className="relative">
                      <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        name="legalName"
                        required
                        value={formData.legalName}
                        onChange={handleChange}
                        className={inputBase}
                        placeholder={formData.type === 'organization' ? 'Company legal name' : 'Full name'}
                      />
                    </div>
                  </div>
                  {formData.type === 'organization' && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5">Registration number</label>
                          <input type="text" name="registrationNumber" value={formData.registrationNumber} onChange={handleChange} className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500/50 focus:border-green-500" placeholder="e.g. RC 123456" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5">Tax ID</label>
                          <input type="text" name="taxId" value={formData.taxId} onChange={handleChange} className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500/50 focus:border-green-500" placeholder="e.g. TIN-..." />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Contact person</label>
                        <input type="text" name="contactPerson" value={formData.contactPerson} onChange={handleChange} className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500/50 focus:border-green-500" placeholder="Name of primary contact" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Fleet name (optional)</label>
                        <input type="text" name="fleetName" value={formData.fleetName} onChange={handleChange} className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500/50 focus:border-green-500" placeholder="e.g. Prime Fleet" />
                      </div>
                    </>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone *</label>
                      <div className="relative">
                        <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input type="tel" name="phone" required value={formData.phone} onChange={handleChange} className={inputBase} placeholder="+234 800 000 0000" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Email *</label>
                      <div className="relative">
                        <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input type="email" name="email" required value={formData.email} onChange={handleChange} className={inputBase} placeholder="email@example.com" />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Address *</label>
                    <div className="relative">
                      <FaMapMarkerAlt className="absolute left-4 top-4 text-gray-400" />
                      <textarea name="address" required value={formData.address} onChange={handleChange} rows={2} className={inputBase + ' resize-none'} placeholder="Full address" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-gray-50/80 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-gray-900">Vehicles</h2>
                    <p className="text-sm text-gray-500 mt-0.5">Plate, type, capacity, insurance and fitness expiry</p>
                  </div>
                  <button type="button" onClick={addVehicle} className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-green-600 bg-green-50 rounded-lg hover:bg-green-100">
                    <FaTruck /> Add vehicle
                  </button>
                </div>
                <div className="p-6 space-y-6">
                  {(formData.vehicles || []).map((v, index) => (
                    <div key={index} className="p-4 border border-gray-200 rounded-xl space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">Vehicle {index + 1}</span>
                        {formData.vehicles?.length > 1 && (
                          <button type="button" onClick={() => removeVehicle(index)} className="text-xs text-red-600 hover:text-red-700">Remove</button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Plate number *</label>
                          <input type="text" value={v.plate} onChange={(e) => updateVehicle(index, 'plate', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" placeholder="e.g. LAG-123-AB" required />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Type</label>
                          <select value={v.type} onChange={(e) => updateVehicle(index, 'type', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
                            <option>Tanker Truck</option>
                            <option>Flatbed</option>
                            <option>Box Truck</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Capacity</label>
                          <input type="text" value={v.capacity} onChange={(e) => updateVehicle(index, 'capacity', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" placeholder="e.g. 33,000L" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Tanker details</label>
                          <input type="text" value={v.tankerDetails} onChange={(e) => updateVehicle(index, 'tankerDetails', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" placeholder="e.g. Stainless steel" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Insurance expiry *</label>
                          <input type="date" value={v.insuranceExpiry} onChange={(e) => updateVehicle(index, 'insuranceExpiry', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" required />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Fitness expiry *</label>
                          <input type="date" value={v.fitnessExpiry} onChange={(e) => updateVehicle(index, 'fitnessExpiry', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" required />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-gray-50/80 border-b border-gray-100">
                  <h2 className="text-base font-semibold text-gray-900">Document upload</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Upload required documents for verification.</p>
                </div>
                <div className="p-6 space-y-5">
                  {DOC_TYPES.map((doc) => (
                    <div key={doc.id} className="rounded-xl border border-gray-200 overflow-hidden">
                      {!documentUploads[doc.id] ? (
                        <label className="flex flex-col items-center justify-center gap-3 p-8 cursor-pointer bg-gray-50 hover:bg-green-50/50 border-2 border-dashed border-gray-200 hover:border-green-300 transition-all group">
                          <span className="w-14 h-14 rounded-full bg-gray-100 group-hover:bg-green-100 flex items-center justify-center">
                            <FaUpload className="text-gray-400 group-hover:text-green-500 text-xl transition-colors" />
                          </span>
                          <div className="text-center">
                            <p className="text-sm font-medium text-gray-700">{doc.label}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{doc.description}</p>
                          </div>
                          <input type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => handleDocUpload(doc.id, e)} />
                        </label>
                      ) : (
                        <div className="flex items-center gap-4 p-4 bg-white">
                          {documentUploads[doc.id].previewUrl ? (
                            <div className="w-20 h-20 rounded-xl overflow-hidden border border-gray-200 bg-gray-50 shrink-0">
                              <img src={documentUploads[doc.id].previewUrl} alt={doc.label} className="w-full h-full object-cover" />
                            </div>
                          ) : (
                            <div className="w-20 h-20 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center shrink-0">
                              <FaFileAlt className="text-gray-400 text-2xl" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{documentUploads[doc.id].fileName}</p>
                            <p className="text-xs text-gray-500 mt-0.5">Uploaded {formatDate(documentUploads[doc.id].uploadedAt)}</p>
                            <button type="button" onClick={() => removeDocument(doc.id)} className="mt-2 text-xs font-medium text-red-600 hover:text-red-700">Remove</button>
                          </div>
                          <span className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0"><FaCheck className="text-xs" /></span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row gap-3 sm:items-center sm:justify-between pt-2">
              <div>
                {step > 1 ? (
                  <button type="button" onClick={goBack} className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50">Back</button>
                ) : (
                  <button type="button" onClick={() => navigate('/vehicle-owners')} className="px-5 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900">Cancel</button>
                )}
              </div>
              <div className="flex justify-end">
                {step < 3 ? (
                  <button
                    type="button"
                    onClick={goNext}
                    disabled={(step === 1 && !canProceedStep1) || (step === 2 && !canProceedStep2)}
                    className="px-6 py-2.5 bg-green-500 text-white text-sm font-semibold rounded-xl hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-500/25 flex items-center gap-2"
                  >
                    Continue <FaArrowLeft className="rotate-180 text-xs" />
                  </button>
                ) : (
                  <button type="submit" className="px-6 py-2.5 bg-green-500 text-white text-sm font-semibold rounded-xl hover:bg-green-600 shadow-lg shadow-green-500/25 flex items-center gap-2">
                    <FaCheck /> Register vehicle owner
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  )
}
