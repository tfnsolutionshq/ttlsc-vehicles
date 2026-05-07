import React, { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { FaTruck, FaSignInAlt } from 'react-icons/fa'
import coatOfArm from '../assets/coatofarm.png'
import { useVehicleOwners } from '../context/VehicleOwnersContext'
import { formatDate } from '../utils/formatDate'

export default function LandingPage() {
  const { allVehicles } = useVehicleOwners()
  const [search, setSearch] = useState('')

  const filteredVehicles = useMemo(() => {
    if (!search.trim()) return allVehicles
    const q = search.toLowerCase()
    return allVehicles.filter(
      (v) =>
        (v.plate || '').toLowerCase().includes(q) ||
        (v.type || '').toLowerCase().includes(q) ||
        (v.ownerName || '').toLowerCase().includes(q) ||
        (v.fleetName || '').toLowerCase().includes(q)
    )
  }, [allVehicles, search])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-white border border-gray-100">
                <img src={coatOfArm} alt="Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">PQAQC PRIMIS</h1>
                <p className="text-xs text-gray-500">Vehicle Owners Portal</p>
              </div>
            </Link>
            <Link
              to="/signin"
              className="inline-flex items-center gap-2 px-4 py-2 bg-green-500 text-white text-sm font-semibold rounded-lg hover:bg-green-600 transition-colors shadow-sm"
            >
              <FaSignInAlt className="text-sm" />
              Sign In
            </Link>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Vehicle directory</h2>
          <p className="text-gray-500 mt-1">All vehicles registered in the system</p>
        </div>

        <div className="mb-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by plate, type, owner or fleet..."
            className="w-full max-w-md px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
          />
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {filteredVehicles.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <FaTruck className="mx-auto text-4xl text-gray-300 mb-3" />
              <p className="text-sm">No vehicles found</p>
              {search && <p className="text-xs mt-1">Try a different search term</p>}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Plate
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Capacity
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Owner
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fleet
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Insurance expiry
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fitness expiry
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {filteredVehicles.map((v) => (
                    <tr key={v.id} className="hover:bg-gray-50/50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                            <FaTruck className="text-green-600 text-sm" />
                          </span>
                          <span className="text-sm font-medium text-gray-900">{v.plate}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{v.type}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{v.capacity || '—'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{v.ownerName || '—'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{v.fleetName || '—'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{formatDate(v.insuranceExpiry)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{formatDate(v.fitnessExpiry)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {filteredVehicles.length > 0 && (
          <p className="mt-3 text-sm text-gray-500">
            Showing {filteredVehicles.length} vehicle{filteredVehicles.length !== 1 ? 's' : ''}
            {search && ` (filtered from ${allVehicles.length} total)`}
          </p>
        )}
      </main>
    </div>
  )
}
