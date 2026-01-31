
import { ClientHTML2PDFGenerator } from './client-generator';
import { PDFGenerator } from '../../types';

export function getPDFGenerator(): PDFGenerator {
    return new ClientHTML2PDFGenerator();
}
