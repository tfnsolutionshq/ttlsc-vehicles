import React from 'react'
import DashboardLayout from '../Components/DashboardLayout/DashboardLayout'
import VehicleOwnerManagement from '../Components/VehicleOwnerManagement/VehicleOwnerManagement'

export default function VehicleOwnersPage() {
  return (
    <DashboardLayout activeMenuItem="vehicle-owners">
      <VehicleOwnerManagement />
    </DashboardLayout>
  )
}
