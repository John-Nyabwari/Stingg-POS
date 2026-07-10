import { useState } from 'react'
import { useStore } from '../store/useStore'
import { User, CreditCard, MapPin, Clock, Shield, Edit2, Save, X, Camera, Smartphone, Mail, Calendar } from 'lucide-react'

export function Profile() {
  const { userName } = useStore()
  const [isEditing, setIsEditing] = useState(false)
  const [profileData, setProfileData] = useState({
    fullName: userName || 'Admin',
    employeeNumber: 'EMP-001',
    role: 'Teller',
    station: 'POS-01',
    phone: '+254 712 345 678',
    email: 'admin@stingg.co.ke',
    department: 'Sales',
    shift: 'Morning (7:00 AM - 2:00 PM)',
    joinDate: '2024-01-15',
    supervisor: 'James Mwangi',
  })

  const handleSave = () => {
    setIsEditing(false)
  }

  const stationLocations = [
    { id: 'POS-01', name: 'Main Entrance', status: 'active' },
    { id: 'POS-02', name: 'Produce Section', status: 'active' },
    { id: 'POS-03', name: 'Customer Service', status: 'inactive' },
  ]

  return (
    <div className="p-6 h-screen overflow-y-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          My <span className="text-stingg-teal">Profile</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>Manage your teller profile and details</p>
      </div>

      {/* Profile Card */}
      <div className="glass rounded-2xl overflow-hidden mb-8">
        {/* Card Header with gradient */}
        <div className="relative h-40 bg-gradient-to-r from-stingg-teal via-stingg-green to-stingg-teal">
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="absolute top-4 right-4">
            <span className="px-3 py-1 rounded-full bg-white/20 text-white text-xs font-medium backdrop-blur-sm">
              Active Employee
            </span>
          </div>
        </div>

        {/* Avatar + Name */}
        <div className="relative px-8 pb-8">
          <div className="-mt-16 mb-4 flex items-end justify-between">
            <div className="relative">
              <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-stingg-teal to-stingg-green flex items-center justify-center text-black font-bold text-4xl border-4 shadow-lg"
                   style={{ borderColor: 'var(--bg-primary)' }}>
                {profileData.fullName.charAt(0).toUpperCase()}
              </div>
              <button className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-stingg-teal flex items-center justify-center text-black hover:bg-stingg-teal/90 transition-all">
                <Camera size={14} />
              </button>
            </div>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="px-4 py-2 rounded-xl flex items-center gap-2 transition-all"
              style={{ background: 'var(--glass-bg)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
            >
              {isEditing ? <><X size={16} /> Cancel</> : <><Edit2 size={16} /> Edit Profile</>}
            </button>
          </div>

          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{profileData.fullName}</h2>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{profileData.role} • {profileData.department}</p>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-stingg-teal/10">
                <CreditCard size={16} className="text-stingg-teal" />
                <span className="font-mono font-bold text-stingg-teal">{profileData.employeeNumber}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Information */}
        <div className="glass rounded-xl p-6">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <User size={20} className="text-stingg-teal" />
            Personal Information
          </h3>
          <div className="space-y-4">
            {[
              { label: 'Full Name', value: profileData.fullName, key: 'fullName', icon: User },
              { label: 'Employee Number', value: profileData.employeeNumber, key: 'employeeNumber', icon: CreditCard, locked: true },
              { label: 'Role', value: profileData.role, key: 'role', icon: Shield, locked: true },
              { label: 'Department', value: profileData.department, key: 'department', icon: MapPin },
              { label: 'Phone', value: profileData.phone, key: 'phone', icon: Smartphone },
              { label: 'Email', value: profileData.email, key: 'email', icon: Mail },
            ].map((field) => (
              <div key={field.key} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'var(--glass-bg)' }}>
                  <field.icon size={16} style={{ color: 'var(--text-muted)' }} />
                </div>
                <div className="flex-1">
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{field.label}</p>
                  {isEditing && !field.locked ? (
                    <input
                      type="text"
                      value={field.value}
                      onChange={(e) => setProfileData({ ...profileData, [field.key]: e.target.value })}
                      className="w-full rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-stingg-teal/50"
                      style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                    />
                  ) : (
                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{field.value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Work Details */}
        <div className="space-y-6">
          <div className="glass rounded-xl p-6">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Clock size={20} className="text-stingg-gold" />
              Work Details
            </h3>
            <div className="space-y-4">
              {[
                { label: 'Shift', value: profileData.shift, key: 'shift', icon: Clock },
                { label: 'Join Date', value: profileData.joinDate, key: 'joinDate', icon: Calendar },
                { label: 'Supervisor', value: profileData.supervisor, key: 'supervisor', icon: User },
              ].map((field) => (
                <div key={field.key} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'var(--glass-bg)' }}>
                    <field.icon size={16} style={{ color: 'var(--text-muted)' }} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{field.label}</p>
                    {isEditing ? (
                      <input
                        type="text"
                        value={field.value}
                        onChange={(e) => setProfileData({ ...profileData, [field.key]: e.target.value })}
                        className="w-full rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-stingg-teal/50"
                        style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                      />
                    ) : (
                      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{field.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* POS Station */}
          <div className="glass rounded-xl p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Smartphone size={20} className="text-stingg-green" />
              POS Station
            </h3>
            <div className="rounded-xl p-4" style={{ background: 'var(--glass-bg)' }}>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>{profileData.station}</p>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Main Entrance</p>
                </div>
                <span className="px-2 py-1 rounded-full bg-stingg-green/20 text-stingg-green text-xs font-medium">Active</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p style={{ color: 'var(--text-muted)' }}>Today's Transactions</p>
                  <p className="font-bold" style={{ color: 'var(--text-primary)' }}>0</p>
                </div>
                <div>
                  <p style={{ color: 'var(--text-muted)' }}>Session Started</p>
                  <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
            </div>

            {/* Other Stations */}
            <div className="mt-4 space-y-2">
              <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Other Stations</p>
              {stationLocations.filter((s) => s.id !== profileData.station).map((station) => (
                <div key={station.id} className="flex items-center justify-between px-3 py-2 rounded-lg" style={{ background: 'var(--glass-bg)' }}>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${station.status === 'active' ? 'bg-stingg-green' : 'bg-red-400'}`}></div>
                    <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{station.id}</span>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{station.name}</span>
                  </div>
                  <span className={`text-xs ${station.status === 'active' ? 'text-stingg-green' : 'text-red-400'}`}>
                    {station.status === 'active' ? 'Online' : 'Offline'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      {isEditing && (
        <div className="fixed bottom-6 right-6 z-40">
          <button
            onClick={handleSave}
            className="px-6 py-3 rounded-xl bg-stingg-teal text-black font-bold flex items-center gap-2 hover:bg-stingg-teal/90 transition-all shadow-lg"
          >
            <Save size={18} />
            Save Changes
          </button>
        </div>
      )}
    </div>
  )
}
