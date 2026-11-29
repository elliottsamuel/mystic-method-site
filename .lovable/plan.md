# Agency frame headline and bio close button

## 1. Headline under the logo
- Remove the large "The Mystic Method" headline under the logo.
- Show only "A new type of marketing agency." in the smaller pink headline style, all on one size.
- Body copy otherwise stays as it is.

## 2. Close button on the "Hi, I'm Mystic" popup
- Make the X in the top corner close the popup when tapped, and keep Escape working.
- Likely cause, to confirm first: the popup's content layer sits on top of the X and catches the tap. The fix is to put the X above the content.
- Check by tapping the X on a phone-sized screen and confirming the popup closes and the homepage is back where you left it.

## Note
- You also mentioned changing "industry rates" to "a fortune," then said the headline is all you want changed. I'm leaving the body copy as is. Say if you want "a fortune" too.

## Technical notes
- In index.tsx, remove the `#ls-hi` h2 and keep `aria-labelledby` pointing at the subhead, rendered as the h2.
- `.ls-bio-close`: add z-index 2 and render it after the content.
- Test with a Playwright click (actionability check) on the X, then expect the dialog to be hidden.
