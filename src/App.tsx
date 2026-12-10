import { useEffect, useState, type FormEvent, type CSSProperties } from "react";
import { supabase } from "./lib/supabase";
import "./App.css";
import LocationPicker, {
  type SelectedLocation,
} from "./components/LocationPicker";

type Vehicle = {
  id: string;
  name: string;
  description: string | null;
  seating_capacity: number;
  luggage_capacity: string | null;
  image_url: string | null;
  rate_per_km_inr: number | null;
  minimum_fare_inr: number | null;
};

function App() {

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroScroll, setHeroScroll] = useState(0);
  const [error, setError] = useState("");
  const [tripKind, setTripKind] = useState("one_way");
  const [submitting, setSubmitting] = useState(false);
const [bookingMessage, setBookingMessage] = useState("");
  const [selectedPickupDate, setSelectedPickupDate] = useState("");
const [selectedPickupTime, setSelectedPickupTime] = useState("");

const [selectedPickupLocation, setSelectedPickupLocation] =
  useState<SelectedLocation | null>(null);

const [selectedDestinationLocation, setSelectedDestinationLocation] =
  useState<SelectedLocation | null>(null);


  useEffect(() => {
    const onScroll = () => setHeroScroll(Math.min(window.scrollY * 0.12, 48));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -45px 0px" });

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    async function loadVehicles() {
      const { data, error } = await supabase
        .from("vehicles")
        .select(
          "id, name, description, seating_capacity, luggage_capacity, image_url, rate_per_km_inr, minimum_fare_inr"
        )
        .eq("is_active", true)
        .order("created_at", { ascending: true });

      if (error) {
        console.error("Vehicle loading failed:", error.message);
        setError("We couldn't load vehicle details. Please try again.");
      } else {
        setVehicles(data ?? []);
      }

      setLoading(false);
    }

    void loadVehicles();
  }, []);

  if (window.location.pathname === "/owner") {
  return <OwnerGate />;
}

  return (
    <main>
      <header className="site-header nature-header">
        <a className="brand" href="#home" aria-label="Mathrushree Tours and Travels home">
          <span className="brand-mark">M</span>
          <span><strong>Mathrushree</strong><small>TOURS &amp; TRAVELS</small></span>
        </a>
        <button className="mobile-menu-toggle" type="button"
          aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)}>
          <span /><span /><span />
        </button>
        <nav className={mobileMenuOpen ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
          <a href="#home" onClick={() => setMobileMenuOpen(false)}>Home</a>
          <a href="#destinations" onClick={() => setMobileMenuOpen(false)}>Destinations</a>
          <a href="#vehicles" onClick={() => setMobileMenuOpen(false)}>Our Vehicle</a>
          <a href="#booking" onClick={() => setMobileMenuOpen(false)}>Plan a Trip</a>
          <a href="#track-booking" onClick={() => setMobileMenuOpen(false)}>Track Booking</a>
        </nav>
        <a className="header-action" href="#booking"><span aria-hidden="true">↗</span> Book Your Journey</a>
      </header>

      <section className="hero nature-hero" id="home" style={{ "--hero-shift": `${heroScroll}px` } as CSSProperties & { "--hero-shift": string }}>


  <div className="hero-content">
    <a className="brand hero-brand" href="#home">
      <span className="brand-mark">M</span>
      <span>
        <strong>Mathrushree</strong>
        <small>TOURS &amp; TRAVELS</small>
      </span>
    </a>

    <p className="eyebrow">YOUR JOURNEY, OUR RESPONSIBILITY</p>

    <h1 className="hero-brand-title">
      MATHRUSHREE TOURS &amp; TRAVELS
    </h1>

    <div className="hero-contact">
      <p className="hero-contact-name">PROP: Hemanth Kumar</p>
      <a href="tel:+917338506960" className="hero-phone">
        CONTACT: +91 7338506960
      </a>
    </div>

    <p className="hero-description">
      From Southwest Karnataka to destinations across India,
      plan your next journey with confidence.
    </p>

    <a className="primary-button" href="#booking">
      Plan Your Trip <span>→</span>
    </a>

    <p className="hero-note">
      Local travel · Outstation journeys · Advance booking
    </p>
  </div>

  <div className="hero-caption">
    <span>01 / THE JOURNEY BEGINS</span>
    <span>Southwest Karnataka · India</span>
  </div>
</section>

      <section className="intro section" id="vehicles" data-reveal>
        <div>
          <p className="eyebrow">TRAVEL AT YOUR PACE</p>
          <h2>Travel comfortably.<br />Explore freely.</h2>
        </div>

        <div className="intro-copy">
          <p>
            Whether it is a local journey, an outstation trip or
            a longer journey across states, start with your route
            and travel dates.
          </p>
          <p className="muted">
            Vehicle details and final fares are confirmed by the owner.
          </p>
        </div>
      </section>

      <section className="destinations-section section" id="destinations" data-reveal>
        <div className="destination-heading" data-reveal>
          <div><p className="eyebrow">THE LANDSCAPES AWAIT</p><h2>Find your way<br />to somewhere beautiful.</h2></div>
          <p className="destination-intro">From mist-covered hills to heritage towns, discover the places that make Karnataka worth exploring.</p>
        </div>
        <div className="destination-grid">
          <a className="destination-card destination-coorg" data-reveal href="#booking"><span className="destination-index">01 / HILL COUNTRY</span><span className="destination-copy"><strong>Coorg</strong><small>Rain-washed roads · Coffee estates</small></span><span className="destination-arrow">↗</span></a>
          <a className="destination-card destination-jog" data-reveal href="#booking"><span className="destination-index">02 / WATER &amp; WILDERNESS</span><span className="destination-copy"><strong>Jog Falls</strong><small>Waterfalls · Western Ghats</small></span><span className="destination-arrow">↗</span></a>
          <a className="destination-card destination-hampi" data-reveal href="#booking"><span className="destination-index">03 / LIVING HERITAGE</span><span className="destination-copy"><strong>Hampi</strong><small>Ancient ruins · Open landscapes</small></span><span className="destination-arrow">↗</span></a>
          <a className="destination-card destination-chikmagalur" data-reveal href="#booking"><span className="destination-index">04 / MOUNTAIN ESCAPE</span><span className="destination-copy"><strong>Chikmagalur</strong><small>Green peaks · Quiet drives</small></span><span className="destination-arrow">↗</span></a>
        </div>
        <div className="destination-footnote" data-reveal>
          <span>CURATED ROUTES · SOUTHWEST KARNATAKA</span>
          <span className="destination-photo-credits">Photography: <a href="https://commons.wikimedia.org/wiki/File:Coorg_view.jpg" target="_blank" rel="noreferrer">Coorg</a> · <a href="https://commons.wikimedia.org/wiki/Category:Jog_Falls" target="_blank" rel="noreferrer">Jog Falls</a> · <a href="https://commons.wikimedia.org/wiki/File:Virupaksha_Temple_and_Chariot_at_Hampi.jpg" target="_blank" rel="noreferrer">Hampi</a> · <a href="https://commons.wikimedia.org/wiki/File:Coffee_plantation_of_Chikkamagaluru.jpg" target="_blank" rel="noreferrer">Chikmagalur</a></span>
        </div>
      </section>

      <section className="fleet section" data-reveal>
        <div className="section-heading">
          <p className="eyebrow">OUR VEHICLE</p>
          <h2>Choose your journey.</h2>
        </div>

        {loading && (
          <p role="status">Loading available vehicles...</p>
        )}

        {error && (
          <div className="notice" role="alert">
            <p>{error}</p>
            <button
              className="retry-button"
              onClick={() => window.location.reload()}
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && vehicles.length === 0 && (
          <p>No active vehicles are listed at the moment.</p>
        )}

        <div className="vehicle-grid">
          {vehicles.map((vehicle) => (
  <article className="vehicle-card" key={vehicle.id} data-reveal>
<div className="vehicle-image-wrap">
  <div className="vehicle-image-blur" />
  <img
    className="vehicle-image"
    src="/innova.jpeg"
    alt="Toyota Innova Type 2, 2.4 V"
    loading="lazy"
  />
</div>


<div className="vehicle-details">
  <div className="vehicle-brand">
    <span className="toyota-logo" role="img" aria-label="Toyota">
      <img src="/toyota-7.svg" alt="Toyota emblem" />
    </span>
    <span className="vehicle-model">
      Innova Type 2 · 2.4 V
    </span>
  </div>

  <p className="eyebrow">AVAILABLE ON REQUEST</p>

  <h3>{vehicle.name}</h3>

  <p>
    {vehicle.description ??
      "Comfortable and reliable travel for local, outstation and long-distance journeys."}
  </p>

  <div className="vehicle-specs">
    <span>{vehicle.seating_capacity} passengers</span>
    {vehicle.luggage_capacity && (
      <span>{vehicle.luggage_capacity} luggage</span>
    )}
  </div>

  <div className="vehicle-registration">
    <span>VEHICLE REGISTRATION</span>
    <strong>KA06C1551</strong>
  </div>

  <p className="fare-label">
    {vehicle.rate_per_km_inr !== null
      ? `₹${vehicle.rate_per_km_inr}/km`
      : "Fare confirmed on request"}
  </p>

  <a className="vehicle-action" href="#booking">
    Plan a trip <span>→</span>
  </a>
</div>

            </article>
          ))}
        </div>
      </section>


<section className="reasons-section" id="mathrushree-difference" aria-labelledby="difference-title">
  <div className="reasons-inner">
    <div className="reasons-title" data-reveal>
      <p className="eyebrow">MORE THAN A RIDE · A PROMISE ON EVERY JOURNEY</p>
      <h2 id="difference-title">The road is yours.<br /><em>We take care of the rest.</em></h2>
      <p className="reasons-lead">From the first conversation to the final drop-off, every detail is handled with care.</p>
      <a className="reasons-cta" href="#booking">Plan with confidence <span aria-hidden="true">↗</span></a>
    </div>
    <div className="reason-item" data-reveal><span>01 / YOUR JOURNEY, HEARD</span><strong>Plans that start with you.</strong><p>Your route, timing and travel needs are discussed personally — not treated like just another booking.</p></div>
    <div className="reason-item" data-reveal><span>02 / COMFORT THAT MATTERS</span><strong>Room to travel easy.</strong><p>A dedicated, comfortable Innova for local journeys, family outings and longer road trips.</p></div>
    <div className="reason-item" data-reveal><span>03 / NO LAST-MINUTE SURPRISES</span><strong>Clarity before confirmation.</strong><p>Availability, trip details and the final fare are discussed with you before your journey is confirmed.</p></div>
  </div>
  <div className="reasons-signoff" data-reveal><span>THE MATHRUSHREE WAY</span><span>Thoughtful travel. Every kilometre.</span></div>
</section>

<section className="booking section nature-booking" id="booking">
  <p className="eyebrow">START PLANNING</p>
  <h2>Where will you go next?</h2>
  <p className="booking-intro">
    Share your travel details. Our team will review your request
    and confirm availability and the final fare.
  </p>

  <form
    className="booking-form booking-form-card"


onSubmit={async (event) => {
      event.preventDefault();
      if (submitting) return;

      const form = event.currentTarget;
      const values = new FormData(form);
      const customerName = String(values.get("customer_name") ?? "").trim();
      const vehicleId = String(values.get("vehicle_id") ?? "");
      const customerPhone = String(values.get("customer_phone") ?? "").replace(/\D/g, "");
      const customerEmail = String(values.get("customer_email") ?? "").trim();
      const pickupLocation = String(values.get("pickup_location") ?? "").trim();
      const destination = String(values.get("destination") ?? "").trim();
      const selectedTripKind = String(values.get("trip_kind") ?? "");
      const startDate = String(values.get("start_date") ?? "");
      const startTime = String(values.get("start_time") ?? "");
      const returnDateTime = String(values.get("return_datetime") ?? "");
      const endDate = String(values.get("end_date") ?? "");
      const endTime = String(values.get("end_time") ?? "");
      const passengers = Number(values.get("passengers"));
      const customerNotes = String(values.get("customer_notes") ?? "").trim();

      if (
        !customerName ||
        !vehicleId ||
        !/^[6-9]\d{9}$/.test(customerPhone) ||
        !pickupLocation ||
        !destination ||
        !selectedPickupLocation ||
        !selectedDestinationLocation ||
        !["one_way", "round_trip", "local_rental"].includes(selectedTripKind) ||
        !startDate ||
        !startTime ||
        !Number.isInteger(passengers) ||
        passengers < 1 ||
        passengers > 6
      ) {
        setBookingMessage("Please check all required fields and confirm both map locations.");
        return;
      }

      const startAt = new Date(`${startDate}T${startTime}`);
      if (Number.isNaN(startAt.getTime()) || startAt <= new Date()) {
        setBookingMessage("Please choose a future pickup date and time.");
        return;
      }

      const endAt =
        selectedTripKind === "round_trip"
          ? new Date(returnDateTime)
          : new Date(`${endDate}T${endTime}`);

      if (
        (selectedTripKind === "round_trip" && !returnDateTime) ||
        (selectedTripKind !== "round_trip" && (!endDate || !endTime)) ||
        Number.isNaN(endAt.getTime()) ||
        endAt <= startAt
      ) {
        setBookingMessage("The expected trip end date and time must be after pickup.");
        return;
      }

      setSubmitting(true);
      setBookingMessage("");

      try {
        const { data: bookingReference, error: bookingError } = await supabase.rpc(
          "submit_public_booking",
          {
            p_vehicle_id: vehicleId,
            p_customer_name: customerName,
            p_customer_phone: `+91${customerPhone}`,
            p_customer_email: customerEmail || null,
            p_pickup_location: pickupLocation,
            p_destination: destination,
            p_trip_kind: selectedTripKind,
            p_start_at: startAt.toISOString(),
            p_end_at: endAt.toISOString(),
            p_passengers: passengers,
            p_customer_notes: customerNotes || null,
          }
        );

        if (bookingError) throw bookingError;
        if (!bookingReference) throw new Error("The booking service returned no reference.");

        setBookingMessage(
          `Your booking request has been submitted successfully.\n\n` +
          `Booking reference: ${bookingReference}\n\n` +
          `Status: Pending owner approval.\n\n` +
          "Save this reference. You will need it along with your registered mobile number to track your booking."
        );

        form.reset();
        setSelectedPickupDate("");
        setSelectedPickupTime("");
        setTripKind("one_way");
        setSelectedPickupLocation(null);
        setSelectedDestinationLocation(null);
      } catch (error) {
        console.error("Booking submission failed:", error);
        setBookingMessage(
          error instanceof Error
            ? `Booking failed: ${error.message}`
            : "Booking failed. Please try again."
        );
      } finally {
        setSubmitting(false);
      }
    }}
  >
    <div className="form-grid">
      <label>
        Full name *
        <input name="customer_name" type="text" required maxLength={100} placeholder="Enter your name" />
      </label>


<label>
  Mobile number *
  <div className="phone-input">
    <span className="phone-prefix">+91</span>
    <input
      name="customer_phone"
      type="tel"
      required
      inputMode="numeric"
      autoComplete="tel-national"
      maxLength={10}
      pattern="[6-9][0-9]{9}"
      title="Enter a valid 10-digit Indian mobile number."
      placeholder="98765 43210"
    />
  </div>
</label>

<label>
  Select vehicle *
  <select name="vehicle_id" required defaultValue="">
    <option value="" disabled>
      Choose a vehicle
    </option>

    {vehicles.map((vehicle) => (
      <option key={vehicle.id} value={vehicle.id}>
        {vehicle.name} — {vehicle.seating_capacity} passengers
      </option>
    ))}
  </select>
</label>


      <label>
        Email address
        <input name="customer_email" type="email" maxLength={254} placeholder="you@example.com" />
      </label>


<label>
  Trip type *
  <select
    name="trip_kind"
    required
    value={tripKind}
    onChange={(event) => setTripKind(event.target.value)}
  >
    <option value="one_way">One-way</option>
    <option value="round_trip">Round trip</option>
    <option value="local_rental">Local rental</option>
  </select>
</label>


<div className="location-fields">
  <LocationPicker
    title="1. Select pickup location"
    onConfirm={(location) => {
      setSelectedPickupLocation(location);
    }}
  />

  <LocationPicker
    title="2. Select destination"
    onConfirm={(location) => {
      setSelectedDestinationLocation(location);
    }}
  />
</div>

<input
  type="hidden"
  name="pickup_location"
  value={selectedPickupLocation?.label ?? ""}
  required
/>

<input
  type="hidden"
  name="destination"
  value={selectedDestinationLocation?.label ?? ""}
  required
/>

      <label>
        Pickup date *
        <input
  name="start_date"
  type="date"
  required
  min={new Date().toLocaleDateString("en-CA")}
  value={selectedPickupDate}
  onChange={(event) => setSelectedPickupDate(event.target.value)}
/>
      </label>

      <label>
        Pickup time *
      <input
  name="start_time"
  type="time"
  required
  step={900}
  value={selectedPickupTime}
  onChange={(event) => setSelectedPickupTime(event.target.value)}
/>
      </label>


{tripKind === "round_trip" ? (
  <label>
    Return date and time *
    <input
  name="return_datetime"
  type="datetime-local"
  required
  step={900}
  min={
    selectedPickupDate
      ? `${selectedPickupDate}T${selectedPickupTime || "00:00"}`
      : new Date().toLocaleDateString("en-CA") +
        "T" +
        new Date().toTimeString().slice(0, 5)
  }
/>
  </label>
) : (
  <>
    <label>
      Expected trip end date *
     <input

  name="end_date"
  type="date"
  required
  min={selectedPickupDate || new Date().toLocaleDateString("en-CA")}
/>
    </label>

    <label>
      Expected trip end time *
      <input
  name="end_time"
  type="time"
  required
  step={900}
/>
    </label>
  </>
)}


      <label>
        Number of passengers *
        <select name="passengers" required defaultValue="1">
          <option value="1">1 passenger</option>
          <option value="2">2 passengers</option>
          <option value="3">3 passengers</option>
          <option value="4">4 passengers</option>
          <option value="5">5 passengers</option>
          <option value="6">6 passengers</option>
        </select>
      </label>
    </div>

    <label className="notes-label">
      Additional requirements
      <textarea
        name="customer_notes"
        rows={4}
        maxLength={1000}
        placeholder="Luggage, stops, special requests..."
      />
    </label>

  {bookingMessage && (
  <div className="booking-success" role="status">
    {bookingMessage}
  </div>
)}

<button
  className="primary-button booking-submit"
  type="submit"
  disabled={submitting}
>
  {submitting ? "Submitting your request..." : "Request a Booking →"}
</button>

    <p className="booking-disclaimer">
      This is a booking request, not a confirmed reservation.
      Your trip is subject to owner approval and fare confirmation.
    </p>
  </form>

  <p className="booking-contact">
    Prefer WhatsApp?{" "}
    <a
      href="https://wa.me/917338506960"
      target="_blank"
      rel="noreferrer"
    >
      Contact Mathrushree Tours &amp; Travels
    </a>
  </p>
</section>

  <BookingTracker />
      <footer className="site-footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-mark">M</span>
          <span>
            <strong>Mathrushree</strong>
            <small>TOURS &amp; TRAVELS</small>
          </span>
        </a>
        <div className="footer-contact" aria-label="Contact Mathrushree Tours and Travels">
          <a href="tel:+917338506960" aria-label="Call Mathrushree at plus 91 73385 06960">
            <span aria-hidden="true">☎</span> +91 7338506960
          </a>
          <a href="https://wa.me/917338506960" target="_blank" rel="noreferrer">
            <span aria-hidden="true">◉</span> WhatsApp
          </a>
          <a href="mailto:shreemathrushreetravels@gmail.com">
            <span aria-hidden="true">✉</span> shreemathrushreetravels@gmail.com
          </a>
        </div>
        <p className="footer-tagline">Travel well. Travel with confidence.</p>
        <span className="footer-copyright">© {new Date().getFullYear()} Mathrushree Tours &amp; Travels</span>
      </footer>
    </main>
  );
}

