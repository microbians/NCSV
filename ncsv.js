/**
 * NCSV Parser Library for Node.js
 * Nested CSV format with support for objects and arrays
 * @author NCSV Parser
 * @version 1.0.0
 */

class NCSVParser {
  constructor(options = {}) {
    this.strictMode = options.strictMode || false;
    this.encoding = options.encoding || 'utf-8';
    this.delimiter = options.delimiter || ',';
    this.quote = options.quote || '"';
    this.escape = options.escape || '"';
    this.nullValue = options.nullValue || '';
    this.booleanTrueValues = options.booleanTrueValues || ['true', 'TRUE', 'True'];
    this.booleanFalseValues = options.booleanFalseValues || ['false', 'FALSE', 'False'];
    this.schema = {};
    this.errors = [];
  }

  /**
   * Parse NCSV string to JavaScript objects
   * @param {string} ncsvContent - NCSV formatted string
   * @returns {Array<Object>} Array of parsed objects
   */
  parse(ncsvContent) {
    if (!ncsvContent || typeof ncsvContent !== 'string') {
      throw new Error('Invalid input: expected non-empty string');
    }

    const lines = ncsvContent.trim().split(/\r?\n/);
    if (lines.length === 0) {
      return [];
    }

    // Parse header
    this._parseHeader(lines[0]);

    // Parse data rows
    const data = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line) {
        try {
          const row = this._parseRow(line);
          data.push(row);
        } catch (error) {
          if (this.strictMode) {
            throw new Error(`Error parsing line ${i + 1}: ${error.message}`);
          } else {
            this.errors.push({ line: i + 1, error: error.message });
          }
        }
      }
    }

    return data;
  }

  /**
   * Parse header to extract schema
   * @private
   */
  _parseHeader(headerLine) {
    const parts = this._smartSplit(headerLine);
    this.schema = {};
    this.fieldOrder = [];

    parts.forEach(part => {
      part = part.trim();

      // Check for nested object: field{prop1,prop2}
      const objectMatch = part.match(/^(\w+)\{([^}]+)\}$/);
      if (objectMatch) {
        const fieldName = objectMatch[1];
        const nestedFields = objectMatch[2].split(',').map(f => f.trim());
        
        this.schema[fieldName] = {
          type: 'object',
          fields: nestedFields
        };
        this.fieldOrder.push(fieldName);
        return;
      }

      // Check for array: field[0,1,2] or field[3]
      const arrayMatch = part.match(/^(\w+)\[([^\]]+)\]$/);
      if (arrayMatch) {
        const fieldName = arrayMatch[1];
        const indicesStr = arrayMatch[2];
        
        let size;
        if (indicesStr.includes(',')) {
          const indices = indicesStr.split(',').map(i => parseInt(i.trim()));
          size = indices.length;
        } else {
          size = parseInt(indicesStr) + 1;
        }
        
        this.schema[fieldName] = {
          type: 'array',
          size: size
        };
        this.fieldOrder.push(fieldName);
        return;
      }

      // Simple field
      this.schema[part] = {
        type: 'simple'
      };
      this.fieldOrder.push(part);
    });
  }

  /**
   * Parse a data row according to schema
   * @private
   */
  _parseRow(rowLine) {
    const values = this._parseCSVLine(rowLine);
    const result = {};
    let valueIndex = 0;

    this.fieldOrder.forEach(fieldName => {
      const fieldSchema = this.schema[fieldName];

      if (fieldSchema.type === 'simple') {
        if (valueIndex < values.length) {
          result[fieldName] = this._convertValue(values[valueIndex]);
        }
        valueIndex++;
      } else if (fieldSchema.type === 'object') {
        const nestedObj = {};
        fieldSchema.fields.forEach(nestedField => {
          if (valueIndex < values.length) {
            nestedObj[nestedField] = this._convertValue(values[valueIndex]);
          }
          valueIndex++;
        });
        result[fieldName] = nestedObj;
      } else if (fieldSchema.type === 'array') {
        const array = [];
        for (let i = 0; i < fieldSchema.size; i++) {
          if (valueIndex < values.length) {
            array.push(this._convertValue(values[valueIndex]));
          } else {
            array.push(null);
          }
          valueIndex++;
        }
        result[fieldName] = array;
      }
    });

    return result;
  }

  /**
   * Smart split that respects quotes and brackets
   * @private
   */
  _smartSplit(line) {
    const parts = [];
    let current = '';
    let inQuotes = false;
    let bracketDepth = 0;
    let braceDepth = 0;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === this.quote) {
        inQuotes = !inQuotes;
      } else if (!inQuotes) {
        if (char === '[') bracketDepth++;
        else if (char === ']') bracketDepth--;
        else if (char === '{') braceDepth++;
        else if (char === '}') braceDepth--;
        else if (char === this.delimiter && bracketDepth === 0 && braceDepth === 0) {
          parts.push(current);
          current = '';
          continue;
        }
      }
      current += char;
    }

    if (current) {
      parts.push(current);
    }

    return parts;
  }

  /**
   * Parse CSV line respecting quotes
   * @private
   */
  _parseCSVLine(line) {
    const values = [];
    let current = '';
    let inQuotes = false;
    let i = 0;

    while (i < line.length) {
      const char = line[i];

      if (char === this.quote) {
        if (inQuotes && line[i + 1] === this.quote) {
          // Escaped quote
          current += this.quote;
          i += 2;
        } else {
          inQuotes = !inQuotes;
          i++;
        }
      } else if (char === this.delimiter && !inQuotes) {
        values.push(current);
        current = '';
        i++;
      } else {
        current += char;
        i++;
      }
    }

    values.push(current);
    return values;
  }

  /**
   * Convert string value to appropriate type
   * @private
   */
  _convertValue(value) {
    if (value === null || value === undefined) {
      return null;
    }

    value = value.trim();

    // Remove quotes if present
    if (value.startsWith(this.quote) && value.endsWith(this.quote)) {
      value = value.slice(1, -1).replace(new RegExp(this.escape + this.quote, 'g'), this.quote);
    }

    // Check for null/empty
    if (value === this.nullValue || value === '') {
      return this.strictMode ? null : '';
    }

    // Check for number FIRST (before boolean)
    if (!isNaN(value) && value !== '') {
      const num = Number(value);
      if (!isNaN(num)) {
        return num;
      }
    }

    // Check for boolean (after number check)
    if (this.booleanTrueValues.includes(value)) {
      return true;
    }
    if (this.booleanFalseValues.includes(value)) {
      return false;
    }

    // Return as string
    return value;
  }

  /**
   * Get parsing errors (when not in strict mode)
   */
  getErrors() {
    return this.errors;
  }

  /**
   * Clear parsing errors
   */
  clearErrors() {
    this.errors = [];
  }

  /**
   * Get parsed schema
   */
  getSchema() {
    return this.schema;
  }
}

