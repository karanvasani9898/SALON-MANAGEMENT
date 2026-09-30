import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import Services from "./Services";
import "./Appointment.css";

export default function Appointment() {
  const { user } = useAuth();
  
  // Wizard Step State (1: Service, 2: Barber, 3: Date & Slot, 4: Confirmation)
  const [step, setStep] = useState(1);
  
  // Selection States
  const [selectedService, setSelectedService] = useState(null);
  const [selectedBarber, setSelectedBarber] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [notes, setNotes] = useState("");
  
  // Data States
  const [barbers, setBarbers] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingBarbers, setLoadingBarbers] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [slotMessage, setSlotMessage] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState("");

  // Fetch Barbers on Step 2
  useEffect(() => {
    if (step === 2) {
      fetchBarbers();
    }
  }, [step]);

  // Fetch Slots when Barber or Date changes in Step 3
  useEffect(() => {
    if (step === 3 && selectedBarber && selectedDate) {
      fetchSlots();
    }
  }, [step, selectedBarber, selectedDate]);

  const fetchBarbers = async () => {
    try {
      setLoadingBarbers(true);
      const res = await axios.get("http://localhost:5001/api/users/barbers", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      if (res.data.success) {
        setBarbers(res.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch barbers", err);
    } finally {
      setLoadingBarbers(false);
    }
  };

  const fetchSlots = async () => {
    try {
      setLoadingSlots(true);
      setSlotMessage("");
      const res = await axios.get("http://localhost:5001/api/appointments/available-slots", {
        params: { barberId: selectedBarber._id, date: selectedDate },
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      if (res.data.success) {
        setAvailableSlots(res.data.data || []);
        if (res.data.message) {
          setSlotMessage(res.data.message);
        }
      }
    } catch (err) {
      console.error("Failed to fetch available slots", err);
      setSlotMessage("Error fetching slots for selected date.");
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleServiceSelect = (service) => {
    setSelectedService(service);
    setStep(2);
  };

  const handleBarberSelect = (barber) => {
    setSelectedBarber(barber);
    // Default to tomorrow's date if not set
    if (!selectedDate) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setSelectedDate(tomorrow.toISOString().split("T")[0]);
    }
    setStep(3);
  };

  const handleConfirmBooking = async () => {
    if (!selectedService || !selectedBarber || !selectedDate || !selectedSlot) {
      setBookingError("Please complete all reservation steps.");
      return;
    }

    try {
      setBookingLoading(true);
      setBookingError("");
      const token = localStorage.getItem("token");
      const payload = {
        service: selectedService._id,
        barber: selectedBarber._id,
        date: selectedDate,
        timeSlot: selectedSlot,
        notes
      };

      const res = await axios.post("http://localhost:5001/api/appointments", payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setBookingSuccess(true);
        setStep(4);
      }
    } catch (err) {
      setBookingError(err.response?.data?.message || "Failed to place reservation. Try again.");
    } finally {
      setBookingLoading(false);
    }
  };

  const resetWizard = () => {
    setStep(1);
    setSelectedService(null);
    setSelectedBarber(null);
    setSelectedDate("");
    setSelectedSlot("");
    setNotes("");
    setBookingSuccess(false);
    setBookingError("");
  };

  // Get Today's Date String (YYYY-MM-DD) for date picker minimum
  const minDateStr = new Date().toISOString().split("T")[0];

  return (
    <div className="booking-wizard-container">
      {/* Wizard Header Progress Bar */}
      <div className="wizard-progress-card">
        <h2 className="wizard-title">✂️ Online Barber Reservation Wizard</h2>
        <div className="wizard-steps-indicator">
          <div className={`step-item ${step >= 1 ? "active" : ""} ${step > 1 ? "completed" : ""}`}>
            <div className="step-number">{step > 1 ? "✓" : "1"}</div>
            <span className="step-label">Select Service</span>
          </div>
          <div className="step-line"></div>
          <div className={`step-item ${step >= 2 ? "active" : ""} ${step > 2 ? "completed" : ""}`}>
            <div className="step-number">{step > 2 ? "✓" : "2"}</div>
            <span className="step-label">Choose Stylist</span>
          </div>
          <div className="step-line"></div>
          <div className={`step-item ${step >= 3 ? "active" : ""} ${step > 3 ? "completed" : ""}`}>
            <div className="step-number">{step > 3 ? "✓" : "3"}</div>
            <span className="step-label">Date & Time Slot</span>
          </div>
          <div className="step-line"></div>
          <div className={`step-item ${step >= 4 ? "active" : ""}`}>
            <div className="step-number">4</div>
            <span className="step-label">Confirmation</span>
          </div>
        </div>
      </div>

      {/* Step Content */}
      <div className="wizard-content-card">
        {/* STEP 1: SERVICE DISCOVERY & SELECTION */}
        {step === 1 && (
          <div>
            <Services onSelectService={handleServiceSelect} />
          </div>
        )}

        {/* STEP 2: STYLIST / BARBER SELECTION */}
        {step === 2 && (
          <div className="step-container">
            <div className="step-header">
              <button className="back-btn" onClick={() => setStep(1)}>← Back to Services</button>
              <h3>Selected Treatment: <span className="highlight-text">{selectedService?.name}</span></h3>
              <p>Choose an expert barber for your treatment.</p>
            </div>

            {loadingBarbers ? (
              <div className="wizard-loading">Fetching available barbers...</div>
            ) : barbers.length === 0 ? (
              <div className="wizard-empty">No barbers currently available.</div>
            ) : (
              <div className="barbers-grid">
                {barbers.map((barber) => (
                  <div 
                    key={barber._id} 
                    className={`barber-card ${selectedBarber?._id === barber._id ? "selected" : ""}`}
                    onClick={() => handleBarberSelect(barber)}
                  >
                    <div className="barber-avatar">👤</div>
                    <div className="barber-info">
                      <h4>{barber.name}</h4>
                      <p className="barber-role">Barber Specialist</p>
                      <div className="specializations-tags">
                        {barber.specializations && barber.specializations.length > 0 ? (
                          barber.specializations.map((spec, i) => (
                            <span key={i} className="spec-tag">{spec}</span>
                          ))
                        ) : (
                          <span className="spec-tag">Hair & Beard</span>
                        )}
                      </div>
                    </div>
                    <button className="select-barber-btn">Select Stylist ➔</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 3: DATE & TIME SLOT ALLOCATION GRID */}
        {step === 3 && (
          <div className="step-container">
            <div className="step-header">
              <button className="back-btn" onClick={() => setStep(2)}>← Back to Stylist</button>
              <h3>Schedule Slot with <span className="highlight-text">{selectedBarber?.name}</span></h3>
              <p>Treatment: {selectedService?.name} (${selectedService?.price.toFixed(2)}, {selectedService?.duration} mins)</p>
            </div>

            <div className="date-picker-section">
              <label htmlFor="appointment-date" className="field-label">Select Date:</label>
              <input
                id="appointment-date"
                type="date"
                min={minDateStr}
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedSlot("");
                }}
                className="date-input"
              />
            </div>

            {/* Time Slot Schedule Grid */}
            <div className="schedule-grid-container">
              <h4 className="grid-subtitle">Available Time Slots for {selectedDate}</h4>
              
              {loadingSlots ? (
                <div className="wizard-loading">Checking live stylist schedule...</div>
              ) : slotMessage ? (
                <div className="slot-message-alert">{slotMessage}</div>
              ) : availableSlots.length === 0 ? (
                <div className="wizard-empty">No time slots configured for this date.</div>
              ) : (
                <div className="time-slots-grid">
                  {availableSlots.map((slot, index) => (
                    <button
                      key={index}
                      disabled={!slot.available}
                      className={`slot-btn ${slot.available ? "available" : "unavailable"} ${selectedSlot === slot.time ? "selected" : ""}`}
                      onClick={() => setSelectedSlot(slot.time)}
                    >
                      {slot.time}
                      <span className="slot-status">{slot.available ? "Available" : "Booked"}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="notes-section">
              <label htmlFor="appointment-notes" className="field-label">Special Notes / Instructions (Optional):</label>
              <textarea
                id="appointment-notes"
                rows="3"
                placeholder="Any special requests or preferences..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="notes-textarea"
              ></textarea>
            </div>

            {bookingError && <div className="wizard-error">{bookingError}</div>}

            <div className="step-actions">
              <button
                disabled={!selectedSlot || bookingLoading}
                className="proceed-booking-btn"
                onClick={handleConfirmBooking}
              >
                {bookingLoading ? "Confirming Reservation..." : "Confirm & Book Appointment ➔"}
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: RESERVATION CONFIRMATION */}
        {step === 4 && (
          <div className="step-container confirmation-container">
            <div className="success-icon">🎉</div>
            <h2>Reservation Confirmed!</h2>
            <p>Your appointment has been successfully booked with our salon team.</p>

            <div className="reservation-summary-card">
              <h3>Reservation Details</h3>
              <div className="summary-row">
                <span>Customer:</span>
                <strong>{user?.name} ({user?.email})</strong>
              </div>
              <div className="summary-row">
                <span>Service:</span>
                <strong>{selectedService?.name}</strong>
              </div>
              <div className="summary-row">
                <span>Stylist / Barber:</span>
                <strong>{selectedBarber?.name}</strong>
              </div>
              <div className="summary-row">
                <span>Date & Time:</span>
                <strong>{selectedDate} at {selectedSlot}</strong>
              </div>
              <div className="summary-row">
                <span>Total Amount:</span>
                <strong className="summary-price">${selectedService?.price.toFixed(2)}</strong>
              </div>
              {notes && (
                <div className="summary-row">
                  <span>Notes:</span>
                  <i>{notes}</i>
                </div>
              )}
            </div>

            <button className="reset-wizard-btn" onClick={resetWizard}>
              Book Another Appointment
            </button>
          </div>
        )}
      </div>
    </div>
  );
}