export default App;

function BookingTracker() {
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [booking, setBooking] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function trackBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setBooking(null);

    const cleanPhone = phone.replace(/\D/g, "");
    const cleanReference = reference.trim();

   const referencePattern = /^MT-[A-HJ-NP-Z2-9]{6}$/i;

if (!referencePattern.test(cleanReference)) {
  setMessage("Enter a valid reference, for example MT-8K4P2X.");
  return;
}

    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setMessage("Please enter your registered 10-digit mobile number.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.rpc(
        "get_public_booking_status",
        {
       p_public_reference: cleanReference.toUpperCase(),
          p_customer_phone: `+91${cleanPhone}`,
        }
      );

      if (error) {
        console.error("Booking lookup failed:", error.message);
        setMessage("Unable to retrieve booking details. Please try again.");
        return;
      }

      if (!data || data.length === 0) {
        setMessage(
          "No booking found. Check your booking reference and registered mobile number."
        );
        return;
      }

      setBooking(data[0]);
    } catch (error) {
      console.error("Booking tracking error:", error);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const statusLabels: Record<string, string> = {
    pending: "Pending owner approval",
    confirmed: "Booking confirmed",
    rejected: "Booking rejected",
    cancelled: "Booking cancelled",
    completed: "Trip completed",
  };

  return (
    <section className="booking-tracker section" id="track-booking">
      <p className="eyebrow">BOOKING INFORMATION</p>

      <h2>Track your journey.</h2>

      <p className="booking-intro">
        Enter your booking reference and registered mobile number
        to check your booking status.
      </p>

      <form className="booking-tracker-form" onSubmit={trackBooking}>
        <label>
          Booking reference
          <input
            type="text"
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            placeholder="Enter your booking reference"
            required
          />
        </label>

        <label>
          Registered mobile number
          <div className="phone-input">
            <span className="phone-prefix">+91</span>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={phone}
              onChange={(event) =>
                setPhone(event.target.value.replace(/\D/g, ""))
              }
              placeholder="10-digit mobile number"
              required
            />
          </div>
        </label>

        <button
          className="primary-button booking-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? "Checking..." : "Check Booking Status →"}
        </button>
      </form>

      {message && (
        <p className="booking-tracker-message" role="alert">
          {message}
        </p>
      )}

      {booking && (
        <div className="booking-tracker-result" aria-live="polite">
          <p className="eyebrow">BOOKING DETAILS</p>

          <h3>{booking.customer_name}</h3>

          <p>
            <strong>Reference:</strong> {booking.public_reference}
          </p>

          <p>
            <strong>Status:</strong>{" "}
            {statusLabels[booking.status] ?? booking.status}
          </p>

          <p>
            <strong>Pickup:</strong> {booking.pickup_location}
          </p>

          <p>
            <strong>Destination:</strong> {booking.destination}
          </p>

          <p>
            <strong>Pickup date:</strong>{" "}
            {new Date(booking.start_at).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
              timeZone: "Asia/Kolkata",
            })}
          </p>

          <p>
            <strong>Expected end:</strong>{" "}
            {new Date(booking.end_at).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
              timeZone: "Asia/Kolkata",
            })}
          </p>

          <p>
            <strong>Passengers:</strong> {booking.passengers}
          </p>
        </div>
      )}
    </section>
  );
}


function OwnerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setBusy(true);

    try {
      const { data: authData, error } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (error || !authData.user) {
        setMessage(`Sign-in failed: ${error?.message ?? "User not found."}`);
        return;
      }

      // Check whether this account belongs to a partner business.
      const businessId = authData.user.user_metadata?.business_id;

      if (typeof businessId === "string" && businessId.length > 0) {
        const { data: isAdmin, error: adminError } =
          await supabase.rpc("is_current_user_business_admin", {
            p_business_id: businessId,
          });

        if (adminError || isAdmin !== true) {
          await supabase.auth.signOut();

          setMessage(
            adminError
              ? `Partner verification failed: ${adminError.message}`
              : "This account is not authorised as a partner administrator."
          );
          return;
        }

        window.location.href = "/owner";
        return;
      }

      // Otherwise, verify platform-owner access.
      const { data, error: ownerError } = await supabase.rpc(
        "is_current_user_business_owner"
      );

      if (ownerError || data !== true) {
        await supabase.auth.signOut();

        setMessage(
          ownerError
            ? `Owner verification failed: ${ownerError.message}`
            : "This account is not registered as a platform owner or partner administrator."
        );
        return;
      }

      window.location.href = "/owner";
    } catch (error) {
      console.error("Sign-in error:", error);
      setMessage("Unable to sign in right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword() {
    setMessage("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setMessage("Enter your registered email address first.");
      return;
    }

    setBusy(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        cleanEmail,
        {
          redirectTo: `${window.location.origin}/owner`,
        }
      );

      if (error) {
        setMessage(`Password reset failed: ${error.message}`);
        return;
      }

      setMessage(
        "Password reset instructions have been sent to your registered email address."
      );
    } catch (error) {
      console.error("Password reset error:", error);
      setMessage("Unable to send the password reset email.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="owner-page">
      <section className="owner-panel">
        <p className="eyebrow">MATHRUSHREE TOURS &amp; TRAVELS</p>
        <h1>Administrator sign in</h1>
        <p>Sign in with your registered administrator account.</p>

        <form onSubmit={signIn}>
          <label>
            Email address
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          <button
            type="button"
            className="owner-secondary-button"
            onClick={() => void resetPassword()}
            disabled={busy}
          >
            Forgot password?
          </button>

          <button className="primary-button" type="submit" disabled={busy}>
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </form>

        {message && (
          <p className="owner-message owner-error" role="alert">
            {message}
          </p>
        )}

        <p className="owner-message">
          <a href="/">Return to the public website</a>
        </p>
      </section>
    </main>
  );
}


function OwnerDashboard() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadBookings() {
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase
      .from("bookings")
      .select(
  "id, public_reference, customer_name, customer_phone, pickup_location, destination, start_at, end_at, passengers, status, payment_state, turnaround_minutes"
)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(`Could not load bookings: ${error.message}`);
    } else {
      setBookings(data ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    void loadBookings();
  }, []);

  async function updateStatus(
  id: string,
  status: "confirmed" | "rejected" | "cancelled" | "completed"
) {
  setMessage("");

  const { error } = await supabase.rpc("owner_set_booking_status", {
    p_booking_id: id,
    p_status: status,
  });

  if (error) {
  console.error("Booking status update failed:", error);

  const errorText = error.message.toLowerCase();

  if (
    errorText.includes("no_overlapping_confirmed_vehicle_bookings") ||
    errorText.includes("exclusion constraint") ||
    errorText.includes("conflicting key value")
  ) {
    setMessage(
      "Booking conflict: This vehicle is already reserved for another confirmed trip during this travel period, including its turnaround time. Please check the calendar or choose another time before approving."
    );
  } else if (errorText.includes("owner access required")) {
    setMessage(
      "Access denied: Only an authorised business owner can update bookings. Please sign in again."
    );
  } else {
    setMessage(
      "We couldn't update this booking. Please check the booking calendar and try again. If the problem continues, contact technical support."
    );
  }

  return;
}
  setMessage(
    status === "confirmed"
      ? "Booking approved successfully."
      : "Booking rejected successfully."
  );

  await loadBookings();
}

  async function signOut() {
    await supabase.auth.signOut();
    window.location.href = "/owner";
  }

  const pending = bookings.filter((b) => b.status === "pending");
  const confirmed = bookings.filter((b) => b.status === "confirmed");


const [calendarMonth, setCalendarMonth] = useState(() => {
  const today = new Date();
  return new Date(today.getFullYear(), today.getMonth(), 1);
});

const monthLabel = calendarMonth.toLocaleDateString("en-IN", {
  month: "long",
  year: "numeric",
});

const calendarDays = Array.from(
  {
    length: new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth() + 1,
      0
    ).getDate(),
  },
  (_, index) =>
    new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      index + 1
    )
);

