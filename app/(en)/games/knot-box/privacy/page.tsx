import { PageHead, Wrap } from '@/components/ui';
import { site } from '@/content/site';
import { pageMetadata } from '@/lib/metadata';

/**
 * Privacy policy of Knot Box, an Android game by iNET (Parsa's games label). Google Play needs a
 * public address for it; this is the address entered in Play Console. English only, like the
 * game's store listing. Keep it in line with the game's Data safety form in Play Console: when
 * the game starts collecting something new, change both.
 */
const UPDATED = '26 November 2026';
const PATH = '/games/knot-box/privacy';

export const metadata = pageMetadata({
  title: `Knot Box privacy policy – ${site.name}`,
  description: 'What the Knot Box game collects, why, and how to have it deleted: ranking nickname and scores, and the data Google AdMob uses for ads.',
  path: PATH,
  locales: ['en']
});

export default function Page() {
  return (
    <>
      <PageHead
        scene={4}
        crumbs={[
          { name: 'Home', href: '/' },
          { name: 'Games', href: '/games' },
          { name: 'Knot Box privacy', href: PATH }
        ]}
        title={
          <>
            Knot Box <span className="italic text-ember">privacy</span>
          </>
        }
        lead={`How the Knot Box game, made by iNET, handles your information. Last updated ${UPDATED}.`}
      />

      <Wrap className="pb-24">
        <div className="prose min-w-0 max-w-[70ch]">
          <p>
            Knot Box is a puzzle game for Android made by iNET (&ldquo;we&rdquo;), the games label of {site.name}. This page
            explains what information the game uses, why, and what you can do about it.
          </p>

          <h2 id="short-version">In short</h2>
          <ul>
            <li>You can play the whole game without an account, without giving your name and without an internet connection.</li>
            <li>If you join the world ranking, we keep the nickname you choose, your scores and a random id for your install.</li>
            <li>The game shows ads from Google AdMob, which uses your device&rsquo;s advertising id and similar data to show and measure ads.</li>
            <li>We do not sell your data.</li>
          </ul>

          <h2 id="ranking">The world ranking</h2>
          <p>Only if you open the ranking and choose a nickname, the game sends to our server:</p>
          <ul>
            <li>the <strong>nickname</strong> you type (please do not use your real name);</li>
            <li>your <strong>scores</strong>: highest level, Rush record and total stars;</li>
            <li>a <strong>random id</strong> created for your install, so your scores stay yours. It is not linked to your name, phone number or Google account.</li>
          </ul>
          <p>
            Your nickname and scores are shown to other players in the ranking. Nicknames are checked against a list of
            offensive words, and you can report or block a nickname in the game. Reported names are reviewed and removed
            if they break these rules.
          </p>

          <h2 id="advertising">Advertising</h2>
          <p>
            The game is free and shows ads through <strong>Google AdMob</strong>. To show and measure ads and to prevent
            fraud, Google may collect your device&rsquo;s advertising id, your IP address and the approximate location it
            gives, how you interact with ads, and technical information about your device and the app. This is covered by
            Google&rsquo;s own policy:{' '}
            <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
              How Google uses information from sites or apps that use its services
            </a>
            .
          </p>
          <p>
            Where the law requires it (for example in the European Economic Area, the United Kingdom and Switzerland), the
            game asks for your consent before personalised ads are shown, and you can change your choice later. You can
            also reset or delete your advertising id in your Android settings.
          </p>

          <h2 id="on-your-phone">What stays on your phone</h2>
          <p>
            Your progress, coins, items and settings are saved only on your phone. They are removed when you uninstall the
            game or clear its data. If you allow notifications, the game sets one reminder on your phone for your daily
            gift; no data is sent for this.
          </p>

          <h2 id="children">Children</h2>
          <p>
            Knot Box is not directed at children under 13, and we do not knowingly collect information from them. If you
            believe a child has entered a nickname in the ranking, write to us and we will delete it.
          </p>

          <h2 id="delete">Keeping and deleting your data</h2>
          <p>
            Ranking data is kept while you use the ranking. To erase it, open <strong>Ranks</strong> in the game and choose{' '}
            <strong>Delete data</strong>: your nickname, id and scores are removed from our server. You can also email us at{' '}
            <a href={`mailto:${site.email}?subject=Knot%20Box%20data%20deletion`}>{site.email}</a> with your nickname and we
            will delete it within 30 days.
          </p>

          <h2 id="security">Security</h2>
          <p>
            Ranking data is sent over an encrypted connection (HTTPS) and stored on a server with restricted access. No
            system is perfectly secure, but we collect as little as possible so there is little to lose.
          </p>

          <h2 id="sharing">Sharing</h2>
          <p>
            We do not sell or rent your data. Apart from Google AdMob as described above, we share nothing with third
            parties unless the law requires it.
          </p>

          <h2 id="changes">Changes and contact</h2>
          <p>
            We may update this policy when the game changes; the date at the top shows the latest version. Questions or
            requests: <a href={`mailto:${site.email}?subject=Knot%20Box%20privacy`}>{site.email}</a>.
          </p>
        </div>
      </Wrap>
    </>
  );
}
