"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const VEHICLES = [
  { label: "Hatchback", seats: "3 seats", value: "hatchback", icon: "🚗" },
  { label: "Sedan", seats: "3 seats", value: "sedan", icon: "🚙" },
  { label: "SUV", seats: "6 seats", value: "suv", icon: "🚐" },
  { label: "Others", seats: "7+ seats", value: "others", icon: "🚌" },
];

export default function Home() {
  const router = useRouter();
  const [mode, setMode] = useState<"instant" | "scheduled">("instant");
  const [pickup, setPickup] = useState("");
  const [pickupDateTime, setPickupDateTime] = useState<Date | null>(null);
  const [drop, setDrop] = useState("");
  const [vehicle, setVehicle] = useState("hatchback");
  const [error, setError] = useState<string | null>(null);
  const [eta, setEta] = useState<string | null>(null);
  const [distance, setDistance] = useState<string | null>(null);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_API_KEY;

  async function estimateEta(origin: string, destination: string) {
    if (!origin || !destination) return;
    if (!apiKey) {
      setEta("N/A");
      return;
    }
    try {
      const url = `/api/distance?origins=${encodeURIComponent(origin)}&destinations=${encodeURIComponent(destination)}`;
      const res = await fetch(url);
      const data = await res.json();
      const duration = data?.rows?.[0]?.elements?.[0]?.duration?.text;
      const dist = data?.rows?.[0]?.elements?.[0]?.distance?.text;
      setEta(duration ?? "N/A");
      setDistance(dist ?? null);
    } catch (e) {
      setEta("N/A");
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!pickup.trim() || !drop.trim() || !vehicle) {
      setError("Please fill pickup, drop and vehicle.");
      return;
    }
    let pickupTimeCombined = "";
    if (mode === "scheduled") {
      if (!pickupDateTime) {
        setError("Please select pickup date and time for scheduled bookings.");
        return;
      }
      pickupTimeCombined = pickupDateTime.toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
      });
    }

    const params = new URLSearchParams({
      type: mode,
      pickup,
      pickupTime: pickupTimeCombined,
      drop,
      vehicle,
      eta: eta ?? "",
    });
    router.push(`/confirm?${params.toString()}`);
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 80px)', background: '#f8faf9', padding: '40px 20px' }}>
      <div style={{ maxWidth: '100%', margin: '0 auto', padding: '0 20px' }}>
        {/* Combined Hero + Booking Card */}
        <div className="card animate-fade-in" style={{ overflow: 'hidden', padding: 0 }}>
          {/* Hero Section */}
          <div className="hero-section" style={{ borderRadius: '24px 24px 0 0', margin: 0 }}>
            <div style={{ position: 'relative', zIndex: 2 }}>
              <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '12px' }}>
                Enjoy the experience<br />with your dream car
              </h1>
              <p style={{ fontSize: '1.1rem', opacity: 0.9, maxWidth: '600px' }}>
                Book your ride instantly or schedule for later. Premium cars, professional drivers, and comfort guaranteed.
              </p>
            </div>
          </div>

          {/* Booking Form */}
          <div style={{ padding: '40px' }}>
            {/* Mode Toggle */}
            <div style={{ marginBottom: '32px' }}>
              <div className="mode-toggle" style={{ display: 'inline-flex' }}>
                <button 
                  type="button" 
                  onClick={() => setMode('instant')} 
                  className={`mode-btn ${mode === 'instant' ? 'selected' : ''}`}
                >
                  ⚡ Instant Booking
                </button>
                <button 
                  type="button" 
                  onClick={() => setMode('scheduled')} 
                  className={`mode-btn ${mode === 'scheduled' ? 'selected' : ''}`}
                >
                  📅 Scheduled
                </button>
              </div>
            </div>

            <form onSubmit={submit}>
              {/* Location Inputs */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', marginBottom: '24px' }}>
                <div>
                  <label className="form-label">📍 Pickup Location</label>
                  <input 
                    value={pickup} 
                    onChange={(e) => setPickup(e.target.value)} 
                    className="input-modern" 
                    placeholder="Enter pickup address" 
                  />
                </div>
                <div>
                  <label className="form-label">📍 Drop Location</label>
                  <input 
                    value={drop} 
                    onChange={(e) => setDrop(e.target.value)} 
                    className="input-modern" 
                    placeholder="Enter drop address" 
                  />
                </div>
              </div>

              {/* Scheduled Mode - Date & Time */}
              {mode === 'scheduled' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', marginBottom: '24px' }} className="animate-fade-in">
                  <div>
                    <label className="form-label">📅 Pickup Date</label>
                    <DatePicker
                      selected={pickupDateTime}
                      onChange={(date: Date | null) => setPickupDateTime(date)}
                      minDate={new Date()}
                      dateFormat="dd MMM yyyy"
                      placeholderText="Select pickup date"
                      className="input-modern"
                      calendarClassName="custom-calendar"
                    />
                  </div>
                  <div>
                    <label className="form-label">🕐 Pickup Time</label>
                    <DatePicker
                      selected={pickupDateTime}
                      onChange={(date: Date | null) => setPickupDateTime(date)}
                      showTimeSelect
                      showTimeSelectOnly
                      timeIntervals={15}
                      timeCaption="Time"
                      dateFormat="h:mm aa"
                      placeholderText="Select pickup time"
                      className="input-modern"
                    />
                  </div>
                </div>
              )}

              {/* Vehicle Selection */}
                <div style={{ marginBottom: '24px' }}>
                <label className="form-label">🚗 Select Vehicle Type</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '16px' }}>
                  {VEHICLES.map((v) => (
                    <div 
                      key={v.value} 
                      className={`vehicle-card ${vehicle === v.value ? 'selected' : ''}`}
                      onClick={() => setVehicle(v.value)}
                    >
                      <div className="vehicle-icon">{v.icon}</div>
                      <div style={{ fontWeight: 600, marginBottom: '4px' }}>{v.label}</div>
                      <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>{v.seats}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ETA Section & Submit */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
                  <button 
                    type="button" 
                    onClick={() => estimateEta(pickup, drop)} 
                    className="btn-secondary"
                  >
                    🗺️ Get ETA & Distance
                  </button>
                  {(eta || distance) && (
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                      <div className="eta-badge">
                        ⏱️ {eta || "--"}
                      </div>
                      {distance && (
                        <div className="eta-badge">
                          📏 {distance}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <button type="submit" className="btn-primary" style={{ minWidth: 220, width: '100%', maxWidth: 320 }}>
                  Confirm Booking →
                </button>
              </div>

              {/* Error Message */}
              {error && (
                <div className="error-message animate-fade-in" style={{ marginTop: '20px' }}>
                  ⚠️ {error}
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Features Section */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px', marginTop: '40px' }}>
          <div className="card" style={{ padding: '32px', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🚀</div>
            <h3 style={{ fontWeight: 600, marginBottom: '8px', color: '#1a1a1a', fontSize: '1.2rem' }}>Fast Booking</h3>
            <p style={{ color: '#6b7280', fontSize: '1rem' }}>Book your ride in seconds with our instant booking feature</p>
          </div>
          <div className="card" style={{ padding: '32px', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>👨‍✈️</div>
            <h3 style={{ fontWeight: 600, marginBottom: '8px', color: '#1a1a1a', fontSize: '1.2rem' }}>Professional Drivers</h3>
            <p style={{ color: '#6b7280', fontSize: '1rem' }}>Experienced and verified drivers for your safety</p>
          </div>
          <div className="card" style={{ padding: '32px', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>💎</div>
            <h3 style={{ fontWeight: 600, marginBottom: '8px', color: '#1a1a1a', fontSize: '1.2rem' }}>Premium Cars</h3>
            <p style={{ color: '#6b7280', fontSize: '1rem' }}>Wide range of comfortable and well-maintained vehicles</p>
          </div>
        </div>
      </div>
    </div>
  );
}

