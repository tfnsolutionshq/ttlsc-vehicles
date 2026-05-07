import React, { createContext, useContext, useState, useCallback } from 'react'

// Status constants (unified lifecycle per documentation)
export const VEHICLE_OWNER_STATUS = {
  PENDING: 'pending',
  PENDING_VERIFICATION: 'pending_verification',
  VERIFIED: 'verified',
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  REJECTED: 'rejected',
  EXPIRED: 'expired',
  INACTIVE: 'inactive',
}

function buildInitialVehicleOwners() {
  return [
    {
      stakeholderId: 'STK-VO-001',
      id: 'VO-001',
      type: 'organization',
      legalName: 'Prime Haulage Ltd',
      registrationNumber: 'RC 123456',
      taxId: 'TIN-987654321',
      address: 'Lagos, Nigeria',
      phone: '+234 802 111 2233',
      email: 'contact@primehaulage.ng',
      contactPerson: 'Chidi Nwosu',
      status: VEHICLE_OWNER_STATUS.ACTIVE,
      fleetName: 'Prime Fleet',
      createdAt: '2024-01-10',
      updatedAt: '2024-01-10',
      createdBy: 'admin',
      verificationNotes: '',
      vehicles: [
        { id: 'VH-001', plate: 'LAG-123-AB', type: 'Tanker Truck', capacity: '33,000L', tankerDetails: 'Stainless steel', insuranceExpiry: '2025-06-15', fitnessExpiry: '2025-03-20', status: 'active' },
        { id: 'VH-002', plate: 'LAG-456-CD', type: 'Tanker Truck', capacity: '33,000L', tankerDetails: 'Stainless steel', insuranceExpiry: '2025-08-01', fitnessExpiry: '2025-05-10', status: 'active' },
      ],
      documents: [
        { type: 'incorporation', label: 'Certificate of Incorporation', uploadedAt: '2024-01-05', verified: true },
        { type: 'vehicle_registration', label: 'Vehicle Registration', uploadedAt: '2024-01-05', verified: true },
      ],
      designatedDriverIds: [],
    },
    {
      stakeholderId: 'STK-VO-002',
      id: 'VO-002',
      type: 'person',
      legalName: 'Amina Bello',
      registrationNumber: null,
      taxId: null,
      address: 'Kano, Nigeria',
      phone: '+234 803 444 5566',
      email: 'amina.bello@email.com',
      contactPerson: 'Amina Bello',
      status: VEHICLE_OWNER_STATUS.ACTIVE,
      fleetName: null,
      createdAt: '2024-02-20',
      updatedAt: '2024-02-20',
      createdBy: 'admin',
      verificationNotes: '',
      vehicles: [
        { id: 'VH-003', plate: 'KAN-789-XY', type: 'Tanker Truck', capacity: '20,000L', tankerDetails: 'Mild steel', insuranceExpiry: '2025-04-30', fitnessExpiry: '2025-02-15', status: 'active' },
      ],
      documents: [
        { type: 'national_id', label: 'National ID', uploadedAt: '2024-02-15', verified: true },
        { type: 'vehicle_registration', label: 'Vehicle Registration', uploadedAt: '2024-02-15', verified: true },
      ],
      designatedDriverIds: [],
    },
    {
      stakeholderId: 'STK-VO-003',
      id: 'VO-003',
      type: 'organization',
      legalName: 'Delta Tankers Co',
      registrationNumber: 'RC 789012',
      taxId: 'TIN-112233445',
      address: 'Warri, Nigeria',
      phone: '+234 804 777 8899',
      email: 'info@deltatankers.ng',
      contactPerson: 'Emeka Okoli',
      status: VEHICLE_OWNER_STATUS.ACTIVE,
      fleetName: 'Delta Fleet',
      createdAt: '2024-03-01',
      updatedAt: '2024-03-01',
      createdBy: 'admin',
      verificationNotes: '',
      vehicles: [
        { id: 'VH-004', plate: 'WAR-321-ZZ', type: 'Tanker Truck', capacity: '33,000L', tankerDetails: 'Stainless steel', insuranceExpiry: '2025-09-01', fitnessExpiry: '2025-07-01', status: 'active' },
      ],
      documents: [
        { type: 'incorporation', label: 'Certificate of Incorporation', uploadedAt: '2024-03-01', verified: true },
        { type: 'insurance', label: 'Insurance Certificate', uploadedAt: '2024-03-01', verified: true },
      ],
      designatedDriverIds: [],
    },
  ]
}

