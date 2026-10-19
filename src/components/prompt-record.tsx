import { Link } from "@tanstack/react-router";

const initialPrompt = "I want to start a new page, and it's going to become the homepage for the Mystic Method. And the other things we've created, we'll find ways to link to them from the homepage. But right now, what I want to do is start working on the idea for this new homepage. And what I want to do is really capture the essence of the Mystic Method. And so I just have this vision to start where maybe it's a fun logo, Mystic Method, and I'm imagining kind of swirly type, and it's written at sort of an angle. And then there's an indicator below that to scroll. And what could be cool is if some smoke was animating in the backgrounds. If there's a way to render a video loop of some animating smoke and then put that in the background, that would be really cool. And it would be cool if it was happening on top of just a whole bunch of different colors, and that those colors are sort of blurring and animating, interacting with each other in strange ways as the clouds go over them. If there's any way to generate a looping video of something like that, I don't know if you have that capability, but that would be really fucking cool. And then the logo is just evocative of wizards, wizardry. I'm thinking of Harry Potter, and that should kind of be a little bit of the feel of this first screen. It should feel magical. And then it's pointing down, and you just kind of see the top of a cloud. And as you scroll, the clouds animate through the frame to reveal the question, what is creativity? Just floating in the middle of a bunch of clouds. So let's start with that. Okay.";
const revisionPrompt = "So this is a good start, I guess, but I want to do something kind of interesting. I want to preserve a record of this site as we work on it, and so I want to store versions, and the way I want to organize them is by calling them home underscore and then a three-digit version number. And so what I want you to do is make this one home001, and then at the very bottom of the design, I want you to add a differently formatted section. And what I want you to do in that section is include the exact text of the prompts that I used to create this page. And it should look kind of distinctly different from the page itself, and again, just be all the way at the bottom. And then what I want you to do after that is make this the default landing page, and I'm just going to give you a couple of updates to make to this design before publishing it there. There meaning as the default index for mysticmethod.com. But I want you to publish this version exactly as it is right now as home_001, and you can just change the existing file name so that we don't also have /home, or just do whatever makes the most sense on your end. And then the existing home page, I just want that to become a secondary page, which we can call-- Just call it /5 for now, the number five. And so what I want you to do here is remove the pause button. I never asked for that. I don't think the background is how I described it. The smoke should be going up and off of the letters. So see if you can pull that off somehow. I don't know how you would achieve that, but this smoke effect looks really nice. Maybe it could just be animating up over the letters, and then you apply a gradient mask to the bottom, and then the top just goes off screen. But I want Mystic Method, the logo, to be more vertically centered on the page. And this looks a little bit cheesy with the stars, and I think it's a little too-- I don't know. It looks a little bit like chocolate, and I want it to look more like maybe something that someone drew with charcoal. That being said, I do like the shape that you've come up with. So maintain the shape and just try it with a different style that looks more like chalk. And then put the word \"the\" small on top of it, maybe over the M, maybe kind of sitting on the top right arc, inner arc of the M. Don't have the text \"Scroll into the unknown.\" That sounds stupid, and just have a down arrow like you have, but maybe make it a little bit bigger. You could have just the word \"scroll,\" actually. And then when I scroll, I want the clouds to move in layers. As I scroll up, it should be multiple layers of clouds. And then when I get into the next section, there should be no hard line. Right now there's a hard line at the bottom of the clouds. So I should see the cloud shape on the bottom too, and that should also be moving in layers as I move into that next section, \"What is creativity?\" And again, I want you to also explore different background effects in that initial screen. I think I was hoping for something more drastic and striking, more colorful, more creative, more evocative. But I want you to do rendered video. I don't want it to be some cheesy scripted CSS animation. So please make it look cool.";
const promptsPagePrompt = "Can you please add the prompts to a subpage and add a link at the very bottom called “Prompts” then capture every update prompt on this page going forward formatted how you have them. Then add a graphic at the bottom of the page above that with a big stylized 5, in a clearly clickable card that links to /5 also I only want you to save an update in a new version when I tell you to. With the prompts indicate the associates page version with a link to that page if it isn’t the latest.";