/**
 * NCSV Writer - Convert JavaScript objects to NCSV format
 */
class NCSVWriter {
  constructor(options = {}) {
    this.delimiter = options.delimiter || ',';
    this.quote = options.quote || '"';
    this.escape = options.escape || '"';
    this.newline = options.newline || '\n';
    this.nullValue = options.nullValue || '';
  }

  /**
   * Write JavaScript objects to NCSV format
   * @param {Array<Object>} data - Array of objects to convert
   * @param {Object} schema - Optional schema definition
   * @returns {string} NCSV formatted string
   */
  write(data, schema = null) {
    if (!Array.isArray(data) || data.length === 0) {
      return '';
    }

    // Infer or use provided schema
    const finalSchema = schema || this._inferSchema(data[0]);
    
    // Build header
    const header = this._buildHeader(finalSchema);
    
    // Build rows
    const rows = [header];
    data.forEach(record => {
      rows.push(this._buildRow(record, finalSchema));
    });

    return rows.join(this.newline);
  }

  /**
   * Infer schema from sample object
   * @private
   */
  _inferSchema(sample) {
    const schema = {};
    const order = [];

    Object.keys(sample).forEach(key => {
      const value = sample[key];
      
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        // Nested object
        schema[key] = {
          type: 'object',
          fields: Object.keys(value)
        };
      } else if (Array.isArray(value)) {
        // Array
        schema[key] = {
          type: 'array',
          size: value.length
        };
      } else {
        // Simple field
        schema[key] = {
          type: 'simple'
        };
      }
      order.push(key);
    });

