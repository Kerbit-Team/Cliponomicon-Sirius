import { createCn } from 'cn/config';

/**
 * Joins class names, and of two that set the same thing keeps the last one. It has to know the
 * tokens of app.css: without them it takes `text-card` for a colour and drops it next to one. A
 * new text size, radius or spacing token is added here too.
 */
export const cn = createCn({
  extend: {
    theme: {
      text: ['card', 'meta', 'tab'],
      radius: ['card'],
      spacing: ['topbar'],
    },
  },
});
