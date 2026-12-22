import React from "react"

export const InstagramIcon = ({ className = "" }) => (
  <i aria-hidden="true" className={`fa-brands fa-instagram ${className}`.trim()}></i>
)

export const YoutubeIcon = ({ className = "" }) => (
  <i aria-hidden="true" className={`fa-brands fa-youtube ${className}`.trim()}></i>
)

export const TiktokIcon = ({ className = "" }) => (
  <i aria-hidden="true" className={`fa-brands fa-tiktok ${className}`.trim()}></i>
)
export const WhatsUp = ({ className = "" }) =>(
  <i aria-hidden="true" className={`fa-brands fa-whatsapp ${className}`.trim()}></i>
)
export const Building = ({ className = "" }) =>(
  <i aria-hidden="true" className={`fa-regular fa-building ${className}`.trim()}></i>
)

export const MenuIcon = props => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M4 6h16M4 12h16M4 18h16"
    />
  </svg>
)

export const XIcon = props => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M6 18L18 6M6 6l12 12"
    />
  </svg>
)
