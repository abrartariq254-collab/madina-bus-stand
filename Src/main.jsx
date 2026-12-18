import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { BusFront, CalendarDays, MapPin, Ticket, ShieldCheck, Phone, Menu, X } from "lucide-react";
import { supabase } from "./supabase";
import "./style.css";

const today = new Date().toISOString().slice(0, 10);

function App() {
  const [date, setDate] = useState(today);
  const [direction, setDirection] = useState("Burewala");
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [seats, setSeats] = useState([]);
  const [taken, setTaken] = useState([]);
  const [chosen, setChosen] = useState([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [menu, setMenu] = useState(false);

  const from = direction;
  const to = direction === "Burewala" ? "Multan High Court" : "Burewala";

  async function searchTrips() {
    if (!supabase) { setMessage("Add your Supabase URL and publishable key in the .env file first."); return; }
    setLoading(true); setMessage(""); setSelectedTrip(null); setChosen([]);
    const { data, error } = await supabase.from("trips")
      .select("id, travel_date, departure_time, fare, status, buses(bus_name), routes(from_city,to_city)")
      .eq("travel_date", date).eq("status", "open")
      .eq("routes.from_city", from).eq("routes.to_city", to)
      .order("departure_time");
    if (error) setMessage(error.message);
    else setTrips(data || []);
    setLoading(false);
  }

  async function openTrip(trip) {
    setSelectedTrip(trip); setChosen([]); setMessage(""); setLoading(true);
    const { data: bus, error: busError } = await supabase.from("buses").select("id").eq("bus_name", trip.buses.bus_name).single();
    if (busError) { setMessage(busError.message); setLoading(false); return; }
    const { data: seatData, error: seatError } = await supabase.from("bus_seats")
      .select("id,seat_number,is_foldable,seat_side,seat_row,seat_position")
      .eq("bus_id", bus.id).order("seat_number");
    if (seatError) { setMessage(seatError.message); setLoading(false); return; }
    const { data: booked, error: bookedError } = await supabase.from("booking_seats").select("seat_id").eq("trip_id", trip.id);
    if (bookedError) { setMessage(bookedError.message); setLoading(false); return; }
    setSeats(seatData || []); setTaken((booked || []).map(x => x.seat_id)); setLoading(false);
  }

  function toggleSeat(id) {
    if (taken.includes(id)) return;
    setChosen(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);
  }

  async function book() {
    if (!selectedTrip || !name.trim() || !phone.trim() || chosen.length === 0) {
      setMessage("Enter your name and phone number, then select at least one seat."); return;
    }
    setLoading(true); setMessage("");
    const { data, error } = await supabase.rpc("book_bus_seats", {
      p_trip_id: selectedTrip.id, p_passenger_name: name.trim(),
      p_passenger_phone: phone.trim(), p_seat_ids: chosen
    });
    if (error) setMessage(error.message);
    else {
      const result = Array.isArray(data) ? data[0] : data;
      setMessage(`Booking request created. Ticket: ${result?.ticket_number || "Please contact the counter to confirm."} Status: Pending.`);
      setChosen([]); await openTrip(selectedTrip);
    }
    setLoading(false);
  }

  async function sendPrivateRequest(e) {
    e.preventDefault(); setMessage("");
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());
    payload.passenger_count = payload.passenger_count ? Number(payload.passenger_count) : null;
    payload.ac_required = payload.ac_required === "yes";
    const { error } = await supabase.from("private_trip_requests").insert(payload);
    setMessage(error ? error.message : "Your private trip request has been sent. Our team will contact you.");
    if (!error) e.currentTarget.reset();
  }

  const sortedSeats = useMemo(() => seats, [seats]);

  return <div>
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-icon"><BusFront size={24}/></span><span>Madina <b>Bus Stand</b><small>BUREWALA • PAKISTAN</small></span></a>
      <button className="menu-btn" onClick={() => setMenu(!menu)} aria-label="Menu">{menu ? <X/> : <Menu/>}</button>
      <nav className={menu ? "nav open" : "nav"}>
        <a href="#book" onClick={() => setMenu(false)}>Book a Seat</a><a href="#private" onClick={() => setMenu(false)}>Private Trips</a><a href="#contact" onClick={() => setMenu(false)}>Contact</a><a className="admin-link" href="/admin">Admin Login</a>
      </nav>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span/> DAILY COASTER SERVICE</div>
          <h1>Your journey.<br/><em>Made simple.</em></h1>
          <p>Book your seat online for a comfortable journey between Burewala and Multan High Court.</p>
          <a className="primary-btn" href="#book"><Ticket size={18}/> Book your ticket</a>
          <div className="trust"><ShieldCheck size={17}/> Simple booking • Seat selection • Ticket reference</div>
        </div>
        <div className="hero-art"><div className="sun"></div><div className="road"></div><div className="bus-illustration"><BusFront size={128} strokeWidth={1.1}/><span>MADE FOR THE JOURNEY</span></div><div className="route-chip"><MapPin size={15}/> Burewala ↔ Multan</div></div>
      </section>

      <section className="booking-section" id="book">
        <div className="section-heading"><div><div className="eyebrow">ONLINE RESERVATION</div><h2>Book your seat</h2></div><span className="live"><i/> Seat availability from database</span></div>
        <div className="search-panel">
          <label><span><MapPin size={16}/> From</span><select value={direction} onChange={e => setDirection(e.target.value)}><option>Burewala</option><option>Multan High Court</option></select></label>
          <label><span><MapPin size={16}/> To</span><input value={to} readOnly/></label>
          <label><span><CalendarDays size={16}/> Travel date</span><input type="date" min={today} value={date} onChange={e => setDate(e.target.value)}/></label>
          <button className="primary-btn search-btn" onClick={searchTrips} disabled={loading}>{loading ? "Loading…" : "Search buses"}</button>
        </div>
        {message && <div className="notice">{message}</div>}
        {trips.length > 0 && <div className="trip-list">{trips.map(t => <article className="trip-card" key={t.id}><div className="trip-icon"><BusFront/></div><div className="trip-info"><b>{t.buses?.bus_name || "Coaster"}</b><span>{t.routes?.from_city} → {t.routes?.to_city}</span></div><div className="trip-time">{String(t.departure_time).slice(0,5)}<small>Departure</small></div><div className="trip-fare">{t.fare == null ? "Fare not set" : `PKR ${t.fare}`}<small>Per seat</small></div><button className="outline-btn" onClick={() => openTrip(t)}>Choose seats</button></article>)}</div>}
        {trips.length === 0 && !loading && <p className="helper">Choose your route and travel date, then search for available trips.</p>}
        {selectedTrip && <div className="seat-area">
          <div className="seat-title"><div><h3>Select your seats</h3><p>{selectedTrip.buses?.bus_name} • {selectedTrip.departure_time.slice(0,5)}</p></div><span className="legend"><i className="available"/> Available <i className="occupied"/> Booked <i className="selected"/> Selected</span></div>
          <div className="seat-grid">{sortedSeats.map(s => <button key={s.id} disabled={taken.includes(s.id)} onClick={() => toggleSeat(s.id)} className={`seat ${taken.includes(s.id) ? "occupied" : chosen.includes(s.id) ? "selected" : ""}`}>{s.seat_number}</button>)}</div>
          <div className="passenger-form"><h3>Passenger details</h3><div className="form-row"><input placeholder="Passenger full name" value={name} onChange={e => setName(e.target.value)}/><input placeholder="Mobile number" value={phone} onChange={e => setPhone(e.target.value)}/></div><div className="confirm-row"><span>{chosen.length} seat(s) selected</span><button className="primary-btn" disabled={loading || !chosen.length} onClick={book}>{loading ? "Processing…" : "Request booking"}</button></div><small>Booking requests are pending until confirmed by the bus stand.</small></div>
        </div>}
      </section>

      <section className="private-section" id="private">
        <div><div className="eyebrow">GROUP TRAVEL</div><h2>Planning a wedding or private trip?</h2><p>Tell us about your journey and our team will get back to you with availability and details.</p></div>
        <form className="private-form" onSubmit={sendPrivateRequest}>
          <input name="customer_name" placeholder="Your name" required/><input name="phone" placeholder="Phone number" required/><input name="pickup_location" placeholder="Pickup location"/><input name="destination" placeholder="Destination"/><input name="travel_date" type="date" min={today}/><input name="passenger_count" type="number" min="1" placeholder="Number of passengers"/><select name="ac_required"><option value="no">Non-AC preferred</option><option value="yes">AC required</option></select><input name="duration" placeholder="Trip duration (e.g. 1 day)"/><textarea name="notes" placeholder="Additional details"></textarea><button className="primary-btn" type="submit">Send trip request</button>
        </form>
      </section>
      <section className="contact" id="contact"><div><div className="eyebrow">WE ARE HERE TO HELP</div><h2>Madina Bus Stand</h2><p>Burewala, Punjab, Pakistan</p></div><a href="tel:" className="contact-phone"><Phone/> Contact the bus stand</a></section>
    </main>
    <footer><span>© {new Date().getFullYear()} Madina Bus Stand</span><span>Burewala ↔ Multan High Court</span></footer>
  </div>;
}

createRoot(document.getElementById("root")).render(<App/>);