const confirmedOnDay = (day: Date) =>
  confirmed.filter((booking) => {
    const start = new Date(booking.start_at);
    const end = new Date(
  new Date(booking.end_at).getTime() +
    (booking.turnaround_minutes ?? 60) * 60 * 1000
);
    const dayStart = new Date(
      day.getFullYear(),
      day.getMonth(),
      day.getDate()
    );

    const nextDayStart = new Date(
      day.getFullYear(),
      day.getMonth(),
      day.getDate() + 1
    );

    // Show the booking on every calendar date it overlaps.
    return start < nextDayStart && end > dayStart;
  });

const previousMonth = () =>
  setCalendarMonth(
    new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth() - 1,
      1
    )
  );

const nextMonth = () =>
  setCalendarMonth(
    new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth() + 1,
      1
    )
  );

const firstWeekday = calendarDays.length
  ? calendarDays[0].getDay()
  : 0;


function getWhatsAppAcknowledgement(booking: any) {
  const phone = String(booking.customer_phone ?? "").replace(/\D/g, "");

  if (!phone) {
    return "";
  }

  const pickupDate = new Date(booking.start_at).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });

  const reference = booking.public_reference || "Not available";

  let message = "";

  if (booking.status === "confirmed") {
    message =
      `Hello ${booking.customer_name},\n\n` +
      `Your booking with Mathrushree Tours & Travels has been CONFIRMED.\n\n` +
      `Booking reference: ${reference}\n\n` +
      `Pickup: ${booking.pickup_location}\n` +
      `Destination: ${booking.destination}\n` +
      `Pickup date and time: ${pickupDate}\n` +
      `Passengers: ${booking.passengers}\n\n` +
      `Please contact us to confirm the final fare and payment details.\n\n` +
      `You can use your booking reference and registered mobile number to track your booking on our website.\n\n` +
      `Thank you for choosing Mathrushree Tours & Travels.`;

  } else if (booking.status === "rejected") {
    message =
      `Hello ${booking.customer_name},\n\n` +
      `Thank you for contacting Mathrushree Tours & Travels.\n\n` +
      `Unfortunately, we are unable to accept your booking request.\n\n` +
      `Booking reference: ${reference}\n` +
      `Route: ${booking.pickup_location} to ${booking.destination}\n` +
      `Pickup date and time: ${pickupDate}\n\n` +
      `We apologise for the inconvenience. Please contact us if you would like to discuss alternative arrangements.\n\n` +
      `Mathrushree Tours & Travels`;

  } else {
    return "";
  }

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}


  return (
    <main className="owner-page">
      <section className="owner-dashboard nature-dashboard">
       <div className="owner-brand-heading">
  <h1>Mathrushree</h1>
  <p>TOURS &amp; TRAVELS</p>
</div>

<h2 className="owner-dashboard-title">Booking Management</h2>
<p>Review requests and manage your travel schedule.</p>
<NotificationCenter />
        <div className="dashboard-metrics">
          <article><span>Total requests</span><strong>{bookings.length}</strong><small>All booking enquiries</small></article>
          <article><span>Awaiting review</span><strong>{pending.length}</strong><small>Require your attention</small></article>
          <article><span>Confirmed trips</span><strong>{confirmed.length}</strong><small>Approved journeys</small></article>
        </div>

<details className="owner-admin-tools">
  <summary>Platform Administration</summary>

  <div className="owner-admin-tools-content">
    <PartnerBusinessManagement />
    <OwnerVehicleFareSettings />
  </div>
</details>


        <div className="owner-toolbar dashboard-toolbar">
          <span>{pending.length} pending · {confirmed.length} confirmed</span>
          <div className="owner-actions">
            <button className="owner-secondary-button" onClick={() => void loadBookings()}>
              Refresh
            </button>
            <button onClick={() => void signOut()}>
              Sign out
            </button>
          </div>
        </div>

        {message && <p className="owner-message" role="status">{message}</p>}
        {loading && <p>Loading bookings...</p>}

        {!loading && bookings.length === 0 && (
          <p>No booking requests yet.</p>
        )}


<section className="owner-calendar">
  <div className="owner-calendar-header">
    <h2>Vehicle calendar</h2>
    <div className="owner-calendar-controls">
      <button
        type="button"
        className="owner-secondary-button"
        onClick={previousMonth}
      >
        Previous
      </button>
      <strong>{monthLabel}</strong>
      <button
        type="button"
        className="owner-secondary-button"
        onClick={nextMonth}
      >
        Next
      </button>
    </div>
  </div>

  <div className="owner-calendar-grid">
    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
      (day) => (
        <div className="owner-calendar-weekday" key={day}>
          {day}
        </div>
      )
    )}

    {Array.from({ length: firstWeekday }, (_, index) => (
      <div
        className="owner-calendar-empty"
        key={`empty-${index}`}
      />
    ))}

    {calendarDays.map((day) => {
      const dayBookings = confirmedOnDay(day);

      return (
        <div className="owner-calendar-day" key={day.toISOString()}>
          <strong>{day.getDate()}</strong>

          {dayBookings.map((booking) => (
            <div
              className="owner-calendar-booking"
              key={booking.id}
              title={`${booking.customer_name}: ${booking.pickup_location} to ${booking.destination}`}
            >
              {new Date(booking.start_at).toLocaleTimeString(
                "en-IN",
                { hour: "2-digit", minute: "2-digit" }
              )}
              {" · "}
              {booking.customer_name}
            </div>
          ))}
        </div>
      );
    })}
  </div>

  <p className="owner-message">
    The calendar displays confirmed bookings by pickup date.
    Vehicle turnaround time is managed separately by the database.
  </p>
