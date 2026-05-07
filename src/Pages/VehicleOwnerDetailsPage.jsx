import React from 'react'
import DashboardLayout from '../Components/DashboardLayout/DashboardLayout'
import VehicleOwnerDetails from '../Components/VehicleOwnerManagement/VehicleOwnerDetails'

export default function VehicleOwnerDetailsPage() {
  return (
    <DashboardLayout activeMenuItem="vehicle-owners">
      <VehicleOwnerDetails />
    </DashboardLayout>
  )
}