export type Version = "home_001" | "home_002" | "home_003" | "current";
// Append new update prompts here. "current" = the live homepage at "/".
export const prompts: { date: string; version: Version; text: string }[] = [
  { date: "October 7, 2026", version: "home_001", text: initialPrompt },
  { date: "October 8, 2026", version: "home_002", text: revisionPrompt },
  { date: "October 8, 2026", version: "home_002", text: promptsPagePrompt },
  { date: "October 8, 2026", version: "home_003", text: `This is way too crazy now, but it’s fun so I don’t want to lose that, but I want to tone the intro down at least a little bit. Let’s try keeping the background similar to what it is now just make it loop smoothly and reduce motion somewhat then change the foreground animation. Can you somehow make it look like smoke is coming off of the words in the logo? One technique could be applying a feathered mask to the smoke. 

And then when we scroll, instead of What is creativity, present the word “Creativity” then an invitation to now scroll to the right And as we scroll, the screen will spell out “is a process” one word at a time. I think probably keep it following the downward scroll. 

And as we scroll through these words, have the screen transform from clouds to colorful shards of stained glass, moving from right to left reversing this animation if we go backwards. Have the words appear and disappear as if they’re moving through layers of stained glass. 

Then if we keep scrolling, the shards shoot off in all different direction as an animation fades in of a lightning storm at night seen through a window and over this scene rendered full frame and hi res looping video, place an inspiring quote about creativity or inspiration from a leading thinker. And have some kind of interesting animation occurring with the text. 

And I like how you did the block for 5. Do something similar under that, and instead of 5 do K and this will link to whatiskumara.com use a treatment that complements the style of the box for 5, and contrasts from it. 

And the prompts page looks good. Let keep updating it including with this prompt and let’s start a new version of the design with this prompt, preserving the current home as 002.` },
  { date: "October 19, 2026", version: "current", text: `I hate this new direction. Create a new version in the prompts and change this label to version history then inside make the first page you see start with an index that lists each version with its date link to the prompt which we’ll call source code and link to the design 

Now for the new one I want to see the mystic method logo but have it look like it was cut out of glass and then fill the screen with flames like we’re looking at a fireplace that’s burning with the glass logo floating in the middle of the flames. 

Then as you scroll have the flames scale up towards the viewer and fade to black while the William Blake quote gracefully fade animates in. 

There should be smoke continuously drifting through the screen when this quote is up and the fire should be a rendered video sequence with seamless looping. Then keep the sections below the quote the same for now.` },
];

export function PromptRecord({ version }: { version: Version | "all" }) {
  const list = version === "all" ? prompts : prompts.filter((p) => p.version === version);
  return <footer className="prompt-record"><div className="prompt-record-inner">
    <p className="prompt-record-label">The Mystic Method / Design record</p>
    <h2>{version === "all" ? "Source code" : version === "current" ? "Current homepage" : version}</h2>
    {list.map((p, i) => <article key={i} id={i === list.findIndex((q) => q.version === p.version) ? `source-${p.version}` : undefined}>
      <h3>{String(i + 1).padStart(2, "0")} / {p.date} / {p.version === "current" ? <Link to="/">Current homepage (latest)</Link> : <a href={`/${p.version}`}>{p.version}</a>}</h3>
      <p>{p.text}</p>
    </article>)}
  </div></footer>;
}

const versions: Version[] = ["home_001", "home_002", "home_003", "current"];
export function VersionIndex() {
  return <section className="prompt-record version-index"><div className="prompt-record-inner">
    <p className="prompt-record-label">The Mystic Method / Version history</p>
    <h2>Versions</h2>
    <ol>{versions.map((v) => <li key={v}>
      <strong>{v === "current" ? "Current" : v}</strong>
      <span>{prompts.find((p) => p.version === v)?.date}</span>
      <a href={`#source-${v}`}>Source code</a>
      {v === "current" ? <Link to="/">Design</Link> : <a href={`/${v}`}>Design</a>}
    </li>)}</ol>
  </div></section>;
}