</section>


        <div className="owner-booking-list">
          {bookings.map((booking) => (
            <article
  className="owner-booking-card"
  key={booking.id}
  id={`booking-${booking.id}`}
>
              <h2>{booking.customer_name}</h2>
              <p className="owner-booking-reference">
  <strong>Booking reference:</strong>{" "}
  {booking.public_reference}
</p>
              <p>
                <strong>Status:</strong> {booking.status}
                {" · "}
                <strong>Payment:</strong> {booking.payment_state}
              </p>
              <p>
                <strong>Phone:</strong> {booking.customer_phone}
              </p>
              <p>
                <strong>Route:</strong> {booking.pickup_location} → {booking.destination}
              </p>
              <p>
                <strong>Pickup:</strong> {new Date(booking.start_at).toLocaleString()}
              </p>
              <p>
                <strong>Passengers:</strong> {booking.passengers}
              </p>

              {booking.status === "pending" && (
                <div className="owner-actions">
                  <button onClick={() => void updateStatus(booking.id, "confirmed")}>
                    Approve
                  </button>
                  <button
                    className="owner-secondary-button"
                    onClick={() => void updateStatus(booking.id, "rejected")}
                  >
                    Reject
                  </button>
                </div>
              )}
              {booking.status === "confirmed" && (
  <div className="owner-actions">
    <button
      className="owner-secondary-button"
      onClick={() => {
        if (
          window.confirm(
            "Abort this trip? The booking will be marked as cancelled."
          )
        ) {
          void updateStatus(booking.id, "cancelled");
        }
      }}
    >
      Abort Trip
    </button>

    <button
      onClick={() => {
        if (
          window.confirm(
            "Mark this trip as finished? This will record it as completed."
          )
        ) {
          void updateStatus(booking.id, "completed");
        }
      }}
    >
      Finish Trip Early
    </button>
  </div>
)}

              {(booking.status === "confirmed" ||
  booking.status === "rejected") && (
  <div className="owner-actions">
    {getWhatsAppAcknowledgement(booking) ? (
      <a
        className="owner-secondary-button"
        href={getWhatsAppAcknowledgement(booking)}
        target="_blank"
        rel="noreferrer"
      >
        Prepare WhatsApp acknowledgement
      </a>
    ) : (
      <p className="owner-error">
        No valid customer phone number is available.
      </p>
    )}
  </div>
)}
            </article>
          ))}
        </div>

        <p className="owner-message">
          <a href="/">View public website</a>
        </p>
      </section>
    </main>
  );

}


function InvitationPasswordSetup() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [completed, setCompleted] = useState(false);

  async function setAccountPassword(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setMessage("");

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setBusy(true);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session) {
        setMessage(
          "Your invitation session is invalid or expired. Please open the latest invitation email."
        );
        return;
      }

      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) {
        setMessage(`Password setup failed: ${error.message}`);
        return;
      }

      setCompleted(true);
      setMessage(
        "Your password has been created successfully. You can now sign in."
      );

      await supabase.auth.signOut();
    } catch (error) {
      console.error("Password setup failed:", error);
      setMessage("Unable to set your password. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (completed) {
    return (
      <main className="owner-page">
        <section className="owner-panel">
          <p className="eyebrow">MATHRUSHREE TOURS &amp; TRAVELS</p>
          <h1>Password created</h1>
          <p>{message}</p>
          <a className="primary-button" href="/owner">
            Continue to sign in
          </a>
        </section>
      </main>
    );
  }

  return (
    <main className="owner-page">
      <section className="owner-panel">
        <p className="eyebrow">MATHRUSHREE ACCOUNT SECURITY</p>
        <h1>Set your password</h1>
        <p>
  Create or update your password for your Mathrushree account.
</p>

        <form onSubmit={setAccountPassword}>
          <label>
            New password
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          <label>
            Confirm password
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </label>

          <button
            className="primary-button"
            type="submit"
            disabled={busy}
          >
            {busy ? "Creating password..." : "Create password"}
          </button>
        </form>

        {message && (
          <p className="owner-message" role="status">
            {message}
          </p>
        )}
      </section>
    </main>
  );
}


