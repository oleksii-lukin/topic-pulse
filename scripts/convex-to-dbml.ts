#!/usr/bin/env node

import { readFileSync, writeFileSync } from 'fs';

interface TableField {
  name: string;
  type: string;
  optional: boolean;
  isId: boolean;
  idRef?: string;
  isArray: boolean;
  note?: string;
  defaultValue?: string;
  unionValues?: string[];
  unique?: boolean;
}

interface TableIndex {
  name: string;
  fields: string[];
}

interface Table {
  name: string;
  fields: TableField[];
  indexes: TableIndex[];
}

interface ParsedSchema {
  tables: Table[];
}

class ConvexToDBMLConverter {
  private schemaContent: string;
  private parsed: ParsedSchema = { tables: [] };

  constructor(schemaPath: string) {
    this.schemaContent = readFileSync(schemaPath, 'utf-8');
  }

  convert(): string {
    this.parseSchema();
    return this.generateDBML();
  }

  private parseSchema(): void {
    // Remove export and defineSchema wrapper to get to the object
    const schemaObjectMatch = this.schemaContent.match(/defineSchema\(\{([\s\S]*)\}\)/);
    if (!schemaObjectMatch) {
      throw new Error('Could not find defineSchema object');
    }

    const schemaContent = schemaObjectMatch[1];

    // Find all table definitions using a more robust regex
    const tableRegex = /(\w+):\s*defineTable\(\{([\s\S]*?)\}\)([\s\S]*?)(?=\n\s*\w+:|$)/g;
    let match;

    while ((match = tableRegex.exec(schemaContent)) !== null) {
      const [, tableName, fieldsContent, indexesContent] = match;
      
      const table: Table = {
        name: tableName,
        fields: this.parseFields(fieldsContent),
        indexes: this.parseIndexes(indexesContent)
      };

      // Mark unique fields based on indexes (currently disabled for Convex)
      // this.markUniqueFields(table);

      this.parsed.tables.push(table);
    }
  }

  private markUniqueFields(): void {
    // Convex doesn't enforce unique constraints at the database level
    // Uniqueness is only enforced through function logic, so we don't add [unique] tags
    // This method is intentionally left empty
  }

  private parseFields(fieldsContent: string): TableField[] {
    const fields: TableField[] = [];
    
    // Special handling for known complex object fields
    const complexObjectFields = ['weeklyAvailability', 'participants'];
    
    // Split by lines and process sequentially
    const lines = fieldsContent.split('\n').map(line => line.trim());
    let i = 0;
    
    while (i < lines.length) {
      const line = lines[i];
      
      // Skip empty lines, comments, and closing braces
      if (!line || line.startsWith('//') || line === '})' || line.includes('.index')) {
        i++;
        continue;
      }

      // Look for field definitions (fieldName: value)
      const fieldMatch = line.match(/^(\w+):\s*(.+)$/);
      if (!fieldMatch) {
        i++;
        continue;
      }

      const [, fieldName, fieldValue] = fieldMatch;
      
      // Skip if this looks like the end of object definition
      if (fieldValue === '})' || fieldValue.includes('.index')) {
        i++;
        continue;
      }

      // Check if this is a complex object field we should handle specially
      // Look ahead to see if this field spans multiple lines and contains v.array(v.object(...))
      if (complexObjectFields.includes(fieldName)) {
        let lookAhead = i + 1;
        let combinedValue = fieldValue;
        let braceCount = 0;
        
        // Look ahead to find the complete field definition
        while (lookAhead < lines.length) {
          const currentLine = lines[lookAhead];
          combinedValue += ' ' + currentLine;
          
          // Count braces to track when the field ends
          braceCount += this.countBraces(currentLine);
          
          // Stop if we've balanced all braces and hit the end of this field
          if (braceCount <= 0 && currentLine.includes(')')) {
            break;
          }
          
          // Stop if we hit the next field definition
          if (currentLine.match(/^\w+:\s*|^}$/)) {
            break;
          }
          
          lookAhead++;
        }
        
        // Check if the combined value contains both v.array and v.object
        if (combinedValue.includes('v.array(') && combinedValue.includes('v.object(')) {
          // Create a simplified field representation for complex objects
          const field: TableField = {
            name: fieldName,
            type: 'json',
            optional: combinedValue.includes('v.optional('),
            isId: false,
            isArray: true
          };

          // Extract comment if present
          const commentMatch = combinedValue.match(/\/\/(.+)$/);
          if (commentMatch) {
            field.note = commentMatch[1].trim();
          }

          fields.push(field);
          
          // Skip ahead to avoid re-parsing the same lines
          i = lookAhead + 1;
          continue;
        }
      }

      // Collect the complete field value (handling multi-line definitions)
      let fullFieldValue = fieldValue;
      let j = i + 1;
      
      // Count opening vs closing braces to handle nested objects
      let braceCount = this.countBraces(fieldValue);
      
      while (braceCount > 0 && j < lines.length) {
        const nextLine = lines[j];
        if (nextLine && !nextLine.startsWith('//')) {
          fullFieldValue += ' ' + nextLine;
          braceCount += this.countBraces(nextLine);
        }
        j++;
      }
      
      // Move i to after the complete definition
      i = j;

      const field = this.parseFieldValue(fieldName, fullFieldValue);
      
      if (field) {
        fields.push(field);
      }
    }

