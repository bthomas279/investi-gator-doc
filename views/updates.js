/* ==========================================================================
   Investi-gator — update log / patch notes

   The single source of truth for the "Updates & Patch Notes" feed (#updates)
   and for the "What's New" summary in the demo section. main.js reads this
   global and renders both, so adding an update means editing this file only.

   Same plain-script pattern as detection-styles.js: no bundler, works over
   file:// and GitHub Pages alike.

   ---------------------------------------------------------------------------
   ADDING AN UPDATE
   Put the newest entry at the top of the array — order here is the order on
   the page. Every field except `title`, `date`, and `type` is optional.

     type      "major" — big card with a thumbnail (see `thumb`)
               "minor" — compact one-line row with a gator head icon
     kicker    Small label above the title ("Major Update", "Patch Notes"…)
     title     Headline, shown on the card and at the top of the popup
     date      "YYYY-MM-DD". Drives the date grouping and the "Posted" line.
     thumb     { src, alt, width, ratio, fit } — major cards only; ignored on
               minor ones. See SIZING THUMBNAILS for the last three.
     excerpt   The lead-in, written once and used twice: it previews the
               update on a major card and opens the popup as its first
               paragraph. Worth writing for minor updates too — their card is
               too compact to show it, but the popup still leads with it.
     sections  The notes themselves, in the order they should appear
     media     Shorthand for a single image / video at the very bottom
     table     Shorthand for a single table at the very bottom (after media)
     whatsNext What you're working on now. Rendered last, below the media, in
               its own highlighted panel. Write it as a plain string (one
               paragraph), an array of strings (bullets), or the full block
               form { heading, text, items } when the default "What's Next?"
               heading needs changing. Leave it out and no panel appears.

   SECTIONS
   `sections` is an ordered list of blocks. A block is either a run of notes,
   a piece of media, a table, or file links, so writing can continue below
   any of them:

     sections: [
       { heading: 'Balance', items: ['...', '...'] },
       { media: { kind: 'image', src: '...', caption: '...' } },
       { table: { headers: ['...', '...'], rows: [['...', '...']] } },
       { files: [{ src: '...', title: '...', icon: 'sequence' }] },
       { heading: 'Known issues', text: 'Still shaking these out.' },
     ]

   In a notes block, `heading`, `text` (one string or an array of them, for
   prose paragraphs), and `items` (bullets) are all optional — use whichever
   the update calls for.

   MEDIA
   A media block, and the top-level `media` shorthand, take one of:

     { kind: "image", src: "...", alt: "...", caption: "..." }
     { kind: "video", src: "...", poster: "...", caption: "..." }
     { kind: "embed", src: "https://www.youtube.com/embed/ID",
       title: "...", caption: "..." }

   Leave media out entirely for a text-only popup. Use the top-level `media`
   field when it belongs at the end, and a media block inside `sections` when
   something needs to follow it.

   SIZING MEDIA
   By default a slot is a 16:9 frame with the image cropped to fill it. Three
   optional fields retune a single slot without touching any other image:

     ratio     Frame shape, as a CSS aspect-ratio: '16 / 9', '4 / 3', or the
               image's own pixel dimensions ('1331 / 208') to show all of it
               with nothing left over
     fit       'cover' (default, crops to fill) or 'contain' (zooms out until
               the whole image is visible, letterboxing the leftover space).
               Ignored on embeds.
     maxWidth  Caps how wide the frame gets — '440px', '60%'. Useful for a
               small screenshot that looks stretched at full width.

   The wide metrics strip in the first entry below shows the pair in use.

   Whatever the frame ends up being, an image in the popup can be clicked to
   open full screen, and clicked again there to go to its actual pixel size —
   so a dense screenshot stays readable without a giant frame. Set
   `zoom: false` on a slot that shouldn't do that.

   SIZING THUMBNAILS
   A major card's thumbnail defaults to a 240px-wide, 16:9 frame with the
   image cropped to fill it. The same kind of optional fields retune it, on
   that card alone:

     width     How wide the thumbnail column is — '320px', '30%'. The frame's
               height follows from this and `ratio`.
     ratio     Frame shape, same as on a media slot ('4 / 3', '1200 / 800')
     fit       'cover' (default, crops to fill) or 'contain' (shows the whole
               image, letterboxed)

   On phone-width screens the thumbnail always spans the full card, so
   `width` only applies on wider screens.

   TABLES
   A table block, and the top-level `table` shorthand, take:

     { table: { headers: ["Metric", "V1", "V2"],
                rows: [["FPR", "12%", "4%"], ["FNR", "8%", "6%"]],
                caption: "...", maxWidth: "..." } }

   `headers` is optional — leave it out for a headerless table. `rows` is a
   list of rows, each a list of cell strings in column order; every row
   should have the same number of cells as `headers` (when given). `caption`
   and `maxWidth` behave the same as they do on a media slot. Wide tables
   scroll horizontally inside the popup rather than overflowing it.

   FILES
   For something too big to preview in a media slot (the UML diagrams, a
   long PDF), a files block shows a compact card per file instead. Clicking
   a card opens the file in a new tab, where the browser's own zoom makes it
   readable. Cards sit side by side and stack on phones:

     { files: [
         { src: "public/images/uml-post-sequence-v0.4.png",
           title: "Post sequence diagram",
           description: "How one post goes from the feed to a badge to its reasoning.",
           icon: "sequence",
           details: "3649 × 3448 · 462 KB" },
         { src: "public/images/uml-component-v0.4.png",
           title: "Component diagram",
           description: "Which files talk to which, across each extension context.",
           icon: "component",
           details: "2662 × 1468 · 92 KB" },
     ] }

     src          Required. A path inside the site (like the images above) or
                  a full https:// address.
     title        Card heading. Defaults to the file name.
     description  Optional one-liner under the title. **Bold** works.
     icon         "sequence", "component", or "file" (the default, a page).
     details      Optional extra info for the small gray line. The file type
                  (PNG, PDF…) is read from `src` and "opens in a new tab" is
                  always added, so the line above reads
                  "PNG · 3649 × 3448 · 462 KB · opens in a new tab".

   One file works too: `files: [{ ... }]` with a single entry.

   Inside `excerpt`, `text`, `items`, `whatsNext`, table cells, and captions,
   wrap text in **double asterisks** to bold it. Everything else is escaped,
   so angle brackets and ampersands are safe to type literally.
   ---------------------------------------------------------------------------

   @typedef {{ kind: "image" | "video" | "embed", src: string, alt?: string,
               poster?: string, title?: string, caption?: string,
               ratio?: string, fit?: "cover" | "contain",
               maxWidth?: string, zoom?: boolean }} UpdateMedia
   @typedef {{ headers?: string[], rows: string[][], caption?: string,
               maxWidth?: string }} UpdateTable
   @typedef {{ src: string, title?: string, description?: string,
               icon?: "sequence" | "component" | "file",
               details?: string }} UpdateFile
   @typedef {{ heading?: string, text?: string | string[], items?: string[],
               media?: UpdateMedia, table?: UpdateTable,
               files?: UpdateFile[] }} PatchBlock
   @typedef {{ type: "major" | "minor", kicker?: string, title: string,
               date: string, thumb?: { src: string, alt?: string,
                 width?: string, ratio?: string,
                 fit?: "cover" | "contain" },
               excerpt?: string, sections?: PatchBlock[],
               media?: UpdateMedia, table?: UpdateTable,
               whatsNext?: string | string[] | PatchBlock }} Update
   @type {Update[]}
   ========================================================================== */
