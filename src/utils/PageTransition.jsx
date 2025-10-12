export const pageVariants = {
  landing: {
    initial: { opacity: 0, scale: 0.95 },
    animate: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] },
    },
    exit: {
      opacity: 0,
      scale: 1.05,
      transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] },
    },
  },

  auth: {
    initial: { opacity: 0, x: -50, y: 20 },
    animate: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] },
    },
    exit: {
      opacity: 0,
      x: 50,
      y: -20,
      transition: { duration: 0.25, ease: [0.25, 0.1, 0.25, 1] },
    },
  },

  home: {
    initial: { opacity: 0, y: 30 },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        ease: [0.25, 0.1, 0.25, 1],
        staggerChildren: 0.1,
      },
    },
    exit: {
      opacity: 0,
      y: -30,
      transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] },
    },
  },

  detail: {
    initial: { opacity: 0, scale: 0.9, y: 50 },
    animate: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: 0.4,
        ease: [0.25, 0.1, 0.25, 1],
        staggerChildren: 0.05,
      },
    },
    exit: {
      opacity: 0,
      scale: 0.95,
      y: -30,
      transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] },
    },
  },

  form: {
    initial: { opacity: 0, x: 100 },
    animate: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] },
    },
    exit: {
      opacity: 0,
      x: -100,
      transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] },
    },
  },

  default: {
    initial: { opacity: 0, y: 20 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] },
    },
    exit: {
      opacity: 0,
      y: -20,
      transition: { duration: 0.25, ease: [0.25, 0.1, 0.25, 1] },
    },
  },
};

export const containerVariants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

export const childVariants = {
  initial: { opacity: 0, y: 20 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] },
  },
};