    return fields;
  }

  private countBraces(str: string): number {
    const open = (str.match(/\{/g) || []).length;
    const close = (str.match(/\}/g) || []).length;
    return open - close;
  }

  private parseFieldValue(fieldName: string, fieldValue: string): TableField | null {
    // Clean up the field value
    fieldValue = fieldValue.trim();
    
    // Skip invalid entries
    if (fieldValue.includes('.index') || fieldValue === '})' || fieldValue === '})') {
      return null;
    }

    const field: TableField = {
      name: fieldName,
      type: 'string',
      optional: false,
      isId: false,
      isArray: false
    };

    // Extract and remove comments
    const commentMatch = fieldValue.match(/\/\/(.+)$/);
    if (commentMatch) {
      field.note = commentMatch[1].trim();
      fieldValue = fieldValue.replace(/\/\/.+$/, '').trim();
    }

    // Check for optional wrapper
    if (fieldValue.includes('v.optional(')) {
      field.optional = true;
      fieldValue = fieldValue.replace('v.optional(', '').replace(/\)$/, '').trim();
    }

    // Check for array wrapper
    if (fieldValue.includes('v.array(')) {
      field.isArray = true;
      fieldValue = fieldValue.replace('v.array(', '').replace(/\)$/, '').trim();
    }

    // Parse the actual value type
    if (fieldValue.includes('v.id(') && !field.isArray) {
      const idMatch = fieldValue.match(/v\.id\("([^"]+)"\)/);
      if (idMatch) {
        field.isId = true;
        field.idRef = idMatch[1];
        field.type = 'string';
      }
    } else if (fieldValue.includes('v.id(') && field.isArray) {
      // Handle array of IDs - set idRef but not isId
      const idMatch = fieldValue.match(/v\.id\("([^"]+)"\)/);
      if (idMatch) {
        field.idRef = idMatch[1];
        field.type = 'string';
      }
    } else if (fieldValue.includes('v.string()')) {
      field.type = 'string';
    } else if (fieldValue.includes('v.number()')) {
      field.type = 'number';
    } else if (fieldValue.includes('v.boolean()')) {
      field.type = 'boolean';
    } else if (fieldValue.includes('v.any()')) {
      field.type = 'any';
    } else if (fieldValue.includes('v.union(')) {
      const unionMatch = fieldValue.match(/v\.union\((.+)\)/);
      if (unionMatch) {
        const unionContent = unionMatch[1];
        const literalMatches = unionContent.match(/v\.literal\("([^"]+)"\)/g);
        if (literalMatches) {
          field.unionValues = literalMatches.map(m => m.match(/v\.literal\("([^"]+)"\)/)![1]);
        }
        field.type = 'string';
      }
    } else if (fieldValue.includes('v.object(')) {
      field.type = 'json';
      // If this is an object inside an array, mark it as such
      if (field.isArray) {
        field.type = 'json';
      }
    }

    // Extract default values from notes
    if (field.note) {
      const defaultMatch = field.note.match(/default\s+(\w+)/i);
      if (defaultMatch) {
        field.defaultValue = defaultMatch[1];
        // Remove default from note since we handle it separately
        field.note = field.note.replace(/default\s+\w+/i, '').trim();
      }
    }

    return field;
  }

  private parseIndexes(indexesContent: string): TableIndex[] {
    const indexes: TableIndex[] = [];
    
    const indexRegex = /\.index\("([^"]+)",\s*\[([^\]]+)\]\)/g;
    let match;

    while ((match = indexRegex.exec(indexesContent)) !== null) {
      const [, indexName, fieldsStr] = match;
      const fields = fieldsStr.split(',').map(f => f.replace(/"/g, '').trim());
      
      indexes.push({
        name: indexName,
        fields
      });
    }

    return indexes;
  }

  private generateDBML(): string {
    let dbml = '// Use this at dbdiagram.io to visualize your schema\n\n';

    // Generate all tables first
    for (const table of this.parsed.tables) {
      dbml += `Table ${table.name} {\n`;
      dbml += '  id string [pk]\n';

      for (const field of table.fields) {
        const line = this.generateFieldLine(field);
        if (line) {
          dbml += `  ${line}\n`;
        }
      }

      if (table.indexes.length > 0) {
        dbml += '\n  Indexes {\n';
        for (const index of table.indexes) {
          const fieldsStr = index.fields.map(f => f).join(', ');
          const wrappedFields = index.fields.length > 1 ? `(${fieldsStr})` : fieldsStr;
          dbml += `    ${wrappedFields} [name: "${index.name}"]\n`;
        }
        dbml += '  }\n';
      }

      dbml += '}\n\n';
    }

    // Add explicit references section for array relationships
    dbml += this.generateRefs();

    return dbml;
  }

  private generateRefs(): string {
    let refs = '// References for explicit connections\n';
    
    for (const table of this.parsed.tables) {
      for (const field of table.fields) {
        if (field.idRef && field.isArray) {
          // Create explicit reference: "sourceTable"."targetField" < "targetTable"."id"
          refs += `Ref: "${table.name}"."${field.name}" < "${field.idRef}"."id"\n`;
        }
      }
    }
    
    return refs + '\n';
  }

  private generateFieldLine(field: TableField): string {
    let typeStr = field.type;

    // Handle array types
    if (field.isArray) {
      if (field.idRef) {
        typeStr = `"id<${field.idRef}>[]"`;
      } else if (field.type === 'json') {
        typeStr = '"json[]"';
      } else {
        typeStr = `"${field.type}[]"`;
      }
    } else if (field.isId && field.idRef) {
      typeStr = 'string';
    }

    let line = `${field.name} ${typeStr}`;

    // Build attributes array in correct order: ref, unique, default, notes
    const attributes: string[] = [];
    
    // Add ref attribute first if it exists
    if (field.isId && field.idRef) {
      attributes.push(`ref: > ${field.idRef}.id`);
    }
    
    if (field.unique) {
      attributes.push('unique');
    }

    if (field.defaultValue) {
      attributes.push(`default: ${field.defaultValue}`);
    }

    // Combine all notes into a single attribute
    const notes: string[] = [];
    
    if (field.optional) {
      notes.push('optional');
    }

    if (field.unionValues && field.unionValues.length > 0) {
      notes.push(field.unionValues.join(' | '));
    }

    if (field.note && field.note.trim()) {
      // Clean up note text and escape quotes
      let note = field.note.trim();
      // Remove trailing commas and quotes
      note = note.replace(/,$/, '').trim();
      if (note.startsWith('"') && note.endsWith('"')) {
        note = note.slice(1, -1);
      }
      // Escape single quotes in notes
      note = note.replace(/'/g, "\\'");
      notes.push(note);
    }

    if (notes.length > 0) {
      attributes.push(`note: '${notes.join(', ')}'`);
    }

    if (attributes.length > 0) {
      line += ` [${attributes.join(', ')}]`;
    }

    return line;
  }
}

// CLI interface
function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.error('Usage: tsx convex-to-dbml.ts <schema-file-path> [output-file-path]');
    process.exit(1);
  }

  const schemaPath = args[0];
  const outputPath = args[1] || schemaPath.replace('.ts', '.dbml');

  try {
    const converter = new ConvexToDBMLConverter(schemaPath);
    const dbml = converter.convert();
    
    writeFileSync(outputPath, dbml);
    console.log(`✅ DBML schema generated successfully: ${outputPath}`);
  } catch (error) {
    console.error('❌ Error converting schema:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

export { ConvexToDBMLConverter };
