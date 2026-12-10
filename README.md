# Dominion Advisor

A small helper panel for [dominion.games](https://dominion.games) that suggests what to buy and play. Base set only, 2 players. It only gives advice: it never clicks or plays for you.

## Install (one time)

1. **Install Tampermonkey** in Brave or Chrome from the Chrome Web Store.
2. **Allow user scripts** (newer Chrome/Brave need this):
   - Open `chrome://extensions` (Brave: `brave://extensions`).
   - Turn on **Developer mode** (top right).
   - Click **Details** on Tampermonkey and turn on **Allow user scripts** if you see it.
3. **Install the loader**: open this link and click **Install** on the Tampermonkey page:
   https://raw.githubusercontent.com/paulohsandrade/beating-felipe-in-dominion/main/loader.user.js

## Use

1. Go to https://dominion.games and log in.
2. Start a game (against bots to practise, or a private game with a friend).
3. A small panel titled **Dominion advisor vX.Y.Z** appears in the top-right corner of the page.
   - **Move it**: drag the panel by its title bar. It remembers where you put it.
   - **Collapse it**: click the **–** button in the title bar; click **+** to open it again.
4. If the panel does not show up, check that Tampermonkey is enabled and the loader script is switched on in the Tampermonkey menu, then reload the page.

## Updates

Nothing to do. The loader fetches the newest version from GitHub every time you load the page, so just **reload the page** (F5) to get the latest advice. The version number is shown in the panel title.
