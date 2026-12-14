import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <div>
            <Link className="foot-logo" href="/">
              <Image
                src="/images/logo.jpg"
                alt="GlamSlot"
                width={102}
                height={38}
              />
            </Link>
            <p>
              Book your glow, pick your slot. Discover salon services and
              reserve your appointment online.
            </p>
          </div>
          <div>
            <h4>Quick Links</h4>
            <ul>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href="/services">Browse Services</Link>
              </li>
              <li>
                <Link href="/signin">Sign In</Link>
              </li>
              <li>
                <Link href="/signup">Create Account</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li>
                <a href="tel:+15552847710">+1 (555) 284-7710</a>
              </li>
              <li>
                <a href="mailto:hello@glamslot.com">hello@glamslot.com</a>
              </li>
              <li>
                214 Rosewood Avenue, Suite 3,
                <br />
                Brooklyn, NY 11201
              </li>
            </ul>
          </div>
          <div>
            <h4>Opening Hours</h4>
            <ul className="hours">
              <li>
                <span>Mon - Fri</span>
                <span>10:00 AM - 8:00 PM</span>
              </li>
              <li>
                <span>Saturday</span>
                <span>9:00 AM - 7:00 PM</span>
              </li>
              <li>
                <span>Sunday</span>
                <span>11:00 AM - 5:00 PM</span>
              </li>
            </ul>
          </div>
        </div>
        <p className="copy">&copy; 2026 GlamSlot. All rights reserved.</p>
      </div>
    </footer>
  );
}