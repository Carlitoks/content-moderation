import { Request, Response, NextFunction } from 'express';
import logger from '../logger';

const blacklistedWords = [
  'badword1', 'badword2', 'badword3', 'hate', 'kill', 'bomb', 'threat',
  'scam', 'fraud', 'sex', 'porn', 'nude', 'child abuse', 'drug deal'
];

// Regular expressions for problematic patterns
const problematicPatterns = [
  { name: 'Phone Number', regex: /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g }, // e.g., 123-456-7890
  { name: 'Email Address', regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g }, // e.g., test@example.com
  { name: 'Credit Card Number', regex: /\b(?:\d[ -]*?){13,16}\b/g }, // Basic credit card pattern
  { name: 'Racial Slur', regex: /\b(n-word|f-word|c-word)\b/gi }, // Example slurs (case-insensitive)
  { name: 'Threatening Phrase', regex: /(i will harm you|gonna kill you|attack you)/gi } // Example threatening phrases
];

export const contentModerator = (req: Request, res: Response, next: NextFunction) => {
  const { text } = req.body; // Assuming the text to be moderated is in the request body

  if (!text) {
    return res.status(400).json({ message: 'Text content is required for moderation.' });
  }

  const lowerCaseText = text.toLowerCase();
  const foundProblematicElements: string[] = [];

  // Check for blacklisted words
  blacklistedWords.forEach(word => {
    if (lowerCaseText.includes(word)) {
      foundProblematicElements.push(word);
    }
  });

  // Check for problematic patterns
  problematicPatterns.forEach(pattern => {
    let match;
    while ((match = pattern.regex.exec(text)) !== null) {
      foundProblematicElements.push(`${pattern.name}: "${match[0]}"`);
    }
  });

  if (foundProblematicElements.length > 0) {
    logger.warn(`Moderation triggered: Found problematic elements [${foundProblematicElements.join(', ')}] in text: "${text}"`);
    return res.status(403).json({ message: 'Content contains prohibited elements.', prohibitedElements: foundProblematicElements });
  }

  logger.info(`Content moderated successfully: "${text}"`);
  next();
};