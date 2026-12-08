export type Lesson = {
  slug: string;
  title: string;
  demo: "wave" | "epicycle" | "gibbs" | "alias" | "edges" | "phase";
  paragraphs: string[];
  predict: { question: string; answer: string };
  formula?: string;
  href: string;
  linkLabel: string;
};

export const LESSONS: Lesson[] = [
  {
    slug: "what-is-a-wave",
    title: "What is a wave?",
    demo: "wave",
    paragraphs: [
      "A wave is a value that repeats. Height, air pressure, or the x-coordinate of a pen can all be waves.",
      "One trip around the repeat is a cycle. How tall the cycle is, and where it starts, are the first things worth noticing.",
    ],
    predict: { question: "If you stretch a wave sideways, what changed?", answer: "Its frequency. The shape is the same, but the repeat takes longer." },
    href: "/waves/",
    linkLabel: "Open the wave playground",
  },
  {
    slug: "amplitude-frequency-phase",
    title: "Frequency, amplitude, and phase",
    demo: "wave",
    paragraphs: [
      "Amplitude is the height. Frequency is how many cycles fit into one second, or into one drawing.",
      "Phase is a shift along the time axis. The wave is the same shape, starting at a different moment.",
    ],
    predict: { question: "Two identical waves, one shifted by half a cycle, add to what?", answer: "They cancel. That shift is a phase of π." },
    formula: "A\\sin(2\\pi f t + \\varphi)",
    href: "/waves/",
    linkLabel: "Try the sliders",
  },
  {
    slug: "combining-waves",
    title: "Combining simple waves",
    demo: "wave",
    paragraphs: [
      "Add the heights of several sine waves at each instant and you get a new wave.",
      "Musical timbre, square-looking signals, and wiggly drawings all start this way.",
    ],
    predict: { question: "Can a sum of smooth waves have a corner?", answer: "It can get close. A true corner needs infinitely many waves." },
    href: "/waves/",
    linkLabel: "Build a sum",
  },
  {
    slug: "fourier-series",
    title: "Introduction to Fourier series",
    demo: "gibbs",
    paragraphs: [
      "A Fourier series writes a repeating signal as a sum of sines and cosines at whole-number frequencies.",
      "This is an infinite sum in the ideal case. On a computer we keep a finite number of terms and accept a remainder.",
    ],
    predict: { question: "Which frequencies does a square wave use?", answer: "The odd ones: 1, 3, 5, and so on, with shrinking heights." },
    formula: "s(t)=\\sum_{k=1,3,5,\\ldots}\\frac{4}{\\pi k}\\sin(2\\pi k t)",
    href: "/experiments/square-wave/",
    linkLabel: "Build a square wave",
  },
  {
    slug: "circles",
    title: "From waves to rotating circles",
    demo: "epicycle",
    paragraphs: [
      "A sine and a cosine of the same frequency are the x and y of a point going around a circle.",
      "A complex number keeps both coordinates in one value, so each frequency becomes one rotating arrow.",
    ],
    predict: { question: "What does a negative frequency do?", answer: "It spins the circle the other way." },
    formula: "e^{i\\theta}=\\cos\\theta+i\\sin\\theta",
    href: "/experiments/circle-machine/",
    linkLabel: "Run the circle machine",
  },
  {
    slug: "epicycles",
    title: "Drawing with epicycles",
    demo: "epicycle",
    paragraphs: [
      "Put the center of the next circle on the tip of the previous arrow. The last tip traces the drawing.",
      "The studio samples your path evenly by distance, so a slow part of a sketch is not treated as more important.",
    ],
    predict: { question: "Why resample by arc length?", answer: "Otherwise the transform thinks you lingered wherever your hand moved slowly." },
    href: "/studio/",
    linkLabel: "Draw something",
  },
  {
    slug: "coefficients",
    title: "Understanding Fourier coefficients",
    demo: "epicycle",
    paragraphs: [
      "Each coefficient is a radius and a starting angle. The radius is the magnitude. The angle is the phase.",
      "Sorting by magnitude shows the circles that matter most. Sorting by frequency shows the slow motion first.",
    ],
    predict: { question: "A centered circle has energy in which coefficient?", answer: "Mostly the frequency +1 or −1, depending on the direction you traverse it." },
    href: "/studio/?example=circle&harmonics=1",
    linkLabel: "Open the circle",
  },
  {
    slug: "sharp-edges",
    title: "Why sharp edges need more harmonics",
    demo: "edges",
    paragraphs: [
      "A smooth oval is almost one or two circles. A corner is a sudden turn, and sudden turns are made of many frequencies.",
      "The same budget of coefficients redraws a circle cleanly and a star only roughly.",
    ],
    predict: { question: "Which needs more terms: a circle or a square?", answer: "The square. Flat sides and corners are not single sine waves." },
    href: "/experiments/shape-complexity/",
    linkLabel: "Compare shapes",
  },
  {
    slug: "gibbs",
    title: "The Gibbs phenomenon",
    demo: "gibbs",
    paragraphs: [
      "Near a jump, the partial sum overshoots by about nine percent of the jump, and that overshoot does not shrink as you add terms.",
      "The wiggles get narrower. They do not get shorter. That is the Gibbs phenomenon.",
    ],
    predict: { question: "Does the overshoot go away with more terms?", answer: "No. It gets squeezed into a thinner neighborhood of the jump." },
    href: "/experiments/gibbs/",
    linkLabel: "Watch the overshoot",
  },
  {
    slug: "domains",
    title: "Time domain versus frequency domain",
    demo: "wave",
    paragraphs: [
      "The time domain shows the signal moment by moment. The frequency domain shows how much of each speed is inside it.",
      "They are two views of one object. Removing a bar in the spectrum changes the wave.",
    ],
    predict: { question: "If two spikes are the whole spectrum, how many sine waves are in the signal?", answer: "Two, plus their negative-frequency partners when the signal is real." },
    href: "/frequency/",
    linkLabel: "Open the frequency explorer",
  },
  {
    slug: "transforms",
    title: "Fourier transform and the DFT",
    demo: "wave",
    paragraphs: [
      "A Fourier series is for periodic signals and uses discrete frequencies. The continuous Fourier transform allows every real frequency.",
      "The discrete Fourier transform, the DFT, is what this site computes: a finite list of samples in, a finite list of coefficients out. The FFT is a fast algorithm for the same DFT.",
    ],
    predict: { question: "Is an FFT a different transform from a DFT?", answer: "No. It is a faster way to compute the same numbers." },
    formula: "c_k=\\frac{1}{N}\\sum_{n=0}^{N-1} z_n e^{-2\\pi i kn/N}",
    href: "/about/",
    linkLabel: "Read the conventions",
  },
  {
    slug: "sampling",
    title: "Sampling and aliasing",
    demo: "alias",
    paragraphs: [
      "A sample is a measurement at an instant. If you sample too slowly, a fast wave can look like a slow one.",
      "The Nyquist rate is twice the highest frequency you hope to tell apart. Above that, the samples are ambiguous.",
    ],
    predict: { question: "A 30 Hz tone sampled 40 times a second appears as what?", answer: "A 10 Hz tone. 30 and 10 land on the same sample values." },
    href: "/frequency/",
    linkLabel: "Explore aliasing",
  },
  {
    slug: "music",
    title: "Fourier mathematics in music",
    demo: "wave",
    paragraphs: [
      "A flute and a violin can play the same note, meaning the same fundamental frequency, and still sound different.",
      "The difference is the recipe of higher harmonics. That recipe is the timbre.",
    ],
    predict: { question: "Why does a square wave sound buzzier than a sine?", answer: "It contains strong odd harmonics. A sine is only the fundamental." },
    href: "/waves/",
    linkLabel: "Listen, after you press play",
  },
  {
    slug: "images",
    title: "Fourier transforms in image processing",
    demo: "edges",
    paragraphs: [
      "A picture is a wave in two directions. Smooth gradients are low spatial frequencies. Edges and fine texture are high ones.",
      "A low-pass filter blurs. A high-pass filter leaves the edges. Phase, not just magnitude, carries much of the recognizable structure.",
    ],
    predict: { question: "What happens if you keep magnitudes and throw away phase?", answer: "The picture usually stops looking like the subject." },
    href: "/images/",
    linkLabel: "Open the image lab",
  },
  {
    slug: "applications",
    title: "Real-world applications",
    demo: "epicycle",
    paragraphs: [
      "The same idea compresses sound, cleans noisy measurements, focuses MRI scans, and describes the tides.",
      "In each case you ask which frequencies are doing the work, and which ones you can shrink or remove.",
    ],
    predict: { question: "Name one place you already met this, outside mathematics class.", answer: "Equalizers, JPEG-style image compression, noise reduction, or a spinning-circle animation of a drawing." },
    href: "/challenges/",
    linkLabel: "Try a challenge",
  },
];

export function getLesson(slug: string) {
  return LESSONS.find((lesson) => lesson.slug === slug);
}
