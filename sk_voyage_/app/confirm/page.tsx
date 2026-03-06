"use client";

import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";

const VEHICLE_ICONS: Record<string, string> = {
  hatchback: "🚗",
  sedan: "🚙",
  suv: "🚐",
  others: "🚌",
};

function ConfirmPageContent() {
  const search = useSearchParams();
  const router = useRouter();
  const params = Object.fromEntries(Array.from(search.entries()));
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [companyName, setCompanyName] = useState(params.companyName || "");
  const [customerName, setCustomerName] = useState("");
  const [gender, setGender] = useState("male");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [mobileError, setMobileError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);

  async function saveBooking() {
    if (saved || loading) return;
    setLoading(true);
    setError(null);
    // Basic validation
    setMobileError(null);
    setEmailError(null);
    if (!customerName.trim() || !mobile.trim()) {
      setError('Please enter traveller name and mobile number');
      setLoading(false);
      return;
    }
    // mobile validation: allow +, spaces, dashes — check digits length
    const digits = mobile.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      setMobileError('Enter a valid mobile number (7-15 digits)');
      setLoading(false);
      return;
    }
    // email validation if provided
    if (email.trim()) {
      const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRx.test(email)) {
        setEmailError('Enter a valid email address');
        setLoading(false);
        return;
      }
    }

    try {

      const res = await fetch(`${API_URL}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: params.type,
          pickup: params.pickup,
          companyName: companyName || '',
          drop: params.drop,
          vehicle: params.vehicle,
          eta: params.eta || "",
          pickupTime: params.pickupTime || "",
          customerName,
          gender,
          mobile,
          email,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSaved(true);
      } else {
        setError(data.error || "Failed to save booking");
      }
    } catch (err) {
      setError("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  }

  function backHome() {
    router.push("/");
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 80px)', background: '#f8faf9', padding: '40px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card animate-fade-in" style={{ maxWidth: '600px', width: '100%', padding: '40px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ 
            width: '80px', 
            height: '80px', 
            background: 'linear-gradient(135deg, #1a7f5a 0%, #2db87d 100%)', 
            borderRadius: '50%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            margin: '0 auto 20px',
            fontSize: '2.5rem'
          }}>
            {VEHICLE_ICONS[params.vehicle] || "🚗"}
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1a1a1a', marginBottom: '8px' }}>
            Booking Confirmation
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.95rem' }}>
            Review your booking details and confirm to save
          </p>
        </div>

        {/* Booking Details */}
        <div style={{ background: '#f8faf9', borderRadius: '16px', padding: '24px', marginBottom: '24px' }}>
          <div className="info-row">
            <span className="info-label">Booking Type</span>
            <span className="info-value" style={{ textTransform: 'capitalize' }}>
              {params.type === 'instant' ? '⚡ Instant' : '📅 Scheduled'}
            </span>
          </div>
          <div className="info-row">
            <span className="info-label">📍 Pickup Location</span>
            <span className="info-value">{params.pickup || "--"}</span>
          </div>
          {/* Company name moved below contact details */}
          {params.pickupTime && (
            <div className="info-row">
              <span className="info-label">🕐 Pickup Time</span>
              <span className="info-value">{params.pickupTime}</span>
            </div>
          )}
          <div className="info-row">
            <span className="info-label">📍 Drop Location</span>
            <span className="info-value">{params.drop || "--"}</span>
          </div>
          <div className="info-row">
            <span className="info-label">🚗 Vehicle</span>
            <span className="info-value" style={{ textTransform: 'capitalize' }}>
              {VEHICLE_ICONS[params.vehicle]} {params.vehicle || "--"}
            </span>
          </div>
          <div className="info-row">
            <span className="info-label">⏱️ Estimated Time</span>
            <span className="info-value">{params.eta || "--"}</span>
          </div>
        </div>

        {/* Traveller Contact Details */}
          <div style={{ background: '#fff', borderRadius: '8px', padding: '20px', marginBottom: '24px', border: '1px solid #eef2f7' }}>
          <h3 style={{ marginBottom: 12, fontSize: '1rem', fontWeight: 700 }}>Traveller Contact Details</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="info-label">Full Name</label>
              <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="form-input" placeholder="Full name" style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #e5e7eb' }} />
            </div>
            <div>
              <label className="info-label">Gender</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)} className="form-input" style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #e5e7eb' }}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="info-label">Mobile No.</label>
              <input value={mobile} onChange={(e) => setMobile(e.target.value)} className="form-input" placeholder="e.g. +91 - 9876543210" style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #e5e7eb' }} />
            </div>
            <div>
              <label className="info-label">Email ID</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} className="form-input" placeholder="you@example.com" style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #e5e7eb' }} />
            </div>
          </div>

          {/* Company name placed below contact inputs */}
          <div style={{ marginTop: 12 }}>
            <label className="info-label">🏢 Company Name</label>
            <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Enter company name" className="form-input" style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #e5e7eb', width: '100%', marginTop: 8 }} />
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-message animate-fade-in" style={{ marginBottom: '24px' }}>
            ⚠️ {error}
          </div>
        )}

        {/* Success Message */}
        {saved && (
          <div className="success-message animate-fade-in" style={{ marginBottom: '24px' }}>
            <span style={{ fontSize: '1.5rem' }}>✅</span>
            <div>
              <div style={{ fontWeight: 600 }}>Booking saved successfully!</div>
              <div style={{ fontSize: '0.9rem', marginTop: '4px' }}>Our driver will contact you soon.</div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          {!saved && (
            <button
              onClick={saveBooking}
              disabled={loading}
              className="btn-primary"
              style={{ flex: 1, minWidth: '150px' }}
            >
              {loading ? "Saving..." : "✓ Confirm Booking"}
            </button>
          )}
          <button 
            onClick={backHome} 
            className="btn-secondary"
            style={{ flex: saved ? 1 : 'none', minWidth: '150px' }}
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ConfirmPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: 'calc(100vh - 80px)', background: '#f8faf9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><p>Loading...</p></div>}>
      <ConfirmPageContent />
    </Suspense>
  );
}