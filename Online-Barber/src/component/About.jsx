import { Link } from "react-router-dom";
import "./About.css";

export default function About() {
  // Stats data
  const stats = [
    { value: "500+", label: "Happy Clients" },
    { value: "8+", label: "Expert Barbers" },
    { value: "5 yrs", label: "In Business" },
    { value: "4.9★", label: "Avg. Rating" },
  ];

  // Core values data
  const values = [
    {
      icon: "✂️",
      title: "Skilled Craftsmanship",
      desc: "Every cut is delivered with precision and care by our trained professionals.",
    },
    {
      icon: "⏱️",
      title: "On-Time Service",
      desc: "We respect your time. Book online and walk in at your exact slot.",
    },
    {
      icon: "🌿",
      title: "Premium Products",
      desc: "We use only top-quality grooming products safe for all hair and skin types.",
    },
    {
      icon: "😊",
      title: "Client First",
      desc: "Your satisfaction is our priority. Every visit should feel great.",
    },
  ];

  // Team members data
  const team = [
    { icon: "💈", name: "Marcus Johnson", role: "Senior Barber" },
    { icon: "✂️", name: "Sarah Williams", role: "Style Specialist" },
    { icon: "🪒", name: "David Miller", role: "Grooming Expert" },
  ];

  return (
    <div className="about-page">

      {/* Hero Section */}
      <section className="about-hero">
        <h1>About <span>Online Barber</span></h1>
        <p>
          We are a modern barbershop dedicated to delivering premium grooming experiences.
          From classic cuts to trending styles, our team does it all — with passion and precision.
        </p>
      </section>

      {/* Stats Section */}
      <section className="about-stats">
        {stats.map((stat, i) => (
          <div key={i} className="about-stat">
            <h2>{stat.value}</h2>
            <p>{stat.label}</p>
          </div>
        ))}
      </section>

      {/* Our Story Section */}
      <section className="about-story">
        <div className="about-story-text">
          <h2>Our Story</h2>
          <p>
            Online Barber was founded with a simple idea — great haircuts should be easy to get.
            No long waits, no guesswork. Just skilled barbers and a seamless booking experience.
          </p>
          <p>
            Over the years, we have grown into a trusted name in grooming, serving hundreds of
            clients every month with consistent quality and a warm, welcoming atmosphere.
          </p>
          <p>
            Whether you need a quick trim or a complete style makeover, we've got you covered.
          </p>
        </div>
        <div className="about-story-image">
          ✂️
        </div>
      </section>

      {/* Our Values Section */}
      <section className="about-values">
        <h2>What We Stand For</h2>
        <div className="about-values-grid">
          {values.map((val, i) => (
            <div key={i} className="about-value-card">
              <div className="about-value-icon">{val.icon}</div>
              <h3>{val.title}</h3>
              <p>{val.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team Section */}
      <section className="about-team">
        <h2>Meet Our Team</h2>
        <div className="about-team-grid">
          {team.map((member, i) => (
            <div key={i} className="about-team-card">
              <div className="about-team-avatar">{member.icon}</div>
              <h3>{member.name}</h3>
              <p>{member.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="about-cta">
        <h2>Ready for a Fresh Look?</h2>
        <p>Book your appointment online in seconds. It's fast, easy, and totally worth it.</p>
        <Link to="/appointment" className="about-cta-btn">📅 Book Appointment</Link>
      </section>

    </div>
  );
}