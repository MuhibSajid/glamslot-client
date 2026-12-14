import Link from "next/link";
import { BadgeCheck, CalendarClock, ShieldCheck, Tag } from "lucide-react";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import ServiceCard from "@/components/service-card";
import type { Service } from "@/lib/types";

async function getFeatured(): Promise<Service[]> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/services?sort=newest`,
      { cache: "no-store" }
    );
    if (!res.ok) return [];
    const json = await res.json();
    return (json.data as Service[]).slice(0, 6);
  } catch {
    return [];
  }
}

const categories = [
  { name: "Haircut & Styling", text: "Precision cuts, blowouts and updos", img: "haircut" },
  { name: "Hair Coloring", text: "Balayage, highlights and full color", img: "coloring" },
  { name: "Hair Treatment", text: "Keratin, repair masks and scalp care", img: "treatment" },
  { name: "Facial & Skincare", text: "Deep cleansing and glow facials", img: "facial" },
  { name: "Makeup", text: "Bridal, party and everyday looks", img: "makeup" },
  { name: "Manicure & Pedicure", text: "Gel, classic and nail art", img: "manicure" },
  { name: "Spa & Massage", text: "Aromatherapy and deep tissue", img: "massage" },
];

const features = [
  {
    icon: CalendarClock,
    title: "Real-time slots",
    text: "See open times instantly and book the slot that fits your schedule in seconds.",
  },
  {
    icon: BadgeCheck,
    title: "Certified stylists",
    text: "Every stylist and therapist is trained, certified and reviewed by real clients.",
  },
  {
    icon: ShieldCheck,
    title: "Hygiene first",
    text: "Sterilised tools, fresh linens and skin-friendly products every visit.",
  },
  {
    icon: Tag,
    title: "Transparent pricing",
    text: "Clear prices and durations up front, so there are never any surprises.",
  },
];

const reviews = [
  {
    initials: "AR",
    name: "Ayesha Rahman",
    note: "Balayage Glow client",
    text: "Booking took less than a minute and my colorist knew exactly what I wanted. My hair has never looked this natural.",
  },
  {
    initials: "SM",
    name: "Sophia Martinez",
    note: "Bridal Makeup client",
    text: "My bridal makeup lasted through tears, dancing and photos. The whole experience felt calm and personal.",
  },
  {
    initials: "HL",
    name: "Hannah Lee",
    note: "Hydra Glow Facial client",
    text: "I love picking my own time slot. No phone calls, no waiting. My skin was glowing for a week.",
  },
];

export default async function HomePage() {
  const featured = await getFeatured();

  return (
    <>
      <Navbar />
      <main>
        <section className="hero">
          <div className="wrap">
            <div className="hero-text">
              <span className="pill">Salon booking, made beautifully simple</span>
              <h1>
                Book Your Glow, <span>Pick Your Slot</span>
              </h1>
              <p className="lead">
                From precision cuts to soothing spa rituals, explore services by
                our expert stylists and reserve the exact time that suits you.
                No calls, no waiting.
              </p>
              <div className="hero-actions">
                <Link className="btn btn-rose" href="/services">
                  Explore Salon Services
                </Link>
                <Link className="btn btn-outline" href="/signup">
                  Create Free Account
                </Link>
              </div>
            </div>
            <aside className="slots" aria-hidden="true">
              <h3>Open slots today</h3>
              <small>Signature Haircut &amp; Blowout</small>
              <div className="slot-grid">
                <span>10:00 AM</span>
                <span className="on">11:00 AM</span>
                <span>12:00 PM</span>
                <span className="off">02:00 PM</span>
                <span>03:00 PM</span>
                <span>04:00 PM</span>
              </div>
            </aside>
          </div>
        </section>

        <section id="services">
          <div className="wrap">
            <div className="head">
              <h2>Featured Salon Services</h2>
              <p>Our newest treatments, with clear prices and durations.</p>
            </div>
            {featured.length > 0 ? (
              <div className="grid3">
                {featured.map((s) => (
                  <ServiceCard key={s._id} service={s} />
                ))}
              </div>
            ) : (
              <p className="center" style={{ color: "var(--ink-muted)" }}>
                No services are available right now. Please check back soon.
              </p>
            )}
            <div className="center">
              <Link className="btn btn-rose" href="/services">
                Browse All Services
              </Link>
            </div>
          </div>
        </section>

        <section className="cats">
          <div className="wrap">
            <div className="head">
              <h2>Explore by Category</h2>
              <p>Find exactly what you are looking for, from hair to skin to spa.</p>
            </div>
            <div className="cat-grid">
              {categories.map((c) => (
                <Link
                  key={c.name}
                  className="cat"
                  href={`/services?category=${encodeURIComponent(c.name)}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/images/${c.img}.jpg`} alt="" loading="lazy" />
                  <div>
                    <h3>{c.name}</h3>
                    <p>{c.text}</p>
                  </div>
                </Link>
              ))}
              <Link className="cat cat-more" href="/services">
                <div>
                  <h3>View all services</h3>
                  <p>See everything we offer</p>
                </div>
              </Link>
            </div>
          </div>
        </section>

        <section>
          <div className="wrap">
            <div className="head">
              <h2>Why Choose GlamSlot</h2>
              <p>Talented professionals and a booking experience that respects your time.</p>
            </div>
            <div className="grid4">
              {features.map(({ icon: Icon, title, text }) => (
                <div className="feat" key={title}>
                  <span className="ico">
                    <Icon />
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>

            <div className="say">
              <h3>What our clients say</h3>
              <div className="grid3">
                {reviews.map((r) => (
                  <figure className="quote" key={r.name}>
                    <span className="stars" aria-label="5 out of 5">
                      ★★★★★
                    </span>
                    <blockquote>“{r.text}”</blockquote>
                    <figcaption className="who">
                      <span className="av">{r.initials}</span>
                      <span>
                        <b>{r.name}</b>
                        <small>{r.note}</small>
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="cta">
          <div className="wrap">
            <div className="cta-box">
              <h2>Ready for your next glow?</h2>
              <p>Create a free account, pick a service and choose the time that works for you.</p>
              <Link className="btn btn-rose" href="/signup">
                Create Free Account
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}