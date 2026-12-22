/* component/EventSection.jsx */
import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"
import { events as fallbackEvents } from "../data/event"
import EventCard from "./EventCard"
import { IKContext } from "imagekitio-react"
import { IMAGEKIT_URL_ENDPOINT } from "../lib/imagekit"

const MotionDiv = motion.div

function EventItem({ event, index, total, isMobile, scrollYProgress, onEventClick }) {
  const orderFromTop = total - index - 1
  const scale = useTransform(
    scrollYProgress,
    [1, 0],
    isMobile ? [1 - orderFromTop * 0.05, 1] : [1, 1]
  )
  const y = isMobile ? index * 20 : 0

  return (
    <MotionDiv
      style={{
        scale,
        y,
        position: isMobile ? "sticky" : "static",
        top: isMobile ? 180 : "auto",
        zIndex: index + 1,
      }}
      transition={{ type: "spring", stiffness: 120, damping: 20 }}
    >
      <EventCard event={event} onClick={onEventClick} />
    </MotionDiv>
  )
}

const EventSection = ({ onEventClick, events = fallbackEvents }) => {
  const sectionRef = useRef(null)
  const isMobile = typeof window !== "undefined" && window.innerWidth < 640
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  })

  // Data ImageKit Anda
  const urlEndpoint = IMAGEKIT_URL_ENDPOINT;

  return (
    // Bungkus Section (atau area yg memuat gambar) dengan IKContext
    <IKContext urlEndpoint={urlEndpoint}>
      <section
        ref={sectionRef}
        id="event"
        className="py-20 bg-gray-50"
      >
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-title text-brand-dark font-bold mb-4">
              Kegiatan Kami
            </h2>
            <p className="max-w-3xl mx-auto text-lg font-body text-gray-700">
              Berikut adalah beberapa program kerja unggulan yang kami selenggarakan.
            </p>
          </div>

          <div className="flex flex-col sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-8 relative gap-12">
            {events.map((event, index) => (
              <EventItem
                key={event.id}
                event={event}
                index={index}
                total={events.length}
                isMobile={isMobile}
                scrollYProgress={scrollYProgress}
                onEventClick={onEventClick}
              />
            ))}
          </div>

          <div className="h-32 md:hidden" />
        </div>
      </section>
    </IKContext>
  )
}

export default EventSection
