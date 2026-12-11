import { bodyMaxLength, commentMaxLength, maxTags } from "@/lib/limits";
import type { Dictionary } from "./id";

export const en: Dictionary = {
  siteName: "Tsemicolon",
  meta: {
    title: "Tsemicolon | A literary community",
    description:
      "A place to read and write poetry, prose, and quotes from writers in many languages.",
  },
  tagline: "Words that linger after the page turns.",
  heroText:
    "Poetry, prose, and quotes from writers in many languages. Reading is open to everyone; sign in to write.",
  skipToContent: "Skip to content",

  theme: { toggle: "Switch between light and dark theme" },

  locale: {
    label: "Interface language",
    switchTo: (name: string) => `Switch language to ${name}`,
  },

  types: { poem: "Poetry", prose: "Prose", quote: "Quotes" },
  languages: { id: "Indonesian", en: "English" },

  nav: {
    label: "Main",
    home: "Home",
    explore: "Explore",
    discussions: "Discussions",
    collections: "Collection",
  },

  auth: {
    login: "Sign in",
    signup: "Sign up",
    write: "Write",
    logout: "Sign out",
    myProfile: "My profile",
  },

  authForm: {
    loginTitle: "Sign in",
    loginIntro: "Sign in to write, save, and join discussions.",
    signupTitle: "Create an account",
    signupIntro:
      "You don't need an account to read. You need one to write, save, and join discussions.",
    email: "Email",
    password: "Password",
    passwordHint: "At least 8 characters.",
    displayName: "Display name",
    username: "Username",
    usernameHint: "3-20 characters: lowercase letters, numbers, underscores.",
    submitLogin: "Sign in",
    submitSignup: "Sign up",
    noAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    errorSummary: "Please check the following:",
    errors: {
      emailInvalid: "Enter a valid email address.",
      passwordShort: "Password must be at least 8 characters.",
      nameRequired: "Display name is required.",
      usernameInvalid:
        "Username must be 3-20 characters: lowercase letters, numbers, or underscores.",
      emailTaken: "This email is already registered.",
      usernameTaken: "This username is already taken.",
      invalidCredentials: "Incorrect email or password.",
      accountSuspended: "This account has been deactivated. Contact us if you think this is a mistake.",
      usernameReserved: "This username is not available.",
      rateLimited: "Too many attempts. Please try again in a few minutes.",
      serverError: "Something went wrong on the server. Please try again shortly.",
    },
  },

  feed: {
    typeGroupLabel: "Type of writing",
    languageLabel: "Writing language",
    allTypes: "All",
    allLanguages: "All languages",
    empty: "No writing for this selection yet.",
    resultCount: (n: number) => `${n} pieces shown`,
    readMore: "Read more",
  },

  actions: {
    echo: "Echo",
    save: "Save",
    share: "Share",
    shareCopied: "Link copied",
    comments: (n: number) =>
      n === 0 ? "Respond" : n === 1 ? "1 response" : `${n} responses`,
  },

  reader: {
    back: "Back to home",
    follow: "Follow",
    following: "Following",
    tagsLabel: "Tags",
    moreFrom: (name: string) => `More from ${name}`,
    loading: "Loading…",
    notFoundTitle: "Piece not found",
    notFoundBody:
      "This piece may have been removed, or it may be stored in another browser.",
    backHome: "Go home",
    quoteBy: (name: string) => `Quote by ${name}`,
  },

  report: {
    button: "Report this piece",
    title: "Report this piece",
    intro: "Choose a reason. Reports are reviewed manually.",
    reasonLegend: "Reason",
    reasons: {
      plagiarism: "Plagiarism or missing source",
      spam: "Spam or advertising",
      harassment: "Harassment or hate speech",
      other: "Other",
    },
    noteLabel: "Note (optional)",
    submit: "Send report",
    cancel: "Cancel",
    thanks:
      "Thank you, your report was recorded. (Demo mode: stored in this browser.)",
    loginPrompt: "Sign in to report a piece.",
  },

  comments: {
    title: "Discussion",
    loginPrompt: "Sign in to join the discussion on this piece.",
    threadTitle: "Replies",
    threadLoginPrompt: "Sign in to reply to this topic.",
    label: "Your response",
    placeholder: "Write a response…",
    submit: "Send",
    reply: "Reply",
    empty: "No responses yet. Be the first.",
    counter: (n: number) => `${n}/${commentMaxLength}`,
  },

  editor: {
    title: "Write",
    intro:
      "Poetry, prose, or a quote. Short pieces only: this isn't the place for short stories or novels.",
    gateTitle: "Sign in to write",
    gateBody: "You need an account to publish.",
    typeLegend: "Type of writing",
    titleLabel: "Title",
    bodyLabel: "Text",
    bodyHints: {
      poem: "One line of the poem per line. Leave a blank line to start a new stanza.",
      prose: "Separate paragraphs with a blank line.",
      quote: "One sentence or a short paragraph.",
    },
    sourceLabel: "Source",
    sourceHint:
      "Write the original author, or Original work. This helps prevent plagiarism.",
    sourceOwn: "Original work",
    languageLabel: "Writing language",
    tagsLabel: "Tags (optional)",
    tagsHint: `Separate with commas, up to ${maxTags}.`,
    tabsLabel: "Editor mode",
    tabWrite: "Write",
    tabPreview: "Preview",
    previewEmpty: "Nothing to show yet.",
    publish: "Publish",
    errorSummary: "Please check the following:",
    errors: {
      titleRequired: "A title is required.",
      bodyRequired: "The text is too short.",
      bodyTooLong: (max: number) => `The text can be at most ${max} characters.`,
      sourceRequired: "Write the source of the quote, or Original work.",
      tagsTooMany: (max: number) => `At most ${max} tags.`,
    },
    counter: (n: number, max: number) => `${n}/${max}`,
  },

  profile: {
    posts: (n: number) => (n === 1 ? "1 piece" : `${n} pieces`),
    echoes: (n: number) => (n === 1 ? "1 Echo" : `${n} Echoes`),
    empty: "No writing yet.",
    notFoundTitle: "Writer not found",
    notFoundBody:
      "This username isn't registered, or it is stored in another browser.",
  },

  collection: {
    title: "Collection",
    intro: "Pieces you saved, and pieces you published.",
    gateTitle: "Sign in to see your collection",
    gateBody: "Pieces you save will be gathered here.",
    tabsLabel: "Collection sections",
    tabSaved: "Saved",
    tabMine: "My writing",
    emptySaved:
      "Nothing saved yet. Press Save on a piece you want to come back to.",
    emptyMine: "You haven't published anything yet.",
    writeCta: "Start writing",
  },

  discussions: {
    title: "Book discussions",
    intro:
      "Talk about the books you are reading or have read. Every book has its own topics.",
    booksLabel: "Books",
    topics: (n: number) => (n === 1 ? "1 topic" : `${n} topics`),
    replies: (n: number) => (n === 1 ? "1 reply" : `${n} replies`),
    allBooks: "All books",
    topicsTitle: "Topics",
    noTopics: "No topics for this book yet. Start the first one.",
    startTitle: "Start a new topic",
    loginPrompt: "Sign in to start a topic.",
    topicTitleLabel: "Topic title",
    topicBodyLabel: "Text",
    submitTopic: "Publish topic",
    by: (name: string) => `by ${name}`,
    backToBook: (title: string) => `Back to ${title}`,
    errors: {
      titleRequired: "A topic title is required.",
      bodyRequired: "The topic text is too short.",
    },
    bookNotFoundTitle: "Book not found",
    bookNotFoundBody: "This book isn't in the discussion list.",
    topicNotFoundTitle: "Topic not found",
    topicNotFoundBody:
      "This topic may have been removed, or it may be stored in another browser.",
  },

  pagination: {
    label: "Pages",
    previous: "Previous",
    next: "Next",
    goTo: (n: number) => `Go to page ${n}`,
    status: (page: number, total: number) => `Page ${page} of ${total}`,
  },

  errors: {
    rateLimited: "Too many attempts. Please try again in a few minutes.",
    serverError: "Something went wrong on the server. Please try again shortly.",
    generic: "Something went wrong. Please try again.",
    loginFirst: "Log in to continue.",
    notFound: "Not found.",
  },

  explore: {
    title: "Explore",
    intro: "Search writing by word, writer, or tag.",
    searchLabel: "Search",
    searchPlaceholder: "Title, text, writer, or tag",
    typeLabel: "Type of writing",
    languageLabel: "Writing language",
    sortLabel: "Sort by",
    sortNewest: "Newest",
    sortEchoed: "Most echoed",
    tagsTitle: "Popular tags",
    activeTag: (tag: string) => `Tag: ${tag}`,
    clearTag: "Clear tag",
    results: (n: number) => (n === 1 ? "1 piece found" : `${n} pieces found`),
    empty: "Nothing matches. Try another word or clear the filters.",
    clearAll: "Clear all filters",
  },

  notFound: {
    title: "Page not found",
    body: "This address doesn't exist, or the page hasn't been built yet.",
  },

  sidebar: {
    label: "Sidebar",
    promptTitle: "This week's prompt",
    promptCta: "Write to it",
    discussionsTitle: "Book discussions",
    discussionsAll: "All",
    replies: (n: number) => (n === 1 ? "1 reply" : `${n} replies`),
  },

  footer: {
    label: "Footer",
    about: "About",
    guidelines: "Guidelines",
    contact: "Contact",
  },

  pages: {
    about: {
      title: "About Tsemicolon",
      intro:
        "Tsemicolon is a place to read and write short literature: poetry, prose, and quotes.",
      sections: [
        {
          heading: "Why it exists",
          paragraphs: [
            "Short writing often gets scattered across social media that was never designed for reading. Tsemicolon gives poems and short prose a quiet page that is easy to find and comfortable to read on a phone.",
            "It began as a personal literary archive and is growing into a community of writers and readers in many languages.",
          ],
        },
        {
          heading: "What you'll find here",
          paragraphs: [
            "Poetry, short prose, and quotes. There are no short stories or long fiction: length limits keep this place focused on short literature.",
            "There are also book discussions, a place to talk about what you read together.",
          ],
        },
        {
          heading: "Echo and Save, not likes",
          paragraphs: [
            "Tsemicolon deliberately has no like button. Echo means you pass a piece on to other people. Save puts it in your personal collection.",
            "They measure different things: how far a piece travels, and how deeply it lands.",
          ],
        },
      ],
    },
    guidelines: {
      title: "Guidelines",
      intro:
        "A few short rules to keep this a good place to write and to read.",
      sections: [
        {
          heading: "Write your own work",
          paragraphs: [
            "Publish only what you wrote yourself. Copying someone else's work and presenting it as yours is plagiarism and will be removed.",
            "A quote may come from another writer, but the source must be credited. If the quote is yours, write Original work.",
          ],
        },
        {
          heading: "Length limits",
          paragraphs: [
            `Quotes are limited to ${bodyMaxLength.quote} characters, poems to ${bodyMaxLength.poem}, and prose to ${bodyMaxLength.prose} characters (about 1,500 words). Short stories and long fiction aren't published here.`,
          ],
        },
        {
          heading: "Be kind",
          paragraphs: [
            "Respond to the writing, not the writer. Harassment, threats, and hate speech are not welcome, and pieces or responses that break this rule will be removed.",
          ],
        },
        {
          heading: "Reporting",
          paragraphs: [
            "If you find a piece that breaks these guidelines, use the Report button on its page. Every report is reviewed manually.",
          ],
        },
      ],
    },
    contact: {
      title: "Contact",
      intro: "Questions, suggestions, or reports? Get in touch.",
      emailLabel: "Email",
      noEmail: "A contact address will be available here soon.",
    },
  },
};
