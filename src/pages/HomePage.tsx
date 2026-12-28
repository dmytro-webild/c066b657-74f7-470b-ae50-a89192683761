import LaunchfolioLoader from "@/components/kit/LaunchfolioLoader";
import HeroCardHand from "@/components/sections/hero/HeroCardHand";
import LiquidGlassCarousel from "@/components/library/osmo/sliders/LiquidGlassCarousel";
import AboutPortraitHistory from "@/components/sections/about/AboutPortraitHistory";
import YugaProjectSection from "@/components/sections/yuga/YugaProjectSection";
import FeaturesToolStackList from "@/components/sections/features/FeaturesToolStackList";
import FaqStickyBooking from "@/components/sections/faq/FaqStickyBooking";
import ContactBookingCard from "@/components/sections/contact/ContactBookingCard";
import { useMusicPlayer } from "@/context/musicPlayerState";
import { ARTIST, PLATFORMS, TRACKS, YUGA_SERIES } from "@/data/music";

const CAROUSEL_ITEMS = TRACKS.map((track) => ({
  image: track.image,
  title: track.title,
  subtitle: track.subtitle,
  mood: track.mood,
  accent: track.accent,
  alt: track.alt,
  href: track.youtubeUrl,
}));

export default function HomePage() {
  const { currentIndex, isPlaying, playerMode, playTrack } = useMusicPlayer();

  return (
    <>
      <LaunchfolioLoader name={ARTIST.name} role={ARTIST.role} />

      <div id="home" data-section="hero">
        <HeroCardHand
          availability="One artist. Unlimited reach."
          titleQuiet="The world of"
          title={ARTIST.name}
          descriptionLead="Vocalist, musician and producer."
          description="Over the last two years, turning emotions into cinematic music experiences."
          primaryButton={{
            text: "Play Music",
            href: "#catalogue",
            onClick: () => playTrack(0),
          }}
          secondaryButton={{
            text: "Explore Catalogue",
            href: "#catalogue",
          }}
          images={[
            {
              src: ARTIST.heroPortrait,
              alt: "Tusharr Medade portrait",
            },
          ]}
          introDelay={1.15}
        />
      </div>

      <div id="catalogue" data-section="catalogue">
        <LiquidGlassCarousel
          titleQuiet="01 / Official Releases"
          title="Spin the Catalogue"
          description="Official lyric videos and songs from Tusharr Medade. Drag or step through the glass lens and click to play with sound inside the site."
          items={CAROUSEL_ITEMS}
          activeTrackIndex={currentIndex}
          isPlaying={isPlaying && playerMode === "youtube"}
          onPlayItem={playTrack}
          wheel="horizontal"
        />
      </div>

      <div id="about" data-section="about">
        <AboutPortraitHistory
          titleQuiet="02 / The Artist"
          title="Not Just Songs. A Body of Work."
          imageSrc={ARTIST.silhouettePhoto}
          imageAlt="Tusharr Medade silhouette lit in deep crimson"
          name={ARTIST.name}
          role={ARTIST.role}
          socials={[
            {
              text: "Spotify",
              href: "https://open.spotify.com/artist/239ly1nbPrejM38qzDZBgg",
            },
            {
              text: "JioSaavn",
              href: "https://www.jiosaavn.com/artist/tusharr-medade-songs/lhEdLQDazeE_",
            },
            {
              text: "Gaana",
              href: "https://gaana.com/artist/tusharr-medade",
            },
            {
              text: "YouTube",
              href: "https://youtube.com/channel/UC5O1yNTfKDc_6OfcvMp6uvg/",
            },
            {
              text: "SoundCloud",
              href: "https://soundcloud.com/tusharrmedade",
            },
            {
              text: "Amazon Music",
              href: "https://music.amazon.com/browse/tracks/artist/B0GWJZ25B4/popular-songs",
            },
          ]}
          paragraphs={[
            {
              lead: "Meet Tusharr Medade.",
              text: "I am a vocalist, musician, and producer. Over the last two years, I have been quietly building a body of work that does one thing — turns emotions into cinematic music experiences.",
            },
            {
              lead: "Two worlds, one heartbeat.",
              text: "My songs live in the space between feeling and sound: tender Hindi love songs, dark anthems that turn pain into power, Marathi dance tracks, and the sacred mantras and epic retellings of The Yuga Project.",
            },
            {
              lead: "Press play, and the world quiets.",
              text: "I don't write music to fill silence. I write it to give you room — room to feel your own life story, to sit with what hurts, what heals, and what still hopes.",
            },
          ]}
        />
      </div>

      <div id="yuga-project" data-section="yuga-project">
        <YugaProjectSection
          titleQuiet="03 / The Yuga Project"
          title="A Devotional Space"
          description="Where timeless spirituality meets modern cinematic music — ancient Sanskrit stotrams, sacred mantras, and epic retellings reimagined through cinematic orchestration, ambient textures, and soulful vocals."
          stats={[
            { value: "400K+", label: "Streams & growing" },
            { value: "3", label: "Devotional series" },
          ]}
          items={YUGA_SERIES}
        />
      </div>

      <div id="services" data-section="features">
        <FeaturesToolStackList
          titleQuiet="04 / Work With Me"
          title="Let's Create Something Together"
          toolsLabel="Listen everywhere"
          tools={PLATFORMS.map((p) => ({
            name: p.name,
            icon: p.icon,
          }))}
          items={[
            {
              title: "Collaborations",
              description: "Co-writes, vocal features, and production partnerships.",
              icon: "Mic",
              href: "#contact-booking-card",
            },
            {
              title: "Sync & Licensing",
              description: "Place songs in film, TV, ads, and digital content.",
              icon: "Film",
              href: "#contact-booking-card",
            },
            {
              title: "Brand Partnerships",
              description: "Advertising integrations, campaigns, and sonic identity.",
              icon: "Sparkles",
              href: "#contact-booking-card",
            },
            {
              title: "UGC & Influencers",
              description: "Reels, creator partnerships, and social amplification.",
              icon: "Share2",
              href: "#contact-booking-card",
            },
            {
              title: "Booking & Live",
              description: "Performances, curated sets, and appearances.",
              icon: "Music",
              href: "#contact-booking-card",
            },
            {
              title: "Press & Media",
              description: "Interviews, features, editorial coverage, and EPK enquiries.",
              icon: "Newspaper",
              href: "#contact-booking-card",
            },
          ]}
        />
      </div>

      <div id="faq" data-section="faq">
        <FaqStickyBooking
          titleQuiet="05 / Details"
          title="Common Questions"
          items={[
            {
              title: "Can I play Tusharr Medade's music right here?",
              description:
                "Yes. Click Play Music in the hero, select any release in the glass carousel, or open the player dock in the corner to switch between official lyric videos and the Spotify artist player.",
            },
            {
              title: "Where can I stream the full catalogue?",
              description:
                "Releases are available across Spotify, JioSaavn, Gaana, YouTube, YouTube Music, SoundCloud, and Amazon Music. Availability may vary by region.",
            },
            {
              title: "What is The Yuga Project?",
              description:
                "A devotional music space by Tusharr Medade spanning TYP Originals, TYP Reimagined, and Mantram & Stotram — uniting ancient Sanskrit chants, Shiva stotrams, Krishna bhajans, and cinematic orchestration with over 400,000+ streams.",
            },
            {
              title: "How can I collaborate or license a song?",
              description:
                "Use the enquiry form below for collaborations, sync and licensing, brand partnerships, reels and UGC campaigns, live bookings, or press enquiries.",
            },
          ]}
          booking={{
            titleQuiet: "Open to creators & brands",
            title: "Work with Tusharr",
            description:
              "No detail is too small. Share your brief, timeline, or idea and let's build something lasting.",
            imageSrc: ARTIST.heroPortrait,
            imageAlt: "Tusharr Medade",
            cta: {
              text: "Send an Enquiry",
              href: "#contact-booking-card",
            },
          }}
        />
      </div>

      <div id="contact-booking-card" data-section="contact">
        <ContactBookingCard
          titleQuiet="06 / Enquiries"
          title="Start a Conversation"
          fields={{
            name: "Name",
            email: "Email",
            message: "Tell me about your collaboration, sync brief, booking, or project",
          }}
          submitText="Send enquiry"
          cardQuiet="Official Catalogue"
          cardTitle="Listen on Spotify"
          cardDescription="Stream Hindi love songs, dark anthems, Marathi dance tracks, and The Yuga Project releases on Spotify, JioSaavn, Gaana, and YouTube."
          cta={{
            text: "Open Spotify",
            href: "https://open.spotify.com/artist/239ly1nbPrejM38qzDZBgg",
          }}
          imageSrc={ARTIST.cinematicVisual}
          imageAlt="Atmospheric cinematic music visual"
        />
      </div>
    </>
  );
}