function PartnerDashboard({ businessId }: { businessId: string }) {
  const [business, setBusiness] = useState<any>(null);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);
  const [showVehicleForm, setShowVehicleForm] = useState(false);

  const [brand, setBrand] = useState("Toyota");
  const [customBrand, setCustomBrand] = useState("");
  const [model, setModel] = useState("");
  const [registration, setRegistration] = useState("");
  const [seating, setSeating] = useState("6");
  const [luggage, setLuggage] = useState("");
  const [rate, setRate] = useState("");
  const [minimumFare, setMinimumFare] = useState("");
  const [description, setDescription] = useState("");

  const brands = [
    "Toyota",
    "Maruti Suzuki",
    "Honda",
    "Hyundai",
    "Tata Motors",
    "Mahindra",
    "Kia",
    "Renault",
    "Nissan",
    "Force Motors",
    "MG Motor",
    "Skoda",
    "Volkswagen",
    "Isuzu",
    "Other",
  ];

  async function loadDashboard() {
    setLoading(true);
    setMessage("");

    try {
      const [
        { data: businessData, error: businessError },
        { data: vehicleData, error: vehicleError },
        { data: bookingData, error: bookingError },
      ] = await Promise.all([
        supabase
          .from("travel_businesses")
          .select("id, name, slug, is_active")
          .eq("id", businessId)
          .maybeSingle(),

        supabase
          .from("vehicles")
          .select(
            "id, name, brand, model, registration_number, seating_capacity, luggage_capacity, rate_per_km_inr, minimum_fare_inr, description, is_active"
          )
          .eq("business_id", businessId)
          .order("created_at", { ascending: true }),

        supabase
          .from("bookings")
          .select(
            "id, vehicle_id, public_reference, customer_name, customer_phone, pickup_location, destination, start_at, end_at, passengers, status, payment_state, archived_at"
          )
          .eq("business_id", businessId)
          .is("archived_at", null)
          .order("created_at", { ascending: false }),
      ]);

      if (businessError) throw businessError;
      if (vehicleError) throw vehicleError;
      if (bookingError) throw bookingError;

      if (!businessData || !businessData.is_active) {
        throw new Error("Your business account is inactive or unavailable.");
      }

      setBusiness(businessData);
      setVehicles(vehicleData ?? []);
      setBookings(bookingData ?? []);
    } catch (error) {
      console.error("Partner dashboard loading failed:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load your business dashboard."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, [businessId]);

  function resetVehicleForm() {
    setEditingVehicleId(null);
    setShowVehicleForm(false);
    setBrand("Toyota");
    setCustomBrand("");
    setModel("");
    setRegistration("");
    setSeating("6");
    setLuggage("");
    setRate("");
    setMinimumFare("");
    setDescription("");
  }

  function editVehicle(vehicle: any) {
    const knownBrand = brands.includes(vehicle.brand)
      ? vehicle.brand
      : vehicle.brand
        ? "Other"
        : "Toyota";

    setEditingVehicleId(vehicle.id);
    setBrand(knownBrand);
    setCustomBrand(knownBrand === "Other" ? vehicle.brand ?? "" : "");
    setModel(vehicle.model ?? "");
    setRegistration(vehicle.registration_number ?? "");
    setSeating(String(vehicle.seating_capacity ?? 6));
    setLuggage(vehicle.luggage_capacity ?? "");
    setRate(
      vehicle.rate_per_km_inr === null
        ? ""
        : String(vehicle.rate_per_km_inr)
    );
    setMinimumFare(
      vehicle.minimum_fare_inr === null
        ? ""
        : String(vehicle.minimum_fare_inr)
    );
    setDescription(vehicle.description ?? "");
    setShowVehicleForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveVehicle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const finalBrand =
      brand === "Other" ? customBrand.trim() : brand;

    const cleanModel = model.trim();
    const cleanRegistration = registration.trim().toUpperCase();
    const seatingNumber = Number(seating);
    const rateNumber = Number(rate);
    const minimumNumber = Number(minimumFare);

    if (
      !finalBrand ||
      !cleanModel ||
      !cleanRegistration ||
      !Number.isInteger(seatingNumber) ||
      seatingNumber < 1 ||
      seatingNumber > 100 ||
      !rate.trim() ||
      !minimumFare.trim() ||
      !Number.isFinite(rateNumber) ||
      rateNumber <= 0 ||
      !Number.isFinite(minimumNumber) ||
      minimumNumber < 0
    ) {
      setMessage("Please enter valid vehicle and fare details.");
      return;
    }

    setSaving(true);

    const vehicleData = {
      business_id: businessId,
      brand: finalBrand,
      model: cleanModel,
      name: `${finalBrand} ${cleanModel}`,
      registration_number: cleanRegistration,
      seating_capacity: seatingNumber,
      luggage_capacity: luggage.trim() || null,
      rate_per_km_inr: rateNumber,
      minimum_fare_inr: minimumNumber,
      description: description.trim() || null,
    };

    try {
      const result = editingVehicleId
        ? await supabase
            .from("vehicles")
            .update(vehicleData)
            .eq("id", editingVehicleId)
            .eq("business_id", businessId)
        : await supabase
            .from("vehicles")
            .insert({
              ...vehicleData,
              is_active: true,
            });

      if (result.error) throw result.error;

      setMessage(
        editingVehicleId
          ? "Vehicle details updated successfully."
          : "Vehicle registered successfully."
      );

      resetVehicleForm();
      await loadDashboard();
    } catch (error) {
      console.error("Vehicle save failed:", error);

      setMessage(
        error instanceof Error
          ? `Vehicle could not be saved: ${error.message}`
          : "Vehicle could not be saved. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deactivateVehicle(vehicle: any) {
    const hasConfirmed = bookings.some(
      (booking) =>
        booking.status === "confirmed" &&
        booking.vehicle_id === vehicle.id
    );

    if (hasConfirmed) {
      setMessage(
        "This vehicle has confirmed bookings. Complete or cancel those bookings before deactivating it."
      );
      return;
    }

    if (
      !window.confirm(
        `Deactivate ${vehicle.name}? It will no longer be available for new bookings.`
      )
    ) {
      return;
    }

    const { error } = await supabase
      .from("vehicles")
      .update({ is_active: false })
      .eq("id", vehicle.id)
      .eq("business_id", businessId);

    if (error) {
      setMessage(`Unable to deactivate vehicle: ${error.message}`);
      return;
    }

    setMessage("Vehicle deactivated successfully.");
    await loadDashboard();
  }

  async function updateBookingStatus(
    bookingId: string,
    status: "confirmed" | "rejected" | "cancelled" | "completed"
  ) {
    const actionLabels = {
      confirmed: "approve",
      rejected: "reject",
      cancelled: "cancel",
      completed: "complete",
    };

    const { error } = await supabase.rpc("partner_set_booking_status", {
      p_booking_id: bookingId,
      p_status: status,
    });

    if (error) {
      const errorMessage = error.message.toLowerCase();

      if (
        errorMessage.includes("no_overlapping_confirmed_vehicle_bookings") ||
        errorMessage.includes("exclusion constraint") ||
        errorMessage.includes("conflicting key value")
      ) {
        alert(
          "This vehicle already has another confirmed booking during the selected dates. Choose a different vehicle or booking period."
        );
      } else {
        alert(
          `Unable to ${actionLabels[status]} booking: ${error.message}`
        );
      }

      return;
    }

    alert(`Booking ${status} successfully.`);
    await loadDashboard();
  }

  async function archiveRejectedBooking(bookingId: string) {
    const confirmed = window.confirm(
      "Archive this rejected booking? It will be removed from the active list, but its history will be retained."
    );

    if (!confirmed) return;

    const { error } = await supabase.rpc(
      "partner_archive_rejected_booking",
      {
        p_booking_id: bookingId,
      }
    );

    if (error) {
      alert(`Unable to archive booking: ${error.message}`);
      return;
    }

    alert("Rejected booking archived successfully.");
    await loadDashboard();
  }

  async function signOut() {
    await supabase.auth.signOut();
    window.location.href = "/owner";
  }

  const pending = bookings.filter((b) => b.status === "pending");
  const confirmed = bookings.filter((b) => b.status === "confirmed");
  const rejected = bookings.filter((b) => b.status === "rejected");

  return (
    <main className="owner-page">
      <section className="owner-dashboard partner-dashboard nature-dashboard">
        <p className="eyebrow">MATHRUSHREE TOURS &amp; TRAVELS</p>

        <h1>Partner dashboard</h1>
        <NotificationCenter />
        <div className="dashboard-metrics">
          <article><span>Total requests</span><strong>{bookings.length}</strong><small>For this business</small></article>
          <article><span>Awaiting review</span><strong>{pending.length}</strong><small>Require your attention</small></article>
          <article><span>Confirmed trips</span><strong>{confirmed.length}</strong><small>Approved journeys</small></article>
        </div>
        {business && (
          <>
            <h2>{business.name}</h2>
            <p>Manage your vehicles, fares and booking requests.</p>
          </>
        )}

        <div className="owner-toolbar">
          <span>
            {pending.length} pending · {confirmed.length} confirmed ·{" "}
            {rejected.length} rejected
          </span>

          <div className="owner-actions">
            <button
              className="owner-secondary-button"
              onClick={() => void loadDashboard()}
            >
              Refresh
            </button>
            <button onClick={() => void signOut()}>
              Sign out
            </button>
          </div>
        </div>

        {message && (
          <p className="owner-message" role="status">
            {message}
          </p>
        )}

        {loading && <p>Loading your business information...</p>}

        {!loading && (
          <>
            <section className="owner-booking-list">
              <div className="section-heading">
                <h2>Your vehicles ({vehicles.length})</h2>

                <button
                  onClick={() => {
                    resetVehicleForm();
                    setShowVehicleForm(true);
                  }}
                >
                  + Add vehicle
                </button>
              </div>

              {showVehicleForm && (
                <article className="owner-booking-card">
                  <h3>
                    {editingVehicleId ? "Edit vehicle" : "Register a vehicle"}
                  </h3>

                  <form onSubmit={saveVehicle}>
                    <label>
                      Vehicle brand *
                      <select
                        required
                        value={brand}
                        onChange={(event) => setBrand(event.target.value)}
                      >
                        {brands.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </label>

                    {brand === "Other" && (
                      <label>
                        Enter brand name *
                        <input
                          required
                          value={customBrand}
                          onChange={(event) =>
                            setCustomBrand(event.target.value)
                          }
                          placeholder="Enter vehicle brand"
                        />
                      </label>
                    )}

                    <label>
                      Model *
                      <input
                        required
                        value={model}
                        onChange={(event) => setModel(event.target.value)}
                        placeholder="Example: Innova Crysta"
                      />
                    </label>

                    <label>
                      Registration number *
                      <input
                        required
                        value={registration}
                        onChange={(event) =>
                          setRegistration(event.target.value.toUpperCase())
                        }
                        placeholder="Example: KA06C1234"
                      />
                    </label>

                    <label>
                      Passenger capacity *
                      <input
                        type="number"
                        required
                        min="1"
                        max="100"
                        value={seating}
                        onChange={(event) => setSeating(event.target.value)}
                      />
                    </label>

                    <label>
                      Luggage capacity
                      <input
                        value={luggage}
                        onChange={(event) => setLuggage(event.target.value)}
                        placeholder="Example: 3 large bags"
                      />
                    </label>

                    <label>
                      Rate per kilometre (₹) *
                      <input
                        type="number"
                        required
                        min="0.01"
                        step="0.01"
                        value={rate}
                        onChange={(event) => setRate(event.target.value)}
                        placeholder="Example: 18"
                      />
                    </label>

                    <label>
                      Minimum fare (₹) *
                      <input
                        type="number"
                        required
                        min="0"
                        step="0.01"
                        value={minimumFare}
                        onChange={(event) =>
                          setMinimumFare(event.target.value)
                        }
                        placeholder="Example: 500"
                      />
                    </label>

                    <label>
                      Vehicle description
                      <textarea
                        rows={3}
                        value={description}
                        onChange={(event) =>
                          setDescription(event.target.value)
                        }
                        placeholder="Additional vehicle details"
                      />
                    </label>

                    <div className="owner-actions">
                      <button type="submit" disabled={saving}>
                        {saving
                          ? "Saving..."
                          : editingVehicleId
                            ? "Save changes"
                            : "Register vehicle"}
                      </button>

                      <button
                        type="button"
                        className="owner-secondary-button"
                        onClick={resetVehicleForm}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </article>
              )}

              {vehicles.length === 0 && (
                <p>No vehicles are registered for your business yet.</p>
              )}

              {vehicles.map((vehicle) => (
                <article className="owner-booking-card" key={vehicle.id}>
                  <h3>{vehicle.name}</h3>

                  <p>
                    <strong>Registration:</strong>{" "}
                    {vehicle.registration_number ?? "Not assigned"}
                  </p>

                  <p>
                    <strong>Seating:</strong> {vehicle.seating_capacity} passengers
                  </p>

                  <p>
                    <strong>Rate:</strong>{" "}
                    {vehicle.rate_per_km_inr === null
                      ? "Not set"
                      : `₹${vehicle.rate_per_km_inr}/km`}
                  </p>

                  <p>
                    <strong>Minimum fare:</strong>{" "}
                    {vehicle.minimum_fare_inr === null
                      ? "Not set"
                      : `₹${vehicle.minimum_fare_inr}`}
                  </p>

                  <p>
                    <strong>Status:</strong>{" "}
                    {vehicle.is_active ? "Active" : "Inactive"}
                  </p>

                  <div className="owner-actions">
                    <button onClick={() => editVehicle(vehicle)}>
                      Edit
                    </button>

                    {vehicle.is_active && (
                      <button
                        className="owner-secondary-button"
                        onClick={() => void deactivateVehicle(vehicle)}
                      >
                        Deactivate
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </section>

            <section className="owner-booking-list">
              <h2>Your booking requests ({bookings.length})</h2>

              {bookings.length === 0 && (
                <p>No booking requests for your business yet.</p>
              )}

              {bookings.map((booking) => (
                <article
  className="owner-booking-card"
  key={booking.id}
  id={`booking-${booking.id}`}
>
                  <h3>{booking.customer_name}</h3>

                  <p>
                    <strong>Reference:</strong> {booking.public_reference}
                  </p>

                  <p>
                    <strong>Status:</strong> {booking.status}
                  </p>

                  <p>
                    <strong>Payment:</strong> {booking.payment_state}
                  </p>

                  <p>
                    <strong>Phone:</strong> {booking.customer_phone}
                  </p>

                  <p>
                    <strong>Route:</strong>{" "}
                    {booking.pickup_location} → {booking.destination}
                  </p>

                  <p>
                    <strong>Pickup:</strong>{" "}
                    {new Date(booking.start_at).toLocaleString("en-IN")}
                  </p>

                  <p>
                    <strong>Expected end:</strong>{" "}
                    {new Date(booking.end_at).toLocaleString("en-IN")}
                  </p>

                  <p>
                    <strong>Passengers:</strong> {booking.passengers}
                  </p>

                  {/* BOOKING ACTION BUTTONS — ADDED HERE */}
                  <div className="owner-actions booking-actions">
                    {booking.status === "pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            void updateBookingStatus(
                              booking.id,
                              "confirmed"
                            )
                          }
                        >
                          Approve Booking
                        </button>

                        <button
                          type="button"
                          className="owner-secondary-button"
                          onClick={() =>
                            void updateBookingStatus(
                              booking.id,
                              "rejected"
                            )
                          }
                        >
                          Reject Booking
                        </button>
                      </>
                    )}

                    {booking.status === "confirmed" && (
                      <>
                        <button
                          type="button"
                          className="owner-secondary-button"
                          onClick={() =>
                            void updateBookingStatus(
                              booking.id,
                              "cancelled"
                            )
                          }
                        >
                          Cancel Trip
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void updateBookingStatus(
                              booking.id,
                              "completed"
                            )
                          }
                        >
                          Mark Completed
                        </button>
                      </>
                    )}

                    {booking.status === "rejected" && (
                      <button
                        type="button"
                        className="owner-secondary-button"
                        onClick={() =>
                          void archiveRejectedBooking(booking.id)
                        }
                      >
                        Archive Request
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </section>
          </>
        )}

        <p className="owner-message">
          <a href="/">View public website</a>
        </p>
      </section>
    </main>
  );
}




function OwnerGate() {
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [partnerBusinessId, setPartnerBusinessId] = useState("");
  const [passwordSetup, setPasswordSetup] = useState(false);
  const [invalidAccount, setInvalidAccount] = useState(false);

  useEffect(() => {
    let active = true;
    let recoveryMode = false;

    const hashParams = new URLSearchParams(
      window.location.hash.replace(/^#/, "")
    );
    const queryParams = new URLSearchParams(window.location.search);

    const authType =
      hashParams.get("type") || queryParams.get("type");

    recoveryMode =
      authType === "invite" || authType === "recovery";

    async function checkAccess() {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        if (!session) {
          if (active) {
            setChecking(false);
            setInvalidAccount(recoveryMode);
          }
          return;
        }

        if (recoveryMode) {
          if (active) {
            setPasswordSetup(true);
            setChecking(false);
          }
          return;
        }

        // 1. Check platform-owner access first.
        const {
          data: isOwner,
          error: ownerError,
        } = await supabase.rpc("is_current_user_business_owner");

        if (ownerError) throw ownerError;

        if (isOwner === true) {
          if (active) {
            setAuthorized(true);
            setChecking(false);
          }
          return;
        }

        // 2. If not a platform owner, check partner access.
        const businessId = session.user.user_metadata?.business_id;

        if (typeof businessId === "string" && businessId.length > 0) {
          const {
            data: isAdmin,
            error: adminError,
          } = await supabase.rpc("is_current_user_business_admin", {
            p_business_id: businessId,
          });

          if (adminError || isAdmin !== true) {
            throw new Error(
              "Partner administrator access could not be verified."
            );
          }

          if (active) {
            setPartnerBusinessId(businessId);
            setChecking(false);
          }
          return;
        }

        if (active) {
          setChecking(false);
          setInvalidAccount(true);
        }
      } catch (error) {
        console.error("Account verification failed:", error);

        if (active) {
          setInvalidAccount(true);
          setChecking(false);
        }
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      if (event === "PASSWORD_RECOVERY" && session) {
        recoveryMode = true;
        setPasswordSetup(true);
        setChecking(false);
      }
    });

    void checkAccess();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (checking) {
    return (
      <main className="owner-page">
        <p>Checking account access...</p>
      </main>
    );
  }

  if (invalidAccount) {
    return (
      <main className="owner-page">
        <p>
          Account verification failed. Please request a new password reset
          link or contact the platform owner.
        </p>
      </main>
    );
  }

  if (passwordSetup) {
    return <InvitationPasswordSetup />;
  }

  if (authorized) {
    return <OwnerDashboard />;
  }

  if (partnerBusinessId) {
    return <PartnerDashboard businessId={partnerBusinessId} />;
  }

  return <OwnerLogin />;
}



type TravelBusiness = {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
};

function PartnerBusinessManagement() {
  const [businesses, setBusinesses] = useState<TravelBusiness[]>([]);
  const [businessName, setBusinessName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  async function loadBusinesses() {
    setLoading(true);

    const { data, error } = await supabase
      .from("travel_businesses")
      .select("id, name, slug, is_active")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Business loading failed:", error.message);
      setMessage("Could not load registered businesses.");
    } else {
      setBusinesses(data ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    void loadBusinesses();
  }, []);

  async function inviteAdministrator(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setMessage("");

    const cleanName = businessName.trim();
    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || cleanUsername.length < 2 || !cleanEmail) {
      setMessage("Please enter valid business and administrator details.");
      return;
    }

    const businessSlug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    if (!businessSlug) {
      setMessage("Please enter a valid business name.");
      return;
    }

    setSending(true);

    try {
      const { data, error } = await supabase.functions.invoke(
        "invite-business-admin",
        {
          body: {
            business_name: cleanName,
            business_slug: businessSlug,
            username: cleanUsername,
            email: cleanEmail,
          },
        }
      );

      if (error) {
        console.error("Invitation function error:", error);
        setMessage(
          "Invitation failed. Check the function deployment and Supabase logs."
        );
        return;
      }

      if (data?.error) {
        setMessage(data.error);
        return;
      }

      setMessage(
        `Business registered and invitation sent to ${cleanEmail}.`
      );

      setBusinessName("");
      setUsername("");
      setEmail("");

      await loadBusinesses();
    } catch (error) {
      console.error("Invitation failed:", error);
      setMessage("Unable to send the invitation. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="owner-booking-card partner-management">
      <h2>Partner business management</h2>
      <p>
        Register a travel business and invite its administrator.
      </p>

      <form className="partner-business-form" onSubmit={inviteAdministrator}>
        <label>
          Business name
          <input
            type="text"
            required
            maxLength={120}
            value={businessName}
            onChange={(event) => setBusinessName(event.target.value)}
            placeholder="Enter travel business name"
          />
        </label>

        <label>
          Administrator username
          <input
            type="text"
            required
            minLength={2}
            maxLength={60}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Choose an administrator username"
          />
        </label>

        <label>
          Administrator email
          <input
            type="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="admin@example.com"
          />
        </label>

        <button
          className="primary-button"
          type="submit"
          disabled={sending}
        >
          {sending ? "Sending invitation..." : "Register business & invite admin"}
        </button>
      </form>

      {message && (
        <p className="owner-message" role="status">
          {message}
        </p>
      )}

      <div>
        <h3>Registered businesses</h3>

        {loading && <p>Loading businesses...</p>}

        {!loading && businesses.length === 0 && (
          <p>No businesses found.</p>
        )}

        {businesses.map((business) => (
          <article key={business.id} className="owner-booking-card">
            <h3>{business.name}</h3>
            <p>Business ID: {business.id}</p>
            <p>Slug: {business.slug}</p>
            <p>
              Status: {business.is_active ? "Active" : "Suspended"}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}


type OwnerFareVehicle = {
  id: string;
  name: string;
  registration_number: string | null;
  business_id: string;
  rate_per_km_inr: number | null;
  minimum_fare_inr: number | null;
  is_active: boolean;
};

function OwnerVehicleFareSettings() {
  const [vehicles, setVehicles] = useState<OwnerFareVehicle[]>([]);
  const [rates, setRates] = useState<
    Record<string, { rate: string; minimum: string }>
  >({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [message, setMessage] = useState("");

  async function loadVehicles() {
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase
      .from("vehicles")
      .select(
        "id, name, registration_number, business_id, rate_per_km_inr, minimum_fare_inr, is_active"
      )
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Vehicle fare settings loading failed:", error);
      setMessage("Could not load vehicle fare settings.");
      setLoading(false);
      return;
    }

    const list = (data ?? []) as OwnerFareVehicle[];
    setVehicles(list);

    const initialRates: Record<
      string,
      { rate: string; minimum: string }
    > = {};

    list.forEach((vehicle) => {
      initialRates[vehicle.id] = {
        rate:
          vehicle.rate_per_km_inr === null
            ? "18"
            : String(vehicle.rate_per_km_inr),
        minimum:
          vehicle.minimum_fare_inr === null
            ? "2500"
            : String(vehicle.minimum_fare_inr),
      };
    });

    setRates(initialRates);
    setLoading(false);
  }

  useEffect(() => {
    void loadVehicles();
  }, []);

  async function saveFareSettings(vehicleId: string) {
    const values = rates[vehicleId];

    if (!values) return;

    const rate = Number(values.rate);
    const minimum = Number(values.minimum);

    if (
      values.rate.trim() === "" ||
      values.minimum.trim() === "" ||
      !Number.isFinite(rate) ||
      !Number.isFinite(minimum) ||
      rate < 0 ||
      minimum < 0
    ) {
      setMessage("Enter valid non-negative fare values.");
      return;
    }

    setSavingId(vehicleId);
    setMessage("");

    const { error } = await supabase
      .from("vehicles")
      .update({
        rate_per_km_inr: rate,
        minimum_fare_inr: minimum,
      })
      .eq("id", vehicleId);

    if (error) {
      console.error("Fare settings update failed:", error);
      setMessage(`Could not save fare settings: ${error.message}`);
    } else {
      setMessage("Fare settings saved successfully.");
      await loadVehicles();
    }

    setSavingId("");
  }

  return (
    <section className="owner-booking-card partner-management">
      <h2>Vehicle Fare Settings</h2>
      <p>
        Configure the kilometre rate and minimum daily fare
        for every vehicle across registered businesses.
      </p>

      {loading && <p>Loading vehicles...</p>}

      {!loading && vehicles.length === 0 && (
        <p>No vehicles are registered yet.</p>
      )}

      {vehicles.map((vehicle) => (
        <article className="owner-booking-card" key={vehicle.id}>
          <h3>{vehicle.name}</h3>

          <p>
            <strong>Registration:</strong>{" "}
            {vehicle.registration_number ?? "Not provided"}
          </p>

          <p>
            <strong>Business ID:</strong> {vehicle.business_id}
          </p>

          <p>
            <strong>Status:</strong>{" "}
            {vehicle.is_active ? "Active" : "Inactive"}
          </p>

          <div className="partner-business-form">
            <label>
              Rate per kilometre (₹)
              <input
                type="number"
                min="0"
                step="0.01"
                value={rates[vehicle.id]?.rate ?? "18"}
                onChange={(event) =>
                  setRates((current) => ({
                    ...current,
                    [vehicle.id]: {
                      ...current[vehicle.id],
                      rate: event.target.value,
                    },
                  }))
                }
              />
            </label>

            <label>
              Minimum fare per day (₹)
              <input
                type="number"
                min="0"
                step="0.01"
                value={rates[vehicle.id]?.minimum ?? "2500"}
                onChange={(event) =>
                  setRates((current) => ({
                    ...current,
                    [vehicle.id]: {
                      ...current[vehicle.id],
                      minimum: event.target.value,
                    },
                  }))
                }
              />
            </label>

            <button
              className="primary-button"
              type="button"
              disabled={savingId === vehicle.id}
              onClick={() => void saveFareSettings(vehicle.id)}
            >
              {savingId === vehicle.id ? "Saving..." : "Save Fare Settings"}
            </button>
          </div>
        </article>
      ))}

      {message && (
        <p className="owner-message" role="status">
          {message}
        </p>
      )}
    </section>
  );
}



type Notification = {
  id: string;
  booking_id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadNotifications() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("notifications")
      .select("id, booking_id, title, message, is_read, created_at")
      .eq("recipient_user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) {
      console.error("Notification loading failed:", error.message);
    } else {
      setNotifications(data ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    void loadNotifications();

    let channel: ReturnType<typeof supabase.channel>;

    async function subscribe() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      channel = supabase
        .channel(`notifications-${user.id}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "notifications",
            filter: `recipient_user_id=eq.${user.id}`,
          },
          () => {
            void loadNotifications();
          }
        )
        .subscribe();
    }

    void subscribe();

    return () => {
      if (channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, []);

  async function markAsRead(notification: Notification) {
    if (!notification.is_read) {
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", notification.id);

      if (error) {
        console.error("Marking notification as read failed:", error.message);
        return;
      }

      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id
            ? { ...item, is_read: true }
            : item
        )
      );
    }

    setOpen(false);
    window.location.hash = `booking-${notification.booking_id}`;
  }

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length;

  return (
    <div className="notification-center">
      <button
        type="button"
        className="notification-toggle"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
      >
        Notifications
        {unreadCount > 0 && (
          <span className="notification-count">{unreadCount}</span>
        )}
      </button>

      {open && (
        <div className="notification-dropdown">
          <div className="notification-heading">
            <strong>Notifications</strong>
            <button
              type="button"
              onClick={() => void loadNotifications()}
            >
              Refresh
            </button>
          </div>

          {loading && <p>Loading notifications...</p>}

          {!loading && notifications.length === 0 && (
            <p>No notifications yet.</p>
          )}

          {notifications.map((notification) => (
            <button
              type="button"
              key={notification.id}
              className={`notification-item ${
                notification.is_read ? "read" : "unread"
              }`}
              onClick={() => void markAsRead(notification)}
            >
              <strong>{notification.title}</strong>
              <span>{notification.message}</span>
              <small>
                {new Date(notification.created_at).toLocaleString("en-IN")}
              </small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