    return { schema, order };
  }

  /**
   * Build header line from schema
   * @private
   */
  _buildHeader(schemaInfo) {
    const { schema, order } = schemaInfo;
    const parts = [];

    order.forEach(key => {
      const fieldSchema = schema[key];
      
      if (fieldSchema.type === 'object') {
        parts.push(`${key}{${fieldSchema.fields.join(',')}}`);
      } else if (fieldSchema.type === 'array') {
        const indices = Array.from({ length: fieldSchema.size }, (_, i) => i);
        parts.push(`${key}[${indices.join(',')}]`);
      } else {
        parts.push(key);
      }
    });

    return parts.join(this.delimiter);
  }

  /**
   * Build data row from record
   * @private
   */
  _buildRow(record, schemaInfo) {
    const { schema, order } = schemaInfo;
    const values = [];

    order.forEach(key => {
      const fieldSchema = schema[key];
      
      if (fieldSchema.type === 'simple') {
        const value = record[key];
        values.push(this._formatValue(value));
      } else if (fieldSchema.type === 'object') {
        const obj = record[key] || {};
        fieldSchema.fields.forEach(field => {
          values.push(this._formatValue(obj[field]));
        });
      } else if (fieldSchema.type === 'array') {
        const arr = record[key] || [];
        for (let i = 0; i < fieldSchema.size; i++) {
          values.push(this._formatValue(arr[i]));
        }
      }
    });

    return values.join(this.delimiter);
  }

  /**
   * Format value for CSV output
   * @private
   */
  _formatValue(value) {
    if (value === null || value === undefined) {
      return this.nullValue;
    }

    const strValue = String(value);

    // Check if quoting is needed
    if (
      strValue.includes(this.delimiter) ||
      strValue.includes(this.quote) ||
      strValue.includes('\n') ||
      strValue.includes('\r')
    ) {
      // Escape quotes and wrap in quotes
      const escaped = strValue.replace(
        new RegExp(this.quote, 'g'),
        this.escape + this.quote
      );
      return this.quote + escaped + this.quote;
    }

    return strValue;
  }
}

/**
 * Utility functions
 */
class NCSVUtils {
  /**
   * Convert JSON string or array to NCSV
   * @param {string|Array} json - JSON string or array of objects
   * @param {Object} options - Writer options
   * @returns {string} NCSV formatted string
   */
  static jsonToNCSV(json, options = {}) {
    const data = typeof json === 'string' ? JSON.parse(json) : json;
    const writer = new NCSVWriter(options);
    return writer.write(data);
  }

  /**
   * Convert NCSV to JSON
   * @param {string} ncsv - NCSV formatted string
   * @param {Object} options - Parser options
   * @returns {string} JSON string
   */
  static ncsvToJSON(ncsv, options = {}) {
    const parser = new NCSVParser(options);
    const data = parser.parse(ncsv);
    return JSON.stringify(data, null, options.indent || 0);
  }

  /**
   * Validate NCSV data against schema
   * @param {Array} data - Parsed data
   * @param {Object} schema - Schema definition
   * @returns {Object} Validation result
   */
  static validate(data, schema) {
    const errors = [];
    let isValid = true;

    data.forEach((record, index) => {
      Object.keys(schema).forEach(field => {
        const fieldSchema = schema[field];
        
        if (!(field in record) && fieldSchema.required) {
          errors.push({
            row: index,
            field,
            error: 'Required field missing'
          });
          isValid = false;
        }

        if (field in record) {
          const value = record[field];
          
          if (fieldSchema.type === 'object' && typeof value !== 'object') {
            errors.push({
              row: index,
              field,
              error: 'Expected object'
            });
            isValid = false;
          } else if (fieldSchema.type === 'array' && !Array.isArray(value)) {
            errors.push({
              row: index,
              field,
              error: 'Expected array'
            });
            isValid = false;
          }
        }
      });
    });

    return { isValid, errors };
  }

  /**
   * Stream parse large NCSV files
   * @param {ReadableStream} stream - Input stream
   * @param {Function} onRow - Callback for each row
   * @param {Object} options - Parser options
   */
  static async streamParse(stream, onRow, options = {}) {
    const parser = new NCSVParser(options);
    let headerParsed = false;
    let buffer = '';

    const decoder = new TextDecoder();
    const reader = stream.getReader();

    try {
      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          // Process remaining buffer
          if (buffer.trim()) {
            const row = parser._parseRow(buffer);
            await onRow(row);
          }
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        
        // Keep last incomplete line in buffer
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!headerParsed) {
            parser._parseHeader(line);
            headerParsed = true;
          } else if (line.trim()) {
            const row = parser._parseRow(line);
            await onRow(row);
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }
}

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    NCSVParser,
    NCSVWriter,
    NCSVUtils
  };
}

// Export for ES6 modules
if (typeof exports !== 'undefined') {
  exports.NCSVParser = NCSVParser;
  exports.NCSVWriter = NCSVWriter;
  exports.NCSVUtils = NCSVUtils;
}
