import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  ArrowUpRight,
} from "lucide-react";

export default function Header({ count = 0 }) {
  const [open, setOpen] = useState(false);

  const announcements = [
    "✦ FREE SHIPPING ON SELECT ORDERS",
    "✦ NEW DROPS. SAME YOU, NEW ENERGY.",
    "✦ SHOP4MART® — WEAR THE CULTURE",
  ];

  const navigation = [
    "HOME",
    "MEN",
    "WOMEN",
    "TRENDING",
    "NEW DROPS",
  ];

  return (
    <>
      {/* INFINITE ANNOUNCEMENT TICKER */}
      <div className="ticker">
        <div className="ticker-track">
          {[1, 2, 3].map((group) => (
            <div className="ticker-group" key={group}>
              {announcements.map((message, index) => (
                <span key={index}>{message}</span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* NAVIGATION */}
      <header className="header">
        <Link
          className="logo"
          to="/"
          onClick={() => setOpen(false)}
        >
          shop4mart<span>®</span>
        </Link>

        <nav className={open ? "nav open" : "nav"}>
          {navigation.map((item, index) => (
            <NavLink
              key={item}
              to={
                index === 0
                  ? "/"
                  : `/shop/${item.toLowerCase().replace(" ", "-")}`
              }
              onClick={() => setOpen(false)}
            >
              {item}

              {item === "NEW DROPS" && (
                <span className="nav-new">NEW</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <label className="search">
            <Search size={16} />
            <input placeholder="Search sneakers..." />
          </label>

          <Link
            className="bag-link"
            to="/bag"
            aria-label="Shopping bag"
          >
            <ShoppingBag size={21} />
            <span>{count}</span>
          </Link>

          <Link className="header-shop-link" to="/shop/all">
            EXPLORE <ArrowUpRight size={14} />
          </Link>
        </div>

        <button
          className="mobile-toggle"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
        >
          {open ? <X size={23} /> : <Menu size={23} />}
        </button>
      </header>
    </>
  );
}