function buildInitialAuditLog() {
  return [
    { id: 1, vehicleOwnerId: 'VO-001', action: 'approved', by: 'admin', at: '2024-01-10T09:00:00Z', reason: null },
    { id: 2, vehicleOwnerId: 'VO-002', action: 'approved', by: 'admin', at: '2024-02-20T11:00:00Z', reason: null },
  ]
}

const VehicleOwnersContext = createContext(null)

export function VehicleOwnersProvider({ children }) {
  const [vehicleOwners, setVehicleOwners] = useState(buildInitialVehicleOwners)
  const [auditLog, setAuditLog] = useState(buildInitialAuditLog)

  const getVehicleOwnerById = useCallback((id) => {
    return vehicleOwners.find((v) => v.id === id) || null
  }, [vehicleOwners])

  const updateVehicleOwner = useCallback((id, updates) => {
    setVehicleOwners((prev) =>
      prev.map((v) => (v.id === id ? { ...v, ...updates, updatedAt: new Date().toISOString().split('T')[0] } : v))
    )
  }, [])

  const addVehicleOwner = useCallback((owner) => {
    const newId = `VO-00${vehicleOwners.length + 1}`
    const stakeholderId = `STK-VO-00${vehicleOwners.length + 1}`
    const newOwner = {
      ...owner,
      id: newId,
      stakeholderId,
      status: owner.status || VEHICLE_OWNER_STATUS.ACTIVE,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      createdBy: 'admin',
      vehicles: owner.vehicles || [],
      documents: owner.documents || [],
      designatedDriverIds: owner.designatedDriverIds || [],
    }
    setVehicleOwners((prev) => [...prev, newOwner])
    return newOwner
  }, [vehicleOwners.length])

  const addAuditEntry = useCallback((entry) => {
    const newEntry = {
      id: auditLog.length + 1,
      ...entry,
      at: new Date().toISOString(),
    }
    setAuditLog((prev) => [...prev, newEntry])
  }, [auditLog.length])

  const getAuditByVehicleOwnerId = useCallback((vehicleOwnerId) => {
    return auditLog.filter((e) => e.vehicleOwnerId === vehicleOwnerId).sort((a, b) => new Date(b.at) - new Date(a.at))
  }, [auditLog])

  // Flatten all vehicles with owner info for directory listing (e.g. landing page)
  const allVehicles = React.useMemo(() => {
    const list = []
    vehicleOwners.forEach((owner) => {
      (owner.vehicles || []).forEach((v) => {
        list.push({
          ...v,
          ownerId: owner.id,
          ownerName: owner.legalName || owner.contactPerson,
          fleetName: owner.fleetName,
        })
      })
    })
    return list
  }, [vehicleOwners])

  const value = {
    vehicleOwners,
    setVehicleOwners,
    getVehicleOwnerById,
    updateVehicleOwner,
    addVehicleOwner,
    auditLog,
    addAuditEntry,
    getAuditByVehicleOwnerId,
    allVehicles,
    VEHICLE_OWNER_STATUS,
  }

  return <VehicleOwnersContext.Provider value={value}>{children}</VehicleOwnersContext.Provider>
}

export function useVehicleOwners() {
  const ctx = useContext(VehicleOwnersContext)
  if (!ctx) throw new Error('useVehicleOwners must be used within VehicleOwnersProvider')
  return ctx
}
