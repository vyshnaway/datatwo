
import { PDFGenerator } from '../../types';
import { ClientHTML2PDFGenerator } from './client-generator';

export function getPDFGenerator(): PDFGenerator {
  // Phase 1: Always return client generator
  // Phase 2 will check character count and route to server
  return new ClientHTML2PDFGenerator();
}
