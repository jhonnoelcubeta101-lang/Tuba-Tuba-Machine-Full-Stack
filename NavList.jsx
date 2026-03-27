import { useState } from "react";

export const NavList = ({ activeNav, setActiveNav }) => {
  const navItems = [
    "Dashboard",
    "Process",
    "Camera",
    "Manual",
    "Records",
    "About Us",
  ];
  return (
    <div>
      <ul className="nav flex-column">
        {navItems.map((item, index) => (
          <li className="nav-item" key={index}>
            <button
              className={
                item === activeNav ? "btn nav-btn active" : "btn nav-btn"
              }
              id={item}
              onClick={() => setActiveNav(item)}
            >
              {item}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
