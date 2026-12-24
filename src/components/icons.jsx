import React from "react"

export const InstagramIcon = ({ className = "" }) => (
  <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
  </svg>
)
export const YoutubeIcon = ({ className = "" }) => (
  <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
    <path d="M22 8a3 3 0 0 0-2-2C18 5 6 5 4 6a3 3 0 0 0-2 2c-.5 2-.5 6 0 8a3 3 0 0 0 2 2c2 1 14 1 16 0a3 3 0 0 0 2-2c.5-2 .5-6 0-8ZM10 15V9l6 3-6 3Z"/>
  </svg>
)
export const TiktokIcon = ({ className = "" }) => (
  <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
    <path d="M15 2h3c.3 3 2 4.8 5 5v3a9 9 0 0 1-5-1.5V16a7 7 0 1 1-7-7v3.2a3.8 3.8 0 1 0 4 3.8V2Z"/>
  </svg>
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
