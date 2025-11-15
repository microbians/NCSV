/**
 * Type definitions for ncsv-parser
 * Nested CSV parser and writer for Node.js
 */

export interface ParserOptions {
  /** Enable strict mode - throws on parsing errors instead of collecting them */
  strictMode?: boolean;
  /** Input encoding */
  encoding?: string;
  /** Field delimiter character */
  delimiter?: string;
  /** Quote character for values containing delimiters */
  quote?: string;
  /** Escape character for quotes within quoted values */
  escape?: string;
  /** String representation of null values */
  nullValue?: string;
  /** Values to interpret as boolean true */
  booleanTrueValues?: string[];
  /** Values to interpret as boolean false */
  booleanFalseValues?: string[];
}

export interface WriterOptions {
  /** Field delimiter character */
  delimiter?: string;
  /** Quote character for values containing delimiters */
  quote?: string;
  /** Escape character for quotes within quoted values */
  escape?: string;
  /** Line separator */
  newline?: string;
  /** String representation of null values */
  nullValue?: string;
}

export interface FieldSchema {
  /** Field type */
  type: 'simple' | 'object' | 'array';
  /** For object types: nested field names */
  fields?: string[];
  /** For array types: array size */
  size?: number;
  /** Whether field is required */
  required?: boolean;
}

export interface Schema {
  [fieldName: string]: FieldSchema;
}

export interface SchemaInfo {
  schema: Schema;
  order: string[];
}

export interface ParseError {
  /** Line number where error occurred */
  line: number;
  /** Error message */
  error: string;
}

export interface ValidationError {
  /** Row index */
  row: number;
  /** Field name */
  field: string;
  /** Error description */
  error: string;
}

export interface ValidationResult {
  /** Whether data is valid */
  isValid: boolean;
  /** List of validation errors */
  errors: ValidationError[];
}

/**
 * NCSV Parser - Parse Nested CSV format to JavaScript objects
 */
export class NCSVParser {
  constructor(options?: ParserOptions);
  
  /**
   * Parse NCSV string to array of objects
   * @param ncsvContent NCSV formatted string
   * @returns Array of parsed objects
   * @throws Error if strictMode is enabled and parsing fails
   */
  parse(ncsvContent: string): Record<string, any>[];
  
  /**
   * Get parsing errors (when not in strict mode)
   */
  getErrors(): ParseError[];
  
  /**
   * Clear accumulated parsing errors
   */
  clearErrors(): void;
  
  /**
   * Get the parsed schema from the header
   */
  getSchema(): Schema;
}

/**
 * NCSV Writer - Convert JavaScript objects to NCSV format
 */
export class NCSVWriter {
  constructor(options?: WriterOptions);
  
  /**
   * Convert array of objects to NCSV format
   * @param data Array of objects to convert
   * @param schema Optional schema definition
   * @returns NCSV formatted string
   */
  write(data: Record<string, any>[], schema?: SchemaInfo): string;
}

/**
 * NCSV Utility functions
 */
export class NCSVUtils {
  /**
   * Convert JSON to NCSV format
   * @param json JSON string or array of objects
   * @param options Writer options
   * @returns NCSV formatted string
   */
  static jsonToNCSV(
    json: string | Record<string, any>[],
    options?: WriterOptions
  ): string;
  
  /**
   * Convert NCSV to JSON format
   * @param ncsv NCSV formatted string
   * @param options Parser options with optional indent
   * @returns JSON string
   */
  static ncsvToJSON(
    ncsv: string,
    options?: ParserOptions & { indent?: number }
  ): string;
  
  /**
   * Validate data against schema
   * @param data Parsed data array
   * @param schema Schema definition
   * @returns Validation result
   */
  static validate(
    data: Record<string, any>[],
    schema: Schema
  ): ValidationResult;
  
  /**
   * Stream parse large NCSV files
   * @param stream Input stream
   * @param onRow Callback function for each parsed row
   * @param options Parser options
   */
  static streamParse(
    stream: ReadableStream,
    onRow: (row: Record<string, any>) => Promise<void> | void,
    options?: ParserOptions
  ): Promise<void>;
}

// Default exports
export default {
  NCSVParser,
  NCSVWriter,
  NCSVUtils
};
