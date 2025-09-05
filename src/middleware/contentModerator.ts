import { Request, Response, NextFunction } from 'express';
import logger from '../logger';

// Define a list of blacklisted words that should trigger moderation
const blacklistedWords = [
  'badword1', 'badword2', 'badword3', 'hate', 'kill', 'bomb', 'threat',
  'scam', 'fraud', 'sex', 'porn', 'nude', 'child abuse', 'drug deal'
];

// Define regular expressions for detecting problematic patterns like sensitive information or specific phrases
const problematicPatterns = [
  { name: 'Phone Number', regex: /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g }, // Detects common phone number formats
  { name: 'Email Address', regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g }, // Detects email addresses
  { name: 'Credit Card Number', regex: /\b(?:\d[ -]*?){13,16}\b/g }, // Basic detection for credit card numbers
  { name: 'Racial Slur', regex: /\b(n-word|f-word|c-word)\b/gi }, // Example slurs (case-insensitive)
  { name: 'Threatening Phrase', regex: /(i will harm you|gonna kill you|attack you)/gi } // Common threatening phrases
];

/**
 * Express middleware for content moderation.
 * Flags content that contains blacklisted words or matches problematic patterns.
 */
export const contentModerator = (req: Request, res: Response, next: NextFunction) => {
  // Extract the text content from the request body
  const { text } = req.body;

  // If no text is provided, return a 400 Bad Request error
  if (!text) {
    logger.error('Moderation failed: Text content is missing from request body.');
    return res.status(400).json({ message: 'Text content is required for moderation.' });
  }

  const lowerCaseText = text.toLowerCase();
  const foundProblematicElements: string[] = [];

  // Check for occurrences of blacklisted words
  blacklistedWords.forEach(word => {
    if (lowerCaseText.includes(word)) {
      foundProblematicElements.push(word);
    }
  });

  // Check for occurrences of problematic patterns using regular expressions
  problematicPatterns.forEach(pattern => {
    let match;
    // Use a loop with exec() to find all matches for a global regex
    while ((match = pattern.regex.exec(text)) !== null) {
      foundProblematicElements.push(`${pattern.name}: "${match[0]}"`);
    }
  });

  // If any problematic elements are found, return a 403 Forbidden response
  if (foundProblematicElements.length > 0) {
    logger.warn(`Moderation triggered: Found problematic elements [${foundProblematicElements.join(', ')}] in text: "${text}"`);
    return res.status(403).json({ message: 'Content contains prohibited elements.', prohibitedElements: foundProblematicElements });
  }

  // If no problematic content is found, proceed to the next middleware/route handler
  logger.info(`Content moderated successfully: "${text}"`);
  next();
};