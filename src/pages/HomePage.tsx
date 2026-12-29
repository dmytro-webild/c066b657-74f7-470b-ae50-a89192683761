import { useMemo, useState } from "react";
import { ExternalLink, Music, Pause, Play, Video } from "lucide-react";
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

type CatalogueFilter = "all" | "youtube" | "spotify";

const YOUTUBE_COUNT = TRACKS.filter((t) => t.source === "youtube").length;
const SPOTIFY_COUNT = TRACKS.filter((t) => t.source === "spotify").length;

const FILTERS: { id: CatalogueFilter; label: string; count: number }[] = [
  { id: "all", label: "All Releases", count: TRACKS.length },
  { id: "youtube", label: "YouTube Videos", count: YOUTUBE_COUNT },
  { id: "spotify", label: "Spotify Audio", count: SPOTIFY_COUNT },
];

export default function HomePage() {
  const { currentIndex, isPlaying, playTrack } = useMusicPlayer();
  const [filter, setFilter] = useState<CatalogueFilter>("all");

  const filteredEntries = useMemo(
    () =>
      TRACKS.map((track, globalIndex) => ({ track, globalIndex })).filter(
        ({ track }) => filter === "all" || track.source === filter,
      ),
    [filter],
  );

  const carouselItems = useMemo(
    () =>
      filteredEntries.map(({ track }) => ({
        image: track.image,
        title: track.title,
        subtitle: track.subtitle,
        mood: track.mood,
        accent: track.accent,
        alt: track.alt,
        source: track.source,
        href:
          track.source === "youtube"
            ? (track.youtubeUrl ?? ARTIST.youtubeChannelUrl)
            : (track.spotifyUrl ?? ARTIST.spotifyArtistUrl),
        hrefLabel:
          track.source === "youtube" ? "Open on YouTube" : "Open on Spotify",
        playLabel:
          track.source === "youtube"
            ? "Play Video"
            : track.spotifyEmbedUrl && track.spotifyEmbedUrl !== ARTIST.spotifyEmbedUrl
              ? "Preview on Spotify"
              : "Open in Spotify",
      })),
    [filteredEntries],
  );

  const activeFilteredIndex = filteredEntries.findIndex(
    (entry) => entry.globalIndex === currentIndex,
  );

  const handlePlayFiltered = (filteredIdx: number) => {
    const entry = filteredEntries[filteredIdx];
    if (entry) {
      playTrack(entry.globalIndex);
    }
  };

  return (
    <>
      <LaunchfolioLoader name={ARTIST.name} role={ARTIST.role} />

      <div id="home" data-section="hero">
        <HeroCardHand
          availability="Our music travelled across 86 countries in 2026"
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
          description="Every official YouTube lyric video and Spotify audio release by Tusharr Medade in an interactive Cover Flow. Filter, drag, scrub, or click any sleeve to listen right here."
          items={carouselItems}
          activeTrackIndex={activeFilteredIndex >= 0 ? activeFilteredIndex : undefined}
          isPlaying={isPlaying}
          onPlayItem={handlePlayFiltered}
          wheel="horizontal"
          filterSlot={
            <>
              {FILTERS.map((item) => {
                const selected = filter === item.id;
                const isSpotifyFilter = item.id === "spotify";
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFilter(item.id)}
                    aria-pressed={selected}
                    className={
                      selected
                        ? isSpotifyFilter
                          ? "spotify-glass-tab-active inline-flex min-h-0 items-center gap-2 rounded-full px-4 py-2 text-[length:var(--text-label)] font-semibold transition-colors"
                          : "btn-primary min-h-0 !rounded-full px-4 py-2 text-[length:var(--text-label)]"
                        : "inline-flex items-center gap-2 rounded-full border border-transparent px-4 py-2 text-[length:var(--text-label)] font-semibold text-muted-foreground transition-colors hover:border-[var(--glass-border)] hover:bg-white/[0.06] hover:text-foreground"
                    }
                  >
                    {item.id === "youtube" && <Video className="size-3.5" aria-hidden="true" />}
                    {item.id === "spotify" && (
                      <Music
                        className={`size-3.5 ${selected ? "text-[#07190e]" : "text-[#1ed760]"}`}
                        aria-hidden="true"
                      />
                    )}
                    <span>{item.label}</span>
                    <span className="tabular-nums opacity-75">{item.count}</span>
                  </button>
                );
              })}
            </>
          }
          footerSlot={
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="spotify-glass-window flex flex-col gap-4 p-4 sm:p-5 lg:col-span-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="spotify-glass-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.08em]">
                      <span
                        className="size-1.5 rounded-full bg-[#1ed760] shadow-[0_0_8px_#1ed760]"
                        aria-hidden="true"
                      />
                      Spotify
                    </p>
                    <h3 className="mt-2 text-[length:var(--text-body-lg)] font-semibold leading-tight text-[#f1fff6]">
                      Top Tracks on Spotify
                    </h3>
                  </div>
                  <a
                    href={ARTIST.spotifyArtistUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#1ed760]/35 bg-[#1db954]/15 px-3 py-1.5 text-[length:var(--text-label)] font-semibold text-[#c9ffdc] transition-colors hover:border-[#1ed760]/65 hover:bg-[#1db954]/28 hover:text-white"
                  >
                    Profile
                    <ExternalLink className="size-3" aria-hidden="true" />
                  </a>
                </div>
                <div className="spotify-glass-frame overflow-hidden rounded-[calc(var(--radius-image)*0.75)]">
                  <iframe
                    src={ARTIST.spotifyEmbedUrl}
                    title={`${ARTIST.name} Top Tracks on Spotify`}
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="block h-[352px] w-full border-0"
                  />
                </div>
              </div>

              <div className="kit-card flex flex-col gap-3 p-4 sm:p-5 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                  <div>
                    <p className="text-[length:var(--text-label)] font-semibold uppercase tracking-[0.08em] text-accent">
                      Complete Index
                    </p>
                    <h3 className="mt-0.5 text-[length:var(--text-body-lg)] font-semibold leading-tight text-foreground">
                      {filter === "all"
                        ? "All Videos & Audio"
                        : filter === "youtube"
                          ? "Official YouTube Lyric Videos"
                          : "Spotify Singles & Top Tracks"}
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={ARTIST.youtubeMusicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-link shrink-0 text-[length:var(--text-label)] underline decoration-border underline-offset-4 hover:decoration-current"
                    >
                      YouTube Music
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </a>
                    <a
                      href={ARTIST.youtubeChannelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-link shrink-0 text-[length:var(--text-label)] underline decoration-border underline-offset-4 hover:decoration-current"
                    >
                      YouTube Channel
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <ul className="grid max-h-[340px] grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
                  {filteredEntries.map(({ track, globalIndex }, i) => {
                    const isActive = globalIndex === currentIndex;
                    return (
                      <li key={track.id}>
                        <button
                          type="button"
                          onClick={() => playTrack(globalIndex)}
                          className={
                            isActive
                              ? "flex w-full items-center justify-between gap-2 rounded-[0.75rem] border border-accent/55 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--primary)_30%,transparent),color-mix(in_srgb,var(--accent)_14%,transparent))] px-3 py-2.5 text-left text-foreground shadow-[0_0_20px_-8px_color-mix(in_srgb,var(--accent)_55%,transparent),inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-md transition-colors"
                              : "flex w-full items-center justify-between gap-2 rounded-[0.75rem] border border-white/8 bg-white/[0.03] px-3 py-2.5 text-left text-muted-foreground transition-colors hover:border-[var(--glass-border)] hover:bg-white/[0.09] hover:text-foreground"
                          }
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span className="w-5 shrink-0 text-[length:var(--text-label)] tabular-nums opacity-65">
                              {String(i + 1).padStart(2, "0")}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-[length:var(--text-small)] font-semibold leading-tight text-foreground">
                                {track.title}
                              </p>
                              <p className="truncate text-[0.7rem] opacity-75">
                                {track.source === "spotify" ? "Spotify" : "YouTube"}
                                {track.duration ? ` · ${track.duration}` : ""}
                              </p>
                            </div>
                          </div>
                          {isActive && track.source === "youtube" && isPlaying ? (
                            <Pause className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
                          ) : track.source === "spotify" ? (
                            <Music
                              className={`size-3.5 shrink-0 ${isActive ? "text-[#1db954]" : "opacity-65"}`}
                              aria-hidden="true"
                            />
                          ) : (
                            <Play className="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          }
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
              href: ARTIST.spotifyArtistUrl,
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
              href: ARTIST.youtubeChannelUrl,
            },
            {
              text: "YouTube Music",
              href: ARTIST.youtubeMusicUrl,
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
                "Yes. Click Play Music in the hero, filter between YouTube videos and Spotify audio in the Cover Flow, or use the player dock in the corner to jump between every release.",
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
            href: ARTIST.spotifyArtistUrl,
          }}
          imageSrc={ARTIST.cinematicVisual}
          imageAlt="Atmospheric cinematic music visual"
        />
      </div>
    </>
  );
}
