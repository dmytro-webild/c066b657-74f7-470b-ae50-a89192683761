import { Outlet } from "react-router-dom";
import NavbarPillCollapse from "@/components/navbars/NavbarPillCollapse";
import FooterCycleWordmark from "@/components/sections/footer/FooterCycleWordmark";
import { MusicPlayerProvider } from "@/context/MusicPlayerContext";
import MusicPlayerDock from "@/components/MusicPlayerDock";
import CinematicAtmosphere from "@/components/kit/CinematicAtmosphere";
import { ARTIST } from "@/data/music";

export default function Layout() {
  return (
    <MusicPlayerProvider>
      <div
        className="relative isolate flex min-h-svh flex-col bg-transparent text-foreground"
        data-button="square"
        data-card="glass"
        data-pattern="none"
      >
        <CinematicAtmosphere />
        <header data-webild-section="Header">
          <NavbarPillCollapse
            brand={ARTIST.name}
            avatarSrc="https://storage.googleapis.com/webild/users/user_3NXkwdrgq0kHwQnTwBFQvWcoSg4/uploaded-1798442543017-z44o7idt.jpg"
            navItems={[
              { name: "Home", href: "#home" },
              { name: "Catalogue", href: "#catalogue" },
              { name: "The Artist", href: "#about" },
              { name: "Yuga Project", href: "#yuga-project" },
              { name: "Work", href: "#services" },
            ]}
            cta={{
              text: "Listen Now",
              href: "#catalogue",
            }}
          />
        </header>
        <main
          className="relative z-10 flex-grow"
          data-button="square"
          data-card="glass"
          data-pattern="none"
        >
          <Outlet />
        </main>
        <footer data-webild-section="Footer" data-section="footer" className="relative z-10">
          <FooterCycleWordmark
            brand={ARTIST.name}
            titleLead="Let's"
            cycleWords={["compose", "produce", "create"]}
            titleQuiet="music without limits."
            contacts={[
              {
                label: "Enquiries",
                text: "Send a message",
                href: "#contact-booking-card",
              },
              {
                label: "Official Website",
                text: "tusharrmedade.in",
                href: "https://tusharrmedade.in",
              },
            ]}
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
            links={[
              { text: "Catalogue", href: "#catalogue" },
              { text: "The Artist", href: "#about" },
              { text: "The Yuga Project", href: "#yuga-project" },
              { text: "Work With Me", href: "#services" },
              { text: "Enquiries", href: "#contact-booking-card" },
            ]}
            copyright="© 2026 Tusharr Medade. Music. Without limits."
            socialsLabel="Listen Everywhere"
            menuTitle="Navigation"
          />
        </footer>
        <MusicPlayerDock />
      </div>
    </MusicPlayerProvider>
  );
}
