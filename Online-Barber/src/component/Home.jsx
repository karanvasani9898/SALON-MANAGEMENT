import { Link } from "react-router-dom";
import { FiScissors, FiUser, FiSmile, FiDroplet, FiSun, FiHeart } from "react-icons/fi";
import "./Home.css";

const services = [
    {
        id: 1,
        icon: <FiScissors />,
        title: "Haircut & Styling",
        desc: "Modern & classic cuts tailored to your face shape and personality.",
        price: "₹149*",
    },
    {
        id: 2,
        icon: <FiUser />,
        title: "Beard Trim & Shape",
        desc: "Clean lines and perfect shapes for your beard, every time.",
        price: "₹99*",
    },
    {
        id: 3,
        icon: <FiSmile />,
        title: "Head Massage",
        desc: "Relaxing scalp massage that relieves stress and boosts hair health.",
        price: "₹79*",
    },
    {
        id: 4,
        icon: <FiDroplet />,
        title: "Hair Coloring",
        desc: "Trendy colors and highlights by experienced stylists.",
        price: "₹299*",
    },
    {
        id: 5,
        icon: <FiSun />,
        title: "Facial & Cleanup",
        desc: "Deep cleansing facials for fresh, glowing skin.",
        price: "₹199*",
    },
    {
        id: 6,
        icon: <FiHeart />,
        title: "Kids Haircut",
        desc: "Fun and gentle haircuts specially designed for children.",
        price: "₹99*",
    },
];

const galleryImages = [
    {
        id: 1,
        src: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&h=400&fit=crop&auto=format",
        alt: "Barber giving haircut",
    },
    {
        id: 2,
        src: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=400&h=400&fit=crop&auto=format",
        alt: "Styled haircut result",
    },
    {
        id: 3,
        src: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=400&h=400&fit=crop&auto=format",
        alt: "Barber at work",
    },
    {
        id: 4,
        src: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=400&fit=crop&auto=format",
        alt: "Man getting beard trim",
    },
    {
        id: 5,
        src: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=400&h=400&fit=crop&auto=format",
        alt: "Barber shop inside",
    },
    {
        id: 6,
        src: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=400&fit=crop&auto=format",
        alt: "Hair salon scissors",
    },
];

const reasons = [
    { title: "Expert Barbers", desc: "10+ years experienced professionals" },
    { title: "Easy Booking", desc: "Book online anytime, from anywhere" },
    { title: "Affordable Prices", desc: "Premium cuts at budget-friendly rates" },
    { title: "5-Star Rated", desc: "Loved by 2000+ happy customers" },
];

export default function Home() {
    return (
        <div className="home">

            {/* ── HERO SECTION ── */}
            <section className="home-hero">
                <div className="hero-overlay" />
                <div className="hero-content">
                    <span className="hero-badge">✂️ Professional Barbershop</span>
                    <h1>Look Sharp,<br />Feel Confident</h1>
                    <p>
                        Welcome to <strong>Online Barber</strong> — where every cut is crafted with care.
                        Book your appointment in seconds and walk in ready to shine.
                    </p>
                    <div className="hero-buttons">
                        <Link to="/appointment" className="btn-primary">Book Appointment</Link>
                        <Link to="/about" className="btn-outline">Learn More</Link>
                    </div>
                    <div className="hero-stats">
                        <div className="stat"><span>2000+</span><p>Happy Clients</p></div>
                        <div className="stat"><span>10+</span><p>Expert Barbers</p></div>
                        <div className="stat"><span>5★</span><p>Average Rating</p></div>
                    </div>
                </div>
                <div className="hero-image-wrap">
                    <img
                        src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&h=700&fit=crop"
                        alt="Professional barber at work"
                        className="hero-img"
                    />
                </div>
            </section>

            {/* ── SERVICES SECTION ── */}
            <section className="section services-section">
                <div className="section-header">
                    <span className="section-tag">What We Offer</span>
                    <h2>Our Services</h2>
                    <p>From classic cuts to modern styles — we've got everything you need.</p>
                </div>
                <div className="services-grid">
                    {services.map((s) => (
                        <div key={s.id} className="service-card">
                            <div className="service-icon">{s.icon}</div>
                            <h3>{s.title}</h3>
                            <p>{s.desc}</p>
                            <span className="service-price">Starting at {s.price}</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── GALLERY SECTION ── */}
            <section className="section gallery-section">
                <div className="section-header">
                    <span className="section-tag">Our Work</span>
                    <h2>Photo Gallery</h2>
                    <p>Take a peek at the cuts and styles we deliver every day.</p>
                </div>
                <div className="gallery-grid">
                    {galleryImages.map((img) => (
                        <div key={img.id} className="gallery-item">
                            <img src={img.src} alt={img.alt} loading="lazy" />
                            <div className="gallery-overlay">
                                <span>✂️ Our Work</span>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── WHY CHOOSE US SECTION ── */}
            <section className="section why-section">
                <div className="why-inner">
                    <div className="why-image-wrap">
                        <img
                            src="https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=550&h=600&fit=crop"
                            alt="Barber shop inside"
                        />
                    </div>
                    <div className="why-content">
                        <span className="section-tag">Why Choose Us</span>
                        <h2>More Than Just a Haircut</h2>
                        <p>
                            At Online Barber, we believe grooming is self-care. Our skilled barbers combine
                            traditional techniques with modern style to give you the best experience every visit.
                        </p>
                        <div className="reasons-grid">
                            {reasons.map((r, i) => (
                                <div key={i} className="reason-card">
                                    <span className="reason-icon">{r.icon}</span>
                                    <div>
                                        <h4>{r.title}</h4>
                                        <p>{r.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <br></br>
                        <Link to="/appointment" className="btn-primary">Book Now →</Link>
                    </div>
                </div>
            </section>


            {/* ── CTA SECTION ── */}
            <section className="cta-section">
                <div className="cta-content">
                    <h2>Ready for a Fresh Look?</h2>
                    <p>Book your appointment online in just a few clicks. No waiting, no hassle.</p>
                    <Link to="/appointment" className="btn-primary btn-large">Book Your Appointment</Link>
                </div>
            </section>

            {/* ── FOOTER ── */}
            <footer className="home-footer">
                <div className="footer-inner">
                    <div className="footer-brand">
                        <span className="footer-logo">✂️ Online Barber</span>
                        <p>Your style, our passion. Professional grooming at your fingertips.</p>
                    </div>
                    <div className="footer-links">
                        <h4>Quick Links</h4>
                        <ul>
                            <li><Link to="/">Home</Link></li>
                            <li><Link to="/appointment">Book Appointment</Link></li>
                            <li><Link to="/about">About Us</Link></li>
                            <li><Link to="/contact">Contact</Link></li>
                        </ul>
                    </div>
                    <div className="footer-contact">
                        <h4>Contact Us</h4>
                        <p>📍 123, MG Road, Surat, Gujarat</p>
                        <p>📞 +91 98765 43210</p>
                        <p>🕒 Mon–Sat: 9:00 AM – 8:00 PM</p>
                    </div>
                </div>
                <div className="footer-bottom">
                    <p>© 2025 Online Barber. Made with ❤️ in India.</p>
                </div>
            </footer>

        </div>
    );
}