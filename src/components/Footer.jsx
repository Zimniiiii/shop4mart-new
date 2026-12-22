import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div>
          <div className="logo">
            shop4mart<span>®</span>
          </div>
          <p>Streetwear / Sneakers / Culture / You.</p>
        </div>

        <nav className="footer-links" aria-label="Footer">
          <Link to="/shop/all">Shop</Link>
          <Link to="/shop/new-drops">New drops</Link>
          <Link to="/bag">Bag</Link>
          <a href="mailto:hello@shop4mart.in">Contact</a>
          {/* Add Privacy, Terms, Shipping and Returns links here once
              those pages exist, e.g. <Link to="/policy/returns">Returns</Link> */}
        </nav>
      </div>

      <div className="footer-bottom">
        <span>© 2026 SHOP4MART. ALL RIGHTS RESERVED.</span>
        <span>BUILT FOR THE UNUSUAL.</span>
      </div>
    </footer>
  );
}