var UPDATES = [
  {
    type: "major",
    kicker: "Major Update",
    title: "Patch 0.4.0: BIG logic cleanup + couple new features, docs interactivity update, extension UMLs, future steps. ",
    date: "2026-11-16",
    thumb: {
      src: "public/images/delete_cache_setting.png",
      alt: "Picture of cache setting",
      ratio: "800 / 600",
    },
    excerpt:
      "It's been over a month since my last update, and fortunatly that month was spent in good use. " +
      "For the most part, most of that time was spent completing a big cleanup of the general code logic. I've basically been re-organizing and re-structuring " +
      "all of the methods, functions, and flow in order to improve readability, reduce redundancy, debugging, and to prepare the extension for new future features. " +
      "These changes have been fueled by my experiences volunteering with other organizations. I've been exposed to how the stucture of a project should look like, and I'm hoping " +
      "this cleanup will help make Investi-gator more official and easier to develop in the future. The docs are also using the cleaned logic bundle too.",
    
    sections: [
      {
        text: "Since the cleanup is finished, I created UMLs of the extension's components/architecture and the processes it performs for every social media post. You can view them below."
      },
      {
        files: [
          { src: "public/images/uml-post-sequence-v0.4.png",
            title: "Post Sequence Diagram",
            description: "Investi-gator's step-by-step actions when processing each post.",
            icon: "sequence",
            details: "3649 × 3448 · 462 KB" },
          { src: "public/images/uml-component-v0.4.png",
            title: "Component Diagram",
            description: "Current communication between every file.",
            icon: "component",
            details: "2662 × 1468 · 92 KB" },
        ]
      },
      {
        heading: "Documentation Site Updates",
        text: "Hopefully you noticed some of the updates I've made to Investi-gator's website as well. I wanted visiting here to feel less static and a bit more lively. So, after some brainstorming (and a lot of prompts...), I created some " +
        "cool little UI features. I also made some site navigation changes to make traversing the site on mobile smoother. The model demo page recieved a UI upgrade too, as well as more flexible character inputs (I give more details on the demo page)."
      },
      {
        text: "This site was never the main focus of the project, so don't expect there to be much more individual UI enhancements in the future. I'll still be giving development updates here along with new models and their most recent versions."
      },
      {
        heading: "New Extension Features:",
        items: [
          "Users can now download the classificaiton and reasoning cache from chrome storage. The caches hold the post text, model classification/reasoning outputs, " +
          "and some other stuff like the platform. It's mainly meant for me since it could be helpful with finding potential classification patterns with the models, but data analysts may also find it helpful.",
          "The caches are now saved in chrome local storage. This means that both caches won't clear when your browser closes anymore. Of course, you can delete your cache in the settings too. This can take up space, so I plan on creating an option to save " +
          "the caches in local storage or just keep them in session storage (deletes when the session ends)."
        ]
      },
      {
        media: {
          kind: "image",
          src: "public/images/delete_cache_setting.png",
          alt: "Cache Settings",
          caption: "Current look of the new settings (the local/server option is not operational). UI is not final.",
          ratio: "100 / 50",
          fit: "contain",
        },
      },
      {
        text: "In just a couple of weeks Investi-gator will be 6 months in development, which would officially pass the development span of my last project. " +
        "I'm very proud to have been dedicated to this project for so long, but I don't like the idea of gatekeeping it until it's 100% complete at the rate it's going. So, I will hopefully release it SOON!"
      },
      {
        heading: "About Investi-gator's Release",
        text: "I think it's pretty clear that Investi-gator will likely not be finished by the end of the fall semester. It was a bit unrealistic to expect myself finish it on time with the quality " +
        "I want it to have. I was expecting this to happen, so for the past couple months I purposely set myself up to where I can open the extension whenever I want. I think you waited long enough, so once I finish a few things I'll release it and periodically provide it updates (like other models, new platforms, etc.). ",
      },
      {
        text: "Currently, the plan prior to release is to improve the scam and AI text classifier enough to where I'm very satisfied with them, do another round of software debugging and UI upgrades, and heavily update the documentation " +
        "on the GitHub repo, HF model repos, and the docs website. Once those three things are finished, here's how release will likely go: ", 
        items: [
          "Edge will not be 100% compatible: Unfortunately for some reason Edge stopped being fully compatible with Investi-gator since July and I have no clue why. You can still try to use it there but it'll likely not work on some social media platforms. ",
          "I will open Investi-gator's GitHub and I will give you steps for how to unpack it on chrome by yourself.",
          "For you non-technical folks, I will aim to get Investi-gator approved and published on the Chrome Extension Store platform! " +
          "Unfortunately, hand-held IOS/Android devices mostly do not support chrome extensions.",
          "I will periodically update Investi-gator. Not sure how often, but I'll make sure all of the features advertised are eventually implemented."


        ]
      },
      
    ]
  },
  {
    type: "major",
    kicker: "Major Update",
    title: "V2 scam detector tuned and implemented! System optimizations, model migration to Hugging Face Hub, and more",
    date: "2026-10-14",
    thumb: {
      src: "public/images/oct10-bp.png",
      alt: "Picture of scam/spam V2",
      ratio: "1200 / 800",
    },
    excerpt:
      "V2 of the scam detector has finally been trained, tested, and implemented. For this version, I had to think a lot about the types of data that were missing from V1.5's training. " +
      "Based off the results I will show below and some initial testing in the field, I will definitely need to further tune the model again some point later." +
      "",
     
    sections: [
      {
        heading: "Datasets:",
        text: "Just like with the V2 AI-text classifier, I wanted V2 of the scam detector to tackle a lot of false flags that were present in V1.5 " +
          "Some biases I noticed from V1.5 resulting in false flags included cases of plugging, mentions of money, self advertising, job advertising, etc. I figured gathering data to solve these problems would be easier than the data gathering needed for v2, but I was quickly proven wrong." +
          " Here are V2's datasets and OODs:"
      },
      {
        table: {      
          headers: ["Dataset", "Contents", "OOD"],
          rows: [
            [
              "Webis",
              "Reddit posts pre 2020. Focus on subreddits that trigger false positives often.",
              "Posts from untrained subreddits",
            ],
            [
              "Kai",
              "Twitter posts pre 2020. Includes normal and real scam/spam posts.",
              "200+ Twitter posts of varying topics",
            ],
            [
              "ucirvine sms",
              "SMS scam/spam messages",
              "N/A",
            ],
            [
              "ealvardob phishing",
              "Phishing scam/spam",
              "N/A",
            ],
            [
              "Manaul fp",
              "Posts that triggered false postives from V1.5 and V1.0. Includes Reddit, Twitter and LinkedIn.",
              "Some more false positives (not technically an OOD, but helpful)",
            ],
            [
              "Synthetic Gemini Example",
              "Gemini-generated scam messages (of varying types)",
              "N/A",
            ],
            [
              "Russian Trolls", 
              "Malicous bot posts. Specifically for OOD testing",
              "About 100 samples from the dataset."
            ],
          ],
        },
      },
      {
        text: "The site that made these issues V1.5 had most obvious was on LinkedIn. Due to most posts linking, advertising, or announcing something it completely tripped up the model. " +
        "I wish I was able gather hundreds of false positives on LinkedIn, or LinkedIn posts in large batches. Unfortunatly, that data is either free but time consuming through manually grabbing posts, or fast but costly due to buying datasets. ", 
      },
      {
        text: "I believe lot of positive and negative LinkedIn style example posts would've really improved the model much more on that platform (similar to how webis and kai improved the AI-text classifier for V2 on Reddit and Twitter). " + 
        "Future training will likely include even more LinkedIn posts to prevent false positives. Below are the results from training and testing:"
      },
      {
        media: {
          kind: "image",
          src: "public/images/v2_scam_class_report.png",
          alt: "Investi-gator's AI-Text Detector OOD Eval in 0.5 threshold",
          caption: "Classification report after training",
          ratio: "100 / 50",
          fit: "contain",
        },
      },
      {
        media: {
          kind: "image",
          src: "public/images/v2_scam_ood.png",
          alt: "Investi-gator's AI-Text Detector OOD Eval in 0.5 threshold",
          caption: "OOD testing results",
          ratio: "1331 / 300",
          fit: "contain",
        },
      },
      {
        text: "Compared to AI-Text, V2 scam shows clear understanding of it's training data. You may be wondering why I included a dataset named 'Russian trolls' for OOD testing. Something that I need to figure out regarding scam detection in general is what malicious patterns the current model is able to notice, what it "+
        "incorrectly notices, and what it can't notice. Russian trolls isn't a good training dataset for this model due to it's subjects not having a negative (not spam) counterpart. If I were to include it, " +
        "the model could very well assume that political posts or certain mentioned names equals 'Scam' which isn't true. "
      },
      {
        text: "While unfit for training, it allows me to get an idea of the strengths an weakness of the model, and based on the OOD testing, the V2 Scam detector cannot detect malicous bots as shown in the examples from Russian Trolls. " +
        "Eventually, I will test the scam detector on more untrained datasets to see how it performs."
      },
      {
        heading: "New Updates",
        items: [
          "V2 Scam Detector (as stated before)",
          "The extension now can't process posts that are not mostly English. The models cannot process languages other than English, so posts containing other language are always falsely flagged.",
          "Model Migration to Hugging Face Hub (More infromation below).",
          "Indicator on popup when models are running through posts.",
          "UI updates for the settings and popup regarding model migration (download icons, bars, buttons). When LinkedIn inference is fully operational, I'll make a new demo video,",
          "New settings features (not all operational currently)."
        ]
      },
      {
        media: {
          kind: "image",
          src: "public/images/loading-bars.png",
          alt: "Model loading bars",
          caption: "Popup visuals when models first download",
          ratio: "100 / 50",
          fit: "contain",
        },
      },
      {
        heading: "About Model Migration",
        text: "As Investi-gator continues in development, I have to think more and more about how others will be able to access the extension and these models. " +
        "Making users manually download the models in their device storage and add it into the logic is not optimal. Instead I opted to have the extension download the models to browser storage from Hugging Face " +
        "Hub (just like the model demo). It still runs exactly the same and inference is still local once downloaded. This way, users won't have to go to great lengths to use the model for this project and for other projects."
      },
      {
        text: "Just like the demo, the models can be removed from your browser storage at any time. I also plan to have an option for inference via a server if you don't want to download the models for whatever reason (Maybe Google Cloud). " +
        "That will likely be the last step to come before Investi-gator goes live. I can't say whether or not they'll be certain limits to that."
      },
      {
        text: "Since both the Extension and documentation are now using HF Hub, I've been working on the documentation for the models there. Check them out on my [Hugging Face profile](https://huggingface.co/bthomas279)."
      },
    ],
     /* Currently working on */
    whatsNext: [
      "Get LinkedIn fully operational. Afterwards I'm putting a pause in developement for the next week or two. I have other obligations I need to attend to at the moment.",
      "When I come back from break I will start data gathering and training for AI-Image detection. Looking forward to this one, but it will be very time consuming.",
      "Development is going pretty slow since I'm the solo developer of this project. I still have 2 more models to tune, at least 1 to improve, and I still need to get inference on " +
      "Facebook working (plus other stuff). I've been looking into the possibility of recuriting a couple other developers to help speed up development. Not sure if I will follow through with that, but if you're interested, let me know on [LinkedIn](https://www.linkedin.com/in/bthomas04/)."
    ],
  },
  {
    type: "minor",
    kicker: "Small Update / Patch Notes",
    title: "Patch 0.3.b: Investi-gator Runs on LinkedIn! + (Minor Updates, Bug Fixes too)",
    date: "2026-09-24",
    excerpt:
    "Don't have a bunch of updates since I've been pretty busy. I'm planning out future steps for Investi-gator before I continue development. " +
    "I realized that I need to figure out how users will be able to access this extension and the models. I need to come up with clear checkpoints and the operations needed to reach those checkpoints.",

    sections: [
      {
        heading: " New Updates",
        items: [
          "Investi-gator now works on LinkedIn! There's currently minor badge placement oversights and bugs, so it's not currently ready to share yet.",
          "Minor UI background updates for the badge popup, extension popup, and settings. Background matches the same background in the webpage.",
          "The text box for AI text reasoning is larger to make it easier to read.",
          "The extension popup's detection counter shape has slightly changed.",
        ]

      },
      {
        heading: "Bug Fixes",
        items: [
          "Fixed the incorrect model confidence % in the documentation and the extension. The bug only impacted AI text. Turns out I needed to use raw logits to get the correct confidence. I now don't have to remove the min confidence settings for AI text.",
          "Reasoning requests are now prioritzed. Previously you had to wait for all current classification requests to run. Now reasoning requests skip the line.",
          "Popup doesn't buffer anymore on click when classifications are running. Detection counters update in real time too. "
        ]
      }
    ]
  },
  {
    type: "major",
    kicker: "Major Update",
    title: "V2 AI-Text Training, Implementation, Results, and Test Run",
    date: "2026-09-08",
    thumb: {
      src: "public/images/steam-example.png",
      alt: "Picture of AI-text V2",
      ratio: "1200 / 800",
    },
    excerpt:
      "It took a long time, but Version 2 of the AI Text detector has finally been trained and tested. This model version is by far the one I spent the most time optimizing. " +
      "While it still needs further tweaking, it's a step up compared to V1." +
      "",
    sections: [
      {
        heading: "Datasets:",
        text: "Like I mentioned in the past, I wanted V2 to tackle a lot of the issues that were present in V1 (unfamiliar with SM posts and older models, paraphrased text inexperience, overconfidence, etc). I've been very thoughful on the types of data I should use for training. Below are the datasets I used and their OODs:",
      },
      {
        table: {
          headers: ["Dataset", "Contents", "OOD"],
          rows: [
            [
              "Webis",
              "Reddit posts pre 2020",
              "Posts from 30+ untrained subreddits",
            ],
            [
              "Kai",
              "Twitter posts pre 2020",
              "1000 Twitter posts of varying topics ",
            ],
            [
              "MAGE",
              "General text vs AI text of same topic",
              "Official MAGE dataset OODs (regular + paraphrased)",
            ],
            [
              "RAID",
              "Human & AI prompt answers",
              "Untrained domain (reviews) and model",
            ],
            [
              "lmarena-expert",
              "Prompt responses from AI on expert topics + 2025 AI models",
              "An untrained model",
            ],
            [
              "lmarena-human-preference",
              "Prompt responses from AI on general topics + 2025 AI models",
              "An untrained model",
            ],
            ["Gsingh", "AI & human generated news articles/stories", "N/A"],
            [
              "Beemo",
              "Human/AI reponses to prompts & AI -> human paraphrasing",
              "An untrained model",
            ],
            [
              "Sythetic data", 
              "AI & human sounding posts generated by multiple AIs (Claude, Gemini, Grok, Deepseek)",
              "Mutiple untrained models from certain areas (AI sounding: Claude Haiku 4.5, human sounding: Grok)"
            ],
          ],
        },
      },
      {
        text: "Data diversity was a high priority; especially because I wanted to lower the overconfidence issue V1 faced. Below are the OOD results of V2."
      },
      {
        media: {
          kind: "image",
          src: "public/images/v2-text-ood-6.36.png",
          alt: "Investi-gator's AI-Text Detector OOD Eval in 0.5 threshold",
          caption: "OOD metrics with a margin of 6.36.",
          ratio: "1331 / 300",
          fit: "contain",
        },
      },
      {
        text:
          "The metrics are a bit messy at the moment. There were slight improvements in the meterics for oods that were used " +
          "when testing V1 and it seems that V2 was able to absorb at least some of the patterns I hoped it would.",
      },

      {
        heading: "Cross Referencing Performance:",
        text:
          "When I perform testing on social media I like to cross reference my AI's classifications with classifications from other AI text detectors (such as GPTZero or ACE) to compare performance with fully shipped AI text detectors. " +
          "Since these models can also be incorrect too, cross referencing is more-so meant for consensus over accuracy.",
      },
      {
        text: 
          "When comparing GPTZero and ACE with V2, V2 had the same classification in about 5/7 of the text classifications " +
          "I cross referenced. I could only cross reference longer posts, but from the looks of it, V2 comes to the same consenus as published models much more often compared to V1. " +
          "Even when it comes to AI polishing, it seems like V2 can detect that better too.",
      },
      {
        media: {
          kind: "image",
          src: "public/images/gator-example.png",
          alt: "Example of V2 Text Reasoning",
          caption: "Invest-gator's classification on Reddit post text (comes from a Reddit post on the research/ML subreddit)",
          ratio: "1200 / 400",
          fit: "contain",
        },
      },
      {
        media: {
          kind: "image",
          src: "public/images/gptzero-scan.png",
          alt: "Example of V2 Text Reasoning",
          caption: "GPTZero's classification on the same text",
          ratio: "1200 / 400",
          fit: "contain",
        },
      },
      {
        heading: "AI-Text Reasoning",
        text: "With the new detector, AI text reasoning naturally experienced improved analysis and reasoning. When running V2 reasoning tends to be more defined which makes it easier to figure out what parts of text are heavily influencing positive classifications.",
      },
      {
        media: {
          kind: "image",
          src: "public/images/steam-example.png",
          alt: "Example of V2 Text Reasoning",
          caption: "Likely fp, but helpful for finding potential bias.",
          ratio: "1200 / 400",
          fit: "contain",
        },
      },
      {
        heading: "Issues and Bias:",
        text: "While I was testing the model on social media there were a few things that I noticed early on that need to be addressed in future versions:",
        items: [
          "V2 is still overconfident despite the data diversity. I still need to do further fixes, and I'm planning on doing another fine-tuning session with a higher weight decay. If that winds up failing I will have to change the confidence system.",
          "Since both the lmarena datasets included some rows with math symbols and equations in them, simpily having math in a post can cause V2 to lean to AI.",
          "Based on the OOD testing results there's a chance V2 is assuming that long posts = AI. I didn't really notice that during initial testing, but if that's true I'll have to add long human data to training.",
          "Likely other biases I haven't found yet. As optimizing continues, more biases will appear."
        ],
      },
    ],
    /* Currently working on */
    whatsNext: [
      'Before I do anything else regarding this project I want to completely analyze and finish patching the scam detector. My idea of "finished" in this case means that the model has a very low fpr. The less it badges incorrectly, the better.',
      "I also want to further improve the AI text detector. I still need to do more testing so I don't know how much further I'll need to optimize before I move on. I'll likely attempt to fix some of the most common fp seen, and wait until I get the other models up and running before working on it more.",
      "Maybe try to get Investi-gator properly running on Facebook and LinkedIn. Both of those websites are a pain to work with, especially Facebook since their posts don't have IDs and their DOM are inconsistant.",
      "I will likely remove the option to set minimum confidence requirements for AI text detection (due to its overconfidence).",
    ],
  },
  {
    type: "minor",
    kicker: "Small Update / Patch Notes",
    title: "Patch 0.3.a: AI-Text V1 Evaluation & Threshold Adjustments",
    date: "2026-08-14",
    excerpt:
      "I did some analysis on V1 of the AI text detector. Prior to implementing the text detector, I ran 6 tests on data it didn't see during training. " +
      "This makes it really helpful for me to determine how the model performs with data it hasn't seen before.",
    sections: [
      {
        heading: "Datasets:",
        items: [
          "in-distribution testing (in_dist_test)",
          "OOD datasets from some authors of the training data (ood_mage_gpt, ood_mage_gpt_para)",
          "data from more recent models (ood_gsingh)",
          "cut-out domains/models not included in training (ood_raid_llama, ood_raid_reviews)",
        ],
      },
      {
        text: "The results of these tests can be seen below.",
      },
      {
        media: {
          kind: "image",
          src: "public/images/ai-text-v1-0.5.png",
          alt: "Investi-gator's AI-Text Detector OOD Eval in 0.5 threshold",
          caption: "OOD metrics with a threshold of 0.5.",
          // The image is a wide 1331x208 strip, so it gets its own frame
          // shape instead of being cropped into the default 16:9 one.
          ratio: "1331 / 208",
          fit: "contain",
        },
      },
      {
        text:
          "As you can tell, it didn't perform too well. Turns out the LLM is extremely overconfident. To make a long story short, it naturally has a much higher confidence threshold for both positive and negative cases. This makes the line between an AI and human detection " +
          "very thin and high (ex: 0.998...). That causes a lot of human posts to be labeled as AI since the threshold line was much lower (0.5).",
      },
      {
        text:
          "While I can't figure out exactly why the model is so overconfident, it's likely due to the " +
          "lack of diversity in V1's training data. Since it was trained mainly on the MAGE and RAID datasets, it probably got too familiar with that data structure early on.",
      },
      {
        text:
          "Reducing the false positive rate is the most imporant thing at the moment, so " +
          "after performing some more analysis I found an optimal margin to use to lower fpr. That value is 6.36. Below is the same 6 tests run with that margin.",
      },
      {
        media: {
          kind: "image",
          src: "public/images/ai-text-v1-6.36.png",
          alt: "Investi-gator's AI-Text Detector OOD Eval in 6.36 margin",
          caption:
            "New OOD metrics with a margin threshold of 6.36. While the false negative ratio (fnr) increased, I believe the new fpr is more than worth it.",
          // The image is a wide 1331x208 strip, so it gets its own frame
          // shape instead of being cropped into the default 16:9 one.
          ratio: "1331 / 208",
          fit: "contain",
        },
      },
      {
        heading: "Costs:",
        text: "I implemented margin into the extension for AI text specifically. It stopped a lot of the false flags for posts but it came at a cost:",
        items: [
          "The threshold is linked to the confidence; so classifications with a high threshold natually have a high confidence. This makes the minimum confidence requirements for AI text detections pointless. While this doesn't completely mess up the system, it does bring the use of confidence into " +
            "question. I'm hoping that since V2 will be trained on more diverse data, it will be a bit less confident.",
          "I had planned on having larger models be called if confidence is too low. If V2 still looks to be overconfident, that methodology will have to change.",
        ],
      },
    ],
  },

  {
    type: "major",
    kicker: "Major Update",
    title: "Scam Detector 1.5 & AI Text Reasoning | V0.3 Demo",
    date: "2026-08-07",
    thumb: {
      src: "public/images/current_scam_look.png",
      alt: "A post badged by the updated scam detector",
    },
    excerpt:
      "Hi everyone. I've been doing some model and system improvements. The scam detector now understands social media post structure well enough to tell scams apart from most ads and headlines AI text detections finally come with reasoning. " +
      "",
    sections: [
      {
        heading: "Detectors",
        items: [
          "The scam detector is now on version 1.5 with an improved understanding of social media post structure and the differences between scams and advertisements/news headlines. I grabbed about 200 posts that were false positives while running the detector and used that along with " +
            "the previous training data I used for version 1.0. It's performing much better with avoid false positives now but it isn't perfect.",
          "AI text detection is still on version 1.0. However, it currently has a bit higher accuracy on longer posts than shorter ones. I'm currently gathering data to improve it.",
          "AI text reasoning has been implemented with the sliding window algorithm for analysis. Posts must have minimum length of 3 'sentences' for it to run.",
        ],
      },
      {
        heading: "Settings",
        items: [
          "Users can choose which detection types to turn on and off whenever.",
          "Users can choose whether to see the confidence or the strength of a detection.",
        ],
      },
      {
        heading: "Bug Fixes & Polish",
        items: [
          "Twitter badge UI is now in a good enough state to share. In my last update I didn't share it in the demo because of it's intrusive structure.",
          "Post classification/reasoning caching now saves long-term instead of in the service worker's memory. The outcomes of classifiers are saved to caches to avoid using them again for the same post. This works cross-platform. ",
          "Improved the dataflow and architecture for badges and their popups. Each platform has their own dedicated styling.",
        ],
      },
      {
        media: {
          kind: "image",
          src: "public/images/current_scam_look.png",
          alt: "Investi-gator's updated scam detector badging a post",
          caption:
            "Scam detector version 1.5 in action. Now mostly stays quiet unless a post really does look like a scam.",
        },
      },
      {
        heading: "Investi-gator V0.3 Demo",
      },
    ],
    media: {
      kind: "embed",
      src: "https://www.youtube.com/embed/T0WW2zn9Hpw",
      title: "Investi-gator V0.3 Demo",
    },
    /* Currently working on */
    whatsNext: [
      "Develop and optimize V2 of the AI text detector. Fine-tuning a LLM for AI text classifaction is much more complex than scam detection. I've been very careful about the data I use for it. So far, " +
        "V2's training data will cover newer models, posts prior to 2020, very diverse domains, sythetic AI generated short/long posts, human -> AI & AI -> human paraphrasing, and potentially more.",
      "Get Investi-gator working on Facebook. Facebook's DOM is inconsistent and lacks post IDs so implementing that will take time.",
      "Run analysis on both the current scam and AI detector so I know what to improve when developing their V2s.",
    ],
  },

  {
    type: "major",
    kicker: "First Investi-gator Update",
    title: "Investi-gator's webpage is live!",
    date: "2026-07-21",
    thumb: {
      src: "public/images/placeholder_badges.png",
      alt: "All four detection badge types on a feed",
    },
    excerpt:
      "Investi-gator's webpage is live, along with its overview and the first demo on Reddit. ",

    sections: [
      {
        heading: "Contents",
        items: [
          "A demo video walking through passive detection on a live feed.",
          "Screenshots of the badges, the badge popup, and the extension popup.",
          "A written breakdown of the six-step detection pipeline, from observing the feed to per-detection reasoning.",
        ],
      },
    ],
    media: {
      kind: "embed",
      src: "https://www.youtube.com/embed/CDJjE1CFp04",
      title: "Investi-gator demo video",
      caption: "The full walkthrough, also embedded in the demo section above.",
    },
  },
];

// Expose explicitly so the dependency is obvious to anyone reading main.js.
window.UPDATES = UPDATES;
